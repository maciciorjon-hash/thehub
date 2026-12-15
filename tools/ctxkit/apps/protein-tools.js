// Protein Tools: the sequence and its results.
ctxApp(null, { acts: [
  { l: 'The results', f: 'copyResults', g: 'Copy' },
  { l: 'Clear the sequence', f: 'clearSeq', danger: true, when: function(){ var q = document.getElementById('seq-input'); return !!(q && q.value); } }
] });
