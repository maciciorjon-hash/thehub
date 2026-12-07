// BCA: from a plate-reader read of a BCA protein assay to how much water each sample needs. (The Hub calls it "spectra".)
(function(){
  var step = function(name){ return function(){ switchTab('standards'); setStep(name); }; };
  var res = function(){ switchTab('results'); };
  var MISS_PLATE = 'This appears once a plate is imported. Paste one into the grid, or load the test data.';
  var MISS_CURVE = 'This appears once the standards are painted and a curve is fitted.';
  var MISS_SAMPLES = 'This appears once the standard curve is fitted and samples are painted.';
  tourRegister({
    id: 'bca', name: 'BCA',
    blurb: 'BCA turns the plate-reader absorbance of a **BCA protein assay** into concentrations: paste the plate, mark the BSA standards to fit a curve, mark your samples, and it tells you **how much sample and water** to bring every sample to the same concentration.',
    where: function(){ var t = document.querySelector('.tab.active'); var d = t && t.getAttribute('data-tab'); return d === 'guide' ? 'guide' : d === 'graph' ? 'graph' : d === 'results' ? 'results' : d === 'history' ? 'plate' : bcStep === 'readings' ? 'import' : bcStep === 'samples' ? 'samples' : 'standards'; },
    data: { label: 'Load the test data', has: function(){ var r = document.getElementById('import-results'); return !!(r && r.offsetParent !== null); }, load: function(){ switchTab('standards'); loadTestData(); } },
    intro: [{ t: 'Welcome to BCA',
      b: 'Paste the plate, paint the standards and the samples, and read off **how much sample and water** each one needs. About a minute; **Esc** leaves it at any point.',
      nodata: 'The steps need a plate to show anything — the test data is a simulated plate.' }],
    outro: [{ t: 'Come back any time', sel: '.tab[data-tab="guide"]', place: 'bottom', go: function(){ switchTab('guide'); },
      b: 'The **Guide** tab keeps the workflow, the R² table and the formulas in writing, with a tour of each section.' }],
    quick: [
      'Open your reader’s export in Excel, copy the **8 × 12** block of absorbances, click **A1** on the grid and paste. Press **Use this data**.',
      '**2 Standards:** drag across each duplicate pair of BSA wells and type its known concentration; pick Linear or Quadratic.',
      '**3 Samples:** drag across each sample’s duplicate wells and name it; set the dilution.',
      '**Results:** set a target concentration and volume. The table says how much sample and water each one needs.',
      '**Export** for the Excel workbook or CSV, and **Send to Labbook** from inside dHUB.'],
    tabs: [
      { id: 'plate', label: 'Plate', sel: '.tab[data-tab="standards"]', go: function(){ switchTab('standards'); },
        lead: 'One plate and three steps: **Readings**, **Standards**, **Samples**. The step says what the wells show and what a drag over them makes.',
        do: ['Press a step to move between them; the panel beside the plate holds what that step made.',
          'Painting works the same way in both: **drag** across a duplicate pair of wells to create one point.',
          'Click a painted well **once** (no drag) to leave it out of its average; click again to bring it back.'],
        steps: [{ sel: '.bc-steps', t: 'Three steps, one plate', place: 'bottom',
          b: 'Readings, then standards, then samples. Each step shows what is done.' }] },

      { id: 'import', label: 'Plate › Readings', tag: 'Readings', sel: '.bc-body', go: step('readings'), head: false,
        lead: 'Works with any plate reader. Paste any 8 × 12 block of absorbance values.',
        do: ['Open the reader’s own export in Excel and **copy an 8 × 12 range** of absorbance values, no headers.',
          'Click well **A1** and paste (`⌘V` / `Ctrl+V`). Values can also be typed.',
          'Press **Use this data**. The wells are coloured by their value, so a bad row or column shows at once.'],
        ref: [['Load test data', 'A synthetic plate — standards, samples and one deliberately bad replicate.'],
          ['Clear all', 'Starts again with another plate. The one on screen stays in History.']],
        watch: [{ k: 'warn', t: 'A new plate starts with no standards or samples painted.' }],
        steps: [{ sel: '#bc-platewrap', t: 'The plate', place: 'bottom',
          b: 'Copy an **8 × 12** block of absorbances from your reader’s export, click **A1** and paste, then **Use this data**.' }] },

      { id: 'standards', label: 'Plate › Standards', tag: 'Standards', sel: '.bc-body', go: step('standards'), head: false,
        lead: 'Standards are BSA wells of known concentration, and they are what the curve is built from.',
        do: ['**Drag** across a technical-duplicate pair of wells to create one standard point, then type its known concentration (µg/µL) in the list beside the plate.',
          'Include a **blank** (0 µg/µL) — it anchors the curve.',
          'To leave out an overflowing or odd well, **click it once** (no drag). It stays assigned, struck through, and the curve marks it with a cross.',
          'Choose **Linear** or **Quadratic** above the curve (quadratic needs at least three points).'],
        ref: [['Linear vs quadratic', 'BCA is nonlinear over a wide range: a straight line biases interpolated concentrations, especially near the top. Use Quadratic unless your standards span a narrow, clearly linear range.'],
          ['R² > 0.99', 'Excellent.'],
          ['R² 0.95 – 0.99', 'Acceptable — consider excluding a borderline replicate.'],
          ['R² < 0.95', 'Poor — check pipetting, reagent freshness or a mistyped concentration.']],
        steps: [
          { sel: '#bc-platewrap', t: 'Paint the BSA standards', place: 'right', miss: MISS_PLATE,
            b: '**Drag across each duplicate pair** of standard wells, then type its concentration in the list.' },
          { deep: true, sel: '#sc-canvas', t: 'The standard curve', place: 'left', miss: MISS_PLATE,
            b: 'Open circles are the wells, filled ones the mean of each standard. The line is solid across the standards and dashed beyond them.' },
          { deep: true, sel: '#sc-fit-seg', t: 'Linear or quadratic?', place: 'left', miss: MISS_PLATE,
            b: '**Quadratic** usually follows BCA standards better. Linear suits a narrow, clearly linear range.' }] },

      { id: 'samples', label: 'Plate › Samples', tag: 'Samples', sel: '.bc-body', go: step('samples'), head: false,
        lead: 'Paint each sample the same way as the standards and name it. Its concentration comes from the curve, corrected for its dilution.',
        do: ['Drag across a duplicate pair to create one sample, and type its name in the list.',
          'Set **Dilution of every sample** — how much each was diluted before it went on the plate. Type in a sample’s own box to override it.',
          'The list shows each sample’s concentration as you paint.'],
        ref: [['In well', 'The standard curve inverted at the sample’s mean absorbance.'],
          ['Stock', 'Concentration in the well × the dilution factor.'],
          ['Extrapolated', 'Outside the standards’ concentration range — dilute and read again to confirm.'],
          ['Only 1 well', 'One replicate was left out, so the average is a single read.']],
        steps: [
          { sel: '#bc-platewrap', t: 'Paint your samples', place: 'right', miss: MISS_PLATE,
            b: 'Drag across each sample’s wells. Its row appears beside the plate.' },
          { deep: true, sel: '#master-dilution', t: 'The dilution', place: 'left', miss: MISS_PLATE,
            b: 'How much every sample was diluted **before** it went on the plate. A sample’s own box overrides it.' }] },

      { id: 'results', label: 'Results', sel: '.tab[data-tab="results"]', go: res,
        lead: 'Set one target concentration and volume. Every sample is diluted with water to it, and the table says how.',
        do: ['Type the **target concentration** (µg/µL) and **volume** (µL) — for a Western, the loading you want in every lane.',
          'Read **Sample µL** and **Water µL** for each.',
          'Pick a row to find that sample on the curve.',
          '**Export** has the Excel workbook, the CSV files and **Send to Labbook**.'],
        ref: [['Sample µL', 'target concentration × target volume ÷ stock concentration.'],
          ['Water µL', 'target volume − sample volume.'],
          ['Too dilute', 'A sample already below the target cannot be concentrated by adding water.']],
        steps: [
          { sel: '#norm-target-conc', t: 'One target for every sample', place: 'bottom', miss: MISS_SAMPLES,
            b: 'The concentration and volume you want in every lane.' },
          { sel: '#samples-table', t: 'How to prepare each sample', place: 'top', miss: MISS_SAMPLES,
            b: 'Concentration, then the **sample** and **water** volumes.' },
          { deep: true, sel: '#rs-canvas', t: 'Samples on the curve', place: 'left', miss: MISS_SAMPLES,
            b: 'Each diamond is a sample; orange ones are extrapolated. Pick a row to follow it to both axes.' },
          { deep: true, sel: '#rs-exp-btn', t: 'Take it with you', place: 'bottom',
            b: 'The Excel workbook, the CSV files, and **Send to Labbook** from inside dHUB.' }] }
      ,
      { id: 'graph', label: 'Graph', sel: '.tab[data-tab="graph"]', go: function(){ switchTab('graph'); }, full: false,
        lead: 'The standard curve as a figure for a paper or a slide, drawn by the same chart editor as the other apps.',
        do: ['Every well of each standard is a point; click a value in **Compounds** (Series) to leave it out of the figure and the line is fitted again without it.',
          'The equation and R² are in the third title line; edit or remove them like any title. Choose axis ranges, markers and palette.',
          'Export **PNG** at 300, 600 or 1200 dpi, a vector **PDF**, or **SVG**.'],
        steps: [{ sel: '#bg-root', t: 'The standard curve', place: 'top', miss: MISS_CURVE, b: 'Click anything in the figure to edit it. **PNG** and **PDF** export what you see.' }] }
    ],
    words: [
      ['BSA standard', 'Bovine serum albumin at a known concentration — the points the curve is built from.'],
      ['Standard curve', 'Absorbance against known concentration, fitted linear or quadratic, then inverted to read samples.'],
      ['R²', 'How well the curve fits the standards. Above 0.99 is excellent; below 0.95 is poor.'],
      ['Dilution', 'How much a sample was diluted before it went on the plate.'],
      ['Final concentration', 'The concentration of the undiluted sample: assay-well concentration × dilution.'],
      ['Extrapolated', 'Outside the range of the standards.'],
      ['Target', 'The concentration and volume every sample is brought to.']],
    faq: [
      ['Results are empty', 'Results need a plate, two standards with a concentration, and at least one sample.'],
      ['My R² is low', 'Look for a replicate that is far from its pair — click it once to leave it out — or a mistyped concentration. If the standards span a wide range, try Quadratic.'],
      ['A sample is “Extrapolated”', 'Its absorbance is outside the standards. Dilute it and re-run, or extend the standards.'],
      ['A sample is “too dilute”', 'It is already below the target concentration; water cannot concentrate it. Lower the target or load more volume.'],
      ['I started another plate and lost my samples', 'Open the earlier plate from **History**.'],
      ['Does it need a particular plate reader?', 'No. Any export that gives an 8 × 12 block of absorbances can be pasted.']],
    keys: [['⌘V / Ctrl+V', 'Paste the plate (from A1, or from the well you clicked)'], ['[  ]', 'Previous and next tab'], ['Click a painted well', 'Leave it out of its average — again to bring it back'], ['Drag', 'Paint a duplicate pair as a standard or a sample']]
  });
})();
