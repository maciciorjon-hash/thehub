// Dotty — the dot of the dHUB logo, come to life. It appears the first time the logo is pressed over and over; from then on
// Settings › Appearance has a switch for it.
//
// Flat pixel art: a round dot in the logo dot's own colour, two little arms, two eyes. No shading, no feet. It sits still beside the
// logo and blinks. A pose means something: eyes down with a countdown (a bench timer is running), a jump and ^ ^ (a
// timer ended, something was saved), an arm up with "!" (the sync or the backup needs you), slanted eyes and "!" (an error), flat
// (asleep). The words beside it are a button that goes there.
//
// It can be picked up and carried. Let go and it flies back to its place: jetpack, wings or a balloon going up, a parachute
// coming down, a different one from the last time.
//
// Nothing runs at rest: the frame loop only runs while something moves.
//
//   Dotty.set(true|false)  Dotty.isOn()  Dotty.summon()  Dotty.react('good'|'done'|'bad')  Dotty.sync()  Dotty.state()
var Dotty = (function () {
  'use strict';
  var C = 3, GW = 48, GH = 40, MX = 24, FY = 30, KEY = 'hub_dotty', SEEN = 'hub_dotty_seen';
  var INK = '#0c3b41', TIP = 36;   // TIP: how high above its feet the body reaches, in px

  // ---------------------------------------------------------------- the drawings
  // The body is an ellipse of w × h cells, so squashed, stretched and flat are the same dot. er: the row its eyes start on.
  var POSE = { sit: { w: 12, h: 12, er: 4 }, squash: { w: 14, h: 10, er: 3 }, tall: { w: 10, h: 14, er: 5 }, pool: { w: 16, h: 5, er: 2 } };
  // eyes, two or three cells wide. down: rows below the eye's own.
  var EYES = {
    open: { rows: ['XX', 'XX', 'XX'], down: 0 }, wide: { rows: ['XX', 'XX', 'XX', 'XX'], down: -1 },
    blink: { rows: ['XX'], down: 2 }, shut: { rows: ['XX'], down: 0 }, happy: { rows: ['.X.', 'X.X'], down: 1 },
    sad: { rows: ['..X', 'XX.'], down: 1 }, dizzy: { rows: ['X.X', '.X.', 'X.X'], down: 0 }
  };
  // gadgets. o = outline, w = white, r = red, g/G = grey, k = dark
  var HUE = { o: INK, w: '#ffffff', s: '#bcd0ea', r: '#e85646', g: '#d6dce4', G: '#929aac', k: '#4e4654', a: '#ff7a1a', c: '#fff0d6' };
  var WING = [
    ['.....oo.', '...oowwo', '..owwwwo', '.owwwswo', 'owwswso.', 'owswoo..', 'oooo....'],
    ['.oooooo.', 'owwwwwwo', 'owwwwsso', 'owsswoo.', '.oooo...'],
    ['oooo....', 'owwwoo..', 'owwswwo.', '.owwswwo', '..oowwso', '....oooo']];
  var WINGAT = [5, 2, 0];
  var PACK = ['.oo.', 'orro', 'oggo', 'oggo', 'ogGo', 'oooo', '.kk.'];
  var CHUTE = ['.......aaaaaaaa.......', '....aaacccaacccaaa....', '..aaccccaaaaaaccccaa..', '.aaccccaaaaaaaaccccaa.', 'aaacccaaaaaaaaaacccaaa', 'aacccaaaaaaaaaaaaacccaa', 'a..cc...aa..aa...cc..a'];
  var BALLOON = ['..rrrr..', '.rwwrrr.', 'rwwrrrrr', 'rwrrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...'];

  var on = false, cv = null, cx = null, hit = null, say = null, raf = 0, last = 0, tm = {};
  var listeners = [], docs = [], watchers = [], observers = [];
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var home = null, zones = [], logoR = null, pend = null;   // home: { x, y, kind, x0, x1 } — y is where its bottom rests
  var at = { x: 0, y: 0 };                     // where the feet are now
  var held = null, flight = null, emerge = null, hop = null, squashUntil = 0, dizzyUntil = 0;
  var mood = '', moodUntil = 0, blinking = false, asleep = false, lastInput = 0, look = { x: 0, y: 0 };
  var msg = null, errSince = 0, needDelay = 20000, lastReact = 0, seenText = {}, lastGear = '', colour = '#6fe3c4', shades = null, drawn = null;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function now() { return performance.now(); }
  function later(k, fn, ms) { clearTimeout(tm[k]); tm[k] = setTimeout(fn, ms); }
  function readColour() {
    var lg = document.getElementById('hub-logo'), c = '';
    try { c = getComputedStyle(lg || document.documentElement).getPropertyValue('--logo-dot').trim(); } catch (e) {}
    var k = document.createElement('canvas').getContext('2d'); k.fillStyle = '#6fe3c4'; if (c) k.fillStyle = c;   // any CSS colour, as #rrggbb
    colour = /^#[0-9a-f]{6}$/i.test(k.fillStyle) ? k.fillStyle : '#6fe3c4';
    shades = { base: colour, arm: mix(colour, 0, 0.16) };   // the arms a touch darker, so they read
  }
  function mix(hex, to, t) {
    var out = '#';
    for (var i = 1; i < 7; i += 2) { var v = parseInt(hex.slice(i, i + 2), 16); v = Math.round(v + (to - v) * t); out += (v < 16 ? '0' : '') + v.toString(16); }
    return out;
  }

  // ---------------------------------------------------------------- where it sits
  // Beside the logo: the first stretch of the banner, to the right of the logo, with nothing in it. When the banner has no room (or a
  // dialog is over it), above the rail's Sync row. It never covers a control.
  function layout() {
    var z = [], lg = document.getElementById('hub-logo'), lr = lg ? lg.getBoundingClientRect() : null;
    logoR = lr && lr.width >= 8 ? { l: lr.left, r: lr.right, t: lr.top, b: lr.bottom } : null;
    if (!logoR || document.documentElement.classList.contains('hub-intro')) return z;
    function free(x, y, own) {   // nothing but `own` (or the page itself) under this point
      var els = document.elementsFromPoint(x, y);
      for (var i = 0; i < els.length; i++) {
        if (els[i].getAttribute('data-dotty')) continue;
        return els[i] === own || els[i] === document.body || els[i] === document.documentElement;
      }
      return true;
    }
    var nav = document.getElementById('hub-nav');
    if (nav) {
      var r = nav.getBoundingClientRect(), busy = [], x = Math.floor(lr.right), i;
      for (i = 0; i < nav.children.length; i++) {
        var k = nav.children[i], b = k.getBoundingClientRect();
        if (k !== lg && b.width > 0 && b.height > 0 && b.right > x) busy.push([Math.floor(b.left), Math.ceil(b.right)]);
      }
      busy.sort(function (p, q) { return p[0] - q[0]; }); busy.push([innerWidth, innerWidth]);
      for (i = 0; i < busy.length; i++) {
        if (busy[i][0] - x >= 52 && free(x + 26, r.top + r.height / 2, nav)) { z.push({ kind: 'banner', x: x + 28, y: Math.round(lr.bottom), x0: x, x1: busy[i][0] }); break; }
        x = Math.max(x, busy[i][1]);
      }
    }
    var rail = document.getElementById('ws-rail'), grow = rail && rail.querySelector('.ws-grow');
    if (rail && grow && rail.offsetWidth >= 44) {
      var g = grow.getBoundingClientRect(), rr = rail.getBoundingClientRect();
      if (g.height >= TIP + 14 && free(rr.left + rr.width / 2, g.bottom - 18, grow)) z.push({ kind: 'rail', x: Math.round(rr.left + rr.width / 2), y: Math.round(g.bottom), x0: rr.left, x1: rr.right });
    }
    return z;
  }
  function place() {
    if (!on) return;
    zones = layout();
    var h = zones[0] || null, moved = !home !== !h || (h && home && (h.x !== home.x || h.y !== home.y));
    // something that shows for half a second in the banner is not a reason to move: a new place has to hold first
    if (moved && h && home && !held && !flight) {
      if (!pend || pend.x !== h.x || pend.y !== h.y) { pend = { x: h.x, y: h.y, t: now() }; later('move', place, 650); return; }
      if (now() - pend.t < 600) return;
    }
    pend = null;
    var from = home; home = h;
    if (held || flight || emerge) return;
    if (!h) { show(false); return; }
    show(true);
    // the logo moved on (a crumb appeared, the rail folded): hop over; the first placing is just there
    if (moved && from && !reduced && Math.hypot(at.x - h.x, at.y - h.y) > 30 && Math.abs(at.y - h.y) < 40) fly('hop');
    else { at.x = h.x; at.y = h.y; }
    if (moved) { draw(); words(); }
  }
  function show(v) {
    if (!cv) return;
    cv.style.display = v ? '' : 'none';
    if (!v) { hit.style.display = 'none'; say.style.display = 'none'; }
  }

  // ---------------------------------------------------------------- what it has to say
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function seen() { try { return JSON.parse(store(SEEN) || '{}') || {}; } catch (e) { return {}; } }
  function markSeen(k) { var s = seen(), keys = Object.keys(s); if (keys.length > 40) delete s[keys[0]]; s[k] = 1; store(SEEN, JSON.stringify(s)); }
  function clock(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = s % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (q < 10 ? '0' : '') + q;
  }
  // Read from where Labbook keeps its bench timers and from the rail's own health row; nothing is written to either.
  function message() {
    var t = [], s = seen(), n = Date.now(), done = null, running = null, i;
    try { t = JSON.parse(store('lb_timers') || '[]') || []; } catch (e) {}
    for (i = 0; i < t.length; i++) {
      var q = t[i]; if (!q || !q.ends) continue;
      if (q.ends <= n) { if (!s[q.id] && n - q.ends < 864e5 && (!done || q.ends > done.ends)) done = q; }
      else if (!running || q.ends < running.ends) running = q;
    }
    if (done) return { type: 'done', key: done.id, text: (done.label || 'Timer') + ' · done', tip: done.sub || '', exp: done.expId };
    var el = document.querySelector('#ws-rail .ws-health'), need = null;
    if (el && el.dataset.health === 'err') {
      if (!errSince) errSince = n;
      if (n - errSince >= needDelay) need = { type: 'need', key: 'err', text: 'Not synced', tip: el.title };
    } else errSince = 0;
    if (el && el.dataset.health === 'warn' && el.dataset.folder === 'prompt') need = { type: 'need', key: 'prompt', text: 'Backup waiting', tip: el.title };
    if (!need) sessionNeed = '';
    else if (need.key !== sessionNeed) return need;
    if (running) return { type: 'timer', key: running.id, text: clock(running.ends - n) + ' · ' + (running.label || 'Timer'), tip: running.sub || '', exp: running.expId };
    return null;
  }
  var sessionNeed = '';   // the need already pressed: quiet until it goes away
  function refresh() {
    if (!on) return;
    var was = msg; msg = message();
    var changed = !was !== !msg || (msg && was && (was.type !== msg.type || was.key !== msg.key));
    if (changed) {
      if (msg && asleep && msg.type !== 'timer') asleep = false;
      if (msg && msg.type === 'done') jump(2);
      draw();
    }
    words();
    // the countdown ticks only while there is one
    if (msg && msg.type === 'timer') later('tick', refresh, 1000); else clearTimeout(tm.tick);
  }
  function words() {
    if (!say) return;
    var off = msg && (msg.type === 'need' || (mood === 'bad' && now() < moodUntil)) ? 34 : 26, room = home && home.kind === 'banner' ? home.x1 - (home.x + off) - 8 : 0;   // further out past the "!"
    var vis = !!(msg && room >= 60 && !held && !flight && !emerge);
    say.style.display = vis ? '' : 'none';
    var tip = msg ? msg.text + (msg.tip ? '\n' + msg.tip : '') : 'Dotty';
    if (hit.title !== tip) { hit.title = tip; say.title = tip; }
    if (!vis) return;
    if (say.textContent !== msg.text) say.textContent = msg.text;
    say.classList.toggle('hot', msg.type !== 'timer');
    say.style.maxWidth = room + 'px';
    say.style.transform = 'translate(' + (home.x + off) + 'px,' + (home.y - 26) + 'px)';
  }
  // Press the words (or Dotty, when it has something to say): go there.
  function goThere() {
    var m = msg; if (!m) return false;
    if (m.type === 'need') { sessionNeed = m.key; try { if (typeof railHealthClick === 'function') railHealthClick(); } catch (e) {} }
    else {
      if (m.type === 'done') markSeen(m.key);
      try {
        if (typeof openApp === 'function') openApp('labbook');
        if (m.exp && typeof _withLb === 'function') _withLb(function (w) { if (w.openExp) w.openExp(m.exp); });
      } catch (e) {}
    }
    later('after', refresh, 60);
    return true;
  }

  // ---------------------------------------------------------------- the drawing
  function pose() {
    var t = now();
    if (held && held.moved) return 'tall';
    if (flight) return flight.pre > 0 && flight.t < flight.pre ? 'squash' : flight.kind === 'hop' ? 'tall' : flight.kind === 'chute' ? 'tall' : 'sit';
    if (t < squashUntil) return 'squash';
    if (hop && hop.y < -2) return 'tall';
    if (asleep) return 'pool';
    return 'sit';
  }
  function eyes() {
    var t = now();
    if (t < dizzyUntil || (held && held.turns.length >= 6)) return 'dizzy';
    if (held && held.moved) return 'wide';
    if (flight) return flight.kind === 'chute' ? 'happy' : 'open';
    if (mood && t < moodUntil) return mood === 'bad' ? 'sad' : 'happy';
    if (asleep) return 'shut';
    if (blinking) return 'blink';
    if (msg && msg.type === 'done') return 'happy';
    return 'open';
  }
  function cell(x, y, w, h) { cx.fillRect(x, y, w || 1, h || 1); }
  function sprite(rows, x, y, mirror) {
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) {
      var ch = rows[r][c]; if (ch === '.') continue;
      cx.fillStyle = HUE[ch] || INK; cell(mirror ? x - 1 - c : x + c, y + r);
    }
  }
  function inside(x, y, w, h) { var u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h * 2 - 1; return u * u + v * v <= 1.04; }
  function body(left, top, w, h, sway) {
    cx.fillStyle = shades.base;
    for (var r = 0; r < h; r++) {
      var dx = r > h - 4 ? sway : 0;   // carried, or under the canopy: its lower half swings
      for (var c = 0; c < w; c++) if (inside(c, r, w, h)) cell(left + c + dx, top + r);
    }
  }
  function arms(left, top, w, h, up) {
    var r = Math.round(h * 0.58);
    cx.fillStyle = shades.arm;
    cell(left - 1, top + r, 1, 2);
    if (!up) { cell(left + w, top + r, 1, 2); return; }
    cell(left + w, top + r - 2, 1, 2); cell(left + w + 1, top + r - 5, 1, 3);   // one arm up
  }
  function mark(x, y, c) { cx.fillStyle = c; cell(x, y, 1, 4); cell(x, y + 5); }
  function draw() {
    if (!cv || !home || !shades) return;
    var p = pose(), P = POSE[p], w = P.w, h = P.h, left = MX - w / 2, top = FY - h, e = p === 'pool' ? 'shut' : eyes(), i, r, c;
    var bang = !!(msg && msg.type === 'need' && !held && !flight && !emerge);
    var sway = held && held.moved ? held.sway : flight && flight.kind === 'chute' ? Math.round(Math.sin(flight.t * 3)) : 0;
    cx.clearRect(0, 0, GW, GH);
    var g = flight && flight.gear;
    if (g) gear(flight.kind, left, top, w);
    if (p !== 'pool') arms(left, top, w, h, bang);
    body(left, top, w, h, sway);
    if (bang) mark(left + w + 3, top - 1, '#e8871e');
    if (mood === 'bad' && now() < moodUntil) mark(left + w + 2, top - 2, '#e85646');
    var lx = 0, ly = 0;
    if (p === 'sit' && (e === 'open' || e === 'blink')) {
      if (msg && msg.type === 'timer') { lx = 1; ly = 1; } else { lx = look.x; ly = look.y; }
    }
    var E = EYES[e], ew = E.rows[0].length;
    cx.fillStyle = INK;
    for (i = 0; i < 2; i++) {   // mirrored about the middle, two cells apart
      var ex = (i ? MX + 1 : MX - 1 - ew) + lx, ey = top + P.er + E.down + ly;
      for (r = 0; r < E.rows.length; r++) for (c = 0; c < ew; c++) if (E.rows[r][e === 'sad' && i ? ew - 1 - c : c] !== '.') cell(ex + c, ey + r);
    }
    paint(p);
    drawn = { pose: p, eyes: e, gear: g ? flight.kind : null, bang: bang };
  }
  function gear(k, left, top, w) {
    var f = Math.floor(flight.t * 9);
    if (k === 'wings') { var i = [0, 1, 2, 1][f % 4]; sprite(WING[i], left + w - 1, top + 5 - WINGAT[i], false); sprite(WING[i], left + 1, top + 5 - WINGAT[i], true); }
    else if (k === 'jet') {
      [left - 3, left + w - 1].forEach(function (x, n) {
        sprite(PACK, x, top + 4);
        var len = 2 + (f + n) % 3;
        cx.fillStyle = '#ffde50'; cell(x + 1, top + 11, 2, 2); cx.fillStyle = '#ff8e26'; cell(x + 1, top + 13, 2, len - 1); cx.fillStyle = '#e85646'; cell(x + 1 + f % 2, top + 12 + len);
      });
    } else if (k === 'chute') {
      var cl = left + Math.round(w / 2) - 11;
      cx.fillStyle = INK; line(cl, top - 5, left + 1, top + 6); line(cl + 21, top - 5, left + w - 2, top + 6); line(cl + 8, top - 5, left + 3, top + 2); line(cl + 13, top - 5, left + w - 4, top + 2);
      sprite(CHUTE, cl, top - 11);
    } else if (k === 'balloon') {
      var bx = left + w - 1 + Math.round(Math.sin(flight.t * 2.4));
      cx.fillStyle = INK; line(bx + 4, top - 6, left + w - 1, top + 7);
      sprite(BALLOON, bx, top - 14);
    }
  }
  function line(x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (var k = 0; k <= n; k++) cell(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n)); }
  // the canvas goes where its bottom is; coming out from behind the logo it is cut at the logo's right edge
  function paint(p) {
    var y = at.y + (hop ? Math.round(hop.y) : 0), ox = Math.round(at.x) - MX * C, oy = Math.round(y) - FY * C;
    cv.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
    var cut = emerge && logoR ? clamp(Math.round(logoR.r - ox), 0, GW * C) : 0;
    cv.style.clipPath = cut ? 'inset(0 0 0 ' + cut + 'px)' : '';
    var P = POSE[p], w = P.w * C + 6, h = P.h * C + 2;
    hit.style.display = emerge || (flight && flight.kind === 'hop') ? 'none' : '';
    hit.style.width = w + 'px'; hit.style.height = h + 'px';
    hit.style.transform = 'translate(' + Math.round(at.x - w / 2) + 'px,' + Math.round(y - h) + 'px)';
  }

  // ---------------------------------------------------------------- movement
  function run() { if (on && !raf && !document.hidden) { last = now(); raf = requestAnimationFrame(loop); } }
  function loop() {
    raf = 0; if (!on) return;
    var t = now(), dt = clamp((t - last) / 1000, 0, 0.05); last = t;
    var busy = step(dt);
    draw();
    if (busy) raf = requestAnimationFrame(loop);
  }
  function step(dt) {
    var busy = false;
    if (hop) {
      hop.v += 900 * dt; hop.y += hop.v * dt; busy = true;
      if (hop.y >= 0) { var again = hop.n - 1; hop = again > 0 ? { y: 0, v: -100, n: again } : null; land(); }
    }
    if (held && held.moved) {
      var k = 1 - Math.exp(-dt * 22), px = at.x;
      at.x += (held.x - held.gx - at.x) * k; at.y += (held.y - held.gy - at.y) * k;
      var vx = (at.x - px) / Math.max(dt, 0.001);
      held.sway = vx > 140 ? -1 : vx < -140 ? 1 : 0;
      busy = true;
    }
    if (flight) { flightStep(dt); busy = true; }
    if (emerge) {
      emerge.t += dt; var u = clamp(emerge.t / 0.9, 0, 1), e = 1 - Math.pow(1 - u, 3);
      at.x = emerge.x0 + (home.x - emerge.x0) * e; at.y = home.y; busy = true;
      if (u >= 1) { emerge = null; react('done', true); words(); }
    }
    return busy || now() < squashUntil || (mood && now() < moodUntil) || now() < dizzyUntil;
  }
  function land() { if (!reduced) squashUntil = now() + 150; }
  function jump(n) { if (on && !reduced && !held && !flight && !emerge) { if (asleep) asleep = false; hop = { y: 0, v: -120, n: n || 1 }; run(); } }
  // Going back to its place. Below the start: a parachute. Above or level: jetpack, wings or balloon, not the same twice. Close: a hop.
  function fly(force) {
    if (!home) return;
    var x0 = at.x, y0 = at.y, dx = home.x - x0, dy = home.y - y0, d = Math.hypot(dx, dy), k = force;
    if (!k) {
      if (d < 70) k = 'hop';
      else if (dy > 50 && dy > Math.abs(dx) * 0.3) k = 'chute';
      else { var list = ['jet', 'wings', 'balloon'].filter(function (g) { return g !== lastGear; }); k = list[Math.floor(Math.random() * list.length)]; lastGear = k; }
    }
    var speed = { jet: 520, wings: 380, balloon: 300, chute: 230, hop: 260 }[k];
    flight = { kind: k, t: 0, pre: k === 'hop' ? 0.08 : 0.32, dur: clamp(d / speed, k === 'hop' ? 0.3 : 1.1, 2.8), x0: x0, y0: y0, gear: k !== 'hop' };
    words(); run();
  }
  function ease(u) { return 0.5 - 0.5 * Math.cos(Math.PI * u); }
  function bez(a, b, c, d, t) { var m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; }
  function flightStep(dt) {
    var f = flight; f.t += dt;
    if (f.t < f.pre) return;
    var u = clamp((f.t - f.pre) / f.dur, 0, 1), e = ease(u), tx = home.x, ty = home.y, dx = tx - f.x0;
    if (f.kind === 'chute') {
      at.x = f.x0 + dx * e + Math.sin((f.t - f.pre) * 3) * 10 * (1 - u);
      at.y = f.y0 + (ty - f.y0) * (1 - Math.pow(1 - u, 1.4));
    } else if (f.kind === 'hop') {
      at.x = f.x0 + dx * e; at.y = f.y0 + (ty - f.y0) * e - 22 * Math.sin(Math.PI * u);
    } else {
      at.x = bez(f.x0, f.x0, tx - dx * 0.2, tx, e);
      at.y = Math.max(TIP + 4, bez(f.y0, ty + 30, ty - 6, ty, e));
      if (f.kind === 'balloon') at.x += Math.sin(u * Math.PI * 3) * 9 * Math.sin(Math.PI * u);
      if (f.kind === 'wings') at.y += Math.sin((f.t - f.pre) * 14) * 3 * Math.sin(Math.PI * u);
    }
    f.gear = f.kind !== 'hop' && u < 0.93;
    if (u >= 1) { at.x = tx; at.y = ty; flight = null; land(); words(); }
  }

  // ---------------------------------------------------------------- in the hand
  function down(e) {
    if (e.button) return; e.preventDefault(); input();
    try { hit.setPointerCapture(e.pointerId); } catch (x) {}
    held = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, gx: e.clientX - at.x, gy: e.clientY - at.y, moved: false, sway: 0, ex: e.clientX, dir: 0, turns: [] };
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up); hit.addEventListener('lostpointercapture', up);
  }
  function move(e) {
    if (!held) return;
    held.x = e.clientX; held.y = e.clientY;
    if (!held.moved && Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 5) { held.moved = true; flight = null; hop = null; emerge = null; words(); }
    if (!held.moved) return;
    var d = e.clientX - held.ex, t = now();   // shaken: the pointer goes back and forth
    if (d * held.dir >= 0) { held.ex = e.clientX; if (!held.dir && Math.abs(e.clientX - held.sx) > 40) held.dir = d > 0 ? 1 : -1; }
    else if (Math.abs(d) >= 40) { held.dir = -held.dir; held.ex = e.clientX; held.turns.push(t); }
    while (held.turns.length && t - held.turns[0] > 1400) held.turns.shift();
    lastInput = t; run();
  }
  function up() {
    if (!held) return; var h = held; held = null;
    hit.removeEventListener('pointermove', move); hit.removeEventListener('pointerup', up); hit.removeEventListener('pointercancel', up); hit.removeEventListener('lostpointercapture', up);
    try { hit.releasePointerCapture(h.id); } catch (x) {}
    if (!h.moved) { if (!goThere()) { react('good', true); squashUntil = reduced ? 0 : now() + 180; run(); } return; }
    if (h.turns.length >= 6) dizzyUntil = now() + 2200;
    if (!home) return;   // where it goes was kept up to date while it was held
    if (reduced) { at.x = home.x; at.y = home.y; draw(); words(); return; }
    fly();
  }
  function menu(e) {
    e.preventDefault(); if (typeof ctxOpen !== 'function') return;
    ctxOpen([{ hd: 'Dotty' }, { label: 'Hide Dotty', act: function () { set(false); } }], e.clientX, e.clientY + 14);
  }

  // ---------------------------------------------------------------- moods
  // 'good' (saved, copied), 'done' (finished), 'bad' (an error). Anything else is left alone.
  function react(kind, quiet) {
    if (!on || held || flight || (kind !== 'good' && kind !== 'done' && kind !== 'bad')) return;
    var t = now(); if (!quiet && kind !== 'bad' && t - lastReact < 1500) return;
    lastReact = t; asleep = false; mood = kind; moodUntil = t + (kind === 'bad' ? 2800 : 1500);
    if (kind === 'good') jump(1); if (kind === 'done') jump(2);
    later('mood', function () { mood = ''; draw(); }, moodUntil - t + 20);
    draw(); run();
  }
  function input() {
    lastInput = now();
    if (asleep) { asleep = false; draw(); }
  }
  function setLook(x, y) {
    input();
    if (!home) return;
    var dx = x - at.x, dy = y - (at.y - 18), l = { x: dx > 60 ? 1 : dx < -60 ? -1 : 0, y: dy > 60 ? 1 : 0 };
    if (l.x !== look.x || l.y !== look.y) { look = l; if (!raf) draw(); }
  }
  function blinkLater() {
    later('blink', function () {
      if (!on) return; blinkLater();
      if (document.hidden || asleep || held || flight) return;
      blinking = true; draw(); later('unblink', function () { blinking = false; draw(); }, 140);
    }, 3500 + Math.random() * 4500);
  }
  function supervise() {
    if (!on || document.hidden) return;
    place(); frames(); refresh();
    if (!asleep && !msg && !held && !flight && now() - lastInput > 180000) { asleep = true; draw(); }
  }

  // ---------------------------------------------------------------- what the apps say
  // Their toasts, read from the outside (no app is changed). The words are only sorted into good / bad / done; nothing is kept.
  var BAD = /\b(could not|couldn'?t|can'?t|cannot|failed|failure|error|not saved|invalid|no longer|unable|denied|lost|missing|wrong|not found)\b/i;
  var DONE = /\b(finished|completed?|exported|backed up|published|all done|submitted|restored)\b/i;
  var GOOD = /\b(saved|copied|added|created|synced|sent|done|updated|loaded|imported|deleted|removed|renamed|ticked|ready)\b/i;
  var TOAST = '[id*="toast" i],[class*="toast" i]', SHOWN = /\b(show|shown|on|visible|open|active|in)\b/i;
  function onToast(el) {
    var txt = (el.textContent || '').trim().slice(0, 240); if (!txt) return;
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
    var t = now(); if (seenText[txt] && t - seenText[txt] < 3500) return;
    seenText[txt] = t;
    var cls = String(el.className || '') + ' ' + (el.getAttribute('role') || '');
    var kind = /\b(err|error|fail|warn|danger|alert)/i.test(cls) || BAD.test(txt) ? 'bad' : DONE.test(txt) ? 'done' : GOOD.test(txt) ? 'good' : '';
    if (kind) react(kind);
  }
  function watch(doc) {
    try {
      var obs = new MutationObserver(function (list) {
        if (!on || document.hidden) return;
        var found = new Set(), n = Math.min(list.length, 60);
        for (var i = 0; i < n; i++) {
          var m = list[i], t = m.target, els = [], j;
          if (m.type === 'attributes') { if (SHOWN.test(t.className || '') && !SHOWN.test(m.oldValue || '')) els.push(t); }
          else if (m.type === 'childList') { for (j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) els.push(m.addedNodes[j]); if (!els.length) els.push(t); }
          else els.push(t.nodeType === 1 ? t : t.parentElement);
          for (j = 0; j < els.length; j++) {
            var e = els[j]; if (!e || !e.closest) continue;
            var tt = e.closest(TOAST) || (e.matches && e.matches('[role="alert"]') ? e : null) || (e.querySelector ? e.querySelector(TOAST) : null);
            if (tt) found.add(tt);
          }
        }
        found.forEach(onToast);
      });
      obs.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
      watchers.push(obs);
    } catch (e) {}
  }
  function addL(t, ev, fn, o) { t.addEventListener(ev, fn, o); listeners.push([t, ev, fn, o]); }
  function attach(doc, fr) {
    if (doc.__dotty) return; doc.__dotty = 1; docs.push(doc);
    watch(doc);
    addL(doc, 'pointermove', function (e) { var r = fr.getBoundingClientRect(); setLook(e.clientX + r.left, e.clientY + r.top); }, { passive: true });
    addL(doc, 'pointerdown', input, { passive: true, capture: true });
    addL(doc, 'keydown', input, { passive: true, capture: true });
  }
  function frames() {
    var fs = document.querySelectorAll('.app-view iframe');
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i], r = f.getBoundingClientRect();
      if (r.width < 100 || r.height < 100) continue;
      try { var d = f.contentDocument; if (d && d.documentElement) attach(d, f); } catch (e) {}
    }
  }

  // ---------------------------------------------------------------- on / off
  function mk(tag, cls) { var el = document.createElement(tag); el.className = cls; el.setAttribute('data-dotty', '1'); document.body.appendChild(el); return el; }
  // Settings has no Dotty switch until it has been brought out once (the key is written then).
  function sync() {
    var found = on || store(KEY) !== null;
    var row = document.getElementById('dotty-set'), chk = document.getElementById('dotty-chk');
    if (row) row.hidden = !found; if (chk) chk.checked = on;
  }
  function set(v, quiet) {
    v = !!v; if (v === on) return on;
    if (!quiet) store(KEY, v ? '1' : '0');
    if (v) start(); else stop();
    sync();
    return on;
  }
  function start() {
    on = true; readColour();
    cv = mk('canvas', 'dotty-cv'); cv.width = GW; cv.height = GH; cv.style.width = GW * C + 'px'; cv.style.height = GH * C + 'px'; cv.setAttribute('aria-hidden', 'true'); cx = cv.getContext('2d');
    hit = mk('div', 'dotty-hit'); hit.setAttribute('aria-hidden', 'true');
    say = mk('button', 'dotty-say'); say.type = 'button'; say.style.display = 'none'; say.addEventListener('click', goThere);
    hit.addEventListener('pointerdown', down); hit.addEventListener('contextmenu', menu);
    home = pend = null; held = flight = emerge = hop = null; mood = ''; asleep = false; blinking = false; msg = null; errSince = 0; sessionNeed = ''; look = { x: 0, y: 0 }; lastInput = now();
    addL(window, 'pointermove', function (e) { setLook(e.clientX, e.clientY); }, { passive: true });
    addL(window, 'pointerdown', input, { passive: true, capture: true });
    addL(window, 'keydown', input, { passive: true, capture: true });
    addL(window, 'resize', function () { place(); draw(); words(); });
    addL(window, 'storage', function (e) { if (e.key === 'lb_timers') refresh(); });
    addL(document, 'visibilitychange', function () { if (!document.hidden) { supervise(); run(); } });
    function mo(el, filter, fn) { try { var o = new MutationObserver(fn); o.observe(el, { attributes: true, subtree: false, attributeFilter: filter }); observers.push(o); } catch (e) {} }
    mo(document.documentElement, ['data-theme', 'data-skin', 'class'], function () { later('skin', function () { readColour(); place(); draw(); }, 80); });
    mo(document.body, ['class'], function () { later('body', function () { place(); refresh(); }, 250); });
    tm.sup = setInterval(supervise, 1500);
    supervise(); draw(); blinkLater();
  }
  function stop() {
    on = false; cancelAnimationFrame(raf); raf = 0;
    for (var k in tm) { clearTimeout(tm[k]); clearInterval(tm[k]); } tm = {};
    listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} }); listeners = [];
    docs.forEach(function (d) { try { delete d.__dotty; } catch (e) {} }); docs = [];
    watchers.concat(observers).forEach(function (o) { try { o.disconnect(); } catch (e) {} }); watchers = []; observers = [];
    [cv, hit, say].forEach(function (el) { if (el) el.remove(); }); cv = hit = say = null;
    held = flight = emerge = hop = null; home = null; zones = [];
    try { if (typeof ctxClose === 'function') ctxClose(); } catch (e) {}
  }
  // Called by the logo when it is pressed over and over: the first time, Dotty slides out from behind it.
  function summon() {
    if (on) { if (!held && !flight) { place(); react('done', true); } return true; }
    set(true);
    var z = zones[0];
    if (!reduced && z && z.kind === 'banner' && logoR) { emerge = { t: 0, x0: (logoR.l + logoR.r) / 2 }; at.x = emerge.x0; words(); draw(); run(); }
    return true;
  }
  function state() {
    return { on: on, shown: !!(on && home && cv && cv.style.display !== 'none'), running: !!raf, x: at.x, y: at.y + (hop ? hop.y : 0),
      kind: home ? home.kind : '', home: home ? { x: home.x, y: home.y } : null, zones: zones, logo: logoR,
      pose: drawn && drawn.pose, eyes: drawn && drawn.eyes, gear: drawn && drawn.gear, bang: !!(drawn && drawn.bang),
      msg: msg ? { type: msg.type, text: msg.text } : null, flight: flight ? flight.kind : null, held: !!held, emerging: !!emerge, asleep: asleep, colour: colour };
  }
  function init() {
    sync();
    if (store(KEY) === '1') setTimeout(function () { set(true, true); }, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return {
    set: set, isOn: function () { return on; }, sync: sync, summon: summon, react: function (k) { react(k); }, state: state,
    _t: { place: place, refresh: refresh, needDelay: function (ms) { needDelay = ms; }, sleep: function () { asleep = true; draw(); }, blink: function (v) { blinking = !!v; draw(); },
      // put it somewhere and let it find its own way back
      drop: function (x, y, k) { place(); at.x = x; at.y = y; fly(k); } }
  };
})();
