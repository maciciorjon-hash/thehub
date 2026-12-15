// Cuppa
ctxApp(null, { canvas: false, acts: [
  { l: 'Add a member', f: 'openAddMember', when: function(){ return !!isAdmin; } },
  { l: 'Settings…', f: 'openSettings', when: function(){ return !!isAdmin; } },
  { l: 'Wall of shame', f: 'copyWallOfShame', g: 'Copy' }
] });
