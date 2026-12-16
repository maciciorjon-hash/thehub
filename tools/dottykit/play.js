  // ---------------------------------------------------------------- games (tools/dottykit/play.js)
  // A game is a generator: each `yield` is one physics step and hands back its dt, so a game runs on the same clock as the body and
  // stops with the loop. While one runs it owns walk.x (which may go behind the search box and Settings), `air` (height above the
  // floor) and the fields of A: mood, rot (tilt), spin, occ (rects it is hidden behind), draw/box (its things) and off (clean up).
  var ACTS = ['seek', 'ball', 'zap', 'gear', 'swing', 'rope', 'roll', 'dash', 'search', 'nap'], bag = [];
  var ACTNAMES = { seek: 'Hide and seek', ball: 'Football', zap: 'Poke the cable', gear: 'Spin the gear', swing: 'Monkey bars', rope: 'Skipping rope', roll: 'Roll', dash: 'Sprint', search: 'Bug hunt', nap: 'Nap' };

  function rectOf(q) { var e = document.querySelector(q); if (!e) return null; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? { l: r.left, r: r.right, t: r.top, b: r.bottom } : null; }
  function controls() {   // what takes a click in the banner: Dotty may be drawn over these, its hit area never is
    var out = [], els = document.querySelectorAll('#hub-search-wrap,#opts-btn,#hub-search-btn,#nav-chips>*,#nav-crumb');
    for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.width > 2 && r.height > 2) out.push({ l: r.left, r: r.right, t: r.top, b: r.bottom }); }
    return out;
  }
  function fits(n) {
    var S = rectOf('#hub-search-wrap'), room = spec.x1 - spec.x0 >= 180, box = !!S && S.r - S.l > 120 && S.l > spec.x0 + 90;
    if (n === 'seek' || n === 'search' || n === 'nap') return box;
    if (n === 'gear') return box && !!rectOf('#opts-btn svg');
    return room;
  }
  function pickAct() {   // every game once before any of them again
    for (var tries = 0; tries < 2; tries++) {
      while (bag.length) { var n = bag.splice((Math.random() * bag.length) | 0, 1)[0]; if (n !== lastPlay && fits(n)) return n; }
      bag = ACTS.slice();
    }
    return null;
  }
  function startAct(name) {
    if (!on || reduced || held || leap || A || !R[name] || spec.kind !== 'banner' || !fits(name)) return false;
    clearTimeout(tm.perch); walk.tgt = null; walk.then = null; walk.v = 0; asleep = false; emo = ''; redUntil = 0;
    A = { name: name, mood: '', rot: 0, spin: false, xray: 0, tint: null, occ: null, noFace: false, noShadow: false, draw: null, box: null, click: null, off: null, t: 0 };
    A.g = R[name](A); A.g.next(0); lastPlay = name; wake(600); return true;
  }
  function runAct(dt) {
    var a = A; a.t += dt;
    if (a.t > 45) { endAct(false); return; }
    var r = a.g.next(dt);
    if (r.done && A === a) endAct(true);
  }
  // done: it came to its own end. Cut short (grabbed, a click on a control, a dialog), it flies back onto its stretch from where it is.
  function endAct(done) {
    var a = A; if (!a) return; A = null;
    if (a.off) a.off();
    var out = walk.x < spec.x0 - 1 || walk.x > spec.x1 + 1 || air > 1;
    th.x = Math.atan2(Math.sin(th.x), Math.cos(th.x)); walk.v = 0; walk.tgt = null; walk.then = null;
    if (!done && on && !held && !leap && out && spec.kind === 'banner') { var x = walk.x; liftOff(); flyTo('banner', x); }
    else { air = 0; walk.x = clamp(walk.x, spec.x0, spec.x1); setPose(); }
    wake(600);
    if (done) perch();
  }
  // Asked for by name: it comes out first if it has to.
  function play(name) {
    if (!on || reduced || held || !R[name]) return false;
    if (asleep) wakeUp();
    endAct(false); place();
    var z = zoneOf('banner'); if (!z) return false;
    cool = 0; awaySince = performance.now(); stay = 0; emo = '';
    if (leap) { pending = name; return true; }
    if (spec.kind === 'banner' && !atHome()) return startAct(name);
    pending = name;
    if (atHome()) outing(z); else flyTo('banner', rnd(z.x0 + 30, Math.min(z.x1, z.x0 + 400)));
    return true;
  }

  // ---- steps the games are made of
  function smooth(u) { return u * u * (3 - 2 * u); }
  function* pause(s) { for (var t = 0; t < s;) t += yield; }
  function* each(s, f) { for (var t = 0; t < s;) { var dt = yield; t += dt; f(Math.min(1, t / s), t, dt); } }
  function* go(x, v, trail) {
    var from = walk.x, d = x - from, last = from, puff = 0;
    if (Math.abs(d) < 1) return;
    yield* each(Math.max(0.2, Math.abs(d) / v * 1.25), function (u, t, dt) {
      var nx = from + d * smooth(u); walk.v = (nx - last) / dt; walk.ph += Math.abs(nx - last) * (v > 80 ? 0.07 : 0.15); walk.x = last = nx;
      if (trail && (puff -= dt) <= 0 && u < 0.9) { puff = 0.04; dust(nx - (d > 0 ? 13 : -13), d > 0 ? 1 : -1); }
    });
    walk.v = 0;
  }
  function* jumpTo(x, h, T) {
    sq.x = Math.max(sq.x, 0.45); yield* pause(0.12);
    var from = walk.x, a0 = air; sq.v = -5;
    yield* each(T, function (u) { walk.x = from + (x - from) * u; air = a0 * (1 - u) + h * 4 * u * (1 - u); });
    air = 0; impact(300);
  }
  function* home_() { A.occ = A.occ || null; var x = clamp(walk.x, spec.x0, spec.x1); yield* go(x, 150); air = 0; }

  function bit(x, y, vx, vy, g, life, c, n, front) { parts.push({ x: x, y: y, vx: vx, vy: vy, g: g, age: 0, life: life, col: c, n: n || 1, front: front !== false }); }
  function dust(x, dir) { bit(x + rnd(-2, 2), floorY - 2, -dir * rnd(10, 60), -rnd(5, 35), 110, rnd(0.3, 0.55), [170, 184, 190], Math.random() < 0.4 ? 2 : 1, false); }
  function confetti(x, y, n) { for (var i = 0; i < (n || 18); i++) bit(x, y, rnd(-110, 110), rnd(-110, 10), 230, rnd(0.6, 1.1), PAL[1 + ((Math.random() * (PAL.length - 1)) | 0)], Math.random() < 0.5 ? 2 : 1); }
  function pix(x, y, c, n) { rect(gx(x), gy(y), n || 1, n || 1, c); }
  function stars(now) {   // round its head after a knock
    for (var i = 0; i < 3; i++) { var a = now / 190 + i * 2.094, p = at(Math.cos(a) * 15, -B.b - 4 + Math.sin(a) * 4), c = pack([255, 200, 40]), x = gx(p.x), y = gy(p.y); put(x, y, c); put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function skeleton() {   // the frame of a shock where the body is dark and the bones are not
    var w = pack([250, 252, 255]), k = pack([20, 20, 28]), b = B.b;
    function dot(u, v, c, wd, h) { var p = at(u, v); frect(gx(p.x), gy(p.y), wd || 1, h || 1, c); }
    for (var s = -1; s <= 1; s += 2) { dot(s * 6 - 3, -b * 0.55, w, 3, 3); dot(s * 6, -b * 0.4, k); }   // skull: eye sockets
    dot(-5, -b * 0.05, w, 4, 1); dot(-4, 0.12 * b, k); dot(2, 0.12 * b, k);   // teeth
    for (var v = b * 0.25; v < b - 2; v += 3) dot(-1, v, w);   // spine
    dot(-8, b * 0.3, w, 6, 1); dot(-6, b * 0.62, w, 4, 1);   // ribs
  }

  // ---- the games
  var R = {
    // sprints to the far end, leaving dust, skids and gets its breath back
    dash: function* (a) {
      var far = walk.x - spec.x0 > spec.x1 - walk.x ? Math.max(spec.x0 + 30, walk.x - 520) : Math.min(spec.x1, walk.x + 520), dir = far > walk.x ? 1 : -1;
      a.mood = 'wide'; a.rot = -0.14 * dir; sq.v += 4; yield* pause(0.5);
      a.mood = 'cheer'; a.rot = 0.24 * dir; yield* go(far, 300, true);
      a.mood = 'ouch'; a.rot = -0.26 * dir; for (var i = 0; i < 8; i++) dust(walk.x + dir * 13, -dir); jiggle(0.7); yield* pause(0.4);
      a.rot = 0; a.mood = 'yawn'; yield* each(1.2, function (u, t) { sq.v += Math.sin(t * 14) * 0.25; });
      a.mood = 'happy'; yield* pause(0.6);
    },
    // tumbles into the search box, sees stars
    roll: function* (a) {
      var S = rectOf('#hub-search-wrap'), wall = S && S.l > spec.x0 + 250 ? S.l : innerWidth - 4, end = wall - 17;
      if (end - walk.x < 200) yield* go(Math.max(spec.x0 + 20, end - 260), 110);
      a.mood = 'wink'; yield* pause(0.5);
      a.spin = true; a.noShadow = true;
      var from = walk.x, d = end - from;
      yield* each(clamp(d / 170, 0.9, 2.6), function (u) { var x = from + d * u * u, ang = (x - from) / 13; a.rot = ang; th.x = ang; walk.x = x - B0 * Math.sin(ang); air = B0 * (1 - Math.cos(ang)); });
      a.spin = false; a.noShadow = false; a.rot = 0; air = 0; th.x = th.v = 0; walk.x = end; setPose();
      a.mood = 'ouch'; jiggle(1.5); sq.v += 6; confetti(wall - 2, floorY - 12, 8); yield* jumpTo(end - 60, 10, 0.42);
      a.mood = 'dizzy'; a.draw = function (front) { if (front) stars(performance.now()); };
      yield* each(1.9, function (u, t) { a.rot = 0.22 * Math.sin(t * 6) * (1 - u); });
      a.draw = null; a.rot = 0; jiggle(1.3); a.mood = 'happy'; yield* pause(0.8);
    },
    // jumps up, hangs from the top of the window and goes hand over hand
    swing: function* (a) {
      var dir = spec.x1 - walk.x > walk.x - spec.x0 ? 1 : -1, room = dir > 0 ? spec.x1 - walk.x : walk.x - spec.x0 - 20, n = clamp(Math.floor(room / 26), 3, 9), lift = Math.max(0, floorY - 38);
      var hand = [{ x: walk.x - 11, y: 2 }, { x: walk.x + 11, y: 2 }], grip = false;
      a.box = function () { return [Math.min(hand[0].x, hand[1].x) - 9, -2, Math.max(hand[0].x, hand[1].x) + 9, floorY]; };
      a.draw = function (front) {
        if (front || !grip) return;
        var dark = pack(mix(col, [0, 0, 0], 0.2)), body = pack(col);
        for (var i = 0; i < 2; i++) { var from = at(i ? 10 : -10, -B.b * 0.4); line(from, hand[i], dark); line({ x: from.x + CELL, y: from.y }, { x: hand[i].x + CELL, y: hand[i].y }, body); rect(gx(hand[i].x) - 1, gy(hand[i].y) - 1, 3, 2, body); }
      };
      a.mood = 'wide'; sq.x = 0.5; yield* pause(0.45);
      yield* each(0.34, function (u) { air = lift * smooth(u) + 3 * Math.sin(Math.PI * u); });
      grip = true; a.noShadow = true; a.mood = 'cheer'; yield* pause(0.45);
      for (var k = 0; k < n; k++) {
        var m = dir > 0 ? (hand[0].x <= hand[1].x ? 0 : 1) : (hand[0].x >= hand[1].x ? 0 : 1), o = hand[1 - m], from = hand[m].x, to = o.x + dir * 27, x0 = walk.x, x1 = (to + o.x) / 2;
        yield* each(0.4, function (u) { var e = smooth(u); hand[m].x = from + (to - from) * e; hand[m].y = 2 + 6 * Math.sin(Math.PI * u); walk.x = x0 + (x1 - x0) * e; a.rot = -dir * 0.3 * Math.sin(Math.PI * u); air = lift - 2 * Math.sin(Math.PI * u); });
      }
      a.mood = 'love'; yield* each(1.6, function (u, t) { a.rot = 0.42 * Math.sin(t * 5.5) * (1 - u * 0.7); });
      grip = false; a.noShadow = false; a.rot = 0; a.mood = 'wow'; yield* jumpTo(clamp(walk.x + dir * 22, spec.x0, spec.x1), 3, 0.3);
      a.mood = 'happy'; yield* pause(0.7);
    },
    // skips faster and faster, until the rope wins
    rope: function* (a) {
      var phi = -Math.PI / 2, turns = 0, down = false;
      a.box = function () { return [walk.x - 40, -4, walk.x + 40, floorY + 20]; };
      a.draw = function (front) {
        if ((Math.cos(phi) > 0) !== front && !down) return;
        if (down && !front) return;
        var hy = down ? floorY - 2 : floorY - 11 - air, off = down ? 1 : Math.sin(phi) * (Math.sin(phi) > 0 ? 15 : 30), c = pack([232, 86, 70]), l = { x: walk.x - 22, y: hy }, r = { x: walk.x + 22, y: hy }, p = l;
        for (var i = 1; i <= 16; i++) { var u = i / 16, q = { x: l.x + (r.x - l.x) * u, y: hy + 4 * u * (1 - u) * off }; line(p, q, c); p = q; }
        if (!down) { rect(gx(l.x) - 1, gy(l.y) - 1, 2, 2, pack(INK)); rect(gx(r.x), gy(r.y) - 1, 2, 2, pack(INK)); }
      };
      a.mood = 'wink'; yield* pause(0.6); a.mood = 'cheer';
      while (turns < 8) {
        var dt = yield, w = 5.2 + turns * 0.75, was = phi; phi += w * dt;
        var s = Math.sin(phi); air = turns === 7 ? 0 : 11 * Math.pow(Math.max(0, s), 2);
        if (Math.floor((phi - Math.PI / 2) / (2 * Math.PI)) > Math.floor((was - Math.PI / 2) / (2 * Math.PI))) { turns++; if (turns < 8) { sq.v += 3; dust(walk.x - 10, 1); dust(walk.x + 10, -1); } }
      }
      down = true; air = 0; a.rot = 1.45; a.mood = 'dizzy'; sq.v += 6; jiggle(1.4); for (var i = 0; i < 6; i++) dust(walk.x + rnd(-14, 14), Math.random() < 0.5 ? 1 : -1);
      yield* pause(1.5); down = false; a.draw = null; a.rot = 0; a.mood = 'cheer'; jiggle(1); yield* pause(0.9);
    },
    // a live cable comes down, and it has to touch it
    zap: function* (a) {
      var dir = spec.x1 - walk.x > 110 ? 1 : -1, cx_ = walk.x + dir * 84, len = 0, sway = 0, reach = false, live = false, bolts = 0, zapT = 0;
      function tip() { return { x: cx_ + sway, y: len }; }
      function spark(n, f) { var p = tip(); for (var i = 0; i < n; i++) bit(p.x, p.y, rnd(-90, 90) * (f || 1), rnd(-40, 90) * (f || 1), 200, rnd(0.18, 0.42), Math.random() < 0.6 ? [255, 206, 40] : [255, 120, 30], Math.random() < 0.3 ? 2 : 1); }
      a.box = function () { return [Math.min(cx_ - 40, walk.x - 34), -6, Math.max(cx_ + 40, walk.x + 34), floorY + 4]; };
      a.draw = function (front) {
        if (!front) {
          if (len > 1) { var p = tip(), k = pack([124, 118, 142]); line({ x: cx_, y: -2 }, { x: cx_ + sway * 0.3, y: len * 0.6 }, k); line({ x: cx_ + sway * 0.3, y: len * 0.6 }, p, k); var c = pack([240, 170, 60]); line(p, { x: p.x - 4, y: p.y + 4 }, c); line(p, { x: p.x + 4, y: p.y + 4 }, c); }
          return;
        }
        if (reach) line(at(dir * (B.a + 1), 0), tip(), pack(col));
        if (live) {   // lightning round the body, a new shape a few times a second
          var y = pack([255, 232, 60]), o = pack([120, 200, 255]);
          for (var i = 0; i < 5; i++) {
            var an = (i / 5) * 6.283 + (bolts % 7), p0 = { x: B.cx + Math.cos(an) * 15, y: B.cy + Math.sin(an) * 12 }, p1 = { x: B.cx + Math.cos(an + 0.3) * 23, y: B.cy + Math.sin(an + 0.3) * 19 }, p2 = { x: B.cx + Math.cos(an - 0.1) * 29, y: B.cy + Math.sin(an - 0.1) * 24 };
            line(p0, p1, i % 2 ? y : o); line(p1, p2, i % 2 ? y : o);
          }
        }
      };
      yield* each(0.55, function (u) { len = 27 * (1 - Math.pow(1 - u, 3)) + 6 * Math.sin(Math.PI * u); });
      spark(8); a.mood = 'wide';
      var clock = 0, idle = function (u, t, dt) { sway = 3 * Math.sin(t * 5) * (1 - u); if ((clock -= dt) <= 0) { clock = rnd(0.2, 0.45); spark(3, 0.6); } glance = { x: cx_ + sway, y: len, until: performance.now() + 200 }; };
      yield* each(1, idle);
      yield* go(cx_ - dir * 29, 30); sway = 0;
      a.mood = 'wink'; a.rot = 0.18 * dir; yield* pause(0.5);
      reach = true; a.mood = 'wide'; yield* pause(0.45);
      // the shock: the two frames swap under three times a second
      live = true; var x0 = walk.x; a.noShadow = true;
      yield* each(1.25, function (u, t, dt) {
        var beat = 1 + Math.floor(t / 0.16); a.xray = 1 + (Math.floor(t / 0.4) % 2); a.mood = 'zap'; walk.x = x0 + 1.6 * Math.sin(t * 24);
        if (beat !== bolts) { bolts = beat; jm[2].v += (bolts % 2 ? 9 : -9); }
        if ((zapT -= dt) <= 0) { zapT = 0.1; spark(3, 1.1); }
      });
      live = false; reach = false; a.xray = 0; air = 0; walk.x = x0; a.noShadow = false; a.rot = 0;
      a.tint = [96, 98, 110]; a.mood = 'dizzy'; jiggle(0.8);
      var puff = 0;
      yield* each(2.3, function (u, t, dt) { len = 27 * (1 - Math.min(1, u * 5)); if ((puff -= dt) <= 0) { puff = 0.13; bit(B.cx + rnd(-7, 7), B.cy - B.b, rnd(-8, 8), -rnd(14, 30), -12, rnd(0.6, 1), [150, 156, 166], Math.random() < 0.5 ? 2 : 1); } a.rot = 0.1 * Math.sin(t * 5); });
      for (var c = 0; c < 2; c++) { a.mood = 'ouch'; sq.v += 5; bit(B.cx + dir * B.a, B.cy + 2, dir * 40, -10, 0, 0.35, [150, 156, 166], 2); yield* pause(0.4); }
      jiggle(2); for (var i = 0; i < 14; i++) bit(B.cx + rnd(-10, 10), B.cy + rnd(-8, 8), rnd(-120, 120), rnd(-90, 30), 300, rnd(0.3, 0.6), [58, 56, 66]);
      a.tint = null; a.rot = 0; a.mood = 'happy'; yield* pause(1);
    },
    // football along the banner; the search box is the goal. A click on the ball kicks it.
    ball: function* (a) {
      var S = rectOf('#hub-search-wrap'), goal = S && S.l > spec.x0 + 250 ? S.l : innerWidth - 4;
      if (goal - walk.x < 250) yield* go(Math.max(spec.x0 + 20, goal - 340), 110);
      var b = { x: walk.x + 70, y: 4, vx: 0, vy: 0, r: 7, ang: 0 }, goals = 0, wait_ = 0, t = 0, gone = false;
      var h = document.createElement('div'); h.className = 'dotty-hit dotty-ball'; h.setAttribute('aria-hidden', 'true'); h.setAttribute('data-dotty', '1'); document.body.appendChild(h);
      h.addEventListener('pointerdown', function (e) { e.preventDefault(); b.vx = clamp((b.x - e.clientX) * 30, -340, 340) || rnd(-200, 200); b.vy = -150; wait_ = 0.4; setLook(e.clientX, e.clientY); });
      a.off = function () { h.remove(); };
      a.box = function () { return [Math.min(b.x - 10, walk.x - 30), -6, Math.max(b.x + 10, walk.x + 30), floorY + 4]; };
      a.draw = function (front) {
        if (!front || gone) return;
        var n = Math.ceil(b.r / CELL), ci = gx(b.x), cj = gy(b.y), w = pack([255, 255, 255]), k = pack([40, 40, 52]);
        for (var j = -n; j <= n; j++) for (var i = -n; i <= n; i++) { var dx = i * CELL, dy = j * CELL, d = Math.hypot(dx, dy); if (d > b.r + 0.5) continue; var an = Math.atan2(dy, dx) - b.ang; put(ci + i, cj + j, d > b.r - 2.6 || (d < 3.5 && Math.cos(an) > 0.3) ? k : w); }
      };
      a.mood = 'wow'; yield* pause(0.7);
      while (goals < 2 && t < 17) {
        var dt = yield; t += dt; wait_ -= dt;
        b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.ang += b.vx * dt / b.r;
        if (b.y > floorY - b.r) { b.y = floorY - b.r; b.vy = b.vy > 45 ? -b.vy * 0.64 : 0; b.vx *= 1 - 0.8 * dt; }
        if (b.y < b.r - 2) { b.y = b.r - 2; b.vy = Math.abs(b.vy) * 0.4; }
        if (b.x < spec.x0 + b.r) { b.x = spec.x0 + b.r; b.vx = Math.abs(b.vx) * 0.7; }
        if (b.x > goal - b.r) {
          if (b.vx > 90) { goals++; confetti(goal - 4, b.y, 26); a.mood = 'cheer'; b.x = goal - b.r; b.vx = -40; yield* jumpTo(walk.x, 13, 0.4); a.mood = 'cheer'; jiggle(1); yield* pause(0.6); if (goals < 2) { b.x = walk.x + 80; b.y = 4; b.vx = 0; b.vy = 0; } continue; }
          b.x = goal - b.r; b.vx = -Math.abs(b.vx) * 0.6;
        }
        var want = clamp(b.x - 20, spec.x0, goal - 24), d = want - walk.x;
        walk.v += (clamp(d * 5, -150, 150) - walk.v) * Math.min(1, dt * 7); walk.x += walk.v * dt; walk.ph += Math.abs(walk.v) * dt * 0.09;
        glance = { x: b.x, y: b.y, until: performance.now() + 200 };
        a.rot = clamp(walk.v * 0.0012, -0.18, 0.18); a.mood = wait_ > 0.3 ? 'cheer' : 'wide';
        if (wait_ <= 0 && b.x - walk.x > 4 && b.x - walk.x < 30 && b.y > floorY - b.r - 14) { b.vx = rnd(190, 320); b.vy = -rnd(90, 170); wait_ = 0.6; sq.v += 5; jm[0].v += 12; dust(walk.x + 8, 1); dust(walk.x + 12, 1); }
        h.style.width = h.style.height = '22px'; var q = clear({ l: b.x - 11, t: b.y - 11, r: b.x + 11, b: b.y + 11 }); h.style.display = q ? 'block' : 'none'; if (q) h.style.transform = 'translate(' + Math.round(q.l) + 'px,' + Math.round(q.t) + 'px)';
      }
      gone = true; h.style.display = 'none'; confetti(b.x, b.y, 10); a.rot = 0; a.mood = 'happy'; yield* pause(0.6); yield* home_();
    },
    // hides behind the search box and Settings and peeks out; click it while it peeks
    seek: function* (a) {
      var S = rectOf('#hub-search-wrap'), O = rectOf('#opts-btn'), peeking = false, found = false, lift = Math.max(0, floorY - B0 - S.t + 1);
      a.click = function () { if (!peeking) return false; found = true; return true; };
      a.mood = 'wink'; yield* pause(0.7);
      a.occ = O ? [S, O] : [S]; a.noShadow = true; a.mood = 'cheer';
      yield* go(S.l + 50, 190, true);
      var spots = [
        { hide: function () { return rnd(S.l + 40, S.r - 45); }, show: 0, up: true },
        { hide: function () { return S.l + 24; }, show: -27 },
        { hide: function () { return S.r - 24; }, show: 28 }
      ];
      if (O && O.r + 4 < innerWidth) spots.push({ hide: function () { return O.r - 24; }, show: 28 });
      var last = -1;
      for (var k = 0; k < 4 && !found; k++) {
        var i; do { i = (Math.random() * spots.length) | 0; } while (i === last); last = i;
        var p = spots[i], x = p.hide(); walk.x = x; walk.v = 0; air = 0; setPose(); crX.x = crX.v = 0;
        yield* pause(rnd(0.5, 1.1));
        a.mood = k % 2 ? 'wink' : 'wide';
        yield* each(0.3, function (u) { var e = smooth(u); if (p.up) air = lift * e; else walk.x = x + p.show * e; });
        peeking = true; for (var t = 0; t < 1.7 && !found;) t += yield;
        peeking = false; if (found) break;
        yield* each(0.18, function (u) { if (p.up) air = lift * (1 - u); else walk.x = x + p.show * (1 - u); });
      }
      if (found) { a.mood = 'cheer'; confetti(B.cx, B.cy - 6, 30); jiggle(1.6); yield* each(1.1, function (u, t) { a.rot = 0.3 * Math.sin(t * 16) * (1 - u); }); }
      else { a.mood = 'love'; }
      a.rot = 0; air = 0; setPose();
      yield* go(S.l - 34, 170); a.occ = null; a.noShadow = false;
      a.mood = found ? 'happy' : 'cheer'; yield* jumpTo(walk.x - 24, 11, 0.38); yield* pause(0.6); yield* home_();
    },
    // slips behind the search box to the gear of Settings, spins it, and is thrown off
    gear: function* (a) {
      var S = rectOf('#hub-search-wrap'), ic = document.querySelector('#opts-btn svg'), g = rectOf('#opts-btn svg'), G = { x: (g.l + g.r) / 2, y: (g.t + g.b) / 2 }, rad = 16;
      a.off = function () { ic.classList.remove('dotty-spin'); ic.style.removeProperty('--dspin'); };
      a.occ = [S]; a.mood = 'wink'; yield* pause(0.4); a.noShadow = true;
      yield* go(S.l + 50, 190, true); walk.x = S.r - 30; setPose(); yield* pause(0.5);
      a.mood = 'wide'; yield* go(S.r + 2, 55); yield* pause(0.6);
      function sit(cx_, cy_, ang) { walk.x = cx_ - B0 * Math.sin(ang); air = floorY - (cy_ + B0 * Math.cos(ang)); a.rot = ang; th.x = ang; th.v = 0; }
      var sx = walk.x, sy = floorY - B0; a.spin = true; a.occ = null;
      yield* each(0.34, function (u) { sit(sx + (G.x - rad - sx) * u, sy + (G.y - sy) * u - 9 * Math.sin(Math.PI * u), -Math.PI / 2 * u); });
      ic.style.setProperty('--dspin', '1.1s'); ic.classList.add('dotty-spin'); a.mood = 'cheer';
      var phi = Math.PI, w = 2.4, faster = false;
      yield* each(3.1, function (u, t, dt) {
        w = 2.4 + 12 * u * u; phi += w * dt; sit(G.x + rad * Math.cos(phi), G.y + rad * Math.sin(phi), phi + Math.PI / 2);
        if (u > 0.5 && !faster) { faster = true; ic.style.setProperty('--dspin', '0.4s'); }
        if (u > 0.62) a.mood = 'dizzy';
      });
      // off it goes, over the search box and back to the banner
      var fx = B.cx, fy = B.cy, tx = S.l - 70, ang0 = Math.atan2(Math.sin(th.x), Math.cos(th.x)), spins = -4 * Math.PI;
      a.mood = 'wow'; confetti(G.x, G.y, 12);
      yield* each(1.05, function (u) { sit(fx + (tx - fx) * u, Math.max(B0 + 1, fy + (floorY - B0 - fy) * u - 20 * Math.sin(Math.PI * u)), ang0 + (spins - ang0) * u); });
      a.off(); a.spin = false; a.noShadow = false; a.rot = 0; th.x = th.v = 0; air = 0; walk.x = tx; setPose(); impact(480); jiggle(1.4); dust(tx - 10, 1); dust(tx + 10, -1);
      a.mood = 'dizzy'; a.draw = function (front) { if (front) stars(performance.now()); };
      yield* each(2, function (u, t) { a.rot = 0.25 * Math.sin(t * 6) * (1 - u); });
      a.draw = null; a.rot = 0; a.mood = 'happy'; jiggle(1); yield* pause(0.8); yield* home_();
    },
    // takes a magnifying glass to the search box, finds a bug and stamps on it
    search: function* (a) {
      var S = rectOf('#hub-search-wrap'), glass = true, bug = null;
      a.box = function () { return [walk.x - 30, -6, Math.max(walk.x + 40, bug ? bug.x + 12 : 0), floorY + 4]; };
      a.draw = function (front) {
        if (!front) return;
        if (bug) {
          var bx = gx(bug.x), by = gy(bug.y), k = pack([40, 40, 52]), r = pack([222, 70, 60]), f = Math.floor(performance.now() / 160) % 2;
          rect(bx - 1, by - 1, 3, 2, r); put(bx, by - 1, k); put(bx + 2, by, k); put(bx - 2 + f, by + 1, k); put(bx + f, by + 1, k); put(bx + 2 - f, by + 1, k);
        }
        if (glass) {
          var c = { x: walk.x + 25, y: floorY - 18 - air }, rim = pack([120, 88, 60]), ci = gx(c.x), cj = gy(c.y);
          line(at(B.a, 3), { x: c.x - 5, y: c.y + 5 }, rim);
          for (var j = -3; j <= 3; j++) for (var i = -3; i <= 3; i++) { var d = Math.hypot(i, j); if (d > 3.4) continue; if (d > 2.2) put(ci + i, cj + j, rim); else put(ci + i, cj + j, pack([180, 222, 255], 90)); }
          put(ci - 1, cj - 1, pack([255, 255, 255]));
        }
      };
      a.mood = 'wide'; yield* go(S.l - 24, 140); yield* pause(0.5);
      yield* go(S.l + 40, 30);
      bug = { x: S.l + 76, y: floorY - 6 }; a.mood = 'wow'; glass = false; jiggle(0.6); yield* pause(0.7);
      var end = S.r - 34;
      a.mood = 'cheer'; a.rot = 0.14;
      for (var t = 0; bug.x < end || walk.x < end - 40;) {
        var dt = yield; t += dt; if (t > 6) break;
        bug.x = Math.min(end, bug.x + (bug.x - walk.x < 45 ? 110 : 45) * dt); bug.y = floorY - 6 - Math.abs(Math.sin(t * 19)) * 2;
        walk.v += (85 - walk.v) * Math.min(1, dt * 5); walk.x = Math.min(end - 26, walk.x + walk.v * dt); walk.ph += walk.v * dt * 0.1;
        glance = { x: bug.x, y: bug.y, until: performance.now() + 200 };
        if (bug.x >= end && walk.x >= end - 41) break;
      }
      walk.v = 0; a.rot = 0; a.mood = 'wink'; yield* pause(0.4);
      yield* jumpTo(bug.x, 15, 0.45); confetti(bug.x, floorY - 4, 22); bug = null; a.mood = 'cheer'; jiggle(1.2); yield* pause(1.1);
      a.mood = 'happy'; yield* go(S.l - 34, 140); yield* home_();
    },
    // leans on the search box and dozes off
    nap: function* (a) {
      var S = rectOf('#hub-search-wrap');
      yield* go(Math.min(S.l - 18, walk.x + 600), 130);
      a.mood = 'yawn'; yield* pause(1.3);
      a.rot = S.l - walk.x < 40 ? 0.34 : 0; a.mood = 'sleep';
      yield* each(7, function (u, t) { sq.v += Math.sin(t * 2.4) * 0.07; });
      a.mood = 'wow'; a.rot = 0; jiggle(1); yield* pause(0.6); a.mood = 'yawn'; yield* pause(1); a.mood = 'happy'; yield* pause(0.4); yield* home_();
    }
  };

  // ---------------------------------------------------------------- the menus of the banner
  function cardEl() {
    var s = document.getElementById('settings-back'); if (s && !s.classList.contains('hidden')) return s.querySelector('.set-card');
    var p = document.getElementById('hub-spot-back'); if (p && p.classList.contains('open')) return p.firstElementChild;
    return null;
  }
  // an open Settings card or search panel: its top edge is somewhere to sit
  function cardZone() {
    var e = cardEl(); if (!e) return null;
    var r = e.getBoundingClientRect(); if (r.width < 200 || r.top < 30) return null;
    return { kind: 'card', floorY: Math.round(r.top) + 1, x0: r.left + 28, x1: r.right - 28 };
  }
  function visitCard() {
    var z = zoneOf('card'); if (!z || !on || held) return;
    asleep = false; emo = ''; cool = 0; awaySince = performance.now(); pending = null;
    flyTo('card', clamp(Q.x, z.x0 + 40, z.x1 - 40), null, 0.55);   // quickly, to the nearest part of the edge
  }
  // the pointer is on Settings or the search box: it comes to see
  var lastNudge = 0;
  function nudge(isGear) {
    var now = performance.now(), r = rectOf(isGear ? '#opts-btn svg' : '#hub-search-wrap');
    if (!on || reduced || held || leap || A || asleep || atHome() || spec.kind !== 'banner' || !r || now - lastNudge < 9000) return;
    lastNudge = now; glance = { x: (r.l + r.r) / 2, y: (r.t + r.b) / 2, until: now + 2600 }; setEmo('wow', 1000);
    if (isGear) { var ic = document.querySelector('#opts-btn svg'); ic.style.setProperty('--dspin', '0.7s'); ic.classList.add('dotty-spin'); later('spin', function () { ic.classList.remove('dotty-spin'); ic.style.removeProperty('--dspin'); }, 1400); }
    clearTimeout(tm.perch); walkTo(spec.x1, perch); wake(900);
  }
  function watchMenus() {
    ['settings-back', 'hub-spot-back'].forEach(function (id) {
      var e = document.getElementById(id); if (!e) return;
      var m = new MutationObserver(function () { endAct(false); later('card', function () { if (on) { place(); wake(600); } }, 380); });
      m.observe(e, { attributes: true, attributeFilter: ['class'] }); watchers.push(m);
    });
    var o = document.getElementById('opts-btn'), s = document.getElementById('hub-search-wrap');
    if (o) addL(o, 'pointerenter', function () { nudge(true); });
    if (s) addL(s, 'pointerenter', function () { nudge(false); });
    addL(window, 'pointerdown', function (e) { if (A && e.target && e.target.closest && e.target.closest('#hub-nav')) endAct(false); }, { passive: true, capture: true });   // the banner is being used
  }
