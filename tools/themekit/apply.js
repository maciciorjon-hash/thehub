(function(){ var r=document.documentElement, v=null;
  function hand(){ if(document.getElementById('hub-hand')||!document.head) return; var l=document.createElement('link'); l.id='hub-hand'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Caveat+Brush&display=swap'; document.head.appendChild(l); }
  function set(s){ if(s&&s!=='default'){ r.setAttribute('data-skin',s); if(s==='tape') hand(); } else r.removeAttribute('data-skin'); }
  try{ if(window.parent!==window) v=window.parent.document.documentElement.getAttribute('data-skin'); }catch(e){}
  if(v===null) try{ v=localStorage.getItem('hub_skin'); }catch(e){}
  set(v);
  document.addEventListener('DOMContentLoaded',function(){ if(r.getAttribute('data-skin')==='tape') hand(); });
  window.addEventListener('storage',function(e){ if(e.key==='hub_skin') set(e.newValue); });
})();
