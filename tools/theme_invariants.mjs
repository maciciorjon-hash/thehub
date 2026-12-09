// Themes (Settings > Appearance): Default is each app's own look, Tape a set of rules under <html data-skin="tape">.
//
//   TH1  Default is the default      a first visit has no data-skin anywhere, Default is the checked choice and the accent is the deep teal
//   TH2  one choice, every frame     Tape reaches the shell, an app already open and an app opened afterwards, each in its family's colour,
//                                    and the keyboard moves the choice
//   TH3  it is kept                  after a reload the Hub and its apps are still in Tape
//   TH4  it comes off whole          back to Default: no data-skin anywhere, no inline --tape, the accent and the tiles as before
//   TH5  screen only                 printed, a Tape page has the Default colours and no torn labels
//   TH6  Default, refined            tiles are neutral and the icon accent is the DC50 orange (Tape keeps the app hues); the top bar draws
//                                    the curve + dHUB logo, not the text title (Tape keeps its tape tile); the visitor's code box starts on the
//                                    title's left edge; home, launcher, Hit Finder and Blueprint headings are sentence case; protocol tags
//                                    are not stretched to the height of the button beside them
//   TH7  Tape on a phone             at 390 and 320 px the header's buttons stay on screen
//
//   node tools/theme_invariants.mjs [--shell=PATH]      exit 1 on any finding
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : ''; };
const cands = ['dist/index.html', 'dHUB.html'].map(f => path.join(ROOT, f)).filter(f => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
const SHELL = path.resolve(ROOT, arg('shell') || cands[0] || 'dHUB.html');

const findings = []; let passed = 0;
const check = (inv, ok, msg) => { if (ok) passed++; else findings.push(`✗ ${inv} — ${msg}`); };

const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebasedatabase\.app/, r => r.abort());
const page = await ctx.newPage();
const errors = []; page.on('pageerror', e => errors.push(e.message.split('\n')[0]));

const boot = async () => {
  await page.goto('file://' + SHELL); await page.waitForTimeout(2500);
  await page.evaluate(() => { isAdmin = true; _authResolved = true; onAdminStateChanged(); }); await page.waitForTimeout(500);
};
const open = async id => {
  await page.evaluate(i => openApp(i), id);
  await page.waitForFunction(i => { const f = document.getElementById('frame-' + i); return f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.childElementCount > 1; }, id, { timeout: 20000 });
  await page.waitForTimeout(900);
};
const look = id => page.evaluate(i => {
  const d = i ? document.getElementById('frame-' + i).contentDocument : document;
  const cs = d.defaultView.getComputedStyle(d.documentElement), tile = d.querySelector('.ic-tile');
  return { skin: d.documentElement.getAttribute('data-skin'), accent: cs.getPropertyValue('--accent').trim().toLowerCase(), tape: cs.getPropertyValue('--tape').trim().toLowerCase(),
           inline: d.documentElement.style.getPropertyValue('--tape'), tile: tile ? d.defaultView.getComputedStyle(tile).backgroundColor + ' ' + d.defaultView.getComputedStyle(tile).clipPath.slice(0, 7) : '' };
}, id);
const checked = () => page.evaluate(() => [...document.querySelectorAll('#skin-seg button[aria-checked="true"]')].map(b => b.dataset.v).join());

await boot(); await open('lumina');
const d0 = await look(''), d1 = await look('lumina');
check('TH1', d0.skin === null && d1.skin === null && await checked() === 'default', `first visit: shell ${d0.skin}, lumina ${d1.skin}, checked "${await checked()}"`);
check('TH1', d0.accent === '#0b6e75' && d1.accent === '#0b6e75', `accent ${d0.accent} / ${d1.accent}`);

await page.evaluate(() => hubSetSkin('tape')); await page.waitForTimeout(300);
await open('echo'); await open('pd');
const t = { shell: await look(''), lumina: await look('lumina'), echo: await look('echo'), pd: await look('pd') };
for (const [k, v] of Object.entries(t)) check('TH2', v.skin === 'tape' && v.accent === '#17181c', `${k}: data-skin ${v.skin}, accent ${v.accent}`);
check('TH2', t.lumina.tape === '#9fd4ff' && t.pd.tape === '#ffb0c8', `family colours: lumina ${t.lumina.tape}, blueprint ${t.pd.tape}`);
await page.evaluate(() => openSettings('appearance')); await page.waitForTimeout(500);
await page.focus('#skin-seg button[aria-checked="true"]');
await page.keyboard.press('ArrowLeft'); const k1 = await checked(); await page.keyboard.press('ArrowRight'); const k2 = await checked();
check('TH2', k1 === 'default' && k2 === 'tape', `arrow keys on the choice: ${k1} then ${k2}`);

await boot(); await open('lumina');
const r0 = await look(''), r1 = await look('lumina');
check('TH3', r0.skin === 'tape' && r1.skin === 'tape' && await checked() === 'tape', `after reload: shell ${r0.skin}, lumina ${r1.skin}`);

await page.emulateMedia({ media: 'print' });
const pr = await look('lumina');
check('TH5', pr.accent === '#0b6e75' && !pr.tape, `printed Tape page: accent ${pr.accent}, --tape "${pr.tape}"`);
await page.emulateMedia({ media: 'screen' });

await page.evaluate(() => hubSetSkin('default')); await page.waitForTimeout(300);
const b0 = await look(''), b1 = await look('lumina');
check('TH4', b0.skin === null && b1.skin === null && !b0.inline, `back to Default: shell ${b0.skin}, lumina ${b1.skin}, inline "${b0.inline}"`);
check('TH4', b0.accent === d0.accent && b1.accent === d1.accent && b0.tile === d0.tile && b1.tile === d1.tile, `accent/tiles differ from the first visit: ${b0.tile} vs ${d0.tile}`);
const logo = await page.evaluate(() => { const l = document.getElementById('hub-logo'), svg = l.querySelector('.hl-svg'), n = document.getElementById('nav-title');
  const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
  return { svg: vis(svg), title: vis(n), d: vis(l.querySelector('.hl-d')), h: Math.round(svg.getBoundingClientRect().height) }; });
check('TH6', logo.svg && !logo.title && !logo.d && logo.h >= 18, `Default top bar: logo drawn ${logo.svg} (${logo.h}px), text title shown ${logo.title}, letter tile shown ${logo.d}`);
await page.evaluate(() => hubSetSkin('tape')); await page.waitForTimeout(300);
const logoT = await page.evaluate(() => { const l = document.getElementById('hub-logo'), n = document.getElementById('nav-title');
  const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
  return { svg: vis(l.querySelector('.hl-svg')), d: vis(l.querySelector('.hl-d')), title: vis(n) }; });
check('TH6', !logoT.svg && logoT.d && logoT.title, `Tape top bar keeps its tile and text: drawn logo ${logoT.svg}, letter ${logoT.d}, title ${logoT.title}`);
await page.evaluate(() => hubSetSkin('default')); await page.waitForTimeout(300);

// TH6 — hues apart (Tape), Default tiles neutral, one left edge, sentence case, tags their own height
const src = fs.readFileSync(path.join(ROOT, 'tools/sync_icons.py'), 'utf8').split('HUES = {')[1].split('}')[0];
const hues = [...src.matchAll(/'(\w+)':'#([0-9a-f]{6})'/g)].map(m => [m[1], [0, 2, 4].map(i => parseInt(m[2].slice(i, i + 2), 16))]);
const near = []; hues.forEach(([a1, x], i) => hues.slice(i + 1).forEach(([a2, y]) => { if (Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 14) near.push(a1 + '/' + a2); }));
check('TH6', hues.length >= 18 && !near.includes('echo/ribbon'), `hues: ${hues.length} read, Echo and Ribbon ${near.includes('echo/ribbon') ? 'share one' : 'differ'}`);
const chroma = await page.evaluate(() => { const d = document.createElement('div'); d.className = 'ic-tile'; d.style.setProperty('--hue', '#b8646a'); document.body.appendChild(d);
  const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.fillStyle = getComputedStyle(d).backgroundColor; g.fillRect(0, 0, 1, 1); d.remove();
  const px = g.getImageData(0, 0, 1, 1).data; return Math.max(px[0], px[1], px[2]) - Math.min(px[0], px[1], px[2]); });
check('TH6', chroma <= 12, `a Default tile is neutral: ${chroma} levels from grey (the accent is the DC50 orange, not the app's hue)`);
await open('protocols');
const tags = await page.evaluate(() => { const w = document.getElementById('frame-protocols').contentWindow; w.openProtocol('gibson');
  return [...w.document.querySelectorAll('.detail-wrap .detail-badges .tag')].filter(t => t.offsetHeight).map(t => t.offsetHeight); });
check('TH6', tags.length && Math.max(...tags) <= 22, `protocol tag heights ${tags.join(',')}`);
await open('hitfinder'); await open('pd');
const caps = await page.evaluate(() => ['hitfinder', 'pd'].flatMap(id => { const d = document.getElementById('frame-' + id).contentDocument;
  return [...d.querySelectorAll('.tbl th, .h-hd, .fld, .pd-bar-lbl, .gd-wells-tbl th, .gdp-hdr-title')].filter(e => d.defaultView.getComputedStyle(e).textTransform === 'uppercase').map(e => id + ':' + e.className); }));
check('TH6', !caps.length, 'uppercase headings: ' + caps.slice(0, 4).join(' '));
await page.goto('file://' + SHELL); await page.waitForTimeout(2500);
const home = await page.evaluate(() => { const x = s => { const e = document.querySelector(s); return e && e.offsetHeight ? Math.round(e.getBoundingClientRect().left) : null; };
  const l = document.querySelector('.unlock-label'); return { title: x('.hub-title'), box: x('#hub-unlock-input'), upper: l ? getComputedStyle(l).textTransform : 'missing' }; });
check('TH6', home.title !== null && Math.abs(home.title - home.box) <= 1 && home.upper === 'none', `home: title at ${home.title}, code box at ${home.box}, label ${home.upper}`);

for (const w of [390, 320]) {
  const c = await br.newContext({ viewport: { width: w, height: 700 }, hasTouch: true, isMobile: true });
  await c.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebasedatabase\.app/, r => r.abort());
  await c.addInitScript(() => { try { localStorage.setItem('hub_skin', 'tape'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('file://' + SHELL); await p.waitForTimeout(2500);
  await p.evaluate(() => { isAdmin = true; _authResolved = true; onAdminStateChanged(); }); await p.waitForTimeout(500);
  await p.evaluate(() => wsGo('analysis')); await p.waitForTimeout(900);
  const out = await p.evaluate(() => [...document.querySelectorAll('#hub-nav button')].filter(e => e.checkVisibility() && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.id || e.className));
  check('TH7', !out.length, `${w} px: off the right edge: ${out.join(' ')}`);
  await c.close();
}

check('TH0', !errors.length, 'page errors: ' + errors.slice(0, 3).join(' | '));
await br.close();
findings.forEach(f => console.log(f));
console.log(`theme invariants: ${passed} passed, ${findings.length} failed`);
process.exit(findings.length ? 1 : 0);
