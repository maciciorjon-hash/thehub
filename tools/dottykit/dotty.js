// Dotty — a liquid pixel companion. Off until Settings › Appearance turns it on.
//
// Dotty is a handful of drops. Each drop is a soft disc (a metaball); the discs add up into one field, the field is cut at a
// threshold on a coarse grid and every cell is painted as one chunky pixel (outline, light rim, shade, body). So a drop that
// stretches, splits, bridges to another drop or melts into one is the same code path: nothing is drawn per pose.
//
//   Dotty.set(true|false)  Dotty.isOn()  Dotty.burst()  Dotty.state()
//
// Surfaces: the tops of the visible buttons, cards, tabs, fields, headings and tables of the shell and of the open app (the
// apps are same-origin iframes), plus the bottom of the window. A drop lands on a top coming down and falls off its edge.
// Nothing runs at rest: the frame loop stops when every drop is still, and the idle behaviours are timers that start it.
var Dotty = (function () {
  'use strict';
  var CELL = 4, R0 = 26, G = 2600, SPLASH = 1700, T = 0.28, KEY = 'hub_dotty', KEYC = 'hub_dotty_col';
  var SEL = 'button,[role="button"],[role="tab"],a[href],input,select,textarea,h1,h2,h3,h4,table,canvas,img,summary,[class*="card"],[class*="panel"],[class*="tab"],[class*="btn"],[class*="chip"]';
  var PAL = [null, [255, 122, 26], [255, 111, 168], [142, 111, 207], [255, 210, 63], [75, 139, 255], [91, 209, 111]];
  var PALN = ['Theme', 'Orange', 'Pink', 'Violet', 'Yellow', 'Blue', 'Green'];
  var on = false, cv = null, cx = null, cw = 0, ch = 0, img = null, u32 = null, fld = null, bw = null, own = null, ins = null, edg = null;
  var dirty = [], drops = [], plats = [], pmap = new Map(), floor = { top: 0, left: -1e9, right: 1e9, ok: true, floor: true };
  var held = null, look = null, lookAt = 0, glance = null, lastInput = 0, asleep = false, emo = '', emoUntil = 0, blinkUntil = 0;
  var runUntil = 0, raf = 0, last = 0, idleTm = 0, supTm = 0, scanAt = 0, palIdx = 0, lock = false, home = [14, 147, 132], uid = 1;
  var hits = new Map(), listeners = [], docs = [], mo = null, lastPoke = 0, watchers = [], lastReact = -1e9, lastBig = -1e9, lastType = -1e9, lastTick = -1e9, seenText = {};
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function pack(c, a) { return ((a === undefined ? 255 : a) << 24) | (clamp(c[2] | 0, 0, 255) << 16) | (clamp(c[1] | 0, 0, 255) << 8) | clamp(c[0] | 0, 0, 255); }
  function hsl(h, s, l) {
    h = (h % 360) / 360;
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }
    return [f(0), f(8), f(4)];
  }
  function parseCol(s) {
    s = String(s || '').trim(); var m;
    if ((m = /^#([0-9a-f]{6})$/i.exec(s))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
    if ((m = /^#([0-9a-f]{3})$/i.exec(s))) return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16)];
    if ((m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(s))) return [+m[1], +m[2], +m[3]];
    return null;
  }
  function readHome() {
    var c = null;
    try { c = parseCol(getComputedStyle(document.documentElement).getPropertyValue('--dc50')); } catch (e) {}
    home = c || [14, 147, 132];
  }
  function target() { return lock && PAL[palIdx] ? PAL[palIdx] : home; }

  // ---------------------------------------------------------------- drops
  function mk(x, y, r, col) {
    var d = { id: uid++, x: x, y: y, vx: 0, vy: 0, r: r, st: 1, stv: 0, ang: Math.PI / 2, g: false, pl: null, age: 0, hop: rnd(0.3, 0.8),
              col: col.slice(), tc: col.slice(), rb: false, mag: false, beads: null, puddle: false };
    drops.push(d); return d;
  }
  function area(d) { return Math.PI * d.r * d.r; }
  function biggest() { var b = null; for (var i = 0; i < drops.length; i++) if (!b || drops[i].r > b.r) b = drops[i]; return b; }
  function ext(d) { return Math.abs(d.ang - Math.PI / 2) < 0.35 ? d.r * clamp(d.st, 0.42, 1) : d.r * 0.95; }

  function burst(d, n, o) {
    o = o || {};
    if (!d || drops.indexOf(d) < 0) return;
    if (held && held.d === d) release(true);
    n = Math.max(2, Math.min(n, 19 - drops.length));
    var A = area(d), fr = [], s = 0, k;
    for (k = 0; k < n; k++) { fr.push(rnd(0.5, 1.5)); s += fr[k]; }
    drops.splice(drops.indexOf(d), 1); dropHit(d);
    for (k = 0; k < n; k++) {
      var r = Math.sqrt(A * fr[k] / s / Math.PI), th = rnd(0, 6.2832), sp = rnd(o.v0 || 350, o.v1 || 850);
      var c = o.party ? hsl(rnd(0, 360), 0.72, 0.58) : o.col ? o.col.slice() : d.col.slice();
      var p = mk(d.x + Math.cos(th) * d.r * 0.4, d.y + Math.sin(th) * d.r * 0.4, r, c);
      p.tc = c.slice(); p.rb = !!(o.party || o.rb);
      p.vx = Math.cos(th) * sp + d.vx * 0.5; p.vy = Math.sin(th) * sp - (o.up ? 250 : 100) + d.vy * 0.5;
      p.ang = th; p.st = 1.35; p.age = 0;
    }
    wake(3000);
  }
  function merge(a, b) {
    var Aa = area(a), Ab = area(b), w = Aa / (Aa + Ab), big = Aa >= Ab ? a : b, sm = big === a ? b : a;
    big.x = a.x * w + b.x * (1 - w); big.y = a.y * w + b.y * (1 - w);
    big.vx = a.vx * w + b.vx * (1 - w); big.vy = a.vy * w + b.vy * (1 - w);
    big.r = Math.sqrt((Aa + Ab) / Math.PI);
    big.col = mix(a.col, b.col, 1 - w); big.tc = mix(a.tc, b.tc, 1 - w);
    big.rb = a.rb || b.rb; big.g = a.g && b.g ? big.g : false; if (!big.g) big.pl = null;
    big.stv += 5; big.age = Math.max(big.age, 0.4); big.mag = false;
    drops.splice(drops.indexOf(sm), 1); dropHit(sm);
    if (drops.length === 1 && !(emo && performance.now() < emoUntil)) setEmo('happy', 900);
  }
  function merges() {
    var again = true;
    while (again) {
      again = false;
      for (var i = 0; i < drops.length && !again; i++) for (var j = i + 1; j < drops.length; j++) {
        var a = drops[i], b = drops[j];
        if (held && (held.d === a || held.d === b)) continue;
        if (a.age < 0.35 || b.age < 0.35) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 0.55) { merge(a, b); again = true; break; }
      }
    }
  }

  // ---------------------------------------------------------------- physics
  function land(d, p) {
    var imp = d.vy;
    d.y = p.top - ext(d); d.g = true; d.pl = p;
    if (imp > SPLASH && d.r > 9) { burst(d, 3 + (Math.random() * 3 | 0), { v0: 260, v1: 560, up: true }); setEmo('ouch', 700); return; }
    d.ang = Math.PI / 2;
    if (imp > 250) { d.st = Math.max(0.58, 1 - imp / 2800); d.stv = 0; }
    if (imp > 420) { d.vy = -imp * 0.26; d.g = false; d.pl = null; } else d.vy = 0;
  }
  function physics(d, dt, vw, vh) {
    var e = ext(d);
    if (d.g) {
      var p = d.pl;
      if (!p || !p.ok || d.x < p.left - d.r * 0.6 || d.x > p.right + d.r * 0.6 || Math.abs(p.top - (d.y + e)) > 60) { d.g = false; d.pl = null; }
      else { d.y = p.top - e; d.vy = 0; d.vx *= Math.exp(-10 * dt); d.x += d.vx * dt; if (Math.abs(d.vx) < 4) d.vx = 0; wallX(d, vw); return; }
    }
    var pb = d.y + e;
    d.vy += G * dt; d.vx *= Math.exp(-0.15 * dt);
    d.vx = clamp(d.vx, -2600, 2600); d.vy = clamp(d.vy, -2600, 2600);
    d.x += d.vx * dt; d.y += d.vy * dt;
    var nb = d.y + e;
    if (d.vy >= 0) {
      var best = null, all = plats.concat([floor]);
      for (var i = 0; i < all.length; i++) {
        var p2 = all[i];
        if (p2.ok && d.x > p2.left - d.r * 0.3 && d.x < p2.right + d.r * 0.3 && pb <= p2.top + 6 && nb >= p2.top && (!best || p2.top < best.top)) best = p2;
      }
      if (best) land(d, best);
    }
    if (drops.indexOf(d) < 0) return;
    wallX(d, vw);
  }
  function wallX(d, vw) {
    var m = d.r * 0.8;
    if (d.x < m) { var f = -d.vx; d.x = m; d.vx = f * 0.4; if (f > SPLASH && d.r > 9) burst(d, 3 + (Math.random() * 3 | 0), { v0: 260, v1: 560, up: true }); }
    else if (d.x > vw - m) { var g2 = d.vx; d.x = vw - m; d.vx = -g2 * 0.4; if (g2 > SPLASH && d.r > 9) burst(d, 3 + (Math.random() * 3 | 0), { v0: 260, v1: 560, up: true }); }
  }
  function spring(d, dt) {
    var tgt, k = 240, c = 12;
    if (d.g) { tgt = d.puddle ? 0.45 : 0.9; d.ang += (Math.PI / 2 - d.ang) * Math.min(1, 16 * dt); }
    else {
      var sp = Math.hypot(d.vx, d.vy); tgt = 1 + Math.min(0.5, sp / 2400);
      var ta = sp > 150 ? Math.atan2(d.vy, d.vx) : Math.PI / 2, da = Math.atan2(Math.sin(ta - d.ang), Math.cos(ta - d.ang));
      d.ang += da * Math.min(1, 14 * dt);
    }
    d.stv += (k * (tgt - d.st) - c * d.stv) * dt; d.st += d.stv * dt; d.st = clamp(d.st, 0.25, 2.2);
    if (d.g && Math.abs(d.stv) < 0.02 && Math.abs(d.st - tgt) < 0.004) { d.st = tgt; d.stv = 0; }
  }
  function gather(d, main, dt) {
    if (!main || main === d) return;
    if (d.age > 7) { d.mag = true; return; }
    if (!d.g) return;
    var dx = main.x - d.x, dir = dx >= 0 ? 1 : -1;
    d.hop -= dt;
    if (d.hop <= 0) {
      d.hop = rnd(0.4, 0.8);
      var rise = Math.max(60, (d.y - main.y) + 70);
      d.g = false; d.pl = null; d.vy = -clamp(Math.sqrt(2 * G * rise), 420, 1500); d.vx = dir * Math.min(460, Math.abs(dx) * 3 + 120);
      d.st = 1.35; d.stv = 0;
    }
  }
  function magnet(d, main, dt) {
    var dx = main.x - d.x, dy = main.y - d.y, L = Math.hypot(dx, dy) || 1;
    d.vx += dx / L * 3200 * dt; d.vy += dy / L * 3200 * dt; d.vx *= Math.exp(-3 * dt); d.vy *= Math.exp(-3 * dt);
    d.x += d.vx * dt; d.y += d.vy * dt; d.g = false; d.pl = null; d.ang = Math.atan2(d.vy, d.vx); d.st = 1.3;
  }
  function platBg(p) {
    if (p.bg !== undefined) return p.bg;
    p.bg = null;
    try {
      var w = p.el.ownerDocument.defaultView, cs = w.getComputedStyle(p.el).backgroundColor, m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(cs);
      if (m && (m[4] === undefined || +m[4] > 0.6)) {
        var c = [+m[1], +m[2], +m[3]];
        if ((Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])) / 255 > 0.2) p.bg = c;
      }
    } catch (e) {}
    return p.bg;
  }
  function colour(d, dt) {
    var tg = target(), rate = d.rb ? 0.35 : lock ? 0.8 : 0.045;
    d.tc = mix(d.tc, tg, Math.min(1, rate * dt));
    if (d.g && d.pl && !d.pl.floor) { var bg = platBg(d.pl); if (bg) d.tc = mix(d.tc, bg, Math.min(1, 0.6 * dt)); }
    d.col = mix(d.col, d.tc, Math.min(1, 5 * dt));
  }
  function holdStep(d, dt) {
    var h = held, k = 420, c = 2 * 0.55 * Math.sqrt(k), now = performance.now(), m = Math.min(1, (now - h.t0) / 180);
    var tx = h.px + h.ox * (1 - m), ty = h.py + h.oy * (1 - m);
    d.vx += (k * (tx - d.x) - c * d.vx) * dt; d.vy += (k * (ty - d.y) - c * d.vy) * dt;
    d.x += d.vx * dt; d.y += d.vy * dt; d.g = false; d.pl = null;
    var dx = h.px - d.x, dy = h.py - d.y, dist = Math.hypot(dx, dy);
    if (dist > 3) d.ang = Math.atan2(dy, dx);
    d.st += (1 + Math.min(0.75, dist / (d.r * 5)) - d.st) * Math.min(1, 18 * dt); d.stv = 0;
    if (dist > d.r * 1.1) {
      var n = Math.min(6, Math.floor(dist / (d.r * 0.9))), bs = [];
      for (var i = 1; i <= n; i++) { var t = i / (n + 1); bs.push({ x: d.x + dx * t, y: d.y + dy * t, r: d.r * (0.85 - 0.3 * t) }); }
      bs.push({ x: h.px, y: h.py, r: d.r * 0.5 });
      d.beads = bs;
    } else d.beads = null;
    if (dist > d.r * 5.5) snap(d);
  }
  function snap(d) {
    var A = area(d), a = A * 0.12, h = held;
    release(false);
    d.r = Math.sqrt((A - a) / Math.PI);
    var p = mk(h.px, h.py, Math.sqrt(a / Math.PI), d.col); p.tc = d.tc.slice(); p.vx = d.vx * 0.6; p.vy = d.vy * 0.6 - 200; p.age = 0;
    setEmo('ouch', 600);
  }

  function step(dt) {
    var vw = innerWidth, vh = innerHeight, busy = false, main = biggest(), i, d;
    floor.top = vh;
    for (i = drops.length - 1; i >= 0; i--) {
      d = drops[i]; if (!d) continue;
      d.age += dt;
      if (held && held.d === d) { holdStep(d, dt); colour(d, dt); busy = true; continue; }
      if (d !== main && d.age > 0.8) gather(d, main, dt);
      if (d.mag && main && main !== d) { magnet(d, main, dt); busy = true; } else physics(d, dt, vw, vh);
      if (drops.indexOf(d) < 0) { busy = true; continue; }
      spring(d, dt); colour(d, dt);
      if (!d.g || Math.abs(d.vx) > 6 || Math.abs(d.stv) > 0.02 || Math.abs(d.st - (d.puddle ? 0.45 : 0.9)) > 0.004) busy = true;
      var top = d.y - d.r * 2 - 400; if (top > vh) { d.y = vh - d.r; d.vy = 0; }
    }
    merges();
    if (drops.length > 1 || held) busy = true;
    return busy;
  }

  // ---------------------------------------------------------------- surfaces
  function activeFrame() {
    var fs = document.querySelectorAll('.app-view iframe');
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i], r = f.getBoundingClientRect();
      if (r.width > 100 && r.height > 100 && (!f.checkVisibility || f.checkVisibility())) return f;
    }
    return null;
  }
  function coverOk(doc, px, py, el) {
    var t = doc.elementFromPoint(px, py);
    return !t || t === el || el.contains(t) || t.contains(el) || (t.classList && t.classList.contains('dotty-hit'));
  }
  function collect(doc, ox, oy, fr, fr_r, out) {
    var vw = innerWidth, vh = innerHeight, els = doc.querySelectorAll(SEL), n = 0, i;
    for (i = 0; i < els.length && n < 450; i++) {
      var el = els[i], r = el.getBoundingClientRect(), w = r.width, h = r.height;
      if (w < 28 || h < 14 || (w > vw * 0.8 && h > vh * 0.55)) continue;
      var L = r.left + ox, tp = r.top + oy, R = r.right + ox;
      if (tp < 0 || tp > vh - 4 || R < 0 || L > vw) continue;
      if (fr_r && (tp < fr_r.top || tp > fr_r.bottom)) continue;
      if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      var px = clamp(L + w / 2, 1, vw - 2);
      if (fr) { if (!(function () { var t = document.elementFromPoint(px, tp + 2); return !t || t === fr || (t.classList && t.classList.contains('dotty-hit')); })()) continue; if (!coverOk(doc, px - ox, tp + 2 - oy, el)) continue; }
      else if (!coverOk(document, px, tp + 2, el)) continue;
      var p = pmap.get(el) || { el: el, bg: undefined };
      p.top = tp; p.left = L; p.right = R; p.ok = true; p.fr = fr; seenNow.add(p);
      out.push(p); n++;
    }
  }
  var seenNow = new Set();
  function attach(doc, fr) {
    if (doc.__dotty) return; doc.__dotty = 1; docs.push(doc);
    var w = doc.defaultView;
    function mv(e) { var r = fr.getBoundingClientRect(); setLook(e.clientX + r.left, e.clientY + r.top); }
    function dn() { poke_input(); }
    function sc() { wake(500); scanAt = 0; }
    watch(doc, fr);
    doc.addEventListener('pointermove', mv, { passive: true }); doc.addEventListener('pointerdown', dn, { passive: true, capture: true });
    doc.addEventListener('scroll', sc, { passive: true, capture: true });
    listeners.push([doc, 'pointermove', mv, { passive: true }], [doc, 'pointerdown', dn, { passive: true, capture: true }], [doc, 'scroll', sc, { passive: true, capture: true }]);
  }
  function scan() {
    seenNow = new Set(); var out = [];
    collect(document, 0, 0, null, null, out);
    var fr = activeFrame();
    if (fr) { try { var doc = fr.contentDocument, r = fr.getBoundingClientRect(); if (doc && doc.documentElement) { attach(doc, fr); collect(doc, r.left, r.top, fr, r, out); } } catch (e) {} }
    pmap.forEach(function (p, el) { if (!seenNow.has(p)) { p.ok = false; pmap.delete(el); } });
    out.forEach(function (p) { pmap.set(p.el, p); });
    plats = out; scanAt = performance.now();
  }
  function supportCheck() {
    if (!on || document.hidden) return;
    for (var i = 0; i < drops.length; i++) {
      var p = drops[i].g && drops[i].pl; if (!p || p.floor) continue;
      var moved = !p.el.isConnected;
      if (!moved) { var r = p.el.getBoundingClientRect(), fr = p.fr ? p.fr.getBoundingClientRect() : { left: 0, top: 0 }; moved = Math.abs(r.top + fr.top - p.top) > 2 || Math.abs(r.left + fr.left - p.left) > 2; }
      if (moved) { scan(); wake(800); return; }
    }
  }

  // ---------------------------------------------------------------- draw
  function realloc() {
    var vw = innerWidth, vh = innerHeight;
    cw = Math.ceil(vw / CELL); ch = Math.ceil(vh / CELL);
    cv.width = cw; cv.height = ch; cv.style.width = cw * CELL + 'px'; cv.style.height = ch * CELL + 'px';
    img = cx.createImageData(cw, ch); u32 = new Uint32Array(img.data.buffer);
    fld = new Float32Array(cw * ch); bw = new Float32Array(cw * ch); own = new Uint8Array(cw * ch); ins = new Uint8Array(cw * ch); edg = new Uint8Array(cw * ch);
    dirty = [];
  }
  function clearBox(b) {
    for (var y = b.y0; y <= b.y1; y++) { var o = y * cw; for (var x = b.x0; x <= b.x1; x++) { var i = o + x; fld[i] = 0; bw[i] = 0; own[i] = 0; ins[i] = 0; edg[i] = 0; u32[i] = 0; } }
  }
  function boxOf(cxc, cyc, ex, ey) {
    return { x0: clamp(Math.floor(cxc - ex) - 2, 1, cw - 2), x1: clamp(Math.ceil(cxc + ex) + 2, 1, cw - 2), y0: clamp(Math.floor(cyc - ey) - 2, 1, ch - 2), y1: clamp(Math.ceil(cyc + ey) + 2, 1, ch - 2) };
  }
  function lookTarget() {
    var now = performance.now();
    if (glance && now < glance.until) return glance;
    if (look && now - lookAt < 5000) return look;
    return null;
  }
  function render() {
    var i, b, k;
    for (i = 0; i < dirty.length; i++) clearBox(dirty[i]);
    dirty = [];
    var items = [], pal = [];
    for (i = 0; i < drops.length; i++) {
      var d = drops[i], base = d.col, dim = asleep ? 0.82 : 1, bc = [base[0] * dim, base[1] * dim, base[2] * dim], small = d.r / CELL < 3;
      var dark = mix(bc, [8, 40, 48], small ? 0.5 : 0.62);
      pal.push({ o: pack(dark), b: pack(bc), h: pack(mix(bc, [255, 255, 255], 0.5)), s: pack(mix(bc, [8, 40, 48], 0.25)) });
      items.push({ x: d.x, y: d.y, r: d.r, st: d.st, ang: d.ang, ci: i });
      if (d.beads) for (k = 0; k < d.beads.length; k++) items.push({ x: d.beads[k].x, y: d.beads[k].y, r: d.beads[k].r, st: 1, ang: 0, ci: i });
    }
    var boxes = [];
    for (i = 0; i < items.length; i++) {
      var it = items[i], Rc = it.r * 1.7 / CELL, m = Math.max(it.st, 1 / it.st), cxc = it.x / CELL, cyc = it.y / CELL, ca = Math.cos(it.ang), sa = Math.sin(it.ang);
      var bx = boxOf(cxc, cyc, Rc * m, Rc * m);
      if (bx.x1 < bx.x0 || bx.y1 < bx.y0) continue;
      boxes.push(bx); dirty.push(bx);
      var R2 = Rc * Rc;
      for (var y = bx.y0; y <= bx.y1; y++) for (var x = bx.x0; x <= bx.x1; x++) {
        var dx = x + 0.5 - cxc, dy = y + 0.5 - cyc, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, q = (u / it.st) * (u / it.st) + (v * it.st) * (v * it.st), d2 = q / R2;
        if (d2 < 1) { var w = 1 - d2; w = w * w * w; var ix = y * cw + x; fld[ix] += w; if (w > bw[ix]) { bw[ix] = w; own[ix] = it.ci + 1; } }
      }
    }
    for (i = 0; i < boxes.length; i++) { b = boxes[i]; for (y = b.y0; y <= b.y1; y++) for (x = b.x0; x <= b.x1; x++) { ix = y * cw + x; ins[ix] = fld[ix] >= T ? 1 : 0; } }
    for (i = 0; i < boxes.length; i++) { b = boxes[i]; for (y = b.y0 + 1; y < b.y1; y++) for (x = b.x0 + 1; x < b.x1; x++) { ix = y * cw + x; edg[ix] = ins[ix] && (!ins[ix - 1] || !ins[ix + 1] || !ins[ix - cw] || !ins[ix + cw]) ? 1 : 0; } }
    for (i = 0; i < boxes.length; i++) {
      b = boxes[i];
      for (y = b.y0 + 1; y < b.y1; y++) for (x = b.x0 + 1; x < b.x1; x++) {
        ix = y * cw + x; if (!ins[ix]) continue;
        var c = pal[own[ix] - 1]; if (!c) continue;
        u32[ix] = edg[ix] ? c.o : edg[ix - cw - 1] ? c.h : (edg[ix + cw + 1] || edg[ix + cw] || edg[ix + 1]) ? c.s : c.b;
      }
    }
    var head = biggest();
    if (head) face(head);
    cx.putImageData(img, 0, 0);
    syncHits();
  }
  function px(x, y, c) { x = x | 0; y = y | 0; if (x > 0 && y > 0 && x < cw - 1 && y < ch - 1) u32[y * cw + x] = c; }
  function rect(x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) px(x + i, y + j, c); }
  function face(d) {
    var rc = d.r / CELL; if (rc < 3.6) return;
    var now = performance.now(), cxc = d.x / CELL, cyc = d.y / CELL, ink = pack([6, 32, 40]), wh = pack([255, 255, 255]), pink = pack(mix(d.col, [255, 120, 150], 0.6));
    var mode = emo && now < emoUntil ? emo : (asleep ? 'sleep' : '');
    if (held && !mode) mode = 'air';
    var flat = clamp(d.st, 0.45, 1.6), vs = d.ang > 1 && d.ang < 2.2 ? flat : 1;
    var ex = Math.round(rc * 0.40), ey = Math.round(cyc - rc * 0.12 * vs), lx = 0, ly = 0, tg = lookTarget();
    if (tg && mode !== 'sleep') { var dx = tg.x - d.x, dy = tg.y - d.y, L = Math.hypot(dx, dy); if (L > 6) { lx = clamp(Math.round(dx / L * 1.4), -1, 1); ly = clamp(Math.round(dy / L * 1.2), -1, 1); } }
    var blink = now < blinkUntil, ew = 2, eh = 3;
    if (mode === 'air' || mode === 'wow') eh = 4; if (mode === 'ouch' || mode === 'yawn' || mode === 'sleep' || blink) eh = 1;
    if (vs < 0.7) eh = Math.min(eh, 2);
    var cxi = Math.round(cxc), top = ey - 1 + ly;
    if (mode === 'sleep') ly = 1;
    for (var s = -1; s <= 1; s += 2) {
      var x0 = cxi + s * ex + (s < 0 ? -1 : 0) + lx, y0 = Math.round(cyc - rc * 0.12 * vs) - 1 + ly;
      if (mode === 'cheer' && !blink) { px(x0, y0 + 1, ink); px(x0 + 1, y0, ink); px(x0 + 2, y0 + 1, ink); }
      else { rect(x0, y0, ew, eh, ink); if (eh >= 3) px(x0, y0, wh); }
      if (mode === 'worried') { px(x0 + (s < 0 ? 1 : 0), y0 - 2, ink); px(x0 + (s < 0 ? 0 : 1), y0 - 1, ink); }
      if (mode === 'angry') { px(x0 + (s < 0 ? 0 : 1), y0 - 2, ink); px(x0 + (s < 0 ? 1 : 0), y0 - 1, ink); }
      if (mode === 'happy') { px(x0 - (s < 0 ? 1 : -2), y0 + eh, pink); }
    }
    var my = Math.round(cyc + rc * 0.34 * vs) + ly;
    if (vs < 0.7) return;
    if (mode === 'ouch' || mode === 'air' || mode === 'wow') { rect(cxi - 1, my, 2, 2, ink); }
    else if (mode === 'cheer') { rect(cxi - 2, my, 5, 1, ink); rect(cxi - 1, my + 1, 3, 1, ink); }
    else if (mode === 'worried') { px(cxi - 2, my + 1, ink); rect(cxi - 1, my, 2, 1, ink); px(cxi + 1, my + 1, ink); }
    else if (mode === 'yawn') { rect(cxi - 1, my - 1, 3, 3, ink); }
    else if (mode === 'angry') { rect(cxi - 1, my + 1, 3, 1, ink); }
    else if (mode === 'sleep') { rect(cxi - 1, my + 1, 2, 1, ink); }
    else { px(cxi - 2, my, ink); px(cxi - 1, my + 1, ink); px(cxi, my + 1, ink); px(cxi + 1, my, ink); }
    if (mode === 'worried' || mode === 'wow') {
      var bx = Math.round(cxc + rc * 0.95), by = Math.round(cyc - rc * 1.45), bc = pack(mode === 'worried' ? [238, 70, 52] : [250, 170, 20]);
      rect(bx, by, 1, 3, bc); px(bx, by + 4, bc);
      dirty.push({ x0: clamp(bx - 1, 1, cw - 2), x1: clamp(bx + 2, 1, cw - 2), y0: clamp(by - 1, 1, ch - 2), y1: clamp(by + 5, 1, ch - 2) });
    }
    if (mode === 'sleep') {
      var zx = Math.round(cxc + rc * 0.9), zy = Math.round(cyc - rc * 1.4), zc = pack(mix(d.col, [255, 255, 255], 0.2));
      rect(zx, zy, 3, 1, zc); px(zx + 1, zy + 1, zc); rect(zx, zy + 2, 3, 1, zc);
      dirty.push({ x0: clamp(zx - 1, 1, cw - 2), x1: clamp(zx + 4, 1, cw - 2), y0: clamp(zy - 1, 1, ch - 2), y1: clamp(zy + 4, 1, ch - 2) });
    }
  }
  function syncHits() {
    var seen = new Set();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i], el = hits.get(d.id); seen.add(d.id);
      if (!el) { el = makeHit(d); hits.set(d.id, el); }
      var s = Math.max(10, d.r * 1.15), key = (d.x - s | 0) + ',' + (d.y - s | 0) + ',' + (s * 2 | 0);
      if (el.__k !== key) { el.__k = key; el.style.transform = 'translate(' + (d.x - s) + 'px,' + (d.y - s) + 'px)'; el.style.width = el.style.height = s * 2 + 'px'; }
    }
    hits.forEach(function (el, id) { if (!seen.has(id)) { el.remove(); hits.delete(id); } });
  }
  function dropHit(d) { var el = hits.get(d.id); if (el) { el.remove(); hits.delete(d.id); } }
  function makeHit(d) {
    var el = document.createElement('div'); el.className = 'dotty-hit'; el.setAttribute('aria-hidden', 'true'); el.setAttribute('data-dotty', '1');
    el.addEventListener('pointerdown', function (e) { down(e, d, el); });
    el.addEventListener('pointermove', function (e) { move(e); });
    el.addEventListener('pointerup', function (e) { up(e, el); });
    el.addEventListener('pointercancel', function (e) { up(e, el); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); menu(e.clientX, e.clientY); });
    document.body.appendChild(el); return el;
  }

  // ---------------------------------------------------------------- pointer
  function setLook(x, y) {
    look = { x: x, y: y }; lookAt = performance.now(); lastInput = lookAt;
    if (asleep) { var h = biggest(); if (h && Math.hypot(h.x - x, h.y - y) < 140) wakeUp(); }
    else wake(250);
  }
  function poke_input() { lastInput = performance.now(); if (asleep) wakeUp(); }
  function wakeUp() { asleep = false; emo = ''; setEmo('happy', 900); var d = biggest(); if (d) { d.stv += 4; } wake(900); }
  function down(e, d, el) {
    if (e.button !== 0) return;
    e.preventDefault(); lastInput = performance.now(); if (asleep) { asleep = false; emo = ''; }
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    held = { d: d, px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, ox: d.x - e.clientX, oy: d.y - e.clientY, t0: performance.now(), moved: false, smp: [{ t: performance.now(), x: e.clientX, y: e.clientY }], flips: [], dir: 0, mouse: e.pointerType === 'mouse' };
    d.mag = false; d.puddle = false; wake(400);
  }
  function move(e) {
    setLook(e.clientX, e.clientY);
    var h = held; if (!h) return;
    var now = performance.now(), dx = e.clientX - h.px;
    h.px = e.clientX; h.py = e.clientY;
    if (!h.moved && Math.hypot(e.clientX - h.sx, e.clientY - h.sy) > 4) h.moved = true;
    h.smp.push({ t: now, x: e.clientX, y: e.clientY }); while (h.smp.length > 2 && now - h.smp[0].t > 120) h.smp.shift();
    var dir = dx > 3 ? 1 : dx < -3 ? -1 : 0;
    if (dir && h.dir && dir !== h.dir) { h.flips.push(now); while (h.flips.length && now - h.flips[0] > 900) h.flips.shift(); if (h.flips.length >= 5) { var d = h.d; release(true); burst(d, 7, { rb: true, col: [236, 64, 52], v0: 450, v1: 950 }); setEmo('angry', 2200); return; } }
    if (dir) h.dir = dir;
    wake(300);
  }
  function release(fling) {
    var h = held; if (!h) return; held = null;
    var d = h.d; d.beads = null;
    var now = performance.now(), rec = h.smp.filter(function (s) { return now - s.t < 90; });
    if (fling && rec.length > 1) {
      var a = rec[0], b = rec[rec.length - 1], dt = Math.max(0.016, (b.t - a.t) / 1000);
      d.vx = clamp((b.x - a.x) / dt * 0.9, -2300, 2300); d.vy = clamp((b.y - a.y) / dt * 0.9, -2300, 2300);
    } else if (fling) { d.vx *= 0.3; d.vy *= 0.3; }
    d.g = false; d.pl = null; wake(3000);
  }
  function up(e, el) {
    var h = held; try { el.releasePointerCapture(e.pointerId); } catch (x) {}
    if (!h) return;
    var now = performance.now(), d = h.d;
    if (!h.moved && now - h.t0 < 300) {
      release(false);
      if (now - lastPoke < 380) { lastPoke = 0; burst(d, 8, { party: true, v0: 450, v1: 900, up: true }); setEmo('ouch', 600); }
      else { lastPoke = now; d.stv += 7; if (d.g) { d.g = false; d.pl = null; d.vy = -520; } setEmo('ouch', 500); }
    } else release(true);
  }

  // ---------------------------------------------------------------- behaviour
  function setEmo(n, ms) { emo = n; emoUntil = performance.now() + ms; wake(ms + 60); }
  function wake(ms) {
    if (!on) return;
    runUntil = Math.max(runUntil, performance.now() + (ms || 300));
    if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function loop(t) {
    raf = 0; if (!on) return;
    var dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
    if (t - scanAt > 500) scan();
    var busy = false, n = dt > 0.018 ? 2 : 1;
    for (var k = 0; k < n; k++) busy = step(dt / n) || busy;
    render();
    if (busy || t < runUntil) raf = requestAnimationFrame(loop);
  }
  function blink() { blinkUntil = performance.now() + 140; wake(220); }
  function glanceAround() { var d = biggest(); if (!d) return; var a = rnd(0, 6.28); glance = { x: d.x + Math.cos(a) * 200, y: d.y + Math.sin(a) * 120, until: performance.now() + 1300 }; wake(1400); }
  function hopTo() {
    var d = drops[0]; if (!d || !d.g) return; scan();
    var cur = d.y + ext(d), c = [], i;
    for (i = 0; i < plats.length; i++) { var p = plats[i]; if (p === d.pl || p.right - p.left < 40) continue; if (Math.abs((p.left + p.right) / 2 - d.x) > 520) continue; if (p.top < cur - 280) continue; c.push(p); }
    c.push(floor);
    var tgt = c[Math.random() * c.length | 0], tx;
    if (tgt.floor) tx = clamp(d.x + rnd(-300, 300), 60, innerWidth - 60); else tx = rnd(tgt.left + d.r, Math.max(tgt.left + d.r + 1, tgt.right - d.r));
    launch(d, tx, tgt.top);
  }
  function launch(d, tx, ty) {
    var e = d.r * 0.95, y0 = d.y, yt = ty - e, h = Math.max(50, (y0 - yt) + 70), vy = -Math.sqrt(2 * G * h);
    var Tm = (-vy + Math.sqrt(vy * vy + 2 * G * (yt - y0))) / G, vx = clamp((tx - d.x) / Tm, -1100, 1100);
    d.st = 0.62; d.stv = 0; d.ang = Math.PI / 2; wake(300);
    setTimeout(function () { if (!on || held || drops.indexOf(d) < 0) return; d.g = false; d.pl = null; d.vx = vx; d.vy = vy; d.st = 1.4; d.stv = 0; wake(2500); }, 140);
  }
  function puddle() { var d = drops[0]; if (!d) return; d.puddle = true; wake(300); setTimeout(function () { d.puddle = false; d.stv += 3; wake(1200); }, 1500); }
  function spit() {
    var d = drops[0]; if (!d || d.r < 12) return;
    var A = area(d), a = A * 0.08; d.r = Math.sqrt((A - a) / Math.PI); d.stv += 4;
    var p = mk(d.x, d.y - d.r, Math.sqrt(a / Math.PI), d.col); p.tc = d.tc.slice(); p.vy = -900; p.vx = rnd(-140, 140); p.age = 0.1; wake(3000);
  }
  // ---------------------------------------------------------------- reactions to the apps
  // What the apps say (their toasts), what is ticked and where the keyboard is, read from the outside: no app was changed.
  // The words of a toast are only sorted into good / bad / done here; nothing is stored or sent.
  var BAD = /\b(could not|couldn'?t|can'?t|cannot|failed|failure|error|not saved|invalid|no longer|unable|denied|lost|missing|wrong|not found)\b/i;
  var DONE = /\b(finished|completed?|exported|backed up|published|all done|submitted|restored)\b/i;
  var GOOD = /\b(saved|copied|added|created|synced|sent|done|updated|loaded|imported|deleted|removed|renamed|ticked|ready)\b/i;
  function lookAtRect(r, fr) {
    var o = fr ? fr.getBoundingClientRect() : { left: 0, top: 0 };
    glance = { x: r.left + o.left + r.width / 2, y: r.top + o.top + r.height / 2, until: performance.now() + 1800 }; wake(1900);
  }
  function hopSmall(d, v) { if (!d || reduced || drops.length !== 1 || !d.g) return; d.g = false; d.pl = null; d.vy = -v; d.st = 1.35; d.stv = 0; wake(1500); }
  function react(kind, info) {
    if (!on || held) return;
    var now = performance.now(), d = biggest(); if (!d) return;
    if (kind !== 'bad' && now - lastReact < 1200) return;
    lastReact = now;
    if (asleep) { asleep = false; emo = ''; }
    if (info && info.rect) lookAtRect(info.rect, info.frame);
    if (kind === 'bad') {
      setEmo('worried', 2200); d.st = 0.72; d.stv = 0; d.tc = mix(d.tc, [220, 60, 60], 0.45); d.rb = true; hopSmall(d, 320);
    } else if (kind === 'done') {
      setEmo('cheer', 1600);
      if (!reduced && drops.length === 1 && now - lastBig > 8000) { lastBig = now; burst(d, 5, { party: true, v0: 260, v1: 520, up: true }); } else hopSmall(d, 620);
    } else if (kind === 'good') { setEmo('cheer', 1100); hopSmall(d, 560); }
    else if (kind === 'tick') { setEmo('cheer', 600); hopSmall(d, 380); }
    else if (kind === 'app') { setEmo('wow', 900); hopSmall(d, 480); }
  }
  function onToast(el, fr) {
    var txt = (el.textContent || '').trim().slice(0, 240); if (!txt) return;
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
    var now = performance.now(); if (seenText[txt] && now - seenText[txt] < 3500) return;
    seenText[txt] = now;
    var cls = String(el.className || '') + ' ' + (el.getAttribute('role') || ''), bad = /\b(err|error|fail|warn|danger|alert)/i.test(cls) || BAD.test(txt);
    var kind = bad ? 'bad' : DONE.test(txt) ? 'done' : GOOD.test(txt) ? 'good' : '';
    if (kind) react(kind, { rect: r, frame: fr }); else if (lookAtRect) lookAtRect(r, fr);
  }
  var TOAST = '[id*="toast" i],[class*="toast" i]', SHOWN = /\b(show|shown|on|visible|open|active|in)\b/i;
  function watch(doc, fr) {
    var obs;
    try {
      obs = new MutationObserver(function (list) {
        if (!on || document.hidden) return;
        var found = new Set(), n = Math.min(list.length, 60);
        for (var i = 0; i < n; i++) {
          var m = list[i], t = m.target, els = [];
          if (m.type === 'attributes') { if (SHOWN.test(t.className || '') && !SHOWN.test(m.oldValue || '')) els.push(t); }
          else if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) els.push(m.addedNodes[j]); if (!els.length) els.push(t); }
          else els.push(t.nodeType === 1 ? t : t.parentElement);
          for (j = 0; j < els.length; j++) {
            var e = els[j]; if (!e || !e.closest) continue;
            var tt = e.closest(TOAST) || (e.matches && e.matches('[role="alert"]') ? e : null) || (e.querySelector ? e.querySelector(TOAST) : null);
            if (tt) found.add(tt);
          }
        }
        found.forEach(function (tt) { onToast(tt, fr); });
      });
      obs.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
      watchers.push(obs);
    } catch (e) {}
    function tick(e) {
      var t = e.target && e.target.closest ? e.target.closest('input[type="checkbox"],[role="checkbox"],[class*="tick"],[class*="check"]') : null; if (!t) return;
      setTimeout(function () {
        var now = performance.now(); if (now - lastTick < 600) return;
        var on_ = t.checked === true || t.getAttribute('aria-checked') === 'true' || /\b(on|done|checked|ticked|dn|is-on|is-checked)\b/i.test(t.className || '');
        if (on_) { lastTick = now; react('tick', { rect: t.getBoundingClientRect(), frame: fr }); }
      }, 40);
    }
    function key(e) {
      var t = e.target; if (!t || !t.matches || !t.matches('input,textarea,[contenteditable]')) return;
      var now = performance.now(); if (now - lastType < 700) return; lastType = now;
      lookAtRect(t.getBoundingClientRect(), fr); lastInput = now;
    }
    doc.addEventListener('click', tick, { passive: true, capture: true }); doc.addEventListener('keydown', key, { passive: true, capture: true });
    listeners.push([doc, 'click', tick, { passive: true, capture: true }], [doc, 'keydown', key, { passive: true, capture: true }]);
  }
  function schedule() { clearTimeout(idleTm); if (on) idleTm = setTimeout(act, rnd(2500, 7000)); }
  function act() {
    idleTm = 0; if (!on) return; schedule();
    if (document.hidden || held || drops.length !== 1 || asleep) return;
    var d = drops[0], idle = performance.now() - lastInput;
    if (idle > 70000) { asleep = true; emo = 'sleep'; emoUntil = 1e15; wake(300); return; }
    if (reduced || !d.g) { blink(); return; }
    var r = Math.random();
    if (r < 0.2) blink(); else if (r < 0.36) glanceAround(); else if (r < 0.64) hopTo(); else if (r < 0.76) puddle();
    else if (r < 0.86) setEmo('yawn', 900); else if (r < 0.93) burst(d, 2, { v0: 150, v1: 260 }); else spit();
  }
  function nextColour() { palIdx = (palIdx + 1) % PAL.length; lock = palIdx > 0; try { localStorage.setItem(KEYC, String(palIdx)); } catch (e) {} wake(1500); }
  function themeColour() { palIdx = 0; lock = false; try { localStorage.setItem(KEYC, '0'); } catch (e) {} wake(1500); }
  function menu(x, y) {
    if (typeof ctxOpen !== 'function') return;
    ctxOpen([
      { hd: 'Dotty' },
      { label: 'Burst', act: function () { var d = biggest(); if (d) { burst(d, 8, { party: true, up: true }); } } },
      { label: 'Hop', act: function () { if (drops.length === 1 && drops[0].g) hopTo(); } },
      { label: 'Next colour (' + PALN[(palIdx + 1) % PAL.length] + ')', act: nextColour },
      { label: 'Colour from the page', check: !lock, act: themeColour },
      { label: asleep ? 'Wake up' : 'Sleep', act: function () { if (asleep) wakeUp(); else { asleep = true; emo = 'sleep'; emoUntil = 1e15; wake(300); } } },
      { sep: true },
      { label: 'Hide Dotty', act: function () { set(false); } }
    ], x, y);
  }

  // ---------------------------------------------------------------- on / off
  function addL(t, ev, fn, o) { t.addEventListener(ev, fn, o); listeners.push([t, ev, fn, o]); }
  function set(v, quiet) {
    v = !!v; if (v === on) return on;
    try { if (!quiet) localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
    if (v) start(); else stop();
    var chk = document.getElementById('dotty-chk'); if (chk) chk.checked = on;
    return on;
  }
  function start() {
    on = true; readHome();
    try { palIdx = parseInt(localStorage.getItem(KEYC) || '0', 10) || 0; } catch (e) {} lock = palIdx > 0 && !!PAL[palIdx];
    cv = document.createElement('canvas'); cv.className = 'dotty-cv'; cv.setAttribute('aria-hidden', 'true'); cv.setAttribute('data-dotty', '1');
    document.body.appendChild(cv); cx = cv.getContext('2d'); realloc();
    var vw = innerWidth, vh = innerHeight, d = mk(vw - 190, vh - R0 * 0.4, R0, target());
    d.st = 0.15; d.stv = 0; d.g = true; d.pl = floor; floor.top = vh; floor.ok = true; d.age = 1;
    drops = [d]; lastInput = performance.now(); asleep = false; emo = ''; look = null;
    addL(window, 'pointermove', function (e) { setLook(e.clientX, e.clientY); }, { passive: true });
    addL(window, 'pointerdown', function () { poke_input(); }, { passive: true, capture: true });
    addL(window, 'keydown', function () { lastInput = performance.now(); if (asleep) wakeUp(); }, { passive: true });
    addL(window, 'resize', function () { realloc(); scanAt = 0; wake(800); });
    addL(window, 'scroll', function () { wake(500); scanAt = 0; }, { passive: true, capture: true });
    addL(document, 'visibilitychange', function () { if (!document.hidden) wake(400); });
    try { mo = new MutationObserver(function () { readHome(); wake(300); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-skin'] }); } catch (e) {}
    supTm = setInterval(supportCheck, 900);
    scan(); wake(1800); schedule();
  }
  function stop() {
    on = false; cancelAnimationFrame(raf); raf = 0; clearTimeout(idleTm); clearInterval(supTm);
    listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} }); listeners = [];
    docs.forEach(function (doc) { try { delete doc.__dotty; } catch (e) {} }); docs = [];
    if (mo) { mo.disconnect(); mo = null; }
    watchers.forEach(function (o) { try { o.disconnect(); } catch (e) {} }); watchers = [];
    hits.forEach(function (el) { el.remove(); }); hits.clear();
    if (cv) { cv.remove(); cv = null; }
    drops = []; plats = []; pmap.clear(); held = null; dirty = []; try { if (typeof ctxClose === 'function') ctxClose(); } catch (e) {}
  }
  function state() {
    return { on: on, running: !!raf, drops: drops.map(function (d) { return { x: d.x, y: d.y, r: d.r, g: d.g, st: d.st, col: d.col.slice(0, 3).map(Math.round) }; }),
             area: drops.reduce(function (s, d) { return s + area(d); }, 0), plats: plats.length, asleep: asleep, held: !!held, hits: hits.size, glancing: !!(glance && performance.now() < glance.until), emo: emo && performance.now() < emoUntil ? emo : '' };
  }
  function init() {
    try { if (localStorage.getItem(KEY) === '1') setTimeout(function () { set(true, true); }, 900); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return {
    set: set, isOn: function () { return on; }, state: state, react: react,
    burst: function () { var d = biggest(); if (d) burst(d, 8, { party: true, up: true }); },
    _t: { step: function (dt, n) { var b = false; for (var i = 0; i < (n || 1); i++) b = step(dt); render(); return b; }, scan: scan, plats: function () { return plats; }, drops: function () { return drops; }, area: area, burst: burst, hopTo: hopTo }
  };
})();
