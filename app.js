/*
  Routing, state and rendering. Content comes from data.js and date rules
  from dates.js. State lives in memory only, so a refresh resets the demo.
*/
(function () {
  "use strict";

  const TODAY = readToday(window.location.search);
  const ANCHOR = anchor(TODAY);
  const fromAnchor = n => addWorkdays(ANCHOR, n);

  // ---------- Status rule, defined once ----------
  // Days are workdays since the last update.
  // 0 to 2 = On track, 3 to 4 = Update due, 5 or more = Overdue.
  const UPDATE_EVERY = 3; // the next update is due this many workdays after the last
  const OVERDUE_AT = 5;
  function statusFor(days) {
    if (days >= OVERDUE_AT) return { key: "overdue", label: COPY.team.status.overdue };
    if (days >= UPDATE_EVERY) return { key: "due", label: COPY.team.status.due };
    return { key: "ok", label: COPY.team.status.ok };
  }

  // ---------- State ----------

  const state = {
    needs: CLIENT.needs.map(n => ({ ...n, sent: false })),
    updates: CLIENT.updates.map(u => ({ ...u, date: fromAnchor(u.offset) })),
    projects: PROJECTS.map(p => ({
      ...p,
      lastUpdate: p.id === CLIENT.projectId ? null : fromAnchor(-p.days),
      sent: false,       // marked as sent this session
      sentOrder: 0,      // 1 for the first sent this session, and so on
      sentMessage: "",
      draft: null        // edited text, kept when the dialog closes
    })),
    sendCount: 0,
    undo: null
  };

  const projectById = id => state.projects.find(p => p.id === id);
  const clientProject = () => projectById(CLIENT.projectId);

  // The client view's project reads its last update from the updates list,
  // so both views always agree.
  const lastUpdateOf = p => (p.id === CLIENT.projectId ? state.updates[0].date : p.lastUpdate);

  // True when the client view's newest update was sent from the team view.
  const sentToClient = () => Boolean(state.updates[0].sentHere);

  // The note on a project's row, which can change once an update is sent.
  const situationOf = p => (p.sent && p.sentSituation) || p.situation;

  // ---------- Small helpers ----------

  const $ = id => document.getElementById(id);

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === "class") el.className = value;
      else if (key === "text") el.textContent = value;
      else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid);
    }
    return el;
  }

  // Splits "Due {date}" into parts, with values that may be text or nodes.
  function fill(template, values) {
    return template.split(/(\{\w+\})/).filter(Boolean).map(part => {
      const match = /^\{(\w+)\}$/.exec(part);
      return match && match[1] in values ? values[match[1]] : part;
    });
  }
  const fillText = (template, values) => fill(template, values).join("");

  const timeEl = (date, text) => h("time", { datetime: isoDate(date) }, text);

  // Functional icons. Each sits next to words that say the same thing.
  const ICONS = {
    done: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="#14565B"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    current: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#14565B" stroke-width="2.5"/><circle cx="12" cy="12" r="4.5" fill="#14565B"/></svg>',
    upcoming: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#7A8A86" stroke-width="2"/></svg>',
    check: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="9.5" fill="#14565B"/><path d="M6 10.5l2.6 2.6L14 7.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  // The product logo: a lantern with amber glass. The glass has an unlit
  // layer and a lit layer, so the lantern can light up after Mark as sent.
  // Colors come from styles.css (.lantern-*).
  const LANTERN = '<svg class="lantern" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle class="lantern-line" cx="12" cy="3.25" r="1.5"/>' +
    '<path class="lantern-solid" d="M10.25 4.75h3.5L15.5 7h-7z"/>' +
    '<rect class="lantern-unlit" x="7.75" y="7" width="8.5" height="11" rx="1.5"/>' +
    '<rect class="lantern-light" x="7.75" y="7" width="8.5" height="11" rx="1.5"/>' +
    '<rect class="lantern-line" x="7.75" y="7" width="8.5" height="11" rx="1.5"/>' +
    '<rect class="lantern-solid" x="7" y="18" width="10" height="2.5" rx="0.75"/>' +
    '</svg>';

  // The same lantern beside each row's status, with a small flame inside the
  // glass. styles.css shows one state per status: On track lit, Update due
  // a flame only, Overdue a grey outline. The status word is always beside
  // it, so screen readers skip it.
  const ROW_LANTERN = LANTERN.replace('class="lantern"', 'class="lantern row-lantern-svg"')
    .replace('<rect class="lantern-light"',
      '<path class="lantern-flame" d="M12 9.6c1.5 1.7 2.4 3.1 2.4 4.5a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.8 2.4-4.5z"/>' +
      '<rect class="lantern-light"');

  // Logos are decoration next to a name, so screen readers skip them.
  function mark(svg, className) {
    const span = h("span", { class: className, "aria-hidden": "true" });
    span.innerHTML = svg;
    return span;
  }

  function icon(name, className) {
    const span = h("span", { class: className, "aria-hidden": "true" });
    span.innerHTML = ICONS[name];
    return span;
  }

  // ---------- Client view ----------

  function renderClient() {
    const p = clientProject();
    const C = COPY.client;

    $("client-eyebrow").replaceChildren(
      mark(CLIENT.mark, "client-mark"),
      h("span", { class: "eyebrow-name" }, p.name),
      h("span", null, p.size)
    );
    $("client-title").textContent = C.headline;

    // Once an update has been sent this session, say when the next one is.
    // Before that, the next date would be in the past, so say when the last was.
    const last = lastUpdateOf(p);
    $("client-next").replaceChildren(...(sentToClient()
      ? fill(C.nextUpdate, { date: h("strong", null, formatLong(addWorkdays(last, UPDATE_EVERY))) })
      : fill(C.lastUpdate, { date: h("strong", null, formatLong(last)) })));
    $("client-launch").textContent = fillText(C.launch, {
      date: formatMonthDay(mondayOf(fromAnchor(CLIENT.launchOffset)))
    });
    $("client-lead").textContent = fillText(C.lead, { lead: LEAD });

    $("stages-title").textContent = C.stagesTitle;
    $("stages").replaceChildren(...CLIENT.stages.map(stage => {
      const date = stage.state === "done" ? fromAnchor(stage.offset) : null;
      return h("li", { class: "stage is-" + stage.state, "aria-current": stage.state === "current" ? "step" : null },
        icon(stage.state, "stage-mark"),
        h("span", { class: "stage-name" }, stage.name),
        h("span", { class: "stage-state" },
          C.stageState[stage.state],
          date ? [" on ", timeEl(date, formatShort(date, TODAY))] : null)
      );
    }));

    renderNewUpdate();
    renderNeeds();
    renderUpdates();
  }

  // An update sent from the team view this session gets its own card, with
  // the first look at the homepage. Only the newest one is shown here.
  function renderNewUpdate() {
    const C = COPY.client;
    const card = $("new-update");
    card.hidden = !sentToClient();
    if (card.hidden) return;
    const u = state.updates[0];
    $("new-update-title").textContent = fillText(C.newUpdateTitle, { lead: LEAD });
    $("new-update-date").replaceChildren(timeEl(u.date, formatShort(u.date, TODAY)));
    $("new-update-text").textContent = u.body;
    $("first-look-caption").textContent = C.firstLookCaption;
    const picture = $("first-look-picture");
    if (!picture.firstChild) picture.innerHTML = CLIENT.firstLook;
  }

  function renderNeeds() {
    const C = COPY.client;
    $("needs-title").textContent = C.needsTitle;

    const left = state.needs.filter(n => !n.sent).length;
    const count = $("needs-count");
    if (left === 0) count.replaceChildren(icon("check", "needs-done-mark"), C.needsNone);
    else if (left === state.needs.length) count.textContent = C.needsAll(left);
    else count.textContent = C.needsLeft(left);
    count.classList.toggle("is-done", left === 0);

    $("needs").replaceChildren(...state.needs.map(need => {
      if (need.sent) {
        return h("li", { class: "need is-sent" },
          h("h3", null, need.title),
          h("p", { class: "need-sent" }, icon("check"), fillText(C.sentNote, { lead: LEAD })),
          h("div", { class: "need-actions" },
            h("button", {
              type: "button", class: "button secondary",
              "data-need": need.id, "data-action": "undo",
              "aria-label": C.undo + ": " + need.title,
              onclick: () => setNeed(need.id, false)
            }, C.undo))
        );
      }
      const due = fromAnchor(need.due);
      return h("li", { class: "need" },
        h("h3", null, need.title),
        h("p", { class: "need-due" }, ...fill(C.due, { date: timeEl(due, formatShort(due, TODAY)) })),
        h("p", { class: "need-why" }, need.why),
        h("div", { class: "need-actions" },
          h("button", {
            type: "button", class: "button secondary",
            "data-need": need.id, "data-action": "send",
            "aria-label": C.markSent + ": " + need.title,
            onclick: () => setNeed(need.id, true)
          }, C.markSent))
      );
    }));
  }

  function setNeed(id, sent) {
    state.needs.find(n => n.id === id).sent = sent;
    renderNeeds();
    // Keep the keyboard where it was: on the button that replaced the one pressed.
    const next = document.querySelector(`[data-need="${id}"][data-action="${sent ? "undo" : "send"}"]`);
    if (next) next.focus();
  }

  function renderUpdates() {
    const C = COPY.client;
    // The newest update is in its own card when it was sent this session,
    // so the list does not repeat it.
    const inCard = sentToClient();
    $("updates-title").textContent = inCard ? C.earlierUpdatesTitle : C.updatesTitle;
    $("updates").replaceChildren(...state.updates.slice(inCard ? 1 : 0).map(u =>
      h("li", { class: "update" },
        h("p", { class: "update-meta" },
          timeEl(u.date, formatShort(u.date, TODAY)),
          u.noChange ? h("span", { class: "update-flag" }, C.noChange) : null),
        h("h3", null, u.title),
        h("p", { class: "message-text" }, u.body)
      )
    ));
  }

  // ---------- Team view ----------

  const daysSince = p => workdaysBetween(lastUpdateOf(p), TODAY);

  // Longest wait first. Ties: not sent this session first, then by name.
  // Projects sent this session go last, in the order they were sent.
  function sortedProjects() {
    return state.projects.slice().sort((a, b) => {
      if (a.sent !== b.sent) return a.sent ? 1 : -1;
      if (a.sent) return a.sentOrder - b.sentOrder;
      return daysSince(b) - daysSince(a) || a.name.localeCompare(b.name);
    });
  }

  // `litId`: the row that was just sent, whose lantern lights up.
  function renderTeam(litId) {
    const T = COPY.team;
    const projects = sortedProjects();
    const statuses = projects.map(p => statusFor(daysSince(p)).key);
    const overdue = statuses.filter(s => s === "overdue").length;
    const due = statuses.filter(s => s === "due").length;

    $("team-title").textContent = T.headline(overdue, due);
    $("team-rule").textContent = T.rule;
    $("team-list-title").textContent = T.listLabel;

    $("team-rows").replaceChildren(...projects.map(p => {
      const days = daysSince(p);
      const status = statusFor(days);
      // One compact row per client. Status always sits in the same column.
      return h("li", { class: "row-item is-" + status.key, "data-project": p.id },
        h("button", { type: "button", class: "row", "data-project": p.id, onclick: () => openDialog(p.id) },
          h("span", { class: "row-days" },
            h("span", { class: "days-num", "aria-hidden": days === 0 ? "true" : null }, String(days)),
            h("span", { class: "days-label" }, T.days(days))),
          h("span", { class: "row-name" },
            h("span", { class: "row-client" }, p.name),
            h("span", { class: "row-meta" }, p.size + ", " + p.contact)),
          h("span", { class: "row-situation" }, situationOf(p)),
          h("span", { class: "row-stage" },
            h("span", { class: "row-stage-label" }, T.stage),
            h("span", { class: "row-stage-name" }, p.stage)),
          h("span", { class: "row-status" },
            rowLantern(p.id === litId),
            h("span", { class: "status status-" + status.key }, status.label)),
          h("span", { class: "row-action" }, T.write))
      );
    }));
  }

  // Lights once when its row was just sent, unless motion is reduced, in
  // which case it simply shows lit.
  function rowLantern(lighting) {
    const lantern = mark(ROW_LANTERN, "row-lantern");
    if (lighting && !reduceMotion()) lantern.classList.add("is-lighting");
    return lantern;
  }

  const ordinal = n => {
    const tens = n % 100, ones = n % 10;
    if (tens >= 11 && tens <= 13) return n + "th";
    return n + (ones === 1 ? "st" : ones === 2 ? "nd" : ones === 3 ? "rd" : "th");
  };

  const daysPhrase = n => (n === 0 ? COPY.team.days(0) : n + " " + COPY.team.days(n));

  function rowButton(id) {
    return document.querySelector(`.row[data-project="${id}"]`);
  }

  // The status message above the list. The role="status" container stays in
  // the page so screen readers announce what is put inside it.
  // After Mark as sent the message carries the lantern. It lights once
  // (full motion) or shows already lit (reduced motion).
  // For the client with a client view, the message also links to it.
  function showNotice(text, withUndo, seeClient) {
    const notice = h("div", { class: "notice" });
    if (withUndo) {
      const lantern = mark(LANTERN, "notice-lantern");
      if (!reduceMotion()) lantern.classList.add("is-lighting");
      notice.append(lantern);
    }
    notice.append(h("p", { class: "notice-text" }, text));
    if (withUndo) {
      notice.append(h("div", { class: "notice-actions" },
        seeClient ? h("a", { class: "button primary", href: "#client", id: "see-client" }, seeClient) : null,
        h("button", { type: "button", class: "button secondary", onclick: undoSend }, COPY.team.undo)));
    }
    $("team-notice").replaceChildren(notice);
  }

  // ---------- Motion ----------
  // One effect only: after Mark as sent, the row moves to its new place.
  // Reduced motion skips the move and briefly highlights the row instead.
  // ?motion=full forces the full version. Only transform and opacity animate.

  const MOTION_FULL = new URLSearchParams(window.location.search).get("motion") === "full";
  const MOVE_MS = 320;
  const reduceMotion = () =>
    !MOTION_FULL && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Each row's offset from the top of the list, so content above the list
  // (such as the status message) does not count as movement.
  function rowOffsets() {
    const list = $("team-rows");
    const top = list.getBoundingClientRect().top;
    const offsets = new Map();
    list.querySelectorAll(".row-item").forEach(item => {
      offsets.set(item.dataset.project, item.getBoundingClientRect().top - top);
    });
    return offsets;
  }

  function showMove(before, movedId) {
    const items = [...$("team-rows").querySelectorAll(".row-item")];
    const moved = items.find(item => item.dataset.project === movedId);
    if (!moved) return;

    if (reduceMotion()) {
      moved.classList.add("is-highlighted");
      moved.addEventListener("animationend", () => moved.classList.remove("is-highlighted"), { once: true });
      return;
    }

    const after = rowOffsets();
    const shifted = [];
    for (const item of items) {
      const dy = before.get(item.dataset.project) - after.get(item.dataset.project);
      if (!dy) continue;
      item.style.transition = "none";
      item.style.transform = `translateY(${dy}px)`;
      shifted.push(item);
    }
    moved.classList.add("is-moving");
    // Two frames: one to apply the start position, one to let it go.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const item of shifted) {
        item.style.transition = `transform ${MOVE_MS}ms cubic-bezier(0.2, 0, 0, 1)`;
        item.style.transform = "";
      }
    }));
    window.setTimeout(() => {
      for (const item of shifted) item.style.transition = "";
      moved.classList.remove("is-moving");
    }, MOVE_MS + 50);
  }

  // ---------- Mark as sent and undo ----------

  function markSent(p, text) {
    const offsets = rowOffsets();
    // Everything Undo needs to put back.
    const before = {
      id: p.id,
      lastUpdate: p.lastUpdate,
      sent: p.sent,
      sentOrder: p.sentOrder,
      sentMessage: p.sentMessage,
      draft: text,
      clientUpdate: null
    };

    p.sent = true;
    p.sentOrder = ++state.sendCount;
    p.sentMessage = text;
    p.draft = "";
    p.lastUpdate = TODAY;

    if (p.id === CLIENT.projectId) {
      const update = {
        date: TODAY,
        title: fillText(COPY.client.sentUpdateTitle, { lead: LEAD }),
        body: text,
        sentHere: true
      };
      state.updates.unshift(update);
      before.clientUpdate = update;
    }
    state.undo = before;

    renderClient();
    renderTeam(p.id);

    const position = sortedProjects().indexOf(p) + 1;
    const hasClientView = p.id === CLIENT.projectId;
    showNotice(fillText(COPY.team.sentNotice, {
      contact: p.contact, name: p.name, position: ordinal(position)
    }), true, hasClientView ? fillText(COPY.team.seeClient, { contact: p.contact }) : null);
    showMove(offsets, p.id);

    // Alder & Pine: the next step is to see the update as the client does,
    // so focus goes to that link, with the whole message in view.
    if (hasClientView) {
      $("see-client").focus({ preventScroll: true });
      $("team-notice").scrollIntoView({ block: "nearest" });
      return;
    }

    // Other clients. Next job: the top row if it still needs an update, otherwise the h1.
    const top = sortedProjects()[0];
    if (statusFor(daysSince(top)).key !== "ok") rowButton(top.id).focus();
    else $("team-title").focus();
  }

  function undoSend() {
    const before = state.undo;
    if (!before) return;
    const p = projectById(before.id);
    p.lastUpdate = before.lastUpdate;
    p.sent = before.sent;
    p.sentOrder = before.sentOrder;
    p.sentMessage = before.sentMessage;
    p.draft = before.draft;
    if (before.clientUpdate) {
      state.updates = state.updates.filter(u => u !== before.clientUpdate);
    }
    state.undo = null;

    renderClient();
    renderTeam();
    showNotice(fillText(COPY.team.undoneNotice, { name: p.name, days: daysPhrase(daysSince(p)) }), false);
    rowButton(p.id).focus();
  }

  // ---------- Update dialog ----------

  const dialog = $("update-dialog");
  const field = $("dialog-message");
  let dialogProject = null;
  let sentFromDialog = false;

  // The edited text if there is one, otherwise the filled-in template.
  function draftFor(p) {
    if (p.draft != null) return p.draft;
    return fillText(p.template, {
      last: formatLong(lastUpdateOf(p)),
      next: formatLong(addWorkdays(TODAY, UPDATE_EVERY))
    });
  }

  function showError(show) {
    $("dialog-error").hidden = !show;
    if (show) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "dialog-hint dialog-error");
    } else {
      field.removeAttribute("aria-invalid");
      field.setAttribute("aria-describedby", "dialog-hint");
    }
  }

  function openDialog(id) {
    const p = projectById(id);
    const D = COPY.dialog;
    dialogProject = p;
    sentFromDialog = false;

    $("dialog-title").textContent = fillText(D.title, { name: p.name });
    $("dialog-last").textContent = fillText(D.lastUpdate, { date: formatShort(lastUpdateOf(p), TODAY) });
    $("dialog-situation").textContent = situationOf(p);

    // Already sent this session: show what went out, and start a follow-up.
    $("dialog-sent").hidden = !p.sent;
    $("dialog-sent-title").textContent = D.sentToday;
    $("dialog-sent-text").textContent = p.sentMessage;

    $("dialog-label").textContent = fillText(p.sent ? D.followUp : D.message, { contact: p.contact });
    $("dialog-hint").textContent = D.hint;
    $("dialog-error").textContent = D.empty;
    $("dialog-send").textContent = D.send;
    $("dialog-cancel").textContent = D.cancel;
    $("dialog-demo").textContent = D.demo;

    field.value = draftFor(p);
    showError(false);

    dialog.showModal();
    fitDialogToViewport();
    fitField();
    dialog.querySelector(".dialog-scroll").scrollTop = 0;
    field.focus();
    field.setSelectionRange(0, 0);
    field.scrollTop = 0;
  }

  // The message box grows with the draft, so the whole message is in view.
  function fitField() {
    field.style.height = "auto";
    field.style.height = field.scrollHeight + 2 + "px";
  }

  // On phones the dialog fills the visible screen. When the on-screen
  // keyboard opens, it shrinks to the space above it, so the buttons stay
  // reachable.
  function fitDialogToViewport() {
    const vv = window.visualViewport;
    if (!vv || !dialog.open) return;
    dialog.style.setProperty("--vv-height", vv.height + "px");
    dialog.style.setProperty("--vv-top", vv.offsetTop + "px");
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fitDialogToViewport);
    window.visualViewport.addEventListener("scroll", fitDialogToViewport);
  }

  // Closing never loses edits: every keystroke is kept on the project.
  field.addEventListener("input", () => {
    fitField();
    if (!dialogProject) return;
    dialogProject.draft = field.value;
    if (field.value.trim()) showError(false);
  });

  $("dialog-form").addEventListener("submit", event => {
    event.preventDefault();
    const text = field.value.trim();
    if (!text) {
      showError(true);
      $("dialog-error").scrollIntoView({ block: "nearest" });
      field.focus();
      return;
    }
    sentFromDialog = true;
    dialog.close();
    markSent(dialogProject, text);
  });

  $("dialog-cancel").addEventListener("click", () => dialog.close());

  // Close on a click outside the dialog box. Only when the press also started
  // outside, so selecting text and releasing outside does not close it.
  let pressedOutside = false;
  const outside = event => {
    const r = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom);
  };
  dialog.addEventListener("pointerdown", event => { pressedOutside = outside(event); });
  dialog.addEventListener("click", event => {
    if (pressedOutside && outside(event)) dialog.close();
    pressedOutside = false;
  });

  // Escape closes natively. Whatever closed it, return focus to the row.
  dialog.addEventListener("close", () => {
    // The close event fires a moment after the dialog shuts. If it was
    // reopened in the meantime, this event belongs to the old one: ignore it.
    if (dialog.open) return;
    if (!sentFromDialog && dialogProject && currentView() === "team") {
      const row = rowButton(dialogProject.id);
      if (row) row.focus();
    }
    dialogProject = null;
  });

  // ---------- Views and routing ----------

  // The team view is the default. Only #client opens the client view.
  const VIEWS = ["team", "client"];
  const currentView = () => (window.location.hash === "#client" ? "client" : "team");

  function route(moveFocus) {
    const view = currentView();
    for (const name of VIEWS) $("view-" + name).hidden = name !== view;
    document.querySelectorAll("[data-view-link]").forEach(link => {
      if (link.dataset.viewLink === view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = COPY.titles[view] + " | " + PRODUCT_NAME;
    if (view !== "team" && dialog.open) dialog.close();
    // A new view starts at the top of the page.
    if (moveFocus) {
      $(view + "-title").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  // ---------- Start ----------

  function renderShell() {
    document.querySelectorAll("[data-product-name]").forEach(el => { el.textContent = PRODUCT_NAME; });
    $("brand-mark").innerHTML = LANTERN;
    $("concept-banner").textContent = COPY.banner;
    $("footer-text").textContent = COPY.footer;
    $("skip-link").textContent = COPY.skipLink;
    $("views-nav").setAttribute("aria-label", COPY.nav.label);
    document.querySelectorAll("[data-view-link]").forEach(link => {
      link.textContent = COPY.nav[link.dataset.viewLink];
    });
    if (new URLSearchParams(window.location.search).has("today")) {
      const note = $("footer-today");
      note.textContent = fillText(COPY.todayOverride, { date: formatLong(TODAY) });
      note.hidden = false;
    }

    // The skip link moves focus without changing the hash, which picks the view.
    $("skip-link").addEventListener("click", event => {
      event.preventDefault();
      $("main").focus();
    });
  }

  renderShell();
  renderClient();
  renderTeam();
  route(false);
  window.addEventListener("hashchange", () => route(true));
})();
