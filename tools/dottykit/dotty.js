// Dotty — a small jelly companion. It appears the first time the dHUB logo is pressed over and over; from then on Settings › Appearance
// has a switch for it (there is none before).
//
// Its place is beside the logo (past the crumb with an app open, else the gap above the rail's Sync row). There it stands still: it
// watches the pointer (eyes and body lean, also over the open app), its face changes with what happens (a toast, a tick, an error),
// it dozes off after a long silence and, with something to say (a Labbook bench timer, sync down, a backup waiting), says it in
// words that are a button that goes there.
//
// Woken (the logo pressed over and over) the head comes up over the logo, has a look to each side, ducks and jumps out to its place.
//
// Dragged and let go it goes back to its place (parachute or umbrella down, jetpack or balloon up). Let go with the hand moving fast
// it is thrown like a ball: it spins, flattens against the floor and the sides, rings, bounces, rolls to rest, rights itself and goes
// back. Thrown again and again it loses its temper, turns red and goes home behind the logo. Shake it too much and it is frightened.
//
// The pace is slow and soft. The pixel grid travels with the body (the canvas moves in whole screen pixels), so slow movement stays smooth.
//
// It plays (play.js) only when told to: right-click › Play, or one game from Games. Hide and seek behind the search box and Settings,
// football, laser tag across the whole window, a live cable, the Settings gear, monkey bars, a skipping rope... While it plays it also
// goes to sit on Settings or on the search panel when one opens. A click on a control ends the game.
//
// The body is a rounded box with arms and a drop on its head, painted as chunky pixels from one distance field, so every shape that
// touches another blends into it like a liquid. Everything that moves is a spring (squash, lean, jelly ripples, arms, the drop, hop),
// so the motion is the physics, not a set of poses. Nothing runs at rest: the frame loop stops when every spring is still.
//
//   Dotty.set(true|false)  Dotty.isOn()  Dotty.summon()  Dotty.burst()  Dotty.play(name?)  Dotty.stop()  Dotty.react(kind, info)  Dotty.state()
var Dotty = (function () {
  'use strict';
  var SEEN = 'hub_dotty_seen';
  var CELL = 3, SOFT = 0.22, A0 = 15, B0 = 11.5, G = 1200, STRIDE = 40, DOOR = 95, KEY = 'hub_dotty', KEYC = 'hub_dotty_col', FLOOR_GAP = 10;
  var PAL = [null, [16, 150, 134], [255, 122, 26], [255, 111, 168], [142, 111, 207], [255, 210, 63], [75, 139, 255], [91, 209, 111]];
  var PALN = ['Theme', 'Petrol', 'Orange', 'Pink', 'Violet', 'Yellow', 'Blue', 'Green'];
  var INK = [34, 26, 24];
  var msg = null, say = null, errSince = 0, needDelay = 20000, sessionNeed = '';   // sessionNeed: the need already pressed, quiet until it goes away
  var on = false, cv = null, cx = null, cw = 0, ch = 0, img = null, u32 = null, hit = null, ox = 0, oy = 0;   // ox/oy: the screen pixel of the canvas's first cell
  var gear = null, parts = [], lastGear = '', bob = 0, lastCut = '';
  var hx = 38, floorY = 700, col = [16, 150, 134], home = [14, 147, 132], palIdx = 1, lock = true;
  // springs: {x, v}
  var px = sp(), py = sp(), sq = sp(), sh = sp(), jm = [sp(), sp(), sp()], armY = [sp(), sp()], armX = [sp(), sp()], ms = sp(); ms.x = 0.05;
  var jy = 0, vjy = 0, sats = [], held = null, hover = false, carX = sp(), carY = sp(), cvx = 0, cvy = 0;   // carX/carY: where the feet are while it is carried
  var spec = { kind: 'banner', hx: 38, floorY: 700, x0: 30, x1: 200 }, leap = null, crX = sp(), crY = sp();
  var PLACED = false;
  var Q = { x: 38, y: 700, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 }, th = sp(), walk = { x: 38, tgt: null, v: 0, ph: 0, then: null }, auto = true, awaySince = 0;
  var look = null, lookAt = 0, glance = null, lastInput = 0, asleep = false, emo = '', emoUntil = 0, blinkUntil = 0, wiggleUntil = 0, redUntil = 0;
  var raf = 0, last = 0, runUntil = 0, listeners = [], docs = [], watchers = [], mo = null, mo2 = null, tm = {}, lastPoke = 0, pokes = 0, pokeAt = 0;
  var SHAKEN = 8, STROKE = 45, GRABS = 7, lastReact = 0, lastBig = 0, lastType = 0, lastTick = 0, seenText = {}, bd = null;
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var air = 0, A = null, pending = null, lastPlay = '';   // air: height above the floor during a game; A: the game being played
  var playing = false, restUntil = 0;   // playing: given leave to play, until told to stop; restUntil: the banner is being used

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
  var zones = [], logoR = null, hom = { x: 40, y: 44 }, HOMEZ = { kind: 'home', floorY: 44, x0: 40, x1: 40 }, cool = 0, grabs = [], throws = [], base = null, angryUntil = 0;
  // Thrown: px/s² of fall, the hand's speed that makes a let-go a throw and the most it can give, and how many throws are too many.
  var WEIGHT = 1800, THROWN = 650, FASTEST = 2600, TEMPER = 5;
  var BOUNCE = { floor: 0.68, wall: 0.76, ceil: 0.6 };   // how much of the speed comes back
  function layout() {
    var lg = document.getElementById('hub-logo'), lr = lg ? lg.getBoundingClientRect() : null;
    if (!lr || lr.width < 8 || document.documentElement.classList.contains('hub-intro')) return null;
    var H = { x: Math.round((lr.left + lr.right) / 2), y: Math.round(lr.bottom) - 1 }, z = [], vw = innerWidth;
    var nav = document.getElementById('hub-nav');
    if (nav) {   // the empty runs of the banner: what is left between the boxes of the things in it
      var r = nav.getBoundingClientRect(), y = r.top + r.height * 0.5, busy = [], runs = [], x = Math.floor(lr.right), i;
      for (i = 0; i < nav.children.length; i++) {
        var k = nav.children[i], b = k.getBoundingClientRect();
        if (k !== lg && !k.getAttribute('data-dotty') && b.width > 0 && b.height > 0 && b.right > x) busy.push([Math.floor(b.left), Math.ceil(b.right)]);
      }
      busy.sort(function (p, q) { return p[0] - q[0]; }); busy.push([vw, vw]);
      busy.forEach(function (q) {
        if (q[0] - x >= 40) {   // a dialog's backdrop over the banner hides it
          var e = document.elementsFromPoint(x + (q[0] - x) / 2, y).filter(function (n) { return !n.getAttribute('data-dotty'); })[0];   // what is under Dotty and its words
          if (!e || e === nav || e === document.body || e === document.documentElement) runs.push({ x0: x, x1: q[0] });
        }
        x = Math.max(x, q[1]);
      });
      var adj = null, best = null;
      runs.forEach(function (q) { if (q.x0 <= lr.right + 14) adj = q; else if (!best || q.x1 - q.x0 > best.x1 - best.x0) best = q; });
      if (adj && adj.x1 - adj.x0 >= 100) z.push({ kind: 'banner', adj: true, floorY: H.y, x0: H.x, x1: adj.x1 - 24 });
      else if (best && best.x1 - best.x0 >= 110) { var bx0 = best.x0 + 22; z.push({ kind: 'banner', adj: false, floorY: H.y, x0: bx0, x1: Math.max(bx0 + 30, best.x1 - 24) }); }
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
    var cd = !reduced && playing && cardZone();
    if (cd && PLACED) {   // playing, a dialog open over the page: its top edge is somewhere to sit
      zones = [cd];
      if (held || leap) return;
      if (spec.kind === 'card') { setSpec(cd); walk.x = clamp(walk.x, cd.x0, cd.x1); setPose(); wake(300); } else visitCard();
      return;
    }
    if (!playing && PLACED && spec.kind !== 'card' && cardEl()) return;   // a dialog is open: it stays where it is
    var L = layout();
    if (!L) { logoR = null; zones = []; if (!PLACED) { setSpec(HOMEZ); walk.x = hx; setPose(); } return; }
    hom = L.home; zones = L.zones; hx = hom.x; HOMEZ = { kind: 'home', floorY: hom.y, x0: hom.x, x1: hom.x };
    if (held) return;   // in the hand: where it stands is the pointer's business
    if (quiet || !PLACED) {
      PLACED = true;
      var p = performance.now() >= cool && post();
      if (p) { setSpec(p.z); walk.x = p.x; } else { setSpec(HOMEZ); walk.x = hx; }
      setPose(); wake(300); return;
    }
    if (leap || A) return;
    if (spec.kind === 'card') { var q = post(); if (q) flyTo(q.z.kind, q.x, null, 0.6); else flyTo('home', 0, null, 0.6); return; }
    if (spec.kind === 'home') { setSpec(HOMEZ); walk.x = hx; setPose(); wake(300); attend(); return; }
    var z = zoneOf(spec.kind);
    if (!z) {
      if (reduced) { setSpec(zones[0] || HOMEZ); walk.x = zones[0] ? restX(zones[0]) : hx; setPose(); }
      else if (spec.kind === 'banner' && !playing) { if (!covered()) goHome(); }   // something over the banner: it stays put
      else flee();
      return;
    }
    setSpec(z);
    if (!playing && auto && walk.tgt === null && (walk.x < z.x0 - 1 || walk.x > z.x1 + 1) && performance.now() >= cool) { flyTo(z.kind, restX(z)); return; }   // the crumb came where it stood
    walk.x = clamp(walk.x, z.x0, z.x1); setPose(); wake(300); attend();
  }
  function covered() { var e = document.elementsFromPoint(Q.x, floorY - 12).filter(function (n) { return !n.getAttribute('data-dotty'); })[0]; return !!e && !e.closest('#hub-nav'); }
  function setPose() { if (leap) return; Q = { x: walk.x, y: floorY - air, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 }; }
  // the body's frame: er along the surface, ed toward it (screen y grows down, so on the floor er = (1,0), ed = (0,1))
  function fr() { var c = Math.cos(th.x), n = Math.sin(th.x); return { rx: c, ry: n, dx: -n, dy: c }; }
  function restC() { return { x: Q.x + Q.nx * B0, y: Q.y + Q.ny * B0 }; }
  function atHome() { return !leap && walk.tgt === null && (spec.kind === 'home' || (spec.kind === 'banner' && spec.adj && Math.abs(walk.x - hx) < 3)); }
  // true while some of the body is outside the logo's rectangle
  function showing() { if (!logoR) return false; var c = bodyC(); return c.x + c.a > logoR.r + 1 || c.x - c.a < logoR.l - 1 || c.y - c.b < logoR.t - 1 || c.y + c.b > logoR.b + 2; }

  // Going somewhere through the air. Down (the place is below) it falls a little, a parachute or an umbrella opens and it swings down;
  // up or across it crouches and leaves with a jetpack or a balloon; a few pixels away it just hops. Never the same one twice running.
  var UP = ['rocket', 'balloon'], DOWN = ['chute', 'umbrella'];
  var SPEED = { chute: 95, umbrella: 110, rocket: 210, balloon: 105, hop: 90, jump: 320 };   // px a second, on average
  var LEAST = { chute: 1.9, umbrella: 1.7, rocket: 1.6, balloon: 2.3, hop: 0.6, jump: 0.62 };
  var PRE = { chute: 0.34, umbrella: 0.34, rocket: 0.55, balloon: 0.6, hop: 0.16, jump: 1.6 };   // before it leaves: crouch, strap on, inflate, the drop before the canopy opens, or the peek over the logo
  function falls(k) { return k === 'chute' || k === 'umbrella'; }
  function pickGear(dx, dy) {
    if (Math.hypot(dx, dy) < 50) return 'hop';
    var list = dy > 40 && dy > Math.abs(dx) * 0.3 ? DOWN : UP, k;
    do { k = list[(Math.random() * list.length) | 0]; } while (k === lastGear);
    return (lastGear = k);
  }
  function flyTo(kind, tx, style, durMul) {
    if (!on) return false;
    endAct(false);
    var T, z = null;
    if (kind === 'home') T = { x: hx, y: hom.y };
    else { z = zoneOf(kind); if (!z) return false; T = { x: clamp(tx, z.x0, z.x1), y: z.floorY }; }
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null; walk.v = 0;
    if (reduced) { setSpec(z || HOMEZ); walk.x = T.x; setPose(); wake(300); if (kind !== 'home') perch(); return true; }
    var A = { x: Q.x, y: Q.y }, dx = T.x - A.x, dy = T.y - A.y, k = PRE[style] ? style : pickGear(dx, dy), m = durMul || 1;
    leap = { t: 0, pre: PRE[k] * Math.min(1, m), dur: clamp(Math.hypot(dx, dy) / SPEED[k], LEAST[k], 5) * m, A: A, T: T, kind: kind, style: k, dir: dx >= 0 ? 1 : -1, fall: falls(k) ? clamp(dy * 0.2, 0, 40) : 0, puff: 0 };
    gear = k === 'hop' || k === 'jump' ? null : { kind: k, age: 0, open: 0, out: -1 };
    if (k === 'jump') leap.lift = clamp(A.y - (logoR ? logoR.t : A.y - 30) - 11, 8, 22);   // as high as puts its eyes over the logo
   
    wake(2000); return true;
  }
  function bez(a, b, c, d, t) { var m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; }
  // where it is L.t seconds into the flight, how it tilts (ang) and how it is squashed (sqz)
  function flight(L, at) {
    var A = L.A, T = L.T, k = L.style, down = falls(k);
    if (k === 'jump') return jumping(L, at);
    if (at < L.pre) {
      var w = at / L.pre;
      if (down) return { x: A.x, y: A.y + L.fall * w * w, ang: 0, sqz: -0.16 * w };
      return { x: A.x, y: A.y, ang: 0, sqz: (k === 'balloon' ? -0.08 : 0.3) * Math.sin(Math.PI * w * 0.9) };
    }
    var u = Math.min((at - L.pre) / L.dur, 1), e = L.kind === 'home' ? (1 - Math.cos(0.75 * Math.PI * u)) / (1 - Math.cos(0.75 * Math.PI)) : 0.5 - 0.5 * Math.cos(Math.PI * u), hump = Math.sin(Math.PI * u), x, y, ang = 0, sqz = 0;
    if (down) {
      var sway = Math.sin((at - L.pre) * 2.6) * (1 - u) * Math.min(1, u * 4), y0 = A.y + L.fall, rise = T.y - A.y < 40 ? 36 * hump : 0;
      y = Math.min(y0 + (T.y - y0) * (1 - Math.pow(1 - u, 1.35)), Math.max(A.y, T.y)) - rise;
      x = A.x + (T.x - A.x) * e + 16 * sway; ang = -0.11 * sway;
      return { x: x, y: y, ang: ang, sqz: -0.05 * hump };
    }
    var up = k === 'rocket' ? 110 : k === 'balloon' ? 80 : 30, over = k === 'rocket' ? 70 : k === 'balloon' ? 60 : 30;
    var c1y = Math.max(30, A.y - up), c2x = T.x - L.dir * Math.min(70, Math.abs(T.x - A.x) * 0.25), c2y = Math.max(30, T.y - over);
    x = bez(A.x, A.x, c2x, T.x, e); y = bez(A.y, c1y, c2y, T.y, e);
    if (k === 'rocket') { ang = clamp((bez(A.x, A.x, c2x, T.x, Math.min(1, e + 0.02)) - x) * 0.02 * hump, -0.2, 0.2); sqz = -0.1 * hump; }
    else if (k === 'balloon') { x += 12 * Math.sin(u * Math.PI * 3) * hump; ang = 0.05 * Math.sin(u * Math.PI * 3 + 0.8) * hump; sqz = -0.06 * hump; }
    return { x: x, y: Math.max(y, 2 * B0 + 4), ang: ang, sqz: sqz };
  }
  // Woken: the head comes up over the logo, it has a look to each side, ducks and jumps out. No gear.
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function jumping(L, at) {
    var A = L.A, T = L.T, up = L.lift, duck = up * 0.6;
    if (at < L.pre) {
      var w = at / L.pre, h, sqz = 0;
      if (w < 0.2) { var r = w / 0.2; h = up * (smooth(r) + 0.12 * Math.sin(Math.PI * r)); sqz = -0.12 * Math.sin(Math.PI * r); }
      else if (w < 0.8) h = up;
      else { var d = smooth((w - 0.8) / 0.2); h = up + (duck - up) * d; sqz = 0.34 * d; }
      return { x: A.x, y: A.y - h, ang: 0.09 * Math.sin(clamp((w - 0.3) / 0.45, 0, 1) * Math.PI * 2), sqz: sqz };
    }
    var u = Math.min((at - L.pre) / L.dur, 1), y0 = A.y - duck, hump = Math.sin(Math.PI * u);
    var y = y0 + (T.y - y0) * u * u - 4 * u * (1 - u) * Math.max(0, y0 - 2 * B0);   // the top of the window is just over it
    return { x: A.x + (T.x - A.x) * u, y: y, ang: 0.14 * hump * L.dir, sqz: -0.3 * hump };
  }
  // what it does with its face on the way out
  function beats(L) {
    var w = L.t / L.pre, c = bodyC();
    function look_(dx) { glance = { x: c.x + dx, y: c.y + 60, until: performance.now() + 380 }; }
    if (!L.beat) { L.beat = 1; setEmo('wide', L.pre * 800); }
    if (L.beat === 1 && w > 0.3) { L.beat = 2; look_(220); }
    if (L.beat === 2 && w > 0.55) { L.beat = 3; look_(-220); }
    if (L.beat === 3 && w > 0.72) { L.beat = 4; blink(); }
    if (L.beat === 4 && w >= 1) { L.beat = 5; glance = null; setEmo('cheer', L.dur * 1000 + 100); }
  }
  function stepLeap(dt) {
    var L = leap; if (!L) return false;
    if (L.toss) return stepToss(L, dt);
    L.t += dt; var left = L.pre + L.dur - L.t, P = flight(L, Math.min(L.t, L.pre + L.dur));
    if (L.style === 'jump') beats(L);
    Q = { x: P.x, y: P.y, nx: 0, ny: -1, th: 0, fx: L.dir, fy: 0 };
    tick(th, P.ang, 70, 11, dt); sq.s = -P.sqz;
    if (gear && L.style === 'rocket' && L.t > L.pre * 0.5 && left > 0.25 && (L.puff -= dt) <= 0) {   // smoke
      L.puff = 0.07;
      [-1, 1].forEach(function (d) { parts.push({ x: P.x + d * (A0 + 8) + rnd(-2, 2), y: P.y - 1, vx: d * rnd(2, 14), vy: rnd(20, 55), g: -30, age: 0, life: rnd(0.45, 0.75), col: [214, 222, 232], n: Math.random() < 0.5 ? 2 : 1 }); });
    }
    if (L.kind === 'home' && left < 0.35) gearOff();   // folded before it ducks behind the logo
    if (left <= 0) {
      leap = null; sq.s = 0; walk.x = L.T.x;
      var z = L.kind === 'home' ? HOMEZ : zoneOf(L.kind);
      if (!z) { setSpec({ kind: L.kind, floorY: L.T.y, x0: L.T.x, x1: L.T.x }); setPose(); if (L.kind === 'card') flyTo('home', 0); else flee(); return true; }
      setSpec(z); setPose(); impact(L.style === 'jump' ? 650 : 380); jiggle(0.5); gearOff();
      if (L.kind === 'home') { awaySince = 0; emo = ''; gear = null; angryUntil = 0; } else { if (L.style === 'jump') { setEmo('cheer', 1700); wiggleUntil = performance.now() + 1200; } else setEmo('happy', 1400); perch(); }
    }
    return true;
  }
  // Let go with the hand moving, it is a ball: it keeps the speed, spins, flattens against what it hits and rings, bounces off the
  // floor, the sides and the top of the window, rolls to rest, rights itself and only then goes back to its place.
  function placeOfOwn() { return base && (base.kind === 'home' || zoneOf(base.kind)) ? base : { kind: 'home', x: hx }; }
  function toss(v, mad) {
    liftOff();
    var to = placeOfOwn();
    leap = { toss: true, t: 0, rest: 0, vx: v.x, vy: v.y, x: Q.x, y: Q.y, ang: 0, spin: clamp(v.x / 120, -12, 12), stick: 0, hits: 0, turned: 0, trail: 0, daze: false, kind: to.kind, T: { x: to.x, y: 0 }, style: 'toss', pre: 0, dur: 0, angry: mad, scared: mad };
    gear = null; wake(2000);
  }
  // not thrown: straight back to its place
  function goBack(mad) {
    liftOff(); var to = placeOfOwn(), ok = flyTo(to.kind, to.x, mad ? 'rocket' : null, 0.75) || flyTo('home', 0, null, 0.75);
    if (ok && mad && leap) leap.scared = leap.angry = true;
  }
  function puff(x, y, vx, vy, g, life, c, n) { parts.push({ x: x, y: y, vx: vx, vy: vy, g: g, age: 0, life: life, col: c, n: n, front: false }); }
  // it hits something: flat against it for an instant, then it rings
  function smack(L, side, v) {
    if (v <= 150) return;
    var p = clamp((v - 150) / 1600, 0, 1);
    L.hits++; L.stick = 0.03 + 0.05 * p;   // while it is held it is drawn upright, so the flat side is the side it hit
    sq.x = (side === 'wall' ? -1 : 1) * (0.6 + 1.2 * p); sq.v = 0;
    jm[0].v += v * 0.012; jm[1].v += v * 0.008; armY[0].v += v * 0.04; armY[1].v += v * 0.04;
    if (p > 0.4) setEmo('ouch', 300);
    var n = 3 + Math.round(p * 11), i, dustC = [170, 184, 190];
    for (i = 0; i < n; i++) {
      var d = i % 2 ? 1 : -1, c = p > 0.55 && i % 3 === 0 ? [255, 206, 40] : dustC, sz = p > 0.4 && i % 4 === 0 ? 2 : 1;
      if (side === 'floor') puff(L.x + rnd(-12, 12), innerHeight - 4, d * rnd(20, 60 + 170 * p), -rnd(8, 50 + 110 * p), 320, rnd(0.25, 0.55), c, sz);
      else if (side === 'wall') { var w = L.x < innerWidth / 2 ? 1 : -1; puff(w > 0 ? 3 : innerWidth - 4, L.y - B0 + rnd(-10, 10), w * rnd(15, 50 + 150 * p), rnd(-110, 90), 320, rnd(0.25, 0.5), c, sz); }
      else puff(L.x + rnd(-12, 12), 3, d * rnd(20, 60 + 90 * p), rnd(10, 60), 260, rnd(0.25, 0.45), c, sz);
    }
  }
  function stepToss(L, dt) {
    var lo = A0 + 5, hi = innerWidth - A0 - 5, top = 2 * B0 + 4, floor = innerHeight - 2, down = false, now = performance.now();
    L.t += dt;
    if (L.stick > 0) L.stick -= dt;   // held flat for a moment: the squash is seen
    else {
      L.vy += WEIGHT * dt; L.vx *= 1 - 0.12 * dt; L.vy *= 1 - 0.08 * dt;
      L.x += L.vx * dt; L.y += L.vy * dt;
      if (L.x < lo) { L.x = lo; smack(L, 'wall', -L.vx); L.vx = Math.abs(L.vx) * BOUNCE.wall; L.spin = -L.spin * 0.6 - L.vy / 260; }
      else if (L.x > hi) { L.x = hi; smack(L, 'wall', L.vx); L.vx = -Math.abs(L.vx) * BOUNCE.wall; L.spin = -L.spin * 0.6 + L.vy / 260; }
      if (L.y < top) { L.y = top; smack(L, 'ceil', -L.vy); L.vy = Math.abs(L.vy) * BOUNCE.ceil; L.spin *= 0.8; }
      if (L.y >= floor) {
        L.y = floor;
        if (L.vy > 150) { smack(L, 'floor', L.vy); L.vy *= -BOUNCE.floor; L.vx *= 0.84; L.spin = L.vx / 40; }
        else { down = true; L.vy = 0; var drag = 620 * dt; L.vx = Math.abs(L.vx) > drag ? L.vx - (L.vx > 0 ? drag : -drag) : 0; }
      }
    }
    // it turns as it flies, rolls on the floor and rights itself when it has little left
    if (down) {
      if (Math.abs(L.vx) > 100) L.ang += L.vx / 24 * dt;
      else { var up_ = Math.round(L.ang / 6.2832) * 6.2832; L.ang += (up_ - L.ang) * Math.min(1, dt * 10); }
    } else if (L.stick <= 0) { L.ang += L.spin * dt; L.turned += Math.abs(L.spin) * dt; }
    var an = Math.atan2(Math.sin(L.ang), Math.cos(L.ang));
    th.x = L.stick > 0 || Math.abs(an) < 0.05 ? 0 : an; th.v = 0;
    var qt = quarter(), drawn = qt < 0 ? th.x : qt * Math.PI / 2;   // it turns about its middle, not its feet
    Q = { x: L.x - Math.sin(drawn) * B0, y: L.y - B0 + Math.cos(drawn) * B0, nx: 0, ny: -1, th: 0, fx: L.vx < 0 ? -1 : 1, fy: 0 }; walk.x = L.x;
    var speed = Math.hypot(L.vx, L.vy);
    sq.s = down || L.stick > 0 ? 0 : Math.abs(L.vy) >= Math.abs(L.vx) ? clamp(Math.abs(L.vy) / 5200, 0, 0.22) : -clamp(Math.abs(L.vx) / 7000, 0, 0.18);
    if (speed > 900 && L.stick <= 0 && (L.trail -= dt) <= 0) { L.trail = 0.022; puff(L.x - L.vx * 0.02 + rnd(-6, 6), L.y - B0 - L.vy * 0.02 + rnd(-6, 6), 0, 0, 0, 0.17, mix(col, [255, 255, 255], 0.3), 2); }
    if (!L.angry && !down && L.stick <= 0 && !(emo === 'ouch' && now < emoUntil)) setEmo(speed > 900 ? 'wide' : 'cheer', 200);
    L.rest = down && !L.vx && th.x === 0 ? L.rest + dt : 0;
    if (L.rest > 0 && !L.daze && !L.angry && (L.turned > 12 || L.hits >= 4)) { L.daze = true; setEmo('dizzy', 1100); jm[0].v += 14; }
    if (L.rest > (L.daze ? 1.1 : L.angry ? 0.9 : 0.45) || L.t > 9) {
      leap = null; sq.s = 0; th.x = th.v = 0; Q = { x: L.x, y: L.y, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 };
      if (L.angry) { jiggle(1); if (flyTo('home', 0, 'rocket', 0.75) && leap) leap.scared = leap.angry = true; }
      else if (!flyTo(L.kind, L.T.x, null, 0.75)) flyTo('home', 0, null, 0.75);   // back a little brisker than an outing
    }
    return true;
  }
  // the gadget is put away: a balloon pops, the rest folds
  function gearOff() {
    if (!gear || gear.out >= 0) return;
    if (gear.kind === 'balloon' && gear.open > 0.5 && gear.at) {
      for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283; parts.push({ x: gear.at.x, y: gear.at.y, vx: Math.cos(a) * rnd(40, 90), vy: Math.sin(a) * rnd(40, 90), g: 160, age: 0, life: rnd(0.35, 0.55), col: [232, 86, 70], n: 1 }); }
      gear = null; return;
    }
    gear.out = 0;
  }
  function stepGear(dt) {
    if (gear) {
      gear.age += dt;
      gear.open = clamp((gear.age - (falls(gear.kind) ? PRE[gear.kind] - 0.06 : 0)) / 0.36, 0, 1);
      if (!leap) gearOff();
      if (gear && gear.out >= 0 && (gear.out += dt) > 0.4) gear = null;
    }
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.age += dt; p.vy += p.g * dt; p.vx *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age > p.life) parts.splice(i, 1);
    }
  }
  // walking along the floor: speed eases in and out with the distance
  function stepWalk(dt) {
    if (leap) { stepLeap(dt); return; }
    if (A) {   // a game moves it itself; the pose and the tilt follow
      var g_ = Math.min(1, Math.abs(walk.v) / STRIDE); setPose();
      if (A.spin) { th.x = A.rot; th.v = 0; } else tick(th, (Math.abs(A.rot) < 0.6 ? A.rot * 0.45 : A.rot) + 0.03 * Math.sin(walk.ph) * g_, 150, 16, dt);   // a lean is only a hint; lying down stays lying down
      return;
    }
    if (walk.tgt === null || held) { walk.v *= Math.max(0, 1 - dt * 8); if (Math.abs(walk.v) < 1) walk.v = 0; }
    else {
      var d = walk.tgt - walk.x, dist = Math.abs(d), door = spec.kind === 'banner' && spec.adj && walk.x - hx < 44;   // half behind the logo: quickly
      var want = (door ? DOOR : Math.min(STRIDE, 7 + dist * 1.5)) * (d < 0 ? -1 : 1);
      walk.v += (want - walk.v) * Math.min(1, dt * (door ? 14 : 3));
      if (dist < 1.5 || (d * walk.v < 0 && dist < 8)) { walk.x = walk.tgt; walk.tgt = null; walk.v = 0; var f = walk.then; walk.then = null; if (f) f(); }
    }
    walk.x = clamp(walk.x + walk.v * dt, spec.x0, spec.x1); walk.ph += Math.abs(walk.v) * dt * 0.15;
    var gait = Math.min(1, Math.abs(walk.v) / STRIDE);
    setPose(); tick(th, 0.03 * Math.sin(walk.ph) * gait, 150, 16, dt);
  }
  function walkTo(x, then) {
    if (!on || reduced || held || asleep || leap || A) return false;
    walk.tgt = clamp(x, spec.x0, spec.x1); walk.then = then || null; wake(1200); return true;
  }
  function chooseZone() { return zones.length ? zones[(Math.random() * zones.length) | 0] : null; }
  // out of the house: walking from behind the logo when the stretch touches it, flying when it does not
  function outing(z) {
    if (!on || held || leap || A || !z || reduced || !atHome()) return false;
    awaySince = performance.now();
    var x = rnd(z.x0 + (z.adj ? 60 : 20), clamp(z.x1, z.x0 + 61, z.x0 + 260));
    if (z.adj) { setSpec(z); walk.x = hx; setPose(); return walkTo(x, perch); }
    return flyTo(z.kind, x);
  }
  // out of the house because it was woken: the peek and the jump, on the banner if it has room there
  function emerge(z, x) {
    if (!on || held || leap || A || !z || reduced || !atHome()) return false;
    awaySince = performance.now(); setSpec(HOMEZ); walk.x = hx; setPose();
    if (x === undefined) x = z.adj ? hx + rnd(80, 150) : z.kind === 'banner' ? z.x0 + rnd(10, 60) : rnd(z.x0, z.x1);
    return flyTo(z.kind, x, 'jump');
  }
  function goHome() {
    pending = null; endAct(false); clearTimeout(tm.perch); if (atHome()) { if (spec.kind !== 'home') { setSpec(HOMEZ); walk.x = hx; setPose(); } return true; }
    if (reduced) return false;
    if (spec.kind === 'banner' && spec.adj && !leap) return walkTo(hx, function () { setSpec(HOMEZ); walk.x = hx; setPose(); awaySince = 0; });
    return flyTo('home', 0);
  }
  function stroll() { if (!on || !playing || msg || reduced || !auto || held || asleep || leap || A || walk.tgt !== null || performance.now() < cool) return; outing(chooseZone()); }
  // What it does once it has arrived: nothing, unless it has leave to play.
  function perch() {
    if (!on || reduced || msg) return;
    if (pending) { var n_ = pending; pending = null; later('perch', function () { startAct(n_) || perch(); }, 350); return; }
    if (!playing) return;
    later('perch', function () {
      if (!on || held || leap || A || !auto || !playing) return;
      if (spec.kind === 'card') {   // it stays while the dialog is open
        if (!cardZone()) place(); else { if (Math.random() < 0.6) walkTo(rnd(spec.x0, spec.x1), perch); else { glanceAround(); perch(); } }
        return;
      }
      var z = zoneOf('banner');
      if (spec.kind !== 'banner' && z) flyTo('banner', rnd(z.x0 + 20, Math.min(z.x1, z.x0 + 260)));
      else if (!startAct(pickAct())) { glanceAround(); perch(); }
    }, Math.max(rnd(900, 2200), restUntil - performance.now()));
  }
  // A fright (the rail folded under it, a shake that was too much): pale, worried, and it flies home behind the logo.
  function flee() {
    if (!on) return;
    playing = false; pending = null; endAct(false); clearTimeout(tm.perch); walk.tgt = null; walk.then = null; walk.v = 0; var now = performance.now();
    cool = now + 30000;
    if (spec.kind === 'home' && !leap) return;
    setEmo('worried', 2400); redUntil = now + 2600; later('red', function () { wake(900); }, 2700); jiggle(1.4); sq.v += 5;
    if (reduced) { setSpec(HOMEZ); walk.x = hx; setPose(); return; }
    later('flee', function () { if (on && !held) { if (!leap) liftOff(); if (flyTo('home', 0, 'rocket', 0.75) && leap) leap.scared = true; } }, 420);
  }
  // Leaves the anchor where the body is drawn now (springs and all), so a flight starts from what you see.
  function liftOff() {
    var bc = bodyC(); Q = { x: bc.x, y: bc.y + bc.b, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 };
    px.x = px.v = py.x = py.v = 0; jy = vjy = 0; air = 0; walk.x = Q.x;
  }
  // Called by the logo when it is pressed over and over: Dotty comes out (the first time, it also turns itself on).
  function summon(tries) {
    var first = !on;
    if (!on) set(true);
    if (!on) return false;
    if (first) { setSpec(HOMEZ); walk.x = hx; setPose(); }   // the first time, it comes out from behind the logo
    if (asleep) wakeUp();
    if (reduced || leap || A) return true;
    cool = 0;
    if (msg) { attend(); return true; }
    if (!atHome()) { react('tick'); setEmo('wow', 900); hop(300); return true; }
    place(); var z = zoneOf('banner') || chooseZone();
    if (!z) { if ((tries || 0) < 5) later('summon', function () { summon((tries || 0) + 1); }, 600); return false; }   // the page may still be settling: look again
    later('summon', function () { if (on) emerge(z, restX(z)); }, 90);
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
  function wakeUp() { asleep = false; emo = ''; setEmo('yawn', 1000); later('wk', function () { if (on && !asleep) setEmo('happy', 1200); }, 1060); wake(1200); }

  // ---------------------------------------------------------------- the frame loop
  function wake(ms) {
    if (!on) return;
    runUntil = Math.max(runUntil, performance.now() + (ms || 300));
    if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  // raf keeps its handle while the frame runs: a wake() from inside it (a landing, a flight setting off) must not start a second loop
  function loop(t) {
    if (!on) { raf = 0; return; }
    var dt = clamp((t - last) / 1000 || 0.016, 0.001, 0.033); last = t;   // the first frame's timestamp can be older than `last`
    var n = dt > 0.0125 ? 3 : 2, busy = false;
    for (var k = 0; k < n; k++) busy = step(dt / n) || busy;
    render();
    raf = busy || t < runUntil ? requestAnimationFrame(loop) : 0;
  }
  function setEmo(n, ms) { if (emo === 'angry' && n !== 'angry' && performance.now() < emoUntil) return;   // nothing talks a temper over
    emo = n; emoUntil = performance.now() + ms; wake(ms + 60); }
  function blink() { blinkUntil = performance.now() + 230; wake(310); }

  // The pointer's pull on the body: it leans toward it, the top most (shear), a little taller when the pointer is above.
  function lean() {
    var tg = lookTarget(), z = { x: 0, sq: 0, sh: 0, dx: 0, dy: 0, L: 0 };
    if (!tg || asleep || atHome()) return z;   // behind the logo it only waits
    var rc = restC(), f = fr(), dx = tg.x - rc.x, dy = tg.y - rc.y, L = Math.hypot(dx, dy);
    z.dx = dx; z.dy = dy; z.L = L;
    if (L < 6 || reduced || A) return z;   // in a game it only looks
    var k = Math.min(L / 120, 1), along = dx * f.rx + dy * f.ry, away = -(dx * f.dx + dy * f.dy);   // away > 0: the pointer is on the free side
    z.x = along / L * 5 * k; z.sh = along / L * 1.3 * k;
    z.sq = away > 0 ? -away / L * 0.045 * k : 0;   // pointer below, where it nearly always is: the front look   // pointer on the free side: taller (squash negative)
    return z;
  }
  // Carried: the feet follow the pointer (keeping where it was grabbed) with a springy lag, it tilts into the movement and swings.
  function stepCarry(dt) {
    var h = held, tx = clamp(h.x - h.gx, 24, Math.max(48, innerWidth - 24)), ty = clamp(h.y - h.gy + B0, 2 * B0 + 4, innerHeight);
    tick(carX, tx, 600, 44, dt); tick(carY, ty, 600, 44, dt); cvx = carX.v; cvy = carY.v;
    Q = { x: carX.x, y: carY.x, nx: 0, ny: -1, th: 0, fx: 1, fy: 0 };
    tick(th, clamp(cvx * 0.0004, -0.17, 0.17), 70, 8, dt); walk.v = 0;   // it swings from where it is held, and keeps swinging a little
  }
  function impact(v) {
    if (reduced) return;
    sq.v += v * 0.008; jm[0].v += v * 0.03; jm[1].v += v * 0.018; jm[2].v += v * 0.012; armY[0].v += v * 0.012; armY[1].v += v * 0.012;
  }
  function jiggle(f) { if (reduced) return; sq.v += 4.5 * f; jm[0].v += 12 * f; jm[1].v += 14 * f; jm[2].v += 15 * f; armY[0].v -= 50 * f; armY[1].v -= 50 * f; wake(1700); }
  function moodArm(m) { return m === 'cheer' ? -10 : m === 'wow' ? -7 : m === 'happy' ? -3 : m === 'sleep' ? 3 : m === 'worried' ? 1 : 0; }

  // its colour of the moment: pale with fright, red with temper
  function skinNow(now) { return redUntil > now ? mix(target(), [236, 242, 240], 0.45) : angryUntil > now ? mix(target(), [228, 66, 52], 0.8) : target(); }
  function step(dt) {
    var now = performance.now(), mood, z, busy = false, i;
    stepGear(dt);
    if (A && !held && !leap) runAct(dt);
    if (held && held.free) stepCarry(dt);
    else { cvx = cvy = 0; if (!reduced) stepWalk(dt); else { walk.tgt = null; walk.v = 0; th.x = th.v = 0; setPose(); } }
    mood = curMood(now); z = lean();
    if (reduced) { bob = 0; for (i = 0; i < 3; i++) jm[i].x = jm[i].v = 0; px.x = px.v = py.x = py.v = sq.x = sq.v = sh.x = sh.v = 0; jy = vjy = 0; }
    else {
      var tx, ty, k, c;
      if (held && held.free) { tx = 0; ty = 0; k = 180; c = 16; }   // carried: the whole body moves with the pointer, no tether
      else { tx = z.x; ty = 0; var far = Math.hypot(px.x, py.x) > 28; k = far ? 100 : 85; c = far ? 7 : 12; }
      tick(px, tx, k, c, dt); tick(py, ty, k, c, dt);
      if (py.x > 0 && py.x < 30 && py.v > 0 && !held && !(jy > 0 || vjy > 0)) { if (py.v > 60) impact(py.v * 0.6); py.x = 0; py.v = 0; }   // landing from above; a body pulled below the floor springs back instead
      var vx = px.v + cvx, vyt = py.v + cvy - vjy, stretch = clamp(Math.abs(vyt) / 2600, 0, 0.12);
      var gait = Math.min(1, Math.abs(walk.v) / STRIDE), lv = (Q.fx * fr().rx + Q.fy * fr().ry) * walk.v;   // lv: walking speed along the body's own axis
      bob = Math.abs(Math.sin(walk.ph)) * 2.2 * gait;
      tick(sq, z.sq + (asleep ? 0.12 : 0) + (held && held.free ? -0.06 : 0) + gait * 0.04 * Math.sin(walk.ph * 2), 150, 9, dt);
      tick(sh, z.sh - clamp(vx * 0.004, -1.8, 1.8) - clamp(lv * 0.02, -0.8, 0.8), 140, 11, dt);
      if (!leap) sq.s = stretch;
      var JK = [160, 250, 350], JC = [4, 5, 6];
      for (i = 0; i < 3; i++) tick(jm[i], 0, JK[i], JC[i], dt);
      if (jy > 0 || vjy > 0) {
        vjy -= G * dt; jy += vjy * dt;
        if (jy <= 0) { jy = 0; if (vjy < -80) impact(-vjy); vjy = 0; }
      }
    }
    // arms: lag behind the body, rise when it is glad, wave when it wiggles
    var base = moodArm(mood), wig = held && held.free ? Math.sin(now / 130) * 3.5 : now < wiggleUntil ? Math.sin(now / 105) * 4 : 0, arm = reduced ? 0 : 1;   // carried, the arms paddle
    if (gear && gear.open > 0.2 && gear.out < 0) base = falls(gear.kind) ? -8 : -5;   // holding on
    for (i = 0; i < 2; i++) {
      tick(armY[i], arm * (base + (i ? -wig : wig) + clamp((py.v + cvy - vjy) * 0.01, -5, 5) + Math.min(1, Math.abs(walk.v) / STRIDE) * 2.6 * Math.sin(walk.ph + (i ? Math.PI : 0))), 120, 8, dt);
      tick(armX[i], arm * ((i ? 1 : -1) * (mood === 'cheer' ? 1.5 : 0) - (px.v + cvx) * 0.005), 110, 9, dt);
    }
    // the drop on its head lags behind the body and bounces back
    tick(crY, arm * clamp(-(py.v + cvy - vjy) * 0.012, -6, 6), 90, 6, dt);
    tick(crX, arm * (-clamp((px.v + cvx + walk.v) * 0.012, -3, 3) - sh.x * 0.3), 80, 7, dt);
    // the mass: droplets that are away are not in the body
    tick(ms, 1 - 0.06 * sats.length, 120, 12, dt);
    stepSats(dt);
    col = mix(col, A && A.tint ? A.tint : skinNow(now), Math.min(1, dt * (A && A.tint ? 10 : 4)));
    var all = [px, py, sq, sh, jm[0], jm[1], jm[2], armY[0], armY[1], armX[0], armX[1], ms, th, crX, crY];
    busy = held || leap || A || gear || parts.length > 0 || jy > 0 || vjy > 0 || sats.length > 0 || walk.tgt !== null || walk.v !== 0;
    for (i = 0; i < all.length && !busy; i++) if (Math.abs(all[i].x - (all[i].t || 0)) > 0.04 || Math.abs(all[i].v) > 0.5) busy = true;
    if (!busy) { var dc = skinNow(now); if (Math.abs(dc[0] - col[0]) + Math.abs(dc[1] - col[1]) + Math.abs(dc[2] - col[2]) > 3) busy = true; }
    return busy;
  }

  // ---------------------------------------------------------------- droplets (the splash)
  function splash(n, o) {
    o = o || {}; if (reduced || held || sats.length || atHome() || leap || A) return; n = n || 6;
    var c = bodyC(), h0 = rnd(0, 360);
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4 + rnd(-0.15, 0.15), v = rnd(o.v0 || 300, o.v1 || 500);
      sats.push({ x: c.x, y: c.y - 4, vx: Math.cos(a) * v * 0.7, vy: Math.sin(a) * v, r: rnd(3.2, 5.2), col: o.party ? hsl(h0 + i * (360 / n), 0.78, 0.6) : null, age: 0 });
    }
    sq.v += 5; jm[0].v += 24; wake(3600);
  }
  function stepSats(dt) {
    var c = bodyC(), a = A0 * ms.x;
    for (var i = sats.length - 1; i >= 0; i--) {
      var s = sats[i]; s.age += dt;
      s.vy += G * dt * 0.8;
      if (s.age > 0.8) { var f = Math.min(1, s.age - 0.8); s.vx += (c.x - s.x) * 13 * f * dt; s.vy += (c.y - s.y) * 13 * f * dt; s.vx *= 1 - 2.2 * f * dt; s.vy *= 1 - 1.8 * f * dt; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y > floorY - s.r) { s.y = floorY - s.r; if (s.vy > 0) s.vy *= -0.4; s.vx *= 0.9; }
      if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx) * 0.5; } if (s.x > innerWidth - s.r) { s.x = innerWidth - s.r; s.vx = -Math.abs(s.vx) * 0.5; }
      if (s.age > 0.8 && Math.hypot(s.x - c.x, s.y - c.y) < a * 0.75) { sats.splice(i, 1); sq.v += 4; jm[0].v += 14; jm[1].v += 10; }
      else if (s.age > 7) sats.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------- behaviour
  function hop(v) {
    if (reduced || held || leap || A || jy > 0 || vjy > 0 || asleep) return;
    sq.x = Math.max(sq.x, 0.5); wake(1100);
    var top = Math.sqrt(2 * G * Math.max(10, floorY - 2 * B0 - 2));   // never out of the top of the window
    later('hop', function () { if (!on) return; jy = 0.01; vjy = Math.min(v || 290, top); sq.v = -6; wake(1800); }, 170);
  }
  function glanceAround() { var c = bodyC(), a = rnd(-2.6, -0.4); glance = { x: c.x + Math.cos(a) * 220, y: c.y + Math.sin(a) * 140 + 70, until: performance.now() + 2200 }; wake(2300); }
  function schedule() { clearTimeout(tm.idle); if (on) tm.idle = setTimeout(act, rnd(3500, 9000)); }
  // At rest it only looks about: a blink, a glance, a yawn. Long alone, it dozes off where it stands.
  function act() {
    tm.idle = 0; if (!on) return; schedule();
    if (document.hidden || held || asleep || sats.length || A) return;
    if (msg) { if (Math.random() < 0.5) blink(); else glanceAround(); return; }   // it stays by its words
    var idle = performance.now() - lastInput;
    if (idle > 150000) {
      if (playing) { stopPlaying(); return; }
      if (!atHome() && walk.tgt === null && !leap) { asleep = true; emo = ''; wake(400); }
      return;
    }
    if (walk.tgt !== null) return;
    if (atHome()) { attend(); return; }   // behind the logo there is nothing to show
    var r = Math.random();
    if (performance.now() - lookAt < 5000 || hover) { if (r < 0.5) blink(); return; }   // it is watching the pointer: no wandering looks
    if (r < 0.45) blink();
    else if (r < 0.65) glanceAround();
    else if (r < 0.73) setEmo('yawn', 1500);
    else if (r < 0.82) setEmo('wink', 1100);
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
    if (!on || held || atHome() || (leap && leap.angry)) return;
    var now = performance.now(); if (kind !== 'bad' && now - lastReact < 1200) return;
    lastReact = now;
    if (asleep) { asleep = false; emo = ''; }
    if (A && kind !== 'bad' && kind !== 'app') return;   // busy playing
    if (kind === 'app') { endAct(false); }
    if (info && info.rect) lookAtRect(info.rect, info.frame);
    if (kind === 'bad') { setEmo('worried', 2600); redUntil = now + 2600; later('red', function () { wake(900); }, 2700); jiggle(0.8); if (!reduced) sq.v += 3; }
    else if (kind === 'done') { setEmo('cheer', 2200); wiggleUntil = now + 1400; if (!reduced && now - lastBig > 8000 && !sats.length) { lastBig = now; splash(5, { party: true, v0: 220, v1: 380 }); } else hop(320); }
    else if (kind === 'good') { setEmo('cheer', 1600); hop(290); }
    else if (kind === 'tick') { setEmo('happy', 1100); hop(220); }
    else if (kind === 'app') { setEmo('wow', 1200); jiggle(0.5); }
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
    if (held) return shakes(held, now) >= 5 ? 'dizzy' : 'wow';
    if (A && A.mood && !(emo === 'worried' && now < emoUntil)) return A.mood;
    if (emo && now < emoUntil) return emo;
    if (asleep) return 'sleep';
    if (hover && !reduced) return 'love';
    var z = lean(); if (z.L && z.L < 150 && now - lookAt < 1800) return 'wide';
    return 'n';
  }
  function bodyC() {
    var m = ms.x, sy = clamp(1 - SOFT * (sq.x - (sq.s || 0)), squashMin(), 1.3), b = B0 * sy * m;
    var f = fr(), o = -jy - bob + py.x - b;
    return { x: Q.x + f.rx * px.x + f.dx * o, y: Q.y + f.ry * px.x + f.dy * o, a: A0 * m * clamp(1 / Math.sqrt(sy), 0.8, 1.35), b: b };
  }

  function squashMin() { return leap && leap.toss ? 0.58 : 0.72; }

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
  // Turned right over (a roll, the gear), it is drawn in whole quarter turns, so it is always the drawing you see from the front,
  // on its side or upside down: at any other angle the 3 px cells broke the face and the outline up.
  var flip = null;   // while the face is painted turned: { k: quarters, x, y: what it turns about, B: the body as it is drawn }
  function quarter() { return Math.abs(th.x) < 0.7 ? -1 : ((Math.round(th.x / (Math.PI / 2)) % 4) + 4) % 4; }   // -1: only leaning, at its own angle
  function fput(i, j, c) {
    if (flip) {
      var x = ox + (i + 0.5) * CELL - flip.x, y = oy + (j + 0.5) * CELL - flip.y, k = flip.k;
      var tx = k === 1 ? -y : k === 2 ? -x : y, ty = k === 1 ? x : k === 2 ? -y : -x;
      i = Math.floor((flip.x + tx - ox) / CELL); j = Math.floor((flip.y + ty - oy) / CELL);
    }
    var up = B; if (flip) B = flip.B;   // the outline is the turned one
    if (F(ox + (i + 0.5) * CELL, oy + (j + 0.5) * CELL) < -0.4) put(i, j, c);
    B = up;
  }
  function frect(i, j, w, h, c) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) fput(i + x, j + y, c); }
  // Behind the logo (and, in a game, the search box) means a hole in the canvas, cut to the screen pixel: cut by whole cells
  // the edge trembled as it went in and out. Carried or thrown, it is in front of everything.
  function cut(w, h) {
    var holes = (held && held.free) || (leap && leap.toss) ? [] : (logoR ? [logoR] : []).concat((A && A.occ) || []), d = '';
    // peeking over the logo, only what is above it shows: the arms would otherwise stick out at its sides before the head
    if (leap && leap.style === 'jump' && leap.t < leap.pre && logoR) holes = [{ l: logoR.l - 8, r: logoR.r + 8, t: logoR.t, b: logoR.b }];
    holes.forEach(function (o) {
      var l = Math.max(0, Math.round(o.l - ox)), t = Math.max(0, Math.round(o.t - oy)), r = Math.min(w, Math.round(o.r - ox)), b = Math.min(h, Math.round(o.b - oy));
      if (r > l && b > t) d += 'M' + l + ' ' + t + 'H' + r + 'V' + b + 'H' + l + 'Z';
    });
    var path = d ? "path(evenodd, 'M0 0H" + w + 'V' + h + 'H0Z' + d + "')" : '';
    if (path !== lastCut) { lastCut = path; cv.style.clipPath = path; }
  }
  function put(i, j, c) { if (i >= 0 && i < cw && j >= 0 && j < ch) u32[j * cw + i] = c; }
  function rect(i, j, w, h, c) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) put(i + x, j + y, c); }
  function gx(wx) { return Math.round((wx - ox) / CELL); }
  function gy(wy) { return Math.round((wy - oy) / CELL); }
  function face(mood, now) {
    var m = B.m; if (m < 0.55) return;
    var ink = pack(INK), wh = pack([255, 255, 255]), pink = pack([255, 92, 140]);
    var z = lean(), lx = 0, ly = 0;
    if (z.L > 6 && mood !== 'sleep') { lx = Math.abs(z.dx / z.L) > 0.3 ? (z.dx > 0 ? 1 : -1) : 0; ly = Math.abs(z.dy / z.L) > 0.4 ? (z.dy > 0 ? 1 : -1) : 0; }
    else if (Math.abs(walk.v) > 10 && mood !== 'sleep') { var sg = walk.v > 0 ? 1 : -1; lx = Math.abs(Q.fx) > 0.5 ? (Q.fx * sg > 0 ? 1 : -1) : 0; ly = Math.abs(Q.fy) > 0.5 ? (Q.fy * sg > 0 ? 1 : -1) : 0; }
    if (mood === 'worried' || mood === 'ouch' || mood === 'angry') { lx = 0; ly = 0; }
    // each feature hangs from its own point of the body, so it turns with it; a pixel outside the silhouette is not drawn
    var sp_ = B.a > 16 ? 2 : 1, vy_ = -B.b * 0.30 + ly * 1.7, hu = B.sh * 0.45 + lx * 1.8;
    var blink_ = now < blinkUntil && (mood === 'n' || mood === 'wide' || mood === 'happy');
    for (var s = -1; s <= 1; s += 2) {
      var ec = at(hu + s * (sp_ + 1) * CELL, vy_), ex = gx(ec.x) - 1, ey = gy(ec.y) - 1;
      var inner = s < 0 ? 1 : 0, outer = 1 - inner;
      if (blink_) frect(ex, ey + 1, 2, 1, ink);
      else if (mood === 'sleep' || (mood === 'yawn')) frect(ex - 1, ey + 1, 3, 1, ink);
      else if (mood === 'happy' || mood === 'cheer' || (mood === 'wink' && s > 0)) { var sx_ = s < 0 ? ex - 1 : ex; frect(sx_, ey, 3, 1, ink); fput(sx_, ey + 1, ink); fput(sx_ + 2, ey + 1, ink); }   // two closed arches, apart
      else if (mood === 'angry') {   // wedges: the brow falls to the middle
        var ow = s < 0 ? ex - 1 : ex + 2;
        fput(ow, ey, ink); fput(ow - s, ey, ink); frect(ex, ey + 1, 2, 2, ink);
      }
      else if (mood === 'ouch') { fput(ex + outer, ey, ink); fput(ex + inner, ey + 1, ink); fput(ex + outer, ey + 2, ink); fput(ex + inner, ey, ink); fput(ex + inner, ey + 2, ink); }
      else if (mood === 'love') { fput(ex - 1, ey, pink); fput(ex + 1, ey, pink); frect(ex - 1, ey + 1, 3, 1, pink); fput(ex, ey + 2, pink); }
      else if (mood === 'dizzy') { fput(ex - 1, ey, ink); fput(ex + 1, ey, ink); fput(ex, ey + 1, ink); fput(ex - 1, ey + 2, ink); fput(ex + 1, ey + 2, ink); }
      else if (mood === 'zap') { frect(ex - 1, ey - 1, 3, 4, wh); fput(ex, ey + 1, ink); }
      else {
        var h = (mood === 'wow' || mood === 'wide') ? 4 : 3, y0 = h === 4 ? ey - 1 : ey;
        frect(ex, y0, 2, h, ink); fput(ex, y0, wh);
        if (mood === 'worried') { fput(ex + (s < 0 ? 1 : 0), ey - 2, ink); fput(ex + (s < 0 ? 0 : 1), ey - 1, ink); }
      }
    }
    if (B.b < 8) return;
    var mc = at(hu, vy_ + 4 * CELL), fx = gx(mc.x), my = gy(mc.y) - 1;
    // glad moods (happy, cheer, wink, love) have no mouth: the eyes say it
    if (mood === 'wow') frect(fx - 1, my, 2, 2, ink);
    else if (mood === 'zap') frect(fx - 2, my - 1, 4, 3, ink);
    else if (mood === 'ouch') { frect(fx - 1, my + 1, 2, 1, ink); }
    else if (mood === 'yawn') frect(fx - 1, my - 1, 2, 3, ink);
    else if (mood === 'worried') { fput(fx - 2, my + 1, ink); frect(fx - 1, my, 2, 1, ink); fput(fx + 1, my + 1, ink); }
    else if (mood === 'dizzy') { fput(fx - 2, my, ink); fput(fx - 1, my + 1, ink); fput(fx, my, ink); fput(fx + 1, my + 1, ink); }
    // marks beside the head
    var mx = Math.max(B.a, B.b), bx = gx(B.cx + mx * 0.85), by = gy(B.cy - mx + 2);
    if (mood === 'angry') {   // the vein of a comic strip
      var c3 = pack([214, 46, 36]), vein = ['.o.o.', 'oo.oo', '.....', 'oo.oo', '.o.o.'];
      for (var r_ = 0; r_ < 5; r_++) for (var q_ = 0; q_ < 5; q_++) if (vein[r_][q_] === 'o') put(bx - 1 + q_, by - 4 + r_, c3);
    }
    if (mood === 'wow') { var c1 = pack([250, 170, 20]); rect(bx, by - 3, 1, 3, c1); put(bx, by + 1, c1); }
    if (mood === 'worried') {
      var c2 = pack([238, 70, 52]); rect(bx, by - 3, 1, 3, c2); put(bx, by + 1, c2);
      var sc = pack([120, 190, 255]), tx_ = gx(B.cx - mx * 0.95), ty_ = gy(B.cy - mx * 0.5); rect(tx_, ty_, 1, 2, sc); put(tx_, ty_ + 2, sc);
    }
    if (mood === 'sleep') {
      var zc = pack(mix(col, [255, 255, 255], 0.2));
      rect(bx, by - 1, 3, 1, zc); put(bx + 1, by, zc); rect(bx, by + 1, 3, 1, zc);
      rect(bx + 3, by - 5, 2, 1, zc); put(bx + 4, by - 4, zc); rect(bx + 3, by - 3, 2, 1, zc);
    }
  }

  // the gadgets, pixel by pixel. o = outline, w = white, s = shade, r = red, g/G = grey, k = dark ----------------------------
  var HUE = { o: INK, w: [255, 255, 255], s: [188, 208, 234], r: [232, 86, 70], g: [214, 220, 228], G: [146, 154, 172], k: [78, 70, 84] };
  var PACK = ['.oo.', 'orro', 'oggo', 'oggo', 'ogGo', 'oooo', '.kk.'];
  function sprite(i, j, rows) {
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) { var ch_ = rows[r][c]; if (ch_ !== '.') put(i + c, j + r, pack(HUE[ch_])); }
  }
  function at(u, v) { return { x: B.cx + u * B.rx + v * B.dx, y: B.cy + u * B.ry + v * B.dy }; }   // a point of the body, on screen
  function line(a, b, c) { var n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / CELL) || 1; for (var k = 0; k <= n; k++) put(Math.floor((a.x + (b.x - a.x) * k / n - ox) / CELL), Math.floor((a.y + (b.y - a.y) * k / n - oy) / CELL), c); }
  // a canopy standing on (cx, cy): two colours in bands, a scalloped hem, darker toward the rim
  function canopy(cx_, cy_, W, H, c1, c2, bands) {
    if (W < 4 || H < 3) return;
    var ci = gx(cx_), cj = gy(cy_), ni = Math.ceil(W / CELL), nj = Math.ceil(H / CELL);
    for (var j = -nj; j <= 0; j++) for (var i = -ni; i < ni; i++) {
      var p = (i + 0.5) * CELL / W, q = (j - 0.5) * CELL / H, rr = p * p + q * q;
      if (rr > 1.04 || q > -0.02 - 0.16 * Math.abs(Math.sin(p * Math.PI * bands / 2))) continue;
      var col_ = Math.floor((p + 1) * bands / 2) % 2 ? c2 : c1;
      put(ci + i, cj + j, pack(rr > 0.7 ? mix(col_, [0, 0, 0], 0.22) : q < -0.55 && p < 0 ? mix(col_, [255, 255, 255], 0.28) : col_));
    }
  }
  function balloon(c, rx_, ry_) {
    if (rx_ < 2) return;
    var ci = gx(c.x), cj = gy(c.y), ni = Math.ceil(rx_ / CELL), nj = Math.ceil(ry_ / CELL);
    for (var j = -nj; j < nj; j++) for (var i = -ni; i < ni; i++) {
      var p = (i + 0.5) * CELL / rx_, q = (j + 0.5) * CELL / ry_, rr = p * p + q * q; if (rr > 1.05) continue;
      put(ci + i, cj + j, pack(Math.hypot(p + 0.38, q + 0.42) < 0.24 ? [255, 236, 232] : rr > 0.68 && p + q > 0 ? [190, 60, 50] : [232, 86, 70]));
    }
    rect(ci - 1, cj + nj, 2, 1, pack([190, 60, 50]));
  }
  // what goes behind the body: smoke, jetpack and flame, canopies and their strings, the balloon
  function drawGear(now) {
    var i;
    for (i = 0; i < parts.length; i++) { var p = parts[i], f = 1 - p.age / p.life; if (!p.front) rect(Math.floor((p.x - ox) / CELL), Math.floor((p.y - oy) / CELL), p.n, p.n, pack(p.col, Math.round(255 * clamp(f * 1.4, 0, 1)))); }
    if (!gear) return;
    var k = gear.kind, shut = gear.out < 0 ? 0 : clamp(gear.out / 0.4, 0, 1), o = gear.open * (1 - shut), pop = o < 1 ? o * (1 + 0.5 * (1 - o)) : 1, str = pack(INK, 190), m = B.m;
    if (o <= 0.05) return;
    if (k === 'rocket') {
      var rows = o < 0.55 ? PACK.slice(0, 1 + Math.floor(o * 8)) : PACK, lit = leap && gear.age > PRE.rocket * 0.5 && shut === 0;
      for (i = -1; i <= 1; i += 2) {
        var n = at(i * (B.a + 7), -3), ci = gx(n.x) - 2, cj = gy(n.y) - 3;
        sprite(ci, cj, rows);
        if (lit) {   // the flame flickers: yellow at the nozzle, orange, a red tip
          var len = 3 + ((Math.floor(now / 180) + (i > 0 ? 1 : 0)) % 3);
          rect(ci + 1, cj + 7, 2, 2, pack([255, 222, 80])); rect(ci + 1, cj + 9, 2, len - 3, pack([255, 142, 38])); put(ci + 1 + (Math.floor(now / 360) % 2), cj + 6 + len, pack([232, 86, 70]));
        }
      }
    } else if (k === 'chute') {
      var cy_ = -B.b - 22, c0 = at(0, cy_);
      line(at(-B.a - 3, -1), at(-24 * pop, cy_), str); line(at(B.a + 3, -1), at(24 * pop, cy_), str); line(at(-6, -B.b + 2), at(-8 * pop, cy_ - 2), str); line(at(6, -B.b + 2), at(8 * pop, cy_ - 2), str);
      canopy(c0.x, c0.y, 29 * pop * m, 21 * pop * (1 - 0.6 * shut), [255, 122, 26], [255, 240, 214], 5);
    } else if (k === 'umbrella') {
      var top = at(2, -B.b - 17);
      line(at(B.a + 1, 0), at(B.a - 1, -6), str); line(at(B.a - 1, -6), at(2, -B.b - 17), str);
      canopy(top.x, top.y, 23 * pop * m, 16 * pop, [142, 111, 207], [255, 111, 168], 4);
      var tip = at(2, -B.b - 17 - 17 * pop); put(gx(tip.x) - 1, gy(tip.y), pack(INK)); put(gx(tip.x) - 1, gy(tip.y) - 1, pack(INK));
    } else if (k === 'balloon') {
      var sw = Math.sin(gear.age * 2.4) * 3, bc = at(10 + sw - th.x * 14, -B.b - 26 * pop - 4);
      line(at(B.a + 1, 0), { x: bc.x, y: bc.y + 13 * pop }, str);
      balloon(bc, 11 * pop * (1 - shut), 13 * pop * (1 - shut)); gear.at = bc;
    }
  }

  // ---------------------------------------------------------------- draw
  // Steady pixels. A spring moving by fractions of a cell only switched single cells on and off (a strobe), so what shapes the
  // drawing is held in whole steps: it changes when the spring has gone most of the way to the next one, and does not go back
  // for less than that. A value at rest is step 0, so the resting drawing is exact.
  var held_ = {};
  function still(k, v, step) { var h = held_[k] || 0; if (Math.abs(v - h * step) > step * 0.8) h = held_[k] = Math.round(v / step); return h * step; }
  function room(need, have) { return have >= need && have - need < 32 ? have : Math.ceil(need / 16) * 16; }
  function render() {
    if (!cv) return;
    var now = performance.now(), mood = curMood(now), m = ms.x;
    var sqe = sq.x - (sq.s || 0), sy = clamp(1 - SOFT * sqe, squashMin(), 1.35), sx = clamp(1 / Math.sqrt(sy), 0.8, 1.35);
    var qt = quarter(), tn = qt >= 0, a = (A0 + still('a', A0 * ((tn ? 1 : sx) - 1), 1)) * m, b = (B0 + still('b', B0 * ((tn ? 1 : sy) - 1), 1)) * m, o_ = -jy - still('bob', bob, CELL) + py.x - b,
        an = still('th', th.x, 0.09), f_ = tn ? { rx: [1, 0, -1, 0][qt], ry: [0, 1, 0, -1][qt], dx: [0, -1, 0, 1][qt], dy: [1, 0, -1, 0][qt] } : { rx: Math.cos(an), ry: Math.sin(an), dx: -Math.sin(an), dy: Math.cos(an) }, cxw = Q.x + f_.rx * px.x + f_.dx * o_, cyw = Q.y + f_.ry * px.x + f_.dy * o_, rc = Math.max(1.5, Math.min(a, b) * 0.58);
    // the shape is worked out about the same whole pixel the grid is laid from: a fraction between the two boiled the edge every frame
    var fx_ = cxw - Math.round(cxw), fy_ = cyw - Math.round(cyw); cxw -= fx_; cyw -= fy_;
    var dist = Math.hypot(px.x, py.x), sb = clamp((dist - 5) / 30, 0, 1);
    var armR = 3.4 * m, shr = tn ? 0 : still('sh', sh.x, 1.5);
    B = { cx: cxw, cy: cyw, a: a, b: b, rc: rc, sh: shr, rx: f_.rx, ry: f_.ry, dx: f_.dx, dy: f_.dy, ax: Q.x - fx_, ay: Q.y - fy_, nx: Q.nx, ny: Q.ny, m0: tn ? 0 : still('m0', jm[0].x * m * 0.45, 1), m1: tn ? 0 : still('m1', jm[1].x * m * 0.45, 1), m2: tn ? 0 : still('m2', jm[2].x * m * 0.45, 1), m: m,
          nw: 2.6 * m, nh: 2.1 * m * clamp((sy - 0.72) / 0.28, 0, 1), sb: sb, bw: Math.max(1, A0 * 0.95 * m * sb), rn: Math.max(0.5, a * 0.6 * (1 - clamp(dist / 320, 0, 0.7)) * sb),
          cr: null, arm: null };
    // the drop and the arms are parts of the body: they turn with it and their springs never carry them off it
    var cr_ = at(2.6 * m + still('crx', clamp(crX.x, -2, 2), 1.5), -b + 0.5 * m - still('cry', clamp(crY.x, -3, 2.5), 1.5));
    B.cr = { x: cr_.x, y: cr_.y, r: 3.4 * m };
    B.arm = [0, 1].map(function (i) { var h = at((i ? 1 : -1) * (a + 1.1) + still('ax' + i, clamp(armX[i].x, -1.6, 1.6), 1.5), 1.5 + still('ay' + i, clamp(armY[i].x, -8, 5), CELL)); return { x: h.x, y: h.y, r: armR }; });
    // extent of everything painted
    var R = Math.max(a, b) + 20, x0 = Math.min(cxw - R, Q.x - 24), x1 = Math.max(cxw + R, Q.x + 24), y0 = Math.min(cyw - R - 6, Q.y - 24), y1 = Math.max(cyw + R, Q.y + 10), i;
    for (i = 0; i < sats.length; i++) { x0 = Math.min(x0, sats[i].x - sats[i].r - 8); x1 = Math.max(x1, sats[i].x + sats[i].r + 8); y0 = Math.min(y0, sats[i].y - sats[i].r - 8); }
    if (gear) { x0 = Math.min(x0, cxw - a - 42); x1 = Math.max(x1, cxw + a + 42); y0 = Math.min(y0, cyw - b - 66); y1 = Math.max(y1, cyw + b + 26); }
    for (i = 0; i < parts.length; i++) { x0 = Math.min(x0, parts[i].x - 8); x1 = Math.max(x1, parts[i].x + 12); y0 = Math.min(y0, parts[i].y - 8); y1 = Math.max(y1, parts[i].y + 12); }
    var bx = A && A.box ? A.box() : null;
    if (bx) { x0 = Math.min(x0, bx[0]); y0 = Math.min(y0, bx[1]); x1 = Math.max(x1, bx[2]); y1 = Math.max(y1, bx[3]); }
    if (leap && leap.toss) y1 = Math.max(y1, innerHeight);
    y0 = Math.max(y0, -40);
    // the grid is laid from the body's own centre, in whole screen pixels: the art keeps its shape and moves a pixel at a time
    var ax_ = Math.round(cxw), ay_ = Math.round(cyw);
    ox = ax_ - Math.ceil((ax_ - x0) / CELL) * CELL; oy = ay_ - Math.ceil((ay_ - y0) / CELL) * CELL;
    var W = room(Math.ceil((x1 - ox) / CELL), cw), H = room(Math.ceil((y1 - oy) / CELL), ch);
    if (W !== cw || H !== ch || !img) { cw = W; ch = H; cv.width = W; cv.height = H; img = cx.createImageData(W, H); u32 = new Uint32Array(img.data.buffer); cv.style.width = W * CELL + 'px'; cv.style.height = H * CELL + 'px'; }
    else u32.fill(0);
    cv.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
    cut(W * CELL, H * CELL);
    var cBase = pack(col), cLight = pack(mix(col, [255, 255, 255], 0.3)), cDark = pack(mix(col, [0, 0, 0], 0.2)), e = CELL * 0.8, j;
    // shadow on the floor
    var shown = held || sats.length || leap || A || showing();   // all behind the logo: nothing to paint
    if (shown || gear || parts.length) drawGear(now);
    if (A && A.draw) A.draw(false);
    var xr = A ? A.xray : 0;   // electrocuted: the skeleton shows in one frame, a white-hot body in the next
    if (xr) { cBase = pack(xr === 1 ? [38, 40, 52] : [255, 244, 150]); cLight = pack(xr === 1 ? [70, 76, 96] : [255, 255, 225]); cDark = pack(xr === 1 ? [20, 20, 28] : [240, 205, 70]); }
    var sw = A0 * m * 0.95 * (1 - clamp((jy + Math.max(0, air)) / 60, 0, 0.7)), sc = pack([0, 0, 0], 40), scx = Math.round(cxw) + still('sdw', Q.x + px.x * 0.6 - cxw, CELL), onFloor = !leap && shown && !(held && held.free) && !(A && A.noShadow);
    for (j = 0; onFloor && j < H; j++) {
      var wy = oy + (j + 0.5) * CELL; if (wy < floorY - 0.5 || wy > floorY + CELL * 1.6) continue;
      var half = sw * Math.sqrt(Math.max(0, 1 - Math.pow((wy - floorY) / (CELL * 1.6), 2)));
      for (i = 0; i < W; i++) { var wx0 = ox + (i + 0.5) * CELL; if (Math.abs(wx0 - scx) < half) u32[j * W + i] = sc; }
    }
    if (leap && leap.toss) {   // thrown: its shadow runs along the bottom of the window, smaller and fainter the higher it is
      var near = 1 - clamp((innerHeight - 2 - leap.y) / 520, 0, 0.75), wide = A0 * m * 1.1 * near, ink_ = pack([0, 0, 0], Math.round(64 * near));
      for (j = gy(innerHeight - 5); j <= gy(innerHeight - 2); j++) for (i = 0; i < W; i++) { if (j >= 0 && j < H && !u32[j * W + i] && Math.abs(ox + (i + 0.5) * CELL - leap.x) < wide) u32[j * W + i] = ink_; }
    }
    // the distance field is only worked out around the body and its droplets, however far the things it plays with are
    var R2 = Math.max(a, b) + 14, bx0 = cxw - R2, bx1 = cxw + R2, by0 = cyw - R2, by1 = cyw + R2;
    if (sats.length || sb > 0.02) { bx0 = by0 = -1e9; bx1 = by1 = 1e9; }
    var i0 = Math.max(0, Math.floor((bx0 - ox) / CELL)), i1 = Math.min(W, Math.ceil((bx1 - ox) / CELL)), j0 = Math.max(0, Math.floor((by0 - oy) / CELL)), j1 = Math.min(H, Math.ceil((by1 - oy) / CELL));
    for (j = j0; shown && j < j1; j++) {
      var wy2 = oy + (j + 0.5) * CELL;
      for (i = i0; i < i1; i++) {
        var wx = ox + (i + 0.5) * CELL, f = F(wx, wy2); if (f >= 0) continue;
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
    if (shown && xr === 1) skeleton(); else if (shown && !(A && A.noFace)) {
      if (qt > 0) {   // painted upright, then each cell carried a quarter turn round with the body
        flip = { k: qt, x: Math.round(cxw), y: Math.round(cyw), B: B }; B = Object.assign({}, B, { rx: 1, ry: 0, dx: 0, dy: 1 });
        face(mood, now); B = flip.B; flip = null;
      } else face(mood, now);
    }
    if (A && A.draw) A.draw(true);
    if (leap && leap.daze) stars(now);
    for (i = 0; i < parts.length; i++) { var pt = parts[i]; if (pt.front) rect(Math.floor((pt.x - ox) / CELL), Math.floor((pt.y - oy) / CELL), pt.n, pt.n, pack(pt.col, Math.round(255 * clamp((1 - pt.age / pt.life) * 1.6, 0, 1)))); }
    cx.putImageData(img, 0, 0);
    words();
    // it can be caught in mid-air, except when it is fleeing
    if (hit) {
      var hw = Math.round(2 * (Math.abs(f_.rx) * a + Math.abs(f_.dx) * b) + 10), hh = Math.round(2 * (Math.abs(f_.ry) * a + Math.abs(f_.dy) * b) + 6);
      var box = { l: Math.round(cxw - hw / 2), t: Math.round(cyw - hh / 2 + 2) }; box.r = box.l + hw; box.b = box.t + hh;
      var vis = held || (showing() && !(leap && leap.scared));
      if (vis && !held) { box = clear(box); vis = !!box; }   // it never takes a click that belongs to a control
      hit.style.display = vis ? 'block' : 'none';
      if (vis) { hit.style.width = box.r - box.l + 'px'; hit.style.height = box.b - box.t + 'px'; hit.style.transform = 'translate(' + box.l + 'px,' + box.t + 'px)'; }
    }
  }
  // the part of a box that lies on no control of the banner (null when nothing is left to hold)
  function clear(q) {
    var list = controls(); if (logoR) list.push(logoR);   // the logo keeps every click: pressing it on and on must not catch Dotty
    for (var i = 0; i < list.length && q; i++) {
      var o = list[i];
      if (o.l >= q.r || o.r <= q.l || o.t >= q.b || o.b <= q.t) continue;
      var cut = [{ l: q.l, r: o.l, t: q.t, b: q.b }, { l: o.r, r: q.r, t: q.t, b: q.b }, { l: q.l, r: q.r, t: q.t, b: o.t }, { l: q.l, r: q.r, t: o.b, b: q.b }], best = null, area = 40;
      cut.forEach(function (c) { var s_ = Math.max(0, c.r - c.l) * Math.max(0, c.b - c.t); if (c.r - c.l >= 6 && c.b - c.t >= 6 && s_ > area) { area = s_; best = c; } });
      q = best;
    }
    return q;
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
  function pickUp(h) {
    h.moved = true; clearTimeout(tm.flee); liftOff(); var bc = bodyC();
    h.gx = h.sx - bc.x; h.gy = h.sy - bc.y; h.free = true;   // where on the body it was grabbed
    carX.x = Q.x; carX.v = 0; carY.x = Q.y; carY.v = 0; setEmo('wow', 600);
  }
  function down(e) {
    if (e.button) return; e.preventDefault(); input(); if (leap && leap.scared) return;
    if (A && A.click && A.click()) return;   // a game of its own (found you!)
    endAct(false); pending = null;
    try { hit.setPointerCapture(e.pointerId); } catch (x) {}
    var now = performance.now(), caught = leap; held = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, trail: [{ x: e.clientX, y: e.clientY, t: now }], moved: false, ex: e.clientX, ey: e.clientY, dx: 0, dy: 0, turns: [], scared: false };
    if (walk.tgt !== null) held.was = { tgt: walk.tgt, then: walk.then };
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null;
    if (!(caught && caught.toss)) base = caught ? { kind: caught.kind, x: caught.T.x } : { kind: atHome() ? 'home' : spec.kind, x: walk.x };   // its place: where it goes back to
    if (caught) { leap = null; sq.s = 0; gearOff(); pickUp(held); }
    hit.addEventListener('pointermove', moveH); hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up); hit.addEventListener('lostpointercapture', up);
    wake(600);
  }
  function moveH(e) {
    if (!held) return; var now = performance.now();
    held.x = e.clientX; held.y = e.clientY;
    held.trail.push({ x: e.clientX, y: e.clientY, t: now }); if (held.trail.length > 24) held.trail.shift();
    if (!held.moved && Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 5) pickUp(held);
    lastInput = now; wake(300);
    turn(held, 'x', 'ex', 'dx', now); turn(held, 'y', 'ey', 'dy', now);
    if (!held.scared && shakes(held, now) >= SHAKEN) { held.scared = true; scare(); }
  }
  // A turn of the pointer: it went back STROKE px from the furthest point of its last stroke. Small wobbles and wide sweeps are not shakes.
  function turn(h, k, ext, dir, now) {
    var v = h[k], d = v - h[ext];
    if (!h[dir]) { if (Math.abs(d) >= STROKE) { h[dir] = d > 0 ? 1 : -1; h[ext] = v; } }
    else if (d * h[dir] >= 0) h[ext] = v;
    else if (Math.abs(d) >= STROKE) { h[dir] = -h[dir]; h[ext] = v; h.turns.push(now); }
  }
  function shakes(h, now) { while (h.turns.length && now - h.turns[0] > 1400) h.turns.shift(); return h.turns.length; }
  function release(h) { try { hit.releasePointerCapture(h.id); } catch (x) {} hit.removeEventListener('pointermove', moveH); hit.removeEventListener('pointerup', up); hit.removeEventListener('pointercancel', up); hit.removeEventListener('lostpointercapture', up); }
  // Shaken too much: it breaks free, goes pale, and flies home behind the logo; it stays in for a while.
  function scare() {
    var h = held; if (h) { held = null; release(h); }
    var now = performance.now(); playing = false; grabs = []; throws = []; cool = now + 30000;
    setEmo('worried', 2600); redUntil = now + 2800; later('red', function () { wake(900); }, 2900); jiggle(1.6); sq.v += 5;
    if (reduced) { setSpec(HOMEZ); walk.x = hx; setPose(); return; }
    liftOff(); if (flyTo('home', 0, 'rocket', 0.75) && leap) leap.scared = true;
  }
  // The hand's speed as it let go, over the last tenth of a second. Held still before letting go: none.
  function fling(t, now) {
    var last = t[t.length - 1], first = last, i;
    if (now - last.t > 90) return { x: 0, y: 0 };
    for (i = t.length - 1; i >= 0 && last.t - t[i].t <= 100; i--) first = t[i];
    var dt = Math.max(0.016, (last.t - first.t) / 1000), x = (last.x - first.x) / dt, y = (last.y - first.y) / dt, s = Math.hypot(x, y), k = s > FASTEST ? FASTEST / s : 1;
    return { x: x * k, y: y * k };
  }
  function temper(now) { playing = false; grabs = []; throws = []; cool = now + 30000; angryUntil = now + 14000; setEmo('angry', 14000); }
  function up(e) {
    if (!held) return; var h = held; held = null; release(h);
    var now = performance.now();
    if (!h.moved) {
      if (now - lastPoke < 380) { lastPoke = 0; splash(7, { party: true }); setEmo('wow', 1100); }
      else { lastPoke = now; setEmo('ouch', 700); jiggle(1.2); if (!reduced) { vjy = 200; jy = 0.01; } }
      pokes = now - pokeAt < 2500 ? pokes + 1 : 1; pokeAt = now;
      if (pokes >= 5) { pokes = 0; setEmo('dizzy', 1500); }
      if (h.was) walkTo(h.was.tgt, h.was.then); else perch();   // on with what it was doing
    } else {
      grabs = grabs.filter(function (t) { return now - t < 20000; }); grabs.push(now);
      if (reduced) {
        if (grabs.length >= GRABS) { scare(); wake(2500); return; }
        walk.x = base ? base.x : hx; setPose(); th.x = th.v = 0; cvx = cvy = 0; setEmo('wow', 500);
      } else {
        var v = fling(h.trail, now), thrown = Math.hypot(v.x, v.y) > THROWN, mad;
        throws = throws.filter(function (t) { return now - t < 60000; }); if (thrown) throws.push(now);
        mad = throws.length >= TEMPER || grabs.length >= GRABS;   // thrown, or just pulled about, again and again
        if (mad) temper(now); else setEmo('wow', 700);
        if (thrown) toss(v, mad); else goBack(mad);
      }
    }
    wake(2500);
  }
  function menu(x, y) {
    if (typeof ctxOpen !== 'function') return;
    var games = reduced ? [] : [
      playing ? { label: 'Stop playing', act: stopPlaying } : { label: 'Play', act: function () { play(); } },
      { label: 'Games', sub: ACTS.map(function (n) { return { label: ACTNAMES[n], act: function () { play(n); } }; }) }
    ];
    ctxOpen([{ hd: 'Dotty' }].concat(games, [
      { label: 'Splash', act: function () { endAct(false); splash(7, { party: true }); } },
      { label: 'Colour', sub: [{ label: 'Next colour (' + PALN[(palIdx + 1) % PAL.length] + ')', act: nextColour }, { label: 'Colour from the page', check: !lock, act: themeColour }] },
      { sep: true },
      { label: 'Hide Dotty', act: function () { set(false); } }
    ]), x, y + 18);   // under it, not over it
  }
  function nextColour() { palIdx = (palIdx + 1) % PAL.length; lock = palIdx > 0; try { localStorage.setItem(KEYC, String(palIdx)); } catch (e) {} wake(1500); }
  function themeColour() { palIdx = 0; lock = false; try { localStorage.setItem(KEYC, '0'); } catch (e) {} wake(1500); }

  // ---------------------------------------------------------------- what it has to say
  // Read from where Labbook keeps its bench timers and from the rail's own health row; nothing is written to either.
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function seen() { try { return JSON.parse(store(SEEN) || '{}') || {}; } catch (e) { return {}; } }
  function markSeen(k) { var s_ = seen(), keys = Object.keys(s_); if (keys.length > 40) delete s_[keys[0]]; s_[k] = 1; store(SEEN, JSON.stringify(s_)); }
  function clock(ms) {
    var s_ = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s_ / 3600), m = Math.floor(s_ % 3600 / 60), q = s_ % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (q < 10 ? '0' : '') + q;
  }
  function message() {
    var t = [], s_ = seen(), n = Date.now(), done = null, running = null, i;
    try { t = JSON.parse(store('lb_timers') || '[]') || []; } catch (e) {}
    for (i = 0; i < t.length; i++) {
      var q = t[i]; if (!q || !q.ends) continue;
      if (q.ends <= n) { if (!s_[q.id] && n - q.ends < 864e5 && (!done || q.ends > done.ends)) done = q; }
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
  // Its place: beside the logo (past the crumb with an app open), else the gap above Sync. It stands there, looking and saying what
  // it has to say; it leaves only to play, when told to, and comes back.
  function post() { var z = zoneOf('banner') || zoneOf('rail'); return z ? { z: z, x: restX(z) } : null; }
  function atPost() { var z = spec.kind === 'banner' || spec.kind === 'rail' ? zoneOf(spec.kind) : null; return !!z && !held && !leap && !A && walk.tgt === null && Math.abs(walk.x - restX(z)) < 3; }
  function attend() {
    if (!on || held || leap || A || pending || walk.tgt !== null || performance.now() < cool) return;
    if (!msg && (playing || !auto)) return;
    var p = post(); if (!p || (spec.kind === p.z.kind && Math.abs(walk.x - p.x) < 3)) return;
    if (asleep) wakeUp();
    clearTimeout(tm.perch); awaySince = performance.now();
    if (reduced) { setSpec(p.z); walk.x = p.x; setPose(); wake(300); }
    else if (atHome()) emerge(p.z, p.x);
    else if (spec.kind === p.z.kind && Math.abs(walk.x - p.x) < 160) walkTo(p.x, words);
    else flyTo(p.z.kind, p.x);
  }
  function refresh() {
    if (!on) return;
    var was = msg; msg = message();
    var news = msg && (!was || was.type !== msg.type || was.key !== msg.key);
    if (news) {
      clearTimeout(tm.perch); pending = null; endAct(false);
      if (msg.type !== 'timer') later('news', function () { if (on && msg) react(msg.type === 'done' ? 'done' : 'bad'); }, 1800);   // once it is out
    }
    attend();
    if (was && !msg && !atHome()) perch();   // on with its life
    words();
    // the countdown ticks only while there is one
    if (msg && msg.type === 'timer') later('tick', refresh, 1000); else clearTimeout(tm.tick);
  }
  function words() {
    if (!say) return;
    var z = msg && atPost() ? zoneOf(spec.kind) : null, x = z ? Math.round(restX(z)) + 30 : 0, room = z ? z.x1 + 16 - x : 0;
    say.style.display = room >= 60 ? '' : 'none';
    if (hit) hit.title = msg ? msg.text + (msg.tip ? '\n' + msg.tip : '') : '';
    if (room < 60) return;
    if (say.textContent !== msg.text) say.textContent = msg.text;
    say.title = hit ? hit.title : '';
    say.classList.toggle('hot', msg.type !== 'timer');
    say.style.maxWidth = room + 'px';
    say.style.transform = 'translate(' + x + 'px,' + (z.floorY - 23) + 'px)';
  }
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

  // @play

  // ---------------------------------------------------------------- on / off
  function addL(t, ev, fn, o) { t.addEventListener(ev, fn, o); listeners.push([t, ev, fn, o]); }
  // Settings has no Dotty switch until it has been brought out once (the key is written then).
  function sync() {
    var found = on; try { found = found || localStorage.getItem(KEY) !== null; } catch (e) {}
    var row = document.getElementById('dotty-set'), chk = document.getElementById('dotty-chk');
    if (row) row.hidden = !found; if (chk) chk.checked = on;
  }
  function set(v, quiet) {
    v = !!v; if (v === on) return on;
    try { if (!quiet) localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
    if (v) start(); else stop();
    sync();
    return on;
  }
  function start() {
    on = true; readHome();
    var sv = null; try { sv = localStorage.getItem(KEYC); } catch (e) {}
    palIdx = sv === null ? 1 : (parseInt(sv, 10) || 0); lock = palIdx > 0 && !!PAL[palIdx]; col = target().slice();
    cv = document.createElement('canvas'); cv.className = 'dotty-cv'; cv.setAttribute('aria-hidden', 'true'); cv.setAttribute('data-dotty', '1');
    document.body.appendChild(cv); document.body.classList.add('dotty-on'); cx = cv.getContext('2d'); img = null; cw = ch = 0; mkHit();
    say = document.createElement('button'); say.type = 'button'; say.className = 'dotty-say'; say.setAttribute('data-dotty', '1'); say.style.display = 'none';
    say.addEventListener('click', goThere); document.body.appendChild(say); msg = null; errSince = 0; sessionNeed = '';
    addL(window, 'storage', function (e) { if (e.key === 'lb_timers') refresh(); });
    px = sp(); py = sp(); sq = sp(); sh = sp(); jm = [sp(), sp(), sp()]; armY = [sp(), sp()]; armX = [sp(), sp()]; ms = sp(); ms.x = reduced ? 1 : 0.05;
    jy = vjy = 0; air = 0; A = null; pending = null; lastPlay = ''; playing = false; restUntil = 0; sats = []; held = null; hover = false; asleep = false; walk = { x: 38, tgt: null, v: 0, ph: 0, then: null }; th = sp(); awaySince = 0; leap = null; gear = null; parts = []; bob = 0; base = null; grabs = []; throws = []; angryUntil = 0; cool = 0; zones = []; crX = sp(); crY = sp(); PLACED = false; place(true); emo = ''; look = null; glance = null; lastInput = performance.now();
    addL(window, 'pointermove', function (e) { setLook(e.clientX, e.clientY); }, { passive: true });
    addL(window, 'pointerdown', function () { input(); }, { passive: true, capture: true });
    addL(window, 'keydown', function () { input(); }, { passive: true });
    addL(window, 'resize', function () { endAct(false); place(); wake(500); });
    watchMenus();
    addL(document, 'visibilitychange', function () { if (!document.hidden) wake(400); });
    try { mo = new MutationObserver(function () { readHome(); wake(300); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-skin'] }); } catch (e) {}
    try { mo2 = new MutationObserver(function () { later('rail', function () { if (on) place(); }, 300); }); mo2.observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    tm.sup = setInterval(function () { if (!on || document.hidden) return; var o = hx + floorY + zones.length * 1e4; place(); frames(); refresh(); if (o !== hx + floorY + zones.length * 1e4) wake(300); }, 1500);
    frames(); wake(2200); schedule();
  }
  function stop() {
    playing = false; endAct(false); pending = null; on = false; cancelAnimationFrame(raf); raf = 0;
    for (var k in tm) { clearTimeout(tm[k]); clearInterval(tm[k]); } tm = {};
    listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} }); listeners = [];
    docs.forEach(function (doc) { try { delete doc.__dotty; } catch (e) {} }); docs = [];
    if (mo) { mo.disconnect(); mo = null; } if (mo2) { mo2.disconnect(); mo2 = null; }
    watchers.forEach(function (o) { try { o.disconnect(); } catch (e) {} }); watchers = [];
    if (hit) { hit.remove(); hit = null; } if (say) { say.remove(); say = null; } msg = null; if (cv) { cv.remove(); cv = null; }
    document.body.classList.remove('dotty-on'); sats = []; gear = null; parts = []; leap = null; held = null; hover = false; img = null;
    try { if (typeof ctxClose === 'function') ctxClose(); } catch (e) {}
  }
  function state() {
    var c = bodyC(), now = performance.now(), z = lean();
    return { playing: playing, msg: msg ? { type: msg.type, text: msg.text } : null, on: on, running: !!raf, x: c.x, y: c.y, a: c.a, b: c.b, home: { x: hx, y: hom.y }, off: Math.hypot(px.x, py.x), jy: jy, sats: sats.length, asleep: asleep, held: !!held,
             hits: hit ? 1 : 0, glancing: !!(glance && now < glance.until), emo: emo && now < emoUntil ? emo : '', mood: on ? curMood(now) : '', lean: { x: px.x, sh: sh.x },
             look: { x: z.dx, y: z.dy }, walking: walk.tgt !== null || Math.abs(walk.v) > 1, act: A ? A.name : '', air: air, leaping: !!leap, thrown: !!(leap && leap.toss), style: leap ? leap.style : null, dur: leap ? leap.pre + leap.dur : 0, gear: gear ? gear.kind : null, gearOpen: gear ? gear.open : 0, parts: parts.length, moving: false, kind: spec.kind, zones: zones, atHome: on ? atHome() : true, frame: B ? [B.rx, B.ry] : null, shown: on ? !!(held || sats.length || leap || showing()) : false, logo: logoR, spec: spec, theta: th.x, anchor: { x: Q.x, y: Q.y }, away: on ? !atHome() : false, col: col.slice(0, 3).map(Math.round), sq: sq.x, mass: ms.x };
  }
  function init() {
    sync();
    try { if (localStorage.getItem(KEY) === '1') setTimeout(function () { set(true, true); }, 900); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return {
    set: set, isOn: function () { return on; }, sync: sync, summon: summon, state: state, react: react, burst: function () { splash(7, { party: true }); }, play: play, stop: stopPlaying,
    _t: { refresh: refresh, needDelay: function (ms) { needDelay = ms; }, springs: function () { return { px: px, py: py, sq: sq, sh: sh, j0: jm[0], j1: jm[1], j2: jm[2], a0: armY[0], a1: armY[1], x0: armX[0], x1: armX[1], ms: ms, th: th, crX: crX, crY: crY, walk: walk, jy: jy, vjy: vjy }; }, auto: function (v) { auto = !!v; }, walkTo: walkTo, goHome: goHome, stroll: stroll, spec: function () { return spec; }, place: place, step: function (dt, n) { var b = false; for (var i = 0; i < (n || 1); i++) b = step(dt); render(); return b; }, hop: hop, splash: splash, sleep: function () { asleep = true; emo = ''; wake(400); }, peek: function (dx) { var z = zoneOf('banner'); if (!z || !z.adj) return false; setSpec(z); walk.x = hx + dx; walk.tgt = null; setPose(); wake(300); return true; }, out: function (k) { var z = k ? zoneOf(k) : chooseZone(); return outing(z); }, emerge: function (k) { return emerge(zoneOf(k || 'banner')); }, flyTo: flyTo, lift: function (x, y) { liftOff(); Q.x = x; Q.y = y; walk.x = x; leap = null; gear = null; }, flee: flee, scare: scare, toss: function (x, y, vx, vy, mad) { base = { kind: spec.kind, x: walk.x }; liftOff(); Q.x = x; Q.y = y; walk.x = x; if (mad) temper(performance.now()); toss({ x: vx, y: vy }, !!mad); }, act: function (n) { return startAct(n); }, acts: ACTS, a: function () { return A; }, end: function () { endAct(false); }, poke: function () { lastPoke = 0; setEmo('ouch', 700); jiggle(1.2); }, setLook: setLook, body: bodyC, drawn: function () { return B; }, frames: frames }
  };
})();
