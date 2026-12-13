/* Pixboard elements: shapes, lines, icons, stickers, frames, grids, charts, tables and QR codes. */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state, h = PB.h;

  /* ---------- Shapes ---------- */
  function poly(n, outer, inner, rot) {
    var pts = [], total = inner ? n * 2 : n;
    for (var i = 0; i < total; i++) {
      var r = inner ? (i % 2 ? inner : outer) : outer;
      var a = (rot == null ? -Math.PI / 2 : rot) + i * (inner ? Math.PI / n : Math.PI * 2 / n);
      pts.push({ x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) });
    }
    return pts;
  }
  function ptsD(p) { return 'M' + p.map(function (q) { return q.x.toFixed(1) + ' ' + q.y.toFixed(1); }).join(' L') + ' Z'; }
  var SHAPES = [
    { id: 'rect', name: 'Square', kind: 'rect' },
    { id: 'rounded', name: 'Rounded square', kind: 'rect', r: 0.18 },
    { id: 'circle', name: 'Circle', kind: 'circle' },
    { id: 'triangle', name: 'Triangle', d: 'M50 6 L95 92 L5 92 Z' },
    { id: 'rtriangle', name: 'Right triangle', d: 'M8 8 L92 92 L8 92 Z' },
    { id: 'diamond', name: 'Diamond', d: 'M50 4 L96 50 L50 96 L4 50 Z' },
    { id: 'pentagon', name: 'Pentagon', d: ptsD(poly(5, 46)) },
    { id: 'hexagon', name: 'Hexagon', d: ptsD(poly(6, 46, 0, 0)) },
    { id: 'octagon', name: 'Octagon', d: ptsD(poly(8, 46, 0, Math.PI / 8)) },
    { id: 'star', name: 'Star', d: ptsD(poly(5, 48, 20)) },
    { id: 'star6', name: 'Six point star', d: ptsD(poly(6, 48, 26)) },
    { id: 'burst', name: 'Burst', d: ptsD(poly(14, 48, 36)) },
    { id: 'sparkle', name: 'Sparkle', d: ptsD(poly(4, 48, 12)) },
    { id: 'heart', name: 'Heart', d: 'M50 90 C22 68 4 52 4 32 C4 17 15 7 29 7 C39 7 46 13 50 21 C54 13 61 7 71 7 C85 7 96 17 96 32 C96 52 78 68 50 90 Z' },
    { id: 'arrow', name: 'Arrow', d: 'M4 38 H58 V16 L96 50 L58 84 V62 H4 Z' },
    { id: 'arrow2', name: 'Double arrow', d: 'M4 50 L30 22 V38 H70 V22 L96 50 L70 78 V62 H30 V78 Z' },
    { id: 'chevron', name: 'Chevron', d: 'M6 14 H60 L94 50 L60 86 H6 L40 50 Z' },
    { id: 'pentarrow', name: 'Tag arrow', d: 'M4 20 H70 L96 50 L70 80 H4 Z' },
    { id: 'plus', name: 'Plus', d: 'M38 4 H62 V38 H96 V62 H62 V96 H38 V62 H4 V38 H38 Z' },
    { id: 'cross', name: 'Cross', d: 'M20 4 L50 34 L80 4 L96 20 L66 50 L96 80 L80 96 L50 66 L20 96 L4 80 L34 50 L4 20 Z' },
    { id: 'parallelogram', name: 'Parallelogram', d: 'M26 14 H96 L74 86 H4 Z' },
    { id: 'trapezoid', name: 'Trapezoid', d: 'M24 16 H76 L96 84 H4 Z' },
    { id: 'speech', name: 'Speech bubble', d: 'M12 8 H88 Q96 8 96 16 V62 Q96 70 88 70 H42 L22 92 V70 H12 Q4 70 4 62 V16 Q4 8 12 8 Z' },
    { id: 'thought', name: 'Round bubble', d: 'M50 6 C76 6 96 22 96 42 C96 62 76 78 50 78 C44 78 38 77 33 76 L14 92 L19 70 C10 63 4 53 4 42 C4 22 24 6 50 6 Z' },
    { id: 'cloud', name: 'Cloud', d: 'M26 78 C12 78 4 68 4 57 C4 46 13 37 24 37 C26 22 38 12 52 12 C66 12 77 22 79 36 C90 37 96 46 96 57 C96 68 88 78 76 78 Z' },
    { id: 'halfcircle', name: 'Half circle', d: 'M4 70 A46 46 0 0 1 96 70 Z' },
    { id: 'quarter', name: 'Quarter circle', d: 'M6 94 V6 A88 88 0 0 1 94 94 Z' },
    { id: 'blob', name: 'Blob', d: 'M52 6 C72 4 92 18 94 40 C96 62 86 86 60 92 C36 98 10 86 6 60 C2 36 22 8 52 6 Z' },
    { id: 'blob2', name: 'Blob 2', d: 'M58 6 C80 10 96 30 92 52 C88 74 70 94 46 92 C22 90 4 72 6 48 C8 24 34 2 58 6 Z' },
    { id: 'moon', name: 'Moon', d: 'M62 6 C38 10 22 30 22 52 C22 76 42 94 66 94 C76 94 86 90 94 84 C64 86 44 66 44 44 C44 28 52 14 62 6 Z' },
    { id: 'bolt', name: 'Lightning', d: 'M58 4 L16 56 H44 L36 96 L84 40 H54 Z' },
    { id: 'shield', name: 'Shield', d: 'M50 4 L90 18 V46 C90 70 72 88 50 96 C28 88 10 70 10 46 V18 Z' },
    { id: 'ribbon', name: 'Ribbon', d: 'M4 26 H96 L84 50 L96 74 H4 L16 50 Z' },
    { id: 'drop', name: 'Drop', d: 'M50 4 C50 4 86 44 86 64 C86 84 70 96 50 96 C30 96 14 84 14 64 C14 44 50 4 50 4 Z' },
    { id: 'ring', name: 'Ring', ring: true },
    { id: 'frame', name: 'Outline square', outline: true }
  ];
  PB.SHAPES = SHAPES;
  function shapeSvg(s) {
    if (s.kind === 'rect') return '<rect x="8" y="8" width="84" height="84" rx="' + (s.r ? 16 : 0) + '"/>';
    if (s.kind === 'circle') return '<circle cx="50" cy="50" r="44"/>';
    if (s.ring) return '<circle cx="50" cy="50" r="38" fill="none" stroke-width="10"/>';
    if (s.outline) return '<rect x="10" y="10" width="80" height="80" fill="none" stroke-width="8"/>';
    return '<path d="' + s.d + '"/>';
  }
  PB.makeShape = function (s, color) {
    var size = Math.min(PB.W(), PB.H()) * 0.32, b = PB.base(), o;
    color = color || '#8b93a6';
    if (s.kind === 'rect') o = new fabric.Rect({ width: size, height: size, rx: s.r ? size * s.r : 0, ry: s.r ? size * s.r : 0, fill: color, strokeUniform: true });
    else if (s.kind === 'circle') o = new fabric.Circle({ radius: size / 2, fill: color, strokeUniform: true });
    else if (s.ring) o = new fabric.Circle({ radius: size / 2, fill: '', stroke: color, strokeWidth: 24 * b, strokeUniform: true });
    else if (s.outline) o = new fabric.Rect({ width: size, height: size, fill: '', stroke: color, strokeWidth: 12 * b, strokeUniform: true });
    else o = new fabric.Path(s.d, { fill: color, scaleX: size / 100, scaleY: size / 100, strokeUniform: true });
    o.name = s.name;
    return o;
  };
  PB.quickShape = function (k) {
    if (k === 'line') { PB.addLine({ ends: 'none' }); return; }
    var s = SHAPES.filter(function (x) { return x.id === (k === 'rect' ? 'rect' : 'circle'); })[0];
    PB.addObject(PB.makeShape(s));
  };

  /* ---------- Lines ---------- */
  function lineD(len, ends, head) {
    var d = 'M0 0 L' + len + ' 0';
    if (ends === 'end' || ends === 'both') d += ' M' + (len - head) + ' ' + (-head * 0.8) + ' L' + len + ' 0 L' + (len - head) + ' ' + (head * 0.8);
    if (ends === 'both') d += ' M' + head + ' ' + (-head * 0.8) + ' L0 0 L' + head + ' ' + (head * 0.8);
    if (ends === 'circle') d += ' M' + (len - 1) + ' 0 L' + len + ' 0';
    return d;
  }
  var LINES = [
    { id: 'line', name: 'Line', ends: 'none' },
    { id: 'dash', name: 'Dashed line', ends: 'none', dash: 'dash' },
    { id: 'dot', name: 'Dotted line', ends: 'none', dash: 'dot' },
    { id: 'arrowline', name: 'Arrow', ends: 'end' },
    { id: 'double', name: 'Double arrow', ends: 'both' },
    { id: 'darrow', name: 'Dashed arrow', ends: 'end', dash: 'dash' },
    { id: 'curve', name: 'Curved line', curve: true },
    { id: 'zigzag', name: 'Zigzag', zig: true }
  ];
  PB.addLine = function (def, at) {
    var b = PB.base(), len = Math.min(PB.W(), PB.H()) * 0.5, sw = 8 * b, o;
    if (def.curve) o = new fabric.Path('M0 60 Q ' + len / 2 + ' -40 ' + len + ' 60', { fill: '', stroke: '#1d2230', strokeWidth: sw, strokeLineCap: 'round', strokeUniform: true });
    else if (def.zig) {
      var d = 'M0 40', n = 8; for (var i = 1; i <= n; i++) d += ' L' + (len * i / n) + ' ' + (i % 2 ? 0 : 40);
      o = new fabric.Path(d, { fill: '', stroke: '#1d2230', strokeWidth: sw, strokeLineJoin: 'round', strokeLineCap: 'round', strokeUniform: true });
    } else {
      o = new fabric.Path(lineD(len, def.ends, 26 * b), { fill: '', stroke: '#1d2230', strokeWidth: sw, strokeLineCap: 'round', strokeLineJoin: 'round', strokeUniform: true });
      o.pbType = 'line'; o.pbData = { ends: def.ends, len: len };
    }
    if (def.dash === 'dash') o.set('strokeDashArray', [sw * 3, sw * 2]);
    if (def.dash === 'dot') o.set({ strokeDashArray: [0.1, sw * 2], strokeLineCap: 'round' });
    o.name = def.name || 'Line';
    if (at) { o.setPositionByOrigin(at, 'center', 'center'); PB.addObject(o, { keepPosition: true }); } else PB.addObject(o);
  };
  PB.setLineEnds = function (ends) {
    var o = PB.active(); if (!o || o.pbType !== 'line') return;
    var len = (o.pbData && o.pbData.len) || o.width, c = o.getCenterPoint();
    var n = new fabric.Path(lineD(len, ends, 26 * PB.base()), {
      fill: '', stroke: o.stroke, strokeWidth: o.strokeWidth, strokeLineCap: o.strokeLineCap, strokeLineJoin: 'round', strokeDashArray: o.strokeDashArray,
      strokeUniform: true, angle: o.angle, scaleX: o.scaleX, scaleY: o.scaleY, opacity: o.opacity, pbType: 'line', pbData: { ends: ends, len: len }, name: o.name
    });
    n.setPositionByOrigin(c, 'center', 'center');
    var idx = canvas.getObjects().indexOf(o);
    canvas.remove(o); canvas.insertAt(n, idx); canvas.setActiveObject(n); canvas.requestRenderAll(); PB.commit();
  };

  /* ---------- Icons and stickers (lazy loaded) ---------- */
  var iconData = null, iconLoading = null;
  function loadIcons() {
    if (iconData) return Promise.resolve(iconData);
    if (!iconLoading) iconLoading = fetch('vendor/icons/lucide.json').then(function (r) { return r.json(); }).then(function (d) { iconData = d; return d; });
    return iconLoading;
  }
  var STICKER_CATS = [['smileys-emotion', 'Smileys'], ['people-body', 'People'], ['animals-nature', 'Animals and nature'], ['food-drink', 'Food and drink'],
    ['activities', 'Activities'], ['travel-places', 'Travel and places'], ['objects', 'Objects'], ['symbols', 'Symbols']];
  var stickerData = {}, stickerLoading = {};
  function loadStickers(cat) {
    if (stickerData[cat]) return Promise.resolve(stickerData[cat]);
    if (!stickerLoading[cat]) stickerLoading[cat] = fetch('vendor/stickers/' + cat + '.json').then(function (r) { return r.json(); }).then(function (d) { stickerData[cat] = d; return d; });
    return stickerLoading[cat];
  }
  function iconSvg(body, vb) { return '<svg viewBox="0 0 ' + (vb || 24) + ' ' + (vb || 24) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  PB.addSvgElement = function (svg, opts, at) {
    fabric.loadSVGFromString(svg, function (objs, o) {
      if (!objs || !objs.length) return;
      objs.forEach(function (x) { if (x.fill === 'none') x.set('fill', ''); x.set('strokeUniform', false); });
      var g = objs.length === 1 && !opts.forceGroup ? objs[0] : new fabric.Group(objs);
      var target = Math.min(PB.W(), PB.H()) * (opts.frac || 0.28);
      var s = target / Math.max(g.width || 1, g.height || 1);
      g.set({ scaleX: s, scaleY: s, name: opts.name, pbType: opts.type });
      if (at) { g.setPositionByOrigin(at, 'center', 'center'); PB.addObject(g, { keepPosition: true }); } else PB.addObject(g);
    });
  };
  function addIcon(it, at) {
    PB.addSvgElement(iconSvg(it[1].replace(/currentColor/g, '#1d2230')), { name: prettify(it[0]), type: 'icon', forceGroup: true }, at);
  }
  function addSticker(it, at) {
    PB.addSvgElement(iconSvg(it[1], 32), { name: prettify(it[0]), type: 'sticker', forceGroup: true, frac: 0.3 }, at);
  }
  function prettify(n) { n = n.replace(/-/g, ' '); return n.charAt(0).toUpperCase() + n.slice(1); }

  /* ---------- Frames and grids ---------- */
  var FRAMES = ['rect', 'rounded', 'circle', 'arch', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'burst', 'heart', 'blob', 'speech'];
  PB.addFrame = function (clip, at, box) {
    var size = Math.min(PB.W(), PB.H()) * 0.45;
    var bw = box ? box.w : size * (clip === 'arch' ? 0.8 : 1), bh = box ? box.h : size;
    return PB.loadImage(PB.placeholderSrc).then(function (img) {
      img.set({ pbType: 'frame', pbEmpty: true, pbClip: clip === 'rect' ? '' : clip, name: 'Frame' });
      PB.coverImage(img, bw, bh);
      if (box) { img.set({ left: box.x, top: box.y }); PB.addObject(img, { keepPosition: true, noSelect: true, noCommit: true }); }
      else if (at) { img.setPositionByOrigin(at, 'center', 'center'); PB.addObject(img, { keepPosition: true }); }
      else PB.addObject(img);
      return img;
    });
  };
  // Each grid is a list of cells [x, y, w, h] in fractions of the page.
  var GRIDS = [
    [[0, 0, 1, 1]], [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]], [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]],
    [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]],
    [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]], [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]],
    [[0, 0, 0.6, 1], [0.6, 0, 0.4, 0.5], [0.6, 0.5, 0.4, 0.5]], [[0, 0, 1, 0.6], [0, 0.6, 0.5, 0.4], [0.5, 0.6, 0.5, 0.4]],
    [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1 / 3], [0.5, 1 / 3, 0.5, 1 / 3], [0.5, 2 / 3, 0.5, 1 / 3]],
    [[0, 0, 1 / 3, 1 / 3], [1 / 3, 0, 1 / 3, 1 / 3], [2 / 3, 0, 1 / 3, 1 / 3], [0, 1 / 3, 1 / 3, 1 / 3], [1 / 3, 1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 3, 1 / 3, 1 / 3], [0, 2 / 3, 1 / 3, 1 / 3], [1 / 3, 2 / 3, 1 / 3, 1 / 3], [2 / 3, 2 / 3, 1 / 3, 1 / 3]],
    [[0, 0, 2 / 3, 2 / 3], [2 / 3, 0, 1 / 3, 1 / 3], [2 / 3, 1 / 3, 1 / 3, 1 / 3], [0, 2 / 3, 1 / 3, 1 / 3], [1 / 3, 2 / 3, 1 / 3, 1 / 3], [2 / 3, 2 / 3, 1 / 3, 1 / 3]],
    [[0, 0, 0.25, 1], [0.25, 0, 0.25, 1], [0.5, 0, 0.25, 1], [0.75, 0, 0.25, 1]]
  ];
  PB.addGrid = function (cells, gapFrac) {
    var g = (gapFrac == null ? 0.012 : gapFrac) * Math.min(PB.W(), PB.H());
    var W = PB.W(), H = PB.H();
    var made = cells.map(function (c) {
      var x = c[0] * W + (c[0] > 0 ? g / 2 : g), y = c[1] * H + (c[1] > 0 ? g / 2 : g);
      var x2 = (c[0] + c[2]) * W - ((c[0] + c[2]) < 0.999 ? g / 2 : g), y2 = (c[1] + c[3]) * H - ((c[1] + c[3]) < 0.999 ? g / 2 : g);
      return PB.addFrame('rect', null, { x: x, y: y, w: x2 - x, h: y2 - y });
    });
    Promise.all(made).then(function (imgs) {
      imgs.forEach(function (im) { canvas.sendToBack(im); });
      canvas.getObjects().filter(function (o) { return o.pbIsBg; }).forEach(function (o) { canvas.sendToBack(o); });
      canvas.discardActiveObject(); canvas.requestRenderAll(); PB.commit();
      PB.toast('Grid added. Click a photo or drag one onto a cell to fill it.');
    });
  };
  function gridSvg(cells) {
    return '<svg viewBox="0 0 100 100">' + cells.map(function (c) {
      return '<rect x="' + (c[0] * 100 + 2) + '" y="' + (c[1] * 100 + 2) + '" width="' + (c[2] * 100 - 4) + '" height="' + (c[3] * 100 - 4) + '" rx="2"/>';
    }).join('') + '</svg>';
  }

  /* ---------- Charts ---------- */
  var CHART_COLORS = ['#0f9d8a', '#ff6a3d', '#5271ff', '#ffbd59', '#f72585', '#7ed957', '#8c52ff', '#38b6ff'];
  var CHART_TYPES = [['bar', 'Column'], ['hbar', 'Bar'], ['line', 'Line'], ['area', 'Area'], ['pie', 'Pie'], ['donut', 'Donut'], ['progress', 'Progress ring'], ['progressbar', 'Progress bar']];
  function defaultChart(type) {
    if (type === 'progress' || type === 'progressbar') return { type: type, labels: ['Progress'], values: [72], colors: ['#0f9d8a'], showValues: true, font: 'Inter', textColor: '#1d2230' };
    return { type: type, labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'], values: [12, 19, 9, 24, 17], colors: CHART_COLORS.slice(), showValues: true, showGrid: true, font: 'Inter', textColor: '#1d2230' };
  }
  function txt(s, o) { return new fabric.Text(String(s), Object.assign({ fontFamily: 'Inter', fontSize: 22, fill: '#4b5263', originX: 'center', originY: 'center' }, o)); }
  PB.buildChart = function (d) {
    var W = 800, H = 520, objs = [], n = d.values.length, max = Math.max.apply(null, d.values.map(function (v) { return Math.abs(+v || 0); }).concat([1]));
    var tc = d.textColor || '#1d2230', font = d.font || 'Inter';
    var col = function (i) { return d.colors[i % d.colors.length] || CHART_COLORS[i % CHART_COLORS.length]; };
    objs.push(new fabric.Rect({ left: 0, top: 0, width: W, height: H, fill: 'rgba(0,0,0,0)', originX: 'left', originY: 'top' }));
    if (d.type === 'pie' || d.type === 'donut') {
      var total = d.values.reduce(function (a, v) { return a + Math.max(0, +v || 0); }, 0) || 1, a0 = -Math.PI / 2, r = 220, cx = 260, cy = 260;
      d.values.forEach(function (v, i) {
        var a1 = a0 + Math.max(0, +v || 0) / total * Math.PI * 2;
        var large = a1 - a0 > Math.PI ? 1 : 0;
        var p = 'M ' + cx + ' ' + cy + ' L ' + (cx + r * Math.cos(a0)) + ' ' + (cy + r * Math.sin(a0)) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + (cx + r * Math.cos(a1)) + ' ' + (cy + r * Math.sin(a1)) + ' Z';
        if (a1 - a0 >= Math.PI * 2 - 0.0001) p = 'M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 1 1 ' + (cx + r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 1 1 ' + (cx - r) + ' ' + cy + ' Z';
        var path = new fabric.Path(p, { fill: col(i), stroke: '#ffffff', strokeWidth: 3 });
        objs.push(path);
        if (d.showValues && v > 0) {
          var mid = (a0 + a1) / 2, rr = d.type === 'donut' ? r * 0.78 : r * 0.62;
          objs.push(txt(Math.round(v / total * 100) + '%', { left: cx + rr * Math.cos(mid), top: cy + rr * Math.sin(mid), fill: '#ffffff', fontWeight: 'bold', fontSize: 24, fontFamily: font }));
        }
        a0 = a1;
      });
      if (d.type === 'donut') objs.push(new fabric.Circle({ left: cx, top: cy, radius: r * 0.55, fill: '#ffffff', originX: 'center', originY: 'center' }));
      d.labels.forEach(function (l, i) {
        var y = 120 + i * 46;
        objs.push(new fabric.Rect({ left: 540, top: y - 12, width: 24, height: 24, rx: 6, ry: 6, fill: col(i) }));
        objs.push(txt(l, { left: 578, top: y, originX: 'left', fill: tc, fontFamily: font, fontSize: 24 }));
      });
    } else if (d.type === 'progress') {
      var v = Math.max(0, Math.min(100, +d.values[0] || 0)), R = 200, c = 260;
      objs.push(new fabric.Circle({ left: c, top: c, radius: R, fill: '', stroke: '#e6e9ef', strokeWidth: 44, originX: 'center', originY: 'center' }));
      if (v > 0) objs.push(new fabric.Circle({ left: c, top: c, radius: R, fill: '', stroke: col(0), strokeWidth: 44, startAngle: -90, endAngle: -90 + v * 3.6, strokeLineCap: 'round', originX: 'center', originY: 'center' }));
      objs.push(txt(v + '%', { left: c, top: c, fontSize: 96, fontWeight: 'bold', fill: tc, fontFamily: font }));
      objs[0].set({ width: 520 });
    } else if (d.type === 'progressbar') {
      var pv = Math.max(0, Math.min(100, +d.values[0] || 0));
      objs[0].set({ height: 140 });
      objs.push(txt(d.labels[0] || '', { left: 0, top: 24, originX: 'left', fill: tc, fontSize: 30, fontFamily: font }));
      objs.push(txt(pv + '%', { left: W, top: 24, originX: 'right', fill: tc, fontSize: 30, fontWeight: 'bold', fontFamily: font }));
      objs.push(new fabric.Rect({ left: 0, top: 64, width: W, height: 44, rx: 22, ry: 22, fill: '#e6e9ef' }));
      if (pv > 0) objs.push(new fabric.Rect({ left: 0, top: 64, width: Math.max(44, W * pv / 100), height: 44, rx: 22, ry: 22, fill: col(0) }));
    } else {
      var padL = 70, padB = 60, padT = 30, cw = W - padL - 20, ch = H - padB - padT;
      if (d.showGrid !== false) for (var g = 0; g <= 4; g++) {
        var gy = padT + ch - ch * g / 4;
        objs.push(new fabric.Line([padL, gy, W - 10, gy], { stroke: '#e6e9ef', strokeWidth: 2 }));
        objs.push(txt(Math.round(max * g / 4 * 10) / 10, { left: padL - 14, top: gy, originX: 'right', fontSize: 18, fontFamily: font }));
      }
      if (d.type === 'hbar') {
        var bh = ch / n * 0.62;
        d.values.forEach(function (v, i) {
          var y = padT + ch / n * i + (ch / n - bh) / 2, w = cw * Math.max(0, +v || 0) / max;
          objs.push(new fabric.Rect({ left: padL, top: y, width: Math.max(2, w), height: bh, rx: 6, ry: 6, fill: col(i) }));
          objs.push(txt(d.labels[i] || '', { left: padL - 14, top: y + bh / 2, originX: 'right', fill: tc, fontFamily: font }));
          if (d.showValues) objs.push(txt(v, { left: padL + w + 12, top: y + bh / 2, originX: 'left', fill: tc, fontWeight: 'bold', fontFamily: font }));
        });
        objs = objs.filter(function (o) { return !(o.type === 'text' && o.originX === 'right' && o.fontSize === 18); });
      } else if (d.type === 'bar') {
        var bw = cw / n * 0.6;
        d.values.forEach(function (v, i) {
          var x = padL + cw / n * i + (cw / n - bw) / 2, hh = ch * Math.max(0, +v || 0) / max;
          objs.push(new fabric.Rect({ left: x, top: padT + ch - hh, width: bw, height: Math.max(2, hh), rx: 6, ry: 6, fill: col(i) }));
          objs.push(txt(d.labels[i] || '', { left: x + bw / 2, top: H - padB / 2, fill: tc, fontFamily: font }));
          if (d.showValues) objs.push(txt(v, { left: x + bw / 2, top: padT + ch - hh - 18, fill: tc, fontWeight: 'bold', fontFamily: font }));
        });
      } else {
        var pts = d.values.map(function (v, i) { return { x: padL + (n === 1 ? cw / 2 : cw * i / (n - 1)), y: padT + ch - ch * Math.max(0, +v || 0) / max }; });
        if (d.type === 'area') {
          var ad = 'M ' + pts[0].x + ' ' + (padT + ch) + pts.map(function (p) { return ' L ' + p.x + ' ' + p.y; }).join('') + ' L ' + pts[pts.length - 1].x + ' ' + (padT + ch) + ' Z';
          objs.push(new fabric.Path(ad, { fill: PB.rgba(col(0), 0.3), strokeWidth: 0 }));
        }
        objs.push(new fabric.Polyline(pts, { fill: '', stroke: col(0), strokeWidth: 6, strokeLineJoin: 'round', strokeLineCap: 'round' }));
        pts.forEach(function (p, i) {
          objs.push(new fabric.Circle({ left: p.x, top: p.y, radius: 9, fill: '#ffffff', stroke: col(0), strokeWidth: 5, originX: 'center', originY: 'center' }));
          objs.push(txt(d.labels[i] || '', { left: p.x, top: H - padB / 2, fill: tc, fontFamily: font }));
          if (d.showValues) objs.push(txt(d.values[i], { left: p.x, top: p.y - 28, fill: tc, fontWeight: 'bold', fontFamily: font }));
        });
      }
    }
    var grp = new fabric.Group(objs, { pbType: 'chart', pbData: d, name: 'Chart', objectCaching: true });
    return grp;
  };

  /* ---------- Tables ---------- */
  function defaultTable() {
    return { rows: 4, cols: 3, cells: [['Item', 'Qty', 'Price'], ['Coffee', '2', '$8'], ['Bagel', '1', '$4'], ['Juice', '3', '$12']],
      header: true, headerColor: '#0f9d8a', headerText: '#ffffff', stripe: true, stripeColor: '#f1f4f8', cellColor: '#ffffff', borderColor: '#d9dee7',
      textColor: '#1d2230', font: 'Inter', fontSize: 26, colWidth: 220, align: 'left' };
  }
  PB.buildTable = function (d) {
    var objs = [], pad = 18, cw = d.colWidth || 220, y = 0;
    var heights = [];
    for (var r = 0; r < d.rows; r++) {
      var rowH = d.fontSize * 1.3 + pad * 2;
      for (var c = 0; c < d.cols; c++) {
        var t = new fabric.Textbox(String((d.cells[r] || [])[c] || ''), { width: cw - pad * 2, fontSize: d.fontSize, fontFamily: d.font || 'Inter', fontWeight: d.header && r === 0 ? 'bold' : 'normal', styles: {} });
        rowH = Math.max(rowH, t.height + pad * 2);
      }
      heights.push(rowH);
    }
    for (var r2 = 0; r2 < d.rows; r2++) {
      var hh = heights[r2], isHead = d.header && r2 === 0;
      for (var c2 = 0; c2 < d.cols; c2++) {
        var fill = isHead ? d.headerColor : (d.stripe && r2 % 2 === (d.header ? 0 : 1) ? d.stripeColor : d.cellColor);
        objs.push(new fabric.Rect({ left: c2 * cw, top: y, width: cw, height: hh, fill: fill, stroke: d.borderColor, strokeWidth: 2 }));
        objs.push(new fabric.Textbox(String((d.cells[r2] || [])[c2] || ''), {
          left: c2 * cw + pad, top: y + pad, width: cw - pad * 2, fontSize: d.fontSize, fontFamily: d.font || 'Inter',
          fontWeight: isHead ? 'bold' : 'normal', fill: isHead ? d.headerText : d.textColor, textAlign: d.align || 'left', styles: {}
        }));
      }
      y += hh;
    }
    return new fabric.Group(objs, { pbType: 'table', pbData: d, name: 'Table' });
  };

  /* ---------- QR codes ---------- */
  function defaultQR() { return { text: 'https://arshanalikhan.github.io/pixboard/', color: '#1d2230', bg: '#ffffff' }; }
  PB.buildQR = function (d) {
    var qr = window.qrcode(0, 'M'); qr.addData(d.text || ' '); qr.make();
    var n = qr.getModuleCount(), cell = 10, path = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) path += 'M' + (c * cell) + ' ' + (r * cell) + 'h' + cell + 'v' + cell + 'h-' + cell + 'z';
    var size = n * cell, q = cell * 2;
    var bg = new fabric.Rect({ left: -q, top: -q, width: size + q * 2, height: size + q * 2, fill: d.bg || '#ffffff' });
    var p = new fabric.Path(path, { left: 0, top: 0, fill: d.color || '#000000' });
    return new fabric.Group([bg, p], { pbType: 'qr', pbData: d, name: 'QR code' });
  };

  /* Replace a data element with a rebuilt one, keeping its place. */
  PB.rebuildData = function (o, d) {
    var builder = o.pbType === 'chart' ? PB.buildChart : o.pbType === 'table' ? PB.buildTable : PB.buildQR;
    var n = builder(d);
    var c = o.getCenterPoint(), targetW = o.getScaledWidth();
    var s = o.pbType === 'table' ? o.scaleX : targetW / n.width;
    n.set({ scaleX: s, scaleY: o.pbType === 'chart' || o.pbType === 'table' ? (o.scaleY || s) : s, angle: o.angle, opacity: o.opacity, pbLink: o.pbLink, anim: o.anim });
    if (o.pbType === 'qr') n.set('scaleY', s);
    n.setPositionByOrigin(c, 'center', 'center');
    var idx = canvas.getObjects().indexOf(o);
    canvas.remove(o); canvas.insertAt(n, idx); canvas.setActiveObject(n); canvas.requestRenderAll();
    return n;
  };
  function addData(kind, d) {
    var g = kind === 'chart' ? PB.buildChart(d) : kind === 'table' ? PB.buildTable(d) : PB.buildQR(d);
    var s = Math.min(PB.W() * 0.7 / g.width, PB.H() * 0.6 / g.height);
    if (kind === 'qr') s = Math.min(PB.W(), PB.H()) * 0.3 / g.width;
    g.set({ scaleX: s, scaleY: s });
    PB.addObject(g);
    return g;
  }
  PB.editData = function (o) { PB.openPanel('data'); renderDataPanel(); };

  /* ---------- Data panel (charts, tables, QR) ---------- */
  function renderDataPanel() {
    var root = $('#dataPanel'); root.innerHTML = '';
    var o = PB.active();
    if (!o || !o.pbType || !/^(chart|table|qr)$/.test(o.pbType)) { root.appendChild(h('p', { class: 'muted', text: 'Select a chart, table or QR code to edit it.' })); return; }
    var d = JSON.parse(JSON.stringify(o.pbData));
    var apply = PB.debounce(function () { o = PB.rebuildData(PB.active(), d); PB.commit(); }, 250);
    if (o.pbType === 'qr') {
      $('#panelTitle').textContent = 'QR code';
      var l = h('label', { class: 'field' }, '<span>Link or text</span><input type="text">');
      var inp = l.lastChild; inp.value = d.text;
      inp.addEventListener('input', function () { d.text = inp.value || ' '; apply(); });
      root.appendChild(l);
      root.appendChild(colorField('Color', d.color, function (c) { d.color = c; apply(); }));
      root.appendChild(colorField('Background', d.bg, function (c) { d.bg = c; apply(); }));
      return;
    }
    if (o.pbType === 'chart') {
      $('#panelTitle').textContent = 'Chart';
      var seg = h('div', { class: 'chip-row wrap' });
      CHART_TYPES.forEach(function (t) {
        var b = h('button', { class: 'chip' + (d.type === t[0] ? ' on' : ''), text: t[1] });
        b.addEventListener('click', function () {
          var single = t[0] === 'progress' || t[0] === 'progressbar', wasSingle = d.type === 'progress' || d.type === 'progressbar';
          if (single !== wasSingle) d = Object.assign(defaultChart(t[0]), { colors: d.colors, font: d.font, textColor: d.textColor });
          d.type = t[0]; o = PB.rebuildData(PB.active(), d); PB.commit(); renderDataPanel();
        });
        seg.appendChild(b);
      });
      root.appendChild(seg);
      var tbl = h('div', { class: 'data-table' });
      tbl.appendChild(h('div', { class: 'dt-row head' }, '<span>Label</span><span>Value</span><span></span>'));
      d.labels.forEach(function (lab, i) {
        var row = h('div', { class: 'dt-row' }, '<input type="text"><input type="number"><span class="dt-actions"></span>');
        var li = row.children[0], vi = row.children[1], act = row.children[2];
        li.value = lab; vi.value = d.values[i];
        li.addEventListener('input', function () { d.labels[i] = li.value; apply(); });
        vi.addEventListener('input', function () { d.values[i] = +vi.value || 0; apply(); });
        if (d.type !== 'progress' && d.type !== 'progressbar') {
          var cin = h('input', { type: 'color', title: 'Color' }); cin.value = PB.hex(d.colors[i % d.colors.length] || CHART_COLORS[i % 8]);
          cin.addEventListener('input', function () { while (d.colors.length <= i) d.colors.push(CHART_COLORS[d.colors.length % 8]); d.colors[i] = cin.value; apply(); });
          var del = h('button', { class: 'icon-btn small', title: 'Remove row' }, PB.icon('x'));
          del.addEventListener('click', function () { if (d.labels.length <= 1) return; d.labels.splice(i, 1); d.values.splice(i, 1); o = PB.rebuildData(PB.active(), d); PB.commit(); renderDataPanel(); });
          act.appendChild(cin); act.appendChild(del);
        } else {
          var cin2 = h('input', { type: 'color', title: 'Color' }); cin2.value = PB.hex(d.colors[0]);
          cin2.addEventListener('input', function () { d.colors[0] = cin2.value; apply(); });
          act.appendChild(cin2);
        }
        tbl.appendChild(row);
      });
      root.appendChild(tbl);
      if (d.type !== 'progress' && d.type !== 'progressbar') {
        var add = h('button', { class: 'btn ghost small full' }, PB.icon('plus') + 'Add row');
        add.addEventListener('click', function () { d.labels.push('Item ' + (d.labels.length + 1)); d.values.push(10); o = PB.rebuildData(PB.active(), d); PB.commit(); renderDataPanel(); });
        root.appendChild(add);
        root.appendChild(check('Show values', d.showValues, function (v) { d.showValues = v; apply(); }));
        if (d.type !== 'pie' && d.type !== 'donut') root.appendChild(check('Show grid lines', d.showGrid !== false, function (v) { d.showGrid = v; apply(); }));
        var paste = h('button', { class: 'btn ghost small full' }, PB.icon('clipboard-paste') + 'Paste data from a spreadsheet');
        paste.addEventListener('click', function () {
          var t = prompt('Paste two columns (label and value), one row per line:');
          if (!t) return;
          var rows = t.trim().split(/\r?\n/).map(function (r) { return r.split(/\t|,|;/); }).filter(function (r) { return r.length >= 2; });
          if (!rows.length) return;
          d.labels = rows.map(function (r) { return r[0].trim(); }); d.values = rows.map(function (r) { return parseFloat(r[1]) || 0; });
          o = PB.rebuildData(PB.active(), d); PB.commit(); renderDataPanel();
        });
        root.appendChild(paste);
      }
      root.appendChild(colorField('Text color', d.textColor || '#1d2230', function (c) { d.textColor = c; apply(); }));
      return;
    }
    // Table
    $('#panelTitle').textContent = 'Table';
    var grid = h('div', { class: 'table-edit' });
    grid.style.gridTemplateColumns = 'repeat(' + d.cols + ', minmax(70px, 1fr))';
    for (var r = 0; r < d.rows; r++) for (var c = 0; c < d.cols; c++) {
      (function (r, c) {
        var inp = h('input', { type: 'text', class: r === 0 && d.header ? 'th' : '' });
        inp.value = (d.cells[r] || [])[c] || '';
        inp.addEventListener('input', function () { d.cells[r] = d.cells[r] || []; d.cells[r][c] = inp.value; apply(); });
        grid.appendChild(inp);
      })(r, c);
    }
    var wrap = h('div', { class: 'table-scroll' }); wrap.appendChild(grid); root.appendChild(wrap);
    var acts = h('div', { class: 'grid2' });
    [['Add row', function () { d.rows++; d.cells.push(new Array(d.cols).fill('')); }], ['Remove row', function () { if (d.rows > 1) { d.rows--; d.cells.pop(); } }],
      ['Add column', function () { d.cols++; d.cells.forEach(function (row) { row.push(''); }); }], ['Remove column', function () { if (d.cols > 1) { d.cols--; d.cells.forEach(function (row) { row.pop(); }); } }]].forEach(function (a) {
      var b = h('button', { class: 'btn ghost small', text: a[0] });
      b.addEventListener('click', function () { a[1](); o = PB.rebuildData(PB.active(), d); PB.commit(); renderDataPanel(); });
      acts.appendChild(b);
    });
    root.appendChild(acts);
    root.appendChild(check('Header row', d.header, function (v) { d.header = v; apply(); }));
    root.appendChild(check('Striped rows', d.stripe, function (v) { d.stripe = v; apply(); }));
    root.appendChild(colorField('Header color', d.headerColor, function (c) { d.headerColor = c; apply(); }));
    root.appendChild(colorField('Stripe color', d.stripeColor, function (c) { d.stripeColor = c; apply(); }));
    root.appendChild(colorField('Cell color', d.cellColor, function (c) { d.cellColor = c; apply(); }));
    root.appendChild(colorField('Border color', d.borderColor, function (c) { d.borderColor = c; apply(); }));
    root.appendChild(colorField('Text color', d.textColor, function (c) { d.textColor = c; apply(); }));
    root.appendChild(PB.slider('Text size', 10, 80, 1, d.fontSize, function (v) { d.fontSize = v; apply(); }));
    root.appendChild(PB.slider('Column width', 80, 600, 10, d.colWidth || 220, function (v) { d.colWidth = v; apply(); }));
    var fb = h('button', { class: 'btn ghost small full' }); fb.textContent = 'Font: ' + (d.font || 'Inter');
    fb.addEventListener('click', function () { PB.openFonts(function (f) { d.font = f; PB.rebuildData(PB.active(), d); PB.commit(); PB.openPanel('data'); renderDataPanel(); }); });
    root.appendChild(fb);
  }
  PB.renderDataPanel = renderDataPanel;
  function check(label, val, on) {
    var l = h('label', { class: 'check' }, '<input type="checkbox"><span></span>');
    l.firstChild.checked = !!val; l.lastChild.textContent = label;
    l.firstChild.addEventListener('change', function () { on(this.checked); });
    return l;
  }
  function colorField(label, val, on) {
    var l = h('label', { class: 'color-row' }, '<span></span><input type="color">');
    l.firstChild.textContent = label; l.lastChild.value = PB.hex(val || '#000000');
    l.lastChild.addEventListener('input', function () { on(this.value); });
    return l;
  }

  /* ---------- Elements panel: browse, see all and search ---------- */
  var browse = $('#elBrowse'), results = $('#elResults');
  function section(title, onAll, fill) {
    var s = h('div', { class: 'el-section' });
    var head = h('div', { class: 'el-head' }, '<h3></h3>' + (onAll ? '<button class="link-btn">See all</button>' : ''));
    head.firstChild.textContent = title;
    if (onAll) head.lastChild.addEventListener('click', onAll);
    s.appendChild(head);
    var row = h('div', { class: 'el-row' }); s.appendChild(row);
    fill(row);
    browse.appendChild(s);
    return s;
  }
  function elBtn(inner, title, onClick, dragKey) {
    var b = h('button', { class: 'el-btn', title: title }, inner);
    b.addEventListener('click', onClick);
    if (dragKey) { b.draggable = true; b.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-pb-el', dragKey); }); }
    return b;
  }
  var DROP = {};
  PB.dropElement = function (key, at) { if (DROP[key]) DROP[key](at); };
  function shapeBtn(s) {
    DROP['shape:' + s.id] = function (at) { var o = PB.makeShape(s); o.setPositionByOrigin(at, 'center', 'center'); PB.addObject(o, { keepPosition: true }); };
    return elBtn('<svg class="shape-prev" viewBox="0 0 100 100">' + shapeSvg(s) + '</svg>', s.name, function () { PB.addObject(PB.makeShape(s)); }, 'shape:' + s.id);
  }
  function bubbleBtn(b) {
    DROP['bubble:' + b.id] = function (at) { PB.addBubble(b.id, at); };
    return elBtn(PB.bubblePreview(b.id), b.name + ' bubble', function () { PB.addBubble(b.id); }, 'bubble:' + b.id);
  }
  function lineBtn(l) {
    var prev = l.curve ? '<path d="M8 70 Q50 10 92 70" fill="none" stroke-width="6"/>' : l.zig ? '<path d="M6 60 L20 40 L34 60 L48 40 L62 60 L76 40 L92 60" fill="none" stroke-width="6"/>'
      : '<path d="' + lineD(84, l.ends, 16).replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, function (m, a, b, c) { return (+a + 8) + ' ' + (+c + 50); }) + '" fill="none" stroke-width="6"' + (l.dash === 'dash' ? ' stroke-dasharray="14 8"' : l.dash === 'dot' ? ' stroke-dasharray="1 10" stroke-linecap="round"' : '') + '/>';
    DROP['line:' + l.id] = function (at) { PB.addLine(l, at); };
    return elBtn('<svg class="line-prev" viewBox="0 0 100 100">' + prev + '</svg>', l.name, function () { PB.addLine(l); }, 'line:' + l.id);
  }
  function iconBtn(it) {
    DROP['icon:' + it[0]] = function (at) { addIcon(it, at); };
    return elBtn('<svg class="icon-prev" viewBox="0 0 24 24">' + it[1] + '</svg>', prettify(it[0]), function () { addIcon(it); }, 'icon:' + it[0]);
  }
  function stickerBtn(it) {
    DROP['sticker:' + it[0]] = function (at) { addSticker(it, at); };
    return elBtn('<svg class="sticker-prev" viewBox="0 0 32 32">' + it[1] + '</svg>', prettify(it[0]), function () { addSticker(it); }, 'sticker:' + it[0]);
  }
  function frameBtn(name) {
    DROP['frame:' + name] = function (at) { PB.addFrame(name, at); };
    var c = document.createElement('canvas'); c.width = 80; c.height = 80;
    var x = c.getContext('2d'); x.translate(40, 40); PB.CLIPS[name](x, name === 'arch' ? 50 : 64, 64, 0); x.fillStyle = '#c3c9d4'; x.fill();
    return elBtn('<img alt="" src="' + c.toDataURL() + '">', 'Frame', function () { PB.addFrame(name); }, 'frame:' + name);
  }
  function gridBtn(cells) { return elBtn('<span class="grid-prev">' + gridSvg(cells) + '</span>', 'Photo grid', function () { PB.addGrid(cells); }); }
  function chartBtn(t) {
    var d = defaultChart(t[0]);
    var prevs = { bar: '<rect x="14" y="50" width="14" height="36"/><rect x="36" y="30" width="14" height="56"/><rect x="58" y="58" width="14" height="28"/><rect x="80" y="20" width="10" height="66"/>',
      hbar: '<rect x="14" y="14" width="60" height="14"/><rect x="14" y="36" width="76" height="14"/><rect x="14" y="58" width="40" height="14"/><rect x="14" y="80" width="66" height="10"/>',
      line: '<polyline points="10,74 32,46 54,58 76,24 92,34" fill="none" stroke-width="6"/>', area: '<path d="M10 86 L10 70 L32 44 L54 56 L76 22 L92 32 L92 86 Z"/>',
      pie: '<path d="M50 50 L50 10 A40 40 0 1 1 15 70 Z"/><path d="M50 50 L15 70 A40 40 0 0 1 50 10 Z" opacity=".45"/>',
      donut: '<circle cx="50" cy="50" r="32" fill="none" stroke-width="16"/>', progress: '<circle cx="50" cy="50" r="32" fill="none" stroke-width="12" opacity=".3"/><path d="M50 18 A32 32 0 1 1 22 66" fill="none" stroke-width="12"/>',
      progressbar: '<rect x="8" y="42" width="84" height="16" rx="8" opacity=".3"/><rect x="8" y="42" width="56" height="16" rx="8"/>' };
    DROP['chart:' + t[0]] = function (at) { var g = addData('chart', defaultChart(t[0])); g.setPositionByOrigin(at, 'center', 'center'); g.setCoords(); canvas.requestRenderAll(); PB.commit(); };
    return elBtn('<svg class="chart-prev" viewBox="0 0 100 100">' + prevs[t[0]] + '</svg><span class="el-cap">' + t[1] + '</span>', t[1] + ' chart', function () { addData('chart', d); PB.editData(PB.active()); }, 'chart:' + t[0]);
  }

  function renderBrowse() {
    browse.innerHTML = '';
    section('Shapes', function () { seeAll('Shapes', function (box) { SHAPES.forEach(function (s) { box.appendChild(shapeBtn(s)); }); }); }, function (row) { SHAPES.slice(0, 8).forEach(function (s) { row.appendChild(shapeBtn(s)); }); });
    section('Speech bubbles', function () { seeAll('Speech bubbles', function (box) { PB.BUBBLES.forEach(function (b) { box.appendChild(bubbleBtn(b)); }); }); },
      function (row) { PB.BUBBLES.slice(0, 4).forEach(function (b) { row.appendChild(bubbleBtn(b)); }); });
    section('Lines and arrows', function () { seeAll('Lines and arrows', function (box) { LINES.forEach(function (l) { box.appendChild(lineBtn(l)); }); }); }, function (row) { LINES.slice(0, 4).forEach(function (l) { row.appendChild(lineBtn(l)); }); });
    section('Graphics', function () { seeAll('Graphics', fillIcons, 'icons'); }, function (row) {
      loadIcons().then(function (d) { ['star', 'heart', 'sparkles', 'sun', 'leaf', 'camera', 'gift', 'rocket'].forEach(function (n) { var it = d.filter(function (x) { return x[0] === n; })[0]; if (it) row.appendChild(iconBtn(it)); }); });
    });
    section('Stickers', function () { seeAll('Stickers', fillStickers, 'stickers'); }, function (row) {
      loadStickers('smileys-emotion').then(function (d) { d.slice(0, 8).forEach(function (it) { row.appendChild(stickerBtn(it)); }); });
    });
    section('Frames', function () { seeAll('Frames', function (box) { FRAMES.forEach(function (f) { box.appendChild(frameBtn(f)); }); }); }, function (row) { FRAMES.slice(0, 4).forEach(function (f) { row.appendChild(frameBtn(f)); }); });
    section('Grids', function () { seeAll('Grids', function (box) { GRIDS.forEach(function (g) { box.appendChild(gridBtn(g)); }); }); }, function (row) { GRIDS.slice(1, 5).forEach(function (g) { row.appendChild(gridBtn(g)); }); });
    section('Charts', function () { seeAll('Charts', function (box) { CHART_TYPES.forEach(function (t) { box.appendChild(chartBtn(t)); }); }); }, function (row) { CHART_TYPES.slice(0, 4).forEach(function (t) { row.appendChild(chartBtn(t)); }); });
    section('Tables and QR codes', null, function (row) {
      row.appendChild(elBtn(PB.icon('table') + '<span class="el-cap">Table</span>', 'Table', function () { addData('table', defaultTable()); PB.editData(PB.active()); }));
      row.appendChild(elBtn(PB.icon('qr-code') + '<span class="el-cap">QR code</span>', 'QR code', function () { addData('qr', defaultQR()); PB.editData(PB.active()); }));
      row.appendChild(elBtn(PB.icon('sticky-note') + '<span class="el-cap">Note</span>', 'Sticky note', function () { $('#addStickyNote').click(); }));
    });
  }
  var allMode = null;
  function seeAll(title, fill, kind) {
    browse.hidden = true; results.hidden = false; results.innerHTML = '';
    var head = h('div', { class: 'el-head' }, '<button class="link-btn">' + PB.icon('arrow-left') + ' Back</button><h3></h3>');
    head.lastChild.textContent = title;
    head.firstChild.addEventListener('click', backToBrowse);
    results.appendChild(head);
    var box = h('div', { class: 'el-grid' + (kind === 'icons' ? ' icons' : kind === 'stickers' ? ' stickers' : '') });
    results.appendChild(box);
    allMode = { kind: kind, box: box };
    fill(box);
  }
  function backToBrowse() { allMode = null; results.hidden = true; browse.hidden = false; $('#elSearch').value = ''; }
  function chunked(box, items, make, step) {
    var i = 0; step = step || 120;
    function more() {
      var end = Math.min(items.length, i + step);
      for (; i < end; i++) box.appendChild(make(items[i]));
      if (i < items.length) {
        var m = h('button', { class: 'btn ghost small full more-btn', text: 'Show more (' + (items.length - i) + ')' });
        m.addEventListener('click', function () { m.remove(); more(); });
        box.appendChild(m);
      }
    }
    more();
  }
  function fillIcons(box, q) {
    box.innerHTML = '<p class="muted small">Loading...</p>';
    loadIcons().then(function (d) {
      box.innerHTML = '';
      var items = q ? d.filter(function (x) { return matches(x[0] + ' ' + x[2], q); }) : d;
      if (!items.length) box.innerHTML = '<p class="muted small">No graphics found.</p>';
      chunked(box, items, iconBtn, 160);
    });
  }
  function fillStickers(box, q) {
    box.innerHTML = '';
    STICKER_CATS.forEach(function (c) {
      var sec = h('div', { class: 'sticker-cat' }, '<h4></h4><div class="el-grid stickers"></div>');
      sec.firstChild.textContent = c[1];
      box.appendChild(sec);
      var g = sec.lastChild;
      loadStickers(c[0]).then(function (d) {
        var items = q ? d.filter(function (x) { return matches(x[0], q); }) : d;
        if (!items.length) { sec.remove(); return; }
        chunked(g, items, stickerBtn, q ? 60 : 24);
      });
    });
  }
  function matches(text, q) { text = text.toLowerCase().replace(/-/g, ' '); return q.split(/\s+/).every(function (w) { return text.indexOf(w) > -1; }); }
  function searchElements(q) {
    q = q.toLowerCase().trim();
    if (!q) { backToBrowse(); return; }
    browse.hidden = true; results.hidden = false; results.innerHTML = '';
    var sh = SHAPES.filter(function (s) { return matches(s.name + ' ' + s.id, q); });
    if (sh.length) { results.appendChild(h('h3', { text: 'Shapes' })); var sg = h('div', { class: 'el-grid' }); sh.forEach(function (s) { sg.appendChild(shapeBtn(s)); }); results.appendChild(sg); }
    var bb = PB.BUBBLES.filter(function (b) { return matches(b.name + ' speech bubble comic talk', q); });
    if (bb.length) { results.appendChild(h('h3', { text: 'Speech bubbles' })); var bg = h('div', { class: 'el-grid' }); bb.forEach(function (b) { bg.appendChild(bubbleBtn(b)); }); results.appendChild(bg); }
    var ln = LINES.filter(function (l) { return matches(l.name, q); });
    if (ln.length) { results.appendChild(h('h3', { text: 'Lines' })); var lg = h('div', { class: 'el-grid' }); ln.forEach(function (l) { lg.appendChild(lineBtn(l)); }); results.appendChild(lg); }
    if (matches('chart graph data bar pie line', q.split(' ')[0])) { results.appendChild(h('h3', { text: 'Charts' })); var cg = h('div', { class: 'el-grid' }); CHART_TYPES.forEach(function (t) { cg.appendChild(chartBtn(t)); }); results.appendChild(cg); }
    if (matches('frame photo mask', q.split(' ')[0])) { results.appendChild(h('h3', { text: 'Frames' })); var fg = h('div', { class: 'el-grid' }); FRAMES.forEach(function (f) { fg.appendChild(frameBtn(f)); }); results.appendChild(fg); }
    results.appendChild(h('h3', { text: 'Graphics' }));
    var ig = h('div', { class: 'el-grid icons' }); results.appendChild(ig); fillIcons(ig, q);
    results.appendChild(h('h3', { text: 'Stickers' }));
    var st = h('div'); results.appendChild(st); fillStickers(st, q);
  }
  $('#elSearch').addEventListener('input', PB.debounce(function () { searchElements($('#elSearch').value); }, 260));
  PB.on('panel', function (n) { if (n === 'elements' && !browse.children.length) renderBrowse(); });
})();
