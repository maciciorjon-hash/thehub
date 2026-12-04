// Labbook looks like one product — the classes of inconsistency Jon found by eye, as checks that run every time.
//
// 2026-10-13: "check los experimentos visualmente, tamaños de letra, ticks, dibujos, líneas, cuadros… homogeneiza todo".
// Each check below is a CLASS of difference that was on screen at once — measured, not looked at — and each was proven by
// putting the old rule back (see the notes in docs/CLAUDE_REFERENCE.md › *Labbook, one hand*):
//
//   T1  one tick            a step / week tick is a circle of one size per role, carries no ✓ glyph, and a
//                           done one is accent-filled and draws the same mask check (it was three shapes, six sizes, and
//                           a ✓ from whichever font was nearest, in a literal #5e87c5 that stayed light blue in dark)
//   T2  one checkbox        every checkbox is the same 16px square drawn with the same check
//   T3  one section heading Setup, Steps, Observations, Files, Report share size / weight / colour and a rule under them
//   T4  setup cells align   the values of one row of the Setup grid share a baseline however long the labels are
//   T5  one left edge       the experiment's action rows start at the same x, and the first icon stands under the title
//   T6  no typed chevrons   no ‹ › glyph button, and no text off the nine-step type scale (an 18px ‹ ›)
//   T7  no ▸ on a toggle    "+ Add plate" and "Fold done days" disclose nothing
//   T8  one height per kind small bordered chips are 24, icon / row buttons 28, toolbar controls 32 (--tb-h)
//   T9  one step title      a step's name is the same size in the experiment and in the Journal
//   T10 week banner         "Still outstanding" sits on the grid's margins, not the pane's edge
//   T11 day header          the plan chip is a chip on the day's line, not a bar across the page
//   T12 tick is flush       the first tick of a day starts where the section headings and the rules do
//   T13 designer foot       a row of design cards has its buttons on one line
//   T14 drawn marks         an outcome's mark (chip, list, band, picker) is an svg, never a typed ✓ × ~ ?
//   T15 step text = menu    a step's title, its text and its calculator's amounts are the size of the side menu beside it (13px), and the step's
//                           (T1 holds the tick at the list's 20px): 15px text and a 28px tick read as a louder document than the menus (Jon, 2026-10-14)
//   T16 setup rows align    in the setup editor the plate note ("96 compounds · 20 per 384-well plate → 10 plates") is its own line, not inside a
//                           field's cell: inside, that one cell was taller than its row-mates and their inputs floated away from their captions
//                           (Jon, SP_D2B20261014)
//   T17 setup under headings a setup of seven questions or more is said under headings (Plate and cells · Constructs · Compounds · Dosing ·
//                           Readout), every question under the heading of its own kind, none lost and none twice — in New experiment and in the
//                           setup editor. It was one grid of thirteen unlike boxes, a checkbox and a pipetting limit mixed in with the plate
//                           (Jon, 2026-10-19: "desordenado, agrupa")
//   T23 toggles in a setup  a setup's tick-boxes ("Run each series down the rows", "Leave the outer rows empty") are rows of their own, the width of the grid and starting at its
//                           left edge, under "Plate layout" with their sentence under them. align-self:end, meant to sit a box on its neighbours' input line, threw the
//                           row against the right edge inside the question's flex column, and the toggles landed in "Other", under nothing (Jon, 2026-11-25)
//   T18 one sheet, centred  the Journal page, the Planner's Day and its Week are the same sheet (a bordered .nb-page on the grey desk), centred in
//                           the pane with desk down both sides — the Journal's sat against the left edge and the Planner had no sheet, so the
//                           margins of a wide screen were empty white (Jon, 2026-10-19)
//   T19 Today is one size  on Today and the Journal's day, what a due step shows (its recipe, its list) and the line of the experiment above it
//                           (project, code, title) are one size, the step title's 13px. The recipe's lead line and the experiment line were 12 beside
//                           13px amounts and a 13px list: three sizes in one card (Jon, 2026-10-21). Captions (11px) are a tier of their own
//   T20 one line per row    in a task row, the tick, the urgent mark, the date chip and the text sit on one line (their centres within 1px), and the
//                           project, code and title of an experiment's header share one text centre. The date chip was a pill with its own margin and
//                           sat 4px below the task text beside it; the code link's dashed border made it 1px taller than its neighbours (Jon, 2026-10-28)
//   T21 one left edge       a carried-over step's tick stands where a due step's tick does — on a phone the due rows had their 10px inset and the
//                           carried-over ones did not, so the two lists of ticks were 10px apart (Jon, 2026-10-28)
//   T22 a protocol step is a step  a step written from an Archive protocol says its lines like any other step: its size, no tick on a line (the step's own
//                           tick records it), its value boxes in the text's font, its notes and tables drawn. It sat outside `.rt`, so it came out at
//                           15px with bare tables, monospace boxes and a circle on every line (Jon, 2026-11-30)
//   T24 an Archive calculator opens  its boxes fold behind the same "Inputs" button as a native calculator's, headings and all. They were hidden by
//                           the fold with no button to open them, so the BCA concentration could not be typed; the box headings stayed (Jon, 2026-11-30)
//   T25 inputs are not a step   the western set-up is a panel: no tick, no wait, not in any count or due list, one line while hidden with its button on
//                           screen. It was drawn as a step, with a tick, and left an empty text box under it (Jon, 2026-12-04: "eso no es un checklist")
//   T26 one size in an experiment  Observations (text, headings, tables), results tables, footnotes and calculator headings are the side menu's size, a
//                           list inside a step is lettered, a sample name does not break in two, and a run with a table never says it has no results
//                           (Jon, 2026-12-04: "la letra no es homogénea, cambios de tamaño, malas enumeraciones"; they were 15, 12 and 11px)
//   T27 step sentences read right  no preset ships "4 wells bait-line wells", "(1 plates", two sentences run together or a placeholder printing as
//                           "<code>_Picklist.csv", and a run made with them is put right on load, its figures untouched
//
//   node tools/labbook_style_invariants.mjs [--url=URL] [--only=T1,T5]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import net from 'node:net';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ONLY = args.only ? String(args.only).split(',') : null;
const freePort = () => new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
async function waitHttp(url, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const r = await fetch(url); if (r.ok) return; } catch (e) {} await new Promise(r => setTimeout(r, 120)); } throw new Error('server did not come up: ' + url); }

// The notebook, in the page: four runs from the presets (the same fixture tools/labbook_desktop_sweep.mjs uses).
const SEED = `(function(){
  var P=(LB.data.projects||[]).find(function(p){ return (p.sections||[]).length; }), S=P.sections[0], out={};
  function mk(key,code,start,setup){
    var tpl=LB.data.presets[key]; if(!tpl) return null;
    var su=Object.assign({},setupDefaultsFor(key),JSON.parse(JSON.stringify(tpl.setup||{})),setup||{});
    var before={}; Object.keys(LB.data.experiments).forEach(function(k){ before[k]=1; });
    buildExperimentFrom({pid:P.id,sid:S.id,key:key,tpl:tpl,startDate:start,type:presetBase(key),title:tpl.title||key,code:code,setup:su,plate:true});
    return Object.values(LB.data.experiments).filter(function(x){ return !before[x.id]; })[0]||null; }
  function day(n){ return addDays(todayStr(),n); }
  out.spark=mk('NB_SPARK_SCREEN96','ST_NB_SPARK',day(0),{nConc:3,nReps:2,topUM:100,df:3});
  /* three days before this week's Monday: a step left over from last week on every weekday (day(-2) was last week only on Mon/Tue, so T10 had nothing to measure from Wednesday on) */
  out.ctg=mk('CTG','ST_CTG',addDays(wkMonday(todayStr()),-3));
  out.bio=mk('NB_BIO_RTX96','ST_NB_BIO',day(-6));
  out.wb=mk('WB','ST_WB',day(-1));
  [out.ctg,out.bio].forEach(function(e,i){ if(!e) return; (e.blocks||[]).forEach(function(b,j){ if(i===1||j<1){ b.done=true; b.completedAt=Date.now()-86400000; } }); });
  if(out.bio){ out.bio.status='done'; out.bio.outcome={verdict:'worked',text:'Fixture.'}; out.bio.aim='Does the fixture render?'; }
  var D=todayStr(); addPlannerTask(D,'Order plasmid prep kit'); addPlannerTask(D,'Book the plate reader');
  var ts=plannerTasks(); var first=Object.keys(ts)[0]; if(first) togglePlannerTask(first);
  ts.late_fix={id:'late_fix',date:addDays(D,-1),text:'Late urgent task',done:false,urgent:true,created:Date.now()};   // a dated, late, urgent one: the row with every leading mark
  save();
  var ids={}; Object.keys(out).forEach(function(k){ if(out[k]) ids[k]=out[k].id; }); return ids; })()`;

// What every check shares, inside the page.
const LIB = `(function(){
  var FS={10:1,11:1,12:1,13:1,15:1,17:1,20:1,26:1,38:1};
  window.__st={
    vis:function(e){ var r=e.getBoundingClientRect(); if(!r.width||!r.height) return false; var cs=getComputedStyle(e); return cs.visibility!=='hidden'&&cs.display!=='none'; },
    cls:function(e){ var c=(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||''; return e.tagName.toLowerCase()+(c?'.'+String(c).trim().split(/\\s+/).join('.'):''); },
    color:function(v){ var p=document.createElement('i'); p.style.cssText='position:fixed;left:-99px;background-color:'+v; document.body.appendChild(p); var c=getComputedStyle(p).backgroundColor; p.remove(); return c; },
    all:function(sel,root){ return [].slice.call((root||document).querySelectorAll(sel)).filter(window.__st.vis); },
    quiet:function(){ document.querySelectorAll('*').forEach(function(e){ e.style.transition='none'; }); },
    off:function(root){ var out=[]; root.querySelectorAll('*').forEach(function(e){ if(e.closest('svg,.pp-grid,.pl-grid')||!window.__st.vis(e)) return;   /* text drawn inside a picture (a plate well) is sized against the picture */
      var own=''; for(var i=0;i<e.childNodes.length;i++) if(e.childNodes[i].nodeType===3) own+=e.childNodes[i].nodeValue; own=own.trim(); if(!own) return;
      var fs=Math.round(parseFloat(getComputedStyle(e).fontSize)*10)/10; if(!FS[fs]) out.push(window.__st.cls(e)+' '+fs+'px "'+own.slice(0,16)+'"'); }); return out; }
  };
  window.__st.quiet(); return true; })()`;

const SCENES = {
  exp_planned: `openExp(window.__SW.spark)`,
  exp_running: `openExp(window.__SW.ctg)`,
  exp_done: `openExp(window.__SW.bio)`,
  journal_day: `openDayPage(todayStr())`,
  planner_today: `selectNode('journal')`,
  // an experiment made from an Archive protocol due today and open
  planner_proto: `(function(){ var P=LB.data.projects.filter(function(x){ return (x.sections||[]).length; })[0], key='AL_SUREFIRE384', tpl=LB.data.presets[key], before={};
    Object.keys(LB.data.experiments).forEach(function(k){ before[k]=1; });
    buildExperimentFrom({pid:P.id,sid:P.sections[0].id,key:key,tpl:tpl,startDate:todayStr(),type:'EXP',title:'proto tick',code:'ST_PROTO',setup:setupDefaultsFor(key),plate:false});
    var e=Object.values(LB.data.experiments).filter(function(x){ return !before[x.id]; })[0], b=e.blocks[0];
    b.proto={pid:'alphalisa',protoName:'AlphaLISA',stageId:'s2',v:1,name:b.title,variant:'inhouse',body:[{t:'note',html:'A note.'},{t:'table',headers:['Reagent'],rows:[['Beads']]},{t:'steps',ordered:true,items:[
      {id:'a.1',html:'Replace the DMEM with <strong>{{p.treatVol}}</strong> of DMEM.',params:{treatVol:{type:'vol',value:36,unit:'\\u00b5L',label:'Treatment volume'}}},{id:'a.2',html:'Treat.',params:{}}]}]};
    delete b.tpl; b.html=''; selectNode('journal');
    /* one step due: Today opens it on its own */ })()`,
  planner_today_phone: `selectNode('journal')`,   // the same screen at 390px wide (the runner resizes for any scene ending in _phone)
  week: `selectNode('week')`,
  exps: `selectNode('exps')`,
  designer: `selectNode('design')`,
  new_exp: `(function(){ var p=LB.data.projects.filter(function(x){ return (x.sections||[]).length; })[0]; selectNode('expsec',p.id,p.sections[0].id); openNew(); })()`,
  setup_editor: `openSetupEditor(window.__SW.spark)`,
  pdf_export: `openPdfExport({kind:'exp',id:window.__SW.spark})`,
  outcome_picker: `askOutcome(window.__SW.spark)`,
  /* a D2B-style screen, the one whose setup carries the "Total compounds" field and the plate note under it; last, because it stays in the notebook */
  /* a manual HiBiT screen: Dosing plus the two plate-layout toggles; last-but-one, it too stays in the notebook */
  setup_editor_hb: `(function(){ LB.data.experiments.x_hb={id:'x_hb',type:'HB',name:'HiBiT fixture',blocks:[],
    setup:{format:'96',cellLine:'hela',cellsPerWell:3000,nPlates:1,treatH:6,dosing:'Manual (serial dilution)',topConc:20000,df:3,nPoints:7,nReps:2,seriesDown:false,edgeRows:true,vehicle:'DMSO'}}; openSetupEditor('x_hb'); })()`,
  setup_editor_plates: `(function(){ LB.data.experiments.x_plates={id:'x_plates',type:'D2B',name:'Plates fixture',blocks:[],
    setup:{format:'384',cellLine:'hela',cellsPerWell:4000,nPlates:10,nCompounds:20,nTotal:96,nConc:7,nReps:2,dmsoMax:0.25,treatH:6}}; openSetupEditor('x_plates'); })()`,
};
// an Archive calculator on a step of an experiment; the schema is stubbed, so the check does not depend on the Archive being in the page
SCENES.exp_arc_calc = `(function(){ var e=LB.data.experiments[window.__SW.ctg], b=e.blocks[e.blocks.length-1];
  _arcSchemaCache.stub=[{title:'Lysate',groups:[{label:'From your BCA',fields:[{id:'tk-conc',label:'Concentration',type:'number',value:'2'}]}]}];
  b.calc={kind:'archive',pid:'stub',inputs:{},recipe:'<p>Lysate</p>'}; b.done=false; openExp(e.id); setTimeout(function(){ document.querySelectorAll('.bench-group').forEach(function(g){ g.classList.remove('closed'); }); },100); })()`;
SCENES.exp_wb = `(function(){ openExp(window.__SW.wb); setTimeout(function(){ document.querySelectorAll('.bench-group.folded .bench-day').forEach(function(h){ h.click(); });
  var t=document.querySelector('.bench-inputs .blk-calc.open .lean-tog'); if(t) t.click(); },150); })()`;
SCENES.exp_sizes = `(function(){ var e=LB.data.experiments[window.__SW.ctg];
  e.html='<h3>Hypothesis</h3><p>Text.</p><table><tbody><tr><td>cell</td></tr></tbody></table><table class="lb-table"><tbody><tr><td>cell</td></tr></tbody></table>';
  e.integration={tables:[{label:'BCA',columns:['Sample','Wells','Avg','Assay conc','Dilution','Final conc','Protein','Water','Note'],rows:[['Sample 12','F04 F05','0.540','0.352','10','3.522','45.42','34.58','']]}]};
  var b=e.blocks[0]; delete b.tpl; b.done=false; b.html='<ol><li>Add:<ol><li>one</li></ol></li></ol><p class="lb-fn">Footnote.</p>';
  openExp(e.id); setTimeout(function(){ document.querySelectorAll('.bench-group.folded .bench-day').forEach(function(h){ h.click(); }); },150); })()`;
SCENES.planner_proto_phone = SCENES.planner_proto;   // the same screen at 390px

// Each check: which scenes, and a function (run in the page) returning a list of findings.
const CHECKS = [
  ['T1', ['exp_planned', 'exp_running', 'exp_done', 'journal_day', 'planner_today', 'week'], `(function(){ var S=__st, bad=[], html=document.documentElement, was=html.getAttribute('data-theme');
    ['light','dark'].forEach(function(th){ html.setAttribute('data-theme',th); S.quiet(); var ACC=S.color('var(--accent)');
      S.all('.blk-done,.wk-cb').forEach(function(e){ var cs=getComputedStyle(e), r=e.getBoundingClientRect(), c=S.cls(e)+' ('+th+')';
        if(!(cs.borderTopLeftRadius==='50%'||parseFloat(cs.borderTopLeftRadius)>=r.width/2-.5)) bad.push(c+' is not a circle ('+cs.borderTopLeftRadius+')');
        if((e.textContent||'').trim()) bad.push(c+' carries a glyph "'+e.textContent.trim()+'" instead of the drawn check');
        var want=e.classList.contains('blk-done')?20:16;
        if(Math.abs(r.width-want)>.6||Math.abs(r.height-want)>.6) bad.push(c+' is '+r.width+'x'+r.height+', a tick here is '+want);
        var on=e.classList.contains('on')||!!e.closest('.nbt.done,.wk-blk.done,.wk-task.done');
        if(on){ var af=getComputedStyle(e,'::after'); if(!/url\\(/.test(af.webkitMaskImage||af.maskImage||'')) bad.push(c+' is done and draws no check');
          if(cs.backgroundColor!==ACC) bad.push(c+' is done but filled '+cs.backgroundColor+', not the accent '+ACC); } }); });
    html.setAttribute('data-theme',was||'light'); S.quiet(); return bad.slice(0,8); })()`],
  ['T2', ['new_exp', 'setup_editor', 'pdf_export'], `(function(){ var S=__st, bad=[];
    S.all('input[type=checkbox]').forEach(function(e){ var cs=getComputedStyle(e), r=e.getBoundingClientRect();
      if(cs.appearance!=='none'&&cs.webkitAppearance!=='none') bad.push(S.cls(e)+' is the browser checkbox');
      if(Math.abs(r.width-16)>.6||Math.abs(r.height-16)>.6) bad.push(S.cls(e)+' is '+r.width+'x'+r.height+', a checkbox is 16x16'); }); return bad; })()`],
  ['T3', ['exp_planned', 'exp_done'], `(function(){ var S=__st, bad=[], seen={}, ref=null;
    S.all('.exp-sec-h').forEach(function(h){ var t=h.querySelector('.exp-sec-t'); if(!t) return; var cs=getComputedStyle(t), k=cs.fontSize+'/'+cs.fontWeight+'/'+cs.color;
      seen[t.textContent.trim()]=k; if(ref===null) ref=k; if(k!==ref) bad.push('"'+t.textContent.trim()+'" is '+k+' where the first heading is '+ref);
      if(parseFloat(getComputedStyle(h).borderBottomWidth)<1) bad.push('"'+t.textContent.trim()+'" has no rule under it'); });
    ['Setup','Steps','Observations','Files','Report'].forEach(function(n){ if(!seen[n]) bad.push('no "'+n+'" section heading'); }); return bad; })()`],
  ['T4', ['exp_planned', 'exp_done'], `(function(){ var S=__st, bad=[], rows={};
    S.all('.exh-setup-i').forEach(function(c){ var k=Math.round(c.getBoundingClientRect().top/4); (rows[k]=rows[k]||[]).push(c); });
    Object.keys(rows).forEach(function(k){ var cells=rows[k]; if(cells.length<2) return; var bs=cells.map(function(c){ return Math.round(c.querySelector('span').getBoundingClientRect().bottom); });
      if(Math.max.apply(null,bs)-Math.min.apply(null,bs)>1) bad.push('a Setup row has values at '+bs.join(', ')+' — its labels wrap differently and the values do not share a line'); });
    if(S.all('.exh-setup-i').length&&!S.all('.exh-setup-hd.exp-sec-h').length) bad.push('Setup is not a section heading');
    var cs=S.all('.exh-setup-i'); cs.forEach(function(c){ if(parseFloat(getComputedStyle(c).borderBottomWidth)>0) bad.push('a Setup cell draws its own rule (it stops short under an incomplete last row)'); }); return bad.slice(0,6); })()`],
  ['T5', ['exp_planned', 'exp_running', 'exp_done'], `(function(){ var S=__st, bad=[], rows={};
    S.all('.exh-exp .exh-top .exh-grp .exh-act').forEach(function(b){ var r=b.getBoundingClientRect(); var k=Math.round(r.top/12); (rows[k]=rows[k]||[]).push(r.left); });
    var lefts=Object.keys(rows).map(function(k){ return Math.min.apply(null,rows[k]); });
    if(lefts.length>1&&Math.max.apply(null,lefts)-Math.min.apply(null,lefts)>1) bad.push('the action rows start at x '+lefts.map(Math.round).join(' / ')+' — they should share one left edge');
    var t=document.querySelector('.exh-exp .exh-title'), a=S.all('.exh-exp .exh-top .exh-grp .exh-act svg')[0];
    if(t&&a){ var d=a.getBoundingClientRect().left-t.getBoundingClientRect().left; if(d<-1||d>9) bad.push('the first action icon is '+Math.round(d)+'px from the title edge'); }
    return bad; })()`],
  ['T6', ['exp_planned', 'exp_running', 'exp_done', 'journal_day', 'planner_today', 'week', 'exps', 'designer', 'new_exp'], `(function(){ var S=__st, bad=[];
    S.all('button').forEach(function(b){ var t=(b.textContent||'').trim(); if(/^[‹›<>«»]$/.test(t)) bad.push(S.cls(b)+' draws "'+t+'" as text; use the chevron svg'); });
    var root=document.querySelector('.modal-back.open')||document.body; S.off(root).forEach(function(x){ bad.push('off the type scale: '+x); }); return bad.slice(0,8); })()`],
  ['T7', ['exp_planned', 'exp_running', 'exp_done'], `(function(){ var S=__st, bad=[];
    S.all('.lean-tog').forEach(function(b){ var c=getComputedStyle(b,'::before').content; if(c&&c!=='none'&&c!=='normal'&&c!=='""') bad.push(S.cls(b)+' "'+b.textContent.trim()+'" has a glyph '+c+' in front of it'); }); return bad; })()`],
  ['T8', ['exp_planned', 'exp_running', 'exp_done', 'journal_day', 'week', 'exps'], `(function(){ var S=__st, bad=[];
    var H={'.lean-tog':24,'.dfx-open':24,'.dfx-snooze:not(.bench-photo):not(.bench-more):not(.bench-read)':24,'.jr-today':24,'.xv-add':24,
           '.exh-act':28,'.bench-photo':28,'.bench-more':28,'.bench-hd .bench-read':28,'.due-hd .bench-read':24,'.blk-wait':28,'.rep-x':28,'.pub-btn':28,
           '.xv-q':32,'.xv-filters':32,'.xv-top > .xv-f':32,'.xv-new':32,'.wk-nav > button':32,'.wk-nav .jr-seg':32};
    Object.keys(H).forEach(function(s){ S.all(s).forEach(function(e){ var h=e.getBoundingClientRect().height; if(Math.abs(h-H[s])>1.2) bad.push(S.cls(e)+' "'+(e.textContent||'').trim().slice(0,14)+'" is '+Math.round(h)+'px high, '+s+' is '+H[s]); }); });
    return bad.slice(0,8); })()`],
  ['T9', ['exp_running', 'journal_day'], `(function(){ var S=__st, bad=[];
    S.all('.dfx-blk-t,.dfx-blk-t2').forEach(function(e){ var fs=getComputedStyle(e).fontSize, fw=getComputedStyle(e).fontWeight; if(fs!=='13px'||+fw<600) bad.push('a step title is '+fs+'/'+fw+' in '+S.cls(e.parentElement)+', it is 13px/600 everywhere'); }); return bad.slice(0,4); })()`],
  ['T10', ['week'], `(function(){ var S=__st, bad=[]; var od=S.all('.wk-od')[0], cols=S.all('.wk-col'); if(!od||!cols.length) return ['the Week fixture has no outstanding step to measure'];
    var a=od.getBoundingClientRect(), f=cols[0].getBoundingClientRect(), l=cols[cols.length-1].getBoundingClientRect();
    if(Math.abs(a.left-f.left)>1.5||Math.abs(a.right-l.right)>1.5) bad.push('the outstanding banner spans '+Math.round(a.left)+'–'+Math.round(a.right)+' and the grid '+Math.round(f.left)+'–'+Math.round(l.right)); return bad; })()`],
  ['T11', ['exp_done'], `(function(){ var S=__st, bad=[]; S.all('.bench-day').forEach(function(h){ var p=h.querySelector('.dg-plan'), d=h.querySelector('.dg-day'); if(!p||!d) return;
      var pr=p.getBoundingClientRect(), hr=h.getBoundingClientRect(), dr=d.getBoundingClientRect();
      if(pr.width>hr.width*.6) bad.push('the plan chip is '+Math.round(pr.width)+'px of a '+Math.round(hr.width)+'px day header: a bar, not a chip');
      if(Math.abs(pr.top+pr.height/2-(dr.top+dr.height/2))>6) bad.push('the plan chip is not on the Day pill\\'s line'); }); return bad; })()`],
  ['T12', ['exp_done', 'exp_running'], `(function(){ var S=__st, bad=[]; var tk=S.all('.bench-row .blk-done')[0], h=S.all('.exp-sec-h')[0]; if(!tk||!h) return bad;
    if(matchMedia('(hover:hover)').matches){ var d=tk.getBoundingClientRect().left-h.getBoundingClientRect().left; if(Math.abs(d)>1.5) bad.push('the first tick is '+Math.round(d)+'px from the section edge (the drag handle used to leave a gap there)'); } return bad; })()`],
  ['T13', ['designer'], `(function(){ var S=__st, bad=[], rows={};
    S.all('.dg-card').forEach(function(c){ var k=Math.round(c.getBoundingClientRect().top/6); var a=c.querySelector('.dg-act'); if(a) (rows[k]=rows[k]||[]).push(Math.round(a.getBoundingClientRect().bottom)); });
    Object.keys(rows).forEach(function(k){ var b=rows[k]; if(b.length>1&&Math.max.apply(null,b)-Math.min.apply(null,b)>1) bad.push('design cards in one row have their buttons at '+b.join(' / ')); }); return bad; })()`],
  ['T15', ['exp_planned', 'exp_running', 'exp_done'], `(function(){ var S=__st, bad=[], n=0; var menu=S.all('.proj-name')[0]; if(!menu) return ['no side menu on this screen to measure against'];
    var want=getComputedStyle(menu).fontSize;
    [['.bench-row .dfx-blk-t','a step title'],['.bench-row .rt.dfx-blk','a step text'],['.bench-row .cc-amt','a calculator amount']].forEach(function(x){
      S.all(x[0]).slice(0,6).forEach(function(e){ n++; var fs=getComputedStyle(e).fontSize; if(fs!==want) bad.push(x[1]+' is '+fs+' where the side menu is '+want); }); });
    if(!n) bad.push('no step on this screen to measure'); return bad.slice(0,5); })()`],
  ['T19', ['planner_today', 'journal_day'], `(function(){ var S=__st, bad=[], n=0, t=S.all('.dfx-blk-t')[0]; if(!t) return ['no due step on this screen to measure'];
    document.querySelectorAll('.due-row').forEach(function(r){ if(!r.classList.contains('open')&&typeof dueToggle==='function') dueToggle(r); }); S.quiet();
    var want=getComputedStyle(t).fontSize;
    [['.day-exp-hd .dfx-proj','the project name'],['.day-exp-hd .dfx-code','the experiment code'],['.day-exp-hd .dfx-title','the experiment title'],['.due-row .dfx-recipe','a due step\\'s recipe'],['.due-row .dfx-recipe .cc-amt','a recipe amount'],['.due-row .rt.dfx-blk li','a step list item']].forEach(function(x){
      S.all(x[0]).slice(0,4).forEach(function(e){ n++; var fs=getComputedStyle(e).fontSize; if(fs!==want) bad.push(x[1]+' is '+fs+' where the step title is '+want); }); });
    if(!n) bad.push('nothing to measure on this screen'); return bad.slice(0,5); })()`],
  ['T16', ['setup_editor_plates'], `(function(){ var S=__st, bad=[], rows={}, host=document.getElementById('es-fields'); if(!host) return ['no setup editor'];
    if(!S.all('.sf-derived',host).length) bad.push('the plate note is not on screen, so there is nothing to measure');
    S.all('label .sf-derived',host).forEach(function(n){ if(!n.closest('.sf-list')) bad.push('the plate note sits inside a field cell and makes it taller than its row'); });
    S.all('label.ci-f',host).forEach(function(l){ var i=l.querySelector('input,select'); if(!i) return; var k=Math.round(l.getBoundingClientRect().top/4); (rows[k]=rows[k]||[]).push(Math.round(i.getBoundingClientRect().bottom)); });
    Object.keys(rows).forEach(function(k){ var b=rows[k]; if(b.length>1&&Math.max.apply(null,b)-Math.min.apply(null,b)>1) bad.push('one row of the setup has its inputs at '+b.join(' / ')); }); return bad; })()`],
  ['T17', ['new_exp', 'setup_editor'], `(function(){ var bad=[], hosts=[['nm-setup','New experiment'],['es-fields','the setup editor']];
    hosts.forEach(function(h){ var host=document.getElementById(h[0]); if(!host||!host.offsetParent) return;
      var all=[].slice.call(host.querySelectorAll('[data-sf]')), ids=all.map(function(n){ return n.getAttribute('data-sf'); });
      var want=h[0]==='nm-setup'?setupFieldsFor(document.getElementById('nm-type').value,NM_SETUP).length:_setupQs(LB.data.experiments[ES_EXP].type,ES_HIDE,ES_ADD,ES_SETUP).length;
      if(all.length!==want) bad.push(h[1]+': '+all.length+' questions on screen, the setup asks '+want);
      if(ids.length!==new Set(ids).size) bad.push(h[1]+': a question is on screen twice');
      var grps=[].slice.call(host.querySelectorAll('.su-grp'));
      if(want>=7&&grps.length<2) bad.push(h[1]+': '+want+' questions in one undivided grid');
      if(want<7&&grps.length) bad.push(h[1]+': '+want+' questions do not need headings');
      var order=SETUP_GROUPS.map(function(g){ return g[1]; }), last=-1;
      grps.forEach(function(g){ var t=g.querySelector('.su-gh').textContent, i=order.indexOf(t); if(i<=last) bad.push(h[1]+': heading "'+t+'" is out of order'); last=i;
        [].slice.call(g.querySelectorAll('[data-sf]')).forEach(function(n){ var k=n.getAttribute('data-sf'), kind=SETUP_GROUPS.filter(function(x){ return x[0]===(SETUP_GROUP_OF[k]||'more'); })[0][1];
          if(kind!==t) bad.push(h[1]+': "'+k+'" is under "'+t+'", it is a "'+kind+'" question'); }); });
      if(grps.length&&!grps.some(function(g){ return g.querySelector('[data-sf="format"]'); })) bad.push(h[1]+': the plate format is not under a heading'); });
    return bad; })()`],
  ['T23', ['setup_editor_hb'], `(function(){ var bad=[], host=document.getElementById('es-fields'); if(!host) return ['no setup editor'];
    var chk=[].slice.call(host.querySelectorAll('label.ci-f.chk')); if(!chk.length) return ['no toggle on screen to measure'];
    chk.forEach(function(l){ var grid=l.closest('.cc-inputs'), g=l.closest('.su-grp'), r=l.getBoundingClientRect(), gr=grid.getBoundingClientRect(), t=(l.querySelector('.chk-t')||l).textContent.trim().slice(0,24);
      if(Math.abs(r.left-gr.left)>1.5) bad.push('the toggle "'+t+'" starts '+Math.round(r.left-gr.left)+'px from the grid\\'s left edge (it was thrown to the right)');
      if(Math.abs(r.right-gr.right)>1.5) bad.push('the toggle "'+t+'" ends '+Math.round(gr.right-r.right)+'px short of the grid\\'s right edge');
      var first=grid.querySelector('input:not([type=checkbox]),select,textarea'); if(first&&Math.abs(first.getBoundingClientRect().left-gr.left)>1.5) bad.push('the fields of the group do not start at the grid edge');
      var k=l.querySelector('input').getAttribute('data-sf'), h=g&&g.querySelector('.su-gh'); if((k==='seriesDown'||k==='edgeRows')&&(!h||h.textContent!=='Plate layout')) bad.push('"'+k+'" is a plate-layout toggle and is under "'+(h&&h.textContent)+'"');
      var hint=l.querySelector('.chk-h'), tit=l.querySelector('.chk-t'); if(hint&&tit&&hint.getBoundingClientRect().top<tit.getBoundingClientRect().bottom-1) bad.push('the sentence under "'+t+'" is not under it'); });
    return bad.slice(0,6); })()`],
  ['T18', ['journal_day', 'planner_today', 'week'], `(function(){ var bad=[], pane=document.getElementById('pane-ed'), sh=pane.querySelector('.nb-page'); if(!sh) return ['no sheet on this screen'];
    var pr=pane.getBoundingClientRect(), r=sh.getBoundingClientRect(), L=r.left-pr.left, R=pr.right-r.right, desk=sh.closest('.nb-desk,.wk-desk');
    if(Math.abs(L-R)>20) bad.push('the sheet is not centred: '+Math.round(L)+'px of desk on the left, '+Math.round(R)+'px on the right');
    if(L<12) bad.push('the sheet touches the pane edge ('+Math.round(L)+'px)');
    if(!desk||getComputedStyle(desk).backgroundColor===getComputedStyle(pane).backgroundColor) bad.push('the sheet is not on the grey desk');
    if(getComputedStyle(sh).backgroundColor!==getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()&&!/^rgb/.test(getComputedStyle(sh).backgroundColor)) bad.push('the sheet has no paper colour');
    if(parseFloat(getComputedStyle(sh).borderTopWidth)<1) bad.push('the sheet has no border'); return bad; })()`],
  ['T14', ['exp_done', 'outcome_picker'], `(function(){ var S=__st, bad=[], n=0;
    S.all('.oc-chip i,.xv-oc,.oc-band .oc-v i,.dlg-item .ic').forEach(function(e){ n++; var t=(e.textContent||'').trim();
      if(e.closest('.dlg-item')&&!e.closest('.dlg-item').querySelector('.ic-svg')&&/^[✓×~?–]$/.test(t)&&!/Not yet/.test(e.closest('.dlg-item').textContent)) bad.push('the outcome picker draws "'+t+'" as text');
      if(!e.closest('.dlg-item')){ if(t) bad.push(S.cls(e)+' draws "'+t+'" as text'); if(!e.querySelector('svg')) bad.push(S.cls(e)+' has no drawn mark'); } });
    if(!n) bad.push('no outcome mark on this screen to measure'); return bad.slice(0,5); })()`],
  ['T20', ['planner_today', 'planner_today_phone'], `(function(){ var S=__st, bad=[], n=0;
    function line(e){ var rg=document.createRange(); rg.selectNodeContents(e); var rs=rg.getClientRects(); if(!rs.length) return null; return rs[0].top+rs[0].height/2; }
    function box(e){ var r=e.getBoundingClientRect(); return r.top+r.height/2; }
    S.all('.nbt').forEach(function(row){ var tx=row.querySelector('.nbt-tx>span'); if(!tx) return; var want=line(tx); if(want===null) return;
      [['.wk-cb','the tick',box],['.nbt-urg','the urgent mark',box],['.carry-from','the date chip',box]].forEach(function(x){ var e=row.querySelector(x[0]); if(!e) return; n++;
        var d=Math.abs(x[2](e)-want); if(d>1) bad.push(x[1]+' is '+d.toFixed(1)+'px off the line of its task text ("'+tx.textContent.slice(0,18)+'")'); }); });
    S.all('.day-exp-hd').forEach(function(h){ var ref=null;
      ['.dfx-proj','.dfx-code','.dfx-title'].forEach(function(sel){ var e=h.querySelector(sel); if(!e) return; var c=line(e); if(c===null) return; n++;
        if(ref===null) ref=c; else if(Math.abs(c-ref)>.3) bad.push(sel+' is '+Math.abs(c-ref).toFixed(1)+'px off the text line of its experiment header'); }); });
    if(!n) bad.push('no task row or experiment header to measure'); return bad.slice(0,5); })()`],
  ['T21', ['planner_today', 'planner_today_phone'], `(function(){ var S=__st, bad=[];
    var due=S.all('.dfx-blk-hd .blk-done'), carry=S.all('.day-carry-hd .blk-done');
    if(!due.length||!carry.length) return ['needs a due step and a carried-over one on this screen ('+due.length+' / '+carry.length+')'];
    var want=Math.round(due[0].getBoundingClientRect().left*10)/10;
    carry.forEach(function(e){ var l=Math.round(e.getBoundingClientRect().left*10)/10; if(Math.abs(l-want)>.6) bad.push('a carried-over tick stands at x='+l+' where a due step\\'s tick stands at x='+want); });
    return bad.slice(0,3); })()`],
  ['T22', ['planner_proto', 'planner_proto_phone'], `(function(){ var S=__st, bad=[], li=S.all('.pblk .psteps>li'), px=function(e){ return Math.round(parseFloat(getComputedStyle(e).fontSize)*10)/10; };
    if(!li.length) return ['no protocol line on this screen: the Archive-protocol step is not open on Today'];
    // the reference is an ordinary step's text, drawn beside it (a phone gives both another size)
    var ref=document.createElement('div'); ref.className='rt dfx-blk'; ref.innerHTML='<ol><li>x</li></ol>'; li[0].closest('.pblk').parentNode.appendChild(ref); var want=px(ref.querySelector('li')); ref.remove();
    li.forEach(function(l){ if(px(l)!==want) bad.push('a protocol line is '+px(l)+'px, the text of an ordinary step beside it is '+want);
      [].forEach.call(l.querySelectorAll('button'),function(t){ var cs=getComputedStyle(t); if(parseFloat(cs.borderTopWidth)>0&&parseFloat(cs.borderTopLeftRadius)>=6) bad.push('a protocol line carries a tick'); });
      [].forEach.call(l.querySelectorAll('input'),function(i){ if(getComputedStyle(i).fontFamily!==getComputedStyle(l).fontFamily) bad.push('a value box in a protocol line is in another font'); }); });
    var n=S.all('.pblk .lb-note')[0], td=S.all('.pblk .lb-table td')[0];
    if(!n||!td) return bad.concat(['the scene has no protocol note or table to measure']);
    if(parseFloat(getComputedStyle(n).borderLeftWidth)<2) bad.push('a protocol note is drawn as bare text');
    if(!(parseFloat(getComputedStyle(td).borderTopWidth)>0)||px(td)>want) bad.push('a protocol table is drawn bare ('+px(td)+'px)');
    return bad.slice(0,5); })()`],
  ['T24', ['exp_arc_calc'], `(function(){ var S=__st, bad=[], c=S.all('.bench .blk-calc.archive')[0];
    if(!c) return ['no Archive calculator on this screen'];
    if(S.all('.cc-box-t,.cc-grp',c).length) bad.push('a folded Archive calculator still shows the headings of its hidden boxes');
    var btn=[].filter.call(c.querySelectorAll('.cc-hd button'),function(x){ return x.textContent.trim()==='Inputs'; })[0];
    if(!btn) return bad.concat(['a folded Archive calculator has no "Inputs" button: its boxes cannot be reached']);
    btn.click(); if(!S.all('input[data-k]',c).length) bad.push('"Inputs" does not show the boxes');
    if(!S.all('.cc-box-t',c).length) bad.push('the open calculator lost its box headings'); btn.click(); return bad; })()`],
  ['T25', ['exp_wb'], `(function(){ var S=__st, bad=[], row=S.all('.bench-inputs')[0], e=LB.data.experiments[window.__SW.wb];
    if(!row) return ['the western set-up is not drawn as an inputs panel'];
    if(row.querySelector('.blk-done,.blk-wait')) bad.push('the inputs panel has a tick or a wait');
    var t=row.querySelector('.lean-tog'); if(!t||getComputedStyle(t).opacity!=='1') bad.push('the panel\\'s "Inputs" button is not on screen at rest');
    var h=row.getBoundingClientRect().height; if(h>46) bad.push('the hidden panel is '+Math.round(h)+'px tall: one line');
    var steps=e.blocks.filter(function(b){ return !(b.calc&&b.calc.kind==='wbsetup'); }).length;
    if(expProgress(e).total!==steps) bad.push('the run counts '+expProgress(e).total+' steps, it has '+steps+' and a panel');
    var g=row.closest('.bench-group'), n=g.querySelector('.bench-n'), want=g.querySelectorAll('.bench-row:not(.bench-inputs)').length;
    if(n&&+n.textContent.split('/')[1]!==want) bad.push('the day counts '+n.textContent+' for '+want+' steps');
    var p=e.blocks.filter(function(b){ return b.calc&&b.calc.kind==='wbsetup'; })[0];
    if(blocksForDate(p.date).some(function(x){ return x.block.id===p.id; })) bad.push('the panel is due on its day, like a step');
    if(t){ t.click(); if(!S.all('input[data-k="gel"]',row).length) bad.push('"Inputs" does not show the boxes'); t.click(); }
    return bad; })()`],
  ['T26', ['exp_sizes'], `(function(){ var S=__st, bad=[], menu=S.all('.proj-name')[0]; if(!menu) return ['no side menu']; var want=getComputedStyle(menu).fontSize;
    [['.exp-canvas p','Observations text'],['.exp-canvas h3','a heading in Observations'],['.exp-canvas table:not(.lb-table) td','a table in Observations'],['.exp-canvas .lb-table td','a pasted table'],['.res-tbl td','a results table'],['.bench-row .rt .lb-fn','a step footnote'],['.bench-row .cc-tag','a calculator heading']].forEach(function(x){
      var l=S.all(x[0]); if(!l.length) bad.push('nothing to measure: '+x[1]); l.slice(0,4).forEach(function(n){ var fs=getComputedStyle(n).fontSize; if(fs!==want) bad.push(x[1]+' is '+fs+' where the side menu is '+want); }); });
    var inner=S.all('.bench-row .rt ol ol')[0]; if(!inner||getComputedStyle(inner).listStyleType!=='lower-alpha') bad.push('a list inside a step is numbered like the step list');
    var c=S.all('.res-tbl tbody td')[0]; if(c){ var rg=document.createRange(); rg.selectNodeContents(c); if(rg.getClientRects().length>1) bad.push('a sample name breaks in two lines'); }
    if(S.all('.res-empty').length) bad.push('a run with a results table says it has no results');
    return bad.slice(0,8); })()`],
  ['T27', ['exp_planned'], `(function(){ var bad=[];
    var old='<ol><li>Wash the {{c.wells}} bait-line wells without dox.</li><li>Echo: picklist <code>&lt;code&gt;_Picklist.csv</code>, DMSO.</li><li>Seed (1 plates at {{c.volPerWell}} per well) 2 technical replicates each Do not remove.</li></ol><ul><li><ul><li>x</li></ul></li></ul>';
    LB.data.experiments.x_words={id:'x_words',type:'EXP',setup:{},blocks:[{id:'w1',title:'t',html:old,tpl:{html:old}}]};
    _grammarWords(); var now=LB.data.experiments.x_words.blocks[0]; delete LB.data.experiments.x_words;
    [now.html,now.tpl.html].forEach(function(h){ if(/bait-line wells|_Picklist|\\(1 plates|each Do not/.test(h)) bad.push('an old step keeps its broken sentence: '+h.slice(0,90)); });
    if(!/list-style(-type)?: ?none/.test(now.html)) bad.push('a list item holding only a list still draws its own bullet');
    var recap='<p>Seed HeLa into 96-well plates.</p><p><b>Serial dilution</b>: 1000 nM top, 11 points + DMSO control. Add compounds; incubate.</p><ol><li>Cells counted and seeded</li><li>Serial dilution prepared</li><li>Compounds added</li></ol>';
    LB.data.presets.x_recap={title:'x',blocks:[{title:'Seed + compounds',html:recap}]};
    LB.data.experiments.x_rec={id:'x_rec',type:'EXP',status:'done',setup:{},blocks:[{id:'r1',done:true,html:recap}]};
    _grammarWords(); var ph=LB.data.presets.x_recap.blocks[0].html, rh=LB.data.experiments.x_rec.blocks[0].html; delete LB.data.presets.x_recap; delete LB.data.experiments.x_rec;
    if(/Cells counted and seeded/.test(ph)||(ph.match(/<li>/g)||[]).length!==3) bad.push('a preset still says its step as prose and again as tick lines: '+ph.slice(0,90));
    if(rh!==recap) bad.push('a finished run had its recorded step re-shaped');
    var all=JSON.stringify([PRESET_SEED,EXTRA_PRESET_SEED,LB.data.presets]);
    var m=all.match(/\\{\\{c\\.n?[Ww]ells\\}\\} (bait|control)-line wells|_Picklist\\.csv|\\(\\{\\{nPlates\\}\\} plates|each Do not|onto the seeded \\{\\{c\\.plates/); if(m) bad.push('a preset ships "'+m[0]+'"');
    return bad.slice(0,4); })()`],
];

const port = await freePort();
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
let failed = 0;
try {
  const base = `http://127.0.0.1:${port}/`;
  await waitHttp(base);
  const url = args.url ? (/^https?:/.test(String(args.url)) ? String(args.url) : base + String(args.url)) : base + 'apps/labbook/labbook.html';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('lb_backup_nudged', '1'); localStorage.setItem('lb_tour_done', '1'); } catch (e) {} });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e && e.message || e)));
  await pg.goto(url + (url.includes('?') ? '&' : '?') + '_ts=' + Date.now(), { waitUntil: 'load' });
  await pg.waitForFunction(() => window.LB && LB.data && LB.data.presets && Object.keys(LB.data.presets).length && (LB.data.projects || []).length, null, { timeout: 20000 });
  await pg.waitForTimeout(600);
  await pg.evaluate(() => { document.querySelectorAll('.modal-back.open').forEach(x => x.classList.remove('open')); window.lbAlert = () => Promise.resolve(); });
  await pg.evaluate(`window.__SW=${SEED}`);
  // Group the checks by scene so each screen is opened once.
  const bySceneChecks = {};
  for (const [id, scenes, fn] of CHECKS) { if (ONLY && !ONLY.includes(id)) continue; for (const s of scenes) (bySceneChecks[s] = bySceneChecks[s] || []).push([id, fn]); }
  const findings = [];
  const counts = {};
  for (const [scene, list] of Object.entries(bySceneChecks)) {
    await pg.setViewportSize(scene.endsWith('_phone') ? { width: 390, height: 844 } : { width: 1440, height: 1000 });
    await pg.evaluate(h => { document.querySelectorAll('.modal-back.open,#spot-back.open,.pop.open').forEach(x => x.classList.remove('open')); void (0, eval)('(function(){ ' + h + '\n})()'); }, SCENES[scene]);
    await pg.waitForTimeout(800);
    await pg.evaluate(LIB);
    for (const [id, fn] of list) {
      counts[id] = (counts[id] || 0) + 1;
      let r; try { r = await pg.evaluate(fn); } catch (e) { r = ['the check itself threw: ' + String(e.message || e).split('\n')[0]]; }
      for (const m of r) findings.push({ id, scene, m });
    }
  }
  await browser.close();
  errs.forEach(m => findings.push({ id: 'run', scene: '-', m: 'page error: ' + m }));
  const byId = {}; findings.forEach(f => { (byId[f.id] = byId[f.id] || []).push(f); });
  for (const [id] of CHECKS) { if (ONLY && !ONLY.includes(id)) continue; const fs = byId[id] || []; process.stdout.write(`  ${fs.length ? '✗' : '✓'} ${id.padEnd(4)} ${counts[id] || 0} screens${fs.length ? '  — ' + fs.length + ' finding(s)' : ''}\n`); }
  (byId.run || []).forEach(f => process.stdout.write(`  ✗ run  ${f.m}\n`));
  failed = findings.length;
  const seen = new Set();
  findings.forEach(f => { const k = f.id + '|' + f.m; if (seen.has(k)) return; seen.add(k); process.stdout.write(`     [${f.id}] ${f.scene}: ${f.m}\n`); });
  if (!failed) process.stdout.write('\nLabbook looks the same everywhere: every style invariant holds.\n');
} finally { srv.kill(); }
process.exit(failed ? 1 : 0);
