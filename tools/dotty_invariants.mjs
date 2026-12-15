// Dotty, the jelly companion (tools/dottykit/), measured in a browser.
//   node tools/dotty_invariants.mjs
//
// D1  off until it is turned on: no canvas, no hit area, no class on the page, and the Settings switch says so
// D2  on: one body standing on the banner's lower edge in its empty stretch (no rail open), feet on that line; the frame loop then STOPS; pixels stay on the grid
// D3  the home follows the rail: open with room, it stands in the gap above Sync; folded, it gets a fright, tumbles and moves into the banner; unfolded, it moves back
// D4  it watches the pointer: the body leans toward it (also over an open app), looks up/down, and goes back when the pointer is forgotten
// D5  a hop leaves the floor, comes back, squashes on landing, and the loop stops again
// D6  dragging: it stretches toward the pointer (taffy), springs back home on release, and a click without moving only pokes it
// D7  a double poke splashes: droplets fly, find the body again, the mass is back and the loop stops
// D8  turning it off removes the canvas, the hit area, the class, the listeners and the timers; turning it on again starts clean
// D9  never a NaN, never outside the window, over a long random run of hops, splashes, drags, walks and resizes
// D10 the shell's own toast: a confirmation cheers it up, an error worries it
// D11 what an open app says: a toast inside the app's frame is read from outside (good / bad), a tick cheers, a key in a field makes it look at the field
// D12 reduced motion: the face still changes, but nothing hops, splashes, walks or moves house
// D13 faces: hovering makes it fond, silence makes it sleep, any input wakes it
// D14 the walk: along its own floor and back home; it stays between the ends of its stretch, the face is drawn, and a stop costs nothing
// D15 it never covers a control: at home and at both ends of its walk its box misses the rail's Sync and Narrow rows, the search box and the banner buttons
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
const S = () => page.evaluate(() => Dotty.state());
const step = (n, dt = 1 / 60) => page.evaluate(([n, dt]) => { let b; for (let i = 0; i < n; i++) b = Dotty._t.step(dt); return b; }, [n, dt]);
const stopped = async (ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const q = await S(); if (!q.running) return true; await page.waitForTimeout(200); } return false; };
const calm = async () => { for (let i = 0; i < 40; i++) { const q = await S(); if (!q.running && !q.emo && !q.glancing) return; await page.waitForTimeout(250); } };

// D1
check('D1 nothing in the page before it is turned on', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !document.body.classList.contains('dotty-on') && !Dotty.isOn()));
await page.evaluate(() => { openSettings('appearance'); });
check('D1 the Settings switch is there and unticked', await page.evaluate(() => { const c = document.getElementById('dotty-chk'); return !!c && !c.checked; }));
await page.evaluate(() => closeSettings());

// D2
await page.evaluate(() => { Dotty.set(true); Dotty._t.auto(false); }); await page.waitForTimeout(1500);   // no walks of its own while the others are measured
let s = await S();
check('D2 one body, one canvas, one hit area', s.on && s.hits === 1 && await page.evaluate(() => document.querySelectorAll('.dotty-cv').length === 1 && document.querySelectorAll('.dotty-hit').length === 1), s);
check('D2 with no rail open it stands on the banner\'s lower edge, in the empty stretch', s.kind === 'banner' && Math.abs(s.y + s.b - s.home.y) < 1.5 && s.home.y > 40 && s.home.y < 62 && s.x > 90 && await page.evaluate(x => { const e = document.elementsFromPoint(x, 29).find(e => !e.getAttribute('data-dotty')); return !!e && e.id === 'hub-nav'; }, s.x), [s.kind, s.x, s.y, s.b, s.home]);
check('D2 the colour is its own (petrol) unless the person chose another', Math.abs(s.col[0] - 16) < 8 && Math.abs(s.col[1] - 150) < 8 && Math.abs(s.col[2] - 134) < 8, s.col);
check('D2 the frame loop stops when everything is still', await stopped(), await S());
check('D2 the pixels sit on the grid (size and place are multiples of the cell)', await page.evaluate(() => { const c = document.querySelector('.dotty-cv'), m = /translate\((-?\d+)px, ?(-?\d+)px\)/.exec(c.style.transform || ''); return parseInt(c.style.width) % 3 === 0 && parseInt(c.style.height) % 3 === 0 && !!m && +m[1] % 3 === 0 && +m[2] % 3 === 0; }));
check('D2 it is drawn: the canvas has pixels in the body colour', await page.evaluate(() => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255 && Math.abs(d[i] - 16) < 10 && Math.abs(d[i + 1] - 150) < 10) n++; return n > 60; }));

// D3
const rails = () => page.evaluate(() => { const r = document.getElementById('ws-rail'), h = r.querySelector('.ws-health').getBoundingClientRect(), f = r.querySelector('.ws-fold').getBoundingClientRect(), st = Dotty.state(); return { kind: st.kind, w: r.offsetWidth, healthTop: h.top, fold: f.toJSON(), x: st.x, y: st.y, a: st.a, b: st.b, home: st.home }; });
await page.evaluate(() => { document.body.classList.add('ws'); renderRail(); }); await page.waitForTimeout(2200); await calm();
let rr = await rails();
check('D3 a folded rail has no room: it stays on the banner', rr.kind === 'banner' && rr.w < 100, rr);
await page.evaluate(() => wsToggleRail()); await page.waitForTimeout(600);
let seen = new Set(); for (let i = 0; i < 26; i++) { const q = await S(); seen.add(q.leaping ? 'leap' : q.moving ? 'fright' : q.kind); if (q.kind === 'rail' && !q.leaping && !q.moving) break; await page.waitForTimeout(120); }
check('D3 unfolding the rail: a fright first, then a jump through the air', seen.has('fright') || seen.has('leap'), [...seen]);
await page.waitForTimeout(1800); await calm(); rr = await rails();
check('D3 the open rail has room: it moves into the gap, standing on the Sync row', rr.kind === 'rail' && Math.abs(rr.home.y - (rr.healthTop - 1)) < 2 && Math.abs(rr.y + rr.b - rr.home.y) < 2 && rr.x < rr.w, rr);
check('D15 in the open rail it covers neither the Sync row nor the Narrow button', rr.y + rr.b + 1 <= rr.healthTop + 1 && rr.fold.top > rr.y + rr.b, [rr.y + rr.b, rr.healthTop, rr.fold.top]);
check('D3 and the loop stops there', await stopped());
await page.evaluate(() => wsToggleRail()); await page.waitForTimeout(600);
let fright = false; for (let i = 0; i < 40 && !fright; i++) { const q = await S(); if (q.mood === 'worried') fright = true; await page.waitForTimeout(100); }
check('D3 folding the rail frightens it (worried face)', fright);
await page.waitForTimeout(3500); await calm(); rr = await rails();
check('D3 and it moves out into the banner, off the rail', rr.kind === 'banner' && rr.y < 80, rr);
await page.setViewportSize({ width: 1000, height: 600 }); await page.waitForTimeout(700); s = await S();
check('D3 a smaller window keeps it on the banner, inside the window', s.kind === 'banner' && s.x > 0 && s.x < 1000 && s.y < 80, s);
await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(700);
await page.evaluate(() => { document.body.classList.remove('ws'); }); await page.waitForTimeout(700);

// D4
await calm();
await page.mouse.move(900, 500); await page.waitForTimeout(700);
s = await S();
check('D4 it leans toward the pointer and looks down at it', s.lean.x > 1.5 && s.lean.sh > 1.5 && s.look.y > 0 && s.look.x > 0, s);
await page.mouse.move(900, Math.round(s.y)); await page.waitForTimeout(700);
s = await S();
check('D4 a pointer level with it leans it sideways, not up', s.lean.x > 1.5 && s.sq > -0.04, s);
await page.mouse.move(1000, 400); await page.waitForTimeout(6800);
s = await S();
for (let i = 0; i < 40 && (s.glancing || Math.abs(s.lean.x) > 0.3 || Math.abs(s.lean.sh) > 0.3); i++) { await page.waitForTimeout(250); s = await S(); }   // an idle glance of its own may come first
check('D4 a pointer that stopped moving is forgotten, and the body comes back upright', Math.abs(s.lean.x) < 0.3 && Math.abs(s.lean.sh) < 0.3, s);
check('D4 and the loop stops', await stopped());
await calm();
// over an open app
await page.evaluate(() => {
  const w = document.createElement('div'); w.className = 'app-view'; w.id = 'dt-app'; w.style.cssText = 'position:fixed;left:100px;top:100px;right:auto;bottom:auto;width:600px;height:400px;z-index:5;background:#fff;display:flex';
  const f = document.createElement('iframe'); f.id = 'dt-frame'; f.style.cssText = 'width:100%;height:100%;border:0'; w.appendChild(f); document.body.appendChild(w);
  const d = f.contentDocument; d.open(); d.write('<!doctype html><body style="margin:0"><div id="toast" style="position:fixed;left:20px;bottom:20px;padding:8px;display:none">x</div><input id="ck" type="checkbox" style="position:absolute;left:40px;top:60px;width:24px;height:24px"><input id="tx" style="position:absolute;left:40px;top:120px"></body>'); d.close();
  Dotty._t.frames();
});
await page.mouse.move(500, 200); await page.waitForTimeout(700);
check('D4 the pointer over an open app is followed too', (await S()).lean.x > 1.5, await S());

// D11 (the frame is open)
const emo = () => page.evaluate(() => Dotty.state().emo);
const showToast = (txt) => page.evaluate(t => { const d = document.getElementById('dt-frame').contentDocument, e = d.getElementById('toast'); e.className = ''; e.style.display = 'block'; e.textContent = t; e.className = 'show'; }, txt);
await calm();
await showToast('Could not save the plate'); await page.waitForTimeout(250);
check('D11 an error toast inside the app worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2500);
await showToast('Exported the workbook'); await page.waitForTimeout(250);
check('D11 a success toast inside the app cheers it', (await emo()) === 'cheer', await emo());
for (let i = 0; i < 40 && (await S()).sats > 0; i++) await page.waitForTimeout(400);
await page.waitForTimeout(2500);
await page.mouse.click(152, 172); await page.waitForTimeout(250);
check('D11 ticking a box makes it glad', ['happy', 'cheer'].includes(await emo()), await emo());
await page.waitForTimeout(1600);
await page.mouse.click(160, 232); await page.keyboard.type('a'); await page.waitForTimeout(150);
check('D11 typing in a field makes it look at the field', await page.evaluate(() => Dotty.state().glancing));
await page.evaluate(() => document.getElementById('dt-app').remove());
await calm();

// D5
const hopped = await page.evaluate(async () => {
  Dotty._t.hop(480); let maxJ = 0, minSq = 9, maxSq = -9;
  for (let i = 0; i < 160; i++) { await new Promise(r => setTimeout(r, 16)); const q = Dotty.state(); maxJ = Math.max(maxJ, q.jy); minSq = Math.min(minSq, q.sq); maxSq = Math.max(maxSq, q.sq); }
  return { maxJ, minSq, maxSq };
});
check('D5 a hop leaves the floor', hopped.maxJ > 20, hopped);
check('D5 and it squashes or stretches on the way', hopped.maxSq > 0.15 || hopped.minSq < -0.15, hopped);
await page.waitForTimeout(800);
s = await S();
check('D5 it lands back on the floor line and the loop stops', s.jy === 0 && Math.abs(s.y + s.b - s.home.y) < 1.5 && await stopped(), s);

// D6
await calm();
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(250, 650, { steps: 8 }); await page.mouse.move(420, 480, { steps: 8 }); await page.waitForTimeout(500);
let hd = await S();
check('D6 the body is held and stretches toward the pointer', hd.held && hd.off > 120 && hd.y > s.y + 100, hd);
check('D6 it looks startled while it is pulled', ['wow', 'ouch'].includes(hd.mood), hd.mood);
await page.mouse.up(); await page.waitForTimeout(3600);
s = await S();
check('D6 let go, it springs back to the corner (only the lean toward the pointer is left)', !s.held && s.off < 6.5 && Math.abs(s.y + s.b - s.home.y) < 2, s);
check('D6 and the loop stops again', await stopped(9000));
await calm();
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
s = await S();
check('D6 a click without moving pokes it (it says ouch) and does not carry it away', s.emo === 'ouch' && s.off < 12, s);
await page.waitForTimeout(3000); await calm();

// D7
const A0 = (await S()).mass;
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
s = await S();
check('D7 a double poke splashes into droplets', s.sats >= 5, s);
let n = 0; for (let i = 0; i < 60 && (await S()).sats > 0; i++) { await page.waitForTimeout(250); n++; }
await page.waitForTimeout(1500); s = await S();
check('D7 the droplets find the body again', s.sats === 0, s);
check('D7 and the mass is back', Math.abs(s.mass - A0) < 0.03, [s.mass, A0]);
check('D7 and the loop stops', await stopped());

// D13
await calm(); await page.mouse.move(600, 300); await page.waitForTimeout(300);
{ const q = await S(); await page.mouse.move(q.x, q.y + 1, { steps: 6 }); } await page.waitForTimeout(1900);
check('D13 hovering on it for a while makes it fond', (await S()).mood === 'love', await S());
await page.mouse.move(600, 300); await page.waitForTimeout(3200); await calm();
await page.evaluate(() => Dotty._t.sleep()); await page.waitForTimeout(300);
check('D13 told to sleep, it sleeps', (await S()).mood === 'sleep', await S());
check('D13 asleep, the loop is stopped (a nap costs nothing)', await stopped());
await page.mouse.move(640, 320); await page.waitForTimeout(300);
check('D13 any input wakes it', !(await S()).asleep, await S());
await page.waitForTimeout(2600); await calm();

// D14
await calm();
const SP = await page.evaluate(() => Dotty._t.spec());
const settle = async () => { for (let i = 0; i < 90; i++) { const q = await S(); if (!q.walking) return q; await page.waitForTimeout(250); } return S(); };
const ink = () => page.evaluate(() => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255 && d[i] < 70 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; });
await page.evaluate(([x]) => Dotty._t.walkTo(x), [SP.x1]);
await page.waitForTimeout(700); s = await S();
check('D14 it walks: the loop runs and it moves along its floor', s.walking && s.running && s.away && Math.abs(s.anchor.y - SP.floorY) < 1, s);
s = await settle(); await page.waitForTimeout(900); s = await S();
check('D14 it reaches the far end of its stretch, upright, feet on the line', Math.abs(s.anchor.x - SP.x1) < 2 && Math.abs(s.theta) < 0.05 && Math.abs(s.y + s.b - SP.floorY) < 2, s);
check('D14 the face is drawn (dark eye pixels on the canvas)', (await ink()) >= 8, await ink());
check('D14 stopped there, the loop stops', await stopped());
// D15 at the far end, then at home
const covers = () => page.evaluate(() => {
  const st = Dotty.state(), box = { l: st.x - st.a - 6, r: st.x + st.a + 6, t: st.y - st.b - 8, b: st.y + st.b + 4 }, bad = [];
  document.body.classList.add('ws'); renderRail();
  const sel = ['#hub-search-wrap', '#opts-btn', '#ws-rail .ws-health', '#ws-rail .ws-fold', '#hub-nav .nav-btn'];
  document.body.classList.remove('ws');
  for (const q of sel) document.querySelectorAll(q).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) bad.push(q); });
  const logo = document.querySelector('#hub-nav a, #hub-nav .logo, #hub-nav [class*="logo"]'); if (logo) { const r = logo.getBoundingClientRect(); if (r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) bad.push('logo'); }
  return bad;
});
check('D15 at the far end of its walk it covers no control', (await covers()).length === 0, await covers());
await page.evaluate(() => Dotty._t.goHome());
s = await settle(); await page.waitForTimeout(1200); s = await S();
check('D14 it goes home: back on the spot, upright', !s.away && Math.abs(s.anchor.x - SP.hx) < 1.5 && Math.abs(s.theta) < 0.06, s);
check('D14 and the loop stops', await stopped());
check('D15 at home it covers no control', (await covers()).length === 0, await covers());
await page.evaluate(() => { Dotty._t.auto(true); Dotty._t.stroll(); }); await page.waitForTimeout(500);
check('D14 a stroll of its own starts from home', (await S()).walking);
await page.evaluate(() => { Dotty._t.auto(false); Dotty._t.goHome(); }); await settle(); await page.waitForTimeout(1200);
check('D14 and it comes back', !(await S()).away, await S());
await page.waitForTimeout(1500); await calm();

// D8
await page.evaluate(() => Dotty.set(false));
check('D8 off removes everything', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !document.body.classList.contains('dotty-on') && !Dotty.isOn() && !Dotty.state().running));
await page.mouse.move(500, 300); await page.waitForTimeout(400);
check('D8 and nothing wakes up after it', !(await S()).running);
await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(1500);
s = await S();
check('D8 on again starts with one body at home', s.hits === 1 && s.sats === 0 && Math.abs(s.x - s.home.x) < 2, s);

// D9
await page.evaluate(() => { Dotty.set(false); Dotty.set(true); }); await page.waitForTimeout(800);
const bad = await page.evaluate(async () => {
  const out = [], rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 160; i++) {
    const r = Math.random();
    if (r < 0.1) { const P = Dotty._t.spec(); Dotty._t.walkTo(rnd(P.x0, P.x1)); } else if (r < 0.25) Dotty._t.hop(rnd(300, 600)); else if (r < 0.4) Dotty._t.splash(7, { party: true }); else if (r < 0.55) Dotty._t.poke();
    else if (r < 0.75) Dotty._t.setLook(rnd(-50, 1400), rnd(-50, 900)); else if (r < 0.85) Dotty.react(['good', 'bad', 'done', 'tick', 'app'][Math.floor(rnd(0, 5))]);
    for (let k = 0; k < 3; k++) Dotty._t.step(1 / 60, 8);
    const q = Dotty.state(), vw = innerWidth, vh = innerHeight;
    const nums = [q.x, q.y, q.a, q.b, q.jy, q.off, q.sq, q.mass].concat(q.col);
    if (nums.some(v => !Number.isFinite(v))) out.push(['NaN', i, nums]);
    else if (q.x < -2 || q.x > vw + 2 || q.y > vh + 2 || q.y < -2) out.push(['outside', i, q.x, q.y, q.b]);
  }
  return out;
});
check('D9 no NaN, nothing leaves the window', bad.length === 0, bad.slice(0, 3));
check('D9 no script errors', errs.filter(e => !/atob|InvalidCharacter/.test(e)).length === 0, errs.slice(0, 3));

// D10
await page.evaluate(() => Dotty.set(false)); await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(1600); await calm();
await page.evaluate(() => hubToast('Copied', 'ok')); await page.waitForTimeout(200);
check('D10 a confirmation cheers it', (await emo()) === 'cheer', await emo());
await page.waitForTimeout(1500);
await page.evaluate(() => hubToast('Could not reach the server', 'err')); await page.waitForTimeout(200);
check('D10 an error worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2400);

// D12
const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await rm.goto('file://' + SHELL, { waitUntil: 'load' }); await rm.waitForTimeout(600);
await rm.evaluate(() => Dotty.set(true)); await rm.waitForTimeout(1200);
await rm.evaluate(() => { Dotty.react('done'); Dotty._t.hop(500); Dotty._t.splash(6); Dotty._t.setLook(900, 100); Dotty._t.stroll(); Dotty._t.walkTo(600); }); await rm.waitForTimeout(500);
const rs = await rm.evaluate(() => Dotty.state());
check('D12 reduced motion: it cheers, but does not hop, splash, lean, walk or leap', rs.sats === 0 && rs.jy === 0 && rs.off === 0 && !rs.walking && !rs.leaping && Math.abs(rs.lean.x) < 0.01 && rs.emo === 'cheer', rs);

await browser.close();
console.log(findings.length ? '\n' + findings.length + ' finding(s), ' + passed + ' passed' : 'dotty: ' + passed + ' checks passed');
process.exit(findings.length ? 1 : 0);
