// Results (apps/results): the engine, RBKit (tools/rbkit/rb.js). The numbers, the formulas written to Excel, and reading the lab's workbook back.
//   node tools/rbkit_invariants.mjs
//
// R1  statistics: mean, SD (population / sample), SEM, 95 % interval, geometric mean, pX50 two ways, and decimals written as the lab's sheets write them — against an independent calculation
// R2  text and exclusions: ">10000", "n.d." are kept and never averaged; a value left out is left out of every number and every formula
// R3  the workbook's formulas: every formula cell is evaluated here, by an independent evaluator, and equals the value written beside it (RAW Data · Summary · Final table · share), population and sample SD
// R4  the file: the .xlsx opens (SheetJS and a zip check), keeps its formulas, merges, widths and frozen panes, and reading it back gives the same page
// R5  the template: no data, spare blocks, formulas ready; typing numbers in it gives the means (evaluated)
// R6  following the analyses: a set adds its compounds and groups, an update changes the followed values, a typed value stays, a vanished analysis keeps its last values, rules suggest new sets
// R7  reading the lab's own workbooks (the files in "Ejemplos excel de resultados", when they are present): the compounds, replicates and the mean ± SD of the Final table match the cached text
// R8  merging a file into a page: new replicates added, a different value offered (never applied alone), pasted lines parsed
// R9  what the plots and filters read: the entry index gives the same cells as a filter, goals (never defaulted), fields per measure and group, one point per compound and group (or per compound when an axis names a group), a typed ">10000" kept in the summary
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const RB = require('./rbkit/rb.js');
const XLSX = require('../vendor/xlsx.full.min.js');
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { findings.push('✗ ' + name + (detail ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); console.log('  ✗ ' + name + (detail ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); } };
const near = (a, b, e = 1e-9) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

/* ───────── a small Excel formula evaluator: only what the workbook writes ───────── */
function evaluator(wb) {
  const sheets = {}; wb.sheets.forEach(s => sheets[s.name] = s); const memo = new Map();
  const colNum = s => { let n = 0; for (const ch of s) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  function getCell(sn, r, c) { const key = sn + '!' + r + ',' + c; if (memo.has(key)) return memo.get(key); const sh = sheets[sn]; const o = sh && sh.cells[r + ',' + c]; let v;
    if (!o) v = undefined; else if (o.f) { memo.set(key, undefined); v = evalF(sn, o.f); } else v = o.v === '' ? undefined : o.v; memo.set(key, v); return v; }
  function tokenize(s) { const t = []; let i = 0; while (i < s.length) { const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"') { let j = i + 1, out = ''; while (j < s.length) { if (s[j] === '"') { if (s[j + 1] === '"') { out += '"'; j += 2; continue; } break; } out += s[j++]; } t.push({ t: 's', v: out }); i = j + 1; continue; }
    if (ch === "'") { let j = i + 1, nm = ''; while (j < s.length) { if (s[j] === "'") { if (s[j + 1] === "'") { nm += "'"; j += 2; continue; } break; } nm += s[j++]; } i = j + 1; if (s[i] !== '!') throw new Error('sheet ref'); i++; const m = /^\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?/.exec(s.slice(i)); if (!m) throw new Error('ref after sheet'); t.push({ t: 'r', sheet: nm, a: [+m[2] - 1, colNum(m[1])], b: m[3] ? [+m[4] - 1, colNum(m[3])] : null }); i += m[0].length; continue; }
    let m;
    if ((m = /^\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?(?![A-Za-z0-9(])/.exec(s.slice(i)))) { t.push({ t: 'r', sheet: null, a: [+m[2] - 1, colNum(m[1])], b: m[3] ? [+m[4] - 1, colNum(m[3])] : null }); i += m[0].length; continue; }
    if ((m = /^\d+\.?\d*(?:[eE][-+]?\d+)?/.exec(s.slice(i)))) { t.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
    if ((m = /^[A-Z][A-Z0-9.]*(?=\()/.exec(s.slice(i)))) { t.push({ t: 'f', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^(<>|<=|>=|[-+*\/^&=<>(),])/.exec(s.slice(i)))) { t.push({ t: 'o', v: m[0] }); i += m[0].length; continue; }
    throw new Error('token ' + s.slice(i, i + 12)); } return t; }
  const isNum = x => typeof x === 'number';
  function evalF(sn, f) { const T = tokenize(f); let p = 0; const peek = () => T[p], eat = () => T[p++];
    const rng = (tk) => { const sh = tk.sheet || sn; if (!tk.b) return getCell(sh, tk.a[0], tk.a[1]); const out = []; for (let r = tk.a[0]; r <= tk.b[0]; r++) for (let c = tk.a[1]; c <= tk.b[1]; c++) out.push(getCell(sh, r, c)); return { range: out }; };
    const num1 = x => { if (x && x.range) throw new Error('range'); if (x === undefined || x === '') return 0; if (isNum(x)) return x; throw new Error('#VALUE'); };
    const cmp = (a, b) => { const A = a === undefined ? (isNum(b) ? 0 : '') : a, B = b === undefined ? (isNum(a) ? 0 : '') : b; if (isNum(A) && isNum(B)) return A - B; if (isNum(A)) return -1; if (isNum(B)) return 1; return String(A).toLowerCase() < String(B).toLowerCase() ? -1 : String(A).toLowerCase() > String(B).toLowerCase() ? 1 : 0; };
    function textFmt(x, fmt) { const d = fmt === '0' ? 0 : fmt.length - 2; if (!isNum(x)) return String(x); const neg = x < 0, a = Math.abs(x), r = Number(Math.round(Number(a + 'e' + d)) + 'e-' + d); const s = r.toFixed(d); return (neg && +s !== 0 ? '-' : '') + s; }
    function expr() { return cmpE(); }
    function cmpE() { let l = cat(); while (peek() && peek().t === 'o' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().v)) { const op = eat().v, r = cat(), c = cmp(l, r); l = op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0; } return l; }
    function cat() { let l = add(); while (peek() && peek().t === 'o' && peek().v === '&') { eat(); const r = add(); l = (l === undefined ? '' : String(l)) + (r === undefined ? '' : String(r)); } return l; }
    function add() { let l = mul(); while (peek() && peek().t === 'o' && (peek().v === '+' || peek().v === '-')) { const op = eat().v, r = mul(); l = op === '+' ? num1(l) + num1(r) : num1(l) - num1(r); } return l; }
    function mul() { let l = unary(); while (peek() && peek().t === 'o' && (peek().v === '*' || peek().v === '/')) { const op = eat().v, r = unary(); l = op === '*' ? num1(l) * num1(r) : num1(l) / num1(r); } return l; }
    function unary() { if (peek() && peek().t === 'o' && peek().v === '-') { eat(); return -num1(unary()); } return prim(); }
    function prim() { const tk = eat(); if (!tk) throw new Error('eof');
      if (tk.t === 'n') return tk.v; if (tk.t === 's') return tk.v; if (tk.t === 'r') return rng(tk);
      if (tk.t === 'o' && tk.v === '(') { const v = expr(); eat(); return v; }
      if (tk.t === 'f') { eat(); const args = []; if (!(peek().t === 'o' && peek().v === ')')) { for (;;) { args.push(argLazy()); if (peek().t === 'o' && peek().v === ',') { eat(); continue; } break; } } eat(); return call(tk.v, args); }
      throw new Error('prim ' + JSON.stringify(tk)); }
    // arguments are evaluated at once (IF's branches too — they never error in what we write), except that IF keeps the unused branch from throwing
    function argLazy() { const save = p; try { return { v: expr() }; } catch (e) { p = save; let depth = 0; while (p < T.length) { const x = T[p]; if (x.t === 'o' && x.v === '(') depth++; if (x.t === 'o' && x.v === ')') { if (depth === 0) break; depth--; } if (x.t === 'o' && x.v === ',' && depth === 0) break; p++; } return { err: e }; } }
    const val = a => { if (a.err) throw a.err; return a.v; };
    const flat = args => { const o = []; args.forEach(a => { const v = val(a); if (v && v.range) o.push(...v.range); else o.push(v); }); return o; };
    function call(nm, args) { switch (nm) {
      case 'IF': { const c = val(args[0]); const pick = (c === true || (isNum(c) && c !== 0)) ? args[1] : args[2]; return pick ? val(pick) : false; }
      case 'IFERROR': { try { return val(args[0]); } catch (e) { return val(args[1]); } }
      case 'COUNT': return flat(args).filter(isNum).length;
      case 'AVERAGE': { const a = flat(args).filter(isNum); if (!a.length) throw new Error('#DIV/0'); return a.reduce((x, y) => x + y, 0) / a.length; }
      case 'STDEVP': case 'STDEV': { const a = flat(args).filter(isNum), n = a.length; if (nm === 'STDEV' ? n < 2 : n < 1) throw new Error('#DIV/0'); const m = a.reduce((x, y) => x + y, 0) / n, ss = a.reduce((x, y) => x + (y - m) * (y - m), 0); return Math.sqrt(ss / (nm === 'STDEV' ? n - 1 : n)); }
      case 'ISNUMBER': return isNum(val(args[0]));
      case 'NOT': return !val(args[0]);
      case 'AND': return args.every(a => { try { return !!val(a); } catch (e) { return false; } });
      case 'OR': return args.some(a => !!val(a));
      case 'LOG10': return Math.log10(num1(val(args[0])));
      case 'LN': return Math.log(num1(val(args[0])));
      case 'TEXT': return textFmt(val(args[0]), val(args[1]));
      default: throw new Error('function ' + nm); } }
    const out = expr(); if (p !== T.length) throw new Error('trailing'); if (out && out.range) return out.range[0]; return out; }
  return { getCell, evalF };
}
function allFormulasMatch(wb, label) {
  const ev = evaluator(wb); let nF = 0; const bad = [];
  wb.sheets.forEach(sh => Object.keys(sh.cells).forEach(k => { const o = sh.cells[k]; if (!o.f) return; nF++; const [r, c] = k.split(',').map(Number); let got; try { got = ev.getCell(sh.name, r, c); } catch (e) { bad.push(sh.name + '!' + RB.colName(c) + (r + 1) + ' threw ' + e.message + '  ' + o.f.slice(0, 90)); return; }
    const want = o.v; const g = got === undefined ? '' : got;
    if (typeof want === 'number') { if (!near(g, want, 1e-9)) bad.push(sh.name + '!' + RB.colName(c) + (r + 1) + ' = ' + g + ', written ' + want); } else if (String(g) !== String(want === undefined ? '' : want)) bad.push(sh.name + '!' + RB.colName(c) + (r + 1) + ' = "' + g + '", written "' + want + '"'); }));
  check(label + ': ' + nF + ' formulas all equal the values written beside them', nF > 0 && !bad.length, bad.slice(0, 6));
  return nF;
}

/* ───────── a synthetic page (no real compound names) ───────── */
function samplePage(sd) {
  const p = RB.blank('degradation', 'Trivalent degraders, 6 h'); p.stats.sd = sd || 'pop';
  p.conditions = [{ k: 'Cell line', v: 'HEK293 TGT-HiBiT' }, { k: 'Incubation time', v: '6 h' }];
  p.groups[0].name = 'TGT1-HiBiT'; const g1 = p.groups[0], g2 = RB.addGroup(p, 'TGT2-HiBiT');
  const [pot, eff] = p.measures; const A = RB.addCompound(p, 'CPD-A'), B = RB.addCompound(p, 'CPD-B'), C = RB.addCompound(p, 'CPD-C'), D = RB.addCompound(p, 'CPD-D');
  const add = (c, g, code, a, b, o) => { const e = RB.addEntry(p, c.id, g.id, code); e.v[pot.id] = a; e.v[eff.id] = b; Object.assign(e, o || {}); return e; };
  add(A, g1, 'HB1', 6.6, 98); add(A, g1, 'HB2', 11, 94); add(A, g1, 'HB3', 7.8, 97); add(A, g1, 'HB4', 2.7, 99); add(A, g2, 'HB1', 10.4, 92); add(A, g2, 'HB2', 15.5, 96);
  add(B, g1, 'HB1', 0.52, 88); add(B, g1, 'HB2', 0.61, 91); add(B, g1, 'HB3', 0.3, 90, { ex: 1, note: 'poor fit' });
  add(C, g1, 'HB1', '>10000', null); add(C, g1, 'HB2', 'n.d.', null); add(C, g2, 'HB5', 40, 55);
  add(D, g1, 'HB1', 123.456, 87.5);   // one replicate only
  p.table.share = [B.id, A.id]; B.alias = 'Probe B';
  return RB.norm(p);
}

/* ───────── R1 statistics ───────── */
{
  const v = [6.6, 11, 7.8, 2.7], n = 4, m = v.reduce((a, b) => a + b) / n, ss = v.reduce((a, b) => a + (b - m) ** 2, 0);
  const sp = RB.stat(v, { sd: 'pop' }), ss2 = RB.stat(v, { sd: 'sample' });
  check('R1 mean', near(sp.mean, m)); check('R1 population SD', near(sp.sd, Math.sqrt(ss / n))); check('R1 sample SD', near(ss2.sd, Math.sqrt(ss / (n - 1))));
  check('R1 SEM uses the sample SD', near(sp.sem, Math.sqrt(ss / (n - 1)) / 2)); check('R1 95 % interval, t(3) = 3.182', near(sp.ci[1] - sp.ci[0], 2 * 3.182 * sp.sem, 1e-6));
  check('R1 geometric mean', near(sp.geo, Math.pow(10, v.reduce((a, b) => a + Math.log10(b), 0) / n)));
  check('R1 one value: a mean, no spread', RB.stat([5]).mean === 5 && RB.stat([5]).sd === null && RB.stat([5]).sem === null);
  check('R1 nothing: no mean', RB.stat([]).mean === null && RB.stat([null, '', '>5']).mean === null);
  const px = RB.pStat([10, 100], 'nM', { sd: 'pop' }); check('R1 pX50 from the mean = −log10(mean·1e-9)', near(px.fromMean, -Math.log10(55e-9)));
  check('R1 pX50 SD from the mean = SD/(mean·ln10) (the sheets)', near(px.sdFrom, 45 / (55 * Math.LN10)));
  check('R1 pX50 as the mean of each replicate\'s own pX', near(px.mean, (-Math.log10(10e-9) - Math.log10(100e-9)) / 2));
  check('R1 half away from zero: 1.005 → 1.01, 0.125 → 0.13, −0.004 → 0.00', RB.fix(1.005, 2) === '1.01' && RB.fix(0.125, 2) === '0.13' && RB.fix(-0.004, 2) === '0.00');
  const pot = { kind: 'potency', dec: 'auto' }, eff = { kind: 'effect', dec: 'auto' }, rat = { kind: 'ratio', dec: 'auto' };
  check('R1 potency: one decimal, two below 1 or with a spread below 0.1', RB.pm({ n: 3, mean: 12.34, sd: 3.21 }, pot) === '12.3 ± 3.2' && RB.pm({ n: 3, mean: 0.52, sd: 0.04 }, pot) === '0.52 ± 0.04' && RB.pm({ n: 3, mean: 5.2, sd: 0.04 }, pot) === '5.20 ± 0.04');
  check('R1 effect whole, ratio two decimals, a fixed setting wins', RB.pm({ n: 3, mean: 97.6, sd: 1.4 }, eff) === '98 ± 1' && RB.pm({ n: 3, mean: 3.587, sd: 0.4 }, rat) === '3.59 ± 0.40' && RB.pm({ n: 3, mean: 3.587, sd: 0.4 }, { kind: 'ratio', dec: 1 }) === '3.6 ± 0.4');
  check('R1 no number is "-", one value is the mean alone', RB.pm({ n: 0, mean: null }, pot) === '-' && RB.pm({ n: 1, mean: 123.456, sd: null }, pot) === '123.5');
  check('R1 qualified values and typed text', RB.parseVal('>10000') === '>10000' && RB.parseVal('≥ 5') === '>5' && RB.parseVal(' 3,5 ') === 3.5 && RB.parseVal('-') === null && RB.parseVal('n.d.') === 'n.d.' && RB.parseVal('') === null);
}

/* ───────── R2 text and exclusions in the summary ───────── */
{
  const p = samplePage(); const S = RB.summary(p), byName = n => S.find(r => r.c.name === n);
  const c = byName('CPD-C').cells[0].ms[0]; check('R2 ">10000" and "n.d." are kept but never averaged (n = 0, "-")', c.st.n === 0 && c.st.N === 2 && c.text === '-');
  const b = byName('CPD-B').cells[0].ms[0]; check('R2 a value left out is not in the mean (n = 2, not 3)', b.st.n === 2 && near(b.st.mean, (0.52 + 0.61) / 2) && byName('CPD-B').cells[0].reps === 3 && byName('CPD-B').cells[0].used === 2);
  check('R2 a compound measured in one group only has nothing in the other', byName('CPD-D').cells[1].ms[0].st.n === 0);
}

/* ───────── R3 / R4 the workbook, its formulas, the file ───────── */
for (const sdm of ['pop', 'sample']) {
  const p = samplePage(sdm), wb = RB.workbook(p, { spare: 1 });
  allFormulasMatch(wb, 'R3 (' + sdm + ' SD)');
  check('R3 the sheets: RAW Data, Summary, Final table, share', wb.sheets.map(s => s.name).join('|') === 'RAW Data|Summary|Final table|Final table (share)', wb.sheets.map(s => s.name));
  const names = x => wb.sheets.find(s => s.name === x);
  const ft = names('Final table'), share = names('Final table (share)');
  const cellsOf = (sh, col) => Object.keys(sh.cells).filter(k => k.split(',')[1] == col).map(k => sh.cells[k].v);
  check('R3 Final table writes "mean ± SD" like the app does', cellsOf(ft, 1).includes(RB.pm(RB.statOf(p, p.compounds[0].id, p.groups[0].id, p.measures[0]), p.measures[0])), cellsOf(ft, 1));
  check('R3 the share sheet keeps the order chosen and the alias', cellsOf(share, 0).filter(x => x && x !== 'Compound').join('|') === 'Probe B|CPD-A', cellsOf(share, 0));
  const used = Object.values(wb.sheets[0].cells).filter(o => o.f).map(o => o.f).join(' ');
  check('R3 only functions every Excel and LibreOffice have (no FILTER, no dynamic arrays)', !/FILTER|XLOOKUP|LET\(|_xlfn/.test(wb.sheets.map(s => Object.values(s.cells).map(o => o.f || '').join(' ')).join(' ')) && /STDEV/.test(used));
  if (sdm === 'pop') {
    const bytes = RB.xlsx(wb); const x = XLSX.read(bytes, { type: 'array', cellFormula: true, cellStyles: true });
    check('R4 the file opens and has the four sheets', x.SheetNames.join('|') === 'RAW Data|Summary|Final table|Final table (share)', x.SheetNames);
    const raw = x.Sheets['RAW Data'], f = Object.keys(raw).filter(k => raw[k] && raw[k].f).length;
    check('R4 the formulas are in the file', f > 10, f); check('R4 merged group headers, widths and the frozen pane survive', (raw['!merges'] || []).length >= 2 && (raw['!cols'] || []).length > 5);
    check('R4 a zip with the central directory (PK signatures) and a CRC for each file', bytes[0] === 0x50 && bytes[1] === 0x4b && Buffer.from(bytes).includes(Buffer.from([0x50, 0x4b, 0x05, 0x06])));
    // read it back: the cached values are what a person sees
    const sheets = x.SheetNames.map(nm => ({ name: nm, aoa: XLSX.utils.sheet_to_json(x.Sheets[nm], { header: 1, defval: null, raw: true }) }));
    const q = RB.fromWorkbook(sheets);
    check('R4 reading the file back finds the page: title, conditions, measures, groups', q && q.title === p.title && q.conditions.length === 2 && q.conditions[0].k === 'Cell line' && q.measures.map(m => m.label + m.unit).join() === 'DC50nM,Dmax%' && q.groups.map(g => g.name).join() === 'TGT1-HiBiT,TGT2-HiBiT', q && { t: q.title, c: q.conditions, m: q.measures, g: q.groups });
    const sig = pg => RB.summary(pg).map(r => r.c.name + ':' + r.cells.map(c => c.ms.map(m => m.text).join('/')).join('|')).sort().join(';');
    check('R4 …and the same compounds, replicates and numbers', q && sig(q) === sig(p), q && [sig(q), sig(p)]);
    check('R4 …with the replicate left out still left out, and its note', q && q.entries.filter(e => e.ex).length === 1 && q.entries.find(e => e.ex).note.indexOf('poor fit') === 0, q && q.entries.filter(e => e.ex));
    check('R4 …and the text values (">10000", "n.d.") back as text', q && q.entries.some(e => Object.values(e.v).includes('>10000')) && q.entries.some(e => Object.values(e.v).includes('n.d.')));
    check('R4 …and the compounds chosen for the share table, with their alias', q && q.table.share.length === 2 && RB.compoundOf(q, q.table.share[0]).alias === 'Probe B', q && q.table);
  }
}

/* ───────── R5 the template ───────── */
{
  const p = samplePage(); const wb = RB.workbook(p, { template: true, spareCompounds: 4, spare: 3 });
  const raw = wb.sheets[0]; const fcount = Object.values(raw.cells).filter(o => o.f).length;
  check('R5 a template has no values, no compound, and the formulas of four blocks', fcount > 20 && !Object.values(raw.cells).some(o => typeof o.v === 'number' && !o.f), fcount);
  allFormulasMatch(wb, 'R5 blank template');
  // type numbers into the first block of the template, evaluate: the means follow
  const ev0 = wb.blocks[0]; const g = wb.gcol[0]; raw.cells[ev0.r0 + ',1'] = { v: 'CPD-X', s: 'name' };
  [10, 20, 30].forEach((x, i) => { raw.cells[(ev0.r0 + i) + ',' + g.v[0]] = { v: x, s: 'cell' }; });
  const ev = evaluator(wb); const mean = ev.getCell('RAW Data', ev0.r0, g.mean[0]), sdv = ev.getCell('RAW Data', ev0.r0, g.sd[0]), sm = ev.getCell('Summary', 3, 0), ft = ev.getCell('Final table', 3, 1);
  check('R5 typing 10, 20, 30 in the template gives mean 20, SD 8.16 (population), the compound in Summary, "20.0 ± 8.2" in Final table', near(mean, 20) && near(sdv, Math.sqrt(200 / 3)) && sm === 'CPD-X' && ft === '20.0 ± 8.2', [mean, sdv, sm, ft]);
  check('R5 the template file is a valid zip with sheets', XLSX.read(RB.xlsx(wb), { type: 'array' }).SheetNames.length === 3);
}

/* ───────── R6 following the analyses ───────── */
{
  const mkSet = (id, assayId, rows, extra) => Object.assign({ id, assayId, assay: 'hibit', potencyUnit: 'nM', rows }, extra || {});
  const row = (compound, potency, effect, o) => Object.assign({ compound, target: '', potency, effect, hill: 1, r2: 0.99 }, o || {});
  const look = { sets: [{ expId: 'e1', code: 'EXP1', set: mkSet('s1', 'HB20261201', [row('CPD-A', 6.6, 98), row('CPD-B', null, 12, { nd: true }), row('CPD-C', 40, 50, { bound: true }), row('CPD-E', 5, 90, { target: 'TGT2-HiBiT' })]) }, { expId: 'e2', code: 'EXP2', set: mkSet('s2', 'CTG20261202', [row('CPD-A', 100, 80)], { assay: 'viability' }) }] };
  const p = RB.blank('degradation', 'follow'); p.groups[0].name = 'TGT1-HiBiT'; const n = RB.addSet(p, look.sets[0], p.groups[0].id);
  check('R6 a set brings its compounds (4), makes the group a row names, and files each under the code', n === 4 && p.compounds.length === 4 && p.groups.length === 2 && p.entries.every(e => e.code === 'HB20261201' && e.expId === 'e1'));
  const v = (name, mi) => { const c = RB.findCompound(p, name); return p.entries.find(e => e.c === c.id).v[p.measures[mi].id]; };
  check('R6 a potency with no curve is "n.d.", a bound is ">40", an effect is the number', v('CPD-B', 0) === 'n.d.' && v('CPD-C', 0) === '>40' && v('CPD-A', 1) === 98);
  check('R6 sending the same set again adds nothing', RB.addSet(p, look.sets[0], p.groups[0].id) === 0 && p.entries.length === 4);
  look.sets[0].set.rows[0].potency = 7.1; look.sets[0].set.rows[0].excluded = true;   // an update in Labbook: refitted, and then left out
  let r = RB.refresh(p, look); check('R6 an updated analysis moves the followed value (6.6 → 7.1) and says so', v('CPD-A', 0) === 7.1 && r.changed.some(c => c.from === 6.6 && c.to === 7.1), r.changed.length);
  check('R6 a row excluded in the analysis is left out of the page\'s statistics', p.entries.find(e => e.src.c === 'CPD-A').exSrc === true);
  const ea = p.entries.find(e => e.src.c === 'CPD-A'); RB.setValue(p, ea, p.measures[0].id, '8.8'); look.sets[0].set.rows[0].potency = 9.9; RB.refresh(p, look);
  check('R6 a value typed over a followed one stays; the others keep following', ea.v[p.measures[0].id] === 8.8 && ea.ov[p.measures[0].id] === 1);
  RB.refresh(p, { sets: [] }); check('R6 an analysis that is gone leaves the last values and is reported', v('CPD-B', 0) === 'n.d.' && RB.refresh(p, { sets: [] }).lost.length === 4);
  RB.unlink(ea); check('R6 unlink makes a value the page\'s own', !ea.src);
  const p2 = RB.blank('viability', 'rules'); p2.follow = { assays: [], prefix: 'CTG, HB' }; check('R6 a code prefix suggests the sets that start with it (both), none for an empty rule', RB.suggest(p2, look).length === 2 && RB.suggest(RB.blank('viability', 'x'), look).length === 0);
  p2.follow = { assays: ['viability'], prefix: '' }; check('R6 an assay kind suggests only that kind', RB.suggest(p2, look).length === 1 && RB.suggest(p2, look)[0].set.id === 's2');
  const p3 = RB.blank('viability', 'unit'); p3.measures[0].unit = 'µM'; RB.addSet(p3, look.sets[1], p3.groups[0].id); check('R6 a potency in nM is written in the measure\'s unit (100 nM = 0.1 µM)', near(p3.entries[0].v[p3.measures[0].id], 0.1));
}

/* ───────── R7 the lab's own workbooks, when they are here ───────── */
{
  const dir = path.join(ROOT, 'Ejemplos excel de resultados');
  if (!fs.existsSync(dir)) console.log('  (R7 skipped: no "Ejemplos excel de resultados" folder here)');
  else for (const file of fs.readdirSync(dir).filter(f => /\.xlsx$/.test(f) && !f.startsWith('~$'))) {
    const x = XLSX.read(fs.readFileSync(path.join(dir, file)), { type: 'buffer' }), sheets = x.SheetNames.map(nm => ({ name: nm, aoa: XLSX.utils.sheet_to_json(x.Sheets[nm], { header: 1, defval: null, raw: true }) }));
    const q = RB.fromWorkbook(sheets); check('R7 ' + file + ': read as a page', !!q && q.compounds.length > 2 && q.entries.length > 5, q && { c: q.compounds.length, e: q.entries.length });
    if (!q) continue;
    console.log('    ' + file + ': ' + q.compounds.length + ' compounds · ' + q.groups.length + ' groups (' + q.groups.map(g => g.name).join(', ') + ') · ' + q.entries.length + ' replicates · ' + q.measures.map(m => m.label + ' ' + m.unit).join(' / ') + ' · type ' + q.type);
    // his Final table, cached: for each group named in its header row, the text of each compound's cells against ours (his SD is the population SD).
    // A single value is written by us as the mean alone ("826.0"), by the sheet as "826.0 ± 0.0": the same number.
    const ft = x.SheetNames.filter(n => /^final table$/i.test(n))[0]; if (!ft) continue; const A = XLSX.utils.sheet_to_json(x.Sheets[ft], { header: 1, defval: null, raw: true });
    const gOf = c => typeof c === 'string' && c.trim() && q.groups.find(g => g.name === c.trim() || g.name.indexOf(c.trim() + ' ') === 0); const hdrRow = A.findIndex(r => r && r.some(gOf)); if (hdrRow < 0) { check('R7 ' + file + ': Final table groups found', false); continue; }
    const gcols = []; (A[hdrRow] || []).forEach((c, ci) => { const g = gOf(c); if (g && !gcols.some(o => o.g === g)) gcols.push({ g, col: ci }); });
    const S = RB.summary(q), byName = {}; S.forEach(r => byName[r.c.name] = r); let cmpd = 0, same = 0; const diffs = [];
    A.forEach((row, ri) => { if (ri <= hdrRow + 1) return; const nm = row && typeof row[0] === 'string' ? row[0].trim() : ''; const r = byName[nm]; if (!r) return;
      gcols.forEach(gc => { const gi = q.groups.indexOf(gc.g); q.measures.forEach((m, mi) => { const theirs = row[gc.col + mi]; if (typeof theirs !== 'string' || /^- ± -$/.test(theirs)) return; const mine = r.cells[gi].ms[mi].text; if (mine === '-') return; cmpd++;
        const th = theirs.replace(/ ± -$/, '').replace(/ ± 0(\.0+)?$/, ''); if (mine === theirs || mine === th) same++; else if (diffs.length < 8) diffs.push(nm + ' [' + gc.g.name + ' ' + m.label + '] mine "' + mine + '" his "' + theirs + '"'); }); }); });
    console.log('      Final table texts equal: ' + same + ' of ' + cmpd);
    check('R7 ' + file + ': ' + same + ' of ' + cmpd + ' mean ± SD texts of his Final table are the same as ours', cmpd > 0 && same / cmpd >= 0.95, diffs);
  }
}

/* ───────── R8 merging a file, pasting ───────── */
{
  const p = samplePage(), before = p.entries.length, q = RB.blank('degradation', 'file'); q.measures[0].label = 'DC50'; q.measures[1].label = 'Dmax'; q.groups[0].name = 'TGT1-HiBiT';
  const A = RB.addCompound(q, 'cpd-a'), Z = RB.addCompound(q, 'CPD-Z'); const add = (c, code, a, b) => { const e = RB.addEntry(q, c.id, q.groups[0].id, code); e.v[q.measures[0].id] = a; e.v[q.measures[1].id] = b; };
  add(A, 'HB1', 6.6, 98); add(A, 'HB2', 12, 94); add(A, 'HB9', 3.3, 99); add(Z, 'HB1', 1, 2);
  const res = RB.mergeInto(p, q);
  check('R8 a new replicate and a new compound are added at once (2), the equal one is left (1)', res.added === 2 && p.entries.length === before + 2 && res.same === 1 && res.newCompounds === 1, res);
  check('R8 a value that differs (HB2: 11 → 12) is offered, not applied', res.changed.length === 1 && res.changed[0].from === 11 && res.changed[0].to === 12 && p.entries.find(e => e.code === 'HB2' && e.c === p.compounds[0].id && e.g === p.groups[0].id).v[p.measures[0].id] === 11);
  RB.applyChanges(p, res.changed); check('R8 …and written when the person keeps it', p.entries.find(e => e.code === 'HB2' && e.c === p.compounds[0].id && e.g === p.groups[0].id).v[p.measures[0].id] === 12);
  const L = RB.parsePaste('Compound\tAssay\tDC50\tDmax\nCPD-A\tHB7\t5.5\t97\nCPD-B\tHB7\t>1000\t\n\nCPD-C\t3\t80', 2);
  check('R8 pasted lines: compound, code, one value per measure; a qualified value kept; a header and blank lines skipped', L.length === 3 && L[0].code === 'HB7' && L[0].vals[0] === 5.5 && L[1].vals[0] === '>1000' && L[1].vals[1] === null, L);
  check('R8 a line with no code (compound, value, value) is read too', L[2].code === '' && L[2].vals[0] === 3 && L[2].vals[1] === 80, L[2]);
}

/* ───────── R9 what the plot reads ───────── */
{
  const p = samplePage(), idx = RB.indexOf(p);
  const same = p.compounds.every(c => p.groups.every(g => JSON.stringify(RB.cell(p, c.id, g.id, idx).map(e => e.id)) === JSON.stringify(RB.cell(p, c.id, g.id).map(e => e.id))));
  check('R9 the entry index returns the same cells as filtering the entries', same);
  const [pot, eff] = p.measures;
  check('R9 a measure has no goal until one is set (nothing is invented)', !pot.goal && RB.meets(pot, 5) === null);
  pot.goal = { op: '<', v: 10 }; eff.goal = { op: '>', v: 90 };
  check('R9 a goal says whether a value reaches it (≤ for potency, ≥ for effect)', RB.meets(pot, 5) === true && RB.meets(pot, 20) === false && RB.meets(eff, 95) === true && RB.meets(eff, 50) === false && RB.meets(pot, null) === null);
  const bad = RB.norm(JSON.parse(JSON.stringify(Object.assign({}, p, { measures: p.measures.map(m => Object.assign({}, m, { goal: { op: '=', v: 'x' } })) }))));
  check('R9 a goal that is not ≤ or ≥ with a number is dropped when a page is read', bad.measures.every(m => !m.goal));
  const keep = RB.norm(JSON.parse(JSON.stringify(p)));
  check('R9 a good goal survives reading a page back', keep.measures[0].goal && keep.measures[0].goal.op === '<' && keep.measures[0].goal.v === 10 && keep.measures[1].goal.op === '>');
  const F = RB.fieldMap(p), ids = Object.keys(F);
  check('R9 every measure offers its mean and SD, in every group and for the point\'s own group; a potency in nM offers pX50', ['mean:' + pot.id, 'sd:' + pot.id, 'px:' + pot.id, 'mean:' + pot.id + '|0', 'mean:' + pot.id + '|1', 'px:' + pot.id + '|1', 'mean:' + eff.id, 'n', 'group', 'series', 'goal'].every(k => ids.includes(k)) && !ids.includes('px:' + eff.id), ids);
  check('R9 the goal category exists only when a goal is set', !Object.keys(RB.fieldMap(RB.norm(samplePage()))).includes('goal'));
  const S = RB.summary(p), spec = { x: 'mean:' + pot.id, y: 'mean:' + eff.id, color: 'group', size: '', err: true };
  const D = RB.points(p, S, spec), withBoth = S.reduce((n, r) => n + r.cells.filter(c => c.reps > 0 && c.ms[0].st.mean != null && c.ms[1].st.mean != null).length, 0);
  check('R9 one point per compound and group that has both values (' + withBoth + ')', D.pts.length === withBoth && !D.pinned, D.pts.length);
  check('R9 a compound with a typed ">10000" and no number has no point', !D.pts.some(q => q.name === 'CPD-C' && q.gi === 0));
  check('R9 error bars are the SD of each point (population by default)', D.pts.every(q => q.xs == null || q.xs >= 0) && D.pts.some(q => q.xs != null && q.xs > 0));
  const P2 = RB.points(p, S, { x: 'mean:' + pot.id + '|0', y: 'mean:' + pot.id + '|1' });
  const both = S.filter(r => r.cells[0].ms[0].st.mean != null && r.cells[1].ms[0].st.mean != null).length;
  check('R9 an axis that names a group gives one point per compound (selectivity), ' + both + ' here', P2.pinned && P2.pts.length === both && P2.pts.every(q => q.gi == null), [P2.pts.length, both]);
  check('R9 the series of a name is its leading letters', RB.seriesOf('RP015') === 'RP' && RB.seriesOf('DML-1238') === 'DML' && RB.seriesOf('123') === '123');
  const c = S.find(r => r.c.name === 'CPD-C').cells[0].ms[0];
  check('R9 a typed ">10000" is kept beside the summary, never averaged', c.q === '>10000' && c.st.mean == null, c);
}

console.log(findings.length ? '\n' + findings.length + ' finding(s)\n' + findings.join('\n') : '\nRBKit invariants: ' + passed + ' checks passed');
process.exit(findings.length ? 1 : 0);
