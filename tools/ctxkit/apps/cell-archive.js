// Cell Archive: a cell line tile, and adding a line.
ctxApp(function(e, t){
  var a = ctxApp.arg(t, 'showCellLine'); if (!a) return null;
  var id = a.id, nm = ((a.el.querySelector('.cell-tile-name') || {}).textContent || id).trim();
  var mine = false; try { mine = typeof getUserLines === 'function' && getUserLines().some(function(L){ return L.id === id; }); } catch(err){}
  return [
    { hd: nm },
    { label: 'Open', act: function(){ showCellLine(id, a.el); } },
    { label: 'Name', g: 'Copy', act: function(){ ctxApp.copy(nm, 'Name copied.'); } },
    mine && { label: 'Delete', danger: true, act: function(){ deleteUserLine(id); } }
  ];
}, { acts: [ { l: 'Add a cell line…', f: 'openAddLine' } ] });
