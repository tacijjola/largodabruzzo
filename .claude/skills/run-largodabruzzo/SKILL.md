---
name: run-largodabruzzo
description: Run, start, preview and screenshot the L'Argo (largodabruzzo.it) static site. Use when asked to serve the site locally, check a page or copy change in a real browser, switch EN/IT/PL, drive the Season calendar, or take screenshots of any page.
---

L'Argo is a plain static site (HTML + `js/` + `css/`, no build step). An agent
runs it by serving the folder with `npx serve` and driving headless Chromium
with `.claude/skills/run-largodabruzzo/driver.mjs` (Playwright, one command per line on stdin).

All paths are relative to the repo root.

## Prerequisites

Node 18+ and Playwright with Chromium. In the Claude cloud container both are
already there (`require('playwright')` resolves through `NODE_PATH`). On a clean
machine:

```bash
npm i -g playwright && npx playwright install chromium
```

Nothing to install for the site itself. `package.json` has no dependencies.

## Run (agent path)

Start the server (port 5050 so it does not clash with jolaandco on 3000):

```bash
lsof -ti:5050 -sTCP:LISTEN | xargs -r kill
(npx -y serve . -l 5050 > /tmp/largo-serve.log 2>&1 &)
timeout 60 bash -c 'until curl -sf http://localhost:5050 >/dev/null; do sleep 1; done'
```

Drive it. This is the smoke flow that was run and passes (exit 0):

```bash
node .claude/skills/run-largodabruzzo/driver.mjs --out /tmp/shots/largo <<'EOF'
nav /
wait h1
shot home
click .lang button[data-l="it"]
text .hdr .nav a[data-i="nav.wine"]
nav wine
wait #products .prod
count #products .prod
reveal
shot wine-it full
nav calendar
wait #ring .mcard
click #next
sleep 1000
text #lbl
shot calendar
click #tog button[data-v="cal"]
shot calendar-grid
nav contact?about=oil&item=Olio
eval document.querySelector('#cform').about.value
errors
EOF
```

Expected: `VINO E OLIO`, `6` products, `"oil"`, `errors (none)`. Screenshots land in
`/tmp/shots/largo/` (default `/tmp/shots`). Open them with the Read tool and look.

For one-liners, pass commands as args split by ` ;; `:

```bash
node .claude/skills/run-largodabruzzo/driver.mjs 'nav wine ;; wait #products .prod ;; count #products .prod'
```

| command | what it does |
|---|---|
| `nav <path>` | open `http://localhost:5050/<path>` (or a full URL); prints final URL + title |
| `wait <sel>` / `click <sel>` / `fill <sel> <text>` / `press <key>` | Playwright locator actions, 15 s timeout |
| `text <sel>` / `count <sel>` / `eval <js>` | print innerText / match count / JSON result |
| `reveal` | add `.in` to every `.rv`/`.river` so scroll-reveal content is visible |
| `scroll <y\|bottom>` / `viewport <w> <h>` / `sleep <ms>` | layout and timing |
| `shot <name> [full]` | PNG to `--out`; `full` = whole page |
| `errors [ignore-regex]` | print console errors, page errors, failed or 4xx/5xx requests; exit 1 if any remain |

The first failing command prints `FAIL` and the script exits 1.

Stop: `lsof -ti:5050 -sTCP:LISTEN | xargs -r kill`

## Run (human path)

`npm start` runs `npx serve .` on port 3000 (or `$PORT`). Open the printed address. Ctrl-C to stop. Useless headless; use the agent path.

## Test

There is no test suite. The driver flow above is the check.

## Gotchas

- **`serve` 301-redirects `x.html` to `/x` and drops the query string.**
  `nav contact.html?about=oil` lands on `/contact` with the form on "visit".
  Use clean paths (`nav contact?about=oil&item=Olio`).
- **Full-page screenshots are blank below the fold** without `reveal`. Elements with
  `.rv` start at `opacity:0` and only fade in on IntersectionObserver
  (7 hidden on `/wine` before `reveal`, 0 after).
- **The 3D ring animates for 0.9 s.** A `shot` right after `click #next` catches it
  mid-turn with the wrong month in front. `sleep 1000` first.
- **The calendar opens on today's month**, so `#lbl` after `#next` changes with the date. Don't assert on a fixed month name.
- **Language lives in `localStorage` (`largo-lang`).** It carries across `nav` calls in
  one driver run, and resets to EN in the next run (fresh browser context).
- **Untranslated pages** (Place, Region, Field Notes) stay in English after switching to IT/PL. That is by design (see README), not a bug.
- **`node_modules/` is committed** (old Tailwind leftovers) even though `.gitignore`
  lists it. Nothing uses it. Don't run `npm install`.
- **The contact form submits by opening `mailto:`.** Don't `click` submit in the driver; check the prefilled fields instead.

## Troubleshooting

- **`Cannot find package 'playwright' imported from .../driver.mjs`**: a bare ESM
  `import` ignores `NODE_PATH`. The driver loads Playwright with `createRequire`, which
  does honour it. On a new machine, install Playwright globally (see Prerequisites).
- **`FAIL locator.click: Timeout 15000ms exceeded`**: the selector isn't on that page
  (e.g. `#next` only exists on `/calendar`).
- **`browserType.launch: Executable doesn't exist at /root/.cache/ms-playwright/...`**:
  `PLAYWRIGHT_BROWSERS_PATH` is unset (the cloud container sets it to `/opt/pw-browsers`;
  a stripped env like `env -i` loses it). Export it again, or on your own machine run
  `npx playwright install chromium`.
