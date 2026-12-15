// The right-click menu, the same in every place that has one. SHORT: a header, the thing's own actions (at most
// five), then groups that open on hover — Copy ▸, Export ▸, the app's own — and, on the empty page, dHUB ▸.
// Every item must do something visible (tools/ctx_audit.mjs, CX1); an action that needs data has `when`.
//   ctxBind(resolve, editable)  resolve(event) returns the items for what is under the pointer, or null to
//                        leave the browser's own menu alone. Fields keep their native menu (paste,
//                        spelling) and so does any selected text — the kit never takes those. `editable` is
//                        a selector for the editable labels an app wants its own menu on (with nothing
//                        selected in them; a selection still gets the native Copy / spelling menu).
//   ctxApp(resolve, opts) the whole menu for an app: resolve(event, target) returns the items for what the
//                        pointer is on (or null). On a thing (the app's own items, a table cell, an image) the
//                        menu is that thing's, plus table / image copy as groups and the opts.acts marked
//                        `always`. On the empty page: opts.acts, then the common tail dHUB ▸ (Search everything,
//                        Dark mode, Back to the Hub). opts.acts: [{l, f, args, k, danger, when, g, always}], shown
//                        only if function f exists and `when()` holds; `g:'Export'` puts it in that group (a group
//                        of one folds into a flat item). opts.editable (a selector) gives those editable labels
//                        the menu too; opts.canvas:false skips the image items (a WebGL viewer cannot be read back).
//   ctxOpen(items, x, y) items: {label, k:'⌘C', act, disabled, danger, check, sub:[items]} | {sep:true} | {hd:'title'}
//                        `sub` is a flyout opened by hover (110 ms) or → / Enter, closed by ← / Esc; one level deep.
//   ctxClose(), ctxIsOpen(), CTX_MOD ('⌘' or 'Ctrl+'), ctxApp.tail() the common tail, ctxApp.copy / say / arg
// The menu is measured, then kept fully on screen (a flyout opens on the other side when there is no room);
// ↑ ↓ Enter Esc work; a press outside, a scroll, a resize or a blur puts it away. It needs the page's tokens
// (--surface, --border2, --text…).
var CTX_MOD = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl+';
var ctxClose, ctxIsOpen, ctxOpen, ctxBind, ctxApp;
(function(){
  var lv = [];   // open levels, root first: { el, list, on }
  var timer = null;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  ctxClose = function(){ clearTimeout(timer); lv.forEach(function(L){ L.el.remove(); }); lv = []; };
  ctxIsOpen = function(){ return lv.length > 0; };
  function clean(items){
    var list = [];
    (items || []).forEach(function(it){
      if (!it) return;
      if (it.sep) { if (list.length && !list[list.length - 1].sep) list.push(it); return; }
      list.push(it);
    });
    while (list.length && list[list.length - 1].sep) list.pop();
    return list;
  }
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>';
  function drop(depth){ while (lv.length > depth) { lv.pop().el.remove(); } }
  function place(m, x, y, rect){
    var w = m.offsetWidth, h = m.offsetHeight, M = 8, left, top;
    if (rect) {   // a flyout: beside its row, on the other side when there is no room
      left = rect.right + w + M > window.innerWidth ? rect.left - w + 4 : rect.right - 4; top = rect.top - 6;
    } else { left = x + w + M > window.innerWidth ? x - w : x; top = y + h + M > window.innerHeight ? y - h : y; }
    m.style.left = Math.max(M, Math.min(left, window.innerWidth - w - M)) + 'px';
    m.style.top = Math.max(M, Math.min(top, window.innerHeight - h - M)) + 'px';
  }
  function level(items, x, y, depth, rect, focus){
    var list = clean(items);
    if (!list.filter(function(i){ return i.label; }).length) return null;
    drop(depth);
    var m = document.createElement('div'); m.className = 'ctx' + (depth ? ' ctx-sub' : ''); m.setAttribute('role', 'menu'); m.tabIndex = -1;
    m.innerHTML = list.map(function(it, i){
      if (it.sep) return '<div class="ctx-sep" role="separator"></div>';
      if (it.hd) return '<div class="ctx-hd">' + esc(it.hd) + '</div>';
      var sub = it.sub && depth < 1;
      return '<button class="ctx-i' + (it.danger ? ' danger' : '') + (sub ? ' has-sub' : '') + '" role="menuitem" data-i="' + i + '"' + (sub ? ' aria-haspopup="menu" aria-expanded="false"' : '') + (it.disabled ? ' disabled' : '') + '>' +
        (it.check !== undefined ? '<span class="ck">' + (it.check ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</span>' : '') + '<span>' + esc(it.label) + '</span>' + (it.k ? '<span class="k">' + esc(it.k) + '</span>' : '') + (sub ? CHEV : '') + '</button>';
    }).join('');
    document.body.appendChild(m);
    place(m, x, y, rect);
    requestAnimationFrame(function(){ m.classList.add('open'); });
    var L = { el: m, list: list, on: -1, depth: depth }; lv.push(L);
    function hi(i){ L.on = i; m.querySelectorAll('.ctx-i').forEach(function(b){ b.classList.toggle('on', +b.dataset.i === i); }); }
    function openSub(i, withFocus){
      var it = list[i]; if (!it || !it.sub || it.disabled) return;
      var b = m.querySelector('.ctx-i[data-i="' + i + '"]');
      drop(depth + 1);
      m.querySelectorAll('.has-sub').forEach(function(n){ n.setAttribute('aria-expanded', n === b ? 'true' : 'false'); });
      var s = level(it.sub, 0, 0, depth + 1, b.getBoundingClientRect(), !!withFocus);
      if (s && withFocus) { s.el.focus({ preventScroll: true }); s.move(1); }
    }
    function move(d){
      var idx = list.map(function(it, i){ return it.label && !it.disabled ? i : -1; }).filter(function(i){ return i >= 0; });
      if (!idx.length) return;
      var p = idx.indexOf(L.on);
      hi(idx[p < 0 ? (d > 0 ? 0 : idx.length - 1) : (p + d + idx.length) % idx.length]);
    }
    L.move = move;
    function run(i){
      var it = list[i]; if (!it || it.disabled) return;
      if (it.sub && depth < 1) { openSub(i, true); return; }
      if (!it.act) return;
      ctxClose();
      try { it.act(); } catch(err){ (window.hubToast || window.toast || console.error)('That did not work: ' + err.message); }
    }
    m.addEventListener('mouseover', function(e){
      var b = e.target.closest('.ctx-i'); if (!b || b.disabled) return;
      var i = +b.dataset.i; hi(i); clearTimeout(timer);
      if (list[i].sub && depth < 1) timer = setTimeout(function(){ openSub(i, false); }, 110);
      else if (lv.length > depth + 1) timer = setTimeout(function(){ drop(depth + 1); m.querySelectorAll('.has-sub').forEach(function(n){ n.setAttribute('aria-expanded', 'false'); }); }, 220);
    });
    if (depth) m.addEventListener('mouseenter', function(){ clearTimeout(timer); });   // the pointer made it across: the row that opened this one stays
    m.addEventListener('mouseleave', function(){ if (depth === lv.length - 1) hi(-1); });
    m.addEventListener('click', function(e){ var b = e.target.closest('.ctx-i'); if (b) run(+b.dataset.i); });
    m.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    m.addEventListener('keydown', function(e){
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (L.on >= 0 && list[L.on].sub) openSub(L.on, true); }
      else if (e.key === 'ArrowLeft') { if (depth) { e.preventDefault(); drop(depth); if (lv[depth - 1]) lv[depth - 1].el.focus({ preventScroll: true }); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (L.on >= 0) run(L.on); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (depth) { drop(depth); if (lv[depth - 1]) lv[depth - 1].el.focus({ preventScroll: true }); } else ctxClose(); }
      else if (e.key === 'Tab') { e.preventDefault(); ctxClose(); }
    });
    if (focus !== false) m.focus({ preventScroll: true });
    return L;
  }
  ctxOpen = function(items, x, y){ ctxClose(); level(items, x, y, 0, null); };
  ctxBind = function(resolve, editable){
    document.addEventListener('contextmenu', function(e){
      var t = e.target; if (!t || !t.closest) return;
      if (t.closest('.ctx')) { e.preventDefault(); return; }
      if (e.defaultPrevented) return;   // the page already answered (its own menu on a canvas, a column header…)
      // Fields keep the browser's menu (paste, spelling), and so does any selected text.
      if (t.closest('input,textarea,select,[contenteditable="true"]') && !(editable && t.closest(editable))) return;
      var sel = window.getSelection && window.getSelection(); if (sel && String(sel).trim() && !(editable && t.closest(editable))) return;   // (an app that wants its own menu on a label puts Cut / Copy / Paste in it)
      var items = resolve(e); if (!items) return;
      e.preventDefault();
      ctxOpen(items, e.clientX, e.clientY);
    });
  };
  // ── what any page can offer ────────────────────────────────────────────────────────────────
  function say(m){ (window.hubToast || window.toast || window.showToast || console.log)(m); }
  function copyText(txt, msg){
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ say(msg); }).catch(function(){ say('The browser did not allow copying.'); });
    else say('The browser did not allow copying.');
  }
  function bgColour(){
    var v = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || getComputedStyle(document.body).backgroundColor;
    return v || '#fff';
  }
  function imageBlob(el, cb){
    var w = el.naturalWidth || el.width, h = el.naturalHeight || el.height;
    if (!w || !h) { say('Nothing to copy yet.'); return; }
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.fillStyle = bgColour(); x.fillRect(0, 0, w, h);
    try { x.drawImage(el, 0, 0, w, h); c.toBlob(function(b){ if (b) cb(b); else say('Could not make the image.'); }, 'image/png'); }
    catch(err){ say('That image cannot be read back.'); }
  }
  function download(name, blob){
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
  }
  function imageItems(el, name){
    return [
      { label: 'Image', g: 'Copy', act: function(){
          if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) { say('This browser cannot copy images — use Save image.'); return; }
          imageBlob(el, function(b){ navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function(){ say('Image copied.'); }).catch(function(){ say('The browser did not allow copying the image.'); }); });
        } },
      { label: 'Image (.png)', g: 'Export', act: function(){ imageBlob(el, function(b){ download((name || document.title || 'image').replace(/[\\/:*?"<>|\s]+/g, '_') + '.png', b); }); } }
    ];
  }
  function cellText(c){ return (c.innerText || c.textContent || '').replace(/\s+/g, ' ').trim(); }
  function tableItems(cell){
    var tb = cell.closest('table'); if (!tb) return [];
    var row = cell.closest('tr'), rows = Array.prototype.slice.call(tb.rows), ci = Array.prototype.indexOf.call(row.cells, cell);
    var tsv = function(rs){ return rs.map(function(r){ return Array.prototype.map.call(r.cells, cellText).join('\t'); }).join('\n'); };
    return [
      { label: 'Cell', g: 'Copy', act: function(){ copyText(cellText(cell), 'Copied.'); } },
      { label: 'Row', g: 'Copy', act: function(){ copyText(tsv([row]), 'Row copied.'); } },
      { label: 'Column', g: 'Copy', act: function(){ copyText(rows.map(function(r){ return r.cells[ci] ? cellText(r.cells[ci]) : ''; }).join('\n'), 'Column copied.'); } },
      { label: 'Table', g: 'Copy', act: function(){ copyText(tsv(rows), 'Table copied — paste it into Excel.'); } }
    ];
  }
  // the first argument of an inline handler on the element or an ancestor: onclick="openDrawer('c7')" → 'c7'
  function argOf(t, fn){
    var re = new RegExp(fn + "\\(\\s*\\\\?'([^'\\\\]+)");
    for (var n = t; n && n.nodeType === 1; n = n.parentElement) { var m = re.exec(n.getAttribute('onclick') || ''); if (m) return { id: m[1], el: n }; }
    return null;
  }
  function hosted(){ try { return window.parent && window.parent !== window; } catch(e){ return false; } }
  function toggleTheme(){
    var root = document.documentElement, was = root.getAttribute('data-theme'), chk = document.getElementById('theme-chk');
    if (chk) { chk.checked = was !== 'dark'; chk.dispatchEvent(new Event('change', { bubbles: true })); }
    if (root.getAttribute('data-theme') === was && typeof window.toggleTheme === 'function') window.toggleTheme();
    if (root.getAttribute('data-theme') === was) {   // neither wired: set it, and keep the Hub's choice
      var nx = was === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', nx); try { localStorage.setItem('hub_theme', nx); } catch(e){}
    }
  }
  // The tail every menu ends with: the Hub's own small things, in one place.
  function tail(){
    var dark = document.documentElement.getAttribute('data-theme') === 'dark', P = hosted() ? window.parent : null, sub = [];
    if (P && P.hubSpot && P.hubSpot.open) sub.push({ label: 'Search everything…', k: CTX_MOD + 'K', act: function(){ P.hubSpot.open(); } });
    sub.push({ label: dark ? 'Light mode' : 'Dark mode', act: toggleTheme });
    if (P && typeof P.backToHub === 'function') sub.push({ label: 'Back to the Hub', act: function(){ P.backToHub(); } });
    return sub.length > 1 ? [{ label: 'dHUB', sub: sub }] : sub;
  }
  // One shape for every menu: what is under the pointer, then the same few groups in the same order
  // (Copy, Export, the app's own), then dHUB. A group of one is shown as that item; two or more fold into a submenu.
  var GROUP_ORDER = ['Copy', 'Export'];
  function fold(flat, groups){
    var out = [], names = GROUP_ORDER.filter(function(n){ return groups[n]; }).concat(Object.keys(groups).filter(function(n){ return GROUP_ORDER.indexOf(n) < 0; }));
    names.forEach(function(n){
      var g = groups[n];
      if (g.length === 1) out.push({ label: n === 'Copy' || n === 'Export' ? n + ' ' + g[0].label.replace(/^./, function(c){ return c.toLowerCase(); }) : g[0].label, k: g[0].k, danger: g[0].danger, act: g[0].act });
      else out.push({ label: n, sub: g });
    });
    return flat.concat(out);
  }
  ctxApp = function(resolve, opts){
    opts = opts || {};
    ctxBind(function(e){
      var t = e.target, own = resolve ? resolve(e, t) : null, top = [], groups = {};
      function put(it){ if (it.g) (groups[it.g] = groups[it.g] || []).push(it); else top.push(it); }
      (own || []).forEach(function(it){ if (!it) return; if (it.g) put(it); else top.push(it); });
      var img = t.closest('canvas,img');
      if (opts.canvas !== false && img && (img.width || img.naturalWidth) > 60 && !img.closest('button,[role=button]')) imageItems(img, opts.name).forEach(put);
      var cell = t.closest('td,th');
      if (cell && cell.closest('table')) tableItems(cell).forEach(put);
      // The app's own page-level actions belong to the empty page: on a thing (a row, a cell, a picture) the menu is that
      // thing's, plus any action the app marks `always` (Export, for a figure).
      var onThing = (own && own.some(Boolean)) || cell || (opts.canvas !== false && img && (img.width || img.naturalWidth) > 60), flat = [];
      (opts.acts || []).filter(function(a){ return typeof window[a.f] === 'function' && (!a.when || a.when()) && (!onThing || a.always); }).forEach(function(a){
        var it = { label: a.l, k: a.k, danger: a.danger, g: a.g, act: function(){ window[a.f].apply(null, a.args || []); } };
        if (a.g) put(it); else flat.push(it);
      });
      var items = fold(top.concat(top.length && flat.length ? [{ sep: true }] : [], flat), groups);
      return onThing ? items : items.concat(items.length ? [{ sep: true }] : [], tail());   // the Hub's own few things end the page's menu, not a thing's
    }, opts.editable);
  };
  ctxApp.arg = argOf; ctxApp.tail = tail; ctxApp.copy = copyText; ctxApp.say = say; ctxApp.imageItems = imageItems;
  document.addEventListener('pointerdown', function(e){ if (lv.length && !e.target.closest('.ctx')) ctxClose(); }, true);
  window.addEventListener('blur', ctxClose);
  window.addEventListener('resize', ctxClose);
  document.addEventListener('scroll', function(e){ if (lv.length && !(e.target.closest && e.target.closest('.ctx'))) ctxClose(); }, true);
})();
