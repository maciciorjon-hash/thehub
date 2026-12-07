// A strip of controls reads as one thing, in every app (docs/UI.md › Control strips). Found 2026-12-03 on Echo's Curves > Style panel: 23 px selects with 11 px
// type under a 32 px / 12 px toolbar, UPPERCASE labels, a slider and a tick on other lines than the selects, the browser's own blue tick, and "⚙Style" with no
// space. The same sweep then found Hit Finder's criteria boxes drawn as 11 px pills (a class name used twice) and a browser-default menu in Western Blot.
// Measured in a browser at 1440 × 900 on every tab of every app, with the example loaded where there is one, <details> and the Style / Filters / Settings
// buttons opened.
//   node tools/controls_invariants.mjs [--only=echo,hitfinder]
//
// CT1  fields and buttons side by side share one height and one type size (a one-glyph stepper button and a round chip keep their own type)
// CT2  fields side by side, each under its own label, sit on one line
// CT3  a label over a field is in sentence case (uppercase turns µ into M)
// CT4  a tick, a radio and a slider are painted in the app's accent, never the browser's blue (:root{accent-color:var(--accent);} in every app)
// CT5  a button with an icon and a word has space between them (a space inside a flex box is dropped)
// CT6  a field outside a table is a field's height (27 px or more)
// CT7  no control is left in the browser's own 13.33 px type
// CT8  in the dark theme the browser's own parts (an empty tick box, a menu's list, a scrollbar) are dark too
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const arg = process.argv.find(a => a.startsWith('--only=')); const only = arg?.slice(7).split(',');
const EB=`[...document.querySelectorAll('.outer-tab')].find(b=>/Analysis/.test(b.textContent))?.click(); document.getElementById('setup-modal')?.classList.add('hidden'); loadTestData(); await new Promise(r=>setTimeout(r,300)); runPipeline(); await new Promise(r=>setTimeout(r,3000));`;
const tt=t=>`document.querySelector('.tab[data-tab="${t}"]').click()`;
const APPS={
 echo:{boot:EB,tabs:['results','curves','scatter','graph','plate','props','log','protocol','survey','history','guide'].map(tt).concat([tt('curves')+';await new Promise(r=>setTimeout(r,600));toggleCvCustom()',tt('curves')+";setCvMode('compare')",`[...document.querySelectorAll('.outer-tab')][0].click()`, `[...document.querySelectorAll('.outer-tab')][1]?.click()`,`openSetupModal()`])},
 lumina:{boot:`loadLuminaTestData()`,tabs:['input','results','graph','history','guide'].map(t=>`switchTab('${t}')`).concat(['lsOpen()'])},
 beacon:{boot:`loadTestData()`,tabs:['plate','results','graph','history','guide'].map(t=>`switchTab('${t}')`).concat(['bsOpen()'])},
 tempo:{boot:`await tpLoadExample('degradation')`,tabs:['plate','results','curves','compare','history'].map(t=>`tpTab('${t}')`).concat(['tpsOpen()'])},
 hitfinder:{boot:`loadHitFinderTestData()`,tabs:['screens','criteria','hits','sensitivity','plots','graph','health','chemistry','export'].map(t=>`hfTab('${t}')`)},
 dora:{boot:`loadTestData()`,tabs:['load','table','scatter','sar','graph','guide'].map(t=>`switchTab('${t}')`)},
 bca:{boot:`loadTestData()`,tabs:['standards','samples','results','graph','history','guide'].map(t=>`switchTab('${t}')`)},
 blueprint:{},helix:{},'protein-tools':{},iceberg:{},cuppa:{},archive:{},'cell-archive':{},incubator:{},'western-blot':{},ribbon:{},labbook:{},
};
const DETECT=()=>{
 const out=[];
 const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;if(r.bottom<0||r.right<0||r.left>innerWidth)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.opacity==='0')return false;return e.checkVisibility?e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}):true;};
 const name=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/)[0]:'')+' "'+((e.getAttribute('aria-label')||e.placeholder||(e.tagName==='SELECT'?e.options[e.selectedIndex]?.text:e.textContent)||'').replace(/\s+/g,' ').trim().slice(0,22))+'"');
 const boxed=e=>{const s=getComputedStyle(e);return (parseFloat(s.borderTopWidth)>0&&!/rgba\(0, 0, 0, 0\)|transparent/.test(s.borderTopColor)&&parseFloat(s.borderBottomWidth)>0&&parseFloat(s.borderLeftWidth)>0)||!/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor);};
 const all=[...document.querySelectorAll('select,input,button')].filter(vis);
 const ctl=all.filter(e=>{if(e.tagName==='INPUT'&&/checkbox|radio|range|file|color|hidden/.test(e.type))return false;if(e.matches('[role=tab],.tab,.outer-tab'))return false;if(e.tagName==='BUTTON'&&(!boxed(e)||!e.textContent.trim()))return false;if(e.closest('table,[role=grid],svg,.assist-root,#assist,[class^=assist]'))return false;const r=e.getBoundingClientRect();return r.height<=56&&r.height>=14;});
 // strip = nearest ancestor holding >=2 controls
 const lines=[];const R=new Map(ctl.map(e=>[e,e.getBoundingClientRect()]));
 const par=new Map(ctl.map(e=>[e,e]));const find=x=>{while(par.get(x)!==x)x=par.get(x);return x;};
 const bar=e=>e.parentElement?.closest('[class*=bar],[class*=row],[class*=tool],[class*=ctl],[class*=opts],[class*=filter],[class*=head],[class*=hd],[id*=panel],[id*=bar]')||e.parentElement;
 for(let i=0;i<ctl.length;i++)for(let j=i+1;j<ctl.length;j++){const a=ctl[i],b=ctl[j],A=R.get(a),B=R.get(b);const ov=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(ov<Math.min(A.height,B.height)*.5)continue;const gap=Math.max(A.left,B.left)-Math.min(A.right,B.right);if(gap>48||gap<-4)continue;const ba=bar(a),bb=bar(b);if(!(ba===bb||ba.contains(b)||bb.contains(a)))continue;par.set(find(a),find(b));}
 const cl={};ctl.forEach(e=>{const k=ctl.indexOf(find(e));(cl[k]=cl[k]||[]).push(e);});
 for(const g of Object.values(cl)){if(g.length<2)continue;
  const own=e=>e.tagName==='BUTTON'&&(e.textContent.trim().length<=2||parseFloat(getComputedStyle(e).borderTopLeftRadius)>=13);
  const tg=g.filter(e=>!own(e));const hs=g.map(e=>R.get(e).height),fs=tg.map(e=>parseFloat(getComputedStyle(e).fontSize));
  if(Math.max(...hs)-Math.min(...hs)>2)out.push('CT1 height '+g.map(e=>Math.round(R.get(e).height)+' '+name(e)).join(' | '));
  if(tg.length>1&&Math.max(...fs)-Math.min(...fs)>0.6)out.push('CT1 type '+tg.map(e=>parseFloat(getComputedStyle(e).fontSize)+' '+name(e)).join(' | '));}
 // fields: label above control
 const fields=[...document.querySelectorAll('select,input')].filter(vis).filter(e=>!/hidden|file/.test(e.type));
 for(const e of fields){let w=e.parentElement;if(w?.tagName==='LABEL')w=w.parentElement;if(!w)continue;const first=w.firstElementChild;if(!first||first===e||first.contains(e))continue;const A=first.getBoundingClientRect(),B=e.getBoundingClientRect();if(A.height<2||A.bottom>B.top+3||!first.textContent.trim()||first.querySelector('input,select,button'))continue;const s=getComputedStyle(first);if(s.textTransform==='uppercase')out.push('CT3 uppercase label "'+first.textContent.trim().slice(0,20)+'" over '+name(e));
  // neighbours
  const row=w.parentElement;if(!row)continue;for(const sib of row.children){if(sib===w)continue;const c=[...sib.querySelectorAll('select,input')].filter(vis)[0];if(!c)continue;const f=sib.firstElementChild;if(!f||f.contains(c))continue;const W=w.getBoundingClientRect(),V=sib.getBoundingClientRect();if(Math.abs(W.top-V.top)>3||V.left<W.left)continue;const C=c.getBoundingClientRect();const d=(C.top+C.height/2)-(B.top+B.height/2);if(Math.abs(d)>2&&Math.abs(d)<20)out.push('CT2 fields off by '+d.toFixed(1)+'px: '+name(e)+' / '+name(c));}}
 for(const e of document.querySelectorAll('input[type=checkbox],input[type=radio],input[type=range]')){if(!vis(e))continue;const s=getComputedStyle(e);if(s.appearance!=='none'&&s.accentColor==='auto')out.push('CT4 browser-blue '+e.type+' '+name(e)+' in '+(e.parentElement.textContent.trim().slice(0,24)));}
 for(const b of document.querySelectorAll('button,.btn')){if(!vis(b))continue;const svg=b.querySelector(':scope>svg');if(!svg)continue;const t=[...b.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim()&&(svg.compareDocumentPosition(n)&4));if(!t)continue;const rg=document.createRange();const v=t.nodeValue;const i=v.search(/\S/);rg.setStart(t,i);rg.setEnd(t,v.length);const T=rg.getClientRects()[0],V=svg.getBoundingClientRect();if(!T||T.top>V.bottom||T.bottom<V.top)continue;const gap=T.left-V.right;if(gap<2.5)out.push('CT5 icon touches text ('+gap.toFixed(1)+'px) '+name(b));}
 for(const e of fields){if(e.closest('table,svg,[class^=assist]')||/checkbox|radio|range|color/.test(e.type))continue;const s=getComputedStyle(e),r=e.getBoundingClientRect(),f=parseFloat(s.fontSize);if(!boxed(e))continue;if(r.height<27)out.push('CT6 short field '+Math.round(r.height)+'px/'+f+' '+name(e));if(Math.abs(f-13.333)<.01)out.push('CT7 browser type '+name(e));}
 return out;
};
let passed=0,failed=0;
const b=await chromium.launch();
for(const [id,A] of Object.entries(APPS)){ if(only&&!only.includes(id))continue;
 const ctx=await b.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,100)));await p.route(/^https?:/,r=>r.abort());
 await p.goto('file://'+path.join(ROOT,`apps/${id}/${id}.html`));await p.waitForTimeout(1200);
 const run=async c=>{await p.evaluate(`(async()=>{try{${c}}catch(e){console.log(String(e))} document.getElementById('dep-stack')?.remove()})()`);await p.waitForTimeout(700);};
 await run(A.boot||'');await p.waitForTimeout(600);
 let tabs=A.tabs;
 if(!tabs){const n=await p.evaluate(()=>[...document.querySelectorAll('[role=tab],.tab,.nav-btn,.mode-btn')].filter(e=>e.getBoundingClientRect().width>1).length);tabs=[''];for(let i=0;i<n;i++)tabs.push(`[...document.querySelectorAll('[role=tab],.tab,.nav-btn,.mode-btn')].filter(e=>e.getBoundingClientRect().width>1)[${i}]?.click()`);}
 const seen=new Map();let i=0;
 for(const t of tabs){await run(t);const o=await p.evaluate(DETECT);for(const f of o)if(!seen.has(f))seen.set(f,i);
  await run(`document.querySelectorAll('details:not([open])').forEach(d=>d.open=true)`);for(const f of await p.evaluate(DETECT))if(!seen.has(f))seen.set(f,i+'d');i++;}
 const cs=await p.evaluate(()=>{document.documentElement.setAttribute('data-theme','dark');return getComputedStyle(document.documentElement).colorScheme;});if(cs!=='dark')seen.set('CT8 dark theme, but color-scheme is "'+cs+'"','dark');
 const src=fs.readFileSync(path.join(ROOT,`apps/${id}/${id}.html`),'utf8');
 if(!src.includes(':root{accent-color:var(--accent);}'))seen.set('CT4 the app has no :root accent-color rule','src');
 if(seen.size){failed++;console.log(`✗ ${id}: ${seen.size}`);for(const [f,t] of seen)console.log('    ['+t+'] '+f.slice(0,300));}else{passed++;console.log(`✓ ${id}: every control strip is one thing`);}
 await ctx.close();}
await b.close();
console.log(`\ncontrols: ${passed} apps passed, ${failed} failed`);process.exit(failed?1:0);
