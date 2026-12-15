// Shell invariants — things about the Hub's own chrome that a person sees on every visit.
//
//   S1  fixed order       the Data Analysis landing lists its apps in the declared order, however
//                         recently or often each was opened (it used to lead with the last opened)
//   S2  clean cards       no app card carries a tag line ("HiBiT · FP · DC50"); each says what it is in one
//                         sentence, and no description is cut on a landing at 1440px
//   S3  smooth changes    one landing to another is a cut with a short arrival of the cards, never a copy of the old one fading
//                         over the new (two grids at half strength read as a smear); a data write
//                         replaces the live band only, not the cards; a Cells tab switch keeps the tab bar's buttons
//                         and fades the old frame out under the new one instead of hiding it in one frame
//   S4  preload           while the intro plays the likely apps are loaded one after another — for a visitor, never
//                         an app they cannot open; for the admin, Archive, Echo Dose Response, Hit Finder, Lumina, Tempo
//   S5  no pinned apps    the rail carries the sections and nothing else: opening Echo or Blueprint adds no entry to it
//                         (it used to keep the last three opened and let you pin four), no "Pin to the rail" is offered, and an
//                         open app lights the landing it belongs to
//   S6  the rail's order      Journal, Planner, Experiments, Meetings, Designer, then the landings; Experiments has its own entry and icon, an old
//                         "exps" link lights it, and Labbook telling the Hub it is in Experiments lights it
//   S11 Meetings on the rail   its own entry (icon, ⌥4): a click lands Labbook on the Meetings overview and lights it, Experiments is
//                         left lit by Experiments only, and Labbook moving itself into Meetings lights the rail
//   S8  lands on Today     an admin opening dHUB starts on Labbook's Today, whatever the last session left (Week, Designer, Experiments)
//   S7  opaque links      a public app's link is an opaque slug, never its name: opening Echo writes the slug to the URL, the
//                         slug opens it for anyone, and #echo opens only for the admin or a visitor who typed Echo's word
//
//   S10 reload keeps the place  reloading the tab reopens what was open (the section, and the app inside it); a new tab still starts on Planner
//
//   S9  navigation is quick  a rail click between sections changes the screen at full strength within a frame or two and has
//                         settled inside 200 ms: no crossfade copy, no section animation longer than --dur-1 + stagger
//
//   node tools/hub_invariants.mjs [--shell=PATH] [--only=S1]      exit 1 on any finding
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const _cands = ['dist/index.html', 'dHUB.html'].map(f => path.join(ROOT, f)).filter(f => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
const SHELL = path.resolve(ROOT, arg('shell', _cands[0] || path.join(ROOT, 'dHUB.html')));
const only = arg('only', '');
const run = id => !only || only.split(',').includes(id);

const findings = [];
let passed = 0;
const bad = (inv, msg) => findings.push(`✗ ${inv} — ${msg}`);
const ok = () => { passed++; };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.route(/^https?:/, r => r.abort());
await page.addInitScript(() => { try { localStorage.setItem('lb_tour_done', '1'); localStorage.setItem('hub_theme', 'light'); localStorage.setItem('hub_recent', JSON.stringify(['beacon', 'spectra', 'tempo'])); } catch (e) {} });
await page.goto('file://' + SHELL, { waitUntil: 'load' });
await page.waitForTimeout(800);

if (run('S1')) {
  const r = await page.evaluate(async () => {
    isAdmin = true;
    const want = LANDINGS.analysis.apps.filter(a => document.querySelector('#app-grid .card[data-app-id="' + a + '"]'));
    const seen = [];
    // open in reverse, so a recency sort would put the last ones first
    for (const id of want.slice().reverse()) {
      try { openApp(id); } catch (e) {}
      await new Promise(r => setTimeout(r, 120));
      try { backToHub(); } catch (e) {}
      await new Promise(r => setTimeout(r, 60));
    }
    renderLanding('analysis');
    document.querySelectorAll('#hub-suites .ld-card[data-app-id]').forEach(c => seen.push(c.dataset.appId));
    return { want, seen, head: LANDINGS.analysis.apps.slice(0, 4) };
  });
  if (r.head.join() !== 'echo,hitfinder,lumina,tempo') bad('S1', 'declared order starts ' + r.head.join(', ') + ' (want echo, hitfinder, lumina, tempo)');
  else ok();
  if (r.seen.join() !== r.want.join()) bad('S1', 'landing shows ' + r.seen.join(', ') + ' — declared ' + r.want.join(', '));
  else ok();
}

if (run('S2')) {
  const r = await page.evaluate(async () => {
    isAdmin = true;
    const out = { foot: [], long: [], cut: [] };
    document.querySelectorAll('#app-grid .card').forEach(c => {
      const id = c.dataset.appId;
      if (c.querySelector('.card-foot')) out.foot.push(id);
      const d = (c.querySelector('.card-desc') || {}).textContent || '';
      if (d.length > 95) out.long.push(id + ' (' + d.length + ')');
    });
    for (const L of ['analysis', 'more', 'archive', 'cells']) {
      try { renderLanding(L); } catch (e) {}
      await new Promise(r => setTimeout(r, 50));
      document.querySelectorAll('#hub-suites .ld-desc').forEach(d => {
        if (d.scrollHeight > d.clientHeight + 1) out.cut.push(L + ': ' + d.textContent.slice(0, 40));
      });
      if (document.querySelector('#hub-suites .ld-foot')) out.foot.push('landing ' + L);
    }
    return out;
  });
  if (r.foot.length) bad('S2', 'cards still carry a tag line: ' + r.foot.join(', ')); else ok();
  if (r.long.length) bad('S2', 'descriptions over one sentence: ' + r.long.join(', ')); else ok();
  if (r.cut.length) bad('S2', 'descriptions cut by the clamp at 1440px: ' + r.cut.join(' | ')); else ok();
}

if (run('S3')) {
  const r = await page.evaluate(async () => {
    isAdmin = true; wsGo('analysis'); await new Promise(r => setTimeout(r, 400));
    const card = document.querySelector('#hub-suites .ld-card');
    wsGo('more'); await new Promise(r => setTimeout(r, 40));
    const g = document.getElementById('ld-ghost'), op = g ? +getComputedStyle(g).opacity : null;
    const arriving = document.getElementById('hub-suites').classList.contains('ld-enter');
    await new Promise(r => setTimeout(r, 320));
    const gone = !document.getElementById('ld-ghost');
    // a data write: the band changes, the cards stay the same elements
    wsGo('archive'); await new Promise(r => setTimeout(r, 300));
    const c1 = document.querySelector('#hub-suites .ld-card'); try { _homeLive(); } catch (e) {}
    const same = document.querySelector('#hub-suites .ld-card') === c1;
    // Cells
    let cells = null;
    try {
      openCells('cryo'); await new Promise(r => setTimeout(r, 400));
      const tabs = [...document.querySelectorAll('#cells-tabs .cells-tab')]; const t0 = tabs[0];
      const other = tabs.find(b => b.dataset.appId !== 'cryo');
      if (other) { openCells(other.dataset.appId); await new Promise(r => setTimeout(r, 40));
        const fOld = document.getElementById('frame-cryo');
        cells = { kept: document.querySelector('#cells-tabs .cells-tab') === t0, oldShown: fOld && fOld.style.display !== 'none', fading: fOld && fOld.classList.contains('tab-out') };
        await new Promise(r => setTimeout(r, 400)); cells.oldHidden = fOld && fOld.style.display === 'none'; }
      backToHub({ plain: true });
    } catch (e) { cells = { err: e.message }; }
    return { ghost: !!g, op, arriving, gone, same, cells };
  });
  if (r.ghost) bad('S3', 'a copy of the old landing was laid over the new one: ' + JSON.stringify(r)); else ok();
  if (!r.arriving) bad('S3', 'the new landing did not arrive (no .ld-enter): ' + JSON.stringify(r)); else ok();
  if (!r.gone) bad('S3', 'the old landing copy was left on the page'); else ok();
  if (!r.same) bad('S3', 'a data write re-rendered the landing cards'); else ok();
  if (r.cells && (r.cells.err || !r.cells.kept || !r.cells.oldShown || !r.cells.fading || !r.cells.oldHidden)) bad('S3', 'Cells tab switch: ' + JSON.stringify(r.cells)); else ok();
}

if (run('S4')) {
  const r = await page.evaluate(async () => {
    window.__forcePreload = 1;
    isAdmin = false; try { _unlockedApps.clear(); } catch (e) {} _preloadDone = {}; _preloadApps();
    const vis = (window._preloadList || []).slice();
    isAdmin = true; _preloadDone = {}; _preloadApps(); const adm = (window._preloadList || []).slice();
    const t0 = performance.now();
    while (adm.some(id => !loaded[id]) && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 100));
    // Hit Finder and Tempo each open only with their own word (tryUnlock), never with the Data Analysis word or
    // any other per-app word, and the word draws the card on the visitor's grid: access without a card is no way in.
    // A suite is a group, so neither is listed as one.
    const own = ['hitfinder', 'tempo'];
    isAdmin = false; _unlockedApps.clear(); Object.keys(APP_UNLOCK_WORDS).filter(id => !own.includes(id)).forEach(id => tryUnlock(APP_UNLOCK_WORDS[id]));
    tryUnlock(SUITE_UNLOCK_WORDS.analysis.word);
    const adminLeak = own.filter(id => _isAppAccessible(id));
    const lone = Object.keys(SUITE_UNLOCK_WORDS).filter(k => SUITE_UNLOCK_WORDS[k].apps.length < 2);
    const ownBad = own.filter(id => {
      _unlockedApps.clear(); if (!APP_UNLOCK_WORDS[id] || !tryUnlock(APP_UNLOCK_WORDS[id])) return true;
      _renderVisitorGrid();
      const cards = own.filter(o => document.querySelector('#hub-suites .card[data-app-id="' + o + '"]'));
      return own.filter(o => _isAppAccessible(o)).join() !== id || cards.join() !== id;
    });
    // Every suite word opens exactly the apps its suite lists, each with its card on the visitor's grid, and no other app;
    // no word is another's start (the code box matches as you type), and no word is a per-app word.
    const suiteBad = Object.keys(SUITE_UNLOCK_WORDS).filter(k => {
      const su = SUITE_UNLOCK_WORDS[k]; _unlockedApps.clear(); if (!tryUnlock(su.word)) return true;
      _renderVisitorGrid();
      const open = PUBLIC_APPS.filter(id => _isAppAccessible(id)).sort().join(), want = su.apps.slice().sort().join();
      const cards = su.apps.filter(id => document.querySelector('#hub-suites .card[data-app-id="' + id + '"]')).sort().join();
      return open !== want || cards !== want;
    });
    const words = Object.values(APP_UNLOCK_WORDS).concat(Object.keys(SUITE_UNLOCK_WORDS).map(k => SUITE_UNLOCK_WORDS[k].word));
    const wordClash = words.filter((w, i) => words.some((x, j) => i !== j && x.indexOf(w) === 0));
    _unlockedApps.clear(); isAdmin = true;
    return { adminLeak, lone, ownBad, suiteBad, wordClash, vis, adm, loaded: adm.filter(id => loaded[id]), five: ['protocols', 'echo', 'hitfinder', 'lumina', 'tempo'].filter(id => loaded[id]), admOnly: Object.keys(ADMIN_ONLY_APPS) };
  });
  if (r.lone.length) bad('S4', 'a single app listed as a suite: ' + r.lone.join(', ')); else ok();
  if (r.suiteBad.length) bad('S4', 'a suite word does not open exactly its apps with their cards: ' + r.suiteBad.join(', ')); else ok();
  if (r.wordClash.length) bad('S4', 'a code word is the start of another (or repeated): ' + r.wordClash.join(', ')); else ok();
  if (r.adminLeak.length) bad('S4', 'a visitor with every public code can open ' + r.adminLeak.join(', ')); else ok();
  if (r.ownBad.length) bad('S4', 'its own code does not open it with its card, or opens the other one too: ' + r.ownBad.join(', ')); else ok();
  if (r.vis.some(id => r.admOnly.includes(id))) bad('S4', 'a visitor preloads an admin app: ' + r.vis.join(', ')); else ok();
  if (r.five.length !== 5) bad('S4', 'after the admin preload only these are loaded: ' + r.five.join(', ')); else ok();
  if (r.loaded.length !== r.adm.length) bad('S4', 'not every preloaded app finished loading: ' + r.loaded.join(', ') + ' of ' + r.adm.join(', ')); else ok();
}

if (run('S5')) {
  const r = await page.evaluate(async () => {
    isAdmin = true; try { backToHub({ plain: true }); } catch (e) {}
    const rest = () => new Promise(r => setTimeout(r, 450));   // backToHub finishes its exit after a moment; an app opened inside it is cleared
    await rest();
    // an old pin list left on the device is swept away at start-up, and opening apps never writes one again
    try { localStorage.setItem('hub_rail_apps', JSON.stringify({ pins: ['echo'], recent: ['pd'] })); _wsRestoreRail(); } catch (e) {}
    const lit = id => { try { openApp(id); } catch (e) {} return new Promise(res => setTimeout(() => { renderRail(); res((document.querySelector('#ws-rail .ws-item.on') || {}).dataset ? document.querySelector('#ws-rail .ws-item.on').dataset.ws : null); }, 150)); };
    const echoLit = await lit('echo'); try { backToHub({ plain: true }); } catch (e) {}
    await rest();
    const pdLit = await lit('pd'); try { backToHub({ plain: true }); } catch (e) {}
    await rest();
    renderRail();
    const items = [...document.querySelectorAll('#ws-rail .ws-item[data-ws]')].map(b => b.dataset.ws).filter(id => id !== undefined && !/^(cloud|fold)$/.test(id));
    const nav = WS_NAV.filter(n => !n.sep).map(n => n.id);
    const card = document.querySelector('#app-grid .card[data-app-id="echo"]');
    if (card) card.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 200, clientY: 200 }));
    await new Promise(r => setTimeout(r, 60));
    const menu = (document.querySelector('.ctx') || {}).textContent || ''; if (document.querySelector('.ctx')) document.querySelector('.ctx').remove();
    return { items: items.filter(id => nav.includes(id) || /^app:/.test(id)), nav, apps: document.querySelectorAll('#ws-rail .ws-app').length, stored: localStorage.getItem('hub_rail_apps'), echoLit, pdLit, pin: /Pin to the rail|Unpin from the rail/.test(menu), hasPinFn: typeof railPin };
  });
  if (r.apps || r.items.join() !== r.nav.join()) bad('S5', 'the rail carries more than the sections: ' + r.items.join(', ') + ' (want ' + r.nav.join(', ') + ')'); else ok();
  if (r.stored !== null && r.stored !== undefined) bad('S5', 'hub_rail_apps is still kept or rewritten: ' + r.stored); else ok();
  if (r.echoLit !== 'analysis' || r.pdLit !== 'more') bad('S5', 'an open app should light its landing: Echo lit ' + r.echoLit + ' (want analysis), Blueprint lit ' + r.pdLit + ' (want more)'); else ok();
  if (r.pin || r.hasPinFn !== 'undefined') bad('S5', 'pinning to the rail is still offered (railPin is ' + r.hasPinFn + ')'); else ok();
}

if (run('S6')) {
  const r = await page.evaluate(async () => {
    isAdmin = true; document.body.classList.add('ws'); renderRail();
    const rail = () => [...document.querySelectorAll('#ws-rail .ws-item[data-ws]')].map(b => b.dataset.ws);
    const lit = () => (document.querySelector('#ws-rail .ws-item.on') || {}).dataset ? document.querySelector('#ws-rail .ws-item.on').dataset.ws : null;
    const out = { order: rail(), nav: WS_NAV.filter(n => !n.sep).map(n => n.id), tabs: WS_TABS.slice(), icon: !!(WS_ICONS && WS_ICONS.experiments && /<svg/.test(WS_ICONS.experiments)) };
    wsGo('exps'); await new Promise(r => setTimeout(r, 400));
    out.afterExps = lit(); out.section = _wsSection;
    wsGo('planner'); await new Promise(r => setTimeout(r, 400));
    out.afterPlanner = lit();
    // Labbook says which workspace it is in (opening an experiment from Today moves it to Experiments)
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'lb:ws', ws: 'experiments' }, origin: location.origin }));
    await new Promise(r => setTimeout(r, 120)); out.afterTold = lit();
    try { backToHub({ plain: true }); } catch (e) {}
    return out;
  });
  const want = 'notebook,planner,experiments,meetings,designer,results,analysis,archive,cells,more';
  if (r.order.join() !== want || r.nav.join() !== want) bad('S6', 'the rail reads ' + r.order.join(', ') + ' (want ' + want + ')'); else ok();
  if (r.tabs.join() !== 'notebook,planner,experiments,analysis,archive,cells') bad('S6', 'the phone bar reads ' + r.tabs.join(', ')); else ok();
  if (!r.icon) bad('S6', 'Experiments has no rail icon'); else ok();
  if (r.afterExps !== 'experiments' || r.section !== 'experiments') bad('S6', 'the old Experiments link lit ' + r.afterExps + ' (section ' + r.section + '), expected Experiments'); else ok();
  if (r.afterPlanner !== 'planner') bad('S6', 'Planner lit ' + r.afterPlanner); else ok();
  if (r.afterTold !== 'experiments') bad('S6', 'Labbook said it is in Experiments and the rail lit ' + r.afterTold); else ok();
}

if (run('S11')) {
  const r = await page.evaluate(async () => {
    isAdmin = true; document.body.classList.add('ws'); renderRail();
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const lit = () => (document.querySelector('#ws-rail .ws-item.on') || {}).dataset ? document.querySelector('#ws-rail .ws-item.on').dataset.ws : null;
    const fw = () => (document.getElementById('frame-labbook') || {}).contentWindow;
    const it = document.querySelector('#ws-rail .ws-item[data-ws="meetings"]');
    const out = { item: !!it, icon: !!(it && it.querySelector('svg.ui-meetings path, svg.ui-meetings circle')), title: it ? it.title : '' };
    wsGo('meetings'); await wait(2500);
    const w = fw(); out.lit = lit(); out.node = w && w.SEL.node.kind; out.ws = w && w.lbWorkspace(); out.home = !!(w && w.document.querySelector('#pane-ed .mtg-home'));
    out.where = (document.getElementById('ws-where') || {}).textContent;
    out.col = w ? w.document.getElementById('pane-sec').textContent.trim() : null;
    wsGo('experiments'); await wait(900);
    out.expLit = lit(); out.expWs = w && w.lbWorkspace(); out.expMeet = w ? [...w.document.querySelectorAll('#pane-sec .sec-item')].some(x => /^Meetings/.test(x.textContent.trim())) : null;
    w.selectNode('journal'); await wait(300);
    w.mtgOpen('', null); await wait(500); out.told = lit();
    wsGo('planner'); await wait(600); wsGo('meetings'); await wait(900); out.back = lit() + ':' + (w && w.lbWorkspace());
    try { backToHub({ plain: true }); } catch (e) {}
    return out;
  });
  if (!r.item || !r.icon) bad('S11', 'Meetings has no rail entry or no icon: ' + JSON.stringify({ item: r.item, icon: r.icon })); else ok();
  if (!/4/.test(r.title)) bad('S11', 'its tooltip should carry its shortcut (4): ' + r.title); else ok();
  if (r.lit !== 'meetings' || r.node !== 'meetings' || r.ws !== 'meetings' || !r.home) bad('S11', 'a click on Meetings lit ' + r.lit + ' and Labbook is at ' + r.node + '/' + r.ws + ' (overview ' + r.home + ')'); else ok();
  if (r.where !== 'Meetings') bad('S11', 'the header says ' + JSON.stringify(r.where)); else ok();
  if (r.col) bad('S11', 'inside dHUB the Labbook column is the rail\'s job, yet it holds ' + JSON.stringify(r.col)); else ok();
  if (r.expLit !== 'experiments' || r.expWs !== 'experiments' || r.expMeet) bad('S11', 'Experiments after Meetings: lit ' + r.expLit + ', workspace ' + r.expWs + ', still lists a Meetings entry ' + r.expMeet); else ok();
  if (r.told !== 'meetings') bad('S11', 'Labbook moved itself into Meetings and the rail lit ' + r.told); else ok();
  if (r.back !== 'meetings:meetings') bad('S11', 'back to Meetings from the Planner: ' + r.back); else ok();
}

if (run('S8')) {
  // Its own contexts: the landing is decided by what the previous session saved (lb_last), so each starts from a different one.
  for (const saved of [null, { ws: 'planner', planner: { node: { kind: 'week' } } }, { ws: 'designer' }, { ws: 'experiments', experiments: { node: { kind: 'exps' } } }]) {
    const c8 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p8 = await c8.newPage();
    await p8.route(/^https?:/, r => r.abort());
    await p8.addInitScript(s => { localStorage.setItem('lb_tour_done', '1'); if (s) localStorage.setItem('lb_last', JSON.stringify(s)); }, saved);
    await p8.goto('file://' + SHELL, { waitUntil: 'load' });
    await p8.waitForTimeout(800);
    await p8.evaluate(() => { isAdmin = true; renderSuites(); });
    await p8.waitForTimeout(3500);
    const r = await p8.evaluate(() => { const w = (document.getElementById('frame-labbook') || {}).contentWindow; return { node: w && w.SEL && w.SEL.node && w.SEL.node.kind, page: w && w.SEL && w.SEL.page, rail: (document.querySelector('#ws-rail .ws-item.on') || { dataset: {} }).dataset.ws }; });
    if (r.node !== 'journal' || r.page || r.rail !== 'planner') bad('S8', 'dHUB opened on ' + JSON.stringify(r) + ' after ' + JSON.stringify(saved) + ' (want the Planner on Today)'); else ok();
    await c8.close();
  }
}

if (run('S7')) {
  const r = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const reset = async () => { try { backToHub({ plain: true }); } catch (e) {} await wait(450); sessionStorage.removeItem('hub_own_hash'); };
    const tryHash = async h => { await reset(); history.replaceState({}, '', location.pathname + '#' + h); _openFromHash(); await wait(400); return { app: currentApp, hash: location.hash }; };
    const out = {};
    _authResolved = true; isAdmin = false; _unlockedApps.clear();
    out.slugOk = APP_SLUG.echo && /^[0-9a-f]{12}$/.test(APP_SLUG.echo) && new Set(Object.values(APP_SLUG)).size === Object.keys(APP_SLUG).length;
    out.name = await tryHash('echo');
    out.slug = await tryHash(APP_SLUG.echo);
    out.urlInApp = out.slug.hash;
    _unlockedApps.add('echo');
    out.unlocked = await tryHash('echo');
    _unlockedApps.clear(); isAdmin = true;
    out.admin = await tryHash('echo');
    out.copy = _hashFor('echo');
    await reset();
    return out;
  });
  if (!r.slugOk) bad('S7', 'the public apps need distinct 12-hex slugs'); else ok();
  if (r.name.app === 'echo') bad('S7', '#echo opened Echo for a visitor who never typed the word'); else ok();
  if (r.name.hash) bad('S7', 'the refused #echo was left in the URL: ' + r.name.hash); else ok();
  if (r.slug.app !== 'echo') bad('S7', 'the slug link did not open Echo: ' + JSON.stringify(r.slug)); else ok();
  if (r.urlInApp !== '#' + r.copy || r.urlInApp === '#echo') bad('S7', 'inside Echo the URL reads ' + r.urlInApp + ', not its slug'); else ok();
  if (r.unlocked.app !== 'echo') bad('S7', '#echo did not open Echo for a visitor who typed its word'); else ok();
  if (r.admin.app !== 'echo') bad('S7', '#echo did not open Echo for the admin'); else ok();
}

if (run('S9')) {
  const r = await page.evaluate(async () => {
    isAdmin = true; document.body.classList.add('ws'); wsGo('planner'); await new Promise(r => setTimeout(r, 1200));
    const out = { ghosts: 0, longest: 0, dips: [] };
    const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } });
    const rule = n => { const k = css.find(x => x.selectorText === n); return k ? k.cssText : null; };
    out.cardIn = rule('.ld-enter > *'); out.tabIn = rule('.tab-in'); out.tabOut = rule('.tab-out');
    const lb = document.getElementById('frame-labbook').contentDocument;
    for (const id of ['experiments', 'planner', 'notebook', 'designer', 'experiments']) {
      wsGo(id);
      const t0 = performance.now();
      await new Promise(r => setTimeout(r, 30));
      if (lb.querySelector('.lb-ghost') || document.getElementById('ld-ghost')) out.ghosts++;
      const ed = lb.getElementById('pane-ed');
      const kid = ed && ed.firstElementChild, op = kid ? +getComputedStyle(kid).opacity : 1;
      if (op < 0.4) out.dips.push(id + ':' + op.toFixed(2));
      await new Promise(r => setTimeout(r, 260));
      const still = lb.querySelector('.pane-ed.screen-in, .tab-in');
      if (still) out.longest = Math.max(out.longest, performance.now() - t0);
    }
    return out;
  });
  if (r.ghosts) bad('S9', 'a section change laid a copy of the old screen over the new one'); else ok();
  if (r.dips.length) bad('S9', 'the new screen started nearly transparent (unreadable for the first frames): ' + r.dips.join(' ')); else ok();
  if (r.longest) bad('S9', 'a section animation was still running ' + Math.round(r.longest) + ' ms after the click'); else ok();
  if (!/var\(--dur-1\)/.test(r.cardIn || '')) bad('S9', 'landing cards animate with ' + r.cardIn + ', not one --dur-1'); else ok();
  if (!/var\(--dur-1\)/.test(r.tabIn || '')) bad('S9', 'a tab body animates with ' + r.tabIn + ', not one --dur-1'); else ok();
}

for (const e of errs) bad('page', e);
if (run('S10')) {
  // One context = one tab's sessionStorage: reload there, then open a second page (new tab) in the same
  // context — sessionStorage is per tab, so the new one must start on Planner.
  const c10 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p10 = await c10.newPage();
  await p10.route(/^https?:/, r => r.abort());
  // Boot the way an admin's page does: initHub draws the visitor view first, then auth resolves as admin.
  // (DOMContentLoaded is swallowed so the file:// "no Firebase" path cannot resolve auth as a visitor first.)
  const hold = () => { try { localStorage.setItem('lb_tour_done', '1'); } catch (e) {} window.addEventListener('DOMContentLoaded', e => e.stopPropagation(), true); };
  await p10.addInitScript(hold);
  const boot = async pg => { await pg.goto('file://' + SHELL, { waitUntil: 'load' }); await pg.waitForTimeout(500); await pg.evaluate(() => { initHub(); isAdmin = true; _authResolved = true; onAdminStateChanged(); }); await pg.waitForTimeout(2500); };
  await boot(p10);
  await p10.evaluate(async () => { wsGo('analysis'); await new Promise(r => setTimeout(r, 500)); openApp('echo'); await new Promise(r => setTimeout(r, 900)); });
  const before = await p10.evaluate(() => ({ app: currentApp, sec: _wsSection }));
  await p10.reload({ waitUntil: 'load' });
  await p10.waitForTimeout(500);
  await p10.evaluate(() => { initHub(); isAdmin = true; _authResolved = true; onAdminStateChanged(); });
  await p10.waitForTimeout(2500);
  const after = await p10.evaluate(() => ({ app: currentApp, sec: _wsSection, shown: !!document.getElementById('view-echo') && getComputedStyle(document.getElementById('view-echo')).display !== 'none' }));
  if (before.app !== 'echo' || before.sec !== 'analysis') bad('S10', 'setup: ' + JSON.stringify(before)); else ok();
  if (after.app !== 'echo' || after.sec !== 'analysis' || !after.shown) bad('S10', 'after a reload inside Echo the Hub is on ' + JSON.stringify(after) + ' (want Echo under Data Analysis)'); else ok();
  // leave Echo to a landing, reload: lands on that landing, no app
  await p10.evaluate(async () => { wsGo('archive'); await new Promise(r => setTimeout(r, 600)); });
  await p10.reload({ waitUntil: 'load' });
  await p10.waitForTimeout(500);
  await p10.evaluate(() => { initHub(); isAdmin = true; _authResolved = true; onAdminStateChanged(); });
  await p10.waitForTimeout(2500);
  const land = await p10.evaluate(() => ({ app: currentApp, sec: _wsSection }));
  if (land.app || land.sec !== 'archive') bad('S10', 'after leaving Echo for Archive and reloading the Hub is on ' + JSON.stringify(land)); else ok();
  // a new tab (own sessionStorage) starts on Planner
  const p11 = await c10.newPage();
  await p11.route(/^https?:/, r => r.abort());
  await boot(p11);
  const fresh = await p11.evaluate(() => ({ app: currentApp, sec: _wsSection }));
  if (fresh.sec !== 'planner') bad('S10', 'a new tab started on ' + JSON.stringify(fresh) + ' (want Planner)'); else ok();
  await c10.close();
}

await browser.close();
for (const f of findings) console.log(f);
console.log(`\n${passed} passed, ${findings.length} finding${findings.length === 1 ? '' : 's'}`);
process.exit(findings.length ? 1 : 0);
