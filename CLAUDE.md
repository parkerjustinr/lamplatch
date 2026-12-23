# CLAUDE.md

## What this is

Lamplatch is a small static web app: a launch tracker for a fictional studio
that builds vacation rental websites. It answers one problem. Clients lose
confidence when they don't hear back, so they should be updated before they
ask, even when nothing has changed.

It should feel like calm software someone uses every day.

- Plain HTML, CSS and vanilla JS. No framework, no build step, no fetch calls.
- One page, two views by hash: `#client` (default) and `#team`.
- State lives in memory. Switching views keeps it. A refresh resets it.
- Served as static files from the repository root. Keep every path relative.
- One typeface, Hanken Grotesk, from a hosted font service, with `system-ui`
  as the fallback.

## Where content lives

- `data.js` holds every name and every piece of copy: the product name
  (`PRODUCT_NAME`, used in the header, page titles and footer), the lead
  (`LEAD`), all interface text (`COPY`), the client view's stages, requests
  and updates (`CLIENT`, including its logo, `CLIENT.mark`), and every team
  project with its draft update (`PROJECTS`, `template`).
- Don't put copy in `app.js` or `index.html`. The only exception is the
  `<noscript>` message and the static fallback title and meta description.
- All names and data are fictional. Never use real company names or logos,
  anywhere, including comments, commits and docs.
- No em dashes anywhere.

## Logos

- Lamplatch: a small lantern (`LANTERN` in `app.js`) beside the name in the
  header. Dark outline (`--text`), amber glass (`--accent`). `favicon.svg` is
  the same lantern.
- Alder & Pine Stays: a one-color tree mark in `--main`, beside the client
  name at the top of the client view only.
- Logos are original, flat (no gradients or shadows) and `aria-hidden`,
  because the name is always beside them. No lanterns on the team rows.

## Date rules

All in `dates.js`. Every date is a local date at noon.

- Weekends and the holidays in `HOLIDAYS` (Jan 1, Jul 4, Dec 25) are skipped.
- Seed offsets in `data.js` are workdays from `anchor(today)`, the most recent
  workday, today included.
- Days since last update = `workdaysBetween(lastUpdate, today)`.
- Next update = `addWorkdays(lastUpdate, 3)`.
- `{next}` in a draft = `addWorkdays(today, 3)`. `{last}` = the last update.
- Short dates read "Today", "Yesterday" or "Thu, Dec 17". Long dates read
  "Monday, December 28" and are used in the client view's top line and drafts.
- `?today=YYYY-MM-DD` overrides today. Never parse date strings with
  `new Date("YYYY-MM-DD")`: split the string into numbers.
- Alder & Pine Stays has no stored day count. Its last update is the newest
  entry in the client view's updates, so both views always agree.

## Status rule

Defined once, in `statusFor()` in `app.js`:

| Workdays since update | Status |
| --- | --- |
| 0 to 2 | On track |
| 3 to 4 | Update due |
| 5 or more | Overdue |

The team list sorts longest wait first. Ties go to projects not sent this
session, then by name. Projects sent this session go last, in the order sent.

## What amber means

Amber (`--accent`, `--accent-tint`) means one thing only: someone is waiting.
The one exception is the lantern's glass, in the logo, the favicon and the
Mark as sent message.

- Overdue rows: the whole row has the `--accent-tint` background, and the
  status is solid amber (`--accent`) with `--text` on it. Hover and pressed
  stay amber-toned: `--accent-hover` and `--accent-press`.
- Update due rows: a white row. Only the status uses the tint, with an amber
  border.
- On track rows: no amber at all.
- In forced-colors mode backgrounds are dropped, so overdue rows get a heavy
  left edge and a thicker status outline. The word "Overdue" is always there.
- Never use amber as text color, and never use it for decoration, links,
  focus, borders on other elements, or anything else, apart from the lantern.

Everything interactive uses the main color (`--main`, `--main-tint`).

## Sending an update (team view)

- Clicking a row opens a native `<dialog>` with an editable draft. Edits are
  kept on the project, so closing (Cancel, Escape, outside click) loses nothing.
- An empty message shows an error and keeps the dialog open.
- Mark as sent sets the last update to today, re-sorts, updates the h1 and
  shows a `role="status"` message with the lantern and Undo. Undo restores
  everything.
- The h1 counts every client who is Update due or Overdue
  (`COPY.team.headline`): "4 clients need an update. 2 are overdue.",
  "1 client needs an update. It's overdue.", "2 clients need an update." or
  "Nobody is waiting to hear from you."
- For Alder & Pine Stays, the sent message is added to the top of the client
  view's updates, which moves its next update date.
- Nothing is ever sent anywhere.

## Accessibility

- Every control works by keyboard with a visible focus ring. Touch targets are
  at least 44px.
- State is never shown by color alone. Statuses and stages are in words.
- Switching views moves focus to that view's h1 and updates the page title.
- Text contrast at least 4.5:1, controls 3:1.
- Check 360, 393, 768, 1280 and 1440px wide for sideways scroll.

## Layout and type

- The two views have different layouts on purpose. The client view is a page
  you read: where the project is and when the next update comes, first. The
  team view is a list you work through: one compact row per client.
- Team rows: the day count is the largest thing in each row. Its label reads
  "working days since update". From 768px the label fits on two lines without
  making rows taller; on phones it may take three. Status and
  "Write update" sit in the same columns on every row. "Write update" is
  plain text, since the whole row is the button. Overdue rows have an amber
  tint background and solid amber status. Update due rows stay white with a
  tinted status. On track rows recede (muted day count and situation) but
  stay readable.
- Client view: stages run across from 768px and down on phones. From 1024px,
  updates take the main column and "What we need from you" sits beside them.
  On phones, what we need comes before the updates (that is also DOM order).
- Five type sizes only, as `--size-1` to `--size-5` (14, 16, 20, 28, 36px).
  Three weights only: 400, 600 and 700. Body is 16px. Message text is capped
  at `--measure` (65ch).
- One container per element. No boxes inside cards, no colored left-border
  strips, no pills except real statuses.
- Interaction shades: `--main-hover` and `--main-press`. Errors use `--error`.
- The dialog grows its textarea to fit the draft. Under 640px it fills the
  screen, and `visualViewport` keeps its buttons above the on-screen keyboard.
- Check 360, 393, 768, 1280 and 1440px. At 1280x720 the team h1 and at
  least four rows are visible. At 393x852 the team h1 and both overdue rows
  are visible, and the client h1, next update date and current stage are too.

## Motion

Tier 2: two effects, each with a full and a reduced version. Nothing else
moves.

### Row move

- Full: after Mark as sent, the sent row moves to its new place in the team
  list in 320ms (`showMove()` in `app.js`, `MOVE_MS`). Rows that shift
  move with it. Only `transform` animates.
- Reduced (`prefers-reduced-motion: reduce`): no movement. The sent row is
  briefly highlighted with the main tint, fading out over 1.6s. Only
  `opacity` animates (`.is-highlighted` in `styles.css`).
- `?motion=full` forces the full version even with reduced motion on.

### Lantern
- Full: after Mark as sent, the lantern in the message lights once: its
  amber glass fades in over 360ms (`.is-lighting` in `styles.css`). Only
  `opacity` animates.
- Reduced: the lantern is shown already lit. Nothing moves.
- `?motion=full` forces the full version, as for the row move.

### Both
- Animate only `transform` and `opacity`. Keep any effect under 400ms, and
  never add decorative motion.
