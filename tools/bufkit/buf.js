/* BufKit: the solutions a step needs, and how much of each to make.
   A stage's body may hold {t:'buffers', unit:'sample', items:[{name, fixed?, uses:[{for, v}]}], nBox?, exBox?}.
   `v` is an expression in µL over {p.key} (a step value; a volume is read in µL), {box} (a calculator box or a plate volume
   the app knows), {n} and {ex}; ceil() rounds up. An item adds its uses for one sample and multiplies by the samples and
   the excess; a `fixed` item is a batch and is written out whole (it uses {n} and {ex} itself when it must).
   The app says where each number comes from (`get`, `text`) and where a typed sample count goes (`onN`, `onEx`). */
var BufKit=(function(){
  var UL={'µL':1,'uL':1,'mL':1000,'L':1000000};
  function ul(def,x){ var f=(def&&def.type==='vol')?UL[def.unit]:0; return f?x*f:x; }
  function ev(src,get,n,ex){
    var bad=false;
    var s=String(src).replace(/\{([^{}]+)\}/g,function(m,t){
      var v=(t==='n')?n:(t==='ex')?ex:get(t);
      if(v==null||!isFinite(v)){ bad=true; return '0'; }
      return '('+v+')'; });
    if(bad||!/^[\d\s.+\-*\/(),eE]*$/.test(s.replace(/ceil/g,''))) return null;
    try{ var r=Function('var ceil=Math.ceil;return ('+s+')')(); return isFinite(r)?r:null; }catch(e){ return null; }
  }
  // A name may quote a value of the step ("{{p.elute2Pct}} formic acid"): `text` gives it as the step prints it.
  function named(nm,text){ return String(nm).replace(/\{\{p\.([A-Za-z0-9_]+)\}\}/g,function(m,k){ var t=text&&text(k); return t==null?m:t; }); }
  function rows(x,get,n,ex,text){
    return (x.items||[]).map(function(it){
      var uses=(it.uses||[]).map(function(u){ return {'for':u['for']||'', ul:ev(u.v,get,n,ex)}; });
      var ok=uses.length>0&&uses.every(function(u){ return u.ul!=null; });
      var per=ok?uses.reduce(function(a,u){ return a+u.ul; },0):null;
      var total=null;
      if(ok){ if(it.fixed) total=per; else if(n>0&&ex>0) total=per*n*ex; }
      return {name:named(it.name,text), uses:uses, per:per, fixed:!!it.fixed, total:total};
    });
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  // Per-sample figures are rounded; what is made is rounded up, so the rounding never leaves the wells short.
  function vol(u,up){
    if(u==null||!isFinite(u)) return '—';
    var r=function(v,d){ var k=Math.pow(10,d); return (up?Math.ceil(v*k-1e-9):Math.round(v*k))/k; };
    if(u<1000) return r(u,u<100?1:0)+' µL';
    if(u<1e6) return r(u/1000,u<1e5?2:1)+' mL';
    return r(u/1e6,2)+' L';
  }
  function plural(u){ u=u||'sample'; return /s$/.test(u)?u:u+'s'; }
  function table(o){
    var u=o.unit||'sample';
    return '<table class="bk-tbl"><thead><tr><th>Solution</th><th>Per '+esc(u)+'</th><th>To make</th></tr></thead><tbody>'
      +o.rows.map(function(r){
        var sub=r.uses.length>1?r.uses.map(function(x){ return esc(x['for'])+' '+vol(x.ul); }).join(' + '):esc((r.uses[0]||{})['for']||'');
        return '<tr><td><span class="bk-nm">'+esc(r.name)+'</span>'+(sub?'<span class="bk-u">'+sub+'</span>':'')+'</td>'
          +'<td>'+(r.fixed?'—':vol(r.per))+'</td><td class="bk-tot">'+(r.total==null?'—':vol(r.total,true))+'</td></tr>'; }).join('')
      +'</tbody></table>'; }
  function html(o){
    var P=plural(o.unit), n=o.n, ex=o.ex, ctl;
    if(o.live){
      ctl='<label class="bk-c">'+esc(P.charAt(0).toUpperCase()+P.slice(1))+'<input class="bk-in" data-bk-f="n" type="number" min="0" step="any" value="'+(n>0?n:'')+'" aria-label="Number of '+esc(P)+'" oninput="'+o.onN+'"></label>'
        +'<label class="bk-c">Excess ×<input class="bk-in" data-bk-f="ex" type="number" min="1" step="any" value="'+(ex>0?ex:'')+'" aria-label="Excess" oninput="'+o.onEx+'"></label>';
    } else ctl=(n>0?(n+' '+esc(P)+' × '+ex):'');
    return '<div class="bk pub-skip" data-bk="'+esc(o.id||'')+'"><div class="bk-hd"><span class="bk-t">Solutions to make</span><span class="bk-ctl">'+ctl+'</span></div>'
      +'<div class="bk-tb">'+table(o)+'</div></div>'; }
  return {ul:ul, ev:ev, rows:rows, vol:vol, table:table, html:html, plural:plural};
})();
