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
      h("span", { class: "eyebrow-name" }, p.name),
      h("span", null, p.size)
    );
    $("client-title").textContent = C.headline;

    const next = addWorkdays(lastUpdateOf(p), UPDATE_EVERY);
    $("client-next").replaceChildren(...fill(C.nextUpdate, { date: h("strong", null, formatLong(next)) }));
    $("client-launch").textContent = fillText(C.launch, {
      date: formatLong(mondayOf(fromAnchor(CLIENT.launchOffset)))
    });
    $("client-lead").textContent = fillText(C.lead, { lead: LEAD });

    $("stages-title").textContent = C.stagesTitle;
    $("stages").replaceChildren(...CLIENT.stages.map(stage => {
      const date = stage.state === "done" ? fromAnchor(stage.offset) : null;
      return h("li", { class: "stage", "aria-current": stage.state === "current" ? "step" : null },
        icon(stage.state, "stage-mark"),
        h("span", { class: "stage-name" }, stage.name),
        h("span", { class: "stage-state" },
          C.stageState[stage.state],
          date ? [" on ", timeEl(date, formatShort(date, TODAY))] : null)
      );
    }));

    renderNeeds();
    renderUpdates();
  }

  function renderNeeds() {
    const C = COPY.client;
    $("needs-title").textContent = C.needsTitle;

    const left = state.needs.filter(n => !n.sent).length;
    const count = $("needs-count");
    if (left === 0) count.textContent = C.needsNone;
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
        h("p", { class: "need-why" }, h("span", { class: "need-why-label" }, C.why), need.why),
        h("div", { class: "need-actions" },
          h("button", {
            type: "button", class: "button primary",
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
    $("updates-title").textContent = C.updatesTitle;
    $("updates").replaceChildren(...state.updates.map(u =>
      h("li", { class: "update" },
        h("p", { class: "update-meta" },
          timeEl(u.date, formatShort(u.date, TODAY)),
          h("span", null, fillText(C.from, { lead: LEAD })),
          u.noChange ? h("span", { class: "tag" }, C.noChange) : null,
          u.isNew ? h("span", { class: "tag" }, C.newTag) : null),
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

  function renderTeam() {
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
      return h("li", null,
        h("button", { type: "button", class: "row", "data-project": p.id, onclick: () => openDialog(p.id) },
          h("span", { class: "row-days" },
            h("span", { class: "days-num", "aria-hidden": days === 0 ? "true" : null }, String(days)),
            h("span", { class: "days-label" }, T.days(days))),
          h("span", { class: "row-main" },
            h("span", { class: "row-name" }, p.name),
            h("span", { class: "row-meta" }, p.size + ", " + p.contact),
            h("span", { class: "row-situation" }, p.situation)),
          h("span", { class: "row-side" },
            h("span", { class: "row-stage" },
              h("span", { class: "row-stage-label" }, T.stage),
              h("span", null, p.stage)),
            h("span", { class: "row-status" },
              h("span", { class: "status status-" + status.key }, status.label)),
            h("span", { class: "row-action" }, T.write))
        )
      );
    }));
  }

  // Replaced by the update dialog in the next milestone.
  function openDialog() {}

  // ---------- Views and routing ----------

  const VIEWS = ["client", "team"];
  const currentView = () => (window.location.hash === "#team" ? "team" : "client");

  function route(moveFocus) {
    const view = currentView();
    for (const name of VIEWS) $("view-" + name).hidden = name !== view;
    document.querySelectorAll("[data-view-link]").forEach(link => {
      if (link.dataset.viewLink === view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = COPY.titles[view] + " | " + PRODUCT_NAME;
    if (moveFocus) $(view + "-title").focus();
  }

  // ---------- Start ----------

  function renderShell() {
    document.querySelectorAll("[data-product-name]").forEach(el => { el.textContent = PRODUCT_NAME; });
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
