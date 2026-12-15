// Iceberg: a vial in the box map, an empty position, and the box-level actions.
ctxApp(function(e, t){
  var w = t.closest('.well[data-pos]');
  if (!w || typeof getCurrentBox !== 'function') return null;
  var pos = w.dataset.pos, box = getCurrentBox(), v = box && (box.vials || {})[pos];
  if (!box) return null;
  if (!v) return [{ hd: pos + ' · empty' }, { label: 'Add a vial here…', act: function(){ document.getElementById('vf-pos').value = pos; openAddVial(); } }];
  var cells = typeof vialKind === 'function' && vialKind(v) === 'cells';
  return [
    { hd: pos + ' · ' + (typeof vialLabel === 'function' ? vialLabel(v) : 'vial') },
    { label: 'Edit…', act: function(){ openEditVial(pos); } },
    cells && { label: 'Thaw into a culture…', act: function(){ openEditVial(pos); thawVial(); } },
    { label: 'More', sub: [
      { label: 'Duplicate to the next free position', act: function(){ openEditVial(pos); duplicateVial(); } },
      { label: 'Discard (kept in the box history)', act: function(){ openEditVial(pos); discardVial(); } }
    ] },
    { label: 'Delete', danger: true, act: function(){ openEditVial(pos); deleteVial(); } }
  ];
}, { canvas: false, acts: [
  { l: 'Add a vial…', f: 'openAddVial', when: function(){ return !!getCurrentBox(); } },
  { l: 'Bulk add (paste)…', f: 'openBulkAdd', when: function(){ return !!getCurrentBox(); } },
  { l: 'Box history', f: 'showBoxLog', when: function(){ return !!getCurrentBox(); } },
  { l: 'Box map', f: 'printBoxMap', g: 'Print', when: function(){ return !!getCurrentBox(); } },
  { l: 'This storage (every box)', f: 'printCurrentStorageSheet', g: 'Print' },
  { l: 'Everything (.xlsx)', f: 'exportAllXLSX', g: 'Export' },
  { l: 'Template (.xlsx)', f: 'downloadTemplate', g: 'Export' },
  { l: 'Import (.xlsx / .csv)…', f: 'importXLSXBtn' }
] });
