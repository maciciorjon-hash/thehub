// Freezer (Iceberg) invariants — the inventory is a record of real vials; nothing here may lose or bend one.
//
//   F1  nothing lost        an inventory saved by the old app loads and saves back with every vial identical
//   F2  Firebase shapes     a storage with no racks, a rack with no boxes, a box with no vials, a rack list that came
//                           back as an object: all render and are normalised, nothing throws
//   F3  stable colours      a line's colour is a function of its name — the same in any order and after a reload;
//                           "HCT116, X" and "HCT116 Y" share a family hue; a plasmid is not coloured like a cell line
//   F4  find anywhere       words in any order, across every storage; a result opens its box with the well ringed
//   F5  move and discard    moving vials to another box keeps every record, writes the move in both boxes' history;
//                           dragging inside a box moves one vial; discarding a selection logs each one
//   F6  fill a selection    selecting empty wells and filling them fills exactly those wells
//   F7  thaw is history     thawing from the Hub (the shell's _hubThawGo) decrements the vial and logs it in the box
//   F8  views are local     changing the view, the box view, the search or the space filter does not save (or sync)
//                           the inventory
//   F9  backed up first     the inventory as it was is put aside in IndexedDB before this version saves
//   F10 one sheet           the printed box map is ONE A4 page for any box (5x5 … 13x13, 3 or 40 lines, no notes or twelve,
//                           empty, dark theme), carries every vial's label, and uses its own light tones, not the theme's
//   F11 tiles, not marbles  the live box draws rounded tiles (never circles), a filled one in its line's tone with its name and
//                           passage, a free one dashed and naming its position; small tiles (phone, wide box) drop the text
//   F12 the printed freezer the storage print holds every vial's position in its index (A to Z) and every box's map with
//                           its names, on as many A4 pages as that takes — nothing cut, nothing clipped — for 0 … 60 boxes
//                           of any size; the page has one Print and one add-box button per place, not two
//   F13 export reads back   the .xlsx export (Overview + one table per storage) imports into an empty freezer with every
//                           vial, kind, box size and position intact, and the Overview sheet is not mistaken for vials
//   F14 one position, one   a vial typed, moved, bulk-pasted or imported onto a position that holds another vial never replaces it;
//       vial               the add dialog offers a free position; a comma inside a tab-separated name is the name; an import
//                          writes nothing outside a box, grows a box it created, sends a custom storage's sheet to that
//                          storage, reads a spreadsheet date, and leaves the inventory as it was when it fails half way
//   F15 add many at once    a position field reads a run (G1-G5, G1-5, G8-H2), a list or a start; a run is exactly the run and sets how many,
//                           a start plus a number skips what is taken and never wraps to the front, and the line under the form is what
//                           Save writes; a run onto occupied positions or outside the box is refused naming it; the Hub's two calls
//                           (planVialsFor, addVialsToBox) write all the vials in one save and never replace a vial
//
//   node tools/iceberg_invariants.mjs [--only=F1,F4] [--file=apps/iceberg/iceberg.html]      exit 1 on any finding
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const FILE = path.resolve(ROOT, arg('file', 'apps/iceberg/iceberg.html'));
const only = arg('only', '');
const run = id => !only || only.split(',').includes(id);
const findings = []; let passed = 0;
const bad = (inv, msg) => findings.push(`✗ ${inv} — ${msg}`);
const ok = () => { passed++; };
async function guard(inv, fn) { try { await fn(); } catch (e) { bad(inv, 'threw: ' + String(e && e.message || e).split('\n')[0]); } }

const OLD = {   // what the app before the rework wrote: view/search inside the state, logs without a kind
  v: 1, updated: 1759000000000, view: 'table', boxView: 'group', search: 'hek',
  cellLineColors: {},
  storages: {
    minus80: { label: '−80°C', racks: [{ id: 'r1', name: 'Shelf 1', boxes: [
      { id: 'b1', name: 'Box A', rows: 9, cols: 9, vials: {
        A1: { cellLine: 'HCT116, DCAF15 KO #15', passage: 'P12', freezeDate: '2026-01-02', freezeMedia: 'FBS 10% DMSO', cultureMedia: 'McCoy', frozenBy: 'JM', vialCount: 2, notes: 'n1' },
        A2: { kind: 'plasmid', label: 'pJM07', conc: '1 µg/µL', freezeDate: '2026-02-03', frozenBy: 'JM', notes: '' },
        C4: { cellLine: 'HEK293 FT', passage: '', freezeDate: '', freezeMedia: '', cultureMedia: '', frozenBy: '', vialCount: 1, notes: '' } },
        log: [{ pos: 'B2', vial: { cellLine: 'A549' }, ts: 1758000000000, reason: 'used up' }] },
      { id: 'b2', name: 'Box B', rows: 8, cols: 12, vials: {} }] }] },
    n2: { label: 'Liquid N₂', racks: [{ id: 'r2', name: 'Tank', boxes: [
      { id: 'b3', name: 'Box C', rows: 10, cols: 10, vials: { B4: { cellLine: 'HCT116 DCAF15 KO #15', passage: 'P13', freezeDate: '2026-03-04', vialCount: 1 } } }] }] }
  }
};

const browser = await chromium.launch();
async function open(state, opts) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); page.errs = [];
  page.on('pageerror', e => page.errs.push(e.message));
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(([st, o]) => { try { if (st) localStorage.setItem('cryo_state_v1', JSON.stringify(st)); if (o && o.flag) localStorage.setItem('cryo_prerework', '1'); } catch (e) {} }, [state, opts || {}]);
  await page.goto('file://' + FILE); await page.waitForTimeout(700);
  return page;
}
const strip = st => { const c = JSON.parse(JSON.stringify(st)); delete c.updated; delete c.view; delete c.boxView; delete c.search; return c.storages; };

if (run('F1')) await guard('F1', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(() => { saveState(); return JSON.parse(localStorage.getItem('cryo_state_v1')); });
  const a = strip(OLD), b = strip(r);
  const vials = s => { const out = {}; Object.keys(s).forEach(k => (s[k].racks || []).forEach(rk => (rk.boxes || []).forEach(bx => Object.keys(bx.vials || {}).forEach(pos => { out[k + '/' + bx.id + '/' + pos] = bx.vials[pos]; })))); return out; };
  JSON.stringify(vials(a)) === JSON.stringify(vials(b)) ? ok() : bad('F1', 'a vial changed between the old save and the new one');
  JSON.stringify(b.minus80.racks[0].boxes[0].log) === JSON.stringify(a.minus80.racks[0].boxes[0].log) ? ok() : bad('F1', 'the box history changed');
  p.errs.length ? bad('F1', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F2')) await guard('F2', async () => {
  const weird = { v: 1, storages: { minus80: { label: '−80°C' }, n2: { label: 'N2', racks: { 0: { id: 'r', name: 'R' }, 1: { id: 'r2', name: 'R2', boxes: { 0: { id: 'bx', name: 'X', rows: '9', cols: '9' } } } } } } };
  const p = await open(weird);
  const r = await p.evaluate(() => { const out = {}; try { renderStorageTabs(); switchTab('minus80'); switchTab('n2'); setView('table'); setView('history'); setView('grid'); out.ok = true; } catch (e) { out.err = e.message; }
    out.racks = Array.isArray(state.storages.minus80.racks) && Array.isArray(state.storages.n2.racks) && state.storages.n2.racks.every(r => Array.isArray(r.boxes));
    out.vials = state.storages.n2.racks[1].boxes[0].vials && typeof state.storages.n2.racks[1].boxes[0].vials === 'object';
    out.rows = state.storages.n2.racks[1].boxes[0].rows === 9; return out; });
  r.ok ? ok() : bad('F2', 'threw: ' + r.err);
  r.racks && r.vials && r.rows ? ok() : bad('F2', 'not normalised: ' + JSON.stringify(r));
  p.errs.length ? bad('F2', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F3')) await guard('F3', async () => {
  const p = await open(OLD);
  const a = await p.evaluate(() => [cellLineColor('HEK293 FT'), cellLineColor('HCT116, DCAF15 KO #15'), cellLineFamilyHue('HCT116, A'), cellLineFamilyHue('HCT116 B'), cellLineColor('pJM07', 'plasmid'), cellLineColor('pJM07', 'cells')]);
  await p.reload(); await p.waitForTimeout(500);
  const b = await p.evaluate(() => { clearColorCache(); cellLineColor('ZZZ, first'); return [cellLineColor('HEK293 FT'), cellLineColor('HCT116, DCAF15 KO #15')]; });
  a[0] === b[0] && a[1] === b[1] ? ok() : bad('F3', 'a colour moved after a reload / another line first: ' + JSON.stringify([a, b]));
  a[2] === a[3] ? ok() : bad('F3', '"HCT116, A" and "HCT116 B" are different families');
  a[4] !== a[5] ? ok() : bad('F3', 'a plasmid is coloured like a cell line');
  await p.context().close();
});

if (run('F4')) await guard('F4', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(async () => {
    const hits = _findVials('dcaf15 hct116').map(h => h.sk + ':' + h.pos);
    const byDate = _findVials('2026-02').map(h => h.pos), byWho = _findVials('jm p12').map(h => h.pos);
    onSearch('dcaf15 hct116'); await new Promise(r => setTimeout(r, 250));
    const rows = document.querySelectorAll('.find-row').length;
    openFindHit(0); await new Promise(r => setTimeout(r, 200));
    const ring = !!document.querySelector('#detail-body .well.found');
    return { hits, byDate, byWho, rows, ring };
  });
  r.hits.length === 2 && r.hits.includes('minus80:A1') && r.hits.includes('n2:B4') ? ok() : bad('F4', 'words in any order across storages: ' + JSON.stringify(r.hits));
  r.byDate.join() === 'A2' && r.byWho.join() === 'A1' ? ok() : bad('F4', 'date / who search: ' + JSON.stringify([r.byDate, r.byWho]));
  r.rows === 2 && r.ring ? ok() : bad('F4', 'the panel or the ring: ' + JSON.stringify(r));
  await p.context().close();
});

if (run('F5')) await guard('F5', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(() => {
    const st = state.storages.minus80, a = st.racks[0].boxes[0], b = st.racks[0].boxes[1];
    const before = JSON.stringify([a.vials.A1, a.vials.A2]);
    const put = _moveVials(a, ['A1', 'A2'], b, 'Shelf 1 › Box B', 'Shelf 1 › Box A');
    const after = JSON.stringify([b.vials[put[0]], b.vials[put[1]]]);
    const out = { put, same: before === after, gone: !a.vials.A1 && !a.vials.A2, outLog: (a.log || []).filter(e => e.kind === 'move').length, inLog: (b.log || []).filter(e => e.kind === 'movein').length };
    openBoxDetail('minus80', 'r1', 'b1'); out.drag = moveWithinBox('C4', 'D5') && !!a.vials.D5 && !a.vials.C4;
    SELW = new Set(['D5']); const realAsk = icebergAsk; icebergAsk = (t, m, o, cb) => cb('failed'); discardSelection(); icebergAsk = realAsk;
    out.disc = !a.vials.D5 && a.log.some(e => e.kind === 'discard' && e.pos === 'D5' && e.reason === 'failed');
    return out;
  });
  r.same && r.gone && r.put.length === 2 ? ok() : bad('F5', 'moving changed or lost a record: ' + JSON.stringify(r));
  r.outLog === 2 && r.inLog === 2 ? ok() : bad('F5', 'the move is not in both histories: ' + JSON.stringify(r));
  r.drag ? ok() : bad('F5', 'drag inside a box did not move the vial');
  r.disc ? ok() : bad('F5', 'discarding a selection did not log it');
  await p.context().close();
});

if (run('F6')) await guard('F6', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(() => {
    openBoxDetail('minus80', 'r1', 'b1');
    ['B1', 'E5', 'I9'].forEach(x => wellClick(x, { metaKey: true }));
    fillSelection(); _vf('cl').value = 'U2OS'; saveVial();
    const b = state.storages.minus80.racks[0].boxes[0];
    return { filled: ['B1', 'E5', 'I9'].filter(x => b.vials[x] && b.vials[x].cellLine === 'U2OS').length, extra: Object.keys(b.vials).filter(x => b.vials[x].cellLine === 'U2OS').length };
  });
  r.filled === 3 && r.extra === 3 ? ok() : bad('F6', 'filling a selection: ' + JSON.stringify(r));
  await p.context().close();
});

if (run('F7')) await guard('F7', async () => {
  const shell = [path.join(ROOT, 'dHUB.html'), path.join(ROOT, 'dist/index.html')].filter(f => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (!shell) bad('F7', 'no built dHUB to run the thaw through (python3 embed.py)');
  else {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    await p.addInitScript(st => { localStorage.setItem('lb_tour_done', '1'); localStorage.setItem('cryo_state_v1', JSON.stringify(st)); }, OLD);
    await p.goto('file://' + shell); await p.waitForTimeout(900);
    const r = await p.evaluate(async () => {
      isAdmin = true; openCells('cryo');
      for (let i = 0; i < 60; i++) { const f = document.getElementById('frame-cryo'); if (f && f.contentWindow && f.contentWindow.state && f.contentWindow.cryoLog) break; await new Promise(r => setTimeout(r, 150)); }
      const w = document.getElementById('frame-cryo').contentWindow;
      const slot = HUB_FREEZER_FIND(s => s.boxId === 'b1' && s.pos === 'A1')[0];
      if (!slot) return { none: true };
      try { JournalStore.addCell = function () {}; } catch (e) {}
      _hubThawGo(slot, slot.vial.cellLine);
      const box = w.state.storages.minus80.racks[0].boxes[0];
      return { count: box.vials.A1 && box.vials.A1.vialCount, log: (box.log || []).filter(e => e.kind === 'thaw').map(e => e.pos) };
    });
    r.count === 1 && r.log.join() === 'A1' ? ok() : bad('F7', 'thaw from the Hub: ' + JSON.stringify(r) + (errs.length ? ' errors: ' + errs[0] : ''));
    await ctx.close();
  }
});

if (run('F8')) await guard('F8', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(async () => {
    let n = 0; const real = saveState; saveState = function () { n++; return real.apply(this, arguments); };
    setView('table'); setView('grid'); setBoxView('group'); onSearch('hek'); setFitN('3'); await new Promise(r => setTimeout(r, 300));
    saveState = real; return { n, ui: JSON.parse(localStorage.getItem('cryo_ui') || '{}') };
  });
  r.n === 0 ? ok() : bad('F8', 'a view change saved the inventory ' + r.n + ' time(s)');
  r.ui.boxView === 'group' && r.ui.fitN === '3' ? ok() : bad('F8', 'the view is not remembered on this device: ' + JSON.stringify(r.ui));
  await p.context().close();
});

if (run('F9')) await guard('F9', async () => {
  const p = await open(OLD);
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => new Promise(res => { const q = indexedDB.open('iceberg_backup', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onsuccess = () => { try { const g = q.result.transaction('h', 'readonly').objectStore('h').get('pre-rework'); g.onsuccess = () => res(g.result ? JSON.parse(g.result.json) : null); g.onerror = () => res(null); } catch (e) { res(null); } }; q.onerror = () => res(null); }));
  r && r.storages && r.storages.minus80.racks[0].boxes[0].vials.A1 ? ok() : bad('F9', 'the old inventory was not set aside before saving');
  await p.context().close();
});

if (run('F10')) await guard('F10', async () => {
  const p = await open(OLD);
  const cases = [[9, 9, 3, 0], [9, 9, 11, 9], [13, 13, 40, 12], [5, 5, 2, 0], [8, 12, 12, 2], [9, 9, 0, 0], [16, 16, 60, 12]];
  for (const dark of [false, true]) for (const [R, C, L, N] of cases) {
    const html = await p.evaluate(([R, C, L, N, dark]) => {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); clearColorCache();
      const vials = {}; let n = 0;
      if (L) for (let r = 0; r < R; r++) for (let c = 1; c <= C; c++) { vials[String.fromCharCode(65 + r) + c] = { cellLine: 'Line ' + (n % L) + ', KO #' + (n % 5) + ' Pool', passage: 'P' + (n % 30), freezeDate: '2026-0' + (1 + n % 9) + '-10', frozenBy: 'JM', vialCount: 1, notes: n < N ? 'A long note ' + 'x'.repeat(200) : '' }; n++; }
      return boxSheetHTML({ name: 'A box with a rather long name that has to wrap onto a second line of the header', rows: R, cols: C, vials }, 'Liquid N2', 'Tank 2', '2026-10-12');
    }, [R, C, L, N, dark]);
    const q = await p.context().newPage(); await q.setContent(html);
    const pdf = await q.pdf({ preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    const t = await q.evaluate(() => ({ over: document.querySelector('.page').scrollHeight > document.querySelector('.page').clientHeight + 1, cells: document.querySelectorAll('.w:not(.free)').length, mapH: document.querySelector('.map').getBoundingClientRect().height * 25.4 / 96 }));
    const tag = `${R}x${C}/${L} lines/${N} notes${dark ? '/dark' : ''}`;
    pages === 1 ? ok() : bad('F10', `${tag}: the sheet is ${pages} pages`);
    !t.over ? ok() : bad('F10', `${tag}: the page content overflows`);
    t.cells === Math.min(R * C, L ? R * C : 0) ? ok() : bad('F10', `${tag}: ${t.cells} of ${L ? R * C : 0} vials drawn`);
    ![...html.matchAll(/background:hsl\(\d+,\s*\d+%,\s*(\d+)%/g)].some(m => +m[1] < 70) ? ok() : bad('F10', `${tag}: a cell took the dark theme's tone onto paper`);
    t.mapH >= R * 9 ? ok() : bad('F10', `${tag}: the map is squeezed to ${Math.round(t.mapH)} mm`);
    await q.close();
  }
  p.errs.length ? bad('F10', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F11')) await guard('F11', async () => {
  const BIG = JSON.parse(JSON.stringify(OLD));
  const bx = BIG.storages.minus80.racks[0].boxes[0]; bx.rows = 9; bx.cols = 9;
  const p = await open(BIG);
  const r = await p.evaluate(() => {
    openBoxDetail('minus80', 'r1', 'b1');
    const w = [...document.querySelectorAll('#detail-body .well')], f = w.find(x => x.dataset.pos === 'A1'), e = w.find(x => x.dataset.pos === 'H8');
    const cs = (x, ps) => getComputedStyle(x, ps);
    return {
      n: w.length, radius: cs(f).borderTopLeftRadius, eradius: cs(e).borderTopLeftRadius, w: f.getBoundingClientRect().width,
      name: (f.querySelector('.well-nm') || {}).textContent, sub: (f.querySelector('.well-sb') || {}).textContent, bg: cs(f).backgroundColor,
      epos: cs(e, '::after').content, eStyle: cs(e).borderTopStyle, small: document.querySelector('.well-grid').classList.contains('wg-sm'),
      edge: cs(f, '::before').width,
    };
  });
  r.n === 81 ? ok() : bad('F11', 'wells drawn: ' + r.n);
  !/%/.test(r.radius) && parseFloat(r.radius) < r.w / 2 - 1 && parseFloat(r.eradius) < r.w / 2 - 1 ? ok() : bad('F11', 'a well is drawn as a circle: ' + r.radius + ' / ' + r.eradius + ' on ' + r.w + 'px');
  r.name === 'HCT116, DCAF15 KO #15' && r.sub === 'P12' ? ok() : bad('F11', 'a filled tile does not carry its name and passage: ' + JSON.stringify([r.name, r.sub]));
  r.bg && r.bg !== 'rgba(0, 0, 0, 0)' ? ok() : bad('F11', 'a filled tile has no tone');
  /H8/.test(r.epos) && r.eStyle === 'dashed' ? ok() : bad('F11', 'a free tile is not a dashed slot naming its position: ' + JSON.stringify([r.epos, r.eStyle]));
  r.edge === '4px' ? ok() : bad('F11', 'a filled tile has no edge in the stronger tone: ' + r.edge);
  !r.small ? ok() : bad('F11', 'a 9-column box on a desktop is drawn without text');
  await p.setViewportSize({ width: 390, height: 800 }); await p.evaluate(() => renderBoxDetail());
  const m = await p.evaluate(() => ({ small: document.querySelector('.well-grid').classList.contains('wg-sm'), txt: [...document.querySelectorAll('#detail-body .well-nm')].some(x => x.getBoundingClientRect().width > 0) }));
  m.small && !m.txt ? ok() : bad('F11', 'on a phone the tiles keep their text: ' + JSON.stringify(m));
  p.errs.length ? bad('F11', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F12')) await guard('F12', async () => {
  const p = await open(OLD);
  const cases = [[0, 9, 9, 3], [1, 9, 9, 6], [3, 9, 9, 60], [8, 9, 9, 11], [10, 8, 12, 14], [24, 9, 9, 200], [60, 9, 9, 4], [12, 13, 13, 30]];
  for (const [nb, R, C, L] of cases) {
    const r = await p.evaluate(([nb, R, C, L]) => {
      const racks = []; const want = [];
      for (let rk = 0; rk < Math.ceil(nb / 6); rk++) { const boxes = [];
        for (let i = 0; i < 6 && boxes.length + rk * 6 < nb; i++) { const vials = {}, name = 'Box ' + (rk * 6 + i + 1);
          for (let r = 0; r < R; r++) for (let c = 1; c <= C; c++) { if (((r * 13 + c * 7 + i * 5) % 10) / 10 > 0.6) continue;
            const k = (r * C + c + i * 7 + rk) % L, line = C < 11 && R < 11 && k === 1 ? 'HEK293 Flp-In T-Rex mTurbo-LRRC58 pJM29' : 'Line ' + k, pos = String.fromCharCode(65 + r) + c;
            vials[pos] = { cellLine: line, vialCount: 1, notes: (r === 0 && c === 1) ? 'note ' + name : '' };
            want.push(line + '|' + (nb > 6 ? 'Shelf ' + (rk + 1) + ' › ' : '') + name + '|' + pos); }
          boxes.push({ id: 'b' + rk + i, name, rows: R, cols: C, vials }); }
        racks.push({ id: 'r' + rk, name: 'Shelf ' + (rk + 1), boxes }); }
      return { html: freezerSheetHTML('-80', racks, '2026-10-12'), want, notes: racks.reduce((a, k) => a + k.boxes.filter(b => b.vials.A1 && b.vials.A1.notes).length, 0) };
    }, [nb, R, C, L]);
    const q = await p.context().newPage(); await q.setContent(r.html);
    const pdf = await q.pdf({ preferCSSPageSize: true, printBackground: true });
    const pdfPages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    const t = await q.evaluate(() => {
      const pages = [...document.querySelectorAll('.page')], got = [], names = [];
      let line = '';
      document.querySelectorAll('table[data-title="Where each line is"] tbody tr').forEach(tr => {
        line = tr.cells[0].childNodes[1].textContent.trim(); names.push(line);
        tr.querySelectorAll('.at div').forEach(d => d.lastChild.textContent.trim().split(', ').forEach(run => {
          const [a, b] = run.split('–'), from = +a.slice(1), to = b ? +b.slice(1) : from;
          for (let c = from; c <= to; c++) got.push(line + '|' + d.querySelector('b').textContent + '|' + a[0] + c); })); });
      return { pages: pages.length, got, sorted: names.every((n, i) => !i || names[i - 1].localeCompare(n, undefined, { numeric: true, sensitivity: 'base' }) <= 0),
        over: pages.filter(pg => { const b = pg.querySelector('.pb'); return pg.scrollHeight > pg.clientHeight + 1 || (b && b.scrollHeight > b.clientHeight + 1); }).length,
        maps: document.querySelectorAll('.map').length, filled: document.querySelectorAll('.map .w:not(.free)').length,
        named: [...document.querySelectorAll('.map .nm')].filter(x => /^(Line \d+|HEK293 Flp-In T-Rex mTurbo-LRRC58 pJM29)$/.test(x.textContent) && x.getBoundingClientRect().height > 6).length,
        notes: document.querySelectorAll('table[data-title="Notes"] tbody tr').length,
        cut: [...document.querySelectorAll('.map .nm')].filter(x => x.scrollHeight > x.clientHeight + 1 || x.getBoundingClientRect().bottom > x.parentNode.getBoundingClientRect().bottom + 1).length,
        twice: pages.filter(pg => [...pg.querySelectorAll('h2')].some(h => h.textContent === pg.querySelector('h1').textContent)).length };
    });
    const tag = `${nb} boxes ${R}x${C}/${L} lines`;
    pdfPages === t.pages ? ok() : bad('F12', `${tag}: ${t.pages} sheets on screen, ${pdfPages} printed`);
    !t.over ? ok() : bad('F12', `${tag}: ${t.over} pages overflow`);
    JSON.stringify(t.got.sort()) === JSON.stringify(r.want.sort()) && t.sorted ? ok() : bad('F12', `${tag}: the index holds ${t.got.length} of ${r.want.length} positions, sorted ${t.sorted}`);
    t.maps === nb && t.filled === r.want.length && t.named === t.filled ? ok() : bad('F12', `${tag}: ${t.maps}/${nb} maps, ${t.named}/${r.want.length} named wells`);
    !t.cut && !t.twice ? ok() : bad('F12', `${tag}: ${t.cut} names cut, ${t.twice} pages titled twice`);
    t.notes === r.notes ? ok() : bad('F12', `${tag}: ${t.notes} of ${r.notes} notes`);
    await q.close();
  }
  const ui = await p.evaluate(() => { setView('grid'); const q = s => document.querySelectorAll('.tab-pane.active ' + s);
    return { print: [...q('button')].filter(b => /print/i.test(b.textContent + ' ' + b.title + ' ' + (b.getAttribute('onclick') || ''))).length,
      add: [...q('button')].filter(b => /openAddBox/.test(b.getAttribute('onclick') || '')).length, racks: q('.rack').length }; });
  ui.print === 1 ? ok() : bad('F12', ui.print + ' print buttons on the freezer page');
  ui.add === ui.racks ? ok() : bad('F12', ui.add + ' add-box buttons for ' + ui.racks + ' racks');
  p.errs.length ? bad('F12', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F13')) await guard('F13', async () => {
  const ST = { v: 1, updated: 1759000000000, cellLineColors: {}, storages: {
    minus80: { label: '−80°C', racks: [{ id: 'r1', name: 'Shelf 1', boxes: [{ id: 'b1', name: 'Box A', rows: 9, cols: 9, vials: {
      A1: { cellLine: 'HCT116, DCAF15 KO #15', passage: 'P12', freezeDate: '2026-01-02', freezeMedia: 'FBS 10% DMSO', cultureMedia: 'McCoy', frozenBy: 'JM', vialCount: 2, notes: 'n1' },
      B3: { kind: 'plasmid', label: 'pJM07', freezeDate: '2026-02-03', frozenBy: 'JM', vialCount: 1 } } }, { id: 'b2', name: 'Box B', rows: 5, cols: 6, vials: { C2: { cellLine: 'A549', vialCount: 1 } } }] }] },
    n2: { label: 'Liquid N₂', racks: [{ id: 'r2', name: 'Tank', boxes: [{ id: 'b3', name: 'Box C', rows: 10, cols: 10, vials: { D4: { cellLine: 'HEK293 FT', passage: 'P5', vialCount: 1 } } }] }] } } };
  const p = await open(ST);
  const out = await p.evaluate(async () => {
    const sheets = {}, names = [];   // a stand-in for SheetJS: a sheet is its rows, so the test checks what the importer reads from what the exporter wrote
    window.XLSX = { utils: { book_new: () => ({ SheetNames: [], Sheets: {} }), aoa_to_sheet: a => ({ aoa: a }), book_append_sheet: (wb, ws, n) => { wb.SheetNames.push(n); wb.Sheets[n] = ws; }, sheet_to_json: ws => ws.aoa },
      writeFile: wb => { window.__wb = wb; }, read: () => window.__wb };
    exportAllXLSX();
    const wb = window.__wb, first = wb.SheetNames[0], header = wb.Sheets[first].aoa[0];
    const before = JSON.stringify(state.storages);
    state.storages = { minus80: { label: '−80°C', racks: [] }, n2: { label: 'Liquid N₂', racks: [] } };
    window.FileReader = class { readAsArrayBuffer() { this.onload({ target: { result: new ArrayBuffer(1) } }); } };
    importXLSX(new Blob(['x']));
    await new Promise(r => setTimeout(r, 50));
    const flat = st => { const o = {}; Object.keys(st).forEach(k => st[k].racks.forEach(r => r.boxes.forEach(b => Object.keys(b.vials).forEach(pos => { const v = b.vials[pos]; o[k + '|' + r.name + '|' + b.name + '|' + pos] = [b.rows + 'x' + b.cols, vialKind(v), vialLabel(v), v.passage || '', v.freezeDate || '', v.frozenBy || '', v.vialCount, v.notes || '', v.freezeMedia || '', v.cultureMedia || ''].join('~'); })))); return o; };
    return { names: wb.SheetNames, first, header, a: flat(JSON.parse(before)), b: flat(state.storages), ov: wb.Sheets.Overview.aoa };
  });
  out.first === 'Overview' ? ok() : bad('F13', 'the overview is not the first sheet: ' + out.names.join(' | '));
  out.ov.length === 4 && out.ov[1][3] === '9 × 9' && out.ov[1][4] === 2 ? ok() : bad('F13', 'overview rows: ' + JSON.stringify(out.ov));
  Object.keys(out.a).length === 4 && JSON.stringify(out.a) === JSON.stringify(out.b) ? ok() : bad('F13', 'the export did not read back as it was:\n  ' + JSON.stringify(out.a) + '\n  ' + JSON.stringify(out.b));
  p.errs.length ? bad('F13', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F14')) await guard('F14', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(async () => {
    const out = {}; const box = () => state.storages.minus80.racks[0].boxes[0];
    const snap = () => JSON.stringify(box().vials);
    const q = (id, v) => { document.getElementById(id).value = v; };
    openBoxDetail('minus80', 'r1', 'b1');
    // (a) a new vial typed onto a position that holds one
    let s0 = snap(); openAddVial(); q('vf-pos', 'A1'); q('vf-cl', 'Intruder'); q('vf-count', '1'); saveVial();
    out.addKept = snap() === s0; document.getElementById('vial-modal').classList.remove('open');
    // (b) an edit that moves a vial onto another one
    openEditVial('A2'); q('vf-pos', 'A1'); saveVial();
    out.moveKept = snap() === s0; document.getElementById('vial-modal').classList.remove('open'); editingVialPos = null;
    // (c) the add dialog offers a free position, not the last one typed
    q('vf-pos', 'A1'); openAddVial(); out.offered = document.getElementById('vf-pos').value; document.getElementById('vial-modal').classList.remove('open');
    // (d) bulk add: a taken position and a repeated one are kept; a comma inside a tab-separated name is the name
    document.getElementById('bulk-text').value = 'A1\tIntruder\nE5\tFirst, with comma\tP3\nE5\tSecond\nE6,Plain,P4';
    bulkAddCommit();
    const v = box().vials;
    out.bulk = [v.A1.cellLine, v.E5 && v.E5.cellLine, v.E5 && v.E5.passage, v.E6 && v.E6.cellLine].join('|');
    // (e) import
    window.XLSX = { utils: { sheet_to_json: ws => ws.aoa }, read: () => window.__wb };
    window.FileReader = class { readAsArrayBuffer() { this.onload({ target: { result: new ArrayBuffer(1) } }); } };
    const H = ['Rack', 'Box', 'Size', 'Position', 'Contents', 'Passage', 'Freeze date'];
    const run = async (names, sheets) => { window.__wb = { SheetNames: names, Sheets: sheets }; importXLSX(new Blob(['x'])); await new Promise(r => setTimeout(r, 40)); };
    s0 = snap();
    await run(['−80_C'], { '−80_C': { aoa: [H, ['Shelf 1', 'Box A', '9 × 9', 'A1', 'Other lab', 'P1', ''], ['Shelf 1', 'Box A', '9 × 9', 'K1', 'Outside', '', ''], ['Shelf 1', 'Box A', '9 × 9', 'F7', 'Fits', '', 46000]] } });
    out.impKept = JSON.stringify(Object.assign({}, JSON.parse(s0), { F7: box().vials.F7 })) === snap() && !!box().vials.F7;
    out.impDate = box().vials.F7 && box().vials.F7.freezeDate;
    await run(['−80_C'], { '−80_C': { aoa: [H, ['New shelf', 'Big', '', 'J14', 'Wide', '', '']] } });
    const nb = state.storages.minus80.racks.find(r => r.name === 'New shelf');
    out.grown = nb ? nb.boxes[0].rows + 'x' + nb.boxes[0].cols + ' ' + !!nb.boxes[0].vials.J14 : 'none';
    // a custom storage's sheet goes to that storage
    state.storages.fr150 = { label: '−150°C freezer', racks: [] };
    await run(['−150_C freezer'], { '−150_C freezer': { aoa: [H, ['S', 'B', '5 × 5', 'A1', 'Cold', '', '']] } });
    out.custom = (state.storages.fr150.racks[0] && state.storages.fr150.racks[0].boxes[0].vials.A1) ? 'fr150' : 'elsewhere';
    // a failure half way leaves the inventory as it was
    const before = JSON.stringify(state.storages);
    await run(['−80_C', 'Bad'], { '−80_C': { aoa: [H, ['Shelf 1', 'Box A', '9 × 9', 'G8', 'Half way', '', '']] }, get Bad() { throw new Error('boom'); } });
    out.atomic = JSON.stringify(state.storages) === before;
    return out;
  });
  r.addKept ? ok() : bad('F14', 'a new vial typed onto an occupied position replaced the vial that was there');
  r.moveKept ? ok() : bad('F14', 'moving a vial onto an occupied position replaced the vial that was there');
  r.offered && !/^(A1|A2|C4)$/.test(r.offered) && /^[A-Z]\d+$/.test(r.offered) ? ok() : bad('F14', 'the add dialog offered "' + r.offered + '", not a free position');
  r.bulk === 'HCT116, DCAF15 KO #15|First, with comma|P3|Plain' ? ok() : bad('F14', 'bulk add: ' + r.bulk);
  r.impKept ? ok() : bad('F14', 'an import replaced a vial, wrote outside the box, or lost the free one');
  r.impDate === '2025-12-09' ? ok() : bad('F14', 'a spreadsheet date came in as ' + r.impDate);
  r.grown === '10x14 true' ? ok() : bad('F14', 'a box the import creates did not grow to fit: ' + r.grown);
  r.custom === 'fr150' ? ok() : bad('F14', 'a sheet exported from a custom storage went to ' + r.custom);
  r.atomic ? ok() : bad('F14', 'an import that failed half way changed the inventory');
  p.errs.length ? bad('F14', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

if (run('F15')) await guard('F15', async () => {
  const p = await open(OLD);
  const r = await p.evaluate(() => {
    const out = {}, B = { rows: 9, cols: 9, vials: { G3: { cellLine: 'X' } } }, J = a => JSON.stringify(a);
    // reading a spec: a run, a one-row shorthand, a list, a run across rows, reversed, with odd separators and case
    out.run = J(parsePosSpec('G1-G5', { rows: 9, cols: 9 }).positions);
    out.short = J(parsePosSpec('g1-5', B).positions);
    out.list = J(parsePosSpec('G1, G3 h2;A01', B).positions);
    out.across = J(parsePosSpec('G8 – H2', B).positions);
    out.rev = J(parsePosSpec('G5..G3', B).positions);
    out.bad = J(parsePosSpec('Z1, A12, G1', B));              // a position that is not in the box is named, never dropped
    // planning: a typed run is exactly the run; a start plus a number skips what is taken and never wraps to the front
    const a = planVials(B, 'G1-G5', 5); out.explicitTaken = J([a.explicit, a.taken, planOk(a)]);
    const b = planVials(B, 'G1', 5); out.skip = J([b.positions, b.skipped, planOk(b)]);
    const c = planVials(B, 'I8', 5); out.tail = J([c.positions, c.short]);
    const d = planVials(B, 'G3', 2); out.startTaken = J([d.taken, planOk(d)]);
    out.text = planText(b, B) + ' | ' + planText(a, B) + ' | ' + planText(planVials(B, 'Z1', 1), B);
    out.runs = posRuns(['G1', 'G2', 'G3', 'G4', 'G5', 'H2'], B);
    // the form: a run sets how many; Save writes exactly that run, once, and the next add starts from it
    openBoxDetail('minus80', 'r1', 'b2');
    const box = getCurrentBox(), set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    openAddVial(); set('vf-cl', 'MV-4-11'); set('vf-pos', 'G1-G5');
    out.formCount = document.getElementById('vf-count').value + '/' + document.getElementById('vf-count').readOnly; out.formPlan = document.getElementById('vf-plan').textContent;
    saveVial();
    out.written = Object.keys(box.vials).filter(k => box.vials[k].cellLine === 'MV-4-11').sort().join();
    out.last = box._last && box._last.cellLine;
    // a number from a start; the line under the form is what is written
    openAddVial(); set('vf-cl', 'U2OS'); set('vf-pos', 'A1'); set('vf-count', '3');
    const promised = document.getElementById('vf-plan').textContent; saveVial();
    out.three = Object.keys(box.vials).filter(k => box.vials[k].cellLine === 'U2OS').sort().join(); out.promised = promised;
    // a run onto vials already there: refused, nothing changes
    const before = J(box.vials); openAddVial(); set('vf-cl', 'Intruder'); set('vf-pos', 'G4-G7'); out.warn = document.getElementById('vf-plan').classList.contains('warn'); saveVial();
    out.refused = J(box.vials) === before;
    document.getElementById('vial-modal').classList.remove('open');
    // the Hub's two calls, which Freeze from Incubator uses
    const pf = planVialsFor('b2', 'H1-H3', 3); out.bridge = J([pf.positions, pf.ok, pf.runs]);
    out.added = addVialsToBox('b2', ['H1', 'H2', 'G1'], { cellLine: 'Late' }) + '/' + (box.vials.G1.cellLine) + '/' + box.vials.H1.cellLine;   // G1 is taken: kept, not replaced
    return out;
  });
  r.run === '["G1","G2","G3","G4","G5"]' && r.short === r.run && r.list === '["G1","G3","H2","A1"]' && r.across === '["G8","G9","H1","H2"]' && r.rev === '["G3","G4","G5"]'
    ? ok() : bad('F15', 'reading a position spec: ' + JSON.stringify([r.run, r.short, r.list, r.across, r.rev]));
  JSON.parse(r.bad).bad.join() === 'Z1,A12' ? ok() : bad('F15', 'a position outside the box was dropped or accepted: ' + r.bad);
  r.explicitTaken === '[true,["G3"],false]' && r.skip === '[["G1","G2","G4","G5","G6"],["G3"],true]' && r.tail === '[["I8","I9"],3]' && r.startTaken === '[["G3"],false]'
    ? ok() : bad('F15', 'planning: ' + JSON.stringify([r.explicitTaken, r.skip, r.tail, r.startTaken]));
  /G1–G5, H2/.test(r.runs) && /G3 holds X/.test(r.text) && /Not a position in this box: Z1/.test(r.text) ? ok() : bad('F15', 'the sentence under the form: ' + r.runs + ' | ' + r.text);
  r.formCount === '5/true' && /5 vials/.test(r.formPlan) && r.written === 'G1,G2,G3,G4,G5' && r.last === 'MV-4-11' ? ok() : bad('F15', 'a typed run G1-G5 did not become five vials G1-G5: ' + JSON.stringify([r.formCount, r.formPlan, r.written]));
  r.three === 'A1,A2,A3' && /A1–A3/.test(r.promised) ? ok() : bad('F15', 'a start and a number wrote ' + r.three + ' but the form promised "' + r.promised + '"');
  r.warn && r.refused ? ok() : bad('F15', 'a run onto occupied positions was not refused, or changed the box');
  r.bridge === '[["H1","H2","H3"],true,"H1–H3"]' && r.added === '2/MV-4-11/Late' ? ok() : bad('F15', 'the Hub bridge: ' + r.bridge + ' ' + r.added);
  p.errs.length ? bad('F15', 'errors: ' + p.errs.join(' | ')) : ok();
  await p.context().close();
});

await browser.close();
for (const f of findings) console.log(f);
console.log(`\nfreezer invariants: ${passed} checks passed, ${findings.length} finding${findings.length === 1 ? '' : 's'}`);
process.exit(findings.length ? 1 : 0);
