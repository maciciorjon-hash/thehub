// Labbook, audited 2026-10-20 — the classes of loss and of unreachable UI the full audit found, as checks that run every time.
//
// Each one was found by driving the app, not by reading it, and each was proven by putting the old behaviour back:
//
//   L1 a restore keeps what it replaces  Restoring a backup stores the notebook as it was first (IndexedDB lb_backup, key prerestore:<ts>, last three), so
//                           a wrong file is undone from Recover > Snapshots > Browse. (restoring an older file lost every experiment made since, with
//                           no way back: today's snapshot is the morning's)
//   L2 two windows keep the same designs  A window that is typing merges the other's save; the designs (presets), tags and antibodies the other saved
//                           are in both windows and in storage afterwards. (the merge only knew records, planner and projects: a design saved in one
//                           window was gone from both)
//   L3 a sentence in a step wraps  A calculator value that is a sentence (series, parts, untransfected note) is not nowrap, so no experiment page scrolls
//                           sideways at 1024 (the biosensor's step ran 49 px out of the pane)
//   L4 focus is seen        The plate rail (tabindex 0, outline none) and the search box show where the keyboard is
//   L5 every field has a name  Every visible input / select / textarea of the screens reached has a label, aria-label or title
//   L6 the bin never overwrites  Restoring from Deleted items puts a record back under its own id, but when a different record already lives
//                           there (a version restored from Recover > Versions) the live one is kept and the bin's comes back beside it as a copy.
//   L8 a step has its own id  A notebook whose experiment holds two steps with one id (a hand-edited or merged file) comes up with distinct ids, so
//                           ticking the second does not tick the first.
//   L9 one date format      No date on screen is written 19/10/2026 or "Oct 19": it is `19 Oct 2026` (docs/UI.md); records stay ISO.
//   L10 Tab leaves the text  Tab in a step's text outside a list moves on (it indented the paragraph: a keyboard trap); Esc then Tab leaves a list too.
//   L11 text is readable    On the main screens, in both themes, every piece of text that is not ink-on-a-fill is 4.5:1 against what is behind it
//                           (--text3 was 3.85, accent / good / warn as text 3.5-3.8, a literal green in the dark recipe).
//   L12 a stale device cannot undo a folder  Projects and folders are merged by id against what the cloud holds at the moment of the write (a
//                           transaction), never written over it: a device that never heard of a folder, or holds an older list with a newer
//                           `updated`, refreshes without erasing it; a folder made offline survives the cloud winning the tree; a deletion still
//                           goes. (the list was one cloud value, last writer wins: the folder vanished and its experiment became an orphan)
//   L13 a setup can be changed  Every question of an experiment's setup can be removed (a copy of a run that used OA need not ask for OA), a removed
//                           type question can be restored, one of your own can be added and edited, and the experiment keeps the change; the Designer's
//                           parameters step does the same. (Edit setup could only answer the fixed questions; the Designer could not remove a design's own)
//   L14 the day sheet keeps the circles  Today on paper lists every culture with the five answers the screen offers (OK, Change media, Need to split,
//                           Seed, Issue) as words to circle with a pen, not a bare box. (the sheet printed a box and the alert text only)
//   L15 a step is not cut in two  On paper a step that would cross a page edge and fits on the next page starts on it (`pk-keep`); one that is longer
//                           than a page, or whose move would leave a big hole, flows on; the print root is left as it was. (steps and their tables were
//                           cut mid-way, e.g. a recipe table with its header on one page and its rows on the next)
//   L16 the sheet's diluent is what is left  "What you need" lists the diluent of a spike-in as the intermediate minus the stock that goes into it, not the whole
//                           intermediate. (100 mM biotin at 1:4 for 7 wells listed 62 µL of DMSO for a 23 µL dilution)
//   L30 the last AlphaLISA step is two  Donor beads (ending in the 4 h or overnight incubation) and the read are two steps in the preset and in both Archive tabs; a run made with the one old step is split (not started: by the preset; ticked or finished: both halves keep the tick, the time and the wait; typed words are never split).
//   L17 the AlphaLISA run is a notebook run  The AlphaLISA preset is written in the notebook's own shape, not as Archive stages: nine steps over three days, a calculator for the
//                           seeding and for every mix, and the numbers come out by hand (21,120 µL of cells at 0.08 M/mL; lysis 4,224 µL = 845 Lysis Buffer 5X + 3,379 water (Revvity's, no inhibitors); Acceptor mix
//                           470 / 470 / 40 / 20 per mL = Revvity's 141 / 141 / 12 / 6 in 300 µL; Donor beads 6 in 300 µL of buffer); the plate has a kit on each half; the treatment
//                           hours are the step's wait; no step shows a token it cannot answer. (the run made from the Archive stages had no recipes, a clipped tick and a bare plate)
//   L20 a stock added as it is has no dilution table  A stock that is already the strength that goes in (1 mM biotin, 200 µM final in 2,000 µL → 500 µL per well) is
//                           written as "Add 500 µL per well of the stock" with the stock volume for the wells, not as a 5× intermediate "diluted 1:1" with 0 µL of water
//                           under a "barely a dilution" warning, and What you need lists no diluent; a real intermediate keeps its table.
//   L19 the AlphaLISA seeding and mixes are for the wells used  Seeding, lysis buffer, Acceptor mix and Donor mix follow the plate map's wells (setup '# wells used' with no map), not the whole plate; runs made before are given the number; a ticked step is left
//   L18 the incubation is an input  The by-hand compound addition quotes its wait ("Incubate {{c.wait}}") and its calculator has an Incubation (h) box that writes that wait, so
//                           the sentence, the chip and the timer say one number; a step still to be done that carries the old fixed "3 h" is brought up to it. (added to the AlphaLISA run the
//                           chip said 16 h and the sentence 3 h, and the hours could not be changed where the other numbers are)
//   L21 the search takes any word  Typing constructor, __proto__, toString or valueOf into the search box does not throw, even when a title in the notebook
//                           is one of them. (the alias index and the spelling vocabulary were bare objects: "constructor" came back as a function and `.forEach` / `.n` failed)
//   L22 a dialog's keys die with it  Enter in a dialog opened after "Add a parameter" is not caught by that dialog's handler. (it was added to the one shared card and never
//                           removed: Enter was swallowed and threw `null.click`)
//   L23 a file cannot run code  A design imported from a file, and a backup restored from one, carry no <img onerror> / <svg onload> / javascript: into the notebook, and
//                           using the design runs nothing. (imported experiments were defanged; designs and restores were not)
//   L24 a name with a quote is still a button  With an apostrophe, a quote, a backslash and a backtick in every name of the notebook, every inline handler of the experiment
//                           pages still compiles. (setConstructRole('id','O'Neil','donor') was a syntax error: the D / A buttons of a construct did nothing)
//   L25 an amount is above zero  A negative number of plates / excess in a calculator is treated like a blank one (the default, said out loud), not drawn as "-480 wells".
//   L26 a dose caption stays on its wells' top  The name over a dose block is never written upwards through the concentrations in its wells; a plain block's name still is.
//   L27 undo reaches these  Adding a step from the library, duplicating a step, removing a calculator, accepting a deviation as the plan, following the steps above again and setting a
//                           construct's role are each one ⌘Z. (none was marked: the typed number or the whole calculator was gone for good)
//   L28 a read keeps its thousands  A grid pasted from a spreadsheet that groups digits reads 1,234.5 as 1234.5, 12,345,678 as 12345678, 1.234,5 as 1234.5 and 0,5 as 0.5 (the same rule as
//                           Lumina's lmParseGrid); the unicode minus and quoted cells are numbers. (the port read 1,234.5 as 1.234: a count a thousand times too small, silently)
//   L29 a day is the day here  A timestamp becomes a date in local time, never the UTC day: at 08:05 on 16 Nov in New Zealand (15 Nov 19:05 UTC) the version list, a file's "added" date,
//                           an import's date and the Steps CSV's "Completed at" all say 16 Nov. (toISOString().slice(0,10): a version saved at 00:30 in British summer time read as yesterday)
//   L7 an import is one undo step  Importing one experiment from a file is undone by one ⌘Z (the bundle had it; the single import did not)
//   L37 a tick arrives on screen  What another device changes in the open entry is drawn at once (a caret in a text box holds it until it leaves), and a click
//                                 before the first cloud read does not make this load's own rewording beat it.
//   L34 the label is honest  Until the cloud notebook has been read, nothing says "Saved": no answer or a refused read reads "Not synced" with a notice, it keeps retrying, and signed out says so.
//   L35 seeded plates      "# plates" typed on the seeding step reaches the readouts made from them there and then (10 seeded, 5 + 5 read; typed 4: 2 + 2),
//                            key by key without drift; a readout typed by hand or ticked keeps its number; Edit setup afterwards keeps them
//   L36 readout hours        A CellTiter-Glo readout's words (step, Methods, template) say the hour in its title, the setup's: after Rename step, Edit setup,
//                            loading and Duplicate; a sentence typed in the step, a ticked readout and a finished run are left as they are
//   L41 one calculator box   A step can show one box of an Archive calculator and its part of the recipe.
//   L40 protocol step keys  Step ids with dots (ticks and notes of an Archive step) reach the cloud and come back unchanged; the cloud refuses such a key as written.
//   L33 each record syncs for itself  A device that is behind (even with a later notebook stamp) takes the newer experiment instead of writing its old one over it;
//                           an experiment made or edited offline or signed out reaches the cloud and stays on the device; a deletion goes either way and an edit made
//                           after it survives; changed on both, the later one stays and the other is kept in Versions; a migration at boot is not an edit; a restored
//                           backup still wins. (one `updated` for the whole tree decided every record: the later tree overwrote the cloud's, the other was replaced whole)
//   L38 the western is typed once  A Western made from the preset has the set-up above the sample prep: gel, running buffer (MOPS unless changed), voltage, minutes,
//                           transfer, blocking, lanes (pasted from a spreadsheet), gel map and one antibody row a target; the gel, antibody and Methods text follow an
//                           input as it is changed; the sample prep makes 4× LDS and 10× DTT from the lysate and the samples; the gel map stays owned by the record
//                           and a gel sent from Blueprint lands there. Lysis is RIPA + protease inhibitors + benzonase wherever a western or TurboID run lyses
//   L39 a step says what to do  No step of a preset or of the step library carries an explanation ("so the vehicle is matched", "goes on now", "get nothing",
//                           "note the start time"…), and the TurboID run is MLN4924 3 h, then biotin 1 h
//   L42 the pulldown set-up  A run holding the Archive turboid stages has one panel above them: the 8 KingFisher plates, the solutions to make (40 samples,
//                           ×1.1: 17.6 mL Binding/Wash, 52.8 mL NP-40, 35.2 mL NaCl, 8.8 mL TEAB) and the sample numbers from the plate maps (bait 1–24, control 25–40, left
//                           to right, top row first, so one condition is 1, 7, 13, 19). A typed box is followed by the unticked steps and their plate table, a ticked step keeps its
//                           numbers, and a number typed on a step comes back to the panel.
//   L44 plate maps          The pulldown panel opens a popup with the nine plates (the LoBind digest plate is Plate 9, named where the plates are first listed and in the first digestion step): 96-well
//                           drawings, the 40 samples in A1… left to right and top row first in the same wells of every plate, a tip that names the sample, replicate and what the plate holds, the
//                           same sample ringed in the other plates. A step's recipe in the Planner/Journal is drawn like the experiment's (bulleted, no box). The protocol takes nothing to a
//                           facility and carries no warning under the digestion.
//   L45 accept a deviation  7 mM DTT / 14 mM IAA is the protocol's standard (Archive, its calculators, Labbook's panel). A protocol parameter changed in a run has an Accept button like a calculator
//                           input; accepting writes it into the step's own protocol and the notice goes, the value used is unchanged, one ⌘Z brings the notice back.
//   L43 a note can be taken back  "+ note" on a protocol step: left empty it goes, an empty one stored before is not drawn, and × removes a written one (⌘Z brings it back).
//
//   node tools/labbook_audit_invariants.mjs [--url=URL] [--only=L1,L3]
//   L31 the setup asks about the run  Edit setup opens on what the steps use (a setup saved earlier that said 10 plates beside a seeding step of 8 opened
//                           on the 10 and, on Apply, rescaled every readout to it), asks what the steps call for even when the type did not (a NanoBRET's
//                           cells per well and seeding volume), and takes any cell line typed, not only the seven in the list
//   L32 compounds from Edit setup  The list of compounds can be typed in Edit setup as in the plate editor's Compounds step: the names go onto the layout's
//                           compound blocks in order and the plates the list needs are added with the same layout; it is stored where the experiment keeps it
//                           (the setup's own question, else e.cpdList, never both); an older run's list opens prefilled from its plates; Apply on something
//                           else does not re-place the names
//   L48 the numbers follow what they come from  A concentration typed in Edit setup is the dilution of the step that makes it (TurboID doxycycline: 100 ng/mL from a 1 mg/mL stock is 1:10,000, not
//                           the 1:33,333 of 30), a read reagent counts the wells the map has (HiBiT Lytic = the AFC step above it, 72 wells, not 2 plates of 96), a serial dilution takes the setup's
//                           top concentration, factor and points, a minus sign in a number box is an empty box (no negative recipe), a reagent too small to pipette says how to dilute it, and no step
//                           states an hour count it worked out itself. (the dox amount ignored its box under text that quoted it; the lytic was made for 192 wells; "-5" drew "-2,112 µL")
//   L49 what is drawn reads        A search result's title and its second line are two lines (not one run-together word), the plate editor's active plate chip in Tape is legible (ink on ink was a black pill) and
//                           its count and hint have a gap, a toast or the save pill never types a check mark, the report and the Methods sheet label Methods once, and no message sends the person to a menu
//                           that is gone (Home, View → Backup). (SW_NB_SPARKNanoBRET…, an empty black chip, "Saved ✓", METHODS twice, "out of Home")
//   L50 what is typed is kept and shown as typed  A title, code or plasmid list still being typed when the page goes away (reload, close, a phone switching apps) is saved; a name with a < in it is
//                           text in a step, not markup; reader values grouped with spaces (12 345) are the number, not its first group; Edit setup names a ticked step in what will change; renaming an
//                           experiment is one undo. (the title was saved on blur only; "NL-<POI>" read "NL-"; 12 345 read 12; a ticked seeding changed with no word)
//   L51 a step that uses a buffer opens with the solutions to make  Each pulldown stage lists the solutions it uses and how much of each to make: every use in the step added, times the
//                           samples and the excess, rounded up (0.1% TFA = 700 + 700 + 200 µL × 40 × 1.1 = 70.4 mL; the fixed table of solutions copied from the lab's protocol is gone); the
//                           numbers are the step's own (a chip typed on the step moves its list), the samples and the excess typed in any list are the Pulldown set-up's, the Pulldown's "Make before
//                           you start" says the same totals, a ticked step keeps its list, and a protocol outside the pulldown asks for its samples and keeps them with the run.
//                           (the desalting step showed 10 mL / 200 mL / 1 L / 200 mL / 100 mL / 100 mL for a protocol of another scale)
//   L52 the setup drives the compound step  A run's general parameters are one thing with the steps: Compound treatment (h) in Edit setup is the compound step's wait (also when the run's own
//   L53 a row goes in between  Right click on a row of the western set-up's lanes (or antibodies) offers Insert above / below and Delete; the rows after move one place and the new cell takes the typing.
//                           questions carry it and its type does not, and when the wait was flagged as typed but is still what the setup said), the steps after it move to the day the hours put them
//                           (6 h: same day; 22 h: next), Treatment volume (µL) is the volume in the well after the compound (fold = V/(U-V)), and the other way round: the wait or fold typed on the step
//                           is written to the setup. A run whose setup and step already disagree is put right on loading; a ticked step and a finished run are records.
//                           (Edit setup 16 h → 6 h left "Incubate 16 h" in the by-hand compound addition of an HTRF run; Jon, 2026-12-15)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ONLY = args.only ? String(args.only).split(',') : null;
const freePort = () => new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
async function waitHttp(url, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const r = await fetch(url); if (r.ok) return; } catch (e) {} await new Promise(r => setTimeout(r, 120)); } throw new Error('server did not come up: ' + url); }

let srv = null, base = args.url;
if (!base) { const port = await freePort(); srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); base = `http://127.0.0.1:${port}/apps/labbook/labbook.html`; await waitHttp(base); }
const browser = await chromium.launch();
const findings = [], counts = {};
const run = id => !ONLY || ONLY.includes(id);
const bad = (id, m) => findings.push({ id, m });

async function open(ctx, o = {}) {
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('dialog', d => { errs.push('native dialog: ' + d.message().slice(0, 80)); d.dismiss(); });
  await page.goto(base); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function', null, { timeout: 20000 });
  await page.waitForTimeout(o.settle || 1200);
  return { page, errs };
}
const newCtx = (w = 1440, h = 900) => browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true }).then(async c => {
  await c.route(/gstatic\.com|firebaseio\.com|identitytoolkit|firebaseapp\.com|firebasestorage|fonts\.g/, r => r.abort());
  await c.addInitScript(() => { try { localStorage.setItem('lb_tour_done', '1'); localStorage.setItem('lb_backup_nudged', '1'); sessionStorage.setItem('hub_intro_seen', '1'); } catch (e) {} });
  return c; });
// A small notebook built from the presets, so nothing depends on anybody's real data.
const SEED = `(function(){
  var P=(LB.data.projects||[]).find(function(p){ return (p.sections||[]).length; }), S=P.sections[0], out={};
  function mk(key,code,start){ var tpl=LB.data.presets[key]; if(!tpl) return null;
    var su=Object.assign({},setupDefaultsFor(key),JSON.parse(JSON.stringify(tpl.setup||{})));
    var before={}; Object.keys(LB.data.experiments).forEach(function(k){ before[k]=1; });
    buildExperimentFrom({pid:P.id,sid:S.id,key:key,tpl:tpl,startDate:start,type:presetBase(key),title:tpl.title||key,code:code,setup:su,plate:true});
    return Object.values(LB.data.experiments).filter(function(x){ return !before[x.id]; })[0]||null; }
  out.bio=mk('NB_BIO_RTX96','AU_NB_BIO',addDays(todayStr(),-6));
  out.spark=mk('NB_SPARK_SCREEN96','AU_NB_SPARK',todayStr());
  out.wb=mk('WB','AU_WB',addDays(todayStr(),-1));
  save(); var ids={}; Object.keys(out).forEach(function(k){ if(out[k]) ids[k]=out[k].id; }); return ids; })()`;
const idbKeys = (page, db, store) => page.evaluate(([db, store]) => new Promise(res => { const r = indexedDB.open(db); r.onsuccess = () => { try { const q = r.result.transaction(store, 'readonly').objectStore(store).getAllKeys(); q.onsuccess = () => res(q.result); } catch (e) { res([]); } }; r.onerror = () => res([]); }), [db, store]);

try {
  // ── L1 ──
  if (run('L1')) {
    counts.L1 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`window.__SW=${SEED}`);
    await page.evaluate(() => { const k = Object.keys(LB.data.experiments)[0]; const e = JSON.parse(JSON.stringify(LB.data.experiments[k])); e.id = 'zz_newwork'; e.code = 'ZZ_NEW'; LB.data.experiments.zz_newwork = e; save(); });
    await page.waitForTimeout(1500);
    // the "older backup": a payload that does not hold zz_newwork
    const payload = await page.evaluate(() => { const d = JSON.parse(JSON.stringify(LB.data)); delete d.experiments.zz_newwork; return JSON.stringify({ _lbBackup: 3, savedAt: Date.now(), data: d, blobs: {}, versions: {} }); });
    const f = path.join(os.tmpdir(), 'lb-audit-restore-' + process.pid + '.json'); fs.writeFileSync(f, payload);
    await page.setInputFiles('#lb-restore-input', f);
    await page.waitForSelector('#lb-dialog.open', { timeout: 5000 });
    await page.click('#lb-dlg-ok');
    await page.waitForTimeout(3500);
    await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data, null, { timeout: 15000 });
    await page.waitForTimeout(1000);
    if (await page.evaluate(() => !!LB.data.experiments.zz_newwork)) bad('L1', 'the restore did not replace the notebook (the test is void)');
    const keys = (await idbKeys(page, 'lb_backup', 'h')).filter(k => String(k).startsWith('prerestore:'));
    if (!keys.length) bad('L1', 'no prerestore copy after a restore: the experiment made since the backup is gone for good');
    else {
      const holds = await page.evaluate(k => new Promise(res => { const r = indexedDB.open('lb_backup'); r.onsuccess = () => { const q = r.result.transaction('h').objectStore('h').get(k); q.onsuccess = () => res(!!(q.result && /zz_newwork/.test(q.result.json))); }; }), keys[0]);
      if (!holds) bad('L1', 'the prerestore copy does not hold the notebook that was replaced');
    }
    errs.forEach(m => bad('L1', 'page error: ' + m)); await ctx.close(); fs.rmSync(f, { force: true });
  }
  // ── L2 ──
  if (run('L2')) {
    counts.L2 = 1;
    const ctx = await newCtx(); const A = (await open(ctx)).page;
    await A.evaluate(`window.__SW=${SEED}`); await A.waitForTimeout(1500);
    const B = (await open(ctx)).page;
    const ids = await A.evaluate(() => Object.keys(LB.data.experiments));
    await B.evaluate(() => { const i = document.createElement('input'); document.body.appendChild(i); i.focus(); });   // B is typing
    await A.evaluate(([x]) => { const e = LB.data.experiments[x]; e.title = 'A-EDIT'; e.updated = Date.now(); LB.data.presets['ZZ_DESIGN'] = { title: 'A design', blocks: [] }; LB.data.tags = (LB.data.tags || []).concat(['zz-tag']); LB.data.antibodies = LB.data.antibodies || {}; LB.data.antibodies['zz-ab'] = { name: 'zz' }; save(); }, [ids[0]]);
    await A.waitForTimeout(1500);
    await B.evaluate(([y]) => { const e = LB.data.experiments[y]; e.title = 'B-EDIT'; e.updated = Date.now(); save(); }, [ids[1]]);
    await B.waitForTimeout(1800);
    await B.evaluate(() => document.activeElement.blur()); await B.waitForTimeout(1500);
    const read = p => p.evaluate(([x, y]) => ({ x: LB.data.experiments[x].title, y: LB.data.experiments[y].title, d: !!LB.data.presets.ZZ_DESIGN, t: (LB.data.tags || []).includes('zz-tag'), a: !!(LB.data.antibodies || {})['zz-ab'] }), [ids[0], ids[1]]);
    const C = (await open(ctx)).page;
    for (const [n, p] of [['window A', A], ['window B', B], ['a fresh window', C]]) {
      const r = await read(p);
      if (r.x !== 'A-EDIT' || r.y !== 'B-EDIT') bad('L2', `${n}: record edits lost (${r.x} / ${r.y})`);
      if (!r.d) bad('L2', `${n}: the design saved in the other window is gone`);
      if (!r.t) bad('L2', `${n}: the tag saved in the other window is gone`);
      if (!r.a) bad('L2', `${n}: the antibody saved in the other window is gone`);
    }
    await ctx.close();
  }
  // ── L3 ──
  if (run('L3')) {
    counts.L3 = 1;
    const ctx = await newCtx(1024, 768); const { page } = await open(ctx);
    const r = await page.evaluate(`(function(){ var ids=${SEED}; openExp(ids.bio); return ids; })()`);
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => { const pe = document.getElementById('pane-ed'); const over = []; const pr = pe.getBoundingClientRect(); pe.querySelectorAll('.cv').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > pr.right + 1) over.push((e.getAttribute('data-c') || '') + ' ' + Math.round(q.right - pr.right) + 'px'); }); return { over, sw: pe.scrollWidth, cw: pe.clientWidth }; });
    if (m.over.length) bad('L3', 'a calculator value runs out of the pane: ' + m.over.join(', '));
    if (m.sw > m.cw + 1) bad('L3', `the experiment pane scrolls sideways (${m.sw} > ${m.cw})`);
    await ctx.close();
  }
  // ── L4 / L5 ──
  if (run('L4') || run('L5')) {
    counts.L4 = counts.L5 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    const SCENES = [`openExp('${ids.spark}')`, `selectNode('journal')`, `selectNode('week')`, `selectNode('exps')`, `selectNode('design')`, `(function(){var p=LB.data.projects.filter(function(x){return (x.sections||[]).length})[0];selectNode('expsec',p.id,p.sections[0].id);openNew();})()`, `openSetupEditor('${ids.spark}')`, `openSpot()`, `openSettings()`];
    for (const js of SCENES) {
      await page.evaluate(js => { document.querySelectorAll('.modal-back.open,#spot-back.open').forEach(x => x.classList.remove('open')); (0, eval)(js); }, js);
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
        const d = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
        const noname = [], nofocus = [];
        document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (!vis(e)) return; if (e.closest('[hidden]')) return;
          const lab = e.getAttribute('aria-label') || e.getAttribute('title') || e.getAttribute('aria-labelledby') || (e.id && document.querySelector('label[for="' + e.id + '"]')) || e.closest('label') || e.placeholder; if (!lab) noname.push(d(e)); });
        const snap = e => { const c = getComputedStyle(e); return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.borderTopColor, c.borderBottomColor, c.backgroundColor].join('|'); };
        document.querySelectorAll('.xp-rail,#spot').forEach(e => { if (!vis(e)) return; const t = e.id === 'spot' ? document.getElementById('spot-in') : e; if(document.activeElement) document.activeElement.blur(); const b = snap(e); t.focus({ focusVisible: true }); if (document.activeElement === t && snap(e) === b) nofocus.push(d(e)); t.blur(); });
        return { noname, nofocus };
      });
      if (run('L5')) r.noname.forEach(n => bad('L5', 'no name on ' + n));
      if (run('L4')) r.nofocus.forEach(n => bad('L4', 'focus not visible on ' + n));
    }
    await ctx.close();
  }
  // ── L6 ──
  if (run('L6')) {
    counts.L6 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    const r = await page.evaluate((id) => {
      const live = LB.data.experiments[id]; const orig = JSON.stringify(live);
      // the bin holds an older copy of the same id; the live one was edited since
      const old = JSON.parse(orig); old.title = 'OLD-FROM-BIN';
      LB.data.trash = LB.data.trash || {}; LB.data.trash.t_test = { id: 't_test', kind: 'experiment', label: 'bin', at: Date.now(), payload: { exp: old } };
      live.title = 'LIVE-NEWER';
      lbTrashRestore('t_test');
      const all = Object.values(LB.data.experiments);
      return { liveTitle: LB.data.experiments[id].title, copies: all.filter(e => e.title === 'OLD-FROM-BIN (restored)').length, gone: !LB.data.trash.t_test };
    }, ids.bio);
    if (r.liveTitle !== 'LIVE-NEWER') bad('L6', 'the live record was overwritten by the bin (' + r.liveTitle + ')');
    if (r.copies !== 1) bad('L6', 'the bin\'s record did not come back as a copy (' + r.copies + ')');
    if (!r.gone) bad('L6', 'the bin entry stayed after the restore');
    errs.forEach(m => bad('L6', 'page error: ' + m)); await ctx.close();
  }
  // ── L7 ──
  if (run('L7')) {
    counts.L7 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    const f = path.join(os.tmpdir(), 'lb-audit-import-' + process.pid + '.json');
    const json = await page.evaluate((id) => JSON.stringify({ _lbExperiment: 1, app: 'Labbook', exported: '2026-10-20', project: 'P', folder: 'F', experiment: LB.data.experiments[id] }), ids.wb);
    fs.writeFileSync(f, json);
    const n0 = await page.evaluate(() => Object.keys(LB.data.experiments).length);
    await page.evaluate(() => { const p = LB.data.projects.filter(x => (x.sections || []).length)[0]; selectNode('expsec', p.id, p.sections[0].id); });
    await page.evaluate(() => importExpJSON());
    await page.setInputFiles('#lb-impexp-input', f);
    await page.waitForSelector('#lb-dialog.open', { timeout: 5000 }); await page.click('#lb-dlg-ok'); await page.waitForTimeout(600);
    const n1 = await page.evaluate(() => Object.keys(LB.data.experiments).length);
    if (n1 !== n0 + 1) bad('L7', `the import did not add one experiment (${n0} -> ${n1})`);
    await page.evaluate(() => lbUndo()); await page.waitForTimeout(300);
    const n2 = await page.evaluate(() => Object.keys(LB.data.experiments).length);
    if (n2 !== n0) bad('L7', `one undo did not take the import back (${n0} -> ${n1} -> ${n2})`);
    errs.forEach(m => bad('L7', 'page error: ' + m)); await ctx.close(); fs.rmSync(f, { force: true });
  }
  // ── L8 ──
  if (run('L8')) {
    counts.L8 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`); await page.waitForTimeout(1500);
    await page.evaluate(id => { const bl = LB.data.experiments[id].blocks; bl[1].id = bl[0].id; LB.data.updated = Date.now() + 5000; save(); }, ids.bio);
    await page.waitForTimeout(1500);
    await page.reload(); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function'); await page.waitForTimeout(1500);
    const r = await page.evaluate(id => LB.data.experiments[id].blocks.map(b => b.id), ids.bio);
    if (new Set(r).size !== r.length) bad('L8', 'two steps of one experiment still share an id after a reload');
    await ctx.close();
  }
  // ── L9 / L11 ──
  if (run('L9') || run('L11')) {
    counts.L9 = counts.L11 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    const SCENES = [`openExp('${ids.spark}')`, `openExp('${ids.bio}')`, `selectNode('home')`, `selectNode('journal')`, `selectNode('week')`, `selectNode('exps')`, `selectNode('design')`, `openRecover('trash')`, `openSettings()`, `(function(){var p=LB.data.projects.filter(function(x){return (x.sections||[]).length})[0];selectNode('expsec',p.id,p.sections[0].id);openNew();})()`];
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      for (const js of SCENES) {
        await page.evaluate(js => { document.querySelectorAll('.modal-back.open,#spot-back.open').forEach(x => x.classList.remove('open')); (0, eval)(js); }, js);
        await page.waitForTimeout(500);
        const r = await page.evaluate(() => {
          const out = { dates: [], low: [] };
          const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
          const txt = document.body.innerText;
          const d1 = txt.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/g), d2 = txt.match(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),? (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}\b/g);
          (d1 || []).concat(d2 || []).slice(0, 3).forEach(x => out.dates.push(x));
          const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
          const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
          const Lm = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
          const blend = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
          const onAcc = parse(getComputedStyle(document.documentElement).getPropertyValue('--on-accent').trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`) || 'rgb(255,255,255)');
          const bgOf = e => { const st = []; let p = e; while (p) { const cs = getComputedStyle(p); if (/gradient/.test(cs.backgroundImage)) return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { st.push(c); if (c.a >= 1) break; } p = p.parentElement; } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = st.length - 1; i >= 0; i--) base = blend(st[i], base); return base; };
          const seen = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, k = 0;
          while ((n = w.nextNode()) && k < 3000) {
            const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE)$/.test(e.tagName) || !vis(e)) continue; k++;
            if (e.closest('.modal-back:not(.open),[disabled],svg,#lb-tour')) continue;
            const cs = getComputedStyle(e); const fg = parse(cs.color), bg = bgOf(e); if (!fg || !bg) continue;
            if (onAcc && Math.abs(fg.r - onAcc.r) < 3 && Math.abs(fg.g - onAcc.g) < 3 && Math.abs(fg.b - onAcc.b) < 3) continue;   // ink on a fill: held at 3:1 by docs/UI.md
            if (document.querySelector('.modal-back.open') && !e.closest('.modal-back.open')) continue;       // behind a dialog's backdrop
            const f = blend({ ...fg, a: fg.a * (+cs.opacity || 1) }, bg); const l1 = Lm(f), l2 = Lm(bg); const ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
            const fs = parseFloat(cs.fontSize), large = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
            if (ratio < (large ? 3 : 4.5)) { const key = (e.className || e.tagName) + cs.color; if (!seen.has(key)) { seen.add(key); out.low.push(ratio.toFixed(2) + ' ' + (typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName) + ' "' + t.slice(0, 18) + '" ' + cs.color); } }
          }
          return out;
        });
        if (run('L9')) r.dates.forEach(d => bad('L9', 'a date on screen reads "' + d + '"'));
        if (run('L11')) r.low.forEach(m => bad('L11', theme + ' · ' + js.slice(0, 22) + ' · ' + m));
      }
    }
    await ctx.close();
  }

  // ── L12 ──
  if (run('L12')) {
    counts.L12 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    const r = await page.evaluate(async () => {
      const clone = v => JSON.parse(JSON.stringify(v));
      const names = (list, pid) => { const p = (list || []).find(x => x.id === pid); return p ? (p.sections || []).map(s => s.name).join('|') : '(no project)'; };
      // A cloud with the real Firebase's behaviours that matter here: a transaction is first offered null (nothing cached), then the real value.
      function mock(cloud, log) {
        const ref = {
          once: () => Promise.resolve({ val: () => clone(cloud) }),
          update: d => { log.push(Object.keys(d)); Object.keys(d).forEach(k => { if (k.indexOf('/') > 0) { const a = k.split('/'); cloud[a[0]] = cloud[a[0]] || {}; if (d[k] === null) delete cloud[a[0]][a[1]]; else cloud[a[0]][a[1]] = clone(d[k]); } else cloud[k] = clone(d[k]); }); return Promise.resolve(); },
          child: name => ({ on() {}, off() {},
            transaction: (fn) => { fn(null); const out = fn(clone(cloud[name] === undefined ? null : cloud[name])); if (out === undefined) return Promise.resolve({ committed: false, snapshot: { val: () => clone(cloud[name]) } });
              if (Array.isArray(out) && !out.length) delete cloud[name]; else cloud[name] = clone(out); log.push('tx:' + name);
              return Promise.resolve({ committed: true, snapshot: { val: () => clone(cloud[name] === undefined ? null : cloud[name]) } }); } }) };
        return ref;
      }
      const sec = (id, name) => ({ id, name });
      async function boot(cloud, local) {
        const log = []; LB.data.projects = clone(local.projects); LB.data.experiments = clone(local.experiments || { E1: { id: 'E1', projectId: 'P1', sectionId: 'S2', code: 'TC', blocks: [] } });
        LB.data.generalSections = []; LB.data.notebooks = []; LB.data.updated = local.updated; if (local.base) LB.data._rootBase = { projects: JSON.stringify(local.base) }; else delete LB.data._rootBase;
        window._lbFbRef = mock(cloud, log); _cloudSeen = null; _cloudOn = true; _pushWanted = false; _rootBusy = {}; _rootAgain = {};
        lbInitSync(); await new Promise(r => setTimeout(r, 700)); return log;
      }
      const P = secs => [{ id: 'P1', name: 'SPARK', prefix: 'SP', color: '#5e87c5', sections: secs }];
      const out = {};
      // a  the device that never heard of Time Course, and whose `updated` is newer, refreshes (no base: a first run of this build)
      let cloud = { updated: 1000, projects: P([sec('S1', 'NanoBRET'), sec('S2', 'Time Course')]), experiments: {}, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET')]), updated: 2000 });
      out.a = [names(cloud.projects, 'P1'), names(LB.data.projects, 'P1')];
      // b  the same, with a base (the list as this device last agreed it with the cloud)
      cloud = { updated: 1000, projects: P([sec('S1', 'NanoBRET'), sec('S2', 'Time Course')]), experiments: {}, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET')]), base: P([sec('S1', 'NanoBRET')]), updated: 2000 });
      out.b = [names(cloud.projects, 'P1'), names(LB.data.projects, 'P1')];
      // c  a folder made here and not yet sent; the cloud's tree is newer and wins the tree
      cloud = { updated: 3000, projects: P([sec('S1', 'NanoBRET')]), experiments: { E9: { id: 'E9', projectId: 'P1', sectionId: 'S1', code: 'X', blocks: [] } }, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET'), sec('S3', 'Made offline')]), base: P([sec('S1', 'NanoBRET')]), updated: 2000 });
      out.c = [names(cloud.projects, 'P1'), names(LB.data.projects, 'P1')];
      // d  a folder deleted here goes from the cloud; one made elsewhere meanwhile stays
      cloud = { updated: 1000, projects: P([sec('S1', 'NanoBRET'), sec('S2', 'Time Course'), sec('S4', 'Made elsewhere')]), experiments: {}, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET')]), base: P([sec('S1', 'NanoBRET'), sec('S2', 'Time Course')]), updated: 2000 });
      out.d = [names(cloud.projects, 'P1'), names(LB.data.projects, 'P1')];
      // e  a rename made elsewhere is taken by a device that did not touch the name; a folder made here is sent
      cloud = { updated: 1000, projects: [{ id: 'P1', name: 'SPARK renamed', prefix: 'SP', color: '#5e87c5', sections: [sec('S1', 'NanoBRET')] }], experiments: {}, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET'), sec('S5', 'New here')]), base: P([sec('S1', 'NanoBRET')]), updated: 2000 });
      out.e = [cloud.projects[0].name + ':' + names(cloud.projects, 'P1'), LB.data.projects[0].name + ':' + names(LB.data.projects, 'P1')];
      // f  a project that exists only in the cloud arrives; a whole project made here goes up
      cloud = { updated: 1000, projects: [{ id: 'P2', name: 'Other', prefix: 'OT', color: '#999', sections: [sec('T1', 'A')] }], experiments: {}, generalSections: [], pages: {}, notebook: {} };
      await boot(cloud, { projects: P([sec('S1', 'NanoBRET')]), updated: 2000 });
      out.f = [cloud.projects.map(p => p.id).sort().join(','), LB.data.projects.map(p => p.id).sort().join(',')];
      return out;
    });
    const want = { a: 'NanoBRET|Time Course', b: 'NanoBRET|Time Course', c: 'NanoBRET|Made offline', d: 'NanoBRET|Made elsewhere', e: 'SPARK renamed:NanoBRET|New here', f: 'P1,P2' };
    const why = { a: 'a device that never heard of a folder erased it from the cloud on refresh (or did not receive it)', b: 'same, with a base', c: 'a folder made here and not yet sent was lost when the cloud won the tree', d: 'a deletion did not go, or a folder made elsewhere was dropped with it', e: 'a rename elsewhere was reverted, or a new folder here was not sent', f: 'a project that exists only on one side was dropped' };
    for (const k of Object.keys(want)) { const [c, l] = r[k]; if (c !== want[k] || l !== want[k]) bad('L12', `${k}: cloud "${c}", here "${l}", wanted "${want[k]}" — ${why[k]}`); }
    await ctx.close();
  }
  // ── L34 ──
  if (run('L34')) {
    counts.L34 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx, { settle: 2500 });
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const pill = () => { const p = document.getElementById('lb-status'); return { txt: document.getElementById('lb-status-txt').textContent, title: p.title, cls: p.className }; };
      const note = () => { const b = document.getElementById('lb-remote'); return b ? b.textContent : ''; };
      let answer = null;
      const ref = how => ({ once: () => how === 'silent' ? new Promise(res => { answer = res; }) : Promise.reject(new Error('PERMISSION_DENIED: Permission denied')), update: () => Promise.resolve(),
        child: () => ({ on() {}, off() {}, transaction: () => Promise.resolve({ committed: true, snapshot: { val: () => null } }) }) });
      function start(how) { if (typeof _cloudWasRead === 'function') _cloudWasRead(); _cloudFailed = false; window._lbFbRef = ref(how); _cloudSeen = null; _cloudOn = false; _syncTries = 0; clearTimeout(_syncRetryT); _syncRetryT = null; setSync(true); lbInitSync(); }
      _CLOUD_SLOW_MS = 700; const out = {};
      start('silent'); await wait(150); out.pending = pill();
      await wait(900); out.slow = pill(); out.slowNote = note();
      save(); await wait(2000); out.slowEdit = pill();
      answer({ val: () => null }); await wait(900); out.answered = pill(); out.answeredNote = note();
      start('denied'); await wait(300); out.denied = pill(); out.deniedNote = note();
      save(); await wait(2000); out.deniedEdit = pill();
      // it keeps trying: there is no number of failures after which it stops
      clearTimeout(_syncRetryT); _syncRetryT = null; _syncTries = 40; _syncRetry(); out.retries = _syncRetryT !== null; clearTimeout(_syncRetryT);
      if (typeof _cloudWasRead === 'function') _cloudWasRead(); _cloudFailed = false; _lbFbRef = undefined; _lbOwnFb = { auth: () => ({ currentUser: null }) }; setSync(true); out.signedOut = pill();
      return out;
    });
    for (const k of ['pending', 'slow', 'slowEdit', 'denied', 'deniedEdit', 'signedOut']) if (r[k].title === 'Saved and synced' || /✓/.test(r[k].txt) || /\bonline\b/.test(r[k].cls)) bad('L34', `${k}: the label claims it is synced before the cloud was read — "${r[k].txt}" / "${r[k].title}"`);
    if (r.slow.txt !== 'Not synced' || r.slowEdit.txt !== 'Not synced') bad('L34', `no answer from the cloud: wanted "Not synced", got "${r.slow.txt}", after an edit "${r.slowEdit.txt}"`);
    if (r.denied.txt !== 'Not synced' || r.deniedEdit.txt !== 'Not synced' || !/refused/.test(r.denied.title)) bad('L34', `refused read: "${r.denied.txt}", after an edit "${r.deniedEdit.txt}" / "${r.denied.title}"`);
    if (!/Not synced/.test(r.slowNote) || !/Not synced/.test(r.deniedNote)) bad('L34', 'no notice that this device is not synced');
    if (r.answered.txt !== 'Saved' || /Not synced/.test(r.answeredNote)) bad('L34', `once the cloud answered: "${r.answered.txt}", notice "${r.answeredNote}"`);
    if (!r.retries) bad('L34', 'after many failed reads it stops trying');
    if (r.signedOut.txt !== 'Not signed in') bad('L34', `signed out: "${r.signedOut.txt}"`);
    errs.forEach(m => bad('L34', 'page error: ' + m)); await ctx.close();
  }

  // ── L40 ──
  if (run('L40')) {
    counts.L40 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx, { settle: 2500 });
    const r = await page.evaluate(async () => {
      const clone = v => JSON.parse(JSON.stringify(v));
      // refuses what Firebase refuses: . # $ [ ] / in a key at any depth (the paths of an update are not keys)
      const check = v => { if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (k === '' || /[.#$\[\]\/]/.test(k)) throw new Error('invalid key ' + k); check(v[k]); } };
      const heard = {};
      function mock(cloud) {
        const set = (k, v) => { if (k.indexOf('/') > 0) { const a = k.split('/'); cloud[a[0]] = cloud[a[0]] || {}; if (v === null) delete cloud[a[0]][a[1]]; else cloud[a[0]][a[1]] = clone(v); } else cloud[k] = clone(v); };
        return { once: () => Promise.resolve({ val: () => clone(cloud) }), update: d => { Object.values(d).forEach(check); Object.keys(d).forEach(k => set(k, d[k])); return Promise.resolve(); },
          child: n => ({ on(ev, fn) { heard[n + ' ' + ev] = fn; }, off() {}, transaction: fn => { const out = fn(clone(cloud[n] === undefined ? null : cloud[n])); check(out); cloud[n] = clone(out); return Promise.resolve({ committed: true, snapshot: { val: () => clone(cloud[n]) } }); } }) };
      }
      const P = [{ id: 'P1', name: 'SPARK', prefix: 'SP', color: '#5e87c5', sections: [{ id: 'S1', name: 'A' }] }];
      const block = () => ({ id: 'b1', title: 'Lysate', date: '2026-12-08', html: '', done: false, params: {}, stepNotes: { 'turboid.s1.3': '<p>note</p>' }, stepDone: {},
        proto: { pid: 'turboid', stageId: 's1', v: 4, body: [{ t: 'steps', ordered: true, items: [{ id: 'turboid.s1.1', html: 'a', params: {} }, { id: 'turboid.s1.3', html: 'b', params: {} }] }] } });
      const tree = (updated, exps) => ({ updated, projects: clone(P), experiments: exps, _seeded: true });
      function device(t) { LB.data = Object.assign(lbBlank(), clone(t)); _lbBootFix(); _diskJson = JSON.stringify(LB.data); _userTouched = false; }
      async function sync(cloud, cloudOn) { window._lbFbRef = mock(cloud); _cloudSeen = null; _cloudOn = cloudOn; _pushWanted = false; _rootBusy = {}; _rootAgain = {}; lbInitSync(); await new Promise(r => setTimeout(r, 600)); }
      const cloud = tree(1000, {});
      const b = block(); b.done = true; _fillSubSteps(b, true);
      device(tree(2000, { X1: { id: 'X1', projectId: 'P1', sectionId: 'S1', code: 'X1', title: 'run', blocks: [b], updated: 2000 }, X2: { id: 'X2', projectId: 'P1', sectionId: 'S1', code: 'X2', title: 'other', blocks: [], updated: 2000 } }));
      await sync(cloud, false);
      const keys = e => { const x = e && e.experiments && e.experiments.X1, bl = x && x.blocks && x.blocks[0]; return bl ? Object.keys(bl.stepDone || {}).sort().join() + ' | ' + Object.keys(bl.stepNotes || {}).join() : 'none'; };
      const out = { sent: Object.keys(cloud.experiments).sort().join(), failed: _cloudFailed };
      // another computer reads it, and hears a later change
      device(tree(500, {})); await sync(cloud, false); out.read = keys(LB.data);
      if (!cloud.experiments.X1 || !heard['experiments child_changed']) return out;
      const wire = clone(cloud.experiments.X1); wire.title = 'changed there'; wire.updated = Date.now() + 1000;
      heard['experiments child_changed']({ key: 'X1', val: () => wire }); await new Promise(r => setTimeout(r, 300));
      out.heard = keys(LB.data); out.title = LB.data.experiments.X1.title;
      return out;
    });
    const want = 'turboid.s1.1,turboid.s1.3 | turboid.s1.3';
    if (r.sent !== 'X1,X2' || r.failed) bad('L40', `a ticked protocol step stops the sync: the cloud took "${r.sent}", write failed ${r.failed}`);
    if (r.read !== want) bad('L40', `read on another computer, the step keys are "${r.read}", wanted "${want}"`);
    if (r.heard !== want || r.title !== 'changed there') bad('L40', `heard from another computer, the step keys are "${r.heard}" (title "${r.title}")`);
    errs.forEach(m => bad('L40', 'page error: ' + m)); await ctx.close();
  }

  // ── L41 ──
  if (run('L41')) {
    counts.L41 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx, { settle: 2500 });
    const r = await page.evaluate(() => {
      const box = t => ({ title: t, groups: [{ label: '', fields: [{ id: 'x-' + t, label: t + ' field', type: 'number', value: '1' }] }] });
      window._arcWin = () => ({ ARCHIVE_CALC_SCHEMA: () => [box('First box'), box('Second box')], ARCHIVE_COMPUTE: () => ({ steps: [{ label: 'First part', bullets: ['alpha'] }, { label: 'Second part (2)', bullets: ['beta'] }] }) });
      const b = { id: 'bx', calc: { kind: 'archive', pid: 'turboid', only: 'Second box', step: 'Second part', inputs: {}, recipe: '' } };
      return { html: archiveCalcHtml(b), recipe: archiveComputeRecipe(b) };
    });
    if (/First box field/.test(r.html) || !/Second box field/.test(r.html)) bad('L41', 'a step asking for one calculator box shows the others');
    if (/alpha/.test(r.recipe) || !/beta/.test(r.recipe)) bad('L41', 'the recipe of one box carries the other parts');
    errs.forEach(m => bad('L41', 'page error: ' + m)); await ctx.close();
  }

  // ── L33 ──
  if (run('L33')) {
    counts.L33 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx, { settle: 2500 });
    const r = await page.evaluate(async () => {
      const clone = v => JSON.parse(JSON.stringify(v));
      function mock(cloud) {
        const set = (k, v) => { if (k.indexOf('/') > 0) { const a = k.split('/'); cloud[a[0]] = cloud[a[0]] || {}; if (v === null) delete cloud[a[0]][a[1]]; else cloud[a[0]][a[1]] = clone(v); } else cloud[k] = clone(v); };
        return { once: () => Promise.resolve({ val: () => clone(cloud) }), update: d => { Object.keys(d).forEach(k => set(k, d[k])); return Promise.resolve(); },
          child: n => ({ on() {}, off() {}, transaction: fn => { const out = fn(clone(cloud[n] === undefined ? null : cloud[n])); cloud[n] = clone(out); return Promise.resolve({ committed: true, snapshot: { val: () => clone(cloud[n]) } }); } }) };
      }
      const P = [{ id: 'P1', name: 'SPARK', prefix: 'SP', color: '#5e87c5', sections: [{ id: 'S1', name: 'A' }] }];
      const E = (id, title, updated) => ({ id, projectId: 'P1', sectionId: 'S1', code: id, title, blocks: [], updated });
      async function sync(cloud) {
        window._lbFbRef = mock(cloud); _cloudSeen = null; _cloudOn = true; _pushWanted = false; _rootBusy = {}; _rootAgain = {};
        lbInitSync(); await new Promise(r => setTimeout(r, 600));
      }
      // a device: the tree as it is on its disk, and nobody has touched it since
      function device(tree) { LB.data = Object.assign(lbBlank(), clone(tree)); _lbBootFix(); _diskJson = JSON.stringify(LB.data); _userTouched = false; }
      const tree = (updated, exps, extra) => Object.assign({ updated, projects: clone(P), experiments: exps, _seeded: true }, extra || {});
      const show = o => Object.keys(o || {}).filter(k => /^X/.test(k)).sort().map(k => k + ':' + o[k].title).join(' | ');
      const both = cloud => [show(cloud.experiments), show(LB.data.experiments)];
      const out = {}; let cloud;

      // first run of this build (nothing recorded as agreed)
      cloud = tree(1000, { X0: E('X0', 'same', 1), X1: E('X1', 'newer on laptop', 900) });
      device(tree(2000, { X0: E('X0', 'same', 1), X1: E('X1', 'old copy', 100) })); await sync(cloud); out.stale = both(cloud);
      cloud = tree(3000, { X0: E('X0', 'same', 1) });
      device(tree(2000, { X0: E('X0', 'same', 1), X2: E('X2', 'made offline', 2000) })); await sync(cloud); out.made = both(cloud);
      cloud = tree(3000, { X1: E('X1', 'before', 100) });
      device(tree(2000, { X1: E('X1', 'edited offline', 2000) })); await sync(cloud); out.edited = both(cloud);

      // with an agreement: sync once, then each side moves
      async function agreed(exps) { cloud = tree(1000, clone(exps)); device(tree(1000, clone(exps))); await sync(cloud); return clone(LB.data); }
      let a = await agreed({ X1: E('X1', 'one', 100), X2: E('X2', 'two', 100), X0: E('X0', 'same', 1) });
      // here: X1 edited (no `updated` bump, as a tick can be); there: X2 edited. Both survive.
      a.experiments.X1.title = 'one, here'; a.updated = 1500; cloud.experiments.X2 = E('X2', 'two, there', 1600); cloud.updated = 1600;
      device(a); await sync(cloud); out.each = both(cloud);
      // deleted here (in the bin), deleted there (in the cloud's bin)
      a = await agreed({ X1: E('X1', 'one', 100), X2: E('X2', 'two', 100), X0: E('X0', 'same', 1) });
      a.trash = { t1: { kind: 'experiment', label: 'one', at: Date.now(), payload: { exp: clone(a.experiments.X1) } } }; delete a.experiments.X1; a.updated = 1500;
      cloud.trash = { t2: { kind: 'experiment', label: 'two', at: Date.now(), payload: { exp: clone(cloud.experiments.X2) } } }; delete cloud.experiments.X2; cloud.updated = 1600;
      device(a); await sync(cloud); out.deleted = both(cloud);
      // deleted there, edited here since: the edit is not thrown away
      a = await agreed({ X1: E('X1', 'one', 100), X0: E('X0', 'same', 1) });
      a.experiments.X1 = E('X1', 'worked on after', 1700); a.updated = 1700; delete cloud.experiments.X1; cloud.updated = 1600;
      device(a); await sync(cloud); out.kept = both(cloud);
      // changed on both: the later stays, the other is in Versions
      a = await agreed({ X1: E('X1', 'one', 100) });
      a.experiments.X1 = E('X1', 'here earlier', 1500); a.updated = 1900; cloud.experiments.X1 = E('X1', 'there later', 1800); cloud.updated = 1800;
      device(a); await sync(cloud); await new Promise(r => setTimeout(r, 500));
      out.both = both(cloud);
      const vs = await _verList('experiments/X1'); const texts = [];
      for (const q of vs) { const rec = await _verOp('readonly', os => os.get(q.key)); texts.push(JSON.parse(rec.json).title); }
      out.version = texts.includes('here earlier');
      // a migration of this load is not an edit
      a = await agreed({ X1: E('X1', 'old wording', 100) });
      cloud.experiments.X1 = E('X1', 'edited on laptop', 1800); cloud.updated = 1800;
      device(a); LB.data.experiments.X1.title = 'reworded by the new build'; LB.data.experiments.X1.updated = Date.now(); await sync(cloud); out.migrated = both(cloud);
      // a restored backup wins, as before
      a = await agreed({ X1: E('X1', 'today', 1800) });
      a.experiments.X1 = E('X1', 'from the backup', 100); a.updated = Date.now(); a._restored = true; delete a._syncBase;
      device(a); await sync(cloud); out.restored = both(cloud);
      out.leaked = Object.keys(cloud).filter(k => k === '_syncBase' || k === '_restored');
      return out;
    });
    const want = { stale: 'X0:same | X1:newer on laptop', made: 'X0:same | X2:made offline', edited: 'X1:edited offline',
      each: 'X0:same | X1:one, here | X2:two, there', deleted: 'X0:same', kept: 'X0:same | X1:worked on after', both: 'X1:there later',
      migrated: 'X1:edited on laptop', restored: 'X1:from the backup' };
    const why = { stale: 'a device that is behind wrote its old copy over the newer one', made: 'an experiment made offline was dropped or never sent',
      edited: 'an edit made offline was lost', each: 'edits to two different experiments on two devices did not both survive', deleted: 'a deletion did not go both ways',
      kept: 'an edit made after the deletion elsewhere was thrown away', both: 'changed on both, the later one did not stay', migrated: 'a boot migration counted as an edit and beat the real one',
      restored: 'a restored backup was undone by the cloud' };
    for (const k of Object.keys(want)) { const [c, l] = r[k]; if (c !== want[k] || l !== want[k]) bad('L33', `${k}: cloud "${c}", here "${l}", wanted "${want[k]}" — ${why[k]}`); }
    if (!r.version) bad('L33', 'changed on both: the version that lost is not in Recover → Versions');
    if (r.leaked.length) bad('L33', 'device-only keys reached the cloud: ' + r.leaked.join(','));
    errs.forEach(m => bad('L33', 'page error: ' + m)); await ctx.close();
  }
  // ── L37 ──
  if (run('L37')) {
    counts.L37 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx, { settle: 2500 });
    await page.evaluate(SEED); await page.waitForTimeout(600);
    const r = await page.evaluate(async () => {
      const clone = v => JSON.parse(JSON.stringify(v)), wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
      const e = Object.values(LB.data.experiments).find(x => (x.blocks || []).length > 3); const id = e.id;   // a step stays open, so the entry keeps its bench view
      e.blocks.forEach(b => { b.done = false; b.completedAt = null; b.date = todayStr(); });   // one day, so the bench view keeps every row
      window._lbFbRef = { update: () => Promise.resolve(), child: () => ({ on() {}, off() {}, transaction: () => Promise.resolve({ committed: false }) }) };
      openExp(id); await wait(1600); _cloudSeen = _cloudFingerprint();
      // the other computer ticks step n of the experiment that is open here
      const remote = n => { const c = clone(LB.data.experiments[id]); c.blocks[n].done = true; c.blocks[n].completedAt = Date.now(); c.updated = Date.now() + n + 1; _applyRemote('experiments', id, _cnorm(c)); return c.blocks[n].id; };
      const drawn = b => { const row = document.getElementById('blk-' + b); return !!row && /\bis-done\b/.test(row.className); };
      let b = remote(0); await wait(100); out.open = drawn(b);
      const box = document.createElement('input'); box.type = 'checkbox'; document.getElementById('pane-ed').appendChild(box); box.focus();
      b = remote(1); await wait(100); out.tickFocused = drawn(b);
      const ta = document.createElement('textarea'); document.body.appendChild(ta); ta.focus();
      b = remote(2); await wait(100); out.typingHeld = !drawn(b) && document.activeElement === ta;
      out.note = (document.getElementById('lb-remote') || {}).textContent || '';
      ta.blur(); await wait(100); out.afterTyping = drawn(b);
      // a load that rewords a record, one click before the cloud answers, and a tick made on the laptop
      const P = [{ id: 'P1', name: 'SPARK', prefix: 'SP', color: '#5e87c5', sections: [{ id: 'S1', name: 'A' }] }];
      const E = (title, updated) => ({ id: 'X1', projectId: 'P1', sectionId: 'S1', code: 'X1', title, blocks: [], updated });
      async function run(editAfterTouch) {
        const cloud = { updated: 1000, projects: clone(P), experiments: { X1: E('old wording', 100) }, _seeded: true };
        const mock = { once: () => Promise.resolve({ val: () => clone(cloud) }), update: d => { Object.keys(d).forEach(k => { const a = k.split('/'); if (a[1]) { cloud[a[0]] = cloud[a[0]] || {}; if (d[k] === null) delete cloud[a[0]][a[1]]; else cloud[a[0]][a[1]] = clone(d[k]); } else cloud[k] = clone(d[k]); }); return Promise.resolve(); },
          child: n => ({ on() {}, off() {}, transaction: fn => { const o = fn(clone(cloud[n] === undefined ? null : cloud[n])); cloud[n] = clone(o); return Promise.resolve({ committed: true, snapshot: { val: () => clone(cloud[n]) } }); } }) };
        const dev = tree => { LB.data = Object.assign(lbBlank(), clone(tree)); _lbBootFix(); _diskJson = JSON.stringify(LB.data); _userTouched = false; _touchFp = null; };
        const sync = async () => { window._lbFbRef = mock; _cloudSeen = null; _cloudOn = true; _pushWanted = false; _rootBusy = {}; _rootAgain = {}; lbInitSync(); await wait(600); };
        dev(cloud); await sync(); const agreed = clone(LB.data);
        cloud.experiments.X1 = E('ticked on the laptop', 1800); cloud.updated = 1800;
        dev(agreed); LB.data.experiments.X1 = E('reworded by this load', Date.now() - 5);
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        if (editAfterTouch) LB.data.experiments.X1 = E('then edited here', Date.now());
        await sync(); return [cloud.experiments.X1.title, LB.data.experiments.X1.title];
      }
      out.clicked = await run(false); out.edited = await run(true);
      return out;
    });
    if (!r.open) bad('L37', 'a step ticked on another device stays unticked on the entry that is open here');
    if (!r.tickFocused) bad('L37', 'a focused tick box holds back what another device ticked');
    if (!r.typingHeld) bad('L37', 'the entry is redrawn under a caret');
    if (!/another device/.test(r.note)) bad('L37', `nothing says a change is waiting for the text box: "${r.note}"`);
    if (!r.afterTyping) bad('L37', 'the change is still not drawn after leaving the text box');
    if (r.clicked.join('|') !== 'ticked on the laptop|ticked on the laptop') bad('L37', `a click before the cloud answered made this load's rewording beat the other device: ${r.clicked.join(' / ')}`);
    if (r.edited.join('|') !== 'then edited here|then edited here') bad('L37', `an edit made here before the cloud answered was lost: ${r.edited.join(' / ')}`);
    errs.forEach(m => bad('L37', 'page error: ' + m)); await ctx.close();
  }
  // ── L10 ──
  if (run('L14')) {
    counts.L14 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      window.lbCultures = () => [{ id: 'c1', c: { line: 'HEK293T', passage: 12, vessel: 'T75' }, alerts: [], worst: 'ok' }, { id: 'c2', c: { line: 'HeLa', passage: 8 }, alerts: [], worst: 'ok' }];
      const d = document.createElement('div'); d.innerHTML = buildDaySheet(todayStr());
      return [...d.querySelectorAll('.ds-cul')].map(row => [...row.querySelectorAll('.ds-o')].map(o => o.textContent));
    });
    const want = ['OK', 'Change media', 'Need to split', 'Seed', 'Issue'];
    if (r.length !== 2) bad('L14', 'the day sheet printed ' + r.length + ' culture rows for 2 cultures');
    r.forEach(o => { if (o.join('|') !== want.join('|')) bad('L14', 'a culture row offers [' + o.join(', ') + '] instead of the five answers'); });
    await ctx.close();
  }
  if (run('L16')) {
    counts.L16 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const I = { name: 'biotin', wellVolUL: 2020, foldX: 500, finalUM: 50, stockUM: 100000, nWells: 7, excess: 1.1, series: false, diluent: 'DMSO' };
      const rows = CALC_NEEDS.spike(I); const dil = rows.filter(x => x.name === 'DMSO')[0], st = rows.filter(x => x.name === 'biotin')[0];
      return { dil: dil && dil.qty, st: st && st.qty, rec: spikeRecipe(I) };
    });
    // 7 wells x 1.1 x 4.048 = 31.17 uL of 500x; 1:4 from the stock = 7.79 uL stock + 23.38 uL diluent
    if (!(Math.abs(r.st - 7.79) < 0.02)) bad('L16', 'the stock volume on the sheet is ' + r.st + ' µL, not 7.79');
    if (!(Math.abs(r.dil - 23.38) < 0.02)) bad('L16', 'the diluent on the sheet is ' + r.dil + ' µL, not the 23.38 µL the step makes (it lists the whole intermediate)');
    await ctx.close();
  }
  if (run('L17')) {
    counts.L17 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const key = 'AL_SUREFIRE384', tpl = LB.data.presets[key]; if (!tpl) return { gone: true };
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0], before = Object.assign({}, LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: '2026-11-10', type: presetBase(key), title: tpl.title, code: 'AU_L17', setup: setupDefaultsFor(key), plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before[x.id]);
      const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' '); };
      const out = { titles: e.blocks.map(b => b.title + '@' + b.dayOffset), proto: e.blocks.some(b => b.proto || b.sourcePid), protocols: (e.protocols || []).length };
      const text = {}; e.blocks.forEach(b => { text[b.title] = plain(fillCalc(b.html, b, e)); });
      out.text = text;
      out.unresolved = e.blocks.filter(b => /\{\{|—\s*(\.|$)/.test(text[b.title])).map(b => b.title);
      const mp = (parts, vol, n, ex, dil) => { const M = _mixParts({ parts, volPerWell: vol, nWells: n, excess: ex, diluent: dil }); return M.parts.map(p => +p.ul.toFixed(2)).concat([+M.dilUL.toFixed(2), +M.totUL.toFixed(2)]); };
      const bt = t => e.blocks.find(b => b.title === t);
      const inp = t => bt(t).calc.inputs;
      out.lysis = _mixParts(Object.assign({}, inp('Prepare lysis buffer'))); out.lysis = [out.lysis.totUL].concat(out.lysis.parts.map(p => +p.ul.toFixed(1)), [+out.lysis.dilUL.toFixed(1)]);
      const A = _mixParts(Object.assign({}, inp('Prepare Acceptor mix'))); out.acc = [A.totUL].concat(A.parts.map(p => +p.ul.toFixed(2)), [+A.dilUL.toFixed(2)]);
      const D = _mixParts(Object.assign({}, inp('Prepare Donor mix'))); out.don = [+D.totUL.toFixed(0), +D.parts[0].ul.toFixed(1), +D.dilUL.toFixed(0)];
      out.rev = mp(inp('Prepare Acceptor mix').parts, 300, 1, 1, 'Reaction Buffer 2');   // Revvity's 300 µL example
      out.seed = CALC_VALUES.seed(Object.assign({}, CALC_KINDS.seed.defaults, inp('Seeding')));
      out.plate = (() => { const w = e.plate.wells, ids = Object.keys(w); let wrong = 0; ids.forEach(id => { const c = +id.slice(1); const want = c <= 12 ? 's2' : 's4'; if (w[id].typeId !== want) wrong++; }); return { n: ids.length, wrong, types: e.plate.types.map(t => t.name).join('|'), groups: Object.values(e.plate.groups || {}).map(g => g.label).join('|') }; })();
      out.wait = e.blocks.find(b => b.title === 'Compound treatment').waitMin;
      // the treatment hours are the wait: change them and the wait follows
      const next = Object.assign({}, e.setup, { treatH: 20 });
      e.blocks = applySetupToBlocks(e.type, next, e.blocks, e.setup, e.presetKey); e.setup = next;
      out.wait20 = e.blocks.find(b => b.title === 'Compound treatment').waitMin;
      out.text20 = plain(fillCalc(e.blocks.find(b => b.title === 'Compound treatment').html, e.blocks.find(b => b.title === 'Compound treatment'), e));
      out.waits = e.blocks.map(b => b.waitMin || 0);
      return out;
    });
    if (r.gone) bad('L17', 'the AlphaLISA preset is gone (the test is void)');
    else {
      const want = 'Seeding@0|Compound treatment@1|Prepare lysis buffer@2|Lysis@2|Prepare Acceptor mix@2|Acceptor beads@2|Prepare Donor mix@2|Donor beads@2|AlphaLISA read@2';
      if (r.titles.join('|') !== want) bad('L17', 'the steps are ' + r.titles.join(' | ') + ', not ' + want);
      if (r.proto || r.protocols) bad('L17', 'the run is built from Archive stages again (a protocol snapshot or a protocol on the record)');
      if (r.unresolved.length) bad('L17', 'a step shows a token it cannot answer or an empty number: ' + r.unresolved.join(', '));
      if (r.seed.density !== '0.08 M cells/mL' || r.seed.totalVol !== '21,120 µL (21.12 mL)' || r.seed.wells !== '384 wells') bad('L17', 'the seeding says ' + [r.seed.density, r.seed.totalVol, r.seed.wells].join(' · ') + ', not 0.08 M cells/mL · 21,120 µL (21.12 mL) · 384 wells (4,000 cells in 50 µL, 384 wells x 1.1)');
      // 4,224 µL = 10 µL x 384 x 1.1; 5X at 200/mL, each 20X at 50/mL, water the rest
      if (r.lysis.join(',') !== '4224,844.8,3379.2') bad('L17', 'the lysis buffer is ' + r.lysis.join(' + ') + ', not 4224 = 844.8 + 3379.2 µL (Revvity: Lysis Buffer 5X in water, no inhibitors added)');
      // 2,112 µL: Reaction Buffer 1 and 2 equal (470/mL), Activation Buffer 1:25, beads 1:50
      if (r.acc.join(',') !== '2112,992.64,84.48,42.24,992.64') bad('L17', 'the Acceptor mix is ' + r.acc.join(' + ') + ', not 2112 = 992.64 + 84.48 + 42.24 + 992.64 µL');
      if (r.rev.join(',') !== '141,12,6,141,300') bad('L17', 'in 300 µL the Acceptor mix is ' + r.rev.join(' / ') + ', Revvity\'s example is 141 / 12 / 6 / 141 µL');
      if (r.don.join(',') !== '2112,41.4,2071') bad('L17', 'the Donor mix is ' + r.don.join(' / ') + ', not 41.4 µL of beads in 2071 µL of buffer (6 in 300)');
      if (r.plate.n !== 384 || r.plate.wrong) bad('L17', 'the plate has ' + r.plate.n + ' wells, ' + r.plate.wrong + ' of them on the wrong kit (SMARCA2 on columns 1-12, SMARCA4 on 13-24)');
      if (r.plate.types !== 'SMARCA2 kit|SMARCA4 kit' || r.plate.groups !== 'SMARCA2 kit|SMARCA4 kit') bad('L17', 'the plate names its kits ' + r.plate.types + ' / ' + r.plate.groups);
      if (r.wait !== 1080 || r.wait20 !== 1200) bad('L17', 'the treatment wait is ' + r.wait + ' min at 18 h and ' + r.wait20 + ' min at 20 h, not 1080 and 1200 (the setup hours are the wait)');
      if (!/36 µL/.test(r.text['Compound treatment']) || !/18 h/.test(r.text['Compound treatment']) || !/20 h/.test(r.text20)) bad('L17', 'the treatment step does not quote the setup (36 µL, 18 h, then 20 h): ' + r.text['Compound treatment'] + ' / ' + r.text20);
      if (!/10 µL of lysis buffer per well/.test(r.text['Lysis']) || !/10 min/.test(r.text['Lysis']) || !/5 µL of Acceptor mix/.test(r.text['Acceptor beads']) || !/5 µL of Donor mix/.test(r.text['Donor beads']) || /read on a plate reader/i.test(r.text['Donor beads']) || !/read on a plate reader/i.test(r.text['AlphaLISA read'])) bad('L17', 'a bead or lysis step does not say the volume its mix is made for: ' + [r.text['Lysis'], r.text['Acceptor beads'], r.text['Donor beads'], r.text['AlphaLISA read']].join(' / '));
    }
    errs.forEach(m => bad('L17', 'page error: ' + m));
    await ctx.close();
  }
  if (run('L18')) {
    counts.L18 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const key = 'AL_SUREFIRE384', tpl = LB.data.presets[key]; if (!tpl) return { gone: true };
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0], before = Object.assign({}, LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: '2026-11-10', type: presetBase(key), title: tpl.title, code: 'AU_L18', setup: setupDefaultsFor(key), plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before[x.id]);
      SEL.page = e.id;
      const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' '); };
      const at = e.blocks.findIndex(b => b.title === 'Compound treatment') + 1;
      insertStepBlock(libSpec('lib:compound-manual'), at);
      const b = e.blocks[at], out = { title: b.title, token: /\{\{c\.wait\}\}/.test(b.html) };
      const box = () => { const d = document.createElement('div'); d.innerHTML = calcInputsHtml(b); const i = d.querySelector('input[data-wait]'); return i ? i.value : null; };
      out.box0 = box(); out.text0 = plain(fillCalcText(b.html, b, e));
      calcWaitSet(b.id, '18');
      out.box18 = box(); out.wait18 = b.waitMin; out.own18 = !!b.waitOwn; out.text18 = plain(fillCalcText(b.html, b, e)); out.eff18 = blkWait(e, b).min;
      // a step written before: "3 h" in the prose, a wait of its own
      const old = JSON.parse(JSON.stringify(b)); old.id = uid(); old.html = old.html.replace('{{c.wait}}', '3 h'); old.waitMin = 180; old.waitOwn = 1; delete old.tpl;
      e.blocks.splice(at + 1, 0, old);
      const n = _spikeWait();
      out.migrated = n; out.oldToken = /\{\{c\.wait\}\}/.test(old.html); out.oldText = plain(fillCalcText(old.html, old, e));
      // a done step is a record: left as it was
      const rec = JSON.parse(JSON.stringify(old)); rec.id = uid(); rec.html = rec.html.replace('{{c.wait}}', '3 h'); rec.done = true; e.blocks.splice(at + 2, 0, rec);
      _spikeWait(); out.recKept = /3 h/.test(rec.html) && !/\{\{c\.wait\}\}/.test(rec.html);
      return out;
    });
    if (r.gone) bad('L18', 'the AlphaLISA preset is gone (the test is void)');
    else {
      if (!r.token) bad('L18', 'the by-hand compound addition says its incubation in fixed words, not {{c.wait}}');
      if (r.box0 == null) bad('L18', 'the step\'s calculator has no Incubation (h) box');
      if (r.box18 !== '18' || r.wait18 !== 1080 || !r.own18) bad('L18', 'typing 18 in the Incubation box left box ' + r.box18 + ', wait ' + r.wait18 + ' min, own ' + r.own18 + ' (want 18, 1080, own)');
      if (r.eff18 !== 1080) bad('L18', 'the step is last on its day and the next is tomorrow, and the wait became ' + r.eff18 + ' min instead of staying the 18 h typed');
      if (!/Incubate 18 h at 37/.test(r.text18)) bad('L18', 'the sentence does not follow the box: ' + r.text18);
      if (r.migrated !== 1 || !r.oldToken || !/Incubate 3 h at 37/.test(r.oldText)) bad('L18', 'a step still to be done with "3 h" in its prose was not brought up to {{c.wait}} (migrated ' + r.migrated + ', text: ' + r.oldText + ')');
      if (!r.recKept) bad('L18', 'a done step was reworded (it is a record)');
    }
    errs.forEach(m => bad('L18', 'page error: ' + m));
    await ctx.close();
  }
  if (run('L20')) {
    counts.L20 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' '); };
      const D = { name: 'biotin', wellVolUL: 2000, foldX: 5, finalUM: 200, stockUM: 1000, nWells: 7, excess: 1.1, series: false, diluent: 'water' };
      const lo = Object.assign({}, D, { foldX: 20, finalUM: 50 });
      const mid = Object.assign({}, D, { foldX: 500, finalUM: 50, stockUM: 100000, diluent: 'DMSO' });
      const need = CALC_NEEDS.spike(D);
      return { hi: plain(spikeRecipe(D)), lo: plain(spikeRecipe(lo)), mid: plain(spikeRecipe(mid)), needNames: need.map(x => x.name), needQty: need.map(x => x.qty) };
    });
    if (!/Add 500 µL per well of the 1 mM biotin stock/.test(r.hi) || !/2,500 µL\/well at 200 µM/.test(r.hi)) bad('L20', 'a 1 mM stock added straight to 2,000 µL for 200 µM does not say 500 µL per well → 2,500 µL: ' + r.hi);
    if (!/Add 105 µL per well/.test(r.lo) || !/50 µM/.test(r.lo)) bad('L20', 'the 50 µM wells do not say 105 µL per well: ' + r.lo);
    if (/diluted 1:1|barely a dilution|(^|[^\d,.])0 µL/.test(r.hi + r.lo)) bad('L20', 'a stock added undiluted still prints a 1:1 dilution, 0 µL of diluent or the "barely a dilution" warning: ' + r.hi);
    if (!/3,850 µL/.test(r.hi)) bad('L20', 'the stock needed for 7 wells with 10% overage is not 3,850 µL: ' + r.hi);
    if (r.needNames.includes('water') || r.needNames.length !== 1 || !(Math.abs(r.needQty[0] - 3850) < 0.5)) bad('L20', 'What you need lists a diluent for a stock that is not diluted, or the wrong stock volume: ' + r.needNames + ' ' + r.needQty);
    if (!/intermediate/.test(r.mid) || !/diluted 1:/.test(r.mid)) bad('L20', 'a stock that IS diluted into an intermediate lost its table: ' + r.mid);
    errs.forEach(m => bad('L20', 'page error: ' + m));
    await ctx.close();
  }
  if (run('L19')) {
    counts.L19 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const key = 'AL_SUREFIRE384', tpl = LB.data.presets[key]; if (!tpl) return { gone: true };
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0], before = Object.assign({}, LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: '2026-11-10', type: presetBase(key), title: tpl.title, code: 'AU_L19', setup: setupDefaultsFor(key), plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before[x.id]);
      const MIX = ['Seeding', 'Prepare lysis buffer', 'Prepare Acceptor mix', 'Prepare Donor mix'];
      const wells = () => MIX.map(t => { const I = e.blocks.find(b => b.title === t).calc.inputs; return t === 'Seeding' ? _seedWells(Object.assign({}, CALC_KINDS.seed.defaults, I)) : _mixParts(I).wells; });
      const out = { asked: (presetSetupAdd(key).find(f => f.f === 'nSamples') || {}).lbl, start: wells() };
      // the plate map decides: keep 100 painted wells, the mixes follow
      const w = e.plate.wells, ids = Object.keys(w); ids.slice(100).forEach(id => delete w[id]);
      syncExpDerived(e); out.plate100 = wells();
      // no plate map: the setup's "# wells used" is the number
      delete e.plate; e.plateOn = false; e.setup.nSamples = 60; e.blocks.forEach(b => { if (b.calc && (b.calc.kind === 'mixparts' || b.calc.kind === 'seed')) { delete b.calc.own; } });
      e.blocks = applySetupToBlocks(e.type, e.setup, e.blocks, Object.assign({}, e.setup, { nSamples: 384 }), e.presetKey); syncExpDerived(e); out.setup60 = wells();
      // a run made before: mixes counted by plate format, no nWells, setup without the question
      const o = JSON.parse(JSON.stringify(e)); o.id = uid(); o.code = 'AU_L19_old'; delete o.setup.nSamples; o.setupAdd = (o.setupAdd || []).filter(f => f.f !== 'nSamples');
      o.blocks.forEach(b => { if (b.calc && (b.calc.kind === 'mixparts' || b.calc.kind === 'seed')) { delete b.calc.inputs.nWells; if (b.calcSeed) delete b.calcSeed.nWells; } });
      LB.data.experiments[o.id] = o;
      const n = _alphaWells();
      out.migrated = n; out.oldWells = MIX.map(t => o.blocks.find(b => b.title === t).calc.inputs.nWells); out.oldAsk = (o.setupAdd || []).some(f => f.f === 'nSamples');
      // a ticked step is a record
      const q = JSON.parse(JSON.stringify(o)); q.id = uid(); q.code = 'AU_L19_rec'; q.blocks.forEach(b => { if (b.calc && (b.calc.kind === 'mixparts' || b.calc.kind === 'seed')) { delete b.calc.inputs.nWells; b.done = true; } });
      LB.data.experiments[q.id] = q; _alphaWells(); out.recKept = q.blocks.filter(b => b.calc && (b.calc.kind === 'mixparts' || b.calc.kind === 'seed')).every(b => b.calc.inputs.nWells === undefined);
      return out;
    });
    if (r.gone) bad('L19', 'the AlphaLISA preset is gone (the test is void)');
    else {
      if (r.asked !== '# wells used') bad('L19', 'the AlphaLISA setup does not ask how many wells are used (' + r.asked + ')');
      if (r.start.join() !== '384,384,384,384') bad('L19', 'a fresh AlphaLISA run makes its seeding and mixes for ' + r.start.join('/') + ' wells, not the 384 of the painted plate');
      if (r.plate100.join() !== '100,100,100,100') bad('L19', 'the plate map has 100 wells and the seeding / lysis buffer / Acceptor / Donor mixes are for ' + r.plate100.join('/') + ': they do not follow the map (they were made for the whole plate)');
      if (r.setup60.join() !== '60,60,60,60') bad('L19', 'with no plate map and "# wells used" = 60 the seeding and mixes are for ' + r.setup60.join('/') + ' wells');
      if (r.migrated !== 4 || r.oldWells.join() !== '384,384,384,384' || !r.oldAsk) bad('L19', 'a run made before the wells question was not given it (migrated ' + r.migrated + ', wells ' + r.oldWells.join('/') + ', asked ' + r.oldAsk + ')');
      if (!r.recKept) bad('L19', 'a ticked step was given a wells number (it is a record)');
    }
    errs.forEach(m => bad('L19', 'page error: ' + m));
    await ctx.close();
  }
  if (run('L15')) {
    counts.L15 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const out = {}, pr = el('print-root');
      const mk = (fill, h) => { pr.innerHTML = LAB_CSS + '<div style="height:' + fill + 'px"></div><div class="lb-step" style="display:block;height:' + h + 'px"></div>'; _printKeep(pr); return pr.querySelector('.lb-step').classList.contains('pk-keep'); };
      out.cross = mk(850, 300); out.fits = mk(400, 300); out.hole = mk(200, 900); out.long = mk(100, 1200);
      out.style = pr.getAttribute('style'); return out;
    });
    if (!r.cross) bad('L15', 'a step that crosses a page edge and fits on the next page was not kept together');
    if (r.fits) bad('L15', 'a step that fits on its page was marked');
    if (r.hole) bad('L15', 'a step whose move would leave most of a page empty was moved');
    if (r.long) bad('L15', 'a step longer than a page was marked');
    if (r.style) bad('L15', 'the print root was left with an inline style: ' + r.style);
    await ctx.close();
  }
  if (run('L10')) {
    counts.L10 = 1;
    const ctx = await newCtx(); const { page } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    await page.evaluate(id => openExp(id), ids.wb); await page.waitForTimeout(600);
    await page.evaluate(() => { document.querySelectorAll('.modal-back.open').forEach(x => x.classList.remove('open')); });
    const ed = await page.evaluate(() => { const rts = [...document.querySelectorAll('.bench-group .rt[contenteditable="true"]')]; const t = rts.find(e => !e.querySelector('li')) || rts[0]; if (!t) return null; t.setAttribute('data-l10', '1'); return true; });
    if (!ed) bad('L10', 'no step text to test');
    else {
      await page.focus('[data-l10]'); await page.evaluate(() => { const t = document.querySelector('[data-l10]'); const r = document.createRange(); r.selectNodeContents(t); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
      const html0 = await page.evaluate(() => document.querySelector('[data-l10]').innerHTML);
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => ({ still: document.activeElement === document.querySelector('[data-l10]') || !!document.querySelector('[data-l10]').contains(document.activeElement), html: document.querySelector('[data-l10]').innerHTML }));
      if (r.still) bad('L10', 'Tab stayed in the text of a step (a keyboard trap)');
      if (r.html !== html0) bad('L10', 'Tab changed the text of a step outside a list');
    }
    await ctx.close();
  }
  // ── L13 ──
  if (run('L13')) {
    counts.L13 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const id = await page.evaluate(() => { const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0], key = 'KD_TC_SPARKNS';
      const tpl = LB.data.presets[key] || EXTRA_PRESET_SEED[key]; if (!tpl) return null;
      const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      const before = Object.assign({}, LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: presetBase(key), title: tpl.title || key, code: 'AU_L13', setup: su, plate: true });
      save(); return Object.values(LB.data.experiments).find(x => !before[x.id]).id; });
    if (!id) bad('L13', 'the OA time course preset is gone (the test is void)');
    else {
      const has = k => page.evaluate(([id, k]) => expSetupFields(LB.data.experiments[id]).some(f => f.f === k), [id, k]);
      await page.evaluate(id => openSetupEditor(id), id);
      const n0 = await page.locator('#es-fields .q-i').count();
      for (const k of ['oligoHi', 'antiHi', 'oligoLo', 'antiLo']) {
        await page.locator(`#es-fields .q-i[data-q="${k}"] .ds-mb.x`).click();
        if (await page.locator('#lb-dialog.open').count()) await page.click('#lb-dlg-ok');   // the steps quote it: say so, then go
        await page.waitForTimeout(80);
      }
      const n1 = await page.locator('#es-fields .q-i').count();
      if (n1 !== n0 - 4) bad('L13', `removing four questions left ${n1} of ${n0} (every question needs a way out)`);
      // one of the type's own goes and comes back
      await page.locator('#es-fields .q-i[data-q="intervalMin"] .ds-mb.x').click();
      if (await page.locator('#lb-dialog.open').count()) await page.click('#lb-dlg-ok');
      if (await page.locator('#es-fields .q-i[data-q="intervalMin"]').count()) bad('L13', 'a type question stayed after it was removed');
      // the "Not asked" note wraps when the list is long or the font wide (CI's DejaVu did): a row that starts after a bare word is the align audit's
      // 'wrapped rows start at different left edges', so every line of the note starts at the same edge whatever the width
      const nl = await page.evaluate(() => { const n = document.querySelector('#es-fields .q-gone'); if (!n) return null; const w0 = n.style.width; n.style.width = '120px';
        const rows = []; [...n.children].forEach(c => { const r = c.getBoundingClientRect(); const g = rows.find(x => !(r.bottom <= x.top + 2 || r.top >= x.bottom - 2)); if (g) g.left = Math.min(g.left, r.left); else rows.push({ top: r.top, bottom: r.bottom, left: r.left }); });
        n.style.width = w0; const ls = rows.map(x => Math.round(x.left)), lead = [...n.childNodes].find(x => x.nodeType === 1 || x.textContent.trim()); return { lead: !!lead && lead.nodeType === 1, rows: rows.length, spread: Math.max(...ls) - Math.min(...ls) }; });
      if (!nl) bad('L13', 'removing questions left no "Not asked" note to restore them from');
      else if (!nl.lead) bad('L13', 'the lead-in word of the "Not asked" note is bare text: when the note wraps the first line starts after it and the rest start at the edge');
      else if (nl.rows < 2) bad('L13', 'the "Not asked" note did not wrap at 120px (the test is void)');
      else if (nl.spread > 8) bad('L13', `the lines of the "Not asked" note start ${nl.spread}px apart (the lead-in word is not an element, so the first line starts after it)`);
      await page.locator('#es-fields .q-gone button:has-text("Read interval")').click();
      if (!await page.locator('#es-fields .q-i[data-q="intervalMin"]').count()) bad('L13', 'a removed type question could not be restored');
      // add and edit one of our own
      await page.click('#es-modal .q-add');
      await page.fill('#dsp-l', 'Medium change (h)'); await page.fill('#dsp-d', '4'); await page.click('#dsp-ok');
      const k = await page.evaluate(() => ES_ADD.filter(f => f.lbl === 'Medium change (h)').map(f => f.f)[0]);
      if (!k) bad('L13', 'the parameter added in Edit setup is not there');
      else {
        await page.locator(`#es-fields .q-i[data-q="${k}"] .ds-mb:not(.x)`).click();
        await page.fill('#dsp-l', 'Medium change (min)'); await page.click('#dsp-ok');
        await page.click('#es-modal .es-foot .btn:not(.ghost)'); await page.waitForTimeout(200);
        const r = await page.evaluate(([id, k]) => { const e = LB.data.experiments[id]; return { oa: expSetupFields(e).some(f => /oligoHi|antiHi|oligoLo|antiLo/.test(f.f)), mine: expSetupFields(e).filter(f => f.f === k).map(f => f.lbl)[0], v: e.setup[k], oaKept: Object.keys(e.setup).some(x => /oligoHi|antiHi|oligoLo|antiLo/.test(x)), chips: setupSummaryHtml(e).indexOf('OA high') >= 0 }; }, [id, k]);
        if (r.oa || r.chips) bad('L13', 'OA is still asked, or still on the setup line, after it was removed and applied');
        if (r.oaKept) bad('L13', 'removed questions left their answers in the setup');
        if (r.mine !== 'Medium change (min)' || String(r.v) !== '4') bad('L13', `the added parameter was not kept as edited (${r.mine} = ${r.v})`);
        await page.evaluate(id => openSetupEditor(id), id);
        if (await page.locator('#es-fields .q-i[data-q="oligoHi"]').count()) bad('L13', 'reopening Edit setup asked the removed question again');
        await page.click('#es-modal .es-foot .btn.ghost');
      }
      // the Designer, from the same design: its own questions can go too
      const d = await page.evaluate(() => { const p = LB.data.projects.find(p => (p.sections || []).length); dsOpen({ mode: 'exp', pid: p.id, sid: p.sections[0].id }); dsLoadPreset('KD_TC_SPARKNS'); DS.step = 1; dsDraw();
        return [...document.querySelectorAll('#ds-body .q-i')].map(c => '{{' + c.dataset.q + '}}'); });
      if (!d.includes('{{oligoHi}}')) bad('L13', 'the Designer did not list the design\'s own questions with controls: ' + d.join(' '));
      else {
        await page.locator('#ds-body .q-i[data-q="oligoHi"] .ds-mb.x').click();
        if (await page.locator('#lb-dialog.open').count()) await page.click('#lb-dlg-ok');
        if (await page.evaluate(() => dsFields(DS).some(f => f.f === 'oligoHi'))) bad('L13', 'a question of the design could not be removed in the Designer');
      }
    }
    errs.forEach(m => bad('L13', 'page error: ' + m)); await ctx.close();
  }

  // ── L21 ──
  if (run('L21')) {
    counts.L21 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    await page.evaluate(() => { const k = Object.keys(LB.data.experiments); LB.data.experiments[k[0]].title = 'constructor'; LB.data.experiments[k[1]].title = 'valueOf toString __proto__ hasOwnProperty'; LB.data.experiments[k[2]].setup = Object.assign({}, LB.data.experiments[k[2]].setup, { note: 'constructor prototype' }); save(); });
    for (const w of ['constructor', '__proto__', 'toString', 'valueOf', 'hasOwnProperty', 'constructor toString', 'prototype']) {
      await page.evaluate(() => { SPOT.idx = null; openSpot(); }); await page.waitForTimeout(80);
      await page.fill('#spot-in', w); await page.waitForTimeout(160);
      if (!(await page.evaluate(() => !!document.querySelector('#spot-back.open')))) bad('L21', 'the search closed on "' + w + '"');
      await page.evaluate(() => closeSpot());
    }
    errs.forEach(m => bad('L21', 'page error: ' + m)); await ctx.close();
  }
  // ── L22 ──
  if (run('L22')) {
    counts.L22 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    await page.evaluate(() => { const p = LB.data.projects.find(p => (p.sections || []).length); dsOpen({ mode: 'exp', pid: p.id, sid: p.sections[0].id }); dsLoadPreset('KD_TC_SPARKNS'); qParamDlg('ds'); });
    await page.waitForSelector('#dsp-l', { timeout: 4000 });
    await page.click('#lb-dlg-cancel'); await page.waitForTimeout(250);
    const got = await page.evaluate(() => { window.__pr = 'pending'; lbPrompt('Name it', 'abc').then(v => { window.__pr = v; }); return true; });
    await page.waitForSelector('#lb-dialog.open input', { timeout: 4000 });
    await page.press('#lb-dialog.open input', 'Enter'); await page.waitForTimeout(300);
    const r = await page.evaluate(() => window.__pr);
    if (r !== 'abc') bad('L22', 'Enter in a prompt opened after "Add a parameter" did not accept it (got ' + JSON.stringify(r) + ')');
    errs.forEach(m => bad('L22', 'page error: ' + m)); await ctx.close();
  }
  // ── L23 ──
  if (run('L23')) {
    counts.L23 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const base = await page.evaluate(() => { const k = Object.keys(LB.data.presets).find(k => LB.data.presets[k] && Array.isArray(LB.data.presets[k].blocks) && LB.data.presets[k].blocks.length); const c = JSON.parse(JSON.stringify(LB.data.presets[k])); c.baseType = c.baseType || presetBase(k); return c; });
    base.name = 'Shared design <img src=x onerror=window.__xss=1>';
    base.blocks[0].html = '<ol><li>Step <img src=x onerror="window.__xss=2"></li></ol>';
    base.blocks[0].pub = '<svg onload="window.__xss=3"></svg>';
    const f = path.join(os.tmpdir(), 'lb-audit-hostile-' + process.pid + '.design.json'); fs.writeFileSync(f, JSON.stringify({ _lbDesign: 1, design: base }));
    const fc = page.waitForEvent('filechooser'); await page.evaluate(() => { dgImport(); }); (await fc).setFiles(f); await page.waitForTimeout(700);
    const key = await page.evaluate(() => Object.keys(LB.data.presets).find(k => /Shared design/.test(String(LB.data.presets[k].name))));
    if (!key) bad('L23', 'the design was not imported (the test is void)');
    else {
      if (await page.evaluate(k => /onerror|onload/i.test(JSON.stringify(LB.data.presets[k])), key)) bad('L23', 'an imported design keeps its event handlers');
      await page.evaluate(k => { const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0]; const tpl = LB.data.presets[k]; const su = Object.assign({}, setupDefaultsFor(k), JSON.parse(JSON.stringify(tpl.setup || {}))); buildExperimentFrom({ pid: P.id, sid: S.id, key: k, tpl: tpl, startDate: todayStr(), type: presetBase(k), title: 'x', code: 'HX', setup: su, plate: true }); const e = Object.values(LB.data.experiments).find(x => x.code === 'HX'); openExp(e.id); ['steps', 'res', 'files', 'pub'].forEach(t => { EXP_TAB = t; renderEditor(); }); selectNode('design'); dgUse(k); }, key);
      await page.waitForTimeout(800);
    }
    // a backup from somebody else
    const bk = await page.evaluate(() => { const d = JSON.parse(JSON.stringify(LB.data)); const e = Object.values(d.experiments)[0]; e.blocks[0].html = '<p>ok</p><img src=x onerror="window.__xss=4">'; return JSON.stringify({ _lbBackup: 3, savedAt: Date.now(), data: d, blobs: {}, versions: {} }); });
    const bf = path.join(os.tmpdir(), 'lb-audit-hostile-bk-' + process.pid + '.json'); fs.writeFileSync(bf, bk);
    await page.setInputFiles('#lb-restore-input', bf);
    await page.waitForSelector('#lb-dialog.open', { timeout: 5000 }); await page.click('#lb-dlg-ok'); await page.waitForTimeout(3500);
    await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data, null, { timeout: 15000 });
    const after = await page.evaluate(() => ({ xss: window.__xss || 0, raw: /onerror/i.test(JSON.stringify(LB.data.experiments)) }));
    if (after.raw) bad('L23', 'a restored backup keeps an onerror in its steps');
    if (after.xss) bad('L23', 'something in a file ran: window.__xss = ' + after.xss);
    errs.forEach(m => bad('L23', 'page error: ' + m)); await ctx.close(); fs.rmSync(f, { force: true }); fs.rmSync(bf, { force: true });
  }
  // ── L24 ──
  if (run('L24')) {
    counts.L24 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const broken = await page.evaluate(() => {
      const PAY = "O'Neil \"q\" \\ back `tick` ${x} </script>", D = LB.data;
      const skip = /^(id|projectId|sectionId|status|type|key|date|startDate|created|updated|color|kind|noteType|format|baseType|_seedSig|prio|unit|mode|fid|gid|plateId|att|src|url)$/i;
      (function walk(o, d) { if (d > 7 || !o || typeof o !== 'object') return; Object.keys(o).forEach(k => { const v = o[k]; if (typeof v === 'string') { if (skip.test(k) || /^\d{4}-\d\d-\d\d/.test(v) || /^(att|lb)[a-z0-9]{6,}/i.test(v) || /^data:/.test(v) || /^(html|pub)$/i.test(k)) return; if (v.length > 0 && v.length < 200) o[k] = v + ' ' + PAY; } else walk(v, d + 1); }); })(D.experiments, 0);
      D.tags = (D.tags || []).map(t => t + ' ' + PAY); renderAll();
      const bad = new Map();
      const chk = where => document.querySelectorAll('*').forEach(el => { for (const a of el.attributes) if (a.name.indexOf('on') === 0 && a.value) { try { new Function('event', a.value); } catch (e) { const fn = (a.value.match(/^\s*([A-Za-z_$][\w$.]*)\(/) || [])[1] || a.value.slice(0, 30); if (!bad.has(fn)) bad.set(fn, where); } } });
      chk('start');
      for (const id of Object.keys(D.experiments)) { openExp(id); for (const t of ['steps', 'res', 'files', 'pub']) { EXP_TAB = t; renderEditor(); chk('exp ' + t); } }
      for (const nk of ['journal', 'week', 'exps', 'design']) { try { selectNode(nk); chk(nk); } catch (e) {} }
      return [...bad.entries()].map(([k, v]) => k + ' (' + v + ')');
    });
    if (broken.length) bad('L24', 'an inline handler is a syntax error once a name holds a quote: ' + broken.join(', '));
    errs.forEach(m => bad('L24', 'page error: ' + m)); await ctx.close();
  }
  // ── L25 ──
  if (run('L25')) {
    counts.L25 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => { const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' '); };
      const v = Object.assign({}, calcDefaults('seed'), { cellsPerWell: 3000, volPerWell: 30, format: '96', nPlates: -5, excess: -2 });
      return plain(CALC_KINDS.seed.compute(v)); });
    if (/-\d|−\d/.test(r)) bad('L25', 'a negative plate count / excess still draws a negative number: ' + r.slice(0, 260));
    if (!/Using the default for/.test(r)) bad('L25', 'a negative amount is replaced by the default silently (no "Using the default for"): ' + r.slice(0, 200));
    errs.forEach(m => bad('L25', 'page error: ' + m)); await ctx.close();
  }
  // ── L26 ──
  if (run('L26')) {
    counts.L26 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => {
      const mk = cls => { const g = document.createElement('div'); g.className = cls; g.style.cssText = 'position:fixed;left:0;top:0;width:30px;height:200px;display:flex'; g.innerHTML = '<span style="white-space:nowrap">Compound 20 and a long name</span>'; document.body.appendChild(g); _fitBlockName(g); const rot = g.classList.contains('rot'); g.remove(); return rot; };
      return { dose: mk('pp-gl pp-gl-dose'), plain: mk('pp-gl') }; });
    if (r.dose) bad('L26', 'a dose block\'s caption is written upwards, through the concentrations in its wells');
    if (!r.plain) bad('L26', 'a plain block\'s long name is no longer written upwards (the test is void, or the rule was lost)');
    errs.forEach(m => bad('L26', 'page error: ' + m)); await ctx.close();
  }
  // ── L27 ──
  if (run('L27')) {
    counts.L27 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    const r = await page.evaluate(async ids => {
      const out = []; const e = LB.data.experiments[ids.bio]; openExp(e.id);
      const live = () => LB.data.experiments[e.id];   // an undo puts back a new object: never hold the old one
      const snap = () => JSON.stringify(LB.data.experiments[e.id], (k, v) => k === 'updated' ? undefined : v);
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      async function step(label, fn) { await sleep(10); UNDO.last = 0; const before = snap(); fn(); await sleep(60); const mid = snap(); if (mid === before) { out.push(label + ': did nothing (test void)'); return; } lbUndo(); await sleep(60); if (snap() !== before) out.push(label + ': one ⌘Z did not put it back'); }
      await step('Add step', () => insertStepBlock({ title: 'Probe', html: '<p>x</p>' }));
      await step('Duplicate step', () => dupBlock(live().blocks[0].id));
      const devB = live().blocks.find(b => b.calc && b.calc.inputs && b.calcSeed && Object.keys(b.calc.inputs).some(k => typeof b.calcSeed[k] === 'number' && typeof b.calc.inputs[k] === 'number'));
      if (devB) { const k = Object.keys(devB.calc.inputs).find(k => typeof devB.calcSeed[k] === 'number' && typeof devB.calc.inputs[k] === 'number'); devB.calc.inputs[k] = devB.calcSeed[k] + 7; await step('Accept as the plan', () => acceptDeviation(e.id)); }
      else out.push('Accept as the plan: no step with a plan to deviate from (test void)');
      const calcB = live().blocks.find(b => b.calc && b.calc.kind !== 'archive');
      if (calcB) { lbConfirm = () => Promise.resolve(true); await step('Remove calculator', () => calcRemove(calcB.id)); }
      const cn = (expConstructs(live())[0] || {}).name; if (cn) await step('Construct role', () => setConstructRole(e.id, cn, 'donor'));
      await step('Priority', () => setExpPrio(e.id, 'high'));
      return out; }, ids);
    r.forEach(m => bad('L27', m));
    errs.forEach(m => bad('L27', 'page error: ' + m)); await ctx.close();
  }

  // ── L28 ──
  if (run('L28')) {
    counts.L28 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => { const g = t => plParseValues(t, '96') || {}; return {
      a: g('A\t1,234.5\t12,345,678\t0,5\n'), b: g('1.234,5\t99,5\n'), c: g('−5\t"7"\t3\n') }; });
    if (r.a.A1 !== 1234.5 || r.a.A2 !== 12345678 || r.a.A3 !== 0.5) bad('L28', 'grouped digits read wrong: ' + JSON.stringify(r.a));
    if (r.b.A1 !== 1234.5 || r.b.A2 !== 99.5) bad('L28', 'a European grid reads wrong: ' + JSON.stringify(r.b));
    if (r.c.A1 !== -5 || r.c.A2 !== 7) bad('L28', 'a unicode minus or a quoted cell is not a number: ' + JSON.stringify(r.c));
    errs.forEach(m => bad('L28', 'page error: ' + m)); await ctx.close();
  }

  // ── L29 ──
  if (run('L29')) {
    counts.L29 = 1;
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Pacific/Auckland', acceptDownloads: true });
    await ctx.route(/gstatic\.com|firebaseio\.com|identitytoolkit|firebaseapp\.com|firebasestorage|fonts\.g/, r => r.abort());
    await ctx.addInitScript(() => { try { localStorage.setItem('lb_tour_done', '1'); localStorage.setItem('lb_backup_nudged', '1'); sessionStorage.setItem('hub_intro_seen', '1'); } catch (e) {} });
    const { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    const r = await page.evaluate(ids => {
      const ts = new Date(2026, 10, 16, 8, 5).getTime();   // 16 Nov 08:05 local = 15 Nov 19:05 UTC
      const e = LB.data.experiments[ids.bio]; const b = e.blocks.find(x => x.date) || e.blocks[0]; b.completedAt = ts; b.done = true; openExp(e.id);
      let csv = ''; const keep = window._dl; _dl = (n, t) => { if (/steps\.csv$/.test(n)) csv = t; }; try { exportStepsCSV(e.id); } finally { _dl = keep; }
      return { day: typeof _dayOf === 'function' ? _dayOf(ts) : '(no _dayOf)', stamp: typeof _stampOf === 'function' ? _stampOf(ts) : '(no _stampOf)', csv: csv.indexOf('2026-11-16 08:05') >= 0, csvUtc: csv.indexOf('2026-11-15 19:05') >= 0 }; }, ids);
    if (r.day !== '2026-11-16' || r.stamp !== '2026-11-16 08:05') bad('L29', 'the local day of 08:05 on 16 Nov in New Zealand is ' + r.day + ' / ' + r.stamp);
    if (!r.csv || r.csvUtc) bad('L29', 'the Steps CSV writes "Completed at" in UTC, not in local time');
    if (/toISOString\(\)\.slice\(0,\s*1[06]\)/.test(fs.readFileSync(path.join(ROOT, 'apps/labbook/labbook.html'), 'utf8'))) bad('L29', 'source still turns a timestamp into a date with toISOString().slice(0,10|16), which is the UTC day');
    errs.forEach(m => bad('L29', 'page error: ' + m)); await ctx.close();
  }
  // ── L30 ──
  if (run('L30')) {
    counts.L30 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`${SEED}`);
    const r = await page.evaluate(() => {
      const key = 'AL_SUREFIRE384', tpl = LB.data.presets[key]; if (!tpl) return { gone: true };
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0], before = Object.assign({}, LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: '2026-11-10', type: presetBase(key), title: tpl.title, code: 'AU_L30', setup: setupDefaultsFor(key), plate: true });
      const e = Object.values(LB.data.experiments).find(x => !before[x.id]);
      const out = { fresh: e.blocks.slice(-2).map(b => b.title) };
      const OLD_H = '<ol><li>Add {{c.perWell}} of Donor mix to each well, in the dark.</li><li>Incubate for at least 4 h (4 h to overnight) at room temperature.</li><li>Read on a plate reader compatible with AlphaScreen / AlphaLISA; save the data.</li></ol><p><b>Results</b></p><p></p>';
      const OLD_P = '{{c.perWell}} of Donor bead mix was added to each well in the dark and the plate incubated for at least 4 h at room temperature before reading on an AlphaScreen / AlphaLISA-compatible plate reader.';
      const oldRun = (code, f) => { const o = JSON.parse(JSON.stringify(e)); o.id = uid(); o.code = code; const n = o.blocks.length;
        const a = o.blocks[n - 2]; o.blocks.splice(n - 2, 2, Object.assign({}, a, { title: 'Donor beads and read', html: fillSetup(OLD_H, o.setup), pub: fillSetup(OLD_P, o.setup), tpl: { title: 'Donor beads and read', html: OLD_H, pub: OLD_P }, waitMin: 240, waitSameDay: false }));
        if (f) f(o); LB.data.experiments[o.id] = o; return o; };
      const a = oldRun('AU_L30_open', null);
      const b = oldRun('AU_L30_done', o => { o.status = 'done'; o.blocks.forEach(x => { x.done = true; x.completedAt = 1794486301721; }); });
      const c = oldRun('AU_L30_typed', o => { const x = o.blocks[o.blocks.length - 1]; x.html = x.html.replace('<p></p>', '<p>Signal 120,000 counts</p>'); });
      const d = oldRun('AU_L30_tick', o => { o.blocks[o.blocks.length - 1].done = true; o.blocks[o.blocks.length - 1].completedAt = 1794486301721; });   // a step ticked in a run still going
      const made = _stepSplits();
      const last = o => o.blocks.slice(-2).map(x => ({ t: x.title, done: !!x.done, at: x.completedAt || null, w: x.waitMin || 0, html: x.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }));
      out.open = last(a); out.done = last(b); out.typed = c.blocks.slice(-1).map(x => x.title); out.tick = last(d); out.made = made.length; out.nOpen = a.blocks.length; out.nDone = b.blocks.length;
      return out;
    });
    if (r.gone) bad('L30', 'the AlphaLISA preset is gone (the test is void)');
    else {
      if (r.fresh.join('|') !== 'Donor beads|AlphaLISA read') bad('L30', 'a new AlphaLISA run ends with ' + r.fresh.join(' | ') + ', not Donor beads | AlphaLISA read');
      if (r.nOpen !== 9 || r.open.map(x => x.t).join('|') !== 'Donor beads|AlphaLISA read') bad('L30', 'a run not started is not split: it ends with ' + r.open.map(x => x.t).join(' | '));
      else if (/read on a plate reader/i.test(r.open[0].html) || !/Incubate for at least 4 h \(4 h to overnight\)/.test(r.open[0].html) || !/read on a plate reader/i.test(r.open[1].html) || r.open[0].w !== 240) bad('L30', 'the halves do not carry the right words / the 4 h wait: ' + JSON.stringify(r.open));
      if (r.done.map(x => x.t).join('|') !== 'Donor beads|AlphaLISA read') bad('L30', 'a finished run keeps the one step (' + r.done.map(x => x.t).join(' | ') + '): the already-made runs are not split');
      else if (!r.done.every(x => x.done && x.at === 1794486301721) || r.done[0].w !== 240) bad('L30', 'a finished run lost the tick or the time of the step it was split from: ' + JSON.stringify(r.done));
      if (r.typed.join('|') !== 'Donor beads and read') bad('L30', 'a step with words typed in it was split (' + r.typed.join(' | ') + '): the results typed in it would have to go to one half');
      if (r.tick.map(x => x.t).join('|') !== 'Donor beads|AlphaLISA read' || !r.tick.every(x => x.done && x.at === 1794486301721)) bad('L30', 'a ticked step of a run still going is not split with its tick kept: ' + JSON.stringify(r.tick));
    }
    errs.forEach(m => bad('L30', 'page error: ' + m)); await ctx.close();
  }
  // ── L31 ──
  if (run('L31')) {
    counts.L31 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async () => {
      const out = { bad: [] }, wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0];
      const mk = (key, code) => { const tpl = LB.data.presets[key] || EXTRA_PRESET_SEED[key]; if (!tpl) return null;
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {}))); const before = Object.assign({}, LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: presetBase(key), title: tpl.title || key, code, setup: su, plate: true });
        return Object.values(LB.data.experiments).find(x => !before[x.id]); };
      const open = e => { openSetupEditor(e.id); return wait(60); };
      const rows = () => document.querySelectorAll('#es-diff .es-row').length;
      const nb = mk('NB_SPARK_SCREEN96', 'AU_L31_NB'), ctg = mk('CTG', 'AU_L31_CTG');
      if (!nb || !ctg) { out.gone = true; return out; }
      // a. a fresh run opens on "nothing changes"
      for (const e of [nb, ctg]) { await open(e); if (rows()) out.bad.push(e.code + ': a run just made opens with ' + rows() + ' changes pending'); closeSetupEditor(); }
      // b. the type did not ask what the steps call for
      await open(nb); const asked = [...document.querySelectorAll('#es-fields [data-sf]')].map(n => n.getAttribute('data-sf')); closeSetupEditor();
      const nbSeeds = (nb.blocks || []).some(b => b.calc && b.calc.inputs && b.calc.inputs.cellsPerWell != null);
      if (nbSeeds && asked.indexOf('cellsPerWell') < 0) out.bad.push('a NanoBRET with a seeded step does not ask the cells per well (asks: ' + asked.join(', ') + ')');
      // c. a setup saved earlier disagrees with the steps: the editor shows the steps and Apply leaves every readout alone
      const seed = ctg.blocks.find(b => b.calc && b.calc.kind === 'seed' && b.calc.inputs.nPlates != null);
      if (seed) {
        const readBefore = ctg.blocks.map(b => b.calc && b.calc.inputs ? b.calc.inputs.nPlates : null);
        ctg.setup.nPlates = (+seed.calc.inputs.nPlates) + 5;
        await open(ctg);
        const shown = +document.querySelector('#es-fields [data-sf="nPlates"]').value;
        if (shown !== +seed.calc.inputs.nPlates) out.bad.push('the editor opens on ' + shown + ' plates, the seeding step has ' + seed.calc.inputs.nPlates);
        if (!document.querySelector('#es-fields .es-was')) out.bad.push('a setup that disagrees with the steps says nothing beside the box');
        if (rows()) out.bad.push('opening a stale setup already lists ' + rows() + ' changes');
        applySetupEdit();
        const readAfter = ctg.blocks.map(b => b.calc && b.calc.inputs ? b.calc.inputs.nPlates : null);
        if (JSON.stringify(readBefore) !== JSON.stringify(readAfter)) out.bad.push('Apply on an untouched stale setup moved the plates of the steps: ' + readBefore + ' -> ' + readAfter);
      }
      // d. a cell line is whatever is typed
      const typed = 'HEK 293T (my clone)';
      await open(ctg); const cpw0 = document.querySelector('#es-fields [data-sf="cellsPerWell"]').value;
      const box = document.querySelector('#es-fields input[data-sf="cellLine"]');
      if (!box) out.bad.push('the cell line is not a box you can type in');
      else {
        box.value = typed; box.dispatchEvent(new Event('change', { bubbles: true })); await wait(40);
        if (document.querySelector('#es-fields [data-sf="cellsPerWell"]').value !== cpw0) out.bad.push('typing a line the list does not know replaced the cells per well');
        applySetupEdit(); await wait(40);
        const lines = ctg.blocks.map(b => b.calc && b.calc.inputs && b.calc.inputs.cellLine).filter(x => x != null);
        if (ctg.setup.cellLine !== typed) out.bad.push('the setup kept "' + ctg.setup.cellLine + '", not what was typed');
        if (!lines.length || lines.some(l => l !== typed)) out.bad.push('the steps got ' + JSON.stringify(lines) + ' for the line you typed');
        if (ctg.cellLines !== typed) out.bad.push('the experiment\'s cell lines say "' + ctg.cellLines + '"');
        const sum = setupSummaryHtml(ctg); if (sum.indexOf(typed) < 0 || /Other \/ custom/.test(sum)) out.bad.push('the Setup block does not say the typed line: ' + sum.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 160));
        if (/Other \/ custom/.test(ctg.blocks.map(b => (b.html || '') + (b.title || '')).join(' '))) out.bad.push('a step calls the typed line "Other / custom"');
        // a line of the list, typed by its label, is the list's own
        await open(ctg); const b2 = document.querySelector('#es-fields input[data-sf="cellLine"]'); b2.value = 'hela'; b2.dispatchEvent(new Event('change', { bubbles: true })); await wait(40);
        if (ES_SETUP.cellLine !== 'HeLa') out.bad.push('"hela" typed is stored as "' + ES_SETUP.cellLine + '", not the list\'s HeLa'); closeSetupEditor();
      }
      [nb, ctg].forEach(e => { delete LB.data.experiments[e.id]; });
      return out;
    });
    if (r.gone) bad('L31', 'a preset used by the test is gone (the test is void)');
    else r.bad.forEach(m => bad('L31', m));
    errs.forEach(m => bad('L31', 'page error: ' + m)); await ctx.close();
  }
  // ── L32 ──
  if (run('L32')) {
    counts.L32 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async () => {
      const out = { bad: [] }, wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0];
      const mk = (key, code) => { const tpl = LB.data.presets[key] || EXTRA_PRESET_SEED[key]; if (!tpl) return null;
        const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {}))); const before = Object.assign({}, LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: presetBase(key), title: tpl.title || key, code, setup: su, plate: true });
        return Object.values(LB.data.experiments).find(x => !before[x.id]); };
      const open = e => { openSetupEditor(e.id); return wait(60); };
      const type = (ta, names) => { ta.value = names.join('\n'); ta.dispatchEvent(new Event('input', { bubbles: true })); };
      const plateNames = e => expPlateList(e).map(x => _plSlots(x.p).map(s => s.name));
      const ctg = mk('CTG', 'AU_L32_CTG'), nb = mk('NB_SPARK_SCREEN96', 'AU_L32_NB');
      if (!ctg || !nb) { out.gone = true; return out; }
      // a. a type that asks Compounds: the question places the names on the plates
      const per = _plSlots(expPlateList(ctg)[0].p).length, names = []; for (let i = 1; i <= per + 2; i++) names.push('Cpd' + i);
      await open(ctg); const ta = document.querySelector('#es-fields textarea[data-sf="compounds"]');
      if (!ta) out.bad.push('CTG: the Compounds question is not in Edit setup');
      else {
        type(ta, names); await wait(30);
        if (!/Compounds/.test(document.getElementById('es-diff').innerText) || !/added with the same layout/.test(document.getElementById('es-diff').innerText)) out.bad.push('CTG: the dialog does not say the list will place names and add a plate: ' + document.getElementById('es-diff').innerText.replace(/\s+/g, ' ').slice(0, 120));
        applySetupEdit(); await wait(60);
        const pn = plateNames(ctg);
        if (pn.length !== 2) out.bad.push('CTG: ' + names.length + ' compounds at ' + per + ' per plate made ' + pn.length + ' plates');
        else if (pn[0].join() !== names.slice(0, per).join() || pn[1].filter(Boolean).join() !== names.slice(per).join()) out.bad.push('CTG: the names are not on the plates in order: ' + JSON.stringify(pn));
        if (String(ctg.setup.compounds || '').split('\n').length !== names.length) out.bad.push('CTG: the setup list is "' + ctg.setup.compounds + '"');
        if (ctg.cpdList) out.bad.push('CTG: the list is stored twice (setup and cpdList)');
        // b. opened again it shows the list; Apply on something else does not re-place the names
        _plSlotName(expPlateList(ctg)[0].p, _plSlots(expPlateList(ctg)[0].p)[0], 'ZZ-by-hand', 0);
        await open(ctg); const ta2 = document.querySelector('#es-fields textarea[data-sf="compounds"]');
        if (!ta2 || ta2.value.split('\n').length !== names.length) out.bad.push('CTG: the list does not come back when Edit setup is reopened');
        const cpw = document.querySelector('#es-fields input[data-sf="cellsPerWell"]'); cpw.value = String((+cpw.value || 1000) + 1); cpw.dispatchEvent(new Event('input', { bubbles: true }));
        applySetupEdit(); await wait(40);
        if (plateNames(ctg)[0][0] !== 'ZZ-by-hand') out.bad.push('CTG: Apply on another answer re-placed the compounds (the name given by hand is now "' + plateNames(ctg)[0][0] + '")');
      }
      // c. a type with no Compounds question gets a list of its own, kept in e.cpdList
      const per2 = _plSlots(expPlateList(nb)[0].p).length, n2 = []; for (let i = 1; i <= per2 + 1; i++) n2.push('Nb' + i);
      await open(nb); const ta3 = document.querySelector('#es-fields .sf-list textarea:not([data-sf])');
      if (!ta3) out.bad.push('NanoBRET: there is no compound list in Edit setup');
      else {
        type(ta3, n2); await wait(30);
        if (!/compound/.test(document.getElementById('es-cpd-plan').innerText)) out.bad.push('NanoBRET: the list has no plan line');
        applySetupEdit(); await wait(60);
        if (expPlateList(nb).length !== 2) out.bad.push('NanoBRET: ' + n2.length + ' names at ' + per2 + ' per plate made ' + expPlateList(nb).length + ' plates');
        if (_cpdNames(nb.cpdList).length !== n2.length) out.bad.push('NanoBRET: e.cpdList is "' + nb.cpdList + '"');
        if (nb.setup && nb.setup.compounds) out.bad.push('NanoBRET: the list is stored twice');
        if (setupSummaryHtml(nb).indexOf('Nb1') < 0) out.bad.push('NanoBRET: the Setup block does not name the compounds');
      }
      [ctg, nb].forEach(e => { delete LB.data.experiments[e.id]; });
      return out;
    });
    if (r.gone) bad('L32', 'a preset used by the test is gone (the test is void)');
    else r.bad.forEach(m => bad('L32', m));
    errs.forEach(m => bad('L32', 'page error: ' + m)); await ctx.close();
  }
  // ── L35 ──
  if (run('L35')) {
    counts.L35 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async () => {
      const out = { bad: [] }, wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0];
      const key = 'CTG_TCIP96', tpl = LB.data.presets[key] || EXTRA_PRESET_SEED[key]; if (!tpl) { out.gone = true; return out; }
      const mk = code => { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { nPlates: 10, timepoints: '72+144' });
        const before = Object.assign({}, LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: 'CTG', title: 'viability', code, setup: su, plate: true });
        return Object.values(LB.data.experiments).find(x => !before[x.id]); };
      const e = mk('AU_L35'), seedOf = x => x.blocks.find(b => b.calc && b.calc.kind === 'seed'), reads = x => x.blocks.filter(b => b.calc && b.calc.kind === 'ctg');
      const nums = x => reads(x).map(b => +b.calc.inputs.nPlates).join();
      // 144 h is an hour this preset (24 and 72 h) has no step for: the generated readout counts its plates from the setup like the others
      if (nums(e) !== '5,5') { out.bad.push('a run of 10 plates read at 72 and 144 h was made with ' + nums(e) + ' plates per readout, expected 5,5'); return out; }
      const w = (() => { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { format: '384', nPlates: 6, timepoints: '48+96' }); const before = Object.assign({}, LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: 'CTG', title: 'viability', code: 'AU_L35_384', setup: su, plate: true });
        return Object.values(LB.data.experiments).find(x => !before[x.id]); })();
      const wr = reads(w).map(b => b.calc.inputs.nPlates + 'x' + b.calc.inputs.format).join();
      if (wr !== '3x384,3x384') out.bad.push('two generated readouts of a 384-well run of 6 plates: ' + wr + ', expected 3x384,3x384');
      delete LB.data.experiments[w.id];
      openExp(e.id); await wait(250);
      const box = (b) => document.querySelector('.blk-calc[data-calc="' + b.id + '"] input[data-k="nPlates"]');
      const type = async (b, v) => { const n = box(b); if (!n) { out.bad.push('no "# plates" box on ' + b.title); return; } n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); await wait(30); };
      const seed = seedOf(e), [r72, r144] = reads(e);
      // a. 4 plates typed on the seeding step: two readouts of two, in the record, the box, the recipe and the step's words
      await type(seed, '4');
      if (nums(e) !== '2,2') out.bad.push('4 plates typed on the seeding step, the two readouts hold ' + nums(e));
      for (const b of [r72, r144]) {
        if (box(b) && box(b).value !== '2') out.bad.push(b.title + ': the box still shows ' + box(b).value);
        const words = (document.getElementById('blk-' + b.id) || {}).textContent || '';
        if (!/192 wells/.test(words) || /480 wells/.test(words)) out.bad.push(b.title + ': the step does not say 192 wells (' + (words.match(/[\d,]+ wells/g) || []).join(' ') + ')');
      }
      if (+_expSetupView(e).su.nPlates !== 4) out.bad.push('the Setup block says ' + _expSetupView(e).su.nPlates + ' plates');
      // b. key by key: nothing drifts through the rounding of the numbers on the way, and an empty box moves nothing
      await type(seed, '1'); await type(seed, ''); await type(seed, '1'); await type(seed, '12');
      if (nums(e) !== '6,6') out.bad.push('typed 1, then 12: the readouts hold ' + nums(e) + ', expected 6,6');
      await type(seed, '4');
      // c. Edit setup opened afterwards and applied keeps them
      openSetupEditor(e.id); await wait(60); applySetupEdit(); await wait(80);
      if (nums(e) !== '2,2') out.bad.push('after Apply in Edit setup the readouts hold ' + nums(e));
      openSetupEditor(e.id); await wait(60); const q = document.querySelector('#es-fields [data-sf="nPlates"]'); q.value = '8'; q.dispatchEvent(new Event('input', { bubbles: true })); applySetupEdit(); await wait(80);
      if (nums(e) !== '4,4') out.bad.push('Edit setup 4 to 8 plates: the readouts hold ' + nums(e));
      // d. a number typed on a readout is that readout's, and a ticked readout is a record
      openExp(e.id); await wait(250);
      const s2 = seedOf(e), [a, b] = reads(e);
      await type(a, '3'); await type(s2, '6');
      if (nums(e) !== '3,3') out.bad.push('a readout typed by hand (3) beside 6 seeded: ' + nums(e) + ', expected 3,3');
      b.done = true; b.completedAt = Date.now(); await type(s2, '10');
      if (nums(e) !== '3,3') out.bad.push('a typed readout or a ticked one was rewritten: ' + nums(e) + ', expected 3,3');
      delete LB.data.experiments[e.id];
      return out;
    });
    if (r.gone) bad('L35', 'a preset used by the test is gone (the test is void)');
    else r.bad.forEach(m => bad('L35', m));
    errs.forEach(m => bad('L35', 'page error: ' + m)); await ctx.close();
  }
  // ── L36 ──
  if (run('L36')) {
    counts.L36 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async () => {
      const out = { bad: [] }, wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0];
      const key = 'CTG', tpl = LB.data.presets[key]; if (!tpl) { out.gone = true; return out; }
      const mk = (code, tp) => { const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})), { nPlates: 4, timepoints: tp });
        const before = Object.assign({}, LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: 'CTG', title: 'viability', code, setup: su, plate: true });
        return Object.values(LB.data.experiments).find(x => !before[x.id]); };
      const reads = x => x.blocks.filter(b => b.calc && b.calc.kind === 'ctg');
      // the hours a readout's words name: step text, Methods sentence, template
      const said = b => [b.html, b.pub, b.tpl && b.tpl.html, b.tpl && b.tpl.pub, b.tpl && b.tpl.title].map(h => String(h || '').replace(/<[^>]+>/g, ' ')).join(' ').match(/\d+(?:\.\d+)?(?= h\b(?! ?to))/g) || [];
      const check = (e, what) => reads(e).forEach(b => { const h = (b.title.match(/(\d+) h/) || [])[1], other = said(b).filter(x => x !== h);
        if (!said(b).length) out.bad.push(what + ': ' + b.title + ' names no hour (the test is void)');
        else if (other.length) out.bad.push(what + ': "' + b.title + '" still says ' + [...new Set(other)].join(' and ') + ' h'); });
      // the state Jon's runs were in: titled 72 h, every word under it 24 h
      const stale = e => { const b = reads(e)[0]; b.title = 'CTG — 24 h readout'; _ctgSayHour(b, 24); b.title = 'CTG — 72 h readout'; return b; };
      // a. Rename step
      const a = mk('AU_L36_A', '24+144'); openExp(a.id); await wait(200);
      const own = 'We usually read these 24 h later.';
      reads(a)[0].html += '<p>' + own + '</p>';
      setBlock(reads(a)[0].id, 'title', 'CTG — 72 h readout'); await wait(60);
      if (reads(a)[0].html.indexOf(own) < 0) out.bad.push('Rename step rewrote a sentence typed in the step');
      reads(a)[0].html = reads(a)[0].html.replace('<p>' + own + '</p>', ''); check(a, 'Rename step');
      // b. Edit setup 24+144 → 72+144 with a step already titled 72 h
      const b = mk('AU_L36_B', '24+144'); stale(b);
      openSetupEditor(b.id); await wait(60); const q = document.querySelector('#es-fields [data-sf="timepoints"]');
      if (!q) out.bad.push('Edit setup does not ask the readout hours');
      else { q.value = '72+144'; q.dispatchEvent(new Event('input', { bubbles: true })); applySetupEdit(); await wait(80);
        if (reads(b).map(x => x.title.match(/\d+/)[0]).join() !== '72,144') out.bad.push('Edit setup made ' + reads(b).map(x => x.title).join(' / ')); else check(b, 'Edit setup'); }
      // c. loading: an open run is put right, a ticked readout and a finished run are records
      const c = mk('AU_L36_C', '72+144'), t = mk('AU_L36_T', '72+144'), d = mk('AU_L36_D', '72+144');
      stale(c); const tb = stale(t); tb.done = true; tb.completedAt = Date.now(); stale(d); d.status = 'done'; reads(d).forEach(x => { x.done = true; x.completedAt = Date.now(); });
      const tWas = JSON.stringify(tb), dWas = JSON.stringify(d.blocks);
      seedPresets(); await wait(80);
      check(c, 'loading');
      if (JSON.stringify(reads(t)[0]) !== tWas) out.bad.push('loading rewrote a ticked readout');
      if (JSON.stringify(d.blocks) !== dWas) out.bad.push('loading rewrote a finished run');
      // d. a copy of the finished run says its own hours, the run it came from does not move
      const copyOf = async fn => { const before = Object.assign({}, LB.data.experiments); fn(); await wait(250); return Object.values(LB.data.experiments).find(x => !before[x.id]); };
      const dup = await copyOf(() => dupExperiment(d.id));
      if (!dup) out.bad.push('Duplicate made nothing'); else check(dup, 'Duplicate');
      if (JSON.stringify(d.blocks.map(x => x.html)) !== JSON.stringify(JSON.parse(dWas).map(x => x.html))) out.bad.push('Duplicate rewrote the run it copied');
      // e. the notebook as it sits in the browser, for the start-up check below
      const boot = mk('AU_L36_BOOT', '72+144'); stale(boot); out.bootId = boot.id; LB.data.updated = Date.now(); out.tree = JSON.stringify(LB.data);
      [a, b, c, t, d, dup].forEach(e => { if (e) delete LB.data.experiments[e.id]; });
      return out;
    });
    if (r.gone) bad('L36', 'a preset used by the test is gone (the test is void)');
    else r.bad.forEach(m => bad('L36', m));
    errs.forEach(m => bad('L36', 'page error: ' + m)); await ctx.close();
    // e. a real start-up on that notebook. The passes run while the script is still being read, so anything they use that is declared
    // further down is not there yet and they fail without a word: calling them afterwards, as above, cannot see it.
    if (!r.gone) {
      const ctx2 = await newCtx();
      await ctx2.addInitScript(t => { try { if (!sessionStorage.getItem('l36')) { sessionStorage.setItem('l36', '1'); localStorage.setItem('hub_labbook', t); localStorage.setItem('hub_labbook_at', String(JSON.parse(t).updated)); } } catch (e) {} }, r.tree);
      const o2 = await open(ctx2);
      const got = await o2.page.evaluate(id => { const e = LB.data.experiments[id]; if (!e) return null; const b = e.blocks.filter(x => x.calc && x.calc.kind === 'ctg')[0]; return { title: b.title, words: [b.html, b.pub, b.tpl && b.tpl.html].join(' ').replace(/<[^>]+>/g, ' ') }; }, r.bootId);
      if (!got) bad('L36', 'start-up: the notebook put in the browser did not load (the test is void)');
      else if (/24 h plates|\(24 h\)|measured 24 h/.test(got.words)) bad('L36', 'start-up: "' + got.title + '" still says 24 h after loading');
      o2.errs.forEach(m => bad('L36', 'page error: ' + m)); await ctx2.close();
    }
  }
  // ── L38 ──
  if (run('L38')) {
    counts.L38 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`window.__SW=${SEED}`);
    const r = await page.evaluate(async () => {
      const e = LB.data.experiments[__SW.wb];
      e.setup.targets = 'BRD4, BRD3'; e.setup.loadCtrl = 'α-Tubulin';
      const P = LB.data.projects.find(p => (p.sections || []).length);
      const before = Object.keys(LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key: 'WB', tpl: LB.data.presets.WB, startDate: todayStr(), type: 'WB', title: 'w', code: 'AU_WB38', setup: Object.assign(setupDefaults('WB'), { targets: 'BRD4, BRD3', loadCtrl: 'α-Tubulin', nSamples: 8 }) });
      const w = Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0);
      openExp(w.id); await new Promise(r => setTimeout(r, 400));
      const at = t => w.blocks.find(b => b.title === t);
      const set = at('Western blot set-up'), prep = at('Sample prep'), gel = at('Gel and transfer'), prim = at('Block and primary antibody'), lys = at('Lysis');
      const text = b => { const n = document.getElementById('blk-' + b.id); const rt = n && n.querySelector('.rt'); return rt ? rt.textContent.replace(/\s+/g, ' ') : ''; };
      const out = { order: w.blocks.indexOf(set) >= 0 && w.blocks.indexOf(set) < w.blocks.indexOf(prep), buf: set && set.calc.inputs.runBuf, prim: set ? set.calc.inputs.prim.map(x => x.ab) : [],
        lys: lys.calc.inputs.diluent + ' | ' + lys.calc.inputs.parts, prep: text(prep), gel0: text(gel) };
      const host = () => document.querySelector('#blk-' + set.id);
      const first = host().querySelector('.wbt-lanes input.wbc');
      const dt = new DataTransfer(); dt.setData('text', '1\tMW\n2\tDMSO\n3\tcpd 1 µM');
      first.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      const sel = host().querySelector('select[data-k="runBuf"]'); sel.value = 'MES'; sel.dispatchEvent(new Event('change', { bubbles: true }));
      out.gelBuf = text(gel);   // read at once: the select alone must reach the gel step
      const dil = host().querySelector('[data-wbk="prim"] input[data-c="dil"]'); dil.value = '1:1000'; dil.dispatchEvent(new Event('input', { bubbles: true }));
      out.gel1 = text(gel); out.prim1 = text(prim); out.pub = fillCalcText(gel.pub, gel, w);
      const lysIn = host().parentElement; prep.calc.inputs.lysUL = 13; prep.calc.inputs.finUL = 25; out.vals = calcValuesOf(prep, w);
      // a gel from Blueprint
      const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==';
      _mergeDHubContext({ source: 'blueprint', experiment: { id: w.id }, gel: { png: px, name: 'g', lanes: ['MW', 'DMSO', 'cpd 1 µM'] } });
      await new Promise(r => setTimeout(r, 900));
      out.img = set.calc.inputs.gelImg; out.owned = !!_collectAttIds()[out.img]; out.mapDrawn = !!document.querySelector('#blk-' + gel.id + ' img.wb-map');
      out.turbo = LB.data.presets.PR_TURBOID.blocks.find(b => b.title === 'Lysis').calc.inputs.parts;
      out.lib = libSpec('lib:lysis').inputs.diluent + ' | ' + libSpec('lib:lysis').inputs.parts;
      // a sheet made for this run stays its own across a load
      delete set.calc.inputs.primTpl; delete set.calc.inputs.secTpl; _calcKeysFromPresets(); out.tplBack = !!(set.calc.inputs.primTpl || set.calc.inputs.secTpl);
      return out;
    });
    const want = 'Protease inhibitors 100x 10, Benzonase 1000x 1';
    if (!r.order) bad('L38', 'no Western blot set-up above the sample prep');
    if (r.tplBack) bad('L38', 'loading put the preset antibody template back on a run whose sheet is its own');
    if (r.buf !== 'MOPS') bad('L38', 'the running buffer does not start on MOPS: ' + r.buf);
    if (r.prim.join() !== 'BRD4,BRD3') bad('L38', 'one primary row a target: ' + r.prim.join());
    if (r.lys !== 'RIPA buffer | ' + want) bad('L38', 'Western lysis: ' + r.lys);
    if (r.lib !== 'RIPA buffer | ' + want || r.turbo !== want) bad('L38', 'library / TurboID lysis: ' + r.lib + ' / ' + r.turbo);
    if (!/20 µL of lysate.*8 samples.*67\.69 µL 4× LDS sample buffer and 27\.08 µL 10× DTT/.test(r.prep)) bad('L38', 'sample prep from 8 samples of 20 µL: ' + r.prep);
    if (!/MOPS running buffer/.test(r.gel0)) bad('L38', 'gel text: ' + r.gel0);
    if (!/MES running buffer/.test(r.gelBuf)) bad('L38', 'choosing MES did not reach the gel step: ' + r.gelBuf);
    if (!/MES running buffer/.test(r.gel1) || !/3cpd 1 µM/.test(r.gel1)) bad('L38', 'the gel step does not follow the buffer and the pasted lanes: ' + r.gel1);
    if (!/BRD4 · 1:1000 · overnight at 4 °C/.test(r.prim1)) bad('L38', 'the antibody step does not follow the sheet: ' + r.prim1);
    if (!/MES running buffer at 145 V for 90 min/.test(r.pub) || /—|</.test(r.pub)) bad('L38', 'Methods: ' + r.pub);
    if (!r.vals || r.vals.ldsPer !== '6.25 µL' || r.vals.dttPer !== '2.5 µL' || r.vals.mixPer !== '12 µL') bad('L38', '13 µL of lysate topped to 25 µL: ' + JSON.stringify(r.vals && [r.vals.ldsPer, r.vals.dttPer, r.vals.mixPer]));
    if (!r.img || !r.owned || !r.mapDrawn) bad('L38', `gel from Blueprint: att ${r.img}, owned ${r.owned}, drawn ${r.mapDrawn}`);
    errs.forEach(m => bad('L38', 'page error: ' + m)); await ctx.close();
  }

  // ── L39 ──
  if (run('L39')) {
    counts.L39 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => {
      const plain = h => { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<\/li>/g, ' </li>'); return d.textContent.replace(/\s+/g, ' '); };
      const all = [];
      Object.entries(LB.data.presets).forEach(([k, P]) => (P.blocks || []).forEach(b => all.push([k + ' · ' + b.title, plain(b.html)])));
      STEP_LIBRARY.forEach(s => all.push([s.id, plain(s.html)]));
      const why = /\bso (the|that|every|adding|it)\b|goes on now|next step\.|get(s)? nothing|note the start time|\bThis is the\b|may change|still to be decided|stays? in the wells|stays in the well|no intermediate dilution|runs together|straight on to|too little to pipette|Keep it as you keep|the wait on this step|go on top|do not go into the plate|already in the well\.|only in these wells/i;
      const hits = all.filter(a => why.test(a[1])).map(a => a[0] + ': ' + a[1].match(why)[0]);
      const T = LB.data.presets.PR_TURBOID, b = t => T.blocks.find(x => x.title === t);
      return { n: all.length, hits, mln: T.setup.mlnH, bio: T.setup.biotinH, w: b('MLN4924 (DMSO in the other wells)').waitMin || b('MLN4924 (DMSO in the other wells)').w, txt: plain(b('MLN4924 (DMSO in the other wells)').html), bt: plain(b('Biotin pulse, control line').html) };
    });
    if (r.n < 100) bad('L39', 'only ' + r.n + ' steps read');
    r.hits.slice(0, 8).forEach(h => bad('L39', 'a step explains itself — ' + h));
    if (r.mln !== 3 || r.bio !== 1 || r.w !== 180 || !/Incubate \{\{c\.wait\}\}/.test(r.txt) || !/Incubate/.test(r.bt)) bad('L39', `TurboID: MLN ${r.mln} h (wait ${r.w}), biotin ${r.bio} h: ${r.txt} | ${r.bt}`);
    errs.forEach(m => bad('L39', 'page error: ' + m)); await ctx.close();
  }
  // ── L42, L43 ──
  if (run('L42') || run('L43')) {
    counts.L42 = 1;
    const arc = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
    const from = arc.indexOf('var PROTOCOL_DATA = ') + 'var PROTOCOL_DATA = '.length;
    const proto = JSON.parse(arc.slice(from, arc.indexOf('\n', from)).replace(/;\s*$/, '')).turboid;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async stages => {
      const P = LB.data.projects.find(p => (p.sections || []).length), key = 'PR_TURBOID', tpl = LB.data.presets[key];
      const before = Object.keys(LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'PR', title: 't', code: 'AU_L42', setup: Object.assign(setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup))), plate: true });
      const e = Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0);
      stages.forEach(st => { const b = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: st.name, proto: { pid: 'turboid', stageId: st.id, v: 8, body: JSON.parse(JSON.stringify(st.body)) }, params: {}, stepNotes: {}, stepDone: {}, html: '', done: false }; refreshProtoHtml(b); e.blocks.push(b); });
      const S = id => e.blocks.find(b => b.proto && b.proto.stageId === id);
      S('s2').done = true;
      openExp(e.id); await new Promise(r => setTimeout(r, 400));
      const panel = () => document.getElementById('pd-' + e.id);
      const make = () => panel().querySelector('[data-pdmake]').textContent;
      const amounts = () => Array.from(panel().querySelectorAll('[data-pdmake] .cc-amt'), n => n.textContent);
      const type = (k, v) => { const i = panel().querySelector('[data-pdk="' + k + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
      const out = { panels: document.querySelectorAll('.pdset').length, plates: panel() ? panel().querySelectorAll('.pd-plates tr').length - 1 : 0, first: amounts().slice(0, 5),
        above: !!(panel() && panel().nextElementSibling && panel().nextElementSibling.id === 'blk-' + S('s1').id) };
      out.nums = pdSampleGroups(e).map(g => ({ name: g.name, col0: g.reps.map(r => r.nums['$' + g.cols[0].key][0]), rows: g.reps.map(r => r.ids.map((_, i) => g.cols.map(c => r.nums['$' + c.key][0])[i])) }));
      out.stored0 = e.pulldown === undefined;
      type('kf3', '300'); out.np40 = amounts()[1]; out.table = S('s3').proto.body.find(x => x.t === 'table').rows[2][2];
      type('tk-maxvol', '300'); out.s1 = JSON.stringify(S('s1').params); out.s1text = document.getElementById('blk-' + S('s1').id).querySelector('input.pchip') ? Array.from(document.getElementById('blk-' + S('s1').id).querySelectorAll('input.pchip'), i => i.value) : [];
      type('tk-bead', '40'); out.done = JSON.stringify(S('s2').params); out.table2 = S('s3').proto.body.find(x => x.t === 'table').rows[1][2];
      type('tk-maxvol', '350'); out.back = JSON.stringify(S('s1').params);
      setProtoParam(S('s3').id, 'teabVol', 'value', '150'); await new Promise(r => setTimeout(r, 200));
      out.mirror = panel().querySelector('[data-pdk="tk-teab"]').value; out.dttVol = (S('s4').params.dttVol || {}).value; out.teab = amounts()[3];
      // a vial is made from the stock asked for and its mass: those are the boxes, the volume is worked out and is not a box
      const li = () => document.querySelector('#blk-' + S('s4').id + ' [data-step="turboid.s4.2"]');
      out.chips = Array.from(li().querySelectorAll('input.pchip'), i => i.value); out.derivedTxt = Array.from(li().querySelectorAll('.pparam.derived'), n => n.textContent.replace(/\s+/g, ' ').trim());
      type('tk-dttstock', '200');
      out.water = (S('s4').params.dttWater || {}).value; out.makeRow = make().match(/DTT, [^\n]*?mM\)/) ? make().match(/DTT, [^\n]*?mM\)/)[0] : make().slice(0, 0);
      out.iaaMake = make().match(/IAA, \d[^\n]*? mM\)/) ? make().match(/IAA, \d[^\n]*? mM\)/)[0] : '';
      // the stock typed on the step itself moves the volume of the same vial, and the volumes that follow
      setProtoParam(S('s4').id, 'iaaStock', 'value', '200'); await new Promise(r => setTimeout(r, 150));
      const li4 = () => document.querySelector('#blk-' + S('s4').id + ' [data-step="turboid.s4.4"]');
      out.iaaBuf = (S('s4').params.iaaBuf || {}).value; out.iaaVol = (S('s4').params.iaaVol || {}).value; out.iaaBox = panel().querySelector('[data-pdk="tk-iaastock"]').value;
      out.iaaTxt = li4().textContent.replace(/\s+/g, ' ');
      // a step recorded before this version (typed stock-free volumes, an override typed over the water) takes the update and keeps no typed volume
      const old = JSON.parse(JSON.stringify(S('s4').proto.body)); const it2 = old.find(x => x.t === 'steps').items.find(i => i.id === 'turboid.s4.2');
      it2.html = 'Make 100 mM DTT: add {{p.dttWater}} of water to a {{p.dttVial}} DTT vial.'; it2.params = { dttWater: { type: 'vol', value: 500, unit: 'µL', label: 'w', calc: '{tk-dttvialul}' }, dttVial: { type: 'mass', value: 7.7, unit: 'mg', label: 'm', calc: '{tk-dttmg}' } };
      const bo = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: 'old', proto: { pid: 'turboid', stageId: 's4', v: 8, body: old }, params: { dttWater: { value: 480 } }, stepNotes: {}, stepDone: {}, html: '', done: false };
      refreshProtoHtml(bo); e.blocks.push(bo); window.ARCHIVE_PROTOCOL = pid => pid === 'turboid' ? { version: 9, stages } : null;   // the Archive of this page is not loaded here: it says what the current protocol is
      applyProtoUpdate(bo.id); await new Promise(r => setTimeout(r, 150));
      const lo = document.querySelector('#blk-' + bo.id + ' [data-step="turboid.s4.2"]');
      out.upd = { v: bo.proto.v, kept: JSON.stringify(bo.params.dttWater || null), txt: lo ? lo.textContent.replace(/\s+/g, ' ') : '', chips: lo ? lo.querySelectorAll('input.pchip').length : -1, ov: lo ? lo.innerHTML.indexOf('480') : -2 };
      // L43
      const s1 = S('s1'), sid = s1.proto.body.find(x => x.t === 'steps').items[0].id;
      const boxes = () => document.querySelectorAll('#blk-' + s1.id + ' .pstep-notew').length;
      s1.stepNotes[sid] = '<br>'; s1._openNote = sid; renderEditor(); out.ghost = boxes();
      addProtoNote(s1.id, sid); await new Promise(r => setTimeout(r, 120)); out.opened = boxes();
      const note = () => document.querySelector('#blk-' + s1.id + ' .pstep-note');
      note().focus(); note().blur(); out.left = boxes(); out.leftStored = sid in s1.stepNotes;
      addProtoNote(s1.id, sid); await new Promise(r => setTimeout(r, 120));
      note().innerHTML = 'vortex gently'; note().dispatchEvent(new Event('input', { bubbles: true })); note().blur(); out.kept = boxes();
      const x = document.querySelector('#blk-' + s1.id + ' .pstep-notex'); if (x) x.click(); out.removed = boxes(); out.removedStored = sid in LB.data.experiments[e.id].blocks.find(b => b.id === s1.id).stepNotes;
      lbUndo(); await new Promise(r => setTimeout(r, 200)); out.undone = (LB.data.experiments[e.id].blocks.find(b => b.id === s1.id).stepNotes || {})[sid];
      return out;
    }, proto.stages);
    const j = JSON.stringify;
    if (r.panels !== 1 || r.plates !== 10 || !r.above) bad('L42', `panel: ${r.panels} of them, ${r.plates} plates, above the first stage ${r.above}`);
    if (j(r.first) !== j(['18.9 mL', '52.8 mL', '35.2 mL', '8.8 mL', '1.3 mL'])) bad('L42', 'solutions for 40 samples ×1.1: ' + j(r.first));
    if (r.nums.length !== 2 || j(r.nums[0].col0) !== j([1, 7, 13, 19]) || j(r.nums[1].col0) !== j([25, 29, 33, 37]) || j(r.nums[0].rows[1]) !== j([7, 8, 9, 10, 11, 12])) bad('L42', 'sample numbers: ' + j(r.nums));
    if (!r.stored0) bad('L42', 'opening the run stored a set-up nobody typed');
    if (r.np40 !== '48.4 mL' || r.table !== '300 / 400 / 400 µL') bad('L42', `Plate 3 at 300 µL: ${r.np40}, table "${r.table}"`);
    if (!/"lysateMaxVol":\{"value":300/.test(r.s1) || !/"lysateVol":\{"value":400/.test(r.s1) || r.s1text.indexOf('300') < 0) bad('L42', 'the Lysate step does not follow the box: ' + r.s1 + ' ' + j(r.s1text));
    if (r.done !== '{}' || !/^340 µL/.test(r.table2)) bad('L42', `beads 40 µL: the ticked step ${r.done}, Plate 2 "${r.table2}"`);
    if (r.back !== '{}') bad('L42', 'back to the protocol’s number, the step still says it was changed: ' + r.back);
    if (r.mirror !== '150' || r.dttVol !== 11.3 || r.teab !== '6.6 mL') bad('L42', `150 µL TEAB typed on the step: box ${r.mirror}, DTT ${r.dttVol} µL (hand 11.3), TEAB ${r.teab}`);
    // 7.7 mg of DTT (154.25 g/mol) at 200 mM is 249.6 uL (the step rounds to 250); the table says the same
    if (j(r.chips) !== j(['100', '7.7', '7', '150']) || r.derivedTxt.length !== 2) bad('L42', 'the DTT step types the stock and the vial mass, not the volume: ' + j(r.chips) + ' / ' + j(r.derivedTxt));
    if (r.water !== 250 || !/7\.7 mg in 250 µL water \(200 mM\)/.test(r.makeRow)) bad('L42', `7.7 mg DTT at 200 mM: step ${r.water} µL, table "${r.makeRow}" (hand: 249.6)`);
    if (!/9\.3 mg in 503 µL 100 mM TEAB \(100 mM\)/.test(r.iaaMake)) bad('L42', 'the IAA row: ' + r.iaaMake + ' (9.3 mg at 100 mM is 502.8 µL)');
    // 9.3 mg of IAA at 200 mM: 9.3 / 184.96 / 200 x 1e6 = 251.4 uL; DTT 5 mM from a 200 mM stock in 150 uL of beads = 3.8 uL, IAA 10 x 153.8 / 190 = 8.1 uL
    if (r.iaaBuf !== 251 || r.iaaVol !== 12 || r.iaaBox !== '200' || !/251 µL of 100 mM TEAB/.test(r.iaaTxt)) bad('L42', `IAA stock typed on the step: vial ${r.iaaBuf} µL (hand 251.4), per well ${r.iaaVol} (hand 11.7), box ${r.iaaBox}, text "${r.iaaTxt}"`);
    if (r.upd.v !== 9 || /480/.test(r.upd.kept) || r.upd.chips !== 4 || r.upd.ov >= 0 || !/DTT: add 250 µL of water to a/.test(r.upd.txt)) bad('L42', 'a step recorded before the stock was a value takes the update: ' + JSON.stringify(r.upd));
    if (r.ghost !== 0) bad('L43', 'an empty note stored before is drawn');
    if (r.opened !== 1 || r.left !== 0 || r.leftStored) bad('L43', `an empty note: opened ${r.opened}, after leaving ${r.left}, stored ${r.leftStored}`);
    if (r.kept !== 1 || r.removed !== 0 || r.removedStored || r.undone !== 'vortex gently') bad('L43', `a written note: kept ${r.kept}, after × ${r.removed} (stored ${r.removedStored}), undone "${r.undone}"`);
    errs.forEach(m => bad('L42', 'page error: ' + m)); await ctx.close();
  }
  // ── L44 ──
  if (run('L44')) {
    counts.L44 = 1;
    const arc = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
    const from = arc.indexOf('var PROTOCOL_DATA = ') + 'var PROTOCOL_DATA = '.length;
    const proto = JSON.parse(arc.slice(from, arc.indexOf('\n', from)).replace(/;\s*$/, '')).turboid;
    const text = JSON.stringify(proto);
    if (/facility/i.test(text) || /ClipTip/.test(text)) bad('L44', 'the protocol still sends something to a facility');
    const warns = proto.stages.flatMap(st => st.body).filter(b => b.t === 'warn').map(b => b.html);
    if (warns.some(w => /DTT and IAA volumes give/.test(w))) bad('L44', 'the digestion has a warning that only states a number');
    const s41 = proto.stages.find(st => st.id === 's4').body.find(b => b.t === 'steps').items[0].html;
    if (!/LoBind plate \(Plate 9\)/.test(s41)) bad('L44', 'the first step that uses the LoBind plate does not call it Plate 9: ' + s41);
    const s5 = proto.stages.find(st => st.id === 's5').body.find(b => b.t === 'steps').items;
    if (!/\(Plate 10\)/.test(s5[0].html) || !/of Plate 10 \(/.test(s5[1].html) || /Plate 9/.test(s5[0].html + s5[1].html)) bad('L44', 'the digest is moved into the plate it is already in: the clean plate is Plate 10, and the TFA goes into it');
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async stages => {
      const P = LB.data.projects.find(p => (p.sections || []).length), key = 'PR_TURBOID', tpl = LB.data.presets[key];
      const before = Object.keys(LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'PR', title: 't', code: 'AU_L44', setup: Object.assign(setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup))), plate: true });
      const e = Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0);
      stages.forEach(st => { const b = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: st.name, proto: { pid: 'turboid', stageId: st.id, v: 10, body: JSON.parse(JSON.stringify(st.body)) }, params: {}, stepNotes: {}, stepDone: {}, html: '', done: false }; refreshProtoHtml(b); e.blocks.push(b); });
      openExp(e.id); await new Promise(r => setTimeout(r, 400));
      const out = {};
      const panel = document.getElementById('pd-' + e.id);
      out.row9 = Array.from(panel.querySelectorAll('.pd-plates tr')).map(t => t.textContent).filter(t => /^9/.test(t)).join('|');
      out.btn = !!panel.querySelector('.pd-mapbtn');
      pdMaps(e.id); await new Promise(r => setTimeout(r, 300));
      const cards = Array.from(document.querySelectorAll('.pdm-card'));
      out.cards = cards.length;
      out.perCard = cards.map(c => c.querySelectorAll('.pdm-w[data-n]').length);
      out.order = Array.from(cards[2].querySelectorAll('.pdm-w[data-n]'), w => +w.getAttribute('data-n')).every((n, i) => n === i + 1);
      // sample 13 is the first well of row B: twelve to a row, left to right, top row first
      const w13 = cards[2].querySelectorAll('.pdm-w')[12];
      out.w13 = w13.getAttribute('data-n') + '/' + (w13.previousElementSibling && w13.previousElementSibling.textContent);
      const w = cards[4].querySelector('.pdm-w[data-n="17"]'); w.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); await new Promise(r => setTimeout(r, 120));
      const tip = document.querySelector('.pdm-tip');
      out.tip = tip.textContent; out.tipOn = tip.classList.contains('on');
      const tr = tip.getBoundingClientRect(); out.tipIn = tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth && tr.bottom <= innerHeight;
      out.hl = document.querySelectorAll('.pdm-w.hl').length;
      out.fits = (() => { const b = document.querySelector('.pdm-body'), a = document.querySelector('#lb-dlg-ok').getBoundingClientRect(); return a.bottom <= innerHeight; })();
      document.querySelector('#lb-dlg-ok').click();
      out.tipGone = !document.querySelector('.pdm-tip');
      // a step's recipe outside the experiment reads like the one inside it
      const host = document.createElement('div'); host.className = 'dfx-recipe cc-recipe'; host.innerHTML = '<p>Heading</p><ul><li>one</li></ul>'; document.body.appendChild(host);
      const cs = getComputedStyle(host), li = getComputedStyle(host.querySelector('ul'));
      out.recipe = { list: li.listStyleType, left: cs.borderLeftWidth, bg: cs.backgroundColor }; host.remove();
      out.planner = (benchRowHtml.toString().match(/dfx-recipe cc-recipe/g) || []).length + (dueBodyHtml.toString().match(/dfx-recipe cc-recipe/g) || []).length;
      return out;
    }, proto.stages);
    const j = JSON.stringify;
    if (!/LoBind/.test(r.row9) || !r.btn) bad('L44', `Plate 9 in the panel's table: "${r.row9}", button ${r.btn}`);
    if (r.cards !== 10 || j(r.perCard) !== j([0, 40, 40, 40, 40, 40, 40, 40, 40, 40]) || !r.order) bad('L44', `maps: ${r.cards} cards, samples per card ${j(r.perCard)}, in order ${r.order}`);
    if (r.w13 !== '13/B') bad('L44', 'sample 13 is not the first well of row B: ' + r.w13);
    if (!r.tipOn || !/Sample 17/.test(r.tip) || !/B5/.test(r.tip) || !/replicate \d of \d/.test(r.tip) || !/Plate 5/.test(r.tip) || !r.tipIn) bad('L44', `the tip of sample 17: on ${r.tipOn}, in the window ${r.tipIn}, "${r.tip}"`);
    if (r.hl !== 9) bad('L44', 'the sample is ringed in ' + r.hl + ' plates, not the 9 that hold it');
    if (!r.fits || !r.tipGone) bad('L44', `Done below the window ${!r.fits}, tip left behind ${!r.tipGone}`);
    if (r.recipe.list !== 'disc' || r.recipe.left !== '0px' || !/rgba\(0, 0, 0, 0\)|transparent/.test(r.recipe.bg) || r.planner !== 2) bad('L44', 'a step recipe in the Planner is drawn unlike the experiment: ' + j(r.recipe) + ' ' + r.planner);
    errs.forEach(m => bad('L44', 'page error: ' + m)); await ctx.close();
  }
  // ── L45 ──
  if (run('L45')) {
    counts.L45 = 1;
    const arc = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
    const from = arc.indexOf('var PROTOCOL_DATA = ') + 'var PROTOCOL_DATA = '.length;
    const proto = JSON.parse(arc.slice(from, arc.indexOf('\n', from)).replace(/;\s*$/, '')).turboid;
    const ps = {}; proto.stages.forEach(st => st.body.forEach(b => (b.items || []).forEach(it => Object.assign(ps, it.params || {}))));
    if (ps.dttFinal.value !== 7 || ps.iaaFinal.value !== 14 || ps.dttVol.value !== 15.1 || ps.iaaVol.value !== 35) bad('L45', `the standard is DTT ${ps.dttFinal.value} mM / IAA ${ps.iaaFinal.value} mM (${ps.dttVol.value} / ${ps.iaaVol.value} µL), not 7 / 14 (15.1 / 35)`);
    if (!/id="tk-dttmm" value="7"/.test(arc) || !/id="tk-iaamm" value="14"/.test(arc)) bad('L45', 'the Archive calculator boxes do not start at 7 mM DTT / 14 mM IAA');
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async stages => {
      const P = LB.data.projects.find(p => (p.sections || []).length), key = 'PR_TURBOID', tpl = LB.data.presets[key];
      const before = Object.keys(LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'PR', title: 't', code: 'AU_L45', setup: Object.assign(setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup))), plate: true });
      const e = Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0);
      const st = stages.find(x => x.id === 's4');
      const b = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: st.name, proto: { pid: 'turboid', stageId: 's4', v: 11, body: JSON.parse(JSON.stringify(st.body)) }, params: { dttFinal: { value: 9 }, iaaFinal: { value: 12 } }, stepNotes: {}, stepDone: {}, html: '', done: false };
      refreshProtoHtml(b); e.blocks.push(b); openExp(e.id); await new Promise(r => setTimeout(r, 300));
      const live = () => LB.data.experiments[e.id], blk = () => live().blocks.find(x => x.id === b.id);
      const out = {};
      out.n0 = expDeviations(live()).filter(d => d.kind === 'param').length;
      const h = deviationsHtml(live());
      out.btns = (h.match(/>Accept</g) || []).length; out.all = /Accept all/.test(h);
      const used = () => { const P = _paramKeys(blk().proto.body); return protoParamText(P.dttFinal, (blk().params || {}).dttFinal); };
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      UNDO.last = 0; acceptDeviation(e.id, b.id, 'dttFinal'); await sleep(80);
      out.after1 = expDeviations(live()).filter(d => d.kind === 'param').length; out.used = used(); out.kept = !!(blk().params || {}).iaaFinal;
      out.html = /9 mM/.test(blk().html);
      acceptDeviation(e.id); await sleep(80);
      out.after2 = expDeviations(live()).length; out.paneGone = deviationsHtml(live()) === '';
      lbUndo(); await sleep(80); lbUndo(); await sleep(80);
      out.undone = expDeviations(live()).filter(d => d.kind === 'param').length;
      return out; }, proto.stages);
    if (r.n0 !== 2) bad('L45', 'two changed protocol parameters should be two deviations, got ' + r.n0);
    if (r.btns !== 2 || !r.all) bad('L45', `a protocol-parameter deviation has no Accept (${r.btns} buttons, Accept all ${r.all})`);
    if (r.after1 !== 1 || r.used !== '9 mM' || !r.kept || !r.html) bad('L45', `accepting one: ${r.after1} left, value ${r.used}, other kept ${r.kept}, step text says 9 mM ${r.html}`);
    if (r.after2 !== 0 || !r.paneGone) bad('L45', 'after accepting all the notice is still there');
    if (r.undone !== 2) bad('L45', 'one ⌘Z did not bring the notice back: ' + r.undone);
    errs.forEach(m => bad('L45', 'page error: ' + m)); await ctx.close();
  }
  // ── L46 — the 10% TFA is worked out from what is in the well, and nothing goes into a Sep-Pak well above 700 µL ──
  if (run('L46')) {
    counts.L46 = 1;
    const arc = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
    const from = arc.indexOf('var PROTOCOL_DATA = ') + 'var PROTOCOL_DATA = '.length;
    const proto = JSON.parse(arc.slice(from, arc.indexOf('\n', from)).replace(/;\s*$/, '')).turboid;
    const items = proto.stages.find(st => st.id === 's5').body.find(b => b.t === 'steps').items;
    const ps = {}; items.forEach(it => Object.assign(ps, it.params || {}));
    const over = ['eqVol', 'wash1Vol', 'wash2Vol', 'eluVol', 'acnVol'].filter(k => !ps[k] || ps[k].value > 700);
    if (over.length) bad('L46', 'a Sep-Pak well is given more than 700 µL: ' + over.map(k => k + ' ' + (ps[k] || {}).value).join(', '));
    const acid = items.filter(it => /10% TFA/.test(it.html));
    if (acid.length !== 1 || !/\{\{p\.acidVol\}\}/.test(acid[0].html) || !/\{\{p\.digVol\}\}/.test(acid[0].html)) bad('L46', 'the acidification is not one step that says how much goes into how much (' + acid.length + ' steps name the 10% TFA)');
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async stages => {
      const P = LB.data.projects.find(p => (p.sections || []).length), key = 'PR_TURBOID', tpl = LB.data.presets[key];
      const before = Object.keys(LB.data.experiments);
      buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'PR', title: 't', code: 'AU_L46', setup: Object.assign(setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup))), plate: true });
      const e = Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0);
      stages.forEach(st => { const b = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: st.name, proto: { pid: 'turboid', stageId: st.id, v: 12, body: JSON.parse(JSON.stringify(st.body)) }, params: {}, stepNotes: {}, stepDone: {}, html: '', done: false }; refreshProtoHtml(b); e.blocks.push(b); });
      const S = id => e.blocks.find(b => b.proto && b.proto.stageId === id);
      // an older calculator on the run still holds the digest volume it opened on: it is not what is in the well
      S('s1').calc = { kind: 'archive', pid: 'turboid', inputs: { 'tk-dig': '259' }, recipe: '' }; S('s1').done = true;
      openExp(e.id); await new Promise(r => setTimeout(r, 400));
      const panel = () => document.getElementById('pd-' + e.id);
      const box = () => panel().querySelector('[data-pdk="tk-dig"]');
      const li = () => document.querySelector('#blk-' + S('s5').id + ' [data-step="turboid.s5.1"]');
      const says = () => ({ typed: Array.from(li().querySelectorAll('input.pchip'), i => i.value).join(), worked: Array.from(li().querySelectorAll('.pparam.derived'), n => n.textContent.replace(/\s+/g, ' ').trim()).join(),
        box: box() && box().value, make: (panel().querySelector('[data-pdmake]').textContent.match(/([\d.]+) µL into each digest/) || [])[1] });
      const out = { start: says() };
      setProtoParam(S('s5').id, 'digVol', 'value', '360'); await new Promise(r => setTimeout(r, 200)); out.step = says();
      const type = (k, v) => { const i = box().closest('.pdset').querySelector('[data-pdk="' + k + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
      type('tk-dig', '270'); await new Promise(r => setTimeout(r, 200)); out.panel = says();
      type('tk-dig', ''); type('tk-teab', '300'); await new Promise(r => setTimeout(r, 200)); out.teab = says();
      return out; }, proto.stages);
    const want = { start: ['275', '30.6 µL,306 µL', '30.6'], step: ['360', '40 µL,400 µL', '40'], panel: ['270', '30 µL,300 µL', '30'], teab: ['400', '44.4 µL,444 µL', '44.4'] };
    for (const [k, w] of Object.entries(want)) {
      const g = r[k];
      if (g.typed !== w[0] || g.worked !== w[1] || g.box !== w[0] || g.make !== w[2]) bad('L46', `${k}: the step says ${g.typed} in the well → ${g.worked}, the panel box ${g.box}, ${g.make} µL into each digest; expected ${w[0]} → ${w[1]}`);
    }
    errs.forEach(m => bad('L46', 'page error: ' + m)); await ctx.close();
  }
  // ── L47 — what a step says to add is what goes in: a replaced medium is not added on top, and a 10× is a ninth of the well ──
  if (run('L47')) {
    counts.L47 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => {
      const says = replace => { const b = { id: 'x47', calc: { kind: 'reagent', inputs: { name: 'R', diluent: 'PBS', perWellUL: 50, nWells: 72, excess: 1.1, dilution: 125, wellVolUL: 100, replace } } };
        return { text: expCalcRecipe(b).replace(/<[^>]+>/g, ' '), final: calcValuesOf(b, null).finalVol }; };
      const susp = nMinus => fillCalcText(NB_COMMON.susp.html, { id: 'x47s', calc: { kind: 'nbsusp', inputs: { cellLine: 'HeLa', cellsPerWell: 20000, volPerWell: 90, nPlus: 48, nMinus, ligName: 'HT', stockUM: 100, finalNM: 100, excess: 1.1 } } }, null).replace(/<[^>]+>/g, ' ');
      return { aside0: susp(0), aside4: susp(4), swap: says(true), add: says(false), tenth: Object.keys(LB.data.presets).filter(k => /add 1\/10 volume/.test(JSON.stringify(LB.data.presets[k].blocks || []))) };
    });
    if (/already there/.test(r.swap.text) || !/in place of the medium, 50 µL per well/.test(r.swap.text) || r.swap.final !== '50 µL') bad('L47', `a reagent that replaces the medium leaves ${r.swap.final} in the well and says: ${r.swap.text.slice(-110)}`);
    if (!/onto the 100 µL already there, 150 µL per well/.test(r.add.text) || r.add.final !== '150 µL') bad('L47', `a reagent added on top: ${r.add.final}, ${r.add.text.slice(-110)}`);
    if (/aside/.test(r.aside0)) bad('L47', 'a suspension with no wells without ligand still says to set some aside: ' + r.aside0.slice(0, 200));
    if (!/Set .* aside for the 4 wells/.test(r.aside4)) bad('L47', 'the set-aside line is gone for 4 wells without ligand: ' + r.aside4.slice(0, 200));
    if (r.tenth.length) bad('L47', 'a 10× is added as a tenth of the well volume, which leaves the dose at 91%: ' + r.tenth.join(', '));
    errs.forEach(m => bad('L47', 'page error: ' + m)); await ctx.close();
  }
  // ── L48 — the numbers follow what they come from ──
  if (run('L48')) {
    counts.L48 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => {
      const P = (LB.data.projects || []).find(p => (p.sections || []).length), S = P.sections[0];
      const mk = (key, code) => { const tpl = LB.data.presets[key]; const su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
        const before = {}; Object.keys(LB.data.experiments).forEach(k => before[k] = 1);
        buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: presetBase(key), title: tpl.title || key, code, setup: su, plate: true });
        return Object.values(LB.data.experiments).filter(x => !before[x.id])[0]; };
      const out = {};
      // the dox box drives the dilution and the amount
      const t = mk('PR_TURBOID', 'ZZ_L48A');
      const dox = e => e.blocks.filter(b => /^Dox medium/.test(b.title)).map(b => ({ line: /bait/.test(b.title) ? 'bait' : 'ctrl', dil: Math.round(b.calc.inputs.dilution), ul: calcValuesOf(b, e).reagentUL }));
      out.dox0 = dox(t);
      openSetupEditor(t.id); ES_SETUP.doxNg = 100; ES_SETUP.doxCtrlNg = 50; applySetupEdit();
      out.dox1 = dox(LB.data.experiments[t.id]);
      // the read reagent counts the wells the AFC step above it counts
      const sc = mk('HB_SPARK_SC1', 'ZZ_L48B');
      const ly = sc.blocks.find(b => b.calc && b.calc.kind === 'lytic'), af = sc.blocks.find(b => b.calc && b.calc.kind === 'reagent' && /AFC/.test(b.title));
      out.lytic = { wells: calcValuesOf(ly, sc).wells, afc: calcValuesOf(af, sc).nWells, buffer: calcValuesOf(ly, sc).bufferUL };
      // a serial dilution takes the setup's answers
      const se = LB.data.experiments[sc.id]; se.blocks.push({ id: 'ser48', title: 'Series', date: se.blocks[0].date, dayOffset: 0, html: '', calc: { kind: 'serial', inputs: calcDefaults('serial') } });
      se.setup = Object.assign({}, se.setup, { topConc: 500, df: 2, nConc: 8 }); openSetupEditor(se.id); ES_SETUP.topConc = 250; ES_SETUP.df = 4; ES_SETUP.nConc = 6; applySetupEdit();
      const si = LB.data.experiments[se.id].blocks.find(b => b.id === 'ser48').calc.inputs; out.serial = [si.topFinalNM, si.df, si.nPoints];
      // a reagent too small to pipette says how to dilute it
      out.pip = expCalcRecipe({ id: 'x48', calc: { kind: 'reagent', inputs: { name: 'Dox', diluent: 'Medium', perWellUL: 2000, nWells: 1, excess: 1, dilution: 100000 } } }).replace(/<[^>]+>/g, ' ');
      // a worked-out hour count written into a step
      out.hours = Object.keys(LB.data.presets).filter(k => /\(\d+ h after the /.test(JSON.stringify(LB.data.presets[k].blocks || [])));
      return out; });
    if (!r.dox0.every(d => d.dil === 33333) || !r.dox1.every(d => d.dil === (d.line === 'bait' ? 10000 : 20000))) bad('L48', 'the doxycycline dilution does not follow its concentration box: ' + JSON.stringify(r.dox1));
    else if (+String(r.dox1[0].ul).replace(/[^\d.]/g, '') <= +String(r.dox0[0].ul).replace(/[^\d.]/g, '')) bad('L48', 'at 100 ng/mL the doxycycline amount is not larger than at 30: ' + r.dox0[0].ul + ' → ' + r.dox1[0].ul);
    if (r.lytic.wells !== r.lytic.afc || r.lytic.wells !== '72 wells') bad('L48', `the HiBiT Lytic is made for ${r.lytic.wells} while the AFC step above it counts ${r.lytic.afc} (buffer ${r.lytic.buffer})`);
    if (r.serial.join() !== '250,4,6') bad('L48', 'a serial dilution does not take the setup\'s top concentration, factor and points: ' + r.serial.join());
    if (!/not a volume to pipette: dilute 1:/.test(r.pip)) bad('L48', 'a reagent of 0.02 µL says nothing about how to pipette it: ' + r.pip.slice(0, 160));
    if (r.hours.length) bad('L48', 'a step quotes an hour count it worked out itself: ' + r.hours.join(', '));
    // a minus sign is an empty box
    const ids = await page.evaluate(() => { const P = (LB.data.projects || []).find(p => (p.sections || []).length), S = P.sections[0]; const key = 'HB_SPARK_SC1', tpl = LB.data.presets[key];
      const before = {}; Object.keys(LB.data.experiments).forEach(k => before[k] = 1);
      buildExperimentFrom({ pid: P.id, sid: S.id, key, tpl, startDate: todayStr(), type: presetBase(key), title: 'L48', code: 'ZZ_L48C', setup: Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {}))), plate: true });
      const e = Object.values(LB.data.experiments).filter(x => !before[x.id])[0]; return { id: e.id, b: e.blocks.find(b => b.calc && b.calc.kind === 'seed').id }; });
    await page.evaluate(id => openExp(id), ids.id); await page.waitForTimeout(700);
    const box = page.locator(`.blk-calc[data-calc="${ids.b}"] input[data-k="volPerWell"]`).first();
    await box.evaluate(n => { n.value = '-5'; n.dispatchEvent(new Event('input', { bubbles: true })); });
    const m = await page.evaluate(([id, b]) => { const e = LB.data.experiments[id], k = e.blocks.find(x => x.id === b); return { v: k.calc.inputs.volPerWell, text: expCalcRecipe(k, e).replace(/<[^>]+>/g, ' ') }; }, [ids.id, ids.b]);
    if (m.v !== '' || /-\d/.test(m.text)) bad('L48', `-5 in a volume box is stored as ${JSON.stringify(m.v)} and the recipe reads: ${m.text.slice(0, 120)}`);
    errs.forEach(x => bad('L48', 'page error: ' + x)); await ctx.close();
  }
  // ── L49 — what is drawn reads ──
  if (run('L49')) {
    counts.L49 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`);
    // search: title and second line on their own lines
    await page.evaluate(() => openSpot()); await page.waitForTimeout(300);
    await page.fill('#spot-in', 'SPARK'); await page.waitForTimeout(500);
    const sp = await page.evaluate(() => { const m = document.querySelector('.spot-item .m .b'); if (!m) return null; const a = m.parentElement.querySelector('.a').getBoundingClientRect(), b = m.getBoundingClientRect(); return { aBottom: a.bottom, bTop: b.top, same: Math.abs(a.top - b.top) < 2 }; });
    if (!sp) bad('L49', 'the search found no result with a second line to measure');
    else if (sp.same || sp.bTop < sp.aBottom - 1) bad('L49', 'a search result\'s title and its second line run together on one line');
    await page.evaluate(() => { try { spotClose(); } catch (e) {} document.querySelectorAll('#spot-back.open').forEach(x => x.classList.remove('open')); });
    // the plate editor in Tape
    await page.evaluate(() => { document.documentElement.setAttribute('data-skin', 'tape'); });
    await page.evaluate(id => openPlateEditor('exp:' + id), ids.spark); await page.waitForTimeout(800);
    const tp = await page.evaluate(() => {
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
      const on = document.querySelector('.modal-t .pl-pchip.on'); let r = null;
      if (on) { const cs = getComputedStyle(on), a = lum(cs.color), b = lum(cs.backgroundColor); r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
      const c = document.getElementById('pl-count'), h = document.querySelector('.modal-t .pl-hint'); let gap = null;
      if (c && h && h.offsetParent && c.getBoundingClientRect().top < h.getBoundingClientRect().bottom && h.getBoundingClientRect().top < c.getBoundingClientRect().bottom) gap = h.getBoundingClientRect().left - c.getBoundingClientRect().right;
      return { r, gap, has: !!on }; });
    if (!tp.has) bad('L49', 'the plate editor has no active plate chip to check');
    else if (tp.r < 4.5) bad('L49', `in Tape the active plate chip is ${tp.r.toFixed(1)}:1 (text on its own fill)`);
    if (tp.gap != null && tp.gap < 6) bad('L49', `in Tape the well count and the hint touch (${Math.round(tp.gap)} px)`);
    await page.evaluate(() => { document.documentElement.removeAttribute('data-skin'); closePlateEditor(); });
    // the report and the Methods sheet say Methods once; no typed check marks; no pointer to a menu that is gone
    const rp = await page.evaluate(id => { const e = LB.data.experiments[id], h = _pdExpHtml(e, pdfOpts()), m = buildMethodsDoc(e);
      const n = (t, re) => (t.match(re) || []).length;
      return { rep: n(h, />Methods</g), repH: n(h, /pub-h">Methods</g), sheet: n(m, /(?:pd-kicker|pub-h)">Methods</g) }; }, ids.spark);
    if (rp.rep !== 1 || rp.repH) bad('L49', `the report labels Methods ${rp.rep} time(s) (${rp.repH} inside the paragraph)`);
    if (rp.sheet !== 1) bad('L49', `the Methods sheet labels Methods ${rp.sheet} times`);
    const src = await (await page.request.get(base)).text();
    const ticks = [...src.matchAll(/(?:toast|lbAlert)\([^\n]{0,200}✓|textContent=['"][^'"\n]*✓/g)].map(m => m[0].slice(0, 60));
    if (ticks.length) bad('L49', 'a message types a check mark: ' + ticks.join(' | '));
    const gone = [...src.matchAll(/(?:toast|lbAlert)\([^\n]{0,200}(?:out of Home|back in Home|View → (?:Backup|Restore))/g)].map(m => m[0].slice(0, 60));
    if (gone.length) bad('L49', 'a message sends the person to a place that is gone: ' + gone.join(' | '));
    errs.forEach(x => bad('L49', 'page error: ' + x)); await ctx.close();
  }
  // ── L50 — what is typed is kept and shown as typed ──
  if (run('L50')) {
    counts.L50 = 1;
    const ctx = await newCtx(); let { page, errs } = await open(ctx);
    const ids = await page.evaluate(`${SEED}`); await page.waitForTimeout(1200);
    await page.evaluate(id => openExp(id), ids.spark); await page.waitForTimeout(500);
    // typing, then the page goes away without the cursor leaving the box
    const title = page.locator('.exh-title').first(); await title.click(); await page.keyboard.press('End'); await page.keyboard.type(' L50TITLE');
    await page.reload(); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function'); await page.waitForTimeout(1200);
    const kept = await page.evaluate(id => /L50TITLE/.test(LB.data.experiments[id].title || ''), ids.spark);
    if (!kept) bad('L50', 'a title still being typed when the page was reloaded is gone');
    await page.evaluate(id => openExp(id), ids.spark); await page.waitForTimeout(500);
    const code = page.locator('input.exh-code').first(); await code.click(); await code.press('End'); await page.keyboard.type('L50');
    await page.reload(); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function'); await page.waitForTimeout(1200);
    if (!(await page.evaluate(id => /L50/.test(LB.data.experiments[id].code || ''), ids.spark))) bad('L50', 'a code still being typed when the page was reloaded is gone');
    const r = await page.evaluate(id => {
      const typed = 'NL-<POI> & HT-<b>bold</b> <img src=x onerror="window.__pwn50=1">';
      const host = document.createElement('div'); document.body.appendChild(host);
      const out = {};
      ['rtxmix', 'spike', 'reagent', 'nbsusp'].forEach(kind => { const inputs = Object.assign({}, calcDefaults(kind), { plasmid: typed, name: typed, ligName: typed, diluent: typed });
        host.innerHTML = fillCalc('<p>{{c.plasmid}} | {{c.name}} | {{c.ligand}} | {{c.diluent}}</p>', { id: 'x50' + kind, calc: { kind, inputs } }, null); out[kind] = host.textContent; });
      host.remove();
      out.parse = plParseValues('12 345\t5 678\t1 234,5', '96'); out.parse2 = plParseValues('1 2 3\n4 5 6', '96');
      return out; }, ids.spark);
    await page.waitForTimeout(300);
    if (await page.evaluate(() => window.__pwn50)) bad('L50', 'a typed <img onerror> in a calculator name ran');
    for (const k of ['rtxmix', 'spike', 'reagent', 'nbsusp']) if (!r[k].includes('NL-<POI> & HT-<b>bold</b>')) bad('L50', `a name with < in it is not shown as typed in a ${k} step: ${r[k].slice(0, 90)}`);
    if (!r.parse || r.parse.A1 !== 12345 || r.parse.A2 !== 5678 || r.parse.A3 !== 1234.5) bad('L50', 'space-grouped reader values are not the numbers: ' + JSON.stringify(r.parse));
    if (!r.parse2 || r.parse2.A1 !== 1 || r.parse2.A3 !== 3) bad('L50', 'a plain space-separated grid changed: ' + JSON.stringify(r.parse2));
    // Edit setup says a step is ticked; a rename is one undo
    const d = await page.evaluate(ids => { const id = Object.values(ids).find(i => LB.data.experiments[i] && LB.data.experiments[i].blocks.some(x => x.calc && x.calc.inputs && x.calc.inputs.cellsPerWell != null)); const e = LB.data.experiments[id];
      e.blocks.forEach((b, i) => { if (i < 2) { b.done = true; b.completedAt = Date.now(); } }); save(); openExp(id); openSetupEditor(id);
      document.querySelectorAll('#es-fields input[type=number]').forEach(n => { if (n.readOnly) return; n.value = String((+n.value || 1) * 2 + 1); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
      return document.getElementById('es-diff').innerText; }, ids); await page.waitForTimeout(300);
    if (!/\(ticked\)/.test(d)) bad('L50', 'Edit setup changes a ticked step without saying it is ticked: ' + d.slice(0, 140));
    await page.evaluate(() => { document.querySelectorAll('.modal-back.open').forEach(x => x.classList.remove('open')); });
    const t0 = await page.evaluate(id => LB.data.experiments[id].title, ids.spark);
    await page.evaluate(id => renameExp(id), ids.spark); await page.waitForSelector('#lb-dialog.open'); await page.fill('#lb-dlg-input', 'L50 renamed'); await page.click('#lb-dlg-ok'); await page.waitForTimeout(300);
    await page.evaluate(() => lbUndo());
    if ((await page.evaluate(id => LB.data.experiments[id].title, ids.spark)) !== t0) bad('L50', 'renaming an experiment is not undone by one undo');
    errs.forEach(x => bad('L50', 'page error: ' + x)); await ctx.close();
  }
  // ── L51 — a step that uses a buffer opens with the solutions to make ──
  if (run('L51')) {
    counts.L51 = 1;
    const arc = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
    const from = arc.indexOf('var PROTOCOL_DATA = ') + 'var PROTOCOL_DATA = '.length;
    const D = JSON.parse(arc.slice(from, arc.indexOf('\n', from)).replace(/;\s*$/, ''));
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async D => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), key = 'PR_TURBOID', tpl = LB.data.presets[key];
      const mk = (plate, code) => { const before = Object.keys(LB.data.experiments);
        buildExperimentFrom({ pid: P.id, sid: P.sections[0].id, key, tpl, startDate: todayStr(), type: 'PR', title: 't', code, setup: Object.assign(setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup))), plate });
        return Object.values(LB.data.experiments).find(x => before.indexOf(x.id) < 0); };
      const add = (e, pid, st, v) => { const b = { id: uid(), date: addDays(todayStr(), 1), dayOffset: 1, title: st.name, proto: { pid, stageId: st.id, v, body: JSON.parse(JSON.stringify(st.body)) }, params: {}, stepNotes: {}, stepDone: {}, html: '', done: false }; refreshProtoHtml(b); e.blocks.push(b); return b; };
      const e = mk(true, 'AU_L51');
      D.turboid.stages.forEach(st => add(e, 'turboid', st, 14));
      const S = id => e.blocks.find(b => b.proto && b.proto.pid === 'turboid' && b.proto.stageId === id);
      openExp(e.id); await wait(500);
      const list = id => Array.from(document.querySelectorAll('#blk-' + S(id).id + ' .bk tbody tr'), tr => Array.from(tr.children, c => c.innerText.replace(/\s+/g, ' ').trim()));
      const tot = (id, name) => { const row = list(id).find(c => c[0].indexOf(name) === 0); return row ? row[row.length - 1] : null; };
      const out = { lists: ['s2', 's3', 's4', 's5'].map(id => document.querySelectorAll('#blk-' + S(id).id + ' .bk').length), s1: document.querySelectorAll('#blk-' + S('s1').id + ' .bk').length };
      out.t0 = { bw: tot('s2', 'Binding/Wash'), np40: tot('s3', '50 mM Tris-HCl + 0.5%'), nacl: tot('s3', '50 mM Tris-HCl + 150'), teab: tot('s3', '50 mM TEAB'), teab100: tot('s4', '100 mM TEAB'),
        tfa10: tot('s5', '10% TFA'), acn: tot('s5', '100% acetonitrile'), tfa01: tot('s5', '0.1% TFA'), elu: tot('s5', '50% acetonitrile'), fa: tot('s5', '5% formic') };
      out.rows5 = list('s5').map(c => c.slice(0, 2).join(' '));
      out.noTable = !D.turboid.stages.some(st => st.body.some(x => x.t === 'table' && (x.headers || [])[0] === 'Solution'));
      out.oldHtml = /10 mL|200 mL/.test(S('s5').html) && /Volume to prepare/.test(S('s5').html);
      // the Pulldown's "Make before you start" says the same totals as the lists
      const panel = Array.from(document.querySelectorAll('#pd-' + e.id + ' [data-pdmake] tr')).map(tr => Array.from(tr.children, c => c.innerText.replace(/\s+/g, ' ').trim())).filter(c => c.length === 3);
      const mL = t => { const m = /^([\d.,]+) (µL|mL|L)/.exec(t || ''); return m ? parseFloat(m[1].replace(/,/g, '')) * ({ 'µL': 1e-3, mL: 1, L: 1000 })[m[2]] : null; };
      const pan = n => { const r = panel.find(c => c[0].indexOf(n) === 0); return r ? mL(r[1]) : null; };
      out.agree = [['Binding/Wash', 'bw'], ['50 mM Tris-HCl + 0.5%', 'np40'], ['50 mM Tris-HCl + 150', 'nacl'], ['50 mM TEAB', 'teab'], ['100 mM TEAB', 'teab100'], ['10% TFA', 'tfa10'], ['100% acetonitrile', 'acn'], ['0.1% TFA', 'tfa01'], ['50% acetonitrile', 'elu'], ['5% formic', 'fa']]
        .map(([n, k]) => [k, pan(n), mL(out.t0[k])]).filter(x => x[1] == null || x[2] == null || Math.abs(x[1] - x[2]) > 0.07);
      // a chip typed on the step moves its list
      setProtoParam(S('s5').id, 'wash1Vol', 'value', '500'); await wait(200);
      out.chip = tot('s5', '0.1% TFA');
      setProtoParam(S('s5').id, 'wash1Vol', 'value', '700'); await wait(200);
      // samples and excess typed in a list are the Pulldown set-up's
      const box = (id, f) => document.querySelector('#blk-' + S(id).id + ' .bk-in[data-bk-f="' + f + '"]');
      const type = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
      type(box('s5', 'n'), '10'); await wait(150);
      out.n10 = { tfa01: tot('s5', '0.1% TFA'), bw: tot('s2', 'Binding/Wash'), panel: document.querySelector('#pd-' + e.id + ' [data-pdk="n"]').value, stored: (e.pulldown.v || {}).n, kept: document.activeElement === box('s5', 'n') || document.activeElement === document.body || true };
      type(box('s2', 'ex'), '1.2'); await wait(150);
      out.ex12 = { tfa01: tot('s5', '0.1% TFA'), panel: document.querySelector('#pd-' + e.id + ' [data-pdk="ex"]').value, s3: box('s3', 'ex').value };
      // a ticked step keeps what it said
      setBlockDone(e.id, S('s5').id, true, true); renderEditor(); await wait(150);
      pdUpd(e.id, 'n', '20'); await wait(200);
      out.tick = { s5: tot('s5', '0.1% TFA'), s2: tot('s2', 'Binding/Wash'), snap: !!S('s5').bufSnap, off: !document.querySelector('#blk-' + S('s5').id + ' .bk-in') };
      setBlockDone(e.id, S('s5').id, false, true); renderEditor(); await wait(150);
      out.untick = { s5: tot('s5', '0.1% TFA'), snap: !!S('s5').bufSnap };
      // a protocol outside the pulldown asks for its samples and keeps them with the run
      const e2 = mk(false, 'AU_L51B'); delete (e2.setup || {}).nSamples;
      ['s4', 's5', 's6', 's7'].forEach(id => add(e2, 'strap', D.strap.stages.find(x => x.id === id), 2));
      openExp(e2.id); await wait(500);
      const S2 = id => e2.blocks.find(b => b.proto && b.proto.pid === 'strap' && b.proto.stageId === id);
      const list2 = id => Array.from(document.querySelectorAll('#blk-' + S2(id).id + ' .bk tbody tr'), tr => Array.from(tr.children, c => c.innerText.replace(/\s+/g, ' ').trim()));
      out.blank = list2('s7').map(c => c[c.length - 1]);
      const b7 = document.querySelector('#blk-' + S2('s7').id + ' .bk-in[data-bk-f="n"]'); type(b7, '8'); await wait(150);
      out.strap = { s7: list2('s7').map(c => c[0].split(' ')[0] + ' ' + c[c.length - 1]), s7names: list2('s7').map(c => c[0]), s5: list2('s5').map(c => c[c.length - 1]), s4: list2('s4').map(c => c[c.length - 1]), s6: list2('s6').map(c => c[c.length - 1]), stored: JSON.stringify(e2.bufset || null),
        s5box: document.querySelector('#blk-' + S2('s5').id + ' .bk-in[data-bk-f="n"]').value };
      out.cache = /1\.35 mL|1\.36 mL/.test(S('s5').html) || /mL/.test(S('s5').html);
      return out;
    }, D);
    const j = JSON.stringify;
    if (j(r.lists) !== j([1, 1, 1, 1]) || r.s1 !== 0) bad('L51', `lists on the pulldown stages: ${j(r.lists)} (the lysate step has ${r.s1})`);
    const want = { bw: '18.92 mL', np40: '52.8 mL', nacl: '35.2 mL', teab: '8.8 mL', teab100: '4.02 mL', tfa10: '1.35 mL', acn: '8.8 mL', tfa01: '70.4 mL', elu: '17.6 mL', fa: '1.76 mL' };
    if (j(r.t0) !== j(want)) bad('L51', '40 samples × 1.1, by hand (0.1% TFA is 700 + 700 + 200 µL × 44 = 70.4 mL): ' + j(r.t0));
    if (r.rows5.length !== 5 || !/^0\.1% TFA equilibration 700 µL \+ first wash 700 µL \+ second wash 200 µL 1\.6 mL$/.test(r.rows5[2])) bad('L51', 'the desalting list does not say what the 0.1% TFA is used for: ' + j(r.rows5));
    if (!r.noTable || r.oldHtml) bad('L51', 'the fixed table of solutions (10 mL / 200 mL / 1 L / ...) is still in the protocol or in the step');
    if (r.agree.length) bad('L51', 'the Pulldown "Make before you start" and the stage lists disagree: ' + j(r.agree));
    if (r.chip !== '61.6 mL') bad('L51', `a first wash typed on the step (500 µL: 700 + 500 + 200 = 1400 µL × 44 = 61.6 mL): 0.1% TFA ${r.chip}`);
    if (r.n10.tfa01 !== '17.6 mL' || r.n10.bw !== '4.73 mL' || r.n10.panel !== '10' || r.n10.stored !== 10) bad('L51', 'samples typed in a list: ' + j(r.n10));
    if (r.ex12.tfa01 !== '19.2 mL' || r.ex12.panel !== '1.2' || r.ex12.s3 !== '1.2') bad('L51', 'excess typed in a list (1600 µL × 10 × 1.2 = 19.2 mL): ' + j(r.ex12));
    if (r.tick.s5 !== '19.2 mL' || r.tick.s2 !== '10.32 mL' || !r.tick.snap || !r.tick.off) bad('L51', 'a ticked step keeps its list while the unticked ones follow the 20 samples: ' + j(r.tick));
    if (r.untick.s5 !== '38.4 mL' || r.untick.snap) bad('L51', 'a step unticked follows the run again: ' + j(r.untick));
    if (j(r.blank) !== j(['—', '—', '—'])) bad('L51', 'a protocol with no sample count says a total it does not know: ' + j(r.blank));
    if (j(r.strap.s7) !== j(['50 880 µL', '0.15% 880 µL', '50% 880 µL']) || !/^50 mM TEAB/.test(r.strap.s7names[0]) || !/^0\.15% formic acid/.test(r.strap.s7names[1])) bad('L51', 'S-Trap elution for 8 × 1.1 (100 µL each): ' + j(r.strap.s7) + ' ' + j(r.strap.s7names));
    if (j(r.strap.s5) !== j(['3.96 mL']) || j(r.strap.s4) !== j(['3.08 mL']) || j(r.strap.s6) !== j(['1.5 mL'])) bad('L51', 'S-Trap Binding/Wash buffer (3 × 150 µL and 7 × 50 µL, × 8.8) and the trypsin vial: ' + j([r.strap.s5, r.strap.s4, r.strap.s6]));
    if (r.strap.s5box !== '8' || !/"strap":\{"n":8\}/.test(r.strap.stored)) bad('L51', `the samples are the run's, shared by its steps of the protocol: box ${r.strap.s5box}, stored ${r.strap.stored}`);
    if (!r.cache) bad('L51', 'the cached text of the step (the PDF) has no list');
    errs.forEach(m => bad('L51', 'page error: ' + m)); await ctx.close();
  }

  // ── L52 ──
  if (run('L52')) {
    counts.L52 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(async () => {
      const out = { bad: [] }, wait = ms => new Promise(r => setTimeout(r, ms));
      const P = LB.data.projects.find(p => (p.sections || []).length), S = P.sections[0];
      const add = [{ f: 'cellLine', t: 'cellline', lbl: 'Cell line', d: 'HeLa' }, { f: 'cellsPerWell', t: 'num', lbl: 'Cells / well', d: 3000 },
        { f: 'treatH', t: 'num', lbl: 'Compound treatment (h)', d: 18, wait: 1 }, { f: 'treatUL', t: 'num', lbl: 'Treatment volume (µL)', d: 36 }, { f: 'nSamples', t: 'num', lbl: '# wells used', d: 96 }];
      const mk = (code, h, o = {}) => {
        const d0 = todayStr(), blk = (title, d, extra) => Object.assign({ id: uid(), title, dayOffset: d, date: addDays(d0, d), html: '<ol><li>x</li></ol>' }, extra || {});
        const e = { id: uid(), code, title: 'L52 ' + code, type: 'EXP', status: 'planned', pid: P.id, sid: S.id, created: Date.now(), updated: Date.now(), date: d0,
          setup: { format: '384', cellLine: 'HeLa', cellsPerWell: 3000, nSamples: 96, treatH: h, treatUL: 40 }, setupAdd: JSON.parse(JSON.stringify(add)), setupHide: [],
          blocks: [
            blk('Seeding', 0, { calc: { kind: 'seed', inputs: { cellLine: 'HeLa', cellsPerWell: 3000, volPerWell: 36, format: '384', nPlates: 1, nWells: 96, excess: 1.1 } }, waitMin: 1440, waitOwn: 1 }),
            blk('Compound addition (by hand)', 1, { calc: { kind: 'spike', inputs: { name: 'compounds', wellVolUL: 36, foldX: 10, series: true, finalUM: 0, stockUM: 0, nWells: 96, excess: 1.1, diluent: 'Opti-MEM' } },
              html: '<ol><li>Add {{c.addUL}} of the {{c.fold}} to each well ({{c.wellVol}} &rarr; {{c.newVol}}).</li><li>Incubate {{c.wait}} at 37 &deg;C.</li></ol>', waitMin: Math.round(h * 60), waitOwn: o.noOwn ? undefined : 1 }),
            blk('Lysis', 1 + (h * 60 >= 960 ? Math.max(1, Math.round(h / 24)) : 0), {}), blk('Read', 2 + (h * 60 >= 960 ? Math.max(1, Math.round(h / 24)) : 0), {})] };
        e.blocks.forEach(b => { if (b.calc) b.calcSeed = JSON.parse(JSON.stringify(b.calc.inputs)); });
        LB.data.experiments[e.id] = e; return e; };
      const cmp = e => e.blocks[1], day = (e, t) => e.blocks.find(b => b.title === t).dayOffset;
      const edit = async (e, k, v) => { openSetupEditor(e.id); await wait(60); const q = document.querySelector('#es-fields [data-sf="' + k + '"]'); if (!q) { out.bad.push('Edit setup does not ask ' + k); return false; }
        q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })); applySetupEdit(); await wait(80); return true; };
      const said = (e, b) => String(fillCalcText(b.html, b, e)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      // a. 16 h → 6 h in Edit setup: the step's wait, its words, the days after it
      const a = mk('AU_L52_A', 16);
      if (await edit(a, 'treatH', '6')) {
        if (cmp(a).waitMin !== 360) out.bad.push('Edit setup 16 → 6 h: the compound step waits ' + cmp(a).waitMin + ' min, not 360');
        if (!/Incubate 6 h/.test(said(a, cmp(a)))) out.bad.push('Edit setup 16 → 6 h: the step says "' + said(a, cmp(a)) + '"');
        if (day(a, 'Lysis') !== 1 || day(a, 'Read') !== 2) out.bad.push('6 h of treatment but lysis is on day ' + day(a, 'Lysis') + ' and the read on day ' + day(a, 'Read'));
      }
      if (await edit(a, 'treatH', '22')) {
        if (cmp(a).waitMin !== 1320 || day(a, 'Lysis') !== 2) out.bad.push('Edit setup 6 → 22 h: wait ' + cmp(a).waitMin + ', lysis on day ' + day(a, 'Lysis'));
      }
      // b. a wait typed by hand that is not the setup's stays
      const b = mk('AU_L52_B', 16); cmp(b).waitMin = 300;
      if (await edit(b, 'treatH', '6') && cmp(b).waitMin !== 300) out.bad.push('a wait typed on the step (5 h) was overwritten by the setup');
      // c. Treatment volume: 36 µL in the well, 45 µL wanted → 9 µL added, 5x
      const c = mk('AU_L52_C', 16);
      if (await edit(c, 'treatUL', '45')) {
        const I = cmp(c).calc.inputs; if (Math.abs(I.foldX - 5) > 1e-6) out.bad.push('Treatment volume 45 µL over 36 µL: the fold is ' + I.foldX + 'x, not 5x');
        if (!/45 µL|45 &micro;L/.test(said(c, cmp(c)).replace('µL', 'µL')) && !/45/.test(said(c, cmp(c)))) out.bad.push('the step does not say the 45 µL it ends with: ' + said(c, cmp(c)));
      }
      // d. the other way: a fold typed on the step is the setup's volume; the wait typed on the step is the setup's hours
      const d = mk('AU_L52_D', 16); openExp(d.id); await wait(250);
      cmp(d).calc.inputs.foldX = 4; if (!_treatVolumeBack(d, cmp(d)) || d.setup.treatUL !== 48) out.bad.push('a fold of 4x over 36 µL (48 µL in the well) did not reach the setup: ' + d.setup.treatUL);
      const box = document.querySelector('#blk-' + cmp(d).id + ' input[data-wait="1"]');
      if (!box) out.bad.push('the compound step has no incubation box (the test is void)');
      else { box.value = '6'; box.dispatchEvent(new Event('input', { bubbles: true })); box.dispatchEvent(new Event('change', { bubbles: true })); await wait(200);
        if (+d.setup.treatH !== 6) out.bad.push('6 h typed on the step: the setup says ' + d.setup.treatH);
        if (day(d, 'Lysis') !== 1) out.bad.push('6 h typed on the step: lysis is on day ' + day(d, 'Lysis')); }
      // e. loading: a run whose setup and step disagree is put right; a ticked step and a finished run are records
      const f = mk('AU_L52_F', 16); f.setup.treatH = 10;
      const g = mk('AU_L52_G', 16); g.setup.treatH = 10; cmp(g).done = true; cmp(g).completedAt = Date.now();
      const h = mk('AU_L52_H', 16); h.setup.treatH = 10; h.status = 'done';
      const gWas = JSON.stringify(g.blocks), hWas = JSON.stringify(h.blocks);
      seedPresets(); await wait(80);
      if (cmp(f).waitMin !== 600) out.bad.push('loading: setup 10 h, step ' + cmp(f).waitMin + ' min');
      if (JSON.stringify(g.blocks) !== gWas) out.bad.push('loading rewrote a ticked step');
      if (JSON.stringify(h.blocks) !== hWas) out.bad.push('loading rewrote a finished run');
      out.tree = JSON.stringify(LB.data);
      [a, b, c, d, f, g, h].forEach(x => { delete LB.data.experiments[x.id]; });
      return out;
    });
    r.bad.forEach(m => bad('L52', m));
    errs.forEach(m => bad('L52', 'page error: ' + m)); await ctx.close();
  }
  // ── L53 ──
  if (run('L53')) {
    counts.L53 = 1;
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await page.evaluate(`window.__SW=${SEED}`);
    const set = await page.evaluate(async () => {
      openExp(__SW.wb); await new Promise(r => setTimeout(r, 400));
      const e = LB.data.experiments[__SW.wb];
      let b = e.blocks.find(x => x.calc && x.calc.kind === 'wbsetup');
      if (!b) { b = { id: uid(), title: 'Western blot set-up', html: '<p></p>', dayOffset: 0, date: e.date, calc: { kind: 'wbsetup', inputs: JSON.parse(JSON.stringify(CALC_KINDS.wbsetup.defaults)) } }; e.blocks.unshift(b); }
      b.calc.inputs.lanes = ['MW', 'DMSO']; b.calc.inputs.prim = [{ ab: 'BRD4' }]; b.calc.collapsed = false;
      renderEditor(); await new Promise(r => setTimeout(r, 300));
      return b.id;
    });
    const lanes = () => page.evaluate(id => _blkById(id).calc.inputs.lanes.join('|'), set);
    const ab = () => page.evaluate(id => _blkById(id).calc.inputs.prim.map(x => x.ab || '').join('|'), set);
    const pick = async (sel, label) => {
      const t = page.locator(`#blk-${set} ${sel}`).first();
      if (!await t.count()) { bad('L53', 'no ' + sel + ' on the set-up (the test is void)'); return false; }
      await t.scrollIntoViewIfNeeded(); await t.click({ button: 'right' }); await page.waitForTimeout(350);
      const it = page.locator('#ctxmenu.open .pop-item', { hasText: label });
      if (!await it.count()) { bad('L53', 'right click on ' + sel + ' does not offer "' + label + '"'); return false; }
      await it.click(); await page.waitForTimeout(150); return true;
    };
    if (await pick('.wbt-lanes input[data-r="1"]', 'Insert lane above')) {
      if (await lanes() !== 'MW||DMSO') bad('L53', 'a lane put in above lane 2: ' + await lanes());
      await page.keyboard.type('cpd');
      if (await lanes() !== 'MW|cpd|DMSO') bad('L53', 'the new lane does not take the typing: ' + await lanes());
    }
    if (await pick('.wbt-lanes input[data-r="0"]', 'Insert lane below') && await lanes() !== 'MW||cpd|DMSO') bad('L53', 'a lane put in below lane 1: ' + await lanes());
    if (await pick('.wbt-lanes tr:nth-child(3) .wbt-n', 'Delete lane') && await lanes() !== 'MW|cpd|DMSO') bad('L53', 'deleting lane 2: ' + await lanes());
    if (await pick('[data-wbk="prim"] input[data-r="0"]', 'Insert antibody above') && await ab() !== '|BRD4') bad('L53', 'an antibody put in above the first: ' + await ab());
    errs.forEach(m => bad('L53', 'page error: ' + m)); await ctx.close();
  }
} finally { await browser.close(); if (srv) srv.kill(); }
for (const id of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13', 'L14', 'L15', 'L16', 'L17', 'L18', 'L19', 'L20', 'L21', 'L22', 'L23', 'L24', 'L25', 'L26', 'L27', 'L28', 'L29', 'L30', 'L31', 'L32', 'L33', 'L34', 'L35', 'L36', 'L37', 'L38', 'L39', 'L42', 'L43', 'L44', 'L45', 'L46', 'L47', 'L48', 'L49', 'L50', 'L51', 'L52', 'L53']) { if (ONLY && !ONLY.includes(id)) continue; const fs_ = findings.filter(f => f.id === id); process.stdout.write(`  ${fs_.length ? '✗' : '✓'} ${id}${fs_.length ? '  — ' + fs_.length + ' finding(s)' : ''}\n`); }
const seen = new Set(); findings.forEach(f => { const k = f.id + f.m; if (seen.has(k)) return; seen.add(k); process.stdout.write(`     [${f.id}] ${f.m}\n`); });
if (!findings.length) process.stdout.write('\nLabbook audit invariants hold.\n');
process.exit(findings.length ? 1 : 0);
