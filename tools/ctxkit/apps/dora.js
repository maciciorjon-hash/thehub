// Dora: open, export.
ctxApp(null, { acts: [
  { l: 'Open from Echo', f: 'openFromEcho' },
  { l: 'Send the compounds shown to Labbook', f: 'sendLabbook', args: [false], when: function(){ return RAW.length > 0 && hubReady('labbook'); } },
  { l: 'Results (.csv)', f: 'exportCSV', g: 'Export', when: function(){ return RAW.length > 0; } },
  { l: 'Structures and data (.sdf)', f: 'exportSDF', g: 'Export', when: function(){ return RAW.some(function(c){ return c.smiles; }); } },
  { l: 'Plot (.png)', f: 'exportScatter', args: ['transparent'], g: 'Export', when: function(){ return RAW.length > 0; } },
  { l: 'Table (.png)', f: 'exportTable', args: ['transparent'], g: 'Export', when: function(){ return RAW.length > 0; } }
] });
