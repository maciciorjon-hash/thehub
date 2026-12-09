// The plate PNG (Download PNG · Plate PNG) is a figure for a slide, and it is drawn on a canvas: no sweep that reads the DOM sees it.
//
// 2026-12-01, Jon on a D2B screen: "al export las plates … se ve mal … alinea textos, pon las concentraciones en vertical si hace falta
// pero no se pueden superponer". Twenty headers printed over each other, a series down the rows repeated as "3.33 …" in every well,
// compound names on top of the wells, and a plate whose controls were grouped named no compound at all.
// So every fillText of every plate is measured, in the pixels it lands on.
//
//   PP1  no text over another text
//   PP2  no text outside the picture
//   PP3  no concentration cut short
//   PP4  every concentration on the plate is written somewhere, and every compound is named
//   PP5  a name's white chip covers no text but its own
//   PP6  column concentrations all run one way (all level or all upright)
//   PP7  title, legend and key start on one left edge
//   PP8  vehicle wells are not named by a compound a layout left on them (PL8, PS8 the same on paper and on the card)
//   PP9  a series along the columns heads every one of its columns, and a header names every dose under it: also where one
//        block runs its own series (the key under the plate said it, the column was blank)
//
// The same plates on paper (the PDF record and the bench sheet, printPlateHtml): a third drawing, a table, which printed a 384's
// doses nowhere, headers over each other, "0.25ug/m" over "L" and a dose beside its row as "3.…". Measured in print media, laid out.
//   PL1  no text over another text          PL2  no text outside its cell, or off the sheet
//   PL3  no word or value broken mid-word   PL4  nothing cut by its box
//   PL5  every well's concentration is said where that well is read: in it, over its column, beside its row, or in the key
//   PL6  every dose compound is named       PL7  column concentrations all run one way
//
// And the card on the page (platePreviewHtml), the fourth drawing, whose width is the window's: a 384 said no dose at all, twelve names
// read "Compou…", and a control's caption hung out of its block. Measured laid out, at three card widths, in both themes.
//   PS1  no text over another text          PS2  no text outside its well or block, or off the card
//   PS3  no name or value cut or broken mid-word
//   PS4  every well's concentration is said where that well is read: in it, over its column, beside its row, or in the key
//   PS5  every dose compound is named (on its block, over or beside it, or in the key)
//   PS6  column concentrations all run one way, and so do block names of one size
//   PS7  what lies over the wells does not push them apart (the rows keep one height)
//
//   node tools/plate_png_invariants.mjs [--file=apps/labbook/labbook.html] [--out=DIR] [--backup=labbook.json] [--all]
//   --backup reads a notebook export (plain JSON) in a throwaway page and checks its plates too; nothing is written back.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FILE = path.resolve(ROOT, args.file || 'apps/labbook/labbook.html');
const backup = args.backup ? JSON.parse(fs.readFileSync(args.backup, 'utf8')) : null;

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto('file://' + FILE);
await page.waitForFunction('typeof plateToPNG==="function" && typeof PLATE_LAYOUTS!=="undefined" && typeof LB!=="undefined" && LB.data && LB.data.presets');

const res = await page.evaluate(async ({ backup }) => {
  const cases = {};
  const L = id => PLATE_LAYOUTS.find(x => x.id === id);
  PLATE_LAYOUTS.forEach(l => { cases['layout ' + l.id] = l.build({ nCompounds: 20, nConc: 7, nReps: 2 }); });

  cases['layout d2b384, 10 points in duplicate'] = L('d2b384').build({ nCompounds: 14, nConc: 10, nReps: 2, topConc: 1000, df: 3 });
  // Jon's plate: fourteen two-row blocks, two series of ten along the columns.
  const p = newPlate('384'); p.title = 'Echo 384 — compound gradient'; p.groups = {}; p.colLabels = {};
  p.types = L('echo384').build().types;
  for (let r = 0; r < 16; r++) for (let c = 0; c < 24; c++) p.wells[wellIdOf(r, c)] = { typeId: 'blank' };
  for (let k = 0; k < 14; k++) {
    const half = k % 2, blk = k >> 1, gid = 'g' + k; p.groups[gid] = { label: 'Compound ' + (k + 1) };
    for (let r = 1 + blk * 2; r < 3 + blk * 2; r++) {
      for (let i = 0; i < 10; i++) p.wells[wellIdOf(r, 1 + half * 11 + i)] = { typeId: 'treatment', groupId: gid, shade: i / 9 * 0.8 };
      p.wells[wellIdOf(r, 11 + half * 11)] = { typeId: 'dmso' };
    }
  }
  for (let h = 0; h < 2; h++) for (let i = 0; i < 10; i++) p.colLabels[1 + h * 11 + i] = _fmtConc(1000 / Math.pow(3, i));
  cases['two series along the columns'] = p;

  // Two halves of two-row blocks where the last one, a reference, runs its own series: the right-hand columns hold two doses,
  // one per block, and were headed by nothing.
  const own = newPlate('384'); own.groups = {}; own.types = L('echo384').build().types;
  for (let k = 0; k < 14; k++) {
    const half = k < 7 ? 0 : 1, blk = k % 7, gid = 'h' + k; own.groups[gid] = { label: 'CPD' + (100 + k), cpd: true, named: true };
    for (let r = 1 + blk * 2; r < 3 + blk * 2; r++) for (let i = 0; i < 10; i++)
      own.wells[wellIdOf(r, 1 + half * 11 + i)] = { typeId: 'treatment', groupId: gid, compound: 'CPD' + (100 + k), conc: _fmtConc((k === 13 ? 1000 : 1081) / Math.pow(3, i)) };
  }
  cases['one block with its own series'] = own;
  const heads = plateColLabelsOf(own);
  window.__pp9 = [];
  for (let c = 0; c < 24; c++) {
    const doses = [...new Set(Object.keys(own.wells).filter(id => wellRC(id).c === c).map(id => own.wells[id].conc).filter(Boolean))];
    const h = String(heads[c] || '').split(' / ');
    if (doses.length && doses.some(v => !h.includes(v))) window.__pp9.push('column ' + (c + 1) + ' holds ' + doses.join(', ') + ' and is headed "' + (heads[c] || '') + '"');
  }

  // A D2B screen after its picklist: a compound per column, the dose down the rows.
  const filled = (top, rowTop) => {
    const d = L('d2b384').build({ nCompounds: 20, nConc: 7, nReps: 2 });
    Object.keys(d.wells).forEach(id => { const w = d.wells[id], x = wellRC(id); if (w.typeId !== 'treatment') return;
      w.compound = 'SM-CPD-' + String(1000 + x.c); w.conc = _fmtConc((rowTop ? rowTop(x) : top) / Math.pow(3, (x.r - 1) % 7)); });
    return d;
  };
  cases['D2B filled'] = filled(10000);
  // Two different series side by side: neither axis can say it, so the wells have to.
  cases['D2B, two top concentrations'] = filled(0, x => x.c < 11 ? 10000 : 30000);
  const vals = filled(10000); vals.values = { data: {} };
  Object.keys(vals.wells).forEach((id, i) => { if (vals.wells[id].typeId !== 'blank') vals.values.data[id] = 12345.678 + i; });
  cases['D2B with reader values'] = vals;

  // The plate of every preset, as an experiment gets it.
  const P = (LB.data.projects || []).find(x => (x.sections || []).length);
  if (P) Object.keys(LB.data.presets).forEach(key => {
    const tpl = LB.data.presets[key], before = new Set(Object.keys(LB.data.experiments));
    try { buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: presetBase(key), title: key, code: 'PP_' + key, setup: setupDefaultsFor(key), plate: true }); } catch (e) { return; }
    Object.keys(LB.data.experiments).filter(k => !before.has(k)).forEach(k => expPlates(LB.data.experiments[k]).forEach((pl, i) => { cases['preset ' + key + ' #' + (i + 1)] = pl; }));
  });
  if (backup) Object.values((backup.data || backup).experiments || {}).forEach(e => expPlates(e).forEach((pl, i) => { cases['run ' + (e.code || e.id) + ' #' + (i + 1)] = pl; }));

  // Doses by mass in a 96 (long units), and a 384 with doses that belong to no block and no axis.
  const mass = newPlate('96'); mass.groups = {}; mass.colLabels = {}; mass.types = L('ctgdr96').build().types;
  ['1ug/mL', '0.5ug/mL', '0.25ug/mL', '0.125ug/mL', '0.0625ug/mL'].forEach((v, r) => { for (let c = 1; c < 4; c++) mass.wells[wellIdOf(r + 1, c)] = { typeId: 'treatment', conc: c === 3 && r === 0 ? '2ug/mL' : v }; });
  cases['mass doses in a 96'] = mass;
  const loose = newPlate('384'); loose.groups = {}; loose.colLabels = {}; loose.types = L('echo384').build().types;
  [['B3', '3 µM'], ['E9', '750 nM'], ['K20', '12.5 µM']].forEach(([id, v]) => { loose.wells[id] = { typeId: 'treatment', conc: v }; });
  cases['single doses in a 384'] = loose;
  // A vehicle column that kept the name a layout gave it: no drawing may call the DMSO "Compound 7".
  const left = L('ctgdr96').build({ nCompounds: 4, nConc: 11, nReps: 2 });
  Object.keys(left.wells).forEach(id => { const w = left.wells[id]; if (wellRC(id).c === 11) Object.assign(w, { label: 'DMSO', compound: 'Compound 7' }); });
  cases['vehicle with a left-over name'] = left;
  window.__never = { 'vehicle with a left-over name': 'Compound 7' };
  window.__cases = cases;

  // ── measure ────────────────────────────────────────────────────────────────────────────
  const C = CanvasRenderingContext2D.prototype, ft = C.fillText, rr = window._plRoundRect, tb = HTMLCanvasElement.prototype.toBlob;
  let texts = [], chips = [], shot = null;
  const boxOf = (ctx, x0, y0, x1, y1) => {
    const m = ctx.getTransform(), pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b]) => [(m.a * a + m.c * b + m.e) / 2, (m.b * a + m.d * b + m.f) / 2]);
    return { x0: Math.min(...pts.map(q => q[0])), x1: Math.max(...pts.map(q => q[0])), y0: Math.min(...pts.map(q => q[1])), y1: Math.max(...pts.map(q => q[1])), up: Math.abs(m.b) > 0.1 };
  };
  C.fillText = function (t, x, y) {
    if (this.canvas.width > 600 && String(t) !== '') {
      const w = this.measureText(t).width, fs = parseFloat(/([\d.]+)px/.exec(this.font)[1]);
      const left = this.textAlign === 'center' ? x - w / 2 : (this.textAlign === 'right' ? x - w : x);
      texts.push(Object.assign(boxOf(this, left, y - fs * 0.36, left + w, y + fs * 0.36), { t: String(t) }));
    }
    return ft.apply(this, arguments);
  };
  window._plRoundRect = function (ctx, a, b, w, h) {
    if (/255, ?255, ?255, ?0\.[89]/.test(String(ctx.fillStyle))) chips.push(Object.assign(boxOf(ctx, a, b, a + w, b + h), { at: texts.length }));
    return rr.apply(this, arguments);
  };
  HTMLCanvasElement.prototype.toBlob = function () { shot = { w: this.width / 2, h: this.height / 2, url: this.toDataURL('image/png') }; };
  const hit = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.5 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.5;
  const norm = s => String(s).replace(/\s+/g, '');
  const out = [];
  for (const name of Object.keys(cases)) {
    texts = []; chips = []; shot = null;
    const pl = cases[name];
    try { plateToPNG(pl, 'x.png'); } catch (e) { out.push({ name, bad: ['throws: ' + e.message] }); continue; }
    const bad = [], V = plateView(pl);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++)
      if (hit(texts[i], texts[j])) bad.push('PP1 "' + texts[i].t + '" over "' + texts[j].t + '"');
    texts.forEach(q => { if (q.x0 < 0 || q.y0 < 0 || q.x1 > shot.w || q.y1 > shot.h) bad.push('PP2 "' + q.t + '" leaves the picture'); });
    texts.forEach(q => { if (/^[\d.,\s]+[^]*…$|\d\s*…$/.test(q.t)) bad.push('PP3 "' + q.t + '" is cut'); });
    const all = texts.map(q => norm(q.t));
    const concs = new Set(), cpds = new Set();
    Object.values(pl.wells || {}).forEach(w => { if (!w || w.typeId === 'blank') return; if (w.conc && !pl.values) concs.add(norm(w.conc)); });
    // a numbered plate names its conditions in the legend; compounds on dose series must still be named
    (typeof _plNamedBlocks === 'function' ? _plNamedBlocks(V) : (plateGroupBoxes(V).length ? plateGroupBoxes(V) : plateCompoundBoxes(V))).filter(b => _plateBlockIsDose(V, b)).forEach(b => { const w0 = pl.wells[wellIdOf(b.r1, b.c1)]; const n = b.label || (w0 && w0.compound); if (n) cpds.add(norm(n)); });
    concs.forEach(c => { if (!all.some(t => t.includes(c))) bad.push('PP4 concentration ' + c + ' is nowhere on the picture'); });
    cpds.forEach(c => { if (!all.some(t => t.includes(c))) bad.push('PP4 compound ' + c + ' is not named'); });
    if (window.__never[name] && all.some(t => t.includes(norm(window.__never[name])))) bad.push('PP8 the vehicle wells are called ' + window.__never[name]);
    chips.forEach(ch => texts.forEach((q, i) => { if (i !== ch.at && hit(ch, q)) bad.push('PP5 a name chip covers "' + q.t + '"'); }));
    const heads = Object.values(V.colLabels || {}).map(norm);
    const gridTop = Math.min(...texts.filter(q => q.t === 'A').map(q => q.y0));
    const ways = new Set(texts.filter(q => q.y1 < gridTop && heads.includes(norm(q.t))).map(q => q.up));
    if (ways.size > 1) bad.push('PP6 column concentrations run two ways');
    if (pl.title) {
      const title = texts.find(q => q.t === pl.title);
      // below the plate: past the last row letter's row (the letters stand left of the title's edge)
      const letters = texts.filter(q => /^[A-P]$/.test(q.t) && title && q.x1 < title.x0);
      const pitch = letters.length > 1 ? letters[1].y0 - letters[0].y0 : 0;
      const below = Math.max(...letters.map(q => q.y1)) + pitch / 2;
      const key = texts.find(q => q.y0 > below && /^[A-P]\d+–[A-P]\d+$/.test(q.t));
      if (title && key && Math.abs(key.x0 - title.x0) > 0.6) bad.push('PP7 the key starts at ' + key.x0.toFixed(1) + ', the title at ' + title.x0.toFixed(1));
      // the first legend text stands 15px in from its swatch
      const bot = pl.edges && pl.edges.some(n => n.side === 'b');
      const first = (bot || !plateUsedTypes(V).length) ? null : texts.filter(q => q.y0 > below).sort((a, b) => (a.y0 - b.y0) || (a.x0 - b.x0))[0];
      if (title && first && Math.abs(first.x0 - 15 - title.x0) > 0.6) bad.push('PP7 the legend starts at ' + (first.x0 - 15).toFixed(1) + ', the title at ' + title.x0.toFixed(1));
    }
    out.push({ name, bad: [...new Set(bad)], url: shot.url });
  }
  C.fillText = ft; window._plRoundRect = rr; HTMLCanvasElement.prototype.toBlob = tb;
  return out;
}, { backup });

// ── the same plates, on paper ──────────────────────────────────────────────────────────────
await page.emulateMedia({ media: 'print' });
const paper = await page.evaluate(() => {
  const out = [], pr = document.getElementById('print-root');
  const norm = s => String(s).replace(/\s+/g, '').toLowerCase();
  const sheets = { PDF: p => PRINT_CSS + pdPlate(p, null, false), 'bench sheet': p => LAB_CSS + _labPlateHtml(p, 'Plate map') };
  for (const sheet of Object.keys(sheets)) for (const name of Object.keys(window.__cases)) {
    const pl = window.__cases[name];
    let html; try { html = sheets[sheet](pl); } catch (e) { out.push({ name: sheet + ' · ' + name, bad: ['throws: ' + e.message] }); continue; }
    pr.innerHTML = html; pr.style.cssText = 'display:block;position:absolute;left:0;top:0;width:180mm';
    const box = pr.querySelector('.pk-p'); if (!box) continue;
    const bad = [], root = box.getBoundingClientRect();
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), texts = [];
    for (let n; (n = walk.nextNode());) {
      if (!n.nodeValue.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rects = [...rg.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5); if (!rects.length) continue;
      texts.push({ n, t: n.nodeValue.trim(), rects });
      const cell = n.parentElement.closest('td,th'), lim = cell ? cell.getBoundingClientRect() : root;
      // a line box is a little taller than its ink, so the vertical allowance is wider than the sideways one
      if (rects.some(r => r.left < lim.left - 1 || r.right > lim.right + 1 || r.top < lim.top - 2.5 || r.bottom > lim.bottom + 2.5 || r.right > root.right + 1))
        bad.push('PL2 "' + n.nodeValue.trim() + '" leaves its ' + (cell ? 'cell' : 'sheet'));
      const re = /[^\s-]+-?/g;
      for (let m; (m = re.exec(n.nodeValue));) {
        const w = document.createRange(); w.setStart(n, m.index); w.setEnd(n, m.index + m[0].length);
        if ([...w.getClientRects()].filter(r => r.width > 0.5).length > 1) bad.push('PL3 "' + m[0] + '" is broken in two');
      }
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      if (texts[i].rects.some(a => texts[j].rects.some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2.5)))
        bad.push('PL1 "' + texts[i].t + '" over "' + texts[j].t + '"');
    }
    box.querySelectorAll('*').forEach(e => { const cs = getComputedStyle(e);
      if (cs.overflow === 'hidden' && e.tagName !== 'TD' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && e.textContent.trim()) bad.push('PL4 "' + e.textContent.trim().slice(0, 30) + '" is cut'); });
    const tb = box.querySelector('.pk-g');
    if (tb.getBoundingClientRect().right > root.right + 1) bad.push('PL2 the grid is wider than the sheet');
    // ── PL5: found by where things are on the page, not by how the table was built
    const V = plateView(pl), d = plateDims(V), cells = [...tb.querySelectorAll('td,th')].map(e => ({ e, r: e.getBoundingClientRect(), t: norm(e.textContent) }));
    const letters = cells.filter(c => c.e.matches('th.pk-rh') && /^[a-p]$/.test(c.t));
    const rowY = {}; letters.forEach(c => { rowY[c.t.toUpperCase().charCodeAt(0) - 65] = (c.r.top + c.r.bottom) / 2; });
    const gridTop = letters.length ? Math.min(...letters.map(c => c.r.top)) : 0;
    const numbers = cells.filter(c => c.e.tagName === 'TH' && /^\d+$/.test(c.t) && c.r.bottom <= gridTop + 1);
    const numTop = Math.max(...numbers.map(c => c.r.top));
    const colX = {}; numbers.filter(c => Math.abs(c.r.top - numTop) < 1).forEach(c => { colX[+c.t - 1] = (c.r.left + c.r.right) / 2; });
    if (Object.keys(colX).length !== d.c || Object.keys(rowY).length !== d.r) bad.push('PL5 the grid could not be read (' + Object.keys(colX).length + ' columns, ' + Object.keys(rowY).length + ' rows)');
    else {
      const x0 = colX[0], x1 = colX[d.c - 1];
      const keys = [...box.querySelectorAll('.pk-k')].map(k => ({ at: k.querySelector('b').textContent, text: k.querySelector('span').textContent }));
      const covers = (at, r, c) => { const m = /^([A-P])(\d+)–([A-P])(\d+)$/.exec(at);
        if (m) return r >= m[1].charCodeAt(0) - 65 && r <= m[3].charCodeAt(0) - 65 && c >= m[2] - 1 && c <= m[4] - 1;
        return at.split(/[, ]+/).includes(wellIdOf(r, c)) || / \+\d+$/.test(at); };
      Object.keys(pl.wells || {}).forEach(id => {
        const w = pl.wells[id], at = wellRC(id); if (!w || !at || !w.conc || w.typeId === 'blank') return;
        const X = colX[at.c], Y = rowY[at.r], want = norm(w.conc);
        const near = cells.filter(c => (c.r.left < X && c.r.right > X && c.r.top < Y && c.r.bottom > Y)       // the well, or the cell merged over it
          || (c.r.bottom <= gridTop + 1 && c.r.left < X && c.r.right > X)                                     // over its column
          || ((c.r.right < x0 || c.r.left > x1) && c.r.top < Y && c.r.bottom > Y));                           // beside its row
        if (near.some(c => c.t.includes(want))) return;
        const v = _parseConcAny(w.conc);
        if (keys.some(k => { if (!covers(k.at, at.r, at.c)) return false; if (norm(k.text).includes(want)) return true;
          const m = /([\d.]+ ?[^\s\d·,]+) [→–] ([\d.]+ ?[^\s\d·,]+)/.exec(k.text); if (!m) return false;
          const a = _parseConcAny(m[1]), b = _parseConcAny(m[2]); return v >= Math.min(a, b) * 0.999 && v <= Math.max(a, b) * 1.001; })) return;
        bad.push('PL5 ' + id + ' holds ' + w.conc + ' and nothing there says so');
      });
    }
    const all = norm(box.textContent);
    (typeof _plNamedBlocks === 'function' ? _plNamedBlocks(V) : (plateGroupBoxes(V).length ? plateGroupBoxes(V) : plateCompoundBoxes(V))).filter(b => _plateBlockIsDose(V, b)).forEach(b => {
      const w0 = pl.wells[wellIdOf(b.r1, b.c1)], n = b.label || (w0 && w0.compound); if (n && !all.includes(norm(n))) bad.push('PL6 compound ' + n + ' is not named'); });
    if (window.__never[name] && all.includes(norm(window.__never[name]))) bad.push('PL8 the vehicle wells are called ' + window.__never[name]);
    const ways = new Set([...box.querySelectorAll('.pk-g th.pk-ch')].filter(h => h.textContent.trim()).map(h => getComputedStyle(h.firstElementChild || h).writingMode));
    if (ways.size > 1) bad.push('PL7 column concentrations run two ways');
    out.push({ name: sheet + ' · ' + name, bad: [...new Set(bad)] });
  }
  pr.innerHTML = ''; pr.removeAttribute('style');
  return out;
});

// ── the same plates, on the card ───────────────────────────────────────────────────────────
await page.emulateMedia({ media: 'screen' });
const screen = [];
for (const [width, theme] of [[440, 'light'], [300, 'dark'], [640, 'light']]) {
  screen.push(...await page.evaluate(async ({ width, theme }) => {
    const out = [], norm = s => String(s).replace(/\s+/g, '').toLowerCase();
    document.documentElement.setAttribute('data-theme', theme);
    const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:var(--surface);padding:10px;width:' + width + 'px'; document.body.appendChild(host);
    const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const name of Object.keys(window.__cases)) {
      const pl = window.__cases[name];
      host.innerHTML = platePreviewHtml(pl, 'ps', true);
      await new Promise(r => setTimeout(r, 40)); await frame();
      const grid = host.querySelector('.pp-grid'); if (!grid) continue;
      const bad = [], card = host.querySelector('.blk-plate'), cardR = card.getBoundingClientRect();
      const shown = e => { for (let x = e; x && x !== host; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
      const body = [grid, ...card.querySelectorAll('.pp-keys,.pp-leg,.pp-ct')];
      const texts = [];
      body.forEach(root => { const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode());) {
          if (!n.nodeValue.trim() || !shown(n.parentElement)) continue;
          const rg = document.createRange(); rg.selectNodeContents(n);
          const rects = [...rg.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5); if (!rects.length) continue;
          const el = n.parentElement, t = n.nodeValue.trim();
          texts.push({ n, t, rects, el });
          const own = el.closest('.pp-w,.pp-gl,.pp-nb,.pp-cl'), lim = own ? own.getBoundingClientRect() : cardR;
          const turned = getComputedStyle(el).writingMode !== 'horizontal-tb';
          // a line box is a little taller than its ink: across the line the allowance is wider
          const ax = turned ? 3 : 1.5, ay = turned ? 1.5 : 3;
          if (rects.some(r => r.left < lim.left - ax || r.right > lim.right + ax || (!(own && own.matches('.pp-cl')) && (r.top < lim.top - ay || r.bottom > lim.bottom + ay)) || r.right > cardR.right + 1 || r.left < cardR.left - 1))
            bad.push('PS2 "' + t + '" leaves its ' + (own ? own.className.split(' ')[0] : 'card'));
          const re = /[^\s-]+-?/g;
          for (let m; (m = re.exec(n.nodeValue));) { const w = document.createRange(); w.setStart(n, m.index); w.setEnd(n, m.index + m[0].length);
            if ([...w.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5).length > 1) bad.push('PS3 "' + m[0] + '" is broken in two'); }
        } });
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const turned = e => getComputedStyle(e).writingMode !== 'horizontal-tb', both = turned(texts[i].el) && turned(texts[j].el);
        const mx = both ? 2.5 : 1, my = both ? 1 : 2.5;
        // A number and the caption of its own block are compared by their boxes (line-height 1, so the box is the ink's room): a text
        // line box is as tall as the font says, and under a 20 px figure Linux's overlapped the caption below where nothing touched.
        const nb = texts[i].el.closest('.pp-nb'), pair = nb && nb === texts[j].el.closest('.pp-nb');
        const ra = pair ? [texts[i].el.getBoundingClientRect()] : texts[i].rects, rb = pair ? [texts[j].el.getBoundingClientRect()] : texts[j].rects;
        if (ra.some(a => rb.some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > (pair ? 0.5 : mx) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > (pair ? 0.5 : my))))
          bad.push('PS1 "' + texts[i].t + '" over "' + texts[j].t + '"');
      }
      grid.querySelectorAll('*').forEach(e => { if (!shown(e) || !e.textContent.trim()) return; const cs = getComputedStyle(e);
        if (cs.overflow.startsWith('hidden') && !e.matches('.pp-w') && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) bad.push('PS3 "' + e.textContent.trim().slice(0, 30) + '" is cut'); });
      // ── PS4: found by where things are, not by how the grid was built
      const V = plateView(pl), d = plateDims(V);
      const wells = {}; grid.querySelectorAll('.pp-w').forEach(e => { wells[e.getAttribute('data-w') || ''] = e; });
      const all = [...grid.querySelectorAll('.pp-w')];
      const at = (r, c) => all[r * d.c + c].getBoundingClientRect();
      const gl = at(0, 0).left, gr = at(0, d.c - 1).right, gt = at(0, 0).top;
      const keys = [...card.querySelectorAll('.pp-k')].filter(shown).map(k => ({ at: (k.querySelector('b') || {}).textContent || '', text: k.textContent }));
      const covers = (a, r, c) => { let m = /^([A-P])(\d+)–([A-P])(\d+)$/.exec(a);
        if (m) return r >= m[1].charCodeAt(0) - 65 && r <= m[3].charCodeAt(0) - 65 && c >= m[2] - 1 && c <= m[4] - 1;
        m = /^Columns (\d+)–(\d+)$/.exec(a); if (m) return c >= m[1] - 1 && c <= m[2] - 1;
        m = /^Rows ([A-P])–([A-P])$/.exec(a); if (m) return r >= m[1].charCodeAt(0) - 65 && r <= m[2].charCodeAt(0) - 65;
        if (/^Columns /.test(a)) return a.slice(8).split(', ').includes(String(c + 1));
        if (/^Rows /.test(a)) return a.slice(5).split(', ').includes(String.fromCharCode(65 + r));
        return a.split(/, /).includes(wellIdOf(r, c)); };
      Object.keys(pl.wells || {}).forEach(id => {
        const w = pl.wells[id], x = wellRC(id); if (!w || !x || !w.conc || w.typeId === 'blank' || x.r >= d.r || x.c >= d.c) return;
        const R = at(x.r, x.c), X = (R.left + R.right) / 2, Y = (R.top + R.bottom) / 2, want = norm(w.conc);
        if (texts.some(q => { const el = q.el.closest('.pp-w,.pp-cl,.pp-rl,.pl-nt'); if (!el || !norm(el.textContent).includes(want)) return false;
          const e = el.getBoundingClientRect();
          return (e.left <= X && e.right >= X && (e.top <= Y && e.bottom >= Y || e.bottom <= gt + 1))     // the well itself, or over its column
              || ((e.right <= gl + 1 || e.left >= gr - 1) && e.top <= Y + 1 && e.bottom >= Y - 1); })) return;   // beside its row
        const v = _parseConcAny(w.conc);
        if (keys.some(k => { if (!covers(k.at, x.r, x.c)) return false; if (norm(k.text).includes(want)) return true;
          const m = /([\d.]+ ?[^\s\d·,]+) [→–] ([\d.]+ ?[^\s\d·,]+)/.exec(k.text.slice(k.at.length)); if (!m) return false;
          const a = _parseConcAny(m[1]), b = _parseConcAny(m[2]); return v >= Math.min(a, b) * 0.999 && v <= Math.max(a, b) * 1.001; })) return;
        bad.push('PS4 ' + id + ' holds ' + w.conc + ' and nothing there says so');
      });
      const said = norm(texts.map(q => q.t).join(' ')), cut = (/(?:Block names without their shared|# stands for) “([^”]+)”/.exec(card.textContent) || [])[1];
      _plNamedBlocks(V).filter(b => _plateBlockIsDose(V, b)).forEach(b => {
        const w0 = pl.wells[wellIdOf(b.r1, b.c1)], n = b.label || (w0 && w0.compound); if (!n) return;
        if (said.includes(norm(n))) return;
        if (cut && n.startsWith(cut)) { const rest = norm(n.slice(cut.length).replace(/^[\s\-_]+/, ''));
          if (texts.some(q => q.el.closest('.pp-gl') && (norm(q.t) === rest || norm(q.t) === '#' + rest))) return; }
        bad.push('PS5 compound ' + n + ' is not named'); });
      // what is drawn: the folded Summary lists the record as it is
      if (window.__never[name] && said.includes(norm(window.__never[name]))) bad.push('PS8 the vehicle wells are called ' + window.__never[name]);
      const ways = q => new Set([...grid.querySelectorAll(q)].filter(shown).map(e => getComputedStyle(e).writingMode));
      if (ways('.pp-cl span').size > 1) bad.push('PS6 column concentrations run two ways');
      const sizes = {}; [...grid.querySelectorAll('.pp-gl:not(.pp-gl-dose):not(.pp-gl-n)')].forEach(g => { const s = g.querySelector('span'); if (s && shown(s) && s.textContent) (sizes[g.getAttribute('data-sz')] = sizes[g.getAttribute('data-sz')] || new Set()).add(getComputedStyle(s).writingMode); });
      if (Object.values(sizes).some(s => s.size > 1)) bad.push('PS6 block names of one size run two ways');
      const hs = []; for (let r = 0; r < d.r; r++) hs.push(at(r, 0).height);
      const pitch = []; for (let r = 1; r < d.r; r++) pitch.push(at(r, 0).top - at(r - 1, 0).top);
      // rows stand evenly, unless words written beside one row make it taller
      if (!(pl.edges || []).length && Math.max(...pitch) - Math.min(...pitch) > 2) bad.push('PS7 the rows are ' + Math.round(Math.min(...pitch)) + ' to ' + Math.round(Math.max(...pitch)) + ' px apart');
      out.push({ name: 'card ' + width + ' ' + theme + ' · ' + name, bad: [...new Set(bad)] });
    }
    host.remove(); document.documentElement.setAttribute('data-theme', 'light');
    return out;
  }, { width, theme }));
}
const pp9 = await page.evaluate(() => window.__pp9);
await browser.close();

if (args.out) {
  fs.mkdirSync(args.out, { recursive: true });
  res.forEach(r => { if (r.url) fs.writeFileSync(path.join(args.out, r.name.replace(/[^\w#-]+/g, '_') + '.png'), Buffer.from(r.url.split(',')[1], 'base64')); });
}
let failed = 0;
res.concat(paper, screen).forEach(r => { if (!r.bad.length) return; failed++; console.log('✗ ' + r.name); r.bad.slice(0, args.all ? 1e9 : 5).forEach(b => console.log('    ' + b)); if (!args.all && r.bad.length > 5) console.log('    … ' + (r.bad.length - 5) + ' more (--all)'); });
errors.forEach(e => console.log('page error: ' + e));
if (pp9.length) { failed++; console.log('✗ one block with its own series'); pp9.slice(0, 5).forEach(b => console.log('    PP9 ' + b)); }
const presets = res.filter(r => r.name.startsWith('preset ')).length;
if (presets < 10) { console.log('✗ only ' + presets + ' preset plates were built — the check is not looking at them'); failed++; }
if (screen.length < res.length) { console.log('✗ only ' + screen.length + ' plate cards were measured'); failed++; }
if (paper.length < res.length) { console.log('✗ only ' + paper.length + ' printed plates were measured'); failed++; }
console.log((failed || errors.length ? 'FAIL' : 'PASS') + ' — ' + res.length + ' plates (' + presets + ' from presets) as PNG, ' + paper.length + ' on paper, ' + screen.length + ' as cards, ' + failed + ' with findings');
process.exit(failed || errors.length ? 1 : 0);
