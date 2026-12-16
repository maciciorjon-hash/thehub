// Right-click audit — every menu of every app is found by right-clicking a grid of points, then every item is run
// from a fresh page and must DO something: change the page, raise a toast / dialog, write storage, copy, download.
//   CX1  an item that does nothing is a bug (the Incubator's Remove… set a flag for a drawer that was shut)
//   CX2  a menu is short: at most MAXTOP items on the first level, a submenu at most MAXSUB, depth 2
//   CX3  the same words everywhere: the common tail is one "dHUB" entry; copy is one "Copy" entry
//
//   node tools/ctx_audit.mjs [--only=incubator,echo] [--catalog] [--base=http://localhost:8791] [--json=out.json]
import { chromium } from 'playwright';
import fs from 'node:fs';
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const only = arg('only', '').split(',').filter(Boolean), base = arg('base', 'http://localhost:8791'), CATALOG = process.argv.includes('--catalog'), JSONOUT = arg('json', '');
const GX = +arg('gx', 90), GY = +arg('gy', 58);
const MAXTOP = +arg('maxtop', 8), MAXSUB = +arg('maxsub', 8);
const APPS = {
  incubator: { file: 'apps/incubator/incubator.html', data: `STORE.addCell({line:'HEK293',seeded:Date.now()-3*86400000,intervalDays:3,history:[]});STORE.addCell({line:'U2OS',seeded:Date.now()-1*86400000,intervalDays:3,history:[]});renderIncubator()` },
  'cell-archive': { file: 'apps/cell-archive/cell-archive.html' },
  archive: { file: 'apps/archive/archive.html' },
  echo: { file: 'apps/echo/echo.html', data: 'loadTestData(); setTimeout(runPipeline, 1800)', wait: 4500 },
  lumina: { file: 'apps/lumina/lumina.html', data: 'loadLuminaTestData()', wait: 2500 },
  beacon: { file: 'apps/beacon/beacon.html', data: "loadTestData('gain')", wait: 2500 },
  tempo: { file: 'apps/tempo/tempo.html', data: "tpLoadExample('degradation')", wait: 2500 },
  dora: { file: 'apps/dora/dora.html', data: 'loadTestData()', wait: 2500 },
  bca: { file: 'apps/bca/bca.html', data: 'loadTestData()', wait: 1500 },
  hitfinder: { file: 'apps/hitfinder/hitfinder.html', data: 'loadHitFinderTestData()', wait: 3000 },
  blueprint: { file: 'apps/blueprint/blueprint.html' }, helix: { file: 'apps/helix/helix.html' }, 'protein-tools': { file: 'apps/protein-tools/protein-tools.html' },
  iceberg: { file: 'apps/iceberg/iceberg.html' }, cuppa: { file: 'apps/cuppa/cuppa.html' }, ribbon: { file: 'apps/ribbon/ribbon.html' },
  'western-blot': { file: 'apps/western-blot/western-blot.html' }, shell: { file: 'dHUB.html' }
};
const report = [], bad = [];
const IDS = Object.keys(APPS).filter(a => !only.length || only.includes(a));
const browser = await chromium.launch();
async function open(A) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 }, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const p = await ctx.newPage(); p.errs = []; p.downloads = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('download', d => p.downloads.push(d.suggestedFilename())); p.on('popup', () => p.downloads.push('popup')); p.on('filechooser', () => p.downloads.push('filechooser'));
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('hub_theme', 'light'); localStorage.setItem('lb_tour_done', '1'); } catch (e) {} window.__fx = []; try { const w = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = t => { window.__fx.push('copy'); return w(t).catch(() => {}); }; const wr = navigator.clipboard.write && navigator.clipboard.write.bind(navigator.clipboard); if (wr) navigator.clipboard.write = t => { window.__fx.push('copy'); return wr(t).catch(() => {}); }; } catch (e) {} window.open = () => { window.__fx.push('open'); return null; }; });
  await p.goto(base + '/' + A.file, { waitUntil: 'load' }); await p.waitForTimeout(900);
  if (A.data) { await p.evaluate(A.data).catch(e => p.errs.push('data: ' + e.message)); await p.waitForTimeout(A.wait || 800); }
  return { ctx, p };
}
// a fingerprint of everything an item could change
// What a person could see change: the visible elements (class, own text, value) — a drawer painted while shut is not a change —
// plus storage, canvases, the clipboard log, the selection, the title, the theme and where the focus is.
const SNAP = () => {
  let ls = ''; try { ls = JSON.stringify(Object.entries(localStorage)); } catch (e) {}
  const cv = [...document.querySelectorAll('canvas')].slice(0, 12).map(c => { try { const d = c.getContext('2d') ? c.toDataURL() : ''; return d.length + ':' + d.slice(-60); } catch (e) { return ''; } }).join('|');
  const vw = innerWidth, vh = innerHeight, parts = [];
  const walk = el => {
    if (el.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) || (el.classList && el.classList.contains('ctx'))) return;
    const cs = getComputedStyle(el); if (cs.display === 'none') return;
    const r = el.getBoundingClientRect();
    if (cs.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh) {
      let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.textContent;
      parts.push(el.tagName + '.' + (typeof el.className === 'string' ? el.className : '') + ':' + t.trim() + (el.value !== undefined ? '=' + el.value + el.checked : '') + (el.hasAttribute('open') ? 'o' : ''));
    }
    for (const c of el.children) walk(c);
  };
  walk(document.body);
  let h = 5381; const all = parts.join('\n'); for (let i = 0; i < all.length; i++) h = ((h << 5) + h + all.charCodeAt(i)) | 0;
  return parts.length + '#' + h + '#' + ls + '#' + cv + '#' + (window.__fx || []).join(',') + '#' + String(getSelection()) + '#' + document.title + '#' + document.documentElement.getAttribute('data-theme') + '#' + (() => { const a = document.activeElement; return !a || a === document.body || a.closest('.ctx') ? '' : a.id + a.tagName + a.className; })();
};
const READ = () => { const m = document.querySelector('.ctx'); if (!m) return null; const rd = (el) => [...el.children].map(c => c.classList.contains('ctx-sep') ? { sep: 1 } : c.classList.contains('ctx-hd') ? { hd: c.textContent } : { label: (c.querySelector('span:not(.ck):not(.k):not(.chev)') || c).textContent, dis: c.disabled, sub: c.classList.contains('has-sub') }); return rd(m); };
// the open menu, with each submenu opened by hovering its row and read too
async function readDeep(p) {
  const top = await p.evaluate(READ); if (!top) return null;
  const rows = p.locator('.ctx:not(.ctx-sub) > .ctx-i');
  let k = -1;
  for (let i = 0; i < top.length; i++) {
    if (!top[i].label) continue; k++;
    if (!top[i].sub) continue;
    await rows.nth(k).hover(); await p.waitForTimeout(260);
    top[i].items = await p.evaluate(() => { const f = document.querySelector('.ctx.ctx-sub'); if (!f) return null; return [...f.children].map(c => c.classList.contains('ctx-sep') ? { sep: 1 } : c.classList.contains('ctx-hd') ? { hd: c.textContent } : { label: (c.querySelector('span:not(.ck):not(.k):not(.chev)') || c).textContent, dis: c.disabled }); });
    if (!top[i].items || !top[i].items.some(x => x.label)) bad.push('✗ CX4 a submenu opened empty: ' + top[i].label);
  }
  return top;
}
const sigOf = items => { const h = (items.find(i => i.hd) || {}).hd || ''; return items.map(i => i.sep ? '-' : i.hd ? '#' : (h ? i.label.split(h).join('§') : i.label) + (i.items ? '{' + i.items.map(x => x.label || '-').join(',') + '}' : '')).join('|'); };


for (const id of IDS) {
  const A = APPS[id];
  // 1. find the menus: right-click a grid
  let { ctx, p } = await open(A);
  const found = new Map(); const W = 1360, H = 860;
  for (let y = 40; y < H; y += GY) for (let x = 20; x < W; x += GX) {
    await p.mouse.click(5, 5, { button: 'left' }).catch(() => {});
    await p.keyboard.press('Escape').catch(() => {});
    await p.mouse.click(x, y, { button: 'right' }).catch(() => {});
    const items = await readDeep(p).catch(() => null);
    if (items && items.length) { const s = sigOf(items); if (!found.has(s)) found.set(s, { x, y, items }); }
    await p.keyboard.press('Escape').catch(() => {});
  }
  await ctx.close();
  const menus = [...found.values()];
  const fmt = i => i.sep ? '|' : i.hd ? '[' + i.hd + ']' : i.label + (i.items ? ' ▸ {' + i.items.map(x => x.sep ? '|' : x.label).join(' · ') + '}' : '');
  report.push({ app: id, menus: menus.map(m => ({ at: [m.x, m.y], items: m.items.map(fmt) })) });
  console.log(`\n== ${id}: ${menus.length} distinct menu(s)`);
  for (const m of menus) {
    const top = m.items.filter(i => i.label).length;
    console.log(`  @(${m.x},${m.y}) ${top}: ` + m.items.map(fmt).join(' · '));
    if (top > MAXTOP) bad.push(`✗ CX2 ${id} @(${m.x},${m.y}) — ${top} items on the first level (max ${MAXTOP})`);
    m.items.forEach(i => { if (i.items && i.items.filter(x => x.label).length > MAXSUB) bad.push(`✗ CX2 ${id} @(${m.x},${m.y}) — submenu "${i.label}" has ${i.items.filter(x => x.label).length} items (max ${MAXSUB})`); });
  }
  if (CATALOG) continue;
  // 2. run every item (and every submenu item) of every menu from a fresh page
  const tested = new Set();
  for (const m of menus) {
    const hd = (m.items.find(i => i.hd) || {}).hd || '';
    const flat = [];
    m.items.filter(i => i.label && !i.dis).forEach(i => { if (i.items) i.items.filter(x => x.label && !x.dis).forEach(x => flat.push({ parent: i.label, label: x.label })); else flat.push({ parent: null, label: i.label }); });
    for (const it of flat) {
      const key = (it.parent ? it.parent + '>' : '') + (hd ? it.label.split(hd).join('§') : it.label); if (tested.has(key)) continue; tested.add(key);
      ({ ctx, p } = await open(A));
      await p.mouse.click(m.x, m.y, { button: 'right' });
      const names = await p.evaluate(() => [...document.querySelectorAll('.ctx:not(.ctx-sub) > .ctx-i')].map(b => (b.querySelector('span:not(.ck):not(.k):not(.chev)') || b).textContent));
      const row = names.indexOf(it.parent || it.label);
      if (row < 0) { bad.push(`✗ CX0 ${id} "${it.label}" — the menu at (${m.x},${m.y}) did not come back`); await ctx.close(); continue; }
      const before = await p.evaluate(SNAP); const dl0 = p.downloads.length;
      if (it.parent) {
        await p.locator('.ctx:not(.ctx-sub) > .ctx-i').nth(row).hover(); await p.waitForTimeout(260);
        const sn = await p.evaluate(() => [...document.querySelectorAll('.ctx.ctx-sub > .ctx-i')].map(b => (b.querySelector('span:not(.ck):not(.k):not(.chev)') || b).textContent));
        await p.locator('.ctx.ctx-sub > .ctx-i').nth(sn.indexOf(it.label)).click().catch(() => {});
      } else await p.locator('.ctx:not(.ctx-sub) > .ctx-i').nth(row).click().catch(() => {});
      let did = false;   // a picture or a file takes a moment, more on a loaded runner: wait up to 12 s for any visible effect
      for (let w = 0; w < 80 && !did; w++) { await p.waitForTimeout(w ? 150 : 450); did = before !== await p.evaluate(SNAP) || p.downloads.length > dl0; }
      const nm = (it.parent ? it.parent + ' ▸ ' : '') + it.label;
      if (!did) bad.push(`✗ CX1 ${id} "${nm}" (menu @${m.x},${m.y}) — nothing happened`);
      if (p.errs.length) bad.push(`✗ CX1 ${id} "${nm}" — error: ${p.errs.join(' / ').slice(0, 160)}`);
      await ctx.close();
    }
  }
}
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(report, null, 1));
await browser.close();
console.log('\n' + (bad.length ? bad.join('\n') : 'no findings'));
process.exit(bad.length ? 1 : 0);
