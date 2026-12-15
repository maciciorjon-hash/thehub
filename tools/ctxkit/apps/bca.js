// BCA: send and export (the same two files as the Export tab).
function bcaExportFile(){ bcaHist.exportFile(); }
ctxApp(null, { acts: [
  { l: 'Send the samples to Labbook', f: 'sendSamplesToLabbook' },
  { l: 'Excel workbook', f: 'exportWorkbook', g: 'Export' },
  { l: 'Analysis file (.json)', f: 'bcaExportFile', g: 'Export' },
  { l: 'Clear the plate', f: 'clearPlate', danger: true }
] });
