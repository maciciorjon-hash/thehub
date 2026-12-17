// Dotty, the jelly companion (tools/dottykit/), measured in a browser.
//   node tools/dotty_invariants.mjs
//
// D1  off until the dHUB logo is pressed over and over: no canvas, no hit area, no class, the Settings switch unticked; one press does nothing
// D2  pressing the logo again and again brings it out the first time: it turns itself on (and the switch says so), saved, and comes out from behind the logo
// D3  home is the logo: at home the whole body is behind its rectangle, nothing is painted, the hit area is off (a click reaches the logo), the loop stops
// D4  out in the banner it stands on the logo's baseline in the empty stretch, stays between the ends, the face is drawn, and it covers no control
// D5  an app open (a crumb sits between the logo and the empty run): it flies over and lands in the run, and flies back
// D6  the rail open: it flies to the gap above Sync (covers neither Sync nor Narrow); folding the rail frightens it and it flies home
// D7  it watches the pointer: leans toward it (also over an open app), looks, and comes back upright when the pointer is forgotten
// D8  a hop, a poke and a double poke (droplets that find the body again, the mass is back)
// D9  dragging: it is carried freely, the body under the pointer wherever it goes (no tether); let go and it falls, then goes back to the very place it was, a different way each time; the loop stops
// D10 every way of flying (jetpack, balloon, parachute, umbrella) arrives on the spot, upright, with no NaN and nothing outside the window
// D11 shaken too much it gets dizzy, then frightened (pale, worried) and flies home behind the logo, and stays in for a while; pulled about again and again it gets angry instead
// D12 the toasts: the shell's own and an open app's read from outside (good / bad), a tick cheers, a key in a field makes it look at the field
// D13 faces: hovering makes it fond, any input wakes it
// D14 turning it off removes the canvas, the hit area, the class, the listeners and the timers; turning it on again starts clean
// D15 never a NaN, never outside the window, over a long random run of outings, hops, splashes, drags, flights and resizes
// D31 thrown, it has weight: it keeps the hand's speed, falls, bounces off the floor and the sides, stays in the window, comes to rest and
//     goes back to its place; let go from a still hand it only drops; caught on the way it is in the hand again, and goes back to the same place
// D32 thrown once too often it is angry (red, its own face, nothing talks it over), goes home, cannot be caught and stays in
// D33 one frame loop, however many times it lands
// D16 reduced motion: it stands beside the logo, the face still changes, but nothing hops, splashes, walks or flies
// D18 moved about calmly (wide circles) it stays in the hand
// D19 carried over the logo it is painted in front of it; flung about it stays in one piece; a hop stays inside the window
// D20 every game runs to its end: back on the banner stretch, upright, its own colour, nothing left behind
// D21 while a game runs the search box and Settings keep their clicks, and using the banner ends the game
// D22 Settings or the search panel open: it goes to sit on the card, and leaves when the card closes
// D23 pressed on and on, the logo keeps its clicks and Dotty comes all the way out; a poke on the way does not stop it
// D24 out of the door and back quickly
// D25 turned right over it is drawn in quarter turns only (the front drawing turned), with its front size
// D26 steady pixels: walking, settling after a poke and leaning to the pointer, cells do not switch off and on again (no strobe)
// D27 a bench timer: it comes out, stands beside the logo with the countdown next to it, ticking, and does not wander off; a poke or a
//     drag and it is back there; no timer, no words
// D28 the timer over: it says done; pressing the words opens that experiment, once, and they go
// D29 sync down or a backup waiting: words; pressing goes to the rail's own action and then keeps quiet
// D34 woken, its head comes up over the logo first and then it jumps out, with no gadget
// D30 with an app open it stands past the crumb, covering no control; reduced motion shows the words without a walk
// D35 at rest it stands beside the logo (past the crumb with an app open) and stays: no walk, hop, flight or game of its own, and it
//     is there when the page is opened again; long alone it sleeps where it stands
// D36 let go slowly it flies straight back, never dropping; let go fast it is a ball: it flattens against what it hits and turns
// D37 right-click has Play; with that it plays one game after another, Stop playing brings it back to its place and it stays
// D38 laser tag: a neon city on the banner behind everything in it, shots across the whole window, hits counted, and all of it gone
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const SHELL = path.join(ROOT, 'shell/hub-shell.html');
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { const m = '✗ ' + name + (detail !== undefined ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''); findings.push(m); console.log(m); } };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.goto('file://' + SHELL, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.evaluate(() => { try { localStorage.removeItem('hub_dotty'); localStorage.removeItem('hub_dotty_col'); } catch (e) {} });
await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
await page.evaluate(() => Dotty._t.needDelay(1e12));   // opened as a file the Hub ends up "Not synced": D29 is where that is checked
const S = () => page.evaluate(() => Dotty.state());
const stopped = async (ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const q = await S(); if (!q.running) return true; await page.waitForTimeout(200); } return false; };
const calm = async () => { for (let i = 0; i < 40; i++) { const q = await S(); if (!q.running && !q.emo && !q.glancing) return; await page.waitForTimeout(250); } };
const settle = async (ms = 25000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const q = await S(); if (!q.walking && !q.leaping) return q; await page.waitForTimeout(150); } return S(); };
const logoC = () => page.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; });
const mash = async (n = 8) => { const c = await logoC(); for (let i = 0; i < n; i++) { await page.mouse.click(c.x, c.y); await page.waitForTimeout(90); } };
const painted = () => page.evaluate(() => { const c = document.querySelector('.dotty-cv'); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; });
const ink = () => page.evaluate(() => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255 && d[i] < 70 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; });
const emo = () => page.evaluate(() => Dotty.state().emo);
const covers = () => page.evaluate(() => {
  const st = Dotty.state(), box = { l: st.x - st.a - 3, r: st.x + st.a + 3, t: st.y - st.b - 3, b: st.y + st.b }, bad = [];
  for (const q of ['#hub-search-wrap', '#opts-btn', '#nav-crumb', '#ws-rail .ws-health', '#ws-rail .ws-fold', '#hub-nav .nav-btn']) document.querySelectorAll(q).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) bad.push(q); });
  return bad;
});

// D1
check('D1 nothing in the page before it is brought out', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !document.body.classList.contains('dotty-on') && !Dotty.isOn()));
await page.evaluate(() => { openSettings('appearance'); });
check('D1 Settings has no Dotty switch before it has been found', await page.evaluate(() => { const r = document.getElementById('dotty-set'); return !!r && r.hidden && r.getBoundingClientRect().height === 0; }));
await page.evaluate(() => closeSettings());
{ const c = await logoC(); await page.mouse.click(c.x, c.y); await page.waitForTimeout(500); }
check('D1 one press of the logo only presses the logo', !(await page.evaluate(() => Dotty.isOn())));

// D2
await mash(8); await page.waitForTimeout(500);
let s = await S();
check('D2 pressing the logo over and over turns Dotty on', s.on && s.hits === 1 && await page.evaluate(() => document.querySelectorAll('.dotty-cv').length === 1 && document.querySelectorAll('.dotty-hit').length === 1), s);
check('D2 it is saved, and the Settings switch says so', await page.evaluate(() => { openSettings('appearance'); const ok = localStorage.getItem('hub_dotty') === '1' && document.getElementById('dotty-chk').checked && document.getElementById('dotty-set').getBoundingClientRect().height > 0; closeSettings(); return ok; }));
await page.evaluate(() => Dotty._t.auto(false));
const L0 = await logoC();
await page.waitForTimeout(2200); s = await S();   // the peek and the jump
check('D2 it has come out from behind the logo onto the banner', !s.atHome && s.kind === 'banner' && s.shown && s.x > L0.r, [s.x, L0.r, s.kind]);
await settle(); await page.waitForTimeout(600); s = await S();
check('D2 the colour is its own (petrol) unless the person chose another', Math.abs(s.col[0] - 16) < 8 && Math.abs(s.col[1] - 150) < 8 && Math.abs(s.col[2] - 134) < 8, s.col);
check('D2 and the frame loop then stops', await stopped(), await S());

// D4 (it is out in the banner now)
const L = await logoC();
check('D4 it stands on the logo\'s baseline, clear of the logo, in the empty stretch', Math.abs(s.y + s.b - (L.b - 1)) < 2 && s.x - s.a > L.r && s.kind === 'banner' && await page.evaluate(x => { const e = document.elementsFromPoint(x, 29).find(e => !e.getAttribute('data-dotty')); return !!e && e.id === 'hub-nav'; }, s.x), [s.x, s.y, s.b, L]);
check('D4 it is small (the body is under 34 px wide and 26 high)', s.a * 2 < 34 && s.b * 2 < 26, [s.a, s.b]);
check('D4 the face is drawn (dark eye pixels on the canvas)', (await ink()) >= 6, await ink());
const GRID = () => page.evaluate(() => { const c = document.querySelector('.dotty-cv'), m = /translate\((-?\d+)px, ?(-?\d+)px\)/.exec(c.style.transform || ''), q = Dotty._t.drawn(); return { w: parseInt(c.style.width) % 3, h: parseInt(c.style.height) % 3, m: !!m, dx: m ? ((+m[1] - q.cx) % 3 + 3) % 3 : -1, dy: m ? ((+m[2] - q.cy) % 3 + 3) % 3 : -1 }; });
{ const g = await GRID(); check('D4 the pixel grid is laid from the body (so it moves a screen pixel at a time, not a cell at a time)', g.w === 0 && g.h === 0 && g.m && g.dx === 0 && g.dy === 0, g); }
check('D4 it covers no control here', (await covers()).length === 0, await covers());
const SP = (await S()).spec;
await page.evaluate(([x]) => Dotty._t.walkTo(x), [SP.x0 + 40]); await settle(); await page.waitForTimeout(500);   // a known start, then the long walk
await page.evaluate(([x]) => Dotty._t.walkTo(x), [SP.x1]);   // a long way: the whole banner
await page.waitForTimeout(600); s = await S();
const w0 = (await S()).anchor.x; await page.waitForTimeout(1500); const pace = ((await S()).anchor.x - w0) / 1.5;
check('D4 it walks slowly (20 to 46 px a second)', pace > 20 && pace < 46, pace);
s = await S();
check('D4 it walks along its floor line', s.walking && s.running && Math.abs(s.anchor.y - SP.floorY) < 1, s);
await settle(60000); await page.waitForTimeout(700); s = await S();
check('D4 it reaches the far end of its stretch upright, feet on the line, covering nothing', Math.abs(s.anchor.x - SP.x1) < 2 && Math.abs(s.theta) < 0.05 && Math.abs(s.y + s.b - SP.floorY) < 2 && (await covers()).length === 0, s);

// D3 (home): back behind the logo
await page.evaluate(() => Dotty._t.goHome()); await settle(); await page.waitForTimeout(1200); s = await S();
check('D3 it walks back and is home, behind the logo', s.atHome && !s.shown && Math.abs(s.x - L.x) < 4 && s.x - s.a >= L.l - 3 && s.x + s.a <= L.r + 3, [s.x, s.a, L]);
check('D3 nothing is painted at home', (await painted()) === 0, await painted());
check('D3 the hit area is off, so a click reaches the logo', await page.evaluate(() => { const h = document.querySelector('.dotty-hit'), c = document.getElementById('hub-logo').getBoundingClientRect(), e = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); return getComputedStyle(h).display === 'none' && !!e && !!e.closest('#hub-logo'); }));
check('D3 and the loop stops', await stopped());
// half out: what is over the logo's rectangle is cut away (it is behind the tile), the rest shows. Measured on the screen.
const shot = async (x, w) => (await page.screenshot({ clip: { x, y: L.t + 3, width: w, height: L.b - L.t - 5 } })).toString('base64');
await page.mouse.move(900, 500); await page.waitForTimeout(400);
const tile0 = await shot(L.l + 3, L.r - L.l - 6), beside0 = await shot(L.r, 30);
await page.evaluate(() => { Dotty._t.peek(26); Dotty._t.step(1 / 60, 4); });
const tile1 = await shot(L.l + 3, L.r - L.l - 6), beside1 = await shot(L.r, 30);
check('D3 half out, the logo looks the same as with it at home (nothing over it) and the rest of the body shows beside it', (await S()).shown && tile1 === tile0 && beside1 !== beside0, [tile1 === tile0, beside1 !== beside0]);
await page.evaluate(() => Dotty._t.goHome()); await settle(); await page.waitForTimeout(900);
await page.mouse.move(900, 500); await page.waitForTimeout(500); s = await S();
check('D3 behind the logo it does not lean after the pointer', Math.abs(s.lean.x) < 0.3 && !s.shown, s);

// D5 an app open: a crumb between the logo and the empty run
await page.evaluate(() => openApp('echo')); await page.waitForTimeout(2600);
await page.evaluate(() => Dotty._t.place());
s = await S();
const bz = s.zones.find(z => z.kind === 'banner');
check('D5 with an app open the empty run no longer touches the logo', !!bz && !bz.adj && bz.x0 > L.r + 40, s.zones);
await page.evaluate(() => Dotty._t.out('banner')); await page.waitForTimeout(500);
check('D5 so it flies out over the crumb', (await S()).leaping);
await settle(); await page.waitForTimeout(500); s = await S();
check('D5 and lands in the empty run, feet on the baseline, covering no control', !s.leaping && s.kind === 'banner' && s.x - s.a > bz.x0 - 4 && Math.abs(s.y + s.b - bz.floorY) < 2.5 && (await covers()).length === 0, s);
await page.evaluate(() => Dotty._t.goHome()); await page.waitForTimeout(150);
check('D5 going home it flies back', (await S()).leaping, await S());
await settle(); await page.waitForTimeout(900); s = await S();
check('D5 and is behind the logo again', s.atHome && !s.shown, s);
await page.evaluate(() => document.getElementById('hub-logo').click()); await page.waitForTimeout(1500);   // back to the home screen

// D6 the rail
await page.evaluate(() => { document.body.classList.add('ws'); renderRail(); }); await page.waitForTimeout(1500);
let rz = await page.evaluate(() => { Dotty._t.place(); return Dotty.state().zones.map(z => z.kind); });
if (!rz.includes('rail')) { await page.evaluate(() => wsToggleRail()); await page.waitForTimeout(800); rz = await page.evaluate(() => { Dotty._t.place(); return Dotty.state().zones.map(z => z.kind); }); }
check('D6 an open rail with room is a safe stretch', rz.includes('rail'), rz);
await page.evaluate(() => Dotty._t.out('rail')); await page.waitForTimeout(400);
check('D6 it flies to the gap', (await S()).leaping);
await settle(); await page.waitForTimeout(700); s = await S();
const rr = await page.evaluate(() => { const r = document.getElementById('ws-rail'), h = r.querySelector('.ws-health').getBoundingClientRect(), f = r.querySelector('.ws-fold').getBoundingClientRect(); return { healthTop: h.top, foldTop: f.top, w: r.offsetWidth }; });
check('D6 it lands in the gap, standing on the line above the Sync row, inside the rail', s.kind === 'rail' && Math.abs(s.y + s.b - (rr.healthTop - 1)) < 2.5 && s.x < rr.w, [s, rr]);
check('D6 it covers neither the Sync row nor the Narrow button', s.y + s.b + 1 <= rr.healthTop + 1 && rr.foldTop > s.y + s.b && (await covers()).length === 0, [s.y + s.b, rr, await covers()]);
await page.evaluate(() => wsToggleRail());
let fright = false; for (let i = 0; i < 60 && !fright; i++) { if ((await S()).mood === 'worried') fright = true; await page.waitForTimeout(100); }
check('D6 folding the rail under it frightens it (worried face)', fright, [await S(), await page.evaluate(() => document.getElementById('ws-rail').offsetWidth)]);
await page.waitForTimeout(700); await settle(); await page.waitForTimeout(1200); s = await S();
check('D6 and it flies home behind the logo', s.atHome && !s.shown, s);
await page.evaluate(() => { document.body.classList.remove('ws'); }); await page.waitForTimeout(600);

// bring it out again for the rest
await page.evaluate(() => Dotty._t.out('banner')); await settle(); await page.waitForTimeout(1200); await calm();

// D7
await page.evaluate(() => { const z = Dotty.state().zones.find(z => z.kind === 'banner'); Dotty._t.walkTo(z.x0 + 10); }); await settle(); await calm();
await page.mouse.move(900, 500); await page.waitForTimeout(700);
s = await S();
check('D7 it leans toward the pointer and looks down at it', s.lean.x > 1.5 && s.lean.sh > 0.4 && s.look.y > 0 && s.look.x > 0, s);
check('D7 and keeps its front shape while it does (little shear, the same width and height)', s.lean.sh < 1.6 && Math.abs(s.a - 15) < 0.8 && Math.abs(s.b - 11.5) < 0.8, [s.lean.sh, s.a, s.b]);
await page.mouse.move(1000, 400); await page.waitForTimeout(6800);
s = await S();
for (let i = 0; i < 40 && (s.glancing || Math.abs(s.lean.x) > 0.3 || Math.abs(s.lean.sh) > 0.3); i++) { await page.waitForTimeout(250); s = await S(); }
check('D7 a pointer that stopped moving is forgotten, and the body comes back upright', Math.abs(s.lean.x) < 0.3 && Math.abs(s.lean.sh) < 0.3, s);
check('D7 and the loop stops', await stopped());
await calm();
await page.evaluate(() => {
  const w = document.createElement('div'); w.className = 'app-view'; w.id = 'dt-app'; w.style.cssText = 'position:fixed;left:100px;top:100px;right:auto;bottom:auto;width:600px;height:400px;z-index:5;background:#fff;display:flex';
  const f = document.createElement('iframe'); f.id = 'dt-frame'; f.style.cssText = 'width:100%;height:100%;border:0'; w.appendChild(f); document.body.appendChild(w);
  const d = f.contentDocument; d.open(); d.write('<!doctype html><body style="margin:0"><div id="toast" style="position:fixed;left:20px;bottom:20px;padding:8px;display:none">x</div><input id="ck" type="checkbox" style="position:absolute;left:40px;top:60px;width:24px;height:24px"><input id="tx" style="position:absolute;left:40px;top:120px"></body>'); d.close();
  Dotty._t.frames();
});
await page.mouse.move(700, 250); await page.waitForTimeout(700);
check('D7 the pointer over an open app is followed too', (await S()).lean.x > 1.5, await S());

// D12 (the frame is open)
const showToast = (txt) => page.evaluate(t => { const d = document.getElementById('dt-frame').contentDocument, e = d.getElementById('toast'); e.className = ''; e.style.display = 'block'; e.textContent = t; e.className = 'show'; }, txt);
await calm();
await showToast('Could not save the plate'); await page.waitForTimeout(250);
check('D12 an error toast inside the app worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2500);
await showToast('Exported the workbook'); await page.waitForTimeout(250);
check('D12 a success toast inside the app cheers it', (await emo()) === 'cheer', await emo());
for (let i = 0; i < 40 && (await S()).sats > 0; i++) await page.waitForTimeout(400);
await page.waitForTimeout(2500);
await page.mouse.click(152, 172); await page.waitForTimeout(250);
check('D12 ticking a box makes it glad', ['happy', 'cheer'].includes(await emo()), [await emo(), await S(), await page.evaluate(() => document.getElementById('dt-frame').contentDocument.getElementById('ck').checked)]);
await page.waitForTimeout(1600);
await page.mouse.click(160, 232); await page.keyboard.type('a'); await page.waitForTimeout(150);
check('D12 typing in a field makes it look at the field', await page.evaluate(() => Dotty.state().glancing));
await page.evaluate(() => document.getElementById('dt-app').remove());
await calm();
await page.evaluate(() => hubToast('Copied', 'ok')); await page.waitForTimeout(200);
check('D12 the shell\'s own confirmation cheers it', (await emo()) === 'cheer', await emo());
await page.waitForTimeout(1500);
await page.evaluate(() => hubToast('Could not reach the server', 'err')); await page.waitForTimeout(200);
check('D12 and its own error worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2600); await calm();

// D23 pressing the logo on and on: every press stays on the logo, and Dotty comes all the way out; a poke on the way does not strand it
await calm(); await page.evaluate(() => { Dotty._t.goHome(); }); await settle(); await page.waitForTimeout(900); await calm();
{
  const c = await logoC(); let taken = 0;
  for (let i = 0; i < 22; i++) {
    if (await page.evaluate(([x, y]) => !document.elementFromPoint(x, y).closest('#hub-logo'), [c.x + 5, c.y])) taken++;
    await page.mouse.click(c.x + 5, c.y); await page.waitForTimeout(110);
  }
  await settle(); const q = await S();
  check('D23 pressed on and on, the logo keeps every click', taken === 0, taken);
  check('D23 and Dotty ends up clear of the logo, not held, not stuck half behind it', !q.held && !q.atHome && q.x - q.a > c.r, [q.x, q.a, c.r, q.held]);
  const goal = await page.evaluate(() => { const g = Dotty._t.spec().x0 + 300; Dotty._t.walkTo(g); return g; }); await page.waitForTimeout(900);   // the logo may still be shaking: the place is read once
  const w = await S(); await page.mouse.click(w.x, w.y); await page.waitForTimeout(120);
  const after = await S(); await settle(); const end = await S();
  check('D23 poked on the way, it goes on to where it was going', w.walking && after.walking && Math.abs(end.anchor.x - goal) < 2, [w.walking, after.walking, end.anchor.x, goal]);
  await page.evaluate(() => Dotty._t.goHome()); await page.waitForTimeout(200);
  const t0 = Date.now(); await settle(); 
  check('D24 the way back through the door is brisk (under 9 s from 300 px)', Date.now() - t0 < 9000, Date.now() - t0);
  await page.waitForTimeout(600); await page.evaluate(() => Dotty._t.out('banner'));
  await page.waitForTimeout(650); const o = await S();
  check('D24 coming out, it is clear of the logo in well under a second', o.x - o.a > c.r, [o.x - o.a, c.r]);
  await settle(); await page.waitForTimeout(600); await calm();
}

// D25 a roll: once it is well over, the drawn frame is a quarter turn and the body keeps its front size
{
  await calm();
  const r = await page.evaluate(async () => {
    if (!Dotty._t.act('roll')) return { started: false };
    let turned = 0, bad = [], seen = new Set();
    for (let i = 0; i < 1500 && Dotty.state().act === 'roll'; i++) {
      await new Promise(f => requestAnimationFrame(f)); Dotty._t.step(0, 1);
      const q = Dotty.state(); if (Math.abs(q.theta) < 0.75) continue;
      turned++; const [rx, ry] = q.frame; seen.add(rx + ',' + ry);
      if (![rx, ry].every(v => v === 0 || Math.abs(v) === 1) && bad.length < 5) bad.push([q.theta, rx, ry]);
    }
    return { started: true, turned, bad, seen: seen.size };
  });
  check('D25 rolling, it is drawn only in quarter turns, every one of the four', r.started && r.turned > 20 && r.bad.length === 0 && r.seen === 4, r);
  await settle(); await page.waitForTimeout(900); await calm();
}

// D8
await calm(); s = await S();
const hopped = await page.evaluate(async () => {
  Dotty._t.hop(480); let maxJ = 0, minSq = 9, maxSq = -9;
  for (let i = 0; i < 160; i++) { await new Promise(r => setTimeout(r, 16)); const q = Dotty.state(); maxJ = Math.max(maxJ, q.jy); minSq = Math.min(minSq, q.sq); maxSq = Math.max(maxSq, q.sq); }
  return { maxJ, minSq, maxSq };
});
check('D8 a hop leaves the floor', hopped.maxJ > 16, hopped);
check('D8 and it squashes or stretches on the way', hopped.maxSq > 0.15 || hopped.minSq < -0.15, hopped);
await page.waitForTimeout(800); s = await S();
check('D8 it lands back on the floor line and the loop stops', s.jy === 0 && Math.abs(s.y + s.b - s.home.y) < 2.5 && await stopped(), s);
await calm();
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
s = await S();
check('D8 a click without moving pokes it (it says ouch) and does not carry it away', s.emo === 'ouch' && s.off < 12, s);
await page.waitForTimeout(3000); await calm();
const A0 = (await S()).mass; s = await S();
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
s = await S();
check('D8 a double poke splashes into droplets', s.sats >= 5, s);
for (let i = 0; i < 60 && (await S()).sats > 0; i++) await page.waitForTimeout(250);
await page.waitForTimeout(1500); s = await S();
check('D8 the droplets find the body again, the mass is back and the loop stops', s.sats === 0 && Math.abs(s.mass - A0) < 0.03 && await stopped(), [s.sats, s.mass, A0]);

// D9 dragging, flying back
await calm(); s = await S();
const place0 = { x: s.anchor.x, y: s.anchor.y };
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(250, 650, { steps: 8 }); await page.mouse.move(420, 480, { steps: 8 }); await page.waitForTimeout(500);
let hd = await S();
check('D9 the body is carried freely: it is under the pointer, wherever that is, with no tether to its place', hd.held && Math.hypot(hd.x - 420, hd.y - 480) < 40 && Math.hypot(hd.x - s.x, hd.y - s.y) > 200 && hd.off < 5, hd);
check('D9 it looks startled while it is pulled', ['wow', 'ouch', 'dizzy'].includes(hd.mood), hd.mood);
await page.mouse.up(); await page.waitForTimeout(250);
check('D9 let go, it is in the air', (await S()).leaping, await S());
await settle(); await page.waitForTimeout(900); s = await S();
check('D9 it is back on the very place it was, feet on the line', !s.held && Math.abs(s.anchor.x - place0.x) < 2 && Math.abs(s.anchor.y - place0.y) < 2 && Math.abs(s.y + s.b - s.home.y) < 3, [s.anchor, place0]);
check('D9 and the loop stops again', await stopped(9000));
const styles = new Set();
for (let k = 0; k < 8; k++) {
  await calm(); s = await S();
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x + 120, s.y + 160, { steps: 5 }); await page.waitForTimeout(200); await page.mouse.up();
  for (let w = 0; w < 80; w++) { const st = await S(); if (st.leaping && !st.thrown) { styles.add(st.style); break; } await page.waitForTimeout(100); }
  await settle(); await page.waitForTimeout(1500);
}
check('D9 it goes back up with a jetpack or a balloon, and not always the same one', styles.size >= 2 && [...styles].every(k => ['rocket', 'balloon'].includes(k)), [...styles]);

// D10 every way of flying
const ways = await page.evaluate(async () => {
  const out = [], P = Dotty.state().zones.find(z => z.kind === 'banner');
  Dotty._t.out('banner'); for (let i = 0; i < 600 && Dotty.state().walking; i++) Dotty._t.step(1 / 60, 1);
  for (const st of ['rocket', 'balloon', 'chute', 'umbrella', 'hop']) {
    Dotty._t.flyTo('banner', P.x1 - 20, st, 0.5); let bad = null, maxY = 1e9;
    for (let i = 0; i < 400 && Dotty.state().leaping; i++) { Dotty._t.step(1 / 60, 1); const q = Dotty.state(); if (![q.x, q.y, q.a, q.b, q.theta].every(Number.isFinite)) bad = 'NaN'; else if (q.x < -2 || q.x > innerWidth + 2 || q.y > innerHeight + 2) bad = 'outside ' + q.x + ',' + q.y; maxY = Math.min(maxY, q.y); }
    for (let i = 0; i < 90; i++) Dotty._t.step(1 / 60, 1);
    const q = Dotty.state(); out.push({ st, bad, still: q.leaping, ax: q.anchor.x, ay: q.anchor.y, th: q.theta, fy: Dotty._t.spec().floorY, tx: P.x1 - 20, maxY });
    Dotty._t.flyTo('banner', P.x0 + 120, 'arc', 0.5); for (let i = 0; i < 400 && Dotty.state().leaping; i++) Dotty._t.step(1 / 60, 1);
  }
  return out;
});
for (const w of ways) check('D10 flying "' + w.st + '" arrives on the spot, upright, on the floor line', !w.bad && !w.still && Math.abs(w.ax - w.tx) < 2 && Math.abs(w.ay - w.fy) < 1.5 && Math.abs(w.th) < 0.1, w);
await calm(); await page.evaluate(() => Dotty._t.goHome()); await settle(); await page.waitForTimeout(1200);

// D11 shaken too much
await page.evaluate(() => Dotty._t.out('banner')); await settle(); await page.waitForTimeout(1200); await calm(); s = await S();
await page.mouse.move(s.x, s.y); await page.mouse.down();
let dizzy = false;
for (let i = 0; i < 80; i++) { await page.mouse.move(s.x + (i % 2 ? 160 : -40), s.y + (i % 2 ? 150 : 30)); await page.waitForTimeout(14); if (!dizzy && (await S()).mood === 'dizzy') dizzy = true; if (!(await S()).held) break; }
check('D11 shaking it makes it dizzy first', dizzy);
await page.mouse.up(); await page.waitForTimeout(300); s = await S();
check('D11 shaken too much it is frightened (pale, worried) and flying home', s.mood === 'worried' && !s.held && s.leaping, [s.mood, s.held, s.leaping]);
await settle(); await page.waitForTimeout(1500); s = await S();
check('D11 it ends behind the logo and the loop stops', s.atHome && !s.shown && await stopped(), s);
await page.evaluate(() => { Dotty._t.auto(true); });
for (let i = 0; i < 12; i++) await page.evaluate(() => Dotty._t.stroll());   // a stroll of its own is allowed, but not while it is frightened
await page.waitForTimeout(600);
check('D11 and it stays in for a while (no outing of its own just after a fright)', (await S()).atHome, await S());
await page.evaluate(() => { Dotty._t.auto(false); });
await page.evaluate(() => Dotty._t.out('banner'));   // the first outing after: you can call it out
await settle(); await page.waitForTimeout(1200); await calm();
let cross = false;
for (let k = 0; k < 7 && !cross; k++) {   // pulled about again and again
  s = await S(); if (s.atHome) break;
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x + 90, s.y + 90, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(200);
  cross = (await S()).mood === 'angry';
  await settle(); await page.waitForTimeout(700);
}
check('D11 pulled about again and again, it gets angry and goes home', cross && (await S()).atHome, [cross, await S()]);
await settle(); await page.waitForTimeout(1500);

// D13 faces (bring it out first)
await page.evaluate(() => { Dotty._t.summon && 0; });
await page.evaluate(() => Dotty.summon()); await settle(); await page.waitForTimeout(1500); await calm(); await page.mouse.move(600, 300); await page.waitForTimeout(300);
{ const q = await S(); await page.mouse.move(q.x, q.y + 1, { steps: 6 }); } await page.waitForTimeout(1900);
check('D13 hovering on it for a while makes it fond', (await S()).mood === 'love', await S());
await page.mouse.move(600, 300); await page.waitForTimeout(3200); await calm();
await page.evaluate(() => Dotty._t.sleep()); await page.waitForTimeout(300);
check('D13 told to sleep, it sleeps and the loop is stopped (a nap costs nothing)', (await S()).mood === 'sleep' && await stopped(), await S());
await page.mouse.move(640, 320); await page.waitForTimeout(300);
check('D13 any input wakes it', !(await S()).asleep, await S());
await page.waitForTimeout(2600); await calm();

// D14
await page.evaluate(() => Dotty.set(false));
check('D14 off removes everything', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !document.body.classList.contains('dotty-on') && !Dotty.isOn() && !Dotty.state().running));
await page.mouse.move(500, 300); await page.waitForTimeout(400);
check('D14 and nothing wakes up after it', !(await S()).running);
check('D14 switched off, its switch stays in Settings', await page.evaluate(() => { openSettings('appearance'); const ok = !document.getElementById('dotty-set').hidden && !document.getElementById('dotty-chk').checked; closeSettings(); return ok; }));
await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(1500);
s = await S();
check('D14 on again starts with one body, at its place beside the logo', s.hits === 1 && s.sats === 0 && !s.atHome && s.shown && s.kind === 'banner' && !s.playing, s);

// D15
await page.evaluate(() => { Dotty.set(false); Dotty.set(true); }); await page.waitForTimeout(800);
const bad = await page.evaluate(async () => {
  const out = [], rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 160; i++) {
    const r = Math.random(), P = Dotty._t.spec();
    if (r < 0.1) { if (Dotty.state().atHome) Dotty._t.out(); else Dotty._t.walkTo(rnd(P.x0, P.x1)); } else if (r < 0.2) Dotty._t.hop(rnd(300, 600)); else if (r < 0.3) Dotty._t.splash(7, { party: true }); else if (r < 0.4) Dotty._t.poke();
    else if (r < 0.5) Dotty._t.flyTo(Math.random() < 0.5 ? 'home' : 'banner', rnd(P.x0, P.x1)); else if (r < 0.55) Dotty._t.goHome();
    else if (r < 0.75) Dotty._t.setLook(rnd(-50, 1400), rnd(-50, 900)); else if (r < 0.85) Dotty.react(['good', 'bad', 'done', 'tick', 'app'][Math.floor(rnd(0, 5))]);
    for (let k = 0; k < 3; k++) Dotty._t.step(1 / 60, 8);
    const q = Dotty.state(), vw = innerWidth, vh = innerHeight;
    const nums = [q.x, q.y, q.a, q.b, q.jy, q.off, q.sq, q.mass].concat(q.col);
    if (nums.some(v => !Number.isFinite(v))) out.push(['NaN', i, nums]);
    else if (q.x < -2 || q.x > vw + 2 || q.y > vh + 2 || q.y < -2) out.push(['outside', i, q.x, q.y, q.b]);
  }
  return out;
});
check('D15 no NaN, nothing leaves the window', bad.length === 0, bad.slice(0, 3));
check('D15 no script errors', errs.filter(e => !/atob|InvalidCharacter/.test(e)).length === 0, errs.slice(0, 3));

// D17 up and across: something that lifts. Down: something that slows. Slow, painted, put away on landing, and catchable in mid-air.
const gp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await gp.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.__freeze = false; window.requestAnimationFrame = f => window.__freeze ? 0 : r(f); });
await gp.goto('file://' + SHELL, { waitUntil: 'load' }); await gp.waitForTimeout(600);
await gp.evaluate(() => Dotty._t.needDelay(1e12));   // opened as a file the Hub ends up "Not synced": D29 is where that is checked
await gp.evaluate(() => Dotty.set(true)); await gp.waitForTimeout(1500);
await gp.evaluate(() => { Dotty._t.auto(false); document.body.classList.add('ws'); renderRail(); }); await gp.waitForTimeout(1500);
if (!(await gp.evaluate(() => { Dotty._t.place(); return Dotty.state().zones.some(z => z.kind === 'rail'); }))) { await gp.evaluate(() => wsToggleRail()); await gp.waitForTimeout(900); await gp.evaluate(() => Dotty._t.place()); }
const trips = await gp.evaluate(() => {
  window.__freeze = true;
  const out = { up: [], down: [] }, T = Dotty._t;
  const colours = { rocket: ['255,222,80', '255,142,38'], balloon: ['232,86,70'], chute: ['255,240,214'], umbrella: ['142,111,207', '255,111,168'] };
  const count = k => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255 && colours[k].includes(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) n++; return n; };
  for (const dir of ['up', 'down']) for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 300; k++) T.step(1 / 60, 1);
    if (dir === 'up') { T.lift(700, 560); T.flyTo('banner', 500); } else { T.lift(560, 200); T.flyTo('rail', 90); }
    const q = Dotty.state(), r = { style: q.style, dur: q.dur };
    for (let k = 0; k < Math.round(q.dur * 0.55 * 60); k++) T.step(1 / 60, 1);
    r.gear = Dotty.state().gear; r.paint = r.gear ? count(r.gear) : 0;
    for (let k = 0; k < 600 && Dotty.state().leaping; k++) T.step(1 / 60, 1);
    for (let k = 0; k < 120; k++) T.step(1 / 60, 1);
    r.after = [Dotty.state().gear, Dotty.state().parts]; out[dir].push(r);
  }
  return out;
});
const lifts = ['rocket', 'balloon'], slows = ['chute', 'umbrella'];
check('D17 going up it takes a jetpack or a balloon, never the same twice running', trips.up.every((t, i) => lifts.includes(t.style) && (!i || t.style !== trips.up[i - 1].style)), trips.up.map(t => t.style));
check('D17 going down it opens a parachute or an umbrella', trips.down.every(t => slows.includes(t.style)), trips.down.map(t => t.style));
check('D17 the gadget is on the canvas in mid-flight', [...trips.up, ...trips.down].every(t => t.gear === t.style && t.paint >= 3), [...trips.up, ...trips.down].map(t => [t.style, t.gear, t.paint]));
check('D17 and it takes its time (1.5 s at the least for a long way)', [...trips.up, ...trips.down].every(t => t.dur >= 1.5), [...trips.up, ...trips.down].map(t => t.dur));
check('D17 and it is put away after landing, smoke and all', [...trips.up, ...trips.down].every(t => !t.after[0] && !t.after[1]), [...trips.up, ...trips.down].map(t => t.after));
const mid = await gp.evaluate(() => { Dotty._t.lift(700, 600); Dotty._t.flyTo('banner', 500, 'balloon'); for (let k = 0; k < 90; k++) Dotty._t.step(1 / 60, 1); window.__freeze = false; const q = Dotty.state(); Dotty._t.step(0.016, 1); return { x: q.x, y: q.y, leap: q.leaping }; });
await gp.mouse.move(mid.x, mid.y); await gp.mouse.down(); await gp.waitForTimeout(250);
let cq = await gp.evaluate(() => Dotty.state());
check('D17 it can be caught in mid-air', mid.leap && cq.held && !cq.leaping, [mid, cq.held, cq.leaping]);
await gp.mouse.up(); await gp.waitForTimeout(200); cq = await gp.evaluate(() => Dotty.state());
check('D17 let go, it sets off again for where it was going', !cq.held && cq.leaping, [cq.held, cq.leaping]);
for (let i = 0; i < 80 && (await gp.evaluate(() => Dotty.state().leaping)); i++) await gp.waitForTimeout(150);
await gp.waitForTimeout(600); cq = await gp.evaluate(() => Dotty.state());
check('D17 and arrives there', cq.kind === 'banner' && Math.abs(cq.anchor.x - 500) < 2, [cq.kind, cq.anchor]);
await gp.close();

// D18 – D22 on a page of their own, the clock in our hands
const pp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const perrs = []; pp.on('pageerror', e => perrs.push(String(e)));
await pp.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.__freeze = false; window.requestAnimationFrame = f => window.__freeze ? 0 : r(f); });
await pp.goto('file://' + SHELL, { waitUntil: 'load' }); await pp.waitForTimeout(600);
await pp.evaluate(() => Dotty._t.needDelay(1e12));   // opened as a file the Hub ends up "Not synced": D29 is where that is checked
await pp.evaluate(() => Dotty.set(true)); await pp.waitForTimeout(1500);
const Q = () => pp.evaluate(() => Dotty.state());
const stand = () => pp.evaluate(() => { Dotty._t.auto(false); window.__freeze = true; for (let i = 0; i < 1200 && Dotty.state().leaping; i++) Dotty._t.step(1 / 60, 1); Dotty._t.end(); Dotty._t.peek(320); for (let i = 0; i < 150; i++) Dotty._t.step(1 / 60, 1); window.__freeze = false; Dotty._t.step(0.016, 1); });

// D18
await stand(); let q = await Q();
await pp.mouse.move(q.x, q.y); await pp.mouse.down();
let kept = true;
for (let i = 0; i <= 120 && kept; i++) { const an = i / 60 * 2 * Math.PI; await pp.mouse.move(640 + 260 * Math.cos(an), 420 + 180 * Math.sin(an)); await pp.waitForTimeout(25); kept = (await Q()).held; }
check('D18 two wide, calm circles and it is still in the hand', kept, await Q());

// D19 (still held)
const lc = await pp.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await pp.mouse.move(lc.x + 4, lc.y + 2, { steps: 20 }); await pp.waitForTimeout(500);
const overLogo = await pp.evaluate(() => {
  const c = document.querySelector('.dotty-cv'), m = /translate\((-?\d+)px, ?(-?\d+)px\)/.exec(c.style.transform), lr = document.getElementById('hub-logo').getBoundingClientRect(), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 200) { const x = +m[1] + i * 3 + 1.5, y = +m[2] + j * 3 + 1.5; if (x > lr.left + 2 && x < lr.right - 2 && y > lr.top + 2 && y < lr.bottom - 2) n++; }
  return n;
});
check('D19 carried over the logo it is painted in front of it', overLogo > 30, overLogo);
// how many separate pieces are on the canvas (the orange "!" beside its head is not part of it)
const pieces = () => pp.evaluate(() => {
  const c = document.querySelector('.dotty-cv'), W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, on = new Uint8Array(W * H), seen = new Uint8Array(W * H); let n = 0;
  for (let i = 0; i < W * H; i++) on[i] = d[i * 4 + 3] > 200 && !(d[i * 4] === 250 && d[i * 4 + 1] === 170) ? 1 : 0;
  for (let i = 0; i < W * H; i++) { if (!on[i] || seen[i]) continue; let size = 0; const st = [i]; seen[i] = 1; while (st.length) { const k = st.pop(); size++; const x = k % W, y = (k / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy, j = b * W + a; if (a >= 0 && a < W && b >= 0 && b < H && on[j] && !seen[j]) { seen[j] = 1; st.push(j); } } } if (size > 0) n++; }
  return n;
});
let broke = [];
for (let i = 0; i < 24; i++) { await pp.mouse.move(400 + (i % 4 < 2 ? 420 : 0), 300 + (i % 6 < 3 ? 220 : 0)); await pp.waitForTimeout(45); const n = await pieces(); if (!(await Q()).held) break; if (n !== 1) broke.push([i, n]);   /* counted only while in the hand: frightened, it has a jetpack and a mark beside it */ await pp.waitForTimeout(i % 3 ? 20 : 200); }
check('D19 flung about, it stays in one piece (nothing drops off it)', broke.length === 0, broke.slice(0, 5));
await pp.mouse.up(); await pp.waitForTimeout(300);
await stand();
const hopTop = await pp.evaluate(() => new Promise(done => { Dotty._t.hop(900); let top = 1e9, n = 0; const f = () => { const s = Dotty.state(); top = Math.min(top, s.y - s.b); if (++n < 90) requestAnimationFrame(f); else done(top); }; f(); }));
check('D19 a hop stays inside the window', hopTop > -2, hopTop);

// D20
const acts = await pp.evaluate(() => Dotty._t.acts);
check('D20 there are eleven games', acts.length === 11 && acts.includes('laser'), acts);
for (const name of acts) {
  await stand();
  const r = await pp.evaluate(n => {
    window.__freeze = true;
    const started = Dotty._t.act(n); let bad = null, k = 0, painted = 0, far = 0;
    const vw = innerWidth;
    for (; k < 2700 && (Dotty.state().act === n || Dotty.state().leaping); k++) {
      Dotty._t.step(1 / 60, 1);
      const s = Dotty.state();
      if (![s.x, s.y, s.a, s.b, s.theta, s.air].every(Number.isFinite)) bad = 'NaN';
      else if (s.x < -2 || s.x > vw + 2 || s.y > 120 || s.y < -20) bad = 'out ' + s.x + ',' + s.y;
      far = Math.max(far, s.x);
    }
    for (let i = 0; i < 180; i++) Dotty._t.step(1 / 60, 1);
    const s = Dotty.state(), sp = Dotty._t.spec();
    return { started, bad, secs: k / 60, act: s.act, x: s.anchor.x, x0: sp.x0, x1: sp.x1, air: s.air, th: s.theta, fy: s.anchor.y - sp.floorY, col: s.col, gear: document.querySelector('#opts-btn svg').getAttribute('class') || '', balls: document.querySelectorAll('.dotty-ball').length, parts: s.parts };
  }, name);
  check('D20 "' + name + '" starts, runs and ends (under 45 s)', r.started && !r.bad && !r.act && r.secs > 2 && r.secs < 45, r);
  check('D20 "' + name + '" leaves it standing on the banner stretch, upright, its own colour, nothing behind', r.x >= r.x0 - 2 && r.x <= r.x1 + 2 && r.air === 0 && Math.abs(r.th) < 0.12 && Math.abs(r.fy) < 1.5 && Math.abs(r.col[0] - 16) < 14 && Math.abs(r.col[1] - 150) < 14 && !r.gear.includes('dotty-spin') && r.balls === 0 && r.parts === 0, r);
}

// D21
const free = () => pp.evaluate(() => ['#hub-search', '#opts-btn'].every(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return [0.1, 0.5, 0.9].every(f => { const t = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2); return !!t && !t.classList.contains('dotty-hit'); }); }));
for (const name of ['seek', 'gear', 'search', 'ball']) {
  await stand();
  const blocked = [];
  await pp.evaluate(n => { window.__freeze = true; Dotty._t.act(n); }, name);
  for (let i = 0; i < 100 && (await pp.evaluate(() => !!Dotty.state().act)); i++) { await pp.evaluate(() => { for (let k = 0; k < 15; k++) Dotty._t.step(1 / 60, 1); }); if (!(await free())) blocked.push(i); }
  check('D21 "' + name + '": the search box and Settings keep their clicks all the way through', blocked.length === 0, blocked.slice(0, 5));
  await pp.evaluate(() => { window.__freeze = false; });
}
await stand(); await pp.evaluate(() => Dotty._t.act('dash')); await pp.waitForTimeout(900);
check('D21 a game is on', (await Q()).act === 'dash', await Q());
await pp.click('#hub-search'); await pp.waitForTimeout(200);
check('D21 a click on the search box opens it and ends the game', (await Q()).act === '' && await pp.evaluate(() => document.getElementById('hub-spot-back').classList.contains('open')));

// D22 (the search panel is open, while it plays)
await pp.keyboard.press('Escape'); await pp.waitForTimeout(600); await stand();
await pp.evaluate(() => openSettings('appearance')); await pp.waitForTimeout(900);
{ const a = await Q(); check('D22 not playing, a dialog does not move it', !a.leaping && !a.walking && a.kind === 'banner', a); }
await pp.evaluate(() => closeSettings()); await pp.waitForTimeout(600);
await pp.evaluate(() => { Dotty._t.auto(true); Dotty.play(); Dotty._t.end(); }); await pp.click('#hub-search'); await pp.waitForTimeout(200);
for (let i = 0; i < 40 && ((await Q()).leaping || (await Q()).kind !== 'card'); i++) await pp.waitForTimeout(150);
const sits = () => pp.evaluate(() => { const s = Dotty.state(), e = document.querySelector('#hub-spot-back.open>div') || document.querySelector('#settings-back:not(.hidden) .set-card'), r = e && e.getBoundingClientRect(); return { kind: s.kind, leap: s.leaping, on: !!r && Math.abs(s.y + s.b - r.top - 1) < 4 && s.x > r.left && s.x < r.right, s: [s.x, s.y + s.b], top: r && r.top }; });
let sit = await sits();
check('D22 the search panel open: it sits on its top edge', sit.kind === 'card' && !sit.leap && sit.on, sit);
await pp.keyboard.press('Escape'); await pp.waitForTimeout(600);
for (let i = 0; i < 60 && ((await Q()).leaping || (await Q()).kind !== 'banner'); i++) await pp.waitForTimeout(150);
check('D22 closed: back to the banner', (await Q()).kind === 'banner', await Q());
await pp.evaluate(() => openSettings('appearance')); await pp.waitForTimeout(700);
for (let i = 0; i < 40 && ((await Q()).leaping || (await Q()).kind !== 'card'); i++) await pp.waitForTimeout(150);
sit = await sits();
check('D22 Settings open: it sits on the card', sit.kind === 'card' && !sit.leap && sit.on, sit);
check('D22 and the close button keeps its click', await pp.evaluate(() => { const e = document.querySelector('#settings-back .set-x'), r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e; }));
await pp.evaluate(() => closeSettings()); await pp.waitForTimeout(600);
for (let i = 0; i < 60 && ((await Q()).leaping || (await Q()).kind !== 'banner'); i++) await pp.waitForTimeout(150);
check('D22 closed: on the banner again', (await Q()).kind === 'banner', await Q());
check('D20 no script errors in the games', perrs.filter(e => !/atob|InvalidCharacter/.test(e)).length === 0, perrs.slice(0, 3));
await pp.close();

// D26 a cell of the body (counted from the body's own centre) that changes and is back within a fifth of a second is a flicker
const sp_ = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await sp_.goto('file://' + SHELL, { waitUntil: 'load' }); await sp_.waitForTimeout(600);
await sp_.evaluate(() => Dotty._t.needDelay(1e12));   // opened as a file the Hub ends up "Not synced": D29 is where that is checked
await sp_.evaluate(() => { Dotty.set(true); Dotty._t.auto(false); }); await sp_.waitForTimeout(2500);
const fl = await sp_.evaluate(async () => {
  window.requestAnimationFrame = () => 0;   // stepped by hand: sixty drawn frames a second
  const T = Dotty._t, cv = document.querySelector('.dotty-cv');
  const snap = () => {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(cv.style.transform), B = T.drawn(), map = new Map();
    for (let j = 0; j < cv.height; j++) for (let i = 0; i < cv.width; i++) { const q = (j * cv.width + i) * 4; if (d[q + 3] < 200) continue; map.set(Math.round((+m[1] + i * 3 - B.cx) / 3) + ',' + Math.round((+m[2] + j * 3 - B.cy) / 3), (d[q] >> 4) + '.' + (d[q + 1] >> 4) + '.' + (d[q + 2] >> 4)); }
    return map;
  };
  function run(secs, each) {
    const F = [], keys = new Set(); for (let f = 0; f < secs * 60; f++) { if (each) each(f); T.step(1 / 120, 2); F.push(snap()); }
    let flips = 0; F.forEach(m => m.forEach((v, k) => keys.add(k)));
    keys.forEach(k => { let prev = F[0].get(k) || '', was = null, at = 0; for (let f = 1; f < F.length; f++) { const v = F[f].get(k) || ''; if (v !== prev) { if (v === was && f - at <= 12) flips++; was = prev; at = f; prev = v; } } });
    return { flips: +(flips / secs).toFixed(1), cells: keys.size };
  }
  T.peek(200); run(1);
  T.walkTo(Dotty.state().anchor.x + 150); const walk = run(3);
  run(1.5); T.poke(); const poke = run(2);
  run(2); const look = run(3, f => { const c = T.body(); T.setLook(c.x + Math.cos(f / 60) * 150, c.y + 100 + Math.sin(f / 60) * 60); });
  return { walk, poke, look };
});
check('D26 walking, the pixels hold still (only the arms swing)', fl.walk.cells > 60 && fl.walk.flips < 25, fl.walk);
check('D26 settling after a poke, no boiling edge', fl.poke.flips < 12, fl.poke);
check('D26 leaning to the pointer, no boiling edge', fl.look.flips < 12, fl.look);
await sp_.close();

// D27–D30
{
  const sw = await browser.newPage({ viewport: { width: 1280, height: 800 } }); sw.on('pageerror', e => errs.push(String(e)));
  await sw.goto('file://' + SHELL, { waitUntil: 'load' }); await sw.waitForTimeout(600);
  await sw.evaluate(() => { localStorage.removeItem('lb_timers'); localStorage.removeItem('hub_dotty_seen'); }); await sw.reload({ waitUntil: 'load' }); await sw.waitForTimeout(1500);
  await sw.evaluate(() => Dotty.set(true)); await sw.waitForTimeout(1500);
  const q = () => sw.evaluate(() => { const st = Dotty.state(), e = document.querySelector('.dotty-say'), r = e.getBoundingClientRect(), l = document.getElementById('hub-logo').getBoundingClientRect(), bad = [];
    const words = e.style.display === 'none' ? '' : e.textContent;
    if (words) for (const c of ['#hub-logo', '#hub-search-wrap', '#opts-btn', '#nav-crumb', '#hub-nav .nav-btn']) document.querySelectorAll(c).forEach(n => { const b = n.getBoundingClientRect(); if (b.width && b.height && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top) bad.push(c); });
    return { words, bad, msg: st.msg, shown: st.shown, x: st.anchor.x, y: st.y, b: st.spec.kind, gap: r.left - (st.x + st.a), walking: st.walking, leaping: st.leaping, act: st.act, held: st.held }; });
  const posted = async (ms = 20000) => { const t0 = Date.now(); let v = await q(); while (!(v.words && !v.walking && !v.leaping) && Date.now() - t0 < ms) { await sw.waitForTimeout(150); v = await q(); } return v; };
  check('D27 nothing to say: no words', !(await q()).words && !(await q()).msg, await q());
  await sw.evaluate(() => { localStorage.setItem('lb_timers', JSON.stringify([{ id: 't1', ends: Date.now() + 90000, label: 'Lysis', expId: 'e1' }])); Dotty._t.refresh(); });
  let a = await posted(); await sw.waitForTimeout(1200); let b = await q();
  check('D27 it comes out beside the logo with the countdown next to it', a.shown && /^\d:\d\d · Lysis$/.test(a.words) && a.gap > 0 && a.gap < 34 && !a.bad.length, a);
  check('D27 the countdown ticks', b.words !== a.words && /Lysis$/.test(b.words), [a.words, b.words]);
  // watched for longer than it ever waits before going off somewhere (6 s), after a poke, which is what sends it wandering
  const stays = async (x0, secs) => { const t0 = Date.now(); let far = 0, played = '', off = 0; while (Date.now() - t0 < secs * 1000) { const v = await q(); far = Math.max(far, Math.abs(v.x - x0)); played = v.act || played; if (!v.words) off++; await sw.waitForTimeout(250); } return { far, played, off }; };
  a = await q(); await sw.mouse.click(a.x, a.y); await sw.waitForTimeout(1500); await posted(); await sw.mouse.move(640, 500);
  let w = await stays(a.x, 9);
  check('D27 poked, it does not wander off or play while the timer runs', w.far < 12 && !w.played && w.off < 3, w);
  a = await q();
  await sw.mouse.move(a.x, b.y); await sw.mouse.down(); await sw.mouse.move(640, 300, { steps: 12 }); await sw.waitForTimeout(300); const h = await q();
  await sw.mouse.up(); await sw.waitForTimeout(600); b = await posted();
  check('D27 carried, the words go; let go, it flies back to them', h.held && !h.words && !!b.words && Math.abs(b.x - a.x) < 12, [h, b]);
  await sw.mouse.move(640, 500); w = await stays(b.x, 8);
  check('D27 landed back, it stays', w.far < 12 && !w.played && w.off < 3, w);
  // D28
  await sw.evaluate(() => { window.__went = []; window.openApp = id => __went.push(id); window._withLb = f => f({ openExp: id => __went.push(id) });
    localStorage.setItem('lb_timers', JSON.stringify([{ id: 't1', ends: Date.now() - 1000, label: 'Lysis', expId: 'e1' }])); Dotty._t.refresh(); });
  await sw.waitForTimeout(3000); a = await posted();
  check('D28 over, it says done', a.words === 'Lysis · done' && a.shown, a);
  await sw.click('.dotty-say', { timeout: 3000 }).catch(() => {}); await sw.waitForTimeout(500); b = await q();
  check('D28 pressing opens that experiment, once, and the words go', !b.words && !b.msg && (await sw.evaluate(() => __went.join())) === 'labbook,e1', [b, await sw.evaluate(() => __went)]);
  // D29
  await sw.evaluate(() => { document.body.classList.add('ws'); renderRail(); }); await sw.waitForTimeout(600);
  for (const [health, folder, text] of [['err', '', 'Not synced'], ['warn', 'prompt', 'Backup waiting']]) {
    await sw.evaluate(([hl, fo]) => { clearTimeout(window._railHealthT); window.__fixed = 0; window.railHealthClick = () => __fixed++; const e = document.querySelector('#ws-rail .ws-health'); e.dataset.health = hl; e.dataset.folder = fo; Dotty._t.needDelay(0); Dotty._t.refresh(); }, [health, folder]);
    a = await posted();
    check('D29 ' + text + ': it says so', a.words === text && !a.bad.length, a);
    await sw.click('.dotty-say', { timeout: 3000 }).catch(() => {}); await sw.waitForTimeout(500); b = await q();
    check('D29 ' + text + ': pressing goes to the rail action, then quiet', !b.words && !b.msg && (await sw.evaluate(() => __fixed)) === 1, [b, await sw.evaluate(() => __fixed)]);
    await sw.evaluate(() => { document.querySelector('#ws-rail .ws-health').dataset.health = 'ok'; Dotty._t.refresh(); });
  }
  // D30
  await sw.reload({ waitUntil: 'load' }); await sw.waitForTimeout(1500);
  await sw.evaluate(() => { document.querySelector('#nav-crumb') && openApp('echo'); }); await sw.waitForTimeout(2500);
  await sw.evaluate(() => { localStorage.setItem('lb_timers', JSON.stringify([{ id: 't2', ends: Date.now() + 90000, label: 'Antibody' }])); Dotty._t.refresh(); });
  await sw.waitForTimeout(1500); a = await posted();
  check('D30 an app open: past the crumb, covering no control', /Antibody$/.test(a.words) && !a.bad.length, a);
  await sw.close();
  const rq = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await rq.goto('file://' + SHELL, { waitUntil: 'load' }); await rq.waitForTimeout(600);
  await rq.evaluate(() => { localStorage.setItem('lb_timers', JSON.stringify([{ id: 't3', ends: Date.now() + 60000, label: 'Wash' }])); Dotty.set(true); }); await rq.waitForTimeout(3500);
  const rv = await rq.evaluate(() => { const st = Dotty.state(), e = document.querySelector('.dotty-say'); return { words: e.style.display === 'none' ? '' : e.textContent, walking: st.walking, leaping: st.leaping, shown: st.shown }; });
  check('D30 reduced motion: the words, no walk', /Wash$/.test(rv.words) && !rv.walking && !rv.leaping && rv.shown, rv);
  await rq.evaluate(() => localStorage.removeItem('lb_timers')); await rq.close();
}

// D31 – D33
{
  const tp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await tp.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.__loops = {}; window.requestAnimationFrame = f => r(t => { if (f.name === 'loop') __loops[t] = (__loops[t] || 0) + 1; f(t); }); });
  await tp.goto('file://' + SHELL, { waitUntil: 'load' }); await tp.waitForTimeout(600);
  await tp.evaluate(() => { Dotty._t.needDelay(1e12); Dotty.set(true); }); await tp.waitForTimeout(1500);
  await tp.evaluate(() => { Dotty._t.auto(false); Dotty._t.out('banner'); });
  const T = () => tp.evaluate(() => Dotty.state());
  const rest = async () => { const t0 = Date.now(); let v = await T(); while ((v.walking || v.leaping) && Date.now() - t0 < 25000) { await tp.waitForTimeout(150); v = await T(); } await tp.waitForTimeout(500); return T(); };
  const trace = () => tp.evaluate(() => { window.__path = []; window.__seen = false; const g = window.__gen = (window.__gen || 0) + 1; (function f() { if (g !== window.__gen) return; const s = Dotty.state(); if (s.thrown) { __path.push([s.anchor.x, s.anchor.y]); window.__seen = true; } if (s.thrown || !window.__seen) requestAnimationFrame(f); })(); });
  // the pointer is moved inside the page, so that the hand's speed does not depend on how fast the test runs
  const drag = (from, to, still) => tp.evaluate(async ([from, to, still]) => {
    const hit = document.querySelector('.dotty-hit'), ev = (type, p) => hit.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: p[0], clientY: p[1] }));
    const wait = ms => new Promise(f => setTimeout(f, ms));
    ev('pointerdown', from);
    for (let i = 1; i <= 6; i++) { await wait(16); ev('pointermove', [from[0] + (to[0] - from[0]) * i / 6, from[1] + (to[1] - from[1]) * i / 6]); }
    if (still) await wait(400);
    ev('pointerup', to);
  }, [from, to, still]);
  let v = await rest(); const place = { x: v.anchor.x, y: v.anchor.y };
  // a throw to the right and up
  await trace(); await drag([v.x, v.y], [v.x + 420, v.y + 220], true); await rest();
  let path = await tp.evaluate(() => __path);
  check('D31 let go from a still hand, it is not thrown: it never drops to the floor of the window', path.length === 0, [path.length, path[0], path[path.length - 1]]);
  v = await rest();
  check('D31 and then goes back to the very place it was', Math.abs(v.anchor.x - place.x) < 2 && Math.abs(v.anchor.y - place.y) < 2, [v.anchor, place]);
  await trace(); await drag([v.x, v.y], [v.x + 260, v.y + 140], false); await tp.waitForTimeout(100); v = await rest();
  path = (await tp.evaluate(() => __path)).filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);   // flat against something, it holds still for a few frames
  let floor = 0, wall = 0, out = 0;
  for (let i = 2; i < path.length; i++) {
    const [x0, y0] = path[i - 2], [x1, y1] = path[i - 1], [x2, y2] = path[i];
    if (y1 > 780 && y1 - y0 > 3 && y1 - y2 > 3) floor++;
    if ((x1 - x0 > 3 && x1 - x2 > 3) || (x0 - x1 > 3 && x2 - x1 > 3)) wall++;
    if (x2 < 0 || x2 > 1280 || y2 < 0 || y2 > 800) out++;
  }
  const xs = path.map(p => p[0]);
  check('D31 thrown, it flies on past the hand, bounces off the floor and a side, and never leaves the window', Math.max(...xs) > place.x + 500 && floor >= 1 && wall >= 1 && !out, { far: Math.max(...xs), floor, wall, out, n: path.length });
  check('D31 it comes to rest and goes back to its place', Math.abs(v.anchor.x - place.x) < 2 && Math.abs(v.anchor.y - place.y) < 2, [v.anchor, place]);
  await drag([v.x, v.y], [v.x + 200, v.y + 200], false); await tp.waitForTimeout(500);
  let w = await T(); await drag([w.x, w.y], [w.x + 10, w.y + 10], true); await tp.waitForTimeout(100); const c = await T(); v = await rest();
  check('D31 caught on the way, it goes back to the same place afterwards', w.thrown && c.leaping && Math.abs(v.anchor.x - place.x) < 2 && Math.abs(v.anchor.y - place.y) < 2, [w.thrown, c.leaping, v.anchor, place]);
  // D32
  await tp.evaluate(() => { Dotty.set(false); Dotty.set(true); }); await tp.waitForTimeout(900);
  await tp.evaluate(() => { Dotty._t.auto(false); Dotty._t.out('banner'); }); v = await rest();
  let n = 0;
  while (n < 9 && v.mood !== 'angry') { await drag([v.x, v.y], [v.x + 150, v.y + 130], false); n++; await tp.waitForTimeout(120); v = await T(); if (v.mood !== 'angry') v = await rest(); }
  await tp.waitForTimeout(700); const a = await T();
  check('D32 the fifth throw makes it angry, not the ones before', n === 5 && v.mood === 'angry', [n, v.mood]);
  const talked = await tp.evaluate(() => { Dotty.react('done'); Dotty.react('good'); Dotty._t.poke(); return { mood: Dotty.state().mood, hit: getComputedStyle(document.querySelector('.dotty-hit')).display }; });
  check('D32 red, still angry whatever happens, and not to be caught', a.col[0] > 130 && a.col[1] < 110 && talked.mood === 'angry' && talked.hit === 'none', [a.col, talked]);
  v = await rest();
  check('D32 it goes home behind the logo', v.atHome && !v.shown, v);
  await tp.evaluate(() => { Dotty._t.auto(true); for (let i = 0; i < 12; i++) Dotty._t.stroll(); }); await tp.waitForTimeout(800);
  check('D32 and stays in for a while', (await T()).atHome, await T());
  // D33
  const most = await tp.evaluate(() => Math.max(...Object.values(__loops)));
  check('D33 never more than one frame loop, landing after landing', most === 1, most);
  await tp.close();
}

// D34 woken, the head comes up over the logo first and then it jumps out: no gadget, on the home screen and with an app open
for (const app of [null, 'echo']) {
  const wp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); wp.on('pageerror', e => errs.push(String(e)));
  await wp.goto('file://' + SHELL, { waitUntil: 'load' }); await wp.waitForTimeout(1200);
  if (app) { await wp.evaluate(a => openApp(a), app); await wp.waitForTimeout(2200); }
  await wp.evaluate(() => { Dotty.set(true); Dotty._t.needDelay(1e12); Dotty._t.auto(false); }); await wp.waitForTimeout(900); await wp.mouse.move(900, 500);
  await wp.evaluate(() => Dotty._t.goHome()); for (let i = 0; i < 80 && !(await wp.evaluate(() => Dotty.state().atHome)); i++) await wp.waitForTimeout(100); await wp.waitForTimeout(600);
  const g = await wp.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, x: r.left + r.width / 2 }; });
  const sides = async () => (await wp.screenshot({ clip: { x: g.l - 6, y: g.t + 3, width: 6, height: g.b - g.t - 4 } })).toString('base64');
  const clean = await sides(), seen = [];
  await wp.evaluate(() => Dotty.summon());
  let armsOut = 0;
  for (let i = 0; i < 80; i++) {
    const q = await wp.evaluate(() => { const s = Dotty.state(); return { x: s.x, top: s.y - s.b, leaping: s.leaping, style: s.style, gear: s.gear, home: s.atHome, shown: s.shown, kind: s.kind }; });
    seen.push(q);
    if (q.leaping && Math.abs(q.x - g.x) < 12 && (await sides()) !== clean) armsOut++;
    if (!q.leaping && !q.home) break;
    await wp.waitForTimeout(70);
  }
  const where = app ? ' (app open)' : '';
  const peek = seen.filter(q => q.leaping && Math.abs(q.x - g.x) < 12 && q.shown && q.top < g.t - 8);
  check('D34 the head comes up over the logo and stays a moment' + where, peek.length >= 5, [peek.length, seen.slice(0, 8)]);
  check('D34 and nothing shows at the sides of the logo while it peeks' + where, armsOut === 0, armsOut);
  check('D34 then it jumps: no balloon, jetpack or canopy at any time' + where, seen.every(q => !q.gear) && seen.some(q => q.style === 'jump' && q.x > g.r + 20), seen.map(q => [q.style, q.gear]).slice(-6));
  check('D34 never out of the top of the window' + where, seen.every(q => !q.shown || q.top >= 0), Math.min(...seen.map(q => q.top)));
  await wp.waitForTimeout(700);
  const e = await wp.evaluate(() => Dotty.state()), z = e.zones.find(z => z.kind === 'banner');
  check('D34 and lands on the banner, feet on the line, clear of the logo' + where, !e.leaping && !e.atHome && e.kind === 'banner' && e.x - e.a > g.r && Math.abs(e.y + e.b - z.floorY) < 3, [e.x, e.y, e.b, z]);
  await wp.close();
}

// D35 – D38
{
  const rp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); rp.on('pageerror', e => errs.push(String(e)));
  await rp.goto('file://' + SHELL, { waitUntil: 'load' }); await rp.waitForTimeout(600);
  await rp.evaluate(() => { localStorage.removeItem('lb_timers'); Dotty._t.needDelay(1e12); Dotty.set(true); }); await rp.waitForTimeout(1500);
  await rp.reload({ waitUntil: 'load' }); await rp.waitForTimeout(600); await rp.evaluate(() => Dotty._t.needDelay(1e12)); await rp.waitForTimeout(2500);
  const R = () => rp.evaluate(() => Dotty.state());
  const logo = await rp.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return { l: r.left, r: r.right, b: r.bottom }; });
  const still = async () => { for (let i = 0; i < 100; i++) { const q = await R(); if (!q.walking && !q.leaping && !q.act) return q; await rp.waitForTimeout(150); } return R(); };
  let a = await still();
  check('D35 opened again, it is already at its place beside the logo', a.shown && !a.atHome && a.kind === 'banner' && a.x - a.a > logo.r && a.x - logo.r < 70 && Math.abs(a.y + a.b - (logo.b - 1)) < 2.5, [a.x, a.y, logo]);
  // a full quarter of a minute of its own, the pointer alive now and then
  const moved = await rp.evaluate(async () => {
    const out = { far: 0, moves: [] }, x0 = Dotty.state().anchor.x;
    for (let i = 0; i < 160; i++) { await new Promise(f => setTimeout(f, 100)); const q = Dotty.state(); out.far = Math.max(out.far, Math.abs(q.anchor.x - x0)); if (q.walking || q.leaping || q.act || q.jy > 0) out.moves.push([i, q.walking, q.leaping, q.act, q.jy]); if (i % 50 === 0) Dotty._t.setLook(700, 500); }
    return out;
  });
  check('D35 left alone it stays still: no walk, hop, flight or game', moved.far < 1 && !moved.moves.length, [moved.far, moved.moves.slice(0, 4)]);
  await rp.evaluate(() => openApp('echo')); await rp.waitForTimeout(2500); a = await still(); await rp.waitForTimeout(900); a = await still();
  const bz = a.zones.find(z => z.kind === 'banner');
  check('D35 with an app open its place is just past the crumb', !!bz && a.kind === 'banner' && Math.abs(a.anchor.x - (bz.x0 + 24)) < 3, [a.anchor.x, bz]);
  await rp.evaluate(() => document.getElementById('hub-logo').click()); await rp.waitForTimeout(1800); a = await still();
  check('D35 and beside the logo again on the home screen', a.x - logo.r < 70 && a.x - a.a > logo.r, [a.x, logo.r]);
  // D36
  const drag = (to, hold) => rp.evaluate(async ([to, hold]) => {
    const s = Dotty.state(), hit = document.querySelector('.dotty-hit'), from = [s.x, s.y], ev = (t, p) => hit.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: p[0], clientY: p[1] }));
    const wait = ms => new Promise(f => setTimeout(f, ms));
    ev('pointerdown', from); for (let i = 1; i <= 6; i++) { await wait(16); ev('pointermove', [from[0] + (to[0] - from[0]) * i / 6, from[1] + (to[1] - from[1]) * i / 6]); }
    if (hold) await wait(500); ev('pointerup', to);
  }, [to, hold]);
  const watch = () => rp.evaluate(async () => {
    const out = { thrown: false, low: 0, flat: 0, wide: 0, turns: 0, dusty: 0 }; let last = 0;
    for (let i = 0; i < 700; i++) {
      await new Promise(f => requestAnimationFrame(f)); const q = Dotty.state(), B = Dotty._t.drawn();
      out.thrown = out.thrown || q.thrown; out.low = Math.max(out.low, q.anchor.y);
      if (q.thrown) { out.flat = Math.max(out.flat, B.a - B.b); out.wide = Math.max(out.wide, B.b - B.a); if (Math.abs(q.theta - last) > 0.05) out.turns++; last = q.theta; out.dusty = Math.max(out.dusty, q.parts); }
      if (i > 30 && !q.leaping) break;
    }
    return out;
  });
  a = await still(); const place = { x: a.anchor.x, y: a.anchor.y };
  await drag([640, 450], true); let w = await watch(); a = await still();
  check('D36 let go slowly it flies straight back: not thrown, never below where it was let go', !w.thrown && w.low < 500 && Math.abs(a.anchor.x - place.x) < 2 && Math.abs(a.anchor.y - place.y) < 2, [w, a.anchor, place]);
  await rp.waitForTimeout(700);
  await drag([a.x + 380, a.y + 90], false); w = await watch(); a = await still();
  check('D36 let go fast it is a ball: flat on the floor, turning as it flies, raising dust', w.thrown && w.flat > 7 && w.turns > 8 && w.dusty >= 4, w);
  check('D36 and back to its place, upright', Math.abs(a.anchor.x - place.x) < 2 && Math.abs(a.theta) < 0.05, [a.anchor, place, a.theta]);
  // D37
  await rp.waitForTimeout(1500); a = await still();
  await rp.mouse.click(a.x, a.y, { button: 'right' }); await rp.waitForTimeout(300);
  const items = await rp.evaluate(() => [...document.querySelectorAll('[class*="ctx"] [role="menuitem"], [class*="ctx"] button, [class*="ctx-item"]')].map(e => e.textContent.trim()));
  check('D37 right-click offers Play', items.some(t => /^Play\b/.test(t)) && !items.some(t => /Stop playing/.test(t)), items);
  await rp.keyboard.press('Escape');
  await rp.evaluate(() => Dotty.play()); await rp.waitForTimeout(400); a = await R();
  check('D37 told to play, a game starts', a.playing && !!a.act, a);
  const first = a.act; await rp.evaluate(() => Dotty._t.end());
  let next = ''; for (let i = 0; i < 80 && !next; i++) { await rp.waitForTimeout(100); next = (await R()).act; }
  check('D37 and after it another', !!next && next !== first, [first, next]);
  await rp.evaluate(() => Dotty.stop()); await rp.waitForTimeout(500); a = await still(); await rp.waitForTimeout(3500); const b = await R();
  check('D37 stopped, it is back at its place and stays', !b.playing && !b.act && !b.walking && !b.leaping && Math.abs(b.anchor.x - place.x) < 3, [b.playing, b.act, b.anchor, place]);
  // D38
  const lz = await rp.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    const T = Dotty._t; for (let i = 0; i < 300 && (Dotty.state().leaping || Dotty.state().walking); i++) T.step(1 / 60, 1);
    const started = T.act('laser'), nav = document.getElementById('hub-nav'); let el = null, info = null, far = 1e9, near = 0, k = 0;
    for (; k < 2700 && Dotty.state().act === 'laser'; k++) {
      T.step(1 / 60, 1);
      el = document.querySelector('.dotty-neon');
      if (el && !info) { const cs = getComputedStyle(el), r = el.getBoundingClientRect(), n = nav.getBoundingClientRect(); info = { inNav: el.parentElement === nav, z: cs.zIndex, pe: cs.pointerEvents, full: Math.abs(r.width - n.width) < 4 && Math.abs(r.height - n.height) < 4 }; }
      const c = document.querySelector('.dotty-cv'), m = /translate\((-?\d+)px/.exec(c.style.transform), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      if (k % 2) continue;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 150 && ((Math.abs(d[i] - 64) < 6 && Math.abs(d[i + 1] - 240) < 6) || (d[i] > 249 && Math.abs(d[i + 1] - 70) < 6))) { const x = +m[1] + ((i / 4) % c.width) * 3; if (x > 220 && x < 1150) { far = Math.min(far, x); near = Math.max(near, x); } }
    }
    for (let i = 0; i < 180; i++) T.step(1 / 60, 1);
    return { started, info, secs: k / 60, far, near, left: document.querySelectorAll('.dotty-neon').length };
  });
  check('D38 the city is painted on the banner, behind what is in it, the whole of it, taking no click', !!lz.info && lz.info.inNav && lz.info.z === '-1' && lz.info.pe === 'none' && lz.info.full, lz);
  check('D38 the shots cross the window from one end to the other', lz.far < 300 && lz.near > 1050, lz);
  check('D38 it is over within its time and the city is gone', lz.started && lz.secs > 6 && lz.secs < 45 && lz.left === 0, lz);
  await rp.close();
}

// D16
const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await rm.goto('file://' + SHELL, { waitUntil: 'load' }); await rm.waitForTimeout(600);
await rm.evaluate(() => Dotty._t.needDelay(1e12));   // opened as a file the Hub ends up "Not synced": D29 is where that is checked
await rm.evaluate(() => Dotty.set(true)); await rm.waitForTimeout(1200);
await rm.evaluate(() => { Dotty.react('done'); Dotty._t.hop(500); Dotty._t.splash(6); Dotty._t.setLook(900, 100); Dotty._t.stroll(); Dotty._t.walkTo(600); Dotty._t.out(); }); await rm.waitForTimeout(500);
const rs = await rm.evaluate(() => Dotty.state());
check('D16 reduced motion: it stands beside the logo and cheers, but does not hop, splash, lean, walk or fly', rs.shown && rs.sats === 0 && rs.jy === 0 && rs.off === 0 && !rs.walking && !rs.leaping && Math.abs(rs.lean.x) < 0.01 && rs.emo === 'cheer', rs);

await browser.close();
console.log(findings.length ? '\n' + findings.length + ' finding(s), ' + passed + ' passed' : 'dotty: ' + passed + ' checks passed');
process.exit(findings.length ? 1 : 0);
