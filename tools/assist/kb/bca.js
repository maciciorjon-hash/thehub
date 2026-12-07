// BCA: from a plate-reader read to how to prepare each sample. (The Hub calls it "spectra".)
(function(){
  var MISS_PLATE = 'This appears once a plate is imported. Paste one into the grid (or load the test data) first.';
  var MISS_CURVE = 'This appears once the standards are painted and a curve is fitted.';
  var step = function(name){ return function(w){ if (w.switchTab) w.switchTab('standards'); if (w.setStep) w.setStep(name); }; };
  var results = function(w){ if (w.switchTab) w.switchTab('results'); };
  function vis(w, sel){ var e = w.document.querySelector(sel); return !!(e && e.offsetParent !== null); }
  assistRegister('spectra', {
    name: 'BCA',
    blurb: 'BCA turns the plate-reader absorbance of a BCA protein assay into concentrations: paste the plate, mark the BSA standards to fit a curve, mark your samples, and it tells you how much water to add to bring every sample to the same concentration.',
    first: ['start', 'tour', 'import', 'standards', 'samples'],
    screen: function(w){ return vis(w, '#panel-guide.active') ? 'guide' : 'workflow'; },
    diag: function(w){
      var d = [];
      if (vis(w, '#panel-guide.active')) return d;
      if (!w.document.querySelector('#bc-plate .well')) d.push({ msg: 'Next: **paste the plate** and press **Use this data**.', t: 'import' });
      else if (!w.document.querySelector('#standards-list .bc-li')) d.push({ msg: 'Next: **drag across each duplicate pair** of standards.', t: 'standards' });
      else if (!w.document.querySelector('#samples-list .bc-li')) d.push({ msg: 'Next: **paint your samples.**', t: 'samples' });
      return d;
    },
    topics: [
      { id: 'tour', t: 'Take a guided tour', group: 'Getting started', on: ['workflow'],
        q: ['guided tour', 'take the tour', 'tour of this tool', 'show me around', 'visita guiada', 'recorrido guiado', 'enseñame la herramienta'],
        a: 'A one-minute tour moves through each part of this tool and points at what it is for. It is also on the **Guide** tab, where every part has a tour of its own.',
        go: [{ l: 'Take the tour', fn: 'appTour' }],
        show: { sel: '.tab[data-tab="guide"]', say: 'The Guide tab keeps the tour, and a tour for each part.' } },
      { id: 'start', t: 'The workflow, start to finish', group: 'Getting started', on: ['workflow'],
        q: ['how does it work', 'how to use', 'get started', 'workflow', 'steps', 'first time', 'tutorial', 'como funciona', 'como se usa', 'empezar', 'primeros pasos', 'flujo'],
        a: 'The **Plate** tab has one plate and three steps; **Results** has the table.',
        steps: ['**1 Readings:** paste the absorbance values.', '**2 Standards:** paint the BSA duplicates and give each its concentration; a curve is fitted.', '**3 Samples:** paint your samples and name them.', '**Results:** set a target concentration and volume; the table says how much sample and water to use.'],
        prep: step('readings'),
        show: [{ sel: '#bc-platewrap', say: 'Start by pasting the plate here.' }],
        go: [{ l: 'Load the test data', fn: 'loadTestData' }], see: ['import', 'standards', 'samples', 'target'] },
      { id: 'import', t: 'Import the plate from a reader', group: 'Plate', on: ['workflow'],
        q: ['import', 'paste', 'paste plate', 'load data', 'plate reader', 'absorbance', 'excel', 'copy from excel', 'importar', 'pegar', 'pegar placa', 'cargar datos', 'lector de placas', 'absorbancia', 'use this data', '562'],
        a: 'It works with any plate reader.',
        steps: ['Open the reader’s export in Excel and copy an **8×12** range of absorbance values, with no headers.', 'Click well **A1** and paste (`⌘V` / `Ctrl+V`). You can also type values by hand.', 'Press **Use this data**.'],
        tip: 'The wells are coloured by their value, so a bad row or column shows at once.',
        prep: step('readings'),
        show: [{ sel: '#bc-platewrap', say: 'Click **A1** here, then paste.' }, { sel: '#rd-empty .btn-primary', say: 'Then press **Use this data**.' }],
        go: [{ l: 'Load the test data', fn: 'loadTestData' }] },
      { id: 'test-data', t: 'Try it with test data', group: 'Plate', on: ['workflow'],
        q: ['test data', 'example', 'demo', 'sample data', 'try it', 'datos de prueba', 'ejemplo', 'probar'],
        a: 'The test-data button fills the grid with a finished example so you can see every step working before using your own plate.',
        go: [{ l: 'Load the test data', fn: 'loadTestData' }] },
      { id: 'standards', t: 'Paint the BSA standards', group: 'Standards', on: ['workflow'],
        q: ['standards', 'bsa', 'standard curve', 'paint wells', 'known concentration', 'duplicate', 'estandares', 'curva estandar', 'curva patron', 'pintar pocillos', 'concentracion conocida', 'duplicados'],
        a: 'Standards are BSA wells of known concentration, and they are what the curve is built from.',
        steps: ['Drag across a **technical-duplicate pair** of wells to create one standard point.', 'Enter its known concentration (µg/µL) in the list beside the plate.', 'Repeat for every standard.'],
        tip: 'To leave out an overflowing or odd well, click a painted well once (without dragging). Click it again to bring it back.',
        prep: step('standards'),
        show: [{ sel: '#bc-platewrap', say: 'Drag across each duplicate pair.', miss: MISS_PLATE }, { sel: '#standards-list', say: 'Type each concentration here.', miss: MISS_PLATE }], see: ['curve', 'exclude-well'] },
      { id: 'exclude-well', t: 'Leave out a bad well', group: 'Standards', on: ['workflow'],
        q: ['exclude well', 'outlier', 'remove well', 'overflow', 'ignore well', 'bad well', 'excluir pocillo', 'quitar pocillo', 'pocillo malo', 'valor raro', 'include well'],
        a: 'Click an already-painted well once, without dragging, to exclude it from the average — an overflow or an obvious outlier. Click it again to include it.',
        prep: step('standards'),
        show: { sel: '#bc-platewrap', say: 'Click a painted well once.', miss: MISS_PLATE } },
      { id: 'curve', t: 'Linear or quadratic curve?', group: 'Standards', on: ['workflow'],
        q: ['linear', 'quadratic', 'fit', 'r2', 'r squared', 'curve fit', 'equation', 'lineal', 'cuadratica', 'ajuste', 'ecuacion', 'r cuadrado', 'standard curve fit', 'nonlinear'],
        a: 'Choose the fit above the curve, on the **Standards** step. BCA is genuinely nonlinear across a wide range, so **quadratic** usually follows the standards better over a wide range; **linear** is fine when the standards span a narrow range.',
        tip: 'The R² badge and the equation under the curve tell you how well it fits. A poor R² usually means a bad well or a wrong concentration.',
        prep: step('standards'),
        show: { sel: '#sc-fit-seg', say: 'Pick the fit here.', miss: MISS_PLATE } },
      { id: 'samples', t: 'Paint and name your samples', group: 'Samples', on: ['workflow'],
        q: ['samples', 'paint samples', 'name samples', 'unknowns', 'muestras', 'pintar muestras', 'nombrar muestras', 'desconocidas', 'lysates', 'lisados', 'sample prep'],
        steps: ['On the **Samples** step, drag across a duplicate pair of wells to create one sample.', 'Give it a name.', 'Repeat for every sample.'],
        tip: 'Every sample takes the dilution at the top of the list unless you change it.',
        prep: step('samples'),
        show: { sel: '#bc-platewrap', say: 'Drag across each sample’s duplicate pair.', miss: MISS_PLATE }, see: ['dilution', 'target'] },
      { id: 'dilution', t: 'The dilution of my samples', group: 'Samples', on: ['workflow'],
        q: ['dilution', 'diluted', 'default dilution', 'dilution factor', 'dilucion', 'diluido', 'factor de dilucion', 'per sample dilution', '10x'],
        a: 'Enter how much each sample was diluted **before** it went on the plate. **Dilution of every sample** applies to all, and you can override it on any one. The stock concentration is corrected for it.',
        prep: step('samples'),
        show: { sel: '#master-dilution', say: 'The dilution of every sample.', miss: MISS_PLATE } },
      { id: 'target', t: 'Get every sample to the same concentration', group: 'Results', on: ['workflow'],
        q: ['normalize', 'normalise', 'target concentration', 'target volume', 'add water', 'equal loading', 'how much water', 'igualar', 'normalizar', 'concentracion final', 'volumen final', 'cuanta agua', 'carga igual', 'western loading'],
        a: 'On **Results**, set the target concentration (µg/µL) and volume (µL). Each sample is diluted with water to that concentration and volume from its final, dilution-corrected concentration; the table gives the sample and water volumes.',
        warn: 'A sample already more dilute than the target can’t be concentrated. It is flagged instead of showing a negative water volume.',
        prep: results,
        show: [{ sel: '#norm-target-conc', say: 'Target concentration.', miss: 'This appears once samples are painted.' }, { sel: '#norm-target-vol', say: 'And target volume.', miss: 'This appears once samples are painted.' }, { sel: '#samples-table', say: 'The table says how to prepare each sample.', miss: 'This appears once samples are painted.' }] },
      { id: 'prepare', t: 'Prepare the tubes one at a time', group: 'Results', on: ['workflow'],
        q: ['prepare samples', 'one by one', 'step by step', 'pipetting', 'bench mode', 'add water to each', 'lost my place', 'preparar muestras', 'una a una', 'paso a paso', 'pipetear', 'modo guiado', 'me pierdo'],
        a: '**Results › Prepare samples** shows one tube at a time, large: a round of **water**, then a round of **sample**.',
        steps: ['Set the target concentration and volume, then press **Prepare samples**.', 'Add what the screen says, then press **→**, **Space** or **Next**. **←** goes back one.', 'Press a tube in the list to jump to it, or a round to do that one first.'],
        tip: 'Close it whenever you like: it comes back to the same tube while the volumes are the same.',
        prep: results,
        show: [{ sel: '#bc-prep-btn', say: 'Press this to start.', miss: 'This appears once samples are painted.' }] },
      { id: 'export', t: 'Export the tables', group: 'Results', on: ['workflow'],
        q: ['export', 'download', 'save', 'excel', 'csv', 'workbook', 'exportar', 'descargar', 'guardar', 'xlsx'],
        a: '**Export**, at the end of the tab row: the Excel workbook, the samples as CSV and the raw plate as CSV.',
        show: { sel: '#rs-exp-btn', say: 'Everything you can take with you is here.' } },
      { id: 'send-labbook', t: 'Send the samples to Labbook', group: 'Results', needs: 'labbook',
        q: ['labbook', 'send to labbook', 'notebook', 'experiment', 'enviar a labbook', 'cuaderno'],
        a: 'Inside dHUB, **Export → Send to Labbook** puts the sample table — concentrations and loading volumes — on an experiment’s Results tab.' },
      { id: 'guide', t: 'Where is the guide?', group: 'Getting started',
        q: ['guide', 'help', 'manual', 'documentation', 'guia', 'ayuda', 'instrucciones'],
        a: 'The **Guide** tab, after History, explains the assay and the method in more detail.',
        show: { sel: '.tab[data-tab="guide"]', say: 'The Guide is here.' } },
      { id: 'sections-locked', t: 'Why is Results empty?', group: 'Getting started', on: ['workflow'],
        q: ['results empty', 'nothing shows', 'empty', 'why is it empty', 'no aparece', 'vacio', 'no sale nada', 'no results', 'sin resultados'],
        a: 'Results need a plate, two standards with a concentration, and at least one sample.' }
    ]
  });
})();
