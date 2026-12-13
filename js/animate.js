/* Pixboard animation engine: element and page animations (on enter, on exit or both), text that animates
 * by line, word or letter, emphasis loops, photo movement, motion paths, element timing, page transitions
 * (including match and move), and previews on the page. Presenting lives in present.js.
 * The Animate panel lives in animate-panel.js.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state;
  var isText = PB.isText;

  /* ---------- Catalog ---------- */
  // cat: basic, bold, text (text only), photo (photo movement over the element's whole time), emph (emphasis
  // loops, played on top of the main animation), custom (motion paths). units: can play by line, word or
  // letter on text. int: has an intensity setting. alt: what text-only animations do on other elements.
  var D4 = ['up', 'down', 'left', 'right'];
  var ANIMS = [
    { id: 'none', name: 'None' },
    { id: 'rise', name: 'Rise', cat: 'basic', dirs: D4, dir: 'up', units: true, int: true },
    { id: 'pan', name: 'Pan', cat: 'basic', dirs: ['right', 'left', 'up', 'down'], dir: 'right', units: true, int: true },
    { id: 'fade', name: 'Fade', cat: 'basic', units: true },
    { id: 'drift', name: 'Drift', cat: 'basic', dirs: ['left', 'right', 'up', 'down'], dir: 'left', dur: 1.6, units: true, int: true },
    { id: 'pop', name: 'Pop', cat: 'basic', units: true, int: true },
    { id: 'wipe', name: 'Wipe', cat: 'basic', dirs: ['right', 'left', 'up', 'down'], dir: 'right' },
    { id: 'blur', name: 'Blur', cat: 'basic', units: true, int: true },
    { id: 'baseline', name: 'Baseline', cat: 'basic', dirs: ['up', 'down'], dir: 'up', units: true },
    { id: 'tumble', name: 'Tumble', cat: 'basic', units: true, int: true },
    { id: 'zoom', name: 'Zoom in', cat: 'basic', units: true, int: true },
    { id: 'shrink', name: 'Zoom out', cat: 'basic', units: true, int: true },
    { id: 'stomp', name: 'Stomp', cat: 'bold', units: true, int: true },
    { id: 'bounce', name: 'Bounce', cat: 'bold', dur: 1.1, units: true, int: true },
    { id: 'spin', name: 'Spin', cat: 'bold', units: true, int: true },
    { id: 'roll', name: 'Roll', cat: 'bold', dirs: ['right', 'left'], dir: 'right', dur: 1.1, units: true, int: true },
    { id: 'skate', name: 'Skate', cat: 'bold', dirs: ['right', 'left'], dir: 'right', units: true, int: true },
    { id: 'block', name: 'Block', cat: 'bold', dur: 1.1 },
    { id: 'flicker', name: 'Flicker', cat: 'bold', dur: 1.2, units: true },
    { id: 'typewriter', name: 'Typewriter', cat: 'text', dur: 1.6, by: 'letter', alt: 'wipe' },
    { id: 'cascade', name: 'Cascade', cat: 'text', dur: 1.3, by: 'letter', int: true, alt: 'bounce' },
    { id: 'spread', name: 'Spread', cat: 'text', dur: 1.2, by: 'letter', int: true, alt: 'zoom' },
    { id: 'merge', name: 'Merge', cat: 'text', dur: 1.2, by: 'word', int: true, alt: 'rise' },
    { id: 'scatter', name: 'Scatter', cat: 'text', dur: 1.4, by: 'letter', int: true, alt: 'tumble' },
    { id: 'photozoom', name: 'Zoom in slowly', cat: 'photo', span: true, int: true },
    { id: 'photoout', name: 'Zoom out slowly', cat: 'photo', span: true, int: true },
    { id: 'photopan', name: 'Slow pan', cat: 'photo', span: true, dirs: ['left', 'right', 'up', 'down'], dir: 'left', int: true },
    { id: 'breathe', name: 'Breathe', cat: 'emph', period: 2.6 },
    { id: 'pulse', name: 'Pulse', cat: 'emph', period: 1.2 },
    { id: 'wiggle', name: 'Wiggle', cat: 'emph', period: 0.9 },
    { id: 'blink', name: 'Blink', cat: 'emph', period: 1.4 },
    { id: 'hop', name: 'Hop', cat: 'emph', period: 1.1 },
    { id: 'float', name: 'Float', cat: 'emph', period: 3 },
    { id: 'sway', name: 'Sway', cat: 'emph', period: 2.2 },
    { id: 'rotate', name: 'Rotate', cat: 'emph', period: 4 },
    { id: 'path', name: 'Custom path', cat: 'custom' }
  ];
  var BY_ID = {};
  ANIMS.forEach(function (a) { BY_ID[a.id] = a; });
  var TRANSITIONS = [
    { id: 'none', name: 'None' },
    { id: 'dissolve', name: 'Dissolve' },
    { id: 'match', name: 'Match and move', dur: 1 },
    { id: 'slide', name: 'Slide', dirs: ['left', 'right', 'up', 'down'], dir: 'left' },
    { id: 'push', name: 'Push', dirs: ['left', 'right', 'up', 'down'], dir: 'left' },
    { id: 'stack', name: 'Stack', dirs: ['up', 'down', 'left', 'right'], dir: 'up' },
    { id: 'wipe', name: 'Line wipe', dirs: ['right', 'left', 'down', 'up'], dir: 'right' },
    { id: 'colorwipe', name: 'Color wipe', dirs: ['right', 'left', 'down', 'up'], dir: 'right', color: true, dur: 0.9 },
    { id: 'circle', name: 'Circle wipe' },
    { id: 'flow', name: 'Flow', dirs: ['left', 'right', 'up', 'down'], dir: 'left', dur: 0.9 },
    { id: 'chop', name: 'Chop' },
    { id: 'zoom', name: 'Zoom' },
    { id: 'dip', name: 'Dip to black' }
  ];
  var TBY = {};
  TRANSITIONS.forEach(function (t) { TBY[t.id] = t; });
  PB.ANIMS = ANIMS; PB.TRANSITIONS = TRANSITIONS;
  PB.animDef = function (id) { return BY_ID[id] || null; };
  PB.transDef = function (id) { return TBY[id] || null; };

  /* ---------- Easing ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, e) { return a + (b - a) * e; }
  function outCubic(p) { return 1 - Math.pow(1 - p, 3); }
  function inOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function outBack(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function outBounce(x) {
    var n1 = 7.5625, d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  PB.ease = { outCubic: outCubic, inOut: inOut };

  /* ---------- Render hooks ---------- */
  // Blur for the Blur animation (canvas filters scale with the canvas, not the object).
  var objRender = fabric.Object.prototype.render;
  fabric.Object.prototype.render = function (ctx) {
    var bl = this.__pbBlur;
    if (!bl) return objRender.call(this, ctx);
    var m = ctx.getTransform ? ctx.getTransform() : null, px = m ? Math.sqrt(m.a * m.a + m.b * m.b) : 1;
    ctx.save(); ctx.filter = 'blur(' + (bl * px).toFixed(2) + 'px)';
    try { objRender.call(this, ctx); } finally { ctx.restore(); }
  };
  // Text that animates by line, word or letter: each piece is drawn with its own offset, size, turn and fade.
  var renderChars = fabric.Text.prototype._renderChars;
  fabric.Text.prototype._renderChars = function (method, ctx, line, left, top, lineIndex) {
    var U = this.__pbUnits;
    if (!U || this.path || this.direction !== 'ltr') return renderChars.apply(this, arguments);
    var row = U.map[lineIndex] || [], cb = this.__charBounds[lineIndex] || [];
    var lh = this.getHeightOfLine(lineIndex), base = top - lh * this._fontSizeFraction / this.lineHeight;
    var lineTop = top - lh / this.lineHeight, n = Math.min(line.length, cb.length), xs = new Array(n), ext = {}, x = left, i;
    for (i = 0; i < n; i++) {
      x += cb[i].kernedWidth - cb[i].width; xs[i] = x;
      var u = row[i];
      if (u >= 0) { var r = ext[u] || (ext[u] = [x, x + cb[i].width]); if (x < r[0]) r[0] = x; if (x + cb[i].width > r[1]) r[1] = x + cb[i].width; }
      x += cb[i].width;
    }
    ctx.save();
    if (ctx.canvas.getAttribute('dir') !== 'ltr') { ctx.canvas.setAttribute('dir', 'ltr'); ctx.direction = 'ltr'; ctx.textAlign = 'left'; }
    var cy = base - this.fontSize * 0.35, m = ctx.getTransform ? ctx.getTransform() : null, px = m ? Math.sqrt(m.a * m.a + m.b * m.b) : 1;
    for (i = 0; i < n; i++) {
      var st = row[i] >= 0 ? U.fx(row[i]) : null;
      if (!st) { this._renderChar(method, ctx, lineIndex, i, line[i], xs[i], base, lh); continue; }
      if (st.a <= 0.003 || st.s <= 0.003) continue;
      var e2 = ext[row[i]], cx = (e2[0] + e2[1]) / 2;
      ctx.save();
      if (st.clip) { ctx.beginPath(); ctx.rect(xs[i] - cb[i].width - 2, lineTop, cb[i].width * 3 + 4, lh); ctx.clip(); }
      if (st.a < 1) ctx.globalAlpha *= st.a;
      if (st.blur > 0.05) ctx.filter = 'blur(' + (st.blur * px).toFixed(2) + 'px)';
      ctx.translate(cx + st.dx, cy + st.dy);
      if (st.rot) ctx.rotate(st.rot * Math.PI / 180);
      if (st.skew) ctx.transform(1, 0, Math.tan(st.skew * Math.PI / 180), 1, 0, 0);
      if (st.s !== 1) ctx.scale(st.s, st.s);
      ctx.translate(-cx, -cy);
      this._renderChar(method, ctx, lineIndex, i, line[i], xs[i], base, lh);
      ctx.restore();
    }
    ctx.restore();
  };

  /* ---------- Per frame state ---------- */
  function baseOf(o) {
    var b = {
      left: o.left, top: o.top, scaleX: o.scaleX, scaleY: o.scaleY, angle: o.angle || 0, skewX: o.skewX || 0,
      opacity: o.opacity == null ? 1 : o.opacity, caching: o.objectCaching, fill: o.fill,
      center: o.getCenterPoint(), box: o.getBoundingRect(true, true), clipPath: o.clipPath || null
    };
    if (o.type === 'image') b.crop = { x: o.cropX || 0, y: o.cropY || 0, w: o.width, h: o.height };
    return b;
  }
  function reset(o, b) {
    o.left = b.left; o.top = b.top; o.scaleX = b.scaleX; o.scaleY = b.scaleY; o.angle = b.angle; o.skewX = b.skewX;
    o.opacity = b.opacity; o.__pbBlur = 0;
    var dirty = false;
    if (o.clipPath !== b.clipPath) { o.clipPath = b.clipPath; dirty = true; }
    if (o.__pbUnits) { o.__pbUnits = null; o.objectCaching = b.caching; dirty = true; }
    if (o.fill !== b.fill) { o.fill = b.fill; dirty = true; }
    var c = b.crop;
    if (c && (o.cropX !== c.x || o.cropY !== c.y || o.width !== c.w || o.height !== c.h)) { o.cropX = c.x; o.cropY = c.y; o.width = c.w; o.height = c.h; dirty = true; }
    if (dirty || o.clipPath) o.dirty = true;
  }
  function scaleAbout(o, b, s) {
    s = Math.max(0.001, s);
    o.scaleX = b.scaleX * s; o.scaleY = b.scaleY * s;
    o.setPositionByOrigin(b.center, 'center', 'center');
  }
  function clipRect(x, y, w, hh) {
    return new fabric.Rect({ left: x, top: y, width: Math.max(0.01, w), height: Math.max(0.01, hh), originX: 'left', originY: 'top', absolutePositioned: true });
  }
  // Where a piece starts from, for a direction of travel.
  function dirVec(dir) {
    return dir === 'down' ? [0, -1] : dir === 'left' ? [1, 0] : dir === 'right' ? [-1, 0] : [0, 1];
  }
  // The direction of travel itself, for transitions.
  function moveVec(dir) {
    return dir === 'right' ? [1, 0] : dir === 'up' ? [0, -1] : dir === 'down' ? [0, 1] : [-1, 0];
  }
  function intensity(a) { var v = a && a.int != null ? +a.int : 0.5; return 0.3 + 1.4 * clamp(v); }

  // How one piece looks at progress p (0: not there yet, 1: in place). size: travel distance in page units.
  function look(type, p, k, dir, size, u, n) {
    var e = outCubic(p), f = clamp(p * 1.8), v = dirVec(dir);
    var s = { dx: 0, dy: 0, s: 1, rot: 0, a: 1, blur: 0, skew: 0, clip: false };
    switch (type) {
      case 'fade': s.a = inOut(p); break;
      case 'rise': s.dx = v[0] * size * k * (1 - e); s.dy = v[1] * size * k * (1 - e); s.a = f; break;
      case 'pan': s.dx = v[0] * size * 1.4 * k * (1 - e); s.dy = v[1] * size * 1.4 * k * (1 - e); s.a = f; break;
      case 'drift': s.dx = v[0] * size * 0.5 * k * (1 - e); s.dy = v[1] * size * 0.5 * k * (1 - e); s.a = f; break;
      case 'pop': s.s = Math.max(0.01, 1 - k + k * outBack(p)); s.a = clamp(p * 3); break;
      case 'zoom': s.s = 1 - 0.45 * k * (1 - e); s.a = f; break;
      case 'shrink': s.s = 1 + 0.7 * k * (1 - e); s.a = f; break;
      case 'stomp': s.s = 1 + 1.4 * k * (1 - e); s.a = clamp(p * 2.5); break;
      case 'tumble': s.rot = -30 * k * (1 - e); s.s = 0.8 + 0.2 * e; s.a = f; break;
      case 'spin': s.rot = -200 * k * (1 - e); s.s = Math.max(0.01, e); break;
      case 'bounce': s.dy = -size * 2.2 * k * (1 - outBounce(p)); s.a = clamp(p * 6); break;
      case 'roll': s.dx = v[0] * size * 2 * k * (1 - e); s.rot = v[0] * 360 * (1 - e); s.a = f; break;
      case 'skate': s.dx = v[0] * size * 2 * k * (1 - e); s.skew = -v[0] * 28 * Math.min(1.5, k) * (1 - e); s.a = f; break;
      case 'blur': s.blur = size * 0.3 * k * (1 - e); s.a = clamp(p * 1.6); break;
      case 'flicker': { var st = [0, 0.9, 0.1, 1, 0.25, 1, 0.6, 1]; s.a = st[Math.min(st.length - 1, Math.floor(p * st.length))]; break; }
      case 'baseline': s.dy = (dir === 'down' ? -1 : 1) * size * 1.3 * (1 - e); s.clip = true; break;
      case 'typewriter': s.a = p > 0 ? 1 : 0; break;
      case 'cascade': s.dy = -size * 1.6 * k * (1 - outBounce(p)); s.a = clamp(p * 4); break;
      case 'spread': s.dx = (u - (n - 1) / 2) * size * 0.5 * k * (1 - e); s.a = f; break;
      case 'merge': s.dy = (u % 2 ? 1 : -1) * size * 1.4 * k * (1 - e); s.a = f; break;
      case 'scatter': {
        var r1 = rnd(u + 1), r2 = rnd(u + 17);
        s.dx = (r1 - 0.5) * size * 7 * k * (1 - e); s.dy = (r2 - 0.5) * size * 5 * k * (1 - e); s.rot = (r1 - 0.5) * 240 * (1 - e); s.s = 0.6 + 0.4 * e; s.a = f; break;
      }
    }
    return s;
  }
  function put(o, b, s) {
    if (s.a !== 1) o.opacity = b.opacity * s.a;
    if (s.blur > 0.01) o.__pbBlur = s.blur;
    if (s.rot || s.s !== 1 || s.skew || s.dx || s.dy) {
      if (s.rot) o.angle = b.angle + s.rot;
      if (s.s !== 1) { var q = Math.max(0.001, s.s); o.scaleX = b.scaleX * q; o.scaleY = b.scaleY * q; }
      if (s.skew) o.skewX = b.skewX + s.skew;
      o.setPositionByOrigin(new fabric.Point(b.center.x + s.dx, b.center.y + s.dy), 'center', 'center');
    }
  }

  // Text pieces: map[line][char] is the piece a character belongs to (-1 for spaces).
  function buildUnits(o, by) {
    var lines = o._textLines || [], map = [], n = 0;
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li], row = [], ci;
      if (by === 'line') {
        var has = line.some(function (ch) { return !/\s/.test(ch); });
        for (ci = 0; ci < line.length; ci++) row.push(has ? n : -1);
        if (has) n++;
      } else if (by === 'word') {
        var inWord = false;
        for (ci = 0; ci < line.length; ci++) {
          if (/\s/.test(line[ci])) { row.push(-1); inWord = false; } else { if (!inWord) { inWord = true; n++; } row.push(n - 1); }
        }
      } else {
        for (ci = 0; ci < line.length; ci++) row.push(/\s/.test(line[ci]) ? -1 : n++);
      }
      map.push(row);
    }
    return { map: map, n: Math.max(1, n) };
  }
  function unitProgress(type, p, u, n) {
    if (n <= 1) return type === 'typewriter' ? (p > 0 ? 1 : 0) : p;
    if (type === 'typewriter') return p * n > u ? 1 : 0;
    var w = Math.max(0.25, Math.min(0.7, 3 / n)), st = (1 - w) / (n - 1);
    return clamp((p - u * st) / w);
  }
  function applyUnits(it, type, p, k, dir, by) {
    var o = it.o;
    if (!it.units || it.unitsBy !== by || it.unitsText !== o.text) { it.units = buildUnits(o, by); it.unitsBy = by; it.unitsText = o.text; }
    var U = it.units, n = U.n, fs = o.fontSize || 40, cache = {};
    o.__pbUnits = {
      map: U.map,
      fx: function (u) {
        if (u in cache) return cache[u];
        var pu = unitProgress(type, p, u, n);
        return (cache[u] = pu >= 1 ? null : look(type, pu, k, dir, fs, u, n));
      }
    };
    o.objectCaching = false; o.dirty = true;
  }
  function applyWhole(it, type, p, k, dir, overlays) {
    var o = it.o, b = it.b, box = b.box, e = outCubic(p);
    var padX = box.width * 0.25 + 20, padY = box.height * 0.25 + 20;
    if (type === 'wipe') {
      var x = box.left - padX, y = box.top - padY, w = box.width + padX * 2, hh = box.height + padY * 2, q = inOut(p);
      if (dir === 'right') o.clipPath = clipRect(x, y, padX + box.width * q, hh);
      else if (dir === 'left') o.clipPath = clipRect(box.left + box.width * (1 - q), y, box.width * q + padX, hh);
      else if (dir === 'down') o.clipPath = clipRect(x, y, w, padY + box.height * q);
      else o.clipPath = clipRect(x, box.top + box.height * (1 - q), w, box.height * q + padY);
      o.dirty = true;
      return;
    }
    if (type === 'baseline') {
      o.clipPath = clipRect(box.left - padX, box.top, box.width + padX * 2, box.height);
      o.top = b.top + (dir === 'down' ? -1 : 1) * box.height * (1 - e); o.dirty = true;
      return;
    }
    if (type === 'block') {
      var col = isText(o) ? PB.textEffectColor(o) : (it.a.color || PB.ACCENT);
      if (p < 0.5) { o.opacity = 0; overlays.push({ x: box.left, y: box.top, w: box.width * inOut(p * 2), h: box.height, color: col }); }
      else { var q2 = inOut((p - 0.5) * 2); overlays.push({ x: box.left + box.width * q2, y: box.top, w: box.width * (1 - q2), h: box.height, color: col }); }
      return;
    }
    put(o, b, look(type, p, k, dir, it.dist, 0, 1));
  }
  // Photo movement: photos zoom and pan inside their own frame (their crop moves); other elements scale.
  function applySpan(it, type, q, k, dir) {
    var o = it.o, b = it.b, c = b.crop;
    var z = type === 'photozoom' ? 1 + 0.15 * k * q : type === 'photoout' ? 1 + 0.15 * k * (1 - q) : 1 + 0.12 * k;
    var fx = 0, fy = 0;
    if (type === 'photopan') {
      if (dir === 'left') fx = -1 + 2 * q; else if (dir === 'right') fx = 1 - 2 * q;
      else if (dir === 'up') fy = -1 + 2 * q; else fy = 1 - 2 * q;
    }
    if (c && c.w > 2 && c.h > 2) {
      var w = c.w / z, hh = c.h / z, mx = (c.w - w) / 2, my = (c.h - hh) / 2;
      o.cropX = c.x + mx + mx * fx; o.cropY = c.y + my + my * fy; o.width = w; o.height = hh;
      o.scaleX = b.scaleX * z; o.scaleY = b.scaleY * z;
      o.setPositionByOrigin(b.center, 'center', 'center');
      o.dirty = true;
      return;
    }
    if (type === 'photopan') { var bx = b.box; o.setPositionByOrigin(new fabric.Point(b.center.x - fx * bx.width * 0.04 * k, b.center.y - fy * bx.height * 0.04 * k), 'center', 'center'); }
    else scaleAbout(o, b, z);
  }
  // Emphasis loops, on top of whatever the element is doing.
  function applyLoop(it, id, lt, period, k) {
    var o = it.o, box = it.b.box, ph = Math.max(0, lt) / Math.max(0.2, period), c = Math.PI * 2 * ph;
    var dy = 0, sc = 1, rot = 0, q;
    switch (id) {
      case 'breathe': sc = 1 + 0.06 * k * (0.5 - 0.5 * Math.cos(c)); break;
      case 'pulse': q = ph % 1; sc = 1 + 0.12 * k * (q < 0.35 ? Math.sin(Math.PI * q / 0.35) : 0); break;
      case 'wiggle': rot = 5 * k * Math.sin(c); break;
      case 'blink': o.opacity *= 1 - Math.min(0.95, 0.85 * k) * (0.5 - 0.5 * Math.cos(c)); return;
      case 'hop': q = ph % 1; dy = q < 0.45 ? -Math.min(box.height * 0.14, 70) * k * Math.sin(Math.PI * q / 0.45) : 0; break;
      case 'float': dy = -Math.min(box.height * 0.06, 30) * k * Math.sin(c); break;
      case 'sway': rot = 7 * k * Math.sin(c); break;
      case 'rotate': rot = 360 * ph; break;
      default: return;
    }
    var cen = o.getCenterPoint();
    if (rot) o.angle = (o.angle || 0) + rot;
    if (sc !== 1) { o.scaleX *= sc; o.scaleY *= sc; }
    o.setPositionByOrigin(new fabric.Point(cen.x, cen.y + dy), 'center', 'center');
  }

  /* ---------- Motion paths ---------- */
  // pts: [[dx, dy, t], ...] relative to where the element sits, t in seconds from the start of the drag.
  function smoothPts(pts, rad) {
    return pts.map(function (q, i) {
      if (i === 0 || i === pts.length - 1) return q;
      var sx = 0, sy = 0, n = 0;
      for (var j = Math.max(0, i - rad); j <= Math.min(pts.length - 1, i + rad); j++) { sx += pts[j].x; sy += pts[j].y; n++; }
      return { x: sx / n, y: sy / n, t: q.t };
    });
  }
  function pathModel(path) {
    var raw = (path && path.pts) || [];
    if (raw.length < 2) return null;
    var pts = raw.map(function (q) { return { x: +q[0] || 0, y: +q[1] || 0, t: Math.max(0, +q[2] || 0) }; });
    for (var i = 1; i < pts.length; i++) if (pts[i].t < pts[i - 1].t) pts[i].t = pts[i - 1].t;
    var style = path.style || 'smooth';
    if (style !== 'original') pts = smoothPts(smoothPts(pts, 3), 3);
    var dur = pts[pts.length - 1].t || 1;
    if (style === 'steady') {
      var L = [0];
      for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      var tot = L[L.length - 1] || 1;
      pts = pts.map(function (q, k) { return { x: q.x, y: q.y, t: dur * L[k] / tot }; });
    }
    // Direction of travel at each point, unwrapped so loops turn smoothly.
    var ang = [], prev = null;
    for (i = 0; i < pts.length; i++) {
      var a0 = pts[Math.max(0, i - 2)], a1 = pts[Math.min(pts.length - 1, i + 2)], dx = a1.x - a0.x, dy = a1.y - a0.y, a;
      if (Math.hypot(dx, dy) < 0.5) a = prev == null ? null : prev;
      else {
        a = Math.atan2(dy, dx) * 180 / Math.PI;
        if (prev != null) { while (a - prev > 180) a -= 360; while (a - prev < -180) a += 360; }
      }
      ang.push(a); if (a != null) prev = a;
    }
    var first = null;
    for (i = 0; i < ang.length; i++) if (ang[i] != null) { first = ang[i]; break; }
    for (i = 0; i < ang.length; i++) if (ang[i] == null) ang[i] = i > 0 && ang[i - 1] != null ? ang[i - 1] : (first || 0);
    function at(t) {
      if (t <= pts[0].t) return { x: pts[0].x, y: pts[0].y, a: ang[0] };
      var last = pts.length - 1;
      if (t >= pts[last].t) return { x: pts[last].x, y: pts[last].y, a: ang[last] };
      var lo = 0, hi = last;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (pts[mid].t <= t) lo = mid; else hi = mid; }
      var p0 = pts[lo], p1 = pts[hi], f = p1.t > p0.t ? (t - p0.t) / (p1.t - p0.t) : 1;
      return { x: lerp(p0.x, p1.x, f), y: lerp(p0.y, p1.y, f), a: lerp(ang[lo], ang[hi], f) };
    }
    return { dur: dur, at: at, a0: ang[0], pts: pts };
  }
  PB.pathModel = pathModel;
  function pathSpeed(a) { return Math.max(0.1, (a.path && a.path.speed) || 1); }
  function pathLength(a) { var m = pathModel(a.path); return m ? m.dur / pathSpeed(a) : 0; }
  function applyPath(it, lt) {
    var a = it.a, o = it.o, b = it.b;
    if (it.pathFor !== a.path) { it.pathFor = a.path; it.model = pathModel(a.path); }
    var m = it.model; if (!m) return;
    var q = m.at(Math.max(0, lt - (a.delay || 0)) * pathSpeed(a));
    if (a.path.orient) o.angle = b.angle + (q.a - m.a0);
    o.setPositionByOrigin(new fabric.Point(b.center.x + q.x, b.center.y + q.y), 'center', 'center');
  }

  /* ---------- One element at one moment ---------- */
  // When an element is on its page: its timing, kept inside the page.
  function lifeOf(o, pageDur) {
    var ts = o.pbTime || {}, D = Math.max(0.1, pageDur || 5);
    var s = Math.min(Math.max(0, +ts.start || 0), Math.max(0, D - 0.1));
    var e = ts.end != null ? Math.min(D, Math.max(s + 0.1, +ts.end)) : D;
    return [s, e];
  }
  PB.elementLife = lifeOf;
  // Older designs kept emphasis loops as the main animation.
  function normAnim(a) {
    if (!a) return null;
    var def = BY_ID[a.type];
    if (def && def.cat === 'emph') { a = Object.assign({}, a, { type: 'none', loop: a.type }); def = BY_ID.none; }
    var main = def && def.id !== 'none' && (def.id !== 'path' || (a.path && a.path.pts && a.path.pts.length > 1));
    return main || (a.loop && BY_ID[a.loop]) ? a : null;
  }
  PB.normAnim = normAnim;
  function canUnits(o) { return isText(o) && !o.pbCurve && !(PB.warpOn && PB.warpOn(o)) && !o.path && o.direction !== 'rtl'; }

  /* Put one element in its state at time t (seconds since the page appeared). */
  function applyFrame(it, t, pageDur, overlays) {
    var o = it.o, b = it.b, a = it.a;
    reset(o, b);
    var life = lifeOf(o, pageDur), s0 = life[0], e0 = life[1];
    if (t < s0 - 1e-6 || (t > e0 + 1e-6 && e0 < pageDur - 1e-6)) { o.opacity = 0; return; }
    if (!a) return;
    var lt = t - s0, span = e0 - s0, def = BY_ID[a.type] || BY_ID.none, k = intensity(a);
    var dir = a.dir || def.dir, type = def.id;
    if (type === 'path') applyPath(it, lt);
    else if (def.span) applySpan(it, type, clamp((lt - (a.delay || 0)) / Math.max(0.5, span - (a.delay || 0))), k, dir);
    else if (type !== 'none') {
      var dur = Math.max(0.05, a.dur || def.dur || 0.8), delay = a.delay || 0, mode = a.mode || 'enter';
      var pin = 1, pout = 1;
      if (mode !== 'exit' && !it.noEnter) {
        if (lt < delay) { o.opacity = 0; return; }
        pin = clamp((lt - delay) / dur);
      }
      if (mode !== 'enter') pout = clamp((span - lt) / dur);
      var p = Math.min(pin, pout);
      if (p < 1) {
        if (def.cat === 'text' && !canUnits(o)) { type = def.alt || 'fade'; dir = a.dir || (BY_ID[type] || {}).dir; }
        var by = canUnits(o) ? (def.by && (!a.by || a.by === 'element') ? def.by : a.by) : null;
        if (by && by !== 'element' && (def.units || def.by)) applyUnits(it, type, p, k, dir, by);
        else applyWhole(it, type, p, k, dir, overlays);
      }
    }
    if (a.loop && BY_ID[a.loop]) applyLoop(it, a.loop, lt - (a.delay || 0), a.loopDur || BY_ID[a.loop].period || 2, 0.3 + 1.4 * clamp(a.loopInt != null ? +a.loopInt : 0.5));
  }

  /* Elements to animate on a page: their own animation, the page animation with a stagger, or only their timing. */
  PB.pageAnimItems = function (cv, meta) {
    var items = [], order = 0, dist = Math.min(PB.W(), PB.H()) * 0.12;
    var pa = meta && meta.anim && meta.anim.type && meta.anim.type !== 'none' ? normAnim(meta.anim) : null;
    cv.getObjects().forEach(function (o) {
      if (o.excludeFromExport || o.visible === false) return;
      var a = normAnim(o.anim);
      if (!a && pa && !o.pbIsBg) { a = Object.assign({}, pa, { delay: (pa.delay || 0) + Math.min(order * 0.15, 1.5) }); order++; }
      if (!a && !o.pbTime) return;
      items.push({ o: o, a: a, dist: dist, b: baseOf(o) });
    });
    return items;
  };
  // When a page's animations finish, whether something keeps moving, and when exits at the page end begin.
  function timing(items, pageDur) {
    var end = 0, loop = false, hold = Infinity;
    items.forEach(function (it) {
      var a = it.a, life = lifeOf(it.o, pageDur);
      if (it.o.pbTime) { end = Math.max(end, life[0]); if (life[1] < pageDur - 1e-6) end = Math.max(end, life[1]); }
      if (!a) return;
      var def = BY_ID[a.type] || BY_ID.none;
      if (a.loop || def.span) loop = true;
      if (def.id === 'path') end = Math.max(end, life[0] + (a.delay || 0) + pathLength(a));
      else if (def.id !== 'none' && !def.span) {
        var mode = a.mode || 'enter', dur = a.dur || def.dur || 0.8;
        if (mode !== 'exit') end = Math.max(end, life[0] + (a.delay || 0) + dur);
        if (mode !== 'enter') {
          if (life[1] >= pageDur - 1e-6) hold = Math.min(hold, life[1] - dur);
          else end = Math.max(end, life[1]);
        }
      }
    });
    if (hold < Infinity) hold = Math.max(0, Math.min(pageDur, Math.max(hold, Math.min(end, pageDur))));
    return { end: end, loop: loop, hold: hold };
  }
  PB.animTiming = timing;
  function drawOverlays(ctx, overlays, m) {
    if (!overlays.length) return;
    ctx.save(); ctx.setTransform(m, 0, 0, m, 0, 0);
    overlays.forEach(function (ov) { ctx.fillStyle = ov.color; ctx.fillRect(ov.x, ov.y, ov.w, ov.h); });
    ctx.restore();
  }

  /* ---------- Match and move ---------- */
  function hashStr(s) { s = String(s || ''); return s.length + ':' + s.slice(0, 64) + ':' + s.slice(-64); }
  function matchKey(o) {
    if (isText(o)) return 't:' + (o.text || '');
    if (o.type === 'image') return 'i:' + ((o.pbVideo && o.pbVideo.id) || hashStr(o.pbOrigSrc || (o.getSrc ? o.getSrc() : '')));
    if (o.type === 'path') return 'p:' + (o.pbType || '') + ':' + hashStr(JSON.stringify(o.path || '')) + ':' + (typeof o.fill === 'string' ? o.fill : '');
    return o.type + ':' + (o.pbType || '') + ':' + (typeof o.fill === 'string' ? o.fill : '') + ':' + (o._objects ? o._objects.length : '');
  }
  function geomOf(o) {
    var c = o.getCenterPoint();
    return { cx: c.x, cy: c.y, w: o.getScaledWidth(), h: o.getScaledHeight(), angle: o.angle || 0, opacity: o.opacity == null ? 1 : o.opacity,
      fs: isText(o) ? (o.fontSize || 1) * (o.scaleY || 1) : 0 };
  }
  function colorOf(v) { try { return typeof v === 'string' && v ? new fabric.Color(v).getSource() : null; } catch (e) { return null; } }
  function mixColor(a, b, e) {
    return 'rgba(' + Math.round(lerp(a[0], b[0], e)) + ',' + Math.round(lerp(a[1], b[1], e)) + ',' + Math.round(lerp(a[2], b[2], e)) + ',' + lerp(a[3], b[3], e).toFixed(3) + ')';
  }
  function lerpAngle(a, b, e) { var d = ((b - a) % 360 + 540) % 360 - 180; return a + d * e; }
  function setupMatch(pl, i, tr) {
    var json;
    try { json = JSON.parse(i - 1 === state.current ? PB.snapshot() : state.pages[i - 1]); } catch (e) { return Promise.resolve(); }
    return new Promise(function (resolve) {
      var tmp = new fabric.StaticCanvas(document.createElement('canvas'), { width: PB.W(), height: PB.H(), renderOnAddRemove: false, enableRetinaScaling: false });
      var fin = false;
      function done() {
        if (fin) return; fin = true;
        try { PB.fixupObjects(tmp); pl.match = buildMatch(pl, tmp.getObjects().slice(), json.background, tr); } catch (e) { pl.match = null; }
        try { tmp.getObjects().slice().forEach(function (o) { tmp.remove(o); }); tmp.dispose(); } catch (e) { /* ignore */ }
        resolve();
      }
      try { tmp.loadFromJSON(json, done); } catch (e) { done(); }
      setTimeout(done, 8000);
    });
  }
  function buildMatch(pl, prevObjs, prevBg, tr) {
    var sc = pl.sc, vis = function (o) { return !o.excludeFromExport && o.visible !== false; };
    var cur = sc.getObjects().filter(vis), prev = prevObjs.filter(vis);
    var animated = pl.items.map(function (it) { return it.o; }), pairs = [];
    function pass(test) {
      cur.forEach(function (o) {
        if (o.__pbM || o.pbIsBg) return;
        var best = null, bd = Infinity, oc = o.getCenterPoint();
        prev.forEach(function (q) {
          if (q.__pbM || q.pbIsBg || !test(o, q)) return;
          var qc = q.getCenterPoint(), d = Math.hypot(qc.x - oc.x, qc.y - oc.y);
          if (d < bd) { bd = d; best = q; }
        });
        if (best) { best.__pbM = true; o.__pbM = true; pairs.push({ o: o, q: best }); }
      });
    }
    pass(function (o, q) { return o.pbUid && o.pbUid === q.pbUid && o.type === q.type; });
    pass(function (o, q) { return matchKey(o) === matchKey(q); });
    pass(function (o, q) { return isText(o) && isText(q) && o.fontFamily === q.fontFamily; });
    var m = { dur: Math.max(0.2, tr.dur || 1), pairs: [], ins: [], ghosts: [] };
    pairs.forEach(function (pr) {
      var o = pr.o, from = geomOf(pr.q), to = geomOf(o), fa = colorOf(pr.q.fill), fb = colorOf(o.fill);
      o.__pbMatched = true;
      m.pairs.push({ o: o, from: from, to: to, animated: animated.indexOf(o) > -1, text: isText(o),
        base: { left: o.left, top: o.top, scaleX: o.scaleX, scaleY: o.scaleY, angle: o.angle || 0, opacity: o.opacity == null ? 1 : o.opacity, fill: o.fill },
        fillFrom: fa && fb && pr.q.fill !== o.fill ? fa : null, fillTo: fb });
    });
    cur.forEach(function (o) { if (!o.__pbM) m.ins.push({ o: o, op: o.opacity == null ? 1 : o.opacity, animated: animated.indexOf(o) > -1 }); });
    // What only the previous page had fades out: its background first, then its other elements on top.
    var at = 0;
    if (typeof prevBg === 'string' && prevBg) {
      var r = new fabric.Rect({ left: 0, top: 0, width: PB.W(), height: PB.H(), fill: prevBg, strokeWidth: 0, originX: 'left', originY: 'top', objectCaching: false });
      sc.insertAt(r, at++); m.ghosts.push(r);
    }
    prev.forEach(function (q) {
      if (q.__pbM) return;
      q.__pbOp = q.opacity == null ? 1 : q.opacity; q.visible = false;
      if (q.pbIsBg) sc.insertAt(q, at++); else sc.add(q);
      m.ghosts.push(q);
    });
    m.ghosts.forEach(function (g) { if (g.__pbOp == null) g.__pbOp = 1; });
    return m;
  }
  function applyMatch(m, t) {
    var on = t < m.dur, e = on ? inOut(clamp(t / m.dur)) : 1;
    m.ghosts.forEach(function (g) { g.visible = on; if (on) g.opacity = g.__pbOp * (1 - e); });
    m.ins.forEach(function (x) {
      if (!x.animated) x.o.opacity = x.op * e;
      else if (on) x.o.opacity *= e;
    });
    m.pairs.forEach(function (x) {
      var o = x.o, bs = x.base;
      if (!x.animated || on) {
        o.left = bs.left; o.top = bs.top; o.scaleX = bs.scaleX; o.scaleY = bs.scaleY; o.angle = bs.angle; o.opacity = bs.opacity;
        if (o.fill !== bs.fill) { o.fill = bs.fill; o.dirty = true; }
      }
      if (!on) return;
      var f = x.from, to = x.to, sw, sh;
      if (x.text && f.fs && to.fs) sw = sh = lerp(f.fs / to.fs, 1, e);
      else { sw = lerp(f.w / Math.max(0.01, to.w), 1, e); sh = lerp(f.h / Math.max(0.01, to.h), 1, e); }
      o.scaleX = bs.scaleX * sw; o.scaleY = bs.scaleY * sh;
      o.angle = lerpAngle(f.angle, to.angle, e);
      o.opacity = lerp(f.opacity, to.opacity, e);
      if (x.fillFrom) { o.fill = mixColor(x.fillFrom, x.fillTo, e); o.dirty = true; }
      o.setPositionByOrigin(new fabric.Point(lerp(f.cx, to.cx, e), lerp(f.cy, to.cy, e)), 'center', 'center');
    });
  }

  /* A player renders one page at any point in time on its own canvas. */
  PB.makePlayer = function (i, scale, opts) {
    opts = opts || {};
    var W = PB.W(), H = PB.H(), meta = state.pageMeta[i] || {};
    var json = JSON.parse(i === state.current ? PB.snapshot() : state.pages[i]);
    if (!json.background) json.background = '#ffffff';
    if (PB.addWatermark) PB.addWatermark(json);
    return new Promise(function (resolve) {
      var el = document.createElement('canvas');
      var sc = new fabric.StaticCanvas(el, { width: Math.max(1, Math.round(W * scale)), height: Math.max(1, Math.round(H * scale)), enableRetinaScaling: false, renderOnAddRemove: false });
      var done = false;
      var finish = function () {
        if (done) return; done = true;
        sc.setZoom(scale);
        PB.fixupObjects(sc);
        var dur = meta.dur || opts.defaultDur || 5;
        var items = PB.pageAnimItems(sc, meta), tm = timing(items, dur), overlays = [];
        var player = {
          el: el, sc: sc, index: i, scale: scale, items: items, animEnd: tm.end, hasLoop: tm.loop, exitAt: tm.hold,
          duration: dur, links: PB.pageLinks(i), incoming: false, match: null,
          // Match and move plays only when the page is reached from the page before it.
          setIncoming: function (on) { player.incoming = !!on; },
          // playing: videos on the page run in real time (presenting and the timeline); otherwise they hold still.
          renderAt: function (t, playing) {
            overlays.length = 0;
            var mm = player.match && player.incoming;
            for (var k = 0; k < items.length; k++) {
              items[k].noEnter = !!(mm && items[k].o.__pbMatched);
              applyFrame(items[k], t, dur, overlays);
            }
            if (player.match) applyMatch(player.match, mm ? t : Infinity);
            if (player.syncMedia) player.syncMedia(t, !!playing);
            sc.renderAll();
            drawOverlays(sc.getContext(), overlays, scale);
          },
          dispose: function () { try { sc.dispose(); } catch (e) { /* ignore */ } }
        };
        var tr = meta.transition;
        Promise.resolve(PB.media ? PB.media.attach(player, opts.media) : null).catch(function () { /* posters stay */ })
          .then(function () { return i > 0 && tr && tr.type === 'match' ? setupMatch(player, i, tr) : null; })
          .catch(function () { player.match = null; })
          .then(function () {
            if (player.hasMedia) player.hasLoop = true; // videos keep changing, so every frame is drawn
            player.renderAt(opts.at || 0);
            resolve(player);
          });
      };
      try { sc.loadFromJSON(json, finish); } catch (e) { finish(); }
      setTimeout(finish, 15000);
    });
  };

  /* ---------- Transitions ---------- */
  var scratch = null;
  function scratchCanvas(w, hh) {
    if (!scratch) scratch = document.createElement('canvas');
    if (scratch.width !== w || scratch.height !== hh) { scratch.width = w; scratch.height = hh; }
    return scratch;
  }
  // Draw a page frame, with the transition from the previous page when there is one.
  PB.composite = function (ctx, cur, prev, trans, t, r) {
    var def = trans && TBY[trans.type];
    var tr = def && def.id !== 'none' && def.id !== 'match' && prev ? trans : null;
    var td = tr ? (tr.dur || def.dur || 0.7) : 0, p = td ? clamp(t / td) : 1, e = inOut(p);
    ctx.save();
    if (!tr || p >= 1) { ctx.drawImage(cur, r.x, r.y, r.w, r.h); ctx.restore(); return; }
    var x = r.x, y = r.y, w = r.w, hh = r.h, v = moveVec(tr.dir || def.dir), size = v[0] ? w : hh;
    ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
    switch (tr.type) {
      case 'dissolve': ctx.drawImage(prev, x, y, w, hh); ctx.globalAlpha = e; ctx.drawImage(cur, x, y, w, hh); break;
      case 'slide':
        ctx.drawImage(prev, x, y, w, hh);
        ctx.drawImage(cur, x - v[0] * w * (1 - e), y - v[1] * hh * (1 - e), w, hh); break;
      case 'push':
        ctx.drawImage(prev, x + v[0] * w * e, y + v[1] * hh * e, w, hh);
        ctx.drawImage(cur, x - v[0] * w * (1 - e), y - v[1] * hh * (1 - e), w, hh); break;
      case 'stack': {
        var s = 1 - 0.1 * e;
        ctx.drawImage(prev, x + w * (1 - s) / 2, y + hh * (1 - s) / 2, w * s, hh * s);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.45 * e).toFixed(3) + ')'; ctx.fillRect(x, y, w, hh);
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = Math.max(4, size * 0.04);
        ctx.drawImage(cur, x - v[0] * w * (1 - e), y - v[1] * hh * (1 - e), w, hh); ctx.restore();
        break;
      }
      case 'wipe': {
        // A soft edge sweeps across in the chosen direction.
        var sc2 = scratchCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(hh))), sx = sc2.getContext('2d');
        var feather = size * 0.18, pos = -feather + (size + feather * 2) * e;
        sx.save(); sx.globalCompositeOperation = 'copy'; sx.drawImage(cur, 0, 0, sc2.width, sc2.height); sx.restore();
        var g;
        if (v[0] > 0) g = sx.createLinearGradient(pos - feather, 0, pos, 0);
        else if (v[0] < 0) g = sx.createLinearGradient(w - pos + feather, 0, w - pos, 0);
        else if (v[1] > 0) g = sx.createLinearGradient(0, pos - feather, 0, pos);
        else g = sx.createLinearGradient(0, hh - pos + feather, 0, hh - pos);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        sx.save(); sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = g; sx.fillRect(0, 0, sc2.width, sc2.height); sx.restore();
        ctx.drawImage(prev, x, y, w, hh); ctx.drawImage(sc2, x, y, w, hh);
        break;
      }
      case 'colorwipe': {
        var col = tr.color || PB.ACCENT, q;
        ctx.fillStyle = col;
        if (p < 0.5) {
          ctx.drawImage(prev, x, y, w, hh); q = inOut(p * 2) * size;
          if (v[0] > 0) ctx.fillRect(x, y, q, hh); else if (v[0] < 0) ctx.fillRect(x + w - q, y, q, hh);
          else if (v[1] > 0) ctx.fillRect(x, y, w, q); else ctx.fillRect(x, y + hh - q, w, q);
        } else {
          ctx.drawImage(cur, x, y, w, hh); q = inOut((p - 0.5) * 2) * size;
          if (v[0] > 0) ctx.fillRect(x + q, y, w - q, hh); else if (v[0] < 0) ctx.fillRect(x, y, w - q, hh);
          else if (v[1] > 0) ctx.fillRect(x, y + q, w, hh - q); else ctx.fillRect(x, y, w, hh - q);
        }
        break;
      }
      case 'circle':
        ctx.drawImage(prev, x, y, w, hh); ctx.beginPath(); ctx.arc(x + w / 2, y + hh / 2, Math.max(0.1, Math.sqrt(w * w + hh * hh) / 2 * e), 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(cur, x, y, w, hh); break;
      case 'flow':
        ctx.drawImage(prev, x + v[0] * w * 0.35 * e, y + v[1] * hh * 0.35 * e, w, hh);
        ctx.globalAlpha = e; ctx.drawImage(cur, x - v[0] * w * 0.35 * (1 - e), y - v[1] * hh * 0.35 * (1 - e), w, hh); break;
      case 'chop': {
        // The old page splits along a diagonal and the halves slide apart.
        ctx.drawImage(cur, x, y, w, hh);
        var dx = w * 0.75 * e, dy = hh * 0.75 * e;
        ctx.save(); ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + w - dx, y - dy); ctx.lineTo(x - dx, y + hh - dy); ctx.closePath(); ctx.clip();
        ctx.drawImage(prev, x - dx, y - dy, w, hh); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.moveTo(x + w + dx, y + dy); ctx.lineTo(x + w + dx, y + hh + dy); ctx.lineTo(x + dx, y + hh + dy); ctx.closePath(); ctx.clip();
        ctx.drawImage(prev, x + dx, y + dy, w, hh); ctx.restore();
        break;
      }
      case 'zoom': {
        ctx.drawImage(prev, x, y, w, hh); ctx.globalAlpha = e; var zs = 0.8 + 0.2 * e;
        ctx.drawImage(cur, x + w * (1 - zs) / 2, y + hh * (1 - zs) / 2, w * zs, hh * zs); break;
      }
      case 'dip':
        ctx.drawImage(p < 0.5 ? prev : cur, x, y, w, hh);
        ctx.fillStyle = 'rgba(0,0,0,' + (p < 0.5 ? p * 2 : (1 - p) * 2).toFixed(3) + ')'; ctx.fillRect(x, y, w, hh); break;
      default: ctx.drawImage(cur, x, y, w, hh);
    }
    ctx.restore();
  };
  PB.copyCanvas = function (src) {
    var c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0); return c;
  };

  /* ---------- Preview on the page ---------- */
  var preview = null;
  PB.previewAnimation = function (onlyObjects, opts) {
    opts = opts || {};
    PB.stopPreview();
    if (PB.cropping) return;
    var items = PB.pageAnimItems(canvas, state.pageMeta[state.current]);
    if (onlyObjects) items = items.filter(function (it) { return onlyObjects.indexOf(it.o) > -1; });
    if (!items.length) return;
    var sel = PB.active(), single = sel && sel.type !== 'activeSelection' ? sel : null;
    items.forEach(function (it) { it.b = baseOf(it.o); });
    preview = { items: items, sel: single, raf: 0 };
    PB.previewing = true;
    canvas.discardActiveObject();
    // An element preview shows its exit soon after its entrance instead of waiting for the end of the page.
    var real = PB.pageDur(state.current), pd = real;
    var exits = items.filter(function (it) { return it.a && it.a.mode && it.a.mode !== 'enter' && !(BY_ID[it.a.type] || {}).span; });
    if (onlyObjects && exits.length && !items.some(function (it) { return it.o.pbTime; })) {
      var enterEnd = 0, exitLen = 0;
      items.forEach(function (it) {
        var a = it.a; if (!a) return;
        var dd = a.dur || (BY_ID[a.type] || {}).dur || 0.8;
        if (a.mode !== 'exit') enterEnd = Math.max(enterEnd, (a.delay || 0) + dd);
        if (a.mode && a.mode !== 'enter') exitLen = Math.max(exitLen, dd);
      });
      pd = Math.min(real, enterEnd + 0.7 + exitLen);
    }
    var tm = timing(items, pd), end = exits.length ? pd : Math.max(tm.end, tm.loop ? 3 : 0);
    if (opts.length) end = opts.length;
    end += 0.25;
    var t0 = performance.now(), overlays = [];
    (function step() {
      if (!preview) return;
      var t = (performance.now() - t0) / 1000;
      overlays.length = 0;
      items.forEach(function (it) { applyFrame(it, Math.min(t, pd), pd, overlays); });
      canvas.renderAll();
      drawOverlays(canvas.getContext(), overlays, state.zoom * canvas.getRetinaScaling());
      if (t < end) preview.raf = requestAnimationFrame(step); else PB.stopPreview();
    })();
  };
  // Saving during a preview stores the elements as they really are, not mid-animation.
  PB.previewBase = function () { if (preview) preview.items.forEach(function (it) { reset(it.o, it.b); }); };
  PB.stopPreview = function () {
    if (!preview) return;
    var pv = preview; preview = null;
    cancelAnimationFrame(pv.raf);
    pv.items.forEach(function (it) { reset(it.o, it.b); it.o.setCoords(); });
    PB.previewing = false;
    if (pv.sel && canvas.getObjects().indexOf(pv.sel) > -1) canvas.setActiveObject(pv.sel);
    canvas.requestRenderAll();
  };
  canvas.on('mouse:down', function () { if (preview) PB.stopPreview(); });
  // Picking another element (from the layers list, the keyboard...) ends the preview and keeps the new pick.
  function picked() { if (preview) { preview.sel = null; PB.stopPreview(); } }
  canvas.on('selection:created', picked);
  canvas.on('selection:updated', picked);
})();
