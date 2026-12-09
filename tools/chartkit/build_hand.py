#!/usr/bin/env python3
"""Write tools/chartkit/ck-hand.js: the outlines of Caveat Brush (the marker Tape writes with) for the figure's source label.

An SVG drawn as an image cannot load a page font and the hand-written PDF has only Helvetica, so the label is drawn as shapes.
Needs fontTools + brotli (not part of the app; run it only to change the glyph set):

    python3 tools/chartkit/build_hand.py
"""
import pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
f = TTFont(ROOT / 'vendor/fonts/caveat-brush-latin.woff2')
gs, cm = f.getGlyphSet(), f.getBestCmap()
import string
CHARS = string.ascii_letters + string.digits + '_-.:/()+,#·'

class P(BasePen):
    def __init__(s, g): super().__init__(g); s.o = []
    def _p(s, *pts): return ' '.join('%d %d' % (round(x / 2), round(y / 2)) for x, y in pts)
    def _moveTo(s, p): s.o.append('M' + s._p(p))
    def _lineTo(s, p): s.o.append('L' + s._p(p))
    def _curveToOne(s, a, b, c): s.o.append('C' + s._p(a, b, c))
    def _qCurveToOne(s, a, b): s.o.append('Q' + s._p(a, b))
    def _closePath(s): s.o.append('Z')
    def _endPath(s): s.o.append('Z')

g = {}
for ch in CHARS:
    name = cm.get(ord(ch))
    if not name: continue
    pen = P(gs); gs[name].draw(pen)
    g[ch] = [round(gs[name].width / 2), ''.join(pen.o)]
space = round(gs[cm[32]].width / 2)
import json
js = ('/* Caveat Brush outlines (SIL OFL 1.1), written by tools/chartkit/build_hand.py. Units: 500 per em, y up. Q = quadratic. */\n'
      'var ChartKitHand = (function(){\n  var UPM = 500, SPACE = %d, G = %s;\n' % (space, json.dumps(g, ensure_ascii=False, separators=(',', ':'))) +
      """  function has(text){ return String(text).split('').every(function(c){ return c === ' ' || !!G[c]; }); }
  function width(text, size){ var w = 0; String(text).split('').forEach(function(c){ w += (G[c] ? G[c][0] : SPACE); }); return w * size / UPM; }
  // The whole label as one path in font units, starting at x = 0 on the baseline.
  function path(text){
    var x = 0, out = [];
    String(text).split('').forEach(function(c){
      var gl = G[c]; if (!gl) { x += SPACE; return; }
      var dx = x; out.push(gl[1].replace(/(-?\\d+) (-?\\d+)/g, function(m, a, b){ return (+a + dx) + ' ' + b; })); x += gl[0];
    });
    return out.join('');
  }
  return { has: has, width: width, path: path, UPM: UPM };
})();
""")
(ROOT / 'tools/chartkit/ck-hand.js').write_text(js, encoding='utf-8')
print('ck-hand.js', len(js), 'bytes,', len(g), 'glyphs')
