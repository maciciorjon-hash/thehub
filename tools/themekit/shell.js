/* The theme choice (Settings > Appearance), and under Tape the colour of the family on screen for the header and the rail. */
var HUB_SKINS = ['default','tape'];
function hubSkin(){ return document.documentElement.getAttribute('data-skin') || 'default'; }
function hubSetSkin(s){
  if(HUB_SKINS.indexOf(s) < 0) s = 'default';
  try{ localStorage.setItem('hub_skin', s); }catch(e){}
  (function walk(doc){
    if(s === 'default') doc.documentElement.removeAttribute('data-skin'); else doc.documentElement.setAttribute('data-skin', s);
    if(s === 'tape' && doc.head && !doc.getElementById('hub-hand')){ var l = doc.createElement('link'); l.id = 'hub-hand'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat+Brush&display=swap'; doc.head.appendChild(l); }
    doc.querySelectorAll('iframe').forEach(function(f){ try{ if(f.contentDocument && f.contentDocument.documentElement) walk(f.contentDocument); }catch(e){} });
  })(document);
  _skinPaint();
}
function _skinPaint(){
  var r = document.documentElement, on = hubSkin();
  document.querySelectorAll('#skin-seg button').forEach(function(b){ var sel = b.getAttribute('data-v') === on; b.setAttribute('aria-checked', sel ? 'true' : 'false'); b.tabIndex = sel ? 0 : -1; });
  if(on !== 'tape'){ r.style.removeProperty('--tape'); return; }
  var ws = document.querySelector('.ws-item.on'), crumb = document.getElementById('nav-crumb'), icon = document.getElementById('crumb-icon');
  var c = (ws && SKIN_WS[ws.getAttribute('data-ws')]) || SKIN_WS.notebook;
  if(crumb && crumb.style.display !== 'none' && icon){ var t = getComputedStyle(icon).getPropertyValue('--tile').trim(); if(t) c = t; }
  if(r.style.getPropertyValue('--tape') !== c) r.style.setProperty('--tape', c);
}
function hubSkinKey(e){
  var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if(!d) return;
  e.preventDefault();
  hubSetSkin(HUB_SKINS[(HUB_SKINS.indexOf(hubSkin()) + d + HUB_SKINS.length) % HUB_SKINS.length]);
  var b = document.querySelector('#skin-seg button[aria-checked="true"]'); if(b) b.focus();
}
document.addEventListener('DOMContentLoaded', function(){
  _skinPaint();
  if(!window.MutationObserver) return;
  var mo = new MutationObserver(_skinPaint);
  ['hub-nav','ws-rail','ws-tabs'].forEach(function(id){ var n = document.getElementById(id); if(n) mo.observe(n, {subtree:true, childList:true, attributes:true, attributeFilter:['class','style']}); });
});
