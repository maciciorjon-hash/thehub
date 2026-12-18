// RBKit — the engine behind Results (apps/results): a results page keeps, for each compound, the value of every assay that measured it,
// with its replicates, means, spread and the experiment each value came from. Nothing here touches the page: it is data in, data out,
// so Node can test it (tools/rbkit_invariants.mjs) the same way the app runs it.
//
//   page = { id, title, type, conditions:[{k,v}], groups:[{id,name}], measures:[{id,label,unit,kind,dec,src}],
//            compounds:[{id,name,alias}], entries:[{id,c,g,code,expId,v:{measureId:number|string|null},note,ex,src,ov}],
//            stats:{sd:'pop'|'sample'}, table:{share:[compoundId], combine:true}, follow:{assays:[],prefix:''} }
//
// A value is a number, or a qualified text (">10000", "<0.1", "n.d."): text is kept and shown, and left out of every mean (as AVERAGE does in
// the lab's own sheets). `ex` = left out of the statistics; `src` = the analysis the value follows ({e: experiment id, s: set id, c, t, p}); `ov` = the
// measures whose typed value overrides the analysis. kind: potency (nM…, gets a pX50) | effect (%) | ratio (fold change) | plain.
//
// Workbooks: fromWorkbook() reads the lab's RAW Data layout back into a page; workbook() writes RAW Data · Summary · Final table (· share) with live
// formulas and their values, and xlsx() zips it, styled, with no library. Edit this file only; the copies in the app say so.
var RBKit = (function () {
  'use strict';
  var _n = 0;
  function uid(p) { return (p || 'r') + Date.now().toString(36) + (++_n).toString(36) + Math.random().toString(36).slice(2, 5); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ───────── assay types: what each one measures, so a new page starts with the right columns ───────── */
  var TYPES = {
    degradation: { label: 'Degradation', group: 'Target', measures: [{ label: 'DC50', unit: 'nM', kind: 'potency', src: 'potency' }, { label: 'Dmax', unit: '%', kind: 'effect', src: 'effect' }], hint: 'HiBiT, Western, proteomics' },
    viability: { label: 'Cell viability', group: 'Cell line', measures: [{ label: 'EC50', unit: 'nM', kind: 'potency', src: 'potency' }, { label: 'Span', unit: '%', kind: 'effect', src: 'effect' }], hint: 'CellTiter-Glo, resazurin' },
    biosensor: { label: 'NanoBRET biosensor', group: 'Biosensor', measures: [{ label: 'EC50', unit: 'nM', kind: 'potency', src: 'potency' }, { label: 'Fold change', unit: '', kind: 'ratio', src: 'effect' }], hint: 'proximity / conformation sensors' },
    binding: { label: 'Binding / displacement', group: 'Target', measures: [{ label: 'IC50', unit: 'nM', kind: 'potency', src: 'potency' }, { label: 'Ki', unit: 'nM', kind: 'potency', src: 'ki' }], hint: 'NanoBRET TE, TR-FRET, FP, SPR' },
    ternary: { label: 'Ternary complex', group: 'Pair', measures: [{ label: 'EC50', unit: 'nM', kind: 'potency', src: 'potency' }, { label: 'Max signal', unit: '', kind: 'plain', src: 'effect' }], hint: 'AlphaLISA, NanoBRET pairs' },
    custom: { label: 'Custom', group: 'Group', measures: [{ label: 'Value', unit: '', kind: 'plain', src: 'potency' }], hint: 'name the measures yourself' }
  };
  var UNIT_F = { M: 1, mM: 1e-3, 'µM': 1e-6, uM: 1e-6, nM: 1e-9, pM: 1e-12 };
  function unitF(u) { return UNIT_F[u] || null; }
  function kindOfUnit(u) { return UNIT_F[u] ? 'potency' : (u === '%' ? 'effect' : 'plain'); }

  // A measure may carry a target: { op: '<' | '>', v } — a potency at or below 50 nM, an effect at or above 80 %. It colours values and draws the zone in a plot; nothing is invented, the person sets it.
  function cleanGoal(g) { if (!g || (g.op !== '<' && g.op !== '>')) return null; var v = typeof g.v === 'number' ? g.v : parseFloat(String(g.v).replace(',', '.')); return isFinite(v) ? { op: g.op, v: v } : null; }
  function meets(m, x) { var g = m && m.goal; if (!g || x == null || !isFinite(x)) return null; return g.op === '<' ? x <= g.v : x >= g.v; }

  function blank(type, title) {
    var T = TYPES[type] || TYPES.custom, p = {
      id: uid('rp'), title: title || '', type: TYPES[type] ? type : 'custom', conditions: [], groups: [{ id: uid('g'), name: '' }],
      measures: T.measures.map(function (m) { return { id: uid('m'), label: m.label, unit: m.unit, kind: m.kind, dec: 'auto', src: m.src }; }),
      compounds: [], entries: [], stats: { sd: 'pop' }, table: { share: [], combine: true }, follow: { assays: [], prefix: '' }, created: Date.now(), updated: Date.now()
    };
    return p;
  }
  function norm(p) {
    p = p || {}; p.id = p.id || uid('rp'); p.title = String(p.title || ''); p.type = TYPES[p.type] ? p.type : 'custom';
    ['conditions', 'groups', 'measures', 'compounds', 'entries'].forEach(function (k) { if (!Array.isArray(p[k])) p[k] = []; });
    if (!p.groups.length) p.groups.push({ id: uid('g'), name: '' });
    p.groups.forEach(function (g) { g.id = g.id || uid('g'); g.name = String(g.name || ''); });
    p.measures.forEach(function (m) { m.id = m.id || uid('m'); m.label = String(m.label || ''); if (p.type === 'viability' && m.label === 'IC50') m.label = 'EC50'; m.unit = String(m.unit || ''); m.kind = m.kind || kindOfUnit(m.unit); if (m.dec == null) m.dec = 'auto'; m.goal = cleanGoal(m.goal); });
    p.compounds.forEach(function (c) { c.id = c.id || uid('c'); c.name = String(c.name || ''); c.alias = String(c.alias || ''); });
    p.entries.forEach(function (e) { e.id = e.id || uid('e'); e.v = e.v || {}; e.code = String(e.code || ''); e.note = String(e.note || ''); });
    p.stats = p.stats || {}; if (p.stats.sd !== 'sample') p.stats.sd = 'pop';
    p.table = p.table || {}; if (!Array.isArray(p.table.share)) p.table.share = []; if (p.table.combine == null) p.table.combine = true;
    p.follow = p.follow || {}; if (!Array.isArray(p.follow.assays)) p.follow.assays = []; p.follow.prefix = String(p.follow.prefix || '');
    return p;
  }

  /* ───────── values ───────── */
  // The number in a value, or null (">10000", "n.d.", "-" and empty are not numbers).
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    var s = v.trim().replace(/,/g, '.'); if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null; var x = +s; return isFinite(x) ? x : null;
  }
  // What a person typed → what is kept: a number, a qualified text, or null for nothing ("-" is nothing).
  function parseVal(t) {
    if (t == null) return null; if (typeof t === 'number') return isFinite(t) ? t : null;
    var s = String(t).trim(); if (s === '' || s === '-' || s === '–' || s === '—') return null;
    var x = num(s); if (x != null) return x;
    var m = /^([<>≤≥]=?)\s*([-+]?[\d.,]+(?:e[-+]?\d+)?)$/i.exec(s); if (m && num(m[2]) != null) return (m[1].replace('≤', '<').replace('≥', '>')) + String(num(m[2]));
    return s;
  }
  function blankVal(v) { return v == null || v === ''; }
  // Half away from zero on the decimal digits (what Excel's TEXT does), not on the binary float: 1.005 → 1.01.
  function fix(x, d) { if (x == null || !isFinite(x)) return ''; var neg = x < 0, a = Math.abs(x), r = Number(Math.round(Number(a + 'e' + d)) + 'e-' + d); if (!isFinite(r)) r = a; var s = r.toFixed(d); return (neg && +s !== 0 ? '-' : '') + s; }

  /* ───────── statistics ───────── */
  var T975 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042];
  function tCrit(df) { return df < 1 ? null : df <= 30 ? T975[df - 1] : df <= 40 ? 2.021 : df <= 60 ? 2.000 : df <= 120 ? 1.980 : 1.960; }
  function nums(vals) { var o = []; (vals || []).forEach(function (v) { var x = num(v); if (x != null) o.push(x); }); return o; }
  // n numbers → n, mean, sd (the page's rule: population like STDEV.P, or sample like STDEV.S; none below two values), sem, 95 % interval, median, range, geometric mean.
  function stat(vals, o) {
    o = o || {}; var a = nums(vals), n = a.length, N = (vals || []).filter(function (v) { return !blankVal(v); }).length;
    var s = { n: n, N: N, mean: null, sd: null, sdS: null, sem: null, ci: null, median: null, min: null, max: null, geo: null };
    if (!n) return s;
    var sum = 0, i; for (i = 0; i < n; i++) sum += a[i]; s.mean = sum / n;
    var ss = 0; for (i = 0; i < n; i++) ss += (a[i] - s.mean) * (a[i] - s.mean);
    if (n > 1) { s.sdS = Math.sqrt(ss / (n - 1)); s.sd = o.sd === 'sample' ? s.sdS : Math.sqrt(ss / n); s.sem = s.sdS / Math.sqrt(n); var t = tCrit(n - 1); s.ci = [s.mean - t * s.sem, s.mean + t * s.sem]; }
    var b = a.slice().sort(function (x, y) { return x - y; }); s.min = b[0]; s.max = b[n - 1]; s.median = n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2;
    if (b[0] > 0) { var ls = 0; for (i = 0; i < n; i++) ls += Math.log10(a[i]); s.geo = Math.pow(10, ls / n); }
    return s;
  }
  // pX50 two ways: from the mean potency (the lab's sheets: −log10(mean), SD/(mean·ln10)) and as the mean of each replicate's own pX.
  function pStat(vals, unit, o) {
    var f = unitF(unit); if (!f) return null; var st = stat(vals, o); if (st.mean == null || !(st.mean > 0)) return null;
    var out = { fromMean: -Math.log10(st.mean * f), sdFrom: st.sd == null ? null : st.sd / (st.mean * Math.LN10), mean: null, sd: null, n: 0 };
    var ps = stat(nums(vals).filter(function (x) { return x > 0; }).map(function (x) { return -Math.log10(x * f); }), o); out.mean = ps.mean; out.sd = ps.sd; out.n = ps.n; return out;
  }
  // decimals a measure is written with: its own setting, else the lab's rule — a potency to one decimal, two when it is below 1 or its spread is below 0.1; an effect whole; a ratio two.
  function decOf(m, st) {
    if (typeof m.dec === 'number') return m.dec;
    if (m.kind === 'potency') return (st && st.mean != null && (st.mean < 1 || (st.sd != null && st.sd > 0 && st.sd < 0.1))) ? 2 : 1;
    return m.kind === 'effect' ? 0 : 2;
  }
  // "mean ± SD", the mean alone when there is no spread (one value), "-" when there is no number.
  function pm(st, m) { if (!st || st.mean == null) return '-'; var d = decOf(m, st); return st.sd == null ? fix(st.mean, d) : fix(st.mean, d) + ' ± ' + fix(st.sd, d); }

  /* ───────── the page, as the tabs read it ───────── */
  function compoundOf(p, id) { for (var i = 0; i < p.compounds.length; i++) if (p.compounds[i].id === id) return p.compounds[i]; return null; }
  function findCompound(p, name) { var k = String(name || '').trim().toLowerCase(); if (!k) return null; for (var i = 0; i < p.compounds.length; i++) { var c = p.compounds[i]; if (c.name.trim().toLowerCase() === k) return c; } return null; }
  function addCompound(p, name) { var c = findCompound(p, name); if (c) return c; c = { id: uid('c'), name: String(name).trim(), alias: '' }; p.compounds.push(c); return c; }
  function addGroup(p, name) { var k = String(name || '').trim().toLowerCase(); for (var i = 0; i < p.groups.length; i++) if (p.groups[i].name.trim().toLowerCase() === k) return p.groups[i];
    if (p.groups.length === 1 && !p.groups[0].name && !p.entries.some(function (e) { return e.g === p.groups[0].id; })) { p.groups[0].name = String(name).trim(); return p.groups[0]; }
    var g = { id: uid('g'), name: String(name || '').trim() }; p.groups.push(g); return g; }
  // the entries of one compound in one group, in the order they were added
  function cell(p, cid, gid, idx) { if (idx) return idx[cid + '\u0001' + gid] || []; return p.entries.filter(function (e) { return e.c === cid && e.g === gid; }); }
  // every entry under its compound and group, once: a page of a thousand rows is read in one pass, not once per cell
  function indexOf(p) { var m = Object.create(null); p.entries.forEach(function (e) { var k = e.c + '\u0001' + e.g; (m[k] = m[k] || []).push(e); }); return m; }
  function included(e) { return !e.ex && !e.exSrc; }
  function valuesOf(p, cid, gid, mid) { return cell(p, cid, gid).filter(included).map(function (e) { return e.v[mid]; }); }
  function statOf(p, cid, gid, m) { return stat(valuesOf(p, cid, gid, m.id), p.stats); }
  // the whole summary: one row per compound, per group one stat per measure (and pX50 for a potency in a unit)
  function summary(p) {
    var idx = indexOf(p);
    return p.compounds.map(function (c) {
      return { c: c, cells: p.groups.map(function (g) {
        var es = cell(p, c.id, g.id, idx), inc = es.filter(included);
        return { g: g, reps: es.length, used: inc.length, ms: p.measures.map(function (m) {
          var vals = inc.map(function (e) { return e.v[m.id]; }), st = stat(vals, p.stats);
          var q = null; for (var i = 0; i < vals.length; i++) if (!blankVal(vals[i]) && num(vals[i]) == null) { q = String(vals[i]); break; }   // ">10000", "n.d.": shown, never averaged
          return { m: m, st: st, q: q, p: m.kind === 'potency' ? pStat(vals, m.unit, p.stats) : null, text: pm(st, m) };
        }) };
      }) };
    });
  }
  function codesOf(p) { var o = [], seen = {}; p.entries.forEach(function (e) { if (e.code && !seen[e.code]) { seen[e.code] = 1; o.push(e.code); } }); return o; }

  /* ───────── following the analyses ───────── */
  // A set sent from an app to Labbook: { id, assayId, assay, label, potencyUnit, rows:[{compound,target,potency,effect,hill,r2,ki,bound,nd,flag,excluded,plate,curve}] }
  // lookup = { sets:[{expId, code, title, set}] }. A value is read from the row's field the measure names (`src`).
  function rowValue(row, m, set) {
    if (!row) return null; var f = m.src; if (!f) return null;
    var v = row[f]; if (f === 'potency') {
      if (row.nd || v == null) return 'n.d.';
      var x = num(v); if (x == null) return null;
      var fac = unitF(set && set.potencyUnit || 'nM'), want = unitF(m.unit); if (fac && want && fac !== want) x = x * fac / want;
      x = +x.toPrecision(6); return row.bound ? '>' + x : x;
    }
    if (f === 'effect' || f === 'hill' || f === 'r2' || f === 'ki') { if (v == null) return null; var y = num(v); return y == null ? null : +y.toPrecision(6); }
    return v == null ? null : (num(v) != null ? num(v) : String(v));
  }
  function findSet(lookup, src) { var L = (lookup && lookup.sets) || []; for (var i = 0; i < L.length; i++) if (String(L[i].set.id) === String(src.s) && (!src.e || L[i].expId === src.e)) return L[i]; return null; }
  function findRow(item, src) {
    var rows = (item && item.set && item.set.rows) || [], k = function (x) { return [String(x.compound || '').toLowerCase(), String(x.target || '').toLowerCase(), String(x.plate || '').toLowerCase()].join('\u0000'); }, want = [String(src.c || '').toLowerCase(), String(src.t || '').toLowerCase(), String(src.p || '').toLowerCase()].join('\u0000');
    for (var i = 0; i < rows.length; i++) if (k(rows[i]) === want) return rows[i]; return null;
  }
  // Put every followed value back in step with its analysis (an analysis updated in Labbook, a point left out and refitted). Typed overrides stay.
  // Returns what changed: [{entry, measure, from, to}], and entries whose analysis is gone (their last values stay).
  function refresh(p, lookup) {
    var ch = [], lost = [];
    p.entries.forEach(function (e) {
      if (!e.src) return; var item = findSet(lookup, e.src); if (!item) { lost.push(e); return; }
      var row = findRow(item, e.src); if (!row) { lost.push(e); return; }
      if (item.code && e.expId !== item.expId) e.expId = item.expId;
      var code = item.set.assayId || item.code || ''; if (code && !e.code) e.code = code;
      p.measures.forEach(function (m) {
        if (e.ov && e.ov[m.id]) return; var nv = rowValue(row, m, item.set); if (nv == null && e.v[m.id] == null) return;
        if (nv !== e.v[m.id]) { ch.push({ entry: e, measure: m, from: e.v[m.id] == null ? null : e.v[m.id], to: nv }); e.v[m.id] = nv; }
      });
      var rx = !!row.excluded; if (rx !== !!e.exSrc) { e.exSrc = rx; ch.push({ entry: e, measure: null, from: !rx, to: rx }); }
    });
    return { changed: ch, lost: lost };
  }
  // The analyses a page could take that it does not hold yet: those its rules name (assay kinds, a code prefix), as a list the person confirms.
  function suggest(p, lookup) {
    var have = {}; p.entries.forEach(function (e) { if (e.src) have[e.src.s] = 1; });
    var pre = (p.follow.prefix || '').toLowerCase().split(/[,\s]+/).filter(Boolean), kinds = p.follow.assays || [];
    if (!pre.length && !kinds.length) return [];
    return ((lookup && lookup.sets) || []).filter(function (it) {
      if (have[it.set.id]) return false; var code = String(it.set.assayId || it.code || '').toLowerCase();
      return (pre.length && pre.some(function (x) { return code.indexOf(x) === 0; })) || (kinds.length && kinds.indexOf(it.set.assay) >= 0);
    });
  }
  // Take every compound of an analysis into the page. `into` = the group (id) for rows that name no target; a row's own target picks (or makes) its group.
  function addSet(p, item, into) {
    var set = item.set, added = 0, code = set.assayId || item.code || '';
    (set.rows || []).forEach(function (r) {
      if (!r || !r.compound) return; var c = addCompound(p, r.compound), gid = into;
      if (r.target && String(r.target).trim()) gid = addGroup(p, r.target).id; else if (!gid) gid = p.groups[0].id;
      var dup = p.entries.some(function (e) { return e.src && String(e.src.s) === String(set.id) && e.src.c === r.compound && (e.src.t || '') === (r.target || '') && (e.src.p || '') === (r.plate || ''); }); if (dup) return;
      var ent = { id: uid('e'), c: c.id, g: gid, code: code, expId: item.expId, v: {}, note: '', ex: 0, src: { e: item.expId, s: set.id, c: r.compound, t: r.target || '', p: r.plate || '' }, ov: {} };
      p.measures.forEach(function (m) { ent.v[m.id] = rowValue(r, m, set); });
      ent.exSrc = !!r.excluded; p.entries.push(ent); added++;
    });
    return added;
  }
  function addEntry(p, cid, gid, code) { var e = { id: uid('e'), c: cid, g: gid, code: code || '', expId: null, v: {}, note: '', ex: 0, src: null, ov: {} }; p.entries.push(e); return e; }
  // a followed value that is typed over: it keeps the typed value and stops following that measure
  function setValue(p, e, mid, v) { v = parseVal(v); if (e.src) { e.ov = e.ov || {}; e.ov[mid] = 1; } e.v[mid] = v; }
  function unlink(e) { delete e.src; delete e.ov; delete e.exSrc; }

  /* ───────── reading the lab's workbook ───────── */
  function cellStr(x) { return x == null ? '' : String(x).trim(); }
  function isNumLike(x) { return typeof x === 'number' || num(x) != null; }
  function suffixOf(name) { var m = /raw\s*data\s*[-_ ]*(.*)$/i.exec(name); var s = m ? m[1].trim() : ''; var h = /^(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?)$/i.exec(s); return h ? h[1] + ' h' : s; }
  function measureFrom(label) {
    var m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(label), lab = m ? m[1].trim() : label.trim(), unit = m ? m[2].trim() : '';
    if (unit === 'uM') unit = 'µM'; var kind = kindOfUnit(unit);
    if (!unit && /fold|ratio/i.test(lab)) kind = 'ratio';
    return { label: lab || label, unit: unit, kind: kind };
  }
  function guessType(ms) {
    var l = ms.map(function (m) { return m.label.toLowerCase(); }).join(' ');
    return /dc50|dmax/.test(l) ? 'degradation' : /gi50/.test(l) ? 'viability' : /ic50|span/.test(l) ? (/ki/.test(l) || /ic50/.test(l) ? 'binding' : 'viability') : /fold|ec50/.test(l) ? 'biosensor' : 'custom';
  }
  var SRC_OF_KIND = { potency: 'potency', effect: 'effect', ratio: 'effect', plain: 'effect' };
  // sheets: [{ name, aoa }] (values as the cells show them). Returns a page, or null when no sheet has the RAW Data shape (a "Compound" header over an "Assay" header).
  function fromWorkbook(sheets, o) {
    o = o || {}; var raws = sheets.filter(function (s) { return /raw/i.test(s.name); }); if (!raws.length) raws = sheets.slice(0, 1);
    var p = blank('custom', ''), mDefs = null, any = false, multi = raws.length > 1;
    p.groups = []; p.measures = [];
    raws.forEach(function (sh) {
      var A = sh.aoa || [], h = -1, cc = -1, i, j;
      for (i = 0; i < Math.min(A.length, 30) && h < 0; i++) { var row = A[i] || [], ci = -1, hasA = false; for (j = 0; j < row.length; j++) { var t = cellStr(row[j]).toLowerCase(); if (t === 'compound' && ci < 0) ci = j; if (t === 'assay') hasA = true; } if (ci >= 0 && hasA) { h = i; cc = ci; } }
      if (h < 0) return;
      var H = A[h] || [], G = A[h - 1] || [], assayCols = []; for (j = 0; j < H.length; j++) if (cellStr(H[j]).toLowerCase() === 'assay') assayCols.push(j);
      if (!p.title) { for (i = 0; i < Math.min(h, 4); i++) { (A[i] || []).some(function (x) { if (typeof x === 'string' && x.trim()) { p.title = x.trim().split(/\n/)[0]; return true; } return false; }); if (p.title) break; } }
      if (!p.conditions.length) { for (i = 1; i < h && !p.conditions.length; i++) (A[i] || []).forEach(function (x) { if (typeof x === 'string' && /\n|:/.test(x) && !p.conditions.length) x.split(/\n/).forEach(function (ln) { ln = ln.trim(); if (!ln) return; var q = ln.indexOf(':'); p.conditions.push(q > 0 ? { k: ln.slice(0, q).trim(), v: ln.slice(q + 1).trim() } : { k: 'Note', v: ln }); }); }); }
      var gs = assayCols.map(function (ac, gi) {
        var end = gi + 1 < assayCols.length ? assayCols[gi + 1] : H.length + 1, mcols = [], k = ac + 1;
        while (k < end && cellStr(H[k]) && !/^(mean|notes?)$/i.test(cellStr(H[k]))) { var lab = cellStr(H[k]); if (/^(±|sd)$/i.test(lab)) break; mcols.push({ col: k, def: measureFrom(lab) }); k++; }
        // the notes column of the group: a "Notes" header before the next group starts
        var nc = -1; for (k = ac + 1; k < end && k < H.length; k++) if (/^notes?$/i.test(cellStr(H[k]))) { nc = k; break; }
        // Groups side by side: take the name from the row above the "Assay" header (it sits over the group's first column).
        var gn = cellStr(G[ac]); if (!gn) { for (k = ac; k >= 0 && !gn; k--) gn = cellStr(G[k]); }
        return { ac: ac, name: gn, mcols: mcols, nc: nc };
      }).filter(function (g) { return g.mcols.length; });
      if (!gs.length) return;
      if (!mDefs) { mDefs = gs[0].mcols.map(function (m) { return m.def; }); p.measures = mDefs.map(function (d) { return { id: uid('m'), label: d.label, unit: d.unit, kind: d.kind, dec: 'auto', src: SRC_OF_KIND[d.kind] }; }); }
      var suf = suffixOf(sh.name), gobj = gs.map(function (g) {
        var nm = g.name || ('Group ' + (p.groups.length + 1)); if (multi && suf) nm = nm + ' - ' + suf;
        var ex = p.groups.filter(function (x) { return x.name === nm; })[0]; if (!ex) { ex = { id: uid('g'), name: nm }; p.groups.push(ex); } return ex;
      });
      var cur = null;
      for (i = h + 1; i < A.length; i++) {
        var r = A[i] || [], nm2 = cellStr(r[cc]); if (nm2) cur = addCompound(p, nm2); if (!cur) continue;
        gs.forEach(function (g, gi) {
          var code = cellStr(r[g.ac]), vals = {}, hasV = false;
          g.mcols.forEach(function (mc, mi) { var raw = r[mc.col], v = raw == null || raw === '' ? null : (typeof raw === 'number' ? raw : parseVal(raw)), mdef = p.measures[mi]; if (!mdef) return; var ex = false;
            if (typeof raw === 'string') { var pm = /^\(\s*([-+]?[\d.,]+)\s*\)$/.exec(raw.trim()); if (pm) { v = num(pm[1]); ex = true; } }
            if (v != null) { vals[mdef.id] = v; hasV = true; if (ex) vals.__ex = true; } });
          var note = g.nc >= 0 ? cellStr(r[g.nc]) : '';
          if (!code && !hasV) return;
          var e = addEntry(p, cur.id, gobj[gi].id, code); p.measures.forEach(function (m) { if (vals[m.id] != null) e.v[m.id] = vals[m.id]; }); if (vals.__ex) e.ex = 1; e.note = note; any = true;
        });
      }
    });
    if (!any) return null;
    p.type = guessType(p.measures); p.groups = p.groups.filter(function (g) { return p.entries.some(function (e) { return e.g === g.id; }); }); if (!p.groups.length) p.groups.push({ id: uid('g'), name: '' });
    // the share sheet: the compounds a person chose, in their order, and the names they are given there
    var sh = sheets.filter(function (s) { return /share/i.test(s.name); })[0];
    if (sh) { var SA = sh.aoa || [], hdr = -1, sc = -1, al = -1;
      for (var a = 0; a < Math.min(SA.length, 8) && hdr < 0; a++) { var rr = SA[a] || []; for (var b = 0; b < rr.length; b++) { var hv = cellStr(rr[b]).toLowerCase(); if (hv === 'source name') { sc = b; hdr = a; } else if (hv === 'compound' && b > 0 && al < 0) { al = b; hdr = a; } else if (hv === 'compound' && b === 0 && hdr < 0) hdr = a; } }
      for (var a2 = 0; a2 < SA.length; a2++) { if (a2 <= hdr) continue; var rw = SA[a2] || [], first = cellStr(rw[0]); if (!first && sc < 0) continue;
        var real = sc >= 0 ? cellStr(rw[sc]) : first, alias = sc >= 0 ? first : (al >= 0 ? cellStr(rw[al]) : ''); if (!real) continue; var cf = findCompound(p, real); if (!cf) continue;
        if (p.table.share.indexOf(cf.id) < 0) p.table.share.push(cf.id); if (alias && alias !== cf.name) cf.alias = alias; } }
    return norm(p);
  }
  // Take a page read from a file into an existing page. Returns { added, same, changed:[{entry, measure, from, to, code, compound, group}] } without applying
  // the changes: new compounds, groups and replicates are added at once, a value that differs is offered (apply(changed) writes the ones the person kept).
  function mergeInto(p, q) {
    var res = { added: 0, same: 0, changed: [], newCompounds: 0 }, gmap = {}, mmap = {};
    q.groups.forEach(function (g) { gmap[g.id] = addGroup(p, g.name || (p.groups[0] && p.groups[0].name) || '').id; });
    q.measures.forEach(function (m) { var f = p.measures.filter(function (x) { return x.label.toLowerCase() === m.label.toLowerCase(); })[0]; if (!f) { f = { id: uid('m'), label: m.label, unit: m.unit, kind: m.kind, dec: 'auto', src: m.src }; p.measures.push(f); } mmap[m.id] = f.id; });
    q.entries.forEach(function (e) {
      var qc = compoundOf(q, e.c), c0 = findCompound(p, qc.name), c = c0 || addCompound(p, qc.name); if (!c0) res.newCompounds++; var gid = gmap[e.g];
      var mine = p.entries.filter(function (x) { return x.c === c.id && x.g === gid && x.code && x.code === e.code; })[0];
      if (!mine) { var ne = addEntry(p, c.id, gid, e.code); Object.keys(e.v).forEach(function (k) { if (mmap[k]) ne.v[mmap[k]] = e.v[k]; }); ne.note = e.note; ne.ex = e.ex; res.added++; return; }
      var diff = false; Object.keys(e.v).forEach(function (k) { var mid = mmap[k]; if (!mid) return; var a = mine.v[mid], b = e.v[k]; if (String(a == null ? '' : a) !== String(b == null ? '' : b)) { diff = true; res.changed.push({ entry: mine, mid: mid, measure: p.measures.filter(function (m) { return m.id === mid; })[0], from: a == null ? null : a, to: b, code: e.code, compound: c.name, group: (p.groups.filter(function (g) { return g.id === gid; })[0] || {}).name }); } });
      if (!diff) res.same++;
    });
    if (q.title && !p.title) p.title = q.title; if (!p.conditions.length) p.conditions = q.conditions;
    return res;
  }
  function applyChanges(p, list) { list.forEach(function (c) { c.entry.v[c.mid] = c.to; if (c.entry.src) { c.entry.ov = c.entry.ov || {}; c.entry.ov[c.mid] = 1; } }); }

  // Values pasted from a sheet: one line per replicate — compound, assay code, then a value per measure — tab separated. Returns [{compound, code, vals:[…]}].
  function parsePaste(text, nMeasures) {
    var out = []; String(text || '').split(/\r?\n/).forEach(function (ln) {
      if (!ln.trim()) return; var c = ln.split('\t'); if (c.length < 2) c = ln.split(/;/); if (c.length < 2) c = ln.split(/,(?=[^,]*$)/).length > 1 && /,/.test(ln) && !/\t/.test(ln) ? ln.split(',') : c;
      if (/^compound$/i.test((c[0] || '').trim())) return; var name = (c[0] || '').trim(); if (!name) return;
      var code = (c[1] || '').trim(), vals = [], k = 2; for (; k < 2 + nMeasures; k++) vals.push(parseVal(c[k]));
      // "compound, value, value" with no code: the second cell is a number
      if (code && num(code) != null && c.length <= 1 + nMeasures) { vals = []; for (k = 1; k < 1 + nMeasures; k++) vals.push(parseVal(c[k])); code = ''; }
      out.push({ compound: name, code: code, vals: vals });
    }); return out;
  }

  /* ───────── what can be plotted, sorted and filtered ───────── */
  // The letters a name starts with ("RP015" → "RP", "DML-1238" → "DML"): a series, to colour and group by.
  function seriesOf(name) { var s = String(name || '').trim(), m = /^[A-Za-zµα-ωΑ-Ω]+/.exec(s); if (m) return m[0]; var t = s.split(/[\s\-_.]+/)[0]; return t || '(none)'; }
  // Fields of a page: numbers (a measure's mean, SD, pX50 — in every group at once, or in one named group) and categories (the group, the series, whether the target is met).
  // A field with `gi` null is read in the group of the point it belongs to; one with a `gi` is that group's, whatever the point.
  function fields(p) {
    var f = [], gs = p.groups, multi = gs.length > 1, anyGoal = p.measures.some(function (m) { return !!m.goal; });
    function add(o) { f.push(o); }
    p.measures.forEach(function (m, mi) {
      var lab = m.label + (m.unit ? ' (' + m.unit + ')' : ''), px = m.kind === 'potency' && !!unitF(m.unit);
      add({ id: 'mean:' + m.id, label: lab, kind: 'num', t: 'mean', m: m.id, mi: mi, gi: null, grp: m.label, log: m.kind === 'potency' });
      if (px) add({ id: 'px:' + m.id, label: 'p' + m.label, kind: 'num', t: 'px', m: m.id, mi: mi, gi: null, grp: m.label, log: false });
      add({ id: 'sd:' + m.id, label: m.label + ' SD', kind: 'num', t: 'sd', m: m.id, mi: mi, gi: null, grp: m.label, log: false });
      if (multi) gs.forEach(function (g, gi) {
        var gn = g.name || ('Group ' + (gi + 1));
        add({ id: 'mean:' + m.id + '|' + gi, label: lab + ' · ' + gn, kind: 'num', t: 'mean', m: m.id, mi: mi, gi: gi, grp: m.label + ' by group', log: m.kind === 'potency' });
        if (px) add({ id: 'px:' + m.id + '|' + gi, label: 'p' + m.label + ' · ' + gn, kind: 'num', t: 'px', m: m.id, mi: mi, gi: gi, grp: m.label + ' by group', log: false });
      });
    });
    add({ id: 'n', label: 'Replicates in use', kind: 'num', t: 'n', m: null, mi: -1, gi: null, grp: 'Counts', log: false });
    if (multi) add({ id: 'group', label: 'Group', kind: 'cat', t: 'group', grp: 'Categories' });
    add({ id: 'series', label: 'Series (name prefix)', kind: 'cat', t: 'series', grp: 'Categories' });
    if (anyGoal) add({ id: 'goal', label: 'Meets the goal', kind: 'cat', t: 'goal', grp: 'Categories' });
    return f;
  }
  function fieldMap(p) { var o = Object.create(null); fields(p).forEach(function (f) { o[f.id] = f; }); return o; }
  // The value of a field for one compound's row of summary(p), in group gi (a field of its own group ignores gi). Null when there is none.
  function fieldVal(p, f, row, gi) {
    if (!f || !row) return null;
    if (f.t === 'series') return seriesOf(row.c.name);
    var g = f.gi != null ? f.gi : gi, c = g == null ? null : row.cells[g];
    if (f.t === 'group') return c ? (c.g.name || 'Group ' + (g + 1)) : null;
    if (!c) return null;
    if (f.t === 'n') return c.used;
    if (f.t === 'goal') {
      var got = 0, ok = 0; c.ms.forEach(function (x) { var r = meets(x.m, x.st.mean); if (r != null) { got++; if (r) ok++; } });
      return !got ? null : ok === got ? 'Meets the goal' : 'Misses the goal';
    }
    var x = c.ms[f.mi]; if (!x) return null;
    return f.t === 'mean' ? x.st.mean : f.t === 'sd' ? x.st.sd : f.t === 'px' ? (x.p ? x.p.fromMean : null) : null;
  }
  // The points of a plot. One per compound and group when both axes are read in the point's own group; one per compound when an axis names a group
  // (a selectivity plot: BRD2 against BRD4). spec = { x, y, color, size, err } field ids; rows = summary rows (already filtered).
  function points(p, rows, spec) {
    var F = fieldMap(p), fx = F[spec.x], fy = F[spec.y], fc = spec.color ? F[spec.color] : null, fs = spec.size ? F[spec.size] : null, out = { pts: [], fx: fx, fy: fy, fc: fc, fs: fs, pinned: false };
    if (!fx || !fy) return out;
    var pinned = fx.gi != null || fy.gi != null || p.groups.length < 2; out.pinned = pinned && p.groups.length > 1;
    rows.forEach(function (r, ri) {
      var gis = pinned ? [null] : r.cells.map(function (c, i) { return c.reps > 0 ? i : -1; }).filter(function (i) { return i >= 0; });
      if (pinned && p.groups.length < 2) gis = [0];
      gis.forEach(function (gi) {
        var x = fieldVal(p, fx, r, gi), y = fieldVal(p, fy, r, gi); if (x == null || y == null) return;
        var q = { ri: ri, id: r.c.id, name: r.c.alias || r.c.name, gi: gi, x: x, y: y, xs: null, ys: null, cv: null, sv: null };
        if (fc) q.cv = fieldVal(p, fc, r, gi); if (fs) q.sv = fieldVal(p, fs, r, gi);
        if (spec.err) {
          var g1 = fx.gi != null ? fx.gi : gi, g2 = fy.gi != null ? fy.gi : gi;
          if (fx.t === 'mean' && g1 != null) { var a = r.cells[g1] && r.cells[g1].ms[fx.mi]; q.xs = a && a.st.sd; }
          if (fy.t === 'mean' && g2 != null) { var b = r.cells[g2] && r.cells[g2].ms[fy.mi]; q.ys = b && b.st.sd; }
        }
        out.pts.push(q);
      });
    });
    return out;
  }

  /* ───────── tables to copy ───────── */
  function finalRows(p, opts) {
    opts = opts || {}; var S = summary(p), ids = opts.share ? p.table.share : null, rows = [];
    var list = ids ? ids.map(function (id) { return S.filter(function (r) { return r.c.id === id; })[0]; }).filter(Boolean) : S;
    list.forEach(function (r) { rows.push({ name: (opts.share && r.c.alias) || r.c.name, cells: r.cells }); }); return rows;
  }
  function tableAoa(p, opts) {
    opts = opts || {}; var rows = finalRows(p, opts), k = p.measures.length, head1 = ['Compound'], head2 = [''], comb = p.table.combine && k >= 2;
    p.groups.forEach(function (g) { p.measures.forEach(function (m, mi) { head1.push(mi ? '' : (g.name || '')); head2.push(m.label + (m.unit ? ' (' + m.unit + ')' : '')); }); if (comb) { head1.push(''); head2.push(p.measures[0].label + ' (' + p.measures[1].label + ')'); } });
    var out = [head1, head2]; rows.forEach(function (r) { var line = [r.name]; r.cells.forEach(function (c) { c.ms.forEach(function (x) { line.push(x.text); }); if (comb) line.push(c.ms[0].text + ' (' + c.ms[1].text + ')'); }); out.push(line); });
    return out;
  }
  function toTSV(aoa) { return aoa.map(function (r) { return r.map(function (x) { return String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' '); }).join('\t'); }).join('\n'); }

  /* ───────── the workbook ───────── */
  function colName(c) { var s = ''; c++; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - m) / 26); } return s; }
  function A1(r, c, abs) { return (abs ? '$' : '') + colName(c) + (abs ? '$' : '') + (r + 1); }
  function q(name) { return "'" + name.replace(/'/g, "''") + "'"; }
  function Sheet(name) { this.name = name; this.cells = {}; this.merges = []; this.cols = {}; this.freeze = null; this.rowsH = {}; }
  Sheet.prototype.set = function (r, c, o) { this.cells[r + ',' + c] = o; };
  // raw: the value; f: the formula (no '='); s: a style key; for a formula, v is its value as the engine computes it
  function sd(p) { return p.stats.sd === 'sample' ? 'STDEV' : 'STDEVP'; }
  function textFmtFormula(m, M, S) {
    if (typeof m.dec === 'number') return '"' + (m.dec ? '0.' + new Array(m.dec + 1).join('0') : '0') + '"';
    if (m.kind === 'potency') return 'IF(OR(' + M + '<1,AND(ISNUMBER(' + S + '),' + S + '>0,' + S + '<0.1)),"0.00","0.0")';
    return m.kind === 'effect' ? '"0"' : '"0.00"';
  }
  // opts: { spare (empty replicate rows under each compound), spareCompounds (empty compound blocks), template (no data) }
  function workbook(p, opts) {
    opts = opts || {}; p = norm(JSON.parse(JSON.stringify(p))); var spare = opts.spare == null ? 1 : opts.spare, spareC = opts.spareCompounds || 0;
    var gs = p.groups, ms = p.measures, k = ms.length, comps = opts.template ? [] : p.compounds.slice(), entries = opts.template ? [] : p.entries;
    var pe = JSON.parse(JSON.stringify(p)); pe.entries = entries; pe.compounds = comps;
    var R = new Sheet('RAW Data'), SM = new Sheet('Summary'), FT = new Sheet('Final table'), SH = null, S = summary(pe);
    // ── RAW Data: a block of rows per compound, a group of columns per group
    var C0 = 3, gcol = [], c = C0;
    gs.forEach(function (g) { var o = { asy: c, v: [], mean: [], pmc: [], sd: [], notes: 0 }; for (var j = 0; j < k; j++) o.v.push(c + 1 + j);
      var sc = c + 1 + k + 1; for (j = 0; j < k; j++) { o.mean.push(sc); o.pmc.push(sc + 1); o.sd.push(sc + 2); sc += 4; } o.notes = sc; o.end = sc; gcol.push(o); c = sc + 2; });
    R.set(1, 1, { v: p.title || 'Results', s: 'title' });
    var cond = p.conditions.filter(function (x) { return x.v || x.k; }).map(function (x) { return (x.k ? x.k + ': ' : '') + x.v; }).join('\n'); if (cond) R.set(2, 1, { v: cond, s: 'wrap' });
    var HR = 5, first = HR + 1, rows = [];
    comps.concat(new Array(spareC).fill(null)).forEach(function (cp) {
      var per = cp ? gs.map(function (g) { return cell(pe, cp.id, g.id); }) : gs.map(function () { return []; }), nr = Math.max.apply(null, per.map(function (a) { return a.length; }).concat([1])) + (cp ? spare : (opts.spare == null ? 3 : spare + 2));
      rows.push({ cp: cp, per: per, nr: nr });
    });
    R.set(HR, 1, { v: 'Compound', s: 'head' });
    gs.forEach(function (g, gi) { var o = gcol[gi]; R.set(HR - 1, o.asy, { v: g.name, s: 'group' }); for (var cc = o.asy + 1; cc <= o.notes; cc++) R.set(HR - 1, cc, { v: '', s: 'group' }); R.merges.push([HR - 1, o.asy, HR - 1, o.notes]);
      R.set(HR, o.asy, { v: 'Assay', s: 'head' }); ms.forEach(function (m, j) { var lab = m.label + (m.unit ? ' (' + m.unit + ')' : ''); R.set(HR, o.v[j], { v: lab, s: 'headc' }); R.set(HR, o.mean[j], { v: lab, s: 'headc' }); R.set(HR, o.pmc[j], { v: '', s: 'headc' }); R.set(HR, o.sd[j], { v: 'SD', s: 'headc' }); }); R.set(HR, o.notes, { v: 'Notes', s: 'head' }); });
    var r = first, blocks = [];
    rows.forEach(function (b, bi) {
      var r0 = r, r1 = r + b.nr - 1; b.r0 = r0; b.r1 = r1; blocks.push(b);
      for (var i = 0; i < b.nr; i++) {
        var rr = r0 + i; if (i === 0) R.set(rr, 1, { v: b.cp ? b.cp.name : '', s: 'name' });
        R.set(rr, 0, { f: i === 0 ? A1(rr, 1) : 'IF(' + A1(rr, 1) + '="",' + A1(rr - 1, 0) + ',' + A1(rr, 1) + ')', v: b.cp ? b.cp.name : '', s: 'help' });
        gs.forEach(function (g, gi) { var e = b.per[gi][i], o = gcol[gi]; if (!e) return; if (e.code) R.set(rr, o.asy, { v: e.code, s: 'cell' });
          ms.forEach(function (m, j) { var v = e.v[m.id]; if (v == null || v === '') return; var xx = e.ex || e.exSrc; if (xx && typeof v === 'number') R.set(rr, o.v[j], { v: '(' + v + ')', s: 'cellx' }); else R.set(rr, o.v[j], { v: v, s: xx ? 'cellx' : 'cell' }); });
          if (e.note) R.set(rr, o.notes, { v: e.note + ((e.ex || e.exSrc) && !/exclud/i.test(e.note) ? ' (excluded)' : ''), s: 'note' }); else if (e.ex || e.exSrc) R.set(rr, o.notes, { v: 'excluded', s: 'note' }); });
      }
      // the statistics of the block, on its first row
      gs.forEach(function (g, gi) { var o = gcol[gi]; ms.forEach(function (m, j) { var rng = A1(r0, o.v[j], false) + ':' + A1(r1, o.v[j], false), st = b.cp ? S[bi] && S[bi].cells[gi].ms[j].st : null;
        R.set(r0, o.mean[j], { f: 'IF(COUNT(' + rng + ')=0,"",AVERAGE(' + rng + '))', v: st && st.mean != null ? st.mean : '', s: 'stat' });
        R.set(r0, o.pmc[j], { v: '±', s: 'pm' });
        R.set(r0, o.sd[j], { f: 'IF(COUNT(' + rng + ')<2,"",' + sd(p) + '(' + rng + '))', v: st && st.sd != null ? st.sd : '', s: 'stat' }); }); });
      r = r1 + 1;
    });
    var lastRaw = r - 1;
    R.cols[0] = 3.5; R.cols[1] = 16; R.cols[2] = 1.8; gcol.forEach(function (o, gi) { R.cols[o.asy] = 13; ms.forEach(function (m, j) { R.cols[o.v[j]] = 11; R.cols[o.mean[j]] = 9; R.cols[o.pmc[j]] = 2.2; R.cols[o.sd[j]] = 7; R.cols[o.mean[j] + 3] = 1.8; }); R.cols[o.notes] = 26; R.cols[o.notes + 1] = 2.5; });
    R.freeze = [HR + 1, 3];
    // ── Summary: a row per compound; per group per measure n, mean, ±, SD; then pX50 for the potencies
    SM.set(0, 0, { v: p.title ? p.title + ' — summary' : 'Summary', s: 'title' });
    var sc0 = 1, scol = [], sc = sc0;
    gs.forEach(function (g, gi) { var o = { n: [], mean: [], pm: [], sd: [], px: [], psd: [] }; ms.forEach(function (m, j) { o.n.push(sc); o.mean.push(sc + 1); o.pm.push(sc + 2); o.sd.push(sc + 3); sc += 4; }); sc++; scol.push(o); });
    scol.forEach(function (o) { ms.forEach(function (m, j) { if (m.kind === 'potency' && unitF(m.unit)) { o.px[j] = sc; o.psd[j] = sc + 1; sc += 2; } }); });
    SM.set(1, 0, { v: '', s: 'head' }); SM.set(2, 0, { v: 'Compound', s: 'head' });
    gs.forEach(function (g, gi) { var o = scol[gi]; ms.forEach(function (m, j) { SM.set(1, o.n[j], { v: (g.name || '') + (gs.length > 1 || g.name ? ' — ' : '') + m.label + (m.unit ? ' (' + m.unit + ')' : ''), s: 'group' }); for (var x = 1; x < 4; x++) SM.set(1, o.n[j] + x, { v: '', s: 'group' }); SM.merges.push([1, o.n[j], 1, o.n[j] + 3]);
      SM.set(2, o.n[j], { v: 'n', s: 'headc' }); SM.set(2, o.mean[j], { v: 'Mean', s: 'headc' }); SM.set(2, o.pm[j], { v: '', s: 'headc' }); SM.set(2, o.sd[j], { v: 'SD', s: 'headc' });
      if (o.px[j] != null) { SM.set(1, o.px[j], { v: (g.name ? g.name + ' — ' : '') + 'p' + m.label, s: 'group' }); SM.set(1, o.psd[j], { v: '', s: 'group' }); SM.merges.push([1, o.px[j], 1, o.psd[j]]); SM.set(2, o.px[j], { v: 'p' + m.label, s: 'headc' }); SM.set(2, o.psd[j], { v: 'SD', s: 'headc' }); } }); });
    var SR0 = 3;
    blocks.forEach(function (b, bi) { var sr = SR0 + bi, nameRef = q('RAW Data') + '!' + A1(b.r0, 1, true);
      SM.set(sr, 0, { f: 'IF(' + nameRef + '="","",' + nameRef + ')', v: b.cp ? b.cp.name : '', s: 'name' });
      gs.forEach(function (g, gi) { var o = gcol[gi], so = scol[gi]; ms.forEach(function (m, j) { var rng = q('RAW Data') + '!' + A1(b.r0, o.v[j], true) + ':' + A1(b.r1, o.v[j], true), st = b.cp ? S[bi].cells[gi].ms[j].st : null, ps = b.cp ? S[bi].cells[gi].ms[j].p : null, me = A1(sr, so.mean[j]), sdc = A1(sr, so.sd[j]);
        SM.set(sr, so.n[j], { f: 'IF($A' + (sr + 1) + '="","",COUNT(' + rng + '))', v: b.cp ? (st ? st.n : 0) : '', s: 'int' });
        SM.set(sr, so.mean[j], { f: 'IF($A' + (sr + 1) + '="","",IF(COUNT(' + rng + ')=0,"-",' + q('RAW Data') + '!' + A1(b.r0, o.mean[j], true) + '))', v: b.cp ? (st && st.mean != null ? st.mean : '-') : '', s: 'num' });
        SM.set(sr, so.pm[j], { f: 'IF($A' + (sr + 1) + '="","","±")', v: b.cp ? '±' : '', s: 'pm' });
        SM.set(sr, so.sd[j], { f: 'IF($A' + (sr + 1) + '="","",IF(ISNUMBER(' + q('RAW Data') + '!' + A1(b.r0, o.sd[j], true) + '),' + q('RAW Data') + '!' + A1(b.r0, o.sd[j], true) + ',"-"))', v: b.cp ? (st && st.sd != null ? st.sd : '-') : '', s: 'num' });
        if (so.px[j] != null) { var f = unitF(m.unit), fs = String(f).replace('e-', 'E-').toUpperCase();
          SM.set(sr, so.px[j], { f: 'IF(ISNUMBER(' + me + '),IF(' + me + '>0,-LOG10(' + me + '*' + fs + '),"-"),"-")', v: ps ? ps.fromMean : '-', s: 'num' });
          SM.set(sr, so.psd[j], { f: 'IF(AND(ISNUMBER(' + me + '),ISNUMBER(' + sdc + ')),IF(' + me + '>0,' + sdc + '/(' + me + '*LN(10)),"-"),"-")', v: ps && ps.sdFrom != null ? ps.sdFrom : '-', s: 'num' }); } }); }); });
    SM.cols[0] = 16; scol.forEach(function (o) { ms.forEach(function (m, j) { SM.cols[o.n[j]] = 4.5; SM.cols[o.mean[j]] = 9; SM.cols[o.pm[j]] = 2.2; SM.cols[o.sd[j]] = 8; SM.cols[o.n[j] + 4] = 1.8; if (o.px[j] != null) { SM.cols[o.px[j]] = 9; SM.cols[o.psd[j]] = 8; } }); });
    SM.freeze = [3, 1];
    // ── Final table: "mean ± SD" as text, one column per group and measure, and the two together
    FT.set(0, 0, { v: (p.title ? p.title + '. ' : '') + 'Values: mean ± SD (' + (p.stats.sd === 'sample' ? 'sample' : 'population') + ').', s: 'note' });
    FT.set(1, 0, { v: '', s: 'head' }); FT.set(2, 0, { v: 'Compound', s: 'head' }); var comb = p.table.combine && k >= 2, fcol = [], fc = 1;
    gs.forEach(function (g, gi) { var o = { t: [], c: -1 }; ms.forEach(function (m, j) { o.t.push(fc); FT.set(1, fc, { v: j ? '' : (g.name || ''), s: 'group' }); FT.set(2, fc, { v: m.label + (m.unit ? ' (' + m.unit + ')' : ''), s: 'headc' }); fc++; });
      if (comb) { o.c = fc; FT.set(1, fc, { v: '', s: 'group' }); FT.set(2, fc, { v: ms[0].label + ' (' + ms[1].label + ')', s: 'headc' }); fc++; } if (gs.length > 1 || g.name) { FT.merges.push([1, o.t[0], 1, o.c >= 0 ? o.c : o.t[k - 1]]); } fcol.push(o); fc++; });
    blocks.forEach(function (b, bi) { var fr = 3 + bi, sr = SR0 + bi; FT.set(fr, 0, { f: 'IF(' + q('Summary') + '!A' + (sr + 1) + '="","",' + q('Summary') + '!A' + (sr + 1) + ')', v: b.cp ? b.cp.name : '', s: 'name' });
      gs.forEach(function (g, gi) { var so = scol[gi], fo = fcol[gi]; ms.forEach(function (m, j) { var M = q('Summary') + '!' + A1(sr, so.mean[j]), Sd = q('Summary') + '!' + A1(sr, so.sd[j]), F = textFmtFormula(m, M, Sd), txt = b.cp ? S[bi].cells[gi].ms[j].text : '';
        FT.set(fr, fo.t[j], { f: 'IF($A' + (fr + 1) + '="","",IF(NOT(ISNUMBER(' + M + ')),"-",IF(ISNUMBER(' + Sd + '),TEXT(' + M + ',' + F + ')&" ± "&TEXT(' + Sd + ',' + F + '),TEXT(' + M + ',' + F + '))))', v: txt, s: 'text' }); });
        if (fo.c >= 0) FT.set(fr, fo.c, { f: 'IF($A' + (fr + 1) + '="","",' + A1(fr, fo.t[0]) + '&" ("&' + A1(fr, fo.t[1]) + '&")")', v: b.cp ? S[bi].cells[gi].ms[0].text + ' (' + S[bi].cells[gi].ms[1].text + ')' : '', s: 'text' }); }); });
    FT.cols[0] = 16; fcol.forEach(function (o) { o.t.forEach(function (x) { FT.cols[x] = 16; }); if (o.c >= 0) FT.cols[o.c] = 26; FT.cols[(o.c >= 0 ? o.c : o.t[k - 1]) + 1] = 1.8; }); FT.freeze = [3, 1];
    var sheets = [R, SM, FT];
    // ── the share table: the compounds a person chose, in their order, under the names they gave them
    if (!opts.template && p.table.share.length) {
      SH = new Sheet('Final table (share)'); SH.set(0, 0, { v: '', s: 'note' }); SH.set(1, 0, { v: '', s: 'head' }); SH.set(2, 0, { v: 'Compound', s: 'head' });
      var shc = []; fcol.forEach(function (fo, gi) { var hdr = fo.t.concat(fo.c >= 0 ? [fo.c] : []); hdr.forEach(function (fcn, x) { shc.push(fcn); SH.set(1, x + 1 + gi * (hdr.length + 1), { v: x ? '' : (gs[gi].name || ''), s: 'group' }); }); });
      var pos = 1; gs.forEach(function (g, gi) { var fo = fcol[gi], hdr = fo.t.concat(fo.c >= 0 ? [fo.c] : []); hdr.forEach(function (fcn, x) { SH.set(2, pos, { v: FT.cells['2,' + fcn].v, s: 'headc' }); SH.set(1, pos, { v: x ? '' : (g.name || ''), s: 'group' }); SH.cols[pos] = 16; pos++; }); pos++; });
      p.table.share.forEach(function (id, i) { var cp = compoundOf(p, id); if (!cp) return; var bi = comps.indexOf(cp); if (bi < 0) return; var fr = 3 + i, src = 3 + bi; SH.set(fr, 0, { v: cp.alias || cp.name, s: 'name' });
        var pos2 = 1; gs.forEach(function (g, gi) { var fo = fcol[gi], hdr = fo.t.concat(fo.c >= 0 ? [fo.c] : []); hdr.forEach(function (fcn) { var ref = q('Final table') + '!' + A1(src, fcn); var gv = (FT.cells[src + ',' + fcn] || {}).v; SH.set(fr, pos2, { f: 'IF(' + ref + '="","-",' + ref + ')', v: gv == null || gv === '' ? '-' : gv, s: 'text' }); pos2++; }); pos2++; }); });
      var srcCol = pos + 1; SH.set(2, srcCol, { v: 'Source name', s: 'help' }); p.table.share.forEach(function (id, i) { var cp = compoundOf(p, id); if (cp && comps.indexOf(cp) >= 0) SH.set(3 + i, srcCol, { v: cp.name, s: 'help' }); });
      SH.cols[0] = 16; SH.cols[srcCol] = 16; sheets.push(SH);
    }
    return { sheets: sheets, blocks: blocks, gcol: gcol };
  }

  /* ───────── xlsx: a zip of XML, written here ───────── */
  var CRC = null; function crc32(b) { if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } } var x = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) x = CRC[(x ^ b[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0; }
  function utf8(s) { if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s); var u = unescape(encodeURIComponent(s)), a = new Uint8Array(u.length); for (var i = 0; i < u.length; i++) a[i] = u.charCodeAt(i); return a; }
  function zip(files) {
    var parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
      var lh = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(lh), nm, data);
      central.push({ nm: nm, crc: crc, size: data.length, off: off }); off += lh.length + nm.length + data.length;
    });
    var cs = off;
    central.forEach(function (c) { var ch = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.size), u32(c.size), u16(c.nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.off)); parts.push(new Uint8Array(ch), c.nm); off += ch.length + c.nm.length; });
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(central.length), u16(central.length), u32(off - cs), u32(cs), u16(0)); parts.push(new Uint8Array(end));
    var tot = 0; parts.forEach(function (x) { tot += x.length; }); var out = new Uint8Array(tot), at = 0; parts.forEach(function (x) { out.set(x, at); at += x.length; }); return out;
  }
  // styles by name: one list, so the look of the lab's sheets (grey group bars, a rule under the headings, ± in grey) is one place
  var STY = {
    def: {}, title: { b: 1, sz: 14 }, wrap: { wrap: 1, va: 'top', color: '595959' }, group: { b: 1, bg: 'DCE6F1', al: 'center', bd: 'b' }, head: { b: 1, bd: 'b', va: 'center' }, headc: { b: 1, bd: 'b', al: 'center', wrap: 1 },
    name: { b: 1 }, help: { color: 'BFBFBF', sz: 8 }, cell: { al: 'center' }, cellx: { al: 'center', color: '9A9A9A', i: 1 }, note: { color: '595959', i: 1 }, stat: { al: 'center', b: 1, bg: 'F2F2F2', nf: '0.0##' }, pm: { al: 'center', color: '7F7F7F', bg: 'F2F2F2' },
    num: { al: 'center', nf: '0.0##' }, int: { al: 'center', color: '595959' }, text: { al: 'center' }
  };
  function xlsx(wb) {
    var keys = Object.keys(STY), sid = {}, fonts = ['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>', '<border><left/><right/><top/><bottom style="thin"><color rgb="FF7F7F7F"/></bottom><diagonal/></border>'], nfs = [], xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
    keys.forEach(function (k) {
      var s = STY[k]; if (k === 'def') { sid[k] = 0; return; }
      var f = '<font>' + (s.b ? '<b/>' : '') + (s.i ? '<i/>' : '') + '<sz val="' + (s.sz || 11) + '"/>' + (s.color ? '<color rgb="FF' + s.color + '"/>' : '') + '<name val="Calibri"/><family val="2"/></font>', fi = fonts.indexOf(f); if (fi < 0) { fonts.push(f); fi = fonts.length - 1; }
      var fl = 0; if (s.bg) { var ff = '<fill><patternFill patternType="solid"><fgColor rgb="FF' + s.bg + '"/><bgColor indexed="64"/></patternFill></fill>'; fl = fills.indexOf(ff); if (fl < 0) { fills.push(ff); fl = fills.length - 1; } }
      var nf = 0; if (s.nf) { var ni = nfs.indexOf(s.nf); if (ni < 0) { nfs.push(s.nf); ni = nfs.length - 1; } nf = 164 + ni; }
      xfs.push('<xf numFmtId="' + nf + '" fontId="' + fi + '" fillId="' + fl + '" borderId="' + (s.bd ? 1 : 0) + '" xfId="0" applyFont="1"' + (nf ? ' applyNumberFormat="1"' : '') + (fl ? ' applyFill="1"' : '') + (s.bd ? ' applyBorder="1"' : '') + (s.al || s.va || s.wrap ? ' applyAlignment="1"><alignment' + (s.al ? ' horizontal="' + s.al + '"' : '') + (s.va ? ' vertical="' + s.va + '"' : '') + (s.wrap ? ' wrapText="1"' : '') + '/></xf>' : '/>'));
      sid[k] = xfs.length - 1;
    });
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (nfs.length ? '<numFmts count="' + nfs.length + '">' + nfs.map(function (n, i) { return '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + esc(n) + '"/>'; }).join('') + '</numFmts>' : '') +
      '<fonts count="' + fonts.length + '">' + fonts.join('') + '</fonts><fills count="' + fills.length + '">' + fills.join('') + '</fills><borders count="' + borders.length + '">' + borders.join('') + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + xfs.length + '">' + xfs.join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    var files = [], sheetXml = wb.sheets.map(function (sh) {
      var byRow = {}; Object.keys(sh.cells).forEach(function (k) { var rc = k.split(','); (byRow[rc[0]] = byRow[rc[0]] || []).push([+rc[1], sh.cells[k]]); });
      var rows = Object.keys(byRow).map(Number).sort(function (a, b) { return a - b; }).map(function (r) {
        var cs = byRow[r].sort(function (a, b) { return a[0] - b[0]; }).map(function (x) {
          var c = x[0], o = x[1], ref = colName(c) + (r + 1), s = ' s="' + (sid[o.s || 'def'] || 0) + '"', v = o.v;
          if (o.f) { var fx = '<f>' + esc(o.f) + '</f>'; if (typeof v === 'number') return '<c r="' + ref + '"' + s + '>' + fx + '<v>' + v + '</v></c>'; return '<c r="' + ref + '"' + s + ' t="str">' + fx + '<v>' + esc(v == null ? '' : v) + '</v></c>'; }
          if (typeof v === 'number') return '<c r="' + ref + '"' + s + '><v>' + v + '</v></c>'; if (v == null || v === '') return '<c r="' + ref + '"' + s + '/>';
          return '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
        }).join(''); return '<row r="' + (r + 1) + '"' + (sh.rowsH[r] ? ' ht="' + sh.rowsH[r] + '" customHeight="1"' : '') + '>' + cs + '</row>'; }).join('');
      var cols = Object.keys(sh.cols).map(Number).sort(function (a, b) { return a - b; }).map(function (c) { return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + sh.cols[c] + '" customWidth="1"/>'; }).join('');
      var fr = sh.freeze ? '<sheetViews><sheetView workbookViewId="0"><pane xSplit="' + sh.freeze[1] + '" ySplit="' + sh.freeze[0] + '" topLeftCell="' + colName(sh.freeze[1]) + (sh.freeze[0] + 1) + '" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>' : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + fr + '<sheetFormatPr defaultRowHeight="15"/>' + (cols ? '<cols>' + cols + '</cols>' : '') + '<sheetData>' + rows + '</sheetData>' +
        (sh.merges.length ? '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + A1(m[0], m[1]) + ':' + A1(m[2], m[3]) + '"/>'; }).join('') + '</mergeCells>' : '') + '</worksheet>';
    });
    files.push({ name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + wb.sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' });
    files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' });
    files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + wb.sheets.map(function (s, i) { return '<sheet name="' + esc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>' });
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + wb.sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (wb.sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
    files.push({ name: 'xl/styles.xml', data: styles });
    sheetXml.forEach(function (x, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: x }); });
    return zip(files);
  }

  return {
    TYPES: TYPES, uid: uid, blank: blank, norm: norm, num: num, parseVal: parseVal, fix: fix, stat: stat, pStat: pStat, decOf: decOf, pm: pm, unitF: unitF, tCrit: tCrit,
    cleanGoal: cleanGoal, meets: meets, indexOf: indexOf, seriesOf: seriesOf, fields: fields, fieldMap: fieldMap, fieldVal: fieldVal, points: points,
    compoundOf: compoundOf, findCompound: findCompound, addCompound: addCompound, addGroup: addGroup, addEntry: addEntry, cell: cell, statOf: statOf, summary: summary, codesOf: codesOf,
    rowOf: function (lookup, src) { var it = findSet(lookup, src); return it ? { item: it, row: findRow(it, src) } : null; }, rowValue: rowValue, refresh: refresh, suggest: suggest, addSet: addSet, setValue: setValue, unlink: unlink, fromWorkbook: fromWorkbook, mergeInto: mergeInto, applyChanges: applyChanges, parsePaste: parsePaste,
    finalRows: finalRows, tableAoa: tableAoa, toTSV: toTSV, workbook: workbook, xlsx: xlsx, zip: zip, colName: colName, esc: esc
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = RBKit;
