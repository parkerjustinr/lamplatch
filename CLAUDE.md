# CLAUDE.md

## What this is

Lamplatch is a small static web app: a launch tracker for a fictional studio
that builds vacation rental websites. It answers one problem. Clients lose
confidence when they don't hear back, so they should be updated before they
ask, even when nothing has changed.

It must feel like calm software someone uses every day, not a marketing page.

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
  and updates (`CLIENT`), and every team project with its draft update (`PROJECTS`, `template`).
- Don't put copy in `app.js` or `index.html`. The only exception is the
  `<noscript>` message and the static fallback title and meta description.
- All names and data are fictional. Never use real company names or logos,
  anywhere, including comments, commits and docs.
- No em dashes anywhere.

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

- Overdue: solid amber with `--text` on it.
- Update due: the amber tint.
- On track: no amber at all.
- Never use amber as text color, and never use it for decoration, links,
  focus or anything else.

Everything interactive uses the main color (`--main`, `--main-tint`).

## Sending an update (team view)

- Clicking a row opens a native `<dialog>` with an editable draft. Edits are
  kept on the project, so closing (Cancel, Escape, outside click) loses nothing.
- An empty message shows an error and keeps the dialog open.
- Mark as sent sets the last update to today, re-sorts, updates the h1 and
  shows a `role="status"` message with Undo. Undo restores everything.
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

## Motion

Currently none. There are no transitions or animations. If any are added,
keep them functional, short, and off under `prefers-reduced-motion: reduce`.
