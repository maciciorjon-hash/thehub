(function(){ var r=document.documentElement, v=null;
  function set(s){ if(s&&s!=='default') r.setAttribute('data-skin',s); else r.removeAttribute('data-skin'); }
  try{ if(window.parent!==window) v=window.parent.document.documentElement.getAttribute('data-skin'); }catch(e){}
  if(v===null) try{ v=localStorage.getItem('hub_skin'); }catch(e){}
  set(v);
  window.addEventListener('storage',function(e){ if(e.key==='hub_skin') set(e.newValue); });
})();
