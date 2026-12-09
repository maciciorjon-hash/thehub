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
//   TH8  Tape's hand                 titles and tabs are written in Caveat Brush (body stays Plex), an experiment's code is a torn tape label and its
//                                    progress bar is drawn in ink; the font files, plex.css and the manifest agree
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
// TH6 — the mark is one thing in both themes: the curve and its DC50 dot on a tile, medium weight (2.8 of 32), no letter and no name beside it
const markOf = () => page.evaluate(() => { const l = document.getElementById('hub-logo'), c = l.querySelector('.hl-curve'), line = l.querySelector('.hl-line');
  const cs = getComputedStyle(l), r = l.getBoundingClientRect(), k = r.width / 32;
  return { curve: !!c && c.getBoundingClientRect().height >= 18, dot: !!l.querySelector('.hl-dot'), thin: line ? +(parseFloat(getComputedStyle(line).strokeWidth) * c.getBoundingClientRect().width / 32).toFixed(2) : 99,
    text: l.textContent.trim(), title: !!document.getElementById('nav-title'), tile: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', torn: cs.clipPath !== 'none', w: Math.round(r.width) }; });
const logo = await markOf();
check('TH6', logo.curve && logo.dot && logo.thin >= 2.4 && logo.thin <= 3.4 && logo.text === '' && !logo.title && logo.tile && !logo.torn, `Default top bar: curve ${logo.curve}, dot ${logo.dot}, line ${logo.thin}px, letters "${logo.text}", name beside it ${logo.title}, tile ${logo.tile}`);
await page.evaluate(() => hubSetSkin('tape')); await page.waitForTimeout(300);
const logoT = await markOf();
check('TH6', logoT.curve && logoT.dot && logoT.text === '' && !logoT.title && logoT.tile && logoT.torn, `Tape top bar: the curve on a torn tile (${logoT.curve}/${logoT.torn}), letters "${logoT.text}", name beside it ${logoT.title}`);
// TH6 — every 10 s the curve is drawn again and the dot pulses (one pass, no infinite loop); pointing at the mark spins the curve and leaving slows it to rest on a half turn
const alive = await page.evaluate(async () => { const l = document.getElementById('hub-logo'); l.classList.add('hl-go');
  const a = [...l.querySelectorAll('.hl-line,.hl-cover,.hl-dot,.hl-ring')].map(e => getComputedStyle(e).animationName + '/' + getComputedStyle(e).animationIterationCount);
  const mid = []; for (const t of [150, 1200]) { await new Promise(r => setTimeout(r, t === 150 ? 150 : 1050)); mid.push(+getComputedStyle(l.querySelector('.hl-dot')).opacity); }
  await new Promise(r => setTimeout(r, 1700)); const fin = getComputedStyle(l.querySelector('.hl-dot')).opacity + '/' + l.classList.contains('hl-go'); l.classList.remove('hl-go'); return { a, mid, fin }; });
check('TH6', alive.a.length === 4 && alive.a.every(x => /hl-(line|sweep|dot|ring)\/1$/.test(x)) && alive.fin === '1/false', `regenerate pass: ${alive.a.join(' ')}, ends ${alive.fin}`);
const spinAng = () => page.evaluate(() => { const m = getComputedStyle(document.querySelector('#hub-logo .hl-spin')).transform; if (m === 'none') return 0; const v = m.match(/matrix\(([^)]+)\)/)[1].split(',').map(Number); return Math.round(Math.atan2(v[1], v[0]) * 180 / Math.PI); });
await page.hover('#hub-logo'); await page.waitForTimeout(450); const s1 = await spinAng(); await page.waitForTimeout(120); const s2 = await spinAng();
await page.mouse.move(600, 300); await page.waitForTimeout(80); const e1 = await spinAng(); await page.waitForTimeout(100); const e2 = await spinAng(); await page.waitForTimeout(1900); const e3 = await spinAng(), e4 = (await page.waitForTimeout(250), await spinAng());
check('TH6', s1 !== s2 && e3 % 180 === 0 && e4 % 180 === 0 && e1 !== e2, `hover spins the curve (${s1}° → ${s2}°), leaving slows it (${e1}° → ${e2}°) and it rests upright (${e3}°, ${e4}°)`);
// TH8 — Tape writes in marker (Caveat Brush) on titles and tabs, labels an experiment's code on tape and draws its progress in ink; the font ships with the build
const th8 = await page.evaluate(() => { const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; e.textContent = txt; document.body.appendChild(e); return e; };
  const t = mk('div', 'hub-title', 'dHUB'), bar0 = null, tab = mk('button', 'tab', 'Tab'), code = mk('span', 'xv-code', 'SW_X'), bar = mk('span', 'xv-bar', ''), body = document.body; bar.style.display = 'block'; bar.style.flexShrink = '0'; bar.style.width = '60px';
  const cs = e => getComputedStyle(e), out = { title: cs(t).fontFamily, tab: cs(tab).fontFamily, body: cs(body).fontFamily, code: cs(code).backgroundColor + ' ' + (cs(code).clipPath !== 'none'), bar: cs(bar).borderTopWidth + ' ' + cs(bar).height };
  [t, tab, code, bar].forEach(e => e.remove()); return out; });
check('TH8', /^"?Caveat Brush/.test(th8.title) && /^"?Caveat Brush/.test(th8.tab) && /Plex Sans/.test(th8.body) && !/Caveat/.test(th8.body), `marker on titles "${th8.title.slice(0, 16)}" and tabs "${th8.tab.slice(0, 16)}", body stays "${th8.body.slice(0, 18)}"`);
check('TH8', /true$/.test(th8.code) && !th8.code.startsWith('rgba(0, 0, 0, 0)'), `experiment code is a torn tape label: ${th8.code}`);
check('TH8', parseFloat(th8.bar) >= 2 && parseFloat(th8.bar.split(' ')[1]) >= 9, `progress bar drawn in ink: border/height ${th8.bar}`);
{ const css = fs.readFileSync(path.join(ROOT, 'vendor/fonts/plex.css'), 'utf8'), man = JSON.parse(fs.readFileSync(path.join(ROOT, 'vendor/MANIFEST.json'), 'utf8'));
  const ok = ['latin', 'latin-ext'].every(x => css.includes('caveat-brush-' + x + '.woff2') && man['fonts/caveat-brush-' + x + '.woff2'] && fs.existsSync(path.join(ROOT, 'vendor/fonts/caveat-brush-' + x + '.woff2')));
  check('TH8', ok, 'Caveat Brush files, plex.css and the manifest agree'); }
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
