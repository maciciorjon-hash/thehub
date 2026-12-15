// Incubator: a culture (row or flask/plate card), and the list-level actions.
ctxApp(function(e, t){
  var a = ctxApp.arg(t, 'openDrawer'); if (!a) return null;
  var id = a.id, nm = (a.el.querySelector('.cl-name,.vsl-name,b,strong') || {}).textContent;
  // the dialogs below live in the culture's panel: open it first, then ask
  function inDrawer(f){ return function(){ if (typeof _openCell === 'undefined' || _openCell !== id) openDrawer(id); f(); }; }
  return [
    { hd: (nm || 'Culture').trim().slice(0, 40) },
    { label: 'Open', act: function(){ openDrawer(id); } },
    { label: 'Split / passage…', act: inDrawer(function(){ openSplit(id); }) },
    { label: 'Freeze vials…', act: function(){ freezeCulture(id); } },
    { label: 'More', sub: [
      { label: 'Edit…', act: function(){ openCellForm(id); } },
      { label: 'Log a mycoplasma test', act: function(){ logMyco(id); } },
      { label: 'Open in Labbook', act: function(){ openCultureInLabbook(id); } }
    ] },
    { label: 'Delete…', danger: true, act: inDrawer(function(){ askRemove(id); }) }
  ];
}, { canvas: false, acts: [
  { l: 'New culture…', f: 'openCellForm', args: ['new'] },
  { l: 'Pick a cell line…', f: 'openCellPicker' },
  { l: 'As list', f: 'setIncLayout', args: ['list'], g: 'View' },
  { l: 'As grid', f: 'setIncLayout', args: ['grid'], g: 'View' }
] });
