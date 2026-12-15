// Archive: a protocol card or the protocol that is open.
ctxApp(function(e, t){
  var a = ctxApp.arg(t, 'openProtocol'), id = a ? a.id : window._openProtocolId;
  if (!id) return null;
  var p = (window.PROTOCOLS || []).filter(function(x){ return x.id === id; })[0];
  return [
    { hd: p ? p.name : id },
    !window._openProtocolId || a ? { label: 'Open', act: function(){ openProtocol(id); } } : null,
    { label: 'Use in a Labbook experiment', act: function(){ openProtocolInLabbook(id); } },
    { label: 'As text', g: 'Copy', act: function(){ copyProtocolText(id); } },
    { label: 'PDF / print', g: 'Export', act: function(){ exportProtocolPDF(id); } },
    { label: 'CSV (Excel)', g: 'Export', act: function(){ exportProtocolCSV(id); } },
    window._openProtocolId && !a && { label: 'Back to all protocols', act: closeProtocol }
  ];
}, { canvas: false });
