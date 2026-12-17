/* ChartKit export — the scene drawn as SVG, as a vector PDF, and as a PNG at any dpi.
 *
 * Nothing here knows what a chart is: it draws primitives (line, path, rect, circle, marker, text, group).
 * The PDF is written by hand (Helvetica, one page, the figure's own size) so it stays vector and needs no library.
 */
var ChartKitExport = (function(){
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v){ return String(+(+v).toFixed(2)); }

  // ── SVG ─────────────────────────────────────────────────────
  function markerPath(type, cx, cy, r){
    if (type === 'square') return 'M' + n(cx - r) + ' ' + n(cy - r) + 'H' + n(cx + r) + 'V' + n(cy + r) + 'H' + n(cx - r) + 'Z';
    if (type === 'triangle') return 'M' + n(cx) + ' ' + n(cy - r * 1.15) + 'L' + n(cx + r * 1.1) + ' ' + n(cy + r * 0.85) + 'H' + n(cx - r * 1.1) + 'Z';
    if (type === 'diamond') return 'M' + n(cx) + ' ' + n(cy - r * 1.3) + 'L' + n(cx + r * 1.3) + ' ' + n(cy) + 'L' + n(cx) + ' ' + n(cy + r * 1.3) + 'L' + n(cx - r * 1.3) + ' ' + n(cy) + 'Z';
    return null;
  }
  function svgPrim(p, attrs){
    var a = attrs ? ' ' + attrs : '', el = p.el ? ' data-el="' + esc(p.el) + '"' : '';
    var st = function(){ return (p.stroke ? ' stroke="' + p.stroke + '" stroke-width="' + n(p.sw || 1) + '"' + (p.dash ? ' stroke-dasharray="' + p.dash + '"' : '') + (p.cap ? ' stroke-linecap="' + p.cap + '"' : '') + ' stroke-linejoin="round"' : ''); };
    if (p.t === 'line') return '<line' + el + a + ' x1="' + n(p.x1) + '" y1="' + n(p.y1) + '" x2="' + n(p.x2) + '" y2="' + n(p.y2) + '"' + st() + '/>';
    if (p.t === 'path') { if (!p.pts.length) return ''; var d = p.pts.map(function(q, i){ return (i ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }).join(''); return '<path' + el + a + ' d="' + d + (p.closed ? 'Z' : '') + '" fill="' + (p.closed && p.fill ? p.fill : 'none') + '"' + st() + (p.clip ? ' clip-path="url(#ckclip)"' : '') + '/>'; }
    if (p.t === 'rect') return '<rect' + el + a + ' x="' + n(p.x) + '" y="' + n(p.y) + '" width="' + n(p.w) + '" height="' + n(p.h) + '" fill="' + (p.fill || 'none') + '"' + st() + '/>';
    if (p.t === 'circle') return '<circle' + el + a + ' cx="' + n(p.cx) + '" cy="' + n(p.cy) + '" r="' + n(p.r) + '" fill="' + (p.fill || 'none') + '"' + st() + (p.clip ? ' clip-path="url(#ckclip)"' : '') + '/>';
    if (p.t === 'marker') { var mp = markerPath(p.type, p.cx, p.cy, p.r); return mp ? '<path' + el + a + ' d="' + mp + '" fill="' + (p.fill || 'none') + '"' + st() + (p.clip ? ' clip-path="url(#ckclip)"' : '') + '/>' : '<circle' + el + a + ' cx="' + n(p.cx) + '" cy="' + n(p.cy) + '" r="' + n(p.r) + '" fill="' + (p.fill || 'none') + '"' + st() + (p.clip ? ' clip-path="url(#ckclip)"' : '') + '/>'; }
    if (p.t === 'text') {
      var tf = (p.rot ? ' transform="rotate(' + n(p.rot) + ' ' + n(p.x) + ' ' + n(p.y) + ')"' : '');
      return '<text' + el + a + ' x="' + n(p.x) + '" y="' + n(p.y) + '"' + tf + ' font-family="' + esc(p.font || 'Arial') + ', Helvetica, sans-serif" font-size="' + n(p.size) + '"' + (p.bold ? ' font-weight="bold"' : '') + (p.italic ? ' font-style="italic"' : '') + ' text-anchor="' + p.anchor + '" fill="' + (p.fill || '#000') + '">' + textSpans(p) + '</text>';
    }
    if (p.t === 'outline') return '<path' + el + a + ' transform="translate(' + n(p.x) + ' ' + n(p.y) + ')' + (p.rot ? ' rotate(' + n(p.rot) + ')' : '') + ' scale(' + (+p.s).toFixed(5) + ' -' + (+p.s).toFixed(5) + ')" d="' + p.d + '" fill="' + (p.fill || '#000') + '"/>';
    if (p.t === 'group') return '<g' + el + a + '>' + p.kids.map(function(k){ return svgPrim(k); }).join('') + '</g>';
    return '';
  }
  // 10^6 written "10^6" is set as a superscript
  function textSpans(p){
    var parts = String(p.text).split(/\^(-?\d+)/);
    if (parts.length === 1) return esc(p.text);
    return parts.map(function(s, i){ return i % 2 ? '<tspan dy="' + n(-p.size * 0.38) + '" font-size="' + n(p.size * 0.7) + '">' + esc(s) + '</tspan><tspan dy="' + n(p.size * 0.38) + '"></tspan>' : esc(s); }).join('');
  }
  function toSVG(scene, o){
    o = o || {};
    var px = o.px;
    var head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n(scene.W) + ' ' + n(scene.H) + '"' + (px ? ' width="' + px.w + '" height="' + px.h + '"' : ' width="' + n(scene.W) + 'pt" height="' + n(scene.H) + 'pt"') + '>';
    var defs = '<defs><clipPath id="ckclip"><rect x="' + n(scene.clip.x) + '" y="' + n(scene.clip.y) + '" width="' + n(scene.clip.w) + '" height="' + n(scene.clip.h) + '"/></clipPath></defs>';
    var bg = o.transparent ? '' : '<rect x="0" y="0" width="' + n(scene.W) + '" height="' + n(scene.H) + '" fill="#ffffff"/>';
    return head + defs + bg + scene.prims.map(function(p){ return svgPrim(p); }).join('') + '</svg>';
  }

  // ── PNG ─────────────────────────────────────────────────────
  var _crcT = null;
  function crc32(buf){
    if (!_crcT) { _crcT = new Uint32Array(256); for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; _crcT[i] = c >>> 0; } }
    var c2 = 0xFFFFFFFF; for (var j = 0; j < buf.length; j++) c2 = _crcT[(c2 ^ buf[j]) & 255] ^ (c2 >>> 8); return (c2 ^ 0xFFFFFFFF) >>> 0;
  }
  // Tell the file how big it is: pHYs is pixels per metre, so 1200 dpi is 47244.
  function setPngDpi(bytes, dpi){
    var ppm = Math.round(dpi / 0.0254), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    var at = 33, out = new Uint8Array(bytes.length + 21);   // 8 signature + 25 IHDR
    out.set(bytes.subarray(0, at), 0); out.set(chunk, at); out.set(bytes.subarray(at), at + 21);
    return out;
  }
  // The largest canvas a browser will make: the side and the area both have limits (iOS Safari: 16.7 Mpx).
  function pngSize(scene, dpi){
    var w = Math.round(scene.W / 72 * dpi), h = Math.round(scene.H / 72 * dpi), scaled = false, MAX_SIDE = 16000, MAX_AREA = 120e6;
    var k = Math.min(1, MAX_SIDE / Math.max(w, h), Math.sqrt(MAX_AREA / (w * h)));
    if (k < 1) { w = Math.floor(w * k); h = Math.floor(h * k); scaled = true; }
    return { w: w, h: h, dpi: dpi, effective: Math.round(w / (scene.W / 72)), scaled: scaled };
  }
  function toPNG(scene, dpi, o){
    o = o || {};
    return new Promise(function(resolve, reject){
      var sz = pngSize(scene, dpi), svg = toSVG(scene, { px: sz, transparent: o.transparent }), img = new Image();
      img.onload = function(){
        try {
          var cv = document.createElement('canvas'); cv.width = sz.w; cv.height = sz.h;
          var ctx = cv.getContext('2d'); if (!o.transparent) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, sz.w, sz.h); }
          ctx.drawImage(img, 0, 0, sz.w, sz.h);
          cv.toBlob(function(b){
            if (!b) { reject(new Error('The browser could not make an image this large (' + sz.w + ' × ' + sz.h + ' px) — choose a lower dpi.')); return; }
            b.arrayBuffer().then(function(ab){ resolve({ blob: new Blob([setPngDpi(new Uint8Array(ab), sz.effective)], { type: 'image/png' }), size: sz }); });
          }, 'image/png');
        } catch (e) { reject(e); }
      };
      img.onerror = function(){ reject(new Error('The chart could not be drawn to an image.')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  // ── PDF ─────────────────────────────────────────────────────
  var CP1252 = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F, 0x2212: 0x2D, 0x2032: 0x27, 0x03BC: 0xB5, 0x00D7: 0xD7 };
  function pdfStr(s){
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), b = c < 256 && !(c >= 0x80 && c <= 0x9F) ? c : (CP1252[c] !== undefined ? CP1252[c] : 63);
      if (b === 40 || b === 41 || b === 92) out += '\\' + String.fromCharCode(b); else if (b < 32 || b > 126) out += '\\' + ('00' + b.toString(8)).slice(-3); else out += String.fromCharCode(b);
    }
    return '(' + out + ')';
  }
  function col(h){ var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return '0 0 0'; var v = parseInt(m[1], 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map(function(x){ return n(x / 255); }).join(' '); }
  // A PDF of one or more pages. A page is { W, H, parts: [{ scene, x, y, s }] }: each part is a scene drawn at (x, y) from the page's top-left
  // at scale s (1 = its own size), so a page can hold six small figures and their captions. The figure's own PDF is the one-page, one-part case.
  function pdfWrite(pages){
    var scene = null, H = 0, ops = [], fontOf = function(p){ return p.bold && p.italic ? 'F4' : p.bold ? 'F2' : p.italic ? 'F3' : 'F1'; };
    function Y(y){ return n(H - y); }
    function stroke(p){ var s = n(p.sw || 1) + ' w ' + (p.cap === 'square' ? '2' : '1') + ' J 1 j ' + col(p.stroke) + ' RG ' + (p.dash ? '[' + p.dash + '] 0 d ' : '[] 0 d '); return s; }
    function paint(p, shape){
      var f = p.fill && p.fill !== 'none', s = !!p.stroke;
      var o = (f ? col(p.fill) + ' rg ' : '') + (s ? stroke(p) : '') + shape + (f && s ? ' B' : f ? ' f' : s ? ' S' : ' n');
      return 'q ' + o + ' Q';
    }
    // An outline (a label drawn as shapes) in page coordinates: font units → scaled and flipped → turned → moved; a quadratic becomes a cubic.
    function outlineOps(p){
      var th = (p.rot || 0) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th), t = p.d.match(/[MLQCZ]|-?\d+/g) || [], i = 0, o = [], cx = 0, cy = 0, ax = 0, ay = 0;
      function T(u, v){ var a = u * p.s, b = -v * p.s; return [p.x + a * cs - b * sn, p.y + a * sn + b * cs]; }
      function pt(u, v){ var q = T(u, v); return n(q[0]) + ' ' + Y(q[1]); }
      while (i < t.length) {
        var c = t[i++];
        if (c === 'M') { cx = ax = +t[i++]; cy = ay = +t[i++]; o.push(pt(cx, cy) + ' m'); }
        else if (c === 'L') { cx = +t[i++]; cy = +t[i++]; o.push(pt(cx, cy) + ' l'); }
        else if (c === 'Q') { var qx = +t[i++], qy = +t[i++], ex = +t[i++], ey = +t[i++]; o.push(pt(cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy)) + ' ' + pt(ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey)) + ' ' + pt(ex, ey) + ' c'); cx = ex; cy = ey; }
        else if (c === 'C') { var x1 = +t[i++], y1 = +t[i++], x2 = +t[i++], y2 = +t[i++]; cx = +t[i++]; cy = +t[i++]; o.push(pt(x1, y1) + ' ' + pt(x2, y2) + ' ' + pt(cx, cy) + ' c'); }
        else if (c === 'Z') { o.push('h'); cx = ax; cy = ay; }
      }
      return o.join(' ');
    }
    function draw(p){
      // a shape clipped to the plot (a point or bar past the end of a typed axis) is drawn inside the plot's rectangle
      if (p.clip && (p.t === 'rect' || p.t === 'circle' || p.t === 'marker')) { ops.push('q ' + n(scene.clip.x) + ' ' + Y(scene.clip.y + scene.clip.h) + ' ' + n(scene.clip.w) + ' ' + n(scene.clip.h) + ' re W n'); draw(Object.assign({}, p, { clip: false })); ops.push('Q'); return; }
      if (p.t === 'line') ops.push(paint(p, n(p.x1) + ' ' + Y(p.y1) + ' m ' + n(p.x2) + ' ' + Y(p.y2) + ' l'));
      else if (p.t === 'path') { if (p.pts.length < 2) return; var d = p.pts.map(function(q, i){ return n(q[0]) + ' ' + Y(q[1]) + (i ? ' l' : ' m'); }).join(' '); ops.push((p.clip ? 'q ' + n(scene.clip.x) + ' ' + Y(scene.clip.y + scene.clip.h) + ' ' + n(scene.clip.w) + ' ' + n(scene.clip.h) + ' re W n ' : '') + paint({ fill: p.closed ? p.fill : null, stroke: p.stroke, sw: p.sw, dash: p.dash, cap: p.cap }, d + (p.closed ? ' h' : '')) + (p.clip ? ' Q' : '')); }
      else if (p.t === 'rect') ops.push(paint(p, n(p.x) + ' ' + Y(p.y + p.h) + ' ' + n(p.w) + ' ' + n(p.h) + ' re'));
      else if (p.t === 'circle' || (p.t === 'marker' && !markerPath(p.type, 0, 0, 1))) {
        var cx = p.cx, cy = p.cy, r = p.r, k = 0.5523 * r;
        ops.push(paint(p, n(cx + r) + ' ' + Y(cy) + ' m ' + n(cx + r) + ' ' + Y(cy - k) + ' ' + n(cx + k) + ' ' + Y(cy - r) + ' ' + n(cx) + ' ' + Y(cy - r) + ' c ' + n(cx - k) + ' ' + Y(cy - r) + ' ' + n(cx - r) + ' ' + Y(cy - k) + ' ' + n(cx - r) + ' ' + Y(cy) + ' c ' + n(cx - r) + ' ' + Y(cy + k) + ' ' + n(cx - k) + ' ' + Y(cy + r) + ' ' + n(cx) + ' ' + Y(cy + r) + ' c ' + n(cx + k) + ' ' + Y(cy + r) + ' ' + n(cx + r) + ' ' + Y(cy + k) + ' ' + n(cx + r) + ' ' + Y(cy) + ' c h'));
      }
      else if (p.t === 'marker') {
        var mp = markerPath(p.type, p.cx, p.cy, p.r), toks = mp.match(/[MLHVZ]|-?[\d.]+/g), x = 0, y = 0, d2 = [], i = 0;
        while (i < toks.length) { var c = toks[i++]; if (c === 'M' || c === 'L') { x = +toks[i++]; y = +toks[i++]; d2.push(n(x) + ' ' + Y(y) + (c === 'M' ? ' m' : ' l')); } else if (c === 'H') { x = +toks[i++]; d2.push(n(x) + ' ' + Y(y) + ' l'); } else if (c === 'V') { y = +toks[i++]; d2.push(n(x) + ' ' + Y(y) + ' l'); } else if (c === 'Z') d2.push('h'); }
        ops.push(paint(p, d2.join(' ')));
      }
      else if (p.t === 'text') {
        var m = measureText(p), dx = p.anchor === 'middle' ? -m / 2 : p.anchor === 'end' ? -m : 0, th = (p.rot || 0) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
        // rotation is clockwise on the page (y down); PDF is y up, so the angle flips
        var ox = p.x + dx * cs, oy = p.y + dx * sn;
        var segs = String(p.text).split(/\^(-?\d+)/), cur = 0;
        segs.forEach(function(s, i){
          var sup = i % 2 === 1, sz = sup ? p.size * 0.7 : p.size, rise = sup ? p.size * 0.38 : 0, w0 = measureStr(s, sz, p);
          if (s) ops.push('BT ' + col(p.fill || '#000') + ' rg /' + fontOf(p) + ' ' + n(sz) + ' Tf ' + n(cs) + ' ' + n(-sn) + ' ' + n(sn) + ' ' + n(cs) + ' ' + n(ox + cur * cs + rise * sn) + ' ' + Y(oy + cur * sn - rise * cs) + ' Tm ' + pdfStr(s) + ' Tj ET');
          cur += w0;
        });
      }
      else if (p.t === 'outline') ops.push(paint({ fill: p.fill || '#000000' }, outlineOps(p)));
      else if (p.t === 'group') p.kids.forEach(draw);
    }
    function measureStr(s, size, p){ return ChartKitCore.measure(s, size, p.bold, p.italic, 'Arial'); }
    function measureText(p){ return String(p.text).split(/\^(-?\d+)/).reduce(function(a, s, i){ return a + measureStr(s, i % 2 ? p.size * 0.7 : p.size, p); }, 0); }
    var contents = pages.map(function(pg){
      ops = [];
      pg.parts.forEach(function(pt){
        scene = pt.scene; H = scene.H;
        var s = pt.s == null ? 1 : pt.s, moved = s !== 1 || pt.x || pt.y;
        if (moved) ops.push('q ' + n(s) + ' 0 0 ' + n(s) + ' ' + n(pt.x || 0) + ' ' + n(pg.H - (pt.y || 0) - s * H) + ' cm');
        scene.prims.forEach(draw);
        if (moved) ops.push('Q');
      });
      return ops.join('\n');
    });
    var objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    objs.push('<< /Type /Pages /Kids [' + pages.map(function(_, k){ return (7 + 2 * k) + ' 0 R'; }).join(' ') + '] /Count ' + pages.length + ' >>');
    ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique'].forEach(function(f){ objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /' + f + ' /Encoding /WinAnsiEncoding >>'); });
    pages.forEach(function(pg, k){
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(pg.W) + ' ' + n(pg.H) + '] /Contents ' + (8 + 2 * k) + ' 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> >>');
      objs.push('<< /Length ' + contents[k].length + ' >>\nstream\n' + contents[k] + '\nendstream');
    });
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function(o, i){ offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function(o){ out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var bytes = new Uint8Array(out.length); for (var i2 = 0; i2 < out.length; i2++) bytes[i2] = out.charCodeAt(i2) & 255;
    return new Blob([bytes], { type: 'application/pdf' });
  }
  function toPDF(scene){ return pdfWrite([{ W: scene.W, H: scene.H, parts: [{ scene: scene, x: 0, y: 0, s: 1 }] }]); }
  function toPDFPages(pages){ return pdfWrite(pages); }

  // A PDF of small figures, six to an A4 page (2 × 3), each under its own name and numbers: the way a group of dose-response curves is looked at
  // one by one. Every figure is a ChartKit scene (vector), so each keeps its own axes. o = { title, right, foot, cards: [{ name, tag, bad, stat, stat2, note, scene }], cols, rows }.
  // Several plates go in ONE file (a browser lets one click download one): o.sections = [{ title, right, cards }], each starting its own page.
  // A card's scene is drawn at the width of its cell; its height is whatever the scene gives, so the caller builds scenes of the cell's shape (cellSize()).
  var A4 = { W: 595.28, H: 841.89, M: 34, GX: 18, GY: 14, HEAD: 30, FOOT: 24, TXT: 48 };
  function cellSize(cols, rows){
    cols = cols || 2; rows = rows || 3;
    var w = (A4.W - 2 * A4.M - A4.GX * (cols - 1)) / cols, h = (A4.H - 2 * A4.M - A4.HEAD - A4.FOOT - A4.GY * (rows - 1)) / rows - A4.TXT;
    return { w: w, h: h };
  }
  // The spec a small figure is drawn with: the cell's shape, fonts at their own size (not scaled to a page), no legend, no table.
  function curveSpec(){
    var c = cellSize(2, 3), spec = ChartKitCore.withDefaults(null);
    spec.w = c.w / 72; spec.h = c.h / 72; spec.scale = false; spec.legend.show = false; spec.table.show = false;
    spec.x.size = 7; spec.y.size = 7; spec.xTitle.size = 7.5; spec.yTitle.size = 7.5; spec.xy.msize = 2.2; spec.xy.lw = 1.1; spec.axisW = 0.8; spec.tick = 3; spec.margin.t = -8;
    return spec;
  }
  function fitText(s, size, bold, maxW){
    s = String(s == null ? '' : s);
    if (ChartKitCore.measure(s, size, bold, false, 'Arial') <= maxW) return s;
    while (s.length > 1 && ChartKitCore.measure(s + '…', size, bold, false, 'Arial') > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function curvePDF(o){
    var cols = o.cols || 2, rows = o.rows || 3, per = cols * rows, pages = [], c = cellSize(cols, rows), sheets = [];
    var cellH = c.h + A4.TXT;
    (o.sections || [o]).forEach(function(sec){ var all = sec.cards || []; for (var at = 0; at === 0 || at < all.length; at += per) sheets.push({ title: sec.title, right: sec.right, cards: all.slice(at, at + per) }); });
    var n = sheets.length;
    for (var pg = 0; pg < n; pg++) {
      var prims = [], parts = [], sh = sheets[pg];
      var T = function(text, x, y, size, o2){ o2 = o2 || {}; prims.push({ t: 'text', text: text, x: x, y: y, size: size, bold: !!o2.bold, italic: !!o2.italic, anchor: o2.anchor || 'start', rot: 0, fill: o2.fill || '#1f2330', font: 'Arial' }); };
      var right = sh.right ? fitText(sh.right, 8.5, false, 220) : '';
      // a long heading (two plate names) is made smaller before it is cut
      var room = A4.W - 2 * A4.M - (right ? ChartKitCore.measure(right, 8.5, false, false, 'Arial') + 14 : 0), hs = 12;
      while (hs > 8 && ChartKitCore.measure(sh.title || '', hs, true, false, 'Arial') > room) hs -= 0.5;
      T(fitText(sh.title || '', hs, true, room), A4.M, A4.M + 12, hs, { bold: true });
      if (right) T(right, A4.W - A4.M, A4.M + 12, 8.5, { anchor: 'end', fill: '#5a5f73' });
      prims.push({ t: 'line', x1: A4.M, y1: A4.M + 20, x2: A4.W - A4.M, y2: A4.M + 20, stroke: '#c8cbd6', sw: 0.6 });
      T(fitText(o.foot || '', 7.5, false, A4.W - 2 * A4.M - 70), A4.M, A4.H - A4.M + 4, 7.5, { fill: '#8c90a0' });
      T('Page ' + (pg + 1) + ' of ' + n, A4.W - A4.M, A4.H - A4.M + 4, 7.5, { anchor: 'end', fill: '#8c90a0' });
      for (var i = 0; i < per; i++) {
        var cd = sh.cards[i]; if (!cd) break;
        var x = A4.M + (i % cols) * (c.w + A4.GX), y = A4.M + A4.HEAD + Math.floor(i / cols) * (cellH + A4.GY);
        T(fitText(cd.name || '—', 9.5, true, c.w - (cd.tag ? 52 : 0)), x, y + 9, 9.5, { bold: true });
        if (cd.tag) T(cd.tag, x + c.w, y + 9, 7.5, { anchor: 'end', fill: cd.bad ? '#c47818' : '#2d9462' });
        if (cd.stat) T(fitText(cd.stat, 7.5, false, c.w), x, y + 20, 7.5, { fill: '#3d4254' });
        if (cd.stat2) T(fitText(cd.stat2, 7.5, false, c.w), x, y + 30, 7.5, { fill: '#3d4254' });
        if (cd.note) T(fitText(cd.note, 7, false, c.w), x, y + 40, 7, { fill: cd.bad ? '#a05a0a' : '#6e7387' });
        if (cd.scene) parts.push({ scene: cd.scene, x: x, y: y + A4.TXT - 4, s: Math.min(1, c.w / cd.scene.W) });
      }
      pages.push({ W: A4.W, H: A4.H, parts: [{ scene: { W: A4.W, H: A4.H, prims: prims, clip: { x: 0, y: 0, w: 0, h: 0 } }, x: 0, y: 0, s: 1 }].concat(parts) });
    }
    return pdfWrite(pages);
  }

  function save(blob, name){
    var a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 4000);
  }
  // ── the source of a figure ──────────────────────────────────
  // What a figure that leaves the app says about itself: the file or experiment it came from and the day it was made. Default writes it small
  // under the figure; Tape sticks a strip of tape on the top-left corner. The scene on screen is left alone; only what is saved carries it.
  function shiftPrim(p, dy){
    var q = {}; Object.keys(p).forEach(function(a){ q[a] = p[a]; });
    ['y', 'y1', 'y2', 'cy'].forEach(function(f){ if (typeof q[f] === 'number') q[f] += dy; });
    if (q.pts) q.pts = q.pts.map(function(a){ return [a[0], a[1] + dy]; });
    if (q.kids) q.kids = q.kids.map(function(k){ return shiftPrim(k, dy); });
    return q;
  }
  // A label wider than the page is made smaller (down to minFs) and then shortened in the middle of the code, the day kept: SP_NB2026…CH2 · 9 Dec 2026
  function fitLabel(text, maxW, fs, minFs, measure){
    while (measure(text, fs) > maxW && fs > minFs) fs = Math.max(minFs, fs - 0.5);
    if (measure(text, fs) <= maxW) return { text: text, fs: fs };
    var cut = text.lastIndexOf(' \u00b7 '), who = cut < 0 ? text : text.slice(0, cut), rest = cut < 0 ? '' : text.slice(cut);
    while (who.length > 3 && measure(who + '...' + rest, fs) > maxW) who = who.slice(0, -1);
    return { text: who + '...' + rest, fs: fs };
  }
  function withSource(scene, o){
    if (!o || !o.text) return scene;
    var sz = 7.5, tape = o.skin === 'tape', sc = {}, text = String(o.text);
    Object.keys(scene).forEach(function(a){ sc[a] = scene[a]; });
    if (!tape) {
      var fb = 14, fl = fitLabel(text, scene.W - 20, sz, sz, function(t, f){ return ChartKitCore.measure(t, f, false, false, 'Arial'); });
      sc.prims = scene.prims.concat([{ t: 'text', x: 10, y: scene.H + 10, text: fl.text, size: sz, fill: '#6b6e78', font: 'Arial', anchor: 'start', el: 'source' }]);
      sc.H = scene.H + fb; return sc;
    }
    var hand = ChartKitHand.has(text), mt = hand ? function(t, f){ return ChartKitHand.width(t, f); } : function(t, f){ return ChartKitCore.measure(t, f, true, false, 'Arial'); };
    var fl = fitLabel(text, scene.W - 16 - 20 - 4, hand ? 12.5 : 8.5, hand ? 8 : 6.5, mt); text = fl.text; hand = ChartKitHand.has(text);
    var fs = fl.fs, band = 26, w = mt(text, fs) + 20, h = 17, x0 = 8, y0 = 5, x1 = x0 + w, n2 = 2.4, rot = -1.4 * Math.PI / 180, cx = x0 + w / 2, cy = y0 + h / 2;
    var raw = [[x0, y0], [x1, y0], [x1 - n2, y0 + h * .17], [x1, y0 + h * .33], [x1 - n2, y0 + h * .5], [x1, y0 + h * .67], [x1 - n2, y0 + h * .83], [x1, y0 + h], [x0, y0 + h], [x0 + n2, y0 + h * .83], [x0, y0 + h * .67], [x0 + n2, y0 + h * .5], [x0, y0 + h * .33], [x0 + n2, y0 + h * .17]];
    var pts = raw.map(function(q){ var dx = q[0] - cx, dy = q[1] - cy; return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)]; });
    // the label stands on a baseline across the strip's centre, turned with the strip; Caveat Brush is drawn as shapes (an SVG image loads no fonts, a PDF here has only Helvetica)
    var by = cy + fs * 0.3, lx = cx - (w - 20) / 2, label = hand
      ? { t: 'outline', d: ChartKitHand.path(text), s: fs / ChartKitHand.UPM, x: cx + (lx - cx) * Math.cos(rot) - (by - cy) * Math.sin(rot), y: cy + (lx - cx) * Math.sin(rot) + (by - cy) * Math.cos(rot), rot: -1.4, fill: '#17181c', el: 'source' }
      : { t: 'text', x: cx, y: cy + 3, text: text, size: fs, bold: true, fill: '#17181c', font: 'Arial', anchor: 'middle', rot: -1.4, el: 'source' };
    sc.prims = scene.prims.map(function(p){ return shiftPrim(p, band); }).concat([
      { t: 'path', pts: pts, closed: true, fill: o.color || '#ffe45c', el: 'source-tape' }, label]);
    if (scene.clip) sc.clip = { x: scene.clip.x, y: scene.clip.y + band, w: scene.clip.w, h: scene.clip.h };
    sc.H = scene.H + band; return sc;
  }

  return { withSource: withSource, toSVG: toSVG, toPNG: toPNG, toPDF: toPDF, toPDFPages: toPDFPages, curvePDF: curvePDF, curveCell: cellSize, curveSpec: curveSpec, pngSize: pngSize, save: save, setPngDpi: setPngDpi, esc: esc };
})();
