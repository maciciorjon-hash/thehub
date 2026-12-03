// LbMapKit — "Layout from Labbook": the dialog the analysis apps share (Beacon, Tempo).
// The kit is the door to the notebook and the dialog: inside dHUB it asks Labbook (loaded out of sight, read only) for the
// experiments that have a plate map (lbPlateMapsForApps), lists them, preselects the one whose code is in the analysis' names
// and keeps the keys to itself. What a Labbook well means is the app's own business: it hands the kit what to show and applies it.
//
//   var K = LbMapKit.create({
//     sub,                       the line under the title
//     btn: { sec, pri },         the app's button classes
//     texts(),                   names to look for an experiment code in
//     suspend() → token|null     a Setup dialog is closed while this one is open; resume(token) opens it again
//     back(),                    where focus goes when what opened the dialog is gone
//     open(exp) → state          the person's choices for an experiment: { rows: [{ use }] , … }
//     view(exp, state) → { rows: [{ name, sub, options: [{ v, text, off }], over }], opts: html, notes: [html], previews: [{ mini, sum } | { none }], ok, status },
//     change(el, state) → false  a control of `opts` changed; false when nothing on screen depends on it
//     click(el, state) → bool    a button of `opts` was pressed
//     use(exp, state) → bool     apply it; true closes the dialog
//   });
//   K.open() · K.close()
//   LbMapKit.host() → the dHUB window when Labbook can be asked, else null
var LbMapKit = (function(){
  function host(){ try { var p = window.parent; return p && p !== window && p.hubEnsureApp && p._isAppAccessible && p._isAppAccessible('labbook') ? p : null; } catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plural(n, word){ return n + ' ' + word + (n === 1 ? '' : 's'); }
  // The experiment an analysis is probably of: its code, written as a word in one of the names. The longest code wins
  // (SP_NB20261115_CRBN over SP_NB20261115). Nothing is applied by this.
  function match(list, texts){
    var best = null;
    list.forEach(function(e){
      var parts = String(e.code || '').split(/[\s_\-]+/).filter(Boolean); if (parts.join('').length < 6) return;
      var re = new RegExp('(^|[^a-z0-9])' + parts.map(function(x){ return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('[\\s_\\-]*') + '($|[^a-z0-9])', 'i');
      if (texts.some(function(t){ return t && re.test(String(t)); }) && (!best || e.code.length > best.code.length)) best = e;
    });
    return best ? best.id : null;
  }
  function create(o){
    var B = null;   // { list, id, st, q, from, opener, timer, since, match }
    var d = null;
    function el(id){ return document.getElementById(id); }
    function build(){
      d = document.createElement('div'); d.id = 'lbm';
      d.innerHTML = '<div class="lbm-card" role="dialog" aria-modal="true" aria-labelledby="lbm-t">' +
        '<div class="lbm-hd"><div><h2 id="lbm-t">Layout from Labbook</h2><p>' + esc(o.sub) + '</p></div>' +
        '<button type="button" class="lbm-x" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="lbm-body"><div class="lbm-side"><input type="search" id="lbm-q" placeholder="Search by code, title or project" aria-label="Search experiments" autocomplete="off"><div class="lbm-list" id="lbm-list"></div></div><div class="lbm-main" id="lbm-main"></div></div>' +
        '<div class="lbm-ft"><span class="lbm-status" id="lbm-status" role="status"></span><button type="button" class="' + o.btn.sec + '" id="lbm-no">Cancel</button><button type="button" class="' + o.btn.pri + '" id="lbm-ok">Use this layout</button></div></div>';
      document.body.appendChild(d);
      d.addEventListener('mousedown', function(e){ if (e.target === d) close(); });
      d.addEventListener('input', function(e){ if (e.target.id === 'lbm-q') { B.q = e.target.value; list(); } });
      d.addEventListener('change', function(e){
        var t = e.target; if (t.id === 'lbm-q' || !B || !B.st) return;
        var r = t.getAttribute('data-row');
        // a change that shows nowhere else is not redrawn: a text box reports it as the next button is being pressed, and redrawing then would take the click away
        if (r !== null) B.st.rows[+r].use = +t.value; else if (!o.change || o.change(t, B.st) === false) return;
        detail(); var again = d.querySelector(r !== null ? '[data-row="' + r + '"]' : '#' + t.id); if (again) again.focus();
      });
      d.addEventListener('click', function(e){
        if (!B || !e.target.closest) return;
        var b = e.target.closest('[data-exp]'); if (b) { pick(b.getAttribute('data-exp')); return; }
        if (e.target.closest('.lbm-x') || e.target.closest('#lbm-no')) { close(); return; }
        if (e.target.closest('#lbm-ok')) { use(); return; }
        if (B.st && o.click && o.click(e.target, B.st)) detail();
      });
      // The dialog keeps the keys: Escape closes it, Tab stays inside it, and neither a key nor a paste reaches the page behind.
      // At the window, so it is heard before the Setup dialog this one may open again: one Escape closes one thing.
      window.addEventListener('keydown', function(e){
        if (!B) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
        if (e.key === 'Tab') {
          var f = Array.prototype.filter.call(d.querySelectorAll('button,input,select'), function(n){ return !n.disabled && n.getClientRects().length; });
          if (!f.length) return;
          var i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1);
          e.preventDefault(); f[n].focus();
        }
        if (!d.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } else e.stopPropagation();
      }, true);
      window.addEventListener('paste', function(e){ if (!B) return; e.stopImmediatePropagation(); if (!/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) e.preventDefault(); }, true);
    }
    function open(){
      var h = host(); if (!h) return false;
      var opener = document.activeElement, from = o.suspend ? o.suspend() : null;
      if (!d) build();
      B = { list: null, id: null, st: null, q: '', from: from, opener: from === null ? opener : null, timer: 0, since: Date.now() };
      d.classList.add('on');
      el('lbm-q').value = '';
      list(); detail();
      el('lbm-q').focus();
      try { h.hubEnsureApp('labbook'); } catch(e){}
      read(B);
      return true;
    }
    // Labbook may still be loading, and on a computer with no local copy its experiments arrive from the cloud a moment later.
    function read(me){
      if (B !== me) return;
      var got = null;
      try { var f = host().document.getElementById('frame-labbook'), w = f && f.contentWindow; if (w && w.lbPlateMapsForApps) got = w.lbPlateMapsForApps(); } catch(e){}
      var waited = Date.now() - me.since;
      if (got && got.length) {
        me.list = got; me.match = match(got, o.texts());
        list(); if (me.match) pick(me.match); else detail();
        return;
      }
      if (waited > 20000) { me.list = got || []; me.failed = !got; list(); detail(); return; }
      me.timer = setTimeout(function(){ read(me); }, 250);
    }
    function close(applied){
      if (!B) return;
      var me = B; B = null; clearTimeout(me.timer);
      d.classList.remove('on');
      if (me.from !== null) { o.resume(me.from); return; }
      var p = me.opener; if (!applied && p && p.isConnected && p.focus) p.focus(); else { var b = o.back && o.back(); if (b && !b.hidden) b.focus(); }
    }
    function current(){ return B && B.list ? B.list.filter(function(e){ return e.id === B.id; })[0] || null : null; }
    function list(){
      var box = el('lbm-list'); if (!box || !B) return;
      if (!B.list) { box.innerHTML = '<p class="lbm-none">Reading your notebook…</p>'; return; }
      if (!B.list.length) { box.innerHTML = '<p class="lbm-none">' + (B.failed ? 'Labbook did not answer. Close this and try again.' : 'No experiment in Labbook has a plate map yet.') + '</p>'; return; }
      var q = B.q.trim().toLowerCase();
      var show = B.list.filter(function(e){ return !q || [e.code, e.title, e.project].join(' ').toLowerCase().indexOf(q) >= 0; });
      if (B.match) show = show.filter(function(e){ return e.id === B.match; }).concat(show.filter(function(e){ return e.id !== B.match; }));
      box.innerHTML = show.map(function(e){
        return '<button type="button" class="lbm-exp' + (e.id === B.id ? ' on' : '') + '" data-exp="' + esc(e.id) + '" aria-pressed="' + (e.id === B.id) + '"><b>' + esc(e.code || e.title || 'Untitled') + '</b>' +
          (e.code && e.title ? '<span>' + esc(e.title) + '</span>' : '') +
          '<span class="lbm-sub">' + esc([e.project, e.date, plural(e.plates.length, 'plate'), e.archived ? 'archived' : ''].filter(Boolean).join(' · ')) + '</span>' +
          (e.id === B.match ? '<span class="lbm-match">Its code is in this analysis’s name</span>' : '') + '</button>';
      }).join('') || '<p class="lbm-none">Nothing matches “' + esc(B.q) + '”.</p>';
    }
    function pick(id){
      if (!B) return;
      B.id = id; var e = current(); B.st = e ? o.open(e) : null;
      Array.prototype.forEach.call(el('lbm-list').querySelectorAll('[data-exp]'), function(b){ var on = b.getAttribute('data-exp') === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      detail();
    }
    function detail(){
      var main = el('lbm-main'), ok = el('lbm-ok'), st = el('lbm-status'); if (!main || !B) return;
      var e = current();
      if (!e) { main.innerHTML = '<p class="lbm-none">' + (B.list && B.list.length ? 'Choose an experiment on the left to see its plate map.' : '') + '</p>'; ok.disabled = true; st.textContent = ''; return; }
      var v = o.view(e, B.st), top = main.scrollTop;
      var rows = v.rows.map(function(r, i){
        var opts = r.options.map(function(q){ return '<option value="' + q.v + '"' + (B.st.rows[i].use === q.v ? ' selected' : '') + (q.off ? ' disabled' : '') + '>' + esc(q.text) + '</option>'; }).join('');
        return '<div class="lbm-row"><label for="lbm-r' + i + '"><b>' + esc(r.name) + '</b><span>' + esc(r.sub) + '</span></label><select id="lbm-r' + i + '" data-row="' + i + '">' + opts + '</select>' + (r.over ? '<span class="lbm-over">' + esc(r.over) + '</span>' : '') + '</div>';
      }).join('');
      var pvs = v.previews.map(function(p){ return p.none ? '<div class="lbm-pv"><p class="lbm-none">' + esc(p.none) + '</p></div>' : '<div class="lbm-pv"><div class="sx-mini-wrap">' + p.mini + '</div><p class="lbm-sum">' + esc(p.sum) + '</p></div>'; }).join('');
      main.innerHTML = '<div class="lbm-map"><h3>Which layout goes on which plate</h3>' + rows + (v.opts ? '<div class="lbm-opts">' + v.opts + '</div>' : '') + '</div>' +
        (v.notes.length ? '<ul class="lbm-notes">' + v.notes.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ul>' : '') + '<div class="lbm-pvs">' + pvs + '</div>';
      main.scrollTop = B.shown === B.id ? top : 0; B.shown = B.id;
      ok.disabled = !v.ok; st.textContent = v.status;
    }
    function use(){ var e = current(); if (!e) return; if (o.use(e, B.st)) close(true); }
    return { open: open, close: close };
  }
  return { host: host, match: match, create: create };
})();
