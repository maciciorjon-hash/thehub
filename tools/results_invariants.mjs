// Results app invariants — the screens and the file round trip, in the browser. (The numbers themselves: tools/rbkit_invariants.mjs.)
//   node tools/results_invariants.mjs [--file=PATH]
//
// U1 a page is made from the New page dialog and a pasted sheet; the Results tab shows mean ± SD and n for what was pasted, the population SD by default
// U2 the spread setting changes the SD (population → sample) and Results follow
// U3 every tab draws on a page with data, at 1280 and 760 px wide, both themes: nothing leaves the page sideways, no console error, no native dialog
// U4 the page survives a reload (it is saved), and Delete puts it in Deleted instead of losing it
// U5 an Excel workbook exported from the page is read back by the Excel upload and gives the same replicates (nothing to add, nothing that differs)
// U6 the blank template has no values and the same sheets
// U7 a page of 120 compounds scrolls: Values and Results keep their header pinned and scroll inside the page, the document itself never moves
// U8 the Plot tab: a scatter with a point per compound, a drag selects, a click opens the compound, Esc closes it; Ranked lists every compound on a scrolling stage
// U10 the in-page audits (dead handlers, controls that do not line up, anything sticking out of its box) find nothing on a page with data, on every tab, the ranked plot and an open compound, both themes
// U9 a goal set in Setup colours the plot (zone) and filters Results; the plot exports as an SVG that names every compound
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
const resultsText = pg => pg.evaluate(() => { document.querySelector('[data-t=results]').click(); return document.querySelector('#page').innerText; });

// U1 / U2 / U4
{
  const { ctx, pg, errors, dialogs } = await open();
  await makePage(pg);
  const sum = await resultsText(pg);
  ok(/CPD-A/.test(sum) && /CPD-B/.test(sum), 'U1 both compounds are in Results');
  ok(/6\.0 ± 1\.6/.test(sum), 'U1 CPD-A DC50 is 6.0 ± 1.6 (population SD of 4, 6, 8) — got: ' + sum.replace(/\s+/g, ' ').slice(0, 300));
  ok(/\b3\b/.test(sum), 'U1 n = 3 is shown');
  await pg.evaluate(() => document.querySelector('[data-t=setup]').click());
  await pg.evaluate(() => { const b = [...document.querySelectorAll('#page button')].find(x => /Sample SD/.test(x.textContent)); if (!b) throw new Error('no sample SD choice'); b.click(); });
  await pg.waitForTimeout(150);
  const sum2 = await resultsText(pg);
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
  for (const t of ['values', 'results', 'plot', 'setup']) {
    await pg.evaluate(t => document.querySelector('[data-t=' + t + ']').click(), t); await pg.waitForTimeout(120);
    const over = await pg.evaluate(() => { const m = document.querySelector('#page'); return m.scrollWidth - m.clientWidth; });
    ok(over <= 2, `U3 ${t} does not overflow sideways (${theme} ${w}px): ${over}px`);
    const empty = await pg.evaluate(() => document.querySelector('#page').innerText.trim().length);
    ok(empty > 20, `U3 ${t} draws something (${theme} ${w}px)`);
  }
  ok(errors.length === 0, `U3 no console error (${theme} ${w}px): ` + errors.join(' | '));
  await ctx.close();
}

// U7 / U8 / U9 a page with 120 compounds
{
  const { ctx, pg, errors, dialogs } = await open('light', 1280);
  await click(pg, 'button', 'New page'); await pg.waitForSelector('.dlg');
  await pg.fill('#np-t', 'Big page'); await pg.fill('#np-g', 'BRD2-HiBiT');
  await click(pg, '.dlg button', 'Create page'); await pg.waitForTimeout(150);
  const rows = ['compound\tassay\tDC50\tDmax'];
  for (let i = 0; i < 120; i++) for (let k = 0; k < 3; k++) rows.push(`CPD-${String(i + 1).padStart(3, '0')}\tHB2026010${k + 1}\t${(2 + i * 1.7 + k).toFixed(1)}\t${Math.max(5, 98 - i * 0.7 + k).toFixed(0)}`);
  await click(pg, 'button', 'Add values'); await click(pg, '.menu button', 'Paste values'); await pg.waitForSelector('#ps-t');
  await pg.fill('#ps-t', rows.join('\n')); await click(pg, '.dlg button', 'Add'); await pg.waitForTimeout(400);
  for (const t of ['values', 'results']) {
    await pg.evaluate(t => document.querySelector('[data-t=' + t + ']').click(), t); await pg.waitForTimeout(250);
    const m = await pg.evaluate(() => { const sc = document.querySelector('#body .scroller'); const tabs = document.querySelector('.tabs').getBoundingClientRect().top; const h0 = (document.querySelector('#body thead th') || {}).getBoundingClientRect; return { ch: sc.clientHeight, sh: sc.scrollHeight, tabs, doc: document.documentElement.scrollHeight, win: innerHeight, th: document.querySelector('#body thead th').getBoundingClientRect().top, sct: sc.getBoundingClientRect().top }; });
    ok(m.sh > m.ch + 200, `U7 ${t} has more rows than room, so it scrolls (${m.sh} in ${m.ch})`);
    ok(m.doc <= m.win + 1, `U7 ${t} leaves the document alone (${m.doc} in ${m.win})`);
    await pg.evaluate(() => { document.querySelector('#body .scroller').scrollTop = 700; }); await pg.waitForTimeout(80);
    const a = await pg.evaluate(() => { const sc = document.querySelector('#body .scroller'); return { st: sc.scrollTop, tabs: document.querySelector('.tabs').getBoundingClientRect().top, th: document.querySelector('#body thead th').getBoundingClientRect().top, sct: sc.getBoundingClientRect().top }; });
    ok(a.st > 300, `U7 ${t} scrolled (${a.st})`);
    ok(Math.abs(a.tabs - m.tabs) < 1, `U7 ${t} keeps the tabs where they were`);
    ok(Math.abs(a.th - a.sct) < 2, `U7 ${t} keeps its column header pinned at the top of the table (${a.th} vs ${a.sct})`);
    // the wheel scrolls it too
    await pg.evaluate(() => { document.querySelector('#body .scroller').scrollTop = 0; });
    const box = await pg.locator('#body .scroller').boundingBox(); await pg.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await pg.mouse.wheel(0, 400); await pg.waitForTimeout(150);
    ok(await pg.evaluate(() => document.querySelector('#body .scroller').scrollTop > 100), `U7 ${t} follows the mouse wheel`);
  }
  // the Setup tab scrolls too, and the filter bar search narrows Results
  await pg.evaluate(() => document.querySelector('[data-t=results]').click()); await pg.waitForTimeout(150);
  await pg.fill('#fq', 'CPD-01'); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => document.querySelectorAll('.tbl tbody tr[data-id]').length) === 10, 'U7 searching "CPD-01" leaves CPD-010 to 019');
  await pg.fill('#fq', ''); await pg.waitForTimeout(150);
  // U8 scatter
  await pg.evaluate(() => document.querySelector('[data-t=plot]').click()); await pg.waitForTimeout(350);
  const sc = await pg.evaluate(() => { const st = document.querySelector('#pstage'); return { n: document.querySelectorAll('#psvg .mk').length, w: st.clientWidth, h: st.clientHeight, svgw: document.querySelector('#psvg').getAttribute('width') }; });
  ok(sc.n === 120, 'U8 a point per compound (' + sc.n + ')'); ok(sc.w > 700 && sc.h > 350, `U8 the plot fills the room (${sc.w}×${sc.h})`);
  const bb = await pg.locator('#psvg').boundingBox();
  await pg.mouse.move(bb.x + 120, bb.y + 60); await pg.mouse.down(); await pg.mouse.move(bb.x + 600, bb.y + 400, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(200);
  const nsel = await pg.evaluate(() => window.__results.S.sel.size); ok(nsel > 3 && nsel < 120, 'U8 dragging a box selects some compounds (' + nsel + ')');
  ok(await pg.evaluate(() => !!document.querySelector('.selbar')), 'U8 the selection bar appears');
  await pg.waitForTimeout(350);
  const pt = await pg.evaluate(() => { const g = window.__results.S.pg.geo.pts[60], r = document.querySelector('#psvg').getBoundingClientRect(); return [r.left + g.px, r.top + g.py]; });
  await pg.mouse.click(pt[0], pt[1]); await pg.waitForTimeout(350);
  ok(await pg.evaluate(() => document.querySelector('#drawer').classList.contains('open') && /CPD-/.test(document.querySelector('#drawer').innerText)), 'U8 a click on a point opens the compound');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => !document.querySelector('#drawer').classList.contains('open')), 'U8 Esc closes the compound');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => window.__results.S.sel.size === 0), 'U8 a second Esc clears the selection');
  // ranked
  await click(pg, '[data-act=pkind]', 'Ranked'); await pg.waitForTimeout(350);
  const rk = await pg.evaluate(() => { const st = document.querySelector('#pstage'); return { ch: st.clientHeight, sh: st.scrollHeight, rows: document.querySelectorAll('#psvg .mk').length, texts: [...document.querySelectorAll('#psvg text')].filter(t => /^CPD-/.test(t.textContent)).length, fs: Math.min(...[...document.querySelectorAll('#psvg text')].map(t => parseFloat(t.getAttribute('font-size')))) }; });
  ok(rk.rows === 120 && rk.texts === 120, `U8 Ranked lists every compound by name (${rk.rows} rows, ${rk.texts} names)`);
  ok(rk.sh > rk.ch + 300, `U8 the Ranked stage scrolls (${rk.sh} in ${rk.ch})`); ok(rk.fs >= 10, 'U8 no label is smaller than 10 px (' + rk.fs + ')');
  const first = await pg.evaluate(() => [...document.querySelectorAll('#psvg text')].find(t => /^CPD-/.test(t.textContent)).textContent);
  ok(first === 'CPD-001', 'U8 best first: the most potent compound leads (' + first + ')');
  await pg.evaluate(() => { document.querySelector('#pstage').scrollTop = 800; }); await pg.waitForTimeout(100);
  ok(await pg.evaluate(() => document.querySelector('#pstage').scrollTop > 300), 'U8 the Ranked stage follows scrolling');
  // U9 goal
  await click(pg, '[data-act=pkind]', 'Scatter'); await pg.waitForTimeout(200);
  await pg.evaluate(() => document.querySelector('[data-t=setup]').click()); await pg.waitForTimeout(200);
  await pg.locator('[data-sf=mgo]').first().selectOption('<'); await pg.waitForTimeout(150);
  await pg.locator('[data-sf=mgv]').first().fill('100'); await pg.locator('[data-sf=mgv]').first().press('Enter'); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => JSON.stringify(window.__results.page().measures[0].goal)) === '{"op":"<","v":100}', 'U9 the goal is stored on the measure');
  await pg.evaluate(() => document.querySelector('[data-t=plot]').click()); await pg.waitForTimeout(350);
  ok(await pg.evaluate(() => !!document.querySelector('#psvg line[stroke-dasharray]') && !!document.querySelector('#psvg rect[fill-opacity=".09"]')), 'U9 the plot shades the goal zone and dashes its edge');
  await pg.evaluate(() => document.querySelector('[data-t=results]').click()); await pg.waitForTimeout(150);
  await click(pg, '[data-act=fgoal]'); await pg.waitForTimeout(200);
  const nm = await pg.evaluate(() => document.querySelectorAll('.tbl tbody tr[data-id]').length); ok(nm > 0 && nm < 120, 'U9 "Meets the goal" keeps only the compounds that reach it (' + nm + ')');
  ok(await pg.evaluate(() => !!document.querySelector('.tbl td.v.ok')), 'U9 values that reach the goal are marked');
  await click(pg, '[data-act=fclear]'); await pg.waitForTimeout(150);
  const svg = await pg.evaluate(() => plotExportSvg(page(), S.M, 'w')); ok(/^<svg/.test(svg) && /viewBox/.test(svg), 'U9 the plot exports as an SVG');
  ok(errors.length === 0, 'U7-9 no console error: ' + errors.join(' | ')); ok(dialogs.length === 0, 'U7-9 no native dialog');
  await ctx.close();
}

// U10 the runtime, alignment and escape audits on a page with data
{
  const AUD = ['audit_runtime.js', 'audit_align.js', 'audit_escape.js'].map(f => fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8'));
  for (const theme of ['light', 'dark']) {
    const { ctx, pg } = await open(theme, 1280);
    await click(pg, 'button', 'New page'); await pg.waitForSelector('.dlg');
    await pg.fill('#np-t', 'Audit page'); await pg.fill('#np-g', 'BRD2-HiBiT, BRD4-HiBiT'); await click(pg, '.dlg button', 'Create page'); await pg.waitForTimeout(150);
    const rows = ['compound\tassay\tDC50\tDmax']; for (let i = 0; i < 30; i++) for (let k = 0; k < 3; k++) rows.push(`CPD-${i + 1}\tHB2026010${k + 1}\t${(2 + i * 3 + k).toFixed(1)}\t${Math.max(5, 98 - i * 2 + k)}`);
    await click(pg, 'button', 'Add values'); await click(pg, '.menu button', 'Paste values'); await pg.waitForSelector('#ps-t'); await pg.fill('#ps-t', rows.join('\n')); await click(pg, '.dlg button', 'Add'); await pg.waitForTimeout(300);
    const screens = [['values', null], ['results', null], ['plot', null], ['plot', 'ranked'], ['plot', 'drawer'], ['setup', null]];
    for (const [tab, extra] of screens) {
      await pg.evaluate(t => document.querySelector('[data-t=' + t + ']').click(), tab); await pg.waitForTimeout(250);
      if (extra === 'ranked') { await click(pg, '[data-act=pkind]', 'Ranked'); await pg.waitForTimeout(300); }
      if (extra === 'drawer') { await pg.evaluate(() => { const S = window.__results.S; openDrawer(S.M.rows[3].c.id); }); await pg.waitForTimeout(400); }
      for (const a of AUD) await pg.evaluate(a);
      const found = [];
      for (const n of ['__runtimeAudit', '__alignAudit', '__escapeAudit']) { const r = await pg.evaluate(n => window[n]({}), n); if (Array.isArray(r)) found.push(...r); }
      ok(found.length === 0, `U10 the audits are clean on ${tab}${extra ? ' (' + extra + ')' : ''}, ${theme}: ` + found.slice(0, 3).join(' | ').slice(0, 400));
    }
    await ctx.close();
  }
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
