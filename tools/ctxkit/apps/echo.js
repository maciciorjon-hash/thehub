// Echo: the analysis and the project. Its column headers, plots and plate keep their own menus.
ctxApp(null, { acts: [
  { l: 'Run the analysis', f: 'runPipeline' },
  { l: 'Setup…', f: 'openSetupModal' },
  { l: 'Open…', f: 'openEchoProject', g: 'Project' },
  { l: 'Save', f: 'saveEchoProject', g: 'Project' },
  { l: 'Transfer summary', f: '_egCopy', g: 'Copy' },
  { l: 'Transfer plan (.csv)', f: '_egExportPlan', g: 'Export' }
] });
