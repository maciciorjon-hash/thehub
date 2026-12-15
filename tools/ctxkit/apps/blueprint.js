// Blueprint: the plate's own actions (the plate canvas keeps its own right-click).
ctxApp(null, { acts: [
  { l: 'Paste reader values…', f: 'pdOpenValues' },
  { l: 'Send to Labbook', f: 'sendPlateToLabbook' },
  { l: 'Plate (.png)', f: 'exportPNG', g: 'Export' },
  { l: 'Clear the plate', f: 'clearPlate', danger: true, when: function(){ return Object.keys(wellState).length > 0; } }
] });
