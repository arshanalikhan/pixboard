/* Pixboard photo engine: adjustments, filters, colour edits, effects, masks, background removal, brushes
 * and photo shadows. Edits live as plain properties on fabric.Image objects (the original image is never
 * changed) and are rendered in one GPU pass with WebGL, with a slower canvas fallback.
 */
(function () {
  'use strict';
  var PB = window.PB, canvas = PB.canvas, state = PB.state, isImage = PB.isImage;
  var P = PB.photo = {};

  /* ---------- Edit model ---------- */
  var ADJ = ['temperature', 'tint', 'brightness', 'contrast', 'highlights', 'shadows', 'whites', 'blacks',
    'vibrance', 'saturation', 'sharpness', 'clarity', 'vignette', 'hue'];
  P.ADJ = ADJ;
  P.PROPS = ['pbAdjust', 'pbAuto', 'pbFilter', 'pbColorEdit', 'pbRegions', 'pbFx', 'pbMask', 'pbSubject', 'pbArea', 'pbStraighten', 'pbInvert'];
  // The Fabric filters older designs used are only applied when a design has no Pixboard edits.
  fabric.filterBackend = new fabric.Canvas2dFilterBackend();

  var FILTERS = P.FILTERS = [
    { id: 'none', name: 'None', p: {} },
    { id: 'natural', name: 'Natural', p: { vibrance: 18, clarity: 12, contrast: 6 } },
    { id: 'vivid', name: 'Vivid', p: { vibrance: 35, saturation: 15, contrast: 15 } },
    { id: 'warm', name: 'Warm', p: { temperature: 35, vibrance: 10 } },
    { id: 'cool', name: 'Cool', p: { temperature: -35, tint: -5 } },
    { id: 'golden', name: 'Golden', p: { temperature: 28, tint: 8, brightness: 8, highlights: -10 }, x: { split: ['#ffcf7a', '#3a2a1a', 0.25] } },
    { id: 'bright', name: 'Bright', p: { brightness: 20, whites: 15, shadows: 20, vibrance: 10 } },
    { id: 'fade', name: 'Fade', p: { contrast: -20, saturation: -20 }, x: { fade: 0.6 } },
    { id: 'matte', name: 'Matte', p: { contrast: -10, highlights: -15 }, x: { fade: 0.9 } },
    { id: 'soft', name: 'Soft', p: { contrast: -15, clarity: -30, brightness: 6 } },
    { id: 'dramatic', name: 'Dramatic', p: { contrast: 35, clarity: 35, saturation: -15, vignette: 45, highlights: -20, shadows: -10 } },
    { id: 'cinema', name: 'Cinema', p: { contrast: 20, saturation: -10 }, x: { split: ['#ffb066', '#1f6f8b', 0.45] } },
    { id: 'teal', name: 'Teal and orange', p: { contrast: 12, vibrance: 15 }, x: { split: ['#ff9f43', '#0e7c86', 0.6] } },
    { id: 'sunset', name: 'Sunset', p: { temperature: 30, tint: 18, highlights: -10 }, x: { split: ['#ff8a5c', '#5b2a86', 0.35] } },
    { id: 'frost', name: 'Frost', p: { temperature: -30, saturation: -25, brightness: 8 }, x: { fade: 0.3 } },
    { id: 'lush', name: 'Lush', p: { vibrance: 40, tint: -10, clarity: 10 } },
    { id: 'film', name: 'Film', p: { contrast: -6, temperature: 8 }, x: { fade: 0.45, grain: 0.25 } },
    { id: 'vintage', name: 'Vintage', p: { contrast: -10, vignette: 35 }, x: { sepia: 0.6, fade: 0.3 } },
    { id: 'retro', name: 'Retro', p: { tint: 10, temperature: 15, saturation: 20, contrast: -5 }, x: { fade: 0.35, split: ['#ffd27a', '#2b5f75', 0.3] } },
    { id: 'sepia', name: 'Sepia', p: {}, x: { sepia: 1 } },
    { id: 'mono', name: 'Mono', p: { saturation: -100 } },
    { id: 'noir', name: 'Noir', p: { saturation: -100, contrast: 40, blacks: -25, clarity: 20 } },
    { id: 'pop', name: 'Pop', p: { saturation: 45, contrast: 25, clarity: 15 } }
  ];
  var EFFECTS = P.EFFECTS = [
    { id: 'duotone', name: 'Duotone', def: { k: 100, a: '#1b1f3b', b: '#f6c453' } },
    { id: 'focus', name: 'Auto focus', def: { k: 50 }, subject: true },
    { id: 'blur', name: 'Blur', def: { k: 30 } },
    { id: 'pixelate', name: 'Pixelate', def: { k: 30 } },
    { id: 'grain', name: 'Grain', def: { k: 35 } },
    { id: 'screen', name: 'Screen', def: { k: 100, size: 30 } },
    { id: 'glitch', name: 'Glitch', def: { k: 50 } },
    { id: 'poster', name: 'Poster', def: { k: 100, levels: 4 } }
  ];
  P.DUOTONES = [['#1b1f3b', '#f6c453'], ['#0f3d3e', '#e2f5c8'], ['#2b0f4a', '#ff6f91'], ['#06283d', '#47b5ff'], ['#3d0000', '#ff9a3c'],
    ['#000000', '#ffffff'], ['#16213e', '#e94560'], ['#2d3436', '#74b9ff'], ['#3a1c71', '#ffaf7b'], ['#004d40', '#ffd54f'], ['#1a1a2e', '#16c79a'], ['#402218', '#f2d0a4']];

  function anyOn(o) { if (!o) return false; for (var k in o) if (o[k]) return true; return false; }
  function fxOn(fx) {
    if (!fx) return false;
    for (var k in fx) if (fx[k] && (fx[k].k || 0) > 0) return true;
    return false;
  }
  P.fxOn = fxOn;
  P.uses = function (o) {
    if (!o) return false;
    if (anyOn(o.pbAdjust) || anyOn(o.pbAuto) || o.pbInvert || o.pbMask || o.pbStraighten || o._pbView) return true;
    if (o.pbFilter && o.pbFilter.id && o.pbFilter.id !== 'none' && o.pbFilter.k !== 0) return true;
    if (o.pbColorEdit && o.pbColorEdit.some(function (c) { return c && (c.h || c.s || c.l); })) return true;
    if (o.pbRegions && (anyOn(o.pbRegions.fg) || anyOn(o.pbRegions.bg) || anyOn(o.pbRegions.area))) return true;
    return fxOn(o.pbFx);
  };
  /* Older saves stored a few effects inside the adjustment list. */
  function legacyFx(img) {
    var a = img.pbAdjust || {}, fx = Object.assign({}, img.pbFx || {});
    if (a.blur && !fx.blur) fx.blur = { k: a.blur };
    if (a.noise && !fx.grain) fx.grain = { k: a.noise };
    if (a.pixelate && !fx.pixelate) fx.pixelate = { k: a.pixelate };
    return fx;
  }
  function vals(a) {
    a = a || {};
    var o = {};
    ADJ.forEach(function (k) { o[k] = +a[k] || 0; });
    if (!o.sharpness && a.sharpen) o.sharpness = +a.sharpen || 0;
    return o;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(hex) {
    var c = new fabric.Color(hex || '#000').getSource();
    return [c[0] / 255, c[1] / 255, c[2] / 255];
  }
  function rgbHsl(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d > 1e-5) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  P.rgbHsl = rgbHsl;

  /* Everything the renderer needs, in -1..1 units. */
  P.params = function (img) {
    var base = vals(img.pbAdjust), f = img.pbFilter, pre = null, x = {};
    if (img.pbAuto) { var au = vals(img.pbAuto); ADJ.forEach(function (k) { base[k] = clamp(base[k] + au[k], -100, 100); }); }
    if (f && f.id && f.id !== 'none') {
      pre = FILTERS.filter(function (q) { return q.id === f.id; })[0];
      var k = (f.k == null ? 100 : f.k) / 100;
      if (pre) {
        Object.keys(pre.p).forEach(function (key) { base[key] = clamp(base[key] + pre.p[key] * k, -100, 100); });
        x = pre.x || {};
        x = { sepia: (x.sepia || 0) * k, fade: (x.fade || 0) * k, grain: (x.grain || 0) * k, split: x.split ? [x.split[0], x.split[1], x.split[2] * k] : null };
      }
    }
    var regions = img.pbRegions || {};
    var fx = legacyFx(img);
    return {
      all: base, fg: anyOn(regions.fg) ? vals(regions.fg) : null, bg: anyOn(regions.bg) ? vals(regions.bg) : null,
      area: anyOn(regions.area) ? vals(regions.area) : null,
      ce: (img.pbColorEdit || []).filter(function (c) { return c && c.c && (c.h || c.s || c.l); }).slice(0, 6),
      pre: x, fx: fx, invert: !!img.pbInvert, straighten: +img.pbStraighten || 0
    };
  };

  /* ---------- Masks ---------- */
  // Masks are grayscale images (white = keep or selected) stored as data URLs and decoded once.
  var maskCache = {};
  function maskEl(url, onReady) {
    if (!url || typeof url !== 'string') return null;
    var m = maskCache[url];
    if (m) { if (m.ok) return m.el; if (onReady) m.wait.push(onReady); return null; }
    m = maskCache[url] = { el: new Image(), ok: false, wait: onReady ? [onReady] : [] };
    m.el.onload = function () { m.ok = true; var w = m.wait; m.wait = []; w.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); };
    m.el.onerror = function () { m.ok = false; m.err = true; var w = m.wait; m.wait = []; w.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } }); };
    m.el.src = url;
    return null;
  }
  function maskUrls(img) {
    return { alpha: img.pbMask === 'subject' ? img.pbSubject : img.pbMask, subj: img.pbSubject, area: img.pbArea };
  }
  function liveOr(img, key, url, again) {
    if (img._pbLive && img._pbLive[key]) return img._pbLive[key];
    return maskEl(url, again);
  }
  P.loadMasks = function (img) {
    var urls = maskUrls(img), list = [];
    Object.keys(urls).forEach(function (k) {
      var u = urls[k]; if (!u || typeof u !== 'string') return;
      list.push(new Promise(function (resolve) { if (maskEl(u, resolve)) resolve(); }));
    });
    return Promise.all(list);
  };

  /* ---------- WebGL renderer ---------- */
  var VS = 'attribute vec2 a_pos; varying vec2 v_uv; uniform float u_flip;' +
    'void main(){ v_uv = vec2(a_pos.x, u_flip > 0.5 ? 1.0 - a_pos.y : a_pos.y); gl_Position = vec4(a_pos * 2.0 - 1.0, 0.0, 1.0); }';
  var FS_COPY = 'precision mediump float; varying vec2 v_uv; uniform sampler2D u_t; void main(){ gl_FragColor = texture2D(u_t, v_uv); }';
  var FS_BLUR = 'precision mediump float; varying vec2 v_uv; uniform sampler2D u_t; uniform vec2 u_d; uniform float u_w[7];' +
    'void main(){ vec4 s = texture2D(u_t, v_uv) * u_w[0];' +
    ' for (int i = 1; i < 7; i++) { vec2 o = u_d * float(i); s += (texture2D(u_t, v_uv + o) + texture2D(u_t, v_uv - o)) * u_w[i]; }' +
    ' gl_FragColor = s; }';
  var FS_MAIN = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'varying vec2 v_uv;',
    'uniform sampler2D u_src, u_alpha, u_subj, u_area, u_blurS, u_blurL, u_blurE;',
    'uniform vec2 u_srcSize; uniform vec2 u_rot; uniform float u_cover;',
    'uniform vec4 u_has; uniform vec4 u_p[16]; uniform vec4 u_reg;',
    'uniform vec4 u_ceA[6]; uniform vec4 u_ceB[6]; uniform float u_ceN;',
    'uniform vec4 u_pre; uniform vec3 u_splitHi; uniform vec3 u_splitLo;',
    'uniform vec4 u_fx1; uniform vec3 u_duoA; uniform vec3 u_duoB; uniform vec4 u_fx2; uniform vec4 u_fx3; uniform vec3 u_view;',
    'float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'vec3 rgb2hsl(vec3 c){ float mx = max(c.r, max(c.g, c.b)); float mn = min(c.r, min(c.g, c.b)); float l = (mx + mn) * 0.5; float d = mx - mn; float h = 0.0; float s = 0.0;',
    ' if (d > 0.00001) { s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);',
    '  if (mx == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0); else if (mx == c.g) h = (c.b - c.r) / d + 2.0; else h = (c.r - c.g) / d + 4.0; h /= 6.0; }',
    ' return vec3(h, s, l); }',
    'float h2r(float p, float q, float t){ t = fract(t); if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t; if (t < 0.5) return q; if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0; return p; }',
    'vec3 hsl2rgb(vec3 h){ if (h.y < 0.00001) return vec3(h.z); float q = h.z < 0.5 ? h.z * (1.0 + h.y) : h.z + h.y - h.z * h.y; float p = 2.0 * h.z - q;',
    ' return vec3(h2r(p, q, h.x + 1.0 / 3.0), h2r(p, q, h.x), h2r(p, q, h.x - 1.0 / 3.0)); }',
    'float bump(float x, float c, float w){ float t = (x - c) / w; return exp(-t * t); }',
    'float tone(float x, vec4 a, vec4 b){',
    ' x = clamp(x, 0.0, 1.0);',
    ' x = pow(x, exp2(-a.z * 0.9));',
    ' float ce = exp(a.w * 0.95);',
    ' x = x < 0.5 ? 0.5 * pow(2.0 * x, ce) : 1.0 - 0.5 * pow(2.0 * (1.0 - x), ce);',
    ' x += b.y * 0.2 * bump(x, 0.22, 0.2);',
    ' x += b.x * 0.2 * bump(x, 0.78, 0.2);',
    ' x += b.w * 0.16 * (1.0 - smoothstep(0.0, 0.4, x));',
    ' x += b.z * 0.16 * smoothstep(0.6, 1.0, x);',
    ' return x; }',
    'vec3 adjust(vec3 c, vec3 dS, float dL, vec4 a, vec4 b, vec4 v, vec4 e){',
    ' if (a.x != 0.0 || a.y != 0.0) { vec3 g = vec3(1.0 + 0.22 * a.x + 0.06 * a.y, 1.0 + 0.02 * a.x - 0.12 * a.y, 1.0 - 0.22 * a.x + 0.06 * a.y);',
    '  float l0 = luma(c); vec3 c2 = c * g; float l1 = luma(c2); c = c2 * mix(1.0, (l0 + 0.001) / (l1 + 0.001), 0.75); }',
    ' if (v.z != 0.0) c += dS * v.z * (v.z > 0.0 ? 1.8 : 0.9);',
    ' if (v.w != 0.0) { float L = clamp(luma(c), 0.0, 1.0); float w = 1.0 - pow(abs(2.0 * L - 1.0), 2.0); c += vec3(dL * v.w * 1.2 * w); }',
    ' c = vec3(tone(c.r, a, b), tone(c.g, a, b), tone(c.b, a, b));',
    ' if (v.x != 0.0) { float mx = max(c.r, max(c.g, c.b)); float mn = min(c.r, min(c.g, c.b)); float s = mx - mn; float amt = v.x > 0.0 ? v.x * (1.0 - s) * 1.1 : v.x; c = mix(vec3(luma(c)), c, 1.0 + amt); }',
    ' if (v.y != 0.0) c = mix(vec3(luma(c)), c, 1.0 + v.y);',
    ' if (e.y != 0.0) { vec3 hs = rgb2hsl(clamp(c, 0.0, 1.0)); hs.x = fract(hs.x + e.y * 0.5); c = hsl2rgb(hs); }',
    ' if (e.x != 0.0) { vec2 d = (v_uv - 0.5) * 2.0; float r = length(d) * 0.7071; float f = smoothstep(0.3, 1.0, r); f *= f;',
    '  c = e.x > 0.0 ? c * (1.0 - e.x * 0.9 * f) : mix(c, vec3(1.0), -e.x * 0.85 * f); }',
    ' return c; }',
    'void main(){',
    ' vec2 p = (v_uv - 0.5) * u_srcSize;',
    ' p = vec2(u_rot.x * p.x - u_rot.y * p.y, u_rot.y * p.x + u_rot.x * p.y) / u_cover;',
    ' vec2 uv = p / u_srcSize + 0.5;',
    ' vec2 uq = uv;',
    ' if (u_fx1.w > 1.0) { vec2 bl = vec2(u_fx1.w) / u_srcSize; uq = (floor(uv / bl) + 0.5) * bl; }',
    ' vec4 s = texture2D(u_src, uq);',
    ' if (u_fx2.w > 0.0) { float k = u_fx2.w; float n = hash(vec2(floor(uq.y * 28.0), 7.0)); float dx = n > 0.72 ? (n - 0.72) * 3.5 * k * 0.08 : 0.0;',
    '  vec2 o = vec2(k * 0.012, 0.0); vec2 q = uq + vec2(dx, 0.0); s = texture2D(u_src, q); s.r = texture2D(u_src, q + o).r; s.b = texture2D(u_src, q - o).b; }',
    ' vec3 src = s.rgb; vec3 c = src;',
    ' float m = u_has.y > 0.5 ? texture2D(u_subj, uv).r : 1.0;',
    ' if (u_fx1.z > 0.0 || u_fx1.y > 0.0) { vec3 bE = texture2D(u_blurE, uq).rgb;',
    '  if (u_fx1.z > 0.0) c = bE;',
    '  if (u_fx1.y > 0.0 && u_has.y > 0.5) c = mix(bE, c, smoothstep(0.15, 0.85, m)); }',
    ' vec3 dS = src - texture2D(u_blurS, uq).rgb;',
    ' float dL = luma(src) - luma(texture2D(u_blurL, uq).rgb);',
    ' c = adjust(c, dS, dL, u_p[0], u_p[1], u_p[2], u_p[3]);',
    ' for (int i = 0; i < 6; i++) { if (float(i) >= u_ceN) break;',
    '  vec4 A = u_ceA[i]; vec4 B = u_ceB[i]; vec3 hs = rgb2hsl(clamp(c, 0.0, 1.0)); float w;',
    '  if (A.y > 0.12) { float hd = abs(fract(hs.x - A.x + 0.5) - 0.5); w = (1.0 - smoothstep(0.035, 0.11, hd)) * smoothstep(0.04, 0.16, hs.y); }',
    '  else { float ld = abs(hs.z - A.z); w = (1.0 - smoothstep(0.08, 0.25, ld)) * (1.0 - smoothstep(0.12, 0.35, hs.y)); }',
    '  if (w > 0.0) { hs.x = fract(hs.x + B.x * 0.16 * w); hs.y = clamp(hs.y * (1.0 + B.y * w), 0.0, 1.0);',
    '   hs.z = clamp(hs.z + B.z * 0.48 * w * (B.z > 0.0 ? 1.0 - hs.z : hs.z), 0.0, 1.0); c = hsl2rgb(hs); } }',
    ' if (u_pre.x > 0.0) { vec3 sp = vec3(dot(c, vec3(0.393, 0.769, 0.189)), dot(c, vec3(0.349, 0.686, 0.168)), dot(c, vec3(0.272, 0.534, 0.131))); c = mix(c, sp, u_pre.x); }',
    ' if (u_pre.z > 0.0) { float L = clamp(luma(c), 0.0, 1.0); c += ((u_splitHi - 0.5) * L + (u_splitLo - 0.5) * (1.0 - L)) * u_pre.z * 0.5; }',
    ' if (u_pre.y > 0.0) c = c * (1.0 - u_pre.y * 0.18) + u_pre.y * 0.1;',
    ' if (u_reg.x > 0.5) c = mix(c, adjust(c, dS, dL, u_p[4], u_p[5], u_p[6], u_p[7]), m);',
    ' if (u_reg.y > 0.5) c = mix(c, adjust(c, dS, dL, u_p[8], u_p[9], u_p[10], u_p[11]), 1.0 - m);',
    ' float ma = u_has.z > 0.5 ? texture2D(u_area, uv).r : 0.0;',
    ' if (u_reg.z > 0.5) c = mix(c, adjust(c, dS, dL, u_p[12], u_p[13], u_p[14], u_p[15]), ma);',
    ' if (u_fx3.z > 0.5) c = 1.0 - c;',
    ' c = clamp(c, 0.0, 1.0);',
    ' if (u_fx1.x > 0.0) { float L = luma(c); vec3 d = mix(u_duoA, u_duoB, smoothstep(0.02, 0.98, L)); c = mix(c, d, u_fx1.x); }',
    ' if (u_fx3.x > 0.0) { float n = u_fx3.y; vec3 q = clamp(floor(c * (n - 0.001)) / (n - 1.0), 0.0, 1.0); c = mix(c, q, u_fx3.x); }',
    ' if (u_fx2.y > 0.0) { vec2 px = uv * u_srcSize / u_fx2.z; vec2 q = vec2(0.7071 * (px.x - px.y), 0.7071 * (px.x + px.y));',
    '  float d = length(fract(q) - 0.5); float r = sqrt(clamp(1.0 - luma(c), 0.0, 1.0)) * 0.64;',
    '  float ink = 1.0 - smoothstep(r - 0.07, r + 0.07, d); c = mix(c, mix(vec3(0.97, 0.96, 0.93), vec3(0.09, 0.09, 0.11), ink), u_fx2.y); }',
    ' if (u_fx2.x > 0.0) { float n = hash(floor(uv * u_srcSize) + 3.7) - 0.5; c += n * u_fx2.x * 0.3; }',
    ' if (u_fx2.w > 0.0) { float sl = mod(floor(uv.y * u_srcSize.y / 2.0), 2.0); c *= 1.0 - sl * 0.07 * u_fx2.w; }',
    ' float alpha = s.a;',
    ' if (u_has.x > 0.5) { float am = texture2D(u_alpha, uv).r; alpha *= (u_has.w > 0.5 ? max(am, 0.28) : am); }',
    ' if (u_fx3.w > 0.5) c = mix(c, u_view, ma * 0.5);',
    ' gl_FragColor = vec4(clamp(c, 0.0, 1.0), alpha);',
    '}'
  ].join('\n');

  var G = null, glFailed = false;
  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, fs) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a_pos'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program: ' + gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i), name = info.name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }
  function glSetup() {
    if (G) return G;
    if (glFailed) return null;
    try {
      var c = document.createElement('canvas');
      var opts = { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
      var gl = c.getContext('webgl', opts) || c.getContext('experimental-webgl', opts);
      if (!gl || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 8) { glFailed = true; return null; }
      var g = { canvas: c, gl: gl, maxTex: Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 4096), tex: [], blurs: [] };
      g.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      g.main = program(gl, FS_MAIN); g.blur = program(gl, FS_BLUR); g.copy = program(gl, FS_COPY);
      g.white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.white);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      texParams(gl);
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G = null; });
      G = g;
      return g;
    } catch (e) { console.warn('Photo editing falls back to the slower renderer:', e); glFailed = true; return null; }
  }
  function texParams(gl) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function elSize(el) { return [el.naturalWidth || el.videoWidth || el.width, el.naturalHeight || el.videoHeight || el.height]; }
  // Cached textures for source images and masks (a few at a time).
  function texFor(g, el, maxSide) {
    var gl = g.gl, ver = el._pbVer || 0;
    var sz = elSize(el), s = Math.min(1, maxSide / Math.max(sz[0], sz[1])), w = Math.max(1, Math.round(sz[0] * s)), h = Math.max(1, Math.round(sz[1] * s));
    var srcEl = el;
    var scaled = function () { if (w !== sz[0] || h !== sz[1]) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(el, 0, 0, w, h); srcEl = c; } };
    for (var i = 0; i < g.tex.length; i++) {
      var t = g.tex[i];
      if (t.el !== el || t.max !== maxSide) continue;
      if (t.ver === ver) { t.used = Date.now(); return t; }
      // A new video frame: upload it into the same texture and drop the blurs made from the old one.
      scaled();
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcEl);
      t.ver = ver; t.w = w; t.h = h; t.used = Date.now();
      g.blurs = g.blurs.filter(function (b) { if (b.src === t.id) { freeTarget(gl, b.t); return false; } return true; });
      return t;
    }
    scaled();
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcEl);
    texParams(gl);
    var entry = { el: el, ver: ver, max: maxSide, tex: tex, w: w, h: h, used: Date.now(), id: ++texId };
    g.tex.push(entry);
    // Keep a few textures around (about 160 MB of pixels at most).
    var px = function () { return g.tex.reduce(function (a, t) { return a + t.w * t.h; }, 0); };
    while (g.tex.length > 1 && (g.tex.length > 10 || px() > 40e6)) {
      g.tex.sort(function (a, b) { return a.used - b.used; });
      var old = g.tex[0] === entry ? g.tex.splice(1, 1)[0] : g.tex.shift(); gl.deleteTexture(old.tex);
      g.blurs = g.blurs.filter(function (b) { if (b.src === old.id) { freeTarget(gl, b.t); return false; } return true; });
    }
    return entry;
  }
  var texId = 0;
  function target(gl, w, h) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); texParams(gl);
    var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { tex: t, fb: fb, w: w, h: h };
  }
  function freeTarget(gl, t) { if (!t) return; gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
  function drawQuad(g, prog, fb, w, h, flip) {
    var gl = g.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h);
    gl.useProgram(prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (prog.u.u_flip) gl.uniform1f(prog.u.u_flip, flip ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function gaussW(s) {
    var w = [], sum = 0;
    for (var i = 0; i < 7; i++) { var v = Math.exp(-(i * i) / (2 * s * s)); w.push(v); sum += i ? 2 * v : v; }
    return w.map(function (v) { return v / sum; });
  }
  // Blurred copy of a source texture; large radii are blurred on a smaller copy.
  function blurOf(g, src, sigma) {
    var gl = g.gl;
    if (sigma < 0.4) return null;
    var key = src.id + ':' + Math.round(sigma * 4);
    for (var i = 0; i < g.blurs.length; i++) if (g.blurs[i].key === key) { g.blurs[i].used = Date.now(); return g.blurs[i].t; }
    var cur = src.tex, w = src.w, h = src.h, s = sigma, temps = [];
    while (s > 3 && w > 8 && h > 8) {
      var nw = Math.max(1, Math.round(w / 2)), nh = Math.max(1, Math.round(h / 2)), t = target(gl, nw, nh);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur);
      gl.useProgram(g.copy.p); gl.uniform1i(g.copy.u.u_t, 0);
      drawQuad(g, g.copy, t.fb, nw, nh, false);
      temps.push(t); cur = t.tex; w = nw; h = nh; s /= 2;
    }
    var a = target(gl, w, h), b = target(gl, w, h), wts = gaussW(Math.max(0.5, s));
    gl.useProgram(g.blur.p); gl.uniform1i(g.blur.u.u_t, 0); gl.uniform1fv(g.blur.u.u_w, wts);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur);
    gl.uniform2f(g.blur.u.u_d, 1 / w, 0); drawQuad(g, g.blur, a.fb, w, h, false);
    gl.useProgram(g.blur.p); gl.bindTexture(gl.TEXTURE_2D, a.tex);
    gl.uniform2f(g.blur.u.u_d, 0, 1 / h); drawQuad(g, g.blur, b.fb, w, h, false);
    temps.push(a); temps.forEach(function (t2) { freeTarget(gl, t2); });
    g.blurs.push({ key: key, src: src.id, t: b, used: Date.now() });
    if (g.blurs.length > 8) { g.blurs.sort(function (x, y) { return x.used - y.used; }); freeTarget(gl, g.blurs.shift().t); }
    return b;
  }
  function packRegion(v, arr, o) {
    var d = function (k) { return (v ? v[k] : 0) / 100; };
    var list = [d('temperature'), d('tint'), d('brightness'), d('contrast'), d('highlights'), d('shadows'), d('whites'), d('blacks'),
      d('vibrance'), d('saturation'), d('sharpness'), d('clarity'), d('vignette'), d('hue'), 0, 0];
    for (var i = 0; i < 16; i++) arr[o + i] = list[i];
  }
  function coverScale(w, h, deg) {
    var a = Math.abs(deg) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return Math.max((w * c + h * s) / w, (w * s + h * c) / h);
  }
  P.coverScale = coverScale;
  function sigmaFor(prm, w, h) {
    var big = Math.max(w, h), fx = prm.fx, regs = [prm.all, prm.fg, prm.bg, prm.area].filter(Boolean);
    var need = function (k) { return regs.some(function (r) { return r[k]; }); };
    var blurK = fx.blur && fx.blur.k ? fx.blur.k / 100 : 0, focusK = fx.focus && fx.focus.k ? fx.focus.k / 100 : 0;
    return {
      s: need('sharpness') ? Math.max(0.8, big / 1500) : 0,
      l: need('clarity') ? big * 0.018 : 0,
      e: Math.max(blurK * big * 0.03, focusK * big * 0.022),
      blurK: blurK, focusK: focusK
    };
  }
  function glRender(src, out, prm, masks, view) {
    var g = glSetup(); if (!g) return false;
    var gl = g.gl, ow = out.width, oh = out.height, se;
    try { se = texFor(g, src, g.maxTex); } catch (e) { if (e && e.name === 'SecurityError') throw e; console.warn(e); return false; }
    var sg = sigmaFor(prm, se.w, se.h);
    var bS = sg.s ? blurOf(g, se, sg.s) : null, bL = sg.l ? blurOf(g, se, sg.l) : null, bE = sg.e > 0.4 ? blurOf(g, se, sg.e) : null;
    var mt = {};
    ['alpha', 'subj', 'area'].forEach(function (k) { if (masks[k]) mt[k] = texFor(g, masks[k], 2048); });
    if (g.canvas.width !== ow || g.canvas.height !== oh) { g.canvas.width = ow; g.canvas.height = oh; }
    var m = g.main, u = m.u;
    gl.useProgram(m.p);
    var units = [['u_src', se.tex], ['u_alpha', mt.alpha ? mt.alpha.tex : g.white], ['u_subj', mt.subj ? mt.subj.tex : g.white],
      ['u_area', mt.area ? mt.area.tex : g.white], ['u_blurS', bS ? bS.tex : se.tex], ['u_blurL', bL ? bL.tex : se.tex], ['u_blurE', bE ? bE.tex : se.tex]];
    units.forEach(function (x, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x[1]); gl.uniform1i(u[x[0]], i); });
    gl.uniform2f(u.u_srcSize, se.w, se.h);
    var ang = -(prm.straighten || 0) * Math.PI / 180;
    gl.uniform2f(u.u_rot, Math.cos(ang), Math.sin(ang));
    gl.uniform1f(u.u_cover, prm.straighten ? coverScale(se.w, se.h, prm.straighten) : 1);
    gl.uniform4f(u.u_has, mt.alpha ? 1 : 0, mt.subj ? 1 : 0, mt.area ? 1 : 0, view && view.ghost ? 1 : 0);
    var pa = new Float32Array(64);
    packRegion(prm.all, pa, 0); packRegion(prm.fg, pa, 16); packRegion(prm.bg, pa, 32); packRegion(prm.area, pa, 48);
    gl.uniform4fv(u.u_p, pa);
    gl.uniform4f(u.u_reg, prm.fg && mt.subj ? 1 : 0, prm.bg && mt.subj ? 1 : 0, prm.area && mt.area ? 1 : 0, 0);
    var ca = new Float32Array(24), cb = new Float32Array(24);
    prm.ce.forEach(function (ce, i) {
      var rgb = hexRgb(ce.c), hsl = rgbHsl(rgb[0], rgb[1], rgb[2]);
      ca.set([hsl[0], hsl[1], hsl[2], 0], i * 4); cb.set([(ce.h || 0) / 100, (ce.s || 0) / 100, (ce.l || 0) / 100, 0], i * 4);
    });
    gl.uniform4fv(u.u_ceA, ca); gl.uniform4fv(u.u_ceB, cb); gl.uniform1f(u.u_ceN, prm.ce.length);
    var pre = prm.pre || {}, sp = pre.split;
    gl.uniform4f(u.u_pre, pre.sepia || 0, pre.fade || 0, sp ? sp[2] : 0, 0);
    var hi = sp ? hexRgb(sp[0]) : [0.5, 0.5, 0.5], lo = sp ? hexRgb(sp[1]) : [0.5, 0.5, 0.5];
    gl.uniform3f(u.u_splitHi, hi[0], hi[1], hi[2]); gl.uniform3f(u.u_splitLo, lo[0], lo[1], lo[2]);
    var fx = prm.fx || {}, duo = fx.duotone && fx.duotone.k ? fx.duotone : null;
    var pix = fx.pixelate && fx.pixelate.k ? Math.max(2, fx.pixelate.k / 100 * Math.min(se.w, se.h) * 0.06) : 0;
    gl.uniform4f(u.u_fx1, duo ? duo.k / 100 : 0, bE && mt.subj ? sg.focusK : 0, bE && sg.blurK ? 1 : 0, pix);
    var da = hexRgb(duo ? duo.a : '#000'), db = hexRgb(duo ? duo.b : '#fff');
    gl.uniform3f(u.u_duoA, da[0], da[1], da[2]); gl.uniform3f(u.u_duoB, db[0], db[1], db[2]);
    var scr = fx.screen && fx.screen.k ? fx.screen : null;
    var grain = Math.min(1, (fx.grain && fx.grain.k ? fx.grain.k / 100 : 0) + (pre.grain || 0));
    gl.uniform4f(u.u_fx2, grain, scr ? scr.k / 100 : 0, scr ? Math.max(3, (scr.size == null ? 30 : scr.size) / 100 * Math.min(se.w, se.h) * 0.05) : 1, fx.glitch && fx.glitch.k ? fx.glitch.k / 100 : 0);
    var pst = fx.poster && fx.poster.k ? fx.poster : null;
    gl.uniform4f(u.u_fx3, pst ? pst.k / 100 : 0, pst ? Math.max(2, Math.min(10, pst.levels || 4)) : 4, prm.invert ? 1 : 0, view && view.area ? 1 : 0);
    gl.uniform3f(u.u_view, 0.06, 0.62, 0.54);
    drawQuad(g, m, null, ow, oh, true);
    var ctx = out.getContext('2d');
    ctx.clearRect(0, 0, ow, oh);
    ctx.drawImage(g.canvas, 0, 0);
    return true;
  }

  /* ---------- Canvas fallback (no WebGL) ---------- */
  function cpuRender(src, out, prm, masks, view) {
    var ow = out.width, oh = out.height, ctx = out.getContext('2d');
    var sz = elSize(src), ang = (prm.straighten || 0) * Math.PI / 180, cs = prm.straighten ? coverScale(sz[0], sz[1], prm.straighten) : 1;
    function place(c2, el) {
      c2.save(); c2.translate(ow / 2, oh / 2); c2.rotate(ang); c2.scale(cs, cs); c2.drawImage(el, -ow / 2, -oh / 2, ow, oh); c2.restore();
    }
    var fx = prm.fx || {}, pix = fx.pixelate && fx.pixelate.k ? Math.max(2, fx.pixelate.k / 100 * Math.min(ow, oh) * 0.06) : 0;
    ctx.clearRect(0, 0, ow, oh);
    if (pix) {
      var tw = Math.max(1, Math.round(ow / pix)), th = Math.max(1, Math.round(oh / pix)), tc = document.createElement('canvas');
      tc.width = tw; tc.height = th; var tx = tc.getContext('2d');
      tx.save(); tx.scale(tw / ow, th / oh); place(tx, src); tx.restore();
      ctx.imageSmoothingEnabled = false; ctx.drawImage(tc, 0, 0, ow, oh); ctx.imageSmoothingEnabled = true;
    } else place(ctx, src);
    var blurK = fx.blur && fx.blur.k ? fx.blur.k / 100 : 0;
    if (blurK && 'filter' in ctx) {
      var bc = document.createElement('canvas'); bc.width = ow; bc.height = oh; var bx = bc.getContext('2d');
      bx.filter = 'blur(' + (blurK * Math.max(ow, oh) * 0.03).toFixed(1) + 'px)'; bx.drawImage(out, 0, 0);
      ctx.clearRect(0, 0, ow, oh); ctx.drawImage(bc, 0, 0);
    }
    var img = ctx.getImageData(0, 0, ow, oh), d = img.data;
    function maskData(el) {
      if (!el) return null;
      var c = document.createElement('canvas'); c.width = ow; c.height = oh; var x = c.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, ow, oh); place(x, el); return x.getImageData(0, 0, ow, oh).data;
    }
    var mA = maskData(masks.alpha), mS = maskData(masks.subj), mR = maskData(masks.area);
    var regs = [[prm.all, null, false]];
    if (prm.fg && mS) regs.push([prm.fg, mS, false]);
    if (prm.bg && mS) regs.push([prm.bg, mS, true]);
    if (prm.area && mR) regs.push([prm.area, mR, false]);
    var ces = prm.ce.map(function (ce) { var rgb = hexRgb(ce.c); return { t: rgbHsl(rgb[0], rgb[1], rgb[2]), h: (ce.h || 0) / 100, s: (ce.s || 0) / 100, l: (ce.l || 0) / 100 }; });
    var pre = prm.pre || {}, sp = pre.split, hi = sp ? hexRgb(sp[0]) : null, lo = sp ? hexRgb(sp[1]) : null;
    var duo = fx.duotone && fx.duotone.k ? fx.duotone : null, da = duo ? hexRgb(duo.a) : null, db = duo ? hexRgb(duo.b) : null;
    var pst = fx.poster && fx.poster.k ? fx.poster : null, grain = Math.min(1, (fx.grain && fx.grain.k ? fx.grain.k / 100 : 0) + (pre.grain || 0));
    var scr = fx.screen && fx.screen.k ? fx.screen : null, cell = scr ? Math.max(3, (scr.size == null ? 30 : scr.size) / 100 * Math.min(ow, oh) * 0.05) : 1;
    function luma(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
    function bump(x, c, w) { var t = (x - c) / w; return Math.exp(-t * t); }
    function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function toneFn(v) {
      var b = v.brightness / 100, k = Math.exp(v.contrast / 100 * 0.95), hl = v.highlights / 100, sh = v.shadows / 100, wh = v.whites / 100, bk = v.blacks / 100;
      var lut = new Float32Array(256);
      for (var i = 0; i < 256; i++) {
        var x = Math.pow(i / 255, Math.pow(2, -b * 0.9));
        x = x < 0.5 ? 0.5 * Math.pow(2 * x, k) : 1 - 0.5 * Math.pow(2 * (1 - x), k);
        x += sh * 0.2 * bump(x, 0.22, 0.2); x += hl * 0.2 * bump(x, 0.78, 0.2);
        x += bk * 0.16 * (1 - smooth(0, 0.4, x)); x += wh * 0.16 * smooth(0.6, 1, x);
        lut[i] = x;
      }
      return lut;
    }
    var luts = regs.map(function (r) { return toneFn(r[0]); });
    function hsl2rgb(h, s, l) {
      if (s < 1e-5) return [l, l, l];
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      function f(t) { t = t - Math.floor(t); if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 0.5) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
      return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
    }
    function adj(c, v, lut, u, w) {
      var t = v.temperature / 100, g = v.tint / 100;
      if (t || g) {
        var l0 = luma(c[0], c[1], c[2]), r = c[0] * (1 + 0.22 * t + 0.06 * g), gg = c[1] * (1 + 0.02 * t - 0.12 * g), bb = c[2] * (1 - 0.22 * t + 0.06 * g);
        var l1 = luma(r, gg, bb), f = 1 + ((l0 + 0.001) / (l1 + 0.001) - 1) * 0.75; c = [r * f, gg * f, bb * f];
      }
      c = [lut[clamp(Math.round(c[0] * 255), 0, 255)], lut[clamp(Math.round(c[1] * 255), 0, 255)], lut[clamp(Math.round(c[2] * 255), 0, 255)]];
      var vb = v.vibrance / 100, sat = v.saturation / 100, L;
      if (vb) { var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]), a = vb > 0 ? vb * (1 - (mx - mn)) * 1.1 : vb; L = luma(c[0], c[1], c[2]); c = [L + (c[0] - L) * (1 + a), L + (c[1] - L) * (1 + a), L + (c[2] - L) * (1 + a)]; }
      if (sat) { L = luma(c[0], c[1], c[2]); c = [L + (c[0] - L) * (1 + sat), L + (c[1] - L) * (1 + sat), L + (c[2] - L) * (1 + sat)]; }
      if (v.hue) { var hs = rgbHsl(clamp(c[0], 0, 1), clamp(c[1], 0, 1), clamp(c[2], 0, 1)); c = hsl2rgb(hs[0] + v.hue / 200, hs[1], hs[2]); }
      if (v.vignette) {
        var dx = (u - 0.5) * 2, dy = (w - 0.5) * 2, rr = Math.sqrt(dx * dx + dy * dy) * 0.7071, ff = smooth(0.3, 1, rr); ff *= ff; var vg = v.vignette / 100;
        c = vg > 0 ? [c[0] * (1 - vg * 0.9 * ff), c[1] * (1 - vg * 0.9 * ff), c[2] * (1 - vg * 0.9 * ff)] : [c[0] + (1 - c[0]) * -vg * 0.85 * ff, c[1] + (1 - c[1]) * -vg * 0.85 * ff, c[2] + (1 - c[2]) * -vg * 0.85 * ff];
      }
      return c;
    }
    for (var y = 0; y < oh; y++) for (var x = 0; x < ow; x++) {
      var i = (y * ow + x) * 4, c = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], u = x / ow, w = y / oh;
      c = adj(c, regs[0][0], luts[0], u, w);
      for (var e = 0; e < ces.length; e++) {
        var ce = ces[e], hs = rgbHsl(clamp(c[0], 0, 1), clamp(c[1], 0, 1), clamp(c[2], 0, 1)), wt;
        if (ce.t[1] > 0.12) { var hd = Math.abs(((hs[0] - ce.t[0] + 0.5) % 1 + 1) % 1 - 0.5); wt = (1 - smooth(0.035, 0.11, hd)) * smooth(0.04, 0.16, hs[1]); }
        else wt = (1 - smooth(0.08, 0.25, Math.abs(hs[2] - ce.t[2]))) * (1 - smooth(0.12, 0.35, hs[1]));
        if (wt > 0) c = hsl2rgb(hs[0] + ce.h * 0.16 * wt, clamp(hs[1] * (1 + ce.s * wt), 0, 1), clamp(hs[2] + ce.l * 0.48 * wt * (ce.l > 0 ? 1 - hs[2] : hs[2]), 0, 1));
      }
      if (pre.sepia) { var sr = c[0] * 0.393 + c[1] * 0.769 + c[2] * 0.189, sg2 = c[0] * 0.349 + c[1] * 0.686 + c[2] * 0.168, sb = c[0] * 0.272 + c[1] * 0.534 + c[2] * 0.131; c = [c[0] + (sr - c[0]) * pre.sepia, c[1] + (sg2 - c[1]) * pre.sepia, c[2] + (sb - c[2]) * pre.sepia]; }
      if (sp) { var Ls = clamp(luma(c[0], c[1], c[2]), 0, 1); for (var q = 0; q < 3; q++) c[q] += ((hi[q] - 0.5) * Ls + (lo[q] - 0.5) * (1 - Ls)) * sp[2] * 0.5; }
      if (pre.fade) c = c.map(function (v) { return v * (1 - pre.fade * 0.18) + pre.fade * 0.1; });
      for (var rI = 1; rI < regs.length; rI++) {
        var mk = regs[rI][1][i] / 255; if (regs[rI][2]) mk = 1 - mk;
        if (mk > 0.002) { var c2 = adj(c.slice(), regs[rI][0], luts[rI], u, w); c = [c[0] + (c2[0] - c[0]) * mk, c[1] + (c2[1] - c[1]) * mk, c[2] + (c2[2] - c[2]) * mk]; }
      }
      if (prm.invert) c = [1 - c[0], 1 - c[1], 1 - c[2]];
      c = [clamp(c[0], 0, 1), clamp(c[1], 0, 1), clamp(c[2], 0, 1)];
      if (duo) { var Ld = smooth(0.02, 0.98, luma(c[0], c[1], c[2])), k = duo.k / 100; for (q = 0; q < 3; q++) c[q] += (da[q] + (db[q] - da[q]) * Ld - c[q]) * k; }
      if (pst) { var n = Math.max(2, Math.min(10, pst.levels || 4)), pk = pst.k / 100; for (q = 0; q < 3; q++) c[q] += (clamp(Math.floor(c[q] * (n - 0.001)) / (n - 1), 0, 1) - c[q]) * pk; }
      if (scr) {
        var px = x / cell, py = y / cell, qx = 0.7071 * (px - py), qy = 0.7071 * (px + py), fxv = qx - Math.floor(qx) - 0.5, fyv = qy - Math.floor(qy) - 0.5;
        var dd = Math.sqrt(fxv * fxv + fyv * fyv), rad = Math.sqrt(clamp(1 - luma(c[0], c[1], c[2]), 0, 1)) * 0.64, ink = 1 - smooth(rad - 0.07, rad + 0.07, dd), sk = scr.k / 100;
        var paper = [0.97, 0.96, 0.93], inkC = [0.09, 0.09, 0.11];
        for (q = 0; q < 3; q++) c[q] += (paper[q] + (inkC[q] - paper[q]) * ink - c[q]) * sk;
      }
      if (grain) { var nz = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 - 0.5; for (q = 0; q < 3; q++) c[q] += nz * grain * 0.3; }
      d[i] = clamp(c[0], 0, 1) * 255; d[i + 1] = clamp(c[1], 0, 1) * 255; d[i + 2] = clamp(c[2], 0, 1) * 255;
      if (mA) { var am = mA[i] / 255; if (view && view.ghost) am = Math.max(am, 0.28); d[i + 3] = d[i + 3] * am; }
      if (view && view.area && mR) { var ar = mR[i] / 255 * 0.5; d[i] += (15 - d[i]) * ar; d[i + 1] += (158 - d[i + 1]) * ar; d[i + 2] += (138 - d[i + 2]) * ar; }
    }
    ctx.putImageData(img, 0, 0);
    return true;
  }

  /* ---------- Rendering onto Fabric images ---------- */
  var FULL = 4096;
  function natural(img) {
    var el = img._originalElement || img.getElement();
    return el ? elSize(el) : [img.width, img.height];
  }
  P.natural = natural;
  function previewCap(img) {
    var z = state.zoom || 1, dpr = window.devicePixelRatio || 1;
    var onScreen = Math.max(img.getScaledWidth() * img.width / Math.max(1, img.width), img.getScaledHeight()) * z * dpr;
    var nat = natural(img);
    var full = Math.max(nat[0], nat[1]) / Math.max(img.width, img.height) * onScreen;
    return clamp(Math.round(full * 1.15), 480, 1800);
  }
  var warnedTaint = false;
  P.render = function (img, opts) {
    opts = opts || {};
    if (!img || !isImage(img)) return;
    var src = img._originalElement; if (!src) return;
    var nat = elSize(src); if (!nat[0] || !nat[1]) return;
    if (img._pbDefer) return;
    if (!P.uses(img)) {
      if (img._element !== src && !(img.filters && img.filters.length)) {
        img._element = src; img._filteredEl = null; img._filterScalingX = 1; img._filterScalingY = 1; img.dirty = true;
        if (img.group) img.group.dirty = true;
      }
      return;
    }
    var cap = opts.preview ? previewCap(img) : FULL, s = Math.min(1, cap / Math.max(nat[0], nat[1]));
    var ow = Math.max(1, Math.round(nat[0] * s)), oh = Math.max(1, Math.round(nat[1] * s));
    var slot = opts.preview ? '_pbOutP' : '_pbOutF', out = img[slot];
    if (!out || out.width !== ow || out.height !== oh) { out = document.createElement('canvas'); out.width = ow; out.height = oh; img[slot] = out; }
    var again = function () { if (img.canvas || img.group) { P.render(img); (img.canvas || canvas).requestRenderAll(); } };
    var urls = maskUrls(img);
    var masks = { alpha: img.pbMask ? liveOr(img, 'alpha', urls.alpha, again) : null, subj: urls.subj ? liveOr(img, 'subj', urls.subj, again) : null, area: (img.pbArea || (img._pbLive && img._pbLive.area)) ? liveOr(img, 'area', urls.area, again) : null };
    if (img.pbMask && !masks.alpha) { // keep showing the old result until the mask is ready
      return;
    }
    var prm = P.params(img), ok = false;
    try { ok = glRender(src, out, prm, masks, img._pbView); }
    catch (e) {
      if (!warnedTaint) { warnedTaint = true; PB.toast('This photo comes from a website that does not allow editing it.', 4000); }
      return;
    }
    if (!ok) { try { ok = cpuRender(src, out, prm, masks, img._pbView); } catch (e2) { console.error(e2); ok = false; } }
    if (!ok) return;
    img._element = out; img._filteredEl = out;
    img._filterScalingX = ow / nat[0]; img._filterScalingY = oh / nat[1];
    img.dirty = true;
    if (img.group) img.group.dirty = true;
  };
  // One frame of a video with the video's filters and adjustments. Resolves to a canvas, or null.
  P.renderFrame = function (img, el, w, h) {
    if (!el || !w || !h) return null;
    el._pbVer = (el._pbVer || 0) + 1;
    var s = Math.min(1, previewCap(img) / Math.max(w, h)), ow = Math.max(1, Math.round(w * s)), oh = Math.max(1, Math.round(h * s));
    var out = img._pbOutV;
    if (!out || out.width !== ow || out.height !== oh) { out = document.createElement('canvas'); out.width = ow; out.height = oh; img._pbOutV = out; }
    var prm = P.params(img), none = { alpha: null, subj: null, area: null }, ok = false;
    try { ok = glRender(el, out, prm, none, null); } catch (e) { return null; }
    if (!ok) { try { ok = cpuRender(el, out, prm, none, null); } catch (e2) { ok = false; } }
    return ok ? out : null;
  };
  // Drop every photo edit (used when a new photo replaces this one).
  P.clearEdits = function (img) {
    P.PROPS.forEach(function (k) { img[k] = null; });
    img._pbOutF = img._pbOutP = null; img._pbLive = null; img._pbColors = null; img._pbSil = null;
    if (img._element && img._originalElement && img._element !== img._originalElement && !(img.filters && img.filters.length)) {
      img._element = img._originalElement; img._filteredEl = null; img._filterScalingX = 1; img._filterScalingY = 1;
    }
    img.dirty = true;
  };
  // While a slider moves: quick low resolution preview, then the full image once it stops.
  var fullTimers = new WeakMap();
  P.preview = function (img) {
    P.render(img, { preview: true });
    (img.canvas || canvas).requestRenderAll();
    clearTimeout(fullTimers.get(img));
    fullTimers.set(img, setTimeout(function () { P.render(img); (img.canvas || canvas).requestRenderAll(); }, 450));
  };
  P.refresh = function (img) { P.render(img); (img.canvas || canvas).requestRenderAll(); };
  P.ensureFull = function (img) { if (img && img._element && img._element === img._pbOutP) P.render(img); };

  // Fabric hooks: our pipeline replaces Fabric filters for edited photos.
  var IP = fabric.Image.prototype;
  var origApply = IP.applyFilters;
  IP.applyFilters = function (filters) {
    if (P.uses(this) && !(filters && filters.length)) { this.filters = []; P.render(this); return this; }
    return origApply.call(this, filters);
  };
  var origSetElement = IP.setElement;
  IP.setElement = function (el, options) {
    var r = origSetElement.call(this, el, options);
    if (P.uses(this) && !this._pbDefer) { this._pbOutF = this._pbOutP = null; P.render(this); }
    else if (!(this.filters && this.filters.length)) { this._filteredEl = null; this._filterScalingX = 1; this._filterScalingY = 1; }
    return r;
  };
  // Older designs stored Fabric's own filters: turn the common ones into Pixboard edits.
  function convertLegacy(o) {
    var known = { Brightness: 1, Contrast: 1, Saturation: 1, Blur: 1, Grayscale: 1, Sepia: 1 };
    if (!o.filters || !o.filters.length || !o.filters.every(function (f) { return f && known[f.type]; })) return o;
    var a = {}, fx = {}, flt = null;
    o.filters.forEach(function (f) {
      if (f.type === 'Brightness') a.brightness = Math.round((f.brightness || 0) * 100);
      if (f.type === 'Contrast') a.contrast = Math.round((f.contrast || 0) * 100);
      if (f.type === 'Saturation') a.saturation = Math.round((f.saturation || 0) * 100);
      if (f.type === 'Blur') fx.blur = { k: Math.round((f.blur || 0) * 100) };
      if (f.type === 'Grayscale') flt = { id: 'mono', k: 100 };
      if (f.type === 'Sepia') flt = { id: 'sepia', k: 100 };
    });
    o = Object.assign({}, o, { filters: [], pbAdjust: a, pbFx: fx });
    if (flt) o.pbFilter = flt;
    return o;
  }
  // Shadows from before this engine: Fabric shadows that the custom ones now draw, and an outline made from a border.
  function convertShadow(o) {
    if (!o.pbEffect || !CUSTOM[o.pbEffect]) return o;
    o = Object.assign({}, o, { shadow: null });
    var op = o.pbEffectOpts || {};
    if (o.pbEffect === 'outline' && op.offset != null && op.size == null) {
      o.pbEffectOpts = Object.assign({}, op, { size: op.offset, intensity: 100 - (op.transparency || 0) });
      if (o.stroke && PB.hex(o.stroke) === PB.hex(op.color || '#000')) { o.stroke = null; o.strokeWidth = 0; }
    }
    return o;
  }
  var origFrom = fabric.Image.fromObject;
  fabric.Image.fromObject = function (object, callback) {
    var o = object || {};
    if (o.filters && o.filters.length) {
      var okF = o.filters.filter(function (f) { return f && f.type && fabric.Image.filters[f.type]; });
      if (okF.length !== o.filters.length) o = Object.assign({}, o, { filters: okF });
    }
    if (!o.pbAdjust && !o.pbFilter) o = convertLegacy(o);
    o = convertShadow(o);
    var pipe = P.uses(o);
    if (pipe) o = Object.assign({}, o, { filters: [], _pbDefer: true });
    return origFrom.call(fabric.Image, o, function (img, err) {
      if (!img || err || !pipe) { if (callback) callback(img, err); return; }
      P.loadMasks(img).then(function () {
        delete img._pbDefer; P.render(img);
        if (callback) callback(img, err);
      });
    });
  };
  var origToObject = IP.toObject;
  IP.toObject = function (props) {
    var o = origToObject.call(this, props);
    if (P.uses(this)) o.filters = [];
    // A brush that is still open is saved as it was before the brush started.
    if (o.pbMask === 'live') o.pbMask = brush && brush.img === this ? brush.saved.pbMask : null;
    if (o.pbArea === 'live') o.pbArea = brush && brush.img === this ? brush.saved.pbArea : null;
    return o;
  };
  // SVG export: the edited copy may be smaller than the original, so describe it in original units.
  var origSVG = IP._toSVG;
  IP._toSVG = function () {
    var el = this._element, fx = this._filterScalingX || 1, fy = this._filterScalingY || 1;
    if (!el || el === this._originalElement || (Math.abs(fx - 1) < 1e-6 && Math.abs(fy - 1) < 1e-6)) return origSVG.apply(this, arguments);
    this._element = { width: el.width / fx, height: el.height / fy, toDataURL: function () { return el.toDataURL(); } };
    try { return origSVG.apply(this, arguments); } finally { this._element = el; }
  };

  // Older saves kept blur, grain, pixelate and sharpen among the adjustments: move them where the panel shows them.
  P.migrate = function (img) {
    var a = img.pbAdjust;
    if (!a || !('blur' in a || 'noise' in a || 'pixelate' in a || 'sharpen' in a)) return;
    var fx = Object.assign({}, img.pbFx || {}), n = Object.assign({}, a);
    if (a.blur && !fx.blur) fx.blur = { k: a.blur };
    if (a.noise && !fx.grain) fx.grain = { k: a.noise };
    if (a.pixelate && !fx.pixelate) fx.pixelate = { k: a.pixelate };
    if (a.sharpen && !a.sharpness) n.sharpness = a.sharpen;
    delete n.blur; delete n.noise; delete n.pixelate; delete n.sharpen;
    img.pbAdjust = n; img.pbFx = Object.keys(fx).length ? fx : null;
  };

  /* ---------- Thumbnails, colours and auto adjust ---------- */
  function smallCopy(el, max) {
    var sz = elSize(el), s = Math.min(1, max / Math.max(sz[0], sz[1])), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(sz[0] * s)); c.height = Math.max(1, Math.round(sz[1] * s));
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
    return c;
  }
  // Render a small preview of an image with some edits changed (filter and effect tiles).
  P.thumb = function (img, change, max) {
    max = max || 120;
    var src = img._originalElement; if (!src) return null;
    var key = '_pbSmall' + max;
    if (!img[key] || img[key].srcEl !== src) { try { img[key] = smallCopy(src, max * 2); img[key].srcEl = src; } catch (e) { return null; } }
    var small = img[key];
    var fake = { pbAdjust: img.pbAdjust, pbAuto: img.pbAuto, pbFilter: img.pbFilter, pbColorEdit: img.pbColorEdit, pbRegions: null, pbFx: img.pbFx, pbInvert: img.pbInvert, pbStraighten: img.pbStraighten, pbSubject: img.pbSubject };
    Object.assign(fake, change || {});
    var out = document.createElement('canvas'), s = Math.min(1, max / Math.max(small.width, small.height));
    out.width = Math.max(1, Math.round(small.width * s)); out.height = Math.max(1, Math.round(small.height * s));
    var prm = P.params(fake), masks = { subj: maskEl(img.pbSubject) };
    try { if (!glRender(small, out, prm, masks, null)) cpuRender(small, out, prm, masks, null); } catch (e) { return null; }
    return out;
  };
  P.colors = function (img, n) {
    n = n || 4;
    var src = img._originalElement; if (!src) return [];
    if (img._pbColors && img._pbColors.src === src) return img._pbColors.list.slice(0, n);
    var c; try { c = smallCopy(src, 64); var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; } catch (e) { return []; }
    var pts = [];
    for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 128) pts.push([d[i], d[i + 1], d[i + 2]]);
    if (!pts.length) return [];
    var k = 7, cents = [];
    for (i = 0; i < k; i++) cents.push(pts[Math.floor((i + 0.5) * pts.length / k)].slice());
    var assign = new Array(pts.length);
    for (var it = 0; it < 8; it++) {
      var sums = cents.map(function () { return [0, 0, 0, 0]; });
      pts.forEach(function (p, j) {
        var best = 0, bd = 1e9;
        cents.forEach(function (ct, q) { var dd = (p[0] - ct[0]) * (p[0] - ct[0]) + (p[1] - ct[1]) * (p[1] - ct[1]) + (p[2] - ct[2]) * (p[2] - ct[2]); if (dd < bd) { bd = dd; best = q; } });
        assign[j] = best; var s = sums[best]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
      });
      cents = cents.map(function (ct, q) { var s = sums[q]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3], s[3]] : [ct[0], ct[1], ct[2], 0]; });
    }
    var list = cents.filter(function (ct) { return ct[3] > pts.length * 0.03; }).sort(function (a, b) { return b[3] - a[3]; });
    var out = [];
    list.forEach(function (ct) {
      var hsl = rgbHsl(ct[0] / 255, ct[1] / 255, ct[2] / 255);
      var close = out.some(function (o) { var h2 = o.hsl, hd = Math.abs(((hsl[0] - h2[0] + 0.5) % 1 + 1) % 1 - 0.5); return (hsl[1] > 0.12 && h2[1] > 0.12) ? hd < 0.05 && Math.abs(hsl[2] - h2[2]) < 0.25 : Math.abs(hsl[2] - h2[2]) < 0.12 && hsl[1] <= 0.12 && h2[1] <= 0.12; });
      if (!close) out.push({ hex: '#' + [ct[0], ct[1], ct[2]].map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''), hsl: hsl });
    });
    img._pbColors = { src: src, list: out.map(function (o) { return o.hex; }) };
    return img._pbColors.list.slice(0, n);
  };
  // One-click enhance: stretch the tonal range, neutralise colour casts, add a little punch.
  P.autoValues = function (img) {
    var src = img._originalElement; if (!src) return null;
    var c; try { c = smallCopy(src, 256); var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; } catch (e) { return null; }
    var hist = new Array(256).fill(0), n = 0, rs = 0, gs = 0, bs = 0, mid = 0, satSum = 0;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2], L = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
      hist[L]++; n++;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b); satSum += (mx - mn) / 255;
      if (L > 40 && L < 220) { rs += r; gs += g; bs += b; mid++; }
    }
    if (!n) return null;
    function pct(p) { var t = n * p, acc = 0; for (var j = 0; j < 256; j++) { acc += hist[j]; if (acc >= t) return j / 255; } return 1; }
    var lo = pct(0.005), hi = pct(0.995), med = pct(0.5), sat = satSum / n;
    var v = {};
    v.blacks = Math.round(clamp(-(lo - 0.02) * 220, -40, 25));
    v.whites = Math.round(clamp((0.98 - hi) * 220, -25, 40));
    v.brightness = Math.round(clamp((0.47 - med) * 110, -30, 35));
    v.contrast = Math.round(clamp((0.62 - (hi - lo)) * 40, -10, 20));
    v.shadows = Math.round(clamp((0.35 - med) * 60, 0, 25));
    v.highlights = Math.round(clamp((med - 0.6) * -60, -25, 0));
    if (mid) {
      var ar = rs / mid, ag = gs / mid, ab = bs / mid, avg = (ar + ag + ab) / 3;
      v.temperature = Math.round(clamp((ab - ar) / avg * 70, -25, 25));
      v.tint = Math.round(clamp(((ar + ab) / 2 - ag) / avg * -70, -20, 20));
    }
    v.vibrance = Math.round(clamp((0.3 - sat) * 80, 0, 25));
    v.clarity = 8;
    return v;
  };

  /* ---------- Subject detection (background remover, foreground edits, auto focus) ---------- */
  var ORT_VER = '1.31.1';
  var ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@' + ORT_VER + '/dist/';
  var MODEL = {
    key: 'https://pixboard.models/birefnet-lite-512-fp16-v1.onnx',
    sha256: 'eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516', size: 98484532, input: 512,
    sources: [
      ['https://huggingface.co/studioludens/birefnet-lite-512/resolve/962e67969ec6acec9c19fab76acee4f5e22e990c/onnx/model_fp16.onnx'],
      (function () { var a = []; for (var i = 0; i < 12; i++) a.push('https://cdn.jsdelivr.net/npm/icun-pin-birefnet-lite@1.0.0/model/onnx/model_fp16.onnx.part-' + ('00' + i).slice(-3) + '.bin'); return a; })()
    ]
  };
  P.MODEL = MODEL; P.ORT = ORT;
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function fetchAll(urls, total, onProgress) {
    var got = 0, parts = [];
    return urls.reduce(function (p, url) {
      return p.then(function () {
        return fetch(url, { mode: 'cors', credentials: 'omit' }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { got += b.byteLength; parts.push(new Uint8Array(b)); onProgress(got / total); });
          var reader = r.body.getReader();
          return (function pump() {
            return reader.read().then(function (x) {
              if (x.done) return;
              parts.push(x.value); got += x.value.byteLength; onProgress(got / total);
              return pump();
            });
          })();
        });
      });
    }, Promise.resolve()).then(function () {
      var all = new Uint8Array(got), o = 0;
      parts.forEach(function (pt) { all.set(pt, o); o += pt.byteLength; });
      return all.buffer;
    });
  }
  function verify(buf, model) {
    if (buf.byteLength !== model.size) return Promise.reject(new Error('Unexpected model size'));
    if (!(window.crypto && crypto.subtle && crypto.subtle.digest)) return Promise.resolve(buf);
    return crypto.subtle.digest('SHA-256', buf).then(function (h) {
      if (hex(h) !== model.sha256) throw new Error('Model checksum mismatch');
      return buf;
    });
  }
  // Downloads a pinned model once, checks its size and SHA-256, and keeps it in the browser cache.
  function modelBytes(model, onProgress) {
    var cacheP = (window.caches && window.isSecureContext) ? caches.open('pixboard-models').catch(function () { return null; }) : Promise.resolve(null);
    return cacheP.then(function (cache) {
      var hit = cache ? cache.match(model.key).catch(function () { return null; }) : Promise.resolve(null);
      return hit.then(function (res) {
        if (res) return res.arrayBuffer().then(function (b) { if (b.byteLength === model.size) return b; throw new Error('bad cache'); }).catch(function () { return null; });
        return null;
      }).then(function (b) {
        if (b) return b;
        var i = 0;
        function next(err) {
          if (i >= model.sources.length) return Promise.reject(err || new Error('download failed'));
          var urls = model.sources[i++];
          return fetchAll(urls, model.size, onProgress).then(function (buf) { return verify(buf, model); }).catch(function (e) { console.warn('Model source failed', urls[0], e); return next(e); });
        }
        return next().then(function (buf) {
          if (cache) cache.put(model.key, new Response(buf, { headers: { 'Content-Type': 'application/octet-stream' } })).catch(function () {});
          return buf;
        });
      });
    });
  }
  P.modelBytes = modelBytes;
  var ortP = null;
  P.loadOrt = function () {
    if (!ortP) {
      ortP = import(ORT + 'ort.min.mjs').then(function (ort) {
        ort.env.wasm.wasmPaths = ORT;
        ort.env.logLevel = 'error';
        ort.env.wasm.numThreads = window.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
        return ort;
      });
      ortP.catch(function () { ortP = null; });
    }
    return ortP;
  };
  var sessionP = null;
  function session(onProgress) {
    if (sessionP) return sessionP;
    sessionP = P.loadOrt().then(function (ort) {
      return modelBytes(MODEL, onProgress).then(function (buf) {
        // WASM only: on WebGPU this half-precision model can run without an error yet return a mask that
        // marks the whole photo as background, which removed everything.
        return ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', logSeverityLevel: 3 })
          .then(function (s) { return { ort: ort, s: s }; });
      });
    });
    sessionP.catch(function () { sessionP = null; });
    return sessionP;
  }
  P.modelReady = function () { return !!sessionP; };
  // Guided filter: sharpens an upscaled mask so it follows the edges in the photo.
  function boxBlur(a, w, h, r) {
    var out = new Float32Array(w * h), tmp = new Float32Array(w * h), x, y, s, i;
    for (y = 0; y < h; y++) {
      var row = y * w; s = 0;
      for (x = -r; x <= r; x++) s += a[row + clamp(x, 0, w - 1)];
      for (x = 0; x < w; x++) { tmp[row + x] = s / (2 * r + 1); s += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)]; }
    }
    for (x = 0; x < w; x++) {
      s = 0;
      for (y = -r; y <= r; y++) s += tmp[clamp(y, 0, h - 1) * w + x];
      for (y = 0; y < h; y++) { out[y * w + x] = s / (2 * r + 1); s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
    }
    return out;
  }
  function guided(I, p, w, h, r, eps) {
    var n = w * h, i, II = new Float32Array(n), Ip = new Float32Array(n);
    for (i = 0; i < n; i++) { II[i] = I[i] * I[i]; Ip[i] = I[i] * p[i]; }
    var mI = boxBlur(I, w, h, r), mp = boxBlur(p, w, h, r), mII = boxBlur(II, w, h, r), mIp = boxBlur(Ip, w, h, r);
    var A = new Float32Array(n), B = new Float32Array(n);
    for (i = 0; i < n; i++) { var v = mII[i] - mI[i] * mI[i], cv = mIp[i] - mI[i] * mp[i]; A[i] = cv / (v + eps); B[i] = mp[i] - A[i] * mI[i]; }
    var mA = boxBlur(A, w, h, r), mB = boxBlur(B, w, h, r), q = new Float32Array(n);
    for (i = 0; i < n; i++) q[i] = clamp(mA[i] * I[i] + mB[i], 0, 1);
    return q;
  }
  function maskFromProbs(src, probs, size) {
    var sz = elSize(src), s = Math.min(1, 1536 / Math.max(sz[0], sz[1])), w = Math.max(1, Math.round(sz[0] * s)), h = Math.max(1, Math.round(sz[1] * s));
    // Upscale the model output to the working size.
    var pc = document.createElement('canvas'); pc.width = size; pc.height = size;
    var px = pc.getContext('2d'), pd = px.createImageData(size, size);
    for (var i = 0; i < size * size; i++) { var v = Math.round(probs[i] * 255); pd.data[i * 4] = pd.data[i * 4 + 1] = pd.data[i * 4 + 2] = v; pd.data[i * 4 + 3] = 255; }
    px.putImageData(pd, 0, 0);
    var mc = document.createElement('canvas'); mc.width = w; mc.height = h;
    var mx = mc.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(pc, 0, 0, w, h);
    var md = mx.getImageData(0, 0, w, h), ic = document.createElement('canvas'); ic.width = w; ic.height = h;
    var ix = ic.getContext('2d'); ix.drawImage(src, 0, 0, w, h);
    var id = ix.getImageData(0, 0, w, h).data, n = w * h, I = new Float32Array(n), p = new Float32Array(n);
    for (i = 0; i < n; i++) { I[i] = (0.299 * id[i * 4] + 0.587 * id[i * 4 + 1] + 0.114 * id[i * 4 + 2]) / 255; p[i] = md.data[i * 4] / 255; }
    var q = guided(I, p, w, h, Math.max(2, Math.round(Math.max(w, h) / 360)), 0.0004);
    for (i = 0; i < n; i++) {
      // Keep the model's confident areas solid, let the filter decide only around the edges.
      var m = p[i], edge = m > 0.04 && m < 0.96, v2 = edge ? q[i] : m;
      if (!edge && Math.abs(q[i] - m) < 0.5) v2 = m;
      var o = Math.round(clamp(v2, 0, 1) * 255);
      md.data[i * 4] = md.data[i * 4 + 1] = md.data[i * 4 + 2] = o; md.data[i * 4 + 3] = 255;
    }
    mx.putImageData(md, 0, 0);
    return mc;
  }
  function runModel(src, onProgress) {
    return session(onProgress).then(function (S) {
      var N = MODEL.input, c = document.createElement('canvas'); c.width = N; c.height = N;
      var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, N, N);
      var d = x.getImageData(0, 0, N, N).data, f = new Float32Array(3 * N * N), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
      for (var i = 0; i < N * N; i++) for (var ch = 0; ch < 3; ch++) f[ch * N * N + i] = (d[i * 4 + ch] / 255 - mean[ch]) / std[ch];
      var feeds = {}; feeds[S.s.inputNames[0]] = new S.ort.Tensor('float32', f, [1, 3, N, N]);
      return S.s.run(feeds).then(function (out) {
        var o = out[S.s.outputNames[0]].data, probs = new Float32Array(N * N);
        for (var j = 0; j < N * N; j++) probs[j] = 1 / (1 + Math.exp(-o[j]));
        return maskFromProbs(src, probs, N);
      });
    });
  }
  // Plain backgrounds can be removed instantly without the model (also used if the model can't load).
  function borderInfo(d, w, h) {
    var pts = [], step = Math.max(1, Math.floor((w + h) / 400));
    function at(x, y) { var o = (y * w + x) * 4; pts.push([d[o], d[o + 1], d[o + 2], d[o + 3]]); }
    for (var x = 0; x < w; x += step) { at(x, 0); at(x, h - 1); }
    for (var y = 0; y < h; y += step) { at(0, y); at(w - 1, y); }
    var opaque = pts.filter(function (p) { return p[3] >= 30; });
    var transparent = 1 - opaque.length / pts.length;
    if (!opaque.length) return { transparent: transparent };
    var r = 0, g = 0, b = 0;
    opaque.forEach(function (p) { r += p[0]; g += p[1]; b += p[2]; });
    r /= opaque.length; g /= opaque.length; b /= opaque.length;
    var close = opaque.filter(function (p) { return Math.abs(p[0] - r) + Math.abs(p[1] - g) + Math.abs(p[2] - b) < 60; }).length / opaque.length;
    return { transparent: transparent, color: [r, g, b], uniform: close };
  }
  function floodMask(src) {
    var sz = elSize(src), s = Math.min(1, 1536 / Math.max(sz[0], sz[1])), w = Math.max(1, Math.round(sz[0] * s)), h = Math.max(1, Math.round(sz[1] * s));
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h);
    var data = x.getImageData(0, 0, w, h), d = data.data, info = borderInfo(d, w, h);
    if (!info.color || info.uniform < 0.8) return null;
    var bg = info.color, n = w * h, mark = new Uint8Array(n), stack = [], tol = 42 * 3;
    function dist(i) { var o = i * 4; return Math.abs(d[o] - bg[0]) + Math.abs(d[o + 1] - bg[1]) + Math.abs(d[o + 2] - bg[2]); }
    function push(i) { if (!mark[i] && dist(i) < tol) { mark[i] = 1; stack.push(i); } }
    for (var i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
    for (i = 0; i < h; i++) { push(i * w); push(i * w + w - 1); }
    while (stack.length) {
      var k = stack.pop(), px = k % w;
      if (px > 0) push(k - 1); if (px < w - 1) push(k + 1); if (k >= w) push(k - w); if (k < n - w) push(k + w);
    }
    var out = x.createImageData(w, h);
    for (k = 0; k < n; k++) {
      var v = mark[k] ? 0 : 255;
      if (!mark[k]) { var px2 = k % w, edge = (px2 > 0 && mark[k - 1]) || (px2 < w - 1 && mark[k + 1]) || (k >= w && mark[k - w]) || (k < n - w && mark[k + w]); if (edge) v = Math.round(255 * (0.35 + 0.65 * Math.min(1, dist(k) / (tol * 1.6)))); }
      if (d[k * 4 + 3] < 30) v = 0;
      out.data[k * 4] = out.data[k * 4 + 1] = out.data[k * 4 + 2] = v; out.data[k * 4 + 3] = 255;
    }
    x.putImageData(out, 0, 0);
    return c;
  }
  P.borderInfo = borderInfo;
  function alphaMask(src) {
    // For images that already have transparency: use their own alpha as the subject.
    var sz = elSize(src), s = Math.min(1, 1536 / Math.max(sz[0], sz[1])), w = Math.max(1, Math.round(sz[0] * s)), h = Math.max(1, Math.round(sz[1] * s));
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h);
    var data = x.getImageData(0, 0, w, h), d = data.data;
    for (var i = 0; i < d.length; i += 4) { var a = d[i + 3]; d[i] = d[i + 1] = d[i + 2] = a; d[i + 3] = 255; }
    x.putImageData(data, 0, 0);
    return c;
  }
  var busy = 0;
  function setBusy(on) { busy += on ? 1 : -1; document.body.classList.toggle('busy', busy > 0); }
  // Finds the main subject of a photo. Resolves to a mask canvas and stores it on the image.
  // A mask with nothing above half strength found no subject (or came from the broken WebGPU run).
  function maskMax(el) {
    var c = el, d;
    if (!el.getContext) { c = document.createElement('canvas'); c.width = el.naturalWidth || el.width; c.height = el.naturalHeight || el.height; c.getContext('2d').drawImage(el, 0, 0); }
    d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    var mx = 0; for (var i = 0; i < d.length; i += 4) if (d[i] > mx) mx = d[i];
    return mx;
  }
  function maskIsEmpty(url) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () { try { resolve(maskMax(im) < 128); } catch (e) { resolve(false); } };
      im.onerror = function () { resolve(false); };
      im.src = url;
    });
  }
  P.findSubject = function (img, opts) {
    opts = opts || {};
    if (!isImage(img) || !img._originalElement) return Promise.reject(new Error('no image'));
    if (img.pbSubject && !opts.force) {
      var url0 = img.pbSubject;
      return maskIsEmpty(url0).then(function (empty) {
        if (empty) return P.findSubject(img, Object.assign({}, opts, { force: true }));
        return new Promise(function (resolve) { var el = maskEl(url0, function () { resolve(maskEl(url0)); }); if (el) resolve(el); });
      });
    }
    // A second click while the first search runs waits for the same result.
    if (img._pbFinding && img._pbFinding.src === img._originalElement) return img._pbFinding.p;
    var src = img._originalElement, probe;
    try { probe = smallCopy(src, 256); var pd = probe.getContext('2d').getImageData(0, 0, probe.width, probe.height).data; }
    catch (e) { PB.toast('This photo comes from a website that does not allow editing it.', 4000); return Promise.reject(e); }
    var info = borderInfo(pd, probe.width, probe.height);
    setBusy(true);
    var first = !sessionP;
    PB.toast(first ? 'Getting the photo tools ready. The first time downloads about 100 MB and takes a minute.' : 'Finding the subject...', 60000);
    var last = 0;
    var job = new Promise(function (r) { setTimeout(r, 30); }).then(function () {
      if (info.transparent > 0.6) return alphaMask(src);
      return runModel(src, function (p) {
        if (p >= 0.999) { PB.toast('Finding the subject...', 60000); return; }
        if (Date.now() - last > 350) { last = Date.now(); PB.toast('Downloading the photo tools... ' + Math.round(p * 100) + '%', 60000); }
      }).catch(function (e) {
        console.warn('Subject model failed', e);
        var m = floodMask(src);
        if (m) return m;
        throw e;
      });
    });
    var out = job.then(function (mask) {
      var url = mask.toDataURL('image/png');
      maskCache[url] = { el: mask, ok: true, wait: [] };
      img.set('pbSubject', url);
      setBusy(false); img._pbFinding = null;
      return mask;
    }, function (e) {
      setBusy(false); img._pbFinding = null;
      PB.toast(navigator.onLine === false ? 'The photo tools need an internet connection the first time.' : 'Could not find the subject in this photo. Please try again.', 6000);
      throw e;
    });
    img._pbFinding = { src: src, p: out };
    return out;
  };

  /* ---------- Background remover ---------- */
  P.removeBackground = function (img) {
    img = img || PB.active();
    if (!isImage(img)) return Promise.resolve();
    if (img.pbEmpty) { PB.toast('Add a photo to this frame first.'); return Promise.resolve(); }
    if (img.pbOrigSrc) { PB.toast('The background is already removed. Use Restore original in Edit image to undo it.'); return Promise.resolve(); }
    // A cut-out made with an empty mask shows nothing: find the subject again instead of opening the brush.
    var broken = img.pbMask === 'subject' && img.pbSubject ? maskIsEmpty(img.pbSubject) : Promise.resolve(false);
    return broken.then(function (redo) {
      if (img.pbMask && !redo) { P.startBrush(img, 'alpha'); return; }
      return P.findSubject(img, { force: redo }).then(function (mask) {
        var none = false;
        try { none = maskMax(mask) < 128; } catch (e) { none = false; }
        if (none) {
          if (img.pbMask) { img.set('pbMask', null); P.render(img); canvas.requestRenderAll(); PB.commit(); PB.emit('photo', img); }
          PB.toast('Could not find a main subject in this photo, so nothing was removed.', 5000);
          return;
        }
        img.set('pbMask', 'subject');
        P.render(img); canvas.requestRenderAll(); PB.commit();
        PB.toast(redo ? 'Background removed again, this time keeping the subject.' : 'Background removed. Use Erase or Restore in Edit image to touch up the edges.', 4500);
        PB.emit('photo', img);
      });
    }).catch(function (e) { console.warn(e); });
  };
  P.restoreBackground = function (img) {
    if (!img) return;
    img.set('pbMask', null); P.render(img); canvas.requestRenderAll(); PB.commit(); PB.emit('photo', img);
  };

  /* ---------- Brushes: erase or restore parts of a photo, or paint an area to edit ---------- */
  var brush = null;
  function liveMask(img, kind) {
    var nat = natural(img), s = Math.min(1, 2048 / Math.max(nat[0], nat[1])), w = Math.max(1, Math.round(nat[0] * s)), h = Math.max(1, Math.round(nat[1] * s));
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    var url = kind === 'alpha' ? maskUrls(img).alpha : kind === 'area' ? img.pbArea : null;
    var el = maskEl(url);
    x.fillStyle = kind === 'alpha' ? '#fff' : '#000'; x.fillRect(0, 0, w, h);
    if (el) x.drawImage(el, 0, 0, w, h);
    c._pbVer = 1;
    return c;
  }
  // Screen point to mask pixel, following the photo's position, crop, rotation, flip and straightening.
  function toMask(img, e, mask) {
    var pt = canvas.getPointer(e), inv = fabric.util.invertTransform(img.calcTransformMatrix());
    var lp = fabric.util.transformPoint(pt, inv), nat = natural(img);
    var x = lp.x + img.width / 2 + (img.cropX || 0), y = lp.y + img.height / 2 + (img.cropY || 0);
    if (img.pbStraighten) {
      var a = -img.pbStraighten * Math.PI / 180, cs = coverScale(nat[0], nat[1], img.pbStraighten);
      var dx = x - nat[0] / 2, dy = y - nat[1] / 2, ca = Math.cos(a), sa = Math.sin(a);
      x = (ca * dx - sa * dy) / cs + nat[0] / 2; y = (sa * dx + ca * dy) / cs + nat[1] / 2;
    }
    var k = mask.width / nat[0];
    return { x: x * k, y: y * k, k: k / Math.abs(img.scaleX * (state.zoom || 1)) };
  }
  function stamp(b, p) {
    var x = b.mask.getContext('2d'), r = b.size / 2 * p.k;
    var on = b.mode === 'restore' || b.mode === 'paint';
    var col = on ? '255,255,255' : '0,0,0';
    var g = x.createRadialGradient(p.x, p.y, r * b.hard, p.x, p.y, r);
    g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, r, 0, Math.PI * 2); x.fill();
  }
  function strokeTo(b, p) {
    var l = b.last;
    if (!l) { stamp(b, p); b.last = p; return; }
    var dx = p.x - l.x, dy = p.y - l.y, dist = Math.sqrt(dx * dx + dy * dy), step = Math.max(0.5, b.size * p.k * 0.12), n = Math.max(1, Math.ceil(dist / step));
    for (var i = 1; i <= n; i++) stamp(b, { x: l.x + dx * i / n, y: l.y + dy * i / n, k: p.k });
    b.last = p;
  }
  var raf = 0;
  function redraw() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; if (!brush) return; brush.mask._pbVer = (brush.mask._pbVer || 0) + 1; P.render(brush.img, { preview: true }); canvas.requestRenderAll(); });
  }
  function moveCursor(e) {
    var cur = PB.$('#brushCursor'); if (!cur || !brush) return;
    var d = brush.size;
    cur.style.width = cur.style.height = d + 'px';
    cur.style.left = (e.clientX - d / 2) + 'px'; cur.style.top = (e.clientY - d / 2) + 'px';
    cur.hidden = false;
  }
  function onDown(e) {
    if (!brush || e.button > 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    brush.down = true; brush.last = null;
    try { brush.el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    strokeTo(brush, toMask(brush.img, e, brush.mask)); redraw();
  }
  function onMove(e) {
    if (!brush) return;
    moveCursor(e);
    if (!brush.down) return;
    e.preventDefault(); e.stopImmediatePropagation();
    strokeTo(brush, toMask(brush.img, e, brush.mask)); redraw();
  }
  function onUp(e) { if (!brush || !brush.down) return; e.stopImmediatePropagation(); brush.down = false; brush.last = null; brush.changed = true; }
  function onLeave() { var cur = PB.$('#brushCursor'); if (cur) cur.hidden = true; }
  function block(e) { if (brush) { e.stopImmediatePropagation(); e.preventDefault(); } }
  P.brushing = function () { return brush ? brush.kind : null; };
  P.brushState = function () { return brush; };
  P.startBrush = function (img, kind, mode) {
    if (!isImage(img)) return;
    if (brush) P.endBrush(true);
    if (PB.cropping) PB.endCrop(true);
    var mask = liveMask(img, kind), key = kind === 'heal' ? 'area' : kind;
    img._pbLive = img._pbLive || {};
    img._pbLive[key] = mask;
    var saved = { pbMask: img.pbMask, pbArea: img.pbArea, selectable: img.selectable, evented: img.evented };
    if (kind === 'alpha' && !img.pbMask) img.pbMask = 'live';
    if (kind === 'area' && !img.pbArea) img.pbArea = 'live';
    img._pbView = kind === 'alpha' ? { ghost: (mode || 'erase') === 'restore' } : { area: true };
    var el = canvas.upperCanvasEl;
    brush = { img: img, kind: kind, key: key, mode: mode || (kind === 'alpha' ? 'erase' : 'paint'), size: 48, hard: kind === 'heal' ? 0.8 : 0.55, mask: mask, saved: saved, el: el };
    canvas.discardActiveObject();
    canvas.selection = false;
    canvas.getObjects().forEach(function (o) { o._pbWasEvented = o.evented; o.evented = false; });
    el.addEventListener('pointerdown', onDown, true); el.addEventListener('pointermove', onMove, true);
    el.addEventListener('pointerup', onUp, true); el.addEventListener('pointercancel', onUp, true); el.addEventListener('pointerleave', onLeave, true);
    el.addEventListener('mousedown', block, true); el.addEventListener('mousemove', block, true); el.addEventListener('mouseup', block, true);
    el.addEventListener('touchstart', block, true); el.addEventListener('touchmove', block, true);
    document.body.classList.add('is-brushing');
    P.render(img, { preview: true }); canvas.requestRenderAll();
    PB.emit('brush', kind);
  };
  P.setBrush = function (k, v) {
    if (!brush) return;
    brush[k] = v;
    if (k === 'mode' && brush.kind === 'alpha') { brush.img._pbView = { ghost: v === 'restore' }; P.render(brush.img, { preview: true }); canvas.requestRenderAll(); }
  };
  P.resetBrush = function () {
    if (!brush) return;
    var x = brush.mask.getContext('2d');
    x.fillStyle = brush.kind === 'alpha' ? '#fff' : '#000'; x.fillRect(0, 0, brush.mask.width, brush.mask.height);
    brush.changed = brush.kind !== 'heal';
    if (brush.kind === 'alpha' && brush.img.pbSubject && brush.saved.pbMask) {
      var el = maskEl(brush.img.pbSubject); if (el) x.drawImage(el, 0, 0, brush.mask.width, brush.mask.height);
    }
    if (brush.kind !== 'heal') brush.changed = true;
    redraw();
  };
  P.endBrush = function (apply) {
    if (!brush) return;
    var b = brush; brush = null;
    var el = b.el;
    el.removeEventListener('pointerdown', onDown, true); el.removeEventListener('pointermove', onMove, true);
    el.removeEventListener('pointerup', onUp, true); el.removeEventListener('pointercancel', onUp, true); el.removeEventListener('pointerleave', onLeave, true);
    el.removeEventListener('mousedown', block, true); el.removeEventListener('mousemove', block, true); el.removeEventListener('mouseup', block, true);
    el.removeEventListener('touchstart', block, true); el.removeEventListener('touchmove', block, true);
    canvas.getObjects().forEach(function (o) { if (o._pbWasEvented !== undefined) { o.evented = o._pbWasEvented; delete o._pbWasEvented; } });
    canvas.selection = true;
    var cur = PB.$('#brushCursor'); if (cur) cur.hidden = true;
    document.body.classList.remove('is-brushing');
    var img = b.img;
    delete img._pbView;
    var heal = b.kind === 'heal' && apply && b.changed ? b.mask : null;
    if (b.kind === 'heal') {
      img.pbMask = b.saved.pbMask; img.pbArea = b.saved.pbArea;
    } else if (apply && b.changed) {
      var url = b.mask.toDataURL('image/png');
      maskCache[url] = { el: b.mask, ok: true, wait: [] };
      if (b.kind === 'alpha') img.pbMask = url; else img.pbArea = url;
    } else {
      img.pbMask = b.saved.pbMask; img.pbArea = b.saved.pbArea;
    }
    if (img._pbLive) delete img._pbLive[b.key];
    P.render(img);
    if (canvas.getObjects().indexOf(img.group || img) > -1) canvas.setActiveObject(img.group || img);
    canvas.requestRenderAll();
    if (apply && b.changed && !heal) PB.commit();
    PB.emit('brush', null);
    PB.emit('photo', img);
    // Magic eraser: the brushed area is filled once the brush closes.
    if (heal && P.heal) P.heal(img, heal);
  };
  document.addEventListener('keydown', function (e) {
    if (!brush) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); P.endBrush(false); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); P.endBrush(true); }
    else if (e.key === '[' || e.key === ']') { e.preventDefault(); brush.size = clamp(brush.size + (e.key === ']' ? 8 : -8), 6, 300); PB.emit('brush', brush.kind); }
  }, true);

  /* ---------- Photo shadows ---------- */
  var SHADOWS = P.SHADOWS = [
    ['none', 'None'], ['glow', 'Glow'], ['drop', 'Drop'], ['outline', 'Outline'], ['curved', 'Curved'], ['lift', 'Page lift'], ['angled', 'Angled'], ['backdrop', 'Backdrop']
  ];
  var SHADOW_DEF = P.SHADOW_DEF = {
    glow: { size: 30, blur: 50, color: '#000000', intensity: 60 },
    drop: { blur: 40, angle: -45, distance: 30, color: '#000000', intensity: 50 },
    outline: { size: 20, color: '#000000', intensity: 100 },
    curved: { blur: 20, distance: 80, curve: 50, color: '#000000', intensity: 60 },
    lift: { blur: 20, distance: 60, curve: 40, color: '#000000', intensity: 60 },
    angled: { blur: 20, rotation: 30, color: '#000000', intensity: 40 },
    backdrop: { blur: 20, direction: -45, color: '#000000', intensity: 30 }
  };
  P.SHADOW_CTRL = {
    glow: [['size', 'Size', 0, 100], ['blur', 'Blur', 0, 100], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    drop: [['blur', 'Blur', 0, 100], ['angle', 'Angle', -180, 180], ['distance', 'Distance', 0, 100], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    outline: [['size', 'Size', 1, 100], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    curved: [['blur', 'Blur', 0, 100], ['distance', 'Distance', 0, 100], ['curve', 'Curve', 0, 100], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    lift: [['blur', 'Blur', 0, 100], ['distance', 'Distance', 0, 100], ['curve', 'Curve', 0, 100], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    angled: [['blur', 'Blur', 0, 100], ['rotation', 'Rotation', -60, 60], ['intensity', 'Intensity', 0, 100], ['color', 'Color']],
    backdrop: [['blur', 'Blur', 0, 100], ['direction', 'Direction', -180, 180], ['intensity', 'Intensity', 0, 100], ['color', 'Color']]
  };
  var CUSTOM = { glow: 1, outline: 1, curved: 1, lift: 1, angled: 1, backdrop: 1 };
  // Older designs: {blur, offset, dir, transparency}.
  P.shadowOpts = function (o, name) {
    var def = SHADOW_DEF[name] || {}, cur = o.pbEffectOpts || {};
    var out = Object.assign({}, def);
    if (o.pbEffect === name) Object.keys(cur).forEach(function (k) { if (cur[k] != null) out[k] = cur[k]; });
    if (cur.transparency != null && cur.intensity == null && o.pbEffect === name) out.intensity = 100 - cur.transparency;
    if (cur.offset != null && cur.distance == null && o.pbEffect === name) out.distance = cur.offset;
    if (cur.dir != null && cur.angle == null && o.pbEffect === name) out.angle = cur.dir;
    return out;
  };
  P.applyShadow = function (o, name, opts) {
    if (!o) return;
    if (!name || name === 'none') {
      o.set({ pbEffect: null, pbEffectOpts: null, shadow: null });
      if (o.pbOutline) o.set({ stroke: null, strokeWidth: 0, pbOutline: false });
      o.dirty = true; return;
    }
    opts = Object.assign({}, SHADOW_DEF[name], opts || {});
    if (o.pbOutline && name !== 'outline') o.set({ stroke: null, strokeWidth: 0, pbOutline: false });
    o.set({ pbEffect: name, pbEffectOpts: opts });
    if (name === 'drop') {
      var b = PB.base(), d = opts.angle * Math.PI / 180, off = opts.distance * b * 0.6;
      o.set('shadow', new fabric.Shadow({ color: PB.rgba(opts.color, opts.intensity / 100), blur: opts.blur * b, offsetX: Math.cos(d) * off, offsetY: -Math.sin(d) * off }));
    } else if (name === 'outline' && !isImage(o)) {
      o.set({ shadow: null, stroke: PB.rgba(opts.color, opts.intensity / 100), strokeWidth: Math.max(2, opts.size * PB.base() * 0.4), pbOutline: true, paintFirst: 'stroke' });
    } else if (name === 'glow' && !isImage(o)) {
      o.set('shadow', new fabric.Shadow({ color: PB.rgba(opts.color, opts.intensity / 100), blur: (opts.blur + opts.size) * PB.base() * 1.2, offsetX: 0, offsetY: 0 }));
    } else o.set('shadow', null);
    o.dirty = true;
  };
  // Photos get the full set of drawn shadows; shapes and text keep Fabric's own shadow or border.
  P.customShadow = function (o) { return !!(o && isImage(o) && o.pbEffect && CUSTOM[o.pbEffect]); };
  function devScale(ctx) { var m = ctx.getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); }
  // Fill a path blurred, using the shadow of a copy drawn far away so only the blur shows.
  function blurFill(ctx, path, color, blurDev, image) {
    var m = ctx.getTransform(), det = m.a * m.d - m.b * m.c; if (!det) return;
    var FAR = 30000, lx = m.d * FAR / det, ly = -m.b * FAR / det;
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = Math.max(0, blurDev); ctx.shadowOffsetX = FAR; ctx.shadowOffsetY = 0;
    ctx.translate(-lx, -ly);
    if (image) ctx.drawImage(image.c, image.x, image.y, image.w, image.h);
    else { path(ctx); ctx.fillStyle = '#000'; ctx.fill(); }
    ctx.restore();
  }
  function silhouette(o, spread, w, h) {
    // Alpha outline of the visible part of a photo, grown by `spread` (in object units).
    var el = o._element; if (!el) return null;
    var key = [o._element === o._pbOutF ? 'f' : o._element === o._pbOutP ? 'p' : 's', el.width, el.height, o.cropX, o.cropY, w, h, Math.round(spread * 10), o._pbSilVer || 0].join(':');
    if (o._pbSil && o._pbSil.key === key) return o._pbSil;
    var k = Math.min(1, 480 / Math.max(w, h)), pad = Math.ceil(spread * k) + 2;
    var cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
    var base = document.createElement('canvas'); base.width = cw; base.height = ch;
    var bx = base.getContext('2d'), fsx = o._filterScalingX || 1, fsy = o._filterScalingY || 1;
    try { bx.drawImage(el, (o.cropX || 0) * fsx, (o.cropY || 0) * fsy, w * fsx, h * fsy, 0, 0, cw, ch); } catch (e) { return null; }
    var c = document.createElement('canvas'); c.width = cw + pad * 2; c.height = ch + pad * 2;
    var x = c.getContext('2d'), r = spread * k, steps = r > 0.5 ? Math.max(8, Math.min(32, Math.round(r * 2.5))) : 0;
    x.drawImage(base, pad, pad);
    for (var i = 0; i < steps; i++) { var a = i / steps * Math.PI * 2; x.drawImage(base, pad + Math.cos(a) * r, pad + Math.sin(a) * r); }
    if (steps) for (i = 0; i < steps; i++) { var a2 = (i + 0.5) / steps * Math.PI * 2; x.drawImage(base, pad + Math.cos(a2) * r * 0.6, pad + Math.sin(a2) * r * 0.6); }
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    o._pbSil = { key: key, c: c, x: -w / 2 - pad / k, y: -h / 2 - pad / k, w: c.width / k, h: c.height / k };
    return o._pbSil;
  }
  function tintCanvas(sil, color) {
    var c = document.createElement('canvas'); c.width = sil.c.width; c.height = sil.c.height;
    var x = c.getContext('2d'); x.drawImage(sil.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  P.drawShadow = function (o, ctx) {
    var name = o.pbEffect, op = P.shadowOpts(o, name);
    var w = o.width, h = o.height, sx = Math.abs(o.scaleX || 1), sy = Math.abs(o.scaleY || 1);
    var minSide = Math.min(w * sx, h * sy), dev = devScale(ctx), unit = 1 / ((sx + sy) / 2);
    var color = PB.rgba(op.color || '#000', (op.intensity == null ? 50 : op.intensity) / 100);
    var blurPx = (op.blur || 0) / 100 * minSide * 0.12, blurDev = blurPx * dev * unit;
    var clipped = isImage(o) && ((o.pbClip && o.pbClip !== 'rect') || o.pbRadius);
    var rectPath = function (c) { if (isImage(o) && clipped) PB.clipPath(c, o); else { c.beginPath(); c.rect(-w / 2, -h / 2, w, h); } };
    ctx.save();
    if (name === 'glow' || name === 'outline') {
      var spread = (op.size || 0) / 100 * minSide * (name === 'outline' ? 0.06 : 0.08) * unit;
      if (clipped || !isImage(o)) {
        ctx.lineJoin = 'round';
        var p = function (c) { rectPath(c); };
        if (name === 'glow') {
          blurFill(ctx, function (c) { p(c); c.lineWidth = spread * 2; c.strokeStyle = '#000'; c.stroke(); }, color, blurDev + 1);
          blurFill(ctx, p, color, blurDev + 1);
        } else { p(ctx); ctx.lineWidth = spread * 2; ctx.strokeStyle = color; ctx.stroke(); }
      } else {
        var sil = silhouette(o, spread, w, h);
        if (sil) {
          if (name === 'glow') blurFill(ctx, null, color, blurDev + 1, sil);
          else {
            if (!sil.tint || sil.tintColor !== color) { sil.tint = tintCanvas(sil, color); sil.tintColor = color; }
            ctx.drawImage(sil.tint, sil.x, sil.y, sil.w, sil.h);
          }
        }
      }
    } else if (name === 'curved' || name === 'lift') {
      var dist = (op.distance || 0) / 100 * minSide * 0.18 * unit, curve = (op.curve || 0) / 100;
      var depth = h * 0.06 + dist;
      blurFill(ctx, function (c) {
        c.beginPath();
        if (name === 'curved') {
          // A shadow that bows downward under the middle, like a curled photo.
          c.moveTo(-w / 2 + w * 0.02, h / 2 - depth);
          c.lineTo(w / 2 - w * 0.02, h / 2 - depth);
          c.quadraticCurveTo(w / 2, h / 2 + dist * 0.2, w / 2 - w * 0.04, h / 2 + dist * 0.25);
          c.quadraticCurveTo(0, h / 2 + dist * (0.25 + curve * 1.2), -w / 2 + w * 0.04, h / 2 + dist * 0.25);
          c.quadraticCurveTo(-w / 2, h / 2 + dist * 0.2, -w / 2 + w * 0.02, h / 2 - depth);
        } else {
          // Corners lifted: shadow peeks out at the two bottom corners.
          c.moveTo(-w / 2 + w * 0.03, h / 2 - depth);
          c.lineTo(w / 2 - w * 0.03, h / 2 - depth);
          c.lineTo(w / 2 - w * 0.02, h / 2 + dist * 0.6);
          c.quadraticCurveTo(0, h / 2 + dist * (0.6 - curve * 0.55) - depth * curve * 0.3, -w / 2 + w * 0.02, h / 2 + dist * 0.6);
        }
        c.closePath();
      }, color, blurDev + 1);
    } else if (name === 'angled') {
      var rot = (op.rotation || 0) * Math.PI / 180;
      blurFill(ctx, function (c) {
        c.beginPath();
        c.save(); c.translate(0, h / 2); c.transform(1, 0, Math.tan(rot), 0.55, 0, 0); c.translate(0, -h / 2);
        c.rect(-w / 2, -h / 2, w, h); c.restore();
      }, color, blurDev + 1);
    } else if (name === 'backdrop') {
      var dir = (op.direction == null ? -45 : op.direction) * Math.PI / 180, off = minSide * 0.06 * unit;
      blurFill(ctx, function (c) { c.save(); c.translate(Math.cos(dir) * off, -Math.sin(dir) * off); rectPath(c); c.restore(); }, color, blurDev + 1);
    }
    ctx.restore();
  };
  function wrapDraw(proto) {
    var orig = proto.drawObject;
    proto.drawObject = function (ctx, forClipping) {
      if (!forClipping && P.customShadow(this)) { try { P.drawShadow(this, ctx); } catch (e) { console.error(e); } }
      return orig.apply(this, arguments);
    };
    var origCache = proto.shouldCache;
    proto.shouldCache = function () {
      if (P.customShadow(this)) { this.ownCaching = false; return false; }
      return origCache.apply(this, arguments);
    };
  }
  wrapDraw(fabric.Object.prototype);
  if (fabric.Group && fabric.Group.prototype.drawObject !== fabric.Object.prototype.drawObject) wrapDraw(fabric.Group.prototype);
})();
