// Blot invariants — a figure is somebody's experiment; it must survive the browser, say what it is, and measure
// what is on it.
//
//   BL1  pictures out of localStorage  a figure with large pictures saves a small record, the pictures come back
//                                      after a reload, and a figure or a saved list from before (pictures inline)
//                                      loads, is put aside as it was, and is moved
//   BL2  lanes keep their widths       changing the lane count keeps the widths and label offsets of the lanes that stay
//   BL3  labels are text               formatting survives; scripts, handlers and foreign tags in a label never run
//   BL4  undo                          adding a panel, a setting and a typed label each undo and redo; a word typed is
//                                      one step; ⌘Z works outside a label
//   BL5  export                        the file is named after the proteins, and "Exported" is said when it exists
//   BL6  densitometry                  on a synthetic gel of known band ratios the relative signals are right within 5%,
//                                      the box finds the band, a loading control divides lane by lane, saturation is
//                                      flagged, and the CSV says the same numbers (formula-safe)
//   BL7  kDa markers                   a click places the size picked at that height; the figure and the export draw it there
//   BL8  adjustments                   invert, levels and rotation reach the cropped picture and are remembered
//   BL9  saved figures travel          a saved figure carries references and a preview, is small, and opens on a device
//                                      without the originals from its preview
//   BL10 sync                          a list saved here while offline goes up when the cloud is older
//   BL11 Labbook round trip            Send to Labbook files the figure with its design; Edit in Blot opens it as it was;
//                                      Update replaces the same file and keeps the caption written in Labbook
//   BL13 16-bit scans                  a 16-bit TIFF that uses 0-4000 of 65535 keeps its range (scaled over its own min-max, a straight
//                                      line), where it used to keep 16 grey levels; WhiteIsZero is inverted; 8-bit is untouched
//   BL14 densitometry is on the original  levels and invert set for the figure do not change the numbers: the relative signals of a
//                                      levelled and inverted panel match the gel's, and a stored box from before is migrated
//   BL15 keyboard and names            every dialog is role=dialog with its title as its name, takes focus, keeps Tab inside, closes on Esc
//                                      and returns focus; close buttons are named; editable labels are textboxes with a name and a
//                                      focus ring; the steppers are named and 24px wide; the toast is role=status; the state colours exist
//   BL16 shapes are data              a hostile list is cleaned (types, ranges, colours, ids, 200 at most); a typed text never runs;
//                                      shapes come back after a reload and travel in a portable copy and a preset
//   BL17 drawing and undo              an arrow dragged, or clicked, lands where it was drawn; one undo step each; Format opens and closes
//   BL18 what you see is exported      the box, the arrow beyond the figure and the text are in the PNG; the export widens for what overhangs
//   BL19 the pointer                   Shift squares, a drag and the arrow keys move, a handle resizes, the round handle rotates,
//                                      duplicate / order / align / lock / delete
//   BL20 text                          typing in a box, a double-click edits, an emptied text goes, typing is one undo step, the asterisk
//   BL21 the ribbon                    tabs, Format as a contextual tab, ids and labels kept, the Text group dimmed until a label is chosen
//   BL22 fill the lane labels          10 µM ÷3 ×8 gives 10 µM … 4.6 nM; units carry; hostile inputs; apply and undo
//   BL23 drop anywhere                 a picture dropped on the page fills the first empty panel (or adds one) and opens the crop
//   BL24 ladders are the makers'        every ladder is the list its maker publishes (the lists are pinned here: an edit has to be made twice), in
//        lists                          order, with its reference bands among its sizes; DNA says bp and groups thousands; an older, unverified
//                                      ladder keeps its markers as custom sizes; custom sizes are cleaned
//   BL25 a size from a height          markers on a known curve give back the size between them, exactly at each marker, never outside the first
//                                      and last, never past a neighbour; fewer than two or out of order is said, not fitted
//   BL26 snap to the band              a click near a band lands on its centre, a click far from any does not move, a faint ripple does not
//                                      beat a real band, both polarities; Alt places exactly; the toggle is respected; a band holds one marker
//   BL27 Measure                       a click reads the size, outside the markers is refused with the reason, Add as label makes a text shape
//   BL28 SVG export                    the same drawing as the PNG, written as SVG: well-formed, text stays text and typed text cannot become
//                                      markup, every annotation is its own group under Annotations, the picture is embedded unchanged,
//                                      the export widens for what overhangs, raster of the SVG matches the PNG, the menu downloads it
//   BL29 select and right-click        Shift-drag on a picture selects what the box touches (and keeps the selection it began with, and does not pan the
//                                      crop), ⌘A selects the panel's annotations, right-click on an annotation selects it and offers duplicate,
//                                      lock, order and delete (disabled while locked), right-click on a picture offers its tools
//   BL30 label direction                vertical, angled and horizontal each really turn the lane labels (they did nothing: the CSS was dropped in a
//                                      restyle), above and below the blot, and the label zone holds them (nothing past the zone, none over the picture)
//   BL31 lanes marked by hand          FIG.laneX puts every label, condition cell, bracket and densitometry strip on the lane's own centre; a hostile
//                                      laneX is dropped; adding and removing a lane takes its label, its row cells and its bracket with it
//   BL32 the Lanes tool                handles, a click adds a lane in its place, a drag moves one (never past a neighbour), the cross removes it, Find
//                                      lanes reads a gel, Done / Esc / another tab leave the tool, an unchanged visit leaves equal columns
//   BL33 labels do not collide         long horizontal labels overlap without the rule and do not with it; a label moved by hand stays put and the rest
//                                      make way; the zone grows to hold the lifted ones; the export has them where the screen does
//   BL34 labels are dragged            a press that moves drags a label in both axes (Shift one axis, snap to the centre, Alt exact), a press that stays
//                                      is a click with a caret, saved, one undo step, in the SVG where it is on the screen
//   BL35 conditions                    titles end on one line and inside the figure (the column widens for the widest, also while typing); a text row takes
//                                      free text per cell, a spreadsheet row pasted fills it, text is never markup; a dot is dragged and still toggles
//   BL36 a tool can be left            Markers / Measure / Lanes each have Done beside the tabs (also with the ribbon folded), Esc and another tab leave them
//   BL37 hostile figures               a saved figure, preset or portable file with the wrong types (a lane count of "x", a group that is a string, a
//                                      panel that is a number, a laneX of true) opens as a figure and renders and exports; a figure that cannot be read opens blank
//   BL38 lanes by hand, measured       densitometry reads the strip between the marked lanes (bands at uneven lanes give their own ratios, where equal columns
//                                      mix them), Find lanes honours a letterboxed picture, presets and portable copies carry positions, text rows and dots
//   BL39 snap to lanes and bands       a lane handle dragged near a band settles on its centre (Alt, the checkbox, or nothing within reach: it stays where
//                                      it is dropped); a label, a condition dot and a text annotation dragged near a lane's centre settle on it, any lane's
//   BL40 right-click acts where you click   a lane label, a condition or text row (and its cells), a group bracket, a panel and its gutters each have their own menu (the
//                                      editable labels too: the browser's menu is replaced by Cut / Copy / Paste there); add and remove a lane keep equal columns equal
//                                      and carry the label, row cells and brackets; a row moves up and down (menu and hover arrows); a panel is removed, moved or added
//                                      below from its own menu; every one comes back with ⌘Z
//   BL41 Markers tab, gel systems      Markers is a tab of its own (always in the ribbon: opening it starts the tool, another tab or Done leaves it and goes back),
//                                      PageRuler Plus has Thermo's sizes for Tris-Glycine, Tris-Acetate and Bis-Tris MOPS / MES (a panel that has markers is asked
//                                      before they are taken off), and placing a size redraws the size column, not the pictures
//   BL43 New blot and History          both are buttons in the ribbon's own row (they were inside ⋯, and there was no new blot, only a reset); a figure with a
//                                      picture is one History entry kept up to date; New blot keeps it and starts empty or with the same labels; opening an
//                                      earlier one keeps what was on screen, and undo cannot write one figure over the other; nothing goes to the cloud
//                                      before it is read, and what was kept meanwhile is added to it
//   BL44 a late picture               a picture that finishes loading after its panel was removed, moved, or another figure was opened goes where it was
//                                      meant for or nowhere (never an error, never into the other figure); the file input does nothing without a panel
//   BL45 Markers ribbon               one Done (beside the tabs, not a second one in the tab), no "Placed / none yet" group before a size is placed, and placed
//                                      sizes come after the groups that stay put, so placing one moves nothing in the first row
//   BL12 layout                        escape, runtime and alignment audits on the figure and every dialog, 1440/1024/390,
//                                      both themes
//
//   node tools/blot_invariants.mjs [--only=BL1,BL6] [--file=apps/western-blot/western-blot.html]      exit 1 on any finding
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const FILE = arg('file', 'apps/western-blot/western-blot.html');
const only = arg('only', '');
const run = id => !only || only.split(',').includes(id);
const findings = []; let passed = 0;
const bad = (inv, msg) => findings.push(`✗ ${inv} — ${msg}`);
const ok = () => { passed++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function guard(inv, fn) { try { await fn(); } catch (e) { bad(inv, 'threw: ' + String(e && e.message || e).split('\n')[0]); } }

const freePort = () => new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const port = await freePort();
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}`;
for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/CLAUDE.md'); if (r.ok) break; } catch (e) {} await sleep(120); }
const URL = BASE + '/' + FILE;

const browser = await chromium.launch();
async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1440, height: opts.h || 900 } });
  await ctx.addInitScript(([t, ls]) => { try { localStorage.setItem('hub_theme', t); if (ls) Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); } catch (e) {} }, [opts.theme || 'light', opts.ls || null]);
  const page = await ctx.newPage(); page.errs = [];
  page.on('pageerror', e => page.errs.push(e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.goto(URL); await page.waitForFunction(() => typeof FIG === 'object' && FIG && typeof blotUndo === 'function', null, { timeout: 15000 }); await sleep(400);
  return page;
}

// In the page: a synthetic gel — 12 equal lanes, one dark Gaussian band per lane with the given darkness.
const GEL = `window.__gel = function(amps, opts){
  opts = opts || {}; var W = 600, H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
  var id = x.createImageData(W, H), d = id.data, n = amps.length, sig = opts.sigma || 5, y0 = opts.y || 60, seed = 7;
  function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var y = 0; y < H; y++) for (var xx = 0; xx < W; xx++) {
    var L = Math.min(n - 1, Math.floor(xx / (W / n))), cx = (L + 0.5) * W / n, hw = W / n * 0.36, edge = Math.max(0, 1 - Math.max(0, Math.abs(xx - cx) - hw) / 3);
    var g = Math.exp(-((y - y0) * (y - y0)) / (2 * sig * sig)), v = 245 * (1 - Math.min(1, amps[L] * g * edge)) + (rnd() - 0.5) * (opts.noise == null ? 4 : opts.noise);
    v = Math.max(0, Math.min(255, v)); var i = (y * W + xx) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  x.putImageData(id, 0, 0); return c.toDataURL('image/png'); };
window.__noise = function(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), id = x.createImageData(w, h), d = id.data, s = 3;
  for (var i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (i % 4 === 3) ? 255 : s & 255; } x.putImageData(id, 0, 0); return c.toDataURL('image/png'); };`;

if (run('BL1')) await guard('BL1', async () => {
  const p = await open();
  const r = await p.evaluate(GEL + `;(async () => {
    var big = __noise(1400, 900); FIG.panels[0].src = big; FIG.panels[0].cropped = big; FIG.panels[0].prot = 'BRD4'; save(); render();
    await new Promise(r => setTimeout(r, 500));
    var st = localStorage.getItem('blot_figure'); return { mb: big.length / 1e6, kb: st.length / 1024, inline: st.indexOf('data:image') >= 0 }; })()`);
  r.mb > 2 ? ok() : bad('BL1', 'the test picture is too small to prove anything');
  !r.inline && r.kb < 20 ? ok() : bad('BL1', `the saved figure still carries its pictures (${r.kb.toFixed(0)} KB in localStorage)`);
  await p.reload(); await p.waitForFunction(() => typeof FIG === 'object' && FIG && FIG.panels[0] && /^data:/.test(FIG.panels[0].cropped || ''), null, { timeout: 8000 }).catch(() => {});
  const back = await p.evaluate(() => ({ img: /^data:image/.test(FIG.panels[0].cropped || ''), onScreen: !!document.querySelector('.panel-blot .blot-img'), prot: FIG.panels[0].prot }));
  back.img && back.onScreen && back.prot === 'BRD4' ? ok() : bad('BL1', 'the picture did not come back after a reload');
  await p.context().close();
  // From before: a figure and a saved list with their pictures inline.
  const old = await open();
  const legacy = await old.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]);
    var fig = JSON.parse(JSON.stringify(FIG)); fig.panels[0].src = g; fig.panels[0].cropped = g; fig.panels[0].prot = 'Old';
    return { fig: JSON.stringify(fig), store: JSON.stringify({ history: [{ ts: 1, fig: fig }], presets: [], updated: 5 }) }; })()`);
  await old.context().close();
  const p2 = await open({ ls: { blot_figure: legacy.fig, blot_store: legacy.store } });
  await sleep(1500);
  const m = await p2.evaluate(async () => {
    var kv = await _bIdb('kv', 'readonly', st => st.getAllKeys()), h = BSTORE.history[0];
    return { keys: kv || [], fig: /^data:/.test(FIG.panels[0].cropped || ''), prot: FIG.panels[0].prot, ls: localStorage.getItem('blot_figure').indexOf('data:image') >= 0,
      ref: h && /^idb:/.test(h.fig.panels[0].cropped || ''), pv: !!(h && h.pv && Object.keys(h.pv).length), storeInline: localStorage.getItem('blot_store').indexOf('data:image/png') >= 0 };
  });
  m.fig && m.prot === 'Old' ? ok() : bad('BL1', 'a figure saved before the move did not load with its picture');
  !m.ls ? ok() : bad('BL1', 'a figure from before was not moved out of localStorage');
  m.keys.indexOf('figure-before-idb') >= 0 && m.keys.some(k => /^store-before-idb-/.test(k)) ? ok() : bad('BL1', 'the figure and the list from before were not put aside first: ' + m.keys.join(','));
  m.ref && m.pv && !m.storeInline ? ok() : bad('BL1', 'a saved figure from before was not moved to references with a preview');
  p2.errs.length ? bad('BL1', 'errors: ' + p2.errs.join(' | ')) : ok();
  await p2.context().close();
});

if (run('BL2')) await guard('BL2', async () => {
  const p = await open();
  const r = await p.evaluate(() => { FIG.laneWeights = [3,1,1,1,1,1,1,1,1,1,1,2]; FIG.laneLabelOffsetX = [6,0,0,0,0,0,0,0,0,0,0,-4]; save();
    setLaneCount(14); var a = laneWeightsArr(FIG).slice(0, 2), off14 = laneLabelOffsetXArr(FIG)[0];
    setLaneCount(10); var b = laneWeightsArr(FIG).slice(0, 2);
    setLaneCount(12); return { a, off14, b, n: laneWeightsArr(FIG).length }; });
  r.a[0] === 3 && r.off14 === 6 ? ok() : bad('BL2', 'adding a lane reset the widths or label offsets: ' + JSON.stringify(r));
  r.b[0] === 3 && r.n === 12 ? ok() : bad('BL2', 'removing lanes reset the widths of the lanes that stay');
  await p.context().close();
});

if (run('BL3')) await guard('BL3', async () => {
  const p = await open();
  const r = await p.evaluate(async () => {
    window.__x = 0;
    var bad = ['<img src=x onerror="window.__x++">', '<svg onload="window.__x++"></svg>', '<script>window.__x++<\/script>', '<a href="javascript:window.__x++">a</a>', '<span style="background:url(javascript:window.__x++);color:red">c</span>', '<iframe srcdoc="<script>parent.__x++<\/script>"></iframe>'];
    FIG.lanes[0] = '<b>DMSO</b>' + bad[0]; FIG.panels[0].prot = '<i>BRD4</i>' + bad[1]; FIG.panels[0].kda = '70' + bad[2]; FIG.groups = [{ from: 1, to: 3, label: 'grp' + bad[3] }];
    FIG.condRows = [{ label: 'cmp' + bad[4] + bad[5], on: [] }]; render(); await new Promise(r => setTimeout(r, 300));
    var fig = document.getElementById('figure');
    return { x: window.__x, b: !!fig.querySelector('.lane-cell b'), i: !!fig.querySelector('.panel-prot i'), red: !!fig.querySelector('.cond-band span[style*="color"]'),
      foreign: fig.querySelectorAll('img:not(.blot-img),script,iframe,a[href],[onerror],[onload]').length };
  });
  r.x === 0 ? ok() : bad('BL3', 'markup in a label ran');
  r.foreign === 0 ? ok() : bad('BL3', `${r.foreign} foreign elements reached the figure from labels`);
  r.b && r.i && r.red ? ok() : bad('BL3', 'cleaning took the formatting with it (bold / italic / colour)');
  await p.context().close();
});

if (run('BL4')) await guard('BL4', async () => {
  const p = await open();
  const r = await p.evaluate(async () => {
    var o = {}; _uReset();
    var n0 = FIG.panels.length; addPanel(); o.added = FIG.panels.length === n0 + 1;
    setGap(30); blotUndo(); o.gapBack = FIG.gap === 10; blotUndo(); o.panelBack = FIG.panels.length === n0; blotRedo(); o.redo = FIG.panels.length === n0 + 1;
    var lbl = document.querySelector('.panel-prot .lbl-in'); lbl.focus();
    for (var w of ['G', 'GA', 'GAP', 'GAPDH']) { lbl.innerHTML = w; lbl.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 60)); }
    lbl.blur(); var depth = UNDO.length; blotUndo(); o.word = FIG.panels[0].prot === '' && UNDO.length === depth - 1;
    blotRedo();
    document.body.focus(); var e = new KeyboardEvent('keydown', { key: 'z', metaKey: true, ctrlKey: true, bubbles: true, cancelable: true }); document.dispatchEvent(e); o.kb = FIG.panels[0].prot === '';
    o.btn = !document.getElementById('tb-undo').disabled;
    return o;
  });
  r.added && r.gapBack && r.panelBack && r.redo ? ok() : bad('BL4', 'add panel / gap did not undo and redo: ' + JSON.stringify(r));
  r.word ? ok() : bad('BL4', 'a word typed in a label was not one undo step');
  r.kb ? ok() : bad('BL4', '⌘Z outside a label did not undo');
  r.btn ? ok() : bad('BL4', 'the Undo button stays disabled with steps to undo');
  await p.context().close();
});

if (run('BL5')) await guard('BL5', async () => {
  const p = await open();
  const r = await p.evaluate(GEL + `;(async () => { var g = __gel([.6,.6,.6,.6,.6,.6,.6,.6,.6,.6,.6,.6]); FIG.panels[0].cropped = g; FIG.panels[0].src = g; FIG.panels[0].prot = 'BRD4'; FIG.panels[1].prot = '<b>GAPDH</b>'; save(); render();
    var got = [], said = [], tt = window.toast; window.toast = function(m){ said.push([m, got.length]); tt(m); }; window.downloadBlob = function(b, n){ got.push({ n: n, size: b.size, type: b.type }); };
    await doExport('png'); await doExport('pdf'); return { got: got, said: said }; })()`);
  r.got.length === 2 && r.got[0].n === 'BRD4_GAPDH_blot.png' && r.got[1].n === 'BRD4_GAPDH_blot.pdf' ? ok() : bad('BL5', 'export names: ' + r.got.map(g => g.n).join(', '));
  r.got.every(g => g.size > 1000) ? ok() : bad('BL5', 'an export was empty');
  const done = r.said.filter(s => /^Exported/.test(s[0]));
  done.length === 2 && done[0][1] >= 1 && done[1][1] >= 2 ? ok() : bad('BL5', '"Exported" was said before the file existed');
  await p.context().close();
});

if (run('BL6')) await guard('BL6', async () => {
  const p = await open();
  const amps = [0.15, 0.3, 0.6, 0.9, 0.45, 0.2, 0.05, 0.75, 0.3, 0.6, 0.15, 0.9], lcA = [0.5, 0.5, 0.25, 0.5, 0.5, 1.0, 0.5, 0.5, 0.5, 0.25, 0.5, 0.5];
  const r = await p.evaluate(GEL + `;(async (A, B) => {
    FIG.panels[0].cropped = __gel(A); FIG.panels[0].src = FIG.panels[0].cropped; FIG.panels[0].prot = 'Target';
    FIG.panels[1].cropped = __gel(B, { sigma: 4 }); FIG.panels[1].src = FIG.panels[1].cropped; FIG.panels[1].prot = 'GAPDH';
    FIG.panels.push(newPanel('Sat', '')); FIG.panels[2].cropped = __gel([1,1,1,1,1,1,1,1,1,1,1,1], { sigma: 10, noise: 0 }); FIG.panels[2].src = FIG.panels[2].cropped;
    save(); render();
    var meas = async i => { var im = await _dnLoad(i); var G = _dnGrey(im); if (!FIG.panels[i].quant){ var a = _dnAuto(G, _dnDarkAuto(G)); FIG.panels[i].quant = { y0: a.y0, y1: a.y1, dark: _dnDarkAuto(G) }; } return dnMeasure(G, FIG.panels[i].quant); };
    openQuant(0); await new Promise(r => setTimeout(r, 400));
    var q = FIG.panels[0].quant, t = await meas(0), l = await meas(1), s = await meas(2);
    dnSetLc('1'); DN.ref = 0; await new Promise(r => setTimeout(r, 500));
    var csv = null; window.downloadBlob = function(b){ b.text().then(x => { csv = x; }); };
    FIG.lanes[3] = '=HYPERLINK("x")'; exportQuantCSV(); await new Promise(r => setTimeout(r, 900));
    var shown = document.getElementById('dn-tbl').textContent;
    closeQuant();
    return { q: q, t: t.map(x => x.vol), l: l.map(x => x.vol), sat: s.map(x => x.sat), tsat: t.map(x => x.sat), csv: csv, shown: shown, dark: q.dark };
  })(${JSON.stringify(amps)}, ${JSON.stringify(lcA)})`);
  r.q.y0 < 0.5 && r.q.y1 > 0.5 && r.q.y1 - r.q.y0 < 0.6 ? ok() : bad('BL6', `the box did not find the band (y ${r.q.y0.toFixed(2)}–${r.q.y1.toFixed(2)})`);
  r.dark === true ? ok() : bad('BL6', 'dark bands on a light film were not recognised');
  const rel = r.t.map(v => v / r.t[0]), want = amps.map(a => a / amps[0]);
  const worst = Math.max(...rel.map((v, i) => Math.abs(v - want[i]) / want[i]));
  worst < 0.05 ? ok() : bad('BL6', `relative band signal off by ${(worst * 100).toFixed(1)}% (got ${rel.map(v => v.toFixed(2)).join(' ')})`);
  const norm = r.t.map((v, i) => v / r.l[i]), nrel = norm.map(v => v / norm[0]), nwant = amps.map((a, i) => (a / lcA[i]) / (amps[0] / lcA[0]));
  const nworst = Math.max(...nrel.map((v, i) => Math.abs(v - nwant[i]) / nwant[i]));
  nworst < 0.06 ? ok() : bad('BL6', `normalised to the loading control off by ${(nworst * 100).toFixed(1)}%`);
  r.sat.every(s => s > 0.005) && r.tsat.every(s => s <= 0.005) ? ok() : bad('BL6', 'saturation: flagged on the clean panel or missed on the saturated one');
  /Loading/.test(r.shown) ? ok() : bad('BL6', 'the table does not show the loading control');
  if (!r.csv) bad('BL6', 'no CSV was written');
  else {
    const lines = r.csv.replace(/^﻿/, '').trim().split(/\r\n/), head = lines[0].split(',');
    lines.length === 13 ? ok() : bad('BL6', `CSV has ${lines.length - 1} lanes`);
    const iRel = head.findIndex(h => /^Target relative/.test(h)), row3 = lines[3].split(',');
    Math.abs(+row3[iRel] - nwant[2]) / nwant[2] < 0.06 ? ok() : bad('BL6', `CSV relative for lane 3 is ${row3[iRel]}, ${nwant[2].toFixed(3)} expected`);
    /'=HYPERLINK/.test(lines[4]) ? ok() : bad('BL6', 'a lane label starting with = left the CSV as a formula');
  }
  p.errs.length ? bad('BL6', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL7')) await guard('BL7', async () => {
  const p = await open();
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); FIG.panels[0].cropped = g; FIG.panels[0].src = g; FIG.panels[0].prot = 'BRD4'; save(); render(); openMarkers(0); })()`);
  await sleep(500);
  const state = await p.evaluate(() => ({ tool: AN.tool, tab: document.getElementById('ribbon').dataset.tab, shown: document.getElementById('rb-tab-markers').classList.contains('on'), dialog: !!document.getElementById('mk-back') }));
  state.tool === 'mk' && state.tab === 'markers' && state.shown && !state.dialog ? ok() : bad('BL7', 'markers did not open in place: ' + JSON.stringify(state));
  const img = async () => p.locator('.panel-blot .blot-img').first().boundingBox();
  let box = await img();
  await p.evaluate(() => { mkSetGel('tg'); mkPick(3); }); // 70 kDa in PageRuler Plus on a Tris-Glycine gel (the default system is Bis-Tris MOPS, 65)
  await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.5);
  const guide = await p.evaluate(() => { var g = document.getElementById('an-mkg-0'); return g && g.style.display !== 'none' && g.querySelector('text').textContent; });
  guide === '70 kDa' ? ok() : bad('BL7', 'the guide does not say which size the next click places: ' + guide);
  await p.mouse.click(box.x + box.width / 2, box.y + box.height * 0.25);
  box = await img();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height * 0.7); // the next size, 55 kDa
  box = await img();
  // drag the 70 kDa dot (left edge of the picture) down to 40% of the height
  const grip = await p.locator('.an-mk-grip[data-k="70"]').boundingBox();
  await p.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2); await p.mouse.down();
  await p.mouse.move(grip.x + grip.width / 2, box.y + box.height * 0.4, { steps: 5 }); await p.mouse.up();
  const r = await p.evaluate(async () => {
    mkDone(); await new Promise(r => setTimeout(r, 200));
    var m = FIG.panels[0].marks, img = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(), mk = [...document.querySelectorAll('.panel-kda .mk')].map(e => { var b = e.querySelector('.mk-t').getBoundingClientRect(); return { k: e.textContent.trim(), y: (b.top + b.height / 2 - img.top) / img.height }; });
    var cv = await renderFigureCanvas(1), x = cv.getContext('2d'), fr = document.getElementById('figure').getBoundingClientRect(), t = document.querySelector('.panel-kda .mk-t').getBoundingClientRect();
    var ov = anOverhang(fr), px = x.getImageData(Math.round(t.left - fr.left + 18 + ov.l + t.width / 2) - 2, Math.round(t.top - fr.top + 18 + ov.t + t.height / 2) - 2, 5, 5).data;
    var dk = 0; for (var q = 4; q < px.length; q += 4) if (px[q] < px[dk]) dk = q;   /* the darkest pixel of a 5x5 patch: a 1 px tick lands on a half pixel under another rasteriser (CI's Linux Chromium drew it 188 grey at the centre) */
    return { m: m, mk: mk, px: [px[dk], px[dk + 1], px[dk + 2]], kdaHidden: !document.querySelector('.panel-kda[data-pi="0"] .lbl-in'), tool: AN.tool, undo: UNDO.length };
  });
  r.m.length === 2 && r.m[0].k === 55 === false ? 0 : 0;
  const m70 = r.m.find(x => x.k === 70), m55 = r.m.find(x => x.k === 55);
  r.m.length === 2 && m70 && Math.abs(m70.y - 0.4) < 0.03 && m55 && Math.abs(m55.y - 0.7) < 0.02 ? ok() : bad('BL7', 'markers stored (70 dragged to .4, 55 at .7): ' + JSON.stringify(r.m));
  r.mk.length === 2 && r.mk.every(x => { var q = r.m.find(y => y.k === +x.k); return q && Math.abs(x.y - q.y) < 0.02; }) ? ok() : bad('BL7', 'the markers are not drawn at their heights: ' + JSON.stringify(r.mk));
  r.px[0] < 160 ? ok() : bad('BL7', 'the export does not draw the marker tick (pixel ' + r.px.join(',') + ')');
  r.kdaHidden ? ok() : bad('BL7', 'with markers set, the single kDa label is still drawn beside them');
  r.tool === 'select' ? ok() : bad('BL7', 'Done did not leave the marker tool');
  p.errs.length ? bad('BL7', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL8')) await guard('BL8', async () => {
  const p = await open();
  const r = await p.evaluate(GEL + `;(async () => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5], { noise: 0 }); FIG.panels[0].src = g; FIG.panels[0].cropped = g; save();
    var px = async u => { var im = new Image(); im.src = u; await im.decode(); var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(5, 5, 1, 1).data[0]; };
    openCrop(0); await new Promise(r => setTimeout(r, 400)); _crop.rect = { x: 0, y: 0, w: el('crop-canvas').width, h: el('crop-canvas').height };
    adjSet('inv', true); confirmCrop(); var inv = await px(FIG.panels[0].cropped), a1 = JSON.stringify(FIG.panels[0].adj);
    openCrop(0); await new Promise(r => setTimeout(r, 400)); var kept = document.getElementById('adj-inv').checked;
    adjSet('inv', false); adjSet('lo', 0); adjSet('hi', 128); confirmCrop(); var lev = await px(FIG.panels[0].cropped);
    openCrop(0); await new Promise(r => setTimeout(r, 400)); adjReset(); adjSet('rot', 12); confirmCrop();
    return { inv: inv, a1: a1, kept: kept, lev: lev, rot: FIG.panels[0].adj && FIG.panels[0].adj.rot }; })()`);
  r.inv < 20 ? ok() : bad('BL8', `invert did not reach the cropped picture (corner ${r.inv}, 245 → ~10 expected)`);
  /"inv":true/.test(r.a1) && r.kept ? ok() : bad('BL8', 'the adjustment was not remembered for the next crop');
  r.lev >= 250 ? ok() : bad('BL8', `levels did not reach the picture (corner ${r.lev})`);
  r.rot === 12 ? ok() : bad('BL8', 'the rotation was not kept');
  await p.context().close();
});

if (run('BL9')) await guard('BL9', async () => {
  const p = await open();
  const r = await p.evaluate(GEL + `;(async () => { var big = __noise(1200, 800); FIG.panels[0].src = big; FIG.panels[0].cropped = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); FIG.panels[0].prot = 'BRD4'; save();
    await saveHistory(); var h = BSTORE.history[0], size = JSON.stringify(BSTORE).length;
    // Another device: none of the pictures are here.
    await _bIdb('img', 'readwrite', st => st.clear()); _bHave.clear();
    FIG = defaultFig(); render(); loadHistoryEntry(0); await new Promise(r => setTimeout(r, 700));
    return { refs: /^idb:/.test(h.fig.panels[0].src) && /^idb:/.test(h.fig.panels[0].cropped), pv: !!(h.pv && h.pv[h.fig.panels[0].id]), size: size,
      loaded: /^data:image\\/jpeg/.test(FIG.panels[0].cropped || ''), prot: FIG.panels[0].prot, srcRef: /^idb:/.test(FIG.panels[0].src || '') }; })()`);
  r.refs && r.pv ? ok() : bad('BL9', 'a saved figure did not keep references and a preview');
  r.size < 150000 ? ok() : bad('BL9', `the saved list is ${Math.round(r.size / 1024)} KB with one figure`);
  r.loaded && r.prot === 'BRD4' ? ok() : bad('BL9', 'on a device without the originals the figure did not open from its preview');
  r.srcRef ? ok() : bad('BL9', 'the original\'s reference was lost when it opened from a preview');
  await p.context().close();
});

if (run('BL10')) await guard('BL10', async () => {
  const p = await open();
  const r = await p.evaluate(() => { var sent = null, ref = { on: function(ev, cb){ cb({ val: function(){ return { updated: 1, history: [], presets: [] }; } }); }, set: function(v){ sent = v; return Promise.resolve(); }, off: function(){} };
    BSTORE.presets = [{ id: 'pr1', name: 'Offline preset', fig: defaultFig() }]; BSTORE.updated = Date.now(); _bFbRef = ref; bInitSync();
    return { sent: !!sent && sent.presets && sent.presets[0] && sent.presets[0].name }; });
  r.sent === 'Offline preset' ? ok() : bad('BL10', 'a list newer here than in the cloud was not sent up');
  await p.context().close();
});

if (run('BL11')) await guard('BL11', async () => {
  const HOST = `<!doctype html><meta charset=utf-8><body style="margin:0">
<iframe id="frame-labbook" src="/apps/labbook/labbook.html" style="width:1300px;height:900px;border:0"></iframe>
<iframe id="frame-blot" src="/${FILE}" style="width:1300px;height:900px;border:0;display:none"></iframe>
<script>window.__acks={}; function show(id){ ['labbook','blot'].forEach(function(k){ document.getElementById('frame-'+k).style.display=k===id?'block':'none'; }); window.__cur=id; }
window.openApp=function(id,tab,item,ctx){ show(id); if(!ctx) return; var rid='r'+Math.random().toString(36).slice(2), msg={type:'dhub:context',version:1,source:ctx.source,target:id,context:ctx,requestId:rid}, n=0;
 (function send(){ if(window.__acks[rid]||n++>10) return; try{ document.getElementById('frame-'+id).contentWindow.postMessage(msg,'*'); }catch(e){} setTimeout(send,250); })(); };
window.addEventListener('message',function(e){ if(e.data&&e.data.type==='dhub:ack') window.__acks[e.data.requestId]=1; });</script>`;
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('lb_backup_nudged', '1'); localStorage.setItem('lb_tour_done', '1'); } catch (e) {} });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.route(BASE + '/__bhost.html', r => r.fulfill({ contentType: 'text/html', body: HOST }));
  await page.goto(BASE + '/__bhost.html');
  const lb = page.frame({ url: /\/apps\/labbook\// }), bl = page.frame({ url: /western-blot/ });
  await lb.waitForFunction(() => window.LB && LB.data && (LB.data.projects || []).length && LB.data.presets, null, { timeout: 25000 });
  await bl.waitForFunction(() => typeof sendToLabbook === 'function', null, { timeout: 15000 });
  const expId = await lb.evaluate(() => { var before = new Set(Object.keys(LB.data.experiments)); var P = LB.data.projects.find(p => (p.sections || []).length);
    openNew(P.id, P.sections[0].id); el('nm-type').value = 'WB'; nmUpdateCode(); nmResetSetup(); nmProtos(); nmSetup(); nmPreview(); createExperiment(); closeNew();
    var id = Object.keys(LB.data.experiments).find(k => !before.has(k)); openExp(id); return id; });
  await bl.evaluate(GEL + `;(() => { var g = __gel([.2,.4,.6,.8,.2,.4,.6,.8,.2,.4,.6,.8]); FIG.panels[0].src = g; FIG.panels[0].cropped = g; FIG.panels[0].prot = 'BRD4'; FIG.panels[1].src = g; FIG.panels[1].cropped = g; FIG.panels[1].prot = 'GAPDH'; FIG.lanes[0] = 'DMSO'; save(); render(); })()`);
  await page.evaluate(() => show('blot'));
  // Blot is opened from an experiment, so Send knows where to go.
  await bl.evaluate(id => { _lbFig = { exp: id }; sendToLabbook(); }, expId);
  await sleep(3500);
  const f1 = await lb.evaluate(id => { var fs = (LB.data.experiments[id].files || []).filter(f => f.blot); return fs.map(f => ({ id: f.id, bid: f.blot.id, panels: f.blot.design.fig.panels.length, pv: Object.keys(f.blot.design.pv || {}).length, name: f.name, cap: f.caption })); }, expId);
  f1.length === 1 && f1[0].panels === 2 && f1[0].pv === 2 ? ok() : bad('BL11', 'Send to Labbook did not file the figure with its design: ' + JSON.stringify(f1));
  f1.length && /BRD4_GAPDH_blot\.png/.test(f1[0].name) ? ok() : bad('BL11', 'the file in Labbook is not named after the proteins');
  if (f1.length) {
    await lb.evaluate(([id, fid]) => { var f = LB.data.experiments[id].files.find(x => x.id === fid); f.caption = 'Written in Labbook'; save(); }, [expId, f1[0].id]);
    // Edit in Blot, from a Blot that has meanwhile moved on to another figure.
    await bl.evaluate(() => { FIG = defaultFig(); FIG.panels[0].prot = 'Other'; _lbFig = null; render(); save(); });
    await page.evaluate(() => show('labbook'));
    const hasBtn = await lb.evaluate(([id, fid]) => { renderEditor(); return !!document.querySelector('[onclick*="openFigureInBlot"]'); }, [expId, f1[0].id]);
    hasBtn ? ok() : bad('BL11', 'Labbook offers no Edit in Blot on the filed figure');
    await lb.evaluate(([id, fid]) => openFigureInBlot('exp:' + id, fid), [expId, f1[0].id]);
    await sleep(2500);
    const opened = await bl.evaluate(() => ({ prots: FIG.panels.map(p => _stripHtml(p.prot)), lane: FIG.lanes[0], img: FIG.panels.every(p => /^data:image/.test(p.cropped || '')), lb: _lbFig && _lbFig.id, btn: (el('exp-labbook') || {}).textContent, kept: BSTORE.history.some(h => (h.fig.panels || []).some(p => p.prot === 'Other')) }));
    opened.prots.join(',') === 'BRD4,GAPDH' && opened.lane === 'DMSO' && opened.img ? ok() : bad('BL11', 'Edit in Blot did not open the figure as it was: ' + JSON.stringify(opened));
    opened.lb === f1[0].bid && /Update in Labbook/.test(opened.btn) ? ok() : bad('BL11', 'Blot does not know it is editing a Labbook figure');
    // The figure Blot had on screen is kept: it had no picture, so nothing needed keeping — only check no error.
    await bl.evaluate(() => { FIG.panels[0].prot = 'BRD4 (24 h)'; save(); render(); sendToLabbook(); });
    await sleep(3500);
    const f2 = await lb.evaluate(id => (LB.data.experiments[id].files || []).filter(f => f.blot).map(f => ({ id: f.id, cap: f.caption, prot: f.blot.design.fig.panels[0].prot })), expId);
    f2.length === 1 && f2[0].id === f1[0].id && f2[0].prot === 'BRD4 (24 h)' ? ok() : bad('BL11', 'Update did not replace the same file: ' + JSON.stringify(f2));
    f2.length && f2[0].cap === 'Written in Labbook' ? ok() : bad('BL11', 'the caption written in Labbook was lost on update');
  }
  errs.length ? bad('BL11', 'errors: ' + errs.slice(0, 3).join(' | ')) : ok();
  await ctx.close();
});

if (run('BL13')) await guard('BL13', async () => {
  const p = await open();
  const r = await p.evaluate(async () => {
    function tiff(w, h, vals, photometric) { const ifdOff = 8, nEnt = 9, dataOff = ifdOff + 2 + nEnt * 12 + 4, buf = new ArrayBuffer(dataOff + w * h * 2), dv = new DataView(buf);
      dv.setUint8(0, 0x49); dv.setUint8(1, 0x49); dv.setUint16(2, 42, true); dv.setUint32(4, ifdOff, true); dv.setUint16(ifdOff, nEnt, true); let o = ifdOff + 2;
      const ent = (tag, type, cnt, val) => { dv.setUint16(o, tag, true); dv.setUint16(o + 2, type, true); dv.setUint32(o + 4, cnt, true); if (type === 3) dv.setUint16(o + 8, val, true); else dv.setUint32(o + 8, val, true); o += 12; };
      ent(256, 3, 1, w); ent(257, 3, 1, h); ent(258, 3, 1, 16); ent(259, 3, 1, 1); ent(262, 3, 1, photometric); ent(273, 4, 1, dataOff); ent(277, 3, 1, 1); ent(278, 3, 1, h); ent(279, 4, 1, w * h * 2);
      dv.setUint32(o, 0, true); for (let i = 0; i < w * h; i++) dv.setUint16(dataOff + i * 2, vals[i], true); return buf; }
    const w = 200, h = 60, vals = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) vals[y * w + x] = Math.round(300 + Math.exp(-((y - 30) ** 2) / 40) * (x > 20 && x < 80 ? 1 : x > 100 && x < 160 ? 0.5 : 0) * 3700);
    const out = {};
    for (const ph of [1, 0]) {
      FIG.panels[0].src = null; loadImageFile(0, new File([tiff(w, h, vals, ph)], 'g' + ph + '.tif', { type: 'image/tiff' })); await new Promise(r => setTimeout(r, 800));
      const im = new Image(); im.src = FIG.panels[0].src; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data; let mn = 255, mx = 0, bandMid = 0, half = 0; for (let i = 0; i < d.length; i += 4) { mn = Math.min(mn, d[i]); mx = Math.max(mx, d[i]); }
      bandMid = d[(30 * w + 50) * 4]; half = d[(30 * w + 130) * 4]; const bg = d[(5 * w + 5) * 4];
      out['p' + ph] = { mn, mx, bandMid, half, bg, flag: FIG.panels[0].bits16 === true }; closeCrop();
    }
    return out;
  });
  const a = r.p1, b = r.p0;
  a.mx - a.mn >= 250 ? ok() : bad('BL13', `a 16-bit scan using 0-4000 came out spanning ${a.mn}-${a.mx} of 255`);
  Math.abs((a.half - a.bg) / (a.bandMid - a.bg) - 0.5) < 0.03 ? ok() : bad('BL13', `a band half as strong is ${(a.half - a.bg)}/${(a.bandMid - a.bg)} of the strong one, not one half`);
  b.mx - b.mn >= 250 && b.bandMid < b.bg ? ok() : bad('BL13', 'a WhiteIsZero 16-bit scan was not inverted and spread');
  a.flag ? ok() : bad('BL13', 'the panel does not remember it was 16-bit');
  await p.context().close();
});

if (run('BL14')) await guard('BL14', async () => {
  const p = await open();
  const amps = [0.15, 0.3, 0.6, 0.9, 0.45, 0.2, 0.05, 0.75, 0.3, 0.6, 0.15, 0.9];
  const r = await p.evaluate(GEL + `;(async A => {
    var g = __gel(A), img = new Image(); img.src = g; await img.decode();
    var pn = FIG.panels[0]; pn.src = g; pn.crop = { x: 0, y: 0, w: 600, h: 120 }; pn.prot = 'T';
    var measure = async () => { pn.quant = undefined; var r = await _dnMeasurePanel(0); return r.map(x => x.vol); };
    pn.cropped = g; pn.adj = null; var plain = await measure();
    var adj = { rot: 0, lo: 90, hi: 170, inv: true }, c = _adjCanvas(img, adj, 1); pn.cropped = c.toDataURL('image/png'); pn.adj = adj;
    var shown = await measure();
    // a box stored before the migration (no v) on an inverted panel: polarity must be flipped, the box kept
    pn.quant = { y0: 0.3, y1: 0.7, dark: false }; var before = JSON.stringify(pn.quant); await _dnMeasurePanel(0);
    return { plain: plain, shown: shown, migrated: pn.quant }; })(${JSON.stringify(amps)})`);
  const rel = v => v.map(x => x / v[0]), want = amps.map(a => a / amps[0]);
  const worst = Math.max(...rel(r.shown).map((v, i) => Math.abs(v - want[i]) / want[i]));
  worst < 0.05 ? ok() : bad('BL14', `levels 90-170 + invert changed the relative signals by ${(worst * 100).toFixed(1)}% (got ${rel(r.shown).map(v => v.toFixed(2)).join(' ')})`);
  const same = Math.max(...r.plain.map((v, i) => Math.abs(v - r.shown[i]) / Math.max(1, v)));
  same < 0.02 ? ok() : bad('BL14', `the same gel gives different signals with and without levels (${(same * 100).toFixed(1)}%)`);
  r.migrated.v === 2 && r.migrated.dark === true && r.migrated.y0 === 0.3 ? ok() : bad('BL14', 'a stored box from before was not migrated (polarity flipped, box kept): ' + JSON.stringify(r.migrated));
  await p.context().close();
});

if (run('BL15')) await guard('BL15', async () => {
  const p = await open();
  await p.evaluate(GEL + `;(() => { var g = __gel([.2,.4,.6,.8,.2,.4,.6,.8,.2,.4,.6,.8]); FIG.panels[0].src = g; FIG.panels[0].cropped = g; FIG.panels[0].prot = 'BRD4'; FIG.panels[0].crop = { x: 0, y: 0, w: 600, h: 120 }; save(); render(); })()`);
  await sleep(300);
  const dialogs = [['crop-back', 'openCrop(0)', 'closeCrop'], ['dn-back', 'openQuant(0)', 'closeQuant'], ['sr-back', 'srOpen()', 'srClose'], ['hist-back', 'openHistoryModal()', 'closeHistoryModal'], ['preset-back', 'openPresetsModal()', 'closePresetsModal']];
  for (const [id, open_, close_] of dialogs) {
    await p.evaluate(() => { const b = document.getElementById('exp-labbook') || document.querySelector('.toolbar .btn'); b && b.focus(); });
    const before = await p.evaluate(() => { const e = document.activeElement; e.setAttribute('data-opener', '1'); return e.tagName; });
    await p.evaluate(open_); await sleep(500);
    const r = await p.evaluate(id => { const b = document.getElementById(id), m = b.querySelector('.modal'), t = m.querySelector('h3'), c = b.querySelector('.iconbtn');
      const f = [...b.querySelectorAll('button,input,select,textarea')].filter(e => e.getClientRects().length && !e.disabled);
      return { role: m.getAttribute('role'), modal: m.getAttribute('aria-modal'), name: !!(t && m.getAttribute('aria-labelledby') === t.id), close: c && c.getAttribute('aria-label'), w: c && c.getBoundingClientRect().width, inside: b.contains(document.activeElement), n: f.length }; }, id);
    if (r.role !== 'dialog' || r.modal !== 'true' || !r.name) bad('BL15', `${id}: role=${r.role} modal=${r.modal} named=${r.name}`); else ok();
    if (r.close !== 'Close' || r.w < 28) bad('BL15', `${id}: the close button is "${r.close}" ${r.w}px`); else ok();
    if (!r.inside) bad('BL15', `${id}: focus did not move into the dialog`); else ok();
    // Tab from the last control stays inside
    const stay = await p.evaluate(id => { const b = document.getElementById(id), f = [...b.querySelectorAll('button,input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e => e.getClientRects().length && !e.disabled); f[f.length - 1].focus(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })); return b.contains(document.activeElement); }, id);
    await p.keyboard.press('Tab'); const stay2 = await p.evaluate(id => document.getElementById(id).contains(document.activeElement), id);
    if (!stay || !stay2) bad('BL15', `${id}: Tab leaves the dialog`); else ok();
    await p.keyboard.press('Escape'); await sleep(350);
    const back = await p.evaluate(id => ({ closed: !document.getElementById(id).classList.contains('open'), opener: document.activeElement && document.activeElement.getAttribute('data-opener') === '1' }), id);
    if (!back.closed) bad('BL15', `${id}: Esc does not close it`); else ok();
    if (!back.opener) bad('BL15', `${id}: focus did not go back to the control that opened it`); else ok();
    await p.evaluate(() => document.querySelectorAll('[data-opener]').forEach(e => e.removeAttribute('data-opener')));
    await p.evaluate(close_ + '()').catch(() => {});
  }
  const q = await p.evaluate(() => {
    const labs = [...document.querySelectorAll('.lbl-in,.grp-lbl')];
    const ring = (() => { const l = document.querySelector('.lane-cell .lbl-in'); l.focus(); const cs = getComputedStyle(l); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; })();
    // the steppers are spread over the ribbon's tabs now (Lanes on Home, Width / Gap / Size on Layout): open each to measure them
    const st = []; for (const t of ['home', 'layout']) { rbTab(t); [...document.querySelectorAll('.rb-pane.on .tb-step button')].forEach(b => st.push({ w: b.getBoundingClientRect().width, n: b.getAttribute('aria-label') })); } rbTab('home');
    const inp = [...document.querySelectorAll('.tb-step input')].map(i => i.getAttribute('aria-label'));
    const root = getComputedStyle(document.documentElement);
    return { labs: labs.length, unnamed: labs.filter(l => l.getAttribute('role') !== 'textbox' || !l.getAttribute('aria-label')).length, ring, smallStep: st.filter(x => x.w < 24 || !x.n).length, inp: inp.filter(x => !x), toast: document.getElementById('toast').getAttribute('role'), tokens: ['--good', '--warn', '--danger', '--shadow-xs'].filter(t => !root.getPropertyValue(t).trim()) };
  });
  q.labs && !q.unnamed ? ok() : bad('BL15', `${q.unnamed} of ${q.labs} editable labels are not named textboxes`);
  q.ring ? ok() : bad('BL15', 'an editable label shows no focus ring');
  !q.smallStep && !q.inp.length ? ok() : bad('BL15', `${q.smallStep} stepper buttons are under 24px or unnamed, ${q.inp.length} unnamed number boxes`);
  q.toast === 'status' ? ok() : bad('BL15', 'the toast is not role=status');
  !q.tokens.length ? ok() : bad('BL15', 'tokens missing: ' + q.tokens.join(', '));
  await p.context().close();
});

// ── Annotations, ribbon, series, drop ───────────────────────────────────────────────────────
// A page with one gel in panel 0 (the others empty), 12 lanes. Shapes are drawn below the top 45px, where the panel's hover bar sits.
const withGel = async (opts) => {
  const p = await open(opts);
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); FIG.panels[0].cropped = g; FIG.panels[0].src = g; FIG.panels[0].prot = 'BRD4'; save(); render(); })()`);
  await sleep(400); return p;
};
const imgBox = p => p.locator('.panel-blot .blot-img').first().boundingBox();
const shapes = p => p.evaluate(() => FIG.panels[0].shapes);
// Open a ribbon tab the way a person does: a click, except on the tab already open (clicking that one folds the ribbon away).
const tab = async (p, n) => { const on = await p.evaluate(n => { var r = document.getElementById('ribbon'); return r.dataset.tab === n && r.dataset.collapsed !== '1'; }, n); if (!on) await p.click('#rb-tab-' + n); };

if (run('BL16')) await guard('BL16', async () => {
  const p = await withGel();
  const r = await p.evaluate(() => {
    window.__x = 0;
    var many = []; for (var i = 0; i < 500; i++) many.push({ t: 'line', x1: 0, y1: 0, x2: 1, y2: 1 });
    var hostile = [
      { t: '__proto__' }, { t: 'constructor' }, { t: 'script' }, null, 5, 'x',
      { t: 'text', s: '<img src=x onerror="window.__x=1">\u0001\u0007ok', x: 'abc', y: NaN, fs: 1e9, col: 'red;background:url(//evil)', ff: '__proto__', op: -4, rot: 1e9, al: 'z' },
      { t: 'rect', x: 1e9, y: -1e9, w: -5, h: Infinity, sw: 1e9, fill: 'url(#x)', fo: 7, dash: 'evil' },
      { t: 'line', x1: null, y1: undefined, x2: '0.5', y2: {}, head: 'both;', hs: 'XL', sw: 0, id: '<b>' },
      { t: 'line', id: 'dup' }, { t: 'line', id: 'dup' }
    ].concat(many);
    var c = anClean(hostile);
    var txt = c.find(s => s.t === 'text'), rect = c.find(s => s.t === 'rect'), ln = c.filter(s => s.t === 'line');
    var ids = c.map(s => s.id), fin = c.every(s => Object.keys(s).every(k => typeof s[k] !== 'number' || isFinite(s[k])));
    FIG.panels[0].shapes = c; render();
    var layer = document.querySelector('.an-layer'), foreign = layer.querySelectorAll('img,script,foreignObject,iframe,style').length;
    var texts = [...layer.querySelectorAll('text')].map(x => x.textContent).join('|');
    return { types: c.every(s => ['line', 'rect', 'ellipse', 'text'].indexOf(s.t) >= 0), n: c.length, txt: txt, rect: rect, ln0: ln[0], uniq: new Set(ids).size === ids.length, fin: fin, x: window.__x, foreign: foreign, texts: texts, dupIds: ids.filter(i => i === 'dup').length, errs: 0 };
  });
  r.n <= 200 ? ok() : bad('BL16', 'a panel took ' + r.n + ' shapes');
  r.types ? ok() : bad('BL16', 'a shape of an unknown type (__proto__, constructor, script) got through');
  r.txt && r.txt.s === '<img src=x onerror="window.__x=1">ok' && r.txt.col === '#111111' && r.txt.ff === 'sans' && r.txt.fs <= 160 && r.txt.op >= 0.05 && r.txt.al === 'c' ? ok() : bad('BL16', 'a hostile text was kept as it came: ' + JSON.stringify(r.txt));
  r.rect && r.rect.fill === null && r.rect.dash === 'solid' && r.rect.fo <= 1 && r.rect.sw <= 24 && r.rect.w > 0 && r.rect.x <= 4 ? ok() : bad('BL16', 'a hostile box was not brought into range: ' + JSON.stringify(r.rect));
  r.ln0 && r.ln0.head === 'none' && r.ln0.hs === 'M' && /^[\w-]{1,24}$/.test(r.ln0.id) ? ok() : bad('BL16', 'a hostile line kept a bad head or id: ' + JSON.stringify(r.ln0));
  r.uniq && r.dupIds <= 1 ? ok() : bad('BL16', 'two shapes share an id');
  r.fin ? ok() : bad('BL16', 'a shape holds a number that is not finite');
  r.x === 0 && r.foreign === 0 ? ok() : bad('BL16', 'markup in a text ran or reached the page (x=' + r.x + ', ' + r.foreign + ' foreign)');
  r.texts.indexOf('<img src=x') >= 0 ? ok() : bad('BL16', 'the typed text is not shown as text: ' + r.texts);
  // survives: reload, portable copy, preset
  const keep = await p.evaluate(async () => {
    FIG.panels[0].shapes = anClean([{ t: 'line', x1: .1, y1: .6, x2: .3, y2: .6, head: 'end', col: '#c04040' }, { t: 'text', x: .6, y: .7, s: 'HA' }]); save(); render();
    var port = await _bPortable(FIG), back = await _bFromPortable(JSON.parse(JSON.stringify(port)));
    var pre = JSON.parse(JSON.stringify(FIG)); pre.panels.forEach(q => { q.src = null; q.crop = null; q.cropped = null; });
    var mig = migrateFig(JSON.parse(JSON.stringify(pre)));
    return { portable: back.fig.panels[0].shapes.length, preset: mig.panels[0].shapes.length, col: back.fig.panels[0].shapes[0].col };
  });
  keep.portable === 2 && keep.preset === 2 && keep.col === '#c04040' ? ok() : bad('BL16', 'shapes did not travel with the figure: ' + JSON.stringify(keep));
  await p.reload(); await p.waitForFunction(() => typeof FIG === 'object' && FIG && FIG.panels[0].cropped, null, { timeout: 15000 }); await sleep(400);
  const after = await shapes(p);
  after.length === 2 && after[1].s === 'HA' ? ok() : bad('BL16', 'the shapes did not come back after a reload: ' + JSON.stringify(after));
  p.errs.length ? bad('BL16', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL17')) await guard('BL17', async () => {
  const p = await withGel();
  const box = await imgBox(p);
  await tab(p, 'insert'); await p.click('[data-tool="arrow"]');
  const u0 = await p.evaluate(() => UNDO.length);
  await p.mouse.move(box.x + box.width * .8, box.y + box.height * .6); await p.mouse.down();
  await p.mouse.move(box.x + box.width * .55, box.y + box.height * .75, { steps: 8 }); await p.mouse.up(); await sleep(150);
  let s = await shapes(p);
  s.length === 1 && s[0].head === 'end' && Math.abs(s[0].x1 - .8) < .01 && Math.abs(s[0].x2 - .55) < .01 && Math.abs(s[0].y1 - .6) < .02 && Math.abs(s[0].y2 - .75) < .02 ? ok() : bad('BL17', 'an arrow drawn by dragging is not where it was drawn: ' + JSON.stringify(s));
  const st = await p.evaluate(() => ({ tool: AN.tool, tab: document.getElementById('ribbon').dataset.tab, sel: AN.ids.length, u: UNDO.length }));
  st.tool === 'select' && st.tab === 'format' && st.sel === 1 ? ok() : bad('BL17', 'after drawing: tool/tab/selection ' + JSON.stringify(st));
  st.u === u0 + 1 ? ok() : bad('BL17', 'drawing an arrow is ' + (st.u - u0) + ' undo steps, not one');
  // a click, not a drag, points at what was clicked
  await tab(p, 'insert'); await p.click('[data-tool="arrow"]');
  await p.mouse.click(box.x + box.width * .3, box.y + box.height * .85); await sleep(120);
  s = await shapes(p); const a2 = s[1];
  a2 && Math.abs(a2.x2 - .3) < .005 && Math.abs((a2.x1 - a2.x2) * box.width - 48) < 1.5 && a2.head === 'end' ? ok() : bad('BL17', 'a click did not make a 48px arrow pointing at it: ' + JSON.stringify(a2));
  // undo / redo walk back through them
  await p.evaluate(() => blotUndo()); s = await shapes(p);
  s.length === 1 ? ok() : bad('BL17', 'undo did not remove the second arrow');
  await p.evaluate(() => blotUndo()); s = await shapes(p);
  s.length === 0 ? ok() : bad('BL17', 'undo did not remove the first arrow');
  const gone = await p.evaluate(() => ({ layer: document.querySelectorAll('.an-s').length, sel: AN.ids.length, tabHidden: document.getElementById('rb-tab-format').hidden }));
  gone.layer === 0 && gone.sel === 0 && gone.tabHidden ? ok() : bad('BL17', 'after undo the layer, the selection or the Format tab still show it: ' + JSON.stringify(gone));
  await p.evaluate(() => { blotRedo(); blotRedo(); }); s = await shapes(p);
  s.length === 2 ? ok() : bad('BL17', 'redo did not bring both back');
  p.errs.length ? bad('BL17', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL18')) await guard('BL18', async () => {
  const p = await withGel();
  const r = await p.evaluate(async () => {
    FIG.panels[0].shapes = anClean([
      { id: 'bx', t: 'rect', x: .1, y: .55, w: .15, h: .3, col: '#ff0000', sw: 3, fill: '#00ff00', fo: 1 },
      { id: 'ar', t: 'line', x1: 1.1, y1: .3, x2: 1.0, y2: .3, head: 'end', col: '#0000ff', sw: 4 },
      { id: 'tx', t: 'text', x: .6, y: .7, s: 'Ub', fs: 30, b: true, col: '#ff00ff' }
    ]); save(); render(); await new Promise(r => setTimeout(r, 200));
    var im = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(), fig = document.getElementById('figure').getBoundingClientRect();
    var base = anOverhang(fig);
    var cv = await renderFigureCanvas(1), x = cv.getContext('2d'), W = im.width, H = im.height;
    var ox = im.left - fig.left + 18 + base.l, oy = im.top - fig.top + 18 + base.t;
    var px = (fx, fy) => { var d = x.getImageData(Math.round(ox + fx * W), Math.round(oy + fy * H), 1, 1).data; return [d[0], d[1], d[2]]; };
    // what the screen's SVG says
    var ln = document.querySelector('.an-s[data-id="ar"] line:not(.an-hit)'), rc = document.querySelector('.an-s[data-id="bx"] rect:not(.an-hit)');
    var svg = { lx1: +ln.getAttribute('x1'), ly: +ln.getAttribute('y1'), rw: +rc.getAttribute('width') };
    var wide = cv.width, figW = Math.round(fig.width + 36);
    return { base: base, wide: wide, figW: figW, fill: px(.175, .7), edge: px(.1, .7), shaft: px(1.05, .3), text: (() => { var n = 0; for (var dx = -20; dx <= 20; dx += 2) for (var dy = -14; dy <= 14; dy += 2) { var q = px(.6 + dx / W, .7 + dy / H); if (q[0] > 200 && q[1] < 80 && q[2] > 200) n++; } return n; })(), svg: svg, W: W };
  });
  r.fill[1] > 200 && r.fill[0] < 60 ? ok() : bad('BL18', 'the export does not fill the box with its colour: ' + r.fill);
  r.edge[0] > 200 && r.edge[1] < 60 ? ok() : bad('BL18', 'the export does not draw the box outline: ' + r.edge);
  r.shaft[2] > 200 && r.shaft[0] < 60 ? ok() : bad('BL18', 'the arrow beyond the figure is not in the export: ' + r.shaft);
  r.base.r >= 15 && r.wide >= r.figW + r.base.r - 2 ? ok() : bad('BL18', 'the export was not widened for an arrow that reaches past the figure (overhang ' + JSON.stringify(r.base) + ', ' + r.wide + ' vs ' + r.figW + ')');
  r.text > 5 ? ok() : bad('BL18', 'the text is not in the export (' + r.text + ' coloured pixels)');
  Math.abs(r.svg.lx1 - 1.1 * r.W) < .6 && Math.abs(r.svg.rw - .15 * r.W) < .6 ? ok() : bad('BL18', 'the screen draws a shape somewhere other than its stored fractions: ' + JSON.stringify(r.svg));
  // with nothing past the edge the export is its old size again
  const back = await p.evaluate(async () => { FIG.panels[0].shapes = []; render(); var cv = await renderFigureCanvas(1), fig = document.getElementById('figure').getBoundingClientRect(); return { w: cv.width, f: Math.round(fig.width + 36) }; });
  Math.abs(back.w - back.f) <= 1 ? ok() : bad('BL18', 'the export is ' + back.w + ' wide with no shapes (figure ' + back.f + ')');
  p.errs.length ? bad('BL18', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL19')) await guard('BL19', async () => {
  const p = await withGel();
  const c = async (sel) => { const b = await p.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  // a box, drawn with Shift, is square
  const box = await imgBox(p);
  await tab(p, 'insert'); await p.click('[data-tool="rect"]');
  await p.keyboard.down('Shift'); await p.mouse.move(box.x + box.width * .1, box.y + box.height * .5); await p.mouse.down();
  await p.mouse.move(box.x + box.width * .2, box.y + box.height * .6, { steps: 6 }); await p.mouse.up(); await p.keyboard.up('Shift'); await sleep(120);
  let s = (await shapes(p))[0];
  s && Math.abs(s.w * box.width - s.h * box.height) < 1.5 && s.w * box.width > 20 ? ok() : bad('BL19', 'a box drawn with Shift is not square: ' + JSON.stringify(s));
  await p.evaluate(() => anSet('fill', '#2d9462'));   // a filled box can be grabbed anywhere inside, which the locked-drag check below needs
  // move by dragging its edge; Shift holds an axis
  const id = s.id, x0 = s.x, y0 = s.y;
  const edge = await p.evaluate(id => { var r = document.querySelector('.an-s[data-id="' + id + '"] .an-hit').getBoundingClientRect(); return { x: r.left + r.width * .25, y: r.top + 1 }; }, id);   // a quarter along the top edge: the middle is the north handle
  await p.mouse.move(edge.x, edge.y); await p.mouse.down(); await p.mouse.move(edge.x + 60, edge.y + 4, { steps: 6 }); await p.mouse.up(); await sleep(100);
  s = (await shapes(p))[0];
  Math.abs((s.x - x0) * box.width - 60) < 2 && Math.abs((s.y - y0) * box.height - 4) < 2 ? ok() : bad('BL19', 'dragging moved the box by (' + ((s.x - x0) * box.width).toFixed(1) + ',' + ((s.y - y0) * box.height).toFixed(1) + ') not (60,4)');
  // arrow keys: 1px, Shift 10px
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowDown'); await sleep(60);
  const s2 = (await shapes(p))[0];
  Math.abs((s2.x - s.x) * box.width - 1) < .1 && Math.abs((s2.y - s.y) * box.height - 10) < .1 ? ok() : bad('BL19', 'arrow keys nudge by (' + ((s2.x - s.x) * box.width).toFixed(2) + ',' + ((s2.y - s.y) * box.height).toFixed(2) + ') not (1,10)');
  // resize by the south-east handle
  const w0 = s2.w;
  const se = await c('.an-h[data-h="se"]'); await p.mouse.move(se.x, se.y); await p.mouse.down(); await p.mouse.move(se.x + 40, se.y + 10, { steps: 5 }); await p.mouse.up(); await sleep(100);
  const s3 = (await shapes(p))[0];
  Math.abs((s3.w - w0) * box.width - 40) < 2 && Math.abs(s3.x - s2.x) < .001 ? ok() : bad('BL19', 'the corner handle did not grow the box by 40px with its corner fixed: ' + JSON.stringify([s2.x, s2.w, s3.x, s3.w]));
  // rotate: drag the round handle to the right of the centre = 90°
  const rot = await c('.an-h.rot'); const ctr = await p.evaluate(id => { var r = document.querySelector('.an-s[data-id="' + id + '"] .an-hit').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await p.mouse.move(rot.x, rot.y); await p.mouse.down(); await p.mouse.move(ctr.x + 80, ctr.y + 8, { steps: 6 }); await p.keyboard.down('Shift'); await p.mouse.move(ctr.x + 80, ctr.y + 6, { steps: 2 });
  await p.mouse.up(); await p.keyboard.up('Shift'); await sleep(100);   // ~94° by hand, 90° with Shift
  const s4 = (await shapes(p))[0];
  Math.abs(s4.rot - 90) < 1 ? ok() : bad('BL19', 'the rotate handle gave ' + s4.rot + '°, not 90°');
  // duplicate, order, align, lock, delete
  await p.keyboard.press('Control+d'); await sleep(100);
  let all = await shapes(p);
  all.length === 2 && all[1].id !== id && Math.abs(all[1].x - s4.x) > 0 ? ok() : bad('BL19', 'duplicate did not make an offset copy: ' + all.length);
  await p.evaluate(() => anOrder('back')); all = await shapes(p);
  all[0].id !== id ? ok() : bad('BL19', 'To back left the copy on top');
  await p.evaluate(() => anAlign('l')); const al = await p.evaluate(() => { var b = anBox(0), s = anSel()[0]; return anAABB(s, b.W, b.H).x0; });
  Math.abs(al) < .6 ? ok() : bad('BL19', 'Align left left the shape at x=' + al);
  await p.evaluate(() => { anOrder('front'); anLock(); }); const xl = (await shapes(p))[1].x;   // on top, so the pointer can land on it
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Delete'); await sleep(60);
  // and the pointer: a drag on a locked shape moves nothing
  const lk = await p.evaluate(() => { var r = document.querySelector('.an-s.lock .an-hit').getBoundingClientRect(); for (var fx = 0; fx <= 1; fx += .05) for (var fy = 0; fy <= 1; fy += .05) { var x = r.left + r.width * fx, y = r.top + r.height * fy, e = document.elementFromPoint(x, y), g = e && e.closest && e.closest('.an-s'); if (g && g.classList.contains('lock')) return { x: x, y: y }; } return { x: r.left + 1, y: r.top + 1 }; });   // a point that is really on the locked one
  await p.mouse.move(lk.x, lk.y); await p.mouse.down(); await p.mouse.move(lk.x + 50, lk.y + 20, { steps: 5 }); await p.mouse.up(); await sleep(80);
  all = await shapes(p);
  all.length === 2 && all[1].x === xl ? ok() : bad('BL19', 'a locked shape moved or was deleted (' + all.length + ' left, x ' + xl + ' -> ' + (all[1] && all[1].x) + ')');
  await p.evaluate(() => anLock()); await p.keyboard.press('Delete'); await sleep(60);
  all = await shapes(p);
  all.length === 1 ? ok() : bad('BL19', 'Delete did not remove the unlocked shape');
  // Esc: let go; a click on empty stage lets go too
  await p.evaluate(() => anSelect([FIG.panels[0].shapes[0].id])); await p.keyboard.press('Escape');
  (await p.evaluate(() => AN.ids.length)) === 0 ? ok() : bad('BL19', 'Esc did not let go of the selection');
  p.errs.length ? bad('BL19', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL20')) await guard('BL20', async () => {
  const p = await withGel();
  const box = await imgBox(p);
  await tab(p, 'insert'); await p.click('[data-tool="text"]');
  await p.mouse.click(box.x + box.width * .5, box.y + box.height * .6); await sleep(150);
  (await p.locator('#an-edit').count()) === 1 ? ok() : bad('BL20', 'clicking with the text tool did not open a box to type in');
  await p.keyboard.type('HA <b>tag</b>'); await p.keyboard.press('Control+Enter'); await sleep(120);
  let r = await p.evaluate(() => ({ s: FIG.panels[0].shapes.map(x => x.s), bold: document.querySelectorAll('.an-layer b').length, shown: [...document.querySelectorAll('.an-layer text')].map(t => t.textContent).join('|'), edit: !!document.getElementById('an-edit') }));
  r.s.length === 1 && r.s[0] === 'HA <b>tag</b>' && r.bold === 0 && r.shown.indexOf('<b>tag</b>') >= 0 && !r.edit ? ok() : bad('BL20', 'typed text: ' + JSON.stringify(r));
  // a double-click opens it again; emptying it removes the shape
  const pt = await p.evaluate(() => { var r = document.querySelector('.an-s[data-t="text"] .an-hit').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.dblclick(pt.x, pt.y); await sleep(150);
  (await p.locator('#an-edit').count()) === 1 ? ok() : bad('BL20', 'a double-click did not reopen the text');
  await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Delete'); await p.keyboard.press('Control+Enter'); await sleep(120);
  (await shapes(p)).length === 0 ? ok() : bad('BL20', 'an emptied text stayed as an invisible shape');
  // typing is one undo step, not one per key
  await tab(p, 'insert'); await p.click('[data-tool="text"]'); await p.mouse.click(box.x + box.width * .4, box.y + box.height * .7); await sleep(120);
  const u0 = await p.evaluate(() => UNDO.length);
  await p.keyboard.type('Ub-smear'); await p.keyboard.press('Control+Enter'); await sleep(100);
  const u1 = await p.evaluate(() => UNDO.length);
  u1 - u0 <= 1 ? ok() : bad('BL20', 'typing "Ub-smear" made ' + (u1 - u0) + ' undo steps');
  // the asterisk is a bold text with no typing step
  await tab(p, 'insert'); await p.click('[data-tool="star"]'); await p.mouse.click(box.x + box.width * .7, box.y + box.height * .8); await sleep(100);
  const st = await p.evaluate(() => FIG.panels[0].shapes.map(x => x.s + ':' + x.b));
  st.indexOf('*:true') >= 0 && !(await p.locator('#an-edit').count()) ? ok() : bad('BL20', 'the asterisk tool: ' + JSON.stringify(st));
  p.errs.length ? bad('BL20', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL21')) await guard('BL21', async () => {
  const p = await withGel();
  const state = () => p.evaluate(() => ({ tab: document.getElementById('ribbon').dataset.tab, panes: [...document.querySelectorAll('.rb-pane.on')].map(x => x.dataset.pane), fmt: !document.getElementById('rb-tab-format').hidden }));
  let s = await state();
  s.tab === 'home' && s.panes.join() === 'home' && !s.fmt ? ok() : bad('BL21', 'start: ' + JSON.stringify(s));
  await tab(p, 'layout'); s = await state();
  s.tab === 'layout' && s.panes.join() === 'layout' ? ok() : bad('BL21', 'Layout tab: ' + JSON.stringify(s));
  // every id the rest of the app reads is still there, and every select/number in the ribbon says what it is
  const ids = await p.evaluate(() => ['tb-lanes', 'tb-figw', 'tb-gap', 'tb-border-on', 'tb-border-px', 'tb-laneorient', 'tb-labelpos', 'tb-lanelabelsize', 'tb-movelabels', 'tb-condstyle', 'tb-condpos', 'tb-undo', 'tb-redo', 'tb-text', 'brb-swatches', 'exp-btn', 'exp-menu', 'more-menu', 'exp-labbook'].filter(i => !document.getElementById(i)));
  ids.length === 0 ? ok() : bad('BL21', 'the ribbon lost: ' + ids.join(', '));
  const unlabeled = await p.evaluate(() => [...document.querySelectorAll('#ribbon select,#ribbon input')].filter(e => !(e.getAttribute('aria-label') || (e.labels && e.labels.length && e.closest('label').textContent.trim()) || e.title)).map(e => e.id || e.outerHTML.slice(0, 60)));
  unlabeled.length === 0 ? ok() : bad('BL21', 'unlabelled controls in the ribbon: ' + unlabeled.join(' | '));
  // lanes and the layout controls still do their jobs from their new place
  await p.evaluate(() => { var i = document.getElementById('tb-laneorient'); i.value = 'horiz'; i.dispatchEvent(new Event('change')); var g = document.getElementById('tb-figw'); g.value = 600; g.dispatchEvent(new Event('change')); });
  const lay = await p.evaluate(() => ({ o: FIG.laneOrient, w: FIG.figW }));
  lay.o === 'horiz' && lay.w === 600 ? ok() : bad('BL21', 'Layout controls do not reach the figure: ' + JSON.stringify(lay));
  // selecting a shape opens Format; letting go returns to the tab you were on
  await p.evaluate(() => { var s = anAdd(0, anNew('rect', { x: .2, y: .5, w: .1, h: .2 })); save(); anRender(); anSelect([s.id]); });
  s = await state();
  s.tab === 'format' && s.fmt ? ok() : bad('BL21', 'selecting did not open Format: ' + JSON.stringify(s));
  await p.evaluate(() => anSelect([])); s = await state();
  s.tab === 'layout' && !s.fmt ? ok() : bad('BL21', 'letting go did not return to Layout: ' + JSON.stringify(s));
  // clicking the tab you are on folds the ribbon away; clicking any tab opens it again
  await p.click('#rb-tab-layout'); let fold = await p.evaluate(() => document.getElementById('ribbon').dataset.collapsed);
  const paneHidden = await p.evaluate(() => getComputedStyle(document.querySelector('.rb-panes')).display);
  fold === '1' && paneHidden === 'none' ? ok() : bad('BL21', 'clicking the open tab did not fold the ribbon (' + fold + ', ' + paneHidden + ')');
  await p.click('#rb-tab-insert'); fold = await p.evaluate(() => document.getElementById('ribbon').dataset.collapsed);
  fold === '0' ? ok() : bad('BL21', 'clicking another tab did not open the ribbon');
  // the Text group on Home is dimmed until a label has the caret
  await tab(p, 'home');
  const dim = await p.evaluate(() => getComputedStyle(document.querySelector('#tb-text .rb-row')).pointerEvents);
  dim === 'none' ? ok() : bad('BL21', 'the Text group is live with no label chosen');
  p.errs.length ? bad('BL21', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL22')) await guard('BL22', async () => {
  const p = await open();
  const T = await p.evaluate(() => {
    var d = { ctl: 'DMSO', ctlpos: 'first', top: 10, unit: 'µM', fold: 3, n: 8, sf: 2, dir: 'desc', marker: false };
    var L = o => srLabels(Object.assign({}, d, o));
    return {
      base: L({}), tenfold: L({ fold: 10, n: 4 }), half: L({ fold: 3.1623, n: 5, ctlpos: 'none' }), asc: L({ n: 3, dir: 'asc', ctlpos: 'last' }), marker: L({ n: 2, marker: true }),
      carry: srFmt(999.6, 2), small: srFmt(0.0005, 2), big: srFmt(2.5e6, 2), sf3: srFmt(370.37, 3),
      hostile: [L({ n: 0 }), L({ n: 99 }), L({ fold: 0 }), L({ fold: -3 }), L({ top: -5 }), L({ top: '' }), L({ top: 'abc' }), L({ top: 1e999 }), L({ unit: 'zz' }), L({ sf: 99 }), L({ n: 'x' })].map(a => a.join(',')).join('|'),
      count99: L({ n: 99 }).length
    };
  });
  JSON.stringify(T.base) === JSON.stringify(['DMSO', '10 µM', '3.3 µM', '1.1 µM', '370 nM', '120 nM', '41 nM', '14 nM', '4.6 nM']) ? ok() : bad('BL22', '10 µM ÷3 ×8: ' + T.base.join(', '));
  JSON.stringify(T.tenfold) === JSON.stringify(['DMSO', '10 µM', '1 µM', '100 nM', '10 nM']) ? ok() : bad('BL22', '10 µM ÷10 ×4: ' + T.tenfold.join(', '));
  JSON.stringify(T.half) === JSON.stringify(['10 µM', '3.2 µM', '1 µM', '320 nM', '100 nM']) ? ok() : bad('BL22', 'half-log: ' + T.half.join(', '));
  JSON.stringify(T.asc) === JSON.stringify(['1.1 µM', '3.3 µM', '10 µM', 'DMSO']) ? ok() : bad('BL22', 'lowest first, control last: ' + T.asc.join(', '));
  JSON.stringify(T.marker) === JSON.stringify(['M', 'DMSO', '10 µM', '3.3 µM']) ? ok() : bad('BL22', 'marker lane first: ' + T.marker.join(', '));
  T.carry === '1 µM' && T.small === '0.5 pM' && T.big === '2.5 mM' && T.sf3 === '370 nM' ? ok() : bad('BL22', 'unit changes: ' + [T.carry, T.small, T.big, T.sf3].join(' / '));
  !/NaN|undefined|Infinity|null/.test(T.hostile) && T.count99 <= 29 ? ok() : bad('BL22', 'hostile inputs gave: ' + T.hostile);
  // the dialog: preview, warning about typed labels, apply, undo
  await p.evaluate(() => { FIG.lanes[0] = 'typed'; render(); srOpen(); });
  await sleep(200);
  const prev = await p.evaluate(() => ({ lanes: document.querySelectorAll('#sr-prev .sr-lane').length, warn: document.getElementById('sr-warn').textContent }));
  prev.lanes === 9 && /replaces 1 label/.test(prev.warn) ? ok() : bad('BL22', 'the dialog preview: ' + JSON.stringify(prev));
  await p.click('#sr-back .btn.primary'); await sleep(200);
  const ap = await p.evaluate(() => ({ n: FIG.laneCount, l: FIG.lanes.slice(0, 3).map(_stripHtml), open: document.getElementById('sr-back').classList.contains('open') }));
  ap.n === 9 && ap.l.join() === 'DMSO,10 µM,3.3 µM' && !ap.open ? ok() : bad('BL22', 'Apply gave ' + JSON.stringify(ap));
  await p.evaluate(() => blotUndo()); const un = await p.evaluate(() => ({ n: FIG.laneCount, l: _stripHtml(FIG.lanes[0]) }));
  un.l === 'typed' ? ok() : bad('BL22', 'undo did not bring back the label that was typed: ' + JSON.stringify(un));
  p.errs.length ? bad('BL22', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL23')) await guard('BL23', async () => {
  const p = await open();
  const drop = (pi) => p.evaluate(async () => {
    var g = __gel([.5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5]), blob = await (await fetch(g)).blob(), dt = new DataTransfer(); dt.items.add(new File([blob], 'gel.png', { type: 'image/png' }));
    var target = document.getElementById('stage');
    target.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }));
    target.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 900));
    return { n: FIG.panels.length, loaded: FIG.panels.map(q => !!q.src), crop: document.getElementById('crop-back').classList.contains('open') };
  });
  await p.evaluate(GEL);
  const hintBefore = await p.evaluate(() => !document.getElementById('an-hint').hidden);
  hintBefore ? ok() : bad('BL23', 'no hint on an empty page');
  let r = await drop();
  r.loaded[0] && !r.loaded[1] && r.n === 2 && r.crop ? ok() : bad('BL23', 'a picture dropped on the page did not fill the first empty panel and open the crop: ' + JSON.stringify(r));
  await p.evaluate(() => { confirmCrop(); }); await sleep(500);
  r = await drop();
  r.loaded[1] ? ok() : bad('BL23', 'the second drop did not go to the second panel: ' + JSON.stringify(r));
  await p.evaluate(() => { confirmCrop(); }); await sleep(500);
  r = await drop();
  r.n === 3 && r.loaded[2] ? ok() : bad('BL23', 'with every panel full, a drop did not add one: ' + JSON.stringify(r));
  const hide = await p.evaluate(() => document.getElementById('an-hint').hidden);
  hide ? ok() : bad('BL23', 'the hint stays once there is a picture');
  p.errs.length ? bad('BL23', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL24')) await guard('BL24', async () => {
  // Read from each maker's data sheet or product page on 2026-10-25. Not here, on purpose: SeeBlue Plus2 (its sizes depend on the gel and
  // buffer system), Chameleon Duo and NEB's Color Prestained Broad Range (no band list in text), NEB 1 kb (its 500/517 pair is listed twice).
  const LOCK = {
    pageruler_plus: ['kDa', [250,130,100,70,55,35,25,15,10], [70,25,10]],
    pageruler: ['kDa', [180,130,100,70,55,40,35,25,15,10], [70,10]],
    spectra_br: ['kDa', [260,140,100,70,50,40,35,25,15,10], []],
    spectra_hr: ['kDa', [300,250,180,130,100,70,50,40], []],
    novex_sharp: ['kDa', [260,160,110,80,60,50,40,30,20,15,10,3.5], []],
    precision_plus: ['kDa', [250,150,100,75,50,37,25,20,15,10], [75,25]],
    precision_kaleido: ['kDa', [250,150,100,75,50,37,25,20,15,10], []],
    precision_unstained: ['kDa', [250,150,100,75,50,37,25,20,15,10], [75,50,25]],
    pageruler_unstained: ['kDa', [200,150,120,100,85,70,60,50,40,30,25,20,15,10], [50]],
    pageruler_unstained_br: ['kDa', [250,150,100,70,50,40,30,20,15,10,5], [100,50,20]],
    gr_1kb: ['bp', [10000,8000,6000,5000,4000,3500,3000,2500,2000,1500,1000,750,500,250], [6000,3000,1000]],
    gr_1kb_plus: ['bp', [20000,10000,7000,5000,4000,3000,2000,1500,1000,700,500,400,300,200,75], [5000,1500,500]],
    gr_100: ['bp', [1000,900,800,700,600,500,400,300,200,100], [500]],
    gr_100_plus: ['bp', [3000,2000,1500,1200,1000,900,800,700,600,500,400,300,200,100], [1000,500]],
    neb_1kb_plus: ['bp', [10002,8001,6001,5001,4001,3001,2017,1517,1200,1000,900,800,700,600,500,400,300,200,100], [3001,1000,500]],
    neb_100: ['bp', [1517,1200,1000,900,800,700,600,500,400,300,200,100], [1000,500]],
    neb_50: ['bp', [1350,916,766,700,650,600,550,500,450,400,350,300,250,200,150,100,50], [500,200]],
    lambda_hind3: ['bp', [23130,9416,6557,4361,2322,2027,564,125], []]
  };
  const p = await open();
  const r = await p.evaluate(() => { var o = {}; Object.keys(LADDERS).forEach(k => { var L = LADDERS[k]; o[k] = { unit: L.unit, type: L.type, k: L.k, ref: L.ref, grp: L.grp, mfr: !!L.mfr, cat: !!L.cat, note: typeof L.note === 'string' }; });
    return { o: o, groups: MK_GROUPS, retired: ['chameleon', 'seeblue', 'neb_1kb'].map(k => !!LADDERS[k]) }; });
  const ids = Object.keys(LOCK);
  JSON.stringify(Object.keys(r.o).sort()) === JSON.stringify(ids.slice().sort()) ? ok() : bad('BL24', 'the ladders in the app and the pinned list differ: ' + Object.keys(r.o).filter(k => !LOCK[k]).concat(ids.filter(k => !r.o[k])).join(','));
  for (const id of ids) {
    const L = r.o[id], [unit, k, ref] = LOCK[id]; if (!L) continue;
    JSON.stringify(L.k) === JSON.stringify(k) && L.unit === unit ? ok() : bad('BL24', `${id}: sizes differ from the maker's list: ${JSON.stringify(L.k)}`);
    JSON.stringify(L.ref) === JSON.stringify(ref) ? ok() : bad('BL24', `${id}: reference bands differ: ${JSON.stringify(L.ref)}`);
    L.k.every((v, i) => v > 0 && (i === 0 || v < L.k[i - 1])) && L.ref.every(v => L.k.indexOf(v) >= 0) && L.type === (unit === 'bp' ? 'dna' : 'protein') && r.groups.indexOf(L.grp) >= 0 && L.mfr && L.cat && L.note
      ? ok() : bad('BL24', `${id}: not in order, a reference band is not a size, or a field is missing`);
  }
  r.retired.every(x => !x) ? ok() : bad('BL24', 'a ladder that was not read from a data sheet is back in the list');
  // DNA reads in bp with thousands grouped; protein in kDa
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); var q = FIG.panels[0]; q.src = g; q.cropped = g; q.ladder = 'gr_1kb_plus'; q.marks = [{ k: 20000, y: .2 }, { k: 1500, y: .6 }]; save(); render(); })()`);
  await sleep(500);
  const d = await p.evaluate(() => ({ lbl: [...document.querySelectorAll('.panel-kda .mk-l')].map(e => e.textContent), dna: !!document.querySelector('.panel-kda.is-dna'), unit: mkUnit(FIG.panels[0]) }));
  d.lbl.join('|') === '20,000|1,500' && d.dna && d.unit === 'bp' ? ok() : bad('BL24', 'a DNA ladder does not read in bp with thousands grouped: ' + JSON.stringify(d));
  await p.evaluate(() => { openMarkers(0); }); await sleep(300);
  const svg = await p.evaluate(() => [...document.querySelectorAll('.an-mk-lbl')].map(e => e.textContent).filter(Boolean));
  svg.includes('20,000 bp') && svg.includes('1,500 bp') ? ok() : bad('BL24', 'the guides on the blot do not carry the unit: ' + svg.join('|'));
  const chips = await p.evaluate(() => ({ n: document.querySelectorAll('#rb-markers .mk-chip').length, ref: [...document.querySelectorAll('#rb-markers .mk-chip.ref')].map(e => e.textContent), opt: [...document.querySelectorAll('#rb-markers select option')].length }));
  chips.n === 15 && chips.ref.join('|') === '5,000|1,500|500' && chips.opt > 18 ? ok() : bad('BL24', 'the chips or the list do not show the ladder: ' + JSON.stringify(chips));
  // an older build listed Chameleon and SeeBlue from memory; a panel that used one keeps its markers as custom sizes
  const mig = await p.evaluate(() => { var f = JSON.parse(JSON.stringify(FIG)); f.panels[0].ladder = 'chameleon'; f.panels[0].marks = [{ k: 260, y: .1 }, { k: 8, y: .8 }]; f.panels[0].shapes = []; migrateFig(f); var q = f.panels[0];
    var h = JSON.parse(JSON.stringify(FIG)); h.panels[0].ladder = 'no_such'; migrateFig(h);
    return { lad: q.ladder, cl: q.cl, marks: q.marks, junk: h.panels[0].ladder }; });
  mig.lad === 'custom' && JSON.stringify(mig.cl) === '{"unit":"kDa","k":[260,8]}' && mig.marks.length === 2 && mig.marks[0].k === 260 && mig.junk == null ? ok() : bad('BL24', 'a retired or unknown ladder was not handled: ' + JSON.stringify(mig));
  const cs = await p.evaluate(() => ({ a: mkParseSizes('x, 245; 180 180 -5 1e9 135,100 0 1,000'), bp: mkParseSizes('10,000 8,000 6,000 20000,10000 500', 'bp'), b: mkParseSizes(''), c: mkParseSizes(null), d: mkParseSizes(Array.from({ length: 60 }, (_, i) => i + 1).join(' ')).length }));
  JSON.stringify(cs.a) === '[245,180,135,100,1]' && JSON.stringify(cs.bp) === '[20000,10000,8000,6000,500]' && cs.b.length === 0 && cs.c.length === 0 && cs.d === 40 ? ok() : bad('BL24', 'custom sizes are not cleaned: ' + JSON.stringify(cs));
  // custom sizes typed in, then used for markers
  await p.evaluate(() => { mkSetLadder('custom'); }); await sleep(300);
  await p.evaluate(() => { var i = document.getElementById('mk-cl-k'); i.value = '245, 180, 135'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await sleep(300);
  const cu = await p.evaluate(() => ({ cl: FIG.panels[0].cl, chips: [...document.querySelectorAll('#rb-markers .mk-chip')].map(e => e.textContent), next: MK.next }));
  JSON.stringify(cu.cl) === '{"unit":"kDa","k":[245,180,135]}' && cu.chips.join('|') === '245|180|135' ? ok() : bad('BL24', 'custom sizes did not reach the chips: ' + JSON.stringify(cu));
  p.errs.length ? bad('BL24', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL25')) await guard('BL25', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    var out = {}, rel = (a, b) => Math.abs(a - b) / b;
    // a straight line in log10(size) against height: the answer must be the line, to rounding
    var lin = [250, 130, 70, 25, 10].map((k, i) => ({ k: k, y: 0 })); var yl = i => 0.1 + 0.8 * (Math.log10(250) - Math.log10(lin[i].k)) / (Math.log10(250) - Math.log10(10)); lin.forEach((m, i) => m.y = yl(i));
    var worst = 0; for (var t = 0.1; t <= 0.9; t += 0.013) { var want = Math.pow(10, Math.log10(250) - (t - 0.1) / 0.8 * (Math.log10(250) - Math.log10(10))); var e = mkEstimate(lin, t); worst = Math.max(worst, rel(e.v, want)); }
    out.lin = worst;
    // a sigmoid gel (what a real gel does): exact at each marker, between its two neighbours everywhere, whatever the input order
    var sig = [250, 150, 100, 75, 50, 37, 25, 20, 15, 10].map((k, i) => ({ k: k, y: 0.08 + 0.84 * (1 / (1 + Math.exp(-(i - 4.5) / 2.2))) })); sig.forEach((m, i) => m.y = 0.08 + 0.84 * (i / 9) + 0.06 * Math.sin(i * 0.7) * (i > 0 && i < 9 ? 1 : 0));
    var shuf = sig.slice().reverse(), at = 0, between = 0, n = 0;
    sig.forEach(m => { var e = mkEstimate(shuf, m.y); if (rel(e.v, m.k) < 1e-9) at++; });
    for (var y = sig[0].y; y <= sig[9].y; y += 0.0007) { var e2 = mkEstimate(shuf, y); n++; if (e2.v <= e2.hi * (1 + 1e-9) && e2.v >= e2.lo * (1 - 1e-9)) between++; }
    out.at = at; out.between = between; out.n = n;
    out.above = mkEstimate(sig, sig[0].y - 0.01); out.below = mkEstimate(sig, sig[9].y + 0.01);
    out.one = mkEstimate([sig[0]], 0.2); out.none = mkEstimate([], 0.2);
    out.order = mkEstimate([{ k: 100, y: .2 }, { k: 70, y: .4 }, { k: 80, y: .6 }], .3);
    out.same = mkEstimate([{ k: 100, y: .2 }, { k: 70, y: .2 }], .2);
    out.two = mkEstimate([{ k: 100, y: .2 }, { k: 10, y: .8 }], .5);
    out.txt = [mkSizeText(47.3, 'kDa'), mkSizeText(8.44, 'kDa'), mkSizeText(1234, 'bp'), mkSizeText(147, 'kDa'), mkSizeText(9.96, 'kDa'), mkSizeText(23130, 'bp')];
    out.msgs = [mkEstText(out.above, 'kDa'), mkEstText(out.below, 'bp'), mkEstText(out.order, 'kDa'), mkEstText(out.one, 'kDa'), mkEstText(out.none, 'kDa')];
    return out; });
  r.lin < 1e-9 ? ok() : bad('BL25', 'markers on a straight log line do not return the line (worst relative error ' + r.lin + ')');
  r.at === 10 ? ok() : bad('BL25', `at a marker the estimate is not the marker's size (${r.at} of 10), or depends on the input order`);
  r.between === r.n && r.n > 1000 ? ok() : bad('BL25', `between two markers the estimate leaves them (${r.n - r.between} of ${r.n} points)`);
  r.above.err === 'out' && r.above.above && r.below.err === 'out' && !r.below.above ? ok() : bad('BL25', 'a height beyond the first or last marker is extrapolated: ' + JSON.stringify([r.above, r.below]));
  r.one.err === 'need' && r.none.err === 'need' ? ok() : bad('BL25', 'fewer than two markers is fitted: ' + JSON.stringify([r.one, r.none]));
  r.order.err === 'order' && r.same.err === 'order' ? ok() : bad('BL25', 'markers out of order, or at the same height, are fitted: ' + JSON.stringify([r.order, r.same]));
  r.two.v > 31 && r.two.v < 32.7 ? ok() : bad('BL25', 'two markers are not joined by a straight line in log size: ' + r.two.v);
  JSON.stringify(r.txt) === JSON.stringify(['47 kDa', '8.4 kDa', '1,200 bp', '150 kDa', '10 kDa', '23,000 bp']) ? ok() : bad('BL25', 'sizes are written to the wrong precision: ' + r.txt.join(' | '));
  r.msgs[0] === 'Above the 250 marker: not extrapolated' && r.msgs[1] === 'Below the 10 marker: not extrapolated' && /out of order: 70 is above 80/.test(r.msgs[2]) && /second marker/.test(r.msgs[3]) && /markers first/.test(r.msgs[4]) ? ok() : bad('BL25', 'the reasons are not said: ' + r.msgs.join(' | '));
  p.errs.length ? bad('BL25', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL26')) await guard('BL26', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    function img(w, h, bands, dark, noise) { var g = new Float32Array(w * h), s = 11; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var v = 0; bands.forEach(b => { v += b.a * Math.exp(-((y - b.y) * (y - b.y)) / (2 * (b.s || 3) * (b.s || 3))); }); s = (s * 16807) % 2147483647; var n = (s / 2147483647 - 0.5) * (noise == null ? 4 : noise); g[y * w + x] = dark ? Math.max(0, Math.min(255, 235 - v + n)) : Math.max(0, Math.min(255, 20 + v + n)); } return { g: g, w: w, h: h }; }
    var B = [{ y: 100, a: 120 }, { y: 200.4, a: 120 }, { y: 300, a: 120 }], o = {};
    var G = img(100, 400, B, true), s1 = mkSnapY(G, .5, 207 / 400, true); o.near = [s1.snapped, s1.y * 400 - 0.5];
    var s2 = mkSnapY(G, .5, 193 / 400, true); o.nearUp = [s2.snapped, s2.y * 400 - 0.5];
    var s3 = mkSnapY(G, .5, 150 / 400, true); o.far = [s3.snapped, s3.y * 400];
    var L = img(100, 400, B, false); var s4 = mkSnapY(L, .5, 107 / 400, false); o.light = [s4.snapped, s4.y * 400 - 0.5];
    var F = img(100, 400, [{ y: 200, a: 1.2, s: 3 }], true, 3); var s5 = mkSnapY(F, .5, 205 / 400, true); o.ripple = s5.snapped;
    var W = img(100, 400, [{ y: 195, a: 10 }, { y: 205, a: 120 }], true), s6 = mkSnapY(W, .5, 197 / 400, true); o.weak = [s6.snapped, s6.y * 400 - 0.5];
    var W2 = img(100, 400, [{ y: 195, a: 70 }, { y: 205, a: 120 }], true), s7 = mkSnapY(W2, .5, 196 / 400, true); o.near2 = [s7.snapped, s7.y * 400 - 0.5];
    var edge = mkSnapY(G, 0, 100 / 400, true), edge2 = mkSnapY(G, 1, 100 / 400, true); o.edge = [edge.snapped, edge2.snapped];
    var tiny = mkSnapY({ g: new Float32Array(4), w: 2, h: 2 }, .5, .5, true); o.tiny = tiny.snapped;
    return o; });
  r.near[0] && Math.abs(r.near[1] - 200.4) < 0.5 && r.nearUp[0] && Math.abs(r.nearUp[1] - 200.4) < 0.5 ? ok() : bad('BL26', 'a click near a band did not land on its centre: ' + JSON.stringify([r.near, r.nearUp]));
  !r.far[0] && Math.abs(r.far[1] - 150) < 1e-6 ? ok() : bad('BL26', 'a click far from a band moved: ' + JSON.stringify(r.far));
  r.light[0] && Math.abs(r.light[1] - 100) < 0.5 ? ok() : bad('BL26', 'a light band on a dark film was not found: ' + JSON.stringify(r.light));
  !r.ripple ? ok() : bad('BL26', 'a faint ripple was taken for a band');
  r.weak[0] && Math.abs(r.weak[1] - 205) < 0.7 ? ok() : bad('BL26', 'a faint neighbour won over a strong band: ' + JSON.stringify(r.weak));
  r.near2[0] && Math.abs(r.near2[1] - 195) < 1 ? ok() : bad('BL26', 'a real band nearer the click lost to a stronger one further away: ' + JSON.stringify(r.near2));
  r.edge.every(x => typeof x === 'boolean') && r.tiny === false ? ok() : bad('BL26', 'the picture edge or a tiny picture is not handled');
  // in the page: the picture's own bands (one dark band across at 50 % of the height)
  await p.evaluate(GEL + `;(() => { var g = __gel([.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8]); var q = FIG.panels[0]; q.src = g; q.cropped = g; q.ladder = 'pageruler_plus'; q.marks = []; save(); render(); openMarkers(0); })()`);
  await sleep(500);
  const box = async () => p.locator('.panel-blot .blot-img').first().boundingBox();
  let b = await box(); const lane = b.x + b.width * (0.5 / 12);
  await p.mouse.click(lane, b.y + b.height * 0.53); b = await box();
  let m = await p.evaluate(() => FIG.panels[0].marks.map(x => x.y));
  m.length === 1 && Math.abs(m[0] - 0.5) < 0.012 ? ok() : bad('BL26', 'a click at 53 % with a band at 50 % did not land on the band: ' + JSON.stringify(m));
  await p.keyboard.down('Alt'); await p.mouse.click(lane, b.y + b.height * 0.53); await p.keyboard.up('Alt'); b = await box();
  m = await p.evaluate(() => FIG.panels[0].marks.map(x => x.y));
  m.length === 2 && Math.abs(m[1] - 0.53) < 0.006 ? ok() : bad('BL26', 'Alt did not place exactly where clicked (a band is 3 % away): ' + JSON.stringify(m));
  await p.evaluate(() => { mkSnapSet(false); mkPick(2); }); b = await box();
  await p.mouse.click(lane, b.y + b.height * 0.54);
  m = await p.evaluate(() => FIG.panels[0].marks.map(x => x.y));
  m.length === 3 && Math.abs(m[2] - 0.54) < 0.01 ? ok() : bad('BL26', 'with Snap to band off the click was moved: ' + JSON.stringify(m));
  await p.evaluate(() => { mkSnapSet(true); mkPick(3); }); b = await box();
  await p.mouse.click(lane, b.y + b.height * 0.52);   // the band the first marker is already on
  const twin = await p.evaluate(() => ({ n: FIG.panels[0].marks.length, toast: (document.querySelector('.toast, #toast') || {}).textContent || '' }));
  twin.n === 3 && /already on that band/.test(twin.toast) ? ok() : bad('BL26', 'a second size was placed on a band that has a marker: ' + JSON.stringify(twin));
  const guide = await p.evaluate(() => { mkSnapSet(true); return mkSnapClick(0, 0.04, 0.53, null); });
  guide.snapped && Math.abs(guide.y - 0.5) < 0.012 ? ok() : bad('BL26', 'the hover guide does not snap: ' + JSON.stringify(guide));
  p.errs.length ? bad('BL26', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL27')) await guard('BL27', async () => {
  const p = await open();
  await p.evaluate(GEL + `;(() => { var g = __gel([.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8,.8]); var q = FIG.panels[0]; q.src = g; q.cropped = g; q.prot = 'BRD4'; q.ladder = 'pageruler_plus';
    q.marks = [{ k: 250, y: .1 }, { k: 100, y: .3 }, { k: 70, y: .5 }, { k: 10, y: .9 }]; save(); render(); })()`);
  await sleep(400);
  await p.evaluate(() => { var f = FIG.panels[0]; f.marks = [f.marks[0]]; anMsStart(); });
  (await p.evaluate(() => AN.tool)) !== 'ms' ? ok() : bad('BL27', 'Measure opened with one marker');
  await p.evaluate(() => { FIG.panels[0].marks = [{ k: 250, y: .1 }, { k: 100, y: .3 }, { k: 70, y: .5 }, { k: 10, y: .9 }]; render(); anMsStart(); }); await sleep(300);
  const st = await p.evaluate(() => ({ tool: AN.tool, tab: document.getElementById('ribbon').dataset.tab, shown: document.getElementById('rb-tab-markers').classList.contains('on') }));
  st.tool === 'ms' && st.tab === 'markers' && st.shown ? ok() : bad('BL27', 'Measure did not open its tab: ' + JSON.stringify(st));
  const b = await p.locator('.panel-blot .blot-img').first().boundingBox(), x = b.x + b.width * 0.5;
  await p.keyboard.down('Alt'); await p.mouse.move(x, b.y + b.height * 0.4);
  const hov = await p.evaluate(() => { var g = document.getElementById('an-mkg-0'); return g && g.style.display !== 'none' && g.querySelector('text').textContent; });
  await p.mouse.click(x, b.y + b.height * 0.4); await p.keyboard.up('Alt');
  const r1 = await p.evaluate(() => ({ pin: MK.pin && MK.pin.text, want: mkEstText(mkEstimate(FIG.panels[0].marks, MK.pin.y), 'kDa'), y: MK.pin.y, res: (document.querySelector('#rb-markers .mk-res') || {}).textContent, btn: !!document.querySelector('#rb-markers button[onclick="anMsLabel()"]') }));
  Math.abs(r1.y - 0.4) < 0.01 && r1.pin === r1.want && /^≈ \d+ kDa$/.test(r1.pin) && r1.res === r1.pin && r1.btn ? ok() : bad('BL27', 'a click did not read a size: ' + JSON.stringify(r1));
  hov === r1.pin ? ok() : bad('BL27', 'the hover guide does not say the size before the click: ' + hov + ' vs ' + r1.pin);
  const v = parseFloat(r1.pin.replace(/[^\d.]/g, '')); v > 70 && v < 100 ? ok() : bad('BL27', 'a band between the 100 and 70 markers reads ' + v);
  await p.keyboard.down('Alt'); await p.mouse.click(x, b.y + b.height * 0.04); await p.keyboard.up('Alt');
  const r2 = await p.evaluate(() => ({ pin: MK.pin.text, err: MK.pin.e.err, btn: !!document.querySelector('#rb-markers button[onclick="anMsLabel()"]') }));
  r2.err === 'out' && /not extrapolated/.test(r2.pin) && !r2.btn ? ok() : bad('BL27', 'a click above the markers was answered: ' + JSON.stringify(r2));
  await p.keyboard.down('Alt'); await p.mouse.click(x, b.y + b.height * 0.4); await p.keyboard.up('Alt');
  const n0 = await p.evaluate(() => (FIG.panels[0].shapes || []).length);
  await p.evaluate(() => anMsLabel());
  const r3 = await p.evaluate(() => { var s = FIG.panels[0].shapes, t = s[s.length - 1]; return { n: s.length, t: t.t, s: t.s, y: t.y, tool: AN.tool, sel: AN.ids.length, undo: UNDO.length }; });
  r3.n === n0 + 1 && r3.t === 'text' && r3.s === r1.pin && Math.abs(r3.y - 0.4) < 0.01 && r3.tool === 'select' && r3.sel === 1 ? ok() : bad('BL27', 'Add as label did not make a text shape beside the band: ' + JSON.stringify(r3));
  await p.evaluate(() => blotUndo()); await sleep(200);
  (await p.evaluate(() => (FIG.panels[0].shapes || []).length)) === n0 ? ok() : bad('BL27', 'the label is not one undo step');
  // DNA: the unit follows the ladder
  await p.evaluate(() => { var q = FIG.panels[0]; q.ladder = 'gr_1kb'; q.marks = [{ k: 10000, y: .1 }, { k: 3000, y: .4 }, { k: 250, y: .9 }]; render(); anMsStart(); }); await sleep(300);
  const b2 = await p.locator('.panel-blot .blot-img').first().boundingBox();
  await p.keyboard.down('Alt'); await p.mouse.click(b2.x + b2.width * 0.5, b2.y + b2.height * 0.25); await p.keyboard.up('Alt');
  const r4 = await p.evaluate(() => MK.pin.text);
  /^≈ [\d,]+ bp$/.test(r4) ? ok() : bad('BL27', 'a DNA gel is measured in kDa: ' + r4);
  await p.evaluate(() => mkDone());
  (await p.evaluate(() => AN.tool)) === 'select' ? ok() : bad('BL27', 'Done did not leave Measure');
  p.errs.length ? bad('BL27', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL28')) await guard('BL28', async () => {
  const p = await open({ w: 1440, h: 1000 });
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.6,.7,.8,.5,.6,.7,.8,.5,.6,.7,.8]); var q = FIG.panels[0]; q.src = g; q.cropped = g; q.prot = 'BRD4'; q.ladder = 'gr_1kb_plus'; q.marks = [{ k: 20000, y: .2 }, { k: 1500, y: .6 }];
    q.shapes = anClean([{ t: 'line', x1: .9, y1: .2, x2: .7, y2: .45, head: 'end' }, { t: 'rect', x: .1, y: .3, w: .2, h: .3, fill: '#2d9462', fo: .4 }, { t: 'text', x: .5, y: .8, s: 'a </text><script>x()</script> b', rot: 20 }, { t: 'ellipse', x: .6, y: .5, w: .1, h: .2 }]); save(); render(); })()`);
  await sleep(700);
  const r = await p.evaluate(async () => {
    var rec = await renderFigureCanvas(1, true), svg = rec.toSvg(), cv = await renderFigureCanvas(1);
    var doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), root = doc.documentElement;
    var img = await new Promise((res, rej) => { var i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); });
    var c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; var x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, c2.height); x2.drawImage(img, 0, 0);
    var a = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, b = x2.getImageData(0, 0, c2.width, c2.height).data, big = 0, n = a.length / 4;
    for (var k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 120) big++;
    // where the ink of the protein name sits, in each raster
    var fr = document.getElementById('figure').getBoundingClientRect(), lr = document.querySelector('.panel-prot .lbl-in').getBoundingClientRect(), PAD = 18;
    function cy(d, w) { var x0 = Math.round(lr.left - fr.left + PAD) - 2, x1 = Math.round(lr.right - fr.left + PAD) + 2, y0 = Math.round(lr.top - fr.top + PAD) - 6, y1 = Math.round(lr.bottom - fr.top + PAD) + 6, s = 0, m = 0;
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { var v = 255 - d[(y * w + x) * 4]; if (v > 40) { s += y * v; m += v; } } return m ? s / m : -1; }
    var shapes = [...doc.querySelectorAll('g')].filter(g => /^Panel_1_/.test(g.getAttribute('id')));
    return { ok: root.nodeName === 'svg' && !doc.querySelector('parsererror'), w: +root.getAttribute('width'), h: +root.getAttribute('height'), cw: cv.width, ch: cv.height, diff: big / n,
      cyA: cy(a, cv.width), cyB: cy(b, c2.width), script: doc.querySelectorAll('script').length, handlers: [...doc.querySelectorAll('*')].filter(e => [...e.attributes].some(t => /^on/i.test(t.name))).length,
      texts: [...doc.querySelectorAll('text')].map(t => t.textContent), hostile: [...doc.querySelectorAll('text')].some(t => t.textContent === 'a </text><script>x()</script> b'),
      layers: [...doc.querySelectorAll('svg > g')].map(g => g.getAttribute('id')), shapes: shapes.map(g => g.getAttribute('id')), nested: shapes.map(g => g.parentNode.getAttribute('id')),
      embedded: svg.indexOf(FIG.panels[0].cropped) > 0, images: doc.querySelectorAll('image').length, imgHref: (doc.querySelector('image').getAttribute('xlink:href') || '').slice(0, 11), blank: [...doc.querySelectorAll('rect')].length > 0 };
  });
  r.ok ? ok() : bad('BL28', 'the SVG is not well-formed');
  r.script === 0 && r.handlers === 0 && r.hostile ? ok() : bad('BL28', 'a typed text became markup, or is missing: ' + JSON.stringify({ s: r.script, h: r.handlers, hostile: r.hostile }));
  ['20,000', '1,500', 'BRD4'].every(t => r.texts.includes(t)) ? ok() : bad('BL28', 'text is not text in the SVG: ' + r.texts.join(' | '));
  r.layers.join() === 'Blots,Size_markers_and_protein_labels,Lane_labels,Group_brackets,Conditions,Annotations' ? ok() : bad('BL28', 'the layers are not the figure\'s parts, in order: ' + r.layers.join());
  r.shapes.length === 4 && r.nested.every(n => n === 'Annotations') && /arrow/.test(r.shapes[0]) && /box/.test(r.shapes[1]) && /text/.test(r.shapes[2]) && /circle/.test(r.shapes[3]) ? ok() : bad('BL28', 'each annotation is not its own group under Annotations: ' + JSON.stringify([r.shapes, r.nested]));
  r.embedded && r.images === 1 && r.imgHref === 'data:image/' ? ok() : bad('BL28', 'the picture is not embedded unchanged');
  Math.abs(r.w - r.cw) < 1 && Math.abs(r.h - r.ch) < 1 ? ok() : bad('BL28', `the SVG is not the PNG's size (${r.w}×${r.h} against ${r.cw}×${r.ch})`);
  r.diff < 0.012 ? ok() : bad('BL28', 'the SVG does not look like the PNG: ' + (r.diff * 100).toFixed(2) + ' % of the pixels differ');
  r.cyA > 0 && Math.abs(r.cyA - r.cyB) < 1.5 ? ok() : bad('BL28', 'the protein name sits ' + (r.cyB - r.cyA).toFixed(1) + ' px from where the PNG puts it');
  // an arrow that points in from outside the figure widens the SVG exactly as it widens the PNG
  const o = await p.evaluate(async () => { FIG.panels[0].shapes.push(anClean([{ t: 'line', x1: -.25, y1: .5, x2: .0, y2: .5, head: 'end' }])[0]); render(); await new Promise(r => setTimeout(r, 300));
    var rec = await renderFigureCanvas(1, true), cv = await renderFigureCanvas(1), m = /width="([\d.]+)"/.exec(rec.toSvg()); return { w: +m[1], cw: cv.width }; });
  Math.abs(o.w - o.cw) < 1 && o.cw > 931 ? ok() : bad('BL28', 'an arrow beyond the figure is cut off or the sizes differ: ' + JSON.stringify(o));
  // the menu
  const has = await p.evaluate(() => [...document.querySelectorAll('#exp-menu button')].some(b => /doExport\('svg'\)/.test(b.getAttribute('onclick') || '')));
  has ? ok() : bad('BL28', 'the export menu has no SVG');
  const dl = p.waitForEvent('download', { timeout: 15000 });
  await p.evaluate(() => doExport('svg'));
  const d = await dl, name = d.suggestedFilename(), body = fs.readFileSync(await d.path(), 'utf8');
  /\.svg$/.test(name) && /^<\?xml/.test(body) && /<svg /.test(body) && body.includes('BRD4') ? ok() : bad('BL28', 'the download is not the SVG: ' + name);
  p.errs.length ? bad('BL28', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

// right-click menus are short with submenus (ctxkit): read the top level and every submenu flat; pick an item wherever it is
const ctxRead = async p => {
  const read = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(i => ({ t: i.textContent.replace(/\s+/g, ' ').trim(), off: !!i.disabled, hd: i.classList.contains('ctx-hd') })), sel);
  const out = await read('.ctx:not(.ctx-sub) .ctx-i, .ctx:not(.ctx-sub) .ctx-hd');
  const n = await p.locator('.ctx:not(.ctx-sub) .ctx-i.has-sub').count();
  for (let i = 0; i < n; i++) { await p.locator('.ctx:not(.ctx-sub) .ctx-i.has-sub').nth(i).hover(); await sleep(380); for (const it of await read('.ctx-sub .ctx-i')) out.push({ ...it, sub: true }); }
  return out;
};
const ctxPick = async (p, txt) => {
  const re = new RegExp('^' + txt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const top = p.locator('.ctx:not(.ctx-sub) .ctx-i', { hasText: re });
  if (await top.count()) { await top.first().click(); await sleep(250); return; }
  const n = await p.locator('.ctx:not(.ctx-sub) .ctx-i.has-sub').count();
  for (let i = 0; i < n; i++) {
    await p.locator('.ctx:not(.ctx-sub) .ctx-i.has-sub').nth(i).hover(); await sleep(380);
    const it = p.locator('.ctx-sub .ctx-i', { hasText: re });
    if (await it.count()) { await it.first().click(); await sleep(250); return; }
  }
  throw new Error('no menu item ' + txt);
};

if (run('BL29')) await guard('BL29', async () => {
  const p = await open({ w: 1440, h: 1000 });
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); var q = FIG.panels[0]; q.src = g; q.cropped = g; q.crop = { x: 150, y: 20, w: 300, h: 60 }; q.prot = 'BRD4';
    q.shapes = anClean([{ id: 'sa', t: 'line', x1: .1, y1: .15, x2: .2, y2: .3, head: 'end' }, { id: 'sb', t: 'rect', x: .3, y: .2, w: .15, h: .4, fill: '#2d9462', fo: .5 }, { id: 'sc', t: 'text', x: .7, y: .8, s: 'Ub' }, { id: 'sd', t: 'ellipse', x: .85, y: .2, w: .1, h: .3, fill: '#c04040' }]); save(); render(); })()`);
  await sleep(600);
  const box = async () => p.locator('.panel-blot .blot-img').first().boundingBox();
  const sel = () => p.evaluate(() => AN.ids.slice().sort().join());
  let b = await box();
  // a box over the arrow and the rectangle
  await p.keyboard.down('Shift'); await p.mouse.move(b.x + b.width * 0.04, b.y + b.height * 0.04); await p.mouse.down();
  await sleep(300);   // the picture's own pan arms itself when its source has loaded; a box must not leave it armed
  await p.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.3, { steps: 4 });
  const mid = await p.evaluate(() => !!document.querySelector('.an-marquee'));
  await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5, { steps: 4 }); await p.mouse.up(); await p.keyboard.up('Shift');
  mid ? ok() : bad('BL29', 'no selection box is drawn while dragging');
  (await sel()) === 'sa,sb' ? ok() : bad('BL29', 'the box did not select what it touches: ' + await sel());
  (await p.evaluate(() => !document.querySelector('.an-marquee') && JSON.stringify(FIG.panels[0].crop))) === '{"x":150,"y":20,"w":300,"h":60}' ? ok() : bad('BL29', 'the box is left on screen, or the crop was panned');
  // Shift-drag again keeps what was selected and adds
  b = await box();   // the Format tab opened with the selection, and the figure moved down with it
  await p.keyboard.down('Shift'); await p.mouse.move(b.x + b.width * 0.6, b.y + b.height * 0.6); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.8, b.y + b.height * 0.95, { steps: 4 }); await p.mouse.up(); await p.keyboard.up('Shift');
  (await sel()) === 'sa,sb,sc' ? ok() : bad('BL29', 'a second box did not add to the selection: ' + await sel());
  await p.keyboard.press('Escape'); (await sel()) === '' ? ok() : bad('BL29', 'Esc did not let go');
  // a plain drag is not a box
  b = await box();
  await p.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.7); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.9, b.y + b.height * 0.9, { steps: 3 });
  (await p.evaluate(() => !document.querySelector('.an-marquee'))) ? ok() : bad('BL29', 'a drag without Shift draws a selection box (it pans the crop)');
  await p.mouse.up(); await sleep(200);
  await p.keyboard.press('Control+a'); (await sel()) === 'sa,sb,sc,sd' ? ok() : bad('BL29', 'Ctrl+A did not select the annotations: ' + await sel());
  await p.keyboard.press('Escape');
  // right-click on the rectangle
  b = await box();
  const rc = async (fx, fy) => { await p.mouse.click(b.x + b.width * fx, b.y + b.height * fy, { button: 'right' }); await sleep(250); };
  const items = () => ctxRead(p);
  await rc(0.375, 0.4);
  let m = await items();
  const names = m.map(i => i.t.replace(/(⌘|Ctrl\+)\S*$|Del$/, '').trim());
  (await sel()) === 'sb' && ['Duplicate', 'Lock', 'Bring to front', 'Bring forward', 'Send backward', 'Send to back', 'Delete'].every(n => names.some(q => q.startsWith(n))) ? ok() : bad('BL29', 'right-click on an annotation did not select it and offer its actions: ' + JSON.stringify([await sel(), names]));
  names.some(n => /^Export/.test(n)) && m.filter(i => !i.sub && !i.hd).length <= 8 ? ok() : bad('BL29', 'the annotation menu lost Export, or is long again: ' + JSON.stringify(names));
  await ctxPick(p, 'Send to back'); await sleep(200);
  (await p.evaluate(() => FIG.panels[0].shapes[0].id)) === 'sb' ? ok() : bad('BL29', 'Send to back from the menu did nothing');
  await rc(0.375, 0.4); await ctxPick(p, 'Duplicate'); await sleep(200);
  (await p.evaluate(() => FIG.panels[0].shapes.length)) === 5 ? ok() : bad('BL29', 'Duplicate from the menu did nothing');
  await p.keyboard.press('Delete'); await sleep(150);
  await rc(0.375, 0.4); await ctxPick(p, 'Lock'); await sleep(200);
  await rc(0.375, 0.4); m = await items();
  const del = m.find(i => /^Delete/.test(i.t)), unl = m.some(i => /^Unlock/.test(i.t));
  del && del.off && unl ? ok() : bad('BL29', 'a locked annotation can be deleted from the menu: ' + JSON.stringify(m.map(i => i.t + (i.off ? ' (off)' : ''))));
  await p.keyboard.press('Escape'); await sleep(100);
  // on the picture itself
  await rc(0.6, 0.97);
  m = await items();
  const mo = m.find(i => /^Measure/.test(i.t));
  ['Size markers', 'Crop', 'Quantify', 'Select all annotations'].every(n => m.some(i => i.t.startsWith(n))) && mo && mo.off ? ok() : bad('BL29', 'the picture\'s menu is wrong: ' + JSON.stringify(m.map(i => i.t + (i.off ? ' (off)' : ''))));
  await ctxPick(p, 'Size markers'); await sleep(250);
  (await p.evaluate(() => AN.tool)) === 'mk' ? ok() : bad('BL29', 'Size markers from the menu did not start the marker tool');
  p.errs.length ? bad('BL29', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL12')) await guard('BL12', async () => {
  const ESC = fs.readFileSync(path.join(ROOT, 'tools/audit_escape.js'), 'utf8').replace(/window\.__escapeAudit\(\);\s*$/, '');
  const RT = fs.readFileSync(path.join(ROOT, 'tools/audit_runtime.js'), 'utf8'), AL = fs.readFileSync(path.join(ROOT, 'tools/audit_align.js'), 'utf8');
  for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    const p = await open({ w, h, theme });
    await p.evaluate(GEL + `;(() => { var g = __gel([.2,.4,.6,.8,.2,.4,.6,.8,.2,.4,.6,.8]); FIG.panels[0].src = g; FIG.panels[0].cropped = g; FIG.panels[0].prot = 'BRD4'; FIG.panels[0].marks = [{ k: 70, y: .3 }, { k: 55, y: .7 }]; FIG.panels[0].shapes = anClean([{ t: 'line', x1: 1.1, y1: .5, x2: 1, y2: .5, head: 'end' }, { t: 'rect', x: .3, y: .4, w: .1, h: .3, fill: '#2d9462', fo: .2 }, { t: 'text', x: .7, y: .3, s: 'Ub-smear' }]); FIG.lanes = FIG.lanes.map((x, i) => 'Lane ' + (i + 1)); save(); render(); })()`);
    const screens = [['figure', null], ['crop', () => openCrop(0)], ['quantify', () => openQuant(0)], ['markers in place', () => openMarkers(0)], ['format', () => { anTool('select'); anSelect([FIG.panels[0].shapes[1].id]); }],
      ['format of an arrow', () => anSelect([FIG.panels[0].shapes[0].id])], ['insert tab', () => { anSelect([]); rbTab('insert'); }], ['layout tab', () => rbTab('layout')], ['fill series', () => { rbTab('home'); srOpen(); }],
      ['markers, DNA ladder', () => { var q = FIG.panels[0]; q.ladder = 'gr_1kb_plus'; q.marks = [{ k: 20000, y: .2 }, { k: 1500, y: .6 }]; render(); openMarkers(0); }],
      ['lanes tool', () => { FIG.laneX = null; render(); lnStart(); }],
      ['lanes by hand, text row, long titles', () => { anTool('select'); FIG.laneOrient = 'ang'; FIG.laneX = [.05, .12, .2, .31, .4, .5, .58, .7, .77, .86, .93, .98]; FIG.condRows = [{ label: 'Dox 30 with a long title', on: [true, false, true] }, { label: 'Time (h)', kind: 'text', txt: ['0', '2', '4', '6', '8', '24'] }]; render(); }],
      ['markers, custom sizes', () => { mkSetLadder('custom'); FIG.panels[0].cl = { unit: 'kDa', k: [245, 180, 135, 100, 75, 63, 48, 35, 25, 20, 17, 11] }; render(); openMarkers(0); }],
      ['measure', () => { var q = FIG.panels[0]; q.ladder = 'pageruler_plus'; q.cl = null; q.marks = [{ k: 250, y: .1 }, { k: 100, y: .3 }, { k: 10, y: .9 }]; render(); anMsStart(); MK.pin = { pi: 0, y: .5, e: mkEstimate(q.marks, .5), text: mkEstText(mkEstimate(q.marks, .5), 'kDa') }; anFormat(); anDraw(0); }]];
    for (const [name, fn] of screens) {
      if (fn) { await p.evaluate(fn); await sleep(500); }
      const f = [].concat(
        await p.evaluate(ESC + ';window.__escapeAudit({allowScroll:".fig-shell,.stage,.dn-tblwrap,.crop-area,.dn-body,.toolbar,.rb-pane,.rb-panes,.sr-body"})').catch(x => ['escape audit crashed: ' + x.message]).then(r => r.map(x => 'ESCAPE ' + x)),
        await p.evaluate(RT + ';(window.__runtimeAudit||(()=>[]))({accentInk:' + (theme === 'dark' ? 4.5 : 3) + '})').catch(() => []).then(r => (r || []).map(x => 'RUNTIME ' + x)),
        await p.evaluate(AL + ';(window.__alignAudit||(()=>[]))()').catch(() => []).then(r => (r || []).map(x => 'ALIGN ' + x)));
      f.length ? f.slice(0, 4).forEach(x => bad('BL12', `${theme} ${w}×${h} ${name}: ${x}`)) : ok();
      if (fn) await p.evaluate(() => { closeCrop(); closeQuant(); srClose(); anTool('select'); anSelect([]); rbTab('home'); });
    }
    p.errs.length ? bad('BL12', `${theme} ${w}: errors: ` + p.errs.join(' | ')) : ok();
    await p.context().close();
  }
});

// ── BL30–BL36: lanes, labels, conditions ──────────────────────────────────────────────────────────────────
const SEED = GEL + `;window.__seed = function(o){ o = o || {}; var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); FIG.panels[0].src = g; FIG.panels[0].cropped = g; FIG.panels[0].prot = 'BRD4';
  FIG.laneCount = 12; FIG.lanes = o.lanes || ['Marker','DMSO','1000 nM','333 nM','111 nM','37.5 nM','12.5 nM','4.1 nM','1.4 nM','0.45 nM','0.15 nM','0.05 nM']; FIG.laneOrient = o.orient || 'horiz';
  FIG.laneLabelPos = o.pos || 'top'; FIG.laneX = o.laneX || null; FIG.condRows = o.cond || []; FIG.laneAvoid = o.avoid !== false; FIG.laneWeights = null; FIG.laneLabelOffsetX = null; FIG.laneLabelDY = null; save(); render(); };
  window.__cen = function(el_){ var b = el_.getBoundingClientRect(); return b.left + b.width / 2; };`;
const picBox = p => p.evaluate(() => { const b = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; });
const MV = async (p, a, b, o = {}) => { await p.mouse.move(a.x, a.y); await p.mouse.down(); const n = o.steps || 8; for (let i = 1; i <= n; i++) await p.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await p.mouse.up(); await sleep(120); };

if (run('BL30')) await guard('BL30', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed()');
  for (const place of ['top', 'bottom']) for (const o of ['vert', 'ang', 'horiz']) {
    const r = await p.evaluate(([o, place]) => { FIG.laneLabelPos = place; FIG.laneOrient = o; render();
      const row = el('lane-row').getBoundingClientRect(), pic = document.querySelector('.panel-blot').getBoundingClientRect(), ls = [...document.querySelectorAll('.lane-cell .lbl-in')];
      const cs = getComputedStyle(ls[2]), b2 = ls[2].getBoundingClientRect(), m = /matrix\(([^)]+)\)/.exec(cs.transform);
      return { ws: cs.writingMode, tf: cs.transform, sin: m ? +m[1].split(',')[1] : 0, w: b2.width, h: b2.height,
        over: ls.some(l => { const b = l.getBoundingClientRect(); return place === 'top' ? b.top < row.top - 1 || b.bottom > pic.top + 1 : b.bottom > row.bottom + 1 || b.top < pic.bottom - 1; }) }; }, [o, place]);
    const tag = `${o}/${place}`;
    if (o === 'vert') (r.ws === 'vertical-rl' && r.h > r.w * 2 ? ok() : bad('BL30', `${tag}: labels did not turn upright (${r.ws} ${r.w.toFixed(0)}×${r.h.toFixed(0)})`));
    if (o === 'ang') (Math.abs(Math.abs(r.sin) - 0.7071) < 0.01 && (place === 'top' ? r.sin < 0 : r.sin > 0) ? ok() : bad('BL30', `${tag}: labels are not at 45 degrees the right way (${r.tf})`));
    if (o === 'horiz') (r.tf === 'none' && r.ws === 'horizontal-tb' ? ok() : bad('BL30', `${tag}: horizontal labels are turned (${r.tf})`));
    !r.over ? ok() : bad('BL30', `${tag}: a label stands outside its zone or over the picture`);
  }
  await p.context().close();
});

if (run('BL31')) await guard('BL31', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed()');
  const LX = [.05, .12, .2, .31, .4, .5, .58, .7, .77, .86, .93, .98];
  await p.evaluate(([lx]) => { FIG.laneOrient = 'vert'; FIG.laneX = lx; FIG.condRows = [{ label: 'Dox', on: lx.map((_, i) => i % 2 === 0) }, { label: 'Time', kind: 'text', txt: lx.map((_, i) => String(i)) }]; FIG.groups = [{ from: 3, to: 5, label: 'g' }]; save(); render(); }, [LX]);
  const r = await p.evaluate(() => { const img = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(), c = x => (x - img.left) / img.width;
    return { lab: [...document.querySelectorAll('.lane-cell .lbl-in')].map(l => c(__cen(l))), mk: [...document.querySelectorAll('.cond-cell.cm')].map(l => c(__cen(l))), tx: [...document.querySelectorAll('.cond-cell.txt')].map(l => c(__cen(l))),
      divs: document.querySelectorAll('.lane-divider').length, q: laneEdgesPct(FIG).map(x => x / 100), g: (() => { const b = document.querySelector('.grp').getBoundingClientRect(); return [c(b.left), c(b.right)]; })() }; });
  const maxd = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  maxd(r.lab, LX) < 0.004 ? ok() : bad('BL31', `labels are off their lanes by ${(maxd(r.lab, LX) * 760).toFixed(1)}px`);
  maxd(r.mk, LX) < 0.004 && maxd(r.tx, LX) < 0.004 ? ok() : bad('BL31', 'condition cells are off their lanes');
  r.divs === 0 ? ok() : bad('BL31', 'lanes marked by hand still show the equal-column dividers');
  Math.abs(r.q[3] - (LX[2] + LX[3]) / 2) < 1e-6 && Math.abs(r.q[0] - 0) < 0.06 ? ok() : bad('BL31', 'the densitometry strips are not the strips between the marked lanes');
  Math.abs(r.g[0] - r.q[2]) < 0.004 && Math.abs(r.g[1] - r.q[5]) < 0.004 ? ok() : bad('BL31', `the bracket does not span its lanes: ${r.g.map(x => x.toFixed(3))} vs ${r.q[2].toFixed(3)}, ${r.q[5].toFixed(3)}`);
  // hostile or stale lane positions are dropped (equal columns), not trusted
  const h = await p.evaluate(() => [[1, 2], 'x', [NaN, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], null, [.9, .1, .5, .3, .2, .4, .6, .7, .8, 0, 1, .15], [5, -3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]].map(a => { const f = JSON.parse(JSON.stringify(FIG)); f.laneX = a; const m = migrateFig(f).laneX; return m === null ? 'null' : (m.every((x, i) => x >= 0 && x <= 1 && (!i || x >= m[i - 1])) ? 'ok' : 'bad'); }));
  h.join() === 'null,null,null,null,ok,ok' ? ok() : bad('BL31', 'laneX was trusted: ' + h.join());
  // a lane added or taken away takes what belongs to it
  const a = await p.evaluate(() => { const lab0 = FIG.lanes.slice(); const j = lanesInsert(.25); render(); const after = { j, n: FIG.laneCount, lab: FIG.lanes.slice(), on: FIG.condRows[0].on.length, tx: FIG.condRows[1].txt.slice(), g: [FIG.groups[0].from, FIG.groups[0].to], x: FIG.laneX.slice() };
    lanesRemove(j); render(); return { lab0, after, back: { lab: FIG.lanes.slice(), n: FIG.laneCount, tx: FIG.condRows[1].txt.slice(), g: [FIG.groups[0].from, FIG.groups[0].to], x: FIG.laneX.slice() } }; });
  a.after.j === 3 && a.after.n === 13 && a.after.lab[3] === '' && a.after.lab[4] === a.lab0[3] && a.after.on === 13 && a.after.tx[3] === '' && a.after.tx[4] === '3' ? ok() : bad('BL31', 'adding a lane did not shift its label and row cells: ' + JSON.stringify(a.after));
  a.after.g.join() === '3,6' ? ok() : bad('BL31', 'a lane added inside a bracket did not widen it: ' + a.after.g);
  a.back.n === 12 && a.back.lab.slice(0, 12).join() === a.lab0.join() && a.back.tx[3] === '3' && a.back.g.join() === '3,5' && a.back.x.join() === LX.join() ? ok() : bad('BL31', 'removing the lane again did not give the figure back: ' + JSON.stringify(a.back));
  // the count changes keep the positions
  const c = await p.evaluate(() => { setLaneCount(8); const s = FIG.laneX.slice(); setLaneCount(14); const g = FIG.laneX.slice(); return { s, g }; });
  c.s.length === 8 && c.s[2] === LX[2] && c.g.length === 14 && c.g[7] === LX[7] && c.g.every((x, i) => !i || x >= c.g[i - 1]) && c.g[13] <= 1 ? ok() : bad('BL31', 'changing the lane count lost or scrambled the positions: ' + JSON.stringify(c));
  // more lanes when the last one is already at the edge of the picture: still in order, still inside (a fuzz found 0.985 followed by 0.941)
  const e = await p.evaluate(() => { FIG.laneX = [.9, .94, .985]; FIG.laneCount = 3; FIG.lanes = ['a', 'b', 'c']; FIG.condRows = []; FIG.groups = []; FIG.laneLabelOffsetX = null; FIG.laneLabelDY = null; const o = []; [8, 30, 4, 12].forEach(n => { setLaneCount(n); o.push(FIG.laneX.every((x, i) => x >= 0 && x <= 1 && (!i || x >= FIG.laneX[i - 1])) && FIG.laneX.length === n); }); return o; });
  e.every(Boolean) ? ok() : bad('BL31', 'adding lanes at the right edge broke the order: ' + e.join());
  p.errs.length ? bad('BL31', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL32')) await guard('BL32', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed()');
  await p.evaluate(() => { document.getElementById('rb-tab-home').click(); LN.snap = false; lnStart(); });   // BL32 is about the drag itself; BL39 is about snapping
  await sleep(200);
  let st = await p.evaluate(() => ({ tool: AN.tool, tab: document.getElementById('rb-tab-format').textContent, done: !document.getElementById('rb-done').hidden, hs: document.querySelectorAll('.an-ln-h').length, xs: document.querySelectorAll('.an-ln-x').length, n: FIG.laneCount, div: document.querySelectorAll('.lane-divider').length }));
  st.tool === 'ln' && st.tab === 'Lanes' && st.done && st.hs === 12 && st.xs === 12 && st.div === 0 ? ok() : bad('BL32', 'the tool did not open with a handle per lane: ' + JSON.stringify(st));
  // a drag moves one handle, never past its neighbour
  let box = await picBox(p), hx = i => p.evaluate(i => { const b = document.querySelector('.an-ln-h[data-i="' + i + '"] circle').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
  const h2 = await hx(2); await MV(p, h2, { x: h2.x + 30, y: h2.y });
  let lx = await p.evaluate(() => FIG.laneX.slice());
  Math.abs(lx[2] - (0.2083 + 30 / box.w)) < 0.012 ? ok() : bad('BL32', `dragging a handle 30px moved the lane to ${lx[2]} (from .208)`);
  const h3 = await hx(3); await MV(p, h3, { x: h3.x + 400, y: h3.y });
  lx = await p.evaluate(() => FIG.laneX.slice());
  lx[3] < lx[4] && lx.every((x, i) => !i || x >= lx[i - 1]) ? ok() : bad('BL32', 'a handle dragged past its neighbour broke the order: ' + lx.slice(2, 6));
  const moved = await p.evaluate(() => { const l = document.querySelectorAll('.lane-cell .lbl-in')[2].getBoundingClientRect(), b = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(); return (l.left + l.width / 2 - b.left) / b.width - FIG.laneX[2]; });
  Math.abs(moved) < 0.004 ? ok() : bad('BL32', 'the label did not follow its lane while it was dragged');
  // the Lanes tool has the lane count field too (it is what Home's field is, while the tool is open) and it follows a lane added or removed
  await p.evaluate(() => { FIG.laneX = laneCentersPct(FIG).map(x => x / 100); render(); anTool('ln'); });
  await p.fill('#ln-count', '9'); await p.press('#ln-count', 'Tab'); await sleep(200);
  let cf = await p.evaluate(() => ({ n: FIG.laneCount, x: FIG.laneX.length, hs: document.querySelectorAll('.an-ln-h').length, f: document.getElementById('ln-count').value, home: document.getElementById('tb-lanes').value }));
  cf.n === 9 && cf.x === 9 && cf.hs === 9 && cf.f === '9' && cf.home === '9' ? ok() : bad('BL32', 'the Lanes field in the tool did not set the lane count: ' + JSON.stringify(cf));
  await p.click('#rb-format .plus'); await sleep(200);
  cf = await p.evaluate(() => ({ n: FIG.laneCount, f: document.getElementById('ln-count').value })); cf.n === 10 && cf.f === '10' ? ok() : bad('BL32', 'the + in the tool did not add a lane: ' + JSON.stringify(cf));
  await p.evaluate(() => { setLaneCount(12); });
  // a click on the picture adds a lane in its place (label slots in, none lost)
  await p.evaluate(() => { FIG.laneX = laneCentersPct(FIG).map(x => x / 100); FIG.lanes[4] = 'FIVE'; render(); anTool('ln'); });
  box = await picBox(p);
  const tx = box.l + box.w * ((p.__x = await p.evaluate(() => (FIG.laneX[4] + FIG.laneX[5]) / 2))), ty = box.t + box.h * 0.6;
  await p.mouse.click(tx, ty); await sleep(200);
  const add = await p.evaluate(() => ({ n: FIG.laneCount, lab: FIG.lanes.slice(3, 7), x: FIG.laneX.length, hs: document.querySelectorAll('.an-ln-h').length, field: document.getElementById('tb-lanes').value }));
  add.n === 13 && add.lab[1] === 'FIVE' && add.lab[2] === '' && add.x === 13 && add.hs === 13 && add.field === '13' ? ok() : bad('BL32', 'a click did not add a lane in its place: ' + JSON.stringify(add));
  await p.mouse.click(tx, ty); await sleep(150);
  (await p.evaluate(() => FIG.laneCount)) === 13 ? ok() : bad('BL32', 'a second click on the same lane added another');
  // the cross removes it
  const xb = await p.evaluate(() => { const b = document.querySelector('.an-ln-x[data-i="5"] circle').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await p.mouse.click(xb.x, xb.y); await sleep(200);
  const rm = await p.evaluate(() => ({ n: FIG.laneCount, lab: FIG.lanes.slice(3, 6) }));
  rm.n === 12 && rm.lab[1] === 'FIVE' ? ok() : bad('BL32', 'the cross did not remove the lane: ' + JSON.stringify(rm));
  // undo brings it back
  await p.evaluate(() => blotUndo()); await sleep(150);
  (await p.evaluate(() => FIG.laneCount)) === 13 ? ok() : bad('BL32', 'undo did not bring the removed lane back');
  // Find lanes reads the gel: 12 bands at (L+.5)/12
  await p.evaluate(() => { setLaneCount(12); lnFind(); }); await sleep(700);
  const fd = await p.evaluate(() => FIG.laneX.map((x, i) => Math.abs(x - (i + .5) / 12)));
  Math.max(...fd) < 0.01 && fd.length === 12 ? ok() : bad('BL32', 'Find lanes missed the gel\'s lanes by ' + Math.max(...fd).toFixed(3));
  // and the faint ones: a lane with no band is filled at the pitch
  const g2 = await p.evaluate(() => { const g = __gel([.5, .5, .5, 0, .5, .5, .5, .5, 0, 0, .5, .5]); const im = new Image(); return new Promise(res => { im.onload = () => { const G = _dnGrey(im); res(lnPeaks(G, _dnDarkAuto(G), 40, 80).map(x => +x.toFixed(3))); }; im.src = g; }); });
  g2.length === 12 && Math.max(...g2.map((x, i) => Math.abs(x - (i + .5) / 12))) < 0.012 ? ok() : bad('BL32', 'lanes without a band were not filled at the pitch: ' + g2.join());
  // leaving: Done, Esc, another tab
  for (const how of ['done', 'esc', 'tab']) {
    await p.evaluate(() => { anTool('select'); lnStart(); }); await sleep(100);
    if (how === 'done') await p.click('#rb-done'); else if (how === 'esc') await p.keyboard.press('Escape'); else await p.click('#rb-tab-layout');
    await sleep(150);
    const left = await p.evaluate(() => ({ tool: AN.tool, hidden: document.getElementById('rb-tab-format').hidden, done: document.getElementById('rb-done').hidden }));
    left.tool === 'select' && left.hidden && left.done ? ok() : bad('BL32', `${how} did not leave the Lanes tool: ` + JSON.stringify(left));
    await p.evaluate(() => rbTab('home'));
  }
  // a visit that changes nothing leaves the equal columns (and their dividers)
  await p.evaluate(() => { FIG.laneX = null; render(); lnStart(); anTool('select'); });
  const vis = await p.evaluate(() => ({ x: FIG.laneX, d: document.querySelectorAll('.lane-divider').length }));
  vis.x === null && vis.d === 11 ? ok() : bad('BL32', 'an unchanged visit left the lanes marked by hand: ' + JSON.stringify(vis));
  p.errs.length ? bad('BL32', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL33')) await guard('BL33', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed({ lanes: ["Marker","DMSO","1000 nM MG","333 nM MG","111 nM MG","37.5 nM MG","12.5 nM MG","4.1 nM MG","1.4 nM MG","0.45 nM MG","0.15 nM MG","0.05 nM MG"] })');
  const rects = () => p.evaluate(() => [...document.querySelectorAll('.lane-cell .lbl-in')].map(l => { const b = l.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }));
  const hits = rs => { let n = 0; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i][0] < rs[j][2] && rs[j][0] < rs[i][2] && rs[i][1] < rs[j][3] && rs[j][1] < rs[i][3]) n++; return n; };
  await p.evaluate(() => { FIG.laneAvoid = false; render(); }); const off = hits(await rects());
  await p.evaluate(() => { FIG.laneAvoid = true; render(); }); const on = hits(await rects());
  off > 0 && on === 0 ? ok() : bad('BL33', `overlaps without the rule: ${off}, with it: ${on}`);
  const z = await p.evaluate(() => { const row = el('lane-row').getBoundingClientRect(); return [...document.querySelectorAll('.lane-cell .lbl-in')].every(l => l.getBoundingClientRect().top >= row.top - 1) && document.querySelectorAll('.lane-cell').length === 12; });
  z ? ok() : bad('BL33', 'a lifted label reached above the label zone');
  // a label put by hand stays; the others make way for it
  const before = await p.evaluate(() => { const c = document.querySelectorAll('.lane-cell')[3]; return c.style.transform; });
  await p.evaluate(() => { FIG.laneLabelDY = new Array(12).fill(0); FIG.laneLabelDY[3] = -40; FIG.laneLabelOffsetX = new Array(12).fill(0); render(); });
  const pin = await p.evaluate(() => ({ t: document.querySelectorAll('.lane-cell')[3].style.transform })); const rs2 = await rects();
  /-40px/.test(pin.t) && hits(rs2) === 0 ? ok() : bad('BL33', 'a label moved by hand was moved again, or collides: ' + pin.t + ' hits ' + hits(rs2));
  // angled and upright labels on tight lanes
  for (const o of ['vert', 'ang']) {
    await p.evaluate(([o]) => { FIG.laneLabelDY = null; FIG.laneOrient = o; FIG.laneX = [.05, .09, .13, .17, .21, .25, .29, .33, .37, .41, .45, .49]; FIG.laneAvoid = true; render(); }, [o]);
    const q = await p.evaluate(() => { const ls = [...document.querySelectorAll('.lane-cell .lbl-in')].map(l => ({ b: l.getBoundingClientRect(), w: l.offsetWidth, h: l.offsetHeight })), row = el('lane-row').getBoundingClientRect(), pic = document.querySelector('.panel-blot').getBoundingClientRect();
      return { in: ls.every(l => l.b.top >= row.top - 1 && l.b.bottom <= pic.top + 1), lifted: [...document.querySelectorAll('.lane-cell')].some(c => /-\d+px\)$/.test(c.style.transform) && !/-?0px\)$/.test(c.style.transform)) }; });
    q.in ? ok() : bad('BL33', `${o}: labels on tight lanes stand outside the zone`);
  }
  // the export puts a lifted, upright label where the screen has it (the SVG's matrix is the label's centre)
  await p.evaluate(() => { FIG.laneOrient = 'vert'; FIG.laneX = [.05, .09, .13, .17, .21, .25, .29, .33, .37, .41, .45, .49]; FIG.lanes = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'lambda', 'mu']; render(); });
  const ex = await p.evaluate(async () => { const rec = await renderFigureCanvas(1, true), svg = rec.toSvg(), fr = el('figure').getBoundingClientRect(), o = anOverhang(fr), out = [];
    document.querySelectorAll('.lane-cell .lbl-in').forEach(l => { const t = l.textContent, b = l.getBoundingClientRect(), re = new RegExp('<text[^>]*transform="matrix\\(([^)]+)\\)"[^>]*>' + t + '</text>'), m = re.exec(svg); if (!m) { out.push(t + ': none'); return; }
      const v = m[1].split(' ').map(Number), cx = b.left + b.width / 2 - fr.left + 18 + o.l, cy = b.top + b.height / 2 - fr.top + 18 + o.t; out.push(Math.hypot(v[4] - cx, v[5] - cy)); });
    return out; });
  ex.every(d => typeof d === 'number' && d < 1.5) ? ok() : bad('BL33', 'the SVG puts a label away from where the screen has it: ' + ex.slice(0, 4).join(', '));
  p.errs.length ? bad('BL33', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL34')) await guard('BL34', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed()');
  const lab = i => p.evaluate(i => { const b = document.querySelectorAll('.lane-cell .lbl-in')[i].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
  const a = await lab(7);
  await MV(p, a, { x: a.x + 24, y: a.y - 31 });
  let o = await p.evaluate(() => ({ x: FIG.laneLabelOffsetX[7], y: FIG.laneLabelDY[7], n: FIG.laneLabelOffsetX.length, foc: !!document.activeElement.closest('.lbl-in') }));
  Math.abs(o.x - 24) <= 1 && Math.abs(o.y + 31) <= 1 && o.n === 12 ? ok() : bad('BL34', 'a drag did not move the label in both directions: ' + JSON.stringify(o));
  !o.foc ? ok() : bad('BL34', 'a drag left a caret in the label');
  (await p.evaluate(() => getSelection().toString())) === '' ? ok() : bad('BL34', 'a drag selected text');
  const b = await lab(7); Math.abs(b.x - a.x - 24) < 2 && Math.abs(b.y - a.y + 31) < 2 ? ok() : bad('BL34', 'the label is not where it was dropped');
  // a stay-put press is a click: caret, no move
  const c = await lab(2); await p.mouse.click(c.x, c.y); await sleep(100);
  o = await p.evaluate(() => ({ foc: !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.lane-cell')), x: FIG.laneLabelOffsetX[2], y: FIG.laneLabelDY[2] }));
  o.foc && !o.x && !o.y ? ok() : bad('BL34', 'a click on a label did not edit it, or moved it: ' + JSON.stringify(o));
  await p.keyboard.type('X'); await sleep(100);
  (await p.evaluate(() => FIG.lanes[2])) === 'X1000 nM' || (await p.evaluate(() => FIG.lanes[2])).indexOf('X') >= 0 ? ok() : bad('BL34', 'typing after the click did not reach the label');
  // Shift keeps one axis; near the centre it settles on it; Alt does not
  const d = await lab(9); await p.keyboard.down('Shift'); await MV(p, d, { x: d.x + 40, y: d.y + 9 }); await p.keyboard.up('Shift');
  o = await p.evaluate(() => ({ x: FIG.laneLabelOffsetX[9], y: FIG.laneLabelDY[9] })); o.y === 0 && Math.abs(o.x - 40) <= 1 ? ok() : bad('BL34', 'Shift did not keep one axis: ' + JSON.stringify(o));
  const e = await lab(10); await MV(p, e, { x: e.x + 4, y: e.y + 3 }); await sleep(50);
  o = await p.evaluate(() => ({ x: FIG.laneLabelOffsetX[10], y: FIG.laneLabelDY[10] })); o.x === 0 && o.y === 0 ? ok() : bad('BL34', 'a nudge of 5px did not settle on the centre: ' + JSON.stringify(o));
  const f = await lab(10); await p.keyboard.down('Alt'); await MV(p, f, { x: f.x + 4, y: f.y + 3 }); await p.keyboard.up('Alt');
  o = await p.evaluate(() => ({ x: FIG.laneLabelOffsetX[10], y: FIG.laneLabelDY[10] })); o.x === 4 && o.y === 3 ? ok() : bad('BL34', 'Alt did not place exactly: ' + JSON.stringify(o));
  // saved, and one undo step per drag
  await p.reload(); await p.waitForFunction(() => typeof FIG === 'object' && FIG.panels[0]); await sleep(500);
  o = await p.evaluate(() => ({ x: (FIG.laneLabelOffsetX || [])[7], y: (FIG.laneLabelDY || [])[7] })); Math.abs(o.x - 24) <= 1 && Math.abs(o.y + 31) <= 1 ? ok() : bad('BL34', 'the moved label was not saved: ' + JSON.stringify(o));
  await p.evaluate(SEED + ';__seed()'); await p.evaluate(() => { FIG.laneLabelOffsetX = new Array(12).fill(0); FIG.laneLabelDY = new Array(12).fill(0); save(); render(); });
  const g = await lab(4); await MV(p, g, { x: g.x + 20, y: g.y - 20 }); await sleep(900);
  await p.evaluate(() => blotUndo()); await sleep(200);
  o = await p.evaluate(() => ({ x: FIG.laneLabelOffsetX[4], y: FIG.laneLabelDY[4] })); !o.x && !o.y ? ok() : bad('BL34', 'one undo did not put a dragged label back: ' + JSON.stringify(o));
  // it is exported where it is on the screen, including past the edge of the figure (the export widens)
  await p.evaluate(() => { FIG.laneOrient = 'vert'; FIG.laneLabelOffsetX[0] = -90; FIG.laneLabelDY[0] = -20; render(); });
  const ex = await p.evaluate(async () => { const rec = await renderFigureCanvas(1, true), svg = rec.toSvg(), fr = el('figure').getBoundingClientRect(), ov = anOverhang(fr), l = document.querySelectorAll('.lane-cell .lbl-in')[0], b = l.getBoundingClientRect();
    const m = new RegExp('<text[^>]*transform="matrix\\(([^)]+)\\)"[^>]*>' + l.textContent + '</text>').exec(svg); if (!m) return null; const v = m[1].split(' ').map(Number), W = +/width="([\d.]+)"/.exec(svg)[1];
    return { dx: v[4] - (b.left + b.width / 2 - fr.left + 18 + ov.l), dy: v[5] - (b.top + b.height / 2 - fr.top + 18 + ov.t), left: b.left - fr.left, ovl: ov.l, inside: v[4] > 0 && v[4] < W }; });
  ex && Math.abs(ex.dx) < 1.5 && Math.abs(ex.dy) < 1.5 && ex.inside ? ok() : bad('BL34', 'the export does not have the dragged label where the screen has it: ' + JSON.stringify(ex));
  p.errs.length ? bad('BL34', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL35')) await guard('BL35', async () => {
  const p = await open(); await p.evaluate(SEED + ';__seed()');
  await p.evaluate(() => { FIG.condRows = [{ label: 'Dox 30', on: [] }, { label: 'Biotin 200 µM', on: [] }, { label: 'Time', kind: 'text' }]; save(); render(); });
  const ends = () => p.evaluate(() => { const fr = el('figure').getBoundingClientRect(), L = [...document.querySelectorAll('.cond-lblcell .lbl-in')].map(l => l.getBoundingClientRect()), col = document.querySelector('.cond-lanes').getBoundingClientRect();
    return { right: L.map(b => +b.right.toFixed(1)), left: Math.min(...L.map(b => b.left)) - fr.left, gap: col.left - Math.max(...L.map(b => b.right)) }; });
  let e = await ends(); new Set(e.right).size === 1 ? ok() : bad('BL35', 'the condition titles do not end on one line: ' + e.right.join(', '));
  e.left >= -0.5 && e.gap > 2 ? ok() : bad('BL35', `a title stands outside the figure or runs into the lanes (${e.left.toFixed(1)}, gap ${e.gap.toFixed(1)})`);
  // longer while typing: the column follows
  const lab = (await p.$$('.cond-lblcell .lbl-in'))[0]; await lab.click(); await p.keyboard.press('End'); await p.keyboard.type(' with a really quite long title indeed'); await sleep(150);
  e = await ends(); new Set(e.right).size === 1 && e.left >= -0.5 && e.gap > 2 ? ok() : bad('BL35', 'a title typed longer spilled out of the figure: ' + JSON.stringify(e));
  // a text row: free text per cell, in its lane; a typed word is stored, never markup
  const cell = (await p.$$('.cond-cell.txt .lbl-in'))[3]; await cell.click(); await p.keyboard.type('24 h'); await sleep(100);
  let r = await p.evaluate(() => ({ t: FIG.condRows[2].txt[3], kind: FIG.condRows[2].kind, c: Math.abs(__cen(document.querySelectorAll('.cond-cell.txt')[3]) - __cen(document.querySelectorAll('.lane-cell .lbl-in')[3])) }));
  r.t === '24 h' && r.kind === 'text' && r.c < 1.5 ? ok() : bad('BL35', 'a text cell did not store what was typed in its lane: ' + JSON.stringify(r));
  await p.evaluate(() => { FIG.condRows[2].txt[5] = '<img src=x onerror="window.__pwn=1"><b>bold</b><script>window.__pwn=2<\/script>'; save(); render(); }); await sleep(200);
  r = await p.evaluate(() => ({ pwn: window.__pwn || 0, img: !!document.querySelector('.cond-cell.txt img, .cond-cell.txt script'), b: !!document.querySelector('.cond-cell.txt b') }));
  !r.pwn && !r.img && r.b ? ok() : bad('BL35', 'a text cell ran markup: ' + JSON.stringify(r));
  // a row pasted from a spreadsheet fills from the cell on
  await p.evaluate(() => { const c = document.querySelectorAll('.cond-cell.txt .lbl-in')[6]; c.focus(); const dt = new DataTransfer(); dt.setData('text/plain', '0\t2\t4\t6\t8'); c.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }); await sleep(200);
  r = await p.evaluate(() => FIG.condRows[2].txt.slice(6, 11)); r.join() === '0,2,4,6,8' ? ok() : bad('BL35', 'a pasted row did not fill the cells: ' + r.join('|'));
  await p.evaluate(() => { const c = document.querySelectorAll('.cond-cell.txt .lbl-in')[11]; c.focus(); const dt = new DataTransfer(); dt.setData('text/plain', '1\t2\t3\t4'); c.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }); await sleep(150);
  (await p.evaluate(() => FIG.condRows[2].txt.length)) === 12 ? ok() : bad('BL35', 'a pasted row longer than the lanes grew the row');
  // a dot is dragged, and a click still toggles
  const dot = i => p.evaluate(i => { const b = document.querySelectorAll('.cond-cell.cm')[i].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
  const d0 = await dot(4); await p.mouse.click(d0.x, d0.y); await sleep(150);
  (await p.evaluate(() => FIG.condRows[0].on[4])) === true ? ok() : bad('BL35', 'a click on a dot did not switch it on');
  const d1 = await dot(4); await MV(p, d1, { x: d1.x + 17, y: d1.y + 9 });
  r = await p.evaluate(() => ({ on: FIG.condRows[0].on[4], dx: FIG.condRows[0].dx[4], dy: FIG.condRows[0].dy[4] }));
  r.on === true && Math.abs(r.dx - 17) <= 1 && Math.abs(r.dy - 9) <= 1 ? ok() : bad('BL35', 'a dragged dot toggled, or did not land where it was dropped: ' + JSON.stringify(r));
  const d2 = await dot(4); Math.abs(d2.x - d1.x - 17) < 2 && Math.abs(d2.y - d1.y - 9) < 2 ? ok() : bad('BL35', 'the dot is not where it was dropped');
  // exported where it is on the screen: a dot in the PNG sits at the screen position
  const ex = await p.evaluate(async () => { const cv = await renderFigureCanvas(1), fr = el('figure').getBoundingClientRect(), ov = anOverhang(fr), b = document.querySelectorAll('.cond-cell.cm')[4].getBoundingClientRect();
    const x = Math.round(b.left + b.width / 2 - fr.left + 18 + ov.l), y = Math.round(b.top + b.height / 2 - fr.top + 18 + ov.t), d = cv.getContext('2d').getImageData(x - 8, y - 8, 17, 17).data; let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 90) dark++; return dark; });
  ex > 40 ? ok() : bad('BL35', 'the dragged dot is not where it was exported (' + ex + ' dark pixels there)');
  // reload keeps rows, kinds, texts and offsets; an old row (no kind, no arrays) loads as a row of marks
  const old = await p.evaluate(() => { const f = JSON.parse(JSON.stringify(FIG)); f.condRows = [{ label: 'Old', on: [true, false] }]; const m = migrateFig(f).condRows[0]; return { k: m.kind, t: m.txt.length, dx: m.dx.length, dy: m.dy.length, bad: m.dx.some(x => x !== 0) }; });
  old.k === 'mark' && old.t === 12 && old.dx === 12 && old.dy === 12 && !old.bad ? ok() : bad('BL35', 'an old condition row did not load: ' + JSON.stringify(old));
  p.errs.length ? bad('BL35', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL36')) await guard('BL36', async () => {
  for (const [w, h] of [[1440, 900], [390, 800]]) {
    const p = await open({ w, h }); await p.evaluate(SEED + ';__seed()');
    await p.evaluate(() => { FIG.panels[0].marks = [{ k: 250, y: .1 }, { k: 100, y: .3 }, { k: 10, y: .9 }]; render(); });
    for (const [name, start] of [['Markers', () => openMarkers(0)], ['Measure', () => anMsStart()], ['Lanes', () => lnStart()]]) {
      await p.evaluate(start); await sleep(250);
      for (const how of ['done', 'esc', 'tab', 'folded']) {
        if (how !== 'done') { await p.evaluate(start); await sleep(150); }
        if (how === 'folded') await p.evaluate(() => rbFold(true));
        const vis = await p.evaluate(() => { const b = document.getElementById('rb-done'), r = b.getBoundingClientRect(); return !b.hidden && r.width > 20 && r.height > 20 && r.right <= innerWidth && r.left >= 0; });
        vis ? ok() : bad('BL36', `${w}px ${name} (${how}): Done is not on screen`);
        if (how === 'esc') await p.keyboard.press('Escape'); else if (how === 'tab') await p.evaluate(() => document.getElementById('rb-tab-layout').click()); else await p.click('#rb-done');
        await sleep(150);
        const s = await p.evaluate(() => ({ tool: AN.tool, done: document.getElementById('rb-done').hidden, tab: document.getElementById('rb-tab-format').hidden, fig: document.getElementById('figure').classList.contains('an-tool') }));
        s.tool === 'select' && s.done && s.tab && !s.fig ? ok() : bad('BL36', `${w}px ${name} (${how}) did not leave the tool: ` + JSON.stringify(s));
        await p.evaluate(() => { rbFold(false); rbTab('home'); });
      }
    }
    // the tool's own tab is not folded away by clicking it
    await p.evaluate(() => openMarkers(0)); await sleep(150);
    await p.evaluate(() => document.getElementById('rb-tab-format').click()); await sleep(100);
    (await p.evaluate(() => document.getElementById('ribbon').getAttribute('data-collapsed') !== '1' || RB_PHONE.matches)) ? ok() : bad('BL36', 'clicking the Markers tab folded its own controls away');
    p.errs.length ? bad('BL36', `${w}px errors: ` + p.errs.join(' | ')) : ok();
    await p.context().close();
  }
});

if (run('BL37')) await guard('BL37', async () => {
  const p = await open();
  const HOSTILE = [{ laneCount: 'x' }, { laneCount: NaN }, { laneCount: 1e9 }, { laneCount: -4 }, { laneCount: [null, 1] }, { lanes: -5 }, { lanes: 'x' }, { laneX: true }, { laneX: [null, 1] }, { laneWeights: { a: 1 } }, { laneWeights: 31 },
    { condRows: 0 }, { condRows: [1e9, { label: 't' }, null, []] }, { groups: [{ from: [null, 1], to: null, label: {} }, 'a', 7] }, { groups: 'a' }, { panels: 5 }, { panels: [7, null, 'x'] }, { panels: [{ id: 1, src: 5, cropped: {}, prot: {}, kda: [], quant: -1e9, cl: 'x', marks: 'x', shapes: 'x', crop: 'x' }] },
    { laneOrient: [null] }, { figW: '<img src=x onerror=window.__pwn=1>' }, { gap: 'constructor' }, { border: 5 }, { laneLabelSize: 1e9 }, { condStyle: {} }, { laneLabelOffsetX: [] }, { laneLabelDY: true }];
  const r = await p.evaluate(async hs => { const out = [];
    for (let i = 0; i < hs.length; i++) { try { const f = Object.assign(JSON.parse(JSON.stringify(defaultFig())), hs[i]); FIG = migrateFig(f); _bCleanFig(FIG); render();
        const fine = FIG.laneCount >= 1 && FIG.laneCount <= 30 && Number.isInteger(FIG.laneCount) && document.querySelectorAll('.lane-cell').length === FIG.laneCount && document.getElementById('figure').getBoundingClientRect().width > 50 && !/NaN|undefined|Infinity|\[object/.test(document.getElementById('figure').innerText);
        const cv = await renderFigureCanvas(1), svg = (await renderFigureCanvas(1, true)).toSvg(); if (!fine || !cv.width || /NaN|Infinity/.test(svg) || window.__pwn) out.push(i + ' ' + JSON.stringify(hs[i]).slice(0, 80)); } catch (e) { out.push(i + ' threw ' + e.message + ' ' + JSON.stringify(hs[i]).slice(0, 60)); } }
    return out; }, HOSTILE);
  r.length === 0 ? ok() : bad('BL37', 'a hostile figure broke the page: ' + r.slice(0, 3).join(' | '));
  p.errs.length ? bad('BL37', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
  // a stored figure that is wrong from the start: the page still opens
  for (const f of [{ laneCount: 'x', panels: [{ id: 'a' }], groups: 'a' }, { panels: [5], condRows: [null, 1] }, { panels: [{ id: 'a' }], laneX: true, laneWeights: 31, lanes: -5 }]) {
    const q = await open({ ls: { blot_figure: JSON.stringify(f) } });
    const o = await q.evaluate(() => ({ panels: FIG.panels.length, cells: document.querySelectorAll('.lane-cell').length, n: FIG.laneCount }));
    o.panels >= 1 && o.cells === o.n && o.n >= 1 ? ok() : bad('BL37', 'a stored figure with the wrong types did not open: ' + JSON.stringify(o));
    q.errs.length ? bad('BL37', 'errors on a stored figure: ' + q.errs.join(' | ')) : ok();
    await q.context().close();
  }
  // a preset that cannot be read says so and leaves the figure
  const r3 = await open(); await r3.evaluate(() => { savePresetsList([{ name: 'bad', fig: 5 }]); });
  const pr = await r3.evaluate(() => { const before = JSON.stringify(FIG.laneCount); try { loadPreset(0); } catch (e) { return 'threw ' + e.message; } return { same: before === JSON.stringify(FIG.laneCount), n: FIG.laneCount }; });
  typeof pr === 'object' && pr.same ? ok() : bad('BL37', 'a preset that cannot be read: ' + JSON.stringify(pr));
  await r3.context().close();
});

if (run('BL38')) await guard('BL38', async () => {
  const p = await open();
  // bands at uneven lanes: .08, .2, .55, .9 of the width with darkness .2 .4 .6 .8
  const g = await p.evaluate(GEL + `;(() => { var W = 600, H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, W, H);
    [[.08, .2], [.2, .4], [.55, .6], [.9, .8]].forEach(function (b) { for (var yy = 0; yy < 120; yy++) { var gg = Math.exp(-((yy - 60) * (yy - 60)) / 50); x.fillStyle = 'rgba(0,0,0,' + (b[1] * gg) + ')'; x.fillRect(b[0] * W - 15, yy, 30, 1); } }); return c.toDataURL('image/png'); })()`);
  await p.evaluate(g0 => { FIG.panels[0].src = g0; FIG.panels[0].cropped = g0; FIG.laneCount = 4; FIG.lanes = ['a', 'b', 'c', 'd']; FIG.laneX = [.08, .2, .55, .9]; FIG.laneWeights = null; save(); render(); }, g);
  const meas = async () => p.evaluate(async () => { const im = await _dnLoad(0), G = _dnGrey(im), q = { y0: .3, y1: .7, dark: true }; return dnMeasure(G, q, FIG).map(x => x.vol); });
  const hand = await meas(); await p.evaluate(() => { FIG.laneX = null; render(); }); const eq = await meas();
  const want = [.2, .4, .6, .8], ratio = v => v.map(x => x / v[3]), rh = ratio(hand), re = ratio(eq);
  Math.max(...rh.map((x, i) => Math.abs(x - want[i] / .8))) < 0.1 ? ok() : bad('BL38', 'lanes marked by hand did not measure the bands in their lanes: ' + rh.map(x => x.toFixed(2)));
  Math.max(...re.map((x, i) => Math.abs(x - want[i] / .8))) > 0.2 ? ok() : bad('BL38', 'the control (equal columns) should have mixed the bands: ' + re.map(x => x.toFixed(2)));
  // a letterboxed picture: Find lanes puts the lanes on the picture, not on the box
  const lb = await p.evaluate(async g0 => { FIG.laneX = null; FIG.laneCount = 4; FIG.panels[0].customHeightRatio = .12; FIG.panels[0].scaleWithBox = false; save(); render(); lnStart(); lnFind(); await new Promise(r => setTimeout(r, 800)); const x = FIG.laneX.slice(); const img = document.querySelector('.panel-blot .blot-img'), cs = getComputedStyle(img); anTool('select'); return { x, fit: cs.objectFit, w: img.getBoundingClientRect().width, h: img.getBoundingClientRect().height }; }, g);
  const sc = Math.min(lb.w / 600, lb.h / 120), cw = 600 * sc, x0 = (lb.w - cw) / 2 / lb.w, wf = cw / lb.w, wantx = [.08, .2, .55, .9].map(f => x0 + f * wf);
  lb.fit === 'contain' && lb.x.length === 4 && Math.max(...lb.x.map((x, i) => Math.abs(x - wantx[i]))) < 0.02 ? ok() : bad('BL38', 'Find lanes on a letterboxed picture: ' + JSON.stringify({ x: lb.x, wantx, x0 }));
  // presets and a portable copy keep the lanes, the text rows, the dots and the label offsets
  await p.evaluate(() => { FIG.panels[0].customHeightRatio = null; FIG.laneX = [.08, .2, .55, .9]; FIG.condRows = [{ label: 'T', kind: 'text', txt: ['0', '2', '4', '24'], dx: [0, 5, 0, 0], dy: [0, 0, -3, 0], on: [] }]; FIG.laneLabelOffsetX = [0, 7, 0, 0]; FIG.laneLabelDY = [0, 0, -12, 0]; migrateFig(FIG); save(); render(); });
  const snap = await p.evaluate(() => JSON.stringify([FIG.laneX, FIG.condRows[0].txt, FIG.condRows[0].dx, FIG.condRows[0].dy, FIG.laneLabelOffsetX, FIG.laneLabelDY]));
  const back = await p.evaluate(async () => { var pf = _bFigClone(_bFigRefs(FIG)); var f2 = await _bFromPortable({ fig: pf, pv: {} }); var k = f2.fig || f2; return JSON.stringify([k.laneX, k.condRows[0].txt, k.condRows[0].dx, k.condRows[0].dy, k.laneLabelOffsetX, k.laneLabelDY]); });
  back === snap ? ok() : bad('BL38', 'a portable copy lost the lanes, text row or offsets: ' + back + ' vs ' + snap);
  const pre = await p.evaluate(() => { var list = [{ name: 'x', fig: JSON.parse(JSON.stringify(_bFigRefs(FIG))) }]; savePresetsList(list); FIG.laneX = null; FIG.condRows = []; loadPreset(0); return JSON.stringify([FIG.laneX, FIG.condRows[0] && FIG.condRows[0].txt, FIG.condRows[0] && FIG.condRows[0].dx, FIG.condRows[0] && FIG.condRows[0].dy, FIG.laneLabelOffsetX, FIG.laneLabelDY]); });
  pre === snap ? ok() : bad('BL38', 'a preset lost the lanes, text row or offsets: ' + pre + ' vs ' + snap);
  p.errs.length ? bad('BL38', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL39')) await guard('BL39', async () => {
  const p = await open();
  const g = await p.evaluate(GEL + `;(() => { var W = 600, H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, W, H);
    [.1, .3, .55, .85].forEach(function (b, k) { for (var yy = 0; yy < 120; yy++) { var gg = Math.exp(-((yy - 60) * (yy - 60)) / 50); x.fillStyle = 'rgba(0,0,0,' + (0.5 * gg) + ')'; x.fillRect(b * W - 15, yy, 30, 1); } }); return c.toDataURL('image/png'); })()`);
  const BANDS = [.1, .3, .55, .85];
  await p.evaluate(() => { window.__cen = e => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; }; });
  await p.evaluate(([g0, bands]) => { FIG.panels[0].src = g0; FIG.panels[0].cropped = g0; FIG.laneCount = 4; FIG.lanes = ['a', 'b', 'c', 'd']; FIG.laneX = [.14, .27, .6, .8]; FIG.laneWeights = null; FIG.condRows = [{ label: 'T', kind: 'text', txt: ['1', '2', '3', '4'] }, { label: 'D', on: [] }]; migrateFig(FIG); save(); render(); lnStart(); }, [g, BANDS]);
  await sleep(300);
  const handle = i => p.evaluate(i => { const b = document.querySelector('.an-ln-h[data-i="' + i + '"] circle').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
  const box = await picBox(p);
  // within reach of a band: it lands on the band's centre
  let h0 = await handle(0); await MV(p, h0, { x: box.l + box.w * .11 + 0, y: h0.y });
  let lx = await p.evaluate(() => FIG.laneX.slice());
  Math.abs(lx[0] - .1) < 0.006 ? ok() : bad('BL39', `a handle dropped at .11 did not settle on the band at .1: ${lx[0]}`);
  // Alt: exactly where it is dropped
  h0 = await handle(1); await p.keyboard.down('Alt'); await MV(p, h0, { x: box.l + box.w * .31, y: h0.y }); await p.keyboard.up('Alt');
  lx = await p.evaluate(() => FIG.laneX.slice());
  Math.abs(lx[1] - .31) < 0.004 ? ok() : bad('BL39', `Alt did not place the handle exactly: ${lx[1]}`);
  // out of reach (more than 5 % from any band): stays
  h0 = await handle(2); await MV(p, h0, { x: box.l + box.w * .42, y: h0.y });
  lx = await p.evaluate(() => FIG.laneX.slice());
  Math.abs(lx[2] - .42) < 0.006 ? ok() : bad('BL39', `a handle far from a band was moved: ${lx[2]}`);
  // the checkbox turns it off
  await p.evaluate(() => lnSnapSet(false)); h0 = await handle(3); await MV(p, h0, { x: box.l + box.w * .86, y: h0.y });
  lx = await p.evaluate(() => FIG.laneX.slice());
  Math.abs(lx[3] - .86) < 0.006 ? ok() : bad('BL39', `with Snap to band off the handle still moved: ${lx[3]}`);
  // a click that adds a lane snaps too (a lane at .55 is wanted: it is the band)
  await p.evaluate(() => { lnSnapSet(true); FIG.laneX = [.1, .3, .7, .85]; render(); anTool('ln'); });
  await p.mouse.click(box.l + box.w * .57, box.t + box.h * .6); await sleep(200);
  const added = await p.evaluate(() => FIG.laneX.slice());
  added.length === 5 && added.some(x => Math.abs(x - .55) < 0.006) ? ok() : bad('BL39', 'a click near a band did not add the lane on the band: ' + added.map(x => x.toFixed(3)));
  // labels and dots settle on the centre of a lane, theirs or another
  await p.evaluate(() => { anTool('select'); FIG.laneX = [.1, .3, .55, .85]; FIG.laneCount = 4; FIG.lanes = ['a', 'b', 'c', 'd']; FIG.laneLabelOffsetX = null; FIG.laneLabelDY = null; migrateFig(FIG); render(); });
  const cen = sel => i => p.evaluate(([sel, i]) => { const b = document.querySelectorAll(sel)[i].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, [sel, i]);
  const lab = cen('.lane-cell .lbl-in'), txt = cen('.cond-cell.txt'), dot = cen('.cond-cell.cm');
  const wantx = k => box.l + box.w * [.1, .3, .55, .85][k];
  let a = await lab(0); await MV(p, a, { x: wantx(2) + 6, y: a.y });
  let o = await p.evaluate(() => __cen(document.querySelectorAll('.lane-cell .lbl-in')[0]) - __cen(document.querySelectorAll('.lane-cell .lbl-in')[2]));
  Math.abs(o) < 1.5 ? ok() : bad('BL39', `a label dropped 6px from lane 3 did not settle on it (${o.toFixed(1)}px off)`);
  a = await lab(1); await MV(p, a, { x: wantx(3) + 20, y: a.y });
  o = await p.evaluate(() => Math.abs(__cen(document.querySelectorAll('.lane-cell .lbl-in')[1]) - __cen(document.querySelectorAll('.lane-cell .lbl-in')[3])));
  o > 12 ? ok() : bad('BL39', 'a label 20px from a lane was pulled in');
  a = await lab(3); await p.keyboard.down('Alt'); await MV(p, a, { x: a.x - 60 + 5, y: a.y }); await p.keyboard.up('Alt');
  o = await p.evaluate(() => FIG.laneLabelOffsetX[3]); Math.abs(o + 55) <= 1 ? ok() : bad('BL39', 'Alt did not place a label exactly: ' + o);
  let d0 = await txt(1); await MV(p, d0, { x: wantx(0) + 5, y: d0.y });
  o = Math.abs(await p.evaluate(() => __cen(document.querySelectorAll('.cond-cell.txt')[1])) - wantx(0));
  o < 1.5 ? ok() : bad('BL39', 'a text cell dropped near another lane did not settle on it');
  d0 = await dot(3); await MV(p, d0, { x: wantx(1) - 4, y: d0.y + 2 });
  o = await p.evaluate(() => ({ x: __cen(document.querySelectorAll('.cond-cell.cm')[3]), dy: FIG.condRows[1].dy[3] })); o.dx = Math.abs(o.x - wantx(1));
  o.dx < 1.5 && o.dy === 0 ? ok() : bad('BL39', 'a dot dropped near another lane did not settle on it and on its line: ' + JSON.stringify(o));
  // a text annotation settles on a lane too, Alt places it exactly
  await p.evaluate(() => { FIG.panels[0].shapes = []; var c = anAdd(0, anNew('text', { x: .2, y: .3, s: 'hello', fs: 14 })); window.__tid = c && c.id; anSelect([window.__tid]); });
  const tcen = () => p.evaluate(() => { const f = anFind(window.__tid), img = document.querySelector('.panel-blot .blot-img').getBoundingClientRect(), b = anLocalBox(f.s, img.width, img.height); return { x: img.left + b.cx, y: img.top + b.cy, f: (b.cx) / img.width }; });
  const t0 = await tcen(); await MV(p, t0, { x: t0.x + (box.w * .3 - t0.f * box.w) + 5, y: t0.y });
  let t1 = await tcen(); Math.abs(t1.f - .3) < 0.004 ? ok() : bad('BL39', `a text annotation dropped near a lane did not settle on its centre: ${t1.f.toFixed(3)}`);
  await p.keyboard.down('Alt'); await MV(p, t1, { x: t1.x + 5, y: t1.y }); await p.keyboard.up('Alt');
  const t2 = await tcen(); Math.abs(t2.f - .3 - 5 / box.w) < 0.004 ? ok() : bad('BL39', 'Alt did not place the text exactly');
  p.errs.length ? bad('BL39', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL40')) await guard('BL40', async () => {
  const p = await open();
  const pic = await p.evaluate(() => { var c = document.createElement('canvas'); c.width = 300; c.height = 100; var x = c.getContext('2d'); x.fillStyle = '#ddd'; x.fillRect(0, 0, 300, 100); return c.toDataURL('image/png'); });
  const setup = async (hand) => { await p.evaluate(([g, hand]) => {
    FIG.laneCount = 4; FIG.lanes = ['a', 'b', 'c', 'd']; FIG.laneX = hand ? [.1, .35, .6, .9] : null; FIG.laneWeights = null; FIG.laneLabelOffsetX = null; FIG.laneLabelDY = null;
    FIG.panels = [newPanel('', ''), newPanel('', '')]; FIG.panels[0].src = g; FIG.panels[0].cropped = g;
    FIG.groups = [{ from: 1, to: 2, label: 'ctl' }];
    FIG.condRows = [{ label: 'A', kind: 'mark', on: [true, false, true, false], txt: ['', '', '', ''], dx: [0, 0, 0, 0], dy: [0, 0, 0, 0] },
                    { label: 'B', kind: 'text', on: [false, false, false, false], txt: ['x', 'y', 'z', 'w'], dx: [0, 0, 0, 0], dy: [0, 0, 0, 0] }];
    document.getElementById('tb-lanes').value = 4; save(); render(); }, [pic, !!hand]); await sleep(250); };
  const menu = async (sel, nth = 0) => { await p.locator(sel).nth(nth).click({ button: 'right' }); await sleep(250); return ctxRead(p); };
  const pick = txt => ctxPick(p, txt);
  const nm = i => i.t.replace(/(⌘|Ctrl\+)\S*$/, '').trim();
  const has = (m, n) => m.some(i => !i.hd && nm(i) === n);
  const off = (m, n) => (m.find(i => !i.hd && nm(i) === n) || {}).off;
  const dump = m => JSON.stringify(m.map(i => i.t + (i.off ? '(off)' : '')));
  const state = () => p.evaluate(() => ({ n: FIG.laneCount, lanes: FIG.lanes.join(','), x: FIG.laneX, rows: FIG.condRows.map(r => r.label).join(''), cells: FIG.condRows.map(r => r.kind === 'text' ? r.txt.join('') : r.on.map(v => v ? 1 : 0).join('')).join('|'), groups: FIG.groups.map(g => g.from + '-' + g.to).join(','), panels: FIG.panels.length }));
  // a lane label: the app's menu, not the browser's (the label is editable)
  await setup(false);
  let m = await menu('.lane-cell .lbl-in', 1);
  m[0] && m[0].hd && /^Lane 2/.test(m[0].t) && ['Edit text', 'Paste', 'Add a lane before', 'Add a lane after', 'Delete'].every(n => has(m, n)) ? ok() : bad('BL40', 'right-click on a lane label: ' + dump(m));
  has(m, 'Export') ? ok() : bad('BL40', 'Export is gone from a lane label menu');
  await pick('Add a lane after');
  let st = await state();
  st.n === 5 && st.lanes === 'a,b,,c,d' && st.x === null ? ok() : bad('BL40', 'Add a lane after (equal columns stay equal): ' + JSON.stringify(st));
  st.cells === '10010|xy' + 'zw'.slice(0, 0) + '' + 'zw'.slice(2) + '' || st.cells.split('|')[0] === '10010' ? ok() : bad('BL40', 'the row cells did not move with the lane: ' + st.cells);
  st.groups === '1-2' ? ok() : bad('BL40', 'the bracket moved: ' + st.groups);
  await p.keyboard.press('Control+z'); await sleep(300); st = await state();
  st.n === 4 && st.lanes === 'a,b,c,d' ? ok() : bad('BL40', 'undo did not take the lane away: ' + JSON.stringify(st));
  m = await menu('.lane-cell .lbl-in', 2); await pick('Delete');
  st = await state(); st.n === 3 && st.lanes === 'a,b,d' && st.x === null && st.cells.split('|')[0] === '100' ? ok() : bad('BL40', 'Remove this lane: ' + JSON.stringify(st));
  await p.keyboard.press('Control+z'); await sleep(300); st = await state(); st.n === 4 && st.lanes === 'a,b,c,d' ? ok() : bad('BL40', 'undo did not bring the lane back: ' + JSON.stringify(st));
  // lanes marked by hand: the new lane goes between its neighbours, in order
  await setup(true);
  m = await menu('.lane-cell .lbl-in', 0); await pick('Add a lane before');
  st = await state(); st.n === 5 && st.x && st.x.length === 5 && st.x.every((v, i, a) => !i || a[i - 1] < v) && st.x[0] < .1 && st.lanes === ',a,b,c,d' ? ok() : bad('BL40', 'Add a lane before on marked lanes: ' + JSON.stringify(st));
  // a label with a selection keeps Cut / Copy (the contextmenu event as the browser sends it, with the word selected)
  await setup(false);
  const sm = await p.evaluate(async () => { var l = document.querySelectorAll('.lane-cell .lbl-in')[0], r = l.getBoundingClientRect(); var g = getSelection(), rg = document.createRange(); rg.selectNodeContents(l); g.removeAllRanges(); g.addRange(rg);
    l.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.x + 3, clientY: r.y + 3 })); await new Promise(r => setTimeout(r, 200));
    return [...document.querySelectorAll('.ctx .ctx-i')].map(i => i.textContent.replace(/\s+/g, ' ').trim()); });
  sm.some(t => /^Copy/.test(t)) && sm.some(t => /^Cut/.test(t)) ? ok() : bad('BL40', 'a label with a selection lost Cut / Copy: ' + JSON.stringify(sm));
  await p.keyboard.press('Escape'); await sleep(100);
  // condition rows
  await setup(false);
  m = await menu('.cond-lblcell .lbl-in', 0);
  /^Condition row 1/.test(m[0].t) && off(m, 'Move row up') === true && off(m, 'Move row down') === false && ['Duplicate row', 'Clear row', 'Add a text row below', 'Delete'].every(n => has(m, n)) ? ok() : bad('BL40', 'a row title menu: ' + dump(m));
  !has(m, 'Add a condition row') ? ok() : bad('BL40', 'a row menu repeats the figure-wide Add a condition row');
  await pick('Move row down'); st = await state(); st.rows === 'BA' ? ok() : bad('BL40', 'Move row down: ' + st.rows);
  await p.locator('.cond-lblcell').nth(1).hover(); await p.locator('.cond-mv button').nth(2).click({ force: true }); await sleep(200);
  st = await state(); st.rows === 'AB' ? ok() : bad('BL40', 'the hover arrow did not move the row up: ' + st.rows);
  m = await menu('.cond-cell.cm', 0); has(m, 'Turn it off') ? ok() : bad('BL40', 'a dot has no toggle: ' + dump(m));
  await pick('Turn it off'); st = await state(); st.cells.split('|')[0] === '0010' ? ok() : bad('BL40', 'Turn it off: ' + st.cells);
  m = await menu('.cond-cell.txt', 1); await pick('Add a condition row below'); st = await state();
  (await p.evaluate(() => FIG.condRows.map(r => r.label + (r.kind === 'text' ? 't' : 'm')).join(','))) === 'Am,Bt,m' ? ok() : bad('BL40', 'the new row is not under the one that was clicked: ' + st.rows);
  m = await menu('.cond-lblcell .lbl-in', 2); await pick('Delete'); st = await state(); st.rows === 'AB' ? ok() : bad('BL40', 'Remove this row: ' + st.rows);
  m = await menu('.cond-lblcell .lbl-in', 0); await pick('Duplicate row'); st = await state(); st.rows === 'AAB' ? ok() : bad('BL40', 'Duplicate row: ' + st.rows);
  // a group bracket
  await setup(false);
  m = await menu('.grp .grp-lbl', 0);
  /^Group 1/.test(m[0].t) && ['Span all lanes', 'Delete'].every(n => has(m, n)) ? ok() : bad('BL40', 'a group menu: ' + dump(m));
  await pick('Span all lanes'); st = await state(); st.groups === '1-4' ? ok() : bad('BL40', 'Span all lanes: ' + st.groups);
  m = await menu('.grp .grp-lbl', 0); await pick('Delete'); st = await state(); st.groups === '' ? ok() : bad('BL40', 'Remove this group: ' + st.groups);
  // panels: the picture, the empty one, the gutter
  await setup(false);
  m = await menu('.panel-blot .blot-img', 0);
  ['Size markers…', 'Crop…', 'Quantify…', 'Replace the image…', 'Move panel up', 'Move panel down', 'Add a panel below', 'Delete'].every(n => has(m, n)) && off(m, 'Move panel up') === true && !has(m, 'Add a panel') ? ok() : bad('BL40', 'a picture menu: ' + dump(m));
  await pick('Add a panel below'); st = await state(); st.panels === 3 ? ok() : bad('BL40', 'Add a panel below: ' + st.panels);
  m = await menu('.blot-drop', 0); has(m, 'Add an image…') && has(m, 'Delete') ? ok() : bad('BL40', 'an empty panel menu: ' + dump(m));
  await pick('Delete'); st = await state(); st.panels === 2 ? ok() : bad('BL40', 'Remove this panel: ' + st.panels);
  await p.keyboard.press('Control+z'); await sleep(300); st = await state(); st.panels === 3 ? ok() : bad('BL40', 'undo did not bring the panel back: ' + st.panels);
  m = await menu('.panel-prot .lbl-in', 0); /^Panel 1/.test(m[0].t) && has(m, 'Edit text') && has(m, 'Delete') ? ok() : bad('BL40', 'the protein name gutter has no panel menu: ' + dump(m));
  await p.keyboard.press('Escape'); await sleep(100);
  await p.evaluate(() => { FIG.panels = [FIG.panels[0]]; render(); }); await sleep(200);
  m = await menu('.panel-blot .blot-img', 0); off(m, 'Delete') === true ? ok() : bad('BL40', 'the only panel can be removed from the menu: ' + dump(m));
  p.errs.length ? bad('BL40', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL41')) await guard('BL41', async () => {
  const p = await open();
  const vis = () => p.evaluate(() => { const t = document.getElementById('rb-tab-markers'), r = t.getBoundingClientRect(); return { shown: !t.hidden && r.width > 20, tab: document.getElementById('ribbon').dataset.tab, tool: AN.tool, on: t.classList.contains('on') }; });
  let v = await vis(); v.shown && v.tool === 'select' ? ok() : bad('BL41', 'the Markers tab is not in the ribbon from the start: ' + JSON.stringify(v));
  await p.click('#rb-tab-markers'); await sleep(250); v = await vis();
  v.tool === 'select' && v.tab === 'home' ? ok() : bad('BL41', 'the Markers tab opened without a picture: ' + JSON.stringify(v));
  await p.evaluate(GEL + `;(() => { var g = __gel([.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5]); FIG.panels[0].cropped = g; FIG.panels[0].src = g; FIG.panels[0].marks = []; save(); render(); })()`); await sleep(400);
  await p.click('#rb-tab-markers'); await sleep(300); v = await vis();
  v.tool === 'mk' && v.tab === 'markers' && v.on ? ok() : bad('BL41', 'the Markers tab did not start the tool: ' + JSON.stringify(v));
  const chips = () => p.evaluate(() => ({ c: [...document.querySelectorAll('#rb-markers .mk-chip')].map(e => e.textContent), ref: [...document.querySelectorAll('#rb-markers .mk-chip.ref')].map(e => e.textContent), opts: [...document.querySelectorAll('#rb-markers select[aria-label="Gel and running buffer"] option')].map(o => o.value + ':' + o.textContent), sel: document.querySelector('#rb-markers select[aria-label="Gel and running buffer"]').value }));
  let c = await chips();
  c.c.join(',') === '185,115,80,65,50,30,25,10' && c.ref.join(',') === '65,25,10' && c.opts.length === 4 && c.sel === 'btmops' ? ok() : bad('BL41', 'PageRuler Plus does not open on Bis-Tris MOPS with four systems: ' + JSON.stringify(c));
  await p.selectOption('#rb-markers select[aria-label="Gel and running buffer"]', 'tg'); await sleep(250); c = await chips();
  c.c.join(',') === '250,130,100,70,55,35,25,15,10' && c.ref.join(',') === '70,25,10' ? ok() : bad('BL41', 'Tris-Glycine: ' + JSON.stringify(c));
  await p.selectOption('#rb-markers select[aria-label="Gel and running buffer"]', 'btmes'); await sleep(250); c = await chips();
  c.c.join(',') === '190,115,80,70,50,30,25,10' && c.ref.join(',') === '70,25,10' ? ok() : bad('BL41', 'Bis-Tris MES: ' + JSON.stringify(c));
  await p.selectOption('#rb-markers select[aria-label="Gel and running buffer"]', 'ta'); await sleep(250); c = await chips();
  c.c.join(',') === '205,120,85,65,50,30,25' && c.ref.join(',') === '65,25' ? ok() : bad('BL41', 'Tris-Acetate: ' + JSON.stringify(c));
  // placing a size redraws the size column only: the picture element is the same one, the size is in the column, the saved size is the system's
  await p.evaluate(() => { document.querySelector('.panel-blot .blot-img').__tag = 'same'; });
  const b = await p.locator('.panel-blot .blot-img').first().boundingBox();
  await p.keyboard.down('Alt'); await p.mouse.click(b.x + b.width * .5, b.y + b.height * .2); await p.mouse.click(b.x + b.width * .5, b.y + b.height * .4); await p.keyboard.up('Alt'); await sleep(250);
  const pl = await p.evaluate(() => ({ same: document.querySelector('.panel-blot .blot-img').__tag === 'same', col: [...document.querySelectorAll('.panel-kda .mk-l')].map(e => e.textContent), marks: FIG.panels[0].marks.map(m => m.k), gel: FIG.panels[0].gel, tool: AN.tool }));
  pl.same && pl.col.join(',') === '205,120' && pl.marks.join(',') === '205,120' && pl.gel === 'ta' && pl.tool === 'mk' ? ok() : bad('BL41', 'placing a size re-rendered the pictures, or the sizes are not the system\'s: ' + JSON.stringify(pl));
  // a change of system with markers on the blot asks first, and a no leaves everything as it was
  await p.selectOption('#rb-markers select[aria-label="Gel and running buffer"]', 'tg'); await sleep(250);
  (await p.evaluate(() => getComputedStyle(document.getElementById('wb-ask')).display)) !== 'none' ? ok() : bad('BL41', 'changing the system with markers placed did not ask');
  await p.click('#wb-ask-no'); await sleep(250);
  let k = await p.evaluate(() => ({ marks: FIG.panels[0].marks.length, gel: FIG.panels[0].gel, sel: document.querySelector('#rb-markers select[aria-label="Gel and running buffer"]').value }));
  k.marks === 2 && k.gel === 'ta' && k.sel === 'ta' ? ok() : bad('BL41', 'declining the change altered something: ' + JSON.stringify(k));
  await p.selectOption('#rb-markers select[aria-label="Gel and running buffer"]', 'tg'); await sleep(250); await p.click('#wb-ask-ok'); await sleep(300);
  k = await p.evaluate(() => ({ marks: FIG.panels[0].marks.length, gel: FIG.panels[0].gel, col: document.querySelectorAll('.panel-kda .mk-l').length }));
  k.marks === 0 && k.gel === 'tg' && k.col === 0 ? ok() : bad('BL41', 'accepting the change did not take the markers off: ' + JSON.stringify(k));
  // leaving: another tab, Done, Esc; each goes back to the tab you came from
  await p.click('#rb-tab-layout'); await sleep(200); await p.click('#rb-tab-markers'); await sleep(250);
  await p.click('#rb-done'); await sleep(250); v = await vis();
  v.tool === 'select' && v.tab === 'layout' ? ok() : bad('BL41', 'Done did not go back to the tab it came from: ' + JSON.stringify(v));
  await p.click('#rb-tab-markers'); await sleep(250); await p.click('#rb-tab-insert'); await sleep(250); v = await vis();
  v.tool === 'select' && v.tab === 'insert' ? ok() : bad('BL41', 'another tab did not leave the tool: ' + JSON.stringify(v));
  // Insert > kDa markers goes to the Markers tab
  await p.evaluate(() => { rbFold(false); }); await p.click('button[data-tool="mk"]'); await sleep(300); v = await vis();
  v.tool === 'mk' && v.tab === 'markers' ? ok() : bad('BL41', 'Insert > kDa markers did not open the Markers tab: ' + JSON.stringify(v));
  // hostile / older figures: an unknown gel or a gel on a ladder without systems is dropped, a known one kept
  const mg = await p.evaluate(() => { var f = JSON.parse(JSON.stringify(FIG)), q = f.panels[0]; q.ladder = 'pageruler_plus'; q.gel = 'zzz'; migrateFig(f); var a = q.gel; q.gel = 'btmes'; migrateFig(f); var b2 = q.gel; q.ladder = 'gr_1kb'; q.gel = 'btmes'; migrateFig(f); var c2 = q.gel; q.ladder = 'pageruler_plus'; q.gel = 7; figSane(f); return [a, b2, c2, q.gel]; });
  mg[0] === undefined && mg[1] === 'btmes' && mg[2] === undefined && mg[3] == null ? ok() : bad('BL41', 'gel systems are not cleaned on load: ' + JSON.stringify(mg));
  // the default is Bis-Tris MOPS, so markers saved before the systems existed (no gel) stay the Tris-Glycine sizes; a new placement records its system
  const old = await p.evaluate(() => { var f = JSON.parse(JSON.stringify(FIG)), q = f.panels[0]; q.ladder = 'pageruler_plus'; delete q.gel; q.marks = [{ k: 250, y: .1 }]; migrateFig(f); var a = q.gel; q.marks = []; delete q.gel; migrateFig(f); return [a, q.gel, mkLad('pageruler_plus', { }).sysId]; });
  old[0] === 'tg' && old[1] == null && old[2] === 'btmops' ? ok() : bad('BL41', 'markers without a gel are not kept as Tris-Glycine, or the default is not Bis-Tris MOPS: ' + JSON.stringify(old));
  p.errs.length ? bad('BL41', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

// BL42 — the Picture tab: the hover bar's controls in the ribbon, for the panel it names; tab order; arrow keys move the focus only
if (run('BL42')) await guard('BL42', async () => {
  const p = await open();
  const order = await p.evaluate(() => [...document.querySelectorAll('#ribbon .rb-tab')].map(b => b.dataset.tab).join());
  order === 'home,insert,picture,markers,layout,format' ? ok() : bad('BL42', 'the tabs are not in workflow order: ' + order);
  const wired = await p.evaluate(() => [...document.querySelectorAll('#ribbon .rb-tab')].filter(b => { const c = document.getElementById(b.getAttribute('aria-controls')); return !c || c.getAttribute('aria-labelledby') !== b.id; }).map(b => b.id));
  wired.length === 0 ? ok() : bad('BL42', 'a tab does not point at its panel: ' + wired.join(', '));
  const pic = await p.evaluate(() => { var c = document.createElement('canvas'); c.width = 300; c.height = 100; var x = c.getContext('2d'); x.fillStyle = '#ddd'; x.fillRect(0, 0, 300, 100); x.fillStyle = '#222'; x.fillRect(60, 40, 40, 14); return c.toDataURL('image/png'); });
  await p.evaluate(g => { FIG.panels = [newPanel('Actin', '42'), newPanel('Target', '55'), newPanel('', '')]; FIG.panels[0].src = g; FIG.panels[0].cropped = g; FIG.panels[1].src = g; FIG.panels[1].cropped = g; save(); render(); }, pic); await sleep(300);
  await p.click('#rb-tab-picture'); await sleep(200);
  const st = () => p.evaluate(() => ({ tab: document.getElementById('ribbon').dataset.tab, pi: PC.pi, opts: [...document.querySelectorAll('#pc-panel option')].map(o => o.textContent), sel: document.getElementById('pc-panel').value,
    dis: ['pc-crop', 'pc-quant', 'pc-scale', 'pc-up', 'pc-down', 'pc-del'].filter(i => document.getElementById(i).disabled), pick: document.getElementById('pc-pick-t').textContent, on: document.getElementById('pc-scale').classList.contains('on'), gap: document.getElementById('pc-gap').value }));
  let s = await st();
  s.tab === 'picture' && s.pi === 0 && s.opts.join('|') === '1 · Actin|2 · Target|3' && s.dis.join() === 'pc-up' && s.pick === 'Replace image' && s.on ? ok() : bad('BL42', 'the Picture tab does not describe panel 1: ' + JSON.stringify(s));
  // a click on a panel of the figure picks it; a panel with no picture cannot be cropped or quantified and offers Add image
  await p.locator('#figure .blot-drop').first().hover(); await p.mouse.down(); await p.mouse.up(); await sleep(150); s = await st();
  s.pi === 2 && s.sel === '2' && s.pick === 'Add image' && ['pc-crop', 'pc-quant', 'pc-scale', 'pc-down'].every(i => s.dis.includes(i)) && !s.dis.includes('pc-up') ? ok() : bad('BL42', 'clicking the empty panel did not hand it to the Picture tab: ' + JSON.stringify(s));
  // the controls reach the figure: space after, order (the choice follows the panel), the quantify and crop dialogs
  await p.selectOption('#pc-panel', '1'); await sleep(100);
  await p.evaluate(() => { var g = document.getElementById('pc-gap'); g.value = 33; g.dispatchEvent(new Event('change')); }); await sleep(150);
  const gap = await p.evaluate(() => [FIG.panels[1].gapAfter, FIG.panels[0].gapAfter, document.getElementById('pc-gap').value]);
  gap[0] === 33 && gap[1] === null && gap[2] === '33' ? ok() : bad('BL42', 'Space after did not reach panel 2: ' + JSON.stringify(gap));
  await p.click('#pc-up'); await sleep(200);
  const mv = await p.evaluate(() => ({ first: FIG.panels[0].prot, pi: PC.pi, sel: document.getElementById('pc-panel').value, gap: FIG.panels[0].gapAfter }));
  mv.first === 'Target' && mv.pi === 0 && mv.sel === '0' && mv.gap === 33 ? ok() : bad('BL42', 'moving a panel up lost it: ' + JSON.stringify(mv));
  await p.click('#pc-crop'); await sleep(300);
  (await p.evaluate(() => document.getElementById('crop-back').classList.contains('open'))) ? ok() : bad('BL42', 'Crop & adjust did not open the crop dialog'); await p.evaluate(() => closeCrop());
  await p.click('#pc-quant'); await sleep(500);
  (await p.evaluate(() => document.getElementById('dn-back').classList.contains('open') && DN.pi === 0)) ? ok() : bad('BL42', 'Quantify bands did not open the densitometry of the chosen panel'); await p.evaluate(() => closeQuant());
  await p.click('#pc-scale'); await sleep(150);
  (await p.evaluate(() => FIG.panels[0].scaleWithBox === false && !document.getElementById('pc-scale').classList.contains('on'))) ? ok() : bad('BL42', 'Stretch to box did not toggle');
  await p.selectOption('#pc-panel', '2'); await p.click('#pc-del'); await sleep(200);
  (await p.evaluate(() => FIG.panels.length === 2 && PC.pi === 1 && document.getElementById('pc-panel').value === '1')) ? ok() : bad('BL42', 'removing the last panel left the tab pointing at nothing');
  // arrow keys move the focus along the tabs and do not open them (Markers would start its tool)
  await p.focus('#rb-tab-picture'); await p.keyboard.press('ArrowRight'); await sleep(100);
  const ar = await p.evaluate(() => ({ f: document.activeElement.id, tool: AN.tool, tab: document.getElementById('ribbon').dataset.tab }));
  ar.f === 'rb-tab-markers' && ar.tool === 'select' && ar.tab === 'picture' ? ok() : bad('BL42', 'ArrowRight did not just move the focus: ' + JSON.stringify(ar));
  await p.keyboard.press('End'); await p.keyboard.press('ArrowRight'); await sleep(100);
  (await p.evaluate(() => document.activeElement.id)) === 'rb-tab-home' ? ok() : bad('BL42', 'the arrow keys do not wrap around the visible tabs');
  p.errs.length ? bad('BL42', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL43')) await guard('BL43', async () => {
  for (const w of [1440, 1024, 390]) {
    const p = await open({ w });
    const v = await p.evaluate(() => ['new-btn', 'hist-btn'].map(id => { var b = document.getElementById(id); if (!b) return id + ' missing'; var r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.width > 20 && r.right <= innerWidth && !b.closest('.menu') && b.contains(hit) ? '' : id + ' not reachable'; }).filter(Boolean));
    v.length ? bad('BL43', w + 'px: ' + v.join(', ')) : ok();
    await p.context().close();
  }
  const p = await open();
  await p.evaluate(GEL + `;FIG.panels[0].src = FIG.panels[0].cropped = __gel([.5,.4,.3]); FIG.panels[0].prot = 'BRD4'; save(); render();`);
  await sleep(2200);
  await p.evaluate(() => { FIG.panels[1].prot = 'Tubulin'; save(); render(); }); await sleep(2200);
  const kept = await p.evaluate(() => BSTORE.history.map(h => h.fig.panels.map(x => x.prot).join('/')));
  kept.length === 1 && kept[0] === 'BRD4/Tubulin' ? ok() : bad('BL43', 'the figure on screen is not one entry kept up to date: ' + JSON.stringify(kept));
  await p.click('#new-btn'); await p.click('.nk-opt[data-k="copy"]'); await sleep(700);
  const c = await p.evaluate(() => ({ prot: FIG.panels[0].prot, pic: !!(FIG.panels[0].src || FIG.panels[0].cropped), n: BSTORE.history.length, first: BSTORE.history.some(h => h.fig.panels[0].cropped && h.fig.panels[0].prot === 'BRD4') }));
  c.prot === 'BRD4' && !c.pic && c.n === 2 && c.first ? ok() : bad('BL43', 'New blot with the same labels: ' + JSON.stringify(c));
  await p.click('#new-btn'); await p.click('.nk-opt[data-k="blank"]'); await sleep(700);
  const e = await p.evaluate(() => ({ prot: FIG.panels[0].prot, n: BSTORE.history.length, undo: UNDO.length }));
  e.prot === '' && e.n === 2 && e.undo === 0 ? ok() : bad('BL43', 'New empty blot: ' + JSON.stringify(e));
  await p.evaluate(GEL + `;FIG.panels[0].src = FIG.panels[0].cropped = __gel([.2,.2]); FIG.panels[0].prot = 'VHL'; save(); render();`);
  await p.click('#hist-btn'); await sleep(200);
  const i = await p.evaluate(() => BSTORE.history.findIndex(h => h.fig.panels[0].cropped && h.fig.panels[0].prot === 'BRD4'));
  await p.click(`#hist-list .hist-row:nth-child(${i + 1}) .hist-info`); await sleep(900);
  await p.keyboard.press('Meta+z'); await sleep(2200);
  const o = await p.evaluate(() => ({ now: FIG.panels[0].prot, all: BSTORE.history.map(h => h.fig.panels[0].prot).sort().join(',') }));
  o.now === 'BRD4' && o.all === 'BRD4,BRD4,VHL' ? ok() : bad('BL43', 'opening an earlier figure lost one: ' + JSON.stringify(o));
  // the cloud: not written before it is read; what was kept meanwhile is added to what it has
  const s = await p.evaluate(async () => { var sent = [], answer = null, ref = { on: (ev, cb) => { answer = cb; }, set: v => { sent.push(JSON.parse(JSON.stringify(v))); return Promise.resolve(); }, off: () => {} };
    _bFbRef = ref; _bRead = false; _bAtLoad = 0; bInitSync(); FIG.panels[1].prot = 'GAPDH'; save(); await new Promise(r => setTimeout(r, 3200));
    var early = sent.length; answer({ val: () => ({ updated: Date.now() - 60000, history: [{ id: 'cloud1', ts: 1, fig: defaultFig(), pv: {} }], presets: [] }) });
    var up = sent[sent.length - 1]; return { early, cloud: !!up && up.history.some(h => h.id === 'cloud1'), mine: !!up && up.history.some(h => h.fig.panels[1] && h.fig.panels[1].prot === 'GAPDH') }; });
  s.early === 0 && s.cloud && s.mine ? ok() : bad('BL43', 'the first read of the cloud: ' + JSON.stringify(s));
  p.errs.length ? bad('BL43', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL44')) await guard('BL44', async () => {
  const p = await open();
  const r = await p.evaluate(async () => {
    const png = async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; c.getContext('2d').fillRect(5, 5, 10, 10); return new File([await new Promise(r => c.toBlob(r))], 'g.png', { type: 'image/png' }); };
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
    // 1. the panel is removed while the picture loads
    addPanel(); const n0 = FIG.panels.length; loadImageFile(n0 - 1, await png()); FIG.panels.splice(n0 - 1, 1); await wait(500);
    out.removed = FIG.panels.length === n0 - 1 && FIG.panels.every(x => !x.src) && !document.querySelector('#crop-back.open');
    // 2. another figure is opened while it loads: its panel at the same place stays empty
    loadImageFile(0, await png()); _bSwap(defaultFig()); await wait(500);
    out.swapped = FIG.panels.every(x => !x.src);
    // 3. the panel moves: the picture follows the panel, not its old place
    const first = FIG.panels[0]; loadImageFile(0, await png()); FIG.panels.push(FIG.panels.shift()); await wait(500);
    out.moved = !!first.src && FIG.panels.filter(x => x.src).length === 1;
    closeCrop();
    // 4. the file input with no panel waiting
    _pendingPi = null; const dt = new DataTransfer(); dt.items.add(await png()); const inp = document.getElementById('file-input'); inp.files = dt.files; inp.dispatchEvent(new Event('change')); await wait(300);
    out.input = FIG.panels.filter(x => x.src).length === 1;
    return out;
  });
  r.removed && r.swapped && r.moved && r.input ? ok() : bad('BL44', 'a late picture: ' + JSON.stringify(r));
  p.errs.length ? bad('BL44', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('BL45')) await guard('BL45', async () => {
  const p = await open({ w: 1440 });
  await p.evaluate(GEL + `;FIG.panels[0].src = FIG.panels[0].cropped = __gel([.5,.4,.3]); save(); render();`);
  await p.click('#rb-tab-markers'); await sleep(350);
  const q = () => p.evaluate(() => { const g = [...document.querySelectorAll('#rb-markers .rb-g')].map(x => ({ l: x.querySelector('.rb-lbl').textContent.trim(), top: Math.round(x.getBoundingClientRect().top), left: Math.round(x.getBoundingClientRect().left) }));
    return { done: [...document.querySelectorAll('#ribbon button')].filter(b => b.offsetParent && b.textContent.trim() === 'Done').length, none: /none yet/.test(document.getElementById('rb-markers').textContent), labels: g.map(x => x.l), first: g.slice(0, 4).map(x => x.top + ':' + x.left).join(',') }; });   // Ladder, system, bands, next: where they sit does not depend on what is placed
  const a = await q();
  a.done === 1 && !a.none && a.labels.indexOf('Placed') < 0 ? ok() : bad('BL45', 'before placing: ' + JSON.stringify(a));
  await p.evaluate(() => { FIG.panels[0].marks = [{ k: 185, y: .2 }, { k: 115, y: .5 }]; MK.next = 2; anFormat(); });
  await sleep(250);
  const b = await q();
  b.labels[b.labels.length - 1] === 'Placed' && b.first === a.first && b.done === 1 ? ok() : bad('BL45', 'after placing, the groups moved or Placed is not last: ' + JSON.stringify({ a, b }));
  p.errs.length ? bad('BL45', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

await browser.close(); srv.kill();
findings.forEach(f => console.log(f));
console.log(`\nBlot invariants: ${passed} passed, ${findings.length} finding${findings.length === 1 ? '' : 's'}`);
process.exit(findings.length ? 1 : 0);
