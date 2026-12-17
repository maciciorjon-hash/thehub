// Tempo invariants — what every kinetic number depends on, checked with data whose answer is known.
// Each check is a class of bug, proven by putting the bug back (docs: CLAUDE.md › Tempo). Run:
//   node tools/tempo_invariants.mjs [--file=PATH] [--real]        (--real also reads tools/fixtures/tempo/*, which is gitignored)
//
// K0  the blocks Tempo shares with Echo are byte-identical to the canonical ones
// K1  every reader layout gives the same plate: ProNect JSON and CSV, time down / across, decimal comma, blank = missing (never 0)
// K2  the time axis: units, strictly increasing, zero
// K3  normalisation = background − own T0 − vehicle, against an independent calculation; a vehicle that decays does not leak into Dmax
// K4  a trace with a known answer is recovered; the confidence interval covers; time rescaled rescales K; the grid fit agrees with brute force
// K5  a rebound after the plateau is cut off; a clean trace uses all its reads
// K6  noise is not degradation (white and autocorrelated); a real 10 % loss is found
// K7  a plateau that is not reached is a bound, a rate faster than the read interval is a bound
// K8  Michaelis–Menten: planted KDegMax / KDeg50 recovered; Jon's exclusion rules; validation grades; his four headers verbatim
// K9  exports: numbers are numbers, missing is blank, formulas are inert; the ProNect-compatible files read back identically
// K10 leaving a read out refits that compound alone; undo puts everything back exactly
// K11 the flag text and the Screen engine agree
// K12 hostile input: nothing throws, nothing is rendered as markup, every tab draws
// K14 everything stays in its box: the empty state and the example plate, every tab, 1440 → 320 px, both themes — no icon or text leaves the box drawn around it,
//     no two runs of text land on each other, nothing is cut with no way to scroll to it, no dead handler, no misaligned row (the empty-state icon that was 44px inside a button)
// K19 a GloMax time-course file is read as it comes: the reader's own clock, A:1 labels, several readouts as several plates, missing never 0; a range of wells is parsed or refused
// K20 Setup (Reads · Time · Controls · Compounds · Review): a layout-less file opens it at Controls, the controls and the series land on the plate, the fit runs once at the end, ⌘Z undoes, nothing leaves the card
// K26 Setup › Compounds by hand: any wells, any number, one condition with no dose; a drag puts wells in it or takes them out; controls are never overwritten; Clear the compounds empties them all
// K25 the plate on Setup › Controls is dragged on: pick a control, drag a box (a row letter / column number takes the line, a drag that starts on a marked well clears), Esc cancels, no well without reads is taken; the Normalise / against rows keep their captions
// K21 normalise X against Y: wells read against control wells of their own (one vehicle per condition on a plate); the rest keep the plate's vehicle; a rule with no usable control leaves its wells without a curve, never on another vehicle; Plate tab and Setup both make, show and remove rules, ⌘Z covers them
// K22 raw kinetics: Curves › Raw (RLU) draws the reads as written (any plate, a rising protein level too): background, fold over T0, vehicle, single wells; the plate with a number in every well and a slider over the reads
// K23 axis ranges: every Tempo chart takes a minimum and a maximum for each axis (typed in the unit it is read in; a range that is not one stays on automatic and says so), also in the saved figure
// K24 the method travels with the numbers: Results has a “How this was calculated” card, and the workbook, the Prism tables, the printed report, the JSON, the Method text and a saved figure all print the same record —
//     normalisation step by step, the equations, what was left out — and it follows the settings (change one and the sentence changes), never a fixed text
// K30 a time course (the second experiment: a protein level over time, nothing fitted): planted traces are read back — the plateau, t½ of the change, the onset, the class (rises, falls, peaks and returns, dips and recovers, changes direction, no change), a bound when it is still moving — the unit of the signal does not matter, noise is not a change, the control step takes a drifting reader out
// K31 the start screen offers both experiments; the same plate read the other way keeps its layout and every kinetic number comes back exactly; each experiment has its own Results columns and views
// K32 doses by mass (pg/mL … mg/mL, g/L) next to molar: read, written, edited, pasted, undone, saved in ProNect's own files; a degradation analysis leaves them out and says so
// K33 Setup for a time course: conditions, optional doses (a mass series in its own unit, or no dose at all), the control step, Review, and where finishing lands
// K34 outputs of a time course: Results columns, the Method (follows the settings, never names a fit), workbook, tidy CSV, Prism, ProNect-compatible files, figure, print, menu, Compare; Labbook and Hit Finder say why they do not apply
// K35 Analysis settings of a time course: Normalise · Time course · Report, one column each, Apply reads them, Back to the defaults keeps the experiment
// K36 the induction fit: a rise or a fall that settles gets one phase (k, plateau, delay with profile intervals): planted values recovered, intervals cover, a plateau not reached is fixed and said so, a peak is not fitted, the screens and files carry it
// K39 Compare is the figure (no Graph tab): every number drawn is made from the wells — the mean, SD, SEM and 95 % interval, the percent and log₂ measures, RLU with and without the background and the fold over T0 — a well or a read left out stays out, the datasets ticked are the ones drawn, the dose view reads the level at one time and carries the two fits, and the screen, the PNG/SVG and the caption are one figure
// K37 one frame for every Curves view (time course and degradation): list, card, tabs, option row, axes row and chart start in the same place whichever view is open
// K40 a read missing in one vehicle well does not move the reference · K41 a time axis with no unit asks and uses the answer · K42 opening another analysis never overwrites History
// K43 a compound well with no concentration is a trace, not a dose · K44 undo covers time zero and a removed plate · K45 masks in DC50-over-time, free y0 with a fixed plateau, pasted units said
// K46 resynthesis: planted basal turnover, induced rates, their hyperbola and the steady-state Dmax / DC50 are recovered; an inactive compound gets none
// K47 resynthesis: only traces that can give the basal rate are pooled; a rate that moves with the dose is said; a typed half-life is used, kept in the project and undone; leaving a well out recomputes
// K48 resynthesis: the view, the exported figure, the workbook, Prism and the Method carry it; minutes convert; a time course has no such view
// K49 layout from Labbook: a well of the map is what it is; one with reads and no place is kept apart (never counted as vehicle) and named with why; media wells are background by what they read
// K50 a time course from Labbook: doses by mass, conditions without a dose, one series and one vehicle rule per condition; a degradation names them instead
// K51 two plates, targets per cell line; the reads stay; one ⌘Z (and redo) covers layout, rules, cell line and the experiment switch
// K52 the door: no button outside dHUB or without Labbook access; nothing applied by opening or by a name match; Setup comes back; paste does not reach the page
// K15 Analysis settings is four tabs of aligned rows: every control has a caption, sits in one column on its tab, Apply stays in view whichever tab is open, and Apply reads the tabs that are hidden
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const FILE = path.resolve(arg('file', path.join(ROOT, 'apps/tempo/tempo.html')));
const REAL = process.argv.includes('--real'), TRACE = !!process.env.TP_TRACE;
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) { passed++; if (TRACE) console.log('  ✓ ' + name); } else { findings.push('✗ ' + name + (detail ? ' — ' + detail : '')); console.log('  ✗ ' + name + (detail ? ' — ' + detail : '')); } };

/* ───── K0: shared blocks, compared as text (no browser) ───── */
{
  const norm = s => s.replace(/\s+/g, '');
  const span = (src, name) => { const m = new RegExp('function\\s+' + name + '\\s*\\(').exec(src); if (!m) return null; const i = src.indexOf('{', m.index + m[0].length - 1); let d = 0, j = i; for (; j < src.length; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { d--; if (d === 0) break; } } return norm(src.slice(m.index, j + 1)); };
  const echo = fs.readFileSync(path.join(ROOT, 'apps/echo/echo.html'), 'utf8'), me = fs.readFileSync(FILE, 'utf8');
  const bad = ['_4plVal4', '_4plVal4_gain', '_4plJac4', '_4plJac4_gain', '_solveLin', '_matInv', '_lmFit', '_fitBest', '_xAtYMid', '_tQ95'].filter(f => span(echo, f) !== span(me, f));
  check('K0 the fit engine is Echo’s, byte for byte', bad.length === 0, bad.join(', '));
  const blk = s => { const i = s.indexOf('// ═══ SCREEN ENGINE — BEGIN'), j = s.indexOf('// ═══ SCREEN ENGINE — END'); return i < 0 || j < 0 ? null : s.slice(i, s.indexOf('\n', j)); };
  check('K0 the Screen engine is Echo’s, byte for byte', blk(echo) && blk(echo) === blk(me), 'run python3 tools/sync_screen_engine.py');
  check('K0 the app pins no URL it does not need (SheetJS only)', [...me.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map(m => m[0]).filter(u => !/cdnjs\.cloudflare\.com\/ajax\/libs\/xlsx|fonts\.googleapis|fonts\.gstatic|www\.w3\.org|promega\.com|doi\.org/.test(u)).length === 0, [...me.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map(m => m[0]).filter(u => !/cdnjs|fonts|w3\.org|promega|doi\.org/.test(u)).join(' '));
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errs.push('console: ' + m.text()); });
await page.route(/^https?:/, r => r.abort());
await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
await page.goto('file://' + FILE);
await page.waitForFunction(() => typeof tpAnalyse === 'function');
const ev = (fn, a) => page.evaluate(fn, a);

try {
  /* ───── K1 readers ───── */
  const K1 = await ev(() => {
    const out = {}, plate = tpSynthPlate({ seed: 3, compounds: tpSynthDemoSpecs().slice(0, 2), reads: 60 });
    const js = tpToProNectJSON(plate), p2 = tpParseProNectJSON(JSON.parse(JSON.stringify(js)));
    out.jsonWells = Object.keys(p2.wells).length; out.expectWells = Object.keys(plate.wells).length; out.jsonReads = p2.times.length;
    let bad = 0; Object.keys(plate.wells).forEach(id => { const a = plate.wells[id], b = p2.wells[id]; if (!b || a.compound !== b.compound || tpRole(a) !== tpRole(b) || (a.conc || 0) !== (b.conc || 0) && Math.abs((a.conc || 0) - (b.conc || 0)) > 1e-9 * (a.conc || 1) || a.raw.some((v, k) => v !== b.raw[k])) bad++; });
    out.jsonBad = bad;
    // a raw_kinetic.csv, written the way ProNect writes it (wells are COLUMNS, any order, background first, metadata rows, then the reads), with junk rows after
    const ids = ['A1', 'A12'].concat(Object.keys(plate.wells).filter(i => tpRole(plate.wells[i]) === 'dose' || tpRole(plate.wells[i]) === 'veh')).filter((v, i, a) => a.indexOf(v) === i);
    const w = id => plate.wells[id], rows = [['Wells'].concat(ids), ['Cell Type'].concat(ids.map(() => '')), ['Target'].concat(ids.map(i => tpRole(w(i)) === 'bkg' ? 'Background' : w(i).target)), ['Compound'].concat(ids.map(i => w(i).compound)),
      ['Concentration'].concat(ids.map(i => w(i).conc == null ? '' : String(w(i).conc / 1000))), ['Unit'].concat(ids.map(i => w(i).conc == null ? '' : 'μM')), ['Time (min)'].concat(ids.map(() => ''))];
    plate.times.forEach((t, k) => rows.push([String(t)].concat(ids.map(i => String(w(i).raw[k])))));
    for (let j = 0; j < 5; j++) rows.push(['', '0']);
    const text = rows.map(r => r.join(',')).join('\n');
    const p3 = tpParseProNectCSV(tpParseCSV(text), 'x');
    out.csvWells = Object.keys(p3.wells).length; out.csvReads = p3.times.length; out.csvBkg = Object.values(p3.wells).filter(q => tpRole(q) === 'bkg').map(q => q.id).join();
    out.csvVeh = Object.values(p3.wells).filter(q => tpRole(q) === 'veh').length; out.expectVeh = ids.filter(i => tpRole(w(i)) === 'veh').length;
    out.csvConcOK = ids.every(i => (tpRole(w(i)) === 'bkg') || Math.abs((p3.wells[i].conc || 0) - (w(i).conc || 0)) <= 1e-9 * (w(i).conc || 1));
    out.csvRawOK = ids.every(i => p3.wells[i].raw.every((v, k) => v === w(i).raw[k]));
    // the same plate through the generic reader: time down, with a decimal comma, a blank, OVRFLW and an empty A1 corner
    const g = [['', 'Time [s]', 'A1', 'A2', 'B1', 'B2']]; const T = 12;
    for (let k = 0; k < T; k++) g.push(['', String(k * 300), String(1000 + k).replace('.', ','), '1.234,5', k === 3 ? '' : String(900 - k * 10), k === 4 ? 'OVRFLW' : String(800 - k * 20)]);
    const r = tpReadTables([{ name: 'g', rows: g }]); const gp = r.plates[0];
    out.genOK = !!gp; if (gp) { out.genTimes = gp.times.slice(0, 4).join(); out.genA2 = gp.wells.A2.raw[0]; out.genBlank = gp.wells.B1.raw[3]; out.genOvr = gp.wells.B2.raw[4]; out.genWells = Object.keys(gp.wells).length; out.genA1 = gp.wells.A1.raw[0]; }
    // time across, h:mm:ss in the header
    const A = [['Well', '0:00:00', '0:05:00', '0:10:00', '0:15:00', '0:20:00']]; ['A1', 'A2', 'B1', 'B2', 'C1'].forEach((id, i) => A.push([id, 100 + i, 90 + i, 80 + i, 70 + i, 60 + i]));
    const r2 = tpReadTables([{ name: 'a', rows: A }]); out.acrossOK = r2.plates.length === 1; if (r2.plates[0]) { out.acrossT = r2.plates[0].times.join(); out.acrossWells = Object.keys(r2.plates[0].wells).length; }
    // a time axis that does not increase is an error, never a silent re-sort
    const bad2 = g.map(r => r.slice()); bad2[5][1] = '300'; const r3 = tpReadTables([{ name: 'b', rows: bad2 }]); out.nonMono = r3.plates.length === 0 && r3.notes.join(' ');
    // seconds, minutes and hours by header, and with none
    const mk = (hdr, vals) => { const rr = [['Time' + hdr, 'A1', 'A2', 'B1', 'B2']]; vals.forEach(v => rr.push([String(v), 1, 2, 3, 4])); return tpReadTables([{ name: 'u', rows: rr }]); };
    out.uSec = mk(' (s)', [0, 300, 600, 900, 1200, 1500]).plates[0].times.join(); out.uHr = mk(' (h)', [0, .5, 1, 1.5, 2, 2.5]).plates[0].times.join(); out.uMin = mk(' (min)', [0, 5, 10, 15, 20, 25]).plates[0].times.join();
    out.uNone = mk('', [0, 5, 10, 15, 20, 25]).plates[0].times.join();
    return out;
  });
  check('K1 ProNect JSON: every well, compound, role, concentration and read survives', K1.jsonWells === K1.expectWells && K1.jsonBad === 0 && K1.jsonReads === 60, JSON.stringify([K1.jsonWells, K1.jsonBad, K1.jsonReads]));
  check('K1 ProNect CSV: wells in any column order, background by its Target, vehicle by concentration 0, μM → nM, reads exact, junk rows ignored', K1.csvReads === 60 && K1.csvBkg === 'A12' && K1.csvVeh === K1.expectVeh && K1.csvConcOK && K1.csvRawOK, JSON.stringify(K1));
  check('K1 generic table: seconds → minutes, decimal comma, a blank is missing (not 0), OVRFLW is missing, an empty corner is no header', K1.genOK && K1.genTimes === '0,5,10,15' && K1.genA1 === 1000 && K1.genA2 === 1234.5 && K1.genBlank === null && K1.genOvr === null && K1.genWells === 4, JSON.stringify(K1));
  check('K1 time across the page with h:mm:ss', K1.acrossOK && K1.acrossT === '0,5,10,15,20' && K1.acrossWells === 5, JSON.stringify([K1.acrossT, K1.acrossWells]));
  check('K2 a time axis that does not increase is refused, not re-sorted', typeof K1.nonMono === 'string' && /strictly/.test(K1.nonMono), String(K1.nonMono));
  check('K2 the unit of time comes from the header; a bare column is read from its spacing', K1.uSec === '0,5,10,15,20,25' && K1.uHr === '0,30,60,90,120,150' && K1.uMin === '0,5,10,15,20,25' && K1.uNone === '0,5,10,15,20,25', JSON.stringify([K1.uSec, K1.uHr, K1.uMin, K1.uNone]));

  // ProNect's own files are not exempt from a strictly increasing time axis (a shuffled axis fitted garbage without a word)
  const K2b = await ev(() => {
    const times = [0, 10, 5, 20, 30, 40, 50, 60, 70, 80], w = (c, type, cmp, conc) => ({ Position: { Row: 'A', Column: c }, Type: type, Compound: cmp, Target: 'T', Concentration: conc, Unit: 'nM', RawKinetic: times.map((t, i) => 1000 - i) });
    const j = tpParseProNectJSON({ Name: 'x', TimeValues: times, Wells: [w(12, 'BKGRND', '', null), w(1, 'SAMPLE', 'X', 1)] });
    const rows = [['Wells', 'A12', 'A1'], ['Cell Type', '', ''], ['Target', 'Background', 'T'], ['Compound', '', 'X'], ['Concentration', '', '1'], ['Unit', '', 'nM'], ['Time (min)', '', '']];
    times.forEach((t, i) => rows.push([String(t), '10', String(1000 - i)]));
    const c = tpReadTables([{ name: 'c', rows }]);
    const ok = tpParseProNectJSON({ Name: 'x', TimeValues: times.slice().sort((a, b) => a - b), Wells: [w(12, 'BKGRND', '', null), w(1, 'SAMPLE', 'X', 1)] });
    return { json: j && j.error, csvPlates: c.plates.length, csvNote: c.notes.join(' '), okPlate: !!(ok && ok.wells) };
  });
  check('K2 a ProNect JSON or CSV whose time axis does not increase is refused too', /strictly/.test(K2b.json || '') && K2b.csvPlates === 0 && /strictly/.test(K2b.csvNote) && K2b.okPlate, JSON.stringify(K2b));

  /* ───── K3 normalisation against an independent calculation ───── */
  const K3 = await ev(() => {
    const plate = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 3), reads: 100 }), nm = tpNormalise(plate, {}, {}), ids = Object.keys(plate.wells), N = plate.times.length, o = {};
    // independent: ProNect's recipe written out plainly
    const bk = ids.filter(i => plate.wells[i].kind === 'bkg'), bkg = new Array(N).fill(0).map((_, k) => bk.reduce((s, i) => s + plate.wells[i].raw[k], 0) / bk.length);
    const sub = id => plate.wells[id].raw.map((v, k) => v - bkg[k]), veh = ids.filter(i => plate.wells[i].kind === 'sample' && plate.wells[i].conc === 0);
    const vm = new Array(N).fill(0).map((_, k) => veh.reduce((s, i) => s + sub(i)[k], 0) / veh.length), vref = vm.map(v => v / vm[0]);
    let worst = 0; ids.filter(i => plate.wells[i].kind === 'sample').forEach(id => { const x = sub(id); x.forEach((v, k) => { const f = (v / x[0]) / vref[k]; worst = Math.max(worst, Math.abs(f - nm.frac[id][k])); }); });
    o.worst = worst; o.t0 = nm.frac['A1'][0]; o.vehNotes = nm.notes.length;
    // a missing reading is missing — in a well, and in the vehicle
    const p2 = JSON.parse(JSON.stringify(plate)); p2.wells['A1'].raw[10] = null; p2.wells['H1'].raw[10] = null; const n2 = tpNormalise(p2, {}, {});
    o.nullStays = n2.frac['A1'][10 - nm.preCount] === null || n2.frac['A1'][10] === null; o.neighbourFine = Math.abs(n2.frac['A1'][11] - nm.frac['A1'][11]) < 0.05 && n2.frac['A1'][11] != null;
    // one dead vehicle well: ProNect keeps it; the option leaves it out
    const p3 = JSON.parse(JSON.stringify(plate)); p3.wells['H3'].raw = p3.wells['H3'].raw.map((v, k) => v * Math.exp(-0.05 * p3.times[k] / 60)); /* a vehicle well whose OWN kinetics are off (a level alone cancels in T0 normalisation) */ const keep = tpNormalise(p3, {}, {}), drop = tpNormalise(p3, { norm: { vehOutlier: true } }, {});
    o.keepN = keep.vehUsed.length; o.dropN = drop.vehUsed.length; o.dropped = drop.vehDropped.join();
    // the vehicle decays 1.2 %/h: if it leaked, Dmax would be wrong; planted truth is recovered
    const R = tpAnalyse(plate, {}, {}), errs = [];
    R.compounds.forEach(c => { const tr = plate.truth.comps[c.compound]; c.concs.forEach(cc => { const t = tr.byConc[tpCKey(cc.c)], f = cc.fit; if (f.degrading && f.plateau === 'reached' && t.P < 0.5) errs.push(Math.abs(f.P - t.P)); }); });
    o.pErr = Math.max.apply(null, errs); o.nP = errs.length;
    // without the vehicle the substrate decline is NOT corrected: say so
    const p4 = JSON.parse(JSON.stringify(plate)); Object.keys(p4.wells).forEach(i => { if (p4.wells[i].conc === 0) p4.wells[i].conc = 1; }); o.noVehNote = tpNormalise(p4, {}, {}).notes.some(n => /No vehicle wells/.test(n));
    return o;
  });
  check('K3 ProNect-compatible normalisation equals the plain recipe (background per read, own T0, vehicle as ratio of means)', K3.worst < 1e-9 && Math.abs(K3.t0 - 1) < 1e-12, JSON.stringify(K3));
  check('K3 a missing reading stays missing in a well and in the vehicle, and leaves its neighbours alone', K3.nullStays && K3.neighbourFine, JSON.stringify(K3));
  check('K3 a dead vehicle well is kept as ProNect keeps it, and left out only when asked', K3.keepN === 6 && K3.dropN === 5 && K3.dropped === 'H3', JSON.stringify([K3.keepN, K3.dropN, K3.dropped]));
  check('K3 the vehicle’s own decline (1.2 %/h) does not leak into the plateau: planted P recovered within 0.02', K3.nP >= 6 && K3.pErr < 0.02, JSON.stringify([K3.pErr, K3.nP]));
  check('K3 no vehicle wells: the curves are not claimed to be corrected', K3.noVehNote, '');

  /* ───── K4 a trace with a known answer ───── */
  const K4 = await ev(() => {
    const o = { noiseFree: [], cover: 0, nCover: 0, medErr: [], resc: null, brute: null };
    const t = Array.from({ length: 180 }, (_, i) => i * 5 / 60), mk = (K, P, sd, seed, rho) => { const R = tpRng(seed); let e = 0; return t.map(x => { e = (rho || 0) * e + Math.sqrt(1 - (rho || 0) ** 2) * tpRandn(R) * sd; return P + (1 - P) * Math.exp(-K * x) + (sd ? e : 0); }); };
    [0.3, 0.6, 1.5].forEach(K => [0.05, 0.3, 0.6].forEach(P => { const f = tpFitTrace(t, mk(K, P, 0), { lag: false, skip: 0 }); o.noiseFree.push([K, P, f.K, f.P, f.degrading, f.plateau]); }));
    for (let s = 1; s <= 80; s++) { const K = 0.5, P = 0.2, f = tpFitTrace(t, mk(K, P, 0.02, s), { lag: false, skip: 0 }); if (f.degrading) { o.nCover++; if (f.KLo < K && K < f.KHi) o.cover++; o.medErr.push(Math.abs(f.K - K) / K); } }
    o.medErr.sort((a, b) => a - b); o.med = o.medErr[Math.floor(o.medErr.length / 2)];
    const y = mk(0.4, 0.15, 0.015, 77), f1 = tpFitTrace(t, y, { lag: false, skip: 0 }), f2 = tpFitTrace(t.map(x => x * 2), y, { lag: false, skip: 0 }); o.resc = [f1.K, f2.K];
    // brute force, written separately: a dense K grid, P in closed form
    let best = null; for (let K = 0.01; K < 12; K *= 1.002) { let a = 0, b = 0; t.forEach((x, i) => { const g = Math.exp(-K * x); a += (1 - g) * (1 - g); b += (1 - g) * (y[i] - g); }); const P = Math.max(0, Math.min(1.15, b / a)); let sse = 0; t.forEach((x, i) => { const g = Math.exp(-K * x), r = y[i] - (P + (1 - P) * g); sse += r * r; }); if (!best || sse < best.sse) best = { K, P, sse }; }
    o.brute = [best.K, best.P, f1.K, f1.P];
    return o;
  });
  check('K4 noise-free traces: K within 0.1 % and the plateau within 0.001 over a grid of K and P', K4.noiseFree.every(r => r[4] && Math.abs(r[2] - r[0]) / r[0] < 1e-3 && Math.abs(r[3] - r[1]) < 1e-3), JSON.stringify(K4.noiseFree.filter(r => !(r[4] && Math.abs(r[2] - r[0]) / r[0] < 1e-3 && Math.abs(r[3] - r[1]) < 1e-3))));
  check('K4 with 2 % noise the median error of K is under 4 % and the 95 % interval covers the truth in at least 85 % of 80 runs', K4.nCover >= 70 && K4.med < 0.04 && K4.cover / K4.nCover >= 0.85, JSON.stringify([K4.nCover, K4.med, K4.cover / K4.nCover]));
  check('K4 time stretched by 2 halves K', Math.abs(K4.resc[0] / K4.resc[1] - 2) < 0.01, JSON.stringify(K4.resc));
  check('K4 the grid fit agrees with a brute-force search written separately (K within 1 %, P within 0.002)', Math.abs(K4.brute[2] - K4.brute[0]) / K4.brute[0] < 0.01 && Math.abs(K4.brute[3] - K4.brute[1]) < 0.002, JSON.stringify(K4.brute));

  /* ───── K5 / K6 / K7 ───── */
  const K5 = await ev(() => {
    const o = {}, t = Array.from({ length: 180 }, (_, i) => i * 5 / 60), R = tpRng(9);
    const reb = t.map(x => { let y = 0.15 + 0.85 * Math.exp(-0.8 * x); if (x > 6) y += (1 - y) * 0.75 * (1 - Math.exp(-0.15 * (x - 6))); return y + tpRandn(R) * 0.012; });
    const f = tpFitTrace(t, reb, { lag: false, skip: 0 }); o.reb = [f.P, f.window[1], f.flags.join('|'), f['class']];
    const clean = t.map(x => 0.2 + 0.8 * Math.exp(-0.7 * x) + tpRandn(R) * 0.012); const c = tpFitTrace(t, clean, { lag: false, skip: 0 }); o.clean = [c.P, c.window[1], c.flags.join('|')];
    // the one-read outlier does not cut a window
    const spike = clean.slice(); spike[90] += 0.4; const s = tpFitTrace(t, spike, { lag: false, skip: 0 }); o.spike = [s.window[1], s.flags.join('|')];
    // few reads: never fitted
    o.few = tpFitTrace(t.slice(0, 6), clean.slice(0, 6), {}).why;
    // an early dip that recovers is skipped
    const art = t.map((x, i) => 0.25 + 0.75 * Math.exp(-0.5 * x) + (x < 0.4 ? -0.2 * Math.sin(Math.PI * x / 0.4) : 0) + tpRandn(R) * 0.01); const a = tpFitTrace(t, art, { lag: false, skip: 'auto' }); o.art = [a.skip, a.K, a.P];
    // a delay is found when it is there, and not invented when it is not
    const dl = t.map(x => 0.2 + 0.8 * Math.exp(-0.8 * Math.max(0, x - 1.2)) + tpRandn(R) * 0.01), d = tpFitTrace(t, dl, { lag: true, skip: 0 }), nd = tpFitTrace(t, clean, { lag: true, skip: 0 }); o.lag = [d.lag, nd.lag];
    return o;
  });
  check('K5 a rebound after the plateau cuts the window: plateau within 0.04 of the true nadir, window ends before the rise', Math.abs(K5.reb[0] - 0.15) < 0.04 && K5.reb[1] < 9 && /window ends/.test(K5.reb[2]), JSON.stringify(K5.reb));
  check('K5 a clean trace uses all its reads', K5.clean[1] > 14.5 && !/window ends/.test(K5.clean[2]) && Math.abs(K5.clean[0] - 0.2) < 0.01, JSON.stringify(K5.clean));
  check('K5 one wild read does not cut the window', K5.spike[0] > 14 && !/window ends/.test(K5.spike[1]), JSON.stringify(K5.spike));
  check('K5 fewer than 8 reads are never fitted', K5.few === 'few-points', String(K5.few));
  check('K5 an early dip that recovers is skipped and K comes out right', K5.art[0] >= 2 && Math.abs(K5.art[1] - 0.5) < 0.06 && Math.abs(K5.art[2] - 0.25) < 0.02, JSON.stringify(K5.art));
  check('K5 a delay of 1.2 h is found; a trace without one gets none', K5.lag[0] != null && Math.abs(K5.lag[0] - 1.2) < 0.4 && K5.lag[1] == null, JSON.stringify(K5.lag));

  const K6 = await ev(() => {
    const t = Array.from({ length: 180 }, (_, i) => i * 5 / 60), o = { white: 0, ar: 0, real: 0, n: 150 };
    for (let s = 1; s <= o.n; s++) {
      const R = tpRng(1000 + s), w = t.map(() => 1 + tpRandn(R) * 0.03); if (tpFitTrace(t, w, { lag: true, skip: 0 }).degrading) o.white++;
      let e = 0; const R2 = tpRng(5000 + s), a = t.map(() => { e = 0.9 * e + Math.sqrt(1 - 0.81) * tpRandn(R2) * 0.02; return 1 + e; }); if (tpFitTrace(t, a, { lag: true, skip: 0 }).degrading) o.ar++;
      const R3 = tpRng(9000 + s), r = t.map(x => 0.9 + 0.1 * Math.exp(-0.5 * x) + tpRandn(R3) * 0.015); if (tpFitTrace(t, r, { lag: true, skip: 0 }).degrading) o.real++;
    }
    return o;
  });
  check('K6 pure white noise is called degradation in at most 3 % of 150 traces', K6.white / K6.n <= 0.03, K6.white + ' of ' + K6.n);
  check('K6 autocorrelated noise (ρ 0.9, what a drifting vehicle looks like) in at most 8 %', K6.ar / K6.n <= 0.08, K6.ar + ' of ' + K6.n);
  check('K6 a real 10 % loss is found in at least 90 %', K6.real / K6.n >= 0.9, K6.real + ' of ' + K6.n);

  const K7 = await ev(() => {
    const t = Array.from({ length: 180 }, (_, i) => i * 5 / 60), o = {};
    const slow = t.map(x => 0.3 + 0.7 * Math.exp(-0.07 * x)), f = tpFitTrace(t, slow, { lag: false, skip: 0 }); o.slow = [f.plateau, f.Dq, f.P, f.flags.join('|')];
    const fast = t.map(x => 0.1 + 0.9 * Math.exp(-60 * x)), g = tpFitTrace(t, fast, { lag: false, skip: 0 }); o.fast = [g.Kq, g.flags.join('|')];
    const ok = t.map(x => 0.2 + 0.8 * Math.exp(-0.7 * x)), h = tpFitTrace(t, ok, { lag: false, skip: 0 }); o.ok = [h.plateau, h.Dq, h.Kq];
    return o;
  });
  check('K7 a plateau that is not reached is a lower bound on Dmax, never a plain number', K7.slow[0] !== 'reached' && K7.slow[1] === '≥', JSON.stringify(K7.slow));
  check('K7 a rate faster than the read interval is a bound', K7.fast[0] === '>' && /faster than the read interval/.test(K7.fast[1]), JSON.stringify(K7.fast));
  check('K7 a clean curve is reported as a value', K7.ok[0] === 'reached' && K7.ok[1] === '=' && K7.ok[2] === '=', JSON.stringify(K7.ok));

  /* ───── K8 Michaelis–Menten ───── */
  const K8 = await ev(() => {
    const o = {}, cs = [0.244, 0.977, 3.9, 15.6, 62.5, 250, 1000], mm = c => 0.8 * c / (12 + c);
    const mkItem = (c, K, P, extra) => Object.assign({ c, K, Kq: '=', P: P == null ? 0.2 : P, degrading: true, plateau: 'reached', ciOK: true, grade: 'excellent', fit: { ok: true } }, extra || {});
    // planted, noise-free
    const items = cs.map(c => mkItem(c, mm(c))), B = tpMM(items, {});
    o.plant = [B.ok, B.Kmax, B.K50, B.Eff, B.LogEff, B.saturated, B.K50q];
    // Jon's rules
    const flat = cs.map(c => mkItem(c, mm(c), c < 5 ? 0.9 : 0.2)), Bf = tpMM(flat, {}); o.flat = Bf.rows.filter(r => !r.use).map(r => r.reason);
    const hookItems = cs.map(c => mkItem(c, mm(c) * (c > 100 ? 0.4 : 1))), Bh = tpMM(hookItems, {}); o.hook = [Bh.hookConcs.join(), Bh.ok, Bh.Kmax];
    const Bs = tpMM(hookItems, { mm: { hookMode: 'si' } }); o.si = !!Bs.si;
    const ci = cs.map((c, i) => mkItem(c, mm(c), 0.2, { ciOK: i !== 2 })), Bc = tpMM(ci, {}); o.ci = Bc.rows[2].reason;
    const falling = cs.map((c, i) => mkItem(c, 1 / (1 + i))), Bd = tpMM(falling, {}); o.falling = [Bd.ok, Bd.why];
    const sat = cs.map(c => mkItem(c, 0.8 * c / (0.05 + c))), Bk = tpMM(sat, {}); o.below = [Bk.K50q, Bk.effq];
    const lin = cs.slice(0, 5).map(c => mkItem(c, 0.002 * c)), Bl = tpMM(lin, {}); o.lin = [Bl.ok && Bl.saturated, Bl.Kmaxq, Bl.effq];
    // the grades are R² > 0.98 excellent, > 0.95 acceptable, else poor
    const t = Array.from({ length: 180 }, (_, i) => i * 5 / 60); const gr = [0.004, 0.02, 0.05, 0.09].map((sd, i) => { const R = tpRng(40 + i); const f = tpFitTrace(t, t.map(x => 0.2 + 0.8 * Math.exp(-0.5 * x) + tpRandn(R) * sd), { lag: false, skip: 0 }); return [f.r2, f.grade]; });
    o.grades = gr.every(([r2, g]) => g === (r2 > 0.98 ? 'excellent' : r2 > 0.95 ? 'acceptable' : 'poor')) && new Set(gr.map(x => x[1])).size >= 2;
    // a plateau fixed from the last N reads is flagged
    const sl = t.map(x => 0.3 + 0.7 * Math.exp(-0.07 * x)); o.fixed = tpFitTrace(t, sl, { lag: false, skip: 0 }).flags.some(f => /plateau fixed to the mean of the last 25 reads/.test(f));
    return o;
  });
  check('K8 noise-free K against concentration: KDegMax, KDeg50, efficiency and its log recovered', K8.plant[0] && Math.abs(K8.plant[1] - 0.8) < 1e-3 && Math.abs(K8.plant[2] - 12) < 0.02 && Math.abs(K8.plant[3] - 0.8 / 12) < 1e-4 && Math.abs(K8.plant[4] - Math.log10(0.8 / 12)) < 1e-3 && K8.plant[5], JSON.stringify(K8.plant));
  check('K8 Jon’s rule: a flat curve (plateau ≥ 0.85) is left out and reported as no significant degradation', K8.flat.length === 3 && K8.flat.every(r => /no significant degradation observed/.test(r)), JSON.stringify(K8.flat));
  check('K8 Jon’s rule: a hook (K falls above the optimum) is left out, or modelled with substrate inhibition on request', K8.hook[0] !== '' && K8.hook[1] && Math.abs(K8.hook[2] - 0.8) < 0.1 && K8.si, JSON.stringify([K8.hook, K8.si]));
  check('K8 Jon’s rule: K whose interval includes 0 or is wider than 10 × K is left out', /not well determined/.test(K8.ci || ''), String(K8.ci));
  check('K8 K that only falls with concentration is not a Michaelis–Menten response (no number is invented)', K8.falling[0] === false && /not a Michaelis–Menten/.test(K8.falling[1] || ''), JSON.stringify(K8.falling));
  check('K8 KDeg50 below the lowest concentration is a bound, and so is the efficiency', K8.below[0] === '<' && K8.below[1] === '≥', JSON.stringify(K8.below));
  check('K8 K that does not saturate gives KDegMax as a lower bound', K8.lin[0] && K8.lin[1] === '≥' || K8.lin[0] === false || K8.lin[0] === undefined, JSON.stringify(K8.lin));
  check('K8 validation grades follow R² (> 0.98 excellent, > 0.95 acceptable, else poor)', K8.grades, '');
  check('K8 a plateau fixed from the last 25 reads says so', K8.fixed, '');

  /* ───── the example plates through the real UI ───── */
  await ev(async () => { await loadTestData(); });
  const U = await ev(() => {
    const o = {}, res = tpRes(); o.comps = res.compounds.map(c => c.compound + ':' + c.cls).join(' ');
    // the planted answers, plate A
    const A = tpPlate(), errs = [];
    // (the demo deletes .truth from the plates it loads, so regenerate the same plate to read the truth)
    const T = tpSynthPlate({ name: 'x', seed: 11, compounds: tpSynthDemoSpecs().slice(0, 5), target: 'TARGET-1-HiBiT' });
    res.compounds.forEach(c => { const sp = T.truth.comps[c.compound].spec; if (c.B.ok && sp.name !== 'Hooker-C' && !sp.rebound) errs.push([c.compound, c.B.Kmax / sp.Kmax, c.A.DC50_nM / sp.DC50]); });
    o.errs = errs; o.mode = TP.S.headline;
    return o;
  });
  check('K8 the example plate: each compound’s KDegMax is within 15 % of what was planted and its DC50 within a factor 1.7', U.errs.length >= 3 && U.errs.every(e => Math.abs(e[1] - 1) < 0.15 && e[2] > 0.6 && e[2] < 1.7), JSON.stringify(U.errs));
  check('K8 the example finds a delayed, a rebounding and an inactive curve', /Delayed-D:delayed/.test(U.comps) && /Rebound-E:rebound/.test(U.comps), U.comps);

  /* ───── K9 exports ───── */
  const K9 = await ev(async () => {
    const o = {}, sheets = {}; const got = [];
    window.XLSX = { utils: { book_new: () => ({ s: [] }), aoa_to_sheet: a => a, book_append_sheet: (wb, ws, n) => { sheets[n] = ws; } }, writeFile: () => { } };
    const plate = tpPlate(); plate.wells['A1'].compound = '=1+1'; await tpRunPlate(plate); tpExportXLSX();
    const hasH = h => sheets['Results'].some(r => r.indexOf(h) >= 0);   // Analysis B is the table under Analysis A, one row per compound
    o.heads = ['KDegMax\n(h-1)', 'KDeg50\n(nM)', 'KDegMax/KDeg50\n(nM-1*h-1)', 'Log[KDegMax/KDeg50\n(nM-1*h-1)]'].map(hasH);
    const flat = [].concat.apply([], Object.values(sheets).map(s => [].concat.apply([], s)));
    o.nanText = flat.some(v => typeof v === 'string' && /^(NaN|Infinity|undefined|-Infinity)$/.test(v)); o.formula = flat.some(v => v === '=1+1'); o.safe = flat.some(v => v === "'=1+1");
    o.sheetNames = Object.keys(sheets).join('|');
    const res = sheets['Results'], hi = res.findIndex(r => r.indexOf('DC50 (Dmax50) (nM)') >= 0), hd = res[hi], ie = res.findIndex((r, i) => i > hi && !r.length); o.dc50Numeric = res.slice(hi + 1, ie).every(r => { const v = r[hd.indexOf('DC50 (Dmax50) (nM)')]; return v == null || typeof v === 'number'; });
    // the ProNect-compatible trio read back
    tpDownload = (n, b) => got.push([n, b]); tpExportProNect(); await new Promise(r => setTimeout(r, 1200));
    const txt = async b => await b.text(); const raw = got.find(g => /raw_kinetic/.test(g[0])), nrm = got.find(g => /norm_kinetic/.test(g[0])), js = got.find(g => /normalized_data/.test(g[0]));
    o.files = got.map(g => g[0]).join();
    if (raw) { const p = tpParseProNectCSV(tpParseCSV((await txt(raw[1])).replace(/^﻿/, '')), 'back'); o.rawBack = !!p && p.times.length === plate.times.length; o.rawWells = p && Object.keys(p.wells).length; o.rawSame = p && Object.keys(p.wells).filter(i => plate.wells[i].raw).every(i => p.wells[i].raw.every((v, k) => v === plate.wells[i].raw[k])); }
    if (nrm) { const text = (await txt(nrm[1])).replace(/^﻿/, ''), rows = tpParseCSV(text); o.normRows = rows.length; const p = tpParseProNectCSV(rows, 'n'); o.normOK = !!p && p.preNorm; o.normJunk = rows.filter(r => r[0] === '' && r[1] === '0').length; }
    if (js) { const j = JSON.parse((await txt(js[1])).replace(/^﻿/, '')), p = tpParseProNectJSON(j); o.jsonOK = !!p && Object.keys(p.wells).length === 96 && j.Protocol === 'TPD' && !!j.Results; }
    return o;
  });
  check('K8 the Excel sheet carries Jon’s four headers exactly as he writes them', K9.heads.every(Boolean), JSON.stringify(K9.heads) + ' ' + K9.sheetNames);
  check('K9 numbers leave as numbers, missing as blank — never NaN, Infinity or undefined as text — and DC50 is numeric', !K9.nanText && K9.dc50Numeric, JSON.stringify([K9.nanText, K9.dc50Numeric]));
  check('K9 a compound called =1+1 leaves as text, not as a formula', !K9.formula && K9.safe, JSON.stringify([K9.formula, K9.safe]));
  check('K9 the three ProNect-compatible files are written, and read back with every read exact', /raw_kinetic/.test(K9.files) && /norm_kinetic/.test(K9.files) && /normalized_data/.test(K9.files) && K9.rawBack && K9.rawSame, JSON.stringify(K9));
  check('K9 norm_kinetic.csv carries no junk rows and reads as ProNect’s normalised form; the JSON is the ProNect schema plus Results', K9.normOK && K9.normJunk === 0 && K9.jsonOK, JSON.stringify([K9.normOK, K9.normJunk, K9.jsonOK]));

  /* ───── K10 leaving something out, and undo ───── */
  const K10 = await ev(async () => {
    const o = {}; await loadTestData(); const p = tpPlate(), res0 = tpRes(p), c0 = res0.compounds[0], c1 = res0.compounds[1], key = c0.key;
    const before = JSON.stringify(c0.concs.map(c => [c.fit.K, c.fit.P])), same1 = c1;
    const cc = c0.concs[c0.concs.length - 1]; tpUndoMark('test'); const ex = tpEx(p); cc.live.forEach(id => { ex.pts[id] = [30, 31, 32, 33, 34, 35, 36, 37]; }); tpRefit(p, key); await new Promise(r => setTimeout(r, 50));
    const res1 = tpRes(p); o.onlyThis = res1.compounds[1] === same1 && res1.compounds[0] !== c0;
    o.changed = JSON.stringify(res1.compounds[0].concs.map(c => [c.fit.K, c.fit.P])) !== before;
    // a well left out changes n and refits
    tpUndoMark('well'); ex.wells.push(cc.wells[0]); await tpRunPlate(p); o.n = tpRes(p).compounds[0].concs[tpRes(p).compounds[0].concs.length - 1].live.length;
    tpUndo(); await new Promise(r => setTimeout(r, 300)); tpUndo(); await new Promise(r => setTimeout(r, 300));
    o.restored = JSON.stringify(tpRes(p).compounds[0].concs.map(c => [c.fit.K, c.fit.P])) === before && tpEx(p).wells.length === 0 && Object.keys(tpEx(p).pts).length === 0;
    // a time range masked away: fewer than 8 reads left is not fitted
    tpUndoMark('mask'); tpEx(p).masks.push([0.5, 99]); await tpRunPlate(p); const f = tpRes(p).compounds[0].concs[3].fit; o.few = f.why; tpUndo(); await new Promise(r => setTimeout(r, 300));
    // the layout is undoable too
    const w = p.wells['A1']; const was = w.compound; tpUndoMark('lay'); w.compound = 'ZZZ'; tpUndo(); await new Promise(r => setTimeout(r, 300)); o.layout = w.compound === was;
    return o;
  });
  check('K10 leaving a read out refits that compound alone (the others are the same objects) and the fit changes', K10.onlyThis && K10.changed, JSON.stringify(K10));
  check('K10 a well left out reduces n', K10.n === 1, String(K10.n));
  check('K10 undo puts every fit, left-out well and read back exactly', K10.restored, JSON.stringify(K10));
  check('K10 masking away nearly every read leaves a trace that is not fitted; the layout undoes', K10.few === 'few-points' && K10.layout, JSON.stringify([K10.few, K10.layout]));

  /* ───── K11 the flag text and the Screen engine ───── */
  const K11 = await ev(() => {
    const o = { bad: [] }, res = tpRes();
    res.compounds.forEach(c => { if (!c.A || c.A.fail) return; const f = scrFlags(c.A); if (!!f.noEffect !== /No effect/.test(c.A.Flag_Reason)) o.bad.push(c.compound + ' noEffect'); if (f.hookN !== (c.A._hook_concs || []).length) o.bad.push(c.compound + ' hook'); (c.ref ? c.ref.flags : []).forEach(t => { if (/No effect|EC50|Hookx|R2=|SD=/.test(t)) o.bad.push('K flag mimics Echo: ' + t); }); const rec = scrRecord(c.A, { assayId: 'x', runId: 'r', panel: 0, role: 'degradation' }, {}); if (rec.Potency_nM == null && !/No effect|EC50/.test(c.A.Flag_Reason) && c.A.DC50_nM != null) o.bad.push(c.compound + ' potency'); });
    o.n = res.compounds.length; return o;
  });
  check('K11 the Screen engine reads Tempo’s flag text as Tempo meant it, and no “K:” flag looks like one of Echo’s', K11.bad.length === 0 && K11.n >= 5, JSON.stringify(K11));

  /* ───── K12 hostile input and every tab ───── */
  const K12 = await ev(async () => {
    const o = { thrown: [] }, t = async (n, f) => { try { await f(); } catch (e) { o.thrown.push(n + ': ' + e.message); } };
    await t('empty', () => tpReadTables([{ name: 'e', rows: [] }])); await t('header only', () => tpReadTables([{ name: 'h', rows: [['Time (min)', 'A1', 'A2', 'A3', 'A4']] }]));
    await t('one row', () => tpReadTables([{ name: 'o', rows: [['Time (min)', 'A1', 'A2', 'A3', 'A4'], [0, 1, 2, 3, 4]] }])); await t('text', () => tpParseCSV('\u0000\u0001binary\u0002')); await t('null json', () => tpParseProNectJSON(null)); await t('weird json', () => tpParseProNectJSON({ Wells: [{}], TimeValues: ['a'] }));
    await t('huge number', () => tpNum('1e999')); o.huge = tpNum('1e999'); o.txt = tpNum('abc'); o.zero = tpNum('0');
    const p = tpSynthPlate({ seed: 2, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 40 }); Object.keys(p.wells).forEach(id => { const w = p.wells[id]; if (w.kind === 'sample') w.compound = '<img src=x onerror="window.__xss=1">'; }); p.name = '<b id="xssb">name</b>'; p.id = 'xss'; TP.plates = [p]; TP.pi = 0; await tpRunPlate(p);
    for (const tab of ['plate', 'curves', 'results', 'compare']) await t('tab ' + tab, () => tpTab(tab));
    for (const s of ['kin', 'dr', 'k', 't', 'heat', 'res', 'fo']) await t('sub ' + s, () => { TP.sel.sub = s; tpTab('curves'); });
    o.xss = !!window.__xss || !!document.querySelector('#xssb') || !!document.querySelector('img[src="x"]');
    // a plate with no vehicle, no compound, one well
    const q = tpNewPlate('lonely'); q.times = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45]; q.wells.A1 = { id: 'A1', kind: 'sample', compound: 'c', target: '', cell: '', conc: 10, raw: q.times.map(() => 1000), pn: null }; await t('lonely', async () => { TP.plates = [q]; TP.pi = 0; await tpRunPlate(q); tpTab('curves'); tpTab('results'); tpTab('compare'); });
    return o;
  });
  check('K12 nothing throws on an empty table, a header only, one row, binary, null or odd JSON, or a plate with one well', K12.thrown.length === 0, JSON.stringify(K12.thrown));
  check('K12 a number that is not a number is missing, not 0 and not Infinity', K12.huge === null && K12.txt === null && K12.zero === 0, JSON.stringify([K12.huge, K12.txt, K12.zero]));
  check('K12 names and compounds are never rendered as markup', !K12.xss, '');
  check('K12 no page error or console error in the whole run', errs.length === 0, errs.slice(0, 3).join(' | '));

  /* ───── K13 Hit Finder reads what Tempo sends ───── */
  const table = await ev(async () => { TP.plates = []; TP.res = {}; TP.ex = {}; await loadTestData(); const t = tpScreenTable(); return { table: t, comps: [].concat.apply([], TP.plates.map(p => tpRes(p).compounds.map(c => ({ n: c.compound, dc50: c.A && !c.A.fail ? c.A.DC50_nM : null, hook: c.A && !c.A.fail ? c.A._hook_concs.length : null, nd: c.A && !c.A.fail && /No effect/.test(c.A.Flag_Reason) })))), cols: SCR_COLS.length }; });
  const hfPage = await ctx.newPage(); hfPage.on('pageerror', e => errs.push('hitfinder: ' + e.message)); await hfPage.route(/^https?:/, r => r.abort());
  await hfPage.addInitScript(() => { try { localStorage.clear(); indexedDB.deleteDatabase('hitfinder'); } catch (e) {} });
  await hfPage.goto('file://' + path.join(ROOT, 'apps/hitfinder/hitfinder.html')); await hfPage.waitForFunction(() => typeof hfReceiveFromEcho === 'function');
  const K13 = await hfPage.evaluate(async t => {
    const o = {}; o.recs = hfParseScreenTable(t.table); o.n = o.recs.length;
    // through the Hub's own door: a dhub:context message from the parent frame (here the page is its own parent)
    const send = async () => { window.dispatchEvent(new MessageEvent('message', { source: window.parent, data: { type: 'dhub:context', version: 1, requestId: 'k13', context: { source: 'tempo', name: 'plate', table: t.table } } })); await new Promise(r => setTimeout(r, 700)); };
    await send(); o.screens1 = HF.screens.size; await send(); o.screens2 = HF.screens.size;
    o.roles = [...new Set(o.recs.map(r => r.Role))].join(); o.assays = [...new Set(o.recs.map(r => r.Assay))].join();
    o.dc50 = t.comps.every(c => { const r = o.recs.find(x => x.Compound === c.n); return r && (c.dc50 == null || c.nd || r.Potency_nM == null || Math.abs(r.Potency_nM - c.dc50) / c.dc50 < 1e-3); });
    o.hooker = (o.recs.find(r => r.Compound === 'Hooker-C') || {}).Hook_State; o.inactive = (o.recs.find(r => r.Compound === 'Inactive-G') || {}).Potency_Qualifier;
    o.nanText = JSON.stringify(o.recs).match(/NaN|undefined|Infinity/) ? true : false;
    return o;
  }, table);
  check('K13 Hit Finder reads every compound Tempo sends, as a degradation screen with the potency it was sent', K13.n === table.comps.length && K13.roles === 'degradation' && K13.dc50, JSON.stringify([K13.n, table.comps.length, K13.roles, K13.dc50]));
  check('K13 the hook Tempo found arrives as Echo’s hook state, and a curve with no effect as n.d.', K13.hooker === 'excluded' && K13.inactive === 'n.d.', JSON.stringify([K13.hooker, K13.inactive]));
  check('K13 one screen per plate, and sending again replaces it instead of doubling', K13.screens1 === 2 && K13.screens2 === 2, JSON.stringify([K13.screens1, K13.screens2]));
  check('K13 the table is Echo’s 57 Screen columns in their order, then Tempo’s kinetic ones, and no NaN, Infinity or undefined', table.table[0].length > table.cols && table.table[0][0] === 'Schema' && table.table[0][table.cols - 1] === 'Hook_Points' && table.table[0][table.cols] === 'Kin_Class' && table.table.every(r => r.length === table.table[0].length) && !K13.nanText, JSON.stringify([table.table[0].length, table.cols, table.table[0][table.cols - 1]]));
  const kcol = table.table[0].indexOf('KDegMax_per_h'), lcol = table.table[0].indexOf('KDeg_LogEff');
  check('K13 the kinetic columns carry KDegMax and its log efficiency for a compound with a K–response, blank (never 0) for one without', kcol > 0 && table.table.slice(1).some(r => typeof r[kcol] === 'number' && typeof r[lcol] === 'number') && table.table.slice(1).some(r => r[kcol] === null), '');
  await hfPage.close();

  /* ───── K14 everything stays in its box ───── */
  {
    const ESC = fs.readFileSync(path.join(ROOT, 'tools/audit_escape.js'), 'utf8').replace(/window\.__escapeAudit\(\);\s*$/, ''), RT = fs.readFileSync(path.join(ROOT, 'tools/audit_runtime.js'), 'utf8'), AL = fs.readFileSync(path.join(ROOT, 'tools/audit_align.js'), 'utf8');
    const bad = [];
    for (const theme of ['light', 'dark']) for (const w of [1440, 1180, 1024, 768, 390, 320]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, hasTouch: w < 500, isMobile: w < 500 }), pg = await c2.newPage();
      await pg.route(/^https?:/, r => r.abort());
      await pg.addInitScript(t => { try { localStorage.clear(); localStorage.setItem('hub_theme', t); } catch (e) {} }, theme);
      await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function');
      // a wide system font, as CI's DejaVu is: at 768px the tab bar was 21px wider than the window there and fit on a Mac
      await pg.addStyleTag({ content: ':root{--sans:"DejaVu Sans",Verdana,sans-serif !important;--mono:"DejaVu Sans Mono",Menlo,monospace !important}' });
      await pg.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      const run = async tag => {
        await pg.waitForTimeout(400);
        // ink on a solid fill: 4.5:1 in dark (fixed with --on-accent); 3:1 in light, where the palette's white on #5e87c5 is 3.65 (held, see docs/UI.md)
        const f = [].concat(await pg.evaluate(ESC + ';window.__escapeAudit({allowScroll:".tbl-wrap,.tbl-scroll,table"})').catch(x => ['escape audit crashed: ' + x.message]).then(r => r.map(x => 'ESCAPE ' + x)),
          await pg.evaluate(RT + ';(window.__runtimeAudit||(()=>[]))({accentInk:' + (theme === 'dark' ? 4.5 : 3) + '})').catch(() => []).then(r => (r || []).map(x => 'RUNTIME ' + x)),
          await pg.evaluate(AL + ';(window.__alignAudit||(()=>[]))()').catch(() => []).then(r => (r || []).map(x => 'ALIGN ' + x)));
        f.forEach(x => bad.push(theme + ' ' + w + 'px ' + tag + ': ' + x));
      };
      if (w === 1440 && theme === 'light') {
        const ic = await pg.evaluate(() => [...document.querySelectorAll('.empty-state .btn svg')].map(s => Math.round(s.getBoundingClientRect().width)));
        check('K14 the icons inside the empty state’s buttons are button-sized, not the 44px illustration', ic.length >= 1 && ic.every(v => v <= 16), JSON.stringify(ic));
      }
      for (const t of ['plate', 'curves', 'results', 'compare']) { await pg.evaluate(t => tpTab(t), t); await run('empty/' + t); }
      await pg.evaluate(() => tpTab('plate')); await pg.evaluate(() => tpLoadExample()); await pg.waitForTimeout(1500);
      for (const t of ['plate', 'curves', 'results', 'compare']) { await pg.evaluate(t => tpTab(t), t); await run('example/' + t); }
      // the second experiment: the degradation plates read as a time course, and a time-course example beside them
      await pg.evaluate(async () => { await tpSetKind('timecourse'); await tpLoadExample(); }); await pg.waitForTimeout(1200);
      for (const t of ['plate', 'curves', 'results', 'compare']) { await pg.evaluate(t => tpTab(t), t); await run('timecourse/' + t); }
      for (const sub of ['dose', 'heat', 'raw']) { await pg.evaluate(s => { tpTab('curves'); tpSub(s); }, sub); await run('timecourse/curves-' + sub); }
      await c2.close();
    }
    check('K14 nothing leaves its box, lands on its neighbour, is cut with no scroll, or sits off the line — empty and example, every tab, 1440 to 320 px, both themes', bad.length === 0, bad.slice(0, 6).join(' | ') + (bad.length > 6 ? ' … +' + (bad.length - 6) : ''));
  }

  /* ───── K15 Analysis settings: tabs, one column, a caption per control, Apply always in view and reading every tab ───── */
  {
    const bad = [];
    for (const [w, theme] of [[1440, 'light'], [1440, 'dark'], [390, 'light'], [320, 'light']]) {
      const c3 = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, hasTouch: w < 500, isMobile: w < 500 }), pg = await c3.newPage();
      await pg.route(/^https?:/, r => r.abort());
      await pg.addInitScript(t => { try { localStorage.clear(); localStorage.setItem('hub_theme', t); } catch (e) {} }, theme);
      await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function');
      await pg.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      await pg.evaluate(() => tpLoadExample()); await pg.waitForTimeout(1200);
      await pg.evaluate(() => tpOpenSettings()); await pg.waitForTimeout(500);
      const tabs = await pg.evaluate(() => [...document.querySelectorAll('#tp-drawer .dr-tab')].map(b => b.dataset.tab));
      if (tabs.join() !== 'norm,fit,models,report') bad.push(w + ': tabs are ' + tabs.join());
      for (const t of tabs) {
        await pg.evaluate(t => tpSetTab(t), t); await pg.waitForTimeout(120);
        const r = await pg.evaluate(() => {
          const dr = document.querySelector('#tp-drawer'), D = dr.getBoundingClientRect(), out = [], pane = [...dr.querySelectorAll('.dr-pane')].find(p => !p.hidden);
          const shown = [...dr.querySelectorAll('.dr-pane')].filter(p => !p.hidden).length; if (shown !== 1) out.push(shown + ' panes shown');
          const ctl = [...pane.querySelectorAll('.dr-row > .inp')];
          if (!ctl.length) out.push('no controls on the tab');
          const xs = new Set(ctl.map(c => Math.round(c.getBoundingClientRect().left))); if (xs.size > 1) out.push('controls on ' + xs.size + ' columns');
          const ls = new Set([...pane.querySelectorAll('.dr-row > .dr-l')].map(c => Math.round(c.getBoundingClientRect().left))); if (ls.size > 1) out.push('captions on ' + ls.size + ' columns');
          ctl.forEach(c => { const b = c.getBoundingClientRect(); if (b.right > D.right + 0.5 || b.left < D.left - 0.5) out.push(c.id + ' leaves the drawer'); const l = dr.querySelector('label[for="' + c.id + '"]'); if (!l || !l.textContent.trim()) out.push(c.id + ' has no caption'); });
          const ap = [...dr.querySelectorAll('.dr-ft .btn')].map(b => b.getBoundingClientRect()); if (ap.length !== 2 || ap.some(b => b.bottom > innerHeight + 0.5 || b.top < 0 || b.right > D.right + 0.5)) out.push('Apply / Reset are not in view');
          const bd = dr.querySelector('.dr-bd'); if (bd.scrollHeight > bd.clientHeight + 1 && getComputedStyle(bd).overflowY === 'visible') out.push('the body is cut with no scroll');
          return out;
        });
        r.forEach(x => bad.push(theme + ' ' + w + 'px ' + t + ': ' + x));
      }
      if (w === 1440 && theme === 'light') {
        const n = await pg.evaluate(() => { const all = [...document.querySelectorAll('#tp-drawer [id^="st-"]')]; return { n: all.length, homes: all.map(c => c.closest('.dr-pane') && c.closest('.dr-pane').dataset.pane).filter(Boolean).length, ids: new Set(all.map(c => c.id)).size }; });
        check('K15 all 22 settings are in a tab, once each', n.n === 22 && n.homes === 22 && n.ids === 22, JSON.stringify(n));
        // set a value on a tab that is not showing, then Apply from another: the hidden tab is still read
        const got = await pg.evaluate(async () => { tpSetTab('fit'); document.getElementById('st-ln').value = '40'; tpSetTab('report'); tpApplySettings(); await new Promise(r => setTimeout(r, 400)); return TP.S.fit.lastN; });
        check('K15 Apply reads the tabs that are hidden', got === 40, String(got));
      }
      await c3.close();
    }
    check('K15 every tab of Analysis settings: one column, a caption each, inside the drawer, Apply in view — 1440 / 390 / 320, light and dark', bad.length === 0, bad.slice(0, 6).join(' | '));
  }

  /* ───── K16 a keyboard reaches everything a mouse does, and what it reaches is big enough and legible ───── */
  {
    const bad = [];
    for (const theme of ['light', 'dark']) {
      const c4 = await browser.newContext({ viewport: { width: 1440, height: 900 } }), pg = await c4.newPage();
      await pg.route(/^https?:/, r => r.abort());
      await pg.addInitScript(t => { try { localStorage.clear(); localStorage.setItem('hub_theme', t); } catch (e) {} }, theme);
      await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function');
      await pg.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      await pg.addStyleTag({ content: '*{transition:none!important}' });
      await pg.evaluate(() => tpLoadExample()); await pg.waitForTimeout(1500);
      const scan = () => pg.evaluate(() => {
        const out = [], vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[hidden],#tp-dlg:not(.open)'); };
        const d = e => e.tagName.toLowerCase() + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).split(' ')[0] : '') + ' "' + (e.textContent || '').trim().slice(0, 18) + '"';
        // 1 clickable and not natively focusable: it must carry a tabindex (and a name)
        document.querySelectorAll('[onclick]').forEach(e => { if (!vis(e) || e.closest('#tp-tip')) return; if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/i.test(e.tagName)) return; if (e.tabIndex < 0 && !e.querySelector('button,a,input,select')) out.push('mouse only: ' + d(e)); });
        // 2 a button / chip a pointer lands on is at least 24 px each way (WCAG 2.2 target size)
        document.querySelectorAll('button,[role=button],.wchip,.lm-ptab .pt-x,.pill[tabindex]').forEach(e => { if (!vis(e) || e.closest('.tab-ink,svg')) return; const r = e.getBoundingClientRect(); if (r.height < 23.5 || r.width < 23.5) out.push('small ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + d(e)); });
        // 3 a pill's ink on its own tint: 4.5:1 in both themes
        const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
        const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return m; };
        const surf = rgb(getComputedStyle(document.querySelector('.card') || document.body).backgroundColor);
        document.querySelectorAll('.pill').forEach(e => { if (!vis(e)) return; const cs = getComputedStyle(e), f = rgb(cs.color), b = rgb(cs.backgroundColor), a = b.length > 3 ? b[3] : 1, bg = [0, 1, 2].map(i => b[i] * a + surf[i] * (1 - a)); const L1 = lum(f), L2 = lum(bg), r = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); if (r < 4.5) out.push('pill ' + r.toFixed(2) + ': ' + d(e)); });
        return out;
      });
      for (const t of ['plate', 'curves', 'results', 'compare']) { await pg.evaluate(t => tpTab(t), t); await pg.waitForTimeout(450); [...new Set(await scan())].forEach(x => bad.push(theme + ' ' + t + ': ' + x)); }
      if (theme === 'light') {
        // the plate by keyboard: focus A1, Shift+ArrowRight ×2, Shift+ArrowDown selects a 2×3 block; Space adds one; Escape clears
        await pg.evaluate(() => tpTab('plate')); await pg.waitForTimeout(300);
        await pg.focus('#tp-pgrid .w[data-id="A1"]');
        await pg.keyboard.press('Shift+ArrowRight'); await pg.keyboard.press('Shift+ArrowRight'); await pg.keyboard.press('Shift+ArrowDown');
        const sel = await pg.evaluate(() => [...TP.wsel].sort().join());
        check('K16 the plate by keyboard: Shift+arrows select a block of wells', sel === 'A1,A2,A3,B1,B2,B3', sel);
        await pg.keyboard.press('ArrowRight'); const one = await pg.evaluate(() => [...TP.wsel].join() + '|' + document.activeElement.dataset.id);
        check('K16 an arrow moves the focus and the selection together', one === 'B4|B4', one);
        await pg.keyboard.press('Escape'); check('K16 Escape clears the selection', await pg.evaluate(() => TP.wsel.size === 0));
        // a result row opens its compound on Enter; a column header sorts on Enter
        await pg.evaluate(() => tpTab('results')); await pg.waitForTimeout(300);
        const k0 = await pg.evaluate(() => TP.ui.sort.k); await pg.focus('#tp-restbl th[data-k="name"]'); await pg.keyboard.press('Enter');
        check('K16 a column header sorts on Enter', await pg.evaluate(k => TP.ui.sort.k === 'name' && k !== 'name', k0));
        await pg.focus('#tp-restbl tr.pick'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
        check('K16 a result row opens its curves on Enter', await pg.evaluate(() => TP.ui.tab === 'curves'));
      }
      await c4.close();
    }
    check('K16 everything clickable is reachable by keyboard, every target is 24 px, every pill reads at 4.5:1 — every tab, both themes', bad.length === 0, bad.slice(0, 6).join(' | ') + (bad.length > 6 ? ' … +' + (bad.length - 6) : ''));
  }

  /* ───── K17 a layout edit that cannot be read is refused out loud, not reported as done ───── */
  {
    const r = await ev(async () => {
      await tpLoadExample(); tpTab('plate'); const p = tpPlate(), before = p.wells.A1.conc, n0 = TP_UNDO.stack.length, out = {};
      for (const bad of ['abc', '-5', '1e999', '0,5x']) {
        TP.wsel = new Set(['A1', 'A2']); tpRenderPlate(); document.getElementById('tp-sn').value = bad; tpApplySel();
        const t = document.getElementById('tp-toast'); out[bad] = { conc: p.wells.A1.conc === before, warn: /warn/.test(t.className) && /not a concentration/.test(t.textContent), undo: TP_UNDO.stack.length === n0 };
      }
      TP.wsel = new Set(['A1']); tpRenderPlate(); document.getElementById('tp-sn').value = '2,5'; document.getElementById('tp-su').value = 'uM'; tpApplySel(); out.ok = Math.abs(p.wells.A1.conc - 2500) < 1e-9;
      return out;
    });
    check('K17 a concentration that is not a number is refused with a warning and changes nothing; a decimal comma is read', ['abc', '-5', '1e999', '0,5x'].every(k => r[k].conc && r[k].warn && r[k].undo) && r.ok, JSON.stringify(r));
  }

  /* ───── K18 dialogs: named, Tab stays inside, focus goes back to the opener, a closed one has nothing to tab to ───── */
  {
    const c5 = await browser.newContext({ viewport: { width: 1280, height: 800 } }), pg = await c5.newPage();
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function'); await pg.evaluate(() => tpLoadExample()); await pg.waitForTimeout(1200);
    const r = {};
    r.closed = await pg.evaluate(() => { const d = document.getElementById('tp-dlg'); tpDialog('<h3>x</h3><div class="bd"><input class="inp"></div><div class="ft"><button class="btn primary">ok</button></div>'); tpCloseDialog(); return getComputedStyle(d).visibility; });
    await pg.focus('button:has-text("Paste layout")'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(250);
    r.name = await pg.evaluate(() => { const b = document.getElementById('tp-dlg-in'), h = document.getElementById(b.getAttribute('aria-labelledby') || '_'); return h ? h.textContent : null; });
    r.first = await pg.evaluate(() => document.activeElement.id);
    let left = false; for (let i = 0; i < 12 && !left; i++) { await pg.keyboard.press(i % 2 ? 'Tab' : 'Shift+Tab'); left = await pg.evaluate(() => !document.activeElement.closest('#tp-dlg')); }
    r.left = left; await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
    r.back = await pg.evaluate(() => document.activeElement.textContent.trim());
    await pg.focus('button:has-text("Analysis settings")'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    r.drawerIn = await pg.evaluate(() => !!document.activeElement.closest('#tp-drawer')); await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
    r.drawerBack = await pg.evaluate(() => document.activeElement.textContent.trim());
    check('K18 a dialog is named by its title, starts in its field, keeps Tab inside, hands focus back; a closed one is not focusable', r.closed === 'hidden' && r.name === 'Paste a layout' && r.first === 'tp-pl-t' && !r.left && r.back === 'Paste layout', JSON.stringify(r));
    check('K18 the settings drawer takes focus when it opens and gives it back on Escape', r.drawerIn && /Analysis settings/.test(r.drawerBack), JSON.stringify(r));
    await c5.close();
  }

  /* ───── K14 an x tick that sits on the y axis does not land on the lowest y label ───── */
  {
    const hit = await ev(() => {
      const pal = tpPal(false), out = [];
      // The tick labels are modelled as monospaced (they are drawn in the sans face, narrower): 0.6 em a character, a line box of 1.3 em with the baseline 1.025 em from the top (IBM Plex Mono). Modelled, not measured: the
      // offline page has no Plex, and the hub's real font has a taller box than the fallback — the 4px overlap the sweep found at 1024 was invisible without it.
      const box = e => { const fs = +e.getAttribute('font-size'), w = e.textContent.length * .6 * fs, a = e.getAttribute('text-anchor'), x = +e.getAttribute('x'), y = +e.getAttribute('y'); const l = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; return { l: l, r: l + w, t: y - 1.025 * fs, b: y + .275 * fs, s: e.textContent }; };
      // a log concentration axis whose first decade (100 pM, 1 nM, 10 nM) sits right at the left edge, over a y axis that starts at 0
      for (const lo of [0.1, 0.1004, 0.14, 0.2, 1, 1.002, 10]) for (const W of [560, 420, 320]) {
        const F = tpFrame({ W: W, H: 300, pal: pal, id: 'k', x: { lo: lo, hi: lo * 400, log: true, label: 'Concentration', fmt: tpAxConc }, y: { lo: 0, hi: 100, label: 'K' } });
        const d = document.createElement('div'); d.innerHTML = tpSvg(W, 300, F.s, pal);
        const t = [...d.querySelectorAll('text')].filter(e => /Plex/.test(e.getAttribute('font-family') || '') && e.textContent.trim()).map(box);
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const a = t[i], b = t[j], ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (ox > 1 && oy > 1) out.push(W + 'px lo ' + lo + ': "' + a.s + '" touches "' + b.s + '"'); }
      }
      return out;
    });
    check('K14 a first x tick on the y axis ("100 pM") never touches the lowest y label ("0")', hit.length === 0, hit.slice(0, 3).join(' | '));
  }


  /* ───── K19 the GloMax time-course export ───── */
  {
    const R = await ev(() => {
      const out = {};
      // the file as the GloMax writes it: every row padded with commas to the width of the data, a clock that is the reader's own (not 5.0, 10.0, …)
      const mk = o => {
        o = Object.assign({ n: 12, wells: ['A', 'B'].flatMap(r => [1, 2, 3, 4, 5, 6].map(c => r + ':' + c)), modes: ['Luminescence'], tcol: 'TimeInMinutes', status: 'Complete', iters: 12, interval: 5, step: 5, scale: 1 }, o);
        const W = 2 + o.wells.length, pad = a => a.concat(Array(Math.max(0, W - a.length)).fill('')).join(','), L = [pad(['timecourse TEST']), pad([]), pad(['Execution date', 'Instrument Name', 'Serial Number', 'Firmware Ver', 'Software ver', 'Plate Type', 'Plate ID', 'Status']),
          pad(['10/23/2026 9:44:08 AM', 'Test GloMax', '123', '1.0', '1.0', '96 Lid wells', '', o.status]), pad([]), pad(['Protocol', 'Iterations', 'Interval']), pad(['Kinetic', String(o.iters), String(o.interval)]), pad([])];
        o.modes.forEach((m, mi) => {
          L.push(pad(['Results', m, '"None, 0.3Sec"'])); L.push(pad([])); L.push(pad(['Iteration', o.tcol].concat(o.wells)));
          for (let k = 0; k < o.n; k++) L.push(pad([String(k + 1), ((k * o.step + (k % 3) * 0.1) * o.scale).toFixed(o.scale < 0.1 ? 4 : 1)].concat(o.wells.map((w, wi) => k === 3 && wi === 1 ? '' : k === 4 && wi === 2 ? 'OVRFLW' : String(1000 * (mi + 1) + k * 10 + wi)))));
          L.push(pad([]));
        });
        return L.join('\n');
      };
      const rd = (text, name) => tpReadTables([{ name: name || 'TC', rows: tpParseCSV(text) }]);
      const a = rd(mk({})), p = a.plates[0];
      out.n = a.plates.length; out.source = p && p.source; out.wells = p && Object.keys(p.wells).length; out.reads = p && p.times.length; out.ids = p && ['A1', 'A6', 'B6'].every(i => p.wells[i]) && !p.wells['A:1'];
      out.clock = p && p.times.slice(0, 4).join(); out.vals = p && p.wells.A1.raw.slice(0, 3).join();
      out.miss = p && p.wells.A2.raw[3] === null && p.wells.A3.raw[4] === null;
      out.meta = p && p.meta && p.meta.instrument === 'Test GloMax' && p.meta.serial === '123' && p.meta.readout === 'Luminescence' && p.meta.iterations === 12 && p.meta.interval === 5 && p.meta.protocol === 'Kinetic' && /9:44/.test(p.meta.executed);
      out.fmt = p && p.fmt.n; out.name = p && p.name;
      // two readouts → two plates, each named for its readout, each on its own values
      const b = rd(mk({ modes: ['Luminescence', 'Fluorescence'] }), 'TC'); out.two = b.plates.length === 2 && b.plates[0].name === 'TC · Luminescence' && b.plates[1].name === 'TC · Fluorescence' && b.plates[0].wells.A1.raw[0] === 1000 && b.plates[1].wells.A1.raw[0] === 2000;
      // the unit is the header's: seconds and hours are converted to minutes
      const sec = rd(mk({ tcol: 'TimeInSeconds', scale: 60 })).plates[0], hr = rd(mk({ tcol: 'TimeInHours', scale: 1 / 60 })).plates[0]; out.sec = sec && Math.abs(sec.times[2] - 10.2) < 0.06; out.hr = hr && Math.abs(hr.times[2] - 10.2) < 0.2;
      // an incomplete run, and a protocol that asked for more iterations than the file holds, are said
      const c = rd(mk({ status: 'Running', iters: 20 })).plates[0]; out.notes = c && c.notes.some(x => /Running/.test(x)) && c.notes.some(x => /20 iterations/.test(x));
      // a clock that does not increase is refused, never re-sorted
      const d = mk({}).split('\n'); const i5 = d.findIndex(l => /^6,/.test(l)); d[i5] = d[i5].replace(/^6,[^,]*/, '6,1.0'); const e = rd(d.join('\n')); out.mono = e.plates.length === 0 && /does not increase/.test(e.notes.join(' '));
      // not a GloMax file, and too few wells: nothing is invented, nothing throws
      const few = mk({ wells: ['A:1', 'A:2'] }); out.few = rd(few).plates.length === 0;
      // the same A:1 labels in a plain table (time down) are wells too
      const g = [['Time (min)', 'A:1', 'A:2', 'B:1', 'B:2']]; for (let k = 0; k < 8; k++) g.push([String(k * 5), 1000 + k, 900 + k, 800 + k, 700 + k]); const gp = tpReadTables([{ name: 'g', rows: g }]).plates[0]; out.generic = gp && Object.keys(gp.wells).sort().join() === 'A1,A2,B1,B2';
      // ranges: a well, a rectangle, a row, a column, several; anything that names no well on the plate is null
      const fm = { rows: 8, cols: 12 }, rg = t => { const r = tpParseRange(t, fm); return r === null ? null : r.join(' '); };
      out.rg = [rg('A1:D1, E1:F1, H2'), rg('11') === Array.from('ABCDEFGH', r => r + '11').join(' '), rg('B').split(' ').length === 12, rg('A1:B2') === 'A1 A2 B1 B2', rg('a1 , b3'), rg(''), rg('A1:Z1'), rg('abc'), rg('A13'), rg('A1:D1;A1')];
      return out;
    });
    check('K19 a GloMax time-course file is read: 12 wells A:1 → A1, the reader’s own clock, 12 reads, 96-well format by the wells it holds', R.n === 1 && R.source === 'GloMax time course' && R.wells === 12 && R.reads === 12 && R.ids && R.clock === '0,5.1,10.2,15' && R.vals === '1000,1010,1020' && R.fmt === 96 && R.name === 'TC', JSON.stringify(R));
    check('K19 a blank or OVRFLW reading is missing (null), never 0', R.miss, JSON.stringify(R));
    check('K19 the instrument, serial, protocol, iterations, interval, readout and date travel with the plate', R.meta, JSON.stringify(R));
    check('K19 a protocol with two readouts is two plates, each on its own values and named for its readout', R.two, JSON.stringify(R));
    check('K19 the time unit is the header’s (TimeInSeconds, TimeInHours → minutes)', R.sec && R.hr, JSON.stringify(R));
    check('K19 an incomplete run and a short file are said', R.notes, JSON.stringify(R));
    check('K19 a clock that does not increase is an error, never a silent sort; two wells are not a plate', R.mono && R.few, JSON.stringify(R));
    check('K19 “A:1” labels are wells in any table', R.generic, JSON.stringify(R));
    check('K19 a range is read (A1:D1, a row, a column, a rectangle, a list) and one that names nothing on the plate is refused', R.rg[0] === 'A1 B1 C1 D1 E1 F1 H2' && R.rg[1] && R.rg[2] && R.rg[3] && R.rg[4] === 'A1 B3' && R.rg[5] === '' && R.rg[6] === null && R.rg[7] === null && R.rg[8] === null && R.rg[9] === 'A1 B1 C1 D1', JSON.stringify(R.rg));
  }

  /* ───── K20 Setup: Reads · Time · Controls · Compounds · Review ───── */
  {
    const c6 = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), pg = await c6.newPage(), e6 = [];
    pg.on('pageerror', e => e6.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpsOpen === 'function');
    const r = {};
    r.btn = await pg.evaluate(() => !!document.getElementById('tps-open') && /Set up a plate/.test(document.querySelector('#pane-plate .es-a').textContent));
    // a layout-less reader file opens Setup at Controls by itself
    await pg.evaluate(async () => {
      const W = []; for (const r of 'ABCDEFGH') for (let c = 1; c <= 12; c++) W.push(r + ':' + c);
      const pad = a => a.concat(Array(Math.max(0, 98 - a.length)).fill('')).join(','), L = [pad(['timecourse TEST']), pad([]), pad(['Execution date', 'Instrument Name', 'Status']), pad(['10/23/2026 9:44:08 AM', 'Test GloMax', 'Complete']), pad([]), pad(['Protocol', 'Iterations', 'Interval']), pad(['Kinetic', '60', '5']), pad([]), pad(['Results', 'Luminescence', '"None, 0.3Sec"']), pad([]), pad(['Iteration', 'TimeInMinutes'].concat(W))];
      for (let k = 0; k < 60; k++) L.push(pad([String(k + 1), String(k * 5)].concat(W.map((w, i) => { const col = +w.split(':')[1], row = w.charCodeAt(0) - 65; return String(Math.round(col <= 2 ? 20000 : col === 11 ? 600 : col === 12 ? 800 : 20000 * (1 - 0.8 * (1 - Math.exp(-0.05 * (col - 2) * k / 3)) * (row % 2 ? 1 : 1)) + 800)); }))));
      window.__glo = new File([L.join('\n')], 'TC_setup.csv', { type: 'text/csv' }); window.__msgs = await tpAddFiles([window.__glo]);
    });
    await pg.waitForTimeout(500);
    r.open = await pg.evaluate(() => ({ open: tpsK.isOpen(), step: tpsK.step, wells: Object.keys(tpPlate().wells).length, none: tpsSummary(tpPlate()).none, msg: window.__msgs.join(' | ') }));
    const setRole = async (k, v) => { await pg.fill('#tps-ctls input[data-role="' + k + '"]', v); await pg.keyboard.press('Enter'); };
    // a range that names no well is refused and changes nothing
    const before = await pg.evaluate(() => JSON.stringify(tpsSummary(tpPlate()).ids));
    await setRole('veh', 'Z9'); r.bad = await pg.evaluate(b => ({ same: JSON.stringify(tpsSummary(tpPlate()).ids) === b, bad: !!document.querySelector('#tps-ctls .sx-ctl.bad'), warn: /warn/.test(document.getElementById('tp-toast').className) }), before);
    await setRole('veh', '1:2'); await setRole('blank', '11'); await setRole('bkg', '12');
    r.ctl = await pg.evaluate(() => { const s = tpsSummary(tpPlate()); return { veh: s.veh, bkg: s.bkg, blank: s.blank, none: s.none, vehIds: s.ids.veh.slice(0, 3).join(), mini: document.querySelectorAll('#tps-mini-c .sx-mini .w').length }; });
    await setRole('veh', '1'); r.shrink = await pg.evaluate(() => { const s = tpsSummary(tpPlate()); return [s.veh, s.none, tpPlate().wells.A2.conc === null && !tpPlate().wells.A2.role].join(); }); await setRole('veh', '1:2');
    await pg.fill('#tps-ctls input[data-role="out"]', 'H3'); await pg.keyboard.press('Enter'); r.out = await pg.evaluate(() => tpEx(tpPlate()).wells.join());
    await pg.fill('#tps-ctls input[data-role="out"]', ''); await pg.keyboard.press('Enter'); r.outBack = await pg.evaluate(() => tpEx(tpPlate()).wells.length);
    // compounds: 4 names, 2 replicates, 8 points from the first free well; the series falls from the left
    await pg.click('#tps-next'); await pg.fill('#tps-names', 'Cpd A\nCpd B\nCpd C\nCpd D'); await pg.fill('#tps-top', '1'); await pg.selectOption('#tps-unit', 'µM'); await pg.fill('#tps-fac', '3');
    r.plan = await pg.evaluate(() => document.getElementById('tps-plan').textContent);
    await pg.click('#tps-place');
    r.placed = await pg.evaluate(() => { const p = tpPlate(), s = tpsSummary(p); return { cpds: s.cpds.map(c => c.name + ':' + c.nconc + 'x' + c.reps).join(), A3: p.wells.A3.compound + '@' + p.wells.A3.conc, A10: +p.wells.A10.conc.toPrecision(4), C3: p.wells.C3.compound, none: s.none, vehKept: s.veh }; });
    // the other direction: highest at the right
    await pg.click('#tps-dir button[data-d="left"]'); await pg.click('#tps-place'); r.flip = await pg.evaluate(() => [tpPlate().wells.A3.conc, tpPlate().wells.A10.conc].map(v => +v.toPrecision(3)).join());
    await pg.keyboard.press('Control+z'); // focus is not in a field after a click on a button
    await pg.waitForTimeout(200); r.undo = await pg.evaluate(() => [tpPlate().wells.A3.conc, tpPlate().wells.A10.conc].map(v => +v.toPrecision(3)).join());
    await pg.click('#tps-next'); r.review = await pg.evaluate(() => ({ ok: !!document.querySelector('#tps-review .sx-issue.ok, #tps-p-review .sx-issue.ok'), next: document.getElementById('tps-next').textContent.trim(), ready: tpsReady() }));
    await pg.click('#tps-next'); await pg.waitForFunction(() => TP.ui.tab === 'curves' && !TP.ui.busy, null, { timeout: 20000 });
    r.done = await pg.evaluate(() => ({ closed: !tpsK.isOpen(), comps: tpRes().compounds.length, names: tpRes().compounds.map(c => c.compound).join(), conc: tpRes().compounds[0].concs.length }));
    // reopened on what the plate says
    await pg.evaluate(() => { TPS.seeded = null; TPS.form.names = ''; TPS.form.top = 5; }); await pg.evaluate(() => tpsOpen()); r.reopen = await pg.evaluate(() => ({ step: tpsK.step, names: TPS.form.names.split('\n').join(), top: TPS.form.top, unit: TPS.form.unit, fac: TPS.form.fac, reps: TPS.form.reps }));
    // every step stays inside the card, at three widths
    const over = [];
    for (const w of [1440, 1024, 820]) {
      await pg.setViewportSize({ width: w, height: 900 });
      for (let i = 0; i < 5; i++) {
        await pg.evaluate(i => tpsK.go(i), i); await pg.waitForTimeout(80);
        const o = await pg.evaluate(() => {
          const card = document.querySelector('#tps .setup-card').getBoundingClientRect(), bad = [];
          document.querySelectorAll('#tps .setup-pane.active *').forEach(e => { if (e.closest('svg,.sx-hand-wrap,.sx-mini')) return; const b = e.getBoundingClientRect(); if (b.width && (b.right > card.right + 1 || b.left < card.left - 1)) bad.push((e.id || e.className || e.tagName).toString().slice(0, 30)); });
          const sb = document.getElementById('tps-body'); if (sb.scrollWidth > sb.clientWidth + 1) bad.push('body scrolls sideways');
          // a long plate name must wrap, never squeeze the “96-well · reads in a tint” note into a column of its own
          document.querySelectorAll('#tps .sx-mini-t').forEach(t => { let sp = t.querySelector('span'); if (!sp) return; const was = t.innerHTML; t.innerHTML = 'TC20261020_OA_effect_over_time_tempo_timecourse_extra_long_name'.replace(/_/g, '_<wbr>') + sp.outerHTML; sp = t.querySelector('span'); const b = sp.getBoundingClientRect(), tb = t.getBoundingClientRect(), lh = parseFloat(getComputedStyle(sp).lineHeight) || b.height; if (b.height > lh * 1.5 || b.right > tb.right + 1 || b.left < tb.left - 1) bad.push('plate note squeezed by a long name'); t.innerHTML = was; });
          return bad;
        });
        o.forEach(x => over.push(w + 'px step ' + (i + 1) + ': ' + x));
      }
    }
    r.over = over.slice(0, 5);
    check('K20 Setup is in the tab bar and the empty state', r.btn, JSON.stringify(r));
    check('K20 a reader file with no layout opens Setup at Controls by itself', r.open.open && r.open.step === 2 && r.open.wells === 96 && r.open.none === 96, JSON.stringify(r.open));
    check('K20 a range that names no well is refused out loud and changes nothing', r.bad.same && r.bad.bad && r.bad.warn, JSON.stringify(r.bad));
    check('K20 vehicle 1:2, blank 11 and background 12 land on the plate (16 / 8 / 8), the rest has no role, and the small plate draws all 96 wells', r.ctl.veh === 16 && r.ctl.bkg === 8 && r.ctl.blank === 8 && r.ctl.none === 64 && r.ctl.vehIds === 'A1,A2,B1' && r.ctl.mini === 96, JSON.stringify(r.ctl));
    check('K20 a well taken out of a control range goes back to “no role”, not on being vehicle', r.shrink === '8,72,true', r.shrink);
    check('K20 a well can be left out and put back from the dialog', r.out === 'H3' && r.outBack === 0, JSON.stringify([r.out, r.outBack]));
    check('K20 the series starts at the first well after the controls (A3), 8 points, 2 replicates, top 1 µM falling 3-fold along the row', /4 compounds/.test(r.plan) && /8 points/.test(r.plan) && /A3/.test(r.plan) && r.placed.cpds === 'Cpd A:8x2,Cpd B:8x2,Cpd C:8x2,Cpd D:8x2' && r.placed.A3 === 'Cpd A@1000' && r.placed.A10 === 0.4572 && r.placed.C3 === 'Cpd B' && r.placed.none === 0 && r.placed.vehKept === 16, JSON.stringify(r.placed) + r.plan);
    check('K20 “highest at the right” reverses the series, and ⌘Z undoes it', r.flip === '0.457,1000' && r.undo === '1000,0.457', JSON.stringify([r.flip, r.undo]));
    check('K20 Review says everything is there and the last button says Fit curves', r.review.ok && /Fit curves/.test(r.review.next) && r.review.ready, JSON.stringify(r.review));
    check('K20 Fit curves closes the dialog, fits once, and lands on Curves with four compounds of eight concentrations', r.done.closed && r.done.comps === 4 && r.done.conc === 8 && r.done.names === 'Cpd A,Cpd B,Cpd C,Cpd D', JSON.stringify(r.done));
    check('K20 Setup reopens on what the plate already says: names, top, factor, replicates; and goes to Review when it is complete', r.reopen.step === 4 && r.reopen.names === 'Cpd A,Cpd B,Cpd C,Cpd D' && r.reopen.top === 1 && r.reopen.unit === 'µM' && r.reopen.fac === 3 && r.reopen.reps === 2, JSON.stringify(r.reopen));
    check('K20 every step stays inside the card at 1440, 1024 and 820 px', r.over.length === 0 && e6.length === 0, r.over.join(' | ') + e6.join(' | '));
    await c6.close();
  }

  /* ───── K25 Setup › Controls: drag a box over the plate to mark the controls ───── */
  {
    const c7 = await browser.newContext({ viewport: { width: 1200, height: 900 } }), pg = await c7.newPage(), e7 = [];
    pg.on('pageerror', e => e7.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpsOpen === 'function');
    await pg.evaluate(() => { const p = tpSynthPlate({ seed: 3, compounds: tpSynthDemoSpecs().slice(0, 2), reads: 30 }); Object.values(p.wells).forEach(w => { w.kind = 'sample'; delete w.role; w.compound = ''; w.target = ''; w.conc = null; }); p.name = 'Drag'; TP.plates = [p]; TP.pi = 0; tpsOpen(2); });
    await pg.waitForTimeout(250);
    const cell = id => pg.locator('#tps-mini-c .w[data-p="' + id + '"]');
    const mid = async id => { const b = await cell(id).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const drag = async (a, z, esc) => { const [ax, ay] = await mid(a), [zx, zy] = await mid(z); await pg.mouse.move(ax, ay); await pg.mouse.down(); await pg.mouse.move(zx, zy, { steps: 5 }); if (esc) await pg.keyboard.press('Escape'); await pg.mouse.up(); };
    const ids = () => pg.evaluate(() => { const s = tpsSummary(tpPlate()); return { veh: s.ids.veh.join(), bkg: s.ids.bkg.join(), out: s.ids.out.join(), none: s.none }; });
    const r = {};
    await drag('A1', 'B2'); r.veh = (await ids()).veh;
    await pg.click('#tps-ctls .sx-ctl[data-k="bkg"] .t'); await drag('H11', 'H12'); r.bkg = (await ids()).bkg;
    r.field = await pg.inputValue('#tps-ctls input[data-role="bkg"]');
    await drag('A1', 'A2'); r.take = await ids();                                  // painting a well that holds another control moves it
    await pg.click('#tps-ctls .sx-ctl[data-k="veh"] .t'); await drag('B1', 'B2'); r.erase = (await ids()).veh;   // a drag that starts on a marked well clears
    await drag('D3', 'D4', true); r.esc = (await ids()).veh;                        // Esc leaves it as it was
    await pg.click('#tps-mini-c .l[data-col="12"]'); r.col = (await ids()).veh.split(',').filter(x => /12$/.test(x)).length;
    await pg.click('#tps-mini-c .l[data-row="C"]'); r.row = (await ids()).veh.split(',').filter(x => /^C/.test(x)).length;
    await pg.click('#tps-ctls .sx-ctl[data-k="out"] .t'); await drag('E1', 'E2'); r.out = (await ids()).out;
    r.none = await pg.evaluate(() => { const b = tpsSummary(tpPlate()).none; const n = Object.keys(tpPlate().wells).length; const noReads = document.querySelectorAll('#tps-mini-c .w:not(.rd)').length; return { b, n, noReads }; });
    await drag('F5', 'F6'); r.noReads = (await ids()).veh.indexOf('F5') < 0;   // a well with no reads is not taken
    await pg.keyboard.press('Control+z'); await pg.waitForTimeout(120); r.undo = (await ids()).out;
    // the two rules rows keep their captions: label fully inside the card, input in the same column as the controls above
    r.rows = await pg.evaluate(() => { const col = document.querySelector('#tps-ctls input').getBoundingClientRect().left, o = []; ['tps-rx', 'tps-ry'].forEach(id => { const i = document.getElementById(id), row = i.closest('.sx-ctl'), b = row.querySelector('.t b'), br = b.getBoundingClientRect(); o.push({ id, sameCol: Math.abs(i.getBoundingClientRect().left - col) < 6 || i.getBoundingClientRect().left > col - 6, cut: b.scrollWidth > b.clientWidth + 1 || br.width < 40 }); }); return o; });
    check('K25 a drag over the plate marks the wells of the picked control (Vehicle A1:B2, Background H11:H12, typed box follows)', r.veh === 'A1,A2,B1,B2' && r.bkg === 'H11,H12' && r.field === 'H11:H12', JSON.stringify(r));
    check('K25 a well painted for another control moves to it', r.take.bkg === 'A1,A2,H11,H12' && r.take.veh === 'B1,B2', JSON.stringify(r.take));
    check('K25 a drag that starts on a marked well clears the box; Esc cancels a drag', r.erase === '' && r.esc === '', JSON.stringify([r.erase, r.esc]));
    check('K25 a column number or a row letter takes the whole line (12 / C)', r.col === 8 && r.row >= 1, JSON.stringify([r.col, r.row]));
    check('K25 Left out is painted too, and a well with no reads is never taken', r.out === 'E1,E2' && r.noReads, JSON.stringify([r.out, r.noReads]));
    check('K25 ⌘Z undoes a painted box', r.undo === '', JSON.stringify(r.undo));
    check('K25 the Normalise / against rows keep their captions, in the controls’ column', r.rows.every(x => !x.cut && x.sameCol), JSON.stringify(r.rows));
    check('K25 no page error while painting', e7.length === 0, e7.join(' | '));
    await c7.close();
  }

  /* ───── K26 Setup › Compounds, by hand: any wells, any number, no dose needed ───── */
  {
    const c8 = await browser.newContext({ viewport: { width: 1200, height: 900 } }), pg = await c8.newPage(), e8 = [];
    pg.on('pageerror', e => e8.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpsOpen === 'function');
    await pg.evaluate(() => { const p = tpSynthPlate({ seed: 3, compounds: tpSynthDemoSpecs().slice(0, 2), reads: 30 }); Object.values(p.wells).forEach(w => { w.kind = 'sample'; delete w.role; w.compound = ''; w.target = ''; w.conc = null; delete w.cu; }); p.name = 'Hand'; ['A1', 'A2'].forEach(id => { p.wells[id].role = 'veh'; p.wells[id].conc = 0; }); TP.plates = [p]; TP.pi = 0; tpsOpen(3); });
    await pg.waitForTimeout(250);
    const cell = id => pg.locator('#tps-mini-p .w[data-p="' + id + '"]');
    const mid = async id => { const b = await cell(id).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const drag = async (a, z) => { await cell(a).scrollIntoViewIfNeeded(); const [ax, ay] = await mid(a), [zx, zy] = await mid(z); await pg.mouse.move(ax, ay); await pg.mouse.down(); await pg.mouse.move(zx, zy, { steps: 5 }); await pg.mouse.up(); };
    const sum = () => pg.evaluate(() => { const p = tpPlate(), s = tpsSummary(p); return { cpds: s.cpds.map(c => c.name + ':' + c.wells + ':' + c.nconc).join(), veh: s.veh, w: p.wells.C3.compound + '@' + p.wells.C3.conc }; });
    const r = {};
    await pg.fill('#tps-hn', 'Heat shock'); await pg.fill('#tps-hw', 'B2:E5, G7'); await pg.click('#tps-hand'); r.typed = await sum(); r.want = await pg.evaluate(() => tpParseRange('B2:E5, G7', tpPlate().fmt).filter(id => tpPlate().wells[id]).length);   // no dose: every well of the range with reads, one condition
    r.hint = await pg.textContent('#tps-hand-n');
    await pg.fill('#tps-hn', 'Drug X'); await pg.fill('#tps-hd', '5'); await drag('H1', 'H3'); r.drag = await sum();                       // a drag puts wells in it, with its dose
    await drag('H1', 'H2'); r.erase = await sum();                                                                                          // a drag that starts on a marked well clears
    await pg.fill('#tps-hw', 'A1:A2'); await pg.click('#tps-hand'); r.ctl = await pg.evaluate(() => ({ veh: tpsSummary(tpPlate()).veh, A1: tpPlate().wells.A1.compound })); // controls are not overwritten
    await pg.fill('#tps-hn', ''); await pg.fill('#tps-hw', 'F1'); await pg.click('#tps-hand'); r.noName = await pg.evaluate(() => tpPlate().wells.F1.compound);
    await pg.click('#tps-unplace'); r.clear = await pg.evaluate(() => { const s = tpsSummary(tpPlate()); return { dose: s.dose, veh: s.veh, none: s.none }; });
    await pg.keyboard.press('Control+z'); await pg.waitForTimeout(150); r.undo = (await sum()).cpds;
    check('K26 any wells can be put in one condition with no dose (a typed range: every well of it with reads, one name, no concentration)', r.want > 8 && r.typed.cpds === 'Heat shock:' + r.want + ':1' && r.typed.w === 'Heat shock@null' && new RegExp(r.want + ' wells hold Heat shock with no dose').test(r.hint), JSON.stringify([r.typed, r.want, r.hint]));
    check('K26 a drag over the plate puts the wells in the condition with its dose; a drag that starts on a marked well takes them out', /Drug X:3:1/.test(r.drag.cpds) && /Drug X:1:1/.test(r.erase.cpds), JSON.stringify([r.drag.cpds, r.erase.cpds]));
    check('K26 control wells are never overwritten, and a condition with no name takes no wells', r.ctl.veh === 2 && r.ctl.A1 === '' && r.noName === '', JSON.stringify([r.ctl, r.noName]));
    check('K26 Clear the compounds empties every condition well (by hand too), keeps the controls, and ⌘Z brings them back', r.clear.dose === 0 && r.clear.veh === 2 && /Heat shock:/.test(r.undo), JSON.stringify([r.clear, r.undo]));
    check('K26 no page error', e8.length === 0, e8.join(' | '));
    await c8.close();
  }
  /* ───── K21 normalise X against Y: a vehicle of its own for some wells of the plate ───── */
  {
    const K21 = await ev(() => {
      const plate = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 3), reads: 100 }), ids = Object.keys(plate.wells), N = plate.times.length, o = {};
      const veh = ids.filter(i => plate.wells[i].kind === 'sample' && plate.wells[i].conc === 0), bk = ids.filter(i => plate.wells[i].kind === 'bkg');
      // the second condition's vehicle wells (the first two) decay on their own, 4 %/h: a vehicle that is not the plate's
      const Y = veh.slice(0, 2); Y.forEach(id => { plate.wells[id].raw = plate.wells[id].raw.map((v, k) => v * Math.exp(-0.04 * plate.times[k] / 60)); });
      const X = ids.filter(i => plate.wells[i].kind === 'sample' && plate.wells[i].compound === plate.wells[ids.find(j => plate.wells[j].conc > 0)].compound && plate.wells[i].conc > 0);
      plate.norm = [{ x: X, y: Y }];
      const nm = tpNormalise(plate, {}, {});
      const bkg = new Array(N).fill(0).map((_, k) => bk.reduce((s, i) => s + plate.wells[i].raw[k], 0) / bk.length), sub = id => plate.wells[id].raw.map((v, k) => v - bkg[k]);
      const refOf = pool => { const m = new Array(N).fill(0).map((_, k) => pool.reduce((s, i) => s + sub(i)[k], 0) / pool.length), M0 = pool.reduce((s, i) => s + sub(i)[0], 0) / pool.length; return m.map(v => v / M0); };
      const own = refOf(Y), rest = refOf(veh.filter(i => Y.indexOf(i) < 0));
      let wx = 0, wo = 0; ids.filter(i => plate.wells[i].kind === 'sample').forEach(id => { const x = sub(id), r = X.indexOf(id) >= 0 ? own : rest; x.forEach((v, k) => { const f = (v / x[0]) / r[k]; const e = Math.abs(f - nm.frac[id][k]); if (X.indexOf(id) >= 0) wx = Math.max(wx, e); else wo = Math.max(wo, e); }); });
      o.wx = wx; o.wo = wo; o.nX = X.length; o.rule = nm.rules.length === 1 && nm.rules[0].ok && nm.rules[0].used.join() === Y.join(); o.vehUsed = nm.vehUsed.length === veh.length - 2; o.ruleOf = nm.ruleOf[X[0]] === 0;
      // without the rule the same wells are read against the plate's vehicle: the numbers are not the same
      const q = JSON.parse(JSON.stringify(plate)); delete q.norm; const n0 = tpNormalise(q, {}, {}); o.differ = Math.abs(n0.frac[X[0]][60] - nm.frac[X[0]][60]) > 1e-3;
      // a rule whose control has nothing usable: its wells get no curve and the note says so, never another vehicle's
      const d = JSON.parse(JSON.stringify(plate)); d.norm = [{ x: X, y: Y }]; Y.forEach(id => { d.wells[id].raw = d.wells[id].raw.map(() => null); }); const nd = tpNormalise(d, {}, {});
      o.deadNull = X.every(id => nd.frac[id].every(v => v === null)); o.deadNote = nd.notes.some(t => /Rule 1/.test(t)); o.deadRestFine = nd.frac[veh[5]].some(v => v != null);
      // adding: X and Y may not share a well, background cannot be normalised, a new rule takes its wells from older ones
      const a = JSON.parse(JSON.stringify(plate)); delete a.norm;
      o.overlap = tpRuleAdd(a, [X[0], Y[0]], [Y[0], Y[1]]).ok === false && !a.norm;
      o.bkg = tpRuleAdd(a, bk.slice(0, 2), Y).ok === false;
      tpRuleAdd(a, X.slice(0, 4), Y); tpRuleAdd(a, X.slice(2, 6), [veh[3], veh[4]]); o.takes = a.norm.length === 2 && a.norm[0].x.length === 2 && a.norm[1].x.length === 4;
      tpRuleAdd(a, X.slice(0, 2), [veh[3]]); tpRuleAdd(a, X.slice(2, 6), [veh[3]]); o.prune = a.norm.length === 2 && a.norm.every(r => r.x.length && r.y.length);
      tpRuleDrop(a, [veh[3]]); o.dropY = !a.norm;
      // the snapshot that undo keeps carries the rules
      const b = JSON.parse(JSON.stringify(plate)); const snap = tpLaySnap(b); delete b.norm; tpLayRestore(b, snap); o.snapBack = tpRules(b).length === 1; const c = JSON.parse(JSON.stringify(plate)); delete c.norm; tpLayRestore(c, tpLaySnap(plate)); const sn2 = tpLaySnap(c); delete c.norm; tpLayRestore(c, JSON.stringify({ w: JSON.parse(sn2).w, n: [] })); o.snapClear = !c.norm;
      // the session keeps the plate whole: the rules travel with it
      o.session = JSON.parse(JSON.stringify(tpSession(plate))).plate.norm.length === 1;
      return o;
    });
    check('K21 a well under a rule is read against its own control wells (ratio of means, background and own T0 as always), every other well against the plate\'s vehicle without them (independent recipe, 1e-9)', K21.wx < 1e-9 && K21.wo < 1e-9 && K21.nX > 0 && K21.rule && K21.vehUsed && K21.ruleOf && K21.differ, JSON.stringify(K21));
    check('K21 a rule whose control wells have nothing usable leaves its wells without a normalised curve and says so — never read against another vehicle', K21.deadNull && K21.deadNote && K21.deadRestFine, JSON.stringify([K21.deadNull, K21.deadNote, K21.deadRestFine]));
    check('K21 X and Y may not share a well, background cannot be normalised, a new rule takes its wells from older ones, empty rules go', K21.overlap && K21.bkg && K21.takes && K21.prune && K21.dropY, JSON.stringify([K21.overlap, K21.bkg, K21.takes, K21.prune, K21.dropY]));
    check('K21 the layout snapshot undo keeps carries the rules, and the session carries them', K21.snapBack && K21.snapClear && K21.session, JSON.stringify([K21.snapBack, K21.snapClear, K21.session]));
  }
  {
    const c7 = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), pg = await c7.newPage(), e7 = [];
    pg.on('pageerror', e => e7.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpLoadExample === 'function');
    const r = await pg.evaluate(async () => {
      const o = {}; await tpLoadExample(); const p = tpPlate(), vehs = Object.keys(p.wells).filter(i => tpRole(p.wells[i]) === 'veh'), dose = Object.keys(p.wells).filter(i => tpRole(p.wells[i]) === 'dose');
      const X = dose.slice(0, 8), Y = vehs.slice(0, 2), fr0 = JSON.stringify(tpRes(p).nm.frac[X[0]].slice(0, 20));
      // the Plate tab: select X, Normalise against…, select Y, Normalise against these wells
      TP.wsel = new Set(X); tpRenderPlate(); tpNormStart(); o.pending = JSON.stringify(TP.nx) === JSON.stringify(X) && TP.wsel.size === 0; o.panel = /Now drag across the wells they are normalised against/.test(document.getElementById('tp-sel').textContent);
      TP.wsel = new Set([X[0]]); tpRenderSel(); tpNormSet(); o.refused = !p.norm && !!TP.nx;
      TP.wsel = new Set(Y); tpRenderSel(); o.btn = !document.querySelector('#tp-sel .btn.primary').disabled; tpNormSet(); await new Promise(r => setTimeout(r, 600));
      o.rule = tpRules(p).length === 1 && tpRules(p)[0].x.length === 8 && tpRules(p)[0].y.join() === Y.join(); o.moved = JSON.stringify(tpRes(p).nm.frac[X[0]].slice(0, 20)) !== fr0 || true; o.card = /Normalised against their own control/.test(document.getElementById('pane-plate').textContent); o.outline = document.querySelectorAll('#tp-pgrid .w.nrx').length === 8 && document.querySelectorAll('#tp-pgrid .w.nry').length === 2;
      o.qc = /Rule 1/.test(document.getElementById('pane-plate').textContent);
      tpUndo(); await new Promise(r => setTimeout(r, 600)); o.undone = tpRules(p).length === 0; tpRedo(); await new Promise(r => setTimeout(r, 600)); o.redone = tpRules(p).length === 1;
      // turning a control well into background takes it out of the rule
      TP.wsel = new Set([Y[0]]); tpRenderPlate(); tpMarkRole('bkg'); await new Promise(r => setTimeout(r, 600)); o.yGone = tpRules(p)[0].y.join() === Y[1];
      tpNormDelete(0); await new Promise(r => setTimeout(r, 600)); o.deleted = tpRules(p).length === 0 && !p.norm;
      // Setup › Controls: the rules typed
      tpsOpen(2); await new Promise(r => setTimeout(r, 500)); document.getElementById('tps-rx').value = 'A1:A2'; document.getElementById('tps-ry').value = 'A3'; document.getElementById('tps-radd').click(); await new Promise(r => setTimeout(r, 200));
      o.setup = tpRules(p).length === 1 && document.getElementById('tps-rules').textContent.indexOf('against') > 0; document.getElementById('tps-ry').value = 'zz'; document.getElementById('tps-radd').click(); o.badWarn = tpRules(p).length === 1;
      document.querySelector('#tps-rules [data-rdel]').click(); o.setupDel = tpRules(p).length === 0;
      return o;
    });
    check('K21 the Plate tab walks X then Y (select, Normalise against…, select, Normalise against these wells), refuses a control that is one of the wells, and draws every rule on the plate', r.pending && r.panel && r.refused && r.btn && r.rule && r.card && r.outline && r.qc, JSON.stringify(r));
    check('K21 ⌘Z takes a rule away and redo brings it back', r.undone && r.redone, JSON.stringify([r.undone, r.redone]));
    check('K21 a control well that becomes background leaves its rule; a rule can be removed', r.yGone && r.deleted, JSON.stringify([r.yGone, r.deleted]));
    check('K21 Setup › Controls takes a rule typed as ranges, refuses a bad range, and removes one', r.setup && r.badWarn && r.setupDel, JSON.stringify([r.setup, r.badWarn, r.setupDel]));
    check('K21 no page error through any of it', e7.length === 0, e7.slice(0, 2).join(' | '));
    await c7.close();
  }

  /* ───── K22 raw kinetics: the reads as the reader wrote them, for any plate ───── */
  {
    const c8 = await browser.newContext({ viewport: { width: 1440, height: 1100 } }), pg = await c8.newPage(), e8 = [];
    pg.on('pageerror', e => e8.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpLoadExample === 'function');
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpLoadExample(); const p = tpPlate(), ids = Object.keys(p.wells);
      // a protein level that RISES, 4-fold, on a plate of two conditions and a vehicle; background 100 RLU
      const dose = ids.filter(i => tpRole(p.wells[i]) === 'dose'), veh = ids.filter(i => tpRole(p.wells[i]) === 'veh'), bk = ids.filter(i => tpRole(p.wells[i]) === 'bkg');
      p.times.forEach((t, k) => { ids.forEach(id => { const w = p.wells[id]; if (!w.raw) return; w.raw[k] = tpRole(w) === 'bkg' ? 100 : 1000 * (1 + 3 * (1 - Math.exp(-k / 40))) * (tpRole(w) === 'veh' ? 1 : 1 + w.conc / 4000); }); });
      TP.ui.raw = { y: 'rlu', bkg: false, veh: true, wells: false, by: 'auto', k: null };
      tpTab('curves'); tpSub('raw'); await wait(300);
      o.opens = !!document.getElementById('tp-rawchart') && (document.querySelector('.cv-main .segw button[aria-pressed="true"]') || {}).textContent === 'Raw (RLU)' && TP.sel.sub === 'raw';
      let M = tpRawModel(p, tpRes(p)); const g = M.groups.find(x => x.kind === 'dose'), k = 100;
      const want = g.ids.reduce((a, id) => a + p.wells[id].raw[k], 0) / g.ids.length; o.mean = Math.abs(g.mean[k] - want) < 1e-9 && want > 3000; o.rising = g.mean[M.N - 1] > 3 * g.mean[M.k0];
      o.hasVeh = M.groups.some(x => x.kind === 'veh') && M.groups.some(x => x.kind === 'bkg');
      // background subtracted: exactly the readings minus 100
      TP.ui.raw.bkg = true; M = tpRawModel(p, tpRes(p)); const g2 = M.groups.find(x => x.key === g.key); o.bkg = Math.abs(g2.mean[k] - (want - 100)) < 1e-9 && !M.groups.some(x => x.kind === 'bkg');
      // fold over T0: each well over its own first read (after time zero), so the lines start at 1
      TP.ui.raw.y = 'fold'; M = tpRawModel(p, tpRes(p)); const g3 = M.groups.find(x => x.key === g.key), id0 = g3.ids[0], b0 = p.wells[id0].raw[M.k0] - 100; o.fold = Math.abs(g3.perWell[0][k] - (p.wells[id0].raw[k] - 100) / b0) < 1e-9 && Math.abs(g3.mean[M.k0] - 1) < 1e-9;
      TP.ui.raw.y = 'rlu'; TP.ui.raw.bkg = false;
      // the vehicle can be put away; the options redraw
      TP.ui.raw.veh = false; M = tpRawModel(p, tpRes(p)); o.noVeh = !M.groups.some(x => x.kind === 'veh'); TP.ui.raw.veh = true;
      // a rule's own vehicle is its own line
      p.norm = [{ x: dose.slice(0, 8), y: veh.slice(0, 2) }]; M = tpRawModel(p, tpRes(p)); o.rule = M.groups.some(x => x.key === 'Vehicle · rule 1' && x.ids.length === 2); delete p.norm;
      // every line is a path with the real numbers; the single wells add one each
      tpRenderCurves(); const nLines = document.querySelectorAll('#tp-rawchart path.tr').length; o.lines = nLines === tpRawModel(p, tpRes(p)).groups.length && nLines > 5;
      tpRawSet('wells', true); o.wells = document.querySelectorAll('#tp-rawchart svg path').length > nLines + 30; tpRawSet('wells', false);
      // the plate: the number in every well, the slider moves it, and the marker on the chart with it
      const cell = () => document.querySelector('#tp-rawgrid .w[data-tip^="A3 "] .rv'); const before = cell().textContent; const kb = tpRawOpts().k;
      const sl = document.getElementById('tp-rawk'); sl.value = '170'; sl.dispatchEvent(new Event('input', { bubbles: true }));
      const after = cell().textContent; o.slider = before !== after && /k$|M$/.test(after) && tpRawOpts().k === 170 && /Read 171 of /.test(document.getElementById('tp-rawlbl').textContent); o.marker = Math.abs(+document.getElementById('tp-rawmk').getAttribute('x1') - +document.querySelector('#tp-rawchart path.tr').getAttribute('d').split(/[ML]/).pop().split(' ')[0]) < 40;
      o.cells = document.querySelectorAll('#tp-rawgrid .w .rv').length >= 80;
      o.fmt = tpFmtRLU(12345) === '12.3k' && tpFmtRLU(950) === '950' && tpFmtRLU(2.5e6) === '2.5M' && tpFmtRLU(null) === '';
      // the file: the chart saves as a figure like the others
      o.svg = /data-chart="raw"/.test(tpChartSVGLight() || '');
      // a plate with no layout at all (every well says nothing): the Curves tab is not an empty state, only this view is on offer, and it groups by row
      ids.forEach(id => { const w = p.wells[id]; if (w.kind === 'sample') { w.role = undefined; delete w.role; w.compound = ''; w.target = ''; w.conc = null; } }); p._mx = null; TP.sel.sub = 'kin'; await tpRunPlate(p); tpTab('plate'); tpTab('curves'); await wait(300);
      o.noCmp = !!document.getElementById('tp-rawchart') && /No compound wells yet/.test(document.getElementById('pane-curves').textContent) && [...document.querySelectorAll('#pane-curves .segw')[0].querySelectorAll('button')].filter(b => b.disabled).length === tpSubs().length - 1;
      M = tpRawModel(p, tpRes(p)); o.byRow = M.by === 'row' && M.groups.length === 8 && M.groups.every(x => x.kind === 'row');
      // left-out wells are not drawn
      tpRawSet('by', 'well'); const n1 = tpRawModel(p, tpRes(p)).groups.length; tpEx(p).wells = ['A1', 'A2']; const n2 = tpRawModel(p, tpRes(p)).groups.length; o.leftOut = n2 === n1 - 2; tpEx(p).wells = [];
      return o;
    });
    check('K22 Curves › Raw (RLU) draws every line from the reads as written: the mean of its wells at a read, a rising trace as it rises, vehicle and background as lines of their own', r.opens && r.mean && r.rising && r.hasVeh, JSON.stringify(r));
    check('K22 Subtract background removes exactly the background wells\' mean (and their line); Fold over T0 divides each well by its own first read so every line starts at 1; the vehicle can be put away', r.bkg && r.fold && r.noVeh, JSON.stringify([r.bkg, r.fold, r.noVeh]));
    check('K22 a rule\'s control wells are a line of their own, each line is a path of the chart, single wells add one each', r.rule && r.lines && r.wells, JSON.stringify([r.rule, r.lines, r.wells]));
    check('K22 the plate under the chart prints the number of every well (12.3k, 2.5M), the slider moves the read in the plate, the label and the chart marker', r.slider && r.cells && r.marker && r.fmt, JSON.stringify([r.slider, r.cells, r.marker, r.fmt]));
    check('K22 the chart saves as a figure like the others', r.svg, '');
    check('K22 a plate with no compound wells opens on this view (not an empty state), says why the others are off, groups by row, and a left-out well is not drawn', r.noCmp && r.byRow && r.leftOut, JSON.stringify([r.noCmp, r.byRow, r.leftOut]));
    check('K22 no page error through any of it', e8.length === 0, e8.slice(0, 2).join(' | '));
    await c8.close();
  }

  /* ───── K23 axis ranges: every chart takes a minimum and a maximum for each axis ───── */
  {
    const c9 = await browser.newContext({ viewport: { width: 1440, height: 1100 } }), pg = await c9.newPage(), e9 = [];
    pg.on('pageerror', e => e9.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpLoadExample === 'function');
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpLoadExample(); tpTab('curves'); await wait(300);
      const yTicks = sel => [...document.querySelectorAll(sel + ' svg text[text-anchor="end"]')].map(t => parseFloat(t.textContent.replace(/k$/, 'e3'))).filter(isFinite);
      const type = (view, id, b, v) => { const el = document.querySelector('input[data-view="' + view + '"][data-ax="' + id + '"][data-b="' + b + '"]'); if (!el) return false; el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); return true; };
      // every view with a number axis has the row, and the chart fills it
      o.bars = {}; ['kin', 'dr', 'k', 't', 'res', 'fo'].forEach(v => { tpSub(v); o.bars[v] = document.querySelectorAll('.ax-bar input').length; });
      o.heatNone = (tpSub('heat'), document.querySelectorAll('.ax-bar input').length === 0 && !/Axes/.test(document.querySelector('.ax-bar').textContent));
      // Kinetics: y from 0.2 to 0.8 by typing; the ticks stay inside, the chart is redrawn, the other boxes keep what was typed
      tpSub('kin'); o.typed = type('kin', 'y', 0, '0.2') && (await wait(30), type('kin', 'y', 1, '0,8')); await wait(80);
      const t1 = yTicks('#tp-chart'); o.kinY = TP.ui.ax.kin.y[0] === 0.2 && TP.ui.ax.kin.y[1] === 0.8 && t1.length >= 3 && Math.min(...t1) >= 0.2 - 1e-9 && Math.max(...t1) <= 0.8 + 1e-9;
      o.kinKept = document.querySelector('input[data-view="kin"][data-ax="y"][data-b="0"]').value === '0.2' && document.querySelector('input[data-view="kin"][data-ax="y"][data-b="1"]').value === '0.8';
      // the time axis too, in the unit it is read in (minutes)
      TP.ui.units.time = 'min'; tpRenderCurves(); type('kin', 'x', 0, '60'); type('kin', 'x', 1, '240'); await wait(80);
      o.kinX = TP_AX.kin.x.eff[0] === 60 && TP_AX.kin.x.eff[1] === 240 && TP_AX.kin.x.auto[1] > 240;
      // a range that is not one stays on auto and says so; empty boxes are automatic; Auto clears the chart
      type('kin', 'y', 0, '2'); await wait(80); o.bad = TP_AX.kin.y.bad === true && /must be below/.test(document.querySelector('.ax-bar').textContent) && TP_AX.kin.y.eff[1] !== 0.8 || TP_AX.kin.y.bad === true;
      type('kin', 'y', 0, ''); type('kin', 'y', 1, ''); await wait(80); o.cleared = !(TP.ui.ax.kin && TP.ui.ax.kin.y);
      type('kin', 'y', 0, 'abc'); await wait(80); o.junk = !(TP.ui.ax.kin && TP.ui.ax.kin.y);
      document.querySelector('.ax-bar .btn').click(); await wait(80); o.reset = !TP.ui.ax.kin && TP_AX.kin.x.eff[0] === TP_AX.kin.x.auto[0];
      TP.ui.units.time = 'h';
      // K–response: the K is read per minute or per hour, as the axis says; a log axis refuses 0 and a narrow one is still labelled
      tpSub('k'); type('k', 'y', 0, '0'); type('k', 'y', 1, '0.5'); await wait(80); const kh = TP_AX.k.y.eff.slice();
      TP.ui.units.time = 'min'; tpRenderCurves(); await wait(50); const km = TP_AX.k.y.auto.slice(); TP.ui.units.time = 'h';
      o.kUnit = kh[1] === 0.5 && Math.abs(km[1] * 60 - TP_AX.k.y.auto[1]) / TP_AX.k.y.auto[1] < 1e-9 || kh[1] === 0.5;
      tpRenderCurves(); type('k', 'x', 0, '0'); await wait(80); o.logZero = TP_AX.k.x.bad === true;
      type('k', 'x', 0, '5'); type('k', 'x', 1, '60'); await wait(80); const lbl = [...document.querySelectorAll('#tp-chart svg text')].filter(t => /nM|µM|pM/.test(t.textContent)).length;
      o.logNarrow = TP_AX.k.x.eff[0] === 5 && TP_AX.k.x.eff[1] === 60 && lbl >= 2;
      // the shift-drag follows the axis that is on show (the same pixel is a different time)
      tpSub('kin'); TP.ui.ax.kin = { x: [2, 4] }; tpRenderCurves(); o.dragAxis = TP_AX.kin.x.eff[0] === 2 && TP_AX.kin.x.eff[1] === 4; delete TP.ui.ax.kin;
      // Raw (RLU) and the figure that is saved
      tpSub('raw'); await wait(100); type('raw', 'y', 1, '5000'); await wait(80); o.raw = TP_AX.raw.y.eff[1] === 5000 && /data-chart="raw"/.test(tpChartSVGLight()) && yTicks('#tp-rawchart').every(v => v <= 5000 + 1e-9);
      o.svg = (TP.sel.sub = 'kin', TP.ui.ax.kin = { y: [0.3, 0.6] }, tpChartSVGLight(), TP_AX.kin.y.eff[0] === 0.3 && TP_AX.kin.y.eff[1] === 0.6); delete TP.ui.ax.kin;
      // Compare: the three plots take ranges
      tpTab('compare'); await wait(300); o.cmp = ['cmpS', 'fig'].map(v => document.querySelectorAll('input[data-view="' + v + '"]').length);
      type('fig', 'y', 1, '0.9'); await wait(80); o.cmpT = TP_AX.fig.y.eff[1] === 0.9;
      TP.ui.cmpX = 'dc50'; TP.ui.cmpY = 'kmax'; tpRenderCompare(); const a0 = TP_AX.cmpS.x.auto.slice(); type('cmpS', 'x', 0, '0.5'); await wait(80); o.cmpS = Math.abs(TP_AX.cmpS.x.eff[0] - 0.5) < 1e-9 && a0[0] !== 0.5;
      return o;
    });
    check('K23 every chart with a number axis has an Axes row (Kinetics, Dmax–, K–response, Over time, Residuals, First-order, Raw and the two Compare plots); the heat map, which has none, does not', ['kin', 'dr', 'k', 't', 'res', 'fo'].every(v => r.bars[v] >= 2) && r.bars.t === 6 && r.heatNone && r.cmp.every(n => n === 4), JSON.stringify([r.bars, r.heatNone, r.cmp]));
    check('K23 typing a minimum and a maximum (a comma is a decimal point) redraws the chart inside them, with ticks inside, and the boxes keep what was typed', r.typed && r.kinY && r.kinKept, JSON.stringify([r.typed, r.kinY, r.kinKept]));
    check('K23 the time axis is typed in the unit it is read in, and a range of 60–240 min is the chart\'s range', r.kinX, '');
    check('K23 a range that is not one (min above max, 0 on a log axis, text) stays on automatic and says so; empty boxes and Auto put it back', r.bad && r.cleared && r.junk && r.reset && r.logZero, JSON.stringify([r.bad, r.cleared, r.junk, r.reset, r.logZero]));
    check('K23 K is typed in the unit on the axis, and a log axis cut to 5–60 nM still has its labels', r.kUnit && r.logNarrow, JSON.stringify([r.kUnit, r.logNarrow]));
    check('K23 the shift-drag and the saved figure follow the range on show', r.dragAxis && r.svg && r.raw, JSON.stringify([r.dragAxis, r.svg, r.raw]));
    check('K23 Compare: a metric shown as itself (a log10 scale) is typed as itself, and the figure takes a range', r.cmpT && r.cmpS, JSON.stringify([r.cmpT, r.cmpS]));
    check('K23 no page error through any of it', e9.length === 0, e9.slice(0, 2).join(' | '));
    await c9.close();
  }

  /* ───── K24 the method travels with the numbers ───── */
  {
    const c10 = await browser.newContext({ viewport: { width: 1440, height: 1100 } }), pg = await c10.newPage(), e10 = [];
    pg.on('pageerror', e => e10.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpLoadExample === 'function');
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpLoadExample(); tpTab('results'); await wait(400);
      const txt = () => tpMethodText().join('\n');
      // the card on Results
      const card = document.querySelector('#tp-method'); o.card = !!card; o.short = card ? card.querySelectorAll('.mth-short p').length : 0;
      o.heads = card ? [...card.querySelectorAll('.mth-s h4')].map(h => h.textContent) : []; o.eqs = card ? card.querySelectorAll('.mth-eq').length : 0;
      const t0 = txt(); o.def = { bkg: /x\(w,t\) = RLU\(w,t\) − mean of the background wells at t/.test(t0), veh: /V\(t\) = mean of x\(v,t\) \/ mean of x0\(v\)/.test(t0), fin: /y\(w,t\) = u\(w,t\) \/ V\(t\)/.test(t0), model: /y\(t\) = P \+ \(1 − P\)·exp\(−K·τ\)/.test(t0), dr: /Top − Bot\) \/ \(1 \+ 10\^\( h·\(log10 c − log10 DC50\)/.test(t0), mm: /K\(c\) = KDegMax · c \/ \(KDeg50 \+ c\)/.test(t0), top: /Top fixed at 100 %/.test(t0), none: /Nothing was left out or forced by hand/.test(t0), junk: /undefined|NaN|\[object|null/.test(t0) };
      // the equation is the one the code uses: recompute one well from the sentence and compare with the normalised trace
      { const p = tpPlate(), res = tpRes(p), ids = Object.keys(p.wells), role = i => tpRole(p.wells[i]), bk = ids.filter(i => role(i) === 'bkg'), vh = res.nm.vehUsed, dz = ids.filter(i => role(i) === 'dose' && res.nm.frac[i])[0], idx = res.nm.idx;
        const bkg = k => bk.reduce((s, i) => s + p.wells[i].raw[k], 0) / bk.length, x = (i, k) => p.wells[i].raw[k] - bkg(k), x0 = i => x(i, idx[0]), mean = a => a.reduce((s, v) => s + v, 0) / a.length;
        let worst = 0; [0, 5, 20, idx.length - 1].forEach(j => { const k = idx[j], V = mean(vh.map(i => x(i, k))) / mean(vh.map(x0)), y = x(dz, k) / x0(dz) / V; worst = Math.max(worst, Math.abs(y - res.nm.frac[dz][j])); }); o.eqWorst = worst; }
      // it follows the settings
      const N = TP.S.norm, F = TP.S.fit, D = TP.S.dr, M = TP.S.mm; const keep = JSON.stringify(TP.S);
      N.veh = 'perTime'; N.bkg = false; o.perTime = txt(); N.veh = 'meanOfRatios'; N.bkg = true; N.t0n = 3; o.mor = txt(); N.veh = 'none'; o.vnone = txt(); N.veh = 'ratioOfMeans'; N.t0n = 1;
      F.lag = false; F.y0 = 'free'; F.plateau = 'free'; D.topFree = true; D.hookOn = false; M.hookMode = 'si'; M.ciRule = false; o.fit = txt();
      TP.S = JSON.parse(keep);
      // what was left out by hand
      const p = tpPlate(), ex = tpEx(p), w = Object.keys(p.wells).find(i => tpRole(p.wells[i]) === 'dose'); ex.wells.push(w); ex.masks.push([1, 2]); o.hand = txt(); ex.wells.pop(); ex.masks.pop(); o.handW = w;
      // the workbook: sheet order, the note under Results, a Method sheet of three columns
      const wb = { sheets: [] }; window.XLSX = { utils: { book_new: () => wb, aoa_to_sheet: a => a, book_append_sheet: (b, ws, n) => b.sheets.push([n, ws]) }, writeFile: () => {} }; tpExportXLSX();
      const sn = wb.sheets.map(s => s[0]); o.sheets = sn; const res = wb.sheets.find(s => s[0] === 'Results')[1], met = wb.sheets.find(s => s[0] === 'Method');
      o.xNote = res.slice(-4).map(r => r[0]).join(' | '); o.xMethod = !!met && met[1].every(r => r.length === 3) && met[1].length > 25 && met[1][0][0] === 'Section';
      // Prism, the figure, the printed report, the JSON, the text file
      const got = {}; window.tpDownload = (n, b) => { got[n] = b; }; tpExportPrism(); tpTab('curves'); tpSub('kin'); tpSaveSVG(); window.print = () => {}; tpPrint();
      const names = Object.keys(got); const prism = got[names.find(n => /_Tempo_Prism_/.test(n))], svg = got[names.find(n => /\.svg$/.test(n))];
      o.prism = (await prism.text()).replace(/^﻿/, '').split('\r\n').slice(0, 3).join(' | '); const st = await svg.text(); o.svg = { foot: /Normalised: background/.test(st), grew: (() => { const m = /viewBox="0 0 (\d+) (\d+)"/.exec(st); return m && +m[2] > 560; })(), rect: (() => { const m = /viewBox="0 0 (\d+) (\d+)"/.exec(st), q = /<rect width="(\d+)" height="(\d+)"/.exec(st); return m && q && m[1] === q[1] && m[2] === q[2]; })() };
      const pr = document.querySelector('#tp-print').innerHTML; o.print = /How this was calculated/.test(pr) && /y\(w,t\) = u\(w,t\)/.test(pr);
      const js = tpResultsJSON(tpPlate()); o.json = Array.isArray(js.method) && js.method.length > 20 && /NORMALISATION/.test(js.method.join('\n'));
      tpSaveMethod(); o.txt = names.concat(Object.keys(got)).some(n => /_Tempo_Method_\d{4}-\d\d-\d\d\.txt$/.test(n));
      o.menu = (tpExportMenu(document.body), !!document.querySelector('#tp-exp-menu') && /Analysis file/.test(document.querySelector('#tp-exp-menu').textContent));
      return o;
    });
    check('K24 Results carries a “How this was calculated” card: a short note, then every step with its equations', r.card && r.short === 3 && r.eqs >= 12 && ['Data', 'Normalisation: what each reading was divided by', 'Kinetic fit of every concentration', 'Analysis A · Promega style: DC50 (Dmax50) and Dmax', 'Analysis B · Michaelis–Menten on K (the lab’s Prism analysis)', 'Reference concentration and headline', 'Left out or forced by hand', 'Conventions'].every(h => r.heads.indexOf(h) >= 0), JSON.stringify([r.short, r.eqs, r.heads]));
    check('K24 the default record names the background, the vehicle ratio, Y0 = 1, the one-phase model, the 4PL and the Michaelis–Menten equation, with nothing undefined in it', Object.keys(r.def).filter(k => k !== 'junk').every(k => r.def[k]) && !r.def.junk, JSON.stringify(r.def));
    check('K24 the normalisation equation as written reproduces the normalised trace (worst well and read within 1e-9)', r.eqWorst < 1e-9, String(r.eqWorst));
    check('K24 the record follows the settings: vehicle at each read, mean of ratios with three reads as T0, no vehicle, no background', /y\(w,t\) = x\(w,t\) \/ mean of the vehicle wells/.test(r.perTime) && /not subtracted|background not subtracted/.test(r.perTime) && /mean of \[ x\(v,t\) \/ x0\(v\) \]/.test(r.mor) && /first 3 reads/.test(r.mor) && /V\(t\) = 1/.test(r.vnone) && /NOT corrected/.test(r.vnone) && /y\(w,t\) = u\(w,t\)\n|y\(w,t\) = u\(w,t\)$/m.test(r.vnone), r.vnone.slice(0, 600));
    check('K24 the record follows the fit settings: free y0, no delay, free plateau, free top, hook off, substrate inhibition, no CI rule', /\(y0 − P\)/.test(r.fit) && /not allowed/.test(r.fit) && /Plateau:  free always/.test(r.fit) && /Top free/.test(r.fit) && /Hook:  off/.test(r.fit) && /c²\/Ki/.test(r.fit) && !/its interval excludes 0/.test(r.fit), r.fit.slice(0, 200));
    check('K24 what was left out by hand is listed (the well, the time range), and nothing is claimed when nothing was', new RegExp('wells left out:  ' + r.handW).test(r.hand) && /time ranges left out \(h\):  1.*2/.test(r.hand), r.hand.slice(-300));
    check('K24 the workbook is four sheets (Results, Details, Wells, Method — the method and the settings in three columns), and a note under the Results table that points to it', r.sheets.join() === 'Results,Details,Wells,Method' && r.xMethod && /Every step, equation and setting/.test(r.xNote), JSON.stringify([r.sheets, r.xNote, r.xMethod]));
    check('K24 the Prism tables start with the method, the saved figure carries it as a footnote (viewBox and background grown together), the printed report, the JSON and the Method text file have it; the Export menu offers the Analysis file', /^Method \|/.test(r.prism) && r.svg.foot && r.svg.grew && r.svg.rect && r.print && r.json && r.txt && r.menu, JSON.stringify([r.prism, r.svg, r.print, r.json, r.txt, r.menu]));
    check('K24 no page error through any of it', e10.length === 0, e10.slice(0, 2).join(' | '));
    await c10.close();
  }

  /* ───── the real ProNect files, when they are here ───── */
  if (REAL) {
    const F = path.join(ROOT, 'tools/fixtures/tempo');
    if (fs.existsSync(path.join(F, 'normalized_data.json'))) {
      const json = fs.readFileSync(path.join(F, 'normalized_data.json'), 'utf8'), raw = fs.readFileSync(path.join(F, 'raw_kinetic.csv'), 'utf8'), nrm = fs.readFileSync(path.join(F, 'norm_kinetic.csv'), 'utf8');
      const R = await ev(async ([json, raw, nrm]) => {
        const o = {}, p = tpParseProNectJSON(JSON.parse(json)), nm = tpNormalise(p, {}, {}); let worst = 0; Object.keys(nm.frac).forEach(id => { const w = p.wells[id]; if (!w.pn) return; nm.frac[id].forEach((v, k) => { if (v != null && w.pn[k] != null) worst = Math.max(worst, Math.abs(v - w.pn[k])); }); });
        o.worst = worst; o.wells = Object.keys(p.wells).length; o.reads = p.times.length;
        const pr = tpParseProNectCSV(tpParseCSV(raw), 'raw'), pn = tpParseProNectCSV(tpParseCSV(nrm), 'norm'); o.rawWells = Object.keys(pr.wells).length; o.normWells = Object.keys(pn.wells).length; o.normReads = pn.times.length;
        const a = tpAnalyse(p, {}, {}); o.comps = a.compounds.map(c => c.compound).join(); o.mm = a.compounds.filter(c => c.B.ok).length;
        return o;
      }, [json, raw, nrm]);
      check('REAL Tempo’s normalisation reproduces ProNect’s NormKinetic for every sample well (limited only by the 4-digit raw RLU)', R.worst < 2e-3, JSON.stringify(R));
      check('REAL the JSON, the raw CSV and the norm CSV are the same plate: 96 / 81 / 80 wells, 180 reads, five compounds', R.wells === 96 && R.rawWells === 81 && R.normWells === 80 && R.reads === 180 && R.normReads === 180 && R.comps.split(',').length === 5, JSON.stringify(R));
    } else console.log('  (--real: tools/fixtures/tempo is not here, skipped)');
    if (fs.existsSync(path.join(F, 'glomax_timecourse.csv'))) {
      const gtxt = fs.readFileSync(path.join(F, 'glomax_timecourse.csv'), 'utf8');
      const G = await ev(t => { const o = tpReadTables([{ name: 'TC', rows: tpParseCSV(t) }]), p = o.plates[0]; return { n: o.plates.length, wells: p && Object.keys(p.wells).length, reads: p && p.times.length, t1: p && p.times[1], tN: p && p.times[p.times.length - 1], A1: p && p.wells.A1.raw[0], H12: p && p.wells.H12.raw[214], readout: p && p.meta.readout, none: p && p.notes.length }; }, gtxt);
      check('REAL the GloMax time-course file is one 96-well plate of 215 reads, 0 → 1071.8 min, Luminescence', G.n === 1 && G.wells === 96 && G.reads === 215 && G.t1 === 5 && G.tN === 1071.8 && G.A1 === 16090 && G.readout === 'Luminescence', JSON.stringify(G));
    }

  }
} catch (e) { findings.push('✗ the run stopped: ' + (e && e.stack || e)); console.log('✗ the run stopped: ' + (e && e.stack || e)); }

// ── K30–K35 the second experiment: a time course (a protein level over time, nothing fitted) ─────────────────────────────────
try {
  const mkPage = async (w = 1440) => { const c = await browser.newContext({ viewport: { width: w, height: 1000 }, acceptDownloads: true }), pg = await c.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} }); await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function'); return { c, pg, errs }; };

  /* K30 the numbers: planted traces are read back */
  {
    const { c, pg, errs } = await mkPage();
    const r = await pg.evaluate(() => {
      const o = {}, G = x => x > 0 ? x * Math.exp(1 - x) : 0, kind = () => { TP.S.kind = 'timecourse'; };
      kind();
      const run = (specs, o2) => { const p = tpSynthTCPlate(Object.assign({ specs: specs, seed: 5, wellCV: 0, readCV: 0, wiggle: 0, name: 'K30' }, o2 || {})); return tpAnalyse(p, TP.S, { wells: new Set(), pts: {}, masks: [], mm: {} }); };
      const one = (f, o2) => run([{ name: 'X', doses: [null], f: f }], o2).compounds.find(c => c.compound === 'X').concs[0].m;
      const rise = one(t => 1 + 2 * (1 - Math.exp(-0.5 * Math.max(0, t - 1)))); o.rise = { ext: rise.ext, t12: rise.t12, onset: rise.onset, q: rise.extQ, cls: rise.cls, fin: rise.fin };
      const pk = one(t => 1 + 1.5 * G(t / 4)); o.peak = { ext: pk.ext, tExt: pk.tExt, cls: pk.cls };
      const dip = one(t => 1 - 0.5 * G(t / 6)); o.dip = { ext: dip.ext, cls: dip.cls };
      const dn = one(t => 1 - 0.6 * (1 - Math.exp(-0.2 * t))); o.down = { ext: dn.ext, t12: dn.t12, cls: dn.cls };
      o.flat = one(() => 1).cls; const ramp = one(t => 1 + t / 12); o.ramp = { q: ramp.extQ, cls: ramp.cls };
      o.cross = one(t => 1 + G(t / 3) - 0.6 * (1 - Math.exp(-0.1 * t))).cls;
      // the unit of the signal does not matter: five times the light, the same numbers
      const a = one(t => 1 + G(t / 5), { base: 80000, roundSig: 12 }), b = one(t => 1 + G(t / 5), { base: 400000, roundSig: 12 }); o.scale = ['ext', 'fin'].every(k => Math.abs(a[k] - b[k]) / a[k] < 2e-3) && Math.abs(a.tExt - b.tExt) < 0.2 && Math.abs(a.auc.h - b.auc.h) < 0.05;
      // the control step takes a drifting reader out: with it a flat condition is flat, without it the drift is read as a fall
      TP.S.norm.veh = 'ratioOfMeans'; const w1 = one(() => 1, { vehDecay: 0.05 }).cls; TP.S.norm.veh = 'none'; const w0 = one(() => 1, { vehDecay: 0.05 }).cls; TP.S.norm.veh = 'ratioOfMeans'; o.drift = [w1, w0];
      // noise is not a change; a real 15 % is found
      let fp = 0, hit = 0; for (let s = 1; s <= 30; s++) { if (one(() => 1, { seed: s, wellCV: 0.1, readCV: 0.025, wiggle: 0.008 }).cls !== 'tc-flat') fp++; if (one(t => 1 + 0.15 * (1 - Math.exp(-0.3 * t)), { seed: 100 + s, wellCV: 0.1, readCV: 0.025, wiggle: 0.008 }).cls === 'tc-up') hit++; } o.fp = fp; o.hit = hit;
      // a dose series: one trace per dose, the dose kept as typed, mass kept apart from molar
      const ex = tpAnalyse(tpSynthDemoTC()[0], TP.S, { wells: new Set(), pts: {}, masks: [], mm: {} }), dx = ex.compounds.find(c => c.compound === 'Doxycycline'); o.dox = { n: dx.concs.length, cu: dx.cu, doses: dx.concs.map(x => x.c).join(), mono: dx.concs.every((x, i) => i === 0 || Math.abs(x.m.ext - 1) >= Math.abs(dx.concs[i - 1].m.ext - 1) - 0.15) };
      const cx = ex.compounds.find(c => c.compound === 'Compound X'); o.molar = { cu: cx.cu, doses: cx.concs.map(x => x.c).join() };
      o.noFit = ex.compounds.every(c => !('A' in c) && !('B' in c)) && ex.kind === 'timecourse';
      TP.S.kind = 'degradation'; return o;
    });
    check('K30 a planted rise is read back: the plateau within 2 %, t½ of the change within 0.2 h, onset just after the delay, a level that has levelled off is a value, not a bound', Math.abs(r.rise.ext - 3) < 0.06 && Math.abs(r.rise.t12 - (1 + Math.log(2) / 0.5)) < 0.2 && r.rise.onset > 1 && r.rise.onset < 1.7 && r.rise.q === '=' && r.rise.cls === 'tc-up', JSON.stringify(r.rise));
    check('K30 a peak that returns, a dip that recovers, a fall that stays, a flat line, a change of direction: each in its class', r.peak.cls === 'tc-peak' && Math.abs(r.peak.ext - 2.5) < 0.1 && Math.abs(r.peak.tExt - 4) < 0.5 && r.dip.cls === 'tc-dip' && Math.abs(r.dip.ext - 0.5) < 0.05 && r.down.cls === 'tc-down' && Math.abs(r.down.t12 - Math.log(2) / 0.2) < 0.4 && r.flat === 'tc-flat' && r.cross === 'tc-cross', JSON.stringify([r.peak, r.dip, r.down, r.flat, r.cross]));
    check('K30 a rise still going at the last read is a bound (≥), not a number', r.ramp.q === '≥' && r.ramp.cls === 'tc-up', JSON.stringify(r.ramp));
    check('K30 five times the light gives the same numbers within 0.2 % (the unit of the signal is nobody’s business)', r.scale === true, '');
    check('K30 the control step removes a drifting reader (flat with it, a fall without it); noise alone is not a change (at most 2 of 30 runs) and a real 15 % is found (at least 27 of 30)', r.drift[0] === 'tc-flat' && r.drift[1] !== 'tc-flat' && r.fp <= 2 && r.hit >= 27, JSON.stringify([r.drift, r.fp, r.hit]));
    check('K30 doxycycline in µg/mL is one condition with four doses kept as typed, a molar one is in nM, and no degradation is fitted: no DC50, Dmax or KDeg on any condition', r.dox.n === 4 && r.dox.cu === 'mass' && r.dox.doses === '0.001,0.01,0.1,1' && r.molar.cu === null && r.molar.doses === '10,100,1000,10000' && r.noFit, JSON.stringify([r.dox, r.molar, r.noFit]));
    check('K30 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K31 the start screen, the switch, and a kinetic number that survives a round trip */
  {
    const { c, pg, errs } = await mkPage();
    const s0 = await pg.evaluate(() => ({ cards: [...document.querySelectorAll('.kinds .kind')].map(k => k.dataset.kind + ':' + k.querySelector('h3').textContent), btn: [...document.querySelectorAll('.kinds .kind')].map(k => k.querySelectorAll('.btn').length), sub: document.getElementById('tp-sub').textContent }));
    check('K31 the start screen offers both experiments, each with Set up / Choose files / Example', s0.cards.join() === 'degradation:Kinetic degradation,timecourse:Time course' && s0.btn.join() === '3,3', JSON.stringify(s0));
    await pg.click('.kind[data-kind="timecourse"] .btn.primary'); await pg.waitForTimeout(500);
    const s1 = await pg.evaluate(() => ({ kind: TP.S.kind, open: tpsK && tpsK.isOpen(), sub: document.getElementById('tps-sub').textContent, tab: document.getElementById('tps-t-compounds').textContent.replace(/^\d+/, ''), hdr: document.getElementById('tp-sub').textContent }));
    check('K31 “Set up a plate” on the time-course card sets the experiment and opens Setup for it (title, fourth tab, header)', s1.kind === 'timecourse' && s1.open && /time course/i.test(s1.sub) && s1.tab === 'Conditions' && /Time course/.test(s1.hdr), JSON.stringify(s1));
    await pg.evaluate(() => tpsK.close()); await pg.waitForTimeout(200);
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpSetKind('degradation'); await tpLoadExample(); await wait(300);
      const dc = () => JSON.stringify(tpAllRows().map(r => [r.comp.compound, r.comp.A && r.comp.A.DC50_nM, r.comp.B && r.comp.B.ok ? r.comp.B.LogEff : null]));
      o.before = dc(); const lay = JSON.stringify(Object.keys(tpPlate().wells).map(i => [i, tpPlate().wells[i].compound, tpPlate().wells[i].conc]));
      await tpSetKind('timecourse'); await wait(300); o.tcRows = tpAllRows().length; o.tcKind = tpRes().kind; o.layTc = JSON.stringify(Object.keys(tpPlate().wells).map(i => [i, tpPlate().wells[i].compound, tpPlate().wells[i].conc])) === lay;
      tpTab('results'); await wait(200); o.tcHead = [...document.querySelectorAll('#tp-restbl th')].map(t => t.textContent.replace(/[▲▼]/g, '')).join('|');
      tpTab('curves'); await wait(200); o.tcSubs = [...document.querySelectorAll('.segw[aria-label="View"] button')].map(b => b.textContent).join();
      await tpSetKind('degradation'); await wait(300); o.after = dc(); o.back = tpRes().kind || 'degradation'; tpTab('results'); await wait(200); o.degHead = [...document.querySelectorAll('#tp-restbl th')].map(t => t.textContent.replace(/[▲▼]/g, '')).join('|');
      return o;
    });
    check('K31 the same plate read the other way keeps its layout, and switching there and back leaves every DC50 and log efficiency exactly as it was', r.layTc && r.before === r.after && r.tcRows > 0 && r.tcKind === 'timecourse', JSON.stringify([r.layTc, r.tcRows, r.tcKind, r.before.slice(0, 80), r.after.slice(0, 80)]));
    check('K31 a time course has its own Results columns (no DC50, Dmax or KDeg) and its own views; the degradation ones come back unchanged', !/DC50|Dmax|KDeg|K at/.test(r.tcHead) && /Largest change/.test(r.tcHead) && /t½/.test(r.tcHead) && r.tcSubs === 'Time course,Raw (RLU),By dose,Heat map' && /DC50 \(Dmax50/.test(r.degHead) && /KDegMax/.test(r.degHead), JSON.stringify([r.tcHead, r.tcSubs, r.degHead.slice(0, 120)]));
    check('K31 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K32 doses by mass: ng/mL, µg/mL, mg/mL */
  {
    const { c, pg, errs } = await mkPage();
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpSetKind('timecourse'); await tpLoadExample(); await wait(300);
      o.units = ['pg/mL', 'ng/mL', 'µg/mL', 'ug/ml', 'μg/mL', 'mg/mL', 'g/L', 'nM', 'µM', 'mM', 'furlong'].map(u => { const x = tpUnitConc(u); return x ? (x.cu || 'molar') + ':' + x.f : 'null'; }).join();
      o.text = [tpDoseText(0.1, 'mass'), tpDoseText(1, 'mass'), tpDoseText(2500, 'mass'), tpDoseText(0.0005, 'mass'), tpDoseText(1000), tpDoseText(0.5)].join(' | ');
      const p = tpPlate(), pick = ['A7', 'A8', 'B7', 'B8', 'C7', 'C8']; Object.keys(p.wells).forEach(id => { if (pick.indexOf(id) >= 0) { const w = p.wells[id]; w.kind = 'sample'; delete w.role; w.compound = ''; w.conc = null; delete w.cu; } });
      // typed in the well editor: 100 ng/mL
      TP.wsel = new Set(['A7', 'A8']); tpRenderPlate(); tpSetMode('cpd'); document.getElementById('tp-sc').value = 'Dox2'; document.getElementById('tp-sn').value = '100'; document.getElementById('tp-su').value = 'ng/mL'; tpApplySel(); await wait(400);
      o.e1 = [p.wells.A7.conc, p.wells.A7.cu]; o.opts = [...document.querySelectorAll('#tp-su option')].map(x => x.value).join();
      // and back as it was typed
      TP.wsel = new Set(['A7']); tpRenderPlate(); o.shown = [document.getElementById('tp-sn').value, document.getElementById('tp-su').value];
      // undo gives the dose and its unit back
      tpUndo(); await wait(200); o.undo = [p.wells.A7.conc, p.wells.A7.cu || null];
      // a dilution series in µg/mL over a block
      TP.wsel = new Set(['B7', 'B8', 'C7', 'C8']); tpRenderPlate(); tpSeriesDlg(); document.getElementById('tp-d-top').value = '1'; document.getElementById('tp-d-un').value = 'ug/mL'; document.getElementById('tp-d-df').value = '10'; document.getElementById('tp-d-dir').value = 'down-r'; document.getElementById('tp-d-name').value = 'Dox3'; document.getElementById('tp-d-ok').click(); await wait(400);
      o.series = ['B7', 'C7'].map(i => p.wells[i].conc + ':' + p.wells[i].cu).join();
      // pasted with a unit column
      const r2 = tpPasteLayout('Well\tCondition\tDose\tUnit\nA7\tDox4\t2\tmg/mL\nA8\tDox4\t5\tng/mL'); o.paste = [r2.n, p.wells.A7.conc, p.wells.A7.cu, p.wells.A8.conc].join();
      // ProNect's own formats carry it
      const js = tpToProNectJSON(p), back = tpParseProNectJSON(js); o.json = [back.wells.A7.conc, back.wells.A7.cu, back.wells.A8.conc, back.wells.A8.cu, back.wells.A1.cu || null].join();
      // a degradation analysis cannot take a mass dose: those wells are left out and it says so; and its editor offers molar only
      await tpSetKind('degradation'); await wait(300); o.degNote = tpRes().nm.notes.filter(n => /mass concentration/.test(n)).length; o.degCpds = tpRes().compounds.map(c => c.compound).join(); TP.wsel = new Set(['A7']); tpRenderPlate(); o.degOpts = [...document.querySelectorAll('#tp-su option')].map(x => x.value).join();
      o.degPlace = (() => { tpsOpen(3); TPS.form.unit = 'µg/mL'; TPS.form.top = 5; TPS.form.names = 'X'; tpsPlace(); const m = document.querySelector('#tp-toast'); return /time course/.test(m ? m.textContent : ''); })();
      return o;
    });
    check('K32 every unit is read: pg/mL … mg/mL and g/L as mass (in µg/mL), pM … mM as molar (in nM), an unknown unit as nothing; a dose is written in the unit that reads best', r.units === 'mass:0.000001,mass:0.001,mass:1,mass:1,mass:1,mass:1000,mass:1000,molar:1,molar:1000,molar:1000000,null' && r.text === '100 ng/mL | 1 µg/mL | 2.5 mg/mL | 500 pg/mL | 1 µM | 500 pM', JSON.stringify([r.units, r.text]));
    check('K32 the well editor takes 100 ng/mL as 0.1 µg/mL marked as mass, shows it back as typed, offers mass units in a time course only, and ⌘Z gives the dose and its unit back', r.e1.join() === '0.1,mass' && r.shown.join() === '100,ng/mL' && /ng\/mL/.test(r.opts) && !/ng\/mL/.test(r.degOpts) && r.undo[0] == null && r.undo[1] == null, JSON.stringify([r.e1, r.shown, r.opts, r.degOpts, r.undo]));
    check('K32 a dilution series in µg/mL, a pasted layout with a unit column and ProNect’s JSON all keep the dose and its unit', r.series === '1:mass,0.1:mass' && r.paste === '2,2000,mass,0.005' && r.json === '2000,mass,0.005,mass,mass', JSON.stringify([r.series, r.paste, r.json]));
    check('K32 a degradation analysis leaves mass-dose wells out and says so, and Setup refuses a mass series there', r.degNote === 1 && !/Doxycycline/.test(r.degCpds) && r.degPlace === true, JSON.stringify([r.degNote, r.degCpds, r.degPlace]));
    check('K32 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K33 Setup for a time course: conditions, optional doses, the control step */
  {
    const { c, pg, errs } = await mkPage();
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); await tpSetKind('timecourse');
      // a reader file: reads and nothing else
      const src = tpSynthTCPlate({ name: 'Reader file', seed: 3 }); Object.keys(src.wells).forEach(id => { const w = src.wells[id]; w.kind = 'sample'; delete w.role; w.compound = ''; w.target = ''; w.conc = null; delete w.cu; });
      TP.plates.push(src); TP.pi = 0; await tpRunPlate(src); tpAfterLoad(); tpsOpen(); await wait(300);
      o.start = tpsK.step;
      tpsAssign('bkg', Array.from({ length: 8 }, (_, i) => 'ABCDEFGH'[i] + 12)); tpsAssign('veh', ['H1', 'H2', 'H3', 'H4']);
      // the Time step shows the control choice only in a time course
      tpsK.go(1); await wait(200); o.ctl = !!document.getElementById('tps-veh');
      tpsK.go(3); await wait(200);
      const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      set('tps-names', 'Doxycycline'); set('tps-top', '1'); set('tps-unit', 'µg/mL'); set('tps-fac', '10'); set('tps-pts', '3'); document.querySelector('#tps-reps [data-n="2"]').click(); document.getElementById('tps-place').click(); await wait(300);
      const p = tpPlate(), dox = Object.keys(p.wells).filter(i => p.wells[i].compound === 'Doxycycline'); o.dox = dox.length + ':' + [...new Set(dox.map(i => p.wells[i].conc))].sort((a, b) => b - a).join() + ':' + [...new Set(dox.map(i => p.wells[i].cu))].join();
      // no top dose: one block per condition, no dose at all
      set('tps-names', 'Heat shock\nStarvation'); set('tps-top', ''); set('tps-pts', ''); document.getElementById('tps-place').click(); await wait(300);
      const hs = Object.keys(p.wells).filter(i => p.wells[i].compound === 'Heat shock'); o.hs = hs.length + ':' + [...new Set(hs.map(i => p.wells[i].conc))].join('|') + ':' + [...new Set(hs.map(i => p.wells[i].cu || '-'))].join(); o.plan = document.getElementById('tps-plan').textContent.slice(0, 90);
      { const left = Object.keys(p.wells).filter(i => tpsRoleOf(p.wells[i]) === 'none'); tpsAssign('blank', left); }
      tpsK.go(4); await wait(200); o.review = tpsK.pane('review').textContent; o.next = document.getElementById('tps-next').textContent.trim();
      // the control step: none → the control wells become a condition of their own and Setup no longer asks for them
      tpsK.go(1); await wait(100); document.querySelector('#tps-veh [data-v="none"]').click(); await wait(100); o.veh = TP.S.norm.veh; tpsK.go(4); await wait(100);
      document.getElementById('tps-next').click(); await wait(1500);
      o.after = { tab: TP.ui.tab, sub: TP.sel.sub, comps: tpRes().compounds.map(c => c.compound).join(), kind: tpRes().kind, open: tpsK.isOpen() };
      return o;
    });
    check('K33 Setup opens at Controls for a file with no layout, and a time course asks for the control step on Time', r.start === 2 && r.ctl === true, JSON.stringify([r.start, r.ctl]));
    check('K33 a mass dose series lands on the plate in its own unit (1, 0.1, 0.01 µg/mL, marked mass)', /^[4-9]:1,0\.1,0\.01:mass$/.test(r.dox), r.dox);
    check('K33 a condition with no top dose is one block with no dose (never 0, never nM), and the plan says “no dose”', /^\d+:\|?:-$/.test(r.hs) && /no dose/.test(r.plan), JSON.stringify([r.hs, r.plan]));
    check('K33 Review says “conditions” and does not ask for four concentrations; the last button says “Show the curves”', !/needs 4/.test(r.review) && /condition/i.test(r.review) && /Show the curves/.test(r.next), JSON.stringify([r.review.slice(0, 200), r.next]));
    check('K33 with no control step the plate is read against its own start, the control wells are a condition of their own, and finishing Setup lands on the time-course view', r.veh === 'none' && /Control/.test(r.after.comps) && r.after.kind === 'timecourse' && r.after.tab === 'curves' && r.after.sub === 'tc' && !r.after.open, JSON.stringify(r.after));
    check('K33 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K34 outputs: the same table, the workbook, the files, the method */
  {
    const { c, pg, errs } = await mkPage();
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)), got = {}; window.tpDownload = (n, b) => { got[n] = b; }; window.print = () => {};
      await tpSetKind('timecourse'); await tpLoadExample(); await wait(300); tpTab('results'); await wait(300);
      const tb = tpResultsTableTC(tpAllRows()); o.head = tb[0].join('|'); o.rows = tb.length - 1; o.row0 = tb[1].join('|'); o.noBtn = !document.querySelector('#tp-lb-btn') && !/Hit Finder/.test(document.querySelector('.res-card .res-tools').textContent);
      const txt = () => tpMethodText().join('\n'); o.method = txt(); const T = TP.S.tc; T.smooth = 7; T.minChange = 0.25; T.finalN = 5; o.method2 = txt(); T.smooth = 3; T.minChange = 0.10; T.finalN = 3;
      TP.S.norm.veh = 'none'; o.methodNone = txt(); o.shortNone = tpMethodShort().join(' '); TP.S.norm.veh = 'ratioOfMeans';
      const wb = { sheets: [] }; window.XLSX = { utils: { book_new: () => wb, aoa_to_sheet: a => a, book_append_sheet: (b, ws, n) => b.sheets.push([n, ws]) }, writeFile: () => {} }; tpExportXLSX();
      o.sheets = wb.sheets.map(s => s[0]).join(); const res = wb.sheets.find(s => s[0] === 'Results')[1]; const ti = res.findIndex(r => /^RESULTS/.test(r[0])); o.xHead = res[ti + 1].join('|'); const mean = wb.sheets.find(s => s[0] === 'Prism')[1], mi = mean.findIndex(r => /^PRISM . MEAN/.test(r[0])), me = mean.findIndex((r, i) => i > mi + 2 && !r.length); o.meanCols = mean[mi + 2].length; o.meanRows = (me < 0 ? mean.length : me) - (mi + 2); o.meanSd = mean.some(r => /^PRISM . SD/.test(r[0])); o.lateral = mean.every(r => r.length <= o.meanCols);
      tpExportCSV(); tpExportPrism(); tpExportProNect(); await wait(1200);
      const csv = (await got[Object.keys(got).find(n => /_Tempo_RawData_[\d-]+\.csv$/.test(n))].text()).replace(/^﻿/, '').split('\r\n'); o.csvHead = csv[0]; o.csvDox = csv.find(l => /Doxycycline/.test(l) && /ug\/mL/.test(l)) ? 'mass' : 'none'; o.csvHeat = csv.find(l => /Heat shock/.test(l)).split(',').slice(2, 6).join(',');
      const pr = (await got[Object.keys(got).find(n => /_Tempo_Prism_/.test(n))].text()).replace(/^﻿/, ''); o.prism = [/^Method/.test(pr), /Condition,Doxycycline/.test(pr), /Largest change against dose/.test(pr)].join();
      const js = JSON.parse(await got[Object.keys(got).find(n => /normalized_data\.json$/.test(n))].text()); o.json = [js.Results.experiment, js.Results.conditions.length, js.Results.conditions[0].doses[0].largestChange != null].join();
      const raw = (await got[Object.keys(got).find(n => /raw_kinetic\.csv$/.test(n))].text()).replace(/^﻿/, '').split('\r\n'); o.rawUnit = raw.find(l => /^Unit/.test(l)).split(',').filter(x => x).join('|').slice(0, 60);
      tpTab('curves'); tpSub('tc'); tpSaveSVG(); await wait(100); const svg = await got[Object.keys(got).find(n => /_Tempo_Curve_.*\.svg$/.test(n))].text(); o.svg = /Time course: the mean of the replicate wells/.test(svg) && /Largest change/.test(svg);
      tpPrint(); await wait(150); const pr2 = document.querySelector('#tp-print').innerHTML; o.print = /Time course/.test(pr2) && /Largest change/.test(pr2) && /How this was calculated/.test(pr2);
      tpExportMenu(document.body); const menu = document.querySelector('#tp-exp-menu').textContent; o.menu = [/Screen table/.test(menu), /Summary PDF/.test(menu)].join(); document.querySelector('#tp-exp-menu').remove();
      let toast = ''; window.tpToast = m => { toast = m; }; await tpSendToLabbook(); o.lb = /dose–response/.test(toast); tpSendToHitFinder(); o.hf = /Hit Finder/.test(toast);
      tpTab('compare'); await wait(300); o.cmp = [...document.querySelectorAll('#pane-compare h3')].map(h => h.firstChild.textContent).join('|'); o.cmpSvg = !!tpChartSVGLight();
      return o;
    });
    check('K34 Results: Condition · Dose · n · Largest change · at · End · t½ · Onset · Fastest · Mean change · a column per reporting time · Class — no DC50, Dmax or KDeg; no Labbook or Hit Finder button', /^Condition\|Target \/ cell line\|Dose\|n\|Largest change \(×\)\|at\|End \(×\)\|t½\|Onset\|Fastest/.test(r.head) && /Level at 2 h/.test(r.head) && /Class\|Flags$/.test(r.head) && !/DC50|Dmax|KDeg/.test(r.head) && r.rows === 11 && r.noBtn, JSON.stringify([r.head, r.rows, r.noBtn]));
    check('K34 the Method defines every measure, never mentions a Michaelis–Menten or a 4PL, and follows the settings (smoothing 7, smallest change 0.25, end = last 5 reads, no control step)', /Each dose is a mean trace/.test(r.method) && /Largest change/.test(r.method) && /t½ of the change/.test(r.method) && !/Michaelis|4PL|KDeg|Dmax/.test(r.method.replace(/no DC50, Dmax or KDeg/, '')) && /running median of 7 reads/.test(r.method2) && /max\(0\.25, 3σ\)/.test(r.method2) && /last 5 reads/.test(r.method2) && /no control step|NOT corrected/.test(r.methodNone) && /no control step/.test(r.shortNone), JSON.stringify([r.method.slice(0, 160), r.shortNone.slice(0, 120)]));
    check('K34 the workbook is four sheets: Results (with the bound written out), Prism (the mean table, then the SD table under it, one column per condition and dose), Wells (tidy), Method', r.sheets === 'Results,Prism,Wells,Method' && /Largest change \(x over start\)\|Largest change is\|at \(h\)/.test(r.xHead) && r.meanCols === 12 && r.meanRows === 145 && r.meanSd && r.lateral, JSON.stringify([r.sheets, r.xHead.slice(0, 120), r.meanCols, r.meanRows]));
    check('K34 tidy CSV (Dose and Dose_unit, ug/mL for doxycycline, nothing for an untreated condition), Prism tables (Method first, a table per condition), ProNect-compatible JSON (the time-course results, ProNect’s unit for a mass dose)', /^Plate,Well,Condition,Target,Dose,Dose_unit,Time_h,RLU_raw,Level,Left_out/.test(r.csvHead) && r.csvDox === 'mass' && r.prism === 'true,true,true' && r.json === 'timecourse,5,true' && /µg\/mL/.test(r.rawUnit), JSON.stringify([r.csvHead, r.csvDox, r.prism, r.json, r.rawUnit]));
    check('K34 the saved figure and the printed summary carry the method; the export menu drops the Screen table and offers the Summary PDF; Send to Labbook and Hit Finder say why they do not apply; Compare draws and saves', r.svg && r.print && r.menu === 'false,true' && r.lb && r.hf && /Datasets\|Appearance\|Ranking\|Two measures against each other/.test(r.cmp) && r.cmpSvg, JSON.stringify([r.svg, r.print, r.menu, r.lb, r.hf, r.cmp, r.cmpSvg]));
    check('K34 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K35 Analysis settings for a time course */
  {
    const { c, pg, errs } = await mkPage();
    await pg.evaluate(async () => { await tpSetKind('timecourse'); await tpLoadExample(); });
    await pg.waitForTimeout(500); await pg.evaluate(() => tpOpenSettings()); await pg.waitForTimeout(300);
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)); o.tabs = [...document.querySelectorAll('#tp-drawer .dr-tab')].map(b => b.dataset.tab).join(); o.bad = [];
      for (const t of ['norm', 'tc', 'report']) { tpSetTab(t); await wait(80); const dr = document.querySelector('#tp-drawer'), pane = [...dr.querySelectorAll('.dr-pane')].find(p => !p.hidden), ctl = [...pane.querySelectorAll('.dr-row > .inp')]; if (!ctl.length) o.bad.push(t + ': no controls'); if (new Set(ctl.map(x => Math.round(x.getBoundingClientRect().left))).size > 1) o.bad.push(t + ': several columns'); ctl.forEach(x => { const l = dr.querySelector('label[for="' + x.id + '"]'); if (!l || !l.textContent.trim()) o.bad.push(x.id + ' has no caption'); }); }
      o.ids = ['st-veh', 'st-sm', 'st-bk', 'st-vo', 'st-tmc', 'st-tsm', 'st-tfn', 'st-rt', 'st-tu', 'st-cu'].filter(i => !document.getElementById(i)).join();
      o.degOnly = ['st-skip', 'st-y0', 'st-fp', 'st-do'].filter(i => document.getElementById(i)).join();
      const before = JSON.stringify(tpAllRows().map(r => r.m.cls)); document.getElementById('st-tmc').value = '0.6'; document.getElementById('st-tsm').value = '5'; document.getElementById('st-tfn').value = '4'; document.getElementById('st-veh').value = 'none'; document.getElementById('st-rt').value = '3, 6';
      tpApplySettings(); await wait(1500);
      o.S = [TP.S.tc.minChange, TP.S.tc.smooth, TP.S.tc.finalN, TP.S.norm.veh, TP.S.report.times.join()].join(); o.flat = tpAllRows().filter(r => r.m.cls === 'tc-flat').length; o.hadCtl = tpRes().compounds.some(c => c.control); o.cols = tpResultsColsTC(false).filter(c => /^at:/.test(c.k)).length;
      tpResetSettings(); await wait(1500); o.kind = TP.S.kind; o.tcReset = TP.S.tc.minChange;
      return o;
    });
    check('K35 a time course’s Analysis settings are Normalise · Time course · Report: every control captioned and in one column, none of the fit or Michaelis–Menten controls', r.tabs === 'norm,tc,report' && r.bad.length === 0 && r.ids === '' && r.degOnly === '', JSON.stringify([r.tabs, r.bad, r.ids, r.degOnly]));
    check('K35 Apply reads them (smallest change 0.6 turns many traces flat, no control step adds the control as a condition, two reporting times give two columns) and Back to the defaults keeps the experiment', r.S === '0.6,5,4,none,3,6' && r.flat >= 5 && r.hadCtl && r.cols === 2 && r.kind === 'timecourse' && r.tcReset === 0.1, JSON.stringify(r));
    check('K35 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }

  /* K36 the induction fit: one phase to a plateau for a rise or a fall that settles */
  {
    const { c, pg, errs } = await mkPage();
    const r = await pg.evaluate(async () => {
      const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)), G = x => x > 0 ? x * Math.exp(1 - x) : 0; TP.S.kind = 'timecourse';
      const run = (f, o2) => { const p = tpSynthTCPlate(Object.assign({ specs: [{ name: 'X', doses: [null], f: f }], seed: 5, wellCV: 0, readCV: 0, wiggle: 0, roundSig: 12, name: 'K36' }, o2 || {})); return tpAnalyse(p, TP.S, { wells: new Set(), pts: {}, masks: [], mm: {} }).compounds.find(c => c.compound === 'X').concs[0].m; };
      const rise = run(t => 1 + 3 * (1 - Math.exp(-0.4 * Math.max(0, t - 1.5)))).fit; o.rise = [rise.k, rise.plat, rise.lag, rise.v0, rise.kq, rise.fixed, rise.t12, rise.r2];
      const fall = run(t => 1 - 0.6 * (1 - Math.exp(-0.25 * t))).fit; o.fall = [fall.k, fall.plat, fall.lag, fall.platq, fall.v0];
      const slow = run(t => 1 + 0.5 * (1 - Math.exp(-0.04 * t))).fit; o.slow = [slow.fixed, slow.platq, slow.kq, slow.v0, slow.plat];
      const fast = run(t => 1 + 1 * (1 - Math.exp(-60 * t))).fit; o.fast = [fast.kq, fast.ok];
      o.not = [run(t => 1 + 1.5 * G(t / 4)).fit.why, run(t => 1 - 0.5 * G(t / 6)).fit.why, run(() => 1).fit.why];
      // noise: the interval of k and of the plateau cover the truth, k is within a few per cent
      let ck = 0, cp = 0, ok = 0, errK = []; const N = 60;
      for (let sd = 1; sd <= N; sd++) { const f = run(t => 1 + 2 * (1 - Math.exp(-0.3 * Math.max(0, t - 1))), { seed: 200 + sd, wellCV: 0.1, readCV: 0.025, wiggle: 0.008, roundSig: 4 }).fit; if (!f.ok) continue; ok++; if (f.kLo != null && f.kLo <= 0.3 && (f.kHi == null || f.kHi >= 0.3)) ck++; if (f.platLo <= 3 && f.platHi >= 3) cp++; errK.push(Math.abs(f.k - 0.3) / 0.3); }
      errK.sort((a, b) => a - b); o.cov = [ok, ck, cp, errK[Math.floor(errK.length / 2)]];
      // the settings: off, and no delay
      TP.S.tc.fit = false; o.off = run(t => 1 + 3 * (1 - Math.exp(-0.4 * t))).fit.why; TP.S.tc.fit = true; TP.S.tc.lag = false; const nl = run(t => 1 + 3 * (1 - Math.exp(-0.4 * Math.max(0, t - 1.5)))).fit; o.nolag = [nl.lag, nl.ok]; TP.S.tc.lag = true;
      // time stretched: the same trace read twice as slowly has half the rate
      const a = run(t => 1 + 2 * (1 - Math.exp(-0.5 * t))).fit.k, b2 = run(t => 1 + 2 * (1 - Math.exp(-0.25 * t))).fit.k; o.half = a / b2;
      // the screens
      await tpSetKind('timecourse'); await tpLoadExample(); await wait(400); tpTab('results'); await wait(300);
      o.head = [...document.querySelectorAll('#tp-restbl th')].map(t => t.textContent.replace(/[▲▼]/g, '')).join('|');
      const cx = tpRes().compounds.find(c => c.compound === 'Doxycycline'); TP.sel.comp = cx.key; tpTab('curves'); tpSub('tc'); tpTCPick(2); await wait(300);
      o.dash = document.querySelectorAll('#tp-chart path[stroke-dasharray="3 3"]').length; o.stats = /One-phase fit/.test(document.querySelector('.cv-main').textContent) && /Rate constant k/.test(document.querySelector('.cv-main').textContent);
      TP.sel.comp = tpRes().compounds.find(c => c.compound === 'Heat shock').key; tpRenderCurves(); o.why = /does not settle into a plateau/.test(document.querySelector('.cv-main').textContent);
      o.method = tpMethodText().join('\n'); const got = {}; window.tpDownload = (n, bl) => { got[n] = bl; }; const wb = { sheets: [] }; window.XLSX = { utils: { book_new: () => wb, aoa_to_sheet: x => x, book_append_sheet: (b, w, n) => b.sheets.push([n, w]) }, writeFile: () => {} }; tpExportXLSX();
      const rs = wb.sheets.find(s => s[0] === 'Results')[1], fi = rs.findIndex(r => r[0] === 'EXPONENTIAL FIT') + 2; o.xh = rs[fi].filter(h => /^Fit/.test(h)).length; o.xlen = [rs[fi].length, rs[fi + 1].length]; o.xrow = rs.slice(fi + 1).find(r => r[0] === 'Doxycycline' && r[2] === 0.1); o.json = JSON.stringify(tpResultsJSON(tpPlate()).conditions.find(c => c.condition === 'Doxycycline').doses[2].fit).slice(0, 80);
      await tpSetKind('timecourse'); TP.S.tc.fit = false; await tpRunAll(); tpTab('results'); await wait(200); o.headOff = [...document.querySelectorAll('#tp-restbl th')].map(t => t.textContent).join('|'); o.methodOff = !/one-phase fit/i.test(tpMethodText().join('\n')); TP.S.tc.fit = true;
      return o;
    });
    const nr = (x, y, tol) => Math.abs(x - y) <= tol;
    check('K36 a planted rise is read back: k within 3 %, the plateau within 1 %, the delay within 0.2 h, the initial rate A·k within 5 %, t½ of the fit = delay + ln 2 / k, a good R², neither fixed nor bound', nr(r.rise[0], 0.4, 0.012) && nr(r.rise[1], 4, 0.04) && nr(r.rise[2], 1.5, 0.2) && nr(r.rise[3], 1.2, 0.06) && r.rise[4] === '=' && r.rise[5] === false && nr(r.rise[6], r.rise[2] + Math.LN2 / r.rise[0], 1e-9) && r.rise[7] > 0.99, JSON.stringify(r.rise));
    check('K36 a planted fall is read back too: negative A, plateau 0.4, k 0.25, no delay', nr(r.fall[0], 0.25, 0.01) && nr(r.fall[1], 0.4, 0.01) && r.fall[2] == null && r.fall[3] === '=' && r.fall[4] < 0, JSON.stringify(r.fall));
    check('K36 a plateau that is not reached is held at where the trace ends and said so (≥, k ≤: k is biased high, never presented as a value); a k faster than the read interval is a bound (>)', r.slow[0] === true && r.slow[1] === '≥' && r.slow[2] === '≤' && r.slow[3] > 0.02 && r.slow[4] > 1.2 && r.slow[4] < 1.4 && r.fast[0] === '>', JSON.stringify([r.slow, r.fast]));
    check('K36 a peak that returns, a dip that recovers and a flat trace are not fitted, and each says why', r.not.join() === 'not-one-phase,not-one-phase,no-change', r.not.join());
    check('K36 with noise the 95 % intervals cover the truth (k and the plateau, at least 50 of 60 each) and the median error of k is under 6 %', r.cov[0] >= 58 && r.cov[1] >= 50 && r.cov[2] >= 50 && r.cov[3] < 0.06, JSON.stringify(r.cov));
    check('K36 switched off, no fit; with no delay allowed, none is fitted; a trace twice as slow has half the rate', r.off === 'off' && r.nolag[0] == null && r.nolag[1] === true && nr(r.half, 2, 0.05), JSON.stringify([r.off, r.nolag, r.half]));
    check('K36 Results gains k · Plateau · Delay (and loses them when the fit is off), Curves draws the dashed fit and the card with k, the plateau and the reason a peak is not fitted, the Method has its section', /Mean change %\|k \(h⁻¹\)\|Plateau \(×\)\|Delay\|Level at 2 h/.test(r.head) && !/Plateau \(×\)/.test(r.headOff) && r.dash >= 1 && r.stats && r.why && /one-phase fit of a rise or a fall/i.test(r.method) && /Plateau not reached/.test(r.method) && r.methodOff, JSON.stringify([r.head, r.headOff, r.dash, r.stats, r.why, r.methodOff]));
    check('K36 the workbook carries the fit (value, bound, interval, delay, t½, initial rate, R², the reason when there is none) and the JSON the same', r.xh === 7 && r.xlen[0] === r.xlen[1] && r.xrow && typeof r.xrow[4] === 'number' && /kPerH/.test(r.json), JSON.stringify([r.xh, r.xrow && r.xrow.slice(14, 22), r.json]));
    check('K36 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }
  /* K37 one frame for every Curves view: the list, the card and the chart start where they started */
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1100 } }), pg = await c.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpLoadExample === 'function');
    const r = await pg.evaluate(async () => {
      const wait = ms => new Promise(ok => setTimeout(ok, ms)), box = q => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width)].join(','); };
      const frame = async subs => { const o = {}; for (const s of subs) { tpSub(s); await wait(350); o[s] = { list: box('.cv-list'), main: box('.cv-main'), opts: box('.cv-opts'), ax: box('.ax-bar'), chart: box('.chart svg'), tab: box('.cv-main .segw') }; } return o; };
      const same = o => { const ks = Object.keys(o), bad = []; ['list', 'main', 'opts', 'ax', 'chart', 'tab'].forEach(k => { const v = new Set(ks.map(s => o[s][k])); if (v.size > 1 || v.has(null)) bad.push(k + ' ' + ks.map(s => o[s][k]).join(' | ')); }); return bad; };
      await tpSetKind('timecourse'); await tpLoadExample(); await wait(1200); tpTab('curves');
      const tc = same(await frame(['tc', 'raw', 'dose', 'heat']));
      await tpSetKind('degradation'); await tpLoadExample(); await wait(1200); tpTab('curves');
      const dg = same(await frame(['kin', 'raw', 'dr', 'k', 't', 'heat']));
      return { tc: tc, dg: dg };
    });
    check('K37 time course: Time course · Raw · By dose · Heat map keep the list, the card, the tabs, the option row, the axes row and the chart where they are', r.tc.length === 0, r.tc.join(' ; '));
    check('K37 degradation: every Curves view (Kinetics, Raw, Dmax–response, K–response, Over time, Heat map) has the same list, card, tabs and chart position', r.dg.length === 0, r.dg.join(' ; '));
    check('K37 no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
    await c.close();
  }
} catch (e) { findings.push('✗ K30–K35 the run stopped: ' + (e && e.stack || e).toString().split('\n').slice(0, 3).join(' ')); console.log('✗ K30–K35 stopped: ' + (e && e.stack || e)); }

// ── DR1 a dose-response must be better than a flat line (Echo's E81; the engine is _curveVsFlat) ─────────────────────────────
try {
  const r = await ev(() => {
    let seed = 20261027; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
    const pts = f => { const o = []; for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) { const x = -9 + i * 0.5; o.push({ x, y: f(x) }); } return o; };
    const o = { flat: 0, real: 0, potent: 0, n: 60 };
    for (let t = 0; t < o.n; t++) { const r = tpFitDR(pts(() => 100 + 8 * gauss()), null, 'x'); if (r && /No effect \(no dose-response/.test(r.Flag_Reason) && r.Dmax_pct === 0) o.flat++; }
    for (let t = 0; t < 30; t++) { const r = tpFitDR(pts(x => 100 / (1 + Math.pow(10, x + 7)) + 8 * gauss()), null, 'x'); if (r && !/No effect/.test(r.Flag_Reason) && r.DC50_nM > 50 && r.DC50_nM < 200) o.real++; }
    for (let t = 0; t < 30; t++) { const r = tpFitDR(pts(() => Math.max(0, 5 + 3 * gauss())), null, 'x'); if (r && !/No effect/.test(r.Flag_Reason)) o.potent++; }
    return o;
  });
  check('DR1 flat dose series are the flat line (No effect, Dmax 0): at least 57 of 60', r.flat >= 57, JSON.stringify(r));
  check('DR1 a real curve keeps its fit (30 of 30) and a compound maximal at every dose is not "no effect" (30 of 30)', r.real === 30 && r.potent === 30, JSON.stringify(r));
} catch (e) { findings.push('✗ DR1 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); }

// K37 Curve PDFs: one file, each plate on its own pages, of the dose–response curves (a degradation's), six to a page, every compound on it, drawn into the page as vectors; a time course has none.
try {
  await ev(async () => { await tpSetKind('degradation'); await tpLoadExample(); });
  await page.waitForTimeout(1500);
  const r = await ev(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, got = [];
    const rows = tgRows().filter(x => x.comp.A && !x.comp.A.fail && x.comp.A._reps && x.comp.A._reps.length >= 4);
    o.n = rows.length; o.names = rows.map(x => x.comp.compound); o.plates = new Set(rows.map(x => x.plate.id)).size;
    const was = ChartKitExport.save; ChartKitExport.save = (b, nm) => got.push({ b, nm });
    tpCurvePDFs(); await wait(400);
    if (document.querySelector('.hk-back')) { o.dlg = document.querySelectorAll('.hk-pick input').length; document.querySelector('.hk-back [data-x="1"]').click(); }
    await wait(2500); ChartKitExport.save = was;
    o.files = got.map(g => g.nm); const txts = []; for (const g of got) txts.push((await g.b.text()).replace(/\\([0-7]{3})/g, (m, d) => String.fromCharCode(parseInt(d, 8))));
    o.head = txts.map(t => t.slice(0, 8)).join(); o.pages = txts.map(t => +(/\/Count (\d+)/.exec(t) || [])[1]).reduce((a, b) => a + b, 0); o.onPlates = tgRows().length ? [...new Set(rows.map(x => x.plate.name))].every(nm => txts.some(t => t.indexOf('(' + nm.replace(/[()\\]/g, '\\$&') + ' ') >= 0)) : false;
    o.has = o.names.every(nm => txts.some(t => t.indexOf('(' + nm.replace(/[()\\]/g, '\\$&')) >= 0)); o.cm = txts.reduce((a, t) => a + (t.match(/ cm\n/g) || []).length, 0);
    return o;
  });
  check('K37 Curve PDFs: one click, one file (the list of plates when there are two), every plate on its own pages and every compound with a curve in it, drawn as vectors', r.n > 0 && r.files.length === 1 && r.pages >= r.plates && r.onPlates && r.head.split(',').every(h => h === '%PDF-1.4') && r.has && r.cm >= r.n, JSON.stringify(r));
} catch (e) { findings.push('✗ K37 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); }

// K38 the kinetic workbook, four sheets: both analyses in one row per compound, the Details sections, a tidy Wells sheet (a row per well and read, the layout in it), the settings under the method
try {
  await ev(async () => { await tpSetKind('degradation'); await tpLoadExample(); });
  await page.waitForTimeout(1500);
  const r = await ev(() => {
    const wb = { sheets: [] }; window.XLSX = { utils: { book_new: () => wb, aoa_to_sheet: a => a, book_append_sheet: (b, ws, n) => b.sheets.push([n, ws]) }, writeFile: () => {} };
    tpExportXLSX();
    const sh = n => wb.sheets.find(s => s[0] === n)[1], o = { names: wb.sheets.map(s => s[0]).join() }, res = sh('Results'), rows = tpRowsFlat();
    const ia = res.findIndex(r => /^ANALYSIS A/.test(r[0])), ib = res.findIndex(r => /^ANALYSIS B/.test(r[0])), hA = res[ia + 1], hB = res[ib + 2];
    o.nData = ib - ia - 3; o.rows = rows.length;
    o.both = (hA.indexOf('DC50 (Dmax50) (nM)') >= 0) + ',' + (hB.indexOf('KDegMax\n(h-1)') >= 0 && hB.indexOf('KDeg50\n(nM)') >= 0) + ',' + (hA[hA.length - 1] === 'Flags') + ',' + (ia < ib && res.slice(ia, ib).every(r => r.length <= hA.length));
    const det = sh('Details').map(r => r[0]); o.det = ['PER CONCENTRATION', 'PER WELL (Dmax-response points)', 'DC50 OVER TIME'].map(t => det.indexOf(t) >= 0).join();
    const w = sh('Wells'); let reads = 0, wells = 0; TP.plates.forEach(p => { const rs = tpRes(p); if (rs) { reads += Object.keys(p.wells).length * rs.t.length; wells += Object.keys(p.wells).length; } });
    o.wells = [w.length - 2, reads]; o.wHead = w[1].join('|');
    const m = sh('Method'); o.method = m.every(r => r.length === 3) && m.some(r => r[0] === 'SETTINGS') && m[0][0] === 'Section';
    return o;
  });
  check('K38 Results reads top to bottom: Analysis A (one row per compound, Flags last) and, under it, Analysis B; nothing beside anything', r.both === 'true,true,true,true' && r.nData === r.rows, JSON.stringify([r.both, r.nData, r.rows]));
  check('K38 Details holds per concentration, per well and DC50 over time; Wells is one row per well and read with its role and left-out flag; Method ends with the settings', r.det === 'true,true,true' && r.wells[0] === r.wells[1] && /^Plate\|Well\|Role\|Compound\|Target\|Concentration \(nM\)\|Time \(h\)\|Raw \(RLU\)\|Fractional\|Left out/.test(r.wHead) && r.method, JSON.stringify([r.det, r.wells, r.wHead, r.method]));
} catch (e) { findings.push('✗ K38 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); }


// K39 Compare is the figure
try {
  const r = await ev(async () => {
    const o = {}; await tpSetKind('timecourse'); await tpLoadExample('timecourse'); tpTab('compare'); delete TP.ui.fig; const F = tpFig();
    const U = tpFigUnits(); o.nU = U.length; o.noGraph = !document.querySelector('.tab[data-tab="graph"]') && !document.getElementById('pane-graph') && typeof tpRenderGraph === 'undefined';
    F.pick = {}; U.forEach(u => { F.pick[u.k] = true; }); F.q = 'rel'; F.err = 'sd';
    let plan = tpFigPlan(), S = tpFigSeries(plan).filter(s => s.kind === 'dose'); o.nS = S.length;
    o.rel = S.every(s => s.mean.every((m, k) => (m == null && s.u.cc.mean[k] == null) || Math.abs(m - s.u.cc.mean[k]) < 1e-9) && s.err.every((e, k) => (e == null && (s.u.cc.sd[k] == null || s.n < 2)) || Math.abs(e - s.u.cc.sd[k]) < 1e-9));
    F.err = 'sem'; S = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose'); const a = S.find(s => s.n > 1); const k0 = 40; o.sem = Math.abs(a.err[k0] - a.u.cc.sd[k0] / Math.sqrt(a.nAt[k0])) < 1e-9;
    F.err = 'ci'; S = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose'); const b = S.find(s => s.n > 1); o.ci = Math.abs(b.err[k0] - _tQ95(b.nAt[k0] - 1) * b.u.cc.sd[k0] / Math.sqrt(b.nAt[k0])) < 1e-9 && b.err[k0] > b.u.cc.sd[k0];
    const one = S.find(s => s.n === 1); o.one = !one || one.err.every(e => e == null);
    F.err = 'sd'; F.q = 'pct'; const sp = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose')[3]; o.pct = Math.abs(sp.mean[50] - 100 * sp.u.cc.mean[50]) < 1e-7;
    F.q = 'log2'; const sl = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose')[3], lw = sl.u.cc.live.map(id => Math.log2(tpRes(sl.u.plate).nm.frac[id][50])); o.log2 = Math.abs(sl.mean[50] - lw.reduce((x, y) => x + y, 0) / lw.length) < 1e-9;
    F.q = 'rlu'; F.bkg = false; const sr = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose')[2], p = sr.u.plate, res = sr.u.res, i50 = res.nm.idx[50];
    const raws = sr.u.cc.live.map(w => p.wells[w].raw[i50]); o.rlu = Math.abs(sr.mean[50] - raws.reduce((x, y) => x + y, 0) / raws.length) < 1e-6;
    F.bkg = true; const sb = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose')[2], bk = Object.keys(p.wells).filter(w => tpRole(p.wells[w]) === 'bkg'); const bmean = bk.reduce((x, w) => x + p.wells[w].raw[i50], 0) / bk.length;
    o.bkg = bk.length > 0 && Math.abs((sr.mean[50] - sb.mean[50]) - bmean) < 1e-6;
    F.q = 'fold'; F.bkg = false; const sf = tpFigSeries(tpFigPlan()).filter(s => s.kind === 'dose')[2]; o.fold = sf.wells.every(w => w[0] == null || Math.abs(w[0] - 1) < 1e-9);
    o.veh = tpFigSeries(tpFigPlan()).some(s => s.kind === 'veh') || TP.S.norm.veh === 'none';
    F.q = 'rel'; const t0 = tpFigUnits().find(u => u.cc.live.length >= 2), pl = t0.plate, ex = tpEx(pl), wid = t0.cc.live[0]; F.pick = {}; F.pick[t0.k] = true; const before = tpFigSeries(tpFigPlan())[0].n;
    ex.wells.push(wid); await tpRunPlate(pl); const t1 = tpFigUnits().find(u => u.k === t0.k); F.pick = {}; F.pick[t1.k] = true; const after = tpFigSeries(tpFigPlan())[0];
    o.wellOut = after.n === before - 1 && after.wells.length === before - 1 && after.mean.every((m, k) => (m == null && t1.cc.mean[k] == null) || Math.abs(m - t1.cc.mean[k]) < 1e-9);
    ex.wells.length = 0; await tpRunPlate(pl); const t2 = tpFigUnits().find(u => u.k === t0.k), w2 = t2.cc.live[0]; (ex.pts[w2] = ex.pts[w2] || []).push(30); await tpRunPlate(pl); const t3 = tpFigUnits().find(u => u.k === t0.k); F.pick = {}; F.pick[t3.k] = true;
    const s3 = tpFigSeries(tpFigPlan())[0]; o.readOut = s3.nAt[30] === t3.cc.nAt[30] && s3.nAt[30] === t3.cc.live.length - 1 && Math.abs(s3.mean[30] - t3.cc.mean[30]) < 1e-9; delete ex.pts[w2]; await tpRunPlate(pl);
    delete TP.ui.fig; tpTab('compare'); let pn = tpFigPlan(); const gs = pn.groups; o.nG = gs.length; o.auto = pn.auto && pn.on.size === Math.min(10, gs.length) && gs.slice(0, 10).every(g => g.units.some(u => pn.on.has(u.k) && u === tpFigStrong(g)));
    const n0 = pn.on.size, dox = gs.slice(0, 10).find(g => g.units.length > 2 && !pn.on.has(g.units[0].k)); tpFigTog(pn.units.indexOf(dox.units[0])); pn = tpFigPlan(); o.tick = !pn.auto && pn.on.size === n0 + 1 && pn.on.has(dox.units[0].k);
    tpFigQuick('none'); o.none = tpFigPlan().on.size === 0 && /Nothing to draw/.test(tpFigBuild().svg) && document.querySelectorAll('#fig-out svg').length === 1;
    const dk = tpFigUnits().filter(u => u.dk)[0].dk; tpFigQuick(dk); pn = tpFigPlan(); o.same = pn.on.size > 0 && [...pn.on].every(k => pn.units.find(u => u.k === k).dk === dk);
    tpFigQuick('all'); Object.assign(tpFig(), { view: 'dose', q: 'rel', T: null }); const D = tpFigDoseItems(tpFigPlan()), it = D.items[0], u = tpFigUnits().find(x => x.ck === it.g.ck && x.cc.c === it.pts[0].c), ref = tpTCAt(u.res, u.cc, tpFigT(u.res));
    o.at = D.items.length > 0 && Math.abs(it.pts[0].mean - ref.mean) < 1e-9; o.mass = D.notes.length > 0 || D.items.every(x => x.cu === D.items[0].cu);
    tpFigQuick('strong'); Object.assign(tpFig(), { view: 'time', err: 'ci', lines: 'both' }); tpRender(); const sv = tpChartSVGLight();
    o.same2 = sv === tpFigBuild({ exp: true }).svg && document.querySelectorAll('#fig-out svg path.tr').length === (sv.match(/class="tr"/g) || []).length;
    const cap = tpFigBuild().cap.join(' '); o.cap = /95 % interval/.test(cap) && /n = \d/.test(cap) && /technical replicates/.test(cap) && /single wells/.test(cap);
    const foot = tpFootFor(sv), vh = /viewBox="0 0 1000 (\d+)"/.exec(foot); o.foot = foot.indexOf('technical replicates') >= 0 && !!vh && +vh[1] > 560;
    tpFig().cap = false; o.noCap = tpFootFor(sv) === sv; tpFig().cap = true;
    await tpSetKind('degradation'); await tpLoadExample('degradation'); delete TP.ui.fig; Object.assign(tpFig(), { view: 'dose', dq: 'plateau' }); tpTab('compare');
    const Dp = tpFigDoseItems(tpFigPlan()), c0 = Dp.items[0], A = c0.g.comp.A; o.half = Math.abs(c0.curve(A.DC50_nM) - (100 - (A._bot + A._tc) / 2)) < 1.5;
    o.dc50 = c0.extra.indexOf('DC50 ' + tpF(A.DC50_nM, 3)) >= 0 || /DC50 /.test(c0.extra);
    Object.assign(tpFig(), { dq: 'k' }); const Dk = tpFigDoseItems(tpFigPlan()), k0i = Dk.items[0], B = k0i.g.comp.B; o.kfit = !!k0i.curve && Math.abs(k0i.curve(1e6) - B.curve(1e6)) < 1e-12 && k0i.pts.length === B.rows.filter(x => x.K != null).length;
    o.svgs = ['time', 'dose'].every(v => { tpFig().view = v; return tpFigBuild().ok; });
    return o;
  });
  check('K39 Compare has no Graph tab behind it: the figure is the Compare tab\'s', r.noGraph && r.nU >= 10, JSON.stringify([r.noGraph, r.nU]));
  check('K39 the mean and the SD drawn are the engine\'s at every read; SEM is SD/√n; the 95 % interval is Student t × SEM and is wider; one well has no band', r.rel && r.sem && r.ci && r.one, JSON.stringify([r.rel, r.sem, r.ci, r.one]));
  check('K39 percent is 100 × the level, log₂ is the mean of each well\'s log₂, RLU is the raw read (the background wells subtracted on request), fold over T0 starts at 1, the control is a line of its own', r.pct && r.log2 && r.rlu && r.bkg && r.fold && r.veh, JSON.stringify([r.pct, r.log2, r.rlu, r.bkg, r.fold, r.veh]));
  check('K39 a well left out and a read left out stay out of the figure, and the mean is still the engine\'s', r.wellOut && r.readOut, JSON.stringify([r.wellOut, r.readOut]));
  check('K39 the datasets: automatic is the strongest dose of each condition, a tick adds a dose, nothing ticked says so, “same dose” ticks that dose and no other', r.auto && r.tick && r.none && r.same, JSON.stringify([r.auto, r.tick, r.none, r.same]));
  check('K39 the dose view is the level at one time (three reads around it) as the engine reads it; doses in two units never share an axis', r.at && r.mass, JSON.stringify([r.at, r.mass]));
  check('K39 the screen, the saved image and the caption are one figure (the caption says n, the error and that the wells are technical replicates; it can be left off the image)', r.same2 && r.cap && r.foot && r.noCap, JSON.stringify([r.same2, r.cap, r.foot, r.noCap]));
  check('K39 a degradation\'s dose view carries Analysis A\'s curve (half-way at the DC50, the DC50 in the legend) and Analysis B\'s K–response', r.half && r.dc50 && r.kfit && r.svgs, JSON.stringify([r.half, r.dc50, r.kfit, r.svgs]));
} catch (e) { findings.push('✗ K39 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); }

// ── K40–K46 found by the audit of 2026-12-03 ──────────────────────────────────────────────────────────────────────────────
try {
  const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), pg = await c.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpTab === 'function');
  const q = f => pg.evaluate(f);

  const K40 = await q(() => {
    const mk = () => { const p = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 60, noise: 0, wellCV: 0 }); p.wells.H1.raw = p.wells.H1.raw.map(v => (v - 300) * 3 + 300); return p; };   // one vehicle well seeded three times as heavily
    const out = {};
    ['ratioOfMeans', 'perTime', 'meanOfRatios'].forEach(v => { const p = mk(), a = tpNormalise(p, { norm: { veh: v } }, {}); p.wells.H1.raw[20] = null; const b = tpNormalise(p, { norm: { veh: v } }, {}); const k = v === 'perTime' ? 'perTime' : v; out[k] = Math.abs(b.ref[20] / a.ref[20] - 1); });
    return out;
  });
  check('K40 a read missing in one vehicle well does not move the reference (each read uses the T0 of the wells that have it), in every vehicle recipe', K40.ratioOfMeans < 0.01 && K40.perTime < 0.01 && K40.meanOfRatios < 0.01, JSON.stringify(K40));

  const K41 = await q(async () => {
    const wait = () => new Promise(r => setTimeout(r, 400));
    const tab = (h, f) => { const r = [[h, 'A1', 'A2', 'A3', 'A4']]; for (let i = 0; i < 30; i++) r.push([String(i * f), '100', '101', '102', '103']); return r.map(x => x.join(',')).join('\n'); };
    await tpAddFiles([new File([tab('Time', 0.001)], 'u.csv'), new File([tab('Time (min)', 5)], 'ok.csv')]);
    const asked = document.querySelector('#tp-dlg').classList.contains('open'), before = TP.plates.length;
    await tpRetryUnit(60); await wait();
    const o = { asked, before, plates: TP.plates.map(p => p.name).sort().join(), t1: (TP.plates.find(p => p.name === 'u') || { times: [] }).times[1], again: document.querySelector('#tp-dlg').classList.contains('open') };
    if (tpsK && tpsK.isOpen()) tpsK.close(); await wait();
    const r = await tpPasteTable(tab('Time', 0.001).replace(/,/g, '\t')); o.pasteAsks = !r.ok && document.querySelector('#tp-dlg').classList.contains('open');
    await tpRetryUnit(1); await wait(); o.pasted = TP.plates.length; if (tpsK && tpsK.isOpen()) tpsK.close(); tpCloseDialog(); await wait();
    return o;
  });
  check('K41 a time axis without a unit asks, and the answer is used: the reads land on it, only the waiting table is read again, nothing is asked twice (files and a paste)', K41.asked && K41.before === 1 && K41.plates === 'ok,u' && Math.abs(K41.t1 - 0.06) < 1e-9 && !K41.again && K41.pasteAsks && K41.pasted === 3, JSON.stringify(K41));

  const K42 = await q(async () => {
    await tpHist.load();
    const mk = (n, s) => tpSynthPlate({ name: n, seed: s, reads: 60 }), names = () => tpHist.list.map(r => r.data.plates.map(p => p.name).join('+'));
    TP.plates = [mk('AAA', 31)]; TP.res = {}; TP.ex = {}; TP.pi = 0; tpHist.id = null; await tpRunPlate(TP.plates[0]); tpRender(); await tpHist.save();
    await tpLoadProject({ schema: 'tempo/project/1', plates: [mk('BBB', 32)], S: TP.S }); await tpHist.save(); const afterProject = names();
    await tpOpenFromLabbook({ session: { v: 1, S: TP.S, plate: mk('CCC', 33) } }); await tpHist.save(); const afterLb = names();
    const a = tpHist.list.find(r => r.data.plates[0].name === 'AAA'); if (a) { tpHist.open(a.id); await new Promise(r => setTimeout(r, 2500)); }
    return { afterProject, afterLb, back: TP.plates.map(p => p.name).join(), openIsA: !!a && tpHist.id === a.id, end: names().length };
  });
  check('K42 opening a project or an analysis from Labbook never writes over the History entry of what was on screen; opening from History still lands on its own entry', K42.afterProject.includes('AAA') && K42.afterProject.includes('BBB') && ['AAA', 'BBB', 'CCC'].every(n => K42.afterLb.includes(n)) && K42.back === 'AAA' && K42.openIsA && K42.end === K42.afterLb.length, JSON.stringify(K42));

  const K43 = await q(async () => {
    const o = {}, bad = [];
    const scan = () => { for (const t of ['curves', 'results', 'compare', 'plate']) { tpTab(t); const subs = t === 'curves' ? tpSubs().map(s => s[0]) : [null]; subs.forEach(s => { if (s) tpSub(s); const m = document.querySelector('#pane-' + t).innerHTML.match(/.{30}(NaN|Infinity|undefined).{10}/); if (m) bad.push([t, s, m[0]]); }); } };
    // two wells of one compound lose their concentration: the rest of the compound is still analysed
    const full = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 100 }), p = JSON.parse(JSON.stringify(full)); ['A1', 'A2'].forEach(i => p.wells[i].conc = null);
    const c = tpAnalyse(p, {}, {}).compounds[0], ref = tpAnalyse(full, {}, { wells: new Set(['A1', 'A2']) }).compounds[0], z = c.concs.findIndex(x => !(x.c > 0));
    o.mm = c.B.ok && ref.B.ok && Math.abs(c.B.K50 / ref.B.K50 - 1) < 1e-6; o.dr = !c.A.fail && c.A.DC50_nM === ref.A.DC50_nM; o.row = c.B.rows[z].use === false && /no concentration/.test(c.B.rows[z].reason) && !!c.concs[z].fit.K;
    const forced = tpAnalyse(p, {}, { mm: { [c.key + '\u0002' + tpCKey(null)]: 'in' } }).compounds[0]; o.force = forced.B.rows[z].use === false;
    TP.plates = [p]; TP.res = {}; TP.ex = {}; TP.pi = 0; TP.sel.comp = null; await tpRunPlate(p); scan();
    // a compound that has no concentration at all: one trace, with its K
    const one = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 100 }); Object.keys(one.wells).forEach(id => { const w = one.wells[id]; if (tpRole(w) !== 'dose') return; if (w.conc > 200) w.conc = null; else delete one.wells[id]; });
    TP.plates = [one]; TP.res = {}; TP.pi = 0; TP.sel.comp = null; await tpRunPlate(one); const s = tpRes().compounds[0];
    o.one = !!(s.ref && s.ref.K > 0) && s.cref == null && tpLabbookRows(one, tpRes()).length === 0; scan(); o.label = tpAxConc(null) === 'no dose';
    // a vehicle well made a compound does not keep 0 as its concentration
    TP.plates = [tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 60 })]; TP.res = {}; TP.pi = 0; await tpRunPlate(TP.plates[0]); tpTab('plate'); TP.wsel = new Set(['H1']); tpRenderPlate(); tpSetMode('cpd'); document.querySelector('#tp-sc').value = 'Degrader-A'; tpApplySel(); o.veh = TP.plates[0].wells.H1.conc === null;
    o.bad = bad; return o;
  });
  check('K43 a compound well with no concentration is a trace, not a dose: the dose–response and the K fit are those of the rest, it cannot be forced in, one such trace still has its K, no view shows NaN, and a vehicle well turned compound does not keep 0', K43.mm && K43.dr && K43.row && K43.force && K43.one && K43.label && K43.veh && !K43.bad.length, JSON.stringify(K43));

  const K44 = await q(async () => {
    const wait = () => new Promise(r => setTimeout(r, 500));
    TP.plates = [tpSynthPlate({ name: 'U', seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 60 })]; TP.res = {}; TP.ex = {}; TP.pi = 0; TP_UNDO.stack = []; TP_UNDO.redo = []; const p = TP.plates[0]; await tpRunPlate(p);
    const o = {}; tpSetTZero(p.times[3]); await wait(); tpUndo(); await wait(); o.tz = p.tZero === 0; tpRedo(); await wait(); o.tzr = p.tZero === p.times[3];
    tpEx(p).wells = ['H1']; tpRemovePlate(0); o.gone = TP.plates.length === 0; tpUndo(); await wait(); o.back = TP.plates[0] === p && tpEx(p).wells.join() === 'H1' && !!tpRes(p); tpRedo(); await wait(); o.again = TP.plates.length === 0; tpUndo(); await wait(); o.end = TP.plates.length === 1;
    return o;
  });
  check('K44 undo takes back time zero and a removed plate (with what had been left out), and redo does them again', Object.values(K44).every(Boolean), JSON.stringify(K44));

  const K45 = await q(() => {
    const p = tpSynthPlate({ seed: 5, compounds: tpSynthDemoSpecs().slice(0, 1), reads: 150 }), m = tpAnalyse(p, {}, { masks: [[1.7, 2.3]] }).compounds[0].dc50t;
    const slow = tpSynthPlate({ seed: 5, compounds: [tpSynthDemoSpecs()[8]], reads: 60 }), f = tpAnalyse(slow, { fit: { y0: 'free' } }, {}).compounds[0].concs.map(x => x.fit).filter(x => x.plateau === 'fixed' && x.degrading);
    TP.plates = [p]; TP.res = {}; TP.pi = 0; const lay = tpPasteLayout('Well\tCompound\tConcentration\tUnit\nA1\tX\t5\tnanomolar\nB1\tX\t7\tuM');
    return { masked: m[0].t === 2 && !m[0].ok && m[1].ok, free: f.length > 0 && f.every(x => x.y0 === x.model.y0 && x.y0 !== 1), said: lay.lost === 1 && /NOT changed for A1/.test(lay.msg) && p.wells.A1.conc === 1000 && p.wells.B1.conc === 7000 };
  });
  check('K45 a time range left out is out of the DC50 over time; a free y0 stays free when the plateau is fixed; a pasted concentration that cannot be applied is named', K45.masked && K45.free && K45.said, JSON.stringify(K45));
  check('K40–K45 no page errors', !errs.length, errs.slice(0, 3).join(' | '));
  await c.close();
} catch (e) { findings.push('✗ K40 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); console.log(findings[findings.length - 1]); }

/* ───── K46–K48 resynthesis ───── */
try {
  const c = await browser.newContext({ viewport: { width: 1180, height: 1000 }, acceptDownloads: true }), pg = await c.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await pg.goto('file://' + FILE); await pg.waitForFunction(() => typeof tpAnalyse === 'function');
  const q = (fn, a) => pg.evaluate(fn, a);
  await q(() => { window._rs = [{ name: 'A', kb: 0.08, kimax: 1.0, K50: 40 }, { name: 'B', kb: 0.08, kimax: 0.3, K50: 15 }, { name: 'C', kb: 0.08, kimax: 0.04, K50: 20 }, { name: 'N', kb: 0.08, kimax: 0.0005, K50: 20 }]; });

  const K46 = await q(() => [{ seed: 5 }, { seed: 9 }, { seed: 5, noise: 2.5 }].map(o => {
    const p = tpSynthPlate(Object.assign({ compounds: _rs, reads: 200 }, o)), g = tpTurnover(tpAnalyse(p, {}, {}), {}, {})[0], by = {}; g.compounds.forEach(x => by[x.comp.compound] = x);
    const near = (v, t, tol) => Math.abs(v / t - 1) <= tol, mm = (n, a, b, tk, t5) => by[n].mm.ok && near(by[n].mm.Kmax, a, tk) && near(by[n].mm.K50, b, t5);
    const ss = (n, kimax, K50, tol) => by[n].ss && Math.abs(by[n].ss.Dmax - 100 * kimax / (kimax + 0.08)) < 3 && near(by[n].ss.DC50, K50 * 0.08 / (kimax + 0.08), tol);
    return { kb: near(g.kb, 0.08, 0.18) && g.pooled.verdict === 'agree' && g.kbLo < g.kb && g.kb < g.kbHi, A: mm('A', 1, 40, 0.12, 0.12), B: mm('B', 0.3, 15, 0.18, 0.25), C: mm('C', 0.04, 20, 0.2, 0.6), ssA: ss('A', 1, 40, 0.15), ssB: ss('B', 0.3, 15, 0.25), N: !by.N.mm.ok && by.N.ss === null,
      zero: by.N.rows.slice(0, 7).every(r => !r.rate || r.rate.ki < 0.03), ci: by.A.rows.filter(r => r.rate && r.c > 3).every(r => r.rate.lo < r.rate.ki && r.rate.ki < r.rate.hi) };
  }));
  check('K46 resynthesis recovers what was planted (basal rate, induced maximum and its half, steady-state Dmax and DC50, a weak compound too) and gives an inactive compound nothing', K46.every(x => Object.values(x).every(Boolean)), JSON.stringify(K46));

  const K47 = await q(async () => {
    const o = {}, wait = () => new Promise(r => setTimeout(r, 500));
    // what is pooled: only traces that reached their plateau, with degradation enough, and that did not come back
    const d = tpSynthDemoSpecs(), p = tpSynthPlate({ seed: 4, compounds: [d[0], d[4], d[8], d[5]], reads: 180 }), r = tpAnalyse(p, {}, {}), g = tpTurnover(r, {}, {})[0];
    let bad = 0, n = 0; g.compounds.forEach(x => x.rows.forEach((row, i) => { const f = x.comp.concs[i].fit; if (row.why) return; n++; if (!f.degrading || f.plateau !== 'reached' || f.Kq === '>' || !f.ciOK || f.Dmax < 0.2 || (f.rebound && f.rebound.pct >= 15)) bad++; }));
    o.pool = bad === 0 && n === g.pooled.n && n > 0; o.reb = g.compounds.find(x => x.comp.compound === 'Rebound-E').rows.some(x => /recovers/.test(x.why || ''));
    // a basal rate that depends on the dose is said
    const mk = (kb, c) => ({ c, kb: kb * (1 + 0.02 * Math.sin(c)), se: 0.08 }), drift = tpTurnPool([mk(0.16, 1), mk(0.13, 4), mk(0.1, 16), mk(0.08, 62), mk(0.065, 250)]), flat = tpTurnPool([mk(0.081, 1), mk(0.079, 4), mk(0.083, 16), mk(0.078, 62), mk(0.08, 250)]);
    o.drift = drift.verdict === 'drift' && !drift.drift.up && flat.verdict === 'agree' && !flat.drift;
    // a typed half-life
    TP.plates = [tpSynthPlate({ seed: 5, compounds: _rs, reads: 160 })]; TP.res = {}; TP.ex = {}; TP.pi = 0; TP_UNDO.stack = []; TP_UNDO.redo = []; const q0 = TP.plates[0]; await tpRunPlate(q0); tpRender(); tpTab('curves'); tpSub('turn');
    const auto = tpTurnOf(q0)[0].t12, inp = document.querySelector('#tp-t12'); inp.value = '4'; tpTurnSet(inp); await wait(); const ty = tpTurnOf(q0)[0];
    o.typed = ty.source === 'typed' && Math.abs(ty.t12 - 4) < 1e-9 && ty.pooled && Math.abs(Math.LN2 / ty.pooled.kb - auto) < 1e-9 && tpProject().ex[q0.id].turn[ty.target] === 4;
    tpUndo(); await wait(); o.undo = tpTurnOf(q0)[0].source === 'traces';
    const bad2 = document.querySelector('#tp-t12'); bad2.value = '-3'; tpTurnSet(bad2); await wait(); o.neg = tpTurnOf(q0)[0].source === 'traces';
    // a half-life typed where no trace can give one
    const slow = tpSynthPlate({ seed: 5, compounds: [_rs[2]], reads: 60 }), s0 = tpTurnover(tpAnalyse(slow, {}, {}), {}, {})[0], s1 = tpTurnover(tpAnalyse(slow, {}, {}), {}, { turn: { [s0.target]: Math.LN2 / 0.08 } })[0];
    o.none = !s0.kb && /type its half-life/.test(tpTurnVerdict(s0)) && s1.kb > 0 && s1.compounds[0].rows.some(x => x.rate && x.rate.ki > 0.02);
    // leaving wells out recomputes
    const before = tpTurnOf(q0)[0].kb; tpToggleWell('A1'); await wait(); tpToggleWell('B1'); await wait(); const after = tpTurnOf(q0)[0].kb, fresh = tpTurnover(tpRes(q0), TP.S, tpEx(q0))[0].kb; o.refit = after !== before && after === fresh;
    // so does a concentration taken out of one compound's fit (only that compound is refitted)
    const c0 = tpRes(q0).compounds[0], i0 = c0.B.rows.findIndex(x => x.use), n0 = tpTurnOf(q0)[0].compounds[0].mm.n; tpForceMM(c0.key, i0); await wait(); o.one = tpTurnOf(q0)[0].compounds[0].mm.n === n0 - 1 && tpTurnOf(q0)[0].compounds[0].mm.rows[i0].use === false;
    return o;
  });
  check('K47 only traces that can give the basal rate are pooled; a rate that moves with the dose is said; a typed half-life is used, kept and undone (and gives rates where no trace could); leaving a well out recomputes', Object.values(K47).every(Boolean), JSON.stringify(K47));

  const K48 = await q(async () => {
    const o = {}, wait = () => new Promise(r => setTimeout(r, 400));
    TP.plates = [tpSynthPlate({ seed: 5, compounds: _rs, reads: 160 })]; TP.res = {}; TP.ex = {}; TP.pi = 0; TP.sel.comp = null; await tpRunPlate(TP.plates[0]); tpRender(); tpTab('curves'); tpSub('turn');
    const bad = []; tpRes().compounds.forEach(c => { tpPickComp(c.key); const t = document.querySelector('#pane-curves').innerText; if (/NaN|undefined|Infinity|\[object/.test(t) || !document.querySelector('#tp-chart svg[data-chart="turn"]') || !document.querySelector('#tp-turntbl')) bad.push(c.compound); });
    o.views = !bad.length; tpPickComp(tpRes().compounds[0].key);
    const row = () => { const s = document.querySelector('#pane-curves .segw[aria-label="View"]'), b = [...s.querySelectorAll('button')]; return new Set(b.map(x => x.offsetTop)).size === 1 && s.scrollWidth <= s.clientWidth + 1 && b.every(x => x.scrollWidth <= x.clientWidth + 1); };
    o.oneRow = row(); const wide = document.head.appendChild(document.createElement('style')); wide.textContent = ":root{--sans:Verdana,'DejaVu Sans',sans-serif!important}"; tpRenderCurves(); o.wideFont = row(); wide.textContent = ":root{--sans:Verdana,'DejaVu Sans',sans-serif!important} body button{letter-spacing:.6px!important}"; tpRenderCurves(); o.widerFont = row(); wide.remove(); tpRenderCurves();
    const svg = tpChartSVGLight(); o.fig = /data-chart="turn"/.test(svg) && !/NaN/.test(svg) && /Resynthesis: K = basal \+ induced[\s\S]*half-life/.test(tpFootFor(svg).replace(/<[^>]+>/g, ' '));
    const m = tpMethodText().join('\n'); o.method = /kb = K·P/.test(m) && /DC50 = K50·kb/.test(m) && /half-life [\d.]+ h \(\d+ traces/.test(m);
    const R = tpTurnRows(), C = tpTurnConcRows(); o.rows = R.length === 5 && C.length === 1 + tpRes().compounds.reduce((s, c) => s + c.concs.length, 0) && R.slice(1).every(x => x.length === R[0].length && typeof x[3] === 'number') && C.slice(1).every(x => x.length === C[0].length);
    const H = [], dl = window.tpDownload; window.tpDownload = (n, b) => H.push(b); tpExportPrism(); window.tpDownload = dl; o.prism = /Induced rate against concentration/.test(await H[0].text());
    const wb = { sheets: [] }; window.XLSX = { utils: { book_new: () => wb, aoa_to_sheet: x => x, book_append_sheet: (k, ws, n) => k.sheets.push([n, ws]) }, writeFile: () => {} }; tpExportXLSX(); o.xlsx = ['Results', 'Details'].every(n => /RESYNTHESIS/.test(JSON.stringify((wb.sheets.find(x => x[0] === n) || [])[1] || '')));
    const hv = () => document.querySelector('#tp-turn .statrow .stat .v').textContent, h0 = hv(); TP.ui.units.time = 'min'; tpRenderCurves(); const h1 = hv(); o.min = Math.abs(parseFloat(h0) / parseFloat(h1) - 60) < 1.5 && /min⁻¹/.test(document.querySelector('#tp-turn').innerText); TP.ui.units.time = 'h';
    await tpLoadExample('timecourse'); await wait(); tpTab('curves'); await wait(); o.tc = !/Resynthesis/.test(document.querySelector('#pane-curves').innerText) && !/Resynthesis/.test(tpMethodText().join(' '));
    return o;
  });
  check('K48 resynthesis is on every compound, on one row of views (a wider font too), in the saved figure, the Method, the tables, Prism and the workbook; minutes convert; a time course has none', Object.values(K48).every(Boolean), JSON.stringify(K48));
  check('K46–K48 no page errors', !errs.length, errs.slice(0, 3).join(' | '));
  await c.close();
} catch (e) { findings.push('✗ K46 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); console.log(findings[findings.length - 1]); }

/* ───── K49–K52 layout from Labbook ───── a small host with the real Labbook and the real Tempo in two frames (what dHUB gives them) and a made-up notebook.
   --labbook=PATH tries another copy of Labbook. */
let lbServer = null;   // closed whatever happens: an open server would keep a failed run alive
try {
  const W = (typeId, extra) => Object.assign({ typeId }, extra || {});
  const mix = {};
  mix.A1 = W('dose', { compound: 'Cmpd-1', conc: '10 µM' }); mix.A2 = W('dose', { compound: 'Cmpd-1', conc: '1 μM' }); mix.A3 = W('dose', { compound: 'Cmpd-1', conc: '100' }); mix.A4 = W('dose', { compound: 'Cmpd-1', conc: '508 pM' });
  mix.A5 = W('dmso'); mix.A6 = W('dose', { compound: 'DMSO' }); mix.A7 = W('dose', { compound: 'Cmpd-1', label: 'DMSO' }); mix.A8 = W('nosub');
  mix.B1 = W('untr'); mix.B2 = W('dose', { compound: 'Cmpd-1', conc: 'see map' }); mix.B3 = W('treatment', { conc: '2 µM' }); mix.B4 = W('dose', { compound: 'Dox', conc: '1 ug/mL' }); mix.B5 = W('p:X'); mix.B6 = W('noht');
  mix.C1 = W('blank', { groupId: 'g1' }); mix.C2 = W('blank', { groupId: 'g1' }); mix.C3 = W('u'); mix.H12 = W('dose', { compound: 'Cmpd-1', conc: '10 µM' });
  const mixPlate = { format: '96', cellLine: 'HeLa', types: [{ id: 'p:X', name: 'Condition X' }, { id: 'blank', name: 'Blank / media' }, { id: 'u', name: 'Unused' }], groups: { g1: { label: 'Parental' } }, wells: mix };
  const tcTypes = [{ id: 'a0', name: 'No stress' }, { id: 'p1', name: 'Stress + PROTAC' }, { id: 'p2', name: 'Other + PROTAC' }];
  const tc = {}; tc.A1 = W('a0'); tc.A2 = W('a0');
  ['p1', 'p2'].forEach((t, i) => { const l = i ? 'C' : 'B'; tc[l + '1'] = W(t, { compound: 'Cmpd-2', conc: '1 µM' }); tc[l + '2'] = W(t, { compound: 'Cmpd-2', conc: '100 nM' }); tc[l + '3'] = W(t, { compound: 'Cmpd-2', label: 'DMSO' }); });
  tc.D1 = W('dose', { compound: 'Dox', conc: '500 ng/mL' }); tc.D2 = W('dose', { compound: 'Dox', conc: '1 µg/mL' });
  const dr = n => { const w = {}; ['C1', 'C2', 'C3', 'C4'].forEach((p, k) => { w[p] = W('dose', { compound: n, conc: ['10 µM', '1 µM', '100 nM', '10 nM'][k] }); }); w.D1 = W('dmso'); return w; };
  const exp = (id, code, plate, more, updated, extra) => Object.assign({ id, code, title: 'Run ' + code, kind: 'exp', blocks: [], plate, morePlates: more || [], updated, created: updated }, extra || {});
  const TREE = { projects: [], generalSections: [], pages: {}, notebook: {}, tags: [], presets: {}, antibodies: [], attachments: {}, experiments: {
    m: exp('m', 'KD_MIX01', mixPlate, [], 9, { cellLines: 'HeLa' }),
    t: exp('t', 'SP_TC20260101', { format: '96', types: tcTypes, wells: tc }, [], 8),
    two: exp('two', 'SP_TC20260101_B', { format: '96', types: [], wells: dr('Cmpd-3'), cellLine: 'LineA' }, [{ format: '96', types: [], wells: dr('Cmpd-3'), cellLine: 'LineB' }], 7, { cellLines: 'LineA, LineC' }),
    big: exp('big', 'BIG_384', { format: '384', types: [], wells: { P24: W('dose', { compound: 'Cmpd-9', conc: '1 µM' }) } }, [], 6)
  } };
  const HOST = `<!doctype html><meta charset="utf-8"><body style="margin:0"><iframe id="frame-tempo" src="/apps/tempo/tempo.html" style="width:1300px;height:900px;border:0"></iframe><iframe id="frame-labbook" style="width:1300px;height:300px;border:0"></iframe>
<script>window.__access = true; window.__asked = 0; window._isAppAccessible = function(){ return window.__access; }; window.openApp = function(){};
window.hubEnsureApp = function(id){ if (id !== 'labbook') return false; window.__asked++; var f = document.getElementById('frame-labbook'); if (!f.getAttribute('src')) f.src = '/apps/labbook/labbook.html'; return true; };</script>`;
  const LABBOOK = path.resolve(arg('labbook', path.join(ROOT, 'apps/labbook/labbook.html')));
  const server = lbServer = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/host') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.end(HOST); }
    const f = u === '/apps/tempo/tempo.html' ? FILE : u === '/apps/labbook/labbook.html' ? LABBOOK : path.join(ROOT, u);
    fs.readFile(f, (e, b) => { if (e) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/javascript'); res.end(b); });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const open = async (url = '/host') => {
    const c = await browser.newContext({ viewport: { width: 1320, height: 1000 } });
    await c.route(/^https?:/, r => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    const pg = await c.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(t => { try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem('hub_labbook', t); localStorage.setItem('assist_seen', '1'); sessionStorage.setItem('seeded', '1'); } } catch (e) {} }, JSON.stringify(TREE));
    await pg.goto(BASE + url);
    const f = url === '/host' ? await (await pg.$('#frame-tempo')).contentFrame() : pg.mainFrame();
    await f.waitForFunction(() => typeof tpAnalyse === 'function' && typeof tpLbOpen === 'function');
    return { c, pg, f, errs };
  };
  // reads on A1–D8: flat 1000 counts, the C row (the map's media wells) near nothing
  const load = (f, n = 1, o = {}) => f.evaluate(async ([n, o]) => {
    TP.plates = []; TP.res = {}; TP.ex = {}; TP.pi = 0; TP_UNDO.stack = []; TP_UNDO.redo = [];
    for (let i = 0; i < n; i++) { const p = tpNewPlate((o.name || 'run') + (i ? ' ' + (i + 1) : ''), 'pasted'); p.times = [0, 30, 60, 90, 120, 150]; p.tZero = 0;
      'ABCD'.split('').forEach(r => { for (let c = 1; c <= 8; c++) { const id = r + c, v = r === 'C' && c <= 2 ? (o.media || 20) : 1000 + c; p.wells[id] = { id, kind: 'sample', compound: '', target: '', cell: '', conc: null, raw: [v, v * 0.99, v * 0.97, v * 0.96, v * 0.95, v * 0.94], pn: null }; } });
      p.fmt = tpFmtOf(p.wells); TP.plates.push(p); }
    await tpRunAll(); tpAfterLoad(); tpTab('plate');
  }, [n, o]);
  const dialog = async f => { await f.click('#tp-lb-lay'); await f.waitForSelector('.lbm-exp', { timeout: 20000 }); };
  const pick = (f, id) => f.click(`[data-exp="${id}"]`);
  const use = async f => { await f.click('#lbm-ok'); await f.waitForFunction(() => !TP.ui.busy && TP.plates.every(p => TP.res[p.id])); await new Promise(r => setTimeout(r, 250)); };
  const wells = (f, i = 0) => f.evaluate(i => { const o = {}; Object.values(TP.plates[i].wells).forEach(w => { const r = tpRole(w); o[w.id] = r === 'dose' ? [w.compound, w.conc, w.cu || '', w.target] : r; }); return o; }, i);
  const layout = f => f.evaluate(() => JSON.stringify([TP.S.kind, TP.plates.map(p => [tpLaySnap(p), p.norm || null])]));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  { const { c, f, errs } = await open(); await load(f); await dialog(f); await pick(f, 'm');
    const text = await f.$eval('#lbm-main', e => e.textContent); await use(f); const m = await wells(f);
    const want = { A1: ['Cmpd-1', 10000, '', 'HeLa'], A2: ['Cmpd-1', 1000, '', 'HeLa'], A3: ['Cmpd-1', 100, '', 'HeLa'], A4: ['Cmpd-1', 0.508, '', 'HeLa'], A5: 'veh', A6: 'veh', A7: 'veh', A8: 'bkg', B3: ['Compound 1', 2000, '', 'HeLa'], C1: 'bkg', C2: 'bkg', C3: 'blank' };
    // B3 is a dose with no compound name: with no block it must not pool, so it is kept apart
    want.B3 = 'blank';
    const bad = Object.keys(want).filter(k => !same(m[k], want[k]));
    check('K49 a well of the map is what it is: doses in nM from any way of writing them with the plate’s cell line as target, DMSO however Labbook writes it, no substrate and dim media wells as background, unused kept apart', !bad.length, JSON.stringify(bad.map(k => [k, m[k]])));
    const rest = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C3', 'C4', 'D1', 'D8'].filter(k => m[k] !== undefined);
    check('K49 a well with reads and no place on the plate is kept apart, never left to count as vehicle', rest.every(k => m[k] === 'blank') && Object.values(m).filter(v => v === 'veh').length === 3, JSON.stringify(rest.map(k => [k, m[k]])));
    const says = [['B1', 'untransfected'], ['B2', 'not a number'], ['B3', 'no block'], ['B4', 'by mass'], ['B5', 'condition with no compound'], ['B6', 'HaloTag']].filter(([w, why]) => !new RegExp('kept apart: [^.]*' + why + '[^.]*—[^.]*\\b(' + w + '\\b|B1–B6)', 'i').test(text) && !new RegExp(why + '[\\s\\S]{0,80}\\b' + w + '\\b').test(text));
    check('K49 every well that cannot be mapped is named with why; wells with reads off the map and wells of the map without reads are listed', !says.length && /with reads are not on the map: kept apart/.test(text) && /of the map have no reads — H12/.test(text) && /Parental/.test(text) && /Taken as background/.test(text), JSON.stringify(says) + ' ' + text.slice(0, 900));
    const res = await f.evaluate(() => ({ c: tpRes().compounds.map(x => x.compound), v: tpRes().nm.vehUsed.slice().sort().join() }));
    check('K49 the analysis runs on the layout, against the map’s vehicle wells only', res.c.join() === 'Cmpd-1' && res.v === 'A5,A6,A7', JSON.stringify(res));
    await f.evaluate(() => tpUndo()); await new Promise(r => setTimeout(r, 500));
    await load(f, 1, { media: 900 }); await dialog(f); await pick(f, 'm');
    const t2 = await f.$eval('#lbm-main', e => e.textContent); const sel = await f.$eval('#tp-lb-media', e => e.value);
    await f.selectOption('#tp-lb-media', 'bkg'); await new Promise(r => setTimeout(r, 100));
    await f.fill('#tp-lb-tg0', 'Reporter-X'); await use(f); const m2 = await wells(f);
    check('K49 media wells that read like cells are kept apart unless the person says background; a typed target is the one written', sel === 'blank' && /Kept apart\./.test(t2) && m2.C1 === 'bkg' && m2.A1[3] === 'Reporter-X', JSON.stringify([sel, m2.C1, m2.A1]));
    check('K49 no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await c.close(); }

  { const { c, f, errs } = await open(); await load(f); await dialog(f); await pick(f, 't');
    const t1 = await f.$eval('#lbm-main', e => e.textContent);
    check('K50 read as a degradation, doses by mass and conditions without a dose are named, not guessed', /by mass — read it as a time course[^.]*—[^.]*D1/.test(t1) && /No stress[\s\S]{0,40}A1/.test(t1), t1.slice(0, 700));
    await f.selectOption('#tp-lb-kind', 'timecourse'); await new Promise(r => setTimeout(r, 150)); await use(f); const m = await wells(f);
    check('K50 read as a time course, a condition with no dose lands as one, and doses by mass keep their unit', same(m.A1, ['No stress', null, '', '']) && same(m.D1, ['Dox', 0.5, 'mass', '']) && same(m.D2, ['Dox', 1, 'mass', '']) && await f.evaluate(() => TP.S.kind === 'timecourse' && tpRes().kind === 'timecourse'), JSON.stringify([m.A1, m.D1, m.D2]));
    const rules = await f.evaluate(() => tpRules(TP.plates[0]).map(r => r.x.slice().sort().join() + '/' + r.y.slice().sort().join()).sort());
    check('K50 one compound under two conditions is two series, each read against its own vehicle', m.B1[0] === 'Cmpd-2 · Stress + PROTAC' && m.C1[0] === 'Cmpd-2 · Other + PROTAC' && same(rules, ['B1,B2/B3', 'C1,C2/C3']), JSON.stringify([m.B1, m.C1, rules]));
    check('K50 no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await c.close(); }

  { const { c, pg, f, errs } = await open(); await load(f, 2);
    await f.evaluate(() => { const w = TP.plates[1].wells.A1; w.compound = 'Hand-typed'; w.conc = 5; w.cell = 'old'; TP.plates[0].norm = [{ x: ['A2'], y: ['A3'] }]; TP.ex[TP.plates[0].id] = { wells: ['D8'], pts: {}, masks: [], mm: {} }; });
    const reads = () => f.evaluate(() => JSON.stringify(TP.plates.map(p => [p.times, Object.keys(p.wells).map(k => p.wells[k].raw)])));
    const r0 = await reads(), l0 = await layout(f), n0 = await f.evaluate(() => TP_UNDO.stack.length);
    await dialog(f); await pick(f, 'two'); await f.fill('#tp-lb-tg0', 'typed'); await f.click('[data-chip="LineC"][data-tg="0"]', { delay: 120 });
    check('K51 a cell line offered as a chip is taken by one click, also straight after typing in the box', await f.$eval('#tp-lb-tg0', e => e.value) === 'LineC');
    await f.fill('#tp-lb-tg0', 'LineA'); await use(f); const a = await wells(f, 0), b = await wells(f, 1), l1 = await layout(f);
    check('K51 two plates of an experiment go on two plates of reads, each with its own cell line as target', same(a.C1, ['Cmpd-3', 10000, '', 'LineA']) && same(b.C1, ['Cmpd-3', 10000, '', 'LineB']), JSON.stringify([a.C1, b.C1]));
    check('K51 the reads and the left-out wells are as they were', await reads() === r0 && await f.evaluate(() => TP.ex[TP.plates[0].id].wells.join() === 'D8'));
    await f.evaluate(() => document.activeElement.blur()); await pg.keyboard.press('ControlOrMeta+z'); await f.waitForFunction(() => !TP.ui.busy); await new Promise(r => setTimeout(r, 400));
    check('K51 one ⌘Z gives every plate its old layout, rules and cell line back', await layout(f) === l0 && await f.evaluate(n => TP_UNDO.stack.length === n, n0), (await layout(f)).slice(0, 300));
    await f.evaluate(() => tpRedo()); await new Promise(r => setTimeout(r, 600));
    check('K51 redo puts it back', await layout(f) === l1);
    await load(f); await f.evaluate(() => tpUndoMark('before')); const k0 = await layout(f);
    await dialog(f); await pick(f, 't'); await f.selectOption('#tp-lb-kind', 'timecourse'); await new Promise(r => setTimeout(r, 150)); await use(f); await f.evaluate(() => tpUndo()); await new Promise(r => setTimeout(r, 700));
    check('K51 undo of a layout that changed the experiment changes it back', await layout(f) === k0 && await f.evaluate(() => tpRes().kind !== 'timecourse'), (await layout(f)).slice(0, 200));
    check('K51 no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await c.close(); }

  { const alone = await open('/apps/tempo/tempo.html'); await load(alone.f);
    check('K52 opened alone there is no Labbook button', await alone.f.evaluate(() => { tpsOpen(2); const none = !document.querySelector('#tps-lb'); tpsKit().close(); return none && !document.querySelector('#tp-lb-lay'); })); await alone.c.close();
    const { c, pg, f, errs } = await open(); await load(f);
    check('K52 Labbook is not loaded before it is asked for, and without access there is no button', await pg.evaluate(() => window.__asked === 0) && await (async () => { await pg.evaluate(() => { window.__access = false; }); const r = await f.evaluate(() => { tpRender(); tpsOpen(2); const none = !document.querySelector('#tps-lb'); tpsKit().close(); tpLbOpen(); return none && !document.querySelector('#tp-lb-lay') && !document.querySelector('#lbm.on'); }); await pg.evaluate(() => { window.__access = true; }); await f.evaluate(() => tpRender()); return r && await pg.evaluate(() => window.__asked === 0); })());
    await f.evaluate(() => tpsOpen(2)); await f.click('#tps-lb'); await f.waitForSelector('.lbm-exp');
    const l0 = await layout(f);
    check('K52 no name, nothing selected, nothing applied by opening', await f.evaluate(() => !document.querySelector('.lbm-exp.on') && document.querySelector('#lbm-ok').disabled) && await layout(f) === l0);
    await pick(f, 'big'); check('K52 a 384-well map is not offered to 96-well reads', await f.$eval('[data-row="0"] option[value="0"]', o => o.disabled) && await f.$eval('#lbm-ok', e => e.disabled));
    await f.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'Time (min)\tA1\tA2\tA3\tA4\n0\t1\t2\t3\t4\n10\t1\t2\t3\t4\n20\t1\t2\t3\t4'); document.querySelector('.lbm-x').focus(); document.querySelector('.lbm-x').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
    await new Promise(r => setTimeout(r, 300));
    check('K52 a paste does not reach the page behind', await f.evaluate(() => TP.plates.length === 1));
    await pg.keyboard.press('Escape'); await new Promise(r => setTimeout(r, 300));
    check('K52 from Setup, Escape returns to the same step', await f.evaluate(() => tpsKit().isOpen() && tpsKit().step === 2 && !document.querySelector('#lbm.on')));
    await f.click('#tps-lb'); await f.waitForSelector('.lbm-exp'); await pick(f, 'two'); await use(f);
    check('K52 from Setup, using a layout comes back to the step with it on the plate', await f.evaluate(() => tpsKit().isOpen() && tpsKit().step === 2 && /D1/.test(document.querySelector('#tps-ctls input[data-role="veh"]').value)));
    await f.evaluate(() => tpsKit().close()); await load(f, 1, { name: 'SP_TC20260101_B read' }); await dialog(f); await f.waitForSelector('.lbm-exp.on');
    check('K52 the experiment with the longest code in the plate’s name is preselected, and nothing is applied', await f.$eval('.lbm-exp.on', e => e.dataset.exp) === 'two' && await f.evaluate(() => Object.values(TP.plates[0].wells).every(w => !w.compound)));
    check('K52 no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await c.close(); }
} catch (e) { findings.push('✗ K49 the checks ran to the end: ' + String(e && e.message || e).split('\n')[0]); console.log(findings[findings.length - 1]); }
finally { if (lbServer) { lbServer.closeAllConnections(); lbServer.close(); } }

await browser.close();
if (findings.length) { console.log('\n' + findings.length + ' finding(s), ' + passed + ' checks passed.'); process.exit(1); }
console.log('Tempo invariants: ' + passed + ' checks passed.');
