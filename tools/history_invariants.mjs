// History invariants — an analysis is kept under its name, in every app that reads data and fits it (tools/historykit).
//
//   H1  nothing is kept while there is nothing to keep; an analysis with readings is kept by itself a moment after it appears
//   H2  the History tab lists it with its name, plate count and compounds; no second copy for the same analysis
//   H3  a change to the same analysis updates its entry; loading the same readings in a new session finds the entry
//   H4  Open puts the analysis back exactly (the app's own session / project, compared whole) and lands on Results
//   H5  rename sticks through the next save; pin puts the entry first; delete asks, then removes
//   H6  the copy of the kit in the app is the kit (tools/sync_historykit.py --check, run by static_checks)
//
//   H8  other readings put over the open analysis (a file, a paste, an example, a project) begin a new entry; the one that was open stays as kept;
//       a few corrected readings stay in the same entry; empty wells reading alike do not make two plates one
//   H9  Lumina: an analysis sent by Labbook never writes over the one on screen
//   H10 the analysis as a file (Export › Analysis file, History › Open file): same numbers back, a file of another app refused, NaN/Infinity/Set/Map kept
//   H7  Beacon: an entry written before the kit (snap, info, compounds …) is listed, opens, and is rewritten in the kit's shape when pinned
//
//   node tools/history_invariants.mjs [--app=lumina|tempo|beacon|bca]      exit 1 on any finding
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const only = (process.argv.find(a => a.startsWith('--app=')) || '').slice(6);
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { findings.push('✗ ' + name + (detail ? ' — ' + detail : '')); console.log('  ✗ ' + name + (detail ? ' — ' + detail : '')); } };

try { execSync('python3 tools/sync_historykit.py --check', { cwd: ROOT, stdio: 'pipe' }); check('H6 the kit copies are current', true); }
catch (e) { check('H6 the kit copies are current', false, String(e.stdout || e.message).trim()); }

const browser = await chromium.launch();

// What each app is asked to do: put an analysis on screen, say what is on screen, empty it, and name the History tab.
const APPS = {
  lumina: {
    file: 'apps/lumina/lumina.html', ready: () => typeof lmSession === 'function' && typeof lmHist !== 'undefined',
    load: () => { const sig = {}; 'ABCDEFGH'.split('').forEach((L, r) => { for (let c = 1; c <= 12; c++) sig[L + c] = Math.round(1e5 * (0.05 + 0.95 / (1 + Math.pow(10, (r - 3.5 + (c - 6) * 0.2))))); });
      lmLoadSession({ v: 1, assay: document.getElementById('assay-type').value, format: 96, layout: { grads: [], zones: [] }, plates: [{ signal: sig, file: 'HB20260504.xlsx', name: 'HB20260504' }], names: ['Compound A', 'Compound B'], ctrl: [], zero: [], excluded: [], settings: [], units: { u: 'auto', log: false } }); return true; },
    what: () => JSON.stringify(lmSession()), clear: () => { lmLoadSession({ v: 1, format: 96, layout: { grads: [], zones: [] }, plates: [], names: [], ctrl: [], zero: [], excluded: [], settings: [] }); },
    edit: () => { state.names[0] = 'Compound Z'; lmAfterChange(); }, tab: () => document.querySelector('.tab.active').dataset.tab,
    hist: () => lmHist, entryName: 'LUM', entryRe: /^LUM\d{8}_\d{4}$/,
    typed: { set: () => { state.assayId = 'VIAB20261102_72h'; lmHist.touch(); }, name: 'VIAB20261102_72h', unset: () => { state.assayId = ''; lmHist.touch(); } }
  },
  tempo: {
    file: 'apps/tempo/tempo.html', ready: () => typeof tpLoadExample === 'function' && typeof tpHist !== 'undefined',
    load: async () => { await tpLoadExample(); return true; },
    what: () => JSON.stringify(tpProject().plates.map(p => [p.id, p.name, Object.keys(p.wells).length, p.times.length])), clear: async () => { TP.plates = []; TP.res = {}; TP.pi = 0; tpAfterLoad(); },
    edit: () => { TP.plates[0].name = 'Renamed plate'; tpRender(); }, tab: () => TP.ui.tab,
    hist: () => tpHist, entryName: 'TEM', entryRe: /^TEM\d{8}_\d{4}$/,
    typed: { set: () => { TP.plates[0].name = 'TC20261102'; TP.plates[0].idTyped = true; tpHist.touch(); }, name: 'TC20261102', unset: () => { TP.plates[0].idTyped = false; TP.plates[0].name = 'Example plate A'; tpHist.touch(); } }
  },
  beacon: {
    file: 'apps/beacon/beacon.html', ready: () => typeof bhist !== 'undefined' && typeof loadTestData === 'function',
    load: () => { loadTestData('gain'); bRename('My NanoBRET run'); return true; },
    what: () => JSON.stringify(JSON.parse(_bSnap(), (k, v) => k === '_bb' ? undefined : v)), clear: () => { bClearAll(); const ok = document.getElementById('bea-ask-ok'); if (ok) ok.click(); },
    edit: () => { state.series[0].name = 'Compound Z'; bAfterChange(); }, tab: () => activeTab,
    hist: () => bhist, entryName: 'My NanoBRET run'
  },
  bca: {
    file: 'apps/bca/bca.html', ready: () => typeof bcaHist !== 'undefined' && typeof loadTestData === 'function',
    load: () => { loadTestData(); return true; },
    what: () => JSON.stringify(bcaSession()), clear: () => { clearPlate(); },
    edit: () => { state.plateMap.sampleGroups[0].name = 'Zed'; renderSamplesTable(); }, tab: () => activeTab,
    hist: () => bcaHist, entryName: 'BCA · Demo data · ', prefix: true, land: 'standards'
  }
};

for (const [id, A] of Object.entries(APPS)) {
  if (only && only !== id) continue;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(/^https?:/, r => r.abort());
  await page.goto('file://' + path.join(ROOT, A.file));
  await page.waitForFunction(A.ready, null, { timeout: 15000 });
  const recs = () => page.evaluate(id => new Promise(res => { const rq = indexedDB.open(id + '_history'); rq.onsuccess = () => { const g = rq.result.transaction('runs').objectStore('runs').getAll(); g.onsuccess = () => res(g.result.map(r => ({ id: r.id, name: r.name, named: r.named, pinned: r.pinned, bits: r.bits, chips: r.chips }))); }; rq.onerror = () => res(null); }), id);
  const settle = () => page.waitForTimeout(1900);

  await settle();
  check(id + ' H1 nothing on screen, nothing kept', (await recs()).length === 0);
  await page.evaluate(A.load); await settle();
  let r = await recs();
  check(id + ' H1 the analysis is kept by itself', r.length === 1, JSON.stringify(r));
  check(id + (A.entryRe ? ' H1 an analysis nobody named is called <APP><date>_<time>' : ' H1 named after the plate'), r[0] && (A.entryRe ? A.entryRe.test(r[0].name) : A.prefix ? r[0].name.indexOf(A.entryName) === 0 : r[0].name === A.entryName), r[0] && r[0].name);

  await page.evaluate(() => { const b = document.querySelector('.tab[data-tab="history"]'); b.click(); });
  await page.waitForTimeout(300);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.hk-row')].map(x => x.innerText.replace(/\s+/g, ' ')));
  check(id + ' H2 the tab lists it once', rows.length === 1 && rows[0].indexOf(r[0].name) >= 0 && /plate|sample/i.test(rows[0]), JSON.stringify(rows));
  check(id + ' H2 marked open now', /Open now/i.test(rows[0] || ''));

  await page.evaluate(A.edit); await settle();
  r = await recs();
  check(id + ' H3 an edit updates the entry, no second copy', r.length === 1, JSON.stringify(r.map(x => x.name)));

  // H8 an Assay ID typed names the entry (the same one), and taking it away brings the dated id back
  if (A.typed) {
    const was = r[0].name;
    await page.evaluate(A.typed.set); await settle(); r = await recs();
    check(id + ' H8 an Assay ID typed names the entry, no second copy', r.length === 1 && r[0].name === A.typed.name, JSON.stringify(r.map(x => x.name)));
    await page.evaluate(A.typed.unset); await settle(); r = await recs();
    check(id + ' H8 without it the dated id is back, the same one', r.length === 1 && r[0].name === was, JSON.stringify(r.map(x => x.name)));
  }
  // a new session with the same readings finds its entry
  await page.reload(); await page.waitForFunction(A.ready, null, { timeout: 15000 });
  await page.evaluate(A.clear); await settle();
  check(id + ' H1 emptying the screen keeps nothing new', (await recs()).length === 1);
  await page.evaluate(A.load); await settle();
  r = await recs();
  check(id + ' H3 the same readings in a new session find their entry', r.length === 1, JSON.stringify(r.map(x => x.name)));

  // H4 open
  const kept = await page.evaluate(A.what);
  await page.evaluate(A.clear); await settle();
  await page.evaluate(() => document.querySelector('.tab[data-tab="history"]').click()); await page.waitForTimeout(300);
  await page.evaluate(() => { const b = document.querySelector('.hk-row [data-a="open"]'); b.click(); });
  await page.waitForTimeout(1500);
  const after = await page.evaluate(A.what);
  check(id + ' H4 Open puts the analysis back exactly', after === kept, after.slice(0, 80));
  check(id + ' H4 …on Results', (await page.evaluate(A.tab)) === (A.land || 'results'), await page.evaluate(A.tab));
  await settle();
  check(id + ' H4 opening does not make a second entry', (await recs()).length === 1);

  // H5 rename, pin, delete
  await page.evaluate(() => document.querySelector('.tab[data-tab="history"]').click()); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.hk-row [data-a="ren"]').click()); await page.waitForTimeout(200);
  await page.fill('.hk-dlg input', 'My kept name'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  r = await recs();
  check(id + ' H5 rename is stored', r[0] && r[0].name === 'My kept name' && r[0].named, JSON.stringify(r[0]));
  await page.evaluate(A.edit); await settle();
  r = await recs();
  check(id + ' H5 a later save keeps the name a person gave it', r.length === 1 && r[0].name === 'My kept name', JSON.stringify(r.map(x => x.name)));
  await page.evaluate(() => document.querySelector('.tab[data-tab="history"]').click()); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.hk-row [data-a="pin"]').click()); await page.waitForTimeout(400);
  check(id + ' H5 pin is stored', (await recs())[0].pinned === true);
  await page.evaluate(() => document.querySelector('.hk-row [data-a="del"]').click()); await page.waitForTimeout(200);
  check(id + ' H5 delete asks first', (await recs()).length === 1 && !!(await page.$('.hk-dlg')));
  await page.evaluate(() => document.querySelector('.hk-dlg [data-x="1"]').click()); await page.waitForTimeout(500);
  check(id + ' H5 delete removes it', (await recs()).length === 0);
  if (id === 'beacon') {
    // H7 an entry from before the kit
    await page.evaluate(A.load); await settle();
    const legacy = await page.evaluate(() => { const comps = state.series.map(s => s.name); return { id: 'legacy1', name: 'Old run', assay: state.assayMode, info: { target: 'BRD4' }, snap: _bSnap(), created: 1700000000000, updated: 1700000000000, pinned: false, plates: state.plates.length, read: bReadyPlates().length, wells: 10, fmt: state.plates.map(() => 96), compounds: comps, files: ['old.xlsx'] }; });
    await page.evaluate(() => new Promise(res => { const rq = indexedDB.open('beacon_history'); rq.onsuccess = () => { const t = rq.result.transaction('runs', 'readwrite'); t.objectStore('runs').clear(); t.oncomplete = () => res(); }; }));
    await page.evaluate(l => new Promise(res => { const rq = indexedDB.open('beacon_history'); rq.onsuccess = () => { const t = rq.result.transaction('runs', 'readwrite'); t.objectStore('runs').put(l); t.oncomplete = () => res(); }; }), legacy);
    await page.evaluate(A.clear); await page.waitForTimeout(300);
    await page.reload(); await page.waitForFunction(A.ready, null, { timeout: 15000 }); await settle();
    await page.evaluate(() => document.querySelector('.tab[data-tab="history"]').click()); await page.waitForTimeout(300);
    const lrows = await page.evaluate(() => [...document.querySelectorAll('.hk-row')].map(x => x.innerText.replace(/\s+/g, ' ')));
    check(id + ' H7 an entry from before the kit is listed with its facts', lrows.length === 1 && /Old run/.test(lrows[0]) && /BRD4/.test(lrows[0]) && /old\.xlsx/.test(lrows[0]), JSON.stringify(lrows));
    await page.evaluate(() => document.querySelector('.hk-row [data-a="open"]').click()); await page.waitForTimeout(1500);
    const op = await page.evaluate(() => ({ plates: state.plates.length, ser: state.series.map(s => s.name), name: state.name, tab: activeTab, n: bhist.list.length }));
    check(id + ' H7 …opens with its plates, compounds and name', op.plates === legacy.plates && op.ser.join() === legacy.compounds.join() && op.name === 'Old run' && op.tab === 'results', JSON.stringify(op));
    await settle();
    check(id + ' H7 …and opening it adds no second entry', (await recs()).length === 1);
    await page.evaluate(() => document.querySelector('.tab[data-tab="history"]').click()); await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector('.hk-row [data-a="pin"]').click()); await page.waitForTimeout(500);
    const lr = (await recs())[0];
    check(id + ' H7 pinning rewrites it in the kit\'s shape, same id', lr && lr.id === 'legacy1' && lr.pinned === true && Array.isArray(lr.chips) && lr.chips.length === legacy.compounds.length, JSON.stringify(lr));
  }
  // H10 the analysis as a file: written from the screen, opened again as a new entry exactly as it was; a file of another app or a stray .json is refused;
  // NaN, Infinity, Sets and Maps survive the trip
  {
    const HK = { lumina: 'lmHist', tempo: 'tpHist', beacon: 'bhist', bca: 'bcaHist' }[id], APPN = { lumina: 'Lumina', tempo: 'Tempo', beacon: 'Beacon', bca: 'BCA' }[id];
    const call = (fn, arg) => page.evaluate(([k, f, a]) => (0, eval)(k)[f](a), [HK, fn, arg]);
    await page.evaluate(A.load); await settle();
    const before = await page.evaluate(A.what);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), call('exportFile')]).catch(() => [null]);
    const text = dl ? fs.readFileSync(await dl.path(), 'utf8') : '';
    let doc = null; try { doc = JSON.parse(text); } catch (e) {}
    check(id + ' H10 Analysis file writes <name>.' + id + '.json', !!dl && new RegExp('\\.' + id + '\\.json$').test(dl.suggestedFilename()), dl && dl.suggestedFilename());
    check(id + ' H10 the file says what it is, which app, and carries the analysis', !!doc && doc.dhub === 'dhub-analysis' && doc.app === APPN && doc.data && typeof doc.data === 'object' && !!doc.name, doc && Object.keys(doc).join());
    await page.evaluate(A.clear); await settle();
    const ok = await page.evaluate(([k, t]) => (0, eval)(k).importText(t, 'x.json'), [HK, text]); await page.waitForTimeout(1800);
    const after = await page.evaluate(A.what);
    check(id + ' H10 opening the file puts the analysis back exactly', ok === true && after === before, after.slice(0, 80));
    check(id + ' H10 …as an entry of History under the name it had', await page.evaluate(([k, n]) => (0, eval)(k).list.some(r => r.name.indexOf(n) === 0), [HK, doc && doc.name]), doc && doc.name);
    const n1 = await page.evaluate(k => (0, eval)(k).list.length, HK); await page.evaluate(([k, t]) => (0, eval)(k).importText(t, 'x.json'), [HK, text]); await page.waitForTimeout(800);
    check(id + ' H10 the same file again opens the entry it already is, no second copy', (await page.evaluate(k => (0, eval)(k).list.length, HK)) === n1, n1);
    const bad = await page.evaluate(([k, t]) => { const d = JSON.parse(t); d.app = 'Somebody else'; return (0, eval)(k).importText(JSON.stringify(d), 'y.json'); }, [HK, text]);
    check(id + ' H10 a file of another app is refused', bad === false);
    const junk = await page.evaluate(k => (0, eval)(k).importText('{"hello":1}', 'z.json'), HK);
    check(id + ' H10 a .json that is not an analysis is refused', junk === false);
    const odd = await page.evaluate(([k, t]) => { const d = JSON.parse(t); d.name = 'Odd numbers'; d.data.__t = { n: { $num: 'NaN' }, i: [{ $num: 'Infinity' }, { $num: '-Infinity' }], s: { $set: [1, 2] }, m: { $map: [['k', 2]] } };
      const H = (0, eval)(k); return H.importText(JSON.stringify(d), 'odd.json').then(() => { const r = H.list.find(x => x.name === 'Odd numbers'), q = r && r.data.__t; return !!q && Number.isNaN(q.n) && q.i[0] === Infinity && q.i[1] === -Infinity && q.s instanceof Set && q.s.has(2) && q.m instanceof Map && q.m.get('k') === 2; }); }, [HK, text]);
    check(id + ' H10 NaN, Infinity, a Set and a Map come back as they were written', odd === true);
    check(id + ' H10 no page errors while doing it', errs.length === 0, errs.join(' | '));
  }
  check(id + ' no page errors', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
/* H8 other readings are another analysis · H9 Lumina keeps the one on screen when Labbook sends another */
// Each way of putting other readings over the open analysis: `other` is a real path of the app, `fix` corrects a few readings of the same plate, `back` undoes `other`.
const grid = (k, blanks) => Array.from({ length: 8 }, (_, r) => Array.from({ length: 12 }, (_, c) => blanks && c >= 4 ? '0' : (k + r * 13 + c * 7 + 1)).join('\t')).join('\n');
const REPLACE = {
  lumina: {
    other: () => { loadLuminaTestData(); lmHist.touch(); },
    fix: () => { Object.keys(state.plates[0].signal).slice(0, 5).forEach(k => state.plates[0].signal[k] += 1); lmAfterChange(); },
    paste: g => { LM_SEL = new Set(); lsClearAll(true); lmHist.release(); lmPasteReadings(g); }, over: g => { LM_SEL = new Set(); state.plate = 0; lmPasteReadings(g); lmHist.touch(); }
  },
  tempo: {
    other: async () => { await tpLoadProject({ schema: 'tempo/project/1', S: TP.S, plates: [tpSynthPlate({ name: 'Other', seed: 77, reads: 60 })] }); },
    fix: () => { const w = Object.values(TP.plates[0].wells).slice(0, 5); w.forEach(x => x.raw[3] += 1); tpHist.touch(); }
  },
  beacon: {
    other: () => { loadTestData('displacement'); },
    fix: () => { const d = state.plates[0].donor; Object.keys(d).slice(0, 5).forEach(k => d[k] += 1); bAfterChange(); }
  },
  bca: {
    other: () => { switchTab('import'); for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) pasteGridCell(r, c).value = (0.9 + r * 0.011 + c * 0.0013).toFixed(4); commitPasteGrid(); bcaHist.touch(); },
    fix: () => { state.plate[0].vals[0] += 0.01; state.plate[1].vals[1] += 0.01; bcaHist.touch(); },
    paste: g => { switchTab('import'); const rows = g.split('\n').map(l => l.split('\t')); for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) pasteGridCell(r, c).value = rows[r][c]; commitPasteGrid(); bcaHist.touch(); }
  }
};
for (const [id, R] of Object.entries(REPLACE)) {
  if (only && only !== id) continue;
  const A = APPS[id], ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message)); await page.route(/^https?:/, r => r.abort());
  await page.goto('file://' + path.join(ROOT, A.file)); await page.waitForFunction(A.ready, null, { timeout: 15000 });
  const recs = () => page.evaluate(id => new Promise(res => { const rq = indexedDB.open(id + '_history'); rq.onsuccess = () => { const g = rq.result.transaction('runs').objectStore('runs').getAll(); g.onsuccess = () => res(g.result.map(r => ({ id: r.id, data: JSON.stringify(r.data, (k, v) => k === 'saved' ? undefined : v) }))); }; }), id);   // (Tempo's project stamps the moment it was written)
  const settle = () => page.waitForTimeout(1900);
  await settle(); await page.evaluate(A.load); await settle();
  await page.evaluate(R.fix); await settle();
  const first = await recs();
  check(id + ' H8 a few readings corrected: still the same entry', first.length === 1, String(first.length));
  await page.evaluate(R.other); await settle();
  let now = await recs(); const kept = now.find(r => r.id === (first[0] || {}).id);
  check(id + ' H8 other readings over the open analysis begin a new entry and leave the one that was open exactly as kept', now.length === 2 && !!kept && kept.data === first[0].data, JSON.stringify([now.length, !!kept, kept && kept.data === first[0].data]));
  if (R.paste) {
    // two different plates that share most of their wells as empty ones: the zeros do not make them one plate
    await page.evaluate(R.paste, grid(100, true)); await settle(); const n0 = (await recs()).length, before = await recs();
    await page.evaluate(R.over || R.paste, grid(5000, true)); await settle(); now = await recs();
    check(id + ' H8 empty wells reading the same do not make two plates one', now.length === n0 + 1 && before.every(b => now.some(r => r.id === b.id && r.data === b.data)), JSON.stringify([n0, now.length]));
  }
  if (id === 'lumina') {
    await page.evaluate(() => { state.assayId = 'ONSCREEN'; lmHist.touch(); }); await settle(); const before = await recs();
    // sent back by Labbook: the same readings with another name for a compound, so only release() keeps the one on screen
    await page.evaluate(() => { const s = lmSession(); s.assayId = 'FROMLB'; s.layout = JSON.parse(JSON.stringify(s.layout)); s.layout.zones = [['A1', 'A2', 'A3', 'A4']]; lmOpenFromLabbook({ session: s }); }); await settle(); now = await recs();
    check(id + ' H9 an analysis sent by Labbook never writes over the one on screen', now.length === before.length + 1 && before.every(b => now.some(r => r.id === b.id && r.data === b.data)), JSON.stringify([before.length, now.length]));
    const nb = await page.evaluate(() => { try { if (lsK) lsK.hide(); lsK = null; lsClearAll(true); return true; } catch (e) { return e.message; } });
    check(id + ' H9 New analysis clears even when Setup was never opened', nb === true, String(nb));
  }
  check(id + ' H8 no page errors', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
await browser.close();
console.log(findings.length ? '\n' + findings.length + ' finding(s), ' + passed + ' passed' : 'History invariants: ' + passed + ' checks passed');
process.exit(findings.length ? 1 : 0);
