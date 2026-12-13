/* Pixboard speech bubbles: a text box that draws its own bubble around the words.
 * The bubble grows with the text, keeps it editable, and comes along in PNG, PDF, SVG and video downloads.
 */
(function () {
  'use strict';
  var PB = window.PB, canvas = PB.canvas, h = PB.h;

  var STYLES = [
    { id: 'round', name: 'Speech' },
    { id: 'oval', name: 'Oval' },
    { id: 'square', name: 'Box' },
    { id: 'thought', name: 'Thought' },
    { id: 'shout', name: 'Shout' },
    { id: 'whisper', name: 'Whisper' },
    { id: 'caption', name: 'Caption box' }
  ];
  // Direction of the tail, as an angle from the bubble's center (y points down).
  var TAILS = [
    ['bl', 'Bottom left', 112], ['br', 'Bottom right', 68], ['tl', 'Top left', 248], ['tr', 'Top right', 292],
    ['l', 'Left', 180], ['r', 'Right', 0], ['none', 'None', null]
  ];
  var TAIL_ANGLE = {}; TAILS.forEach(function (t) { TAIL_ANGLE[t[0]] = t[2]; });
  PB.BUBBLES = STYLES;

  function defaults(style) {
    return {
      style: style || 'round', tail: style === 'caption' ? 'none' : 'bl', tailLen: 50, round: 60,
      fill: '#ffffff', stroke: '#1d2230', width: 30
    };
  }

  /* ---------- Outline ---------- */
  // Points around the bubble, clockwise, for a box of size w x h centered on 0,0.
  function roundRectPts(w, h, r) {
    var pts = [], x0 = -w / 2, y0 = -h / 2, n = 10, e = 24;
    r = Math.max(0.01, Math.min(r, w / 2, h / 2));
    function arc(cx, cy, a0) { for (var i = 0; i <= n; i++) { var a = a0 + (Math.PI / 2) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }
    function edge(ax, ay, bx, by) { for (var i = 1; i < e; i++) pts.push([ax + (bx - ax) * i / e, ay + (by - ay) * i / e]); }
    arc(x0 + w - r, y0 + r, -Math.PI / 2); edge(x0 + w, y0 + r, x0 + w, y0 + h - r);
    arc(x0 + w - r, y0 + h - r, 0); edge(x0 + w - r, y0 + h, x0 + r, y0 + h);
    arc(x0 + r, y0 + h - r, Math.PI / 2); edge(x0, y0 + h - r, x0, y0 + r);
    arc(x0 + r, y0 + r, Math.PI); edge(x0 + r, y0, x0 + w - r, y0);
    return pts;
  }
  function radialPts(rx, ry, fn, n) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * Math.PI * 2, k = fn(a, i); pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
    return pts;
  }
  function outline(b, w, h) {
    var s = b.style;
    if (s === 'oval' || s === 'whisper') return radialPts(w / 2 * 1.2, h / 2 * 1.25, function () { return 1; }, 160);
    if (s === 'thought') return radialPts(w / 2 * 1.2, h / 2 * 1.28, function (a) { return 1 + 0.07 * Math.abs(Math.sin(a * 6)); }, 240);
    if (s === 'shout') {
      var spikes = 18;
      return radialPts(w / 2 * 1.32, h / 2 * 1.42, function (a, i) { return i % 2 ? 0.86 : 1.06 + 0.06 * Math.sin(i * 1.7); }, spikes * 2);
    }
    if (s === 'square' || s === 'caption') return roundRectPts(w, h, Math.min(w, h) * 0.06);
    return roundRectPts(w, h, Math.min(w, h) / 2 * (b.round == null ? 60 : b.round) / 100);
  }
  function angDiff(a, b) { var d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; }
  // The point where a ray from the center at angle a leaves the outline.
  function rayHit(pts, a) {
    var best = 0, bd = 9;
    pts.forEach(function (p, i) { var d = angDiff(Math.atan2(p[1], p[0]), a); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  /* The bubble's shape: its outline with the tail cut in, plus extra circles for a thought bubble. */
  function geometry(b, w, h, fs) {
    var pts = outline(b, w, h), extra = [];
    var ang = TAIL_ANGLE[b.tail], len = (b.tailLen == null ? 50 : b.tailLen) / 100;
    if (ang == null || b.style === 'caption' || len <= 0) return { pts: pts, extra: extra };
    var a = ang * Math.PI / 180, i0 = rayHit(pts, a), base = pts[i0];
    var size = Math.min(w, h) * 0.55 + fs * 0.6, reach = size * (0.25 + len * 1.1);
    var lean = Math.cos(a) * reach * 0.35;
    var tip = [base[0] + Math.cos(a) * reach + lean, base[1] + Math.sin(a) * reach];
    if (b.style === 'thought') {
      [0.3, 0.6, 0.88].forEach(function (k, j) {
        var r = (fs * 0.42) * (1 - j * 0.3) * (0.7 + len * 0.6);
        extra.push({ x: base[0] + (tip[0] - base[0]) * k, y: base[1] + (tip[1] - base[1]) * k, r: r });
      });
      return { pts: pts, extra: extra };
    }
    // Remove the outline points around the tail's base and put the tip in their place.
    var half = Math.max(fs * 0.45, Math.min(w, h) * 0.12), keep = [], cut = -1;
    pts.forEach(function (p, i) {
      var dx = p[0] - base[0], dy = p[1] - base[1];
      if (Math.sqrt(dx * dx + dy * dy) < half && (b.style !== 'shout' || i !== i0)) { if (cut < 0) cut = keep.length; return; }
      keep.push(p);
    });
    if (cut < 0) cut = i0;
    keep.splice(cut, 0, tip);
    return { pts: keep, extra: extra };
  }
  function bubbleBox(t) {
    var pad = t.padding || 0;
    return { w: t.width + pad * 2, h: t.height + pad * 2 };
  }
  function strokeWidth(b, t) { return (b.width == null ? 30 : b.width) / 100 * t.fontSize * 0.12; }

  /* ---------- Drawing ---------- */
  function trace(ctx, g) {
    ctx.beginPath();
    g.pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    g.extra.forEach(function (c) { ctx.moveTo(c.x + c.r, c.y); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); });
  }
  PB.drawBubble = function (t, ctx) {
    var b = t.pbBubble, box = bubbleBox(t), g = geometry(b, box.w, box.h, t.fontSize);
    ctx.save();
    trace(ctx, g);
    if (b.fill) { ctx.fillStyle = b.fill; ctx.fill(); }
    var sw = strokeWidth(b, t);
    if (b.stroke && sw > 0) {
      ctx.lineWidth = sw; ctx.strokeStyle = b.stroke; ctx.lineJoin = b.style === 'shout' ? 'miter' : 'round';
      if (b.style === 'whisper') ctx.setLineDash([sw * 2.6, sw * 1.8]);
      ctx.stroke();
    }
    ctx.restore();
  };
  function svgPath(t) {
    var b = t.pbBubble, box = bubbleBox(t), g = geometry(b, box.w, box.h, t.fontSize), r = function (v) { return Math.round(v * 100) / 100; };
    var d = g.pts.map(function (p, i) { return (i ? 'L' : 'M') + r(p[0]) + ' ' + r(p[1]); }).join(' ') + ' Z';
    g.extra.forEach(function (c) { d += ' M' + r(c.x - c.r) + ' ' + r(c.y) + ' a' + r(c.r) + ' ' + r(c.r) + ' 0 1 0 ' + r(c.r * 2) + ' 0 a' + r(c.r) + ' ' + r(c.r) + ' 0 1 0 ' + r(-c.r * 2) + ' 0'; });
    var sw = strokeWidth(b, t);
    return '<path d="' + d + '" fill="' + PB.esc(b.fill || 'none') + '" stroke="' + PB.esc(b.stroke && sw > 0 ? b.stroke : 'none') + '" stroke-width="' + r(sw) + '"' +
      (b.style === 'whisper' ? ' stroke-dasharray="' + r(sw * 2.6) + ' ' + r(sw * 1.8) + '"' : '') + ' stroke-linejoin="round"/>\n';
  }
  // SVG downloads: put the bubble behind the text, in the text's own coordinates.
  var textToSVG = fabric.Text.prototype._toSVG;
  fabric.Text.prototype._toSVG = function () {
    var out = textToSVG.apply(this, arguments);
    if (this.pbBubble && Array.isArray(out)) out.unshift(svgPath(this));
    return out;
  };

  /* ---------- Adding and editing ---------- */
  PB.makeBubble = function (style, text) {
    var b = PB.base(), fs = 44 * b;
    var t = PB.makeText(text || 'Hello there!', { fontSize: fs, width: 360 * b, textAlign: 'center', fill: '#1d2230', name: 'Speech bubble' });
    t.pbBubble = defaults(style);
    t.padding = fs * (style === 'shout' ? 0.9 : style === 'caption' ? 0.45 : 0.6);
    if (style === 'shout') { t.fontWeight = '800'; t.pbBubble.fill = '#ffe14d'; }
    if (style === 'caption') { t.pbBubble.fill = '#fff3c4'; t.textAlign = 'left'; }
    if (style === 'whisper') t.fontStyle = 'italic';
    return t;
  };
  PB.addBubble = function (style, at) {
    var t = PB.makeBubble(style);
    if (at) { t.setPositionByOrigin(at, 'center', 'center'); PB.addObject(t, { keepPosition: true }); }
    else PB.addObject(t);
    return t;
  };
  // A small picture of each bubble style for the Elements panel.
  PB.bubblePreview = function (style) {
    var b = defaults(style), w = 64, hh = 36, g = geometry(b, w, hh, 14);
    var d = g.pts.map(function (p, i) { return (i ? 'L' : 'M') + (p[0] + 50).toFixed(1) + ' ' + (p[1] + 44).toFixed(1); }).join(' ') + 'Z';
    g.extra.forEach(function (c) { d += 'M' + (c.x + 50 - c.r).toFixed(1) + ' ' + (c.y + 44).toFixed(1) + 'a' + c.r.toFixed(1) + ' ' + c.r.toFixed(1) + ' 0 1 0 ' + (c.r * 2).toFixed(1) + ' 0a' + c.r.toFixed(1) + ' ' + c.r.toFixed(1) + ' 0 1 0 ' + (-c.r * 2).toFixed(1) + ' 0'; });
    var fill = style === 'shout' ? '#ffe14d' : style === 'caption' ? '#fff3c4' : '#fff';
    return '<svg class="shape-prev bubble-prev" viewBox="0 0 100 100"><path d="' + d + '" fill="' + fill + '" stroke="#1d2230" stroke-width="3"' +
      (style === 'whisper' ? ' stroke-dasharray="6 4"' : '') + ' stroke-linejoin="round"/><path d="M36 40h28M36 48h20" stroke="#1d2230" stroke-width="3" stroke-linecap="round"/></svg>';
  };

  // Bubble settings, shown at the top of the Effects panel when a bubble is selected.
  PB.bubbleOptions = function (root, texts, rerender) {
    var t = texts[0], b = Object.assign(defaults(), t.pbBubble);
    function set(k, v, commit) {
      texts.forEach(function (x) { if (!x.pbBubble) return; var n = Object.assign({}, x.pbBubble); n[k] = v; x.pbBubble = n; x.dirty = true; });
      canvas.requestRenderAll();
      if (commit) PB.commit();
    }
    root.appendChild(h('h3', { text: 'Speech bubble' }));
    var sg = h('div', { class: 'effect-grid bubble-grid' });
    STYLES.forEach(function (s) {
      var btn = h('button', { class: 'effect-tile' + (b.style === s.id ? ' on' : ''), title: s.name }, '<span class="fx-prev">' + PB.bubblePreview(s.id) + '</span><span></span>');
      btn.lastChild.textContent = s.name;
      btn.addEventListener('click', function () { set('style', s.id, true); rerender(); });
      sg.appendChild(btn);
    });
    root.appendChild(sg);
    var tail = h('label', { class: 'field' }, 'Tail');
    var sel = h('select', { class: 'select' });
    TAILS.forEach(function (x) { var o = h('option', { value: x[0], text: x[1] }); if (b.tail === x[0]) o.selected = true; sel.appendChild(o); });
    sel.addEventListener('change', function () { set('tail', sel.value, true); });
    tail.appendChild(sel); root.appendChild(tail);
    root.appendChild(PB.slider('Tail length', 0, 100, 1, b.tailLen, function (v) { set('tailLen', v); }, function () { PB.commit(); }));
    if (b.style === 'round') root.appendChild(PB.slider('Roundness', 0, 100, 1, b.round, function (v) { set('round', v); }, function () { PB.commit(); }));
    root.appendChild(PB.slider('Space around text', 0, 100, 1, Math.round((t.padding || 0) / t.fontSize * 50),
      function (v) { texts.forEach(function (x) { x.padding = x.fontSize * v / 50; x.setCoords(); x.dirty = true; }); canvas.requestRenderAll(); }, function () { PB.commit(); }));
    root.appendChild(PB.slider('Outline', 0, 100, 1, b.width, function (v) { set('width', v); }, function () { PB.commit(); }));
    root.appendChild(PB.colorRow('Bubble color', b.fill || '#ffffff', function (c) { set('fill', c); }));
    root.appendChild(PB.colorRow('Outline color', b.stroke || '#1d2230', function (c) { set('stroke', c); }));
    var off = h('button', { class: 'btn small full', text: 'Remove the bubble' });
    off.addEventListener('click', function () { texts.forEach(function (x) { x.pbBubble = null; x.padding = 0; x.dirty = true; x.setCoords(); }); canvas.requestRenderAll(); PB.commit(); rerender(); });
    root.appendChild(off);
  };
})();
