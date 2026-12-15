// Dotty, the liquid pixel companion (tools/dottykit/), measured in a browser.
//   node tools/dotty_invariants.mjs
//
// D1  off until it is turned on: no canvas, no hit areas, nothing in the page, and the Settings switch says so
// D2  on: one drop lands on the bottom of the window and rests there; the frame loop then STOPS (nothing runs at rest)
// D3  a burst conserves the liquid (total area ±1 %) and the pieces find each other again: one drop, same area, loop stopped
// D4  a drop falling onto a button lands on its top and stays there; when the button is gone it falls on
// D5  a gentle fall squashes and bounces, a fall from the top of the window splashes into pieces that join again
// D6  dragging: the drop follows the pointer and stretches along the way; letting go without moving does not throw it
// D7  colour: a drop resting on a saturated surface takes its colour; a burst gives each piece its own and the mix settles back
// D8  turning it off removes the canvas, every hit area, the listeners and the timers; turning it on again starts clean
// D10 the shell's own toast: a confirmation cheers it up, an error worries it (and it is the error that is never rate-limited)
// D11 what an open app says: a toast inside the app's frame is read from outside (good / bad), a tick cheers, a key in a field makes it look at the field
// D12 reduced motion: it still shows the face, but nothing hops and nothing bursts
// D9  never a NaN, never outside the window, over a long random run of hops, bursts, drags and resizes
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

// D1
check('D1 nothing in the page before it is turned on', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !Dotty.isOn()));
await page.evaluate(() => { openSettings('appearance'); });
check('D1 the Settings switch is there and unticked', await page.evaluate(() => { const c = document.getElementById('dotty-chk'); return !!c && !c.checked; }));
await page.evaluate(() => closeSettings());

// D2
await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(1200);
let s = await S();
check('D2 one drop, canvas and one hit area', s.on && s.drops.length === 1 && s.hits === 1 && await page.evaluate(() => !!document.querySelector('.dotty-cv')), s);
check('D2 it rests on the bottom of the window', Math.abs(s.drops[0].y + s.drops[0].r * 0.9 - 800) < 6 && s.drops[0].g, s.drops[0]);
await page.evaluate(() => { for (let k = 0; k < 4; k++) Dotty._t.step(1 / 60); });
await page.waitForTimeout(900);
// the idle behaviours are timers that may hop it; wait for a moment of stillness, then the loop must not be running
let still = false; for (let i = 0; i < 60 && !still; i++) { await page.waitForTimeout(250); const q = await S(); still = !q.running && q.drops.length === 1 && q.drops[0].g; }
check('D2 the frame loop stops when everything is still', still);

// D3
const A0 = (await S()).area;
await page.evaluate(() => Dotty.burst());
s = await S();
check('D3 a burst makes several drops', s.drops.length >= 4, s.drops.length);
check('D3 the liquid is conserved', Math.abs(s.area - A0) / A0 < 0.01, [s.area, A0]);
let n = 0; for (let i = 0; i < 70 && (await S()).drops.length > 1; i++) { await step(60); n++; }
s = await S();
check('D3 the pieces join again', s.drops.length === 1, s.drops.length);
check('D3 and the area is the same', Math.abs(s.area - A0) / A0 < 0.01, [s.area, A0]);
await page.waitForTimeout(500);

// D4
await page.evaluate(() => Dotty._t.scan());
const plat = await page.evaluate(() => { const ps = Dotty._t.plats().filter(p => p.top > 120 && p.top < 500 && p.right - p.left > 70 && !p.floor); const p = ps[0]; return p ? { top: p.top, left: p.left, right: p.right } : null; });
check('D4 the page has surfaces to stand on', !!plat, await page.evaluate(() => Dotty._t.plats().length));
if (plat) {
  await page.evaluate(p => { const d = Dotty._t.drops()[0]; d.x = (p.left + p.right) / 2; d.y = p.top - 200; d.vx = 0; d.vy = 0; d.g = false; d.pl = null; }, plat);
  await step(120);
  const r = await page.evaluate(() => { const d = Dotty._t.drops()[0]; return { g: d.g, bottom: d.y + d.r * Math.min(1, Math.max(0.42, d.st)), top: d.pl && d.pl.top }; });
  check('D4 it lands on the button, not on the floor', r.g && Math.abs(r.bottom - plat.top) < 4 && r.top === plat.top, [r, plat.top]);
  await page.evaluate(() => { const d = Dotty._t.drops()[0]; d.pl.ok = false; });
  await step(10);
  check('D4 a surface that has gone lets it fall', await page.evaluate(() => !Dotty._t.drops()[0].g));
  await step(240);
}

// D5
await page.evaluate(() => { const d = Dotty._t.drops()[0]; d.x = 600; d.y = 700; d.vy = 0; d.vx = 0; d.g = false; d.pl = null; });
await step(90);
check('D5 a short fall does not splash', (await S()).drops.length === 1);
await page.evaluate(() => { const d = Dotty._t.drops()[0]; d.x = 640; d.y = 20; d.vy = 0; d.vx = 0; d.g = false; d.pl = null; });
let maxN = 1; for (let i = 0; i < 70; i++) { await step(3); maxN = Math.max(maxN, (await S()).drops.length); }
check('D5 a fall from the top splashes into pieces', maxN >= 3, maxN);
for (let i = 0; i < 80 && (await S()).drops.length > 1; i++) await step(60);
check('D5 and they join again', (await S()).drops.length === 1);
await step(60);

// D6
let pos = await page.evaluate(() => { const d = Dotty._t.drops()[0]; return { x: d.x, y: d.y }; });
await page.mouse.move(pos.x, pos.y); await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(pos.x - i * 50, pos.y - i * 20); await page.waitForTimeout(16); }
await page.waitForTimeout(100);
const held = await page.evaluate(() => { const d = Dotty._t.drops()[0]; return { held: Dotty.state().held, st: d.st, x: d.x }; });
check('D6 the drop is held and follows the pointer', held.held && held.x < pos.x - 150, held);
check('D6 and it stretches along the way', held.st > 1.15, held.st);
await page.waitForTimeout(700);
await page.mouse.up(); await page.waitForTimeout(150);
const after = await page.evaluate(() => { const d = Dotty._t.drops()[0]; return { vx: Math.hypot(d.vx, d.vy) }; });
check('D6 letting go after holding still does not throw it', after.vx < 500, after);
for (let i = 0; i < 20; i++) await step(60);

// D7
const red = await page.evaluate(() => { Dotty._t.scan(); const d = Dotty._t.drops()[0]; const el = document.createElement('button'); el.id = 'dotty-red'; el.textContent = 'x'; el.style.cssText = 'position:fixed;left:500px;top:300px;width:200px;height:40px;background:rgb(220,40,40);z-index:50;border:0'; document.body.appendChild(el); Dotty._t.scan(); d.x = 600; d.y = 200; d.vx = 0; d.vy = 0; d.g = false; d.pl = null; return Dotty._t.plats().some(p => p.el === el); });
check('D7 a new button becomes a surface', red);
await step(240);
let c = await page.evaluate(() => Dotty._t.drops()[0].col);
check('D7 a drop resting on a red button turns red', c[0] > 150 && c[1] < 120, c);
await page.evaluate(() => document.getElementById('dotty-red').remove());
await page.evaluate(() => { Dotty._t.scan(); Dotty._t.drops()[0].g = false; });
await step(180);
await page.evaluate(() => Dotty.burst());
const cols = await page.evaluate(() => new Set(Dotty.state().drops.map(d => d.col.join())).size);
check('D7 a burst gives the pieces colours of their own', cols >= 3, cols);
for (let i = 0; i < 90 && (await S()).drops.length > 1; i++) await step(60);
await step(1500);
c = await page.evaluate(() => Dotty._t.drops()[0].col);
check('D7 the mixed colour settles back to the page colour', Math.abs(c[0] - 14) < 40 || Math.abs(c[0] - 111) < 40, c);

// D8
await page.evaluate(() => Dotty.set(false)); await page.waitForTimeout(200);
check('D8 off removes everything', await page.evaluate(() => !document.querySelector('.dotty-cv') && !document.querySelector('.dotty-hit') && !Dotty.isOn() && !Dotty.state().running));
await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(500);
s = await S();
check('D8 on again starts with one drop', s.drops.length === 1 && s.hits === 1, s);

// D9
const bad = await page.evaluate(async () => {
  const out = [];
  for (let i = 0; i < 400; i++) {
    const r = Math.random(), d = Dotty._t.drops()[0];
    if (r < 0.03 && Dotty._t.drops().length === 1) Dotty._t.burst(d, 2 + (Math.random() * 7 | 0), { party: Math.random() < 0.5 });
    else if (r < 0.06 && d) { d.vx = (Math.random() - 0.5) * 4000; d.vy = (Math.random() - 0.5) * 4000; d.g = false; d.pl = null; }
    else if (r < 0.07 && d) Dotty._t.hopTo();
    Dotty._t.step(1 / 60);
    for (const q of Dotty._t.drops()) if (![q.x, q.y, q.r, q.st, q.vx, q.vy].every(Number.isFinite) || q.x < -50 || q.x > innerWidth + 50 || q.y > innerHeight + 80) out.push([i, q.x, q.y, q.r, q.st]);
    if (out.length) break;
  }
  return out;
});
check('D9 no NaN, nothing leaves the window', bad.length === 0, bad.slice(0, 3));
check('D9 no script errors', errs.filter(e => !/atob|InvalidCharacter/.test(e)).length === 0, errs.slice(0, 3));

// D10
await page.evaluate(() => Dotty.set(false)); await page.evaluate(() => Dotty.set(true)); await page.waitForTimeout(600);
const emo = () => page.evaluate(() => Dotty.state().emo);
await page.evaluate(() => hubToast('Copied', 'ok')); await page.waitForTimeout(200);
check('D10 a confirmation cheers it', (await emo()) === 'cheer', await emo());
await page.waitForTimeout(1500);
await page.evaluate(() => hubToast('Could not reach the server', 'err')); await page.waitForTimeout(200);
check('D10 an error worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2400);

// D11 — an app frame of our own: .app-view iframe, visible, same origin
await page.evaluate(() => {
  const w = document.createElement('div'); w.className = 'app-view'; w.style.cssText = 'position:fixed;left:100px;top:100px;right:auto;bottom:auto;width:600px;height:400px;z-index:5;background:#fff;display:flex';
  const f = document.createElement('iframe'); f.id = 'dt-frame'; f.style.cssText = 'width:100%;height:100%;border:0'; w.appendChild(f); document.body.appendChild(w);
  const d = f.contentDocument; d.open(); d.write('<!doctype html><body style="margin:0"><div id="toast" style="position:fixed;left:20px;bottom:20px;padding:8px;display:none">x</div><input id="ck" type="checkbox" style="position:absolute;left:40px;top:60px;width:24px;height:24px"><input id="tx" style="position:absolute;left:40px;top:120px"></body>'); d.close();
  Dotty._t.scan();
});
const showToast = (txt) => page.evaluate(t => { const d = document.getElementById('dt-frame').contentDocument, e = d.getElementById('toast'); e.className = ''; e.style.display = 'block'; e.textContent = t; e.className = 'show'; }, txt);
await showToast('Could not save the plate');
await page.waitForTimeout(250);
check('D11 an error toast inside the app worries it', (await emo()) === 'worried', await emo());
await page.waitForTimeout(2400);
await showToast('Exported the workbook');
await page.waitForTimeout(250);
check('D11 a success toast inside the app cheers it', (await emo()) === 'cheer', await emo());
await page.waitForTimeout(2400);
for (let i = 0; i < 40 && (await S()).drops.length > 1; i++) await page.waitForTimeout(500);   // the burst of 'Exported' has to have joined again
await page.waitForTimeout(1500);
await page.mouse.click(152, 172); await page.waitForTimeout(250);
check('D11 ticking a box cheers it', (await emo()) === 'cheer', await emo());
await page.waitForTimeout(1500);
await page.mouse.click(160, 232); await page.keyboard.type('a'); await page.waitForTimeout(150);
check('D11 typing in a field makes it look at the field', await page.evaluate(() => Dotty.state().glancing));
await page.evaluate(() => document.querySelector('.app-view').remove());

// D12
const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await rm.goto('file://' + SHELL, { waitUntil: 'load' }); await rm.waitForTimeout(600);
await rm.evaluate(() => Dotty.set(true)); await rm.waitForTimeout(800);
await rm.evaluate(() => { Dotty.react('done'); }); await rm.waitForTimeout(300);
const rs = await rm.evaluate(() => { const s = Dotty.state(); return { n: s.drops.length, g: s.drops[0].g, emo: s.emo }; });
const fresh = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await fresh.goto('file://' + SHELL, { waitUntil: 'load' }); await fresh.waitForTimeout(500);
await fresh.evaluate(() => Dotty.set(true)); await fresh.waitForTimeout(600);
await fresh.evaluate(() => Dotty.react('done')); await fresh.waitForTimeout(200);
check('D12 a finished job bursts it into colours even on a page that has just opened', await fresh.evaluate(() => Dotty.state().drops.length) >= 3);
check('D12 reduced motion: it cheers but does not burst or hop', rs.n === 1 && rs.g && rs.emo === 'cheer', rs);

await browser.close();
console.log(findings.length ? '\n' + findings.length + ' finding(s), ' + passed + ' passed' : 'dotty: ' + passed + ' checks passed');
process.exit(findings.length ? 1 : 0);
