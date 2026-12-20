// dHUB itself: the rail, the search, the sync light, Settings and Help. The tool tours start from each tool's own Guide tab.
(function(){
  var admin = function(){ try { return !!isAdmin; } catch (e) { return false; } };
  tourRegister({
    id: 'hub', name: 'dHUB',
    blurb: 'dHUB is one place to **log, annotate, analyse and export** an experiment: Labbook plans and records it, the analysis tools turn plate reads into potencies, and the Archive holds the protocols with their calculators.',
    where: function(){ return 'home'; },
    fresh: function(){ return false; },                 // offered by the Help assistant and Settings › About, never unasked
    intro: [{ t: 'Welcome to dHUB',
      b: 'One page, many tools. This tour is about the page around them — the rail, search, sync, Settings and Help; each tool has its own tour on its **Guide** tab. About a minute; **Esc** leaves.' }],
    outro: [{ t: 'Come back any time', sel: '#opts-btn', place: 'bottom',
      b: 'This tour is in **Settings › About**, and the Help assistant offers it when you ask for a tour.' }],
    tabs: [
      { id: 'rail', label: 'The rail', sel: '#ws-rail', place: 'right', skip: function(){ return !admin(); },
        lead: '**Journal, Planner, Experiments, Meetings** and **Designer** are Labbook. Then **Results**, **Data Analysis** (Echo, Lumina, Beacon, Tempo, Hit Finder, Dora, BCA), **Archive** (protocols, antibodies, primers, plasmids) and **Cells** (incubator, lines, freezer). **More apps** holds the rest. `⌥1` to `⌥9` jump to one.',
        do: [], steps: [] },
      { id: 'chips', label: 'Tasks and Note', sel: '#nav-chips', place: 'bottom', skip: function(){ return !admin(); },
        lead: '**tasks** counts what is due today and opens it in the Planner. **Note** jots a line onto today’s Journal page from anywhere.',
        do: [], steps: [] },
      { id: 'search', label: 'Search', sel: '#hub-search-wrap', place: 'bottom',
        lead: '`⌘K` searches from anywhere — experiments, steps, notes, protocols, antibodies, freezer boxes and the tools themselves.',
        do: [], steps: [] },
      { id: 'health', label: 'Sync and backup', sel: '#ws-rail .ws-health', place: 'right', skip: function(){ return !admin(); },
        lead: 'Shows whether the notebook is saved to the cloud and when the last backup was written. Hover it for what to check.',
        do: [], steps: [] },
      { id: 'settings', label: 'Settings', sel: '#opts-btn', place: 'bottom',
        lead: '**Appearance** has the Default and Tape themes, dark mode and Dotty. **Data** has the backups. **About** has the version and what changed in it.',
        do: [], steps: [] },
      { id: 'help', label: 'Help', sel: '#as-bubble', place: 'left',
        lead: 'Ask how something works, in dHUB or in the tool that is open. It answers from notes written for each tool and points at the real button.',
        do: [], steps: [] }
    ]
  });
})();
