/* HistoryKit — every analysis, kept under its name, in this browser's IndexedDB.
   An analysis with data is saved by itself a moment after anything changes; opening one puts it back as it was.
   The app says three things: what to keep (current), how to put it back (open) and where the list is drawn (root).
   HistoryKit.create({ key, app, noun, root, shown, toast, current, open, afterOpen, onChange, onRename, adapt, classes, emptyAction })
     → { touch, save, render, load, open, remove, pin, rename, fork, release, nextName, exportFile, importFile, list, id }
     key      the database is <key>_history, one store, one record per analysis
     root     the element (or its id) the list is drawn into
     current  () → null while there is nothing worth keeping, else { name, key?, reads?, bits: [], chips: [], files: [], data }
              data must survive structured clone; key is the identity of the readings, so loading the same data again in a
              new session finds its entry instead of making a second one
     reads    the readings on screen as 'where=value' strings. When most of those the open entry was kept with are gone (another plate pasted,
              a file or an example loaded over it), this is another analysis: the open entry is left as it is and a new one begins
     open     (data, rec) → puts the analysis back; returns false when it could not
     afterOpen (rec) → lands the person where the analysis is shown
     toast    (message, kind)
     name     the Assay ID the person typed. Without one (empty), the entry is called <APP><YYYYMMDD>_<HHMM> after the moment it was first kept, so
              two analyses are never told apart by "Untitled" — and the id stays the same on every later save. o.code sets the letters (default: the first three of app)
     fork()     from here on the analysis on screen is a NEW entry: the next save never finds an earlier one through the readings (the same readings read again
              are the same analysis only until a person says "new analysis"). New analysis (tools/newkit) calls it after keeping the one on screen.
     release()  another analysis is about to replace the one on screen (sent by Labbook, a project file opened): what is on screen is kept and
              History lets go of its entry. Call it BEFORE touching the app's state - the screen is read before it returns
   nextName(base)  "<base> (2)", "<base> (3)" … the first one no entry in History has
   current may also give x (small facts the app reads back from the list, kept as they are) and nameWins: true when the app
              has its own name field, so the entry follows it; otherwise a name a person gave in History is kept
     onRename (rec, isOpen) the app takes the new name when the entry is the one open
     adapt    (rec) → rec  turns an entry written before the kit into the kit's shape, as it is read
     classes  { primary, sec, danger } the app's own button classes (default primary / none / danger)
     emptyAction { label, fn } a button under "Nothing saved yet"
     fileData (obj) → data | null  reads a file the app wrote before the kit did (Tempo's .tempo.json is its data as it stands)
     sameData (a, b) → bool  are these two copies of the data one analysis (opening a file whose analysis is already in History opens that entry, no second copy);
              without it everything but keys that start with _ and a `saved` stamp is compared
   The analysis as a file: exportFile(id?) writes the one on screen (or an entry of the list) as <name>.<key>.json; importFile() asks for such a file and
   opens it through the app's own open, as a new entry. The file says which app it is from; numbers that JSON cannot carry (NaN, Infinity) and Sets/Maps are kept. */
var HistoryKit = (function(){
  var MAX = 40, GAP = 700;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plural(n, w){ return n + ' ' + (n === 1 ? w : (w === 'analysis' ? 'analyses' : w + 's')); }
  function when(t){
    var d = new Date(t), now = new Date(), hm = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === now.toDateString() ? 'Today ' + hm : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + hm;
  }
  var IC = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.5V12l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/></svg>',
    ren: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19h14"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>'
  };
  // A small dialog of the kit's own, so a rename or a delete asks the same way in every app.
  // o.choices: [{ label, note, on }] — a list of boxes to tick (All / None above it); the answer's third argument is the indices that are ticked.
  function pickHtml(ch){
    return '<div class="hk-pick"><div class="hk-pick-bar"><button type="button" class="btn" data-all="1">All</button><button type="button" class="btn" data-all="0">None</button></div><div class="hk-pick-list">' +
      ch.map(function(c, i){ return '<label><input type="checkbox" data-i="' + i + '"' + (c.on === false ? '' : ' checked') + '><span>' + esc(c.label) + '</span>' + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</label>'; }).join('') + '</div></div>';
  }
  function ask(title, body, o, cb){
    var back = document.createElement('div'); back.className = 'hk-back';
    back.innerHTML = '<div class="hk-dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><h3>' + esc(title) + '</h3>' + (body ? '<p>' + esc(body) + '</p>' : '') + (o.choices ? pickHtml(o.choices) : '') + (o.input ? '<input type="text" maxlength="80" spellcheck="false" autocomplete="off" value="' + esc(o.value || '') + '">' : '') + '<div class="hk-btns"><button type="button" class="btn' + (o.sec ? ' ' + o.sec : '') + '" data-x="0">Cancel</button><button type="button" class="btn ' + (o.danger ? (o.dangerCls || 'danger') : (o.primary || 'primary')) + '" data-x="1">' + esc(o.ok || 'OK') + '</button></div></div>';
    var prev = document.activeElement;
    function done(ok){ var v = o.input ? back.querySelector('input').value : null; back.remove(); document.removeEventListener('keydown', key, true); if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) {} } cb(ok, v, o.choices ? [].slice.call(back.querySelectorAll('.hk-pick input:checked')).map(function(c){ return +c.dataset.i; }) : null); }
    function key(e){ if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } else if (e.key === 'Enter' && o.input) { e.preventDefault(); e.stopPropagation(); done(true); } }
    back.addEventListener('click', function(e){ var al = e.target.closest && e.target.closest('[data-all]'); if (al) { [].slice.call(back.querySelectorAll('.hk-pick input')).forEach(function(c){ c.checked = al.dataset.all === '1'; }); return; } if (e.target === back) done(false); else { var b = e.target.closest('[data-x]'); if (b) done(b.dataset.x === '1'); } });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(back);
    var f = (o.input && back.querySelector('input')) || back.querySelector('[data-x="1"]'); if (f) { f.focus(); if (f.select) f.select(); }
  }
  // The name of an analysis nobody named: its app and the moment it was first kept (LUM20261102_1432), the shape of an Assay ID.
  function stampName(code, t){
    var d = new Date(t), z = function(v){ return (v < 10 ? '0' : '') + v; };
    return code + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes());
  }
  // Are these the readings of the plate the open entry was kept with? Half of the smaller set still in place says yes: wells corrected, added or
  // removed keep it; another plate does not. A value that fills many wells (an empty well reading 0, a flat background) says nothing about
  // which plate it is, so it is not counted — unless that leaves nothing to count.
  function sameReads(a, b){
    function telling(list){
      var n = {}, cap = Math.max(3, Math.round(list.length * 0.05)), val = function(t){ return t.slice(t.indexOf('=') + 1); };
      list.forEach(function(t){ n['v' + val(t)] = (n['v' + val(t)] || 0) + 1; });
      var out = list.filter(function(t){ return n['v' + val(t)] <= cap; });
      return out.length >= 4 ? out : list;
    }
    var x = telling(a), y = telling(b); if (!x.length || !y.length) return true;
    var have = {}, hits = 0; x.forEach(function(t){ have[t] = 1; }); y.forEach(function(t){ if (have[t]) hits++; });
    return hits >= 0.5 * Math.min(x.length, y.length);
  }
  // ── the analysis as a file ──
  var FILE_KIND = 'dhub-analysis', FILE_V = 1;
  function fenc(k, v){
    if (typeof v === 'number' && !isFinite(v)) return { $num: String(v) };
    if (v instanceof Set) return { $set: Array.from(v) };
    if (v instanceof Map) return { $map: Array.from(v) };
    return v;
  }
  function fdec(k, v){
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      var n = Object.keys(v);
      if (n.length === 1) { if (n[0] === '$num') return Number(v.$num); if (n[0] === '$set' && Array.isArray(v.$set)) return new Set(v.$set); if (n[0] === '$map' && Array.isArray(v.$map)) return new Map(v.$map); }
    }
    return v;
  }
  // two copies of an analysis are the same when everything but the app's caches (keys that start with _) and its save stamp is: Beacon's plates carry a rebuilt _bb, Tempo's project a time
  function fcmp(k, v){ return k.charAt(0) === '_' || k === 'saved' ? undefined : fenc(k, v); }
  function fileSafe(s){ return String(s || '').replace(/[^\w.\-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80); }
  function download(name, blob){
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function create(o){
    var H = { dbp: null, broken: null, list: [], q: '', timer: 0, loaded: false, id: null, quiet: 0, sig: '', warned: false, sfx: '', reads: null, gen: 0 };
    function letGo(){ H.id = null; H.sig = ''; H.sfx = ''; H.reads = null; H.gen++; }
    var noun = o.noun || 'analysis', K = o.classes || {};
    function dlg(extra){ extra.sec = K.sec || ''; extra.primary = K.primary || 'primary'; extra.dangerCls = K.danger || 'danger'; return extra; }
    function rootEl(){ return typeof o.root === 'string' ? document.getElementById(o.root) : o.root; }
    function toast(m, k){ if (o.toast) o.toast(m, k); }
    function db(){
      if (H.dbp) return H.dbp;
      H.dbp = new Promise(function(res, rej){
        var rq; try { rq = indexedDB.open(o.key + '_history', 1); } catch (e) { rej(e); return; }
        rq.onupgradeneeded = function(){ if (!rq.result.objectStoreNames.contains('runs')) rq.result.createObjectStore('runs', { keyPath: 'id' }); };
        rq.onsuccess = function(){ res(rq.result); };
        rq.onerror = function(){ rej(rq.error || new Error('Could not open the History database')); };
        rq.onblocked = function(){ rej(new Error('The History database is blocked by another tab')); };
      });
      H.dbp.catch(function(e){ H.broken = e; H.dbp = null; });
      return H.dbp;
    }
    function req(mode, fn){
      return db().then(function(d){ return new Promise(function(res, rej){
        var tx = d.transaction('runs', mode), r = fn(tx.objectStore('runs'));
        tx.oncomplete = function(){ res(r && 'result' in r ? r.result : undefined); };
        tx.onerror = tx.onabort = function(){ rej(tx.error || new Error('History write failed')); };
      }); });
    }
    function sort(){ H.list.sort(function(a, b){ return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updated - a.updated; }); }
    function changed(){ if (o.onChange) o.onChange(H.list); if (H.shown()) H.render(); }
    H.shown = function(){ return o.shown ? o.shown() : true; };
    H.load = function(){
      return req('readonly', function(st){ return st.getAll(); }).then(function(all){ H.list = (all || []).map(function(r){ return o.adapt && !r.data ? o.adapt(r) : r; }); sort(); H.loaded = true; changed(); })
        .catch(function(e){ H.broken = e; H.loaded = true; changed(); });
    };
    function find(id){ return H.list.filter(function(r){ return r.id === id; })[0]; }
    // Called after anything that changes the analysis. Saving waits for a quiet moment and skips what is already kept.
    H.touch = function(){
      if (H.broken) return;
      // Just after an Open the screen is still settling: look again once it has, so a change made in that moment is not lost.
      clearTimeout(H.timer); H.timer = setTimeout(H.save, Math.max(GAP, H.quiet - Date.now()));
    };
    H.save = function(){
      clearTimeout(H.timer);
      if (H.broken || !H.loaded) return Promise.resolve();
      var cur; try { cur = o.current(); } catch (e) { return Promise.resolve(); }
      if (!cur) { if (H.id) { H.id = null; H.sig = ''; H.reads = null; if (H.shown()) H.render(); } return Promise.resolve(); }   // the screen was emptied: nothing is "open now"
      var sig; try { sig = JSON.stringify([cur.name, cur.data]); } catch (e) { return Promise.resolve(); }
      var reads = cur.reads || null;
      if (H.id && H.reads && reads && !sameReads(H.reads, reads)) letGo();   // other readings: the entry that was open stays as it was kept
      var dk = cur.key ? cur.key + H.sfx : '';
      var rec = (H.id && find(H.id)) || (dk && H.list.filter(function(r){ return r.dkey === dk; })[0]) || null;
      if (rec && H.id !== rec.id) { H.id = rec.id; H.sig = ''; }
      if (rec && sig === H.sig) { H.reads = reads; return Promise.resolve(); }
      var now = Date.now(), gen = H.gen;
      var out = { id: rec ? rec.id : 'h' + now.toString(36) + Math.random().toString(36).slice(2, 6), dkey: dk, sfx: H.sfx, name: rec && rec.named && !cur.nameWins ? rec.name : (cur.name || stampName(o.code || String(o.app || noun).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(), rec ? rec.created : now)), named: !!(rec && rec.named),
        x: cur.x || null, bits: cur.bits || [], chips: cur.chips || [], files: cur.files || [], data: cur.data, created: rec ? rec.created : now, updated: now, pinned: rec ? !!rec.pinned : false };
      return req('readwrite', function(st){ return st.put(out); }).then(function(){
        if (gen === H.gen) { H.id = out.id; H.sig = sig; H.reads = reads; }   // (a release while this was being written: it is no longer the open one)
        var i = H.list.findIndex(function(r){ return r.id === out.id; }); if (i >= 0) H.list[i] = out; else H.list.push(out);
        sort();
        var over = H.list.length - MAX, drop = over > 0 ? H.list.filter(function(r){ return !r.pinned && r.id !== out.id; }).slice(-over) : [];
        if (drop.length) {
          H.list = H.list.filter(function(r){ return drop.indexOf(r) < 0; });
          return req('readwrite', function(st){ drop.forEach(function(r){ st.delete(r.id); }); });
        }
      }).then(changed).catch(function(e){
        H.broken = e;
        if (!H.warned) { H.warned = true; toast('History cannot be kept in this browser (' + ((e && e.message) || 'storage unavailable') + '). Save the project to keep your numbers.', 'err'); }
      });
    };
    H.open = function(id){
      var rec = find(id); if (!rec) return;
      clearTimeout(H.timer);
      H.quiet = Date.now() + 1200; H.sfx = rec.sfx || '';
      var r; try { r = o.open(typeof structuredClone === 'function' ? structuredClone(rec.data) : rec.data, rec); } catch (e) { console.warn('History open:', e); r = false; }
      // open may answer straight away or with a promise (Tempo reads its plates in again before it can say).
      Promise.resolve(r).then(function(ok){
        if (ok === false) { toast('“' + rec.name + '” could not be opened.', 'err'); return; }
        var cur = null; try { cur = o.current(); } catch (e) {}
        H.id = rec.id; H.gen++; H.reads = (cur && cur.reads) || null; try { H.sig = JSON.stringify([rec.named && !(cur && cur.nameWins) ? rec.name : (cur && cur.name), cur && cur.data]); } catch (e) { H.sig = ''; }
        H.quiet = Date.now() + 1200;
        if (o.afterOpen) o.afterOpen(rec);
        toast('“' + rec.name + '” is open.');
      }, function(e){ console.warn('History open:', e); toast('“' + rec.name + '” could not be opened.', 'err'); });
    };
    // The analysis on screen becomes a new entry of its own (see the header). Whatever was open is kept as it is by the caller, before this.
    H.release = function(){ var kept = H.save(); letGo(); if (H.shown()) H.render(); return kept; };
    H.fork = function(){ clearTimeout(H.timer); H.id = null; H.sig = ''; H.reads = null; H.gen++; H.sfx = '~' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); if (H.shown()) H.render(); };
    H.nextName = function(base){
      base = String(base || '').trim().replace(/\s*\(\d+\)$/, '');
      var used = {}; H.list.forEach(function(r){ used[String(r.name).toLowerCase()] = 1; });
      for (var n = 2; n < 1000; n++) { var c = base + ' (' + n + ')'; if (!used[c.toLowerCase()]) return c; }
      return base + ' (copy)';
    };
    H.remove = function(id){
      var rec = find(id); if (!rec) return;
      ask('Delete “' + rec.name + '” from History?', 'Its readings and layout are deleted from this browser.' + (id === H.id ? ' It is the ' + noun + ' open now: it stays open, and the next change keeps it again as a new entry.' : ''), dlg({ ok: 'Delete', danger: true }), function(ok){
        if (!ok) return;
        req('readwrite', function(st){ return st.delete(id); }).then(function(){ H.list = H.list.filter(function(r){ return r.id !== id; }); if (id === H.id) { H.id = null; H.sig = ''; H.reads = null; } changed(); });
      });
    };
    H.pin = function(id){
      var rec = find(id); if (!rec) return; rec.pinned = !rec.pinned;
      req('readwrite', function(st){ return st.put(rec); }).then(function(){ sort(); changed(); });
    };
    H.rename = function(id){
      var rec = find(id); if (!rec) return;
      ask('Rename this ' + noun, 'History keeps it under this name.', dlg({ input: true, value: rec.name, ok: 'Rename' }), function(ok, v){
        v = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (!ok || !v || v === rec.name) return;
        rec.name = v; rec.named = true;
        if (o.onRename) o.onRename(rec, rec.id === H.id);
        req('readwrite', function(st){ return st.put(rec); }).then(changed);
      });
    };
    // The analysis as a file. With no id: the one on screen (kept first, so the file carries the name History shows); with an id: that entry.
    H.exportFile = function(id){
      return (id ? Promise.resolve() : H.save()).then(function(){
        var rec = find(id || H.id), cur = null;
        if (!rec) {
          try { cur = o.current(); } catch (e) {}
          if (!cur) { toast('Nothing to export yet: read a plate first.', 'warn'); return false; }
          var t = Date.now();
          rec = { name: cur.name || stampName(o.code || String(o.app || noun).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(), t), named: false, x: cur.x || null, bits: cur.bits || [], chips: cur.chips || [], files: cur.files || [], data: cur.data, created: t };
        }
        var doc = { dhub: FILE_KIND, v: FILE_V, app: o.app || o.key, name: rec.name, named: !!rec.named, created: rec.created || Date.now(), saved: Date.now(), x: rec.x || null, bits: rec.bits || [], chips: rec.chips || [], files: rec.files || [], data: rec.data }, json;
        try { json = JSON.stringify(doc, fenc); } catch (e) { toast('This ' + noun + ' could not be written as a file (' + (e && e.message || e) + ').', 'err'); return false; }
        var fn = (fileSafe(rec.name) || o.key) + '.' + o.key + '.json';
        download(fn, new Blob([json], { type: 'application/json' }));
        toast('Saved ' + fn + ' (' + (json.length < 1048576 ? Math.max(1, Math.round(json.length / 1024)) + ' KB' : (json.length / 1048576).toFixed(1) + ' MB') + ').');
        return true;
      });
    };
    H.importText = function(text, fname){
      var doc, data = null, meta = {};
      try { doc = JSON.parse(text, fdec); } catch (e) { toast('That file is not an ' + noun + ' (it is not JSON).', 'err'); return Promise.resolve(false); }
      if (doc && doc.dhub === FILE_KIND) {
        if (doc.app && o.app && doc.app !== o.app) { toast('That file is ' + (/^[aeiou]/i.test(doc.app) ? 'an ' : 'a ') + doc.app + ' analysis — open it in ' + doc.app + '.', 'err'); return Promise.resolve(false); }
        if (doc.v > FILE_V) { toast('That file was written by a newer version of ' + (o.app || 'the app') + '. Reload the page and try again.', 'err'); return Promise.resolve(false); }
        data = doc.data; meta = doc;
      } else if (o.fileData) { try { data = o.fileData(doc); } catch (e) { data = null; } }
      if (!data || typeof data !== 'object') { toast('That file is not ' + (/^[aeiou]/i.test(o.app || '') ? 'an ' : 'a ') + (o.app || 'this app') + ' ' + noun + '.', 'err'); return Promise.resolve(false); }
      var now = Date.now(), created = +meta.created > 0 ? +meta.created : now;
      var base = String(meta.name || String(fname || '').replace(/\.json$/i, '').replace(/\.[A-Za-z]+$/, '')).replace(/\s+/g, ' ').trim().slice(0, 80) || stampName(o.code || String(o.app || noun).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(), created);
      // the same file again, while its analysis is still in History: that entry opens, no second copy
      var sameName = H.list.filter(function(r){ return String(r.name).toLowerCase() === base.toLowerCase(); }), dup = null;
      if (sameName.length) { try { var want = JSON.stringify(data, fcmp); dup = sameName.filter(function(r){ try { return o.sameData ? !!o.sameData(r.data, data) : JSON.stringify(r.data, fcmp) === want; } catch (e) { return false; } })[0] || null; } catch (e) {} }
      if (dup) { H.open(dup.id); return Promise.resolve(true); }
      var name = sameName.length ? H.nextName(base) : base;
      var out = { id: 'h' + now.toString(36) + Math.random().toString(36).slice(2, 6), dkey: '', sfx: '', name: name, named: !!meta.named, x: meta.x || null, bits: meta.bits || [], chips: meta.chips || [], files: meta.files || [], data: data, created: created, updated: now, pinned: false };
      return req('readwrite', function(st){ return st.put(out); }).then(function(){
        H.list.push(out); sort(); changed(); H.open(out.id); return true;
      }).catch(function(e){ toast('This browser would not keep the ' + noun + ' (' + ((e && e.message) || 'storage unavailable') + ').', 'err'); return false; });
    };
    H.importFile = function(){
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.style.display = 'none';
      inp.onchange = function(){ var f = inp.files && inp.files[0]; inp.remove(); if (f) f.text().then(function(t){ H.importText(t, f.name); }, function(){ toast('That file could not be read.', 'err'); }); };
      document.body.appendChild(inp); inp.click();
    };
    H.render = function(){
      var root = rootEl(); if (!root) return;
      function empty(t, p, act){ return '<div class="hk-empty">' + IC.clock + '<h3>' + esc(t) + '</h3><p>' + esc(p) + '</p>' + '<p style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' + (act ? '<button type="button" class="btn ' + (K.primary || 'primary') + '" data-a="empty">' + esc(act.label) + '</button>' : '') + '<button type="button" class="btn' + (K.sec ? ' ' + K.sec : '') + '" data-a="file">Open file…</button></p></div>'; }
      if (H.broken && !H.list.length) { root.innerHTML = empty('History cannot be kept here', 'This browser would not give ' + (o.app || 'the app') + ' a place to store analyses (' + (H.broken.message || 'storage unavailable') + '). Everything else works; save the project to keep your numbers.'); return; }
      if (!H.loaded) { root.innerHTML = ''; return; }
      if (!H.list.length) { root.innerHTML = empty('Nothing saved yet', 'Every ' + noun + ' you read is kept here by itself, under its name — open it again later exactly as you left it.', o.emptyAction); return; }
      var q = H.q.trim().toLowerCase(), shown = H.list.filter(function(r){ return !q || (r.name + ' ' + r.chips.join(' ') + ' ' + r.files.join(' ') + ' ' + r.bits.join(' ')).toLowerCase().indexOf(q) >= 0; });
      var h = '<div class="hk-bar"><div class="hk-title">History<span class="sub">' + plural(H.list.length, 'analysis') + ' · kept on this device</span></div><input class="hk-q" type="search" id="hk-q" placeholder="Find an ' + esc(noun) + ', compound or file" aria-label="Find in History" value="' + esc(H.q) + '"><button type="button" class="btn' + (K.sec ? ' ' + K.sec : '') + '" data-a="file" title="Open an ' + esc(noun) + ' saved as a .json file">Open file…</button></div><div class="hk-list">';
      shown.forEach(function(r){
        var now = r.id === H.id;
        h += '<div class="hk-row' + (now ? ' now' : '') + '"><div class="hk-main"><div class="hk-name"><span class="n" title="' + esc(r.name) + '">' + esc(r.name) + '</span>' + (now ? '<span class="hk-pill">Open now</span>' : '') + (r.pinned ? '<span class="hk-pill pin">Pinned</span>' : '') + '</div>' +
          (r.bits.length ? '<div class="hk-meta">' + esc(r.bits.join(' · ')) + '</div>' : '') +
          (r.chips.length ? '<div class="hk-chips">' + r.chips.slice(0, 8).map(function(c){ return '<span class="hk-chip">' + esc(c) + '</span>'; }).join('') + (r.chips.length > 8 ? '<span class="hk-chip">+ ' + (r.chips.length - 8) + ' more</span>' : '') + '</div>' : '') +
          (r.files.length ? '<div class="hk-files" title="' + esc(r.files.join(', ')) + '">' + esc(r.files.join(' · ')) + '</div>' : '') + '</div>' +
          '<div class="hk-side"><div class="hk-when">' + when(r.updated) + '</div><div class="hk-acts">' +
          '<button type="button" class="hk-ic' + (r.pinned ? ' on' : '') + '" data-a="pin" data-id="' + esc(r.id) + '" title="' + (r.pinned ? 'Unpin' : 'Pin to the top') + '" aria-label="Pin">' + IC.pin + '</button>' +
          '<button type="button" class="hk-ic" data-a="ren" data-id="' + esc(r.id) + '" title="Rename" aria-label="Rename">' + IC.ren + '</button>' +
          '<button type="button" class="hk-ic" data-a="save" data-id="' + esc(r.id) + '" title="Save as a .json file" aria-label="Save as a file">' + IC.dl + '</button>' +
          '<button type="button" class="hk-ic" data-a="del" data-id="' + esc(r.id) + '" title="Delete from History" aria-label="Delete">' + IC.del + '</button>' +
          '<button type="button" class="btn' + (now ? (K.sec ? ' ' + K.sec : '') : ' ' + (K.primary || 'primary')) + '" data-a="open" data-id="' + esc(r.id) + '">' + (now ? 'Show' : 'Open') + '</button></div></div></div>';
      });
      if (!shown.length) h += '<div class="hk-empty" style="margin:30px auto"><p>Nothing in History matches “' + esc(H.q) + '”.</p></div>';
      root.innerHTML = h + '</div><div class="hk-foot">An ' + esc(noun) + ' is saved a moment after any change. Renaming it here renames the entry. Save as a file keeps one outside this browser; Open file brings it back.</div>';
    };
    (function wire(){
      var root = rootEl(); if (!root) return;
      root.addEventListener('click', function(e){
        var b = e.target.closest('[data-a]'); if (!b) return;
        var id = b.dataset.id, a = b.dataset.a;
        if (a === 'empty') { if (o.emptyAction) o.emptyAction.fn(); return; }
        if (a === 'file') { H.importFile(); return; }
        if (a === 'save') { H.exportFile(id); return; }
        if (a === 'open') { if (id === H.id) { if (o.afterOpen) o.afterOpen(find(id)); } else H.open(id); }
        else if (a === 'del') H.remove(id); else if (a === 'pin') H.pin(id); else if (a === 'ren') H.rename(id);
      });
      root.addEventListener('input', function(e){
        if (e.target.id !== 'hk-q') return;
        H.q = e.target.value; var pos = e.target.selectionStart; H.render(); var q = document.getElementById('hk-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} }
      });
    })();
    // Anything a person does can change the analysis: look again a moment after it, and keep what was typed when the tab is left.
    ['change', 'click', 'keyup', 'paste', 'drop'].forEach(function(ev){ document.addEventListener(ev, function(e){ var r = rootEl(); if (r && r.contains(e.target)) return; H.touch(); }, true); });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) H.save(); });
    window.addEventListener('pagehide', function(){ H.save(); });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    H.load();
    return H;
  }
  return { create: create, ask: ask, when: when };
})();
