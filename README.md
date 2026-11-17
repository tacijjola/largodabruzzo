# L'Argo — largodabruzzo.it

Plain static site. No build step, no framework.

## See it on your computer
Open a terminal in this folder and run `npx serve .` (or `python -m http.server 8000`), then open the address shown.
Opening `index.html` by double-click also works.

## Where to edit
- **Wine and oil copy (EN/IT/PL):** `js/data.js` → `LARGO.products`. Anything in [square brackets] shows highlighted until you replace it (alcohol %, prices, second white name, olive varieties, mill).
- **Farm calendar (The Season):** `js/data.js` → `LARGO.jobs` (category, first month, last month, text in 3 languages).
- **Menu, home and contact text in 3 languages:** `js/data.js` → `LARGO.i18n`. Pages not yet translated (Place, Region, Field Notes) stay in English.
- **Photos:** `images/` (already web-sized, ~17 MB total). Replace a file with the same name to swap a photo.
- **Look and feel:** `css/style.css` (colours at the top).

## Publishing
This replaces the live site if pushed to the `main` branch of `tacijjola/largodabruzzo` (Vercel deploys it). Review it first; use a branch for a preview link.

## Known to-dos
- Contact form opens the visitor's email app. Replace with a form service when you want messages to arrive directly.
- Check `hello@largodabruzzo.it` exists.
- Wine/DOC naming and the rosato label: confirm with your oenologist (see the product copy doc).
