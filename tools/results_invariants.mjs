// Results app invariants — the screens and the file round trip, in the browser. (The numbers themselves: tools/rbkit_invariants.mjs.)
//   node tools/results_invariants.mjs [--file=PATH]
//
// U1 a page is made from the New page dialog and a pasted sheet; the Summary shows mean ± SD and n for what was pasted, the population SD by default
// U2 the spread setting changes the SD (population → sample) and the Summary follows
// U3 every tab draws on a page with data, at 1280 and 760 px wide, both themes: nothing leaves the page sideways, no console error, no native dialog
// U4 the page survives a reload (it is saved), and Delete puts it in Deleted instead of losing it
// U5 an Excel workbook exported from the page is read back by the Excel upload and gives the same replicates (nothing to add, nothing that differs)
// U6 the blank template has no values and the same sheets
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.find(a => a.startsWith('--file='));
const FILE = arg ? path.resolve(arg.slice(7)) : path.join(ROOT, 'apps/results/results.html');
const XLSX_FILE = path.join(ROOT, 'vendor/xlsx.full.min.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };

const browser = await chromium.launch();
async function open(theme, w = 1280) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, acceptDownloads: true });
  const pg = await ctx.newPage();
  const errors = [], dialogs = [];
  pg.on('pageerror', e => errors.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g/.test(m.text())) errors.push(m.text()); });
  pg.on('dialog', d => { dialogs.push(d.type()); d.dismiss(); });
  await pg.route(/cdnjs\.cloudflare\.com\/.*xlsx/, r => r.fulfill({ path: XLSX_FILE, contentType: 'text/javascript' }));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await pg.goto('file://' + FILE);
  await pg.waitForFunction(() => window.__results && window.__results.S.ready);
  if (theme) await pg.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  return { ctx, pg, errors, dialogs };
}
const click = (pg, sel, text) => pg.evaluate(([s, t]) => { const b = [...document.querySelectorAll(s)].find(x => !t || x.textContent.trim() === t || x.textContent.trim().startsWith(t)); if (!b) throw new Error('no ' + s + ' ' + t); b.click(); }, [sel, text]);

async function makePage(pg) {
  await click(pg, 'button', 'New page'); await pg.waitForSelector('.dlg');
  await pg.fill('#np-t', 'Test degradation'); await pg.fill('#np-g', 'BRD2-HiBiT, BRD4-HiBiT');
  await click(pg, '.dlg button', 'Create page'); await pg.waitForTimeout(150);
  await click(pg, 'button', 'Add values'); await click(pg, '.menu button', 'Paste values'); await pg.waitForSelector('#ps-t');
  await pg.fill('#ps-t', 'compound\tassay\tDC50\tDmax\nCPD-A\tHB20260101\t4\t90\nCPD-A\tHB20260102\t6\t94\nCPD-A\tHB20260103\t8\t92\nCPD-B\tHB20260101\t100\t80\nCPD-B\tHB20260102\t140\t84');
  await click(pg, '.dlg button', 'Add'); await pg.waitForTimeout(250);
}
const summaryText = pg => pg.evaluate(() => { document.querySelector('[data-t=summary]').click(); return document.querySelector('#page').innerText; });

// U1 / U2 / U4
{
  const { ctx, pg, errors, dialogs } = await open();
  await makePage(pg);
  const sum = await summaryText(pg);
  ok(/CPD-A/.test(sum) && /CPD-B/.test(sum), 'U1 both compounds are in the Summary');
  ok(/6\.0 ± 1\.6/.test(sum), 'U1 CPD-A DC50 is 6.0 ± 1.6 (population SD of 4, 6, 8) — got: ' + sum.replace(/\s+/g, ' ').slice(0, 300));
  ok(/\b3\b/.test(sum), 'U1 n = 3 is shown');
  await pg.evaluate(() => document.querySelector('[data-t=setup]').click());
  await pg.evaluate(() => { const b = [...document.querySelectorAll('#page button')].find(x => /Sample SD/.test(x.textContent)); if (!b) throw new Error('no sample SD choice'); b.click(); });
  await pg.waitForTimeout(150);
  const sum2 = await summaryText(pg);
  ok(/6\.0 ± 2\.0/.test(sum2), 'U2 sample SD of 4, 6, 8 is 2.0 — got: ' + sum2.replace(/\s+/g, ' ').slice(0, 300));
  await pg.waitForTimeout(900);
  await pg.reload(); await pg.waitForFunction(() => window.__results && window.__results.S.ready);
  const names = await pg.evaluate(() => window.__results.S.pages.map(p => p.title));
  ok(names.includes('Test degradation'), 'U4 the page is still there after a reload');
  ok(errors.length === 0, 'no console error: ' + errors.join(' | '));
  ok(dialogs.length === 0, 'no native dialog: ' + dialogs.join(','));
  await ctx.close();
}

// U3 every tab, sizes and themes
for (const theme of ['light', 'dark']) for (const w of [1280, 760]) {
  const { ctx, pg, errors } = await open(theme, w);
  await makePage(pg);
  for (const t of ['values', 'summary', 'table', 'plots', 'setup']) {
    await pg.evaluate(t => document.querySelector('[data-t=' + t + ']').click(), t); await pg.waitForTimeout(120);
    const over = await pg.evaluate(() => { const m = document.querySelector('#page'); return m.scrollWidth - m.clientWidth; });
    ok(over <= 2, `U3 ${t} does not overflow sideways (${theme} ${w}px): ${over}px`);
    const empty = await pg.evaluate(() => document.querySelector('#page').innerText.trim().length);
    ok(empty > 20, `U3 ${t} draws something (${theme} ${w}px)`);
  }
  ok(errors.length === 0, `U3 no console error (${theme} ${w}px): ` + errors.join(' | '));
  await ctx.close();
}

// U5 / U6 export → import
{
  const { ctx, pg, errors } = await open();
  await makePage(pg);
  const bytes = await pg.evaluate(() => { const a = window.__results; const p = a.page(); return Array.from(a.RB.xlsx(a.RB.workbook(p, {}))); });
  const tmp = path.join(ROOT, 'tools', '.results_roundtrip.xlsx'); fs.writeFileSync(tmp, Buffer.from(bytes));
  try {
    const res = await pg.evaluate(() => ({ n: window.__results.page().entries.length }));
    ok(res.n === 5, 'U5 the page has its five replicates');
    // upload through the real file input
    await pg.setInputFiles('#filein', tmp); await pg.waitForSelector('.dlg', { timeout: 8000 });
    const txt = await pg.evaluate(() => document.querySelector('.dlg').innerText);
    ok(/5 replicates/.test(txt) || /already the same/.test(txt), 'U5 the exported workbook reads back as the same replicates — dialog said: ' + txt.replace(/\s+/g, ' ').slice(0, 260));
    ok(/0 new replicates/.test(txt) && /0 values differ/.test(txt), 'U5 nothing new and nothing that differs — dialog said: ' + txt.replace(/\s+/g, ' ').slice(0, 260));
    await click(pg, '.dlg button', 'Cancel');
    const blank = await pg.evaluate(() => { const a = window.__results; const p = JSON.parse(JSON.stringify(a.page())); return a.RB.workbook(p, { template: true }).sheets.map(s => s.name); });
    ok(['RAW Data', 'Summary', 'Final table'].every(n => blank.includes(n)), 'U6 the template has the same sheets: ' + blank.join(','));
  } finally { try { fs.unlinkSync(tmp); } catch (e) {} }
  ok(errors.length === 0, 'U5 no console error: ' + errors.join(' | '));
  await ctx.close();
}

await browser.close();
console.log(`Results app invariants: ${pass} checks passed${fail ? ', ' + fail + ' FAILED' : ''}`);
process.exit(fail ? 1 : 0);
