// Dotty — a small jelly companion. It appears the first time the dHUB logo is pressed over and over; Settings › Appearance turns it off and on.
//
// Home is the dHUB logo: at rest Dotty is behind it (painted over the page, never over the logo's rectangle) and you see nothing. Now and
// then it comes out along the safe stretches, the ones that never hold a control: the empty run of the banner (walking out from behind
// the logo, or flying over what is between) and the gap above the rail's Sync row. It watches the pointer (eyes and body lean, also over
// the open app), its face changes with what happens (a toast, a tick, an error, a long silence), and it can be poked, dragged like taffy
// and double-poked into a splash of droplets that find their way home. Let go away from its place and it flies back, in a different way each
// time (arc, loop, flutter, bounce, glide); shake it too much and it is frightened, pale, and flies home behind the logo.
//
// The body is a rounded box with arms and a drop on its head, painted as chunky pixels from one distance field, so every shape that
// touches another blends into it like a liquid. Everything that moves is a spring (squash, lean, jelly ripples, arms, the drop, hop),
// so the motion is the physics, not a set of poses. Nothing runs at rest: the frame loop stops when every spring is still.
//
//   Dotty.set(true|false)  Dotty.isOn()  Dotty.summon()  Dotty.burst()  Dotty.react(kind, info)  Dotty.state()
var Dotty = (function () {
  'use strict';
  var CELL = 3, A0 = 15, B0 = 11.5, G = 2600, KEY = 'hub_dotty', KEYC = 'hub_dotty_col', FLOOR_GAP = 10;
  var PAL = [null, [16, 150, 134], [255, 122, 26], [255, 111, 168], [142, 111, 207], [255, 210, 63], [75, 139, 255], [91, 209, 111]];
  var PALN = ['Theme', 'Petrol', 'Orange', 'Pink', 'Violet', 'Yellow', 'Blue', 'Green'];
  var INK = [34, 26, 24];
  var on = false, cv = null, cx = null, cw = 0, ch = 0, img = null, u32 = null, hit = null, gi0 = 0, gj0 = 0;
  var hx = 38, floorY = 700, col = [16, 150, 134], home = [14, 147, 132], palIdx = 1, lock = true;
  // springs: {x, v}
  var px = sp(), py = sp(), sq = sp(), sh = sp(), jm = [sp(), sp(), sp()], armY = [sp(), sp()], armX = [sp(), sp()], ms = sp(); ms.x = 0.05;
  var jy = 0, vjy = 0, sats = [], held = null, hover = false, carX = sp(), carY = sp(), cvx = 0, cvy = 0;   // carX/carY: where the feet are while it is carried
  var spec = { kind: 'banner', hx: 38, floorY: 700, x0: 30, x1: 200 }, leap = null, crX = sp(), crY = sp();
  var PLACED = false;
  var Q = { x: 38, y: 700, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 }, th = sp(), walk = { x: 38, tgt: null, v: 0, ph: 0, then: null }, auto = true, awaySince = 0;
  var look = null, lookAt = 0, glance = null, lastInput = 0, asleep = false, emo = '', emoUntil = 0, blinkUntil = 0, wiggleUntil = 0, redUntil = 0;
  var raf = 0, last = 0, runUntil = 0, listeners = [], docs = [], watchers = [], mo = null, mo2 = null, tm = {}, lastPoke = 0, pokes = 0, pokeAt = 0;
  var TOO_MUCH = 2600, lastReact = 0, lastBig = 0, lastType = 0, lastTick = 0, seenText = {}, bd = null;
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function sp() { return { x: 0, v: 0 }; }
  function tick(s, t, k, c, dt) { s.t = t; s.v += ((t - s.x) * k - s.v * c) * dt; s.x += s.v * dt; }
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
  function later(k, fn, ms) { clearTimeout(tm[k]); tm[k] = setTimeout(fn, ms); }

  // ---------------------------------------------------------------- the house and the safe stretches
  // Home is the dHUB logo. Dotty is painted over the page but never over the logo's rectangle, so at home it is behind the logo and
  // you see nothing. It comes out along the safe stretches, the ones that never hold a control: the empty run of the banner (walking
  // out from behind the logo when that run touches it, flying over what is between when it does not) and the gap above the rail's Sync
  // row (flying). Whenever it is away from its place (dragged off, frightened, the rail folded) it flies back, in a different way each time.
  var zones = [], logoR = null, hom = { x: 40, y: 44 }, HOMEZ = { kind: 'home', floorY: 44, x0: 40, x1: 40 }, cool = 0, stay = 0, grabs = [], base = null;
  var STYLES = ['arc', 'loop', 'flutter', 'bounce', 'glide'];
  function layout() {
    var lg = document.getElementById('hub-logo'), lr = lg ? lg.getBoundingClientRect() : null;
    if (!lr || lr.width < 8 || document.documentElement.classList.contains('hub-intro')) return null;
    var H = { x: Math.round((lr.left + lr.right) / 2), y: Math.round(lr.bottom) - 1 }, z = [], vw = innerWidth;
    var nav = document.getElementById('hub-nav');
    if (nav) {   // the empty runs of the banner: what is under a row of points at mid-height is the banner itself
      var r = nav.getBoundingClientRect(), y = r.top + r.height * 0.5, runs = [], run = null, free;
      for (var x = Math.floor(lr.right); x <= vw; x += 6) {
        free = false;
        if (x < vw) { var els = document.elementsFromPoint(x, y); for (var i = 0; i < els.length; i++) { if (els[i].getAttribute && els[i].getAttribute('data-dotty')) continue; free = els[i] === nav || els[i] === document.body || els[i] === document.documentElement; break; } }
        if (free) { if (!run) run = { x0: x, x1: x }; run.x1 = x; } else if (run) { runs.push(run); run = null; }
      }
      if (run) runs.push(run);
      var adj = null, best = null;
      runs.forEach(function (q) { if (q.x0 <= lr.right + 14) adj = q; else if (!best || q.x1 - q.x0 > best.x1 - best.x0) best = q; });
      if (adj && adj.x1 - adj.x0 >= 100) z.push({ kind: 'banner', adj: true, floorY: H.y, x0: H.x, x1: Math.min(adj.x1 - 18, H.x + 520) });
      else if (best && best.x1 - best.x0 >= 110) { var bx0 = best.x0 + 22; z.push({ kind: 'banner', adj: false, floorY: H.y, x0: bx0, x1: Math.max(bx0 + 30, Math.min(best.x1 - 22, bx0 + 520)) }); }
    }
    var rail = document.getElementById('ws-rail'), grow = rail && rail.querySelector('.ws-grow');
    if (rail && grow && rail.offsetWidth >= 150) {
      var g = grow.getBoundingClientRect();
      if (g.height >= 56 && g.width > 0) z.push({ kind: 'rail', adj: false, floorY: Math.round(g.bottom) + 1, x0: 30, x1: Math.max(60, rail.offsetWidth - 30) });
    }
    logoR = { l: lr.left + 1, r: lr.right - 1, t: lr.top + 1, b: lr.bottom };
    return { home: H, zones: z };
  }
  function zoneOf(kind) { for (var i = 0; i < zones.length; i++) if (zones[i].kind === kind) return zones[i]; return null; }
  function setSpec(z) { spec = z; floorY = z.floorY; }
  function restX(z) { return clamp(z.adj ? z.x0 + 56 : z.x0 + 24, z.x0, z.x1); }
  // Read on start, on resize, when the rail changes and now and then.
  function place(quiet) {
    var L = layout();
    if (!L) { logoR = null; zones = []; if (!PLACED) { setSpec(HOMEZ); walk.x = hx; setPose(); } return; }
    hom = L.home; zones = L.zones; hx = hom.x; HOMEZ = { kind: 'home', floorY: hom.y, x0: hom.x, x1: hom.x };
    if (quiet || !PLACED) {
      PLACED = true;
      if (reduced && zones[0]) { setSpec(zones[0]); walk.x = restX(zones[0]); } else { setSpec(HOMEZ); walk.x = hx; }
      setPose(); wake(300); return;
    }
    if (leap) return;
    if (spec.kind === 'home') { setSpec(HOMEZ); walk.x = hx; setPose(); wake(300); return; }
    var z = zoneOf(spec.kind);
    if (!z) { if (reduced) { setSpec(zones[0] || HOMEZ); walk.x = zones[0] ? restX(zones[0]) : hx; setPose(); } else flee(); return; }
    setSpec(z); walk.x = clamp(walk.x, z.x0, z.x1); setPose(); wake(300);
  }
  function setPose() { if (leap) return; Q = { x: walk.x, y: floorY, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 }; }
  // the body's frame: er along the surface, ed toward it (screen y grows down, so on the floor er = (1,0), ed = (0,1))
  function fr() { var c = Math.cos(th.x), n = Math.sin(th.x); return { rx: c, ry: n, dx: -n, dy: c }; }
  function restC() { return { x: Q.x + Q.nx * B0, y: Q.y + Q.ny * B0 }; }
  function atHome() { return !leap && walk.tgt === null && (spec.kind === 'home' || (spec.kind === 'banner' && spec.adj && Math.abs(walk.x - hx) < 3)); }
  // true while some of the body is outside the logo's rectangle
  function showing() { if (!logoR) return false; var c = bodyC(); return c.x + c.a > logoR.r + 1 || c.x - c.a < logoR.l - 1 || c.y - c.b < logoR.t - 1 || c.y + c.b > logoR.b + 2; }

  // Flying: from where it is to a place, in one of several ways, always arriving.
  //   arc: one tumble over a high arc · loop: a loop-the-loop on the way · flutter: wobbling like a leaf · bounce: three hops through the air · glide: low and floating
  function flyTo(kind, tx, style, durMul) {
    if (!on) return false;
    var T, z = null;
    if (kind === 'home') T = { x: hx, y: hom.y };
    else { z = zoneOf(kind); if (!z) return false; T = { x: clamp(tx, z.x0, z.x1), y: z.floorY }; }
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null; walk.v = 0;
    if (reduced) { setSpec(z || HOMEZ); walk.x = T.x; setPose(); wake(300); if (kind !== 'home') perch(); return true; }
    var A = { x: Q.x, y: Q.y }, d = Math.hypot(T.x - A.x, T.y - A.y);
    leap = { t: 0, dur: clamp(d / 700, 0.7, 1.5) * (durMul || 1), A: A, T: T, kind: kind, style: style || STYLES[(Math.random() * STYLES.length) | 0], arc: 60 + Math.min(d * 0.15, 130), dir: T.x >= A.x ? 1 : -1, R: 20 + Math.min(d * 0.05, 16) };
    wake(2000); return true;
  }
  function flightAt(L, t, e) {
    var x = L.A.x + (L.T.x - L.A.x) * e, y = L.A.y + (L.T.y - L.A.y) * e, s = Math.sin(Math.PI * t), ang = 0, sqz = 0.2 * s, p;
    if (L.style === 'loop') { p = 2 * Math.PI * t; y -= L.arc * 0.45 * s; x += L.dir * L.R * Math.sin(p); y -= L.R * (1 - Math.cos(p)); ang = L.dir * 2 * Math.PI * t; }
    else if (L.style === 'flutter') { y -= L.arc * 0.6 * s + 12 * Math.sin(7 * Math.PI * t) * s; x += 12 * Math.sin(5 * Math.PI * t) * s; ang = 0.4 * Math.sin(5 * Math.PI * t) * s; sqz = 0.08 * s; }
    else if (L.style === 'bounce') { y -= Math.abs(Math.sin(3 * Math.PI * t)) * L.arc * 0.55; sqz = 0.32 * Math.pow(Math.abs(Math.cos(3 * Math.PI * t)), 10); }
    else if (L.style === 'glide') { y -= L.arc * 0.8 * s; ang = 0.22 * L.dir * Math.sin(2 * Math.PI * t); sqz = 0.05 * s; }
    else { y -= L.arc * 4 * t * (1 - t); ang = L.dir * 2 * Math.PI * e; }
    return { x: x, y: Math.max(y, 2 * B0 + 4), ang: ang, sqz: sqz };
  }
  function stepLeap(dt) {
    var L = leap; if (!L) return false;
    L.t += dt / L.dur; var t = Math.min(L.t, 1), e = t * t * (3 - 2 * t), P = flightAt(L, t, e);
    Q = { x: P.x, y: P.y, nx: 0, ny: -1, th: 0, fx: L.dir, fy: 0 };
    th.x = P.ang; th.v = 0; th.t = 0; sq.s = P.sqz;
    if (L.t >= 1) {
      leap = null; th.x = th.v = 0; th.t = 0; sq.s = 0; walk.x = L.T.x;
      var z = L.kind === 'home' ? HOMEZ : zoneOf(L.kind);
      if (!z) { setSpec({ kind: L.kind, floorY: L.T.y, x0: L.T.x, x1: L.T.x }); setPose(); flee(); return true; }
      setSpec(z); setPose(); impact(950); jiggle(1.0);
      if (L.kind === 'home') { awaySince = 0; emo = ''; } else { setEmo('happy', 1000); perch(); }
    }
    return true;
  }
  // walking along the floor: speed eases in and out with the distance
  function stepWalk(dt) {
    if (leap) { stepLeap(dt); return; }
    if (walk.tgt === null || held) { walk.v *= Math.max(0, 1 - dt * 8); if (Math.abs(walk.v) < 1) walk.v = 0; }
    else {
      var d = walk.tgt - walk.x, dist = Math.abs(d), want = Math.min(88, 10 + dist * 2.6) * (d < 0 ? -1 : 1);
      walk.v += (want - walk.v) * Math.min(1, dt * 5);
      if (dist < 1.5 || (d * walk.v < 0 && dist < 8)) { walk.x = walk.tgt; walk.tgt = null; walk.v = 0; var f = walk.then; walk.then = null; if (f) f(); }
    }
    walk.x = clamp(walk.x + walk.v * dt, spec.x0, spec.x1); walk.ph += Math.abs(walk.v) * dt * 0.115;
    setPose(); tick(th, 0, 150, 16, dt);
  }
  function walkTo(x, then) {
    if (!on || reduced || held || asleep || leap) return false;
    walk.tgt = clamp(x, spec.x0, spec.x1); walk.then = then || null; wake(1200); return true;
  }
  function chooseZone() { return zones.length ? zones[(Math.random() * zones.length) | 0] : null; }
  // out of the house: walking from behind the logo when the stretch touches it, flying when it does not
  function outing(z) {
    if (!on || held || leap || !z || reduced || !atHome()) return false;
    awaySince = performance.now();
    var x = rnd(z.x0 + (z.adj ? 70 : 20), Math.max(z.x1, z.x0 + 71));
    if (z.adj) { setSpec(z); walk.x = hx; setPose(); return walkTo(x, perch); }
    return flyTo(z.kind, x);
  }
  function goHome() {
    clearTimeout(tm.perch); if (atHome()) { if (spec.kind !== 'home') { setSpec(HOMEZ); walk.x = hx; setPose(); } return true; }
    if (reduced) return false;
    if (spec.kind === 'banner' && spec.adj && !leap) return walkTo(hx, function () { setSpec(HOMEZ); walk.x = hx; setPose(); awaySince = 0; });
    return flyTo('home', 0);
  }
  function stroll() { if (!on || reduced || !auto || held || asleep || leap || walk.tgt !== null || performance.now() < cool) return; outing(chooseZone()); }
  function perch() {
    if (!on || reduced) return;
    var away = performance.now() - awaySince;
    later('perch', function () {
      if (!on || held || leap || !auto) return;
      var r = Math.random(), other = null;
      zones.forEach(function (z) { if (z.kind !== spec.kind) other = z; });
      if (away < 40000 && r < 0.4 && !asleep && spec.x1 - spec.x0 > 60) walkTo(rnd(spec.x0 + 30, spec.x1), perch);
      else if (away < 40000 && r < 0.55 && other) flyTo(other.kind, rnd(other.x0 + 20, other.x1));
      else goHome();
    }, Math.max(rnd(4000, 10000), stay - performance.now()));
  }
  // A fright (the rail folded under it, a shake that was too much): pale, worried, and it flies home behind the logo.
  function flee() {
    if (!on) return;
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null; walk.v = 0; var now = performance.now();
    cool = now + 30000;
    if (spec.kind === 'home' && !leap) return;
    setEmo('worried', 1700); redUntil = now + 1900; later('red', function () { wake(900); }, 2000); jiggle(1.4); sq.v += 9;
    if (reduced) { setSpec(HOMEZ); walk.x = hx; setPose(); return; }
    later('flee', function () { if (on && !held) { if (!leap) liftOff(); flyTo('home', 0, 'arc', 0.6); } }, 330);
  }
  // Leaves the anchor where the body is drawn now (springs and all), so a flight starts from what you see.
  function liftOff() {
    var bc = bodyC(); Q = { x: bc.x, y: bc.y + bc.b, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 };
    px.x = px.v = py.x = py.v = 0; jy = vjy = 0; th.x = th.v = 0; walk.x = Q.x;
  }
  // Called by the logo when it is pressed over and over: Dotty comes out (the first time, it also turns itself on).
  function summon(tries) {
    if (!on) set(true);
    if (!on) return false;
    if (asleep) wakeUp();
    if (reduced || leap) return true;
    if (!atHome()) { react('tick'); setEmo('wow', 900); hop(520); return true; }
    place(); var z = chooseZone(); cool = 0; stay = performance.now() + 20000;   // called out, it stays a while
    if (!z) { if ((tries || 0) < 5) later('summon', function () { summon((tries || 0) + 1); }, 600); return false; }   // the page may still be settling: look again
    later('summon', function () { if (on && !outing(z)) return; setEmo('cheer', 1500); wiggleUntil = performance.now() + 1000; }, 260);
    return true;
  }

  // ---------------------------------------------------------------- the pointer
  function setLook(x, y) {
    var now = performance.now(); look = { x: x, y: y }; lookAt = now; lastInput = now;
    if (asleep) wakeUp(); else wake(260);
    later('expire', function () { wake(1200); }, 5100);
  }
  function lookTarget() {
    var now = performance.now();
    if (glance && now < glance.until) return glance;
    if (look && now - lookAt < 5000) return look;
    return null;
  }
  function input() { lastInput = performance.now(); if (asleep) wakeUp(); }
  function wakeUp() { asleep = false; emo = ''; setEmo('yawn', 700); later('wk', function () { if (on && !asleep) setEmo('happy', 900); }, 760); wake(900); }

  // ---------------------------------------------------------------- the frame loop
  function wake(ms) {
    if (!on) return;
    runUntil = Math.max(runUntil, performance.now() + (ms || 300));
    if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function loop(t) {
    raf = 0; if (!on) return;
    var dt = clamp((t - last) / 1000 || 0.016, 0.001, 0.033); last = t;   // the first frame's timestamp can be older than `last`
    var n = dt > 0.0125 ? 3 : 2, busy = false;
    for (var k = 0; k < n; k++) busy = step(dt / n) || busy;
    render();
    if (busy || t < runUntil) raf = requestAnimationFrame(loop);
  }
  function setEmo(n, ms) { emo = n; emoUntil = performance.now() + ms; wake(ms + 60); }
  function blink() { blinkUntil = performance.now() + 150; wake(230); }

  // The pointer's pull on the body: it leans toward it, the top most (shear), a little taller when the pointer is above.
  function lean() {
    var tg = lookTarget(), z = { x: 0, sq: 0, sh: 0, dx: 0, dy: 0, L: 0 };
    if (!tg || asleep || atHome()) return z;   // behind the logo it only waits
    var rc = restC(), f = fr(), dx = tg.x - rc.x, dy = tg.y - rc.y, L = Math.hypot(dx, dy);
    z.dx = dx; z.dy = dy; z.L = L;
    if (L < 6 || reduced) return z;
    var k = Math.min(L / 120, 1), along = dx * f.rx + dy * f.ry, away = -(dx * f.dx + dy * f.dy);   // away > 0: the pointer is on the free side
    z.x = along / L * 5 * k; z.sh = along / L * 4.5 * k;
    z.sq = away > 0 ? -away / L * 0.13 * k : -away / L * 0.07 * k;   // pointer on the free side: taller (squash negative)
    return z;
  }
  // Carried: the feet follow the pointer (keeping where it was grabbed) with a springy lag, it tilts into the movement and swings.
  function stepCarry(dt) {
    var h = held, tx = clamp(h.x - h.gx, 24, Math.max(48, innerWidth - 24)), ty = clamp(h.y - h.gy + B0, 2 * B0 + 4, innerHeight);
    tick(carX, tx, 520, 26, dt); tick(carY, ty, 520, 26, dt); cvx = carX.v; cvy = carY.v;
    Q = { x: carX.x, y: carY.x, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 };
    tick(th, clamp(cvx * 0.0011, -0.5, 0.5), 110, 8, dt); walk.v = 0;
  }
  function impact(v) {
    if (reduced) return;
    sq.v += v * 0.012; jm[0].v += v * 0.055; jm[1].v += v * 0.03; jm[2].v += v * 0.02; armY[0].v += v * 0.02; armY[1].v += v * 0.02;
  }
  function jiggle(f) { if (reduced) return; sq.v += 7 * f; jm[0].v += 22 * f; jm[1].v += 26 * f; jm[2].v += 30 * f; armY[0].v -= 90 * f; armY[1].v -= 90 * f; wake(1400); }
  function moodArm(m) { return m === 'cheer' ? -10 : m === 'wow' ? -7 : m === 'happy' ? -3 : m === 'sleep' ? 3 : m === 'worried' ? 1 : 0; }

  function step(dt) {
    var now = performance.now(), mood, z, busy = false, i;
    if (held && held.free) stepCarry(dt);
    else { cvx = cvy = 0; if (!reduced) stepWalk(dt); else { walk.tgt = null; walk.v = 0; th.x = th.v = 0; setPose(); } }
    mood = curMood(now); z = lean();
    if (reduced) { for (i = 0; i < 3; i++) jm[i].x = jm[i].v = 0; px.x = px.v = py.x = py.v = sq.x = sq.v = sh.x = sh.v = 0; jy = vjy = 0; }
    else {
      var tx, ty, k, c;
      if (held && held.free) { tx = 0; ty = 0; k = 300; c = 18; }   // carried: the whole body moves with the pointer, no tether
      else { tx = z.x; ty = 0; var far = Math.hypot(px.x, py.x) > 28; k = far ? 190 : 170; c = far ? 8 : 15; }
      tick(px, tx, k, c, dt); tick(py, ty, k, c, dt);
      if (py.x > 0 && py.x < 30 && py.v > 0 && !held && !(jy > 0 || vjy > 0)) { if (py.v > 60) impact(py.v * 0.6); py.x = 0; py.v = 0; }   // landing from above; a body pulled below the floor springs back instead
      var vx = px.v + cvx, vyt = py.v + cvy - vjy, stretch = clamp(Math.abs(vyt) / 1600, 0, 0.28);
      var gait = Math.min(1, Math.abs(walk.v) / 88), lv = (Q.fx * fr().rx + Q.fy * fr().ry) * walk.v;   // lv: walking speed along the body's own axis
      tick(sq, z.sq + (asleep ? 0.12 : 0) + gait * 0.15 * Math.sin(walk.ph * 2), 330, 11, dt);
      tick(sh, z.sh - clamp(vx * 0.012, -6, 6) - clamp(lv * 0.035, -3.5, 3.5), 300, 14, dt);
      sq.s = stretch;
      var JK = [380, 620, 900], JC = [5, 6, 7];
      for (i = 0; i < 3; i++) tick(jm[i], 0, JK[i], JC[i], dt);
      if (jy > 0 || vjy > 0) {
        vjy -= G * dt; jy += vjy * dt;
        if (jy <= 0) { jy = 0; if (vjy < -80) impact(-vjy); vjy = 0; }
      }
    }
    // arms: lag behind the body, rise when it is glad, wave when it wiggles
    var base = moodArm(mood), wig = now < wiggleUntil ? Math.sin(now / 60) * 4 : 0, arm = reduced ? 0 : 1;
    for (i = 0; i < 2; i++) {
      tick(armY[i], arm * (base + (i ? -wig : wig) + clamp((py.v + cvy - vjy) * 0.012, -6, 6) + Math.min(1, Math.abs(walk.v) / 88) * 3.2 * Math.sin(walk.ph + (i ? Math.PI : 0))), 260, 9, dt);
      tick(armX[i], arm * ((i ? 1 : -1) * (mood === 'cheer' ? 1.5 : 0) - (px.v + cvx) * 0.006), 240, 12, dt);
    }
    // the drop on its head lags behind the body and bounces back
    tick(crY, arm * clamp(-(py.v + cvy - vjy) * 0.014, -7, 7), 190, 7, dt);
    tick(crX, arm * (-clamp((px.v + cvx) * 0.01, -3, 3) - sh.x * 0.3), 170, 8, dt);
    // the mass: droplets that are away are not in the body
    tick(ms, 1 - 0.06 * sats.length, 220, 16, dt);
    stepSats(dt);
    col = mix(col, redUntil > now ? mix(target(), [236, 242, 240], 0.45) : target(), Math.min(1, dt * 7));
    var all = [px, py, sq, sh, jm[0], jm[1], jm[2], armY[0], armY[1], armX[0], armX[1], ms, th, crX, crY];
    busy = held || jy > 0 || vjy > 0 || sats.length > 0 || walk.tgt !== null || walk.v !== 0;
    for (i = 0; i < all.length && !busy; i++) if (Math.abs(all[i].x - (all[i].t || 0)) > 0.04 || Math.abs(all[i].v) > 0.5) busy = true;
    if (!busy) { var dc = redUntil > now ? mix(target(), [236, 242, 240], 0.45) : target(); if (Math.abs(dc[0] - col[0]) + Math.abs(dc[1] - col[1]) + Math.abs(dc[2] - col[2]) > 3) busy = true; }
    return busy;
  }

  // ---------------------------------------------------------------- droplets (the splash)
  function splash(n, o) {
    o = o || {}; if (reduced || held || sats.length || atHome() || leap) return; n = n || 6;
    var c = bodyC(), h0 = rnd(0, 360);
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4 + rnd(-0.15, 0.15), v = rnd(o.v0 || 420, o.v1 || 760);
      sats.push({ x: c.x, y: c.y - 4, vx: Math.cos(a) * v * 0.7, vy: Math.sin(a) * v, r: rnd(3.2, 5.2), col: o.party ? hsl(h0 + i * (360 / n), 0.78, 0.6) : null, age: 0 });
    }
    sq.v += 8; jm[0].v += 40; wake(3000);
  }
  function stepSats(dt) {
    var c = bodyC(), a = A0 * ms.x;
    for (var i = sats.length - 1; i >= 0; i--) {
      var s = sats[i]; s.age += dt;
      s.vy += G * dt * 0.8;
      if (s.age > 0.55) { var f = Math.min(1, (s.age - 0.55) * 1.6); s.vx += (c.x - s.x) * 22 * f * dt; s.vy += (c.y - s.y) * 22 * f * dt; s.vx *= 1 - 2.4 * f * dt; s.vy *= 1 - 1.6 * f * dt; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y > floorY - s.r) { s.y = floorY - s.r; if (s.vy > 0) s.vy *= -0.4; s.vx *= 0.9; }
      if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx) * 0.5; } if (s.x > innerWidth - s.r) { s.x = innerWidth - s.r; s.vx = -Math.abs(s.vx) * 0.5; }
      if (s.age > 0.55 && Math.hypot(s.x - c.x, s.y - c.y) < a * 0.75) { sats.splice(i, 1); sq.v += 4; jm[0].v += 14; jm[1].v += 10; }
      else if (s.age > 7) sats.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------- behaviour
  function hop(v) {
    if (reduced || held || jy > 0 || vjy > 0 || asleep) return;
    sq.x = Math.max(sq.x, 0.5); wake(900);
    later('hop', function () { if (!on) return; jy = 0.01; vjy = v || 440; sq.v = -9; wake(1500); }, 95);
  }
  function glanceAround() { var c = bodyC(), a = rnd(-2.6, -0.4); glance = { x: c.x + Math.cos(a) * 220, y: c.y + Math.sin(a) * 140 + 70, until: performance.now() + 1500 }; wake(1600); }
  function schedule() { clearTimeout(tm.idle); if (on) tm.idle = setTimeout(act, rnd(2200, 6500)); }
  function act() {
    tm.idle = 0; if (!on) return; schedule();
    if (document.hidden || held || asleep || sats.length) return;
    var idle = performance.now() - lastInput;
    if (idle > 70000) { if (!atHome()) { goHome(); return; } return; }   // a long silence: it goes home and stays behind the logo
    if (walk.tgt !== null) return;
    if (atHome()) { if (auto && !reduced && !asleep && performance.now() > cool && Math.random() < 0.12) outing(chooseZone()); return; }   // behind the logo there is nothing to show
    var r = Math.random();
    if (performance.now() - lookAt < 5000 || hover) { if (r < 0.5) blink(); return; }   // it is watching the pointer: no wandering looks or antics
    if (r < 0.38) blink();
    else if (r < 0.54) glanceAround();
    else if (r < 0.64) hop(rnd(380, 470));
    else if (r < 0.74) { wiggleUntil = performance.now() + 1100; setEmo('happy', 1200); }
    else if (r < 0.82) setEmo('yawn', 1000);
    else if (r < 0.9) { setEmo('wink', 700); }
    else { sq.v -= 5; jm[0].v += 18; wake(900); }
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
  function react(kind, info) {
    if (!on || held || atHome()) return;
    var now = performance.now(); if (kind !== 'bad' && now - lastReact < 1200) return;
    lastReact = now;
    if (asleep) { asleep = false; emo = ''; }
    if (info && info.rect) lookAtRect(info.rect, info.frame);
    if (kind === 'bad') { setEmo('worried', 2200); redUntil = now + 2200; later('red', function () { wake(900); }, 2300); jiggle(0.8); if (!reduced) sq.v += 6; }
    else if (kind === 'done') { setEmo('cheer', 1600); wiggleUntil = now + 900; if (!reduced && now - lastBig > 8000 && !sats.length) { lastBig = now; splash(5, { party: true, v0: 300, v1: 560 }); } else hop(520); }
    else if (kind === 'good') { setEmo('cheer', 1100); hop(480); }
    else if (kind === 'tick') { setEmo('happy', 700); hop(340); }
    else if (kind === 'app') { setEmo('wow', 900); jiggle(0.5); }
  }
  function onToast(el, fr) {
    var txt = (el.textContent || '').trim().slice(0, 240); if (!txt) return;
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
    var now = performance.now(); if (seenText[txt] && now - seenText[txt] < 3500) return;
    seenText[txt] = now;
    var cls = String(el.className || '') + ' ' + (el.getAttribute('role') || ''), bad = /\b(err|error|fail|warn|danger|alert)/i.test(cls) || BAD.test(txt);
    var kind = bad ? 'bad' : DONE.test(txt) ? 'done' : GOOD.test(txt) ? 'good' : '';
    if (kind) react(kind, { rect: r, frame: fr }); else lookAtRect(r, fr);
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
    function tk(e) {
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
      lookAtRect(t.getBoundingClientRect(), fr); input();
    }
    doc.addEventListener('click', tk, { passive: true, capture: true }); doc.addEventListener('keydown', key, { passive: true, capture: true });
    listeners.push([doc, 'click', tk, { passive: true, capture: true }], [doc, 'keydown', key, { passive: true, capture: true }]);
  }
  function attach(doc, fr) {
    if (doc.__dotty) return; doc.__dotty = 1; docs.push(doc);
    function mv(e) { var r = fr.getBoundingClientRect(); setLook(e.clientX + r.left, e.clientY + r.top); }
    function dn() { input(); }
    watch(doc, fr);
    doc.addEventListener('pointermove', mv, { passive: true }); doc.addEventListener('pointerdown', dn, { passive: true, capture: true });
    listeners.push([doc, 'pointermove', mv, { passive: true }], [doc, 'pointerdown', dn, { passive: true, capture: true }]);
  }
  function frames() {
    var fs = document.querySelectorAll('.app-view iframe');
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i], r = f.getBoundingClientRect();
      if (r.width < 100 || r.height < 100 || (f.checkVisibility && !f.checkVisibility())) continue;
      try { var d = f.contentDocument; if (d && d.documentElement) attach(d, f); } catch (e) {}
    }
  }

  // ---------------------------------------------------------------- mood and the face
  function curMood(now) {
    if (held) return held.rev >= 5 || held.path > 1800 ? 'dizzy' : 'wow';
    if (emo && now < emoUntil) return emo;
    if (asleep) return 'sleep';
    if (hover && !reduced) return 'love';
    var z = lean(); if (z.L && z.L < 150 && now - lookAt < 1800) return 'wide';
    return 'n';
  }
  function bodyC() {
    var m = ms.x, sy = clamp(1 - 0.34 * (sq.x - (sq.s || 0)), 0.5, 1.55), b = B0 * sy * m;
    var f = fr(), o = -jy + py.x - b;
    return { x: Q.x + f.rx * px.x + f.dx * o, y: Q.y + f.ry * px.x + f.dy * o, a: A0 * m * clamp(1 / Math.sqrt(sy), 0.8, 1.35), b: b };
  }

  // distance fields -------------------------------------------------
  function sdBox(x, y, a, b) { var qx = Math.abs(x) - a, qy = Math.abs(y) - b; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0); }
  function smin(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
  var B = null;   // the shapes of this frame
  function F(x, y) {
    var wx = x, wy = y, ux = x - B.cx, uy = y - B.cy;
    x = B.cx + ux * B.rx + uy * B.ry; y = B.cy + ux * B.dx + uy * B.dy;   // into the body's own frame
    var t = clamp((B.cy - y) / B.b, -1, 1), dx = x - B.sh * t - B.cx, dy = y - B.cy;
    var qx = Math.abs(dx) - B.a + B.rc, qy = Math.abs(dy) - B.b + B.rc;
    var d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - B.rc;
    var th_ = Math.atan2(dy / B.b, dx / B.a);
    d -= B.m0 * Math.cos(2 * th_ + 0.6) + B.m1 * Math.cos(3 * th_ + 1.9) + B.m2 * Math.cos(4 * th_ + 0.3);
    if (B.nh > 0.3) d = Math.max(d, -sdBox(x - B.cx, y - (B.cy + B.b), B.nw, B.nh));
    var i, a;
    d = smin(d, Math.hypot(x - B.cr.x, y - B.cr.y) - B.cr.r, 5.5);
    for (i = 0; i < 2; i++) { a = B.arm[i]; d = smin(d, Math.hypot(x - a.x, y - a.y) - a.r, 5); }
    if (B.sb > 0.02) {
      var ox = wx - B.ax, oy = wy - B.ay, u = ox * B.rx + oy * B.ry, w = ox * B.dx + oy * B.dy;
      var bx = u / B.bw, by = (w + 5 * B.m) / (6 * B.m * B.sb + 0.1);
      d = smin(d, (Math.hypot(bx, by) - 1) * Math.min(B.bw, 6 * B.m * B.sb + 0.1), 6);
      var sx0 = B.ax + B.nx * 8 * B.m, sy0 = B.ay + B.ny * 8 * B.m, ex = (B.cx + B.dx * B.b * 0.4) - sx0, ey = (B.cy + B.dy * B.b * 0.4) - sy0, h = clamp(((wx - sx0) * ex + (wy - sy0) * ey) / (ex * ex + ey * ey + 1e-6), 0, 1);
      var rn = B.rn * (1 - 0.45 * h);
      d = smin(d, Math.hypot(wx - sx0 - ex * h, wy - sy0 - ey * h) - rn, 8);
    }
    for (i = 0; i < sats.length; i++) { var s = sats[i]; d = smin(d, Math.hypot(wx - s.x, wy - s.y) - s.r, 7); }
    return d;
  }
  function satNear(x, y) {
    for (var i = 0; i < sats.length; i++) { var s = sats[i]; if (s.col && Math.hypot(x - s.x, y - s.y) < s.r + 1.5) return s.col; }
    return null;
  }

  // the face, one cell = CELL px ------------------------------------
  function behind(wx, wy) { return !!logoR && wx > logoR.l && wx < logoR.r && wy > logoR.t && wy < logoR.b; }   // inside the logo's rectangle: Dotty is behind it
  function put(gi, gj, c) { var i = gi - gi0, j = gj - gj0; if (i >= 0 && i < cw && j >= 0 && j < ch && !behind((gi + 0.5) * CELL, (gj + 0.5) * CELL)) u32[j * cw + i] = c; }
  function rect(gi, gj, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) put(gi + i, gj + j, c); }
  function face(mood, now) {
    var m = B.m; if (m < 0.55) return;
    var ink = pack(INK), wh = pack([255, 255, 255]), pink = pack([255, 92, 140]);
    var z = lean(), lx = 0, ly = 0;
    if (z.L > 6 && mood !== 'sleep') { lx = Math.abs(z.dx / z.L) > 0.3 ? (z.dx > 0 ? 1 : -1) : 0; ly = Math.abs(z.dy / z.L) > 0.4 ? (z.dy > 0 ? 1 : -1) : 0; }
    else if (Math.abs(walk.v) > 10 && mood !== 'sleep') { var sg = walk.v > 0 ? 1 : -1; lx = Math.abs(Q.fx) > 0.5 ? (Q.fx * sg > 0 ? 1 : -1) : 0; ly = Math.abs(Q.fy) > 0.5 ? (Q.fy * sg > 0 ? 1 : -1) : 0; }
    if (mood === 'worried' || mood === 'ouch') { lx = 0; ly = 0; }
    var fx = Math.round((B.cx + B.sh * 0.45) / CELL + lx * 1.1), fy = Math.round((B.cy - B.b * 0.30) / CELL + ly * 0.9), sp_ = B.a > 16 ? 2 : 1;
    var blink_ = now < blinkUntil && (mood === 'n' || mood === 'wide' || mood === 'happy'), ey = fy - 1;
    for (var s = -1; s <= 1; s += 2) {
      var ex = s < 0 ? fx - sp_ - 2 : fx + sp_;                     // left eye cols fx-sp-2..fx-sp-1, right fx+sp..fx+sp+1
      var inner = s < 0 ? 1 : 0, outer = 1 - inner;
      if (blink_) rect(ex, ey + 1, 2, 1, ink);
      else if (mood === 'sleep' || (mood === 'yawn')) rect(ex - 1 + (s < 0 ? 0 : 0), ey + 1, 3, 1, ink);
      else if (mood === 'happy' || mood === 'cheer' || (mood === 'wink' && s > 0)) { put(ex - 1, ey + 1, ink); put(ex, ey, ink); put(ex + 1, ey, ink); put(ex + 2, ey + 1, ink); }
      else if (mood === 'ouch') { put(ex + outer, ey, ink); put(ex + inner, ey + 1, ink); put(ex + outer, ey + 2, ink); put(ex + inner, ey, ink); put(ex + inner, ey + 2, ink); }
      else if (mood === 'love') { put(ex - 1, ey, pink); put(ex + 1, ey, pink); rect(ex - 1, ey + 1, 3, 1, pink); put(ex, ey + 2, pink); }
      else if (mood === 'dizzy') { put(ex - 1, ey, ink); put(ex + 1, ey, ink); put(ex, ey + 1, ink); put(ex - 1, ey + 2, ink); put(ex + 1, ey + 2, ink); }
      else {
        var h = (mood === 'wow' || mood === 'wide') ? 4 : 3, y0 = h === 4 ? ey - 1 : ey;
        rect(ex, y0, 2, h, ink); put(ex, y0, wh);
        if (mood === 'worried') { put(ex + (s < 0 ? 1 : 0), ey - 2, ink); put(ex + (s < 0 ? 0 : 1), ey - 1, ink); }
      }
    }
    if (B.b < 8) return;
    var my = ey + 4;
    if (mood === 'happy') { put(fx - 2, my, ink); rect(fx - 1, my + 1, 2, 1, ink); put(fx + 1, my, ink); }
    else if (mood === 'cheer' || mood === 'wink') { rect(fx - 2, my, 4, 2, ink); rect(fx - 1, my + 1, 2, 1, pink); }
    else if (mood === 'wow') rect(fx - 1, my, 2, 2, ink);
    else if (mood === 'ouch') { rect(fx - 1, my + 1, 2, 1, ink); }
    else if (mood === 'yawn') rect(fx - 1, my - 1, 2, 3, ink);
    else if (mood === 'worried') { put(fx - 2, my + 1, ink); rect(fx - 1, my, 2, 1, ink); put(fx + 1, my + 1, ink); }
    else if (mood === 'dizzy') { put(fx - 2, my, ink); put(fx - 1, my + 1, ink); put(fx, my, ink); put(fx + 1, my + 1, ink); }
    else if (mood === 'love') { put(fx - 2, my, ink); rect(fx - 1, my + 1, 2, 1, ink); put(fx + 1, my, ink); }
    // marks beside the head
    var mx = Math.max(B.a, B.b), bx = Math.round((B.cx + mx * 0.85) / CELL), by = Math.round((B.cy - mx + 2) / CELL);
    if (mood === 'wow') { var c1 = pack([250, 170, 20]); rect(bx, by - 3, 1, 3, c1); put(bx, by + 1, c1); }
    if (mood === 'worried') {
      var c2 = pack([238, 70, 52]); rect(bx, by - 3, 1, 3, c2); put(bx, by + 1, c2);
      var sc = pack([120, 190, 255]); rect(Math.round((B.cx - mx * 0.95) / CELL), Math.round((B.cy - mx * 0.5) / CELL), 1, 2, sc); put(Math.round((B.cx - mx * 0.95) / CELL), Math.round((B.cy - mx * 0.5) / CELL) + 2, sc);
    }
    if (mood === 'sleep') {
      var zc = pack(mix(col, [255, 255, 255], 0.2));
      rect(bx, by - 1, 3, 1, zc); put(bx + 1, by, zc); rect(bx, by + 1, 3, 1, zc);
      rect(bx + 3, by - 5, 2, 1, zc); put(bx + 4, by - 4, zc); rect(bx + 3, by - 3, 2, 1, zc);
    }
  }

  // ---------------------------------------------------------------- draw
  function render() {
    if (!cv) return;
    var now = performance.now(), mood = curMood(now), m = ms.x;
    var sqe = sq.x - (sq.s || 0), sy = clamp(1 - 0.34 * sqe, 0.5, 1.55), sx = clamp(1 / Math.sqrt(sy), 0.8, 1.35);
    var a = A0 * sx * m, b = B0 * sy * m, f_ = fr(), o_ = -jy + py.x - b, cxw = Q.x + f_.rx * px.x + f_.dx * o_, cyw = Q.y + f_.ry * px.x + f_.dy * o_, rc = Math.max(1.5, Math.min(a, b) * 0.58);
    var dist = Math.hypot(px.x, py.x), sb = clamp((dist - 5) / 30, 0, 1);
    var armR = 3.4 * m, shr = sh.x;
    B = { cx: cxw, cy: cyw, a: a, b: b, rc: rc, sh: shr, rx: f_.rx, ry: f_.ry, dx: f_.dx, dy: f_.dy, ax: Q.x, ay: Q.y, nx: Q.nx, ny: Q.ny, m0: jm[0].x * m, m1: jm[1].x * m, m2: jm[2].x * m, m: m,
          nw: 2.6 * m, nh: 2.1 * m * clamp((sy - 0.72) / 0.28, 0, 1), sb: sb, bw: Math.max(1, A0 * 0.95 * m * sb), rn: Math.max(0.5, a * 0.6 * (1 - clamp(dist / 320, 0, 0.7)) * sb),
          cr: { x: cxw + 2.6 * m + crX.x, y: cyw - b + 0.5 * m - crY.x, r: 3.4 * m }, arm: [{ x: cxw - a - 1.1 + armX[0].x, y: cyw + 1.5 + armY[0].x, r: armR }, { x: cxw + a + 1.1 + armX[1].x, y: cyw + 1.5 + armY[1].x, r: armR }] };
    // extent of everything painted
    var R = Math.max(a, b) + 20, x0 = Math.min(cxw - R, Q.x - 24), x1 = Math.max(cxw + R, Q.x + 24), y0 = Math.min(cyw - R - 6, Q.y - 24), y1 = Math.max(cyw + R, Q.y + 10), i;
    for (i = 0; i < sats.length; i++) { x0 = Math.min(x0, sats[i].x - sats[i].r - 8); x1 = Math.max(x1, sats[i].x + sats[i].r + 8); y0 = Math.min(y0, sats[i].y - sats[i].r - 8); }
    gi0 = Math.floor(x0 / CELL); gj0 = Math.floor(y0 / CELL);
    var W = Math.ceil((x1 - gi0 * CELL) / CELL), H = Math.ceil((y1 - gj0 * CELL) / CELL);
    if (W !== cw || H !== ch || !img) { cw = W; ch = H; cv.width = W; cv.height = H; img = cx.createImageData(W, H); u32 = new Uint32Array(img.data.buffer); cv.style.width = W * CELL + 'px'; cv.style.height = H * CELL + 'px'; }
    else u32.fill(0);
    cv.style.transform = 'translate(' + gi0 * CELL + 'px,' + gj0 * CELL + 'px)';
    var cBase = pack(col), cLight = pack(mix(col, [255, 255, 255], 0.3)), cDark = pack(mix(col, [0, 0, 0], 0.2)), e = CELL * 0.8, j;
    // shadow on the floor
    var shown = held || sats.length || leap || showing();   // all behind the logo: nothing to paint
    var sw = A0 * m * 0.95 * (1 - clamp(jy / 80, 0, 0.7)), sc = pack([0, 0, 0], 40), scx = Q.x + px.x * 0.6, onFloor = !leap && shown && !(held && held.free);
    for (j = 0; onFloor && j < H; j++) {
      var wy = (gj0 + j + 0.5) * CELL; if (wy < floorY - 0.5 || wy > floorY + CELL * 1.6) continue;
      var half = sw * Math.sqrt(Math.max(0, 1 - Math.pow((wy - floorY) / (CELL * 1.6), 2)));
      for (i = 0; i < W; i++) { var wx0 = (gi0 + i + 0.5) * CELL; if (Math.abs(wx0 - scx) < half && !(logoR && wx0 > logoR.l && wx0 < logoR.r)) u32[j * W + i] = sc; }
    }
    for (j = 0; shown && j < H; j++) {
      var wy2 = (gj0 + j + 0.5) * CELL;
      for (i = 0; i < W; i++) {
        var wx = (gi0 + i + 0.5) * CELL, f = behind(wx, wy2) ? 1 : F(wx, wy2); if (f >= 0) continue;
        var depth = -f, c = cBase;
        if (depth < CELL * 1.7) {
          var nx = F(wx + e, wy2) - F(wx - e, wy2), ny = F(wx, wy2 + e) - F(wx, wy2 - e), L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
          var lt = -(nx * 0.55 + ny * 0.83), dk = nx * 0.35 + ny * 0.94;
          if (depth < CELL * 1.2 && lt > 0.62) c = cLight; else if (dk > 0.6) c = cDark;
        }
        var ux2 = wx - B.cx, uy2 = wy2 - B.cy; if (uy2 * B.dy + ux2 * B.dx > B.b - CELL * 1.2 && Math.abs(ux2 * B.rx + uy2 * B.ry) < B.a + 2 && c === cBase) c = cDark;
        if (sats.length) { var sc2 = satNear(wx, wy2); if (sc2) c = pack(sc2); }
        u32[j * W + i] = c;
      }
    }
    if (shown) face(mood, now);
    cx.putImageData(img, 0, 0);
    if (hit) { hit.style.display = held || (!leap && showing()) ? 'block' : 'none'; var hw = Math.round(2 * (Math.abs(f_.rx) * a + Math.abs(f_.dx) * b) + 10), hh = Math.round(2 * (Math.abs(f_.ry) * a + Math.abs(f_.dy) * b) + 6); hit.style.width = hw + 'px'; hit.style.height = hh + 'px'; hit.style.transform = 'translate(' + Math.round(cxw - hw / 2) + 'px,' + Math.round(cyw - hh / 2 + 2) + 'px)'; }
  }

  // ---------------------------------------------------------------- pointer on Dotty
  function mkHit() {
    var el = document.createElement('div'); el.className = 'dotty-hit'; el.setAttribute('aria-hidden', 'true'); el.setAttribute('data-dotty', '1');
    document.body.appendChild(el); hit = el;
    el.addEventListener('pointerdown', down);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); menu(e.clientX, e.clientY); });
    el.addEventListener('pointerenter', function () { hover = true; later('love', function () { if (on && hover && !held && !asleep) setEmo('love', 2600); }, 1200); wake(300); });
    el.addEventListener('pointerleave', function () { hover = false; clearTimeout(tm.love); wake(300); });
  }
  function down(e) {
    if (e.button) return; e.preventDefault(); input(); if (leap) return;
    try { hit.setPointerCapture(e.pointerId); } catch (x) {}
    var now = performance.now(); held = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, pt: now, vx: 0, vy: 0, moved: false, path: 0, rev: 0, scared: false };
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null; base = { kind: atHome() ? 'home' : spec.kind, x: walk.x };   // its place: where it flies back to
    hit.addEventListener('pointermove', moveH); hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up);
    wake(600);
  }
  function moveH(e) {
    if (!held) return; var now = performance.now(), dt = Math.max(0.008, (now - held.pt) / 1000);
    held.vx = held.vx * 0.6 + (e.clientX - held.px) / dt * 0.4; held.vy = held.vy * 0.6 + (e.clientY - held.py) / dt * 0.4;
    held.px = e.clientX; held.py = e.clientY; held.pt = now; held.x = e.clientX; held.y = e.clientY;
    if (!held.moved && Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 5) {
      held.moved = true; clearTimeout(tm.flee); liftOff(); var bc = bodyC();
      held.gx = held.sx - bc.x; held.gy = held.sy - bc.y; held.free = true;   // where on the body it was grabbed
      carX.x = Q.x; carX.v = 0; carY.x = Q.y; carY.v = 0; setEmo('wow', 400);
    }
    lastInput = now; wake(300);
    if (held.lx !== undefined) {   // how much it is being shaken: the way travelled and the turns the pointer makes
      var ddx = e.clientX - held.lx, ddy = e.clientY - held.ly; held.path += Math.hypot(ddx, ddy);
      if (Math.abs(ddx) > 7) { var sgx = ddx > 0 ? 1 : -1; if (held.sgx && sgx !== held.sgx) held.rev++; held.sgx = sgx; }
      if (Math.abs(ddy) > 7) { var sgy = ddy > 0 ? 1 : -1; if (held.sgy && sgy !== held.sgy) held.rev++; held.sgy = sgy; }
    }
    held.lx = e.clientX; held.ly = e.clientY;
    if (!held.scared && (held.path > TOO_MUCH || held.rev >= 10)) { held.scared = true; scare(); }
  }
  function release(h) { try { hit.releasePointerCapture(h.id); } catch (x) {} hit.removeEventListener('pointermove', moveH); hit.removeEventListener('pointerup', up); hit.removeEventListener('pointercancel', up); }
  // Shaken too much: it breaks free, goes pale, and flies home behind the logo; it stays in for a while.
  function scare() {
    var h = held; if (h) { held = null; release(h); }
    var now = performance.now(); grabs = []; cool = now + 30000;
    setEmo('worried', 2000); redUntil = now + 2200; later('red', function () { wake(900); }, 2300); jiggle(1.6); sq.v += 9;
    if (reduced) { setSpec(HOMEZ); walk.x = hx; setPose(); return; }
    liftOff(); flyTo('home', 0, STYLES[(Math.random() * 3) | 0], 0.6);
  }
  // Let go away from its place: it wants to go back, and flies, a different way each time.
  function flyBack() {
    liftOff(); var k = base && (base.kind === 'home' || zoneOf(base.kind)) ? base.kind : 'home';
    setEmo('wow', 600); later('glad', function () { if (on && !held) setEmo('happy', 900); }, 1500);
    flyTo(k, base ? base.x : hx);
  }
  function up(e) {
    if (!held) return; var h = held; held = null; release(h);
    var now = performance.now();
    if (!h.moved) {
      if (now - lastPoke < 380) { lastPoke = 0; splash(7, { party: true, v0: 480, v1: 860 }); setEmo('wow', 800); }
      else { lastPoke = now; setEmo('ouch', 460); jiggle(1.2); if (!reduced) { vjy = 300; jy = 0.01; } }
      pokes = now - pokeAt < 2500 ? pokes + 1 : 1; pokeAt = now;
      if (pokes >= 5) { pokes = 0; setEmo('dizzy', 1500); }
    } else {
      grabs = grabs.filter(function (t) { return now - t < 15000; }); grabs.push(now);
      if (grabs.length >= 4) { scare(); wake(2500); return; }   // pulled about again and again
      if (!reduced) flyBack();
      else { walk.x = base ? base.x : hx; setPose(); th.x = th.v = 0; cvx = cvy = 0; setEmo('wow', 500); }
    }
    wake(2500);
  }
  function menu(x, y) {
    if (typeof ctxOpen !== 'function') return;
    ctxOpen([
      { hd: 'Dotty' },
      { label: 'Splash', act: function () { splash(7, { party: true, v0: 480, v1: 860 }); } },
      { label: 'Hop', act: function () { hop(500); } },
      { label: 'Go home', act: function () { cool = performance.now() + 20000; goHome(); } },
      { label: 'Next colour (' + PALN[(palIdx + 1) % PAL.length] + ')', act: nextColour },
      { label: 'Colour from the page', check: !lock, act: themeColour },
      { sep: true },
      { label: 'Hide Dotty', act: function () { set(false); } }
    ], x, y);
  }
  function nextColour() { palIdx = (palIdx + 1) % PAL.length; lock = palIdx > 0; try { localStorage.setItem(KEYC, String(palIdx)); } catch (e) {} wake(1500); }
  function themeColour() { palIdx = 0; lock = false; try { localStorage.setItem(KEYC, '0'); } catch (e) {} wake(1500); }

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
    var sv = null; try { sv = localStorage.getItem(KEYC); } catch (e) {}
    palIdx = sv === null ? 1 : (parseInt(sv, 10) || 0); lock = palIdx > 0 && !!PAL[palIdx]; col = target().slice();
    cv = document.createElement('canvas'); cv.className = 'dotty-cv'; cv.setAttribute('aria-hidden', 'true'); cv.setAttribute('data-dotty', '1');
    document.body.appendChild(cv); document.body.classList.add('dotty-on'); cx = cv.getContext('2d'); img = null; cw = ch = 0; mkHit();
    px = sp(); py = sp(); sq = sp(); sh = sp(); jm = [sp(), sp(), sp()]; armY = [sp(), sp()]; armX = [sp(), sp()]; ms = sp(); ms.x = reduced ? 1 : 0.05;
    jy = vjy = 0; sats = []; held = null; hover = false; asleep = false; walk = { x: 38, tgt: null, v: 0, ph: 0, then: null }; th = sp(); awaySince = 0; leap = null; base = null; grabs = []; cool = 0; zones = []; crX = sp(); crY = sp(); PLACED = false; place(true); emo = ''; look = null; glance = null; lastInput = performance.now();
    addL(window, 'pointermove', function (e) { setLook(e.clientX, e.clientY); }, { passive: true });
    addL(window, 'pointerdown', function () { input(); }, { passive: true, capture: true });
    addL(window, 'keydown', function () { input(); }, { passive: true });
    addL(window, 'resize', function () { place(); wake(500); });
    addL(document, 'visibilitychange', function () { if (!document.hidden) wake(400); });
    try { mo = new MutationObserver(function () { readHome(); wake(300); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-skin'] }); } catch (e) {}
    try { mo2 = new MutationObserver(function () { later('rail', function () { if (on) place(); }, 300); }); mo2.observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    tm.sup = setInterval(function () { if (!on || document.hidden) return; var o = hx + floorY + zones.length * 1e4; place(); frames(); if (o !== hx + floorY + zones.length * 1e4) wake(300); }, 1500);
    frames(); wake(2200); schedule();
  }
  function stop() {
    on = false; cancelAnimationFrame(raf); raf = 0;
    for (var k in tm) { clearTimeout(tm[k]); clearInterval(tm[k]); } tm = {};
    listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} }); listeners = [];
    docs.forEach(function (doc) { try { delete doc.__dotty; } catch (e) {} }); docs = [];
    if (mo) { mo.disconnect(); mo = null; } if (mo2) { mo2.disconnect(); mo2 = null; }
    watchers.forEach(function (o) { try { o.disconnect(); } catch (e) {} }); watchers = [];
    if (hit) { hit.remove(); hit = null; } if (cv) { cv.remove(); cv = null; }
    document.body.classList.remove('dotty-on'); sats = []; held = null; hover = false; img = null;
    try { if (typeof ctxClose === 'function') ctxClose(); } catch (e) {}
  }
  function state() {
    var c = bodyC(), now = performance.now(), z = lean();
    return { on: on, running: !!raf, x: c.x, y: c.y, a: c.a, b: c.b, home: { x: hx, y: hom.y }, off: Math.hypot(px.x, py.x), jy: jy, sats: sats.length, asleep: asleep, held: !!held,
             hits: hit ? 1 : 0, glancing: !!(glance && now < glance.until), emo: emo && now < emoUntil ? emo : '', mood: on ? curMood(now) : '', lean: { x: px.x, sh: sh.x },
             look: { x: z.dx, y: z.dy }, walking: walk.tgt !== null || Math.abs(walk.v) > 1, leaping: !!leap, style: leap ? leap.style : null, moving: false, kind: spec.kind, zones: zones, atHome: on ? atHome() : true, shown: on ? !!(held || sats.length || leap || showing()) : false, logo: logoR, spec: spec, theta: th.x, anchor: { x: Q.x, y: Q.y }, away: on ? !atHome() : false, col: col.slice(0, 3).map(Math.round), sq: sq.x, mass: ms.x };
  }
  function init() {
    try { if (localStorage.getItem(KEY) === '1') setTimeout(function () { set(true, true); }, 900); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return {
    set: set, isOn: function () { return on; }, summon: summon, state: state, react: react, burst: function () { splash(7, { party: true, v0: 480, v1: 860 }); },
    _t: { springs: function () { return { px: px, py: py, sq: sq, sh: sh, j0: jm[0], j1: jm[1], j2: jm[2], a0: armY[0], a1: armY[1], x0: armX[0], x1: armX[1], ms: ms, th: th, crX: crX, crY: crY, walk: walk, jy: jy, vjy: vjy }; }, auto: function (v) { auto = !!v; }, walkTo: walkTo, goHome: goHome, stroll: stroll, spec: function () { return spec; }, place: place, step: function (dt, n) { var b = false; for (var i = 0; i < (n || 1); i++) b = step(dt); render(); return b; }, hop: hop, splash: splash, sleep: function () { asleep = true; emo = ''; wake(400); }, peek: function (dx) { var z = zoneOf('banner'); if (!z || !z.adj) return false; setSpec(z); walk.x = hx + dx; walk.tgt = null; setPose(); wake(300); return true; }, out: function (k) { var z = k ? zoneOf(k) : chooseZone(); return outing(z); }, flyTo: flyTo, flee: flee, scare: scare, poke: function () { lastPoke = 0; setEmo('ouch', 460); jiggle(1.2); }, setLook: setLook, body: bodyC, frames: frames }
  };
})();
