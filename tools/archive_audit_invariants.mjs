// Archive — the calculators, the protocol data, the keyboard and the phone. The numbers a bench scientist pipettes from.
//
//   AR1  independent recompute   every calculator is re-derived here from first principles (C1V1, pmol of dsDNA, parts, overage, serial
//                                dilution…) with inputs that are NOT the defaults, and compared with what the Output tab says
//   AR2  volumes add up          a PCR with a template concentration is 50 uL, a Gibson/ligation/digest tube is its stated volume, a master
//                                mix says so when it does not fit; no total is a rounded version of its own parts
//   AR3  typing is not clamped   typing 250 into a box whose min is 20 gives 250 (the floor is applied on commit, not on the first digit)
//   AR4  the format counts       CellTiter-Glo's plate format reaches the reagent volume (384-well is not given 100 uL a well)
//   AR5  the cap is said         a digest/ligation whose stock is too dilute for the tube says how much really went in and warns
//   AR6  hostile values          0 / negative / 1e999 / text / 10^7 in every number box: no NaN, Infinity, undefined or negative volume,
//                                and no box freezes the tab (SPR points, wells)
//   AR7  data                    every protocol renders with no leftover {{token}}; DCAF15's UniProt id is Q66K64; single-cycle kinetics is
//                                the slow-off-rate one
//   AR8  the bridge              ARCHIVE_COMPUTE (what Labbook drives) returns the recipe for every calculator and puts Archive's inputs back
//   AR9  keyboard and names      a protocol card opens with Enter, every input has an accessible name, tabs have roles, Escape closes the
//                                ask dialog and gives focus back, a focused button has a visible ring
//   AR10 the phone               375x812, light and dark: no sideways scroll, the number column of every result table is on screen,
//                                every button is 44px
//   AR12 one standard            docs/UI.md: buttons and fields 32px with --r-1, headings in sentence case, tabs ←/→, every dialog Escape/trap/focus-return, µ in the text a person reads
//   AR13 named reagents          no protocol step or Methods sentence says "media" / "medium" / "buffer" without saying which: "in media + 1% FBS", "add to complete media", "into 99 uL buffer" (the cell steps name DMEM + 10% FBS or T-REx complete medium)
//   AR14 mirrored numbers        a step parameter that names the calculator box it mirrors ("calc") holds exactly what that box's default (or the arithmetic over
//                                the boxes) gives, recomputed here from the live DOM; the twins the audit found cannot be unlinked (WB secondary 1:5000, Gibson 35 ng, ...)
//   AR15 one answer              FuGENE HD is added to DNA already diluted in Opti-MEM in EVERY place it is written (steps, Methods, calculator output); ssODN purification
//                                reads the same in the gRNA and the KI protocol; NotI/SmaI are not called un-heat-inactivatable; no step says 1:4000 for the WB secondary
//   AR16 the arithmetic          KI-RNP's Cas9 pmol is volume x concentration (61 uM = 61 pmol/uL, half of the RNP volume), the ssODN pmol is volume x stock, SPR's t1/2 is ln2/koff
//   AR17 no glyphs as text       no emoji, warning sign or check mark in the Archive source (UI.md: the drawn icon set, or words)
//   AR18 the bench checklist     checklist mode: a named role=checkbox on every step (Space ticks), progress, a timer on every duration of 3 h or less whose length IS the parameter,
//                                the wake lock taken on and released (one the person switched on is left alone), ticks kept over a reload and cleared by Reset, step notes survive the repaint, 44px on the phone
//   AR19 alphalisa               the AlphaLISA p-Rab10 protocol: its five calculators against hand arithmetic (Revvity's 300 uL Acceptor mix = 141 + 141 + 12 + 6), five stages on days 0,1,1,1,1 (the Donor beads and the Read are two), five boxes
//   AR20 one type                every protocol x Protocol/Calculate/Output x every method tab draws its words in the ten roles of docs/UI.md > Protocol type
//                                (title, heading, subhead, body, caption, label, data, control, badge) and nothing else; no inline font-size/font-family in the source
//   AR21 stored notes            a stored sticky-notes record missing half of its shape (only `steps`, only `floating`, an array, a string) does not stop Archive starting: it still publishes
//                                its 36-protocol index and ARCHIVE_PROTOCOL('alphalisa') to the page that hosts it (Labbook), with no page error
//   AR22 turboid                 the TurboID / BioID pulldown protocol: its five calculators against hand arithmetic (lysate = ug / conc, every buffer = volume x wells x overage, 10% TFA = V / 9, trypsin ratio from the vial), the sheet's own 4 uL read as 1:300, a lysate too dilute for the well warned about, five stages with the desalting the day after, plate numbers the same in both tables and in the steps, DTT and IAA opening at 10 mM, five boxes, no agarose preclear before the magnetic beads
//   AR23 buffer lists            a step that uses a buffer opens with "Solutions to make": every buffer of the step, summed over all its uses x samples x excess, from the step's own values and the stage's boxes; hand arithmetic (TurboID desalting at 44, strap at 8 samples), every named value and box exists, no typed solutions table beside it, samples and excess typed in a list redraw the totals
//   AR24 based on                every protocol says where it comes from at the top of its pane (PROTOCOL_BASIS: lab / official / paper / archive, or "Not recorded");
//                                an official source always carries its deviations (none / not compared yet / the list); text is escaped; Labbook's copy of the protocol does not carry it
//   AR11 offline                 the installable build, after one visit, reloads with the network gone and still lists 36 protocols
//
//   node tools/archive_audit_invariants.mjs [--only=AR3] [--url=http://127.0.0.1:8807]      exit 1 on any finding
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const only = arg('only', '');
const run = id => !only || only.split(',').includes(id);
const findings = []; let passed = 0;
const bad = (inv, msg) => findings.push(`✗ ${inv} — ${msg}`);
const ok = () => { passed++; };

let base = arg('url', '');
let server = null;
if (!base) {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/__host.html') { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<iframe id="a" src="/apps/archive/archive.html" style="width:1200px;height:800px"></iframe>'); return; }
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
}
const PAGE = base + '/apps/archive/archive.html';
const browser = await chromium.launch();
async function open(opts = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(PAGE); await p.waitForTimeout(500);
  p.errs = errs; return p;
}
const guard = async (inv, what, fn) => { try { await fn(); } catch (e) { bad(inv, what + ' threw: ' + String(e.message || e).split('\n')[0]); } };

// ── helpers that run inside the page ──
const SET = (vals) => { for (const [id, v] of Object.entries(vals)) { const el = document.getElementById(id); if (!el) throw new Error('no #' + id); el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); } };
async function stepsOf(p, pid, vals, pre) {
  return await p.evaluate(([pid, vals, pre, setSrc]) => {
    const set = eval('(' + setSrc + ')');
    if (pre) eval(pre);
    set(vals);
    const pr = PROTOCOLS.find(x => x.id === pid);
    return pr.genSteps().map(s => s.label + '\n' + s.bullets.join('\n')).join('\n').replace(/<[^>]+>/g, '');
  }, [pid, vals, pre || '', SET.toString()]);
}
// expect: text matches re, first capture is a number within tol of want
function expectNum(inv, label, text, re, want, tol) {
  const m = text.match(re);
  if (!m) { bad(inv, `${label}: no "${re}" in the recipe`); return; }
  const got = parseFloat(m[1].replace(/,/g, ''));
  if (!(Math.abs(got - want) <= tol)) bad(inv, `${label}: the recipe says ${got}, the arithmetic gives ${want}`); else ok();
}

// ═════════ AR1 — independent recompute ═════════
if (run('AR1') || run('AR2')) await guard('AR1', 'recompute', async () => {
  const p = await open();
  const C = (label, text, re, want, tol = 0.011) => expectNum('AR1', label, text, re, want, tol);
  let t;
  // Gibson — dsDNA is 0.65 ng per pmol per bp
  t = await stepsOf(p, 'gibson', { 'gb-vsz': 5000, 'gb-vc': 40, 'gb-ratio': 3, 'gb-vol': 10, 'gb-vng': 35 }, 'gibFrags[0]={sz:1200,c:25};renderGibFrags();');
  const vecPmol = 35 / (0.65 * 5000), insNg = vecPmol * 3 * 0.65 * 1200;
  C('gibson vector uL', t, /Vector \(5000 bp, 40 ng\/µL\): ([\d.]+) µL/, 35 / 40, 0.0006);
  C('gibson insert uL', t, /Insert 1 \(1200 bp, 25 ng\/µL\): ([\d.]+) µL/, insNg / 25, 0.006);
  C('gibson water', t, /H₂O: ([\d.]+) µL\n/, 5 - 35 / 40 - insNg / 25, 0.006);
  // PCR: 25 mix + 2.5 + 2.5 primers + template + water = 50 (AR2 too)
  t = await stepsOf(p, 'gibson', { 'pcr-vec-conc': 100, 'pcr-vec-prod': 4600, 'pcr-vec-fwtm': 59, 'pcr-vec-rvtm': 61, 'pcr-pol': 'q5' });
  C('pcr template uL', t, /Vector template: ([\d.]+) µL/, 0.1, 0.006);
  C('pcr water uL (50 - 30 - template)', t, /H₂O: ([\d.]+) µL\n/, 19.9, 0.011);
  C('pcr extension (4.6 kb x 25 s/kb = 115 s = 1m 55s)', t, /72°C (\d+)m/, 1, 0);
  C('pcr anneal (lower Tm + 2)', t, /→ (\d+)°C 30s/, 61, 0);
  // restriction digest and ligation
  t = await stepsOf(p, 'redigest', { 're-dna-conc': 200, 're-dna-ug': 2, 're-rxn-vol': 50, 're-enz1-name': 'BamHI', 're-enz1-stock': 20, 'lig-vsz': 4000, 'lig-vc': 25, 'lig-isz': 600, 'lig-ic': 10, 'lig-ratio': 3, 'lig-vol': 20 });
  C('digest DNA uL (2 ug / 200 ng/uL)', t, /DNA \(200 ng\/µL\): ([\d.]+) µL/, 10, 0.001);
  C('digest enzyme uL (20 U / 20 U/uL)', t, /BamHI \(20 U\/µL\): ([\d.]+) µL/, 1, 0.001);
  C('digest water', t, /H₂O: ([\d.]+) µL \(add first\)/, 50 - 10 - 1 - 5, 0.001);
  const lp = 50 / (4000 * 0.65), li = lp * 3 * 600 * 0.65;
  C('ligation vector uL', t, /Vector \(4000 bp\): ([\d.]+) µL/, 2, 0.001);
  C('ligation insert uL', t, /Insert \(600 bp\): ([\d.]+) µL/, li / 10, 0.006);
  C('ligation water', t, /H₂O: ([\d.]+) µL \(add first\)\n10× T4/, 20 - 2 - li / 10 - 2 - 1, 0.06);
  // batch buffers: per sample x n x overage
  t = await stepsOf(p, 'miniprep', { 'mp-n': 12, 'mp-elution': 50, 'mp-excess': 1.2 });
  C('miniprep resuspension mL', t, /Resuspension Solution: ([\d.]+) mL/, 0.25 * 12 * 1.2, 0.006);
  C('miniprep neutralisation mL', t, /Neutralization Solution: ([\d.]+) mL/, 0.35 * 12 * 1.2, 0.006);
  C('miniprep wash mL (2 x 500 uL)', t, /Wash Solution: ([\d.]+) mL/, 1.0 * 12 * 1.2, 0.006);
  t = await stepsOf(p, 'nucleospin', { 'ns-gelmg': 350, 'ns-ratio': 200 });
  C('NTI uL (200 per 100 mg)', t, /NTI Buffer: (\d+) µL/, 700, 0.5);
  // IP: ug = protein(mg) x ratio; uL = ug / (stock/1000)
  t = await stepsOf(p, 'ip', { 'ip-protein': 250, 'ip-stock': 400, 'ip-target-ratio': 8, 'ip-ctrl-ratio': 2, 'ip-n': 3, 'ip-excess': 1.2 });
  C('IP target IgG uL', t, /Target IgG: ([\d.]+) µL/, 0.25 * 8 / 0.4, 0.006);
  C('IP control IgG uL', t, /Control IgG: ([\d.]+) µL/, 0.25 * 2 / 0.4, 0.006);
  C('IP beads uL', t, /Protein G\/A beads: ([\d.]+) µL/, 25 * 3 * 1.2, 0.06);
  C('IP post-wash mL (1 mL x 5 x n)', t, /Post-capture wash buffer: ([\d.]+) mL/, 5 * 3 * 1.2, 0.006);
  t = await stepsOf(p, 'scs', { 'scs-plates': 3, 'scs-vol': 100, 'scs-excess': 1.2 });
  C('SCS total mL', t, /Total: ([\d.]+) mL/, 96 * 3 * 100 * 1.2 / 1000, 0.06);
  C('SCS conditioned mL (40%)', t, /Conditioned media: ([\d.]+) mL/, 96 * 3 * 100 * 1.2 * 0.4 / 1000, 0.06);
  t = await stepsOf(p, 'westernblot', { 'wb-format': 75, 'wb-n': 10, 'wb-pi': 100, 'wb-benz': 1000, 'wb-excess': 1.2, 'wb-ab-vol': 12, 'wb-ab-n': 2, 'wb-ab-pri': 2000, 'wb-ab-sec': 4000 });
  C('WB RIPA uL', t, /RIPA buffer: ([\d.]+) µL/, 900 - 9 - 0.9, 0.6);
  C('WB protease inhibitor uL', t, /Protease Inhibitor: ([\d.]+) µL/, 9, 0.006);
  C('WB primary uL per membrane (12 mL / 2000)', t, /Primary \(1:2000\): ([\d.]+) µL/, 6, 0.006);
  C('WB secondary total uL (2 membranes)', t, /Secondary \(1:4000\): [\d.]+ µL antibody in 12 mL diluent → ([\d.]+) µL/, 6, 0.006);
  t = await stepsOf(p, 'hibit', { 'hb-vol': 20, 'hb-buffer': 10, 'hb-lgbit': 200, 'hb-substrate': 500 });
  C('HiBiT blot water uL', t, /Water: (\d+) µL/, 20000 - 2000 - 100 - 40, 0.5);
  C('HiBiT blot LgBiT uL', t, /LgBiT: ([\d.]+) µL/, 100, 0.006);
  t = await stepsOf(p, 'lenti', { 'ln-system': 'lenti', 'ln-dishes': 2, 'ln-excess': 1.2, 'ln-wells': 4, 'ln-mediavol': 2, 'ln-target': 10, 'ln-stock': 20 });
  C('lenti vector ug', t, /([\d.]+) µg lentiviral transfer plasmid/, 6 * 2 * 1.2, 0.006);
  C('lenti PEI uL', t, /([\d.]+) µL PEI/, 24 * 2 * 1.2, 0.006);
  C('polybrene per well (10 ug/mL x 2 mL / 20 mg/mL)', t, /Polybrene per well: ([\d.]+) µL/, 1, 0.006);
  C('polybrene total', t, /Total for 4 wells: ([\d.]+) µL/, 4 * 1 * 1.2, 0.006);
  // TR-FRET / FP: C1V1 = C2V2 on the mix volume (FP in 2x because it is halved by the compound)
  t = await stepsOf(p, 'trfret', { 'trf-wells': 100, 'trf-vol': 10, 'trf-excess': 1.2, 'trf-a-stock': 1000, 'trf-a-final': 25, 'trf-b-stock': 500, 'trf-b-final': 2.5, 'trf-sa-stock': 100, 'trf-sa-final': 0.25 });
  C('TR-FRET protein A uL', t, /Alexa647-Protein A: ([\d.]+) µL/, 25 * 1200 / 1000, 0.006);
  C('TR-FRET streptavidin uL', t, /LANCE Streptavidin: ([\d.]+) µL/, 0.25 * 1200 / 100, 0.006);
  C('TR-FRET buffer uL (the rest)', t, /Assay buffer: ([\d.]+) µL/, 1200 - 30 - 6 - 3, 0.006);
  t = await stepsOf(p, 'fp', { 'fp-wells': 50, 'fp-vol': 10, 'fp-excess': 1.2, 'fp-tracer-stock': 10000, 'fp-tracer-final': 8, 'fp-protein-stock': 50000, 'fp-protein-final': 150 });
  C('FP tracer uL (2x)', t, /Tracer \(2× final\): ([\d.]+) µL/, 8 * 2 * 600 / 10000, 0.006);
  C('FP protein uL (2x)', t, /Protein \(2× final\): ([\d.]+) µL/, 150 * 2 * 600 / 50000, 0.006);
  t = await stepsOf(p, 'spr', { 'spr-top': 500, 'spr-factor': 2, 'spr-points': 4, 'spr-dmso-min': 0.5, 'spr-dmso-max': 3, 'spr-dmso-points': 6 });
  C('SPR point 4 (500 / 2^3)', t, /Point 4: ([\d.]+) nM/, 62.5, 0.06);
  C('DMSO point 3 (linear 0.5..3 in 6)', t, /Point 3: ([\d.]+)%/, 1.5, 0.006);
  // PX458: pmol/uL = ng/uL x 1000 / (bp x 660); oligo uL = pmol / uM
  t = await stepsOf(p, 'crispr-ko', { 'ko-px458-vec-size': 9266, 'ko-px458-vec-conc': 12.5, 'ko-px458-vec-pmol': 0.005, 'ko-px458-oligo-conc': 1, 'ko-px458-ratio': 200, 'ko-bbsi-dna-conc': 250, 'ko-bbsi-dna-ug': 1 }, "_methodState['crispr-ko']='px458';");
  const vecUl = 0.005 / (12.5 * 1000 / (9266 * 660));
  C('PX458 vector uL', t, /([\d.]+) µL linearised PX458/, vecUl, 0.006);
  C('PX458 oligo uL', t, /([\d.]+) µL ssOligo working stock/, 1, 0.006);
  C('PX458 water uL', t, /([\d.]+) µL Nuclease-free H₂O/, 20 - 10 - vecUl - 1, 0.006);
  C('BbsI DNA uL (1 ug / 250 ng/uL)', t, /PX458 DNA \(250 ng\/µL\): ([\d.]+) µL/, 4, 0.001);
  C('BbsI water (20 - 2 - 1 - 4)', t, /Nuclease-free water: ([\d.]+) µL/, 13, 0.001);
  t = await stepsOf(p, 'bca', { 'bca-gel': '20', 'bca-nsamples': 6, 'bca-conc': 2, 'bca-lysvol': 30, 'bca-lds': '4', 'bca-rdt': '10', 'bca-target': '' });
  const tot = 30 / (1 - 0.25 - 0.1);
  C('BCA total per sample uL', t, /Total per sample: ([\d.]+) µL/, tot, 0.06);
  C('BCA LDS per sample uL', t, /4× LDS per sample: ([\d.]+) µL/, tot / 4, 0.06);
  C('BCA protein in mix (ug/uL)', t, /in final mix: ([\d.]+) µg\/µL/, 2 * 30 / tot, 0.0006);
  C('BCA max load (ug) = conc in mix x 20 uL', t, /Target per lane: ([\d.]+) µg/, 2 * 30 / tot * 20, 0.06);
  t = await stepsOf(p, 'hibitlytic', { 'hbl-format': '96', 'hbl-plates': 2, 'hbl-cellvol': 25, 'hbl-ratio': 1, 'hbl-lgbit': 100, 'hbl-substrate': 50, 'hbl-excess': 1.2 });
  C('HiBiT lytic total uL (192 wells x 25 x 1.2)', t, /Total: ([\d.]+) µL/, 5760, 0.5);
  C('HiBiT lytic LgBiT uL (1:100)', t, /LgBiT \(1:100\): ([\d.]+) µL/, 57.6, 0.06);
  t = await stepsOf(p, 'ctg2', { 'ctg-format': '25', 'ctg-cellvol': '', 'ctg-plates': 2, 'ctg-wells': 100, 'ctg-excess': 1.1 });
  C('CTG reagent per well follows the format (384 = 25 uL)', t, /Reagent per well: (\d+) µL/, 25, 0);
  C('CTG total mL', t, /Total reagent needed: ([\d.]+) mL/, 5.5, 0.006);
  t = await stepsOf(p, 'transfection', { 'tf-reagent': 'fugene', 'tf-format': '6', 'tf-nwells': 4, 'tf-dna': 2, 'tf-ratio': 3, 'tf-overage': 'x' }, "document.getElementById('tf-reagent').value='fugene';tfReagentChanged();document.getElementById('tf-overage').checked=true;");
  C('forward FuGENE uL (2 ug x 3 x 4 x 1.1)', t, /Add (\d+) µL FuGENE HD/, 26.4, 0.6);
  C('forward Opti-MEM uL (125 x 4.4)', t, /to (\d+) µL Opti-MEM/, 550, 0.6);
  t = await stepsOf(p, 'revtx', { 'rtx-format': '12', 'rtx-nwells': 10, 'rtx-extra': 1 });
  C('reverse Opti-MEM uL (100 x 11)', t, /(\d+) µL Opti-MEM in a sterile tube/, 1100, 0.6);
  C('reverse DNA ug (800 ng x 11)', t, /Add ([\d.]+) µg plasmid DNA/, 8.8, 0.06);
  C('reverse FuGENE uL (2.4 x 11)', t, /Add ([\d.]+) µL FuGENE HD/, 26.4, 0.06);
  t = await stepsOf(p, 'trex', { 'tx-wells': 3, 'tx-cpw': 0.8, 'tx-mediavol': 2, 'tx-count': 2, 'tx-excess': 1.1, 'tx-txwells': 3, 'tx-dna': 4, 'tx-ratio': 9, 'tx-pog44': 500, 'tx-pcdna5': '200', 'tx-hstock': 50, 'tx-htarget': 150, 'tx-hvol': 50 });
  C('T-REx suspension per well uL (0.8 M / 2 M/mL)', t, /Seed ([\d,.]+) µL of a/, 400, 0.6);
  C('T-REx pOG44 uL (3.6 ug / 500 ng/uL)', t, /pOG44 3.6 µg = ([\d.]+) µL/, 7.2, 0.06);
  C('T-REx FuGENE uL (4 ug x 3)', t, /Add ([\d.]+) µL FuGENE HD to the diluted DNA/, 12, 0.06);
  C('T-REx hygromycin uL (150 ug/mL x 50 mL / 50 mg/mL)', t, /Selection medium: ([\d.]+) µL of/, 150, 0.6);
  t = await stepsOf(p, 'transfo', { 'tr-n': 5, 'tr-dna': 2, 'tr-cells': 30, 'tr-soc': 400, 'tr-col': 2, 'tr-lb': 4, 'tr-abx': 500 });
  C('transformation cells uL', t, /Thaw ([\d,]+) µL competent cells/, 150, 0.5);
  C('transformation antibiotic per culture uL (4 mL / 500x = 8)', t, /([\d.]+) µL antibiotic \(500×\)/, 8, 0.06);
  t = await stepsOf(p, 'grna', { 'gr-n': 3, 'gr-stock': 100, 'gr-vol': 20, 'gr-dil': 200 });
  C('gRNA water in a 20 uL reaction (20 - 2 - 2 - 2 - 1)', t, /([\d.]+) µL H₂O/, 13, 0.006);
  t = await stepsOf(p, 'seeding', { 'sd-format': '96', 'sd-plates': 2, 'sd-cpw': 5000, 'sd-vpw': 50, 'sd-excess': 1.1 });
  C('seeding suspension mL (50 uL x 192 x 1.1)', t, /Prepare ([\d.]+) mL of cell suspension/, 10.56, 0.006);
  C('seeding density M/mL (5000 cells / 50 uL)', t, /at ([\d.]+) M\/mL/, 0.1, 0.0006);
  t = await stepsOf(p, 'strap', { 'try-prot': 200, 'try-ratio': 20, 'try-stock': 0.5 });
  C('trypsin ug', t, /Trypsin needed: ([\d.]+) µg/, 10, 0.006);
  C('trypsin uL', t, /Volume to add: ([\d.]+) µL/, 20, 0.006);
  t = await stepsOf(p, 'miseq', { 'ms-rxns': 10, 'ms-ov': 1.2, 'ms-tm': 60 });
  C('MiSeq mix uL (50 x 12)', t, /Total: 50 µL\/rxn → ([\d.]+) µL total/, 600, 0.5);
  C('MiSeq anneal (Tm - 5)', t, /→ (\d+)°C 10s/, 55, 0);
  if (p.errs.length) bad('AR1', 'console errors: ' + p.errs.slice(0, 3).join(' | '));
  await p.context().close();
});

// ═════════ AR2 — volumes add up ═════════
if (run('AR2')) await guard('AR2', 'sums', async () => {
  const p = await open();
  // a number printed as a total must be its own parts: 3 x 96 x 20 x 1.2 = 27648, not 27600
  const f = await p.evaluate(() => [fmt(27648, 3), fmt(26.4, 3), fmt(0.012345, 3), fmt(1234.5, 3), fmt(-27648, 3)]);
  if (f.join() !== '27648,26.4,0.0123,1235,-27648') bad('AR2', 'fmt() drops integer digits: ' + f.join());
  else ok();
  const t = await stepsOf(p, 'hibitlytic', { 'hbl-format': '384', 'hbl-plates': 3, 'hbl-cellvol': 20, 'hbl-excess': 1.2 });
  const tot = +(t.match(/Total: (\d+) µL/) || [])[1], parts = ['Lytic Buffer: (\\d+)', 'LgBiT \\(1:100\\): (\\d+)', 'Substrate \\(1:50\\): (\\d+)'].map(r => +(t.match(new RegExp(r)) || [])[1]);
  if (tot !== 27648 || Math.abs(parts.reduce((a, b) => a + b, 0) - tot) > 2) bad('AR2', `the HiBiT total ${tot} is not the sum of its parts ${parts.join('+')}`); else ok();
  // components that do not fit are said, not printed as a negative
  const w = await p.evaluate(() => { document.getElementById('hb-buffer').value = 1; document.getElementById('hb-buffer').dispatchEvent(new Event('input', { bubbles: true })); return document.getElementById('hb-result').textContent; });
  if (/-\d+ µL/.test(w) || !/does not fit/.test(w)) bad('AR2', 'HiBiT blot with a 1:1 buffer should say it does not fit, not print a negative water: ' + w.slice(0, 120)); else ok();
  // no concentration, no water: the amount is unknown, so the volume is not a number that overfills the tube
  const d = await stepsOf(p, 'redigest', { 're-dna-conc': '' });
  if (/H₂O: [\d.]+ µL/.test(d.split('Step 2')[0])) bad('AR2', 'a digest with no DNA concentration prints a water volume that will overfill the tube'); else ok();
  const tr = await stepsOf(p, 'trfret', { 'trf-a-stock': '', 'trf-b-stock': '', 'trf-sa-stock': '' });
  if (/Assay buffer: [\d.]+ µL/.test(tr)) bad('AR2', 'TR-FRET with no stock concentrations prints the whole mix as buffer'); else ok();
  const bb = await stepsOf(p, 'crispr-ko', { 'ko-bbsi-dna-conc': 250, 'ko-bbsi-dna-ug': 1 }, "_methodState['crispr-ko']='px458';");
  if (/\(20 − CutSmart/.test(bb)) bad('AR2', 'the BbsI digest export carries the formula text instead of the volume'); else ok();
  await p.context().close();
});

// ═════════ AR3 — typing ═════════
if (run('AR3')) await guard('AR3', 'typing', async () => {
  const p = await open();
  for (const [pid, id, typed, want] of [['trex', 'tx-opti', '250', '250'], ['miniprep', 'mp-elution', '80', '80'], ['grna', 'gr-vol', '12', '12'], ['westernblot', 'wb-ab-vol', '0.5', '0.5']]) {
    await p.evaluate(pid => { openProtocol(pid); }, pid);
    await p.evaluate(([pid]) => showDTab(pid, 'calc'), [pid]);
    const el = p.locator('#' + id); await el.click(); await el.fill(''); await p.keyboard.type(typed, { delay: 20 });
    const v = await el.inputValue();
    if (v !== want) bad('AR3', `typing ${typed} into #${id} (min below it on the first digit) left ${v}`); else ok();
    await p.evaluate(() => closeProtocol());
  }
  // a value under the floor is raised when the box is left, and the result follows
  await p.evaluate(() => { openProtocol('miniprep'); showDTab('miniprep', 'calc'); });
  const el = p.locator('#mp-elution'); await el.click(); await el.fill(''); await p.keyboard.type('3'); await p.keyboard.press('Tab');
  const after = await el.inputValue(), txt = await p.locator('#mp-result').innerText();
  if (after !== '10' || !/Elution Buffer\s+80 µL/.test(txt)) bad('AR3', `leaving #mp-elution at 3 should raise it to the floor (10) and recompute; got ${after} / ${txt.replace(/\s+/g, ' ').slice(-80)}`); else ok();
  // a negative is refused at once
  await el.click(); await el.fill(''); await p.keyboard.type('-5');
  const neg = await el.inputValue(); if (+neg < 0) bad('AR3', 'a negative stayed in the box'); else ok();
  await p.context().close();
});

// ═════════ AR4 / AR5 ═════════
if (run('AR4')) await guard('AR4', 'ctg format', async () => {
  const p = await open();
  const a = await stepsOf(p, 'ctg2', { 'ctg-format': '100', 'ctg-cellvol': '', 'ctg-plates': 1, 'ctg-wells': 10, 'ctg-excess': 1 });
  const b = await stepsOf(p, 'ctg2', { 'ctg-format': '25' });
  const ua = +(a.match(/Reagent per well: (\d+)/) || [])[1], ub = +(b.match(/Reagent per well: (\d+)/) || [])[1];
  if (ua !== 100 || ub !== 25) bad('AR4', `96-well gives ${ua} uL/well and 384-well ${ub} uL/well (should be 100 and 25)`); else ok();
  const c = await stepsOf(p, 'ctg2', { 'ctg-cellvol': 40 });
  if (!/Reagent per well: 40 µL/.test(c)) bad('AR4', 'a typed cell volume must win over the format'); else ok();
  await p.context().close();
});
if (run('AR5')) await guard('AR5', 'caps', async () => {
  const p = await open();
  const t = await stepsOf(p, 'redigest', { 're-dna-conc': 20, 're-dna-ug': 1, 're-rxn-vol': 50 });
  if (!/wanted 1 µg/.test(t)) bad('AR5', '1 ug of a 20 ng/uL stock does not fit in 50 uL (cap 40%): the recipe must say how much DNA is really in'); else ok();
  const ui = await p.evaluate(() => { openProtocol('redigest'); showDTab('redigest', 'calc'); return document.getElementById('re-digest-result').textContent; });
  if (!/too dilute/.test(ui)) bad('AR5', 'the digest calculator does not warn about a too-dilute stock'); else ok();
  const l = await stepsOf(p, 'redigest', { 'lig-vc': 2 });
  if (!/too dilute|capped/.test(l)) bad('AR5', 'a 2 ng/uL vector cannot give 50 ng in 20 uL; the ligation recipe does not say so'); else ok();
  await p.context().close();
});

// ═════════ AR6 — hostile values ═════════
if (run('AR6')) await guard('AR6', 'hostile', async () => {
  const p = await open();
  const ids = await p.evaluate(() => [...document.querySelectorAll('.dpane[data-tab="calc"] input[type=number]')].map(i => i.id).filter(Boolean));
  const HOSTILE = ['0', '-5', '1e999', '1e12', 'abc', '', '9999999', '3.7'];
  const probe = ([id, vals]) => {
    const inp = document.getElementById(id), orig = inp.value, out = [];
    const badRe = /NaN|Infinity|undefined|\[object|(?<![e\d.])-\d+(\.\d+)? ?(uL|µL|mL|ug|µg)\b/;
    for (const h of vals) {
      inp.value = h; let err = null;
      try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { err = String(e); }
      const pid = inp.closest('.detail-wrap').dataset.pid;
      let exp = ''; try { exp = PROTOCOLS.find(x => x.id === pid).genSteps().map(x => x.label + ' ' + x.bullets.join(' ')).join(' '); } catch (e) { err = (err || '') + ' gen:' + e; }
      const m = (inp.closest('.dpane').textContent + ' ' + exp).match(badRe);
      if (err || m) out.push(`${pid}/${id}=${JSON.stringify(h)}: ${err || m[0]}`);
    }
    inp.value = orig; inp.dispatchEvent(new Event('input', { bubbles: true }));
    return out;
  };
  let pg = p;
  for (const id of ids) {
    let r;
    try { r = await Promise.race([pg.evaluate(eval('(' + probe.toString() + ')'), [id, HOSTILE]), new Promise((_, j) => setTimeout(() => j(new Error('HANG')), 8000))]); }
    catch (e) { bad('AR6', `#${id} froze the tab with a hostile value`); await pg.context().close(); pg = await open(); continue; }
    r.forEach(x => bad('AR6', x));
  }
  if (!findings.some(f => f.startsWith('✗ AR6'))) ok();
  await pg.context().close();
});

// ═════════ AR7 — data ═════════
if (run('AR7')) await guard('AR7', 'data', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const out = { leftovers: [], text: '' };
    Object.keys(PROTOCOL_DATA).forEach(pid => { const h = renderProtocolPane(pid); if (/\{\{|undefined|\[object|NaN/.test(h)) out.leftovers.push(pid); out.text += h; });
    out.n = Object.keys(PROTOCOL_DATA).length; out.cards = PROTOCOLS.length;
    return out;
  });
  if (r.leftovers.length) bad('AR7', 'protocols that render a leftover token, undefined or NaN: ' + r.leftovers.join(', ')); else ok();
  if (r.n !== 36 || r.cards !== 36) bad('AR7', `36 protocols expected, data ${r.n} / cards ${r.cards}`); else ok();
  if (/Q9NWF9/.test(r.text) || !/DCAF15[^<]{0,12}Q66K64/.test(r.text.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"'))) bad('AR7', 'the AlphaFold example must pair DCAF15 with Q66K64 (Q9NWF9 is RNF216)'); else ok();
  const txt = r.text.replace(/<[^>]+>/g, '');
  if (/multi-cycle kinetics \(MCK\) for high-affinity/i.test(txt) || !/single-cycle kinetics \(SCK\) for high-affinity/i.test(txt)) bad('AR7', 'SPR: single-cycle is for slow off-rates (no regeneration), multi-cycle for fast ones — the text had them the wrong way round'); else ok();
  await p.context().close();
});

// ═════════ AR8 — the bridge Labbook drives ═════════
if (run('AR8')) await guard('AR8', 'bridge', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto(base + '/__host.html'); await host.waitForTimeout(1500);
  const r = await host.evaluate(() => {
    const out = { bad: [], n: 0 };
    const idx = window.ARCHIVE_INDEX || [];
    if (idx.length !== 36) out.bad.push('ARCHIVE_INDEX has ' + idx.length);
    const fr = document.getElementById('a').contentDocument;
    idx.filter(p => p.hasCalc).forEach(p => {
      const sch = window.ARCHIVE_CALC_SCHEMA(p.id); if (!sch) { out.bad.push(p.id + ': no schema'); return; }
      const ids = []; sch.forEach(b => b.groups.forEach(g => g.fields.forEach(f => ids.push(f.id))));
      ids.forEach(id => { if (!fr.getElementById(id)) out.bad.push(p.id + ': schema names missing #' + id); });
      const before = ids.map(id => fr.getElementById(id).value);
      const map = {}; ids.forEach(id => { const f = fr.getElementById(id); if (f.type === 'number' && f.value !== '') map[id] = String(+f.value + 1); });
      const res = window.ARCHIVE_COMPUTE(p.id, map);
      if (!res || !res.steps || !res.steps.length) out.bad.push(p.id + ': ARCHIVE_COMPUTE returned no steps');
      const after = ids.map(id => fr.getElementById(id).value);
      if (before.join('|') !== after.join('|')) out.bad.push(p.id + ': ARCHIVE_COMPUTE did not put Archive\'s inputs back');
      out.n++;
    });
    return out;
  });
  if (r.bad.length) r.bad.slice(0, 8).forEach(x => bad('AR8', x)); else ok();
  if (r.n < 20) bad('AR8', 'only ' + r.n + ' calculators were driven');
  if (errs.length) bad('AR8', 'page errors: ' + errs.slice(0, 2).join(' | '));
  await ctx.close();
});

// ═════════ AR9 — keyboard and names ═════════
if (run('AR9')) await guard('AR9', 'keyboard', async () => {
  const p = await open();
  await p.locator('.proto-card').first().focus(); await p.keyboard.press('Enter');
  const o = await p.evaluate(() => _openProtocolId); if (!o) bad('AR9', 'Enter on a focused protocol card does not open it'); else ok();
  await p.evaluate(() => closeProtocol());
  const un = await p.evaluate(() => {
    const named = el => el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title || (el.id && document.querySelector('label[for="' + el.id + '"]')) || el.closest('label');
    return [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => !named(e)).map(e => e.id || e.type);
  });
  if (un.length) bad('AR9', un.length + ' inputs have no accessible name: ' + un.slice(0, 5).join(', ')); else ok();
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.dtabs')].every(t => t.getAttribute('role') === 'tablist' && [...t.children].filter(b => b.classList.contains('dtab-btn')).every(b => b.getAttribute('role') === 'tab' && b.hasAttribute('aria-selected'))));
  if (!tabs) bad('AR9', 'the Protocol / Calculate / Output tabs have no tab roles'); else ok();
  // the ask dialog: named, Escape closes it, focus goes back
  await p.evaluate(() => { openProtocol('gibson'); }); await p.locator('#detail-gibson .back-btn').focus();
  await p.evaluate(() => arcAsk('Delete it?', 'Sure?', { ok: 'Delete' }, () => {})); await p.waitForTimeout(80);
  const nm = await p.evaluate(() => document.querySelector('#arc-ask [role=dialog]').getAttribute('aria-labelledby'));
  if (nm !== 'arc-ask-title') bad('AR9', 'the ask dialog has no accessible name'); else ok();
  await p.keyboard.press('Escape'); await p.waitForTimeout(80);
  const st = await p.evaluate(() => [document.getElementById('arc-ask').classList.contains('open'), document.activeElement.className]);
  if (st[0]) bad('AR9', 'Escape does not close the ask dialog'); else if (!/back-btn/.test(st[1])) bad('AR9', 'closing the ask dialog does not give focus back (' + st[1] + ')'); else ok();
  // a visible ring on keyboard focus
  await p.evaluate(() => closeProtocol()); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  const ring = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return [e.tagName + '.' + e.className, c.outlineStyle, parseFloat(c.outlineWidth)]; });
  if (ring[1] === 'none' || !(ring[2] >= 2)) bad('AR9', 'keyboard focus on ' + ring[0] + ' has no visible ring'); else ok();
  const toast = await p.evaluate(() => { showToast('hi'); const t = document.getElementById('pt-toast'); return t && t.getAttribute('role'); });
  if (toast !== 'status') bad('AR9', 'the toast is not a status region'); else ok();
  await p.context().close();
});

// ═════════ AR10 — the phone ═════════
if (run('AR10')) await guard('AR10', 'phone', async () => {
  for (const theme of ['light', 'dark']) {
    const p = await open({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
    const pids = await p.evaluate(() => PROTOCOLS.filter(x => x.hasCalc).map(x => x.id));
    const found = new Set();
    for (const pid of pids) {
      await p.evaluate(pid => { openProtocol(pid); showDTab(pid, 'calc'); }, pid); await p.waitForTimeout(60);
      const r = await p.evaluate(() => {
        const out = [], vw = innerWidth;
        if (document.documentElement.scrollWidth > vw + 1) out.push('page scrolls sideways');
        const wrap = document.querySelector('.detail-wrap.active');
        wrap.querySelectorAll('.dpane.active table').forEach(t => {
          t.querySelectorAll('th').forEach(th => { if (/^(volume|amount|per well|value|concentration|per sample)/i.test(th.textContent.trim()) && th.getBoundingClientRect().right > vw) out.push('table column "' + th.textContent.trim() + '" is off screen'); });
        });
        document.querySelectorAll('button,.btn').forEach(b => { if (!b.offsetParent || b.closest('.notes-menu')) return; const r = b.getBoundingClientRect(); if (r.height && r.height < 43.5) out.push('button "' + (b.textContent.trim().slice(0, 18) || b.id || b.className) + '" is ' + Math.round(r.height) + 'px'); });
        return out;
      });
      r.forEach(x => { const k = x.replace(/\d+px/, 'Npx'); if (!found.has(pid + k)) { found.add(pid + k); bad('AR10', `${theme} ${pid}: ${x}`); } });
      await p.evaluate(() => closeProtocol());
    }
    await p.evaluate(() => { showDTab; });
    const home = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (home[0] > home[1] + 1) bad('AR10', theme + ' home scrolls sideways'); else ok();
    await p.context().close();
  }
});

// ═════════ AR12 — one standard (docs/UI.md) ═════════
if (run('AR12')) await guard('AR12', 'standard', async () => {
  const p = await open();
  await p.evaluate(() => { openProtocol('trex'); showDTab('trex', 'calc'); });
  const r = await p.evaluate(() => {
    const out = [], px = v => parseFloat(v);
    const seen = {};
    document.querySelectorAll('.detail-wrap.active .btn, #detail-trex .btn').forEach(b => { if (!b.offsetParent) return; const c = getComputedStyle(b); if (px(c.height) !== 32 || c.borderRadius !== '4px') seen['button ' + c.height + ' r' + c.borderRadius] = 1; });
    document.querySelectorAll('.detail-wrap.active input[type=text],.detail-wrap.active input[type=number],.detail-wrap.active select').forEach(b => { if (!b.offsetParent) return; const c = getComputedStyle(b); if (px(c.height) < 32 || px(c.height) > 33 || c.borderRadius !== '4px' || px(c.borderTopWidth) !== 1) seen['field ' + c.height + ' r' + c.borderRadius + ' b' + c.borderTopWidth] = 1; });
    document.querySelectorAll('.calc-box-title,.proto-section,.delivery-bar-label').forEach(h => { if (getComputedStyle(h).textTransform !== 'none') seen['heading is ' + getComputedStyle(h).textTransform + ': ' + h.className] = 1; });
    out.push(...Object.keys(seen));
    // µ: the text a person reads
    const txt = [...document.querySelectorAll('.detail-wrap.active .dpane')].map(x => x.textContent).join(' ') + ' ' + PROTOCOLS.map(x => x.genSteps ? x.genSteps().map(s => s.label + s.bullets.join(' ')).join(' ') : '').join(' ');
    const m = txt.replace(/<[^>]+>/g, '').match(/\b\d*\.?\d*\s?(uL|ug|uM)\b/); if (m) out.push('ASCII unit in text: ' + m[0]);
    // tabs: right arrow moves and opens
    const tab = document.querySelector('#detail-trex .dtab-btn.active'); tab.focus();
    return out;
  });
  // an uppercase style turns µ (U+00B5) into Greek capital Mu: "per sample (µL)" would read "(ML)", millilitres
  for (const pid of ['gibson', 'bca', 'trex', 'grna', 'transfo']) {
    await p.evaluate(pid => { openProtocol(pid); showDTab(pid, 'calc'); }, pid);
    const up = await p.evaluate(() => [...document.querySelectorAll('.detail-wrap.active .dpane.active *')].filter(e => e.children.length === 0 && /µ/.test(e.textContent) && getComputedStyle(e).textTransform === 'uppercase').map(e => e.tagName + '.' + e.className + ': ' + e.textContent.trim().slice(0, 40)));
    up.slice(0, 3).forEach(u => r.push('uppercase turns the micro sign into M — ' + u));
  }
  r.forEach(x => bad('AR12', x)); if (!r.length) ok();
  await p.evaluate(() => { openProtocol('trex'); showDTab('trex', 'calc'); });
  await p.locator('#detail-trex .dtab-btn.active').focus(); await p.keyboard.press('ArrowRight');
  const t2 = await p.evaluate(() => [document.activeElement.textContent.trim(), document.activeElement.getAttribute('aria-selected'), document.querySelectorAll('#detail-trex .dtab-btn[tabindex="0"]').length]);
  if (t2[0] !== 'Output' || t2[1] !== 'true' || t2[2] !== 1) bad('AR12', 'ArrowRight on a tab should move to the next tab, open it and leave one tab stop: ' + t2.join('/')); else ok();
  // the CSV import and the freezer picker behave like every dialog: named, Escape closes, Tab stays in, focus returns
  await p.evaluate(() => closeProtocol()); await p.evaluate(() => setLibKind('primers'));
  await p.locator('#lib-view button', { hasText: 'Import CSV' }).first().focus().catch(() => {});
  const opener = await p.evaluate(() => { const b = [...document.querySelectorAll('#lib-view button')].find(x => /Import CSV/.test(x.textContent)); if (b) b.focus(); return !!b; });
  await p.evaluate(() => { window._libImport = { kind: 'primers', add: [{ line: 2, rec: { name: 'P1', seq: 'ATGCGT' } }], dupe: [], conflict: [] }; libImportShow(); }); await p.waitForTimeout(80);
  const d = await p.evaluate(() => { const b = document.querySelector('#libimp-back .libimp-box'); return [b && b.getAttribute('role'), b && b.getAttribute('aria-modal'), !!(b && b.getAttribute('aria-labelledby')), document.activeElement.closest('#libimp-back') ? 'in' : 'out']; });
  if (d.join() !== 'dialog,true,true,in') bad('AR12', 'the CSV import dialog is not a named modal with focus inside: ' + d.join()); else ok();
  for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
  if (!(await p.evaluate(() => !!document.activeElement.closest('#libimp-back')))) bad('AR12', 'Tab leaves the CSV import dialog'); else ok();
  await p.keyboard.press('Escape'); await p.waitForTimeout(80);
  const gone = await p.evaluate(() => [!document.getElementById('libimp-back'), document.activeElement.textContent.trim().slice(0, 10)]);
  if (!gone[0]) bad('AR12', 'Escape does not close the CSV import dialog'); else if (opener && !/Import/.test(gone[1])) bad('AR12', 'focus does not return to Import CSV (' + gone[1] + ')'); else ok();
  // touch: a box is 40px
  const tp = await open({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  await tp.evaluate(() => { openProtocol('trex'); showDTab('trex', 'calc'); });
  const small = await tp.evaluate(() => [...document.querySelectorAll('#detail-trex input[type=number],#detail-trex select')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 39.5).length);
  if (small) bad('AR12', small + ' fields are under 40px on touch'); else ok();
  await tp.context().close(); await p.context().close();
});

// ═════════ AR13 — a step names what it uses ═════════
if (run('AR13')) await guard('AR13', 'named reagents', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const out = [], strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ');
    const BARE = [/\b(?:in|into|to|of|with|add|fresh|new|pre-warmed)\s+(?:medium|media|buffer|diluent)\b/i, /\b(?:medium|media)\s+only\b/i, /\bvirus\s*:\s*media\b/i,
                  /\b(?:µL|mL|uL)\s+(?:of\s+)?(?:fresh\s+)?(?:medium|media|buffer|diluent)\b/i, /(?<!T-REx )\bcomplete\s+(?:growth\s+)?(?:medium|media)\b/i];
    const look = (pid, where, h) => { const t = strip(String(h).replace(/\{\{p\.\w+\}\}/g, 'X'));
      BARE.forEach(re => { const m = t.match(re); if (m) out.push(pid + ' ' + where + ': "' + t.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25) + '"'); }); };
    Object.keys(PROTOCOL_DATA).forEach(pid => { const d = PROTOCOL_DATA[pid];
      const walk = (body, where) => (body || []).forEach(it => { if (it.t === 'steps') (it.items || []).forEach(x => look(pid, where + ' ' + x.id, x.html)); });
      walk(d.preamble, 'preamble');
      (d.stages || []).forEach(st => { walk(st.body, st.name); if (st.pub) look(pid, st.name + ' (Methods)', st.pub); }); });
    return out;
  });
  // the protocols that are cell-line-agnostic by design (transfection, reverse transfection, CellTiter-Glo, seeding, the CRISPR RNP steps) may say "complete medium" / "culture medium"
  const AGNOSTIC = /^(transfection|revtx|ctg2|seeding|crispr-ko|crispr-ki) /;
  const hits = r.filter(x => !AGNOSTIC.test(x));
  if (hits.length) bad('AR13', hits.length + ' step(s) name no medium or buffer: ' + hits.slice(0, 6).join(' | ') + (hits.length > 6 ? ' …' : '')); else ok();
});


// ═════════ AR14 — a mirrored parameter is its calculator's number ═════════
if (run('AR14')) await guard('AR14', 'mirrored numbers', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const out = [], defaults = {};
    document.querySelectorAll('input[id],select[id]').forEach(e => {
      defaults[e.id] = e.tagName === 'SELECT' ? ([...e.options].find(o => o.defaultSelected) || e.options[0] || {}).value : e.defaultValue;
    });
    const rows = [];
    Object.keys(PROTOCOL_DATA).forEach(pid => {
      const d = PROTOCOL_DATA[pid], by = {};
      const items = [];
      [{ body: d.preamble || [] }].concat(d.stages || []).forEach(st => (st.body || []).forEach(b => { if (b.t === 'steps') b.items.forEach(it => items.push(it)); }));
      items.forEach(it => Object.entries(it.params || {}).forEach(([k, v]) => { if (!(k in by)) by[k] = v; }));
      const ev = (v, which, depth) => {
        if (depth > 8) throw new Error('calc loop');
        const expr = v[which === 'value' ? 'calc' : 'calcMax'];
        if (expr == null) return which === 'value' ? v.value : v.max;
        const e = expr.replace(/\{(p\.[A-Za-z0-9_]+(?:\.max)?|[A-Za-z][A-Za-z0-9-]*)\}/g, (m, t) => {
          if (t.startsWith('p.')) { const q = t.split('.'); return String(ev(by[q[1]], q[2] ? 'max' : 'value', depth + 1)); }
          if (!(t in defaults) || isNaN(parseFloat(defaults[t]))) throw new Error('no numeric box #' + t);
          return String(parseFloat(defaults[t]));
        });
        let n = Function('"use strict";return (' + e + ')')();
        if (v.round != null) n = Math.floor(n * Math.pow(10, v.round) + 0.5) / Math.pow(10, v.round);
        return n;
      };
      items.forEach(it => Object.entries(it.params || {}).forEach(([k, v]) => {
        if (v.unit === 'uL') out.push(pid + '.' + k + ': unit "uL" (write µL)');
        if (v.calc == null) return;
        rows.push(pid + '.' + k);
        try {
          const want = ev(v, 'value', 0);
          if (!(Math.abs(want - v.value) <= 1e-9 * Math.max(1, Math.abs(want)))) out.push(pid + '.' + k + ' is ' + v.value + ' but ' + v.calc + ' gives ' + want);
          if (v.calcMax != null) { const wm = ev(v, 'max', 0); if (!(Math.abs(wm - v.max) <= 1e-9 * Math.max(1, Math.abs(wm)))) out.push(pid + '.' + k + ' max is ' + v.max + ' but ' + v.calcMax + ' gives ' + wm); }
          if (!v.type || !v.label) out.push(pid + '.' + k + ' has no type or label');
        } catch (e) { out.push(pid + '.' + k + ': ' + e.message); }
      }));
    });
    return { out, rows };
  });
  if (r.out.length) bad('AR14', r.out.length + ' mirrored parameter(s) disagree with their calculator: ' + r.out.slice(0, 6).join(' | ') + (r.out.length > 6 ? ' …' : '')); else ok();
  // the twins the audit found must stay linked: unlinking one is how 4000 and 5000 lived side by side
  const MUST = ['westernblot.secondaryDilution', 'westernblot.piStockX', 'westernblot.benzonaseX', 'gibson.vectorNg', 'gibson.vectorPmol', 'gibson.insertExcess', 'hibit.lgbitX', 'hibit.substrateX', 'trex.fugeneVol', 'trex.dnaTotal', 'trex.hygro', 'lenti.polybreneVol', 'crispr-ki.rnpCas9Amt', 'spr.mz1HalfLife', 'strap.trypsinAmt', 'trfret.proteinAConc'];
  const miss = MUST.filter(k => !r.rows.includes(k));
  if (miss.length) bad('AR14', 'no longer linked to a calculator: ' + miss.join(', ')); else ok();
  if (r.rows.length < 45) bad('AR14', 'only ' + r.rows.length + ' parameters are linked to a calculator (45 expected)'); else ok();
  await p.context().close();
});

// ═════════ AR15 — one answer in every place ═════════
if (run('AR15')) await guard('AR15', 'one answer', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ');
    const texts = [];   // [where, text]
    Object.keys(PROTOCOL_DATA).forEach(pid => { const d = PROTOCOL_DATA[pid];
      const walk = (body, where) => (body || []).forEach(b => { if (b.t === 'steps') b.items.forEach(x => texts.push([pid + ' ' + x.id, strip(substParams(x.html, x.params))])); else if (b.html) texts.push([pid + ' ' + where + ' (' + b.t + ')', strip(b.html)]); });
      walk(d.preamble, 'preamble'); (d.stages || []).forEach(st => { walk(st.body, st.name); if (st.pub) texts.push([pid + ' ' + st.name + ' (Methods)', st.pub]); }); });
    // calculator outputs, driven the way a person drives them
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
    const run = (pid, f) => { try { f(); const pr = PROTOCOLS.find(x => x.id === pid); pr.genSteps().forEach(s => texts.push([pid + ' calculator: ' + s.label, strip(s.bullets.join(' \n '))])); } catch (e) { texts.push([pid + ' calculator threw', e.message]); } };
    run('transfection', () => { set('tf-reagent', 'fugene'); set('tf-nwells', 3); });
    run('revtx', () => { set('rtx-nwells', 4); });
    run('trex', () => { set('tx-txwells', 2); });
    const found = [];
    const sentences = t => t.split(/(?<=[.;:])\s+(?=[A-Z])/);
    texts.forEach(([where, t]) => {
      if (/FUGENE/.test(t)) found.push(where + ': "FUGENE" (it is FuGENE)');
      if (/FuGENE/i.test(t)) sentences(t).forEach(s => {
        if (!/FuGENE/i.test(s)) return;
        if (/Tube B/.test(s) || /not\s+add\s+FuGENE\s+directly\s+to\s+DNA/i.test(s) || /\b(?:DNA|plasmid)\b[^.]{0,40}\badded?\b[^.]{0,20}\bto\b[^.]{0,20}FuGENE/i.test(s)) found.push(where + ': wrong FuGENE order: "' + s.slice(0, 110) + '"');
        else if (/FuGENE HD(?: \([^)]*\))?\s+(?:\([^)]*\)\s+)?(?:to|in(?:to)?)\s+(?:\d[\d.,]*\s*µL\s+)?(?:the\s+)?Opti-?MEM/i.test(s) && !/diluted DNA/i.test(s)) found.push(where + ': FuGENE goes into Opti-MEM before the DNA: "' + s.slice(0, 110) + '"');
        else if (/\b(?:add|added|adding)\b/i.test(s) && !/diluted DNA/i.test(s) && !/calculator|dispens|complex(?:es)? (?:were|was|are) (?:left|formed)|DNA–FuGENE|DNA-FuGENE|forward|reverse|volumes? (?:and|or)|pool|per well/i.test(s) && !/Methods/.test(where)) found.push(where + ': FuGENE added but not "to the diluted DNA": "' + s.slice(0, 110) + '"');
      });
      if (/1\s*:\s*4000/.test(t) && /secondary/i.test(t) && !/tubulin/i.test(t)) found.push(where + ': WB secondary at 1:4000 (it is 1:5000)');
      if (/\b(?:SmaI|NotI)\b/.test(t) && /\bnot\b[^.]{0,40}(?:HI|heat)/i.test(t) && !/NEB lists NotI and SmaI/.test(t)) found.push(where + ': NotI/SmaI called not heat-inactivatable (NEB: 65 °C, 20 min)');
      if (/0\.06\s*pmol/.test(t) && /gibson/.test(where)) found.push(where + ': Gibson says 0.06 pmol (the calculator is 35 ng, about 0.013 pmol at 4 kb)');
      if (/blasticidin/i.test(t) && /trex/.test(where)) found.push(where + ': T-REx mentions blasticidin (the lab does not use it)');
    });
    const get = (pid, id) => (texts.find(x => x[0] === pid + ' ' + id) || [0, ''])[1];
    const g = get('grna', 'grna.s4.5'), k = get('crispr-ki', 'crispr-ki.s10.4');
    [['gRNA', g], ['KI', k]].forEach(([n, t]) => { if (!/Ultramer/.test(t) || !/desalting/.test(t) || /PAGE-purif/i.test(t)) found.push(n + ' ssODN purification advice differs from the other protocol: "' + t.slice(0, 120) + '"'); });
    return { found, n: texts.length };
  });
  if (r.found.length) bad('AR15', r.found.length + ' disagreement(s): ' + r.found.slice(0, 6).join(' | ') + (r.found.length > 6 ? ' …' : '')); else ok();
  if (r.n < 300) bad('AR15', 'only ' + r.n + ' texts scanned'); else ok();
  await p.context().close();
});

// ═════════ AR16 — the arithmetic in the prose ═════════
if (run('AR16')) await guard('AR16', 'the arithmetic', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const P = {}; const grab = pid => { const d = PROTOCOL_DATA[pid]; (d.stages || []).forEach(st => (st.body || []).forEach(b => { if (b.t === 'steps') b.items.forEach(it => Object.entries(it.params || {}).forEach(([k, v]) => { P[pid + '.' + k] = v; })); })); };
    ['crispr-ki', 'spr', 'gibson'].forEach(grab);
    return { P, wb: document.getElementById('wb-ab-sec').defaultValue };
  });
  const P = r.P, near = (a, b, t) => Math.abs(a - b) <= t;
  // RNP is Cas9 and gRNA 1:1 by volume: half of what is added is Cas9 stock
  const c = P['crispr-ki.rnpCas9Conc'].value, f = 1 / (1 + P['crispr-ki.rnpRatio'].value), v0 = P['crispr-ki.rnpAddVol'].value, v1 = P['crispr-ki.rnpAddVol'].max;
  if (!near(P['crispr-ki.rnpCas9Amt'].value, v0 * c * f, 0.05) || !near(P['crispr-ki.rnpCas9Amt'].max, v1 * c * f, 0.05)) bad('AR16', `KI-RNP says ${P['crispr-ki.rnpCas9Amt'].value}–${P['crispr-ki.rnpCas9Amt'].max} pmol Cas9, ${v0}–${v1} µL of RNP at ${c} µM Cas9 (half of it) is ${v0 * c * f}–${v1 * c * f}`); else ok();
  const sd = P['crispr-ki.ssodnStockConc'].value;
  if (!near(P['crispr-ki.ssodnAmt'].value, P['crispr-ki.ssodnAddVol'].value * sd, 0.5) || !near(P['crispr-ki.ssodnAmt'].max, P['crispr-ki.ssodnAddVol'].max * sd, 0.5)) bad('AR16', 'KI ssODN pmol is not volume x stock'); else ok();
  const koff = P['spr.mz1Koff'].value, th = P['spr.mz1HalfLife'].value;
  if (!near(th, Math.LN2 / koff, 0.6)) bad('AR16', `SPR: koff ${koff} /s gives t1/2 ${Math.LN2 / koff} s, the protocol says ${th}`); else ok();
  const pm = P['gibson.vectorNg'].value / (0.65 * P['gibson.vectorBp'].value);
  if (!near(P['gibson.vectorPmol'].value, pm, 0.0006)) bad('AR16', `Gibson: ${P['gibson.vectorNg'].value} ng of ${P['gibson.vectorBp'].value} bp is ${pm} pmol, the protocol says ${P['gibson.vectorPmol'].value}`); else ok();
  if (!(P['gibson.vectorNg'].value === 35)) bad('AR16', 'Gibson vector is not the lab standard 35 ng'); else ok();
  if (r.wb !== '5000') bad('AR16', 'the WB secondary box default is ' + r.wb + ', not 5000'); else ok();
  await p.context().close();
});

// ═════════ AR17 — no glyphs standing in for icons ═════════
if (run('AR17')) {
  const src = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
  const hits = [...src.matchAll(/[\u{1F300}-\u{1FAFF}☀-➿⭐⬆️]/gu)].map(m => m[0] + ' U+' + m[0].codePointAt(0).toString(16));
  if (hits.length) bad('AR17', hits.length + ' emoji or symbol glyph(s) in the Archive source: ' + [...new Set(hits)].join(', ')); else ok();
}


// ═════════ AR18 — the bench checklist ═════════
if (run('AR18')) await guard('AR18', 'checklist', async () => {
  const WL = () => { window.__wl = { n: 0, rel: 0 }; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wl.n++; return { release: async () => { window.__wl.rel++; }, addEventListener() {} }; } } }); };
  const mk = async (opts = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts));
    await ctx.addInitScript(WL);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE); await p.waitForTimeout(400); p.errs = errs; return p;
  };
  const p = await mk();
  await p.evaluate(() => { openProtocol('miniprep'); });
  const base = await p.evaluate(() => ({ li: document.querySelectorAll('#detail-miniprep .proto-list li').length, notes: document.querySelectorAll('#detail-miniprep .step-note-btn').length }));
  await p.click('#detail-miniprep .chk-toggle'); await p.waitForTimeout(150);
  const on = await p.evaluate(() => {
    const w = document.getElementById('detail-miniprep');
    const boxes = [...w.querySelectorAll('.chk-box')];
    return { n: boxes.length, li: w.querySelectorAll('.proto-list li').length, roles: boxes.every(b => b.getAttribute('role') === 'checkbox' && b.getAttribute('aria-label')), names: boxes.every(b => (b.getAttribute('aria-label') || '').length > 8),
      prog: (w.querySelector('.chk-prog') || {}).textContent, wake: window.__wl.n, wakeOn: _wakeOn, notes: w.querySelectorAll('.step-note-btn').length, pressed: w.querySelector('.chk-toggle').getAttribute('aria-pressed') };
  });
  if (!(on.n === on.li && on.n >= 8)) bad('AR18', `checklist mode puts ${on.n} boxes on ${on.li} steps`); else ok();
  if (!on.roles || !on.names) bad('AR18', 'a checklist box is not a named role=checkbox'); else ok();
  if (!(on.wake === 1 && on.wakeOn)) bad('AR18', 'turning the checklist on did not take the wake lock'); else ok();
  if (on.pressed !== 'true' || !/^0 of \d+ steps done$/.test(on.prog || '')) bad('AR18', 'toggle/progress wrong: ' + on.pressed + ' / ' + on.prog); else ok();
  if (on.notes !== base.notes) bad('AR18', `the step-note buttons were lost on repaint (${base.notes} before, ${on.notes} after)`); else ok();
  // tick by keyboard and by click
  await p.focus('#detail-miniprep .chk-li:nth-child(1) .chk-box'); await p.keyboard.press('Space'); await p.waitForTimeout(80);
  await p.click('#detail-miniprep .chk-li:nth-child(2) .chk-box'); await p.waitForTimeout(80);
  const t1 = await p.evaluate(() => { const w = document.getElementById('detail-miniprep'); return [w.querySelectorAll('.chk-li.done').length, w.querySelector('.chk-prog').textContent, w.querySelector('.chk-box').getAttribute('aria-checked')]; });
  if (t1[0] !== 2 || !/^2 of /.test(t1[1]) || t1[2] !== 'true') bad('AR18', 'ticking by Space and click gave ' + JSON.stringify(t1)); else ok();
  // the timer is the parameter: miniprep pellet spin is 2 min = 120 s
  const tm = await p.evaluate(() => { const b = document.querySelector('#detail-miniprep .chk-timer[data-tk$="pelletTime"]'); return b && [b.dataset.sec, b.textContent]; });
  if (!tm || tm[0] !== '120') bad('AR18', 'the pellet-spin timer is not 120 s: ' + JSON.stringify(tm)); else ok();
  const noDays = await p.evaluate(() => { openProtocol('scs'); chkMode('scs'); const n = [...document.querySelectorAll('#detail-scs .chk-timer')].map(b => +b.dataset.sec); chkMode('scs'); closeProtocol(); return n; });
  if (noDays.some(s => s > 3 * 3600 || !(s > 0))) bad('AR18', 'a timer longer than 3 h or empty: ' + noDays.join(',')); else ok();
  await p.evaluate(() => { openProtocol('miniprep'); });
  await p.click('#detail-miniprep .chk-timer[data-tk$="pelletTime"]'); await p.waitForTimeout(1200);
  const run1 = await p.evaluate(() => { const b = document.querySelector('#detail-miniprep .chk-timer[data-tk$="pelletTime"]'); return [b.textContent, b.className, b.getAttribute('aria-pressed')]; });
  if (!/^[01]:\d\d$/.test(run1[0]) || !/run/.test(run1[1]) || run1[2] !== 'true') bad('AR18', 'a running timer reads ' + JSON.stringify(run1)); else ok();
  await p.evaluate(() => { Object.values(_chkTimers).forEach(t => { t.end = Date.now() - 1000; }); _chkTick(); });
  const fin = await p.evaluate(() => [document.querySelector('#detail-miniprep .chk-timer[data-tk$="pelletTime"]').textContent, (document.getElementById('pt-toast') || {}).textContent]);
  if (fin[0] !== 'Done' || !/finished/.test(fin[1] || '')) bad('AR18', 'a finished timer reads ' + JSON.stringify(fin)); else ok();
  await p.click('#detail-miniprep .chk-timer[data-tk$="pelletTime"]');
  // ticks survive a reload
  await p.reload(); await p.waitForTimeout(400);
  const kept = await p.evaluate(() => { openProtocol('miniprep'); chkMode('miniprep'); return document.querySelectorAll('#detail-miniprep .chk-li.done').length; });
  if (kept !== 2) bad('AR18', 'ticks did not survive a reload (' + kept + ' of 2)'); else ok();
  // reset, then close: the screen may sleep again and the page is back to plain steps
  await p.click('#detail-miniprep .chk-reset'); await p.waitForTimeout(100);
  const rs = await p.evaluate(() => document.querySelectorAll('#detail-miniprep .chk-li.done').length);
  if (rs !== 0) bad('AR18', 'Reset ticks left ' + rs + ' ticked'); else ok();
  await p.evaluate(() => closeProtocol()); await p.waitForTimeout(100);
  const cl = await p.evaluate(() => [window.__wl.rel, _wakeOn, document.querySelectorAll('.chk-li').length, !!_chk.on.miniprep]);
  if (cl[0] < 1 || cl[1] || cl[2] || cl[3]) bad('AR18', 'closing the protocol left the checklist/wake lock on: ' + JSON.stringify(cl)); else ok();
  if (p.errs.length) bad('AR18', 'page error: ' + p.errs[0]);
  await p.context().close();
  // a person who already switched Keep awake on keeps it
  const q = await mk();
  const keep = await q.evaluate(async () => { await toggleWake(); openProtocol('miniprep'); chkMode('miniprep'); await new Promise(r => setTimeout(r, 50)); chkMode('miniprep'); await new Promise(r => setTimeout(r, 50)); return [_wakeOn, window.__wl.n]; });
  if (!keep[0] || keep[1] !== 1) bad('AR18', 'the checklist took or dropped a Keep awake it did not own: ' + JSON.stringify(keep)); else ok();
  await q.context().close();
  // the phone: 44px targets, nothing sideways, both themes
  for (const scheme of ['light', 'dark']) {
    const t = await mk({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, colorScheme: scheme });
    const m = await t.evaluate(() => { openProtocol('miniprep'); document.querySelector('#detail-miniprep .chk-toggle').click();
      const w = document.getElementById('detail-miniprep');
      const small = [...w.querySelectorAll('.chk-box,.chk-timer,.chk-toggle')].filter(e => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).length;
      return { small, over: document.documentElement.scrollWidth - window.innerWidth, n: w.querySelectorAll('.chk-box').length }; });
    if (m.small) bad('AR18', `${scheme}: ${m.small} checklist targets under 44px on the phone`); else ok();
    if (m.over > 1) bad('AR18', `${scheme}: the checklist scrolls sideways by ${m.over}px on the phone`); else ok();
    await t.screenshot({ path: path.join(os.tmpdir(), 'ar18-phone-' + scheme + '.png') });
    await t.context().close();
  }
});
// ═════════ AR19 — the AlphaLISA p-Rab10 protocol and its five calculators ═════════
if (run('AR19')) await guard('AR19', 'alphalisa', async () => {
  const p = await open();
  const N = (label, t, re, want, tol = 0.011) => expectNum('AR19', label, t, re, want, tol);
  let t = await stepsOf(p, 'alphalisa', { 'al-wells': 40, 'al-cpw': 12000, 'al-vpw': 40, 'al-count': 2, 'al-excess': 1.2,
    'al-twells': 30, 'al-tvol': 40, 'al-tex': 1.1, 'al-cqstock': 20, 'al-cqtarget': 50, 'al-echonl': 80,
    'al-lwells': 24, 'al-lvol': 12, 'al-lex': 1.25, 'al-lbx': 5, 'al-pix': 20, 'al-phix': 20,
    'al-awells': 24, 'al-avol': 5, 'al-aex': 1.25, 'al-dwells': 24, 'al-dvol': 5, 'al-dex': 1.25, 'al-dfold': 51 });
  N('suspension mL (40 wells x 40 uL x 1.2)', t, /Prepare ([\d.]+) mL of suspension/, 1.92, 0.006);
  N('cells uL (12,000 x 40 x 1.2 / 2,000 per uL)', t, /: ([\d.]+) µL of your/, 288, 0.6);
  N('DMEM mL (1920 - 288 uL)', t, /\+ ([\d.]+) mL DMEM/, 1.63, 0.006);
  N('chloroquine uL (50 ug/mL x 1.32 mL / 20 mg/mL)', t, /Chloroquine 50 µg\/mL final: ([\d.]+) µL/, 3.3, 0.006);
  N('Echo DMSO % (80 nL in 40 uL)', t, /= ([\d.]+) % of the well/, 0.2, 0.0006);
  N('5X lysis buffer uL (360 / 5)', t, /: ([\d.]+) µL of 5X lysis buffer/, 72, 0.6);
  N('protease inhibitor uL (360 / 20)', t, /([\d.]+) µL of 20X protease/, 18, 0.06);
  N('lysis water uL (360 - 72 - 18 - 18)', t, /and ([\d.]+) µL of water/, 252, 0.6);
  N('Reaction Buffer 1 uL ((150 - 6 - 3) / 2)', t, /Reaction Buffer 1 ([\d.]+) µL/, 70.5, 0.06);
  N('Activation Buffer uL (150 / 25)', t, /Activation Buffer ([\d.]+) µL/, 6, 0.06);
  N('Acceptor Beads uL (150 / 50)', t, /Acceptor Beads ([\d.]+) µL/, 3, 0.06);
  N('Donor beads uL (150 x 6 / 306)', t, /Donor beads ([\d.]+) µL/, 150 * 6 / 306, 0.006);
  N('Dilution buffer uL (150 - beads)', t, /dilution buffer ([\d.]+) µL/, 150 - 150 * 6 / 306, 0.6);
  // Revvity's own worked example: 300 uL of Acceptor mix is 141 + 141 + 12 + 6
  t = await stepsOf(p, 'alphalisa', { 'al-awells': 48, 'al-avol': 5, 'al-aex': 1.25 });
  N('Revvity example, Reaction Buffer 1', t, /Reaction Buffer 1 ([\d.]+) µL/, 141, 0);
  N('Revvity example, Activation Buffer', t, /Activation Buffer ([\d.]+) µL/, 12, 0);
  N('Revvity example, Acceptor Beads', t, /Acceptor Beads ([\d.]+) µL/, 6, 0);
  // the Revvity tab: its own defaults load into the boxes (22.5 uL inhibitor, 25 uL lysis, no inhibitors, Donor beads 50-fold) and the arithmetic follows
  const RV = "setMethodBranch('alphalisa','revvity')";
  t = await stepsOf(p, 'alphalisa', { 'al-wells': 40, 'al-vpw': 50, 'al-twells': 40, 'al-tex': 1, 'al-lwells': 24, 'al-lex': 1.25, 'al-awells': 24, 'al-aex': 1.25, 'al-dwells': 24, 'al-dex': 1.25 }, RV);
  N('Revvity inhibitor mL (40 x 22.5 uL)', t, /Replace the culture medium with 22\.5 µL of inhibitor in serum-free medium; prepare ([\d.]+) µL/, 900, 0.6);
  N('Revvity 5X lysis buffer uL (24 x 25 x 1.25 / 5)', t, /: ([\d.]+) µL of 5X lysis buffer/, 150, 0.6);
  N('Revvity lysis water uL (750 - 150)', t, /and ([\d.]+) µL of water/, 600, 0.6);
  if (/protease|phosphatase/i.test(t.split('Day 1, part 2 — Lysis buffer')[1].split('Acceptor mix')[0])) bad('AR19', 'the Revvity lysis buffer lists an inhibitor it does not have'); else ok();
  N('Revvity Acceptor Beads uL (150 / 50)', t, /Acceptor Beads ([\d.]+) µL/, 3, 0.06);
  N('Revvity Donor beads uL (150 / 50)', t, /Donor beads ([\d.]+) µL/, 3, 0.06);
  N('Revvity dilution buffer uL (150 - 3)', t, /dilution buffer ([\d.]+) µL/, 147, 0.6);
  const d = await p.evaluate(() => { const D = PROTOCOL_DATA.alphalisa, c = PROTOCOLS.find(x => x.id === 'alphalisa');
    const val = (id) => parseFloat(document.getElementById(id).value);
    const par = (k) => { let v = null; (D.stages || []).forEach(st => (st.body || []).forEach(b => { if (b.t === 'steps') b.items.forEach(it => { if (it.params && it.params[k]) v = it.params[k].value; }); })); return v; };
    const tab = (m) => { setMethodBranch('alphalisa', m); showDTab('alphalisa', 'protocol'); const w = document.getElementById('detail-alphalisa');
      return { names: [...w.querySelectorAll('.proto-day-label, .proto-section')].map(x => x.textContent), on: [...w.querySelectorAll('.vtab-btn.active')].map(x => x.textContent) }; };
    const rv = tab('revvity');
    const rvBoxes = { seed: [par('rvSeedVol'), val('al-vpw')], treat: [par('rvTreatVol'), val('al-tvol')], lysis: [par('rvLysisVol'), val('al-lvol')], acc: [par('rvAcceptorVol'), val('al-avol')], don: [par('rvDonorVol'), val('al-dvol')], fold: [50, val('al-dfold')], pi: [0, val('al-pix')], phi: [0, val('al-phix')] };
    const ih = tab('inhouse');
    const ihBoxes = { treat: [par('treatVol'), val('al-tvol')], lysis: [par('lysisVol'), val('al-lvol')], fold: [51, val('al-dfold')], pi: [20, val('al-pix')], phi: [20, val('al-phix')] };
    const days = (v) => (D.stages || []).filter(s => s.variant === v).map(s => s.day);
    return { inDays: days('inhouse'), rvDays: days('revvity'), cat: c && c.category, boxes: document.querySelectorAll('#detail-alphalisa .calc-box:not(.calc-wells)').length,
             tokens: JSON.stringify(D).match(/\{\{[^}]*\}\}/g).length > 0, rv, ih, rvBoxes, ihBoxes, tabs: document.querySelectorAll('#detail-alphalisa .vtab-btn').length,
             variants: (D.variants || []).map(x => x.label), untagged: (D.stages || []).filter(s => !s.variant).length }; });
  if (d.inDays.join() !== '0,1,1,1,1') bad('AR19', 'the in-house stages fall on days ' + d.inDays.join() + ', not 0,1,1,1,1'); else ok();
  if (d.rvDays.join() !== '0,1,1,1,1,1') bad('AR19', 'the Revvity stages fall on days ' + d.rvDays.join() + ', not 0,1,1,1,1,1'); else ok();
  if (d.untagged) bad('AR19', d.untagged + ' stage(s) belong to neither tab'); else ok();
  if (d.tabs !== 2 || d.variants.join('|') !== 'In house protocol (Zher Yin)|Revvity') bad('AR19', 'the tabs are ' + d.variants.join('|') + ' (' + d.tabs + ' buttons)'); else ok();
  if (d.rv.on.join() !== 'Revvity' || d.ih.on.join() !== 'In house protocol (Zher Yin)') bad('AR19', 'the active tab is not the one picked: ' + d.rv.on + ' / ' + d.ih.on); else ok();
  if (d.rv.names.some(n => /MEF|chloroquine/i.test(n)) || !d.rv.names.some(n => /Acceptor beads/.test(n)) || d.rv.names.length !== 6 || !/Donor beads/.test(d.rv.names.join('|')) || !/Read/.test(d.rv.names[5])) bad('AR19', 'the Revvity tab shows ' + d.rv.names.join(' | ')); else ok();
  if (d.ih.names.length !== 5 || d.ih.names.some(n => /^Assay/.test(n)) || !/Donor beads$/.test(d.ih.names[3]) || !/Read$/.test(d.ih.names[4])) bad('AR19', 'the in-house tab shows ' + d.ih.names.join(' | ')); else ok();
  Object.entries(d.rvBoxes).concat(Object.entries(d.ihBoxes)).forEach(([k, [step, box]]) => { if (step !== box) bad('AR19', 'a step says ' + step + ' but its calculator box holds ' + box + ' (' + k + ')'); else ok(); });
  if (d.cat !== 'cellbio') bad('AR19', 'the card is under ' + d.cat); else ok();
  if (d.boxes !== 5) bad('AR19', d.boxes + ' calculator boxes, not 5'); else ok();
  // One number for the plate: the wells used fill every calculator, so no mix is made for the whole plate (Jon, 2026-11-12)
  const wl = await p.evaluate(() => { document.getElementById('al-nwells').value = 40; document.getElementById('al-nwells').dispatchEvent(new Event('input'));
    const ids = ['al-wells', 'al-twells', 'al-lwells', 'al-awells', 'al-dwells'];
    const all = ids.map(i => document.getElementById(i).value);
    document.getElementById('al-lwells').value = 24; calcAlphalisa();
    return { all, lysis: document.getElementById('al-lysis-result').textContent, acc: document.getElementById('al-acc-result').textContent }; });
  if (wl.all.join() !== '40,40,40,40,40') bad('AR19', 'the wells-used box does not fill the calculators: ' + wl.all.join()); else ok();
  if (!/24 wells/.test(wl.lysis) || !/40 wells/.test(wl.acc)) bad('AR19', 'a calculator does not keep its own wells after the shared box (lysis ' + wl.lysis.slice(0, 40) + ' | acceptor ' + wl.acc.slice(0, 40) + ')'); else ok();
  await p.context().close();
});

// ═════════ AR20 — one type (docs/UI.md › Protocol type) ═════════
// Jon, 2026-11-10: "en protocolos hay muchos tipos de letra, tamaños diferentes". The survey found 22 face/size/weight combinations
// (mono for headings and labels, 10.5/11.5/12.5px written inline in the calculator builders). The answer is a short table; this holds it
// on every protocol, every tab, every method tab, light and dark.
if (run('AR20')) await guard('AR20', 'type', async () => {
  const src = fs.readFileSync(path.join(ROOT, 'apps/archive/archive.html'), 'utf8');
  // no inline type: a style="" or a style string built in JS that sets a size or a face is how the 22 came about
  const inl = [];
  src.split('\n').forEach((ln, i) => {
    if (/^\s*\./.test(ln) || /cssText/.test(ln) || /arc-ask-msg/.test(ln)) return;      // stylesheet rules, the toast, the help dialog (a token)
    (ln.match(/style=\\?"[^"]*"/g) || []).forEach(m => { if (/font-(size|family)\s*:/.test(m)) inl.push((i + 1) + ': ' + m.slice(0, 70)); });
  });
  if (inl.length) bad('AR20', inl.length + ' inline font-size/font-family in the Archive source (use a role class): ' + inl.slice(0, 3).join(' | ')); else ok();
  const ALLOWED = new Set([
    'Sans 20 700',                                   // title
    'Sans 13 400', 'Sans 13 600',                    // body / heading
    'Sans 12 400', 'Sans 12 500', 'Sans 12 600',     // caption, control, tab / subhead
    'Sans 11 600',                                   // label (field label, table header)
    'Mono 12 400', 'Mono 12 600',                    // data
    'Mono 10 600']);                                 // badge
  for (const theme of ['light', 'dark']) {
    const p = await open(); await p.evaluate(t => { document.documentElement.setAttribute('data-theme', t); }, theme);
    const seen = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), R = {};
      const take = (w, where) => [...w.querySelectorAll('*')].forEach(e => {
        if (!e.offsetParent || e.closest('svg') || /^(SUB|SUP)$/.test(e.tagName)) return;
        const form = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && e.type !== 'checkbox';
        if (!form && ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
        const c = getComputedStyle(e), fam = /Mono/.test(c.fontFamily.split(',')[0]) ? 'Mono' : /Sans/.test(c.fontFamily.split(',')[0]) ? 'Sans' : c.fontFamily.split(',')[0];
        const k = fam + ' ' + parseFloat(c.fontSize) + ' ' + c.fontWeight;
        (R[k] = R[k] || []).length < 3 && R[k].push(where + ' <' + e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') + '> ' + (e.textContent || e.value || '').trim().slice(0, 24));
      });
      for (const pr of PROTOCOLS) {
        openProtocol(pr.id); await sleep(60);
        const w = document.getElementById('detail-' + pr.id); if (!w) continue;
        const methods = [].concat(...((PROTOCOL_DATA[pr.id] || {}).stages || []).map(s => (s.body || []).filter(b => b.t === 'variantPicker').map(b => b.options.map(o => o.id)))).concat((PROTOCOL_DATA[pr.id] || {}).preamble ? [].concat(...(PROTOCOL_DATA[pr.id].preamble.filter(b => b.t === 'variantPicker').map(b => b.options.map(o => o.id)))) : []);
        for (const m of [null].concat([...new Set([].concat(...methods))])) {
          if (m) { setMethodBranch(pr.id, m); await sleep(40); }
          for (const t of ['Protocol', 'Calculate', 'Output']) {
            const b = [...w.querySelectorAll('.dtab-btn')].find(x => x.textContent.trim() === t); if (b) { b.click(); await sleep(40); }
            take(w, pr.id + '/' + t + (m ? '/' + m : ''));
          }
        }
        closeProtocol();
      }
      return R;
    });
    const off = Object.keys(seen).filter(k => !ALLOWED.has(k));
    off.forEach(k => bad('AR20', theme + ': ' + k.replace(/ (\d+) /, ' $1px/') + ' is not one of the roles — ' + seen[k].join(' ; ')));
    if (!off.length) ok();
    await p.context().close();
  }
});

// ═════════ AR21 — a half-formed stored notes record does not stop Archive starting ═════════
if (run('AR21')) await guard('AR21', 'stored notes', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('proto_notes_transfo', '{"steps":{}}');          // what a real machine had: no `floating`
      localStorage.setItem('proto_notes_nucleospin', '{"floating":[]}');    // no `steps`
      localStorage.setItem('proto_notes_gibson', '[]');                      // an array
      localStorage.setItem('proto_notes_redigest', '"x"');                   // a string
    } catch (e) {}
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const r = await p.goto(base + '/__host.html'); await p.waitForTimeout(2500);
  if (!r || r.status() !== 200) { await ctx.close(); return; }   // a --url run has no host page
  const d = await p.evaluate(() => ({ n: (window.ARCHIVE_INDEX || []).length, st: (typeof window.ARCHIVE_PROTOCOL === 'function' && (window.ARCHIVE_PROTOCOL('alphalisa') || {}).stages || []).length }));
  if (errs.length) bad('AR21', 'a stored notes record made startup throw: ' + errs[0]); else ok();
  if (d.n !== 36) bad('AR21', 'the host page received ' + d.n + ' protocols from Archive instead of 36'); else ok();
  if (!d.st) bad('AR21', "ARCHIVE_PROTOCOL('alphalisa') returned no stages to the host page"); else ok();
  await ctx.close();
});

// ═════════ AR22 — the TurboID / BioID pulldown protocol and its five calculators ═════════
if (run('AR22')) await guard('AR22', 'turboid', async () => {
  const p = await open();
  const rows = (vals) => p.evaluate((vals) => {
    for (const [id, v] of Object.entries(vals)) { const el = document.getElementById(id); if (!el) throw new Error('no #' + id); el.value = v; }
    calcTurboid();
    const out = {};
    ['tk-r1', 'tk-r2', 'tk-r3', 'tk-r4', 'tk-r5'].forEach(r => document.querySelectorAll('#' + r + ' .result-row').forEach(x => {
      out[x.querySelector('.result-label').textContent.replace(/\s+/g, ' ')] = x.querySelector('.result-val').textContent.replace(/\s+/g, ' '); }));
    out.__notes = [...document.querySelectorAll('#detail-turboid .proto-note')].map(n => n.textContent).join(' | ');
    return out;
  }, vals);
  // the run says the same thing in its plate table, its BindIt table and the boxes the calculator opens on
  const run22 = await p.evaluate(() => {
    const body = PROTOCOL_DATA.turboid.stages.find(s => s.id === 's3').body, t = body.filter(b => b.t === 'table');
    const v = id => parseFloat(document.getElementById(id).value);
    return { plates: t[0].rows, bindit: t[1].rows, nrip: v('tk-nrip'), ndf: v('tk-ndf'), teab: v('tk-teab'), dig: v('tk-dig'),
      adds: Math.round(_tkN().dtt) + Math.round(_tkN().iaa) + v('tk-tryp'), bead: v('tk-beadvol'), ug: v('tk-ug'), maxvol: v('tk-maxvol'),
      mm: [_tkCalc(_tkN()).dttMM, _tkCalc(_tkN()).iaaMM],
      steps: PROTOCOL_DATA.turboid.stages.flatMap(s => s.body).filter(b => b.t === 'steps').flatMap(b => b.items).map(i => i.html).join(' '), rev: ARCHIVE_REV22() };
    function ARCHIVE_REV22() { return PROTOCOL_REV.turboid || PROTOCOL_VERSION; }
  });
  const span = c => { const m = c.match(/Plates (\d+)\u2013(\d+)/); return m ? +m[2] - +m[1] + 1 : 1; };
  const nWash = rows => rows.filter(r => /wash/i.test(r[0])).reduce((n, r) => n + span(r[0]), 0);
  const nPlates = run22.plates.reduce((n, r) => n + span(r[0]), 0);
  if (nWash(run22.plates) !== 5 || nWash(run22.bindit) !== 5 || run22.nrip + run22.ndf !== 5) bad('AR22', 'five washes: the plate table has ' + nWash(run22.plates) + ', BindIt ' + nWash(run22.bindit) + ', the boxes ' + (run22.nrip + run22.ndf)); else ok();
  if (!/^Empty plate/.test(run22.plates[0][0]) || nPlates !== 8) bad('AR22', 'one empty plate and 8 positions: ' + nPlates + ' plates, the first is "' + run22.plates[0][0] + '"'); else ok();
  const coll = run22.plates.find(r => /collection/.test(r[0]));
  if (!coll || coll[2] !== run22.teab + ' \u00b5L' || run22.teab !== 200) bad('AR22', 'the collection plate says ' + (coll && coll[2]) + ', the box ' + run22.teab); else ok();
  if (run22.dig !== run22.teab + run22.adds) bad('AR22', 'the digest box opens on ' + run22.dig + ' \u00b5L, TEAB + DTT + IAA + trypsin is ' + (run22.teab + run22.adds)); else ok();
  if (run22.dig * 10 / 9 < 200 || run22.dig * 10 / 9 > 700) bad('AR22', 'the acidified digest (' + run22.dig + ' x 10 / 9) is outside the 200-700 uL a Sep-Pak well is loaded with'); else ok();
  if (!(run22.rev >= 8)) bad('AR22', 'runs made before the change are not told the protocol moved (revision ' + run22.rev + ')'); else ok();
  // a plate renumbered in the plate table is renumbered in the BindIt table and in the steps (the sheet moved the binding to Plate 2 in one table only)
  const plateOf = (rows, re) => { const r = rows.find(x => re.test(x[0])); return r ? (r[0].match(/Plates? (\d+(?:\u2013\d+)?)/) || [])[1] : null; };
  for (const [what, inTable, inBindIt] of [['binding', /binding/i, /binding/i], ['first washes', /washes 1\u2013/i, /washes 1\u2013/i], ['last washes', /washes 4\u2013/i, /washes 4\u2013/i], ['release', /bead collection/i, /release/i]]) {
    const a = plateOf(run22.plates, inTable), b = plateOf(run22.bindit, inBindIt);
    if (!a || a !== b) bad('AR22', what + ': Plate ' + a + ' in the plate table, Plate ' + b + ' in BindIt'); else ok();
  }
  const bindP = plateOf(run22.plates, /binding/i), collP = plateOf(run22.plates, /bead collection/i);
  for (const re of [new RegExp('into Plate ' + bindP + ', together with the lysate'), new RegExp('binding in Plate ' + bindP), new RegExp('release into Plate ' + collP), new RegExp('from Plate ' + collP + ' to a deep-well')])
    if (!re.test(run22.steps)) bad('AR22', 'no step says "' + re.source + '"'); else ok();
  if (!(Math.abs(run22.mm[0] - 7) < 0.2 && Math.abs(run22.mm[1] - 14) < 0.2)) bad('AR22', 'DTT and IAA do not open at 7 and 14 mM: ' + run22.mm.map(m => m.toFixed(2)).join(' / ')); else ok();
  if (run22.maxvol + 30 > 400) bad('AR22', 'lysate ' + run22.maxvol + ' uL + 30 uL of beads is over the 400 uL well'); else ok();
  const num = (label, r, key, want, tol) => {
    const k = Object.keys(r).find(x => x.startsWith(key)); if (!k) { bad('AR22', label + ': no row "' + key + '"'); return; }
    const got = parseFloat(String(r[k]).replace(/,/g, '').match(/[\d.]+/)[0]);
    if (!(Math.abs(got - want) <= tol)) bad('AR22', label + ': the box says ' + got + ', the arithmetic gives ' + want); else ok();
  };
  // 24 samples, overage 1.2 (1.25 for the digestion), the lysate at 1.5 ug/uL
  let r = await rows({ 'tk-n': 24, 'tk-ug': 300, 'tk-maxvol': 400, 'tk-conc': 1.5, 'tk-inputul': 100,
    'tk-n2': 24, 'tk-bead': 30, 'tk-nwash': 2, 'tk-washvol': 200, 'tk-ex2': 1.2,
    'tk-n3': 24, 'tk-wellvol': 400, 'tk-nrip': 4, 'tk-ndf': 1, 'tk-teab': 100, 'tk-ex3': 1.2,
    'tk-n4': 24, 'tk-beadvol': 100, 'tk-dttmm': 10, 'tk-iaamm': 20, 'tk-dttmg': 7.7, 'tk-iaamg': 9.3, 'tk-tryp': 5, 'tk-dttstock': 200, 'tk-iaastock': 100, 'tk-vialug': 100, 'tk-trypconc': 0.25, 'tk-ugin': 300, 'tk-ex4': 1.25,
    'tk-n5': 24, 'tk-dig': 135, 'tk-acn': 200, 'tk-eq': 800, 'tk-w1': 800, 'tk-w2': 200, 'tk-elu': 400, 'tk-fa': 40, 'tk-ex5': 1.2 });
  // 300 ug in 400 uL is 0.75 ug/uL; 400 + 100 uL kept = 500 uL, 375 ug, so 250 uL of a 1.5 ug/uL lysate
  num('lysate uL (0.75 x 500 / 1.5)', r, 'Lysate per sample', 250, 0.01);
  num('onto the beads uL', r, 'Onto the beads', 400, 0.01);
  num('kept for western blots uL', r, 'Kept for western blots', 100, 0.01);
  num('bead slurry uL (30 x 24 x 1.2)', r, 'Bead slurry, in total', 864, 0.5);
  num('bead wash buffer mL (2 x 200 x 24 x 1.2)', r, 'Binding/Wash Buffer for', 11.52, 0.006);
  num('each plate of washes mL (400 x 24 x 1.2)', r, 'Each plate of washes', 11.52, 0.006);
  num('Tris-NP-40 mL (4 plates)', r, '50 mM Tris-HCl + 0.5% NP-40', 46.08, 0.06);
  num('TEAB mL (100 x 24 x 1.2)', r, '50 mM TEAB, Plate 8', 2.88, 0.006);
  num('RIPA to bring to 500 uL (500 - 250)', r, 'RIPA to bring it to', 250, 0.01);
  // the stock is typed (200 mM DTT, 100 mM IAA) and the vial volume worked out: mg / MW (154.25, 184.96) / mM x 1e6 = 249.6 and 502.8 uL; per well = Cf x V / (Cs - Cf)
  num('DTT stock mM', r, 'DTT stock', 200, 0.01);
  if (!/7\.7 mg vial in 250 µL of water/.test(r['DTT stock'] || '')) bad('AR22', '7.7 mg of DTT (154.25 g/mol) at 200 mM is 249.6 uL of water: ' + r['DTT stock']); else ok();
  num('DTT uL per well (10 x 100 / 190)', r, 'DTT per well', 5.26, 0.01);
  num('DTT final mM', r, 'DTT, final', 10, 0.05);
  num('DTT uL in total (5.263 x 24 x 1.25)', r, 'DTT to prepare', 157.9, 0.5);
  num('DTT vials (157.9 uL of 249.6 uL vials)', r, 'DTT vials', 1, 0);
  num('IAA stock mM', r, 'IAA stock', 100, 0.01);
  if (!/9\.3 mg vial in 503 µL of 100 mM TEAB/.test(r['IAA stock'] || '')) bad('AR22', '9.3 mg of iodoacetamide (184.96 g/mol) at 100 mM is 502.8 uL: ' + r['IAA stock']); else ok();
  num('IAA uL per well (20 x 105.263 / 80)', r, 'IAA per well', 26.3, 0.05);
  num('IAA final mM', r, 'IAA, final', 20, 0.05);
  num('IAA uL in total (26.316 x 24 x 1.25)', r, 'IAA to prepare', 789.5, 1);
  num('IAA vials (789.5 uL of 502.8 uL vials)', r, 'IAA vials', 2, 0);
  num('IAA over thiol (20 / 16.0)', r, 'IAA per DTT thiol', 1.25, 0.01);
  if (/below the thiol/.test(r.__notes)) bad('AR22', 'IAA above the thiol is warned about'); else ok();
  const eq = await rows({ 'tk-iaamm': 10 });
  if (!/below the thiol/.test(eq.__notes)) bad('AR22', '10 mM IAA against 16 mM of thiol from DTT is not warned about'); else ok();
  num('trypsin uL (5 x 24 x 1.25)', r, 'Trypsin solution, in total', 150, 0.5);
  num('trypsin vials (150 uL of a 400 uL vial)', r, 'Trypsin vials to reconstitute', 1, 0);
  num('trypsin ug per well (5 uL x 0.25)', r, 'Trypsin per well', 1.25, 0.006);
  if (!/1:240 on 300 µg/.test(r['Trypsin per well'] || '')) bad('AR22', 'the trypsin ratio is not 1:240 (300 ug / 1.25 ug): ' + r['Trypsin per well']); else ok();
  num('10% TFA uL (135 / 9)', r, '10% TFA into the digest', 15, 0.01);
  if (!/to 1% in 150 µL/.test(r['10% TFA into the digest'] || '')) bad('AR22', 'the acidified digest is not 135 + 15 = 150 uL: ' + r['10% TFA into the digest']); else ok();
  num('acetonitrile mL (200 x 24 x 1.2)', r, '100% acetonitrile to wet', 5.76, 0.006);
  num('0.1% TFA mL (1800 x 24 x 1.2)', r, '0.1% TFA (equilibrate', 51.84, 0.006);
  num('elution mL (400 x 24 x 1.2)', r, '50% acetonitrile / 0.1% TFA to elute', 11.52, 0.006);
  num('formic acid mL (40 x 24 x 1.2)', r, '5% formic acid to resuspend', 1.15, 0.006);
  // the sheet's own volumes: 4 uL of a 0.25 ug/uL trypsin on 300 ug is 1:300, not the 1:15 its summary names
  r = await rows({ 'tk-tryp': 4, 'tk-vialug': 100, 'tk-trypconc': 0.25, 'tk-ugin': 300 });
  if (!/1:300 on 300 µg/.test(r['Trypsin per well'] || '')) bad('AR22', "the sheet's 4 uL of trypsin is not shown as 1:300: " + r['Trypsin per well']); else ok();
  // a lysate too dilute for the well says so, with the most the well can hold
  r = await rows({ 'tk-ug': 300, 'tk-maxvol': 400, 'tk-conc': 0.5 });
  if (!/most one well can hold is 200 µg/.test(r.__notes)) bad('AR22', 'a lysate at 0.5 ug/uL (600 uL for 300 ug) is not warned about: ' + r.__notes.slice(0, 200)); else ok();
  const d = await p.evaluate(() => { const D = PROTOCOL_DATA.turboid, c = PROTOCOLS.find(x => x.id === 'turboid');
    return { days: (D.stages || []).map(s => s.day), cat: c && c.category, boxes: document.querySelectorAll('#detail-turboid .calc-box').length, calc: !!(c && c.hasCalc) }; });
  if (d.days.join() !== '0,0,0,0,1') bad('AR22', 'the stages fall on days ' + d.days.join() + ': the desalting is the morning after the overnight digest'); else ok();
  if (d.cat !== 'proteomics') bad('AR22', 'the card is under ' + d.cat); else ok();
  if (d.boxes !== 5) bad('AR22', d.boxes + ' calculator boxes, not 5'); else ok();
  // a vial is made by asking for a stock (mM, or ug/uL) and giving its mass: the step's typed values are those, the volume is worked out (derived), and the defaults are the hand arithmetic
  const vials = await p.evaluate(() => { const o = {}; PROTOCOL_DATA.turboid.stages.forEach(s => (s.body || []).forEach(b => (b.items || []).forEach(it => Object.entries(it.params || {}).forEach(([k, v]) => { o[k] = v; }))));
    return { p: o, box: ['tk-dttstock', 'tk-iaastock', 'tk-trypconc', 'tk-dttmg', 'tk-iaamg'].map(id => [id, (document.getElementById(id) || {}).defaultValue]), old: ['tk-dttvialul', 'tk-iaavialul', 'tk-vialul'].filter(id => document.getElementById(id)) }; });
  if (vials.old.length) bad('AR22', 'a vial volume is a box again (' + vials.old.join() + '): it is worked out from the stock and the mass'); else ok();
  const want = { dttWater: 7.7 / 154.25 / 0.1 * 1000, iaaBuf: 9.3 / 184.96 / 0.1 * 1000, vialVol: 100 / 0.1 };
  for (const [k, w] of Object.entries(want)) {
    const q = vials.p[k];
    if (!q || !q.derived || !/\{tk-/.test(q.calc || '')) bad('AR22', k + ' is not a derived value of the boxes'); else if (Math.abs(q.value - w) > 0.5) bad('AR22', k + ' is ' + q.value + ' uL, the arithmetic gives ' + w.toFixed(1)); else ok();
  }
  for (const [k, c] of [['dttStock', 'tk-dttstock'], ['iaaStock', 'tk-iaastock'], ['trypConc', 'tk-trypconc'], ['dttVial', 'tk-dttmg'], ['iaaVial', 'tk-iaamg']])
    if (!vials.p[k] || vials.p[k].derived || vials.p[k].calc !== '{' + c + '}') bad('AR22', k + ' is not typed from ' + c); else ok();
  if (vials.box.join() !== 'tk-dttstock,100,tk-iaastock,100,tk-trypconc,0.1,tk-dttmg,7.7,tk-iaamg,9.3') bad('AR22', 'the vial boxes open at ' + vials.box.join()); else ok();
  // the capture is on magnetic beads: no agarose preclear in the protocol, its Methods, the boxes or the recipe
  const matrix = await p.evaluate(() => [JSON.stringify(PROTOCOL_DATA.turboid), document.getElementById('detail-turboid').textContent, JSON.stringify(generateTurboidSteps())].join(' ').match(/agarose|pre-?clear/gi));
  if (matrix) bad('AR22', 'a magnetic bead pulldown still names ' + [...new Set(matrix)].join(', ')); else ok();
  await p.context().close();
});

// ═════════ AR23 — "Solutions to make": every step that uses a buffer lists it with the total to prepare ═════════
if (run('AR23')) await guard('AR23', 'buffer lists', async () => {
  const p = await open();
  const all = await p.evaluate(() => { const r = [];
    Object.keys(PROTOCOL_DATA).forEach(pid => (PROTOCOL_DATA[pid].stages || []).forEach(st => st.body.forEach(b => { if (b.t !== 'buffers') return;
      const keys = new Set(), boxes = new Set(); JSON.stringify(b).replace(/\{p\.([A-Za-z0-9_]+)\}/g, (m, k) => keys.add(k)).replace(/\{((?:tk|kf)[A-Za-z0-9_-]*)\}/g, (m, k) => boxes.add(k));
      if (b.nBox) boxes.add(b.nBox); if (b.exBox) boxes.add(b.exBox);
      const have = new Set(); st.body.forEach(x => (x.items || []).forEach(it => Object.keys(it.params || {}).forEach(k => have.add(k))));
      const c = _bufArcCtx(b, pid, st);
      r.push({ pid, sid: st.id, nRows: c.rows.length, nItems: b.items.length, missingKeys: [...keys].filter(k => !have.has(k)), missingBoxes: [...boxes].filter(i => !/^kf\d/.test(i) && !document.getElementById(i)),
        nulls: c.rows.filter(x => !(x.total > 0)).map(x => x.name), tables: st.body.filter(x => x.t === 'table' && /solution|buffer/i.test(JSON.stringify(x.head || x.header || []))).length, id: pid + ':' + st.id, rev: PROTOCOL_REV[pid] || 0 }); })));
    return r; });
  if (all.length < 17) bad('AR23', 'only ' + all.length + ' stages carry a buffer list'); else ok();
  for (const a of all) {
    if (a.nRows !== a.nItems) bad('AR23', a.id + ': ' + a.nItems + ' buffers listed, ' + a.nRows + ' drawn'); else ok();
    if (a.missingKeys.length) bad('AR23', a.id + ': names a step value that is not in the stage: ' + a.missingKeys.join()); else ok();
    if (a.missingBoxes.length) bad('AR23', a.id + ': names a box that is not on the page: ' + a.missingBoxes.join()); else ok();
    if (a.nulls.length) bad('AR23', a.id + ': no total for ' + a.nulls.join()); else ok();
    if (a.tables) bad('AR23', a.id + ': a typed table of solutions stands next to the list'); else ok();
    if (a.rev < 2) bad('AR23', a.id + ': runs made before the lists are not told the protocol moved'); else ok();
  }
  // hand arithmetic, TurboID desalting at 40 samples x 1.1 (44): 10% TFA 30.6 uL, ACN 200, 0.1% TFA 700 + 700 + 200, elution 400, formic acid 40
  const tot = (pid, sid) => p.evaluate(([pid, sid]) => { const st = PROTOCOL_DATA[pid].stages.find(s => s.id === sid), b = st.body.find(x => x.t === 'buffers'), o = {};
    _bufArcCtx(b, pid, st).rows.forEach(r => { o[r.name] = r.total; }); return o; }, [pid, sid]);
  const near = (what, got, want) => { if (got == null || Math.abs(got - want) > Math.max(0.01, want * 0.002)) bad('AR23', what + ': the list says ' + got + ' uL, the arithmetic gives ' + want); else ok(); };
  let t = await tot('turboid', 's5');
  near('0.1% TFA (700 + 700 + 200) x 44', t['0.1% TFA'], 1600 * 44);
  near('100% acetonitrile 200 x 44', t['100% acetonitrile'], 200 * 44);
  near('elution 400 x 44', t['50% acetonitrile / 0.1% TFA'], 400 * 44);
  near('5% formic acid 40 x 44', t['5% formic acid'], 40 * 44);
  near('10% TFA 30.6 x 44', t['10% TFA'], 30.6 * 44);
  // samples and excess typed in a list move every total of that protocol, and the tables are redrawn
  await p.evaluate(() => { openProtocol('strap'); });
  await p.waitForTimeout(200);
  t = await tot('strap', 's4'); near('strap binding/wash at 1 sample x 1.1 (350 uL)', t['Binding/Wash buffer'], 385);
  await p.evaluate(() => bufArcSet('strap', 'n', '8'));
  t = await tot('strap', 's4'); near('strap binding/wash at 8 samples x 1.1', t['Binding/Wash buffer'], 350 * 8 * 1.1);
  const shown = await p.evaluate(() => [...document.querySelectorAll('.bk[data-bk="strap:s4"] .bk-tb')].map(e => e.textContent.replace(/\s+/g, ' ')).join('|'));
  if (!/3\.08 mL/.test(shown)) bad('AR23', 'the drawn list does not follow the 8 samples: ' + shown.slice(0, 160)); else ok();
  await p.evaluate(() => bufArcSet('strap', 'ex', '1.2'));
  t = await tot('strap', 's4'); near('strap binding/wash at 8 samples x 1.2', t['Binding/Wash buffer'], 350 * 8 * 1.2);
  // the TurboID lists follow the calculator box of their stage
  await p.evaluate(() => { const e = document.getElementById('tk-n5'); e.value = 10; });
  t = await tot('turboid', 's5'); near('0.1% TFA at 10 samples x 1.1 (box of the stage)', t['0.1% TFA'], 1600 * 11);
  // the Methods prose never carries the list
  const pub = await p.evaluate(() => /Solutions to make|bk-tbl/.test(JSON.stringify(PROTOCOL_DATA.turboid.stages.map(s => (s.body || []).filter(b => b.t !== 'buffers')))));
  if (pub) bad('AR23', 'a list leaked into another block of the stage'); else ok();
  await p.context().close();
});

// ═════════ AR24 — "Based on" at the top of every protocol ═════════
// Jon, 2026-12-18: most protocols are his or a colleague's adaptation. Where a kit or a manufacturer's protocol is used, the official protocol is listed at the top
// (one entry per product, several per protocol); how the protocol differs from it (dev) is optional. The steps stay Jon's own.
if (run('AR24')) await guard('AR24', 'based on', async () => {
  const p = await open();
  const r = await p.evaluate(() => {
    const out = { missing: [], extra: [], noUrl: [], noKit: [], badKind: [], badPid: [], noBlock: [], notFirst: [], notRecorded: 0, official: 0 };
    const KINDS = ['inhouse', 'official', 'literature', 'archive'];
    Object.keys(PROTOCOL_DATA).forEach(pid => { if (!Array.isArray(PROTOCOL_BASIS[pid])) out.missing.push(pid); });
    Object.keys(PROTOCOL_BASIS).forEach(pid => { if (!PROTOCOL_DATA[pid]) out.extra.push(pid); });
    Object.keys(PROTOCOL_BASIS).forEach(pid => (PROTOCOL_BASIS[pid] || []).forEach(e => {
      if (KINDS.indexOf(e.k) < 0) out.badKind.push(pid + ':' + e.k);
      if (e.k === 'archive' && !PROTOCOLS.some(x => x.id === e.pid)) out.badPid.push(pid + ':' + e.pid);
      if (e.k === 'official') { out.official++; if (!/^https:\/\//.test(e.url || '') || !e.name) out.noUrl.push(pid + ':' + (e.name || e.by)); }
    }));
    PROTOCOLS.forEach(c => {
      paintProtocolPane(c.id);
      const pane = document.querySelector('#detail-' + c.id + ' .dpane[data-tab="protocol"]');
      const b = pane && pane.querySelector('.proto-basis');
      if (!b) { out.noBlock.push(c.id); return; }
      const first = [...pane.children].find(x => !x.classList.contains('chk-bar') && !/^chk/.test(x.className || ''));
      if (first !== b) out.notFirst.push(c.id);
      const list = PROTOCOL_BASIS[c.id] || [];
      if (!list.length) { if (/Not recorded/.test(b.textContent)) out.notRecorded++; else out.noBlock.push(c.id + ' (empty, no "Not recorded")'); }
      list.forEach(e => { if (e.k === 'official' && e.dev !== undefined && !/Deviations from the official protocol/.test(b.textContent)) out.noBlock.push(c.id + ' (no deviations line)'); });
      // a product the steps name has its official protocol in the list: [what the text names, what the reference is called]
      const KITS = [[/FuGENE/, /FuGENE/], [/Lipofectamine 3000/, /Lipofectamine 3000/], [/Lipofectamine 2000/, /Lipofectamine 2000/], [/\bNeon\b/, /Neon/], [/Nucleofector/, /Nucleofector/],
        [/Alt-R/, /Alt-R/], [/NuPAGE/, /NuPAGE/], [/S-Trap/, /S-Trap/], [/Sep-Pak/, /Sep-Pak/], [/CellTiter-Glo/, /CellTiter-Glo/], [/CellTiter-Fluor/, /CellTiter-Fluor/],
        [/Quick CIP/, /Quick CIP/], [/\bQ5\b/, /Q5/], [/NEB Stable/, /NEB Stable/], [/GoTAQ|GoTaq/, /GoTaq/], [/SuperFi/, /SuperFi/], [/LANCE/, /LANCE/], [/Biacore|SA chip/, /Biacore/],
        [/KingFisher/, /KingFisher/], [/Streptavidin Magnetic/, /Streptavidin Magnetic/], [/Nano-Glo HiBiT/, /HiBiT/], [/Flp-In/, /Flp-In/], [/GeneJET/, /GeneJET/],
        [/NucleoSpin/, /NucleoSpin/], [/AlphaLISA/, /AlphaLISA/], [/Retro-X/, /Retroviral/], [/Lenti-X/, /Lenti-X/], [/Nextera/, /16S/], [/Quick Ligation/, /Quick Ligation/],
        [/T4 DNA Ligase/, /T4 DNA Ligase/]];
      const raw = JSON.stringify(PROTOCOL_DATA[c.id]).replace(/the original sheet used Lipofectamine 3000/g, '');
      KITS.forEach(([named, ref]) => { if (named.test(raw) && !list.some(e => e.k === 'official' && ref.test(e.name || ''))) out.noKit.push(c.id + ': ' + ref.source); });
    });
    // text is escaped; an archive source links to the protocol it names
    const h = basisHtml([{ k: 'inhouse', by: '<img src=x onerror=alert(1)>', name: '"><b>x</b>', dev: ['<i>y</i>'] }, { k: 'archive', pid: 'transfection' }]);
    const d = document.createElement('div'); d.innerHTML = h;
    out.escaped = !d.querySelector('img,b,i'); out.archiveLink = /Transfection/.test(d.textContent) && !!d.querySelector('a[onclick*="transfection"]');
    out.inData = /proto-basis|Based on/.test(JSON.stringify(PROTOCOL_DATA));
    out.inBridge = typeof window.ARCHIVE_PROTOCOL === 'function' && /Based on|basis/i.test(JSON.stringify(window.ARCHIVE_PROTOCOL('gibson')));
    return out;
  });
  const fail = (k, what) => { if (r[k].length) bad('AR24', what + ': ' + r[k].slice(0, 6).join(', ')); else ok(); };
  fail('missing', 'protocols with no PROTOCOL_BASIS entry'); fail('extra', 'PROTOCOL_BASIS names a protocol that does not exist');
  fail('badKind', 'unknown source kind'); fail('badPid', 'an archive source names a missing protocol');
  fail('noUrl', 'an official source without a link to the official protocol'); fail('noKit', 'a product the steps name has no official protocol listed'); fail('noBlock', 'the pane has no complete "Based on" block');
  fail('notFirst', '"Based on" is not the first thing in the pane');
  if (!r.escaped) bad('AR24', 'a source field was written as markup'); else ok();
  if (!r.archiveLink) bad('AR24', 'an archive source does not link to its protocol'); else ok();
  if (r.inData || r.inBridge) bad('AR24', 'the provenance reached the protocol Labbook copies into an experiment'); else ok();
  if (r.official < 30) bad('AR24', 'only ' + r.official + ' official protocols listed (the kit protocols lost theirs?)'); else ok();
  await p.context().close();
});

// ═════════ AR11 — offline ═════════
if (run('AR11')) await guard('AR11', 'offline', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'archive-pwa-'));
  const b = spawnSync('python3', ['embed.py', '--profile=archive', tmp], { cwd: ROOT, encoding: 'utf8' });
  if (b.status !== 0 || !fs.existsSync(path.join(tmp, 'index.html'))) { bad('AR11', 'the archive profile did not build: ' + (b.stderr || '').split('\n')[0]); return; }
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
  const s = http.createServer((req, res) => { const f = path.join(tmp, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(tmp) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }); const pg = await ctx.newPage();
  await pg.goto(`http://127.0.0.1:${s.address().port}/index.html`); await pg.waitForTimeout(500);
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.waitForTimeout(1500);
  await ctx.setOffline(true); await pg.reload(); await pg.waitForTimeout(800);
  const n = await pg.evaluate(() => document.querySelectorAll('.proto-card').length);
  if (n !== 36) bad('AR11', 'offline, the installed build shows ' + n + ' protocols instead of 36'); else ok();
  await pg.evaluate(() => { openProtocol('gibson'); showDTab('gibson', 'calc'); }); await pg.waitForTimeout(200);
  const calc = await pg.evaluate(() => document.getElementById('gb-result').textContent.length); if (calc < 40) bad('AR11', 'a calculator is empty offline'); else ok();
  await ctx.close(); s.close();
});

await browser.close(); if (server) server.close();
console.log(findings.length ? findings.join('\n') + `\n\n${findings.length} finding(s), ${passed} checks passed` : `archive audit invariants: ${passed} checks passed, 0 findings`);
process.exit(findings.length ? 1 : 0);
