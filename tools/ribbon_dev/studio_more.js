// ── Undo and redo ───────────────────────────────────────────────────────────────────────────
// Everything a design keeps is one snapshot; a change is recorded when things settle (a slider dragged is one step, not fifty).
// The camera is not in it — turning the structure is not an edit — and neither is the second structure, which is a file.
var _undo={stack:[],redo:[],last:null,t:0,busy:false};
function undoSnap(){ if(!currentModel) return null; var st=collectDesign().state; delete st.overlay; return JSON.stringify(st); }
function undoReset(){ _undo.stack=[]; _undo.redo=[]; _undo.last=null; clearTimeout(_undo.t); setTimeout(function(){ _undo.last=undoSnap(); undoButtons(); },0); }
function undoNote(){ if(_undo.busy||!currentModel) return; clearTimeout(_undo.t); _undo.t=setTimeout(undoFlush,320); }
function undoFlush(){
  clearTimeout(_undo.t); if(_undo.busy||!currentModel) return;
  var cur=undoSnap(); if(cur==null) return;
  if(_undo.last==null){ _undo.last=cur; return; }
  if(cur!==_undo.last){ _undo.stack.push(_undo.last); if(_undo.stack.length>80) _undo.stack.shift(); _undo.redo=[]; _undo.last=cur; }
  undoButtons();
}
function undoApply(snap){
  _undo.busy=true;
  try{
    var view=null; try{ view=viewer.getView(); }catch(e){}
    var ov=state.overlay;
    _pendingDesign=Object.assign({_pdb:(currentPdbId||'').toUpperCase()},JSON.parse(snap));
    applyPendingDesign(); state.overlay=ov; _if=null; if(typeof analyseReset==='function'){ _inter=null; _lys=null; }
    syncControlsToState(); $('topColor').value=state.color;
    applyBackground(); applyProjection(); buildGeometry(); updateAll(); renderLabelTags(); if(SEQ.on) seqRender();
    if(typeof renderSite==='function'){ _site=null; renderSite(); interFill(); renderInter(); lysFill(); renderLys(); }
    if(view){ try{ viewer.setView(view); viewer.render(); }catch(e){} }
  } finally { _undo.busy=false; }
  _undo.last=snap; undoButtons();
}
function undo(){ undoFlush(); if(!_undo.stack.length){ showToast('Nothing to undo.'); return false; } _undo.redo.push(_undo.last); undoApply(_undo.stack.pop()); showToast('Undone.'); return true; }
function redo(){ undoFlush(); if(!_undo.redo.length){ showToast('Nothing to redo.'); return false; } _undo.stack.push(_undo.last); undoApply(_undo.redo.pop()); showToast('Redone.'); return true; }
// Something chosen by the app, not the person, is made part of every step: undoing past it would otherwise take it away, and the app would put it back as a new edit.
function undoAbsorb(keys){
  clearTimeout(_undo.t);
  var add=function(s){ var o=JSON.parse(s); if(keys.every(function(k){ return o[k]==null; })) keys.forEach(function(k){ o[k]=state[k]; }); return JSON.stringify(o); };
  _undo.stack=_undo.stack.map(add); _undo.redo=_undo.redo.map(add); _undo.last=undoSnap(); undoButtons();
}
function undoButtons(){ var u=$('undoBtn'), r=$('redoBtn'); if(u) u.disabled=!_undo.stack.length; if(r) r.disabled=!_undo.redo.length; }

// ── What a click on the structure does ──────────────────────────────────────────────────────
// One mode at a time, shown in the toolbar: pick a chain (colour and label it), select residues, measure, or label residues.
// In Select, Shift adds, and Alt-drag (or Shift-drag) draws a box; a plain drag still turns the structure.
var _mouseMode='pick', _selMode=false;
function setMouseMode(m){
  if(['pick','select','measure','label'].indexOf(m)<0) m='pick';
  if(m!=='measure'&&_measMode) toggleMeasure(false);
  if(m!=='label'&&_resLabelMode) toggleResLabelMode(false);
  _selMode=m==='select';
  if(m==='measure'&&!_measMode) toggleMeasure(true);
  if(m==='label'&&!_resLabelMode) toggleResLabelMode(true);
  _mouseMode=m; modeButtons();
  var hint=$('chainHint');
  if(_selMode){ hint.textContent='Select: click a residue · Shift-click adds · Shift-drag draws a box · Esc to stop'; hint.classList.add('show'); $('viewport').style.cursor='cell'; }
  else if(m==='pick'){ if(!_measMode&&!_resLabelMode){ hint.classList.remove('show'); $('viewport').style.cursor=''; } }
}
function modeButtons(){   // the two old toggles (T, M) keep working, and the group follows them
  var m=_measMode?'measure':_resLabelMode?'label':_selMode?'select':'pick'; _mouseMode=m;
  [['pickBtn','pick'],['selBtn','select'],['measBtn','measure'],['resTagBtn','label']].forEach(function(x){ var b=$(x[0]); if(!b) return; var on=x[1]===m; b.classList.toggle('tb-active',on); b.setAttribute('aria-pressed',on?'true':'false'); });
}
function boxSelectWire(){
  var vp=$('viewport'), band=null, start=null;
  vp.addEventListener('pointerdown',function(e){
    if(!_selMode||!(e.shiftKey||e.altKey)||e.button!==0||!currentModel) return;
    e.preventDefault(); e.stopPropagation();
    var r=vp.getBoundingClientRect(); start={x:e.clientX,y:e.clientY,add:e.shiftKey&&e.altKey||e.shiftKey};
    band=document.createElement('div'); band.className='sel-band'; vp.appendChild(band); band.style.left=(e.clientX-r.left)+'px'; band.style.top=(e.clientY-r.top)+'px';
    try{ vp.setPointerCapture(e.pointerId); }catch(x){}
  },true);
  vp.addEventListener('pointermove',function(e){ if(!band) return; e.stopPropagation(); var r=vp.getBoundingClientRect(), x0=Math.min(start.x,e.clientX)-r.left, y0=Math.min(start.y,e.clientY)-r.top;
    band.style.left=x0+'px'; band.style.top=y0+'px'; band.style.width=Math.abs(e.clientX-start.x)+'px'; band.style.height=Math.abs(e.clientY-start.y)+'px'; },true);
  vp.addEventListener('pointerup',function(e){
    if(!band) return; e.stopPropagation();
    var x0=Math.min(start.x,e.clientX), x1=Math.max(start.x,e.clientX), y0=Math.min(start.y,e.clientY), y1=Math.max(start.y,e.clientY), keys={};
    band.remove(); band=null;
    if(x1-x0<4&&y1-y0<4) return;
    currentModel.selectedAtoms({}).forEach(function(a){
      if(state.hiddenChains[a.chain||'']||WATER_RESN.indexOf(a.resn)>=0) return;
      if(!(a.atom==='CA'||a.atom==='P'||_isLigAtom(a))) return;
      var p; try{ p=viewer.modelToScreen({x:a.x,y:a.y,z:a.z}); }catch(x){ return; }
      if(p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1) keys[rKeyOf(a)]=1;
    });
    selSet(Object.keys(keys),start.add&&_selN?'add':'replace');
    showToast(Object.keys(keys).length+' residues in the box.');
  },true);
}

// ── A session in a file: the figure and, up to 8 MB, the structure with it ──────────────────────────────────────────────
// What a design keeps, plus the structure's text, so the file opens anywhere with no network and no database to look up. Drop it on
// the page, or open it like any structure.
function sessionExport(){
  if(!currentModel||!_cur) return null;
  var o={ribbon:1,saved:new Date().toISOString(),design:collectDesign()};
  if(_cur.text&&_cur.text.length<=8e6) o.structure={fmt:_cur.fmt,kind:currentSource?currentSource.kind:'file',id:currentPdbId,rid:currentSource?currentSource.rid:currentPdbId,text:_cur.text};
  var name=String(currentPdbId||'figure').replace(/[\\/:*?"<>|\s]+/g,'_')+'.ribbon.json';
  _saveBlob(new Blob([JSON.stringify(o)],{type:'application/json'}),name); return name;
}
function isSessionName(n){ return /\.ribbon(\.json)?$/i.test(n||''); }
function sessionImport(file){
  var label=file.name.length>28?file.name.slice(0,25)+'…':file.name;
  if(file.size>260e6){ setError('That file is larger than 250 MB. Ribbon cannot open it.'); return; }
  var tk=beginLoad(label);
  rbWhenViewer(function(){
    readFileText(file).then(function(text){
      if(tk.req!==_reqSeq) return;
      var o=null; try{ o=JSON.parse(text); }catch(e){}
      var d=o&&o.ribbon===1&&o.design&&typeof o.design==='object'&&o.design.state&&typeof o.design.state==='object'?o.design:null;
      if(!d){ failLoad(tk,'That is not a Ribbon session file.'); return; }
      var st=o.structure;
      if(st&&typeof st.text==='string'&&/^(pdb|cif|pqr|sdf|mol2|xyz)$/.test(st.fmt)){
        var kind=st.kind==='pdb'||st.kind==='af'?st.kind:'file', rid=String(st.rid||st.id||label), id=String(st.id||rid);
        var meta=kind==='pdb'?{kind:'pdb',id:id.toUpperCase(),rid:rid}:kind==='af'?{kind:'af',id:id,rid:rid}:{kind:'file',id:id,rid:rid};
        _pendingDesign=Object.assign({_pdb:String(meta.id).toUpperCase(),_view:Array.isArray(d.view)?d.view:null,_vp:Array.isArray(d.vp)?d.vp:null},d.state);
        finishRender(tk,st.text,st.fmt,meta);
        _pendingDesign=null;
      } else {
        setLoading(false); $('fetchBtn').disabled=false; currentPdbId=tk.prev||'';
        designApplyObj(d).then(function(){ showToast('Opened '+label); },function(){});
      }
    },function(){ failLoad(tk,'Could not read that file.'); });
  },tk);
}
// ── Figure sizes: the export at the size a journal asks for ─────────────────────────────────
// Width in mm at 300 or 600 dpi; the height follows the viewer's shape. Common column widths are presets.
var FIG_SIZES=[{id:'free',n:'As on screen'},{id:'1col',n:'One column · 85 mm',mm:85},{id:'15col',n:'One and a half columns · 120 mm',mm:120},{id:'2col',n:'Two columns · 175 mm',mm:175},{id:'slide',n:'Slide · 1920 px wide',px:1920}];
function figTargetWidthPx(dpi){ var f=FIG_SIZES.filter(function(x){ return x.id===state.figSize; })[0]; if(!f||f.id==='free') return null; return f.px||Math.round(f.mm/25.4*(dpi||300)); }

function moreWire(){
  $('undoBtn').addEventListener('click',undo); $('redoBtn').addEventListener('click',redo);
  // not every edit recolours (the outline, a label dragged, perspective): any touch of a control is looked at once things settle
  ['change','input','click','pointerup'].forEach(function(ev){ document.addEventListener(ev,function(){ undoNote(); },true); });
  $('pickBtn').addEventListener('click',function(){ setMouseMode('pick'); });
  $('selBtn').addEventListener('click',function(){ setMouseMode(_selMode?'pick':'select'); });
  boxSelectWire();
  $('sessionBtn').addEventListener('click',function(){ var n=sessionExport(); showToast(n?'Saved '+n:'Open a structure first.'); });
  // A double click on the structure centres and zooms on what is under it; on the background, the whole structure is framed again.
  $('viewport').addEventListener('dblclick',function(e){
    if(!currentModel||_measMode||_selMode||_resLabelMode) return;
    if(e.target.closest&&e.target.closest('.chain-tag,button,input')) return;
    closeChainPopup(); var a=_inspAtom;
    if(a){ var r=$('viewport').getBoundingClientRect(), p=viewer.modelToScreen({x:a.x,y:a.y,z:a.z});   // the hover can lag behind the pointer: it counts only where the pointer is
      if(!p||Math.hypot(p.x-(e.clientX-r.left),p.y-(e.clientY-r.top))>36) a=null; }
    if(a&&WATER_RESN.indexOf(a.resn)<0){ _userMoved=true; rbCamStop(); fitView({focus:{chain:a.chain,resi:a.resi},animate:true,margin:0.3}); }
    else fitToView();
  });
  $('figSize').innerHTML=FIG_SIZES.map(function(f){ return '<option value="'+f.id+'">'+escapeHtml(f.n)+'</option>'; }).join('');
  $('figSize').addEventListener('change',function(e){ state.figSize=e.target.value; if(typeof updateExDim==='function') updateExDim(); });
  undoButtons();
}
DESIGN_KEYS.push('figSize');
RB_CMDS.push(
  {n:['session'],d:'Save this figure, with its structure, as a file that opens anywhere; open one with the Open file button or by dropping it',f:'session',
   run:function(){ var n=needModel(); if(n) return n; var f=sessionExport(); return f?_ok('Saved '+f+'.'):_err('Nothing to save.'); }},
  {n:['undo','u'],d:'Take back the last change (⌘Z)',f:'undo',run:function(){ return undo()?_ok('Undone.'):_err('Nothing to undo.'); }},
  {n:['redo'],d:'Put it back (⌘⇧Z)',f:'redo',run:function(){ return redo()?_ok('Redone.'):_err('Nothing to redo.'); }},
  {n:['mode','mouse'],d:'What a click does: pick a chain, select, measure or label',f:'mode select · mode pick',
   args:function(){ return ['pick','select','measure','label'].map(function(x){ return _cand(x,'word',''); }); },
   run:function(a){ var m=a.trim().toLowerCase(); if(['pick','select','measure','label'].indexOf(m)<0) return _err('mode pick · select · measure · label'); setMouseMode(m); return _ok('A click now '+({pick:'picks a chain',select:'selects a residue',measure:'measures',label:'labels a residue'})[m]+'.'); }},
  {n:['design','designs','scene'],d:'Saved designs: list them, load one, or take only its style or its angle',f:'design list · design my figure · design style my figure · design angle my figure',
   args:function(pos){ var nm=Object.keys(getDesigns()); return pos===0?[_cand('list','word','what is saved'),_cand('style','word','only the colours, light and background'),_cand('angle','word','only the camera')].concat(nm.map(function(x){ return _cand(x,'word','load it'); })):nm.map(function(x){ return _cand(x,'word',''); }); },
   run:function(a){ var w=a.trim(), m=/^(style|angle)\s+(.+)$/i.exec(w), all=getDesigns(), names=Object.keys(all);
     if(!w||/^list$/i.test(w)) return names.length?_ok(names.join(' · ')):_err('Nothing saved yet: save <name>');
     var pick=function(t){ var l=t.toLowerCase(); return names.filter(function(x){ return x.toLowerCase()===l; })[0]; };
     var n=needModel(); if(n) return n;
     if(m){ var nm=pick(m[2].trim()); if(!nm) return _err('No design called “'+m[2].trim()+'”.'); return designPart(nm,m[1].toLowerCase())?_ok('Took the '+m[1].toLowerCase()+' of “'+nm+'”.'):_err('That design has no '+m[1].toLowerCase()+' to take here.'); }
     var nm2=pick(w); if(!nm2) return _err('No design called “'+w+'”.'); loadDesign(nm2); return _ok('Loading “'+nm2+'”…'); }}
);
