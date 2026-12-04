// Lumina, Beacon and Tempo are one way of working: one plate, one tab row, one Setup, one way of saying a bound. Driven with a real mouse and keyboard
// (found 2026-12-04: Beacon had no right-click on a well and a done step with an empty tick, a double-click did nothing in Lumina and Beacon, their arrows
// were dead after a click, Tempo drew a plate of its own, and Export lived in three different places).
//   node tools/platekit_invariants.mjs            --root=<dir> runs it on another copy of the repository
//
// PK1  the plate's stylesheet has one source (tools/platekit) and the three copies are current
// PK2  a well is the same square in all three, in the same kind of grid
// PK3  the gestures are the same: a double-click takes more than the well, the arrows walk after a click (⇧ extends), Esc lets go, right-click opens a menu
// PK4  what applies to the whole analysis closes the tab row: Export (after Analysis settings) at its right end, the menu inside the window and on top at three widths,
//      and an empty app says why there is nothing to export instead of failing
// PK5  Export reads in one order: the workbook first, a table to paste in all three; Tempo's results card no longer repeats them
// PK6  Setup is Assay · Readings · Controls · Compounds · Review in all three, Clear all first in the foot, the name is the Assay ID, nobody explains the walk
// PK7  Clear all asks the same question in all three
// PK8  a potency outside the doses is a bound on screen in Lumina (“> top dose”, flags in words); the files keep the number and the code
// PK9  Tempo's empty Plate tab: the title and the sentence do not overlap
// PK10 Lumina's Setup legend gives each compound its own swatch
// PK11 ⌘Z after Clear all brings Lumina's name back
// PK12 a compound's label on Tempo's plate lies on that compound's own wells
// PK13 a finished step shows its tick in all three
// PK14 an Assay ID typed in Tempo's Setup before the reads goes to the first plate loaded
import { chromium } from 'playwright';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '').slice(7) || path.join(HERE, '..');
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { const m = '✗ ' + name + (detail !== undefined ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''); findings.push(m); console.log('  ' + m); } };

const APPS = {
  lumina: { seed: 'loadLuminaTestData()', plate: `switchTab('input')`, grid: '#well-grid', id: 'pos', sel: 'LM_SEL', dbl: 'A2', walk: ['B3', 'B4 C4'], setup: 'lsOpen', exp: ['#rs-exp-btn', '#rs-exp'], clear: '#lm-wipe', steps: '#lm-steps' },
  beacon: { seed: `loadTestData('gain')`, plate: `switchTab('plate')`, grid: '#well-grid', id: 'pos', sel: 'BM_SEL', dbl: 'A4', walk: ['B3', 'B4 C4'], setup: 'bsOpen', exp: ['#rs-exp-btn', '#rs-exp'], clear: '.bn-clear', steps: '#lm-steps' },
  tempo: { seed: `await tpLoadExample('degradation')`, plate: `tpTab('plate')`, grid: '#tp-pgrid', id: 'id', sel: 'TP.wsel', dbl: 'B3', walk: ['B3', 'B4 C4'], setup: 'tpsOpen', exp: ['#tp-exp-btn', '#tp-exp-menu'], clear: '.bn-clear', steps: '#tp-body' },
};
const browser = await chromium.launch();
async function boot(id, seed = true, width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await pg.route(/^https?:/, r => r.abort());
  await pg.addInitScript(() => { try { localStorage.setItem('assist_seen', '1'); localStorage.setItem('hub_theme', 'light'); } catch (e) {} });
  await pg.goto('file://' + path.join(ROOT, `apps/${id}/${id}.html`)); await pg.waitForTimeout(800);
  await pg.evaluate(() => document.getElementById('dep-stack')?.remove());
  if (seed) { await pg.evaluate(`(async()=>{ ${APPS[id].seed} })()`); await pg.waitForTimeout(1800); }
  return { ctx, pg, errs };
}
const run = (pg, js) => pg.evaluate(`(async()=>{ ${js} })()`);
const section = async (name, fn) => { try { await fn(); } catch (e) { check(name + ' ran to the end', false, String(e && e.message || e).split('\n')[0]); } };

// PK1
await section('PK1', async () => {
  let out = ''; let ok = true;
  try { execFileSync('python3', [path.join(ROOT, 'tools/sync_platekit.py'), '--check'], { stdio: 'pipe' }); } catch (e) { ok = false; out = String(e.stdout || e.message).trim(); }
  check('PK1 the three plate stylesheets are the kit’s', ok, out);
});

const shapes = {};
for (const [id, A] of Object.entries(APPS)) {
  // PK2, PK3, PK13
  await section('PK2/3 ' + id, async () => {
    const { ctx, pg, errs } = await boot(id);
    await run(pg, A.plate); await pg.waitForTimeout(3500);
    const sh = await pg.evaluate(g => { const grid = document.querySelector(g), w = [...grid.querySelectorAll('.well')], r = w.map(e => e.getBoundingClientRect()); return { grid: grid.classList.contains('well-grid'), n: w.length, off: r.filter(b => Math.abs(b.width - b.height) > 1.5).length, radius: getComputedStyle(w[0]).borderTopLeftRadius }; }, A.grid);
    shapes[id] = sh;
    check(`PK2 ${id}: a .well-grid of 96 square .well`, sh.grid && sh.n === 96 && sh.off === 0, sh);
    const done = await pg.evaluate(() => [...document.querySelectorAll('.lm-steps button.done, .lm-steps .done')].map(b => { const n = b.querySelector('.st-i'); return !!n && (n.textContent.trim() !== '' || !!n.querySelector('svg') || getComputedStyle(n, '::before').content.replace(/["\s]/g, '').length > 0 && getComputedStyle(n, '::before').content !== 'none' || getComputedStyle(n, '::after').content !== 'none' && getComputedStyle(n, '::after').content !== 'normal'); }));
    check(`PK13 ${id}: every finished step shows its tick`, done.length > 0 && done.every(Boolean), done);
    const blue = await pg.evaluate(() => { const p = document.createElement('i'); p.style.background = 'var(--accent)'; document.body.appendChild(p); const a = getComputedStyle(p).backgroundColor; p.remove(); return [...document.querySelectorAll('.lm-step.done .st-i')].map(n => getComputedStyle(n).backgroundColor === a); });
    check(`PK13 ${id}: and it is the Hub’s one blue`, blue.length > 0 && blue.every(Boolean), blue);
    const at = async w => { await pg.evaluate(() => scrollTo(0, 0)); return pg.locator(`${A.grid} .well[data-${A.id}="${w}"]`).boundingBox(); };
    const picked = () => pg.evaluate(`Array.from(${A.sel}).sort().join(' ')`);
    let b = await at(A.dbl); await pg.mouse.dblclick(b.x + 8, b.y + 8); await pg.waitForTimeout(300);
    const d = await picked(); check(`PK3 ${id}: a double-click on a compound’s well takes the compound`, d.split(' ').length > 1 && d.split(' ').includes(A.dbl), d);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
    b = await at(A.walk[0]); await pg.mouse.click(b.x + 8, b.y + 8); await pg.waitForTimeout(200);
    await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('Shift+ArrowDown'); await pg.waitForTimeout(200);
    const w = await picked(); check(`PK3 ${id}: after a click the arrows walk and ⇧ extends`, w === A.walk[1], w);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
    check(`PK3 ${id}: Esc lets the selection go`, (await picked()) === '', await picked());
    b = await at(A.walk[0]); await pg.mouse.click(b.x + 8, b.y + 8, { button: 'right' }); await pg.waitForTimeout(300);
    const menu = await pg.evaluate(() => [...document.querySelectorAll('.ctx')].filter(e => e.getBoundingClientRect().height > 0).map(m => m.innerText.replace(/\n/g, ' | ')).join(' | '));
    check(`PK3 ${id}: right-click on a well opens the plate’s menu: the well, a series, selecting`, menu.startsWith('1 well · ' + A.walk[0]) && /dose series|gradient/i.test(menu) && /Select all of/.test(menu), menu.slice(0, 200));
    check(`PK2 ${id}: no script error on the plate`, errs.length === 0, errs);
    await ctx.close();
  });

  // PK4, PK5
  for (const width of [1440, 1100, 390]) {
    await section(`PK4 ${id} ${width}`, async () => {
      const empty = await boot(id, false, width);
      await empty.pg.click(A.exp[0]); await empty.pg.waitForTimeout(400);
      check(`PK4 ${id} ${width}: Export on an empty app fails quietly`, empty.errs.length === 0, empty.errs);
      await empty.ctx.close();
      const { ctx, pg, errs } = await boot(id, true, width);
      await pg.click(A.exp[0]); await pg.waitForTimeout(700);
      const r = await pg.evaluate(([bs, ms]) => {
        const btn = document.querySelector(bs), m = document.querySelector(ms), end = btn.closest('.tab-end'), nav = document.querySelector('.tabbar, .tabs').getBoundingClientRect(), M = m.getBoundingClientRect();
        const hit = document.elementFromPoint(M.x + M.width / 2, Math.min(M.y + M.height - 10, innerHeight - 6));
        const btns = end ? [...end.querySelectorAll('button')].filter(x => !m.contains(x)) : [];
        return { end: !!end, last: btns.length && btns[btns.length - 1] === btn, first: btns.length > 1 ? btns[0].textContent.trim() : '', gap: end ? Math.round(nav.right - end.getBoundingClientRect().right) : -1, open: m.classList.contains('open'), inside: M.x >= -1 && M.right <= innerWidth + 1, top: m.contains(hit), page: document.documentElement.scrollWidth,
          items: [...m.querySelectorAll('[role=menuitem] b, [role=menuitem] .mk-t')].map(x => x.textContent.trim()) };
      }, A.exp);
      check(`PK4 ${id} ${width}: Export closes the tab row`, r.end && r.last && (width < 700 || (r.gap >= 0 && r.gap <= 20)), r);
      check(`PK4 ${id} ${width}: Analysis settings, where there is one, comes before it`, id === 'beacon' || r.first === 'Analysis settings', r.first);
      check(`PK4 ${id} ${width}: the menu opens inside the window, on top, and the page is no wider`, r.open && r.inside && r.top && r.page <= width, r);
      if (width === 1440) {
        check(`PK5 ${id}: the workbook leads and a table can be copied`, r.items[0] === 'Excel workbook' && r.items.includes('Copy table'), r.items);
        const i = k => r.items.findIndex(x => x.startsWith(k));
        check(`PK5 ${id}: tables to paste, then files, then pictures`, i('Copy table') < i('Plot as image') && (i('Curve PDFs') < 0 || i('Copy table') < i('Curve PDFs')) && (i('Curve PDFs') < 0 || i('Curve PDFs') < i('Plot as image')), r.items);
        if (id === 'tempo') { await pg.keyboard.press('Escape'); await run(pg, `tpTab('results')`); await pg.waitForTimeout(500); const again = await pg.evaluate(() => [...document.querySelectorAll('#pane-results .res-tools button')].map(b => b.textContent.trim()).filter(t => /^(Excel|Copy table)$/.test(t))); check('PK5 tempo: the results card does not repeat Export', again.length === 0, again); }
      }
      check(`PK4 ${id} ${width}: no script error`, errs.length === 0, errs);
      await ctx.close();
    });
  }

  // PK6, PK7
  await section('PK6/7 ' + id, async () => {
    const { ctx, pg } = await boot(id);
    await run(pg, `${A.setup}(0)`); await pg.waitForTimeout(600);
    const s = await pg.evaluate(() => { const d = [...document.querySelectorAll('.setup-overlay')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0)[0]; const lbl = [...d.querySelectorAll('label')].map(l => l.textContent.trim()); return { steps: [...d.querySelectorAll('.setup-stab')].map(b => b.textContent.trim().replace(/^\d+/, '').trim()).join(' · '), foot: ((d.querySelector('.setup-foot button') || {}).textContent || '').trim(), id: lbl.includes('Assay ID'), how: /How it runs/.test(d.textContent) }; });
    check(`PK6 ${id}: Setup is Assay · Readings · Controls · Compounds · Review`, s.steps === 'Assay · Readings · Controls · Compounds · Review', s.steps);
    check(`PK6 ${id}: Clear all comes first in the foot, the name is the Assay ID, the walk is not explained`, s.foot === 'Clear all' && s.id && !s.how, s);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(600);
    await run(pg, A.plate); await pg.waitForTimeout(600);
    await pg.click(A.clear); await pg.waitForTimeout(500);
    const q = await pg.evaluate(() => { const t = [...document.querySelectorAll('body *')].find(e => e.textContent.trim() === 'Clear everything?' && e.getBoundingClientRect().height > 0); return !!t; });
    check(`PK7 ${id}: Clear all asks “Clear everything?”`, q);
    await ctx.close();
  });
}
check('PK2 one corner radius for a well in all three', new Set(Object.values(shapes).map(s => s.radius)).size === 1, shapes);

// PK8, PK10, PK11
await section('PK8', async () => {
  const { ctx, pg } = await boot('lumina');
  await run(pg, `switchTab('results')`); await pg.waitForTimeout(900);
  const r = await pg.evaluate(() => {
    const i = state.fitResults.findIndex(x => x.flagRangeHi || x.flagRangeLo); if (i < 0) return null;
    const x = state.fitResults[i], tr = document.querySelector(`#results-table-wrap tbody tr[data-i="${i}"]`), tds = [...tr.children];
    state.selectedSample = x.sampleId; drawCurve(x.sampleId);
    const cols = getResultColumns(), get = h => cols.find(c => h.test(c.xh)).get(x);
    return { head: [...document.querySelectorAll('#results-table-wrap thead th')].map(t => t.textContent), pot: tds[2].textContent.trim(), tip: (tds[2].querySelector('[title]') || {}).title || '', ci: tds[3].textContent.trim(), flags: tds[tds.length - 1].textContent, foot: document.getElementById('curve-stats').textContent.slice(0, 90), file: get(/^(DC|IC|EC)50_/), code: get(/^Flag_Reason$/), top: fmtPot(Math.pow(10, Math.max(...x.xArr))), fitted: _potPlain(x.ec50M) };
  });
  check('PK8 the example has a compound outside its doses', !!r);
  if (r) {
    check('PK8 on screen it is “> top dose”, with the fitted number in the tooltip and no interval', r.pot === '> ' + r.top && r.tip.includes(r.fitted) && r.ci === '—', r);
    check('PK8 the curve’s footer says the same bound', r.foot.includes('> ' + r.top), r.foot);
    check('PK8 the flag is in words, under Flags, and the first column is the Compound', r.head[0] === 'Compound' && r.head.includes('Flags') && /above the doses/.test(r.flags) && !/>range/.test(r.flags), r);
    check('PK8 the files keep the fitted number and the code', typeof r.file === 'number' && />range/.test(r.code) && String(r.top).indexOf(String(r.file)) !== 0, r);
  }
  await run(pg, `switchTab('input'); lsOpen(2)`); await pg.waitForTimeout(700);
  const sw = await pg.evaluate(() => [...document.querySelectorAll('#ls-mini-c .sx-legend i')].map(i => getComputedStyle(i).backgroundColor + getComputedStyle(i).backgroundImage));
  check('PK10 each entry of the Setup legend has its own swatch', sw.length >= 4 && new Set(sw).size === sw.length, sw);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
  await run(pg, `switchTab('input')`); await pg.waitForTimeout(300);
  await pg.fill('#lm-name', 'PK_RUN_1'); await pg.locator('#lm-name').press('Enter'); await pg.locator('#lm-meta').click();
  await pg.click('#lm-wipe'); await pg.waitForTimeout(300); await pg.click('.hk-back [data-x="1"]'); await pg.waitForTimeout(700);
  const cleared = await pg.evaluate(() => state.assayId + '|' + lmHasReads());
  await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.keyboard.press('Meta+z'); await pg.waitForTimeout(700);
  const back = await pg.evaluate(() => state.assayId + '|' + lmHasReads() + '|' + document.getElementById('lm-name').value);
  check('PK11 Clear all empties the name and ⌘Z brings it back with the readings', cleared === '|false' && back === 'PK_RUN_1|true|PK_RUN_1', { cleared, back });
  await ctx.close();
});

// PK9, PK14
await section('PK9', async () => {
  const { ctx, pg } = await boot('tempo', false);
  const o = await pg.evaluate(() => { const t = document.querySelector('#pane-plate .es-t'), s = document.querySelector('#pane-plate .es-s'), a = document.querySelector('#pane-plate .es-a'); const T = t.getBoundingClientRect(), S = s.getBoundingClientRect(), A = a.getBoundingClientRect(); return { t: T.bottom <= S.top + 1, s: S.bottom <= A.top + 1 }; });
  check('PK9 the empty Plate tab: title, sentence and buttons one under another', o.t && o.s, o);
  await run(pg, `tpsOpen(0)`); await pg.waitForTimeout(500);
  await pg.fill('#tps-name', 'PK_TEMPO_1'); await pg.click('#tps-next'); await pg.waitForTimeout(300); await pg.click('#tps-demo'); await pg.waitForTimeout(2500);
  const n = await pg.evaluate(() => [TP.plates.length && TP.plates[0].name, !!document.querySelector('#tps-tzero'), TP.plates[1] && TP.plates[1].name]);
  check('PK14 the typed Assay ID names the first plate, and its time zero is offered under it', n[0] === 'PK_TEMPO_1' && n[1] && n[2] !== 'PK_TEMPO_1', n);
  await ctx.close();
});
// PK12
await section('PK12', async () => {
  const { ctx, pg } = await boot('tempo');
  await run(pg, `tpTab('plate')`); await pg.waitForTimeout(3500);
  const bad = await pg.evaluate(() => { const p = tpPlate(), z = tpZones(p); return [...document.querySelectorAll('#tp-pgrid .w-zone span')].map(s => { const b = s.getBoundingClientRect(), Z = z[+s.dataset.z]; const x = b.x + b.width / 2, y = b.y + b.height / 2, under = [...document.querySelectorAll('#tp-pgrid .well')].find(e => { const r = e.getBoundingClientRect(); return x >= r.x - 2 && x <= r.right + 2 && y >= r.y - 2 && y <= r.bottom + 2; }); return under && Z.ids.includes(under.dataset.id) ? null : [s.textContent, under && under.dataset.id]; }).filter(Boolean); });
  const count = await pg.evaluate(() => document.querySelectorAll('#tp-pgrid .w-zone span').length);
  check('PK12 every compound label lies on its own wells', count > 0 && bad.length === 0, { count, bad });
  await ctx.close();
});

await browser.close();
console.log(findings.length ? `\n${passed} checks passed, ${findings.length} failed` : `✓ Plate kit: ${passed} checks passed`);
process.exit(findings.length ? 1 : 0);
