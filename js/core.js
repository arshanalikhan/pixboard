/* Pixboard core: canvas, rendering extensions, history, pages, zoom, snapping and export.
 * Everything other modules need is exposed on window.PB.
 */
(function () {
  'use strict';

  var PB = window.PB = window.PB || {};
  var $ = PB.$ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = PB.$$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };

  var ACCENT = PB.ACCENT = '#0f9d8a';
  // Custom properties kept when saving, copying and undoing.
  var EXTRA = PB.EXTRA = ['name', 'locked', 'lockMovementX', 'lockMovementY', 'lockScalingX', 'lockScalingY', 'lockRotation',
    'hasControls', 'editable', 'upperOn', 'originalText', 'pbType', 'pbData', 'pbClip', 'pbRadius', 'pbBoxW', 'pbBoxH', 'pbFit',
    'pbEmpty', 'pbEffect', 'pbEffectOpts', 'pbCurve', 'pbWarp', 'pbList', 'anim', 'pbLink', 'pbAdjust', 'pbFilter', 'pbCredit', 'pbNote',
    'pbBaseFill', 'pbBg', 'selectable', 'evented', 'crossOrigin', 'pbIsBg', 'pbOrigSrc', 'pbOrigScale',
    'pbAuto', 'pbColorEdit', 'pbRegions', 'pbFx', 'pbMask', 'pbSubject', 'pbArea', 'pbStraighten', 'pbInvert', 'pbVideo', 'pbTime', 'pbUid', 'pbBubble', 'pbCaption', 'pbBulk'];

  var state = PB.state = {
    id: null, name: 'Untitled design', width: 1080, height: 1080, pages: [], pageMeta: [], thumbs: [], current: 0, zoom: 0.5,
    guides: { v: [], h: [] }, showRulers: false, showMargins: false, showBleed: false, readOnly: false
  };

  /* ---------- Fabric defaults ---------- */
  fabric.Object.prototype.set({
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#8b93a6', borderColor: ACCENT,
    cornerSize: 12, cornerStyle: 'circle', borderScaleFactor: 2, padding: 0, borderOpacityWhenMoving: 0.6
  });
  fabric.Textbox.prototype.set({ cursorColor: ACCENT, editingBorderColor: ACCENT, selectionColor: 'rgba(15,157,138,0.25)', cursorWidth: 2 });
  fabric.Object.NUM_FRACTION_DIGITS = 3;
  // Side handles shaped like pills, like most modern editors.
  (function () {
    function pill(vertical) {
      return function (ctx, left, top, styleOverride, obj) {
        var w = vertical ? 6 : 18, h = vertical ? 18 : 6;
        ctx.save(); ctx.translate(left, top); ctx.rotate(fabric.util.degreesToRadians(obj.angle));
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#8b93a6'; ctx.lineWidth = 1;
        ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 3;
        roundRect(ctx, -w / 2, -h / 2, w, h, 3); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke(); ctx.restore();
      };
    }
    var c = fabric.Object.prototype.controls;
    if (c) {
      c.ml.render = c.mr.render = pill(true);
      c.mt.render = c.mb.render = pill(false);
      c.ml.sizeX = c.mr.sizeX = 14; c.ml.sizeY = c.mr.sizeY = 24;
      c.mt.sizeX = c.mb.sizeX = 24; c.mt.sizeY = c.mb.sizeY = 14;
      c.mtr.offsetY = -34; c.mtr.withConnection = false;
      c.mtr.render = function (ctx, left, top) {
        ctx.save(); ctx.translate(left, top);
        ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 4; ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#4b5263'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 5, -Math.PI * 0.1, Math.PI * 1.45); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(5.5, -3.5); ctx.lineTo(5, 0.5); ctx.lineTo(1.5, -1.5); ctx.stroke();
        ctx.restore();
      };
      c.mtr.cursorStyle = 'grab';
    }
    if (fabric.Textbox.prototype.controls) {
      var tc = fabric.Textbox.prototype.controls;
      tc.ml.render = tc.mr.render = pill(true);
      tc.mtr = c.mtr;
    }
  })();

  var canvas = PB.canvas = new fabric.Canvas('c', {
    preserveObjectStacking: true, backgroundColor: '#ffffff', stopContextMenu: true, fireRightClick: true,
    selectionColor: 'rgba(15,157,138,0.08)', selectionBorderColor: ACCENT, selectionLineWidth: 1, targetFindTolerance: 4
  });

  function W() { return state.width; }
  function H() { return state.height; }
  function base() { return Math.min(W(), H()) / 1080; }
  PB.W = W; PB.H = H; PB.base = base;

  /* ---------- Helpers ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  PB.roundRect = roundRect;
  var toastTimer;
  PB.toast = function (msg, ms) {
    var t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  };
  PB.debounce = function (fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; };
  PB.hex = function (c) {
    if (!c || typeof c !== 'string') return '#000000';
    try { return '#' + new fabric.Color(c).toHex(); } catch (e) { return '#000000'; }
  };
  // Lighter (k > 0) or darker (k < 0) version of a color.
  PB.shade = function (c, k) {
    var s = new fabric.Color(c || '#000').getSource();
    var f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); };
    return '#' + new fabric.Color('rgb(' + f(s[0]) + ',' + f(s[1]) + ',' + f(s[2]) + ')').toHex();
  };
  // Default side color for 3D text: darker for light text, lighter for dark text so the depth shows.
  PB.extrudeSide = function (c) {
    var s = new fabric.Color(c || '#000').getSource(), l = (0.299 * s[0] + 0.587 * s[1] + 0.114 * s[2]) / 255;
    return l < 0.35 ? PB.shade(c, 0.5) : PB.shade(c, -0.38);
  };
  PB.rgba = function (c, a) { var col = new fabric.Color(c || '#000'); col.setAlpha(a); return col.toRgba(); };
  PB.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isText = PB.isText = function (o) { return o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text'); };
  var isImage = PB.isImage = function (o) { return o && o.type === 'image'; };
  PB.strokeOnly = function (o) {
    if (!o || isText(o) || isImage(o)) return false;
    if (o.type === 'line') return true;
    var noFill = !o.fill || o.fill === 'transparent' || o.fill === 'none' || o.fill === 'rgba(0,0,0,0)';
    return noFill && !!o.stroke;
  };
  function snapshot() {
    if (PB.previewing && PB.previewBase) PB.previewBase();
    return JSON.stringify(canvas.toJSON(EXTRA));
  }
  PB.snapshot = snapshot;
  PB.safeName = function () { return (state.name || 'design').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'design'; };
  PB.centerObj = function (o) { o.setPositionByOrigin(new fabric.Point(W() / 2, H() / 2), 'center', 'center'); o.setCoords(); };
  PB.download = function (dataURLorBlob, filename) {
    var blob = typeof dataURLorBlob === 'string' ? PB.dataURLtoBlob(dataURLorBlob) : dataURLorBlob;
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
  };
  PB.dataURLtoBlob = function (d) {
    var parts = d.split(','), mime = parts[0].match(/:(.*?);/)[1];
    var bin = atob(parts[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  };
  PB.uid = function () { return Math.random().toString(36).slice(2, 10); };

  /* ---------- Clip shapes for images and frames ---------- */
  function polyPath(ctx, pts, w, h) {
    ctx.beginPath();
    pts.forEach(function (p, i) { var x = -w / 2 + p[0] * w, y = -h / 2 + p[1] * h; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.closePath();
  }
  function starPts(n, inner) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? inner : 0.5, a = -Math.PI / 2 + i * Math.PI / n;
      pts.push([0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]);
    }
    return pts;
  }
  function ngonPts(n, rot) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = (rot || -Math.PI / 2) + i * Math.PI * 2 / n; pts.push([0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]); }
    return pts;
  }
  var CLIPS = PB.CLIPS = {
    rect: function (ctx, w, h, r) { roundRect(ctx, -w / 2, -h / 2, w, h, r || 0); },
    rounded: function (ctx, w, h) { roundRect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12); },
    circle: function (ctx, w, h) { ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.closePath(); },
    triangle: function (ctx, w, h) { polyPath(ctx, [[0.5, 0], [1, 1], [0, 1]], w, h); },
    diamond: function (ctx, w, h) { polyPath(ctx, [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]], w, h); },
    hexagon: function (ctx, w, h) { polyPath(ctx, ngonPts(6, 0), w, h); },
    pentagon: function (ctx, w, h) { polyPath(ctx, ngonPts(5), w, h); },
    star: function (ctx, w, h) { polyPath(ctx, starPts(5, 0.22), w, h); },
    burst: function (ctx, w, h) { polyPath(ctx, starPts(12, 0.4), w, h); },
    arch: function (ctx, w, h) {
      var r = w / 2; ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 2 + r);
      ctx.arc(0, -h / 2 + r, r, Math.PI, 0); ctx.lineTo(w / 2, h / 2); ctx.closePath();
    },
    heart: function (ctx, w, h) {
      var sx = w / 100, sy = h / 100;
      ctx.beginPath(); ctx.save(); ctx.translate(-w / 2, -h / 2);
      ctx.moveTo(50 * sx, 92 * sy);
      ctx.bezierCurveTo(22 * sx, 70 * sy, 2 * sx, 52 * sy, 2 * sx, 30 * sy);
      ctx.bezierCurveTo(2 * sx, 14 * sy, 14 * sx, 4 * sy, 28 * sx, 4 * sy);
      ctx.bezierCurveTo(38 * sx, 4 * sy, 46 * sx, 10 * sy, 50 * sx, 19 * sy);
      ctx.bezierCurveTo(54 * sx, 10 * sy, 62 * sx, 4 * sy, 72 * sx, 4 * sy);
      ctx.bezierCurveTo(86 * sx, 4 * sy, 98 * sx, 14 * sy, 98 * sx, 30 * sy);
      ctx.bezierCurveTo(98 * sx, 52 * sy, 78 * sx, 70 * sy, 50 * sx, 92 * sy);
      ctx.restore(); ctx.closePath();
    },
    blob: function (ctx, w, h) {
      var sx = w / 100, sy = h / 100;
      ctx.beginPath(); ctx.save(); ctx.translate(-w / 2, -h / 2);
      ctx.moveTo(52 * sx, 2 * sy);
      ctx.bezierCurveTo(74 * sx, 0, 98 * sx, 16 * sy, 98 * sx, 42 * sy);
      ctx.bezierCurveTo(100 * sx, 66 * sy, 88 * sx, 96 * sy, 58 * sx, 98 * sy);
      ctx.bezierCurveTo(32 * sx, 100 * sy, 4 * sx, 88 * sy, 2 * sx, 58 * sy);
      ctx.bezierCurveTo(0, 30 * sy, 24 * sx, 4 * sy, 52 * sx, 2 * sy);
      ctx.restore(); ctx.closePath();
    },
    speech: function (ctx, w, h) {
      var sx = w / 100, sy = h / 100;
      ctx.beginPath(); ctx.save(); ctx.translate(-w / 2, -h / 2);
      ctx.moveTo(10 * sx, 0); ctx.lineTo(90 * sx, 0); ctx.quadraticCurveTo(100 * sx, 0, 100 * sx, 10 * sy);
      ctx.lineTo(100 * sx, 70 * sy); ctx.quadraticCurveTo(100 * sx, 80 * sy, 90 * sx, 80 * sy); ctx.lineTo(40 * sx, 80 * sy);
      ctx.lineTo(18 * sx, 100 * sy); ctx.lineTo(22 * sx, 80 * sy); ctx.lineTo(10 * sx, 80 * sy);
      ctx.quadraticCurveTo(0, 80 * sy, 0, 70 * sy); ctx.lineTo(0, 10 * sy); ctx.quadraticCurveTo(0, 0, 10 * sx, 0);
      ctx.restore(); ctx.closePath();
    }
  };
  PB.clipPath = function (ctx, o) {
    var w = o.width, h = o.height, name = o.pbClip || 'rect';
    var r = (o.pbRadius || 0) / Math.max(0.0001, Math.abs(o.scaleX || 1));
    (CLIPS[name] || CLIPS.rect)(ctx, w, h, r);
  };

  // Images: clip to a frame shape, round corners and draw a border that follows the shape.
  var imgRender = fabric.Image.prototype._render;
  fabric.Image.prototype._render = function (ctx) {
    var clipped = (this.pbClip && this.pbClip !== 'rect') || this.pbRadius;
    if (!clipped) return imgRender.call(this, ctx);
    fabric.util.setImageSmoothing(ctx, this.imageSmoothing);
    if (this.isMoving !== true && this.resizeFilter && this._needsResize()) this.applyResizeFilters();
    if (this.shadow) {
      // Draw the shape once with the shadow so the shadow follows the clip.
      ctx.save(); PB.clipPath(ctx, this); ctx.fillStyle = 'rgba(0,0,0,1)'; ctx.fill(); ctx.restore();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    }
    ctx.save(); PB.clipPath(ctx, this); ctx.clip(); this._renderFill(ctx); ctx.restore();
    if (this.stroke && this.strokeWidth) {
      ctx.save(); PB.clipPath(ctx, this);
      ctx.lineWidth = this.strokeWidth / Math.max(0.0001, (Math.abs(this.scaleX) + Math.abs(this.scaleY)) / 2);
      ctx.strokeStyle = this.stroke; ctx.lineJoin = 'round';
      if (this.strokeDashArray) ctx.setLineDash(this.strokeDashArray.map(function (d) { return d * ctx.lineWidth / Math.max(1, this.strokeWidth); }, this));
      ctx.stroke(); ctx.restore();
    }
  };
  // Plain rectangular images also get a uniform-width border.
  var imgStroke = fabric.Image.prototype._renderStroke;
  fabric.Image.prototype._renderStroke = function (ctx) {
    if (!this.stroke || !this.strokeWidth) return;
    var lw = this.strokeWidth / Math.max(0.0001, (Math.abs(this.scaleX) + Math.abs(this.scaleY)) / 2);
    ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = this.stroke;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height); ctx.restore();
  };
  fabric.Image.prototype._stroke = function () { };

  /* ---------- Text effects, curved text, sticky notes and lists ---------- */
  var textRender = fabric.Text.prototype._render;
  function withProps(t, props, fn) {
    var saved = {};
    Object.keys(props).forEach(function (k) { saved[k] = t[k]; t[k] = props[k]; });
    try { fn(); } finally { Object.keys(saved).forEach(function (k) { t[k] = saved[k]; }); }
  }
  function effectOpts(t) { return t.pbEffectOpts || {}; }
  function offsetFor(t, o, dflt) {
    var dir = (o.dir != null ? o.dir : -45) * Math.PI / 180, off = (o.offset != null ? o.offset : dflt) * t.fontSize / 200;
    return { x: Math.cos(dir) * off, y: -Math.sin(dir) * off };
  }
  PB.textEffectColor = function (t) { return t.pbBaseFill || (typeof t.fill === 'string' && t.fill ? t.fill : '#1d2230'); };

  function drawLineBackgrounds(t, ctx, o) {
    var spread = (o.spread != null ? o.spread : 50) / 100 * t.fontSize * 0.5;
    var round = (o.round != null ? o.round : 50) / 100;
    var color = PB.rgba(o.color || '#ffd60a', 1 - (o.transparency || 0) / 100);
    var top = -t.height / 2;
    ctx.save(); ctx.fillStyle = color;
    for (var i = 0; i < t._textLines.length; i++) {
      var lh = t.getHeightOfLine(i), lw = t.getLineWidth(i);
      if (lw > 0) {
        var left = -t.width / 2 + t._getLineLeftOffset(i);
        var h = lh / t.lineHeight + spread * 0.6, y = top + (lh - lh / t.lineHeight) - spread * 0.3;
        roundRect(ctx, left - spread, y, lw + spread * 2, h, Math.min(h / 2, (lh / 2) * round * 1.2 + 0.001));
        ctx.fill();
      }
      top += lh;
    }
    ctx.restore();
  }

  function curvedText(t, ctx) {
    var c = t.pbCurve, text = (t.text || '').replace(/\n/g, ' ');
    ctx.save();
    ctx.font = t._getFontDeclaration();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    var spacing = (t.charSpacing || 0) / 1000 * t.fontSize;
    var chars = Array.from(text), widths = chars.map(function (ch) { return ctx.measureText(ch).width + spacing; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) || 1;
    var theta = Math.abs(c) / 100 * Math.PI * 1.9, R = total / theta;
    var arcH = R * (1 - Math.cos(Math.min(theta, Math.PI * 1.999) / 2));
    var fh = t.fontSize;
    var cy = c > 0 ? -t.height / 2 + fh / 2 + R : t.height / 2 - fh / 2 - R;
    var s = 0;
    var fill = t.fill, stroke = t.stroke && t.strokeWidth ? t.stroke : null;
    chars.forEach(function (ch, i) {
      var a = -theta / 2 + (s + widths[i] / 2) / R;
      s += widths[i];
      ctx.save();
      if (c > 0) { ctx.translate(R * Math.sin(a), cy - R * Math.cos(a)); ctx.rotate(a); }
      else { ctx.translate(R * Math.sin(-a) * -1, cy + R * Math.cos(a)); ctx.rotate(-a); }
      if (stroke && t.paintFirst === 'stroke') { ctx.lineWidth = t.strokeWidth; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(ch, 0, 0); }
      if (fill) { ctx.fillStyle = typeof fill === 'string' ? fill : '#000'; ctx.fillText(ch, 0, 0); }
      if (stroke && t.paintFirst !== 'stroke') { ctx.lineWidth = t.strokeWidth; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(ch, 0, 0); }
      ctx.restore();
    });
    ctx.restore();
    return arcH;
  }

  /* Warped text: one line whose letters follow a wave, rise, bulge or pinch. pbWarp = { type, amount (-100..100) }. */
  var WARPS = PB.WARPS = ['wave', 'rise', 'bulge', 'pinch', 'flag'];
  function warpOn(t) { return !!(t.pbWarp && t.pbWarp.type && WARPS.indexOf(t.pbWarp.type) > -1 && !t.pbCurve); }
  PB.warpOn = warpOn;
  // For a point u (0..1 along the line): baseline shift dy (in font sizes), tilt (radians) and height scale.
  function warpAt(type, a, u) {
    var x = 2 * u - 1;
    if (type === 'wave') return { dy: a * 0.45 * Math.sin(u * Math.PI * 3), tilt: Math.atan(a * 0.45 * Math.PI * 3 * Math.cos(u * Math.PI * 3) / 6), sy: 1 };
    if (type === 'flag') return { dy: a * 0.3 * Math.sin(u * Math.PI * 2), tilt: 0, sy: 1 + a * 0.25 * Math.cos(u * Math.PI * 2) };
    if (type === 'rise') return { dy: -a * 0.6 * x, tilt: 0, sy: 1 + a * 0.35 * x };
    if (type === 'bulge') return { dy: 0, tilt: 0, sy: Math.max(0.15, 1 + a * 0.8 * (1 - x * x)) };
    if (type === 'pinch') return { dy: 0, tilt: 0, sy: Math.max(0.15, 1 - a * 0.6 * (1 - x * x)) };
    return { dy: 0, tilt: 0, sy: 1 };
  }
  function warpMetrics(t, ctx) {
    ctx.font = t._getFontDeclaration();
    var spacing = (t.charSpacing || 0) / 1000 * t.fontSize;
    var chars = Array.from((t.text || '').replace(/\n/g, ' ')), widths = chars.map(function (ch) { return ctx.measureText(ch).width + spacing; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) || 1;
    var a = Math.max(-1, Math.min(1, (t.pbWarp.amount == null ? 50 : t.pbWarp.amount) / 100));
    var up = 0, down = 0, s = 0;
    var pts = chars.map(function (ch, i) {
      var u = (s + widths[i] / 2) / total; s += widths[i];
      var w = warpAt(t.pbWarp.type, a, u), half = t.fontSize * 0.62 * Math.abs(w.sy);
      up = Math.max(up, half - w.dy * t.fontSize); down = Math.max(down, half + w.dy * t.fontSize);
      return { ch: ch, x: s - widths[i] / 2 - total / 2, w: w };
    });
    return { pts: pts, total: total, up: up, down: down };
  }
  function warpedText(t, ctx) {
    ctx.save();
    var m = warpMetrics(t, ctx), fs = t.fontSize, mid = (m.up - m.down) / 2;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    var fill = t.fill, stroke = t.stroke && t.strokeWidth ? t.stroke : null;
    m.pts.forEach(function (p) {
      ctx.save();
      ctx.translate(p.x, mid + p.w.dy * fs);
      if (p.w.tilt) ctx.rotate(p.w.tilt);
      ctx.scale(1, p.w.sy);
      if (stroke && t.paintFirst === 'stroke') { ctx.lineWidth = t.strokeWidth; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(p.ch, 0, 0); }
      if (fill) { ctx.fillStyle = typeof fill === 'string' ? fill : '#000'; ctx.fillText(p.ch, 0, 0); }
      if (stroke && t.paintFirst !== 'stroke') { ctx.lineWidth = t.strokeWidth; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(p.ch, 0, 0); }
      ctx.restore();
    });
    ctx.restore();
  }

  fabric.Text.prototype._render = function (ctx) {
    var t = this, e = t.pbEffect, o = effectOpts(t);
    if (t.pbNote) {
      var pad = t.padding || 0;
      ctx.save();
      if (!t.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
      ctx.fillStyle = t.pbNote; roundRect(ctx, -t.width / 2 - pad, -t.height / 2 - pad, t.width + pad * 2, t.height + pad * 2, 6); ctx.fill();
      ctx.restore();
    }
    if (t.pbBubble && PB.drawBubble) PB.drawBubble(t, ctx);
    if (e === 'background') drawLineBackgrounds(t, ctx, o);
    var renderMain = function () {
      if (t.pbCurve && !t.isEditing) { t._setTextStyles(ctx); curvedText(t, ctx); }
      else if (warpOn(t) && !t.isEditing) { t._setTextStyles(ctx); warpedText(t, ctx); }
      else textRender.call(t, ctx);
    };
    var color = PB.textEffectColor(t);
    if (e === 'echo') {
      var d = offsetFor(t, o, 30), ec = o.color || color;
      [2, 1].forEach(function (k) {
        ctx.save(); ctx.translate(d.x * k, d.y * k); ctx.globalAlpha *= k === 2 ? 0.25 : 0.5;
        withProps(t, { fill: ec, shadow: null, styles: {} }, renderMain); ctx.restore();
      });
    } else if (e === 'splice') {
      var sd = offsetFor(t, o, 20);
      ctx.save(); ctx.translate(sd.x, sd.y);
      withProps(t, { fill: o.color || '#ffd60a', stroke: null, strokeWidth: 0, styles: {} }, renderMain); ctx.restore();
    } else if (e === 'extrude') {
      // 3D: stacked copies in a darker shade, drawn back to front.
      var xd = offsetFor(t, { dir: o.dir, offset: o.depth != null ? o.depth : 40 }, 40), side = o.color || PB.extrudeSide(color);
      var steps = Math.max(3, Math.min(48, Math.round(Math.hypot(xd.x, xd.y) / Math.max(0.6, t.fontSize * 0.01))));
      for (var xs = steps; xs >= 1; xs--) {
        ctx.save(); ctx.translate(xd.x * xs / steps, xd.y * xs / steps);
        withProps(t, { fill: xs === steps ? PB.shade(side, -0.2) : side, stroke: side, strokeWidth: Math.max(0.5, t.fontSize * 0.012), shadow: null, styles: {} }, renderMain);
        ctx.restore();
      }
    } else if (e === 'glitch') {
      var gd = offsetFor(t, { dir: o.dir != null ? o.dir : 0, offset: o.offset != null ? o.offset : 15 }, 15);
      var pair = o.pair === 'blue-red' ? ['#ff2d55', '#00c2ff'] : ['#00f0ff', '#ff00e6'];
      ctx.save(); ctx.translate(-gd.x, -gd.y); withProps(t, { fill: pair[0], styles: {} }, renderMain); ctx.restore();
      ctx.save(); ctx.translate(gd.x, gd.y); withProps(t, { fill: pair[1], styles: {} }, renderMain); ctx.restore();
    }
    renderMain();
  };
  // Keep text that draws outside its box (effects, curves, notes) out of the object cache.
  var shouldCache = fabric.Object.prototype.shouldCache;
  fabric.Text.prototype.shouldCache = function () {
    // A clip path (used by some animations) needs the cache, or it would erase the canvas behind the text.
    if ((this.pbEffect || this.pbCurve || warpOn(this) || this.pbNote || this.pbBubble) && !this.clipPath) { this.ownCaching = false; return false; }
    return shouldCache.call(this);
  };
  // Curved text: single line, box sized to the arc.
  var tbInit = fabric.Textbox.prototype.initDimensions;
  fabric.Textbox.prototype.initDimensions = function () {
    if (warpOn(this) && !this.isEditing && !this.__skipDimension) {
      var keep = this.width;
      this.width = 100000; tbInit.call(this); this.width = keep;
      var wm = warpMetrics(this, fabric.util.createCanvasElement().getContext('2d'));
      this.width = wm.total + this.fontSize * 0.6;
      this.height = wm.up + wm.down + this.fontSize * 0.2;
      return;
    }
    if (!this.pbCurve || this.isEditing || this.__skipDimension) return tbInit.call(this);
    var keepW = this.width;
    this.width = 100000; tbInit.call(this); this.width = keepW;
    var ctx = fabric.util.createCanvasElement().getContext('2d');
    ctx.font = this._getFontDeclaration();
    var spacing = (this.charSpacing || 0) / 1000 * this.fontSize;
    var total = Array.from((this.text || '').replace(/\n/g, ' ')).reduce(function (a, ch) { return a + ctx.measureText(ch).width + spacing; }, 0) || 1;
    var theta = Math.abs(this.pbCurve) / 100 * Math.PI * 1.9, R = total / theta;
    var chord = theta >= Math.PI ? 2 * R : 2 * R * Math.sin(theta / 2);
    var arcH = R * (1 - Math.cos(theta / 2));
    this.width = chord + this.fontSize * 1.1;
    this.height = arcH + this.fontSize * 1.25;
  };
  PB.textHasBox = function (t) { return !t.pbCurve && !warpOn(t); };

  /* ---------- Placeholder art for empty frames ---------- */
  PB.placeholderSrc = (function () {
    var c = document.createElement('canvas'); c.width = 400; c.height = 400;
    var x = c.getContext('2d');
    x.fillStyle = '#e3e7ee'; x.fillRect(0, 0, 400, 400);
    x.fillStyle = '#c3c9d4';
    x.beginPath(); x.moveTo(110, 270); x.lineTo(170, 190); x.lineTo(215, 245); x.lineTo(245, 210); x.lineTo(300, 270); x.closePath(); x.fill();
    x.beginPath(); x.arc(250, 150, 20, 0, Math.PI * 2); x.fill();
    return c.toDataURL('image/png');
  })();

  /* Size of the original photo (an edited photo draws a processed copy that can be smaller). */
  PB.naturalSize = function (img) {
    var el = img._originalElement || img.getElement();
    if (!el) return [img.width, img.height];
    return [el.naturalWidth || el.width, el.naturalHeight || el.height];
  };
  /* Crop an image so it covers a box (used by templates, frames and replaced photos). */
  PB.coverImage = function (img, boxW, boxH) {
    if (!img.getElement()) return;
    var ns = PB.naturalSize(img), nw = ns[0], nh = ns[1];
    if (!nw || !nh) return;
    var s = Math.max(boxW / nw, boxH / nh);
    var cw = boxW / s, ch = boxH / s;
    img.set({ cropX: (nw - cw) / 2, cropY: (nh - ch) / 2, width: cw, height: ch, scaleX: s, scaleY: s });
    img.setCoords();
  };
  PB.fixupObjects = function (cv) {
    var fresh = [];
    cv.getObjects().forEach(function walk(o) {
      if (o.type === 'group' && o._objects) { o._objects.forEach(walk); return; }
      if (isImage(o) && o.pbFit) {
        var bw = o.pbBoxW || o.width * o.scaleX, bh = o.pbBoxH || o.height * o.scaleY;
        PB.coverImage(o, bw, bh); o.pbFit = null;
      }
      if (o.type === 'textbox' && (o.pbFitW || o.pbFitLines)) { PB.fitText(o); fresh.push(o); }
      if (o.locked) PB.setLocked(o, true);
      if (o.pbIsBg) PB.setLocked(o, true);
    });
    if (fresh.length) fitTemplateText(cv, fresh, cv === canvas ? H() : cv.getHeight());
  };
  // Template text that came out taller than planned (real fonts differ from estimates) is shrunk
  // until it no longer runs into the text below it or off the bottom of the page.
  function fitTemplateText(cv, fresh, pageH) {
    var texts = cv.getObjects().filter(function (o) { return o.type === 'textbox' && o.visible !== false && !o.angle; });
    fresh.forEach(function (a) {
      if (a.angle || a.group) return;
      var start = a.fontSize, width = a.width, n = 0;
      function collides() {
        var top = a.top, bottom = a.top + a.height * a.scaleY, left = a.left, right = a.left + a.width * a.scaleX;
        if (bottom > pageH - 2 && top < pageH) return true;
        for (var i = 0; i < texts.length; i++) {
          var b = texts[i]; if (b === a) continue;
          if (b.top <= top + a.fontSize * a.scaleY * 0.5) continue;
          var ox = Math.min(right, b.left + b.width * b.scaleX) - Math.max(left, b.left);
          if (ox > 4 && bottom - b.top > a.fontSize * a.scaleY * a.lineHeight * 0.22) return true;
        }
        return false;
      }
      while (collides() && a.fontSize > start * 0.55 && n++ < 30) {
        a.fontSize = a.fontSize * 0.95; a.width = width; a.initDimensions();
      }
      a.setCoords(); a.dirty = true;
    });
  }
  // Shrink template text that wraps onto more lines than planned, or has a word wider than its box.
  PB.fitText = function (o) {
    var maxW = o.pbFitW, maxL = o.pbFitLines, start = o.fontSize, n = 0;
    o.pbFitW = o.pbFitLines = null;
    fabric.util.clearFabricFontCache(o.fontFamily);
    if (maxW) o.width = maxW;
    o.initDimensions();
    function over() { return (maxL && o._textLines.length > maxL) || (maxW && o.width > maxW + 1); }
    while (over() && o.fontSize > start * 0.4 && n++ < 40) {
      o.fontSize = o.fontSize * 0.95;
      if (maxW) o.width = maxW;
      o.initDimensions();
    }
    o.setCoords(); o.dirty = true;
  };

  /* Render page JSON on an offscreen canvas. Returns a Promise of fn(staticCanvas). */
  PB.withStatic = function (json, w, h, fn) {
    return new Promise(function (resolve) {
      var el = document.createElement('canvas');
      var sc = new fabric.StaticCanvas(el, { width: w, height: h, enableRetinaScaling: false, renderOnAddRemove: false });
      var done = false;
      var finish = function () {
        if (done) return; done = true;
        PB.fixupObjects(sc); sc.renderAll();
        Promise.resolve(fn(sc)).then(function (out) { sc.dispose(); resolve(out); }, function () { sc.dispose(); resolve(null); });
      };
      try { sc.loadFromJSON(json, finish); } catch (e) { finish(); }
      setTimeout(finish, 15000);
    });
  };

  /* ---------- History (undo / redo) ---------- */
  var history = [], hIndex = -1, hLock = false;
  PB.resetHistory = function () { history = [snapshot()]; hIndex = 0; updateUndoButtons(); };
  var commit = PB.commit = function () {
    if (hLock || PB.cropping) return;
    var s = snapshot();
    if (history[hIndex] === s) return;
    history = history.slice(0, hIndex + 1);
    history.push(s);
    // Keep at most 120 steps and about 150 MB of history (photos and masks make steps large).
    var total = history.reduce(function (a, x) { return a + x.length; }, 0);
    while (history.length > 120 || (history.length > 2 && total > 150e6)) total -= history.shift().length;
    hIndex = history.length - 1;
    updateUndoButtons();
    state.pages[state.current] = s;
    afterChange();
  };
  PB.commitSoon = PB.debounce(commit, 400);
  var loadJSON = PB.loadJSON = function (json, cb) {
    if (PB.photo && PB.photo.brushing()) PB.photo.endBrush(false);
    if (PB.media) { if (PB.media.trimming()) PB.media.endTrim(false); PB.media.stop(); }
    hLock = true;
    canvas.discardActiveObject();
    canvas.loadFromJSON(json, function () {
      PB.fixupObjects(canvas);
      canvas.renderAll();
      hLock = false;
      if (cb) cb();
    });
  };
  PB.undo = function () {
    if (PB.cropping) PB.endCrop(false);
    if (hIndex <= 0) return;
    hIndex--; loadJSON(history[hIndex], function () { state.pages[state.current] = history[hIndex]; updateUndoButtons(); afterChange(); });
  };
  PB.redo = function () {
    if (hIndex >= history.length - 1) return;
    hIndex++; loadJSON(history[hIndex], function () { state.pages[state.current] = history[hIndex]; updateUndoButtons(); afterChange(); });
  };
  function updateUndoButtons() {
    var u = $('#btnUndo'), r = $('#btnRedo');
    if (u) u.disabled = hIndex <= 0;
    if (r) r.disabled = hIndex >= history.length - 1;
  }
  var listeners = { change: [], select: [], page: [], load: [] };
  PB.on = function (ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); };
  PB.emit = function (ev, a) { (listeners[ev] || []).forEach(function (fn) { try { fn(a); } catch (e) { console.error(e); } }); };
  function afterChange() { PB.emit('change'); scheduleThumb(); PB.scheduleSave(); }
  PB.afterChange = afterChange;

  /* ---------- Saving ---------- */
  PB.designData = function () {
    // While a page is loading the canvas still shows the previous page, so the stored JSON is the truth.
    if (!state.loading) state.pages[state.current] = snapshot();
    return { id: state.id, name: state.name, width: W(), height: H(), pages: state.pages.slice(), pageMeta: state.pageMeta.slice(),
      guides: state.guides, current: state.current, audio: (state.audio || []).map(function (t) { return Object.assign({}, t); }), app: 'pixboard', version: 2 };
  };
  var saving = false;
  PB.saveNow = function () {
    if (!state.id || state.readOnly) return Promise.resolve();
    var d = PB.designData();
    d.thumb = state.thumbs[0] || null;
    d.updated = Date.now();
    saving = true; setSaveStatus('Saving...');
    var store = window.PB_STORE;
    // Keep the fields the home page owns (star, trash, folder) and an earlier thumbnail if a new one is not ready yet.
    return store.get(d.id).catch(function () { return null; }).then(function (old) {
      if (old) {
        d.starred = !!old.starred; if (old.folder) d.folder = old.folder; if (old.trashed) d.trashed = old.trashed; if (old.type) d.type = old.type;
        d.created = old.created || old.updated; if (!d.thumb && old.thumb) d.thumb = old.thumb;
        if (sameContent(old, d)) d.updated = old.updated || d.updated; // opening a design is not an edit
      } else d.created = d.updated;
      return store.put(d);
    }).then(function () { saving = false; setSaveStatus('All changes saved'); })
      .catch(function () { saving = false; setSaveStatus('Could not save'); PB.toast('Could not save to browser storage. Use File > Save project file.'); });
  };
  function sameContent(a, b) {
    if (a.name !== b.name || a.width !== b.width || a.height !== b.height || !a.pages || a.pages.length !== b.pages.length) return false;
    for (var i = 0; i < a.pages.length; i++) if (a.pages[i] !== b.pages[i]) return false;
    return JSON.stringify(a.pageMeta || []) === JSON.stringify(b.pageMeta || []) && JSON.stringify(a.guides || {}) === JSON.stringify(b.guides || {}) &&
      JSON.stringify(a.audio || []) === JSON.stringify(b.audio || []);
  }
  PB.scheduleSave = PB.debounce(PB.saveNow, 800);
  function setSaveStatus(s) { var el = $('#saveStatus'); if (el) { el.textContent = s; el.title = s; } }

  /* ---------- Zoom ---------- */
  PB.setZoom = function (z) {
    z = Math.max(0.05, Math.min(4, z));
    state.zoom = z;
    canvas.setDimensions({ width: Math.round(W() * z), height: Math.round(H() * z) });
    canvas.setZoom(z);
    canvas.calcOffset();
    var zr = $('#zoomRange'); if (zr) zr.value = Math.round(z * 100);
    var zl = $('#zoomLabel'); if (zl) zl.textContent = Math.round(z * 100) + '%';
    PB.emit('zoom');
  };
  PB.zoomFit = function () {
    var s = $('#scroller'); if (!s) return;
    var pad = state.showRulers ? 110 : 80;
    var z = Math.min((s.clientWidth - pad) / W(), (s.clientHeight - pad) / H());
    PB.setZoom(Math.max(0.05, z));
  };

  /* ---------- Size ---------- */
  PB.setSize = function (w, h, opts) {
    opts = opts || {};
    state.width = Math.round(w); state.height = Math.round(h);
    PB.zoomFit();
    if (canvas.backgroundColor && canvas.backgroundColor.colorStops) PB.setBackground(PB.gradientSpec(canvas.backgroundColor), true);
    if (!opts.silent) { commit(); PB.regenerateAllThumbs(); }
    PB.emit('size');
  };

  /* ---------- Pages ---------- */
  var THUMB = 280; // longest side of page thumbnails in px
  PB.blankPage = function (bg) { return JSON.stringify({ version: fabric.version, objects: [], background: bg || '#ffffff' }); };
  // Page loads run one at a time; a newer request replaces any that has not started yet.
  var loadChain = Promise.resolve(), loadToken = 0, loadWaiters = [];
  PB.gotoPage = function (i, skipSave, done) {
    if (PB.cropping) PB.endCrop(true);
    if (PB.photo && PB.photo.brushing()) PB.photo.endBrush(true);
    if (PB.media && PB.media.trimming()) PB.media.endTrim(true);
    if (!skipSave && !state.loading) state.pages[state.current] = snapshot();
    state.current = Math.max(0, Math.min(i, state.pages.length - 1));
    state.loading = true;
    if (done) loadWaiters.push(done);
    var tok = ++loadToken;
    function finished() {
      if (tok !== loadToken) return;
      state.loading = false; PB.resetHistory(); afterChange(); PB.emit('page');
      var w = loadWaiters; loadWaiters = [];
      w.forEach(function (fn) { fn(); });
    }
    loadChain = loadChain.catch(function () { /* keep the queue alive */ }).then(function () {
      if (tok !== loadToken) return;
      return new Promise(function (resolve) {
        try {
          loadJSON(state.pages[state.current], function () { resolve(); finished(); });
        } catch (e) {
          console.error(e); hLock = false;
          PB.toast('This page could not be loaded.');
          resolve(); finished();
        }
      });
    });
  };
  PB.addPage = function (json, at, meta) {
    state.pages[state.current] = snapshot();
    var idx = at == null ? state.current + 1 : at;
    state.pages.splice(idx, 0, json || PB.blankPage());
    state.thumbs.splice(idx, 0, null);
    state.pageMeta.splice(idx, 0, meta || {});
    PB.gotoPage(idx, true);
  };
  PB.duplicatePage = function (i) {
    state.pages[state.current] = snapshot();
    PB.addPage(state.pages[i], i + 1, JSON.parse(JSON.stringify(state.pageMeta[i] || {})));
  };
  PB.deletePage = function (i) {
    if (state.pages.length <= 1) { PB.toast('A design needs at least one page.'); return; }
    state.pages[state.current] = snapshot();
    state.pages.splice(i, 1); state.thumbs.splice(i, 1); state.pageMeta.splice(i, 1);
    PB.gotoPage(Math.min(i, state.pages.length - 1), true);
  };
  PB.movePage = function (i, j) {
    if (j < 0 || j >= state.pages.length || i === j) return;
    state.pages[state.current] = snapshot();
    var cur = state.current;
    [state.pages, state.thumbs, state.pageMeta].forEach(function (arr) { var x = arr.splice(i, 1)[0]; arr.splice(j, 0, x); });
    if (cur === i) state.current = j;
    else if (i < cur && j >= cur) state.current = cur - 1;
    else if (i > cur && j <= cur) state.current = cur + 1;
    PB.emit('page'); PB.scheduleSave();
  };
  var scheduleThumb = PB.scheduleThumb = PB.debounce(function () {
    if (!canvas.getWidth() || PB.cropping || state.loading) return;
    var mult = THUMB / (Math.max(W(), H()) * state.zoom);
    try { state.thumbs[state.current] = canvas.toDataURL({ format: 'png', multiplier: mult }); } catch (e) { /* tainted canvas */ }
    PB.emit('thumb', state.current);
  }, 350);
  PB.regenerateAllThumbs = function () {
    state.pages.forEach(function (p, i) {
      if (i === state.current) return;
      PB.withStatic(p, W(), H(), function (sc) { try { return sc.toDataURL({ format: 'png', multiplier: THUMB / Math.max(W(), H()) }); } catch (e) { return null; } })
        .then(function (d) { state.thumbs[i] = d; PB.emit('thumb', i); });
    });
    scheduleThumb();
  };

  /* ---------- Fonts ---------- */
  PB.loadFont = function (f) { return window.PB_FONTS ? window.PB_FONTS.load(f) : Promise.resolve(); };
  PB.refreshTextMetrics = function (cv) {
    cv = cv || canvas;
    fabric.util.clearFabricFontCache();
    cv.getObjects().forEach(function fix(o) {
      if (o.initDimensions) { o.initDimensions(); o.setCoords(); }
      if (o._objects) o._objects.forEach(fix);
    });
    cv.requestRenderAll();
  };
  PB.fontsIn = function (json) {
    var out = {};
    try {
      var j = typeof json === 'string' ? JSON.parse(json) : json;
      (function walk(list) {
        (list || []).forEach(function (o) {
          if (o.fontFamily) out[o.fontFamily] = 1;
          if (o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (c) { var f = o.styles[l][c].fontFamily; if (f) out[f] = 1; }); });
          if (o.objects) walk(o.objects);
        });
      })(j.objects);
    } catch (e) { /* ignore */ }
    return Object.keys(out);
  };
  PB.loadFontsFor = function (jsons) {
    var fams = {};
    jsons.forEach(function (j) { PB.fontsIn(j).forEach(function (f) { fams[f] = 1; }); });
    return Promise.all(Object.keys(fams).map(PB.loadFont));
  };

  /* ---------- Adding things ---------- */
  PB.addObject = function (o, opts) {
    opts = opts || {};
    if (!opts.keepPosition) PB.centerObj(o);
    canvas.add(o);
    if (!opts.noSelect) canvas.setActiveObject(o);
    canvas.requestRenderAll();
    if (!opts.noCommit) commit();
    return o;
  };
  PB.makeText = function (str, o) {
    var b = base();
    return new fabric.Textbox(str, Object.assign({
      fontFamily: 'Inter', fontSize: 48 * b, fill: '#1d2230', width: W() * 0.7, textAlign: 'center', lineHeight: 1.2, splitByGrapheme: false, styles: {}
    }, o));
  };
  PB.fitTextWidth = function (t, maxFrac) {
    var w = 0;
    t._textLines && t._textLines.forEach(function (l, i) { w = Math.max(w, t.getLineWidth(i)); });
    t.set('width', Math.min(W() * (maxFrac || 0.85), Math.max(w + 24 * base(), 60 * base())));
    t.initDimensions(); t.setCoords();
  };

  /* ---------- Images ---------- */
  PB.loadImage = function (url) {
    return new Promise(function (resolve, reject) {
      fabric.Image.fromURL(url, function (img, err) {
        if (!img || err || !img.width) { reject(new Error('load failed')); return; }
        resolve(img);
      }, /^data:|^blob:/.test(url) ? {} : { crossOrigin: 'anonymous' });
    });
  };
  PB.addImage = function (url, opts) {
    opts = opts || {};
    return PB.loadImage(url).then(function (img) {
      var s = Math.min((W() * (opts.frac || 0.6)) / img.width, (H() * (opts.frac || 0.6)) / img.height, opts.allowUpscale ? 99 : 1);
      img.set({ scaleX: s, scaleY: s, name: opts.name || 'Image', pbCredit: opts.credit || null });
      if (opts.at) { img.setPositionByOrigin(opts.at, 'center', 'center'); PB.addObject(img, { keepPosition: true }); }
      else PB.addObject(img);
      return img;
    }).catch(function () { PB.toast('Could not load that image.'); });
  };
  /* Put a new photo into an existing image or frame, keeping its box, shape and position. */
  PB.fillFrame = function (target, url, credit) {
    return new Promise(function (resolve) {
      var el = new Image();
      if (!/^data:|^blob:/.test(url)) el.crossOrigin = 'anonymous';
      el.onload = function () {
        var bw = target.width * target.scaleX, bh = target.height * target.scaleY;
        var center = target.getCenterPoint();
        if (PB.photo) PB.photo.clearEdits(target);
        target.filters = [];
        target.setElement(el);
        target.applyFilters();
        target.set({ pbEmpty: false, pbCredit: credit || null, name: 'Photo' });
        PB.coverImage(target, bw, bh);
        target.setPositionByOrigin(center, 'center', 'center'); target.setCoords();
        canvas.requestRenderAll(); commit(); resolve(target);
      };
      el.onerror = function () { PB.toast('Could not load that image.'); resolve(null); };
      el.src = url;
    });
  };
  PB.isFrame = function (o) { return isImage(o) && (o.pbType === 'frame' || o.pbEmpty); };
  PB.frameAt = function (pt) {
    var objs = canvas.getObjects();
    for (var i = objs.length - 1; i >= 0; i--) {
      var o = objs[i];
      if (o.visible === false || o.locked || !isImage(o)) continue;
      if (o.containsPoint(pt) && (PB.isFrame(o) || o.pbClip)) return o;
    }
    return null;
  };
  /* Add an image or drop it into whatever frame or photo is selected. */
  // Replace: the next photo picked goes into this image instead of being added.
  PB.replaceTarget = null;
  PB.photoTarget = function () {
    var t = PB.replaceTarget;
    if (t && t.canvas === canvas && canvas.getObjects().indexOf(t) > -1) return t;
    PB.replaceTarget = null;
    var a = canvas.getActiveObject();
    return a && PB.isFrame(a) ? a : null;
  };
  PB.usePhoto = function (url, opts) {
    opts = opts || {};
    var t = !opts.at && PB.photoTarget();
    if (t) { PB.replaceTarget = null; return PB.fillFrame(t, url, opts.credit); }
    if (opts.at) { var f = PB.frameAt(opts.at); if (f) return PB.fillFrame(f, url, opts.credit); }
    PB.toast('Adding image...', 1200);
    return PB.addImage(url, opts);
  };

  /* ---------- Background ---------- */
  PB.gradientSpec = function (g) {
    var c = g.coords || {};
    var dir = g.type === 'radial' ? 'r' : (c.x2 === 0 || c.x1 === c.x2) ? 'v' : (c.y1 === c.y2) ? 'h' : 'd';
    return { stops: g.colorStops.slice().sort(function (a, b) { return a.offset - b.offset; }).map(function (s) { return s.color; }), dir: dir };
  };
  PB.makeGradient = function (spec, w, h) {
    var coords = spec.dir === 'v' ? { x1: 0, y1: 0, x2: 0, y2: h } : spec.dir === 'h' ? { x1: 0, y1: 0, x2: w, y2: 0 }
      : spec.dir === 'r' ? { x1: w / 2, y1: h / 2, x2: w / 2, y2: h / 2, r1: 0, r2: Math.max(w, h) * 0.7 } : { x1: 0, y1: 0, x2: w, y2: h };
    return new fabric.Gradient({
      type: spec.dir === 'r' ? 'radial' : 'linear', gradientUnits: 'pixels', coords: coords,
      colorStops: spec.stops.map(function (c, i) { return { offset: i / (spec.stops.length - 1), color: c }; })
    });
  };
  PB.setBackground = function (val, silent) {
    var bg = val && val.stops ? PB.makeGradient(val, W(), H()) : val;
    canvas.setBackgroundColor(bg, function () { canvas.requestRenderAll(); if (!silent) commit(); });
  };
  PB.setImageAsBackground = function (img) {
    if (!isImage(img)) return;
    img.set({ angle: 0, flipX: false, flipY: false, pbClip: '', pbRadius: 0, pbIsBg: true, name: 'Background image' });
    PB.coverImage(img, W(), H());
    img.set({ left: 0, top: 0, originX: 'left', originY: 'top' });
    canvas.getObjects().forEach(function (o) { if (o !== img && o.pbIsBg) { canvas.remove(o); } });
    canvas.sendToBack(img); PB.setLocked(img, true);
    img.set({ selectable: false, evented: false });
    canvas.discardActiveObject(); canvas.requestRenderAll(); commit();
    PB.toast('Image set as background. Use Background > Remove image to undo.');
  };
  PB.removeBackgroundImage = function () {
    var any = false;
    canvas.getObjects().slice().forEach(function (o) { if (o.pbIsBg) { canvas.remove(o); any = true; } });
    if (any) { canvas.requestRenderAll(); commit(); }
  };

  /* ---------- Selection helpers ---------- */
  var active = PB.active = function () { return canvas.getActiveObject(); };
  var selected = PB.selected = function () { return canvas.getActiveObjects(); };
  PB.deepObjects = function () {
    var out = [];
    selected().forEach(function walk(o) {
      if (o.type === 'group' && !o.pbType) o._objects.forEach(walk);
      else if (o.type === 'group' && o.pbType === 'icon') o._objects.forEach(walk);
      else out.push(o);
    });
    return out;
  };
  PB.setLocked = function (o, on) {
    o.set({ locked: on, lockMovementX: on, lockMovementY: on, lockScalingX: on, lockScalingY: on, lockRotation: on, hasControls: !on });
    if (isText(o)) o.set('editable', !on);
  };
  PB.deleteSelection = function () {
    var objs = selected();
    if (!objs.length) return;
    if (objs.length === 1 && objs[0].locked) { PB.toast('Unlock this element to delete it.'); return; }
    canvas.discardActiveObject();
    objs.forEach(function (o) { if (!o.locked) canvas.remove(o); });
    canvas.requestRenderAll(); commit();
  };
  var clipboard = null;
  PB.copySelection = function () {
    var a = active(); if (!a) return;
    a.clone(function (c) { clipboard = c; }, EXTRA);
    try { localStorage.setItem('pixboard.clip', JSON.stringify(a.toObject(EXTRA))); } catch (e) { /* ignore */ }
  };
  PB.hasClipboard = function () { return !!clipboard; };
  function placeClone(c, dx) {
    canvas.discardActiveObject();
    c.set({ left: c.left + dx, top: c.top + dx, evented: true });
    if (c.type === 'activeSelection') { c.canvas = canvas; c.forEachObject(function (o) { canvas.add(o); }); c.setCoords(); }
    else canvas.add(c);
    canvas.setActiveObject(c); canvas.requestRenderAll(); commit();
  }
  PB.pasteClipboard = function () {
    if (!clipboard) return;
    clipboard.clone(function (c) { placeClone(c, 24); clipboard.left += 24; clipboard.top += 24; }, EXTRA);
  };
  PB.duplicate = function () {
    var a = active(); if (!a) return;
    a.clone(function (c) { placeClone(c, 24); }, EXTRA);
  };
  var styleClip = null;
  var STYLE_PROPS = ['fill', 'stroke', 'strokeWidth', 'strokeDashArray', 'opacity', 'shadow', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
    'underline', 'linethrough', 'textAlign', 'lineHeight', 'charSpacing', 'pbEffect', 'pbEffectOpts', 'pbCurve', 'pbWarp', 'pbBaseFill', 'rx', 'ry', 'pbRadius', 'filters'];
  var PHOTO_STYLE = ['pbAdjust', 'pbAuto', 'pbFilter', 'pbFx', 'pbInvert'];
  PB.copyStyle = function () {
    var a = PB.deepObjects()[0]; if (!a) return;
    styleClip = { type: a.type };
    STYLE_PROPS.forEach(function (k) { if (a[k] !== undefined) styleClip[k] = a[k]; });
    if (isImage(a)) { styleClip.photo = {}; PHOTO_STYLE.forEach(function (k) { styleClip.photo[k] = a[k] ? JSON.parse(JSON.stringify(a[k])) : null; }); }
    PB.toast('Style copied. Select something and press Ctrl+Alt+V to paste it.');
  };
  PB.pasteStyle = function () {
    if (!styleClip) { PB.toast('Copy a style first with Ctrl+Alt+C.'); return; }
    PB.deepObjects().forEach(function (o) {
      var sameKind = isText(o) === isText(styleClip);
      STYLE_PROPS.forEach(function (k) {
        if (styleClip[k] === undefined) return;
        if (k === 'filters') { if (isImage(o) && isImage(styleClip) && !styleClip.photo) { o.filters = styleClip.filters.slice(); o.applyFilters(); } return; }
        if (/^font|^textAlign|lineHeight|charSpacing|underline|linethrough|pbBaseFill|pbCurve|pbWarp/.test(k) && !isText(o)) return;
        if (/^pbEffect/.test(k) && !sameKind) return;
        if ((k === 'rx' || k === 'ry') && o.type !== 'rect') return;
        o.set(k, styleClip[k]);
      });
      if (isImage(o) && !o.pbVideo && styleClip.photo && PB.photo) {
        PHOTO_STYLE.forEach(function (k) { o[k] = styleClip.photo[k] ? JSON.parse(JSON.stringify(styleClip.photo[k])) : null; });
        o.filters = []; PB.photo.render(o);
      }
      if (!isText(o) && sameKind && PB.photo && styleClip.pbEffect !== undefined) PB.photo.applyShadow(o, styleClip.pbEffect || 'none', styleClip.pbEffectOpts);
      if (isText(o)) { o.initDimensions(); o.setCoords(); }
    });
    canvas.requestRenderAll(); commit();
  };
  PB.toggleLock = function () {
    var a = active(); if (!a) return;
    var objs = a.type === 'activeSelection' ? a.getObjects() : [a];
    var on = !objs.every(function (o) { return o.locked; });
    objs.forEach(function (o) { PB.setLocked(o, on); });
    if (a.type === 'activeSelection') a.set({ hasControls: !on, lockMovementX: on, lockMovementY: on });
    canvas.requestRenderAll(); commit();
    PB.toast(on ? 'Locked' : 'Unlocked');
  };
  PB.toggleGroup = function () {
    var a = active(); if (!a) return;
    if (a.type === 'activeSelection') { a.toGroup(); }
    else if (a.type === 'group' && !a.pbType) { a.toActiveSelection(); }
    else return;
    canvas.requestRenderAll(); commit();
  };
  PB.nudge = function (dx, dy) {
    var a = active(); if (!a || a.lockMovementX) return;
    a.set({ left: a.left + dx, top: a.top + dy }); a.setCoords();
    canvas.requestRenderAll(); PB.emit('geometry'); PB.commitSoon();
  };
  PB.selectAll = function () {
    canvas.discardActiveObject();
    var objs = canvas.getObjects().filter(function (o) { return o.visible !== false && !o.locked && o.selectable !== false; });
    if (objs.length) { canvas.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas: canvas })); canvas.requestRenderAll(); }
  };
  PB.alignToPage = function (where) {
    var a = active(); if (!a) return;
    var objs = a.type === 'activeSelection' ? a.getObjects() : [a];
    // Several elements: align them to each other. One element: align it to the page.
    if (objs.length > 1) {
      var boxes = objs.map(function (o) { return o.getBoundingRect(true, true); });
      var minL = Math.min.apply(null, boxes.map(function (b) { return b.left; }));
      var maxR = Math.max.apply(null, boxes.map(function (b) { return b.left + b.width; }));
      var minT = Math.min.apply(null, boxes.map(function (b) { return b.top; }));
      var maxB = Math.max.apply(null, boxes.map(function (b) { return b.top + b.height; }));
      canvas.discardActiveObject();
      objs.forEach(function (o, i) {
        var br = boxes[i], dx = 0, dy = 0;
        if (where === 'left') dx = minL - br.left;
        if (where === 'right') dx = maxR - (br.left + br.width);
        if (where === 'hcenter') dx = (minL + maxR) / 2 - (br.left + br.width / 2);
        if (where === 'top') dy = minT - br.top;
        if (where === 'bottom') dy = maxB - (br.top + br.height);
        if (where === 'vcenter') dy = (minT + maxB) / 2 - (br.top + br.height / 2);
        o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords();
      });
      canvas.setActiveObject(new fabric.ActiveSelection(objs, { canvas: canvas }));
      canvas.requestRenderAll(); commit(); return;
    }
    var b2 = a.getBoundingRect(true, true), ddx = 0, ddy = 0;
    if (where === 'left') ddx = -b2.left;
    if (where === 'right') ddx = W() - (b2.left + b2.width);
    if (where === 'hcenter') ddx = W() / 2 - (b2.left + b2.width / 2);
    if (where === 'top') ddy = -b2.top;
    if (where === 'bottom') ddy = H() - (b2.top + b2.height);
    if (where === 'vcenter') ddy = H() / 2 - (b2.top + b2.height / 2);
    a.set({ left: a.left + ddx, top: a.top + ddy }); a.setCoords();
    canvas.requestRenderAll(); commit();
  };
  PB.distribute = function (axis) {
    var a = active(); if (!a || a.type !== 'activeSelection') { PB.toast('Select three or more elements to space them evenly.'); return; }
    var objs = a.getObjects().slice();
    if (objs.length < 3) { PB.toast('Select three or more elements to space them evenly.'); return; }
    canvas.discardActiveObject();
    var key = axis === 'h' ? 'left' : 'top', size = axis === 'h' ? 'width' : 'height';
    var items = objs.map(function (o) { return { o: o, b: o.getBoundingRect(true, true) }; }).sort(function (x, y) { return x.b[key] - y.b[key]; });
    var first = items[0].b, last = items[items.length - 1].b;
    var total = items.reduce(function (s, it) { return s + it.b[size]; }, 0);
    var gap = ((last[key] + last[size]) - first[key] - total) / (items.length - 1);
    var pos = first[key];
    items.forEach(function (it) {
      var d = pos - it.b[key];
      it.o.set(key, it.o[key] + d); it.o.setCoords();
      pos += it.b[size] + gap;
    });
    canvas.setActiveObject(new fabric.ActiveSelection(objs, { canvas: canvas }));
    canvas.requestRenderAll(); commit();
  };
  PB.arrange = function (how) {
    var a = active(); if (!a) return;
    if (how === 'front') canvas.bringToFront(a);
    if (how === 'forward') canvas.bringForward(a);
    if (how === 'backward') canvas.sendBackwards(a);
    if (how === 'back') {
      canvas.sendToBack(a);
      // Keep background images at the very back.
      canvas.getObjects().filter(function (o) { return o.pbIsBg; }).forEach(function (o) { canvas.sendToBack(o); });
    }
    canvas.requestRenderAll(); commit();
  };

  /* ---------- Smart guides: page, guides and other elements ---------- */
  var snapLines = [];
  var SNAP_PX = 7;
  function objBoxes(exclude) {
    return canvas.getObjects().filter(function (o) { return o.visible !== false && exclude.indexOf(o) === -1 && !o.excludeFromExport && !o.pbIsBg; })
      .map(function (o) { return o.getBoundingRect(true, true); });
  }
  canvas.on('object:moving', function (e) {
    if (PB.cropping || e.e && e.e.altKey) { snapLines = []; return; }
    var o = e.target, th = SNAP_PX / state.zoom, br = o.getBoundingRect(true, true);
    var moving = o.type === 'activeSelection' ? o.getObjects().concat([o]) : [o];
    var xs = [{ v: 0 }, { v: W() / 2 }, { v: W() }], ys = [{ v: 0 }, { v: H() / 2 }, { v: H() }];
    state.guides.v.forEach(function (g) { xs.push({ v: g, guide: true }); });
    state.guides.h.forEach(function (g) { ys.push({ v: g, guide: true }); });
    objBoxes(moving).forEach(function (b) {
      [b.left, b.left + b.width / 2, b.left + b.width].forEach(function (v) { xs.push({ v: v, box: b }); });
      [b.top, b.top + b.height / 2, b.top + b.height].forEach(function (v) { ys.push({ v: v, box: b }); });
    });
    var mx = [br.left, br.left + br.width / 2, br.left + br.width], my = [br.top, br.top + br.height / 2, br.top + br.height];
    var bestX = null, bestY = null;
    mx.forEach(function (m) { xs.forEach(function (c) { var d = c.v - m; if (Math.abs(d) < th && (!bestX || Math.abs(d) < Math.abs(bestX.d))) bestX = { d: d, c: c }; }); });
    my.forEach(function (m) { ys.forEach(function (c) { var d = c.v - m; if (Math.abs(d) < th && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d: d, c: c }; }); });
    snapLines = [];
    if (bestX) {
      o.set('left', o.left + bestX.d);
      var b1 = bestX.c.box;
      snapLines.push({ x: bestX.c.v, y1: b1 ? Math.min(b1.top, br.top) : 0, y2: b1 ? Math.max(b1.top + b1.height, br.top + br.height) : H() });
    }
    if (bestY) {
      o.set('top', o.top + bestY.d);
      var b2 = bestY.c.box;
      snapLines.push({ y: bestY.c.v, x1: b2 ? Math.min(b2.left, br.left) : 0, x2: b2 ? Math.max(b2.left + b2.width, br.left + br.width) : W() });
    }
    o.setCoords();
  });
  canvas.on('after:render', function (e) {
    if (e && e.ctx && e.ctx !== canvas.contextContainer) return; // thumbnails and exports render elsewhere
    var ctx = canvas.getContext(), z = state.zoom;
    ctx.save();
    // Margins and print bleed overlays.
    if (state.showMargins) {
      var m = Math.round(Math.min(W(), H()) * 0.05) * z;
      ctx.strokeStyle = 'rgba(37,117,252,0.7)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1;
      ctx.strokeRect(m + 0.5, m + 0.5, W() * z - 2 * m, H() * z - 2 * m);
    }
    if (state.showBleed) {
      var bl = Math.round(Math.min(W(), H()) * 0.02) * z;
      ctx.strokeStyle = 'rgba(230,57,70,0.8)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
      ctx.strokeRect(bl + 0.5, bl + 0.5, W() * z - 2 * bl, H() * z - 2 * bl);
    }
    // Custom guides.
    if (state.showRulers || state.guides.v.length || state.guides.h.length) {
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(0,180,216,0.9)'; ctx.lineWidth = 1;
      state.guides.v.forEach(function (g) { ctx.beginPath(); ctx.moveTo(g * z + 0.5, 0); ctx.lineTo(g * z + 0.5, H() * z); ctx.stroke(); });
      state.guides.h.forEach(function (g) { ctx.beginPath(); ctx.moveTo(0, g * z + 0.5); ctx.lineTo(W() * z, g * z + 0.5); ctx.stroke(); });
    }
    if (snapLines.length) {
      ctx.strokeStyle = '#f72585'; ctx.lineWidth = 1; ctx.setLineDash([]);
      snapLines.forEach(function (l) {
        ctx.beginPath();
        if (l.x != null) { ctx.moveTo(l.x * z + 0.5, l.y1 * z); ctx.lineTo(l.x * z + 0.5, l.y2 * z); }
        else { ctx.moveTo(l.x1 * z, l.y * z + 0.5); ctx.lineTo(l.x2 * z, l.y * z + 0.5); }
        ctx.stroke();
      });
    }
    ctx.restore();
  });
  canvas.on('mouse:up', function () { if (snapLines.length) { snapLines = []; canvas.requestRenderAll(); } });

  /* ---------- Crop mode ---------- */
  var crop = null;
  PB.cropping = false;
  function cropGhostPlace() {
    var img = crop.img, g = crop.ghost;
    var m = img.calcTransformMatrix();
    var pt = fabric.util.transformPoint(new fabric.Point(-img.width / 2 - img.cropX + crop.nw / 2, -img.height / 2 - img.cropY + crop.nh / 2), m);
    g.setPositionByOrigin(pt, 'center', 'center'); g.setCoords();
  }
  PB.startCrop = function (img) {
    img = img || active();
    if (!isImage(img) || img.locked) return;
    if (crop) PB.endCrop(true);
    if (PB.photo && PB.photo.brushing()) PB.photo.endBrush(true);
    if (PB.media) { if (PB.media.trimming()) PB.media.endTrim(true); PB.media.stop(img); }
    PB.cropping = true; // panels stay open while the selection briefly clears
    canvas.discardActiveObject();
    if (PB.photo) PB.photo.ensureFull(img);
    var ns = PB.naturalSize(img), nw = ns[0], nh = ns[1];
    // The ghost shows the whole photo with its edits, behind the crop box.
    var ghost = new fabric.Image(img.getElement(), {
      cropX: 0, cropY: 0, width: nw, height: nh, scaleX: img.scaleX, scaleY: img.scaleY, angle: img.angle, flipX: img.flipX, flipY: img.flipY,
      opacity: 0.4, selectable: false, evented: false, excludeFromExport: true, objectCaching: false, originX: 'center', originY: 'center'
    });
    if (img.filters && img.filters.length && img.getElement() === img._originalElement) { ghost.filters = img.filters.slice(); ghost.applyFilters(); }
    ghost._filterScalingX = img._filterScalingX || 1; ghost._filterScalingY = img._filterScalingY || 1;
    crop = { img: img, ghost: ghost, nw: nw, nh: nh, s: img.scaleX, sy: img.scaleY,
      orig: { cropX: img.cropX, cropY: img.cropY, width: img.width, height: img.height, left: img.left, top: img.top, scaleX: img.scaleX, scaleY: img.scaleY, pbStraighten: img.pbStraighten || 0 },
      last: img.getCenterPoint() };
    PB.cropping = true;
    canvas.insertAt(ghost, canvas.getObjects().indexOf(img));
    cropGhostPlace();
    img.set({ lockScalingFlip: true, lockRotation: true, lockUniScaling: false, uniformScaling: false });
    img.setControlVisible('mtr', false);
    canvas.setActiveObject(img); canvas.requestRenderAll();
    document.body.classList.add('is-cropping');
    PB.emit('crop', true);
  };
  function cropOnMove() {
    var img = crop.img, c = img.getCenterPoint();
    var dx = c.x - crop.last.x, dy = c.y - crop.last.y;
    crop.ghost.set({ left: crop.ghost.left + dx, top: crop.ghost.top + dy });
    img.setPositionByOrigin(crop.last, 'center', 'center');
    var inv = fabric.util.invertTransform(crop.ghost.calcTransformMatrix());
    var p = fabric.util.transformPoint(crop.last, inv);
    var cx = Math.max(0, Math.min(crop.nw - img.width, p.x - img.width / 2 + crop.nw / 2));
    var cy = Math.max(0, Math.min(crop.nh - img.height, p.y - img.height / 2 + crop.nh / 2));
    img.set({ cropX: cx, cropY: cy }); img.setCoords();
    cropGhostPlace();
  }
  function cropOnScale() {
    var img = crop.img;
    var inv = fabric.util.invertTransform(crop.ghost.calcTransformMatrix());
    img.setCoords();
    var ac = img.aCoords;
    var p1 = fabric.util.transformPoint(ac.tl, inv), p2 = fabric.util.transformPoint(ac.br, inv);
    var l = Math.max(-crop.nw / 2, Math.min(p1.x, p2.x)), r = Math.min(crop.nw / 2, Math.max(p1.x, p2.x));
    var t = Math.max(-crop.nh / 2, Math.min(p1.y, p2.y)), b = Math.min(crop.nh / 2, Math.max(p1.y, p2.y));
    var w = Math.max(8, r - l), h = Math.max(8, b - t);
    img.set({ width: w, height: h, cropX: l + crop.nw / 2, cropY: t + crop.nh / 2, scaleX: crop.s, scaleY: crop.sy });
    var center = fabric.util.transformPoint(new fabric.Point((l + r) / 2, (t + b) / 2), crop.ghost.calcTransformMatrix());
    img.setPositionByOrigin(center, 'center', 'center'); img.setCoords();
    crop.last = img.getCenterPoint();
  }
  canvas.on('object:moving', function (e) { if (crop && e.target === crop.img) cropOnMove(); });
  canvas.on('object:scaling', function (e) { if (crop && e.target === crop.img) cropOnScale(); });
  canvas.on('selection:cleared', function () { if (crop) PB.endCrop(true); });
  canvas.on('selection:updated', function (e) { if (crop && canvas.getActiveObject() !== crop.img) PB.endCrop(true); });
  PB.endCrop = function (apply) {
    if (!crop) return;
    var c = crop; crop = null;
    canvas.remove(c.ghost);
    var img = c.img;
    if (!apply) {
      var turned = (img.pbStraighten || 0) !== c.orig.pbStraighten;
      img.set(c.orig);
      if (turned && PB.photo) PB.photo.render(img);
    }
    img.set({ lockScalingFlip: false, lockRotation: !!img.locked });
    img.setControlVisible('mtr', true);
    img.setCoords();
    PB.cropping = false;
    document.body.classList.remove('is-cropping');
    canvas.requestRenderAll();
    if (apply) commit();
    PB.emit('crop', false);
  };
  PB.resetCrop = function () {
    var img = crop ? crop.img : active(); if (!isImage(img)) return;
    var wasCrop = !!crop; if (wasCrop) PB.endCrop(true);
    if (img.pbStraighten) { img.pbStraighten = 0; if (PB.photo) PB.photo.render(img); }
    var ns = PB.naturalSize(img), nw = ns[0], nh = ns[1];
    var c = img.getCenterPoint();
    img.set({ cropX: 0, cropY: 0, width: nw, height: nh }); img.setPositionByOrigin(c, 'center', 'center'); img.setCoords();
    canvas.requestRenderAll(); commit();
  };
  // The ghost behind the crop box follows edits made while cropping (straighten).
  PB.refreshCropGhost = function () {
    if (!crop) return;
    var g = crop.ghost, img = crop.img;
    g.setElement(img.getElement(), { width: crop.nw, height: crop.nh });
    g._filterScalingX = img._filterScalingX || 1; g._filterScalingY = img._filterScalingY || 1;
    g.dirty = true; canvas.requestRenderAll();
  };
  PB.cropImage = function () { return crop ? crop.img : null; };
  PB.cropToRatio = function (rw, rh) {
    if (!crop) return;
    if (rw === 'original') { rw = crop.nw; rh = crop.nh; }
    var img = crop.img, c = img.getCenterPoint();
    var w = img.width, h = img.height;
    if (w / h > rw / rh) w = h * rw / rh; else h = w * rh / rw;
    w = Math.min(w, crop.nw); h = Math.min(h, crop.nh);
    var cx = Math.max(0, Math.min(crop.nw - w, img.cropX + (img.width - w) / 2)), cy = Math.max(0, Math.min(crop.nh - h, img.cropY + (img.height - h) / 2));
    img.set({ width: w, height: h, cropX: cx, cropY: cy }); img.setPositionByOrigin(c, 'center', 'center'); img.setCoords();
    crop.last = img.getCenterPoint();
    cropGhostPlace(); canvas.requestRenderAll();
  };

  /* ---------- Canvas events ---------- */
  // Every element keeps an id that survives saving and duplicating pages, so Match and move can follow it.
  canvas.on('object:added', function (e) {
    var o = e.target; if (!o || o.excludeFromExport) return;
    if (!o.pbUid || canvas.getObjects().some(function (x) { return x !== o && x.pbUid === o.pbUid; })) o.pbUid = PB.uid();
  });
  canvas.on('selection:created', function () { PB.emit('select'); });
  canvas.on('selection:updated', function () { PB.emit('select'); });
  canvas.on('selection:cleared', function () { PB.emit('select'); });
  ['object:moving', 'object:scaling', 'object:rotating', 'object:resizing'].forEach(function (ev) { canvas.on(ev, function (e) { PB.emit('geometry', e); }); });
  canvas.on('text:selection:changed', function () { PB.emit('select'); });
  canvas.on('object:modified', function (e) {
    if (PB.cropping) { PB.emit('geometry'); return; }
    // Corner-scaling a text box changes its font size instead of stretching it.
    var t = e.target;
    if (t && t.type === 'textbox' && (t.scaleX !== 1 || t.scaleY !== 1)) {
      var s = t.scaleX;
      if (Math.abs(t.scaleX - t.scaleY) < 0.001) t.set({ fontSize: t.fontSize * s, width: t.width * s, scaleX: 1, scaleY: 1, padding: (t.padding || 0) * s });
      else t.set({ width: t.width * t.scaleX, scaleX: 1, scaleY: 1 });
      if (t.styles) Object.keys(t.styles).forEach(function (l) { Object.keys(t.styles[l]).forEach(function (c) { if (t.styles[l][c].fontSize) t.styles[l][c].fontSize *= s; }); });
      t.initDimensions(); t.setCoords();
    }
    // Frames keep their crop when resized from a side handle.
    if (t && isImage(t) && t.pbType === 'frame' && Math.abs(t.scaleX - t.scaleY) > 0.001) {
      var bw = t.width * t.scaleX, bh = t.height * t.scaleY, ctr = t.getCenterPoint();
      var tn = PB.naturalSize(t);
      t.set({ cropX: 0, cropY: 0, width: tn[0], height: tn[1] });
      PB.coverImage(t, bw, bh); t.setPositionByOrigin(ctr, 'center', 'center'); t.setCoords();
    }
    commit();
  });
  canvas.on('text:editing:entered', function (e) {
    var t = e.target;
    if (t && (t.pbCurve || warpOn(t))) { t.initDimensions(); t.setCoords(); canvas.requestRenderAll(); }
  });
  canvas.on('text:editing:exited', function (e) {
    var t = e.target;
    if (t && !t.text.trim()) canvas.remove(t);
    if (t && t.upperOn) t.originalText = t.text;
    if (t && (t.pbCurve || warpOn(t))) { t.initDimensions(); t.setCoords(); }
    commit();
  });
  canvas.on('text:changed', function () { scheduleThumb(); });
  canvas.on('mouse:dblclick', function (e) {
    var t = e.target;
    if (t && isImage(t) && !t.locked) PB.startCrop(t);
    if (t && t.pbType && /^(chart|table|qr)$/.test(t.pbType) && PB.editData) PB.editData(t);
  });

  /* ---------- Export ---------- */
  PB.renderPage = function (i, fmt, opts) {
    opts = opts || {};
    var json = JSON.parse(i === state.current ? snapshot() : state.pages[i]);
    if (PB.addWatermark) PB.addWatermark(json);
    if (opts.transparent) json.background = '';
    else if (!json.background) json.background = '#ffffff';
    return PB.withStatic(json, W(), H(), function (sc) {
      if (fmt === 'svg') return sc.toSVG({ width: W(), height: H(), viewBox: { x: 0, y: 0, width: W(), height: H() } });
      if (fmt === 'canvas') return opts.fn(sc);
      return sc.toDataURL({ format: fmt, quality: opts.quality || 0.92, multiplier: opts.scale || 1 });
    });
  };
  PB.pageLinks = function (i) {
    var json = JSON.parse(i === state.current ? snapshot() : state.pages[i]), out = [];
    (json.objects || []).forEach(function (o) {
      if (!o.pbLink) return;
      var w = (o.width || 0) * Math.abs(o.scaleX || 1), h = (o.height || 0) * Math.abs(o.scaleY || 1);
      var l = o.left, t = o.top;
      if (o.originX === 'center') l -= w / 2;
      if (o.originY === 'center') t -= h / 2;
      out.push({ x: l, y: t, w: w, h: h, url: o.pbLink });
    });
    return out;
  };

  /* ---------- Loading designs ---------- */
  PB.loadDesign = function (d) {
    if (!d || !Array.isArray(d.pages) || !d.pages.length || !d.width || !d.height) throw new Error('Not a Pixboard design');
    if (PB.cropping) PB.endCrop(false);
    if (PB.photo && PB.photo.brushing()) PB.photo.endBrush(false);
    state.loading = true;
    state.id = d.id || state.id;
    state.name = d.name || 'Untitled design';
    state.width = d.width; state.height = d.height;
    state.pages = d.pages.map(function (p) { return typeof p === 'string' ? p : JSON.stringify(p); });
    state.pageMeta = state.pages.map(function (_, i) { return (d.pageMeta && d.pageMeta[i]) || {}; });
    state.thumbs = state.pages.map(function () { return null; });
    state.guides = d.guides && d.guides.v ? { v: d.guides.v.slice(), h: d.guides.h.slice() } : { v: [], h: [] };
    state.audio = Array.isArray(d.audio) ? d.audio.map(function (t) { return Object.assign({}, t); }) : [];
    state.current = Math.min(d.current || 0, state.pages.length - 1);
    var nameEl = $('#designName'); if (nameEl) nameEl.value = state.name;
    PB.zoomFit();
    PB.emit('load');
    return PB.loadFontsFor(state.pages).catch(function () { /* fall back to system fonts */ }).then(function () {
      fabric.util.clearFabricFontCache();
      return new Promise(function (resolve) { PB.gotoPage(state.current, true, resolve); });
    }).then(function () { PB.regenerateAllThumbs(); });
  };

  window.pixboard = PB;
})();
