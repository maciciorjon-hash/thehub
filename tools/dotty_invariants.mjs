// Dotty, the drop beside the logo (tools/dottykit/), measured in a browser.
//   node tools/dotty_invariants.mjs
//
// D1  off until the dHUB logo is pressed over and over: nothing on the page, no Settings switch; one press does nothing
// D2  pressing the logo again and again brings it out: on, saved, the switch shows; it sits beside the logo, feet on its baseline
// D3  at rest nothing runs, the drawing is flat (the logo dot's colour, the arms a shade darker, the eyes' ink), round, with no feet, and it does not
//     change while the pointer is still; it covers no control and the logo keeps its clicks. In Tape it takes that logo's dot
// D4  an app open: it moves past the crumb and still covers no control
// D5  dragged, it is carried under the pointer; let go, it FLIES back (never jumps there), with a gadget, and lands on its spot
// D6  jetpack, wings, balloon, parachute and hop all arrive; never a NaN, never outside the window; no gadget twice running
// D7  a press is a poke, not a flight; shaken, it gets dizzy
// D8  a bench timer: the countdown beside it ticks; ended, it says done; pressing the words opens that experiment, once
// D9  the sync down or the backup waiting: arm up and words; pressing goes to the rail's own action and then keeps quiet
// D10 toasts: the shell's and an open app's, good cheers, bad frowns
// D11 asleep it is a puddle; any input wakes it
// D12 Hide Dotty (right click) takes everything away; on again it starts clean
// D13 reduced motion: no hop, no flight
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const SHELL = path.join(ROOT, 'shell/hub-shell.html');
const findings = []; let passed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { const m = '✗ ' + name + (detail !== undefined ? ' — ' + JSON.stringify(detail) : ''); findings.push(m); console.log(m); } };

const browser = await chromium.launch();
const errs = [];
async function open(opts) {
  const page = await browser.newPage(Object.assign({ viewport: { width: 1280, height: 800 } }, opts));
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + SHELL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.Dotty && !document.documentElement.classList.contains('hub-intro'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  return page;
}
const page = await open();
const S = () => page.evaluate(() => Dotty.state());
const wait = ms => page.waitForTimeout(ms);
const until = async (fn, ms = 8000) => { const t0 = Date.now(); let q = await S(); while (!fn(q) && Date.now() - t0 < ms) { await wait(80); q = await S(); } return q; };
const home = q => !q.flight && !q.held && !q.emerging && q.home && Math.abs(q.x - q.home.x) < 1 && Math.abs(q.y - q.home.y) < 1;
const covers = () => page.evaluate(() => {
  const h = document.querySelector('.dotty-hit').getBoundingClientRect(), bad = [];
  for (const q of ['#hub-logo', '#hub-search-wrap', '#opts-btn', '#nav-crumb', '#hub-nav .nav-btn']) document.querySelectorAll(q).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && r.left < h.right - 1 && r.right > h.left + 1 && r.top < h.bottom - 1 && r.bottom > h.top + 1) bad.push(q); });
  return bad;
});
const colours = () => page.evaluate(() => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, set = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) set[d[i] + ',' + d[i + 1] + ',' + d[i + 2]] = 1; return Object.keys(set); });
const logo = await page.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.right, b: r.bottom }; });

// D1
await page.mouse.click(logo.x, logo.y); await wait(1200);
check('D1 one press does nothing, nothing on the page, no switch', await page.evaluate(() => !Dotty.isOn() && !document.querySelector('.dotty-cv,.dotty-hit,.dotty-say') && document.getElementById('dotty-set').hidden));
await wait(1200);

// D2
for (let i = 0; i < 8; i++) { await page.mouse.click(logo.x, logo.y); await wait(90); }
let s = await until(q => q.on && home(q)); await wait(2000); s = await S();
check('D2 mashing brings it out: on, saved, the switch shows', s.on && s.shown && await page.evaluate(() => localStorage.getItem('hub_dotty') === '1' && !document.getElementById('dotty-set').hidden && document.getElementById('dotty-chk').checked), s);
check('D2 it sits beside the logo, feet on its baseline', home(s) && s.kind === 'banner' && s.x - 18 >= logo.r && s.x - logo.r < 60 && Math.abs(s.y - logo.b) < 1.5, [s, logo]);

// D3
await page.mouse.move(600, 400); await wait(2500); s = await S();
check('D3 nothing runs at rest', !s.running, s);
await page.evaluate(() => Dotty._t.blink(false));
const cols = await colours();
const logoDot = () => page.evaluate(() => { const f = getComputedStyle(document.querySelector('#hub-logo .hl-dot')).fill; return f.match(/\d+/g).slice(0, 3).join(','); });
check('D3 it is the logo dot, flat: its colour, the arms and the ink, nothing more', cols.includes(await logoDot()) && cols.includes('12,59,65') && cols.length === 3, [await logoDot(), cols]);
const shape = await page.evaluate(() => { const c = document.querySelector('.dotty-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, rows = []; for (let y = 0; y < c.height; y++) { let n = 0; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) n++; if (n) rows.push(n); } return rows; });
check('D3 round, and no feet: as wide as tall, its last row one unbroken curve', shape.length === 12 && Math.max(...shape) <= 14 && shape[shape.length - 1] >= 6 && shape[0] === shape[shape.length - 1], shape);
await page.evaluate(() => hubSetSkin('tape')); await wait(500);
check('D3 in Tape it takes that logo\'s dot', (await colours()).includes(await logoDot()), [await logoDot(), await colours()]);
await page.evaluate(() => hubSetSkin('default')); await wait(500);
const open_ = new Map();   // every frame outside a blink, over a second and a half: picture → what it says it is drawing
for (let i = 0; i < 15; i++) {
  const f = await page.evaluate(() => { const q = Dotty.state(), c = document.querySelector('.dotty-cv'); return [q.eyes, [q.eyes, q.pose, c.style.transform].join(' '), c.toDataURL() + c.style.transform]; });
  if (f[0] !== 'blink') open_.set(f[2], f[1]);
  await wait(100);
}
check('D3 the drawing is steady (a blink aside)', open_.size === 1, [...open_.values()]);
check('D3 covers no control', (await covers()).length === 0, await covers());
check('D3 the logo keeps its clicks', await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); return !!e.closest('#hub-logo'); }, logo));

s = await S();
await page.evaluate(() => { const e = document.createElement('span'); e.id = 'dotty-probe'; e.style.cssText = 'display:inline-block;width:40px;height:20px'; document.getElementById('hub-logo').after(e); Dotty._t.place(); });
await wait(250); const during = await S();
await page.evaluate(() => { document.getElementById('dotty-probe').remove(); Dotty._t.place(); }); await wait(900);
check('D3 something that only flashes in the banner does not send it hopping', during.x === s.x && !during.flight && (await S()).x === s.x, [s.x, during.x]);

// D4
await page.evaluate(() => openApp('echo')); await wait(3000); s = await until(home);
const crumb = await page.evaluate(() => { const c = document.getElementById('nav-crumb'), r = c && c.getBoundingClientRect(); return r && r.width ? r.right : 0; });
check('D4 with an app open it sits past the crumb', crumb > 0 && s.shown && s.x - 18 >= crumb, [crumb, s]);
check('D4 and covers no control', (await covers()).length === 0, await covers());

// D5
s = await S(); const spot = { x: s.x, y: s.y };
await page.mouse.move(s.x, s.y - 12); await page.mouse.down();
for (let i = 1; i <= 16; i++) { await page.mouse.move(s.x + i * 35, s.y - 12 + i * 26); await wait(16); }
await wait(500); let c = await S();
check('D5 carried under the pointer', c.held && c.pose === 'tall' && Math.abs(c.x - (spot.x + 560)) < 8 && Math.abs(c.y - (spot.y + 416)) < 8, [c, spot]);
await page.mouse.up(); await wait(150); c = await S();
check('D5 let go, it flies back rather than jumping there', !!c.flight && Math.hypot(c.x - spot.x, c.y - spot.y) > 300, c);
c = await until(q => q.gear || !q.flight, 2000);
check('D5 with a gadget', ['jet', 'wings', 'balloon'].includes(c.gear), c);
c = await until(home);
check('D5 and lands on its spot', home(c) && Math.abs(c.x - spot.x) < 1 && Math.abs(c.y - spot.y) < 1 && !c.gear, [c, spot]);

// D6
const gears = [];
for (const [k, x, y] of [['jet', 700, 500], ['wings', 900, 300], ['balloon', 500, 600], ['chute', 700, 0], ['hop', 300, 60]]) {
  await page.evaluate(a => Dotty._t.drop(a[1], a[2], a[0]), [k, x, y]);
  let bad = null, saw = false;
  for (let i = 0; i < 70; i++) { const q = await S(); if (q.gear === k) saw = true; if (!isFinite(q.x) || !isFinite(q.y) || q.x < 0 || q.x > 1280 || q.y < -1 || q.y > 800) bad = q; if (!q.flight) break; await wait(60); }
  c = await until(home);
  check('D6 ' + k + ' arrives, stays in the window' + (k === 'hop' ? '' : ', shows its gadget'), home(c) && !bad && (saw || k === 'hop'), [c, bad, saw]);
}
for (let i = 0; i < 6; i++) { await page.evaluate(() => Dotty._t.drop(800, 500)); gears.push((await S()).flight); await page.evaluate(() => Dotty._t.drop(800, 500, 'hop')); await until(home); }
check('D6 never the same gadget twice running', gears.every((g, i) => !i || g !== gears[i - 1]), gears);

// D7
s = await until(home); await page.mouse.click(s.x, s.y - 12); await wait(120); c = await S();
check('D7 a press is a poke, not a flight', !c.flight && c.eyes === 'happy', c);
await wait(2500); s = await until(home);
await page.mouse.move(s.x, s.y - 12); await page.mouse.down();
for (let i = 0; i < 14; i++) { await page.mouse.move(600 + (i % 2 ? 110 : -110), 300, { steps: 3 }); await wait(20); }
check('D7 shaken, it gets dizzy', (await S()).eyes === 'dizzy', await S());
await page.mouse.up(); await until(home); await wait(2500);

// D8
await page.evaluate(() => { window.__went = []; window.openApp = id => window.__went.push(id); window._withLb = fn => fn({ openExp: id => window.__went.push(id) }); localStorage.setItem('lb_timers', JSON.stringify([{ id: 't1', label: 'Biotin', ends: Date.now() + 760000, total: 900, expId: 'E1' }])); Dotty._t.refresh(); });
await wait(100); const t1 = (await S()).msg; const t2 = (await until(q => q.msg && t1 && q.msg.text !== t1.text, 5000)).msg;
const words = () => page.evaluate(() => { const e = document.querySelector('.dotty-say'), r = e.getBoundingClientRect(); return { shown: e.style.display !== 'none', text: e.textContent, right: r.right, left: r.left }; });
let w = await words();
check('D8 a running timer counts down beside it', t1 && t1.type === 'timer' && /^12:\d\d · Biotin$/.test(t1.text) && t2.text !== t1.text && w.shown && w.left > (await S()).x + 18 && (await covers()).length === 0, [t1, t2, w]);
await page.evaluate(() => { localStorage.setItem('lb_timers', JSON.stringify([{ id: 't2', label: 'Biotin', ends: Date.now() - 1000, total: 900, expId: 'E1' }])); Dotty._t.refresh(); });
await wait(900); c = await S();
check('D8 ended, it says done and is glad', c.msg && c.msg.type === 'done' && c.msg.text === 'Biotin · done' && c.eyes === 'happy', c);
await page.click('.dotty-say'); await wait(300); c = await S();
check('D8 pressing the words opens that experiment, and it is said once', JSON.stringify(await page.evaluate(() => window.__went)) === '["labbook","E1"]' && !c.msg, [await page.evaluate(() => window.__went), c.msg]);

// D9
await page.evaluate(() => { localStorage.removeItem('lb_timers'); window.__rail = 0; window.railHealthClick = () => window.__rail++; document.body.classList.add('ws'); renderRail(); });
await wait(1800);
const health = (h, f) => page.evaluate(a => { clearTimeout(window._railHealthT); const e = document.querySelector('#ws-rail .ws-health'); e.dataset.health = a[0]; e.dataset.folder = a[1]; Dotty._t.refresh(); }, [h, f]);
await health('err', ''); c = await S();
check('D9 a sync that has only just dropped is not yet news', !c.msg, c.msg);
await page.evaluate(() => Dotty._t.needDelay(0)); await health('err', ''); c = await S();
check('D9 still down: arm up and words', c.msg && c.msg.text === 'Not synced' && c.bang, c);
await page.click('.dotty-say'); await wait(200); await health('err', ''); c = await S();
check('D9 pressed: the rail\'s own action, then quiet', await page.evaluate(() => window.__rail) === 1 && !c.msg && !c.bang, c);
await health('warn', 'prompt'); c = await S();
check('D9 a backup waiting for a click', c.msg && c.msg.text === 'Backup waiting' && c.bang, c);
await health('ok', 'granted'); await page.evaluate(() => document.body.classList.remove('ws')); await wait(600);

// D10
await page.evaluate(() => hubToast('Saved')); await wait(200);
check('D10 a good toast cheers', (await S()).eyes === 'happy', await S());
await wait(2500);
await page.evaluate(() => hubToast('Could not save', 'err')); await wait(200);
check('D10 a bad one frowns', (await S()).eyes === 'sad', await S());
await wait(3200);
await page.evaluate(() => { const d = [...document.querySelectorAll('.app-view iframe')].find(f => f.getBoundingClientRect().width > 100).contentDocument, t = d.createElement('div'); t.id = 'toast'; t.textContent = 'Could not read the file'; t.style.cssText = 'position:fixed;top:60px;left:60px;width:200px;height:30px'; d.body.appendChild(t); });
await wait(400);
check('D10 an open app\'s toast is heard too', (await S()).eyes === 'sad', await S());
await wait(3200);

// D11
await page.evaluate(() => Dotty._t.sleep()); await wait(200);
check('D11 asleep it is a puddle', (await S()).pose === 'pool' && (await S()).eyes, await S());
await page.mouse.move(500, 300); await wait(200);
check('D11 any input wakes it', !(await S()).asleep && (await S()).pose === 'sit', await S());

// D12
s = await until(home); await page.mouse.click(s.x, s.y - 12, { button: 'right' }); await wait(300);
await page.getByText('Hide Dotty').click(); await wait(400);
check('D12 Hide Dotty takes everything away', await page.evaluate(() => !Dotty.isOn() && !document.querySelector('.dotty-cv,.dotty-hit,.dotty-say') && localStorage.getItem('hub_dotty') === '0' && !document.getElementById('dotty-chk').checked));
await page.evaluate(() => Dotty.set(true)); await wait(700); s = await until(home);
check('D12 on again it starts clean, one of each', s.shown && await page.evaluate(() => document.querySelectorAll('.dotty-cv').length === 1 && document.querySelectorAll('.dotty-hit').length === 1), s);

// D13
const calm = await open({ reducedMotion: 'reduce' });
await calm.evaluate(() => Dotty.set(true)); await calm.waitForTimeout(600);
const q0 = await calm.evaluate(() => Dotty.state());
await calm.mouse.move(q0.x, q0.y - 12); await calm.mouse.down(); await calm.mouse.move(600, 400, { steps: 8 }); await calm.waitForTimeout(400); await calm.mouse.up(); await calm.waitForTimeout(100);
const q1 = await calm.evaluate(() => { Dotty.react('done'); return Dotty.state(); });
check('D13 reduced motion: let go, it is simply back; no hop', !q1.flight && Math.abs(q1.x - q0.x) < 1 && Math.abs(q1.y - q0.y) < 1, [q0, q1]);

check('no page errors', !errs.length, errs.slice(0, 5));
await browser.close();
console.log(findings.length ? `\n✗ ${findings.length} failed, ${passed} passed` : `✓ Dotty: ${passed} checks`);
process.exit(findings.length ? 1 : 0);
