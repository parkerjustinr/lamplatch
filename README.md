# Lamplatch

A launch tracker for a fictional studio that builds vacation rental websites.
The team view lists every client by how long they have waited for an update.
The client view shows one client their stage, their updates and what the
studio needs from them.

Concept by Justin Parker. All names and data are fictional.

## Two views

- **Team view** (`#team`, the default): every client, longest wait first, so
  a quiet client is caught before they have to ask.
- **Client view** (`#client`): what Alder & Pine Stays sees. Their stage,
  their updates and what the studio needs from them.

## The main path

1. The team view opens with Alder & Pine Stays at the top: 6 working days,
   Overdue.
2. Open it, edit the draft if you like, and mark it as sent.
3. Press "See what Nell sees". Before, the client page says when the last
   update was. After, it says when the next one is, and shows the new update
   exactly as sent, with a first look at the homepage.
4. Back in the team view, Undo puts both views back as they were.

Amber means someone is waiting. The only other amber is in the lantern's
glass and flame, and in the First look picture.

State lives in memory. Switching views keeps it, and a refresh resets the demo.
Nothing is ever sent anywhere.

## Run it

Open `index.html` in a browser. There is no build step and no server code.

To publish it as a static site, serve the repository root from `main`. All
paths are relative, and `.nojekyll` keeps the files served as they are.

## Test a different day

Add `?today=YYYY-MM-DD` to the address, for example
`index.html?today=2026-12-26#team`. Every date in the app is relative to today,
so this shows how weekends and holidays are handled. The footer says which day
is being shown.

Add `motion=full` (for example `?motion=full#team`) to see the row move and the lantern light after
Mark as sent even when the system asks for reduced motion.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure, landmarks and the update dialog |
| `styles.css` | All styling, with the palette as CSS variables |
| `data.js` | Product name, every piece of copy, clients and drafts |
| `dates.js` | Workday maths and date formatting |
| `app.js` | State, routing, rendering and the status rule |
| `favicon.svg` | Tab icon |
| `CLAUDE.md` | Notes for anyone changing the code |
