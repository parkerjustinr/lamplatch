# Lamplatch

A launch tracker for a fictional studio that builds vacation rental websites.
The client view shows one client their stage, their next update date and what
the studio needs from them. The team view lists every client by how long they
have waited for an update.

Concept by Justin Parker. All names and data are fictional.

## Two views

- **Client view** (`#client`, the default): what one client sees. Their stage,
  the date of their next update, what the studio needs from them, and every
  update so far.
- **Team view** (`#team`): every client, longest wait first, so a quiet client
  is caught before they have to ask.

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
