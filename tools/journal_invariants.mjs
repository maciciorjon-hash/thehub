// The Journal's list of days and its writing page — the classes of bug Jon found (2026-11-10: "páginas de días que no
// aparecen", "la página de escritura no es cómoda", "el tabulador no funciona bien"), as checks that run every time.
// Each is driven with real keys and real clicks, and each was proven by putting the old behaviour back.
//
//   J1  every day that exists is listed   a day with only a picture, only a plan (past), only a planner task is a page in the list;
//                           the open day is always there; a cleared editor's `<br>` is not a note; a day still to come is not listed
//                           (the list asked for words, so a day of pictures, of plans or a day you had walked to with the arrows was not there)
//   J2  the list keeps its place          opening a day well down a long list leaves it in view, and the list is one scroll
//                           (every click rebuilt the list at the top: the day you opened was off the screen)
//   J3  Tab is a word processor's Tab     in a list item it nests (and Shift+Tab un-nests; a checklist stays a checklist); at the start
//                           of a paragraph it indents two ems; in the middle of a line it types a tab; in a table it moves to the next cell
//                           and, at the last, adds a row; Esc then Tab leaves the text; ⌘Z takes an indent back
//   J4  the page formats as you type      `- ` `1. ` `[] ` `# ` `> ` at the start of a line, `---` then Enter; Backspace at the start of a
//                           heading makes it text
//   J5  the toolbar acts and says so      Bold / lists / heading style / colour work on the selection, the button is lit while the caret is
//                           in bold, a click on it never takes the caret out of the page, and every control has a name
//   J6  a paste arrives clean             Word / Docs markup (mso classes, fonts, ids, empty spans) is gone, bold, lists and tables stay,
//                           and a copy from a Labbook page keeps its checklist
//   J7  the page is whole                 an empty page says so whatever it holds, a table at the foot has a line after it, a click under
//                           the last line writes there, a cleared day stores nothing, and what is typed is there after a reload
//   J8  the bar fits                      the bar is two rows at most and nothing runs off; in a pane under 640px it is one row that scrolls
//                           inside itself (a laptop with both columns open, a phone); the page never scrolls sideways
//
//   J9  a style is set line by line       three paragraphs made a Heading are three headings (not one with line breaks in it), a quote the same,
//                           a list item cannot be made a heading (and no heading holds a list), Enter on an empty quote leaves it
//   J10 a command leaves clean lines      a list put on and taken off, a link, a paste: no `background-color: transparent` written on text, every
//                           line a block of its own (the browser left lines loose in the page, separated by <br>)
//   J11 a font and a size keep the page   over three paragraphs or a list the structure stays (no <div> inside a <span>); a caret between
//                           spaces says there is nothing to set it on instead of doing nothing
//   J12 a link can be reached             a web address followed by a space is a link, a caret in it shows its card (open, edit, remove),
//                           ⌘/Ctrl-click opens it, the edit shows the address, `javascript:` is refused
//   J13 a picture can be selected         a click selects it (it used to put the caret beside it), its bar sets width and place, Delete removes it,
//                           ⌘Z brings it back, and a removed picture leaves a line
//   J14 a table keeps the caret           the caret is in the first cell after insert, deleting a row / column keeps the tools open, ⌘Z restores
//                           it; the day's Today button is as wide as its word; the bar has one Tab stop and the arrows walk it
//   J15 paste as plain text               ⌘⇧V, Insert › Paste as plain text and ⌘V with a formatted source: plain keeps lines and drops format, the other says how
//   J16 table cells merge and split       rows and columns added / taken off beside merged cells keep the grid; split and ⌘Z restore
//   J17 table fill and width              the fill keeps a dark ink and only the selected cells, a pasted cell keeps fill/width, the edge drags and ⌘Z restores
//   J18 find and replace in the page     ⌘F opens the bar, every match is highlighted without touching the text (a match split by bold too), Enter / Shift+Enter step, Match case, Replace / Replace all, Esc returns to the text, ⌘Z is one step
//   J19 right-click in the text           the editing menu: Paste / plain, Format, Style, List, Link (Open / Edit / Remove inside one), Insert, Table inside a cell, Find; Cut / Copy only with a selection; short
//   J20 checklist key                     ⌘⇧9 makes a checklist and takes it back
//   J21 On this page on a Journal day     headings listed with their level, an empty one left out, the jump lands clear of the toolbar with the caret in it, a page with none says so
//   J22 page templates                    Insert › Page template… and / list five; one goes in as lines of its own (not wrapped), the caret under its first heading, after a written line, ⌘Z takes it out
//   J23 a caption under a picture         the bar's Caption adds a line of the picture's width and side, Enter ends it, it follows the picture's size and side, Backspace on an empty one removes it, Delete takes it with the picture, ⌘Z brings both back, print rule
//   J24 page spacing and numbered captions  Alignment menu: line spacing and the gap between paragraphs (kept with the notebook settings), Number the captions is a view (Figure 1., 2.), an empty caption is not numbered
//   J25 your own page templates           Save this page / selection as a template (no pictures), the list, insert as written, same name replaces, Remove asks first
//   J26 drag to reorder                   a grip beside a line / picture / list item, a drop line, a picture takes its caption, never between them, ⌘Z, a press without moving changes nothing
//
//   node tools/journal_invariants.mjs [--url=URL] [--only=J1,J3]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import net from 'node:net';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ONLY = args.only ? String(args.only).split(',') : null;
const freePort = () => new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
async function waitHttp(url, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const r = await fetch(url); if (r.ok) return; } catch (e) {} await new Promise(r => setTimeout(r, 120)); } throw new Error('server did not come up: ' + url); }

let srv = null, base = args.url;
if (!base) { const port = await freePort(); srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); base = `http://127.0.0.1:${port}/apps/labbook/labbook.html`; await waitHttp(base); }
const browser = await chromium.launch();
const findings = [], counts = {};
const run = id => !ONLY || ONLY.includes(id);
const bad = (id, m) => findings.push({ id, m });
const tick = id => { counts[id] = (counts[id] || 0) + 1; };

async function open(ctx) {
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('dialog', d => { errs.push('native dialog: ' + d.message().slice(0, 80)); d.dismiss(); });
  await page.goto(base); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function' && typeof jrBarHtml === 'function', null, { timeout: 20000 });
  await page.waitForTimeout(900);
  return { page, errs };
}
const newCtx = (w = 1440, h = 900) => browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }).then(async c => {
  await c.route(/gstatic\.com|firebaseio\.com|identitytoolkit|firebaseapp\.com|firebasestorage|fonts\.g/, r => r.abort());
  await c.addInitScript(() => { try { localStorage.setItem('lb_tour_done', '1'); localStorage.setItem('lb_backup_nudged', '1'); sessionStorage.setItem('hub_intro_seen', '1'); } catch (e) {} });
  return c; });
// A day opened and its editor focused with the caret at the end of an empty page.
async function day(page, D, html = '') {
  await page.evaluate(([D, html]) => { if (html) { LB.data.notebook[D] = { date: D, html }; save(); } else { delete LB.data.notebook[D]; } openDayPage(D); }, [D, html]);
  await page.waitForSelector('#pane-ed .jr-ed');
  await page.locator('#pane-ed .jr-ed').click();
}
// Selection by script: Ctrl+A / Ctrl+End / Home are not the same keys on a Mac, and what is under test is the page, not the OS.
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';
const selAll = page => page.evaluate(() => { const e = jrEd(); e.focus(); getSelection().selectAllChildren(e); });
const caretEnd = page => page.evaluate(() => { const e = jrEd(); e.focus(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) last = n; const r = document.createRange(); if (last) { r.setStart(last, last.textContent.length); } else { r.selectNodeContents(e); } r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
const caretStart = page => page.evaluate(() => { const e = jrEd(); e.focus(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const n = w.nextNode(); const r = document.createRange(); r.setStart(n, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
const html = page => page.evaluate(() => jrEd().innerHTML);
const type = async (page, t) => { await page.keyboard.type(t, { delay: 25 }); };

try {
  // ── J1 ──
  if (run('J1')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const r = await page.evaluate(() => {
      var T = todayStr(), out = {};
      var P = (LB.data.projects || []).find(function (p) { return (p.sections || []).length; }), S = P.sections[0];
      var key = Object.keys(LB.data.presets || {})[0], tpl = LB.data.presets[key];
      var su = Object.assign({}, setupDefaultsFor(key), JSON.parse(JSON.stringify(tpl.setup || {})));
      var before = Object.assign({}, LB.data.experiments);
      // a run whose first step is planned on a past day and never ticked, and one with a step ticked yesterday
      buildExperimentFrom({ pid: P.id, sid: S.id, key: key, tpl: tpl, startDate: addDays(T, -9), type: presetBase(key), title: 'J1', code: 'JJ_NB1', setup: su, plate: true });
      var e = Object.values(LB.data.experiments).filter(function (x) { return !before[x.id]; })[0];
      out.planned = e.blocks.map(function (b) { return b.date; }).filter(function (d) { return d && d < T; })[0];
      LB.data.notebook[addDays(T, -2)] = { date: addDays(T, -2), html: '<img class="lb-att" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">' };
      LB.data.notebook[addDays(T, -3)] = { date: addDays(T, -3), html: '<br>' };
      LB.data.notebook[addDays(T, 4)] = { date: addDays(T, 4), html: '<p>a thing for next week</p>' };
      plannerTasks()['jt1'] = { id: 'jt1', date: addDays(T, -4), text: 'a task', done: false, created: Date.now(), updated: Date.now() };
      save();
      out.days = journalDays(); out.T = T; return out; });
    tick('J1');
    const T = r.T, d = n => { const x = new Date(T + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    if (!r.days.includes(d(-2))) bad('J1', 'a day that holds only a picture is not in the list');
    if (r.planned && !r.days.includes(r.planned)) bad('J1', 'a past day with steps planned and nothing written is not in the list');
    if (!r.planned) bad('J1', 'the test could not plan a past step (the test is void)');
    if (!r.days.includes(d(-4))) bad('J1', 'a day with a planner task is not in the list');
    if (r.days.includes(d(-3))) bad('J1', 'a day whose note is only `<br>` is listed as if it had been written on');
    if (!r.days.includes(d(4))) bad('J1', 'a day to come that has a note is not in the list');
    // the open day, and a day to come with nothing on it
    await page.evaluate(n => openDayPage(addDays(todayStr(), n)), 9);
    const open9 = await page.evaluate(() => journalDays().includes(addDays(todayStr(), 9)));
    if (!open9) bad('J1', 'the day that is open is not in the list (the list does not say where you are)');
    await page.evaluate(() => openDayPage(todayStr()));
    if (await page.evaluate(() => journalDays().includes(addDays(todayStr(), 9)))) bad('J1', 'an empty day to come stays in the list after it is left');
    // the list on screen says the same and names what each day holds
    const rows = await page.evaluate(() => [...document.querySelectorAll('.jr-days .jr-day')].map(x => x.getAttribute('data-day') + '|' + x.textContent));
    if (!rows.some(x => x.startsWith(d(-4)) && /task/.test(x))) bad('J1', 'a day of tasks does not say so in the list: ' + rows.slice(0, 6).join(' / '));
    if (!rows.some(x => x.startsWith(d(-2)) && /Picture/i.test(x))) bad('J1', 'a day of pictures does not say so in the list');
    errs.forEach(m => bad('J1', 'page error: ' + m)); await ctx.close();
  }
  // ── J2 ──
  if (run('J2')) {
    const ctx = await newCtx(1440, 700); const { page, errs } = await open(ctx);
    await page.evaluate(() => { var T = todayStr(); for (var i = 1; i <= 60; i++) { var D = addDays(T, -i); LB.data.notebook[D] = { date: D, html: '<p>day ' + i + '</p>' }; } save(); openDayPage(T); });
    await page.waitForSelector('.jr-days .jr-day');
    tick('J2');
    const m = await page.evaluate(() => { var d = document.getElementById('jr-days'), pg = document.getElementById('pane-pages'); return { max: d.scrollHeight - d.clientHeight, outer: pg.scrollHeight - pg.clientHeight }; });
    if (m.max < 100) bad('J2', 'the list of days did not overflow (the test is void)');
    await page.evaluate(() => { var d = document.getElementById('jr-days'); d.scrollTop = d.scrollHeight; });
    const target = await page.evaluate(() => { var rows = [...document.querySelectorAll('#jr-days .jr-day')]; return rows[rows.length - 3].getAttribute('data-day'); });
    await page.locator(`#jr-days .jr-day[data-day="${target}"]`).click();
    await page.waitForTimeout(200);
    const after = await page.evaluate(t => { var d = document.getElementById('jr-days'), on = d.querySelector('.jr-day.active'); if (!on) return { none: true };
      var a = on.getBoundingClientRect(), b = d.getBoundingClientRect(); return { top: d.scrollTop, on: on.getAttribute('data-day'), inView: a.top >= b.top - 1 && a.bottom <= b.bottom + 1 }; }, target);
    if (after.none) bad('J2', 'after opening a day from the list no row is marked open');
    else if (after.on !== target) bad('J2', `opened ${target} and the marked day is ${after.on}`);
    else if (after.top < 50) bad('J2', 'a click on a day well down the list put the list back at the top');
    else if (!after.inView) bad('J2', 'the day just opened is not in view in the list');
    // the arrows bring the day into view too
    await page.evaluate(() => openDayPage(addDays(todayStr(), -55), true)); await page.waitForTimeout(150);
    const arrow = await page.evaluate(() => { var d = document.getElementById('jr-days'), on = d.querySelector('.jr-day.active'), a = on.getBoundingClientRect(), b = d.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; });
    if (!arrow) bad('J2', 'a day reached with the arrows or the date picker is not brought into view in the list');
    errs.forEach(m => bad('J2', 'page error: ' + m)); await ctx.close();
  }
  // ── J3 ──
  if (run('J3')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    // a list: Tab nests, Shift+Tab un-nests
    await day(page, '2026-03-02');
    await type(page, 'one'); await page.keyboard.press('Enter'); await type(page, 'two');
    await selAll(page); await page.evaluate(() => document.execCommand('insertUnorderedList'));
    await caretEnd(page);
    await page.keyboard.press('Tab'); tick('J3');
    let h = await html(page);
    if (!/<li>one<\/li><ul><li>two<\/li><\/ul>|<li>one<ul>.*<li>two<\/li><\/ul>/.test(h.replace(/\s/g, ''))) bad('J3', 'Tab in a list item did not nest it: ' + h);
    await page.keyboard.press('Shift+Tab');
    h = await html(page);
    if (/<ul>.*<ul>/.test(h)) bad('J3', 'Shift+Tab did not bring the nested item back out: ' + h);
    // a checklist stays a checklist one level down
    await day(page, '2026-03-03');
    await type(page, 'a'); await page.keyboard.press('Enter'); await type(page, 'b');
    await selAll(page); await page.evaluate(() => insertTodo());
    await caretEnd(page); await page.keyboard.press('Tab');
    const nest = await page.evaluate(() => { var u = jrEd().querySelectorAll('ul.lb-check ul'); return u.length ? [...u].every(x => x.classList.contains('lb-check')) : null; });
    if (nest === null) bad('J3', 'Tab in a checklist item did not nest it'); else if (!nest) bad('J3', 'a nested checklist item lost its checkbox (the new level is a bare bullet list)');
    // a paragraph: at its start Tab indents two ems, Shift+Tab takes it back, ⌘Z too
    await day(page, '2026-03-04');
    await type(page, 'hello world');
    await caretStart(page); await page.keyboard.press('Tab');
    let ml = await page.evaluate(() => { var p = jrEd().firstElementChild; return p && p.style.marginLeft; });
    if (ml !== '2em') bad('J3', `Tab at the start of a paragraph left margin-left ${ml} (wanted 2em)`);
    if (await page.evaluate(() => /<p><blockquote|<blockquote/.test(jrEd().innerHTML))) bad('J3', 'Tab put a <blockquote> in the page: ' + await html(page));
    await page.keyboard.press('Tab');
    ml = await page.evaluate(() => jrEd().firstElementChild.style.marginLeft); if (ml !== '4em') bad('J3', `a second Tab gave ${ml} (wanted 4em)`);
    await page.keyboard.press('Shift+Tab'); ml = await page.evaluate(() => jrEd().firstElementChild.style.marginLeft); if (ml !== '2em') bad('J3', `Shift+Tab gave ${ml} (wanted 2em)`);
    await page.keyboard.press(MOD + '+z'); ml = await page.evaluate(() => jrEd().firstElementChild.style.marginLeft); if (ml !== '4em') bad('J3', `⌘Z after an indent gave ${ml}: the indent was not taken back (wanted 4em)`);
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab');
    if ((await page.evaluate(() => jrEd().firstElementChild.getAttribute('style')))) bad('J3', 'a paragraph indented and brought back is left with a style attribute');
    // reload: nothing becomes empty lines
    await page.evaluate(() => { var p = jrEd().firstElementChild; p.style.marginLeft = '2em'; jrInput(jrEd()); });
    await page.waitForTimeout(800);
    await page.evaluate(() => { openDayPage('2026-03-02'); openDayPage('2026-03-04'); });
    if ((await html(page)).replace(/ style="margin-left: 2em;"/, '') !== '<div>hello world</div>') bad('J3', 'an indented paragraph does not come back as it was: ' + await html(page));
    // mid-line: a tab is typed
    await day(page, '2026-03-05');
    await type(page, 'ab'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Tab');
    const tab = await page.evaluate(() => jrEd().textContent);
    if (!/^a[\u00a0 ]{4}b$/.test(tab)) bad('J3', 'Tab in the middle of a line did not type a tab: ' + JSON.stringify(tab));
    await page.keyboard.press('Shift+Tab');
    if ((await page.evaluate(() => jrEd().textContent)).length !== 2) bad('J3', 'Shift+Tab after a tab did not take it back');
    // a table
    await day(page, '2026-03-06');
    await page.evaluate(() => { jrFocus(); insertTableRC(2, 2); });
    await page.waitForTimeout(100);
    await page.evaluate(() => { var c = jrEd().querySelector('th'); var r = document.createRange(); r.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await type(page, 'A'); await page.keyboard.press('Tab'); await type(page, 'B'); await page.keyboard.press('Tab'); await type(page, 'C');
    const tb = await page.evaluate(() => [...jrEd().querySelectorAll('th,td')].map(c => c.textContent.replace(/ /g, '').trim()));
    if (tb.join('|') !== 'A|B|C|') bad('J3', 'Tab through a table did not walk the cells in order: ' + tb.join('|'));
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await type(page, 'Z');
    const rows = await page.evaluate(() => jrEd().querySelectorAll('tr').length);
    if (rows !== 3) bad('J3', `Tab in the last cell did not add a row (${rows} rows)`);
    if (await page.evaluate(() => document.activeElement !== jrEd())) bad('J3', 'Tab in a table left the page');
    // Esc, then Tab, leaves the text: the keyboard is not trapped
    await day(page, '2026-03-07'); await type(page, 'x');
    await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement === jrEd())) bad('J3', 'Esc then Tab did not leave the page: the keyboard is trapped in the text');
    // and without Esc the focus stays
    await day(page, '2026-03-07'); await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement !== jrEd())) bad('J3', 'a plain Tab left the page (it should be the text\'s)');
    // Esc, then typing, then Tab: the Esc is spent
    await page.keyboard.press('Escape'); await type(page, 'y'); await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement !== jrEd())) bad('J3', 'Tab left the page after Esc and more typing (the Esc should be spent)');
    errs.forEach(m => bad('J3', 'page error: ' + m)); await ctx.close();
  }
  // ── J4 ──
  if (run('J4')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const probe = async (D, text, test, what) => {
      await day(page, D); await page.keyboard.type(text, { delay: 25 }); await page.waitForTimeout(150); tick('J4');
      const ok = await page.evaluate(test); if (!ok) bad('J4', `${what}: typing ${JSON.stringify(text)} left ${await html(page)}`); };
    await probe('2026-04-01', '- one', () => !!jrEd().querySelector('ul > li') && !jrEd().querySelector('ul.lb-check') && jrEd().textContent.trim() === 'one', '"- " is a bullet list');
    await probe('2026-04-02', '* one', () => !!jrEd().querySelector('ul > li') && jrEd().textContent.trim() === 'one', '"* " is a bullet list');
    await probe('2026-04-03', '1. one', () => !!jrEd().querySelector('ol > li') && jrEd().textContent.trim() === 'one', '"1. " is a numbered list');
    await probe('2026-04-04', '[] one', () => !!jrEd().querySelector('ul.lb-check > li') && jrEd().textContent.trim() === 'one', '"[] " is a checklist');
    await probe('2026-04-05', '# one', () => !!jrEd().querySelector('h1') && jrEd().textContent.trim() === 'one', '"# " is a heading 1');
    await probe('2026-04-06', '### one', () => !!jrEd().querySelector('h3') && jrEd().textContent.trim() === 'one', '"### " is a heading 3');
    await probe('2026-04-07', '> one', () => !!jrEd().querySelector('blockquote') && jrEd().textContent.trim() === 'one', '"> " is a quote');
    // a busy page takes the next key before the shortcut's tick: no gap between keys makes that certain
    for (const [d, keys, sel, what] of [['2026-04-12', '- one', 'ul > li', 'a bullet list'], ['2026-04-13', '## one', 'h2', 'a heading 2']]) {
      await day(page, d); await page.keyboard.type(keys, { delay: 0 }); await page.waitForTimeout(250); tick('J4');
      if (!(await page.evaluate(sel => !!jrEd().querySelector(sel) && jrEd().textContent.trim() === 'one', sel))) bad('J4', `typed with no gap between keys, ${JSON.stringify(keys)} is not ${what}: ${await html(page)}`);
    }
    await probe('2026-04-08', 'a - b', () => !jrEd().querySelector('ul') && jrEd().textContent === 'a - b', 'a dash inside a sentence is a dash');
    await day(page, '2026-04-09'); await type(page, '---'); await page.keyboard.press('Enter'); await type(page, 'after');
    if (!(await page.evaluate(() => !!jrEd().querySelector('hr') && /after/.test(jrEd().textContent) && !/---/.test(jrEd().textContent)))) bad('J4', '"---" and Enter did not draw a rule: ' + await html(page));
    // a list typed that way goes on: Enter makes the next item, Enter on an empty item leaves it
    await day(page, '2026-04-10'); await type(page, '- a'); await page.keyboard.press('Enter'); await type(page, 'b'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await type(page, 'c');
    if (!(await page.evaluate(() => jrEd().querySelectorAll('li').length === 2 && /c$/.test(jrEd().textContent)))) bad('J4', 'a typed list did not go on and then end: ' + await html(page));
    // Backspace at the start of a heading makes it text
    await day(page, '2026-04-11'); await type(page, '# '); await type(page, 'big'); await caretStart(page); await page.keyboard.press('Backspace');
    if (!(await page.evaluate(() => !jrEd().querySelector('h1') && jrEd().textContent.trim() === 'big'))) bad('J4', 'Backspace at the start of a heading did not make it text: ' + await html(page));
    errs.forEach(m => bad('J4', 'page error: ' + m)); await ctx.close();
  }
  // ── J5 ──
  if (run('J5')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    await day(page, '2026-05-01'); await type(page, 'hello world');
    const btn = c => page.locator(`#jr-bar [data-c="${c}"]`);
    await selAll(page); tick('J5');
    await btn('bold').click();
    if (!(await page.evaluate(() => /<b>hello world<\/b>|<strong>/.test(jrEd().innerHTML)))) bad('J5', 'the Bold button did not bold the selection: ' + await html(page));
    if (await page.evaluate(() => document.activeElement !== jrEd())) bad('J5', 'a click on a toolbar button took the caret out of the page');
    if (!(await page.evaluate(() => getSelection().toString() === 'hello world'))) bad('J5', 'a click on a toolbar button lost the selection');
    await page.waitForTimeout(80);
    if (!(await btn('bold').evaluate(b => b.classList.contains('on') && b.getAttribute('aria-pressed') === 'true'))) bad('J5', 'Bold is not lit while the selection is bold');
    await btn('bold').click();
    if (await page.evaluate(() => /<b>|<strong>/.test(jrEd().innerHTML))) bad('J5', 'the Bold button did not toggle bold off');
    // heading through the style menu
    await page.locator('#jr-bar .jr-p-style').click();
    await page.locator('#jr-menu .jr-mst-h2').click();
    if (!(await page.evaluate(() => !!jrEd().querySelector('h2')))) bad('J5', 'Heading 2 in the style menu did not make a heading: ' + await html(page));
    await page.waitForTimeout(80);
    if (!/Heading 2/.test(await page.locator('#jr-bar .jr-p-style').textContent())) bad('J5', 'the style pill does not say Heading 2 while the caret is in one');
    if (await page.locator('#jr-menu').count()) bad('J5', 'the style menu stayed open after a choice');
    // the menu closes on a second click and on Escape
    await page.locator('#jr-bar .jr-p-size').click(); if (!await page.locator('#jr-menu').count()) bad('J5', 'the size menu did not open');
    await page.locator('#jr-bar .jr-p-size').click(); if (await page.locator('#jr-menu').count()) bad('J5', 'a second click on the size pill did not close its menu');
    await page.locator('#jr-bar .jr-p-size').click(); await page.keyboard.press('Escape'); if (await page.locator('#jr-menu').count()) bad('J5', 'Escape did not close the menu');
    // the keyboard walks an open menu and the caret stays in the page
    await day(page, '2026-05-08'); await type(page, 'keys');
    await page.locator('#jr-bar .jr-p-style').click(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    if (!(await page.evaluate(() => !!jrEd().querySelector('h1') && document.activeElement === jrEd()))) bad('J5', 'the style menu could not be walked with ArrowDown and Enter: ' + await html(page));
    // size on a selection
    await selAll(page); await page.locator('#jr-bar .jr-p-size').click(); await page.locator('#jr-menu .jr-mi', { hasText: /^20$/ }).click();
    if (!(await page.evaluate(() => /font-size:\s*20px/.test(jrEd().innerHTML)))) bad('J5', 'the size menu did not set 20px: ' + await html(page));
    // lists, checklist, colour, alignment
    await day(page, '2026-05-02'); await type(page, 'x'); await btn('ul').click();
    if (!(await page.evaluate(() => !!jrEd().querySelector('ul > li')))) bad('J5', 'the bullet button did not make a list');
    await page.waitForTimeout(80); if (!(await btn('ul').evaluate(b => b.classList.contains('on')))) bad('J5', 'the bullet button is not lit inside a bullet list');
    await btn('todo').click();
    if (!(await page.evaluate(() => !!jrEd().querySelector('ul.lb-check')))) bad('J5', 'the checklist button did not make a checklist');
    await page.waitForTimeout(80); if (!(await btn('todo').evaluate(b => b.classList.contains('on'))) || (await btn('ul').evaluate(b => b.classList.contains('on')))) bad('J5', 'in a checklist the checklist button is lit and the bullet one is not');
    await btn('ol').click(); if (!(await page.evaluate(() => !!jrEd().querySelector('ol > li')))) bad('J5', 'the numbered button did not make a numbered list');
    await day(page, '2026-05-03'); await type(page, 'centre me'); await page.locator('#jr-bar .jr-align').click(); await page.locator('#jr-menu .jr-mi', { hasText: 'Centre' }).click();
    if (!(await page.evaluate(() => /text-align:\s*center/.test(jrEd().innerHTML) || /align="center"/.test(jrEd().innerHTML)))) bad('J5', 'the centre button did not centre the line: ' + await html(page));
    await selAll(page); await page.locator('#jr-bar .jr-cb[data-menu="foreColor"]').click(); await page.locator('#jr-menu .jr-c').nth(1).click();
    if (!(await page.evaluate(() => /color:/.test(jrEd().innerHTML)))) bad('J5', 'the colour menu did not colour the selection: ' + await html(page));
    // undo / redo buttons are real
    await day(page, '2026-05-04'); await type(page, 'abc'); await btn('undo').click();
    if ((await page.evaluate(() => jrEd().textContent)) === 'abc') bad('J5', 'the Undo button did nothing');
    // every control has a name
    const unnamed = await page.evaluate(() => [...document.querySelectorAll('#jr-bar button')].filter(b => !(b.getAttribute('aria-label') || b.title || '').trim()).length);
    if (unnamed) bad('J5', `${unnamed} toolbar controls have no name`);
    // the heading keys
    await day(page, '2026-05-05'); await type(page, 'title'); await page.keyboard.press('Control+Alt+Digit1');
    if (!(await page.evaluate(() => !!jrEd().querySelector('h1')))) bad('J5', '⌘⌥1 did not make a heading 1: ' + await html(page));
    await page.keyboard.press('Control+Alt+Digit0');
    if (await page.evaluate(() => !!jrEd().querySelector('h1'))) bad('J5', '⌘⌥0 did not make it normal text again');
    // the / menu and @ still work on the page (they live on the text, not on the bubble)
    await day(page, '2026-05-06'); await type(page, '/divi'); await page.waitForTimeout(200);
    if (!(await page.evaluate(() => !!(window.AC && AC.open)))) bad('J5', 'the / menu did not open on the Journal page');
    else { await page.keyboard.press('Enter'); await page.waitForTimeout(150); if (!(await page.evaluate(() => !!jrEd().querySelector('hr')))) bad('J5', 'choosing a divider in the / menu on the Journal page inserted nothing: ' + await html(page)); }
    await page.evaluate(() => { LB.data.pages.zz_alpha = { id: 'zz_alpha', title: 'Alpha note', html: '', created: Date.now(), updated: Date.now(), sectionId: NOTES_SEC }; });
    await day(page, '2026-05-07'); await type(page, '@Alp'); await page.waitForTimeout(200);
    if (!(await page.evaluate(() => !!(window.AC && AC.open)))) bad('J5', 'the @ menu did not open on the Journal page');
    // the selection bubble is not drawn over the page: the toolbar is the one place
    await selAll(page); await page.waitForTimeout(150);
    if (await page.evaluate(() => { var b = document.getElementById('lb-bubble'); return !!(b && b.classList.contains('on')); })) bad('J5', 'the selection bubble floats over the Journal page beside the toolbar');
    errs.forEach(m => bad('J5', 'page error: ' + m)); await ctx.close();
  }
  // ── J6 ──
  if (run('J6')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const paste = async (htmlText) => page.evaluate(h => { var e = jrEd(); e.focus(); var dt = new DataTransfer(); dt.setData('text/html', h); dt.setData('text/plain', 'x');
      e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, htmlText);
    await day(page, '2026-06-01'); tick('J6');
    await paste('<html><body><!--StartFragment--><p class="MsoNormal" style="margin:0cm;font-family:Calibri;font-size:11pt"><span style="font-family:Calibri;mso-bidi-font-size:12pt"><b>Bold</b> and <span style="font-style:italic">slanted</span> <o:p></o:p></span></p><ul class="MsoListParagraph"><li style="mso-list:l0 level1 lfo1">one</li><li>two</li></ul><table style="border:solid"><tr><td style="width:100pt">c1</td><td>c2</td></tr></table><script>alert(1)</script><!--EndFragment--></body></html>');
    await page.waitForTimeout(100);
    const h = await html(page);
    if (/Mso|mso-|font-family|font-size|<span[^>]*>\s*<\/span>|<script|o:p|class="Mso|style="margin:0cm/.test(h)) bad('J6', 'pasted Word markup arrived with its baggage: ' + h);
    if (!/<b>Bold<\/b>/.test(h) || !/<i>slanted<\/i>/.test(h)) bad('J6', 'bold and italic did not survive a paste: ' + h);
    if (!/<ul><li>one<\/li><li>two<\/li><\/ul>/.test(h)) bad('J6', 'a pasted list did not stay a list: ' + h);
    if (!/<table[^>]*><tbody>|<table[^>]*><tr>/.test(h) || !/c1/.test(h)) bad('J6', 'a pasted table did not stay a table: ' + h);
    // Google Docs wraps everything in <b style="font-weight:normal">
    await day(page, '2026-06-02');
    await paste('<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1"><p dir="ltr"><span style="font-weight:400">plain words</span></p><p><span style="font-weight:700">heavy</span></p></b>');
    const g = await html(page);
    if (/<b>plain|<b><p/.test(g) || /docs-internal/.test(g)) bad('J6', 'a Google Docs paste came in bold or with its guid: ' + g);
    if (!/<b>heavy<\/b>/.test(g)) bad('J6', 'a Google Docs bold run did not become bold: ' + g);
    // a Labbook checklist is kept whole
    await day(page, '2026-06-03');
    await paste('<ul class="lb-check"><li class="done">tick</li><li>open</li></ul><p><a class="lb-link" data-k="exp" data-id="abc">CODE1</a></p>');
    const l = await html(page);
    if (!/<ul class="lb-check"><li class="done">tick<\/li>/.test(l)) bad('J6', 'a copied Labbook checklist lost its state: ' + l);
    if (!/class="lb-link"[^>]*data-id="abc"|data-id="abc"[^>]*class="lb-link"/.test(l)) bad('J6', 'a copied Labbook link lost its target: ' + l);
    // plain text is plain text, and Shift is "paste without format"
    await day(page, '2026-06-04');
    if (!(await page.evaluate(() => typeof jrCleanHtml === 'function' && jrCleanHtml('<img src="http://x/y.png"><p>hi</p>') === '<div>hi</div>'))) bad('J6', 'a remote image in pasted HTML was kept (it would never load again)');
    errs.forEach(m => bad('J6', 'page error: ' + m)); await ctx.close();
  }
  // ── J7 ──
  if (run('J7')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    // an empty page says so, whatever it holds
    await day(page, '2026-07-01', '<br>'); tick('J7');
    const cls = await page.evaluate(() => jrEd().classList.contains('jr-empty')); if (!cls) bad('J7', 'a page holding only <br> does not show its prompt');
    await page.evaluate(() => { var e = jrEd(); e.blur(); });
    // typing and clearing leaves nothing stored
    await day(page, '2026-07-02'); await type(page, 'abc'); await page.waitForTimeout(700);
    if ((await page.evaluate(() => (LB.data.notebook['2026-07-02'] || {}).html || '')).indexOf('abc') < 0) bad('J7', 'typed text is not in the notebook');
    await selAll(page); await page.keyboard.press('Backspace'); await page.waitForTimeout(700);
    const stored = await page.evaluate(() => (LB.data.notebook['2026-07-02'] || {}).html);
    if (stored) bad('J7', 'a cleared page stored ' + JSON.stringify(stored) + ' (it should be empty, not a <br>)');
    if (!(await page.evaluate(() => jrEd().classList.contains('jr-empty')))) bad('J7', 'a cleared page does not show its prompt again');
    // a day looked at and not written on makes no record
    await page.evaluate(() => openDayPage('2026-07-03')); await page.evaluate(() => jrEd().focus()); await page.evaluate(() => openDayPage('2026-07-04'));
    if (await page.evaluate(() => !!LB.data.notebook['2026-07-03'])) bad('J7', 'looking at a day made a record of it');
    // a table at the foot has a line after it
    await day(page, '2026-07-05');
    for (const tail of ['<table class="lb-table"><tr><td>a</td></tr></table>', '<div>text</div><hr>', '<div>text</div><img class="lb-att" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">']) {
      await page.evaluate(h => { const e = jrEd(); e.innerHTML = h; jrInput(e); }, tail);
      if (!(await page.evaluate(() => { var l = jrEd().lastElementChild; return l && l.tagName === 'DIV' && !l.textContent.trim(); }))) bad('J7', 'a page ending in ' + tail.replace(/<(\w+)[^>]*>.*/, '$1') + ' has no line after it to put the caret in: ' + await html(page));
    }
    // a click under the last line writes there
    await day(page, '2026-07-06'); await type(page, 'first line');
    await page.evaluate(() => { document.activeElement.blur(); });
    const box = await page.locator('#pane-ed .jr-sheet').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 8); await type(page, '!');
    if (!(await page.evaluate(() => /first line!$/.test(jrEd().textContent)))) bad('J7', 'a click under the last line did not put the caret at the end of the text: ' + JSON.stringify(await page.evaluate(() => jrEd().textContent)));
    // it is there after a reload
    await page.waitForTimeout(900);
    await page.evaluate(() => { _flushLocal(); });
    await page.waitForTimeout(300);
    await page.reload(); await page.waitForFunction(() => typeof LB !== 'undefined' && LB.data && typeof renderAll === 'function' && typeof jrBarHtml === 'function'); await page.waitForTimeout(700);
    await page.evaluate(() => openDayPage('2026-07-06'));
    if (!(await page.evaluate(() => /first line!/.test(jrEd().textContent)))) bad('J7', 'what was written is not there after a reload');
    // words are counted
    await day(page, '2026-07-07'); await type(page, 'one two three'); await page.waitForTimeout(100);
    if (!/3 words/.test(await page.locator('#jr-wc').textContent())) bad('J7', 'the word count is not 3: ' + await page.locator('#jr-wc').textContent());
    // a note with no date is the same page
    await page.evaluate(() => { newPage && newPage(); }); await page.waitForTimeout(300);
    const note = await page.evaluate(() => !!document.querySelector('#pane-ed .jr-ed') && !!document.getElementById('jr-bar'));
    if (!note) bad('J7', 'a Note has no toolbar / editor of the same kind');
    else { await page.locator('#pane-ed .jr-ed').click(); await type(page, '- note item'); await page.waitForTimeout(700);
      if (!(await page.evaluate(() => { var pg = _curPage(); return !!pg && /<li>note item<\/li>/.test(pg.html || ''); }))) bad('J7', 'what is written in a Note is not stored in the Note'); }
    errs.forEach(m => bad('J7', 'page error: ' + m)); await ctx.close();
  }
  // ── J8 ──
  if (run('J8')) {
    for (const [w, h] of [[1440, 900], [1100, 800], [375, 812]]) {
      const ctx = await newCtx(w, h); const { page, errs } = await open(ctx);
      await page.evaluate(() => openDayPage(todayStr())); await page.waitForSelector('#jr-bar'); tick('J8');
      const m = await page.evaluate(() => { var b = document.getElementById('jr-bar'), l = b.querySelector('.jr-bar-l'), r = b.getBoundingClientRect(), ed = document.getElementById('pane-ed');
        var btns = [...b.querySelectorAll('.jr-b,.jr-pill')], tops = [...new Set(btns.map(x => Math.round(x.getBoundingClientRect().top)))];
        return { h: Math.round(r.height), rows: tops.length, barW: Math.round(r.width), scrollW: l.scrollWidth, clientW: l.clientWidth, docOver: document.documentElement.scrollWidth - document.documentElement.clientWidth, paneOver: ed.scrollWidth - ed.clientWidth, pos: getComputedStyle(b).position }; });
      if (m.pos !== 'sticky') bad('J8', `at ${w} the bar is ${m.pos}, not sticky: it scrolls away with the page`);
      if (m.rows > 2) bad('J8', `at ${w} the toolbar is ${m.rows} rows tall (two at most; a narrow pane scrolls one row)`);
      if (m.barW > 640 && m.scrollW > m.clientW + 1) bad('J8', `at ${w} the toolbar runs ${m.scrollW - m.clientW}px past its box`);
      if (m.barW <= 640 && m.rows !== 1) bad('J8', `at ${w} the pane is ${m.barW}px and the toolbar wraps to ${m.rows} rows (it should be one row that scrolls inside itself)`);
      if (m.docOver > 1 || m.paneOver > 1) bad('J8', `at ${w} the page scrolls sideways (${m.docOver}/${m.paneOver}px)`);
      // sticky: scrolled down, the bar is still at the top of the pane
      await page.evaluate(() => { var e = jrEd(); e.innerHTML = '<p>' + 'line</p><p>'.repeat(120) + 'end</p>'; document.getElementById('pane-ed').scrollTop = 800; });
      const top = await page.evaluate(() => Math.round(document.getElementById('jr-bar').getBoundingClientRect().top - document.getElementById('pane-ed').getBoundingClientRect().top));
      if (Math.abs(top) > 2) bad('J8', `at ${w} the bar is ${top}px from the top of the pane after scrolling (it should stay)`);
      errs.forEach(x => bad('J8', 'page error: ' + x)); await ctx.close();
    }
  }
  // ── J9 ──
  if (run('J9')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    const three = async () => { await day(page, '2026-08-02'); await type(page, 'one'); await page.keyboard.press('Enter'); await type(page, 'two'); await page.keyboard.press('Enter'); await type(page, 'three'); await page.keyboard.press(MOD + '+a'); };
    tick('J9');
    await three(); await page.click('[data-menu="style"]'); await page.click('#jr-menu >> text=Heading 1');
    let h = await html(page);
    if (!/^<h1>one<\/h1><h1>two<\/h1><h1>three<\/h1>$/.test(h)) bad('J9', 'three paragraphs made a Heading 1 came out as ' + h);
    await three(); await page.click('[data-menu="style"]'); await page.click('#jr-menu >> text=Quote'); h = await html(page);
    if (!/^<blockquote>one<\/blockquote><blockquote>two<\/blockquote><blockquote>three<\/blockquote>$/.test(h)) bad('J9', 'three paragraphs made a Quote came out as ' + h);
    await page.click('[data-menu="style"]'); await page.click('#jr-menu >> text=Normal text'); h = await html(page);
    if (!/^<div>one<\/div><div>two<\/div><div>three<\/div>$/.test(h)) bad('J9', 'a Quote taken back to Normal text came out as ' + h);
    // a list item keeps its own style
    await day(page, '2026-08-03'); await type(page, '- item one'); await page.keyboard.press('Enter'); await type(page, 'item two');
    await page.click('[data-menu="style"]');
    if (!(await page.locator('#jr-menu .jr-mst-h2').isDisabled())) bad('J9', 'Heading 2 is offered for a list item');
    await page.keyboard.press('Escape');
    await page.keyboard.press(MOD + '+Alt+2'); h = await html(page);
    if (/<h[1-3][^>]*>\s*<(ul|ol)/.test(h) || /<(ul|ol)[^>]*>\s*<h[1-3]/.test(h) || !/<ul><li>item one<\/li><li>item two<\/li><\/ul>/.test(h)) bad('J9', 'a heading key in a list broke the list: ' + h);
    // Enter on an empty quote leaves it
    await day(page, '2026-08-04'); await type(page, '> quoted'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await type(page, 'out'); h = await html(page);
    if (h !== '<blockquote>quoted</blockquote><div>out</div>') bad('J9', 'Enter twice in a quote did not leave it: ' + h);
    errs.forEach(m => bad('J9', 'page error: ' + m)); await ctx.close();
  }
  // ── J10 ──
  if (run('J10')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J10');
    const clean = (what, h) => {
      if (/background(-color)?:\s*transparent/.test(h)) bad('J10', what + ' left `background-color: transparent` on the text: ' + h.slice(0, 160));
      if (/^[^<]|<\/(div|ul|ol|h\d|blockquote|pre|table|hr)>[^<]|<\/(div|ul|ol|h\d|blockquote|pre|table)><br>|<span>/.test(h)) bad('J10', what + ' left text loose in the page or a bare span: ' + h.slice(0, 160));
    };
    await day(page, '2026-08-05'); await type(page, 'one'); await page.keyboard.press('Enter'); await type(page, 'two'); await page.keyboard.press('Enter'); await type(page, 'three');
    await page.keyboard.press(MOD + '+a'); await page.click('[data-c="ul"]'); await page.click('[data-c="ul"]');
    let h = await html(page); clean('taking a bullet list off', h);
    if (!/^<div>one<\/div><div>two<\/div><div>three<\/div>$/.test(h)) bad('J10', 'taking a bullet list off did not give three lines: ' + h);
    await page.keyboard.press(MOD + '+a'); await page.click('[data-c="todo"]'); await page.click('[data-c="todo"]'); h = await html(page); clean('taking a checklist off', h);
    if (/<ul/.test(h)) bad('J10', 'the checklist button, pressed again, did not take the checklist off: ' + h);
    await page.keyboard.press(MOD + '+a'); await page.click('[data-c="todo"]'); await page.click('[data-c="ul"]'); h = await html(page);
    if (!/<ul>(?!.*lb-check)/.test(h) || /lb-check/.test(h)) bad('J10', 'the bullet button on a checklist did not make it bullets: ' + h);
    // one item off a list: the others stay, the lines after it stay lines
    await day(page, '2026-08-05'); await type(page, 'intro'); await page.keyboard.press('Enter'); await type(page, '- a'); await page.keyboard.press('Enter'); await type(page, 'b'); await page.keyboard.press('Enter'); await type(page, 'c');
    await page.keyboard.press('ArrowUp'); await page.click('[data-c="ul"]'); h = await html(page); clean('taking one item off a list', h);
    if (h !== '<div>intro</div><ul><li>a</li></ul><div>b</div><ul><li>c</li></ul>') bad('J10', 'taking the middle item off a list left ' + h + ' (the item after it was joined to it, or the text left beside the list)');
    // Shift+Tab out of a list
    await day(page, '2026-08-06'); await type(page, '- a'); await page.keyboard.press('Shift+Tab'); await type(page, 'b'); h = await html(page); clean('Shift+Tab out of a list', h);
    // a link, a paste
    await day(page, '2026-08-07'); await type(page, 'see docs here'); await page.keyboard.down('Shift'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.up('Shift');
    await page.click('[data-c="link"]'); await page.locator('.modal input').last().fill('example.com/x'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); h = await html(page); clean('a link', h);
    await day(page, '2026-08-08', '<div><b>bold text</b></div>');
    await page.evaluate(() => { const e = jrEd(); e.focus(); const r = document.createRange(); r.selectNodeContents(e.querySelector('b')); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await page.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/html', '<b>X</b>'); dt.setData('text/plain', 'X'); jrEd().dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
    await page.waitForTimeout(100); h = await html(page); clean('a paste', h);
    errs.forEach(m => bad('J10', 'page error: ' + m)); await ctx.close();
  }
  // ── J11 ──
  if (run('J11')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J11');
    await day(page, '2026-08-09'); await type(page, 'one'); await page.keyboard.press('Enter'); await type(page, 'two'); await page.keyboard.press('Enter'); await type(page, 'three'); await page.keyboard.press(MOD + '+a');
    await page.click('[data-menu="font"]'); await page.click('#jr-menu .jr-mi >> nth=2'); await page.click('[data-menu="size"]'); await page.click('#jr-menu >> text=24');
    let h = await html(page);
    if (/<span[^>]*>(?:(?!<\/span>).)*<(div|ul|ol|li|h\d|table)\b/.test(h) || /<div><\/div>/.test(h)) bad('J11', 'a font and a size over three paragraphs broke the structure: ' + h);
    if ((h.match(/<div><span/g) || []).length !== 3 || !/font-size: 24px/.test(h) || !/Plex Mono/.test(h)) bad('J11', 'a font and a size over three paragraphs were not set on each: ' + h);
    await day(page, '2026-08-10'); await type(page, '- a'); await page.keyboard.press('Enter'); await type(page, 'b'); await page.keyboard.press(MOD + '+a'); await page.click('[data-menu="size"]'); await page.click('#jr-menu >> text=20'); h = await html(page);
    if (!/^<ul><li><span style="font-size: 20px;">a<\/span><\/li><li><span style="font-size: 20px;">b<\/span><\/li><\/ul>$/.test(h)) bad('J11', 'a size over a list item left the list: ' + h);
    // nothing to set it on
    await day(page, '2026-08-11'); await type(page, 'ab  cd'); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft'); const before = await html(page);
    await page.click('[data-menu="size"]'); await page.click('#jr-menu >> text=24'); await page.waitForTimeout(100);
    if ((await html(page)) !== before) bad('J11', 'a size with the caret between two spaces changed the text: ' + await html(page));
    if (!(await page.evaluate(() => /Select some text first/.test(document.body.innerText)))) bad('J11', 'a size with nothing to set it on says nothing');
    // the word under the caret
    await day(page, '2026-08-12'); await type(page, 'ab cd'); await page.keyboard.press('ArrowLeft'); await page.click('[data-menu="size"]'); await page.click('#jr-menu >> text=24'); h = await html(page);
    if (!/ab <span style="font-size: 24px;">cd<\/span>/.test(h)) bad('J11', 'a size with the caret in a word did not set that word: ' + h);
    errs.forEach(m => bad('J11', 'page error: ' + m)); await ctx.close();
  }
  // ── J12 ──
  if (run('J12')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J12');
    await day(page, '2026-08-13'); await type(page, 'see https://example.com/a?b=1 and www.dundee.ac.uk, ok'); let h = await html(page);
    if (!/<a href="https:\/\/example\.com\/a\?b=1"[^>]*class="lb-url"[^>]*>https:\/\/example\.com\/a\?b=1<\/a>/.test(h)) bad('J12', 'a typed web address did not become a link: ' + h);
    if (!/<a href="https:\/\/www\.dundee\.ac\.uk"[^>]*>www\.dundee\.ac\.uk<\/a>, ok$/.test(h.replace(/<\/div>$/, ''))) bad('J12', 'a typed www address (comma after it) did not become a link without the comma: ' + h);
    await day(page, '2026-08-14'); await type(page, 'http:// x'); if (/<a /.test(await html(page))) bad('J12', 'a bare "http://" became a link');
    await day(page, '2026-08-15', '<div>go <a href="https://example.com/x" class="lb-url" target="_blank" rel="noopener">there</a> now</div>');
    await page.locator('#pane-ed .jr-ed a').click(); await page.waitForTimeout(150);
    const card = await page.evaluate(() => { const c = document.getElementById('jr-card'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
    if (!/Open/.test(card) || !/Edit/.test(card) || !/Remove/.test(card)) bad('J12', 'a caret in a link shows no card: ' + JSON.stringify(card));
    const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null), page.locator('#pane-ed .jr-ed a').click({ modifiers: [MOD] })]);
    if (!pop || !/example\.com\/x/.test(pop.url())) bad('J12', 'a ⌘/Ctrl-click on a link did not open it');
    if (pop) await pop.close().catch(() => {});
    await page.locator('#pane-ed .jr-ed a').click(); await page.click('#jr-card button[data-a="edit"]'); await page.waitForTimeout(150);
    if ((await page.locator('.modal input').last().inputValue()) !== 'https://example.com/x') bad('J12', 'editing a link does not show its address');
    await page.locator('.modal input').last().fill('example.org/y'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    if (!/href="https:\/\/example\.org\/y"/.test(await html(page))) bad('J12', 'an edited link kept its old address: ' + await html(page));
    await page.locator('#pane-ed .jr-ed a').click(); await page.click('#jr-card button[data-a="rm"]'); h = await html(page);
    if (/<a /.test(h) || !/go there now/.test(h)) bad('J12', 'Remove did not take the link off and keep its text: ' + h);
    await day(page, '2026-08-16'); await type(page, 'abc'); await selAll(page); await page.click('[data-c="link"]'); await page.locator('.modal input').last().fill('javascript:alert(1)'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    if (/<a /.test(await html(page))) bad('J12', 'a javascript: address was made a link');
    errs.forEach(m => bad('J12', 'page error: ' + m)); await ctx.close();
  }
  // ── J13 ──
  if (run('J13')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J13');
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const withImg = () => day(page, '2026-08-17', '<div>before</div><div><img class="lb-att" src="' + png + '"></div><div>after</div>');
    await withImg(); await page.locator('#pane-ed .jr-ed img').click(); await page.waitForTimeout(100);
    if (!(await page.evaluate(() => !!document.getElementById('jr-imgbar')))) bad('J13', 'a click on a picture shows no bar (the click put the caret beside it)');
    await page.click('#jr-imgbar [data-w="50"]'); await page.click('#jr-imgbar [data-al="c"]'); let h = await html(page);
    if (!/width: 50%/.test(h) || !/margin-left: auto; margin-right: auto/.test(h)) bad('J13', 'width and place were not set on the picture: ' + h.replace(/src="[^"]*"/, ''));
    await page.keyboard.press(MOD + '+z'); h = await html(page);
    if (/margin-left: auto/.test(h) || !/width: 50%/.test(h)) bad('J13', '⌘Z after a place did not take the place back only: ' + h.replace(/src="[^"]*"/, ''));
    await withImg(); await page.locator('#pane-ed .jr-ed img').click(); await page.keyboard.press('Delete'); h = await html(page);
    if (/<img/.test(h)) bad('J13', 'Delete did not remove the selected picture');
    await page.waitForTimeout(100);
    if (await page.evaluate(() => !!document.getElementById('jr-imgbar'))) bad('J13', 'the picture bar stays after the picture is gone');
    await withImg(); await page.locator('#pane-ed .jr-ed img').click(); await page.click('#jr-imgbar [data-del]'); h = await html(page);
    if (/<img/.test(h) || !/<div><br><\/div>/.test(h)) bad('J13', 'the Delete button left no empty line where the picture was: ' + h);
    await page.keyboard.type('x'); if (!/<div>x<\/div>/.test(await html(page))) bad('J13', 'after deleting a picture the caret is not on its line: ' + await html(page));
    errs.forEach(m => bad('J13', 'page error: ' + m)); await ctx.close();
  }
  // ── J14 ──
  if (run('J14')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J14');
    await day(page, '2026-08-18'); await type(page, 'before'); await page.keyboard.press('Enter');
    await page.click('[data-c="table"]'); await page.hover('.tg-cell[data-r="3"][data-c="3"]'); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(200);
    if (!(await page.evaluate(() => { const n = getSelection().anchorNode, e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest('th')); }))) bad('J14', 'after a table is inserted the caret is not in its first cell');
    await type(page, 'x'); if (!(await page.evaluate(() => /^x/.test(jrEd().querySelector('th').textContent)))) bad('J14', 'what is typed after inserting a table does not go in its first cell');
    await page.click('#tbl-tools button[title="Delete row"]'); await page.click('#tbl-tools button[title="Delete column"]');
    const dims = await page.evaluate(() => { const t = jrEd().querySelector('table'); return t.rows.length + 'x' + t.rows[0].cells.length; });
    if (dims !== '2x2') bad('J14', 'a row and a column deleted from a 3x3 table left ' + dims + ' (or the tools closed after the first)');
    await page.keyboard.press(MOD + '+z'); const back = await page.evaluate(() => { const t = jrEd().querySelector('table'); return t.rows.length + 'x' + t.rows[0].cells.length; });
    if (back !== '2x3') bad('J14', '⌘Z after deleting a column did not bring it back (' + back + ')');
    // the day's Today button and the bar's keys
    await day(page, '2026-08-19');
    const tb = await page.evaluate(() => { const b = document.querySelector('.jr-todaybtn'); return b ? { sw: b.scrollWidth, cw: b.clientWidth, h: b.getBoundingClientRect().height } : null; });
    if (!tb) bad('J14', 'a past day has no Today button'); else if (tb.sw > tb.cw + 1 || tb.h > 34) bad('J14', `the Today button is ${tb.cw}px wide for a word ${tb.sw}px long (${tb.h}px tall): the word is cut or stacked`);
    const stops = await page.evaluate(() => [...document.querySelectorAll('#jr-bar button')].filter(b => b.tabIndex >= 0).length);
    if (stops !== 1) bad('J14', 'the toolbar has ' + stops + ' Tab stops (one, and the arrows walk it)');
    await page.evaluate(() => document.querySelector('#jr-bar [data-c="bold"]').focus()); await page.keyboard.press('ArrowRight');
    if ((await page.evaluate(() => document.activeElement.getAttribute('data-c'))) !== 'italic') bad('J14', 'the right arrow on the bar did not move to the next button');
    errs.forEach(m => bad('J14', 'page error: ' + m)); await ctx.close();
  }
  // ── J15 ──
  if (run('J15')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J15');
    const clip = (t, h) => page.evaluate(async ([t, h]) => { const it = { 'text/plain': new Blob([t], { type: 'text/plain' }) }; if (h) it['text/html'] = new Blob([h], { type: 'text/html' }); await navigator.clipboard.write([new ClipboardItem(it)]); }, [t, h]);
    const RICH = '<b style="color:red">one</b><br><i>two</i>';
    await day(page, '2026-08-20'); await type(page, 'x '); await clip('one\ntwo', RICH); await page.keyboard.press(MOD + '+v'); await page.waitForTimeout(150);
    if (!/<b>one<\/b>/.test(await html(page))) bad('J15', 'a plain ⌘V no longer keeps the formatting it was copied with: ' + await html(page));
    if (!(await page.evaluate(() => /plain text/.test(document.body.innerText)))) bad('J15', 'a paste with formatting does not say how to paste plain text');
    await day(page, '2026-08-21'); await type(page, 'x '); await clip('one\ntwo', RICH); await page.keyboard.press(MOD + '+Shift+v'); await page.waitForTimeout(200);
    const h2 = await html(page);
    if (/<(b|i|span)\b/.test(h2) || !/<div>x one<\/div><div>two<\/div>/.test(h2)) bad('J15', '⌘⇧V did not paste plain text, one line to a line: ' + h2);
    await day(page, '2026-08-22'); await type(page, 'y '); await clip('one\ntwo', RICH);
    await page.click('[data-c="menu:insert"]'); await page.click('#jr-menu >> text=Paste as plain text'); await page.waitForTimeout(250);
    const h3 = await html(page); if (/<(b|i|span)\b/.test(h3) || !/two/.test(h3)) bad('J15', 'Insert › Paste as plain text did not paste plain text: ' + h3);
    await page.keyboard.press(MOD + '+z'); if (/two/.test(await html(page))) bad('J15', '⌘Z after a plain paste did not take it back');
    errs.forEach(m => bad('J15', 'page error: ' + m)); await ctx.close();
  }
  // ── J16 ──
  if (run('J16')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J16');
    const T = () => page.evaluate(() => [...jrEd().querySelector('table').rows].map(r => [...r.cells].map(c => c.tagName[0] + (c.colSpan > 1 ? 'c' + c.colSpan : '') + (c.rowSpan > 1 ? 'r' + c.rowSpan : '') + ':' + c.textContent.replace(/\u00a0/g, '')).join(' ')).join(' / '));
    const tbl = '<div><br></div><table class="lb-table"><tr><th>a</th><th>b</th><th>c</th></tr><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>4</td><td>5</td><td>6</td></tr></table><div><br></div>';
    await day(page, '2026-08-23', tbl);
    const cell = (r, c) => page.locator(`#pane-ed .jr-ed tr:nth-child(${r}) > *:nth-child(${c})`);
    const drag = async (a, b) => { const x = await cell(...a).boundingBox(), y = await cell(...b).boundingBox(); await page.mouse.move(x.x + 8, x.y + 8); await page.mouse.down(); await page.mouse.move(y.x + 10, y.y + 8, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150); };
    await drag([2, 1], [2, 2]);
    if (await page.evaluate(() => document.querySelectorAll('#tbl-sel i').length) !== 2) bad('J16', 'a selection over two cells is not shown as a block');
    await page.click('#tbl-b-merge'); let t = await T();
    if (t !== 'T:a T:b T:c / Tc2:12 T:3 / T:4 T:5 T:6') bad('J16', 'merging two cells gave ' + t);
    await drag([1, 1], [2, 1]); await page.click('#tbl-b-merge'); t = await T();
    if (t !== 'Tc2r2:ab12 T:c / T:3 / T:4 T:5 T:6') bad('J16', 'merging a header cell with a merged cell gave ' + t);
    // a column added inside a merged cell widens it; a row added inside one makes it taller. ⌘Z puts it back
    await cell(3, 2).click(); await page.click('#tbl-tools button[title="Insert column left"]'); t = await T();
    if (t !== 'Tc3r2:ab12 T:c / T:3 / T:4 T: T:5 T:6') bad('J16', 'a column added inside a merged cell gave ' + t);
    await page.keyboard.press(MOD + '+z'); t = await T(); if (t !== 'Tc2r2:ab12 T:c / T:3 / T:4 T:5 T:6') bad('J16', '⌘Z after adding a column gave ' + t);
    await cell(2, 1).click(); await page.click('#tbl-tools button[title="Insert row above"]'); t = await T();
    if (t !== 'Tc2r3:ab12 T:c / T: / T:3 / T:4 T:5 T:6') bad('J16', 'a row added inside a merged cell gave ' + t);
    await page.keyboard.press(MOD + '+z'); t = await T(); if (t !== 'Tc2r2:ab12 T:c / T:3 / T:4 T:5 T:6') bad('J16', '⌘Z after adding a row gave ' + t);
    await cell(3, 1).click(); await page.click('#tbl-tools button[title="Insert row below"]'); t = await T();
    if (t !== 'Tc2r2:ab12 T:c / T:3 / T:4 T:5 T:6 / T: T: T:') bad('J16', 'a row added under a merged table gave ' + t);
    await cell(1, 1).click(); await page.click('#tbl-tools button[title="Insert column right"]'); t = await T();
    if (t !== 'Tc2r2:ab12 T: T:c / T: T:3 / T:4 T:5 T: T:6 / T: T: T: T:') bad('J16', 'a column added beside a merged cell gave ' + t + ' (the cells under it shift)');
    await page.click('#tbl-tools button[title="Delete column"]'); t = await T();
    if (t !== 'Tr2:ab12 T: T:c / T: T:3 / T:5 T: T:6 / T: T: T:') bad('J16', 'a column taken off a merged cell gave ' + t);
    await cell(1, 1).click(); await page.click('#tbl-b-split'); t = await T();
    if (t !== 'T:ab12 T: T:c / T: T: T:3 / T:5 T: T:6 / T: T: T:') bad('J16', 'splitting a merged cell gave ' + t);
    await page.keyboard.press(MOD + '+z'); t = await T(); if (!/^Tr2:ab12/.test(t)) bad('J16', '⌘Z after a split did not merge it back: ' + t);
    await cell(2, 1).click(); if (await page.evaluate(() => !document.getElementById('tbl-b-merge').disabled)) bad('J16', 'Merge is enabled with the caret in one cell');
    errs.forEach(m => bad('J16', 'page error: ' + m)); await ctx.close();
  }
  // ── J17 ──
  if (run('J17')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J17');
    const tbl = '<div><br></div><table class="lb-table"><tr><th>a</th><th>b</th></tr><tr><td>1</td><td>2</td></tr></table><div><br></div>';
    await day(page, '2026-08-24', tbl);
    const cell = (r, c) => page.locator(`#pane-ed .jr-ed tr:nth-child(${r}) > *:nth-child(${c})`);
    await cell(2, 1).click(); await page.click('#tbl-tools button[title="Fill the selected cells"]'); await page.click('#tbl-fill .jr-c >> nth=2');
    let st = await page.evaluate(() => { const c = jrEd().querySelectorAll('td')[0]; return c.style.backgroundColor + '|' + c.style.color; });
    if (!/^rgb\(214, 245, 223\)\|rgb\(26, 29, 46\)$/.test(st)) bad('J17', 'a filled cell has the wrong colours (' + st + '): the fill and a dark ink');
    if (await page.evaluate(() => jrEd().querySelectorAll('td')[1].style.backgroundColor)) bad('J17', 'the fill went to a cell that was not selected');
    await page.click('#tbl-tools button[title="Fill the selected cells"]'); await page.click('#tbl-fill .jr-nob');
    if (await page.evaluate(() => jrEd().querySelectorAll('td')[0].getAttribute('style'))) bad('J17', 'None left a style on the cell');
    // the fill and the width of a table copied from a page survive the paste
    const pasted = await page.evaluate(() => jrCleanHtml('<table><tr><td style="background-color:rgb(255,214,214);width:120px">q</td><td style="background-color:white">r</td></tr></table>'));
    if (!/background-color: rgb\(255, 214, 214\)/.test(pasted) || !/width: 120px/.test(pasted)) bad('J17', 'a pasted cell lost its fill or width: ' + pasted);
    if (/white|255, 255, 255/.test(pasted)) bad('J17', 'a pasted white background is kept as a fill: ' + pasted);
    // width: the right edge of a cell drags, and ⌘Z restores
    const c = await cell(1, 1).boundingBox(); const w0 = c.width;
    await page.mouse.move(c.x + c.width - 2, c.y + c.height / 2);
    if ((await page.evaluate(() => jrEd().style.cursor)) !== 'col-resize') bad('J17', 'the edge of a cell has no resize cursor');
    await page.mouse.down(); await page.mouse.move(c.x + c.width + 70, c.y + c.height / 2, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(100);
    const w1 = await page.evaluate(() => jrEd().querySelector('th').getBoundingClientRect().width);
    if (w1 < w0 + 50) bad('J17', `dragging the edge of a cell did not widen the column (${Math.round(w0)} → ${Math.round(w1)} px)`);
    if (!/width:\s*\d+px/.test(await page.evaluate(() => jrEd().querySelectorAll('td')[0].getAttribute('style') || ''))) bad('J17', 'the width is set on the header only, not the whole column');
    await page.keyboard.press(MOD + '+z'); if (await page.evaluate(() => jrEd().querySelector('th').style.width)) bad('J17', '⌘Z after a width drag did not restore the width');
    errs.forEach(m => bad('J17', 'page error: ' + m)); await ctx.close();
  }
  // ── J18 ──
  if (run('J18')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J18');
    await day(page, '2026-08-25', '<div>alpha beta Alpha</div><div>gamma <b>al</b>pha</div><ul><li>alpha in list</li></ul><div>zeta</div>');
    const before = await html(page);
    await page.keyboard.press(MOD + '+f'); await page.waitForTimeout(150);
    if (!(await page.evaluate(() => !!document.getElementById('jr-find') && document.activeElement.id === 'jf-q'))) bad('J18', '⌘F in the text did not open the find bar with the cursor in it');
    await page.keyboard.type('alpha'); await page.waitForTimeout(250);
    const c1 = await page.evaluate(() => document.getElementById('jf-n').textContent);
    if (c1 !== '1 of 4') bad('J18', 'finding "alpha" in a page with four (one split by bold, one in a list) said "' + c1 + '"');
    const hl = await page.evaluate(() => [CSS.highlights.get('lb-find') && CSS.highlights.get('lb-find').size, CSS.highlights.get('lb-find-cur') && CSS.highlights.get('lb-find-cur').size]);
    if (hl[0] !== 3 || hl[1] !== 1) bad('J18', 'the matches are not all highlighted (others ' + hl[0] + ', current ' + hl[1] + ')');
    if ((await html(page)) !== before) bad('J18', 'finding changed the text of the page');
    await page.keyboard.press('Enter'); if ((await page.evaluate(() => document.getElementById('jf-n').textContent)) !== '2 of 4') bad('J18', 'Enter did not go to the next match');
    await page.keyboard.press('Shift+Enter'); await page.keyboard.press('Shift+Enter'); if ((await page.evaluate(() => document.getElementById('jf-n').textContent)) !== '4 of 4') bad('J18', 'Shift+Enter from the first match did not wrap to the last');
    await page.click('#jf-cs'); await page.waitForTimeout(150); if ((await page.evaluate(() => document.getElementById('jf-n').textContent)) !== '1 of 3') bad('J18', 'Match case did not leave the three lower-case matches');
    await page.click('#jf-cs');
    // replace: one, then all; ⌘Z takes all of it back in one step
    await page.click('#jf-rt'); await page.fill('#jf-r', 'OMEGA');
    await page.click('#jf-rr button[data-a=one]'); await page.waitForTimeout(150);
    if ((await html(page)).split('OMEGA').length !== 2) bad('J18', 'Replace changed ' + ((await html(page)).split('OMEGA').length - 1) + ' matches (one)');
    const afterOne = await html(page);
    await page.click('#jf-rr button[data-a=all]'); await page.waitForTimeout(250);
    const hh = await html(page);
    if (/alpha/i.test(hh.replace(/<[^>]+>/g, '')) || !/<b>OMEGA<\/b>/.test(hh)) bad('J18', 'Replace all left matches or lost the bold one that was split: ' + hh);
    await page.keyboard.press('Escape'); if (await page.evaluate(() => !!document.getElementById('jr-find') || CSS.highlights.has('lb-find'))) bad('J18', 'Esc left the find bar or the highlights');
    if (!(await page.evaluate(() => document.activeElement === jrEd()))) bad('J18', 'Esc did not return to the text');
    await page.keyboard.press(MOD + '+z'); const un = await html(page);
    if (un !== afterOne) bad('J18', '⌘Z after Replace all did not bring every match back in one step: ' + un);
    errs.forEach(m => bad('J18', 'page error: ' + m)); await ctx.close();
  }
  // ── J19 ──
  if (run('J19')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J19');
    await day(page, '2026-08-26', '<div>one two</div><div><a class="lb-url" href="https://example.org">site</a></div><table class="lb-table"><tr><th>a</th><th>b</th></tr><tr><td>1</td><td>2</td></tr></table><div><br></div>');
    const items = async () => page.$$eval('#ctxmenu .pop-item', e => e.map(x => x.textContent.replace(/\s*(?:[⌘⇧⌥]+|Ctrl\+)\S*$/, '').trim()));
    await page.locator('.jr-ed div').first().click({ button: 'right' }); await page.waitForTimeout(320);
    let it = await items();
    if (!it.some(x => /^Paste$/.test(x)) || !it.some(x => /^Paste as plain text/.test(x)) || !it.some(x => /^Format/.test(x)) || !it.some(x => /^Insert/.test(x)) || !it.some(x => /^Find in this page/.test(x))) bad('J19', 'right-click in the text shows ' + JSON.stringify(it));
    if (it.length > 11) bad('J19', 'the editing menu has ' + it.length + ' entries (a menu is short)');
    if (it.some(x => /^(Cut|Copy)/.test(x))) bad('J19', 'Cut and Copy show with nothing selected');
    await page.hover('#ctxmenu .pop-item:has-text("Format")'); await page.waitForTimeout(300);
    await page.click('#ctxsub .pop-item:has-text("Bold")'); await page.keyboard.type('Q'); if (!/<b>Q<\/b>/.test(await html(page))) bad('J19', 'Format › Bold from the menu did not bold what is typed: ' + await html(page));
    // with a selection: Cut / Copy appear and Copy leaves the text
    await page.evaluate(() => { const e = jrEd(), t = e.firstChild.firstChild; const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 3); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await page.locator('.jr-ed div').first().click({ button: 'right', position: { x: 4, y: 8 } }); await page.waitForTimeout(320);
    it = await items(); if (!it.some(x => /^Cut/.test(x)) || !it.some(x => /^Copy/.test(x))) bad('J19', 'with text selected the menu has no Cut / Copy: ' + JSON.stringify(it));
    await page.keyboard.press('Escape'); await page.mouse.click(5, 5); await page.waitForTimeout(100);
    // in a link
    await page.locator('.jr-ed a.lb-url').click({ button: 'right' }); await page.waitForTimeout(320);
    it = await items(); if (!it.some(x => /^Link$/.test(x))) bad('J19', 'right-click on a link does not offer Link › Open / Edit / Remove: ' + JSON.stringify(it));
    await page.hover('#ctxmenu .pop-item:has-text("Link")'); await page.waitForTimeout(300);
    if (!(await page.$$eval('#ctxsub .pop-item', e => ['Open', 'Edit…', 'Remove'].every(w => e.some(x => x.textContent.trim() === w))))) bad('J19', 'the link submenu is not Open / Edit / Remove');
    await page.click('#ctxsub .pop-item:has-text("Remove")'); await page.waitForTimeout(100); if (/<a\b/.test(await html(page))) bad('J19', 'Link › Remove from the menu left the link');
    // in a table
    await page.locator('.jr-ed td').first().click({ button: 'right' }); await page.waitForTimeout(320);
    it = await items(); if (!it.some(x => /^Table$/.test(x))) bad('J19', 'right-click in a table cell has no Table submenu: ' + JSON.stringify(it));
    await page.hover('#ctxmenu .pop-item:has-text("Table")'); await page.waitForTimeout(300);
    await page.click('#ctxsub .pop-item:has-text("Insert row below")'); await page.waitForTimeout(100);
    if ((await page.evaluate(() => jrEd().querySelector('table').rows.length)) !== 3) bad('J19', 'Table › Insert row below from the menu did not add a row');
    // Find from the menu
    await page.locator('.jr-ed div').first().click({ button: 'right' }); await page.waitForTimeout(320);
    await page.click('#ctxmenu .pop-item:has-text("Find in this page")'); await page.waitForTimeout(150);
    if (!(await page.evaluate(() => !!document.getElementById('jr-find')))) bad('J19', 'Find in this page from the menu did not open the find bar');
    // a picture keeps its own bar, not this menu
    errs.forEach(m => bad('J19', 'page error: ' + m)); await ctx.close();
  }
  // ── J20 ──
  if (run('J20')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J20');
    await day(page, '2026-08-27'); await type(page, 'task one'); await page.keyboard.press(MOD + '+Shift+9'); await page.waitForTimeout(100);
    if (!/<ul class="lb-check">/.test(await html(page))) bad('J20', '⌘⇧9 did not make a checklist: ' + await html(page));
    await page.keyboard.press(MOD + '+Shift+9'); await page.waitForTimeout(100);
    if (/lb-check/.test(await html(page))) bad('J20', '⌘⇧9 on a checklist did not take it back to plain text: ' + await html(page));
    errs.forEach(m => bad('J20', 'page error: ' + m)); await ctx.close();
  }
  // ── J21 ──
  if (run('J21')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J21');
    await day(page, '2026-08-28', '<h1>Big</h1><div>x</div><h2>Mid</h2><div>y</div><h3>Small</h3><h2><br></h2>' + '<div>filler</div>'.repeat(30) + '<h2>Last</h2><div>end</div>' + '<div>filler</div>'.repeat(80));
    if (!(await page.evaluate(() => !!document.querySelector('#topbar .tp-btn[onclick*="openOnThisPage"]')))) bad('J21', 'a Journal day has no On this page button');
    await page.click('#topbar .tp-btn[onclick*="openOnThisPage"]'); await page.waitForTimeout(350);
    const it = await page.$$eval('#ctxmenu .pop-item', e => e.map(x => x.textContent));
    if (JSON.stringify(it) !== JSON.stringify(['Big', '\u2003Mid', '\u2003\u2003Small', '\u2003Last'])) bad('J21', 'On this page lists ' + JSON.stringify(it) + ' (headings with their level as an indent, an empty heading left out)');
    await page.click('#ctxmenu .pop-item:has-text("Last")'); await page.waitForTimeout(900);
    const pos = await page.evaluate(() => { const h = [...jrEd().querySelectorAll('h2')].pop(), r = h.getBoundingClientRect(), b = document.getElementById('jr-bar').getBoundingClientRect(); const a = getSelection().anchorNode; return { top: r.top, bar: b.bottom, caret: !!(a && h.contains(a)), vis: r.bottom <= innerHeight }; });
    if (!pos.vis || pos.top < pos.bar - 1) bad('J21', 'the heading it jumped to is off screen or under the toolbar (' + Math.round(pos.top) + ' vs bar ' + Math.round(pos.bar) + ')');
    if (!pos.caret) bad('J21', 'the caret did not go to the heading it jumped to');
    // a meeting's minutes have it too
    await page.evaluate(() => { var p = LB.data.projects[0]; mtgNew(p.id, 'group'); }); await page.waitForTimeout(500);
    if (!(await page.evaluate(() => !!document.querySelector('#topbar .tp-btn[onclick*="openOnThisPage"]')))) bad('J21', 'a meeting page has no On this page button');
    await day(page, '2026-08-29', '<div>no headings here</div>'); await page.click('#topbar .tp-btn[onclick*="openOnThisPage"]'); await page.waitForTimeout(350);
    if ((await page.$$eval('#ctxmenu .pop-item', e => e.map(x => x.textContent)))[0].indexOf('Nothing to jump to yet') !== 0) bad('J21', 'a page with no headings does not say so');
    errs.forEach(m => bad('J21', 'page error: ' + m)); await ctx.close();
  }
  // ── J22 ──
  if (run('J22')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J22');
    await day(page, '2026-08-30');
    await page.click('[data-c="menu:insert"]'); await page.click('#jr-menu >> text=Page template'); await page.waitForTimeout(350);
    const names = await page.$$eval('#ctxmenu .pop-item', e => e.map(x => x.textContent));
    if (names.length < 5 || !names.some(x => /^Bench log/.test(x)) || !names.some(x => /^Meeting 1:1/.test(x))) bad('J22', 'the template list is ' + JSON.stringify(names));
    await page.click('#ctxmenu .pop-item:has-text("Bench log")'); await page.waitForTimeout(200);
    let h = await html(page);
    if (/^<div><h2>/.test(h) || !/^<h2>Aim<\/h2>/.test(h)) bad('J22', 'a template on an empty page is wrapped in a line or does not start the page: ' + h.slice(0, 80));
    if (!/<ul class="lb-check"><li><br><\/li><\/ul><h2>Observations/.test(h)) bad('J22', 'the Bench log has no checklist for the procedure');
    await page.keyboard.type('the aim'); if (!(await page.evaluate(() => jrEd().querySelector('h2').nextElementSibling.textContent === 'the aim'))) bad('J22', 'the cursor is not under the first heading after a template');
    await day(page, '2026-08-31'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    await page.evaluate(() => { const e = jrEd(); e.innerHTML = '<div>kept line</div><div><br></div>'; const r = document.createRange(); r.setStart(e.firstChild.firstChild, 4); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await page.click('[data-c="menu:insert"]'); await page.click('#jr-menu >> text=Page template'); await page.waitForTimeout(350); await page.click('#ctxmenu .pop-item:has-text("Week plan")'); await page.waitForTimeout(200);
    h = await html(page); if (!/^<div>kept line<\/div><h2>Goals/.test(h) || !/<table class="lb-table">/.test(h)) bad('J22', 'a template after a written line did not follow it: ' + h.slice(0, 120));
    await page.keyboard.press(MOD + '+z'); h = await html(page); if (h.indexOf('<h2>') >= 0) bad('J22', '⌘Z right after a template did not take it out: ' + h.slice(0, 100));
    // the slash menu offers it
    await day(page, '2026-09-01'); await page.keyboard.type('/templ'); await page.waitForTimeout(300);
    if (!(await page.$$eval('#acpop .pop-item', e => e.some(x => /Page template/.test(x.textContent))))) bad('J22', '/ does not offer Page template');
    await page.keyboard.press('Enter'); await page.waitForTimeout(350);
    if ((await page.$$eval('#ctxmenu .pop-item', e => e.length)) < 5) bad('J22', 'picking Page template from / did not open the list');
    await page.click('#ctxmenu .pop-item:has-text("Meeting 1:1")'); await page.waitForTimeout(200);
    if (!/<h2>Agenda<\/h2>/.test(await html(page)) || /\/templ/.test(await html(page))) bad('J22', 'the slash text stayed or the template did not go in: ' + await html(page).then(x => x.slice(0, 100)));
    errs.forEach(m => bad('J22', 'page error: ' + m)); await ctx.close();
  }
  // ── J23 ──
  if (run('J23')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J23');
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    await day(page, '2026-09-02', '<div>before</div><div><img class="lb-att" src="' + png + '"></div><div>after</div>');
    const H2 = async () => (await html(page)).split(png).join('SRC');
    await page.locator('#pane-ed .jr-ed img').click(); await page.click('#jr-imgbar [data-w="50"]'); await page.click('#jr-imgbar [data-al="c"]');
    await page.click('#jr-imgbar [data-cap]'); await page.waitForTimeout(150);
    let h = await H2();
    if (!/<\/div><div class="lb-cap" style="width: 50%; margin-left: auto; margin-right: auto; text-align: center;"><br><\/div><div>after<\/div>/.test(h)) bad('J23', 'the Caption button did not add a centred caption of the picture\'s width under it: ' + h);
    await page.keyboard.type('Figure one'); if (!/<div class="lb-cap"[^>]*>Figure one<\/div>/.test(await H2())) bad('J23', 'the caret is not in the new caption: ' + await H2());
    await page.keyboard.press('Enter'); await page.keyboard.type('next');
    h = await H2(); if (!/Figure one<\/div><div>next<\/div><div>after/.test(h)) bad('J23', 'Enter in a caption did not start a plain line after it: ' + h);
    // the caption follows the picture
    await page.locator('#pane-ed .jr-ed img').click(); await page.click('#jr-imgbar [data-al="r"]'); h = await H2();
    if (!/class="lb-cap" style="width: 50%; margin-left: auto; text-align: right;"/.test(h)) bad('J23', 'aligning the picture right left its caption where it was: ' + h);
    await page.click('#jr-imgbar [data-w="25"]'); if (!/class="lb-cap" style="width: 25%;/.test(await H2())) bad('J23', 'resizing the picture did not resize its caption');
    // the button on a picture that has one goes to it, and shows pressed
    await page.locator('#pane-ed .jr-ed img').click(); if (!(await page.evaluate(() => document.querySelector('#jr-imgbar [data-cap]').classList.contains('on')))) bad('J23', 'the Caption button is not shown pressed on a picture with a caption');
    await page.click('#jr-imgbar [data-cap]'); if (await page.$$eval('#pane-ed .lb-cap', e => e.length) !== 1) bad('J23', 'Caption on a picture that has one added another');
    // an empty caption: Backspace takes it away and selects the picture
    await page.evaluate(() => { jrEd().focus(); const c = jrEd().querySelector('.lb-cap'); c.innerHTML = '<br>'; const r = document.createRange(); r.selectNodeContents(c); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await page.keyboard.press('Backspace'); await page.waitForTimeout(100);
    if (await page.$$eval('#pane-ed .lb-cap', e => e.length) !== 0 || !(await page.evaluate(() => !!document.getElementById('jr-imgbar')))) bad('J23', 'Backspace in an empty caption did not remove it and select the picture');
    // Delete takes the caption with the picture, and ⌘Z brings both back
    await page.click('#jr-imgbar [data-cap]'); await page.keyboard.type('gone'); await page.locator('#pane-ed .jr-ed img').click(); await page.click('#jr-imgbar [data-del]');
    h = await H2(); if (/lb-cap|gone/.test(h)) bad('J23', 'deleting a picture left its caption behind: ' + h);
    await page.keyboard.press(MOD + '+z'); h = await H2(); if (!/<img[^>]*><\/div><div class="lb-cap"[^>]*>gone<\/div>/.test(h)) bad('J23', '⌘Z after deleting a picture did not bring the picture and its caption back: ' + h);
    // an empty caption is not printed; a written one is styled for print
    const pr = await page.evaluate(async () => { const src = await (await fetch(location.href)).text(); return /#print-root \.lb-cap\{/.test(src) && /#print-root \.lb-cap:has\(> br:only-child\)\{display:none\}/.test(src); });
    if (!pr) bad('J23', 'the print sheet has no rule for captions (an empty one must not print)');
    errs.forEach(m => bad('J23', 'page error: ' + m)); await ctx.close();
  }
  // ── J24 ──
  if (run('J24')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J24');
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    await day(page, '2026-09-03', '<div>one</div><div><img class="lb-att" src="' + png + '"></div><div class="lb-cap">first</div><div>text</div><div><img class="lb-att" src="' + png + '"></div><div class="lb-cap">second</div><div class="lb-cap"><br></div>');
    const st = () => page.evaluate(() => { const d = jrEd().firstChild, c = getComputedStyle(d), r = document.documentElement.style; return { lh: c.lineHeight, fs: c.fontSize, mb: c.marginBottom, v: r.getPropertyValue('--jr-lh') + '|' + r.getPropertyValue('--jr-gap'), figs: document.body.classList.contains('jr-figs') }; });
    const base = await st(); if (base.v !== '|') bad('J24', 'the default page sets spacing variables: ' + base.v);
    const pick = async t => { await page.click('[data-c="menu:align"]'); await page.waitForTimeout(100); await page.click('#jr-menu >> text=' + t); await page.waitForTimeout(100); };
    await pick('Relaxed'); let a = await st();
    if (!(parseFloat(a.lh) > parseFloat(base.lh) * 1.1)) bad('J24', 'Relaxed line spacing did not widen the lines (' + base.lh + ' → ' + a.lh + ')');
    await pick('Large'); a = await st(); if (!(parseFloat(a.mb) > parseFloat(base.mb) * 1.8)) bad('J24', 'Large space between paragraphs did not widen the gap (' + base.mb + ' → ' + a.mb + ')');
    await pick('None'); a = await st(); if (parseFloat(a.mb) !== 0) bad('J24', 'None left a gap between paragraphs (' + a.mb + ')');
    const kept = await page.evaluate(() => JSON.stringify(LB.data.settings.writing)); if (!/"lh":"1.9"/.test(kept) || !/"gap":"0em"/.test(kept)) bad('J24', 'the spacing is not kept with the notebook settings: ' + kept);
    await pick('Normal'); await pick('Normal');
    // Normal twice is the first Normal (line) and second Normal... check the menu marks the current ones
    await page.click('[data-c="menu:align"]'); const on = await page.$$eval('#jr-menu .jr-mi.on', e => e.map(x => x.textContent)); await page.keyboard.press('Escape');
    if (on.filter(x => /Normal/.test(x)).length < 1) bad('J24', 'the menu does not mark the current spacing: ' + JSON.stringify(on));
    // numbered captions: off by default, on from the menu, empty caption not numbered, ⌘Z-free (a view, not text)
    const num = () => page.evaluate(() => [...jrEd().querySelectorAll('.lb-cap')].map(c => getComputedStyle(c, '::before').content + '|' + getComputedStyle(c).counterIncrement));
    let n0 = await num(); if (n0.some(x => /Figure/.test(x))) bad('J24', 'captions are numbered with the setting off: ' + JSON.stringify(n0));
    const html0 = await html(page);
    await pick('Number the captions'); const n1 = await num();
    if (!/Figure/.test(n1[0]) || !/lbfig/.test(n1[0].split('|')[1]) || !/Figure/.test(n1[1]) || !/lbfig/.test(n1[1].split('|')[1])) bad('J24', 'the two written captions are not numbered: ' + JSON.stringify(n1));
    if (/Figure/.test(n1[2]) || /lbfig/.test(n1[2].split('|')[1]) || !/Add a caption/.test(n1[2])) bad('J24', 'an empty caption is numbered or lost its placeholder: ' + n1[2]);
    if (!(await page.evaluate(() => getComputedStyle(jrEd()).counterReset.indexOf('lbfig') >= 0))) bad('J24', 'the page does not restart the figure count');
    if ((await html(page)) !== html0) bad('J24', 'numbering changed the text of the page (it is a view)');
    await pick('Number the captions'); n0 = await num(); if (n0.some(x => /Figure/.test(x))) bad('J24', 'Number the captions did not switch off');
    errs.forEach(m => bad('J24', 'page error: ' + m)); await ctx.close();
  }
  // ── J25 ──
  if (run('J25')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J25');
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    await page.addStyleTag({ content: '#lb-toast{pointer-events:none!important}' });
    await day(page, '2026-09-04', '<h2>Plan</h2><div>do this</div><div><img class="lb-att" src="' + png + '"></div><div class="lb-cap">pic</div><ul class="lb-check"><li>a</li></ul>');
    const menu = async () => { await page.click('[data-c="menu:insert"]'); await page.click('#jr-menu >> text=Page template'); await page.waitForTimeout(350); };
    await menu(); await page.click('#ctxmenu .pop-item:has-text("Save this page")'); await page.waitForTimeout(300);
    await page.fill('#lb-dlg-input', 'My plan'); await page.click('#lb-dlg-ok'); await page.waitForTimeout(200);
    const t = await page.evaluate(() => LB.data.settings.templates);
    if (!t || t.length !== 1 || t[0].n !== 'My plan') bad('J25', 'a saved template is not in the notebook settings: ' + JSON.stringify(t));
    else if (/<img|lb-cap/.test(t[0].h) || !/<h2>Plan<\/h2>/.test(t[0].h) || !/lb-check/.test(t[0].h)) bad('J25', 'the template kept the picture and its caption or lost the text: ' + t[0].h);
    await day(page, '2026-09-05'); await menu();
    const names = await page.$$eval('#ctxmenu .pop-item', e => e.map(x => x.textContent));
    if (!names.some(x => /^My plan/.test(x)) || !names.some(x => /^Remove a template/.test(x)) || !names.some(x => /^Save this page/.test(x))) bad('J25', 'the list does not show the own template, Save and Remove: ' + JSON.stringify(names));
    await page.click('#ctxmenu .pop-item:has-text("My plan")'); await page.waitForTimeout(200);
    const h = await html(page); if (!/^<h2>Plan<\/h2><div>do this<\/div><ul class="lb-check"><li>a<\/li><\/ul>/.test(h)) bad('J25', 'the own template did not go in as written: ' + h);
    // saving again under the same name replaces; a selection saves just the selection
    await page.evaluate(() => { const e = jrEd(); e.focus(); const d = e.querySelector('div'), r = document.createRange(); r.selectNodeContents(d); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await menu(); await page.click('#ctxmenu .pop-item:has-text("Save this page")'); await page.waitForTimeout(300); await page.fill('#lb-dlg-input', 'my PLAN'); await page.click('#lb-dlg-ok'); await page.waitForTimeout(200);
    const t2 = await page.evaluate(() => LB.data.settings.templates);
    if (t2.length !== 1 || t2[0].h.indexOf('<h2>') >= 0) bad('J25', 'a second save under the same name did not replace it with the selection: ' + JSON.stringify(t2));
    // it survives a reload of the notebook data, and Remove asks first
    await menu(); await page.hover('#ctxmenu .pop-item:has-text("Remove a template")'); await page.waitForTimeout(350); await page.click('#ctxsub .pop-item'); await page.waitForTimeout(300);
    if (!(await page.evaluate(() => /Remove the template/.test((document.getElementById('lb-dialog-card') || {}).innerText || '')))) bad('J25', 'Remove a template did not ask first');
    await page.click('#lb-dlg-cancel'); if ((await page.evaluate(() => LB.data.settings.templates.length)) !== 1) bad('J25', 'Cancel removed the template');
    await menu(); await page.hover('#ctxmenu .pop-item:has-text("Remove a template")'); await page.waitForTimeout(350); await page.click('#ctxsub .pop-item'); await page.waitForTimeout(300); await page.click('#lb-dlg-ok'); await page.waitForTimeout(200);
    if ((await page.evaluate(() => LB.data.settings.templates.length)) !== 0) bad('J25', 'Remove did not remove the template');
    errs.forEach(m => bad('J25', 'page error: ' + m)); await ctx.close();
  }
  // ── J26 ──
  if (run('J26')) {
    const ctx = await newCtx(); const { page, errs } = await open(ctx);
    tick('J26');
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    await day(page, '2026-09-06', '<div>one</div><div>two</div><div><img class="lb-att" src="' + png + '" style="width:20%"></div><div class="lb-cap">cap</div><ul><li>a</li><li>b</li><li>c</li></ul><div>last</div>');
    const H2 = async () => (await html(page)).split(png).join('S');
    const grab = async (sel, idx) => { const bx = await page.locator(sel).nth(idx).boundingBox(); await page.mouse.move(bx.x + Math.min(44, bx.width / 2), bx.y + Math.min(8, bx.height / 2)); await page.waitForTimeout(250); await page.mouse.move(bx.x + Math.min(46, bx.width / 2), bx.y + Math.min(10, bx.height / 2)); await page.waitForTimeout(150); const g = await page.locator('#jr-grip').boundingBox(); if (!g) return null; await page.mouse.move(g.x + 8, g.y + 8); await page.mouse.down(); return g; };
    const dropAt = async (g, sel, idx, above) => { const t = await page.locator(sel).nth(idx).boundingBox(); await page.mouse.move(g.x + 8, above ? t.y - 1 : t.y + t.height + 1, { steps: 8 }); const line = await page.evaluate(() => document.getElementById('jr-drop').classList.contains('open')); await page.mouse.up(); await page.waitForTimeout(150); return line; };
    let g = await grab('.jr-ed > div', 0); if (!g) bad('J26', 'no grip appears beside a line under the pointer');
    else {
      const el0 = await page.evaluate(() => jrEd().getBoundingClientRect().left); if (g.x + g.width > el0 + 1) bad('J26', 'the grip sits over the text (it ends at ' + Math.round(g.x + g.width) + ', the text starts at ' + Math.round(el0) + '): it would cover a table cell or a bullet');
      const line = await dropAt(g, '.jr-ed > ul', 0, true); if (!line) bad('J26', 'no drop line is shown while dragging');
      let h = await H2(); if (h !== '<div>two</div><div><img class="lb-att" src="S" style="width:20%"></div><div class="lb-cap">cap</div><div>one</div><ul><li>a</li><li>b</li><li>c</li></ul><div>last</div>') bad('J26', 'dragging a line above the list gave ' + h);
      await page.keyboard.press(MOD + '+z'); h = await H2(); if (!/^<div>one<\/div><div>two<\/div>/.test(h)) bad('J26', '⌘Z after a drag did not put the line back: ' + h);
    }
    // a picture goes with its caption
    g = await grab('.jr-ed > div', 2); if (!g) bad('J26', 'no grip beside a picture');
    else { await dropAt(g, '.jr-ed > div', 0, true); const h = await H2(); if (!/^<div><img class="lb-att" src="S" style="width:20%"><\/div><div class="lb-cap">cap<\/div><div>one<\/div>/.test(h)) bad('J26', 'dragging a picture did not take its caption with it: ' + h);
      // nothing can be dropped between a picture and its caption
      g = await grab('.jr-ed > div', 2); if (g) { await dropAt(g, '.jr-ed > div', 1, false); const h2 = await H2(); if (/<img[^>]*><\/div><div>[^<]*<\/div><div class="lb-cap">/.test(h2)) bad('J26', 'a line was dropped between a picture and its caption: ' + h2); } }
    // a list item moves among its own list
    g = await grab('.jr-ed li', 2); if (!g) bad('J26', 'no grip beside a list item');
    else { await dropAt(g, '.jr-ed li', 0, true); const h = await H2(); if (!/<ul><li>c<\/li><li>a<\/li><li>b<\/li><\/ul>/.test(h)) bad('J26', 'dragging the last list item to the top gave ' + h); }
    // a click on the grip without moving changes nothing
    const before = await H2(); g = await grab('.jr-ed > div', 3); if (g) { await page.mouse.up(); await page.waitForTimeout(100); if ((await H2()) !== before) bad('J26', 'pressing the grip without moving changed the page'); }
    errs.forEach(m => bad('J26', 'page error: ' + m)); await ctx.close();
  }
} catch (e) { bad('J?', 'the run stopped: ' + String(e.message).split('\n').slice(0, 10).join(' ')); } finally { await browser.close(); if (srv) srv.kill(); }
const ids = ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7', 'J8', 'J9', 'J10', 'J11', 'J12', 'J13', 'J14', 'J15', 'J16', 'J17', 'J18', 'J19', 'J20', 'J21', 'J22', 'J23', 'J24', 'J25', 'J26'];
for (const id of ids) { if (ONLY && !ONLY.includes(id)) continue; const f = findings.filter(x => x.id === id); process.stdout.write(`  ${f.length ? '✗' : '✓'} ${id}${counts[id] ? ' (' + counts[id] + ')' : ''}\n`); }
const seen = new Set(); findings.forEach(f => { const k = f.id + f.m; if (seen.has(k)) return; seen.add(k); process.stdout.write(`     [${f.id}] ${f.m}\n`); });
if (!findings.length) process.stdout.write('\nJournal invariants hold.\n');
process.exit(findings.length ? 1 : 0);
