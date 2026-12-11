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
// TH6 — the mark is a "d" on a tile at rest in both themes (no name beside it); the curve and its DC50 dot are drawn over it for the 10 s pass, hover and the breakdown
const markOf = () => page.evaluate(() => { const l = document.getElementById('hub-logo'), d = l.querySelector('.hl-d'), c = l.querySelector('.hl-curve'), line = l.querySelector('.hl-line');
  const cs = getComputedStyle(l);
  return { d: !!d && getComputedStyle(d).opacity === '1' && d.getBoundingClientRect().width > 0 && d.textContent === 'd', curveHidden: getComputedStyle(c).opacity === '0', dot: !!l.querySelector('.hl-dot'),
    onTop: (function () { const r = d.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && t === d; })(),
    weight: +(parseFloat(getComputedStyle(line).strokeWidth)).toFixed(2), title: !!document.getElementById('nav-title'), tile: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', torn: cs.clipPath !== 'none', hl: l.dataset.hl }; });
const logo = await markOf();
check('TH6', logo.d && logo.onTop && logo.curveHidden && logo.dot && logo.weight >= 2.4 && logo.weight <= 3.4 && !logo.title && logo.tile && !logo.torn && logo.hl === 'idle', `Default top bar: d shown ${logo.d}, d is what a point on it hits ${logo.onTop} (the hidden curve must not sit over it), curve hidden ${logo.curveHidden}, line ${logo.weight}, name beside it ${logo.title}, tile ${logo.tile}, state ${logo.hl}`);
await page.evaluate(() => hubSetSkin('tape')); await page.waitForTimeout(300);
const logoT = await markOf();
check('TH6', logoT.d && logoT.onTop && logoT.curveHidden && !logoT.title && logoT.tile && logoT.torn, `Tape top bar: d on a torn tile (${logoT.d}/${logoT.torn}), name beside it ${logoT.title}`);
await page.evaluate(() => hubSetSkin('default')); await page.waitForTimeout(300);
// the pass: curve over the d, dot pulses, the d returns; one pass, no infinite loop
const alive = await page.evaluate(async () => { const l = document.getElementById('hub-logo'); l.classList.add('hl-go');
  const a = [...l.querySelectorAll('.hl-d,.hl-curve,.hl-cover,.hl-dot,.hl-ring')].map(e => getComputedStyle(e).animationName + '/' + getComputedStyle(e).animationIterationCount);
  await new Promise(r => setTimeout(r, 1900)); const mid = { d: +getComputedStyle(l.querySelector('.hl-d')).opacity, c: +getComputedStyle(l.querySelector('.hl-curve')).opacity, dot: +getComputedStyle(l.querySelector('.hl-dot')).opacity };
  await new Promise(r => setTimeout(r, 1900)); const fin = getComputedStyle(l.querySelector('.hl-d')).opacity + '/' + l.classList.contains('hl-go'); l.classList.remove('hl-go'); return { a, mid, fin }; });
check('TH6', alive.a.length === 5 && alive.a.every(x => /hl-(d|svg|sweep|dot|ring)\/1$/.test(x)) && alive.mid.d === 0 && alive.mid.c === 1 && alive.mid.dot === 1 && alive.fin === '1/false', `pass: ${alive.a.join(' ')}, mid ${JSON.stringify(alive.mid)}, ends ${alive.fin}`);
// hover replays the pass
await page.hover('#hub-logo'); await page.waitForTimeout(250);
const hov = await page.evaluate(() => document.getElementById('hub-logo').classList.contains('hl-go'));
await page.mouse.move(600, 300); await page.waitForTimeout(3700);
check('TH6', hov && !(await page.evaluate(() => document.getElementById('hub-logo').classList.contains('hl-go'))), `hover starts the pass (${hov}) and it ends on its own`);
// one click is only a click; mashing cranks, shakes, spins, smokes, breaks off, falls and rebuilds
const bx = await page.evaluate(() => { const r = document.getElementById('hub-logo').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
await page.mouse.click(bx[0], bx[1]); await page.waitForTimeout(900);
const one = await page.evaluate(() => document.getElementById('hub-logo').dataset.hl);
const seen = { crank: false, over: false, smoke: 0, fall: 0 }; const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName) : 'none'; }, bx); const trail = [];
const run = await page.evaluate(async () => { const l = document.getElementById('hub-logo'), tr = []; for (let i = 0; i < 24; i++) { l.click(); await new Promise(r => setTimeout(r, 90)); tr.push(l.dataset.hl[0]); if (l.dataset.hl === 'over') break; } return tr.join(''); });
trail.push(run); seen.crank = /c/.test(run); seen.over = /o/.test(run);
await page.waitForTimeout(1900); seen.smoke = await page.evaluate(() => [...document.body.children].filter(e => e.style.position === 'fixed' && e.style.zIndex === '400').length);
await page.waitForTimeout(1100); seen.fall = await page.evaluate(() => document.getElementById('hub-fan-cv') ? 3 : 0);   // the fan has come off: one canvas carries it
const broken = await page.evaluate(() => ({ m: document.getElementById('hub-logo').dataset.hl, gone: getComputedStyle(document.querySelector('#hub-logo .hl-d')).opacity === '0' && getComputedStyle(document.querySelector('#hub-logo .hl-curve')).opacity === '0' }));
await page.waitForTimeout(5400);
const back = await markOf();
// the fan: falls to the bottom of the screen, bounces, moves right the whole way, leaves wind and lifted leaves, then the canvas is gone
const fanEnd = await page.evaluate(async () => { const t0 = performance.now(); while (performance.now() - t0 < 9000 && !(window.__fanLog && window.__fanLog.ended)) await new Promise(r => setTimeout(r, 150)); return { L: window.__fanLog, W: innerWidth, H: innerHeight, cv: !!document.getElementById('hub-fan-cv') }; });
check('TH6', fanEnd.L && fanEnd.L.ended && !fanEnd.cv && fanEnd.L.bounces >= 3 && fanEnd.L.maxVy > fanEnd.H && fanEnd.L.maxX > fanEnd.W && fanEnd.L.lifted > 10 && fanEnd.L.streaks > 60, `the fan after the breakdown: ${JSON.stringify(fanEnd.L)} (needs 3+ bounces, floor hit above ${fanEnd.H} px/s, past x ${fanEnd.W}, leaves lifted, wind streaks, canvas removed ${!fanEnd.cv})`);
check('TH6', one === 'idle' && seen.crank && seen.over && seen.smoke > 0 && seen.fall >= 3 && broken.m === 'fall' && broken.gone && back.hl === 'idle' && back.d, `at the mark: ${hit}; single click ${one}; trail ${trail.join('')}; mashing: crank ${seen.crank}, overdrive ${seen.over}, smoke ${seen.smoke}, falling pieces ${seen.fall}, empty tile ${broken.gone}; after: ${back.hl}, d back ${back.d}`);
await page.evaluate(() => hubSetSkin('tape')); await page.waitForTimeout(300);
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

// TH9 — Default is one teal family (Petróleo): the mark's tile and dot, the signal, accent text and the greys, in the shell and in an app, both light and dark; Tape keeps its orange dot
await page.goto('file://' + SHELL); await page.waitForTimeout(2500);
await page.evaluate(() => { isAdmin = true; _authResolved = true; onAdminStateChanged(); }); await page.waitForTimeout(500);
await open('lumina');
const pal = (skin, theme) => page.evaluate(([skin, theme]) => { hubSetSkin(skin);
  const docs = [document, document.getElementById('frame-lumina').contentDocument];
  docs.forEach(d => d.documentElement.setAttribute('data-theme', theme));
  const l = document.getElementById('hub-logo');
  return { tile: getComputedStyle(l).backgroundColor, dot: getComputedStyle(l.querySelector('.hl-dot')).fill,
    docs: docs.map(d => { const cs = d.defaultView.getComputedStyle(d.documentElement); return ['--dc50', '--accent-ink', '--bg', '--text'].map(k => cs.getPropertyValue(k).trim().toLowerCase()).join(' '); }) }; }, [skin, theme]);
for (const [theme, want] of [['light', '#0e9384 #095a60 #f3f6f6 #10222a'], ['dark', '#6fe3c4 #7fd0d4 #0b1113 #e6efef']]) {
  const v = await pal('default', theme);
  check('TH9', v.tile === 'rgb(12, 59, 65)' && v.dot === 'rgb(111, 227, 196)', `${theme}: logo tile ${v.tile}, dot ${v.dot}`);
  check('TH9', v.docs.every(x => x === want), `${theme}: shell / lumina ${v.docs.join(' | ')} (want ${want})`);
}
const tp = await pal('tape', 'light');
check('TH9', tp.dot === 'rgb(255, 122, 26)' && tp.docs.every(x => x.startsWith('#ff7a1a ')), `Tape: logo dot ${tp.dot}, ${tp.docs.join(' | ')}`);
await page.evaluate(() => hubSetSkin('default'));

check('TH0', !errors.length, 'page errors: ' + errors.slice(0, 3).join(' | '));
await br.close();
findings.forEach(f => console.log(f));
console.log(`theme invariants: ${passed} passed, ${findings.length} failed`);
process.exit(findings.length ? 1 : 0);
