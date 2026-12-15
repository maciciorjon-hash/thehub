// Ribbon: the 3D viewer is WebGL and cannot be read back as an image by the kit, so the viewer has its own menu
// (the structure under the pointer, in ribbon.html) and everywhere else offers the figure's actions.
function _rbHas(){ return !!window.currentModel; }
ctxApp(null, { canvas: false, acts: [
  { l: 'Open file…', f: 'rbOpenFilePicker' },
  { l: 'Fit to view', f: 'fitToView', k: 'F', when: _rbHas },
  { l: 'Multi-panel figure…', f: 'openPanels', when: _rbHas },
  { l: 'Image', f: 'copyImage', g: 'Copy', when: _rbHas },
  { l: 'Image…', f: 'openExport', g: 'Export', when: _rbHas },
  { l: 'PyMOL script', f: 'exportPyMOL', g: 'Export', when: _rbHas },
  { l: 'ChimeraX script', f: 'exportChimeraX', g: 'Export', when: _rbHas }
] });
