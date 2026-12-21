#!/usr/bin/env node
// Headless Chromium driver for this site. Reads one command per line from stdin
// (or from args joined by " ;; ") and runs them in one browser page, in order.
// Usage:  node driver.mjs [--base URL] [--out DIR] < commands.txt
// Commands:
//   nav <path-or-url>        go to page (path is joined to --base)
//   viewport <w> <h>         resize (default 1366x900)
//   wait <selector>          wait until visible (15 s)
//   click <selector>         click (Playwright selector syntax: text=, css, :has-text())
//   fill <selector> <text>   type into an input/textarea
//   press <key>              keyboard press (Enter, Escape, ArrowRight ...)
//   scroll <y|bottom>        scroll the window
//   reveal                   force scroll-reveal content visible (.rv/.river -> .in)
//   text <selector>          print innerText of first match
//   count <selector>         print number of matches
//   eval <js>                evaluate JS in the page, print JSON result
//   shot <name> [full]       screenshot to <out>/<name>.png (full = whole page)
//   errors [ignore-regex]    print console errors + failed requests so far (minus ones matching
//                            the regex); exit 1 at the end if any are left
//   sleep <ms>               wait a fixed time (animations only)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

// CJS require honours NODE_PATH (global playwright); a bare ESM import does not.
const { chromium } = createRequire(import.meta.url)('playwright');

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv.splice(i, 2)[1] : d; };
const base = opt('--base', 'http://localhost:5050');
const out = resolve(opt('--out', '/tmp/shots'));
mkdirSync(out, { recursive: true });

let script = argv.length ? argv.join(' ').split(' ;; ').join('\n') : '';
if (!script) { for await (const c of process.stdin) script += c; }
const lines = script.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
let errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('requestfailed', r => errs.push('requestfailed: ' + r.url() + ' ' + (r.failure()?.errorText || '')));
page.on('response', r => { if (r.status() >= 400) errs.push(`http ${r.status()}: ${r.url()}`); });

let failed = false, checkErrors = false;
for (const line of lines) {
  const [cmd, ...rest] = line.split(' ');
  const arg = rest.join(' ');
  process.stdout.write(`> ${line}\n`);
  try {
    switch (cmd) {
      case 'nav': await page.goto(/^https?:/.test(arg) ? arg : base.replace(/\/$/, '') + '/' + arg.replace(/^\//, ''), { waitUntil: 'load' }); console.log('  url', page.url(), '| title', await page.title()); break;
      case 'viewport': await page.setViewportSize({ width: +rest[0], height: +rest[1] }); break;
      case 'wait': await page.locator(arg).first().waitFor({ state: 'visible', timeout: 15000 }); break;
      case 'click': await page.locator(arg).first().click({ timeout: 15000 }); break;
      case 'fill': { const [sel, ...t] = rest; await page.locator(sel).first().fill(t.join(' ')); break; }
      case 'press': await page.keyboard.press(arg); break;
      case 'scroll': await page.evaluate(y => window.scrollTo(0, y === 'bottom' ? document.body.scrollHeight : +y), arg); await page.waitForTimeout(300); break;
      case 'reveal': await page.evaluate(() => document.querySelectorAll('.rv,.river').forEach(e => e.classList.add('in'))); await page.waitForTimeout(1200); break;
      case 'text': console.log('  ' + (await page.locator(arg).first().innerText()).replace(/\n/g, '\n  ')); break;
      case 'count': console.log('  ' + await page.locator(arg).count()); break;
      case 'eval': console.log('  ' + JSON.stringify(await page.evaluate(arg))); break;
      case 'shot': { const f = join(out, rest[0] + '.png'); await page.screenshot({ path: f, fullPage: rest[1] === 'full' }); console.log('  saved', f); break; }
      case 'errors': { checkErrors = true; const re = arg ? new RegExp(arg) : null; errs = errs.filter(e => !re || !re.test(e)); console.log(errs.length ? errs.map(e => '  ' + e).join('\n') : '  (none)'); break; }
      case 'sleep': await page.waitForTimeout(+arg); break;
      default: throw new Error('unknown command ' + cmd);
    }
  } catch (e) { console.log('  FAIL', e.message.split('\n')[0]); failed = true; break; }
}
await browser.close();
process.exit(failed || (checkErrors && errs.length) ? 1 : 0);
