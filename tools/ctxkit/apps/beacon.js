// Beacon: readings in, results out (the same three files as the Export tab).
function bBeaconExportFile(){ bhist.exportFile(); }
ctxApp(function(e, t){ return typeof bDataCtx === 'function' ? bDataCtx(e, t) : null; }, { acts: [
  { l: 'Load reader files…', f: 'bPickFiles' },
  { l: 'Paste values', f: 'bPasteButton' },
  { l: 'For Prism', f: 'copyPrism', g: 'Copy' },
  { l: 'Results table', f: 'copyResultsTSV', g: 'Copy' },
  { l: 'Excel workbook', f: 'generateOutputXLSX', g: 'Export' },
  { l: 'Curve PDFs', f: 'bCurvePDFs', g: 'Export' },
  { l: 'Analysis file (.json)', f: 'bBeaconExportFile', g: 'Export' },
  { l: 'Send to Labbook…', f: 'sendResultsToLabbook' },
  { l: 'Clear all', f: 'bClearAll', danger: true }
] });
