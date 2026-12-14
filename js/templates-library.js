/* Pixboard template library: thousands of extra templates.
 * Loaded after the editor starts (see PB.loadTemplateLibrary in panels.js), so the first paint stays fast.
 * Every template here is generated from four ingredients: a layout, a color palette, a font pairing and
 * a piece of copy. Each (copy, layout) pair is used once per category, and the palette and fonts are
 * picked per pair, so neighbouring templates never repeat the same look.
 * All copy, layouts and palettes are original to Pixboard. Photos are the same Picsum (Unsplash license)
 * photos the base templates use, plus Pexels photos (Pexels License) for the photo templates, which load
 * from the Pexels image CDN. PHOTO_CREDITS.md lists the source page of each Pexels photo.
 */
(function () {
  'use strict';
  var K = window.PIX_TPL_KIT;
  if (!K || window.PIX_TEMPLATE_LIBRARY) return;
  var T = K.T, R = K.R, C = K.C, POLY = K.POLY, PATH = K.PATH, IMG = K.IMG, lin = K.lin, fit = fitW, photo = K.photo, L0 = K.L;

  /* ---------- Colors ---------- */
  function rgb(c) {
    if (!c) return [0, 0, 0];
    if (c.charAt(0) === '#') {
      var h = c.slice(1); if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    var m = c.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
  }
  function lum(c) { var v = rgb(c); return (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255; }
  // Readable text color on top of a fill.
  function on(c) { return lum(c) > 0.6 ? '#1d2230' : '#ffffff'; }
  function alpha(c, a) { var v = rgb(c); return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')'; }

  var P = Object.assign({}, K.P, {
    terracotta: { bg: '#e07a5f', bg2: '#f2cc8f', ink: '#2f3047', accent: '#3d405b', accent2: '#81b29a' },
    sage: { bg: '#e3eadf', bg2: '#cad8c3', ink: '#28362a', accent: '#4f7552', accent2: '#d98f5c' },
    navygold: { bg: '#0f1c3f', bg2: '#1d3263', ink: '#f6f1e7', accent: '#e3b448', accent2: '#f6f1e7' },
    peach: { bg: '#ffe5d4', bg2: '#ffcfb3', ink: '#4a2c2a', accent: '#f25c45', accent2: '#2a9d8f' },
    electric: { bg: '#0d0221', bg2: '#2a1458', ink: '#ffffff', accent: '#ff2a6d', accent2: '#05d9e8' },
    candy: { bg: '#ffd6ff', bg2: '#e7c6ff', ink: '#3c096c', accent: '#ff006e', accent2: '#3a86ff' },
    olive: { bg: '#f1efe4', bg2: '#e2dfcc', ink: '#33361f', accent: '#5f6b3a', accent2: '#cb997e' },
    teal: { bg: '#004e64', bg2: '#0088a8', ink: '#ffffff', accent: '#ffd23f', accent2: '#9fffcb' },
    rosegold: { bg: '#2b1d1f', bg2: '#4a3033', ink: '#fbe9e4', accent: '#e8a598', accent2: '#fbe9e4' },
    citrus: { bg: '#fefae0', bg2: '#faedcd', ink: '#283618', accent: '#f77f00', accent2: '#606c38' },
    paper: { bg: '#fffdf7', bg2: '#f3efe4', ink: '#1a1a1a', accent: '#1a1a1a', accent2: '#ff4d2e' },
    dusk: { bg: '#2e1a47', bg2: '#5b3a8c', ink: '#f3e8ff', accent: '#c77dff', accent2: '#ffd6a5' },
    aqua: { bg: '#e0fbfc', bg2: '#c2f0f2', ink: '#253237', accent: '#ee6c4d', accent2: '#3d5a80' },
    espresso: { bg: '#3e2723', bg2: '#5d4037', ink: '#efebe9', accent: '#d7a86e', accent2: '#bcaaa4' },
    neon: { bg: '#111111', bg2: '#262626', ink: '#f5f5f5', accent: '#c6ff00', accent2: '#00e5ff' },
    pastel: { bg: '#f8f1ff', bg2: '#e3f2fd', ink: '#37306b', accent: '#8f6bff', accent2: '#ff8fa3' },
    crimson: { bg: '#fff8f0', bg2: '#f6e6d6', ink: '#2b2d42', accent: '#d90429', accent2: '#2b2d42' },
    emerald: { bg: '#064e3b', bg2: '#047857', ink: '#ecfdf5', accent: '#fbbf24', accent2: '#a7f3d0' },
    denim: { bg: '#e8eef6', bg2: '#d3deec', ink: '#1f2a44', accent: '#3b5ba5', accent2: '#e87a5d' },
    marigold: { bg: '#f9a620', bg2: '#ffd449', ink: '#2c1e00', accent: '#2c1e00', accent2: '#ffffff' },
    plum: { bg: '#4a1942', bg2: '#893168', ink: '#fdf0f5', accent: '#ffc2d4', accent2: '#f7b267' },
    ice: { bg: '#f0f6fb', bg2: '#dbe9f4', ink: '#16324f', accent: '#16324f', accent2: '#2ec4b6' },
    carbon: { bg: '#22223b', bg2: '#4a4e69', ink: '#f2e9e4', accent: '#c9ada7', accent2: '#9a8c98' },
    fiesta: { bg: '#ff4d6d', bg2: '#ff8fa3', ink: '#ffffff', accent: '#590d22', accent2: '#ffd166' },
    spruce: { bg: '#f4f1de', bg2: '#e9e5cb', ink: '#1d3557', accent: '#e63946', accent2: '#457b9d' },
    cobalt: { bg: '#1e3fbf', bg2: '#2f5cf0', ink: '#ffffff', accent: '#ffcf3f', accent2: '#ff7eb6' },
    sand: { bg: '#efe6d8', bg2: '#e2d3bd', ink: '#3b2f2a', accent: '#a0522d', accent2: '#556b2f' },
    bubblegum: { bg: '#ff9ecd', bg2: '#ffc6e2', ink: '#2d0a31', accent: '#2d0a31', accent2: '#ffffff' },
    midnight: { bg: '#0b132b', bg2: '#1c2541', ink: '#ffffff', accent: '#5bc0be', accent2: '#ffb4a2' },
    clay: { bg: '#f6ede4', bg2: '#ecd9c6', ink: '#3a2618', accent: '#b5543a', accent2: '#2f5d62' }
  });
  Object.keys(P).forEach(function (k) {
    var p = P[k];
    if (!p.soft) p.soft = alpha(p.accent, 0.14);
    p.dark = lum(p.bg) < 0.5;
  });

  /* ---------- Font pairings ---------- */
  var F = Object.assign({}, K.F, {
    poster: { h: 'Archivo Black', hw: 'normal', b: 'Archivo' },
    spartan: { h: 'League Spartan', hw: '900', b: 'Lexend' },
    fat: { h: 'Abril Fatface', hw: 'normal', b: 'Lato', wk: 0.64 },
    bodoni: { h: 'Bodoni Moda', hw: 'bold', b: 'Raleway', serif: true },
    fraunces: { h: 'Fraunces', hw: '900', b: 'Manrope', serif: true },
    oswald: { h: 'Oswald', hw: '700', b: 'Lato', cond: true },
    poppins: { h: 'Poppins', hw: '800', b: 'Poppins' },
    sora: { h: 'Sora', hw: '800', b: 'Inter' },
    pacifico: { h: 'Pacifico', hw: 'normal', b: 'Quicksand', serif: true },
    dancing: { h: 'Dancing Script', hw: '700', b: 'Lora', script: true },
    lobster: { h: 'Lobster', hw: 'normal', b: 'Open Sans', serif: true },
    prata: { h: 'Prata', hw: 'normal', b: 'Mulish', serif: true },
    bungee: { h: 'Bungee', hw: 'normal', b: 'Rubik', wk: 0.7 },
    mono: { h: 'Space Mono', hw: 'bold', b: 'Space Mono' },
    kanit: { h: 'Kanit', hw: '900', b: 'Kanit' },
    merri: { h: 'Merriweather', hw: '900', b: 'Figtree', serif: true },
    amatic: { h: 'Amatic SC', hw: '700', b: 'Josefin Sans', cond: true },
    titan: { h: 'Titan One', hw: 'normal', b: 'Nunito', wk: 0.64 },
    parisienne: { h: 'Parisienne', hw: 'normal', b: 'Cormorant Garamond', script: true },
    bangers: { h: 'Bangers', hw: 'normal', b: 'Roboto', cond: true },
    zilla: { h: 'Zilla Slab', hw: 'bold', b: 'Work Sans', serif: true },
    kalam: { h: 'Kalam', hw: '700', b: 'Nunito' },
    raleway: { h: 'Raleway', hw: '900', b: 'Raleway' },
    lora: { h: 'Lora', hw: '700', b: 'Lato', serif: true },
    rubik: { h: 'Rubik', hw: '900', b: 'Rubik' }
  });

  /* ---------- Shared bits ---------- */
  function U(W, H) { return Math.min(W, H) / 1080; }
  function isLand(W, H) { return W > H * 1.2; }
  // Like the kit's fit, but also checks word by word that the text really fits in the planned lines.
  function fitW(str, w, max, f, n) {
    n = n || 1;
    var s = K.fit(str, w, max, f, n);
    var k = f && f.wk ? f.wk : f && (f.cond || f.script) ? 0.42 : f && f.serif ? 0.52 : 0.58, word = 0;
    String(str).split(/\s+/).forEach(function (x) { word = Math.max(word, x.length); });
    for (var i = 0; i < 16 && (textH(str, s, w, f, 1) > n * s * 1.001 || word * k * 1.05 * s > w); i++) s *= 0.93;
    return K.fit(str, w, s, f, n);
  }
  function isTall(W, H) { return H > W * 1.25; }
  function lines(W, H) { return isTall(W, H) ? 3 : 2; }
  function headLH(f) { return f.cond ? 0.92 : f.script ? 1.15 : 1.04; }
  // Rough height of a block of text, for stacking.
  function textH(str, size, width, f, lh) {
    var k = f && f.wk ? f.wk : f && f.cond ? 0.42 : f && f.script ? 0.42 : f && f.serif ? 0.52 : 0.58;
    // Wrap word by word, so a long word that drops to the next line is counted.
    var n = 0, cw = k * 1.05 * size, per = Math.max(1, Math.floor(Math.max(1, width) / cw));
    String(str || '').split('\n').forEach(function (l) {
      var len = 0, rows = 1;
      l.split(' ').forEach(function (w) {
        var add = (len ? 1 : 0) + w.length;
        if (len && len + add > per) { rows++; len = w.length; } else len += add;
      });
      n += rows;
    });
    return n * size * (lh || 1.16);
  }
  // Largest size (up to max) that fits the text in a box, trying up to maxLines lines.
  function fitBox(str, w, h, max, f, maxLines) {
    var best = 8;
    for (var n = 1; n <= (maxLines || 3); n++) {
      var s = fit(str, w, max, f, n), hh = textH(str, s, w, f, headLH(f));
      if (hh > h) s = s * h / hh;
      if (s > best) best = s;
    }
    return Math.max(8, Math.min(max, fit(str, w, best, f, maxLines || 3)));
  }
  function button(o, label, x, y, w, h, fill, f, u, opts) {
    opts = opts || {};
    var r = opts.square ? 8 * u : h / 2;
    o.push(R({ left: x, top: y, width: w, height: h, rx: r, ry: r, fill: fill, stroke: opts.stroke || null, strokeWidth: opts.stroke ? 4 * u : 0 }));
    var fs = Math.min(h * 0.38, fit(label, w * 0.86, h * 0.38, null, 1));
    o.push(T(opts.upper === false ? label : label.toUpperCase(), { left: x, top: y + (h - fs * 1.16) / 2, width: w, fontFamily: f.b, fontWeight: 'bold', fontSize: fs,
      fill: opts.ink || on(fill), textAlign: 'center', charSpacing: opts.upper === false ? 0 : 120 }));
  }
  function btnW(label, u, min) { return Math.max(min || 260 * u, (label.length * 22 + 110) * u); }
  function starPts(n, inner, cx, cy, r, rot) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = (i * Math.PI) / n + (rot || 0) - Math.PI / 2, rr = i % 2 ? r * inner : r;
      pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    return pts;
  }
  function checkMark(x, y, s, color, sw) {
    return PATH('M 0 ' + (s * 0.55) + ' L ' + (s * 0.38) + ' ' + (s * 0.9) + ' L ' + s + ' ' + (s * 0.12), { left: x, top: y, fill: '', stroke: color, strokeWidth: sw, strokeLineCap: 'round', strokeLineJoin: 'round' });
  }

  /* ---------- New layouts ----------
   * Same contract as the base layouts: (W, H, palette, fonts, copy) returns { background, objects }.
   */
  var L = {};

  // A solid color block (left on wide pages, top otherwise) carries the headline.
  L.stripe = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H);
    var bw = land ? W * 0.46 : W, bh = land ? H : H * 0.5;
    o.push(R({ left: 0, top: 0, width: bw, height: bh, fill: p.accent }));
    var ink = on(p.accent), pad = land ? W * 0.05 : W * 0.08, tw = bw - pad * 2;
    var ts = fit(c.title, tw, 190 * u, f, land ? 3 : 2);
    var th = textH(c.title, ts, tw, f, headLH(f));
    var ty = land ? (H - th) / 2 : bh - th - 70 * u;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: ty - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: ink, charSpacing: 300, opacity: 0.85 }));
    o.push(T(c.title, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    var x2 = land ? bw + W * 0.05 : pad, w2 = land ? W - bw - W * 0.1 : W - pad * 2, y2 = land ? H * 0.3 : bh + 70 * u;
    if (c.sub) o.push(T(c.sub, { left: x2, top: y2, width: w2, fontFamily: f.b, fontSize: fit(c.sub, w2, 42 * u, null, 3), fill: p.ink, lineHeight: 1.35 }));
    if (c.cta) button(o, c.cta, x2, land ? H * 0.62 : H - 190 * u, Math.min(w2, btnW(c.cta, u)), 92 * u, p.accent2, f, u);
    if (c.foot) o.push(T(c.foot, { left: x2, top: H - 90 * u, width: w2, fontFamily: f.b, fontSize: 26 * u, fill: p.ink, opacity: 0.6, textAlign: land ? 'left' : 'right' }));
    return { background: p.bg, objects: o };
  };

  // Four color tiles with the headline in the first one.
  L.tiles = function (W, H, p, f, c) {
    var u = U(W, H), o = [], g = 18 * u, cw = (W - g * 3) / 2, ch = (H - g * 3) / 2;
    var fills = [p.accent, p.bg2, p.bg2, p.accent2];
    for (var i = 0; i < 4; i++) o.push(R({ left: g + (i % 2) * (cw + g), top: g + Math.floor(i / 2) * (ch + g), width: cw, height: ch, rx: 28 * u, ry: 28 * u, fill: fills[i] }));
    var pad = 44 * u, tw = cw - pad * 2, ts = fitBox(c.title, tw, ch - pad * 2 - (c.kicker ? 60 * u : 0), 150 * u, f, 3);
    o.push(T(c.title, { left: g + pad, top: g + ch - textH(c.title, ts, tw, f, headLH(f)) - pad, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), lineHeight: headLH(f) }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: g + pad, top: g + pad, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: on(p.accent), charSpacing: 250, opacity: 0.85 }));
    var r = Math.min(cw, ch) * 0.3;
    o.push(C({ left: g * 2 + cw + cw / 2 - r, top: g + ch / 2 - r, radius: r, fill: p.accent, opacity: 0.9 }));
    o.push(C({ left: g * 2 + cw + cw / 2 - r * 0.45, top: g + ch / 2 - r * 0.45, radius: r * 0.45, fill: p.bg2 }));
    var big = c.num || (c.cta ? c.cta : '');
    if (big) o.push(T(big, { left: g + pad, top: g * 2 + ch + ch / 2 - fit(big, tw, 120 * u, f, 1) * 0.6, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(big, tw, 120 * u, f, 1), fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: g * 2 + cw + pad, top: g * 2 + ch + pad, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 40 * u, null, 4), fill: on(p.accent2), lineHeight: 1.3 }));
    return { background: p.bg, objects: o };
  };

  // Outlined words fill the page behind a solid headline card.
  L.echo = function (W, H, p, f, c) {
    var u = U(W, H), o = [];
    var word = (c.num || c.title.split(/\s+/)[0] || 'NEW').toUpperCase().replace(/[^A-Z0-9%$&!]/g, '') || 'NEW';
    var rowS = Math.min(200 * u, H / 5), rows = Math.ceil(H / (rowS * 1.05)) + 1;
    var row = [word, word, word, word, word, word].join('  ');
    for (var i = 0; i < rows; i++) {
      if (i * rowS * 1.05 - rowS * 0.3 > H) break;
      o.push(T(row, { left: -((i % 2) * rowS * 1.4) - rowS, top: i * rowS * 1.05 - rowS * 0.3, width: W + rowS * 5, fontFamily: f.h, fontWeight: f.hw, fontSize: rowS,
        fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: Math.max(1.5, 3 * u), opacity: 0.35, lineHeight: 1, splitByGrapheme: false }));
    }
    var cw = Math.min(W * 0.84, H * 1.6), tw = cw * 0.84, ts = fit(c.title, tw, 170 * u, f, 2);
    var chh = textH(c.title, ts, tw, f, headLH(f)) + (c.sub ? 130 * u : 70 * u) + (c.kicker ? 60 * u : 0);
    var cx = (W - cw) / 2, cy = (H - chh) / 2;
    o.push(R({ left: cx, top: cy, width: cw, height: chh, rx: 20 * u, ry: 20 * u, fill: p.accent }));
    var y = cy + 40 * u;
    if (c.kicker) { o.push(T(c.kicker.toUpperCase(), { left: cx, top: y, width: cw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: on(p.accent), textAlign: 'center', charSpacing: 300 })); y += 56 * u; }
    o.push(T(c.title, { left: cx + (cw - tw) / 2, top: y, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), textAlign: 'center', lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: cx + (cw - tw) / 2, top: cy + chh - 90 * u, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 34 * u, null, 1), fill: on(p.accent), textAlign: 'center', opacity: 0.9 }));
    return { background: p.bg, objects: o };
  };

  // A photo in an arch with a color arch behind it.
  L.arch = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H);
    var aw = land ? W * 0.34 : W * 0.58, ah = land ? H * 0.8 : Math.min(H * 0.5, aw * 1.3);
    var ax = land ? W * 0.6 : (W - aw) / 2, ay = land ? H * 0.1 : H * 0.08;
    o.push(R({ left: ax + 26 * u, top: ay + 26 * u, width: aw, height: ah, fill: p.accent, rx: aw / 2, ry: aw / 2 }));
    o.push(R({ left: ax + 26 * u, top: ay + 26 * u + aw / 2, width: aw, height: ah - aw / 2, fill: p.accent }));
    o.push(IMG(photo(c.photo || 'flowers', aw, ah), ax, ay, aw, ah, 'arch'));
    var tx = land ? W * 0.07 : W * 0.08, tw = land ? W * 0.46 : W * 0.84, ty = land ? H * 0.28 : ay + ah + 80 * u;
    var ts = fit(c.title, tw, (land ? 140 : 120) * u, f, 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: ty - 56 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, textAlign: land ? 'left' : 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: tx, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: land ? 'left' : 'center', lineHeight: headLH(f) }));
    var sy = ty + textH(c.title, ts, tw, f, headLH(f)) + 24 * u;
    if (c.sub) o.push(T(c.sub, { left: tx, top: sy, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 34 * u, null, 2), fill: p.ink, opacity: 0.8, textAlign: land ? 'left' : 'center', lineHeight: 1.35 }));
    if (c.cta && (land || H - sy > 260 * u)) {
      var bw = btnW(c.cta, u);
      button(o, c.cta, land ? tx : (W - bw) / 2, land ? H * 0.72 : H - 150 * u, bw, 84 * u, p.accent2 === p.ink ? p.accent : p.accent2, f, u);
    }
    return { background: p.bg, objects: o };
  };

  // A tilted ribbon across the middle holds the headline.
  L.ribbon = function (W, H, p, f, c) {
    var u = U(W, H), o = [], a = -6, ar = a * Math.PI / 180;
    var bw = W * 1.5, tw = W * 0.8, ts = fit(c.title, tw, 170 * u, f, 1), bh = ts * 1.9;
    function place(w, h) { return { left: W / 2 - (w / 2) * Math.cos(ar) + (h / 2) * Math.sin(ar), top: H / 2 - (w / 2) * Math.sin(ar) - (h / 2) * Math.cos(ar) }; }
    var b2 = place(bw, bh * 1.25);
    o.push(R(Object.assign({ width: bw, height: bh * 1.25, fill: p.accent2, angle: a, opacity: 0.6 }, b2, { top: b2.top + 30 * u })));
    o.push(R(Object.assign({ width: bw, height: bh, fill: p.accent, angle: a }, place(bw, bh))));
    o.push(T(c.title, Object.assign({ width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), textAlign: 'center', angle: a, lineHeight: 1 }, place(tw, ts * 1.1))));
    var pad = W * 0.08, w2 = W * 0.84;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: H * 0.12, width: w2, fontFamily: f.b, fontWeight: 'bold', fontSize: 32 * u, fill: p.ink, textAlign: 'center', charSpacing: 300 }));
    if (c.num) o.push(T(c.num, { left: pad, top: H * 0.12 + 60 * u, width: w2, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.num, w2, Math.min(200 * u, H * 0.18), f, 1), fill: p.accent, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: H * 0.72, width: w2, fontFamily: f.b, fontSize: fit(c.sub, w2, 38 * u, null, 2), fill: p.ink, textAlign: 'center', lineHeight: 1.3 }));
    if (c.cta && H > W * 0.8) { var bw2 = btnW(c.cta, u); button(o, c.cta, (W - bw2) / 2, H - 170 * u, bw2, 88 * u, p.ink, f, u); }
    return { background: p.bg, objects: o };
  };

  // Retro rays from the middle with the headline on a disc.
  L.sunburst = function (W, H, p, f, c) {
    var u = U(W, H), o = [], cx = W / 2, cy = H * 0.46, n = 18, R2 = Math.max(W, H) * 1.2;
    for (var i = 0; i < n; i++) {
      var a1 = (i * 2) * Math.PI / (n * 2), a2 = (i * 2 + 1) * Math.PI / (n * 2);
      a1 *= 2; a2 *= 2;
      o.push(POLY([{ x: cx, y: cy }, { x: cx + Math.cos(a1) * R2, y: cy + Math.sin(a1) * R2 }, { x: cx + Math.cos(a2) * R2, y: cy + Math.sin(a2) * R2 }], { fill: p.bg2, opacity: 0.9 }));
    }
    var r = Math.min(W, H) * 0.34;
    o.push(C({ left: cx - r - 16 * u, top: cy - r - 16 * u, radius: r + 16 * u, fill: p.accent2 === p.ink ? p.bg : p.accent2 }));
    o.push(C({ left: cx - r, top: cy - r, radius: r, fill: p.accent }));
    var tw = r * 1.5, ts = fit(c.title, tw, 130 * u, f, 3), th = textH(c.title, ts, tw, f, headLH(f));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: cx - tw / 2, top: cy - th / 2 - 52 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: on(p.accent), textAlign: 'center', charSpacing: 250 }));
    o.push(T(c.title, { left: cx - tw / 2, top: cy - th / 2, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), textAlign: 'center', lineHeight: headLH(f) }));
    if (c.sub) {
      var sw = Math.min(W * 0.84, 900 * u), ss = fit(c.sub, sw * 0.88, 34 * u, null, 1);
      o.push(R({ left: (W - sw) / 2, top: H - 160 * u, width: sw, height: 84 * u, rx: 42 * u, ry: 42 * u, fill: p.ink }));
      o.push(T(c.sub, { left: (W - sw) / 2, top: H - 160 * u + (84 * u - ss * 1.16) / 2, width: sw, fontFamily: f.b, fontWeight: 'bold', fontSize: ss, fill: on(p.ink), textAlign: 'center' }));
    }
    return { background: p.bg, objects: o };
  };

  // Dot grids in two corners and a left-aligned headline.
  L.dots = function (W, H, p, f, c) {
    var u = U(W, H), o = [], s = 34 * u, d = 7 * u;
    function grid(x0, y0, color) { for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) o.push(C({ left: x0 + i * s, top: y0 + j * s, radius: d, fill: color })); }
    grid(W - 5 * s - 40 * u, 40 * u, p.accent);
    grid(40 * u, H - 5 * s - 20 * u, p.accent2 === p.ink ? p.accent : p.accent2);
    var pad = W * 0.1, tw = W * 0.78, ts = fit(c.title, tw, 180 * u, f, lines(W, H)), th = textH(c.title, ts, tw, f, headLH(f));
    var ty = H * 0.5 - th / 2 - 30 * u;
    if (c.kicker) o.push(T(c.kicker, { left: pad, top: ty - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 32 * u, fill: p.accent }));
    o.push(T(c.title, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    o.push(R({ left: pad, top: ty + th + 26 * u, width: 140 * u, height: 12 * u, rx: 6 * u, ry: 6 * u, fill: p.accent }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: ty + th + 70 * u, width: tw * 0.9, fontFamily: f.b, fontSize: fit(c.sub, tw * 0.9, 36 * u, null, 2), fill: p.ink, opacity: 0.8, lineHeight: 1.35 }));
    return { background: p.bg, objects: o };
  };

  // Magazine cover style: masthead, rule, big serif headline, photo below or beside.
  L.magazine = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), pad = W * 0.07;
    var mast = (c.foot || c.kicker || 'Issue 01').toUpperCase();
    o.push(T(mast, { left: pad, top: 50 * u, width: W - pad * 2, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: p.ink, charSpacing: 400 }));
    o.push(R({ left: pad, top: 96 * u, width: W - pad * 2, height: 3 * u, fill: p.ink }));
    var tw = land ? W * 0.46 : W - pad * 2, ts = fit(c.title, tw, 170 * u, f, land ? 3 : 2);
    o.push(T(c.title, { left: pad, top: 130 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    var th = textH(c.title, ts, tw, f, headLH(f));
    if (c.sub) o.push(T(c.sub, { left: pad, top: 130 * u + th + 24 * u, width: land ? tw : tw * 0.8, fontFamily: f.b, fontSize: fit(c.sub, tw, 32 * u, null, 2), fill: p.ink, opacity: 0.75, lineHeight: 1.35 }));
    var py = land ? 130 * u : 130 * u + th + (c.sub ? 120 : 50) * u;
    var px = land ? W * 0.58 : pad, pw = land ? W * 0.42 - pad : W - pad * 2, ph = land ? H - py - 60 * u : H - py - 70 * u;
    if (ph > 80 * u) o.push(IMG(photo(c.photo || 'fashion', pw, ph), px, py, pw, ph, '', { pbRadius: 0 }));
    if (c.num && ph > 200 * u) {
      var bs = 150 * u;
      o.push(C({ left: px + pw - bs * 0.8, top: py - bs * 0.3, radius: bs / 2, fill: p.accent }));
      o.push(T(c.num, { left: px + pw - bs * 0.8, top: py - bs * 0.3 + bs / 2 - fit(c.num, bs * 0.8, 52 * u, f, 1) * 0.6, width: bs, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.num, bs * 0.8, 52 * u, f, 1), fill: on(p.accent), textAlign: 'center' }));
    }
    return { background: p.bg, objects: o };
  };

  // A ticket with a perforated stub.
  L.ticket = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = W >= H, m = Math.min(W, H) * 0.08;
    var x = m, y = m, w = W - 2 * m, h = H - 2 * m;
    o.push(R({ left: x, top: y, width: w, height: h, rx: 30 * u, ry: 30 * u, fill: p.bg2 === p.bg ? '#ffffff' : p.bg2, shadow: { color: 'rgba(0,0,0,0.18)', blur: 30 * u, offsetX: 0, offsetY: 12 * u } }));
    var card = p.bg2 === p.bg ? '#ffffff' : p.bg2, ink = on(card);
    var cut = land ? x + w * 0.72 : y + h * 0.72, n = 14, r = 9 * u;
    for (var i = 0; i < n; i++) {
      if (land) o.push(C({ left: cut - r, top: y + 30 * u + i * (h - 60 * u) / (n - 1) - r, radius: r, fill: p.bg }));
      else o.push(C({ left: x + 30 * u + i * (w - 60 * u) / (n - 1) - r, top: cut - r, radius: r, fill: p.bg }));
    }
    var R0 = 36 * u;
    if (land) { o.push(C({ left: cut - R0, top: y - R0, radius: R0, fill: p.bg })); o.push(C({ left: cut - R0, top: y + h - R0, radius: R0, fill: p.bg })); }
    else { o.push(C({ left: x - R0, top: cut - R0, radius: R0, fill: p.bg })); o.push(C({ left: x + w - R0, top: cut - R0, radius: R0, fill: p.bg })); }
    var pad = 60 * u, tx = x + pad, tw = (land ? cut - x : w) - pad * 2, ty = y + pad;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: ty, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, charSpacing: 300 }));
    var ts = fit(c.title, tw, 150 * u, f, 2);
    o.push(T(c.title, { left: tx, top: ty + 56 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    var sy = ty + 56 * u + textH(c.title, ts, tw, f, headLH(f)) + 20 * u;
    if (c.sub) o.push(T(c.sub, { left: tx, top: sy, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 34 * u, null, 3), fill: ink, opacity: 0.8, lineHeight: 1.35 }));
    var stub = c.num || c.cta || 'ADMIT ONE';
    var sx = land ? cut + 20 * u : x, sw = land ? x + w - cut - 40 * u : w, sy2 = land ? y : cut, sh = land ? h : y + h - cut;
    var ss = fit(stub, (land ? sh : sw) * 0.7, 90 * u, f, 1);
    o.push(T(stub.toUpperCase(), land ? { left: sx + sw / 2 + ss * 0.55, top: sy2 + sh / 2 - (sh * 0.8) / 2, width: sh * 0.8, angle: 90, fontFamily: f.h, fontWeight: f.hw, fontSize: ss, fill: p.accent, textAlign: 'center' }
      : { left: sx, top: sy2 + sh / 2 - ss * 0.6, width: sw, fontFamily: f.h, fontWeight: f.hw, fontSize: ss, fill: p.accent, textAlign: 'center' }));
    return { background: p.bg, objects: o };
  };

  // Soft color glows behind a frosted card.
  L.glass = function (W, H, p, f, c) {
    var u = U(W, H), o = [], s = Math.min(W, H);
    o.push(C({ left: -s * 0.15, top: -s * 0.1, radius: s * 0.45, fill: p.accent, opacity: 0.75 }));
    o.push(C({ left: W - s * 0.5, top: H - s * 0.55, radius: s * 0.5, fill: p.accent2, opacity: 0.7 }));
    o.push(C({ left: W * 0.55, top: H * 0.05, radius: s * 0.16, fill: p.bg2, opacity: 0.9 }));
    var cw = Math.min(W * 0.82, H * 1.7), tw = cw * 0.82, ts = fit(c.title, tw, 150 * u, f, lines(W, H));
    var th = textH(c.title, ts, tw, f, headLH(f)), chh = th + (c.kicker ? 70 : 0) * u + (c.sub ? 110 : 0) * u + (c.cta ? 140 : 0) * u + 110 * u;
    chh = Math.min(chh, H * 0.9);
    var cx = (W - cw) / 2, cy = (H - chh) / 2, light = !p.dark;
    o.push(R({ left: cx, top: cy, width: cw, height: chh, rx: 40 * u, ry: 40 * u, fill: light ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.14)', stroke: 'rgba(255,255,255,0.55)', strokeWidth: 2 * u }));
    var ink = light ? p.ink : '#ffffff', y = cy + 55 * u, tx = cx + (cw - tw) / 2;
    if (c.kicker) { o.push(T(c.kicker.toUpperCase(), { left: tx, top: y, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: ink, textAlign: 'center', charSpacing: 300, opacity: 0.8 })); y += 70 * u; }
    o.push(T(c.title, { left: tx, top: y, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, textAlign: 'center', lineHeight: headLH(f) }));
    y += th + 30 * u;
    if (c.sub) { o.push(T(c.sub, { left: tx, top: y, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 32 * u, null, 2), fill: ink, textAlign: 'center', opacity: 0.85 })); y += 90 * u; }
    if (c.cta) { var bw = btnW(c.cta, u); button(o, c.cta, (W - bw) / 2, y + 10 * u, bw, 84 * u, ink, f, u); }
    return { background: lin(W, H, [p.bg, p.bg2]), objects: o };
  };

  // A large quote mark, the quote and who said it.
  L.quote = function (W, H, p, f, c) {
    var u = U(W, H), o = [], pad = W * 0.1, tw = W * 0.8;
    var q = c.title, ts = fit(q, tw, 110 * u, f, isTall(W, H) ? 5 : 4), th = textH(q, ts, tw, f, 1.2);
    var ty = (H - th) / 2 + 40 * u;
    o.push(T('“', { left: pad - 20 * u, top: ty - 330 * u, width: 300 * u, fontFamily: 'Playfair Display', fontWeight: 'bold', fontSize: 420 * u, fill: p.accent, lineHeight: 1, opacity: 0.9 }));
    o.push(T(q, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: 1.2 }));
    var by = Math.min(H - 140 * u, ty + th + 50 * u);
    o.push(R({ left: pad, top: by + 18 * u, width: 60 * u, height: 4 * u, fill: p.accent }));
    if (c.sub) o.push(T(c.sub, { left: pad + 80 * u, top: by, width: tw - 80 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: p.ink, opacity: 0.85 }));
    return { background: p.bg, objects: o };
  };

  // Headline with a checked list of points.
  L.checklist = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), items = c.items || [];
    var pad = W * 0.08, tw = land ? W * 0.38 : W * 0.84, ts = fit(c.title, tw, 140 * u, f, land ? 3 : 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: land ? H * 0.22 : H * 0.07, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, charSpacing: 300 }));
    var ty = land ? H * 0.22 + 56 * u : H * 0.07 + 56 * u;
    o.push(T(c.title, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    var lx = land ? W * 0.52 : pad, lw = land ? W * 0.4 : W * 0.84;
    var top = land ? H * 0.16 : ty + textH(c.title, ts, tw, f, headLH(f)) + 60 * u;
    var n = Math.min(items.length, 5), rowH = Math.min(150 * u, (H * 0.92 - top) / Math.max(1, n));
    for (var i = 0; i < n; i++) {
      var it = items[i].split('|'), y = top + i * rowH, cs = Math.min(64 * u, rowH * 0.55);
      o.push(C({ left: lx, top: y, radius: cs / 2, fill: p.accent }));
      o.push(checkMark(lx + cs * 0.27, y + cs * 0.3, cs * 0.46, on(p.accent), 5 * u));
      var fs = Math.min(40 * u, rowH * 0.3);
      o.push(T(it[0], { left: lx + cs + 26 * u, top: y + (it[1] ? 0 : cs / 2 - fs * 0.6), width: lw - cs - 26 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: fs, fill: p.ink }));
      if (it[1]) o.push(T(it[1], { left: lx + cs + 26 * u, top: y + fs * 1.3, width: lw - cs - 26 * u, fontFamily: f.b, fontSize: fs * 0.72, fill: p.ink, opacity: 0.7 }));
    }
    return { background: p.bg, objects: o };
  };

  // Big circle rising from the bottom edge, photo or color.
  L.rise = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H);
    var r = land ? Math.min(H * 0.62, W * 0.22 - 24 * u) : isTall(W, H) ? W * 0.56 : W * 0.36, cx = land ? W * 0.72 : W / 2, cy = land ? H * 0.62 : H - r * 0.62;
    o.push(C({ left: cx - r - 24 * u, top: cy - r - 24 * u, radius: r + 24 * u, fill: p.accent }));
    if (c.photo) o.push(IMG(photo(c.photo, r * 2, r * 2), cx - r, cy - r, r * 2, r * 2, 'circle'));
    else o.push(C({ left: cx - r, top: cy - r, radius: r, fill: p.accent2 }));
    var tx = land ? W * 0.06 : W * 0.08, tw = land ? W * 0.42 : W * 0.84, ty = land ? H * 0.22 : H * 0.08;
    var ts = land ? fit(c.title, tw, 150 * u, f, 2) : fitBox(c.title, tw, cy - r - 24 * u - ty - 80 * u, 150 * u, f, 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: ty, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, textAlign: land ? 'left' : 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: tx, top: ty + 54 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: land ? 'left' : 'center', lineHeight: headLH(f) }));
    var sy = ty + 54 * u + textH(c.title, ts, tw, f, headLH(f)) + 20 * u;
    if (c.sub && (land || sy < cy - r - 60 * u)) o.push(T(c.sub, { left: tx, top: sy, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 34 * u, null, 2), fill: p.ink, opacity: 0.8, textAlign: land ? 'left' : 'center' }));
    return { background: p.bg, objects: o };
  };

  // A starburst badge with a number, for offers.
  L.badge = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H);
    var r = Math.min(W, H) * (land ? 0.34 : 0.2), cx = land ? W * 0.76 : W - r - 60 * u, cy = land ? H * 0.5 : r + 60 * u;
    o.push(POLY(starPts(16, 0.86, cx, cy, r, 0), { fill: p.accent }));
    var num = c.num || 'NEW', ns = fitBox(num, r * 1.3, r * 1.1, r * 0.6, f, 2);
    o.push(T(num, { left: cx - r * 0.7, top: cy - textH(num, ns, r * 1.4, f, 1) / 2, width: r * 1.4, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: on(p.accent), textAlign: 'center', lineHeight: 1 }));
    var tx = W * 0.07, tw = land ? W * 0.5 : W * 0.86;
    var ty = land ? H * 0.2 : cy + r + 40 * u;
    var bottom = H - (c.cta ? 190 : 60) * u - (c.sub ? 110 : 0) * u;
    var ts = fitBox(c.title, tw, bottom - ty, 200 * u, f, land ? 2 : 3), th = textH(c.title, ts, tw, f, headLH(f));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: land ? ty - 60 * u : 70 * u, width: land ? tw : W - 2 * r - 200 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: tx, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    var sy = ty + th + 24 * u;
    if (c.sub) o.push(T(c.sub, { left: tx, top: sy, width: tw * 0.9, fontFamily: f.b, fontSize: fit(c.sub, tw * 0.9, 36 * u, null, 2), fill: p.ink, opacity: 0.8 }));
    if (c.cta) button(o, c.cta, tx, Math.min(H - 150 * u, sy + (c.sub ? 110 : 20) * u), btnW(c.cta, u), 88 * u, p.ink, f, u);
    return { background: lin(W, H, [p.bg, p.bg2], true), objects: o };
  };

  // Three photos and a headline band.
  L.collage = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), g = 14 * u, ph = c.photos || [c.photo || 'beach', 'sea', 'sky'];
    var bandH = land ? H * 0.3 : H * 0.28, gh = H - bandH - g;
    if (land) {
      o.push(IMG(photo(ph[0], W * 0.55, gh), 0, 0, W * 0.55, gh));
      o.push(IMG(photo(ph[1], W * 0.45 - g, (gh - g) / 2), W * 0.55 + g, 0, W * 0.45 - g, (gh - g) / 2));
      o.push(IMG(photo(ph[2], W * 0.45 - g, (gh - g) / 2), W * 0.55 + g, (gh + g) / 2, W * 0.45 - g, (gh - g) / 2));
    } else {
      var top = gh * 0.6;
      o.push(IMG(photo(ph[0], W, top), 0, 0, W, top));
      o.push(IMG(photo(ph[1], (W - g) / 2, gh - top - g), 0, top + g, (W - g) / 2, gh - top - g));
      o.push(IMG(photo(ph[2], (W - g) / 2, gh - top - g), (W + g) / 2, top + g, (W - g) / 2, gh - top - g));
    }
    var tw = W * 0.84, ts = fit(c.title, tw, Math.min(130 * u, bandH * 0.32), f, 1);
    var by = H - bandH;
    o.push(R({ left: 0, top: by, width: W, height: bandH, fill: p.bg }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: by + bandH * 0.16, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(26 * u, bandH * 0.08), fill: p.accent, textAlign: 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.08, top: by + bandH * 0.32, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.08, top: by + bandH * 0.32 + ts * 1.3, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, Math.min(30 * u, bandH * 0.09), null, 1), fill: p.ink, textAlign: 'center', opacity: 0.8 }));
    return { background: p.bg, objects: o };
  };

  // Steps on a vertical line.
  L.timeline = function (W, H, p, f, c) {
    var u = U(W, H), o = [], items = c.items || [], pad = W * 0.08, tw = W * 0.84;
    var ts = fit(c.title, tw, 120 * u, f, 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: H * 0.05, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: pad, top: H * 0.05 + 50 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    var top = H * 0.05 + 50 * u + textH(c.title, ts, tw, f, headLH(f)) + 60 * u, n = Math.min(items.length, 6);
    var step = (H * 0.94 - top) / Math.max(1, n), lx = pad + 30 * u;
    o.push(R({ left: lx - 3 * u, top: top + 20 * u, width: 6 * u, height: step * (n - 1) + 10 * u, fill: p.ink, opacity: 0.18 }));
    for (var i = 0; i < n; i++) {
      var it = items[i].split('|'), y = top + i * step, dr = 26 * u;
      o.push(C({ left: lx - dr, top: y, radius: dr, fill: i % 2 ? p.accent2 : p.accent }));
      o.push(T(String(i + 1), { left: lx - dr, top: y + dr - 16 * u, width: dr * 2, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: on(i % 2 ? p.accent2 : p.accent), textAlign: 'center' }));
      var fs = Math.min(42 * u, step * 0.3);
      o.push(T(it[0], { left: lx + 60 * u, top: y + 2 * u, width: tw - 90 * u, fontFamily: f.h, fontWeight: f.hw, fontSize: fs, fill: p.ink }));
      if (it[1]) o.push(T(it[1], { left: lx + 60 * u, top: y + fs * 1.35, width: tw - 90 * u, fontFamily: f.b, fontSize: Math.min(28 * u, step * 0.2), fill: p.ink, opacity: 0.75, lineHeight: 1.3 }));
    }
    return { background: p.bg, objects: o };
  };

  // Thick outlines and hard offset shadows.
  L.brutal = function (W, H, p, f, c) {
    var u = U(W, H), o = [], k = '#111111', sw = 6 * u, off = 18 * u;
    var cw = W * 0.8, tw = cw * 0.84, ts = fit(c.title, tw, 170 * u, f, lines(W, H)), th = textH(c.title, ts, tw, f, headLH(f));
    var chh = Math.min(H * 0.6, th + (c.kicker ? 80 : 0) * u + (c.sub ? 110 : 0) * u + 100 * u), cx = (W - cw) / 2, cy = H * 0.42 - chh / 2;
    o.push(R({ left: cx + off, top: cy + off, width: cw, height: chh, fill: k }));
    o.push(R({ left: cx, top: cy, width: cw, height: chh, fill: p.accent2 === '#ffffff' ? p.bg2 : p.accent2, stroke: k, strokeWidth: sw }));
    var card = p.accent2 === '#ffffff' ? p.bg2 : p.accent2, ink = on(card), y = cy + 50 * u, tx = cx + (cw - tw) / 2;
    if (c.kicker) { o.push(T(c.kicker.toUpperCase(), { left: tx, top: y, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: ink, charSpacing: 200 })); y += 70 * u; }
    o.push(T(c.title, { left: tx, top: y, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: tx, top: y + th + 20 * u, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 32 * u, null, 2), fill: ink }));
    if (c.cta) {
      var bw = btnW(c.cta, u), bx = (W - bw) / 2, by = Math.min(H - 150 * u, cy + chh + 80 * u);
      o.push(R({ left: bx + off * 0.6, top: by + off * 0.6, width: bw, height: 90 * u, fill: k }));
      button(o, c.cta, bx, by, bw, 90 * u, p.accent, f, u, { square: true, stroke: k });
    }
    return { background: p.bg, objects: o };
  };

  // Corner brackets for formal pieces.
  L.corners = function (W, H, p, f, c) {
    var u = U(W, H), o = [], m = 60 * u, len = Math.min(W, H) * 0.16, t = 5 * u;
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (q) {
      o.push(R({ left: q[2] > 0 ? q[0] : q[0] - len, top: q[3] > 0 ? q[1] : q[1] - t, width: len, height: t, fill: p.accent }));
      o.push(R({ left: q[2] > 0 ? q[0] : q[0] - t, top: q[3] > 0 ? q[1] : q[1] - len, width: t, height: len, fill: p.accent }));
    });
    var tw = W * 0.72, ts = fit(c.title, tw, 170 * u, f, 2), th = textH(c.title, ts, tw, f, headLH(f));
    var ty = H / 2 - th / 2 - (c.sub ? 40 * u : 0);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.14, top: ty - 80 * u, width: tw, fontFamily: f.b, fontSize: 28 * u, fill: p.ink, textAlign: 'center', charSpacing: 400, opacity: 0.8 }));
    o.push(T(c.title, { left: W * 0.14, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.accent, textAlign: 'center', lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.16, top: ty + th + 40 * u, width: W * 0.68, fontFamily: f.b, fontSize: fit(c.sub, W * 0.68, 34 * u, null, 3), fill: p.ink, textAlign: 'center', lineHeight: 1.4 }));
    if (c.foot) o.push(T(c.foot.toUpperCase(), { left: W * 0.14, top: H - m - 110 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: p.ink, textAlign: 'center', charSpacing: 300, opacity: 0.8 }));
    return { background: lin(W, H, [p.bg, p.bg2], true), objects: o };
  };

  // A giant initial behind the headline.
  L.initial = function (W, H, p, f, c) {
    var u = U(W, H), o = [], letter = (c.title.replace(/[^A-Za-z0-9]/g, '').charAt(0) || 'A').toUpperCase();
    var ls = Math.min(W, H) * 1.05;
    o.push(T(letter, { left: W * 0.5 - ls * 0.2, top: H * 0.5 - ls * 0.62, width: ls, fontFamily: f.h, fontWeight: f.hw, fontSize: ls, fill: p.accent, opacity: 0.22, lineHeight: 1 }));
    var pad = W * 0.08, tw = W * 0.8, ts = fit(c.title, tw, 170 * u, f, lines(W, H)), th = textH(c.title, ts, tw, f, headLH(f));
    var ty = H * 0.56 - th / 2;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: ty - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: ty + th + 30 * u, width: tw * 0.85, fontFamily: f.b, fontSize: fit(c.sub, tw * 0.85, 34 * u, null, 2), fill: p.ink, opacity: 0.8 }));
    if (c.foot) o.push(T(c.foot, { left: pad, top: H - 100 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent }));
    return { background: p.bg, objects: o };
  };

  // Concentric rings with headline above and a line below; good for covers.
  // Tall infographic: a header, then one big numbered step per row filling the page, then a call to action.
  L.steps = function (W, H, p, f, c, alt) {
    var u = W / 800, o = [], pad = 60 * u, tw = W - pad * 2, items = c.items || [];
    var headH = H * 0.24;
    o.push(R({ left: 0, top: 0, width: W, height: headH, fill: p.accent }));
    var ink = on(p.accent), ts = fit(c.title, tw, 76 * u, f, 3), th = textH(c.title, ts, tw, f, headLH(f));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 22 * u, fill: ink, charSpacing: 300, opacity: 0.85 }));
    o.push(T(c.title, { left: pad, top: 120 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: Math.min(headH - 70 * u, 130 * u + th * 1.2), width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 26 * u, null, 2), fill: ink, opacity: 0.9, lineHeight: 1.3 }));
    var top = headH + 60 * u, bottom = H - (c.cta ? 200 : 80) * u, n = Math.max(1, items.length), rowH = (bottom - top) / n;
    var cols = [p.accent, p.accent2 === '#ffffff' || p.accent2 === p.ink ? p.accent : p.accent2];
    items.forEach(function (it, i) {
      var parts = it.split('|'), y = top + i * rowH, d = Math.min(110 * u, rowH * 0.55), col = cols[i % 2];
      if (alt) {
        o.push(R({ left: pad - 24 * u, top: y - 24 * u, width: tw + 48 * u, height: rowH - 24 * u, rx: 24 * u, ry: 24 * u, fill: p.bg2 }));
        o.push(R({ left: pad, top: y, width: d, height: d, rx: 16 * u, ry: 16 * u, fill: col }));
      } else {
        if (i < n - 1) o.push(R({ left: pad + d / 2 - 3 * u, top: y + d, width: 6 * u, height: rowH - d, fill: col, opacity: 0.35 }));
        o.push(C({ left: pad, top: y, radius: d / 2, fill: col }));
      }
      o.push(T(String(i + 1), { left: pad, top: y + d * 0.2, width: d, fontFamily: f.h, fontWeight: f.hw, fontSize: d * 0.5, fill: on(col), textAlign: 'center' }));
      var x = pad + d + 36 * u, w = W - x - pad;
      o.push(T(parts[0], { left: x, top: y + 6 * u, width: w, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(parts[0], w, 56 * u, f, 2), fill: p.ink, lineHeight: 1.1 }));
      if (parts[1]) o.push(T(parts[1], { left: x, top: y + 6 * u + textH(parts[0], fit(parts[0], w, 56 * u, f, 2), w, f, 1.1) + 14 * u, width: w, fontFamily: f.b, fontSize: 32 * u, fill: p.ink, opacity: 0.75, lineHeight: 1.3 }));
    });
    if (c.cta) button(o, c.cta, (W - btnW(c.cta, u)) / 2, H - 150 * u, btnW(c.cta, u), 84 * u, p.accent, f, u);
    return { background: p.bg, objects: o };
  };
  L.steps2 = function (W, H, p, f, c) { return L.steps(W, H, p, f, c, true); };
  L.rings = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H);
    var tx = land ? W * 0.06 : W * 0.08, tw = land ? W * 0.44 : W * 0.84;
    var ts = fit(c.title, tw, 170 * u, f, 2), th = textH(c.title, ts, tw, f, headLH(f));
    // Rings sit beside the text on wide pages and below it on tall ones, never under it.
    var textEnd = H * 0.07 + th + (c.kicker ? 70 * u : 0);
    var R0 = land ? Math.min(W, H) * 0.42 : Math.min(W * 0.36, (H - textEnd - (c.sub ? 170 : 80) * u) / 2);
    var cx = land ? W * 0.75 : W / 2, cy = land ? H / 2 : textEnd + 30 * u + R0;
    var cols = [p.accent, p.bg2, p.accent2 === '#ffffff' ? p.bg : p.accent2, p.bg];
    if (R0 > 40 * u) for (var i = 0; i < 6; i++) { var r = R0 * (1 - i * 0.16); o.push(C({ left: cx - r, top: cy - r, radius: r, fill: cols[i % cols.length] })); }
    o.push(T(c.title, { left: tx, top: land ? H * 0.25 : H * 0.07, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: land ? 'left' : 'center', lineHeight: headLH(f) }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: land ? H * 0.25 - 56 * u : H * 0.07 + th + 20 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, textAlign: land ? 'left' : 'center', charSpacing: 300 }));
    if (c.sub) o.push(T(c.sub, { left: tx, top: land ? H * 0.25 + th + 40 * u : H - 120 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: fit(c.sub, tw, 34 * u, null, land ? 2 : 1), fill: p.ink, textAlign: land ? 'left' : 'center', charSpacing: 100 }));
    return { background: p.bg, objects: o };
  };

  // Vivid diagonal gradient with an oversized headline.
  L.gradient = function (W, H, p, f, c) {
    var u = U(W, H), o = [], pad = W * 0.07, tw = W * 0.86;
    var c1 = p.accent, c2 = p.accent2 === '#ffffff' || p.accent2 === p.ink ? p.bg2 : p.accent2;
    var ink = on(c1) === on(c2) ? on(c1) : '#ffffff';
    var ts = fit(c.title, tw, 240 * u, f, lines(W, H)), th = textH(c.title, ts, tw, f, headLH(f));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: ink, charSpacing: 300 }));
    o.push(T(c.title, { left: pad, top: H - th - (c.sub ? 170 : 90) * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: H - 130 * u, width: tw * 0.7, fontFamily: f.b, fontSize: fit(c.sub, tw * 0.7, 32 * u, null, 1), fill: ink, opacity: 0.9 }));
    if (c.foot || c.cta) o.push(T((c.foot || c.cta), { left: W - pad - tw * 0.4, top: 70 * u, width: tw * 0.4, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: ink, textAlign: 'right' }));
    o.push(C({ left: W - pad - 120 * u, top: H * 0.36, radius: 60 * u, fill: 'rgba(0,0,0,0)', stroke: ink, strokeWidth: 3 * u, opacity: 0.7 }));
    return { background: lin(W, H, [c1, c2]), objects: o };
  };

  // Tags under a headline.
  L.tags = function (W, H, p, f, c) {
    var u = U(W, H), o = [], pad = W * 0.08, tw = W * 0.84, items = (c.items || []).map(function (x) { return x.split('|')[0]; }).slice(0, 6);
    if (!items.length && c.sub) items = c.sub.split(/,\s*/).slice(0, 5);
    var ts = fit(c.title, tw, 170 * u, f, lines(W, H)), th = textH(c.title, ts, tw, f, headLH(f));
    var ty = H * 0.42 - th / 2;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: ty - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: pad, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    var x = pad, y = ty + th + 50 * u, hgt = 76 * u;
    items.forEach(function (t, i) {
      var fs = 30 * u, w = Math.min(tw, (t.length * fs * 0.6) + 70 * u);
      if (x + w > W - pad) { x = pad; y += hgt + 18 * u; }
      if (y + hgt > H - 40 * u) return;
      var fill = i % 2 ? p.accent2 : p.accent;
      if (fill === p.bg) fill = p.ink;
      o.push(R({ left: x, top: y, width: w, height: hgt, rx: hgt / 2, ry: hgt / 2, fill: fill }));
      o.push(T(t, { left: x, top: y + (hgt - fs * 1.16) / 2, width: w, fontFamily: f.b, fontWeight: 'bold', fontSize: fs, fill: on(fill), textAlign: 'center' }));
      x += w + 18 * u;
    });
    return { background: p.bg, objects: o };
  };

  // Menu or price list in two columns with prices.
  L.menu2 = function (W, H, p, f, c) {
    var u = W / 1240, o = [], items = c.items || [], pad = W * 0.08, tw = W * 0.84;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: H * 0.05, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: p.accent, textAlign: 'center', charSpacing: 400 }));
    var ts = fit(c.title, tw, 150 * u, f, 1);
    o.push(T(c.title, { left: pad, top: H * 0.05 + 56 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    o.push(R({ left: W / 2 - 80 * u, top: H * 0.05 + 76 * u + ts * 1.2, width: 160 * u, height: 4 * u, fill: p.accent }));
    var top = H * 0.05 + 140 * u + ts * 1.2, colW = (tw - 60 * u) / 2, half = Math.ceil(items.length / 2);
    var rowH = Math.min(220 * u, (H * 0.88 - top) / Math.max(1, half));
    items.forEach(function (it, i) {
      var parts = it.split('|'), col = i < half ? 0 : 1, row = i % half, x = pad + col * (colW + 60 * u), y = top + row * rowH;
      o.push(T(parts[0], { left: x, top: y, width: colW * 0.72, fontFamily: f.h, fontWeight: f.hw, fontSize: Math.min(44 * u, rowH * 0.22), fill: p.ink }));
      if (parts[2]) o.push(T(parts[2], { left: x + colW * 0.72, top: y, width: colW * 0.28, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(40 * u, rowH * 0.2), fill: p.accent, textAlign: 'right' }));
      if (parts[1]) o.push(T(parts[1], { left: x, top: y + Math.min(62 * u, rowH * 0.3), width: colW, fontFamily: f.b, fontSize: Math.min(28 * u, rowH * 0.15), fill: p.ink, opacity: 0.7, lineHeight: 1.35 }));
    });
    if (c.foot) o.push(T(c.foot, { left: pad, top: H - 110 * u, width: tw, fontFamily: f.b, fontSize: 28 * u, fill: p.ink, textAlign: 'center', opacity: 0.75 }));
    o.push(R({ left: 30 * u, top: 30 * u, width: W - 60 * u, height: H - 60 * u, fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: 3 * u }));
    return { background: p.bg, objects: o };
  };

  // Resume with a name band across the top and two columns below, no photo.
  L.resume2 = function (W, H, p, f, c) {
    var u = W / 1240, o = [], pad = 90 * u;
    o.push(R({ left: 0, top: 0, width: W, height: 330 * u, fill: p.accent }));
    var ink = on(p.accent);
    o.push(T(c.title, { left: pad, top: 90 * u, width: W - pad * 2, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.title, W - pad * 2, 100 * u, f, 1), fill: ink }));
    o.push(T((c.sub || 'Your role').toUpperCase(), { left: pad, top: 220 * u, width: W - pad * 2, fontFamily: f.b, fontSize: 28 * u, fill: ink, charSpacing: 400, opacity: 0.9 }));
    var lx = pad, lw = W * 0.3, rx = pad + lw + 70 * u, rw = W - rx - pad, y = 410 * u;
    var sec = function (x, w, yy, title) {
      o.push(T(title, { left: x, top: yy, width: w, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent, charSpacing: 300 }));
      o.push(R({ left: x, top: yy + 46 * u, width: 50 * u, height: 4 * u, fill: p.accent }));
      return yy + 80 * u;
    };
    var yl = sec(lx, lw, y, 'CONTACT');
    o.push(T('+1 555 0100\nhello@email.com\nyourwebsite.com\nCity, Country', { left: lx, top: yl, width: lw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink, lineHeight: 1.7 }));
    yl = sec(lx, lw, yl + 260 * u, 'SKILLS');
    (c.items || ['Planning', 'Communication', 'Problem solving', 'Teamwork', 'Data analysis']).forEach(function (s, i) {
      o.push(T(s.split('|')[0], { left: lx, top: yl + i * 54 * u, width: lw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink }));
    });
    yl = sec(lx, lw, yl + 320 * u, 'LANGUAGES');
    o.push(T('English\nSpanish', { left: lx, top: yl, width: lw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink, lineHeight: 1.7 }));
    var yr = sec(rx, rw, y, 'PROFILE');
    o.push(T(c.body || 'Reliable and curious professional who enjoys solving problems with people. Known for clear communication and steady results.', { left: rx, top: yr, width: rw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink, lineHeight: 1.55, opacity: 0.85 }));
    yr = sec(rx, rw, yr + 190 * u, 'EXPERIENCE');
    [['Current role', 'Company name  |  2022 to now', 'Describe what you did and the results you achieved.'], ['Previous role', 'Company name  |  2019 to 2022', 'Describe a project you are proud of.'], ['First role', 'Company name  |  2017 to 2019', 'Describe what you learned.']].forEach(function (j) {
      o.push(T(j[0], { left: rx, top: yr, width: rw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.ink }));
      o.push(T(j[1], { left: rx, top: yr + 40 * u, width: rw, fontFamily: f.b, fontSize: 22 * u, fill: p.accent }));
      o.push(T(j[2], { left: rx, top: yr + 76 * u, width: rw, fontFamily: f.b, fontSize: 22 * u, fill: p.ink, opacity: 0.8 }));
      yr += 150 * u;
    });
    yr = sec(rx, rw, yr + 30 * u, 'EDUCATION');
    o.push(T('Degree name', { left: rx, top: yr, width: rw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.ink }));
    o.push(T('University name  |  2013 to 2017', { left: rx, top: yr + 40 * u, width: rw, fontFamily: f.b, fontSize: 22 * u, fill: p.accent }));
    return { background: p.bg, objects: o };
  };

  // Certificate with a seal.
  L.seal = function (W, H, p, f, c) {
    var u = U(W, H), o = [], m = 40 * u;
    o.push(R({ left: m, top: m, width: W - 2 * m, height: H - 2 * m, fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: 14 * u }));
    o.push(R({ left: m + 30 * u, top: m + 30 * u, width: W - 2 * m - 60 * u, height: H - 2 * m - 60 * u, fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: 2 * u }));
    var tw = W * 0.7, x = (W - tw) / 2;
    o.push(T((c.kicker || 'Certificate').toUpperCase(), { left: x, top: H * 0.16, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.kicker || 'Certificate', tw, 70 * u, f, 1), fill: p.ink, textAlign: 'center', charSpacing: 200 }));
    o.push(T('PRESENTED TO', { left: x, top: H * 0.32, width: tw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink, textAlign: 'center', charSpacing: 500, opacity: 0.7 }));
    var ns = fit(c.title, tw, 150 * u, F.elegant, 1);
    o.push(T(c.title, { left: x, top: H * 0.38, width: tw, fontFamily: 'Great Vibes', fontSize: ns, fill: p.accent, textAlign: 'center' }));
    o.push(R({ left: W / 2 - tw * 0.3, top: H * 0.38 + ns * 1.25, width: tw * 0.6, height: 2 * u, fill: p.ink, opacity: 0.4 }));
    if (c.sub) o.push(T(c.sub, { left: x, top: H * 0.38 + ns * 1.25 + 40 * u, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 30 * u, null, 2), fill: p.ink, textAlign: 'center', lineHeight: 1.4 }));
    var sr = 90 * u, sx = W / 2, sy = H - m - 190 * u;
    o.push(POLY(starPts(20, 0.9, sx, sy, sr, 0), { fill: p.accent }));
    o.push(C({ left: sx - sr * 0.7, top: sy - sr * 0.7, radius: sr * 0.7, fill: 'rgba(0,0,0,0)', stroke: on(p.accent), strokeWidth: 3 * u }));
    o.push(T('★', { left: sx - sr * 0.5, top: sy - sr * 0.42, width: sr, fontFamily: 'Inter', fontSize: sr * 0.7, fill: on(p.accent), textAlign: 'center' }));
    var sigW = W * 0.22;
    [[W * 0.2, 'Signature'], [W * 0.8 - sigW, 'Date']].forEach(function (s) {
      o.push(R({ left: s[0], top: sy + 10 * u, width: sigW, height: 2 * u, fill: p.ink, opacity: 0.6 }));
      o.push(T((c.foot && s[1] === 'Signature' ? c.foot.split('|')[0].trim() : s[1]).toUpperCase(), { left: s[0], top: sy + 26 * u, width: sigW, fontFamily: f.b, fontSize: 20 * u, fill: p.ink, textAlign: 'center', charSpacing: 300 }));
    });
    return { background: p.bg, objects: o };
  };

  // Business card: centered name.
  L.cardCenter = function (W, H, p, f, c) {
    var u = H / 600, o = [];
    o.push(R({ left: 0, top: H - 24 * u, width: W, height: 24 * u, fill: p.accent }));
    var ts = fit(c.title, W * 0.8, 80 * u, f, 1);
    o.push(T(c.title, { left: W * 0.1, top: H * 0.28, width: W * 0.8, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    o.push(T((c.sub || 'Job title').toUpperCase(), { left: W * 0.1, top: H * 0.28 + ts * 1.3, width: W * 0.8, fontFamily: f.b, fontSize: 24 * u, fill: p.accent, textAlign: 'center', charSpacing: 400 }));
    o.push(R({ left: W / 2 - 40 * u, top: H * 0.28 + ts * 1.3 + 56 * u, width: 80 * u, height: 3 * u, fill: p.ink, opacity: 0.3 }));
    var b = (c.body || '+1 555 0100\nhello@brand.com\nbrand.com').split('\n').join('   |   ');
    o.push(T(b, { left: W * 0.06, top: H * 0.72, width: W * 0.88, fontFamily: f.b, fontSize: fit(b, W * 0.88, 24 * u, null, 1), fill: p.ink, textAlign: 'center', opacity: 0.8 }));
    return { background: p.bg, objects: o };
  };

  // Business card: details left, large monogram disc right.
  L.cardMono = function (W, H, p, f, c) {
    var u = H / 600, o = [], r = H * 0.62;
    o.push(C({ left: W - r * 1.1, top: H / 2 - r, radius: r, fill: p.accent }));
    o.push(T((c.kicker || c.title.split(' ').map(function (w) { return w.charAt(0); }).join('')).slice(0, 2).toUpperCase(), { left: W - r * 1.1, top: H / 2 - 90 * u, width: r * 1.2, fontFamily: f.h, fontWeight: f.hw, fontSize: 150 * u, fill: on(p.accent), textAlign: 'center' }));
    var tw = W * 0.52, x = W * 0.07;
    o.push(T(c.title, { left: x, top: H * 0.16, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.title, tw, 66 * u, f, 1), fill: p.ink }));
    o.push(T(c.sub || 'Job title', { left: x, top: H * 0.16 + 84 * u, width: tw, fontFamily: f.b, fontSize: 28 * u, fill: p.accent2 === '#ffffff' ? p.ink : p.accent2 }));
    o.push(T(c.body || '+1 555 0100\nhello@brand.com\nbrand.com', { left: x, top: H * 0.52, width: tw, fontFamily: f.b, fontSize: 26 * u, fill: p.ink, lineHeight: 1.55, opacity: 0.85 }));
    return { background: p.bg, objects: o };
  };

  // Logo: monogram tile with name beside or below.
  L.monogram = function (W, H, p, f, c) {
    var s = Math.min(W, H), u = s / 500, o = [], tile = 150 * u;
    o.push(R({ left: W / 2 - tile / 2, top: H * 0.2, width: tile, height: tile, rx: 34 * u, ry: 34 * u, fill: p.accent, angle: 0 }));
    var letter = (c.kicker && c.kicker.length <= 2 ? c.kicker : c.title.charAt(0)).toUpperCase();
    o.push(T(letter, { left: W / 2 - tile / 2, top: H * 0.2 + tile * 0.12, width: tile, fontFamily: f.h, fontWeight: f.hw, fontSize: tile * 0.66, fill: on(p.accent), textAlign: 'center', lineHeight: 1 }));
    var ts = fit(c.title, W * 0.8, 64 * u, f, 1);
    o.push(T(c.title, { left: W * 0.1, top: H * 0.2 + tile + 30 * u, width: W * 0.8, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: W * 0.1, top: H * 0.2 + tile + 30 * u + ts * 1.3, width: W * 0.8, fontFamily: f.b, fontSize: 14 * u, fill: p.ink, textAlign: 'center', charSpacing: 400, opacity: 0.7 }));
    return { background: p.bg, objects: o };
  };

  // Logo: name between two rules with a small star.
  L.lockup = function (W, H, p, f, c) {
    var s = Math.min(W, H), u = s / 500, o = [], tw = W * 0.8, ts = fit(c.title, tw, 90 * u, f, 1);
    var y = H / 2 - ts * 0.6;
    o.push(R({ left: W * 0.1, top: y - 34 * u, width: tw, height: 3 * u, fill: p.accent }));
    o.push(R({ left: W * 0.1, top: y + ts * 1.25 + 20 * u, width: tw, height: 3 * u, fill: p.accent }));
    o.push(T(c.title, { left: W * 0.1, top: y, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.1, top: y - 84 * u, width: tw, fontFamily: f.b, fontSize: 15 * u, fill: p.ink, textAlign: 'center', charSpacing: 500, opacity: 0.75 }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: W * 0.1, top: y + ts * 1.25 + 46 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 16 * u, fill: p.accent, textAlign: 'center', charSpacing: 500 }));
    o.push(POLY(starPts(5, 0.45, W / 2, y - 34 * u, 14 * u, 0), { fill: p.accent }));
    return { background: p.bg, objects: o };
  };

  // Logo: shield badge.
  L.shield = function (W, H, p, f, c) {
    var s = Math.min(W, H), u = s / 500, o = [], w = 260 * u, h = 300 * u, x = W / 2 - w / 2, y = H / 2 - h / 2;
    var d = 'M 0 0 L ' + w + ' 0 L ' + w + ' ' + (h * 0.55) + ' Q ' + w + ' ' + (h * 0.85) + ' ' + (w / 2) + ' ' + h + ' Q 0 ' + (h * 0.85) + ' 0 ' + (h * 0.55) + ' Z';
    o.push(PATH(d, { left: x, top: y, fill: p.accent }));
    o.push(PATH(d, { left: x + 14 * u, top: y + 14 * u, scaleX: (w - 28 * u) / w, scaleY: (h - 28 * u) / h, fill: 'rgba(0,0,0,0)', stroke: on(p.accent), strokeWidth: 3 * u }));
    var tw = w * 0.8, ts = fit(c.title, tw, 56 * u, f, 1);
    o.push(T(c.title.toUpperCase(), { left: W / 2 - tw / 2, top: y + h * 0.34, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), textAlign: 'center' }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W / 2 - tw / 2, top: y + h * 0.16, width: tw, fontFamily: f.b, fontSize: 14 * u, fill: on(p.accent), textAlign: 'center', charSpacing: 400 }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: W / 2 - tw / 2, top: y + h * 0.34 + ts * 1.3, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 13 * u, fill: on(p.accent), textAlign: 'center', charSpacing: 300 }));
    return { background: p.bg, objects: o };
  };

  // Very wide pages: color block on the left, headline on the right, optional button.
  L.wideBlock = function (W, H, p, f, c) {
    var u = H / 400, o = [], bw = Math.min(W * 0.3, H * 1.6);
    o.push(R({ left: 0, top: 0, width: bw, height: H, fill: p.accent }));
    o.push(C({ left: bw - H * 0.3, top: H * 0.2, radius: H * 0.3, fill: p.bg, opacity: 0.15 }));
    var tag = c.num || c.kicker || '';
    var tgs = tag ? fit(tag, bw * 0.8, 110 * u, f, 1) : 0;
    if (tag) o.push(T(tag.toUpperCase(), { left: bw * 0.1, top: H / 2 - tgs * 0.6, width: bw * 0.8, fontFamily: f.h, fontWeight: f.hw, fontSize: tgs, fill: on(p.accent), textAlign: 'center' }));
    var x = bw + W * 0.04, btn = c.cta ? Math.min(W * 0.22, btnW(c.cta, u * 0.9)) : 0, tw = W - x - btn - W * 0.08;
    var ts = fit(c.title, tw, 120 * u, f, 1);
    o.push(T(c.title, { left: x, top: H / 2 - ts * (c.sub ? 0.95 : 0.6), width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink }));
    if (c.sub) o.push(T(c.sub, { left: x, top: H / 2 + ts * 0.4, width: tw, fontFamily: f.b, fontSize: Math.min(36 * u, ts * 0.42), fill: p.ink, opacity: 0.8 }));
    if (c.cta) button(o, c.cta, W - btn - W * 0.04, H / 2 - 50 * u, btn, 100 * u, p.accent2 === p.ink || p.accent2 === '#ffffff' ? p.accent : p.accent2, f, u);
    return { background: p.bg, objects: o };
  };

  // Very wide pages: diagonal stripes at the right end.
  L.wideStripes = function (W, H, p, f, c) {
    var u = H / 400, o = [], sw = H * 0.35;
    for (var i = 0; i < 5; i++) {
      var x0 = W - H * 1.6 + i * sw * 1.4;
      o.push(POLY([{ x: x0, y: H }, { x: x0 + sw, y: H }, { x: x0 + sw + H * 0.7, y: 0 }, { x: x0 + H * 0.7, y: 0 }], { fill: i % 2 ? p.accent2 : p.accent, opacity: 0.9 }));
    }
    var x = W * 0.05, tw = W - H * 1.7 - x;
    if (tw < W * 0.4) tw = W * 0.5;
    var ts = fit(c.title, tw, 130 * u, f, 1);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: x, top: H / 2 - ts * 0.9 - 44 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(30 * u, ts * 0.3), fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: x, top: H / 2 - ts * 0.75, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink }));
    if (c.sub) o.push(T(c.sub, { left: x, top: H / 2 + ts * 0.5, width: tw, fontFamily: f.b, fontSize: Math.min(34 * u, ts * 0.4), fill: p.ink, opacity: 0.8 }));
    return { background: p.bg, objects: o };
  };

  // Very wide pages: centered headline between thin rules with a pill button.
  L.wideCenter = function (W, H, p, f, c) {
    var u = H / 400, o = [], tw = W * 0.6, ts = fit(c.title, tw, 120 * u, f, 1);
    o.push(R({ left: 0, top: 0, width: W, height: H, fill: lin(W, H, [p.bg, p.bg2]) }));
    o.push(C({ left: -H * 0.4, top: -H * 0.4, radius: H * 0.8, fill: p.accent, opacity: 0.25 }));
    o.push(C({ left: W - H * 0.5, top: H * 0.4, radius: H * 0.6, fill: p.accent2 === '#ffffff' ? p.accent : p.accent2, opacity: 0.25 }));
    o.push(T(c.title, { left: (W - tw) / 2, top: H / 2 - ts * (c.sub ? 0.95 : 0.6), width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: (W - tw) / 2, top: H / 2 + ts * 0.35, width: tw, fontFamily: f.b, fontSize: Math.min(34 * u, ts * 0.4), fill: p.ink, textAlign: 'center', opacity: 0.85 }));
    if (c.cta && W > H * 3) button(o, c.cta, W - W * 0.17, H / 2 - 45 * u, W * 0.13, 90 * u, p.accent, f, u);
    return { background: p.bg, objects: o };
  };

  // Album or square cover: big type on a block grid.
  L.cover = function (W, H, p, f, c) {
    var u = U(W, H), o = [], n = 4, cs = W / n;
    for (var i = 0; i < n; i++) for (var j = 0; j < Math.ceil(H / cs); j++) {
      if ((i + j) % 3 === 0) o.push(R({ left: i * cs, top: j * cs, width: cs, height: cs, fill: p.bg2 }));
      if ((i * 2 + j) % 5 === 1) o.push(C({ left: i * cs, top: j * cs, radius: cs / 2, fill: p.accent, opacity: 0.85 }));
    }
    var tw = W * 0.84, ts = fit(c.title, tw, 220 * u, f, 2), th = textH(c.title, ts, tw, f, headLH(f));
    o.push(R({ left: 0, top: H - th - 190 * u, width: W, height: th + 190 * u, fill: p.bg }));
    o.push(T(c.title, { left: W * 0.08, top: H - th - 140 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: W * 0.08, top: H - 100 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: fit(c.sub, tw, 30 * u, null, 1), fill: p.accent, charSpacing: 300 }));
    return { background: p.bg, objects: o };
  };

  // Book cover: title top, author bottom, a graphic band.
  L.book = function (W, H, p, f, c) {
    var u = U(W, H), o = [], pad = W * 0.09, tw = W - pad * 2;
    o.push(R({ left: 0, top: H * 0.5, width: W, height: H * 0.18, fill: p.accent }));
    for (var i = 0; i < 5; i++) o.push(R({ left: 0, top: H * 0.5 + H * 0.18 + 18 * u + i * 26 * u, width: W, height: 8 * u, fill: p.accent, opacity: 0.8 - i * 0.15 }));
    o.push(C({ left: W * 0.62, top: H * 0.5 - W * 0.16, radius: W * 0.16, fill: p.accent2 === '#ffffff' ? p.bg2 : p.accent2 }));
    var ts = fit(c.title, tw, 200 * u, f, 3);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: pad, top: H * 0.07, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: p.ink, charSpacing: 400, opacity: 0.75 }));
    o.push(T(c.title, { left: pad, top: H * 0.07 + 70 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: pad, top: H * 0.8, width: tw, fontFamily: f.b, fontSize: fit(c.sub, tw, 36 * u, null, 2), fill: p.ink, opacity: 0.8 }));
    o.push(T((c.foot || 'Author Name').toUpperCase(), { left: pad, top: H - 140 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: fit(c.foot || 'Author Name', tw, 48 * u, null, 1), fill: p.ink, charSpacing: 300 }));
    return { background: p.bg, objects: o };
  };

  // Bookmark: tall strip with a tassel hole and a short line.
  L.strip = function (W, H, p, f, c) {
    var u = W / 600, o = [];
    o.push(C({ left: W / 2 - 26 * u, top: 60 * u, radius: 26 * u, fill: p.bg2 === p.bg ? '#ffffff' : p.bg2, stroke: p.accent, strokeWidth: 4 * u }));
    for (var i = 0; i < 4; i++) o.push(C({ left: W / 2 - (120 - i * 20) * u, top: H * 0.62 + i * 60 * u, radius: (120 - i * 20) * u, fill: [p.accent, p.accent2 === '#ffffff' ? p.bg2 : p.accent2, p.bg2, p.accent][i], opacity: 0.85 }));
    var tw = W * 0.8, ts = fit(c.title, tw, 90 * u, f, 4);
    o.push(T(c.title, { left: W * 0.1, top: H * 0.16, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center', lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.1, top: H * 0.16 + textH(c.title, ts, tw, f, headLH(f)) + 40 * u, width: tw, fontFamily: f.b, fontSize: 30 * u, fill: p.ink, textAlign: 'center', opacity: 0.8, lineHeight: 1.4 }));
    if (c.foot) o.push(T(c.foot, { left: W * 0.1, top: H - 120 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: p.ink, textAlign: 'center', charSpacing: 200 }));
    return { background: p.bg, objects: o };
  };

  // Round label or sticker.
  L.sticker = function (W, H, p, f, c) {
    var u = U(W, H), o = [], cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.44;
    o.push(C({ left: cx - r, top: cy - r, radius: r, fill: p.accent }));
    o.push(C({ left: cx - r * 0.88, top: cy - r * 0.88, radius: r * 0.88, fill: 'rgba(0,0,0,0)', stroke: on(p.accent), strokeWidth: 4 * u, strokeDashArray: [14 * u, 10 * u] }));
    var tw = r * 1.4, ts = fit(c.title, tw, 140 * u, f, 2), th = textH(c.title, ts, tw, f, headLH(f));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: cx - tw / 2, top: cy - th / 2 - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: on(p.accent), textAlign: 'center', charSpacing: 400 }));
    o.push(T(c.title, { left: cx - tw / 2, top: cy - th / 2, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: on(p.accent), textAlign: 'center', lineHeight: headLH(f) }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: cx - tw / 2, top: cy + th / 2 + 30 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: fit(c.sub, tw, 28 * u, null, 1), fill: on(p.accent), textAlign: 'center', charSpacing: 300 }));
    o.push(POLY(starPts(5, 0.45, cx - r * 0.55, cy, 16 * u, 0), { fill: on(p.accent) }));
    o.push(POLY(starPts(5, 0.45, cx + r * 0.55, cy, 16 * u, 0), { fill: on(p.accent) }));
    return { background: p.bg, objects: o };
  };

  // Gift card: big value and a bow made of two circles.
  L.gift = function (W, H, p, f, c) {
    var u = H / 900, o = [];
    o.push(R({ left: W * 0.66, top: 0, width: 50 * u, height: H, fill: p.accent2 === '#ffffff' ? p.bg2 : p.accent2 }));
    o.push(R({ left: 0, top: H * 0.62, width: W, height: 50 * u, fill: p.accent2 === '#ffffff' ? p.bg2 : p.accent2 }));
    var bx = W * 0.66 + 25 * u, by = H * 0.62 + 25 * u;
    o.push(C({ left: bx - 120 * u, top: by - 70 * u, radius: 60 * u, fill: p.accent }));
    o.push(C({ left: bx, top: by - 70 * u, radius: 60 * u, fill: p.accent }));
    o.push(C({ left: bx - 30 * u, top: by - 30 * u, radius: 30 * u, fill: p.accent2 === '#ffffff' ? p.bg2 : p.accent2 }));
    var tw = W * 0.56, x = W * 0.06;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: x, top: H * 0.1, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 34 * u, fill: p.ink, charSpacing: 400 }));
    var ts = fit(c.title, tw, 120 * u, f, 2);
    o.push(T(c.title, { left: x, top: H * 0.1 + 70 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: headLH(f) }));
    if (c.num) o.push(T(c.num, { left: x, top: H * 0.68, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.num, tw, 170 * u, f, 1), fill: p.accent }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.72, top: H * 0.76, width: W * 0.24, fontFamily: f.b, fontSize: 26 * u, fill: p.ink, lineHeight: 1.4 }));
    return { background: p.bg, objects: o };
  };

  // Thumbnail: bold text with a stroke over half photo, plus a sticker shape.
  L.thumb = function (W, H, p, f, c) {
    var u = H / 720, o = [];
    o.push(IMG(photo(c.photo || 'laptop', W * 0.55, H), W * 0.45, 0, W * 0.55, H));
    o.push(POLY([{ x: 0, y: 0 }, { x: W * 0.58, y: 0 }, { x: W * 0.46, y: H }, { x: 0, y: H }], { fill: p.bg }));
    var tw = W * 0.48, ts = fit(c.title.toUpperCase(), tw, 150 * u, f, 3);
    o.push(T(c.title.toUpperCase(), { left: W * 0.04, top: H * 0.12, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: 0.95, stroke: p.dark ? '#000000' : null, strokeWidth: p.dark ? 2 * u : 0 }));
    var tag = c.num || c.kicker;
    if (tag) {
      var tw2 = Math.min(W * 0.3, (tag.length * 30 + 80) * u);
      o.push(R({ left: W * 0.04, top: H * 0.76, width: tw2, height: 90 * u, rx: 14 * u, ry: 14 * u, fill: p.accent, angle: -3 }));
      o.push(T(tag.toUpperCase(), { left: W * 0.04, top: H * 0.76 + 18 * u, width: tw2, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(tag, tw2 * 0.9, 56 * u, f, 1), fill: on(p.accent), textAlign: 'center', angle: -3 }));
    }
    o.push(POLY(starPts(5, 0.45, W * 0.9, H * 0.18, 60 * u, 0.2), { fill: p.accent2 === '#ffffff' ? p.accent : p.accent2 }));
    return { background: p.bg, objects: o };
  };

  // Base layouts can be used by name too.
  Object.keys(L0).forEach(function (k) { if (!L[k]) L[k] = L0[k]; });

  window.PIX_TPL_KIT2 = { L: L, P: P, F: F, on: on, lum: lum, alpha: alpha, U: U, fit: fitW, fitBox: fitBox, textH: textH, headLH: headLH,
    button: button, btnW: btnW, isLand: isLand, isTall: isTall, starPts: starPts };
})();

/* ---------- Topic icons and layouts ----------
 * Simple drawn icons (balls, a trophy, a lamp, a cake and so on) built only from circles, rectangles,
 * polygons and straight-line paths, so they scale cleanly and stay editable. Each icon is drawn in a
 * 100 x 100 box centred on (0, 0) and placed with (cx, cy, size). Layouts that feature an icon follow.
 */
(function () {
  'use strict';
  var K = window.PIX_TPL_KIT, K2 = window.PIX_TPL_KIT2;
  if (!K || !K2 || window.PIX_TEMPLATE_LIBRARY) return;
  var T = K.T, R = K.R, C = K.C, POLY = K.POLY, PATH = K.PATH, lin = K.lin;
  var L = K2.L, on = K2.on, lum = K2.lum, alpha = K2.alpha, U = K2.U, fit = K2.fit, fitBox = K2.fitBox, textH = K2.textH,
    headLH = K2.headLH, button = K2.button, btnW = K2.btnW, isLand = K2.isLand, isTall = K2.isTall, starPts = K2.starPts;
  var DK = '#1d2230', WH = '#ffffff', NONE = 'rgba(0,0,0,0)', GOLD = '#f4c430', GOLD2 = '#d4a017', RED = '#e63946', RED2 = '#c1121f',
    BLUE = '#2f6fd6', SKY = '#4cc9f0', GREEN = '#40916c', GREEN2 = '#2d6a4f', GREY = '#adb5bd', WOOD = '#8d5a2b', ORANGE = '#f77f00';

  /* ---------- Point helpers (unit box) ---------- */
  function q(a, c, b, n) { var out = []; n = n || 10; for (var i = 0; i <= n; i++) { var t = i / n, m = 1 - t; out.push([m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]]); } return out; }
  function arc(x, y, r, a0, a1, n, ry) { var out = []; n = n || 16; for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([x + Math.cos(a) * r, y + Math.sin(a) * (ry || r)]); } return out; }
  function reg(n, r, x, y, rot) { var out = []; for (var i = 0; i < n; i++) { var a = (rot || -90) * Math.PI / 180 + i * 2 * Math.PI / n; out.push([(x || 0) + Math.cos(a) * r, (y || 0) + Math.sin(a) * r]); } return out; }
  function rot(pts, deg, ox, oy) { var a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a); ox = ox || 0; oy = oy || 0; return pts.map(function (p) { var x = p[0] - ox, y = p[1] - oy; return [ox + x * cs - y * sn, oy + x * sn + y * cs]; }); }
  function move(pts, dx, dy) { return pts.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
  function box(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function lens(a, b, bulge, n) { // a leaf or flame shape between two points
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len * bulge, ny = dx / len * bulge;
    return q(a, [mx + nx, my + ny], b, n || 8).concat(q(b, [mx - nx, my - ny], a, n || 8).slice(1));
  }

  /* ---------- Drawing into a page ---------- */
  function G(cx, cy, size, op) {
    var s = size / 100, o = [];
    function X(x) { return cx + x * s; }
    function Y(y) { return cy + y * s; }
    function ex(obj) { if (op != null && op !== 1) obj.opacity = op; o.push(obj); return obj; }
    return {
      o: o,
      c: function (x, y, r, fill, stroke, sw) {
        var w = stroke ? (sw || 3) * s : 0;
        return ex(C({ left: X(x) - r * s - w / 2, top: Y(y) - r * s - w / 2, radius: r * s, fill: fill || NONE, stroke: stroke || null, strokeWidth: w }));
      },
      r: function (x, y, w, h, fill, rad, stroke, sw) {
        var k = stroke ? (sw || 3) * s : 0;
        return ex(R({ left: X(x) - k / 2, top: Y(y) - k / 2, width: w * s, height: h * s, rx: (rad || 0) * s, ry: (rad || 0) * s, fill: fill || NONE, stroke: stroke || null, strokeWidth: k }));
      },
      p: function (pts, fill, stroke, sw) {
        var k = stroke ? (sw || 3) * s : 0, P2 = pts.map(function (p) { return { x: X(p[0]), y: Y(p[1]) }; });
        var obj = POLY(P2, { fill: fill || NONE, stroke: stroke || null, strokeWidth: k, strokeLineJoin: 'round' });
        if (k) { obj.left -= k / 2; obj.top -= k / 2; }
        return ex(obj);
      },
      l: function (pts, stroke, sw, closed, fill) {
        var k = (sw || 3) * s, mx = Infinity, my = Infinity, d = '';
        pts.forEach(function (p, i) { var x = +X(p[0]).toFixed(1), y = +Y(p[1]).toFixed(1); mx = Math.min(mx, x); my = Math.min(my, y); d += (i ? ' L ' : 'M ') + x + ' ' + y; });
        if (closed) d += ' Z';
        return ex(PATH(d, { left: mx - k / 2, top: my - k / 2, fill: fill || '', stroke: stroke, strokeWidth: k, strokeLineCap: 'round', strokeLineJoin: 'round' }));
      }
    };
  }

  /* ---------- Icons ---------- */
  var I = {};
  I.football = function (g) {
    g.c(0, 0, 46, WH, DK, 3);
    var pent = reg(5, 15);
    g.p(pent, DK);
    pent.forEach(function (v) {
      var a = Math.atan2(v[1], v[0]);
      g.l([v, [Math.cos(a) * 30, Math.sin(a) * 30]], DK, 3);
      g.p(reg(5, 9, Math.cos(a) * 37, Math.sin(a) * 37, a * 180 / Math.PI), DK);
    });
  };
  I.basketball = function (g) {
    g.c(0, 0, 46, '#f08a24', DK, 3);
    g.l([[0, -46], [0, 46]], DK, 3); g.l([[-46, 0], [46, 0]], DK, 3);
    g.l(q([-30, -35], [-6, 0], [-30, 35]), DK, 3); g.l(q([30, -35], [6, 0], [30, 35]), DK, 3);
  };
  I.tennis = function (g) {
    g.c(0, 0, 46, '#cfe236');
    g.l(q([-34, -31], [-8, 0], [-34, 31]), WH, 4); g.l(q([34, -31], [8, 0], [34, 31]), WH, 4);
  };
  I.cricket = function (g) {
    var blade = rot([[-9, -20], [9, -20], [9, 34], [5, 40], [-5, 40], [-9, 34]], -35), handle = rot(box(-3.5, -46, 7, 27), -35);
    g.p(move(handle, -12, -2), '#3a2a1a'); g.p(move(blade, -12, -2), '#e6c27a', '#b08d57', 2);
    g.c(26, 26, 15, '#c8102e');
    g.l(q([15, 16], [24, 22], [36, 34]), WH, 1.6); g.l(q([12, 20], [20, 27], [31, 38]), WH, 1.6);
  };
  I.badminton = function (g) {
    g.p([[-28, -42], [28, -42], [10, 18], [-10, 18]], WH, DK, 2.5);
    [-18, -6, 6, 18].forEach(function (x) { g.l([[x * 0.4, 18], [x, -42]], GREY, 2); });
    g.l([[-21, -18], [21, -18]], GREY, 2);
    g.r(-12, 8, 24, 7, RED, 2);
    g.c(0, 28, 13, '#f4f1ea', DK, 2.5);
  };
  I.volleyball = function (g) {
    g.c(0, 0, 46, WH, DK, 3);
    g.l(q([0, 0], [-4, -28], [-26, -38]), BLUE, 4); g.l(q([0, 0], [28, 4], [40, -22]), GOLD, 4); g.l(q([0, 0], [-22, 20], [-12, 44]), BLUE, 4);
    g.l(q([-14, -6], [-24, -24], [-40, -22]), DK, 2.5); g.l(q([10, 10], [30, 18], [44, 6]), DK, 2.5); g.l(q([-6, 12], [2, 30], [12, 44]), DK, 2.5);
  };
  I.baseball = function (g) {
    g.c(0, 0, 46, WH, DK, 3);
    [-1, 1].forEach(function (k) {
      var pts = q([30 * k, -34], [10 * k, 0], [30 * k, 34], 8);
      g.l(pts, RED, 3);
      pts.slice(1, -1).forEach(function (p) { g.l([[p[0] - 5, p[1] - 2], [p[0] + 5, p[1] + 2]], RED, 2); });
    });
  };
  I.hockey = function (g) {
    [-1, 1].forEach(function (k) {
      var stick = [[-3, -46], [3, -46], [3, 22], [24, 28], [24, 36], [-3, 36]].map(function (p) { return [p[0] * k, p[1]]; });
      g.p(rot(stick, -34 * k, 0, 0), WOOD, '#5c3a1c', 2);
    });
    g.r(-15, 34, 30, 11, DK, 5);
  };
  I.rugby = function (g) {
    var ball = rot(q([-46, 0], [0, -40], [46, 0], 12).concat(q([46, 0], [0, 40], [-46, 0], 12).slice(1)), -30);
    g.p(ball, '#8b4513', '#5c2d0c', 2);
    g.l(rot([[-14, 0], [14, 0]], -30), WH, 3);
    [-9, -3, 3, 9].forEach(function (x) { g.l(rot([[x, -5], [x, 5]], -30), WH, 2.5); });
    g.l(rot([[-32, -9], [-30, 9]], -30), WH, 2.5); g.l(rot([[32, -9], [30, 9]], -30), WH, 2.5);
  };
  I.pingpong = function (g) {
    g.p([[8, 18], [18, 8], [42, 34], [34, 42]], WOOD);
    g.c(-8, -8, 31, RED, '#9d0208', 2);
    g.c(30, -30, 9, WH, DK, 2);
  };
  I.swimming = function (g) {
    [-4, 14, 32].forEach(function (y, i) {
      var pts = []; for (var x = -44; x <= 44; x += 4) pts.push([x, y + Math.sin((x + i * 8) / 7) * 5]);
      g.l(pts, i === 1 ? SKY : BLUE, 6);
    });
    g.c(-18, -30, 9, '#ffb703');
    g.l([[-30, -16], [-8, -40], [16, -28]], '#ffb703', 6);
  };
  I.running = function (g) {
    g.r(-7, -46, 14, 9, DK, 2); g.r(-3, -40, 6, 8, DK);
    g.c(0, 6, 38, WH, DK, 5);
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, r0 = i % 3 ? 30 : 26; g.l([[Math.cos(a) * r0, 6 + Math.sin(a) * r0], [Math.cos(a) * 33, 6 + Math.sin(a) * 33]], DK, i % 3 ? 2 : 3.5); }
    g.l([[0, 6], [15, -12]], RED, 4.5); g.c(0, 6, 4, DK);
  };
  I.cycling = function (g) {
    g.c(-26, 16, 19, NONE, DK, 5); g.c(26, 16, 19, NONE, DK, 5);
    g.l([[-26, 16], [-6, -12], [18, -12], [26, 16]], RED, 5);
    g.l([[-6, -12], [2, 16], [-26, 16]], RED, 5); g.l([[2, 16], [18, -12]], RED, 5);
    g.l([[-12, -22], [0, -22]], DK, 5); g.l([[-6, -12], [-6, -22]], RED, 4); g.l([[18, -12], [14, -26], [24, -26]], DK, 4);
  };
  I.gym = function (g) {
    g.r(-30, -4, 60, 8, '#6c757d', 2);
    [-1, 1].forEach(function (k) {
      g.r(k < 0 ? -46 : 36, -22, 10, 44, DK, 3); g.r(k < 0 ? -36 : 28, -15, 8, 30, '#343a40', 2);
    });
  };
  I.yoga = function (g) {
    var tips = [[[0, 28], [-42, 6]], [[0, 28], [42, 6]], [[0, 28], [-26, -16]], [[0, 28], [26, -16]], [[0, 28], [0, -36]]];
    tips.forEach(function (t, i) { g.p(lens(t[0], t[1], i < 2 ? 9 : 12), i < 2 ? '#e0aaff' : i < 4 ? '#c77dff' : '#9d4edd'); });
    g.l([[-38, 34], [38, 34]], '#7b2cbf', 3.5);
  };
  I.boxing = function (g) {
    g.r(-20, 14, 40, 28, WH, 6, DK, 2.5); g.l([[-20, 24], [20, 24]], RED, 3);
    g.c(2, -10, 30, RED); g.c(-22, 2, 13, RED2); g.l(q([-6, -32], [10, -28], [22, -16]), '#ff6b6b', 4);
  };
  I.martial = function (g) {
    g.r(-46, -9, 92, 18, DK, 3);
    g.p([[-6, 8], [4, 8], [-12, 44], [-24, 40]], DK); g.p([[0, 8], [10, 8], [24, 42], [12, 46]], DK);
    g.r(-12, -13, 24, 26, '#343a40', 5);
    g.l([[-20, 36], [-12, 38]], GOLD, 3); g.l([[16, 38], [23, 36]], GOLD, 3);
  };
  I.golf = function (g) {
    g.r(-46, 30, 92, 14, '#52b788', 7); g.r(-14, 32, 28, 8, DK, 4);
    g.l([[0, 36], [0, -44]], DK, 3.5); g.p([[1, -44], [36, -32], [1, -20]], RED);
    g.c(26, 26, 7, WH, DK, 2);
  };
  I.chess = function (g) {
    g.c(0, -26, 13, DK); g.r(-15, -12, 30, 7, DK, 3);
    g.p([[-9, -6], [9, -6], [17, 26], [-17, 26]], DK);
    g.r(-24, 24, 48, 9, DK, 3); g.r(-28, 33, 56, 9, DK, 3);
  };
  I.gaming = function (g) {
    g.c(-28, 10, 17, '#3a3f58'); g.c(28, 10, 17, '#3a3f58');
    g.r(-40, -20, 80, 40, '#3a3f58', 20);
    g.r(-32, -8, 6, 20, WH, 1); g.r(-39, -1, 20, 6, WH, 1);
    g.c(24, -8, 4.5, '#ff4d6d'); g.c(33, 1, 4.5, SKY); g.c(15, 1, 4.5, '#ffd60a'); g.c(24, 10, 4.5, '#06d6a0');
  };
  I.trophy = function (g) {
    g.c(-26, -24, 11, NONE, GOLD2, 5); g.c(26, -24, 11, NONE, GOLD2, 5);
    g.p([[-24, -42], [24, -42], [20, -12], [8, 4], [-8, 4], [-20, -12]], GOLD);
    g.r(-4, 3, 8, 16, GOLD2); g.r(-18, 18, 36, 9, GOLD2, 3); g.r(-24, 27, 48, 13, WOOD, 3);
    g.p(starPts(5, 0.45, 0, -22, 9, 0).map(function (p) { return [p.x, p.y]; }), '#fff3b0');
  };
  I.medal = function (g) {
    g.p([[-22, -46], [-8, -46], [6, -8], [-8, -8]], BLUE); g.p([[22, -46], [8, -46], [-6, -8], [8, -8]], RED);
    g.c(0, 16, 27, GOLD, GOLD2, 4);
    g.p(starPts(5, 0.45, 0, 16, 14, 0).map(function (p) { return [p.x, p.y]; }), '#fff3b0');
  };
  I.whistle = function (g) {
    g.c(-8, 10, 24, GREY, '#6c757d', 2); g.r(4, -12, 40, 15, GREY, 4, '#6c757d', 2);
    g.c(-8, 10, 8, '#6c757d'); g.c(-28, -24, 9, NONE, DK, 3); g.l([[-20, -18], [-14, -10]], DK, 3);
  };
  I.skate = function (g) {
    g.p([[-38, -6], [-24, -12], [24, -12], [38, -6], [24, 0], [-24, 0]], DK);
    g.r(-30, -40, 50, 28, '#e63946', 10); g.r(-34, -14, 58, 6, WH, 3);
    g.c(-20, 12, 8, GOLD); g.c(20, 12, 8, GOLD);
  };
  I.wave = function (g) {
    g.p(q([-46, 30], [-40, -40], [20, -30], 12).concat(q([20, -30], [0, -10], [8, 10], 8).slice(1)).concat([[46, 30]]), BLUE);
    g.p([[-46, 30], [46, 30], [46, 44], [-46, 44]], '#1d4ed8');
    g.l(q([-30, 14], [-26, -20], [6, -22]), WH, 3);
  };
  I.target = function (g) {
    g.c(0, 0, 44, WH, DK, 2); g.c(0, 0, 33, RED); g.c(0, 0, 22, WH); g.c(0, 0, 11, RED);
    g.l([[0, 0], [38, -38]], DK, 3.5); g.p([[38, -38], [46, -42], [42, -46], [44, -36]], DK);
  };

  // Festivals and seasons
  I.diya = function (g) {
    g.p(lens([0, 6], [0, -44], 13, 8), '#ffb703'); g.p(lens([0, 2], [0, -30], 7, 6), '#fff3b0');
    g.p([[-40, 4], [40, 4]].concat(arc(0, 4, 40, 0, 180, 18, 26).slice(1, -1)), '#c1440e');
    g.r(-42, 0, 84, 7, '#e85d04', 3);
    [-22, -8, 8, 22].forEach(function (x) { g.c(x, 16, 3.5, '#ffd166'); });
  };
  I.moon = function (g) {
    var oc = [0, 0, 38], ic = [17, -8, 32], phi = Math.atan2(ic[1], ic[0]) * 180 / Math.PI + 180, pts = [];
    for (var a = phi - 175; a <= phi + 175; a += 7) { var x = Math.cos(a * Math.PI / 180) * oc[2], y = Math.sin(a * Math.PI / 180) * oc[2]; if (Math.hypot(x - ic[0], y - ic[1]) >= ic[2]) pts.push([x, y]); }
    for (var b = phi + 175; b >= phi - 175; b -= 7) { var x2 = ic[0] + Math.cos(b * Math.PI / 180) * ic[2], y2 = ic[1] + Math.sin(b * Math.PI / 180) * ic[2]; if (Math.hypot(x2, y2) <= oc[2]) pts.push([x2, y2]); }
    g.p(pts, GOLD);
    g.p(starPts(5, 0.45, 26, -4, 11, 0).map(function (p) { return [p.x, p.y]; }), GOLD);
  };
  I.lantern = function (g) {
    g.l([[0, -46], [0, -36]], GOLD2, 3); g.r(-14, -38, 28, 8, GOLD, 3);
    g.r(-32, -30, 64, 58, '#d62828', 28);
    [-14, 0, 14].forEach(function (x) { g.l([[x, -27], [x, 25]], '#ff6b6b', 2); });
    g.r(-14, 26, 28, 8, GOLD, 3); g.l([[0, 34], [0, 48]], GOLD, 3); g.l([[-5, 40], [0, 48], [5, 40]], GOLD, 2);
  };
  I.tree = function (g) {
    g.r(-7, 30, 14, 14, WOOD, 2);
    g.p([[0, -8], [-40, 32], [40, 32]], GREEN2); g.p([[0, -28], [-32, 8], [32, 8]], GREEN); g.p([[0, -44], [-24, -14], [24, -14]], '#52b788');
    g.p(starPts(5, 0.45, 0, -44, 10, 0).map(function (p) { return [p.x, p.y]; }), GOLD);
    [[-14, 2, RED], [12, -10, GOLD], [-20, 24, SKY], [18, 20, RED], [0, 12, GOLD]].forEach(function (b) { g.c(b[0], b[1], 4, b[2]); });
  };
  I.pumpkin = function (g) {
    g.r(-44, -22, 44, 58, '#e85d04', 22); g.r(0, -22, 44, 58, '#e85d04', 22); g.r(-24, -26, 48, 64, ORANGE, 24);
    g.r(-4, -40, 8, 16, '#5a3e1b', 3); g.p(lens([4, -34], [22, -42], 5), GREEN);
    g.p([[-18, -6], [-8, -6], [-13, -16]], DK); g.p([[8, -6], [18, -6], [13, -16]], DK);
    g.p([[-22, 8], [-12, 14], [-6, 8], [0, 14], [6, 8], [12, 14], [22, 8], [14, 22], [-14, 22]], DK);
  };
  I.heart = function (g) {
    var pts = []; for (var t = 0; t < Math.PI * 2; t += Math.PI / 24) pts.push([16 * Math.pow(Math.sin(t), 3) * 2.7, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.7 - 4]);
    g.p(pts, RED);
    g.l(q([-26, -26], [-30, -10], [-20, 0]), '#ff8fa3', 4);
  };
  I.gift = function (g) {
    g.r(-36, -6, 72, 46, RED, 3); g.r(-40, -20, 80, 16, '#d62828', 3);
    g.r(-6, -20, 12, 60, GOLD); g.c(-12, -30, 9, NONE, GOLD, 5); g.c(12, -30, 9, NONE, GOLD, 5);
  };
  I.fireworks = function (g) {
    var cols = ['#ffd60a', '#ff4d6d', SKY];
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; g.l([[Math.cos(a) * 10, Math.sin(a) * 10], [Math.cos(a) * 36, Math.sin(a) * 36]], cols[i % 3], 4); g.c(Math.cos(a) * 43, Math.sin(a) * 43, 3.5, cols[i % 3]); }
    g.c(0, 0, 6, WH);
  };
  I.egg = function (g) {
    var pts = []; for (var t = 0; t < Math.PI * 2; t += Math.PI / 20) { var y = Math.sin(t); pts.push([Math.cos(t) * 31, y * (y < 0 ? 44 : 36) + 4]); }
    g.p(pts, '#ffafcc');
    var z = []; for (var x = -30; x <= 30; x += 7.5) z.push([x, x / 7.5 % 2 ? 0 : 8]);
    g.l(z, WH, 4); g.c(-10, -18, 4, '#a2d2ff'); g.c(10, -22, 4, '#a2d2ff'); g.c(0, 26, 4, '#cdb4db'); g.c(-16, 22, 3, '#cdb4db'); g.c(16, 22, 3, '#cdb4db');
  };
  I.colors = function (g) {
    [[-16, -12, 22, '#ff006e'], [16, -18, 19, '#ffbe0b'], [6, 14, 23, '#3a86ff'], [-22, 22, 13, '#8338ec'], [28, 18, 12, '#06d6a0']].forEach(function (b) { g.c(b[0], b[1], b[2], b[3]); });
    [[-40, -34, '#ff006e'], [36, -40, '#3a86ff'], [-42, 6, '#ffbe0b'], [40, -2, '#8338ec'], [-6, 42, '#06d6a0'], [20, 40, '#ff006e']].forEach(function (b) { g.c(b[0], b[1], 4, b[2]); });
  };
  I.leaf = function (g) {
    var pts = []; for (var i = 0; i <= 60; i++) { var t = i / 60 * Math.PI * 2 - Math.PI / 2, r = 42 * (0.55 + 0.45 * Math.abs(Math.cos(2.5 * (t + Math.PI / 2)))); pts.push([Math.cos(t) * r, Math.sin(t) * r * 0.95 - 4]); }
    g.p(pts, '#d9480f'); g.l([[0, -30], [0, 46]], '#7f2704', 3); g.l([[0, 6], [-24, -14]], '#7f2704', 2.5); g.l([[0, 6], [24, -14]], '#7f2704', 2.5);
  };
  I.menorah = function (g) {
    g.r(-30, 36, 60, 8, GOLD, 3); g.r(-3, 0, 6, 38, GOLD); g.r(-40, -2, 80, 6, GOLD, 3);
    for (var i = -4; i <= 4; i++) {
      var x = i * 9.5, top = i === 0 ? -30 : -22;
      g.r(x - 2.6, top, 5.2, -2 - top, i === 0 ? WH : SKY, 1);
      g.p(lens([x, top - 1], [x, top - 11], 3.5, 5), '#ffb703');
    }
  };
  I.rakhi = function (g) {
    g.l(q([-48, 6], [0, -6], [48, 6]), RED, 4);
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; g.c(Math.cos(a) * 18, Math.sin(a) * 18, 10, i % 2 ? '#ffb703' : ORANGE); }
    g.c(0, 0, 13, RED); g.c(0, 0, 6, SKY);
  };
  I.dandiya = function (g) {
    [-1, 1].forEach(function (k) {
      var a = rot([[-4, -44], [4, -44], [4, 44], [-4, 44]], 32 * k);
      g.p(a, k < 0 ? RED : '#7209b7');
      [-26, -6, 14, 34].forEach(function (y) { g.p(rot(box(-4.5, y, 9, 6), 32 * k), GOLD); });
    });
    g.c(0, -40, 5, GOLD); g.c(-36, 4, 4, '#06d6a0'); g.c(36, 4, 4, '#06d6a0');
  };
  I.rangoli = function (g) {
    for (var i = 0; i < 8; i++) { var a = i * 45; g.p(rot(lens([0, -12], [0, -46], 10, 6), a), ORANGE); }
    for (var j = 0; j < 8; j++) { var b = j * 45 + 22.5; g.p(rot(lens([0, -8], [0, -30], 7, 5), b), '#ffd166'); }
    g.c(0, 0, 13, RED); g.c(0, 0, 6, WH);
  };
  I.pot = function (g) {
    g.c(0, 12, 30, '#c1440e'); g.r(-16, -22, 32, 12, '#a33a0a', 3); g.r(-22, -26, 44, 8, '#e85d04', 4);
    g.c(-10, -32, 8, WH); g.c(3, -36, 9, WH); g.c(15, -30, 7, WH);
    g.l(q([-24, 10], [0, 22], [24, 10]), GOLD, 3); g.l([[36, 42], [30, -40]], '#52b788', 5); g.l([[-36, 42], [-30, -40]], '#52b788', 5);
  };
  I.flag = function (g) {
    var top = [], bot = []; for (var x = -32; x <= 42; x += 6) { top.push([x, -40 + Math.sin(x / 10) * 4]); bot.push([x, -4 + Math.sin(x / 10) * 4]); }
    g.l([[-34, 46], [-34, -46]], '#6c757d', 4);
    g.p(top.concat(bot.reverse()), BLUE);
    g.p(starPts(5, 0.45, 5, -22, 9, 0).map(function (p) { return [p.x, p.y]; }), WH);
  };
  I.tie = function (g) {
    g.p([[-14, -44], [14, -44], [8, -30], [-8, -30]], '#1d4ed8');
    g.p([[-8, -30], [8, -30], [18, 30], [0, 46], [-18, 30]], '#2f6fd6');
    [-18, -4, 10, 24].forEach(function (y) { g.l([[-12, y], [12, y - 10]], GOLD, 3); });
  };
  I.sun = function (g) {
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; g.l([[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 44, Math.sin(a) * 44]], '#ffb703', 5); }
    g.c(0, 0, 22, GOLD);
  };
  I.snow = function (g) {
    for (var i = 0; i < 6; i++) {
      var a = i * 60;
      g.l(rot([[0, 0], [0, -44]], a), SKY, 5);
      g.l(rot([[-10, -34], [0, -24], [10, -34]], a), SKY, 4);
    }
    g.c(0, 0, 6, WH, SKY, 3);
  };
  I.star = function (g) { g.p(starPts(5, 0.45, 0, 4, 46, 0).map(function (p) { return [p.x, p.y]; }), GOLD, GOLD2, 3); };
  I.kite = function (g) {
    g.p([[0, -44], [30, -6], [0, 26], [-30, -6]], RED); g.p([[0, -44], [30, -6], [0, -6]], GOLD);
    g.l([[0, -44], [0, 26]], DK, 1.5); g.l([[-30, -6], [30, -6]], DK, 1.5);
    g.l(q([0, 26], [16, 36], [8, 48]), DK, 2); g.p(rot(box(-4, 30, 8, 8), 45, 0, 34), SKY);
  };

  // Everyday topics
  I.grad = function (g) {
    g.r(-26, -6, 52, 26, DK, 5);
    g.p([[0, -34], [48, -14], [0, 6], [-48, -14]], DK);
    g.l([[0, -14], [36, -6], [36, 20]], GOLD, 3); g.r(32, 18, 8, 14, GOLD, 2);
  };
  I.book = function (g) {
    g.p([[-44, -28], [-2, -20], [-2, 36], [-44, 28]], WH, DK, 3); g.p([[44, -28], [2, -20], [2, 36], [44, 28]], WH, DK, 3);
    [-10, 0, 10].forEach(function (y) { g.l([[-36, y - 6], [-10, y - 2]], GREY, 2.5); g.l([[36, y - 6], [10, y - 2]], GREY, 2.5); });
    g.r(-3, -22, 6, 60, RED);
  };
  I.briefcase = function (g) {
    g.r(-14, -32, 28, 18, NONE, 6, '#5c3a1c', 5);
    g.r(-44, -18, 88, 56, WOOD, 8); g.r(-44, 2, 88, 6, '#6b4423'); g.r(-7, -2, 14, 14, GOLD, 2);
  };
  I.mic = function (g) {
    g.r(-16, -46, 32, 50, '#adb5bd', 16);
    [-34, -24, -14].forEach(function (y) { g.l([[-12, y], [12, y]], '#6c757d', 2); });
    g.l(arc(0, -10, 26, 0, 180, 14), DK, 4); g.l([[0, 16], [0, 36]], DK, 4); g.r(-18, 34, 36, 7, DK, 3);
  };
  I.coffee = function (g) {
    g.c(30, 6, 12, NONE, '#6f4e37', 6);
    g.p([[-30, -12], [30, -12], [22, 32], [-22, 32]], '#6f4e37'); g.r(-42, 32, 84, 8, '#d4a373', 4);
    [-14, 0, 14].forEach(function (x) { var pts = []; for (var y = -20; y >= -46; y -= 4) pts.push([x + Math.sin(y / 5) * 4, y]); g.l(pts, GREY, 3); });
  };
  I.cake = function (g) {
    g.r(-46, 36, 92, 6, GREY, 3);
    g.r(-38, 6, 76, 30, '#ffafcc', 6); g.r(-26, -18, 52, 26, '#ffc8dd', 6);
    g.l(arc(-26, 6, 6.5, 180, 0, 4).concat(arc(-13, 6, 6.5, 180, 0, 4)).concat(arc(0, 6, 6.5, 180, 0, 4)).concat(arc(13, 6, 6.5, 180, 0, 4)).concat(arc(26, 6, 6.5, 180, 0, 4)), WH, 3);
    g.r(-3, -36, 6, 18, SKY, 1); g.p(lens([0, -37], [0, -50], 4, 5), '#ffb703');
    [-24, -8, 8, 24].forEach(function (x) { g.c(x, 24, 3, RED); });
  };
  I.scissors = function (g) {
    g.p([[-2, -6], [44, -34], [46, -28], [4, 4]], GREY, '#6c757d', 2); g.p([[-2, 6], [44, 34], [46, 28], [4, -4]], GREY, '#6c757d', 2);
    g.l([[-18, -14], [0, 0]], RED, 6); g.l([[-18, 14], [0, 0]], RED, 6);
    g.c(-27, -18, 11, NONE, RED, 6); g.c(-27, 18, 11, NONE, RED, 6); g.c(1, 0, 4, DK);
  };
  I.medical = function (g) {
    g.c(0, 0, 46, WH, '#dee2e6', 2);
    g.r(-11, -34, 22, 68, RED, 4); g.r(-34, -11, 68, 22, RED, 4);
  };
  I.camera = function (g) {
    g.r(-16, -32, 32, 12, DK, 4); g.r(-44, -22, 88, 56, DK, 10);
    g.c(0, 6, 21, '#6c757d', WH, 4); g.c(0, 6, 10, '#1d4ed8'); g.c(-4, 2, 3, WH); g.r(26, -14, 10, 6, '#ffd60a', 2);
  };
  I.car = function (g) {
    g.p([[-46, 8], [-40, -4], [-24, -6], [-12, -22], [18, -22], [30, -6], [44, -2], [46, 8], [46, 20], [-46, 20]], RED);
    g.p([[-20, -7], [-10, -18], [2, -18], [2, -7]], '#cfe8ff'); g.p([[6, -18], [16, -18], [25, -7], [6, -7]], '#cfe8ff');
    g.c(-24, 20, 10, DK, GREY, 4); g.c(24, 20, 10, DK, GREY, 4); g.r(38, 4, 8, 5, GOLD, 2);
  };
  I.sparkle = function (g) {
    g.p(starPts(4, 0.28, -8, 8, 36, 0).map(function (p) { return [p.x, p.y]; }), SKY);
    g.p(starPts(4, 0.3, 28, -26, 15, 0).map(function (p) { return [p.x, p.y]; }), '#90e0ef');
    g.c(30, 30, 7, NONE, SKY, 3); g.c(-34, -34, 5, NONE, SKY, 3);
  };
  I.apple = function (g) {
    g.c(-12, 8, 27, RED); g.c(12, 8, 27, RED);
    g.r(-2, -32, 4, 14, '#5a3e1b', 2); g.p(lens([2, -24], [24, -36], 7), '#52b788');
    g.l(q([-22, -6], [-30, 8], [-22, 20]), '#ff8fa3', 4);
  };
  I.laptop = function (g) {
    g.r(-34, -36, 68, 46, DK, 4); g.r(-28, -30, 56, 34, '#4cc9f0', 2);
    g.p([[-6, -22], [-6, -4], [10, -13]], WH);
    g.p([[-46, 12], [46, 12], [40, 22], [-40, 22]], GREY);
  };
  I.house = function (g) {
    g.r(-32, -8, 64, 48, '#fff3e0', 0, DK, 3);
    g.p([[0, -44], [46, -6], [-46, -6]], RED);
    g.r(-8, 16, 16, 24, WOOD, 2); g.r(14, 4, 12, 12, SKY, 1); g.r(-26, 4, 12, 12, SKY, 1);
  };
  I.paw = function (g) {
    g.r(-22, 0, 44, 34, WOOD, 17);
    [[-28, -14], [-10, -30], [10, -30], [28, -14]].forEach(function (p) { g.c(p[0], p[1], 10, WOOD); });
  };
  I.music = function (g) {
    g.p([[-14, -30], [36, -40], [36, -28], [-14, -18]], DK);
    g.r(-14, -30, 6, 56, DK); g.r(30, -40, 6, 56, DK);
    g.c(-21, 26, 11, DK); g.c(23, 16, 11, DK);
  };
  I.plane = function (g) {
    var pts = [[0, -46], [6, -36], [6, -10], [44, 8], [44, 16], [6, 6], [6, 26], [18, 36], [18, 42], [0, 38], [-18, 42], [-18, 36], [-6, 26], [-6, 6], [-44, 16], [-44, 8], [-6, -10], [-6, -36]];
    g.p(rot(pts, 40), BLUE);
  };
  I.pizza = function (g) {
    g.p([[0, 44], [-34, -30], [34, -30]], '#ffd166'); g.r(-38, -42, 76, 14, '#d4a373', 7);
    [[-10, -14], [12, -10], [0, 12], [-16, -26]].forEach(function (p) { g.c(p[0], p[1], 6.5, '#d62828'); });
    g.c(14, -24, 3, GREEN); g.c(-4, -2, 3, GREEN);
  };
  I.megaphone = function (g) {
    g.p([[-28, -10], [28, -34], [28, 34], [-28, 10]], RED); g.r(-42, -12, 15, 24, RED2, 3); g.r(-24, 10, 10, 20, DK, 3);
    g.l(arc(30, 0, 12, -50, 50, 8), DK, 3.5); g.l(arc(30, 0, 20, -50, 50, 8), DK, 3.5);
  };
  I.calendar = function (g) {
    g.r(-40, -32, 80, 74, WH, 6, DK, 3); g.r(-40, -32, 80, 20, RED, 6); g.r(-40, -20, 80, 8, RED);
    g.r(-26, -42, 7, 16, DK, 3); g.r(19, -42, 7, 16, DK, 3);
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) g.r(-30 + c * 16, -4 + r * 14, 9, 8, r === 1 && c === 2 ? RED : '#ced4da', 2);
  };
  I.bulb = function (g) {
    for (var i = -2; i <= 2; i++) { var a = (i * 30 - 90) * Math.PI / 180; g.l([[Math.cos(a) * 38, -12 + Math.sin(a) * 38], [Math.cos(a) * 46, -12 + Math.sin(a) * 46]], '#ffb703', 4); }
    g.c(0, -12, 26, '#ffd60a'); g.r(-12, 8, 24, 12, '#ffd60a'); g.r(-12, 20, 24, 14, GREY, 3); g.l([[-10, 26], [10, 26]], '#6c757d', 2);
  };
  I.bag = function (g) {
    g.l(arc(0, -14, 14, 180, 360, 10), DK, 5);
    g.r(-32, -16, 64, 58, RED, 6); g.r(-32, -16, 64, 10, RED2, 3);
  };
  I.palette = function (g) {
    g.c(0, 0, 44, '#e9c46a'); g.c(16, 18, 9, '#5c3a1c');
    [[-22, -10, RED], [-6, -26, '#2a9d8f'], [16, -22, '#1d4ed8'], [-24, 14, '#9d4edd']].forEach(function (b) { g.c(b[0], b[1], 8, b[2]); });
  };
  I.plant = function (g) {
    g.p([[-22, 10], [22, 10], [16, 44], [-16, 44]], '#c1440e');
    g.l([[0, 10], [0, -18]], GREEN2, 4);
    g.p(lens([0, -6], [-34, -28], 12), GREEN); g.p(lens([0, -12], [32, -36], 12), '#52b788'); g.p(lens([0, -18], [-4, -48], 9), GREEN2);
  };
  I.heartHand = function (g) {
    g.p([[-44, 30], [-30, 8], [-6, 8], [10, 16], [-4, 22], [-18, 22], [6, 24], [34, 12], [44, 18], [16, 42], [-44, 44]], '#f4a261');
    var pts = []; for (var t = 0; t < Math.PI * 2; t += Math.PI / 16) pts.push([16 * Math.pow(Math.sin(t), 3) * 1.5, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 1.5 - 22]);
    g.p(pts, RED);
  };
  I.chef = function (g) {
    g.c(-18, -16, 18, WH, '#dee2e6', 2); g.c(18, -16, 18, WH, '#dee2e6', 2); g.c(0, -26, 20, WH, '#dee2e6', 2);
    g.r(-24, -10, 48, 30, WH, 3, '#dee2e6', 2); g.r(-24, 20, 48, 12, '#dee2e6', 3);
  };
  I.dumbbellRun = I.gym;

  /* More icons: places, moods, people, nature and memories. */
  var SKIN = '#f1c27d', SKIN2 = '#c68642', HAIR = '#3b2414', PINK = '#ff6b9d', CONC = '#6c757d', YEL = '#ffd166';
  function face(g, x, y, r, hair, long) {
    if (long) g.r(x - r * 1.1, y - r * 0.6, r * 2.2, r * 2.1, hair, r * 0.9);
    g.c(x, y, r, SKIN);
    g.p(arc(x, y - r * 0.1, r * 1.02, 180, 360, 12, r * 0.95), hair);
  }
  I.building = function (g) {
    g.r(-26, -46, 52, 92, '#5c7cfa', 3);
    for (var r = 0; r < 6; r++) for (var c = 0; c < 3; c++) g.r(-18 + c * 14, -38 + r * 13, 8, 8, (r + c) % 3 ? '#dbe4ff' : YEL, 1);
    g.r(-7, 30, 14, 16, DK, 1);
  };
  I.city = function (g) {
    g.r(-46, -4, 26, 50, '#748ffc', 2); g.r(-18, -40, 30, 86, '#4c6ef5', 2); g.r(14, -18, 32, 64, '#91a7ff', 2);
    [[-40, 4], [-30, 4], [-40, 18], [-30, 18], [-11, -30], [1, -30], [-11, -14], [1, -14], [-11, 2], [1, 2], [22, -8], [34, -8], [22, 8], [34, 8]].forEach(function (p) { g.r(p[0], p[1], 6, 7, WH, 1); });
    g.r(-50, 44, 100, 4, DK);
  };
  I.road = function (g) {
    g.p([[-50, 46], [-50, 20], [-8, -40], [8, -40], [50, 20], [50, 46]], GREEN);
    g.p([[-34, 46], [-6, -40], [6, -40], [34, 46]], '#495057');
    [[-40, -28], [-20, -6], [4, 22]].forEach(function (y, i) { var a = y[0], b = y[1], w1 = 1 + (a + 40) / 30, w2 = 1 + (b + 40) / 30; g.p([[-w1, a], [w1, a], [w2, b], [-w2, b]], YEL); });
  };
  I.bridge = function (g) {
    g.r(-50, 10, 100, 8, '#e8590c', 1);
    g.l(q([-50, 10], [0, -70], [50, 10]), '#e8590c', 5);
    for (var i = -3; i <= 3; i++) { var x = i * 12, t = (x + 50) / 100, yy = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * -70 + t * t * 10; g.l([[x, yy], [x, 10]], '#e8590c', 2); }
    g.r(-36, 18, 8, 28, CONC); g.r(28, 18, 8, 28, CONC);
    g.l(q([-50, 40], [0, 32], [50, 40]), SKY, 4);
  };
  I.smile = function (g) {
    g.c(0, 0, 44, YEL); g.c(-15, -10, 5, DK); g.c(15, -10, 5, DK);
    g.l(arc(0, 4, 22, 20, 160, 12), DK, 5);
    g.c(-27, 10, 6, '#ff8fa3'); g.c(27, 10, 6, '#ff8fa3');
  };
  I.sad = function (g) {
    g.c(0, 0, 44, '#a5d8ff'); g.c(-15, -10, 5, DK); g.c(15, -10, 5, DK);
    g.l(arc(0, 30, 18, 200, 340, 12), DK, 5);
    g.p(q([-17, -2], [-22, 12], [-17, 16]).concat(q([-17, 16], [-12, 12], [-17, -2]).slice(1)), BLUE);
  };
  I.rain = function (g) {
    g.c(-18, -8, 18, '#ced4da'); g.c(4, -18, 22, '#dee2e6'); g.c(24, -6, 16, '#ced4da'); g.r(-36, -6, 76, 18, '#dee2e6', 9);
    [[-24, 22], [-6, 30], [12, 22], [28, 30]].forEach(function (p) { g.l([[p[0], p[1]], [p[0] - 5, p[1] + 12]], BLUE, 4); });
  };
  I.people = function (g) {
    face(g, -18, -18, 13, HAIR); g.r(-36, 0, 36, 42, BLUE, 14);
    face(g, 18, -18, 13, '#7f4f24', true); g.r(0, 0, 36, 42, PINK, 14);
  };
  I.family = function (g) {
    face(g, -24, -22, 12, HAIR); g.r(-40, -6, 32, 50, BLUE, 12);
    face(g, 24, -22, 12, '#7f4f24', true); g.r(8, -6, 32, 50, PINK, 12);
    face(g, 0, 6, 9, HAIR); g.r(-11, 18, 22, 28, YEL, 9);
  };
  I.boy = function (g) {
    g.c(0, -14, 24, SKIN); g.p(arc(0, -18, 25, 180, 360, 14, 22), HAIR); g.p([[-25, -18], [-10, -30], [8, -24], [25, -18], [25, -26], [-25, -26]], HAIR);
    g.c(-8, -12, 3, DK); g.c(8, -12, 3, DK); g.l(arc(0, -6, 8, 30, 150, 8), DK, 3);
    g.r(-24, 14, 48, 34, BLUE, 14);
  };
  I.girl = function (g) {
    g.c(-26, -18, 10, HAIR); g.c(26, -18, 10, HAIR);
    g.c(0, -14, 24, SKIN); g.p(arc(0, -16, 25, 180, 360, 14, 22), HAIR);
    g.c(-8, -12, 3, DK); g.c(8, -12, 3, DK); g.l(arc(0, -6, 8, 30, 150, 8), DK, 3);
    g.p([[-10, 12], [10, 12], [28, 48], [-28, 48]], PINK); g.c(18, -34, 6, RED);
  };
  I.school = function (g) {
    g.r(-40, -6, 80, 52, '#f08c00', 2); g.p([[-46, -4], [0, -36], [46, -4]], RED);
    g.c(0, -14, 8, WH, DK, 2); g.l([[0, -14], [0, -19], [0, -14], [4, -12]], DK, 2);
    g.r(-8, 22, 16, 24, WOOD, 1); [[-32, 8], [-20, 8], [12, 8], [24, 8]].forEach(function (p) { g.r(p[0], p[1], 8, 10, SKY, 1); });
    g.l([[0, -36], [0, -50]], DK, 2); g.p([[0, -50], [14, -46], [0, -42]], BLUE);
  };
  I.hospital = function (g) {
    g.r(-40, -30, 80, 76, '#e9ecef', 3, GREY, 2);
    g.r(-8, -24, 16, 36, RED); g.r(-18, -14, 36, 16, RED);
    [[-34, 20], [-20, 20], [12, 20], [26, 20]].forEach(function (p) { g.r(p[0], p[1], 8, 8, SKY, 1); });
    g.r(-8, 30, 16, 16, BLUE, 1);
  };
  I.photos = function (g) {
    g.p(rot(box(-40, -34, 56, 46), -12, -12, -11), WH, GREY, 2);
    g.p(rot(box(-35, -29, 46, 30), -12, -12, -11), '#74c0fc');
    g.p(rot(box(-14, -14, 56, 50), 10, 14, 11), WH, GREY, 2);
    g.p(rot(box(-9, -9, 46, 32), 10, 14, 11), '#8ce99a');
    g.p(rot([[-6, 22], [10, 4], [22, 16], [30, 8], [36, 22]], 10, 14, 11), GREEN2); g.c(26, 0, 4, YEL);
  };
  I.palm = function (g) {
    g.l(q([4, 46], [-4, 10], [6, -18]), WOOD, 7);
    g.p(lens([6, -18], [-40, -24], 10), GREEN); g.p(lens([6, -18], [44, -26], 10), GREEN2);
    g.p(lens([6, -18], [-26, 8], 9), GREEN2); g.p(lens([6, -18], [34, 8], 9), GREEN); g.p(lens([6, -18], [2, -50], 9), '#52b788');
    g.c(2, -12, 4, WOOD); g.c(10, -12, 4, WOOD);
  };
  I.fist = function (g) {
    g.r(-12, 16, 24, 32, '#f4a261', 4);
    g.r(-24, -26, 48, 44, '#f4a261', 10);
    for (var i = 0; i < 4; i++) g.l([[-24 + i * 12 + 6, -26], [-24 + i * 12 + 6, -6]], '#c97b3e', 2.5);
    g.r(-30, -6, 18, 14, '#f4a261', 6);
  };
  I.mountain = function (g) {
    g.c(26, -26, 10, YEL);
    g.p([[-50, 44], [-14, -26], [22, 44]], '#495057'); g.p([[-14, -26], [-24, -6], [-14, -12], [-6, -6]], WH);
    g.p([[-6, 44], [24, -6], [50, 44]], '#6c757d'); g.p([[24, -6], [16, 8], [24, 4], [32, 8]], WH);
  };
  I.flower = function (g) {
    g.l(q([0, 2], [-4, 26], [0, 48]), GREEN2, 4); g.p(lens([0, 30], [-24, 16], 7), GREEN);
    for (var i = 0; i < 6; i++) { var a = i * 60; g.p(rot(lens([0, -14], [0, -46], 11), a, 0, -14), i % 2 ? '#ff8fab' : '#ff6b9d'); }
    g.c(0, -14, 9, YEL);
  };
  I.bird = function (g) {
    g.p(arc(0, 6, 30, 180, 360, 16, 26).concat([[30, 6], [10, 30], [-24, 22]]), SKY);
    g.c(18, -12, 14, SKY); g.c(22, -14, 3, DK); g.p([[30, -12], [44, -8], [30, -4]], ORANGE);
    g.p([[-6, -2], [-34, -26], [-16, 10]], BLUE); g.p([[-30, 8], [-48, 2], [-36, 18]], BLUE);
  };
  I.globe = function (g) {
    g.c(0, 0, 42, '#4dabf7');
    g.p([[-30, -20], [-10, -30], [-2, -16], [-18, -4], [-14, 12], [-28, 6]], GREEN);
    g.p([[8, -2], [26, -10], [34, 6], [20, 26], [10, 18]], GREEN);
    g.l(arc(0, 0, 42, 0, 360, 24), '#1c7ed6', 3);
  };
  I.rocket = function (g) {
    g.p(q([-14, 26], [-18, -20], [0, -48]).concat(q([0, -48], [18, -20], [14, 26]).slice(1)), '#e9ecef');
    g.c(0, -12, 8, SKY, DK, 2); g.p([[-14, 10], [-28, 30], [-14, 26]], RED); g.p([[14, 10], [28, 30], [14, 26]], RED);
    g.p([[-8, 26], [8, 26], [0, 48]], ORANGE); g.p([[-4, 26], [4, 26], [0, 38]], YEL);
  };
  I.bus = function (g) {
    g.r(-44, -30, 88, 56, YEL, 8); g.r(-38, -22, 76, 22, SKY, 3); g.l([[-12, -22], [-12, 0]], YEL, 3); g.l([[14, -22], [14, 0]], YEL, 3);
    g.r(-44, 8, 88, 6, DK); g.c(-24, 28, 10, DK); g.c(24, 28, 10, DK); g.c(-24, 28, 4, GREY); g.c(24, 28, 4, GREY);
  };
  I.crane = function (g) {
    g.r(-30, -30, 8, 76, ORANGE); g.r(-46, -34, 92, 7, ORANGE); g.p([[-26, -34], [-26, -48], [-12, -34]], ORANGE);
    g.l([[30, -27], [30, 6]], DK, 2); g.r(22, 6, 16, 12, '#495057', 1);
    g.r(-6, 18, 50, 28, GREY, 1); for (var i = 0; i < 3; i++) g.r(0 + i * 14, 24, 8, 8, WH, 1);
    g.r(-50, 44, 100, 4, DK);
  };
  I.lion = function (g) {
    for (var i = 0; i < 14; i++) { var a = i * Math.PI * 2 / 14; g.c(Math.cos(a) * 30, Math.sin(a) * 30 + 2, 14, '#b5651d'); }
    g.c(0, 2, 28, '#f6bd60'); g.c(-20, -20, 7, '#f6bd60'); g.c(20, -20, 7, '#f6bd60');
    g.c(-10, -4, 4, DK); g.c(10, -4, 4, DK); g.p([[-6, 8], [6, 8], [0, 14]], '#6f1d1b');
    g.l([[0, 14], [0, 20], [-7, 24]], DK, 2); g.l([[0, 20], [7, 24]], DK, 2);
  };
  I.handshake = function (g) {
    g.p([[-50, -6], [-26, -18], [-4, -10], [6, 2], [-10, 18], [-30, 12], [-50, 14]], '#f4a261');
    g.p([[50, -6], [26, -18], [4, -14], [-16, -2], [-8, 8], [12, 24], [30, 14], [50, 14]], SKIN2);
    g.r(-50, -10, 12, 28, BLUE, 2); g.r(38, -10, 12, 28, '#495057', 2);
  };
  K2.icons = I;
  // Draws an icon centred on (cx, cy) inside a size x size box.
  K2.drawIcon = function (name, cx, cy, size, op) { var g = G(cx, cy, size, op); (I[name] || I.star)(g); return g.o; };

  /* ---------- Icon layouts ---------- */
  function iconFill(p) { // a disc color the icon reads well on
    var a = p.accent, b = p.bg;
    return Math.abs(lum(a) - lum(b)) > 0.18 ? a : (p.accent2 && p.accent2 !== p.ink ? p.accent2 : p.bg2);
  }
  function stack(o, parts, x, y0, y1, w, align) {
    var total = 0; parts.forEach(function (q2) { total += q2.h + (q2.gap || 0); });
    var y = y0 + Math.max(0, (y1 - y0 - total) / 2);
    parts.forEach(function (q2) { q2.draw(x, y, w, align); y += q2.h + (q2.gap || 0); });
  }
  function textParts(W, H, p, f, c, u, w, availH, align, maxTitle) {
    var parts = [], used = 0, ink = p.ink, acc = lum(p.accent) === lum(p.bg) ? p.accent2 : p.accent;
    if (Math.abs(lum(acc) - lum(p.bg)) < 0.2) acc = ink;
    if (c.kicker) parts.push({ h: 34 * u, gap: 18 * u, draw: function (x, y, ww, al) { o_(parts).push(T(c.kicker.toUpperCase(), { left: x, top: y, width: ww, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: acc, charSpacing: 300, textAlign: al })); } });
    var subS = c.sub ? Math.min(38 * u, fit(c.sub, w, 38 * u, null, 2)) : 0, subH = c.sub ? textH(c.sub, subS, w, null, 1.2) : 0;
    used = (c.kicker ? 52 * u : 0) + (c.sub ? subH + 26 * u : 0) + (c.cta ? 120 * u : 0) + (c.foot ? 50 * u : 0);
    var wide = W > H * 1.2, tw = w * (wide ? 0.78 : 0.86), ts = fitBox(c.title, tw, Math.max(60 * u, availH - used) * (wide ? 0.85 : 0.92), maxTitle || 180 * u, f, wide ? 2 : isTall(W, H) ? 4 : 3), th = textH(c.title, ts, tw, f, headLH(f)) * (wide ? 1.1 : isTall(W, H) ? 1.06 : 1);
    parts.push({ h: th, gap: c.sub ? 22 * u : 10 * u, draw: function (x, y, ww, al) { o_(parts).push(T(c.title, { left: x, top: y, width: ww, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f), textAlign: al })); } });
    if (c.sub) parts.push({ h: subH, gap: 30 * u, draw: function (x, y, ww, al) { o_(parts).push(T(c.sub, { left: x, top: y, width: ww, fontFamily: f.b, fontSize: subS, fill: ink, opacity: 0.85, textAlign: al, lineHeight: 1.2 })); } });
    if (c.cta) parts.push({ h: 84 * u, gap: 20 * u, draw: function (x, y, ww, al) { var bw = Math.min(ww, btnW(c.cta, u)); button(o_(parts), c.cta, al === 'center' ? x + (ww - bw) / 2 : x, y, bw, 84 * u, acc === ink ? p.accent2 || ink : acc, f, u); } });
    if (c.foot) parts.push({ h: 30 * u, draw: function (x, y, ww, al) { o_(parts).push(T(c.foot, { left: x, top: y, width: ww, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: ink, opacity: 0.75, textAlign: al })); } });
    return parts;
  }
  var CUR = null; function o_() { return CUR; }
  function tag(o, label, x, y, u, fill, f) {
    var fs = 26 * u, w = Math.max(120 * u, label.length * fs * 0.66 + 50 * u), h = 54 * u;
    o.push(R({ left: x, top: y, width: w, height: h, rx: h / 2, ry: h / 2, fill: fill }));
    o.push(T(label.toUpperCase(), { left: x, top: y + (h - fs * 1.16) / 2, width: w, fontFamily: f.b, fontWeight: 'bold', fontSize: fs, fill: on(fill), textAlign: 'center', charSpacing: 100 }));
    return w;
  }

  // A big icon in a disc, with the headline stacked under it (beside it on wide pages).
  L.iconHero = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), disc = iconFill(p); CUR = o;
    if (land) {
      var r = H * 0.3, cx = W * 0.24, cy = H * 0.52;
      o.push(C({ left: cx - r * 1.35, top: cy - r * 1.35, radius: r * 1.35, fill: alpha(disc, 0.16) }));
      o.push(C({ left: cx - r, top: cy - r, radius: r, fill: disc }));
      K2.drawIcon(c.icon, cx, cy, r * 1.5).forEach(function (x) { o.push(x); });
      var tx = W * 0.46, tw = W * 0.48;
      stack(o, textParts(W, H, p, f, c, u, tw, H * 0.84, 'left', 150 * u), tx, H * 0.08, H * 0.92, tw, 'left');
      if (c.num) tag(o, c.num, W - 60 * u - Math.max(120 * u, c.num.length * 26 * u * 0.66 + 50 * u), 40 * u, u, p.ink, f);
    } else {
      var rr = Math.min(W * (isTall(W, H) ? 0.22 : 0.17), H * 0.15), cyy = (isTall(W, H) ? H * 0.1 : 60 * u) + rr + 40 * u;
      o.push(C({ left: W / 2 - rr * 1.4, top: cyy - rr * 1.4, radius: rr * 1.4, fill: alpha(disc, 0.16) }));
      o.push(C({ left: W / 2 - rr, top: cyy - rr, radius: rr, fill: disc }));
      K2.drawIcon(c.icon, W / 2, cyy, rr * 1.5).forEach(function (x) { o.push(x); });
      if (c.num) tag(o, c.num, 50 * u, 50 * u, u, p.ink, f);
      var top = cyy + rr * 1.4 + 30 * u, tw2 = W * 0.84;
      stack(o, textParts(W, H, p, f, c, u, tw2, H - top - 70 * u, 'center'), W * 0.08, top, H - 60 * u, tw2, 'center');
    }
    return { background: lin(W, H, [p.bg, p.bg2], true), objects: o };
  };

  // A solid band holds the icon; the text sits beside it (or under it on tall pages).
  L.iconBand = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H) || W >= H, band = iconFill(p); CUR = o;
    if (land) {
      var bw = W * 0.38;
      o.push(R({ left: 0, top: 0, width: bw, height: H, fill: band }));
      o.push(POLY([{ x: bw, y: 0 }, { x: bw + W * 0.06, y: 0 }, { x: bw, y: H }], { fill: band }));
      for (var i = 0; i < 3; i++) o.push(C({ left: bw * 0.5 - (H * 0.34 + i * H * 0.1), top: H * 0.5 - (H * 0.34 + i * H * 0.1), radius: H * 0.34 + i * H * 0.1, fill: NONE, stroke: on(band), strokeWidth: 3 * u, opacity: 0.18 }));
      K2.drawIcon(c.icon, bw * 0.5, H * 0.5, Math.min(bw * 0.8, H * 0.62)).forEach(function (x) { o.push(x); });
      var tx = bw + W * 0.09, tw = W - tx - W * 0.05;
      stack(o, textParts(W, H, p, f, c, u, tw, H * 0.86, 'left', 160 * u), tx, H * 0.07, H * 0.93, tw, 'left');
    } else {
      var bh = H * 0.4;
      o.push(R({ left: 0, top: 0, width: W, height: bh, fill: band }));
      o.push(POLY([{ x: 0, y: bh }, { x: W, y: bh }, { x: W, y: bh + H * 0.04 }], { fill: band }));
      for (var j = 0; j < 3; j++) { var rr = bh * (0.34 + j * 0.12); o.push(C({ left: W / 2 - rr, top: bh * 0.5 - rr, radius: rr, fill: NONE, stroke: on(band), strokeWidth: 3 * u, opacity: 0.18 })); }
      K2.drawIcon(c.icon, W / 2, bh * 0.5, bh * 0.62).forEach(function (x) { o.push(x); });
      if (c.num) tag(o, c.num, 50 * u, 50 * u, u, p.ink === on(band) ? p.bg : p.ink, f);
      var top = bh + H * 0.06, tw2 = W * 0.84;
      stack(o, textParts(W, H, p, f, c, u, tw2, H - top - 60 * u, 'center'), W * 0.08, top, H - 50 * u, tw2, 'center');
    }
    return { background: p.bg, objects: o };
  };

  // Small icons scattered around the edges, with the message on a card in the middle.
  L.iconScatter = function (W, H, p, f, c) {
    var u = U(W, H), o = [], m = Math.min(W, H), land = isLand(W, H); CUR = o;
    var spots = land ? [[0.07, 0.2, 0.16], [0.93, 0.22, 0.2], [0.1, 0.84, 0.2], [0.9, 0.82, 0.15]]
      : [[0.12, 0.08, 0.17], [0.88, 0.12, 0.22], [0.1, 0.92, 0.22], [0.9, 0.9, 0.16], [0.06, 0.5, 0.1], [0.95, 0.52, 0.12]];
    spots.forEach(function (s, i) { K2.drawIcon(c.icon, W * s[0], H * s[1], m * s[2] * 1.6, i % 2 ? 0.85 : 1).forEach(function (x) { o.push(x); }); });
    var cw = land ? W * 0.62 : W * 0.78, ch = land ? H * 0.72 : H * 0.62, cx = (W - cw) / 2, cy = (H - ch) / 2;
    var card = lum(p.bg) > 0.5 ? '#ffffff' : p.bg2;
    o.push(R({ left: cx + 14 * u, top: cy + 14 * u, width: cw, height: ch, rx: 36 * u, ry: 36 * u, fill: 'rgba(0,0,0,0.18)' }));
    o.push(R({ left: cx, top: cy, width: cw, height: ch, rx: 36 * u, ry: 36 * u, fill: card }));
    var pp = Object.assign({}, p, { bg: card, ink: on(card) === '#ffffff' ? (lum(p.ink) < 0.5 ? '#ffffff' : p.ink) : (lum(p.ink) < 0.5 ? p.ink : '#1d2230') });
    if (c.num) { var tw0 = Math.max(120 * u, c.num.length * 26 * u * 0.66 + 50 * u); tag(o, c.num, cx + (cw - tw0) / 2, cy - 27 * u, u, p.accent, f); }
    var pad = cw * 0.08;
    stack(o, textParts(W, H, pp, f, c, u, cw - 2 * pad, ch - 80 * u, 'center', 150 * u), cx + pad, cy + 40 * u, cy + ch - 40 * u, cw - 2 * pad, 'center');
    return { background: lin(W, H, [p.bg, p.bg2]), objects: o };
  };

  // Two sides of a match: crests with initials, a VS disc, then the date and the place.
  function crest(o, cx, cy, s, fill, ink, name, f) {
    o.push(POLY([{ x: cx - s, y: cy - s * 1.1 }, { x: cx + s, y: cy - s * 1.1 }, { x: cx + s, y: cy + s * 0.2 }, { x: cx, y: cy + s * 1.2 }, { x: cx - s, y: cy + s * 0.2 }], { fill: fill, stroke: ink, strokeWidth: s * 0.06 }));
    var ini = name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    o.push(T(ini, { left: cx - s, top: cy - s * 0.62, width: 2 * s, fontFamily: f.h, fontWeight: f.hw, fontSize: s * 0.9, fill: on(fill), textAlign: 'center', lineHeight: 1 }));
  }
  L.versus = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = (c.items[0] || 'Home').split('|')[0], b = (c.items[1] || 'Away').split('|')[0];
    var c1 = p.accent, c2 = p.accent2 && p.accent2 !== p.ink && p.accent2 !== '#ffffff' ? p.accent2 : (lum(p.bg2) !== lum(p.bg) ? p.bg2 : p.ink);
    var ink = p.ink;
    o.push(POLY([{ x: W * 0.56, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: W * 0.44, y: H }], { fill: alpha(c2, 0.18) }));
    K2.drawIcon(c.icon, W - Math.min(W, H) * 0.12, Math.min(W, H) * 0.12, Math.min(W, H) * 0.16, 0.9).forEach(function (x) { o.push(x); });
    var pad = W * 0.07, tw = W - 2 * pad - Math.min(W, H) * 0.24, y = land ? H * 0.08 : H * 0.07;
    if (c.kicker) { o.push(T(c.kicker.toUpperCase(), { left: pad, top: y, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: lum(c1) === lum(p.bg) ? ink : c1, charSpacing: 300 })); y += 50 * u; }
    var ts = fitBox(c.title, tw, (land ? H * 0.22 : H * 0.17), 120 * u, f, 2), th = textH(c.title, ts, tw, f, headLH(f));
    o.push(T(c.title, { left: pad, top: y, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f) }));
    y += th + 30 * u;
    var bottomH = (c.num ? 90 : 0) * u + (c.foot ? 46 : 0) * u + (c.cta ? 110 : 0) * u + 40 * u;
    var midTop = y, midBot = H - bottomH, mh = midBot - midTop;
    var s = Math.min(W * (land ? 0.1 : 0.16), mh * 0.3), cy = midTop + mh * 0.42;
    var xA = land ? W * 0.27 : W * 0.25, xB = W - xA;
    crest(o, xA, cy, s, c1, ink, a, f); crest(o, xB, cy, s, c2, ink, b, f);
    var nw = W * (land ? 0.3 : 0.42), ns = Math.min(46 * u, fit(a, nw, 46 * u, f, 1), fit(b, nw, 46 * u, f, 1));
    o.push(T(a.toUpperCase(), { left: xA - nw / 2, top: cy + s * 1.35, width: nw, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: ink, textAlign: 'center' }));
    o.push(T(b.toUpperCase(), { left: xB - nw / 2, top: cy + s * 1.35, width: nw, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: ink, textAlign: 'center' }));
    var vr = s * 0.55;
    o.push(C({ left: W / 2 - vr, top: cy - vr, radius: vr, fill: ink }));
    o.push(T('VS', { left: W / 2 - vr, top: cy - vr * 0.45, width: vr * 2, fontFamily: f.h, fontWeight: f.hw, fontSize: vr * 0.8, fill: on(ink), textAlign: 'center', lineHeight: 1 }));
    var by = midBot + 10 * u;
    if (c.num) { o.push(T(c.num, { left: pad, top: by, width: W - 2 * pad, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.num, W - 2 * pad, 64 * u, f, 1), fill: ink, textAlign: 'center' })); by += 86 * u; }
    if (c.foot) { o.push(T(c.foot, { left: pad, top: by, width: W - 2 * pad, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: ink, opacity: 0.8, textAlign: 'center' })); by += 46 * u; }
    if (c.cta) { var bw = btnW(c.cta, u); button(o, c.cta, (W - bw) / 2, by + 10 * u, bw, 84 * u, c1, f, u); }
    return { background: lin(W, H, [p.bg, p.bg2], true), objects: o };
  };

  K2.iconNative = { iconHero: 1, iconBand: 1, iconScatter: 1, versus: 1 };
  // A large, faint icon in the bottom-right corner, for layouts that have no icon of their own.
  K2.iconMark = function (name, W, H) {
    var m = Math.min(W, H), s = m * 0.5;
    return K2.drawIcon(name, W - s * 0.3, H - s * 0.3, s, 0.16);
  };
})();

/* ---------- Library data and generation ---------- */
(function () {
  'use strict';
  var K = window.PIX_TPL_KIT, K2 = window.PIX_TPL_KIT2;
  if (!K || !K2 || window.PIX_TEMPLATE_LIBRARY) return;
  var L = K2.L, P = K2.P, F = K2.F;

  /* Themes: what a template is about. Each brings its own palettes, fonts, photos and fallbacks. */
  var THEMES = {
    sale: { name: 'Sale and offers', pals: ['tomato', 'marigold', 'electric', 'lemon', 'cobalt', 'fiesta', 'neon', 'sunset', 'crimson'], fonts: ['punchy', 'bold', 'poster', 'spartan', 'kanit', 'bangers', 'rubik'], photos: ['fashion', 'city', 'people'], num: '50%' },
    food: { name: 'Food and drink', pals: ['espresso', 'citrus', 'terracotta', 'cream', 'clay', 'peach', 'olive', 'tomato'], fonts: ['fat', 'lobster', 'pacifico', 'slab', 'zilla', 'magazine', 'retro'], photos: ['food', 'coffee', 'fruit'], num: '2 FOR 1' },
    travel: { name: 'Travel', pals: ['ocean', 'teal', 'sand', 'aqua', 'sky', 'sunset', 'forest', 'midnight'], fonts: ['oswald', 'modern', 'editorial', 'sora', 'retro', 'raleway'], photos: ['mountain', 'beach', 'lake', 'sea', 'road', 'forest'], num: '7 DAYS' },
    fitness: { name: 'Fitness and sport', pals: ['neon', 'night', 'tomato', 'cobalt', 'electric', 'emerald', 'marigold'], fonts: ['bold', 'punchy', 'kanit', 'oswald', 'poster', 'spartan'], photos: ['road', 'people', 'nature'], num: '30 DAYS' },
    business: { name: 'Business', pals: ['navygold', 'slate', 'denim', 'ice', 'mono', 'midnight', 'carbon', 'sky', 'paper'], fonts: ['corporate', 'clean', 'tech', 'sora', 'modern', 'raleway'], photos: ['workspace', 'laptop', 'city', 'desk'], num: '+48%' },
    education: { name: 'Education', pals: ['sky', 'lemon', 'mint', 'denim', 'citrus', 'pastel', 'spruce'], fonts: ['friendly', 'clean', 'kalam', 'zilla', 'merri', 'titan'], photos: ['books', 'desk', 'laptop'], num: '101' },
    event: { name: 'Events', pals: ['electric', 'dusk', 'berry', 'night', 'cobalt', 'plum', 'midnight', 'fiesta'], fonts: ['bold', 'poster', 'bungee', 'retro', 'oswald', 'modern'], photos: ['music', 'city', 'people', 'architecture'], num: 'SAT 8PM' },
    wedding: { name: 'Weddings', pals: ['cream', 'blush', 'sage', 'rosegold', 'gold', 'olive', 'sand'], fonts: ['elegant', 'parisienne', 'dancing', 'classic', 'bodoni', 'prata'], photos: ['flowers', 'nature', 'lake'], num: '06.20' },
    birthday: { name: 'Birthdays and parties', pals: ['candy', 'bubblegum', 'lemon', 'fiesta', 'pastel', 'berry', 'marigold'], fonts: ['titan', 'friendly', 'pacifico', 'bungee', 'hand', 'retro'], photos: ['flowers', 'people', 'fruit'], num: '30' },
    holiday: { name: 'Holidays and seasons', pals: ['emerald', 'crimson', 'navygold', 'gold', 'tomato', 'ice', 'espresso', 'forest'], fonts: ['classic', 'dancing', 'lobster', 'fat', 'editorial', 'parisienne'], photos: ['forest', 'nature', 'sky'], num: '25%' },
    quotes: { name: 'Quotes', pals: ['paper', 'cream', 'mono', 'sage', 'carbon', 'blush', 'midnight', 'olive', 'pastel'], fonts: ['editorial', 'magazine', 'fraunces', 'lora', 'prata', 'bodoni', 'hand'], photos: ['sky', 'lake', 'flowers', 'mountain'], num: '' },
    fashion: { name: 'Fashion and beauty', pals: ['blush', 'rosegold', 'mono', 'paper', 'plum', 'peach', 'candy'], fonts: ['bodoni', 'fat', 'editorial', 'raleway', 'prata', 'magazine'], photos: ['fashion', 'woman', 'flowers'], num: 'NEW' },
    tech: { name: 'Technology', pals: ['midnight', 'electric', 'cobalt', 'neon', 'slate', 'ice', 'dusk'], fonts: ['tech', 'mono', 'sora', 'clean', 'spartan', 'rubik'], photos: ['laptop', 'desk', 'workspace', 'camera'], num: 'v2.0' },
    realestate: { name: 'Real estate', pals: ['navygold', 'sand', 'paper', 'denim', 'olive', 'carbon', 'clay'], fonts: ['corporate', 'editorial', 'classic', 'raleway', 'lora', 'clean'], photos: ['architecture', 'city', 'desk'], num: '3 BED' },
    music: { name: 'Music', pals: ['electric', 'neon', 'dusk', 'night', 'plum', 'fiesta', 'midnight'], fonts: ['bungee', 'retro', 'bold', 'mono', 'poster', 'bangers'], photos: ['music', 'city', 'people'], num: 'LIVE' },
    wellness: { name: 'Health and wellness', pals: ['sage', 'mint', 'aqua', 'pastel', 'olive', 'blush', 'sand'], fonts: ['clean', 'lora', 'raleway', 'editorial', 'friendly', 'fraunces'], photos: ['nature', 'plant', 'lake', 'flowers'], num: '10 MIN' },
    nonprofit: { name: 'Community and causes', pals: ['forest', 'sage', 'spruce', 'denim', 'citrus', 'terracotta', 'teal'], fonts: ['friendly', 'zilla', 'modern', 'merri', 'clean'], photos: ['nature', 'people', 'plant'], num: '1,000' },
    kids: { name: 'Kids and family', pals: ['lemon', 'candy', 'sky', 'citrus', 'bubblegum', 'mint', 'marigold'], fonts: ['titan', 'friendly', 'kalam', 'hand', 'amatic', 'pacifico'], photos: ['fruit', 'flowers', 'nature'], num: 'AGES 5+' },
    nature: { name: 'Nature', pals: ['forest', 'sage', 'emerald', 'teal', 'olive', 'sky', 'sand'], fonts: ['editorial', 'oswald', 'lora', 'raleway', 'fraunces', 'amatic'], photos: ['forest', 'mountain', 'lake', 'nature', 'plant'], num: '' },
    sports: { name: 'Sports', pals: ['neon', 'night', 'cobalt', 'emerald', 'tomato', 'midnight', 'electric', 'marigold', 'teal', 'crimson', 'lemon', 'ice'], fonts: ['bold', 'punchy', 'kanit', 'oswald', 'poster', 'spartan', 'bungee', 'rubik'], photos: ['people', 'road', 'nature'], num: '' },
    festival: { name: 'Festivals', pals: ['marigold', 'crimson', 'plum', 'emerald', 'navygold', 'fiesta', 'dusk', 'gold', 'midnight', 'cream', 'berry', 'sunset'], fonts: ['fat', 'lobster', 'pacifico', 'classic', 'dancing', 'titan', 'retro', 'prata', 'bodoni'], photos: ['flowers', 'sky', 'nature'], num: '' },
    pets: { name: 'Pets', pals: ['peach', 'lemon', 'mint', 'aqua', 'clay', 'candy', 'citrus'], fonts: ['friendly', 'titan', 'hand', 'kalam', 'rubik', 'pacifico'], photos: ['nature', 'forest', 'people'], num: 'ADOPT' }
  };

  // Copy is written as: theme | kicker | title | sub | cta | num | photo | foot | items | body (items split by ';', item parts by '/', body lines by '~')
  function cp(s) {
    var a = s.split('|').map(function (x) { return x.trim(); });
    var c = { theme: a[0], kicker: a[1], title: a[2], sub: a[3], cta: a[4], num: a[5], photo: a[6], foot: a[7], body: a[9] ? a[9].replace(/~/g, '\n') : '' };
    if (a[8]) c.items = a[8].split(';').map(function (x) { return x.trim().replace(/\//g, '|'); });
    Object.keys(c).forEach(function (k) { if (c[k] === '' || c[k] == null) delete c[k]; });
    return c;
  }
  window.PIX_TPL_DATA = { THEMES: THEMES, cp: cp, cats: [] };
})();

/* ---------- Categories (added below in blocks) ---------- */
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // Shared copy for social posts; each social format takes its own slice.
  D.social = [
    'sale|Flash sale|Everything Must Go|Up to 70% off for 48 hours only|Shop the sale|70%|fashion',
    'food|Now open|Brunch Club|Bottomless coffee every Sunday till noon|Book a table|SUNDAYS|coffee',
    'travel|Wanderlust|Find Your Next Escape|Weekend trips from $199|Explore trips|$199|beach',
    'fitness|New program|30 Day Strength Challenge|Fifteen minutes a day, no gym needed|Join free|30 DAYS|road',
    'business|Tip of the week|Work Smarter, Not Longer|Three habits that save an hour a day|Read more|1 HR|workspace||Batch your email/Check it twice a day;Block focus time/Two hours, no meetings;Plan tomorrow today/Five minutes before you leave',
    'quotes|Monday motivation|Small steps every day add up to big results|Anonymous',
    'fashion|Just landed|The Autumn Edit|Warm tones, soft knits, easy layers|Shop now|NEW|fashion',
    'event|This Saturday|Night Market|Street food, live music and local makers|Get directions|SAT 6PM|city',
    'birthday|Party time|Happy Birthday, Sam!|Wishing you the best year yet|Send wishes|30|flowers',
    'wellness|Self care|Slow Down Sunday|Five ways to rest and reset|Save this post|5 WAYS|plant||Unplug for an hour/Leave the phone in another room;Take a long walk/No goal, just wander;Cook something new/Try one simple recipe;Read for fun/Fiction counts;Sleep early/Lights out by ten',
    'tech|Product update|Meet Dark Mode|Easier on the eyes, day or night|Update now|v2.0|laptop',
    'realestate|Just listed|Sunny Loft Downtown|2 beds, 2 baths, rooftop terrace|Book a viewing|2 BED|architecture',
    'nonprofit|Volunteer with us|Plant 1,000 Trees|Join our spring planting day in the park|Sign up|1,000|nature',
    'kids|Summer camp|Little Explorers Camp|Outdoor fun for ages 5 to 10|Enroll now|AGES 5+|nature',
    'music|Live tonight|The Midnight Set|Doors 9 PM, all ages welcome|Get tickets|LIVE|music',
    'holiday|Season greetings|Warm Wishes This Winter|From our family to yours|Shop gifts|25%|forest',
    'pets|Adopt, do not shop|Meet Biscuit|A sweet two year old looking for a home|Adopt today|ADOPT|nature',
    'education|Free webinar|Learn to Code in 30 Days|Live lessons every Tuesday evening|Save your seat|30 DAYS|laptop',
    'nature|Weekend hike|Into the Wild|Trail guide to the best views nearby|See the map||mountain',
    'sale|Members only|Double Points Week|Earn twice the rewards on every order|Shop now|2X|people',
    'food|Recipe|Five Minute Smoothie Bowl|Banana, berries, oats and honey|Get the recipe|5 MIN|fruit||Banana/One frozen;Berries/A handful;Oats/Two spoons;Honey/To taste',
    'travel|Packing list|Weekend Bag Essentials|Everything you need, nothing you do not|Save the list||road||Passport and tickets/Keep them together;Charger/And a spare cable;Light jacket/Weather changes fast;Snacks/For the road',
    'fitness|Coach tips|Run Your First 5K|A simple eight week plan for beginners|Start today|5K|road||Week 1 to 2/Walk and jog;Week 3 to 4/Jog longer;Week 5 to 6/Run 20 minutes;Week 7 to 8/Race day ready',
    'quotes|Words to live by|Do what you can, with what you have, where you are|Theodore Roosevelt',
    'business|We are hiring|Join a Team That Cares|Remote friendly roles in design and engineering|See open roles|8 ROLES|workspace',
    'fashion|Style guide|Three Ways to Wear White|Clean, crisp and easy all summer|Shop the look|3 LOOKS|fashion||Linen shirt/Tuck it in;Wide trousers/Add a belt;Simple sneakers/Keep it light',
    'event|Save the date|Design Week 2027|Talks, workshops and studio tours|Register free|MAY 4|architecture',
    'birthday|You are invited|Pool Party Bash|Bring your swimsuit and your best moves|RSVP now|SAT 2PM|beach',
    'wellness|Mindful moment|Breathe In, Breathe Out|A two minute reset for busy days|Try it now|2 MIN|lake',
    'tech|Launch day|Say Hello to Pixel Pro|Our fastest app ever, now on every device|Download|NEW|laptop',
    'realestate|Open house|Family Home with Garden|Sunday 1 to 4 PM, everyone welcome|Get directions|4 BED|architecture',
    'nonprofit|Donate today|Every Meal Matters|Help us serve 500 families this month|Give now|500|people',
    'kids|Story time|Saturday Reading Club|Free books and snacks for little readers|Join us|10 AM|books',
    'music|New single|Out Now Everywhere|Stream the track that started it all|Listen now|NEW|music',
    'holiday|Spring is here|Fresh Picks for Spring|Bright colors and new beginnings|Shop spring|20%|flowers',
    'pets|Pet care|Happy Paws Grooming|Bath, trim and nails in one visit|Book now|$35|nature',
    'education|Back to school|Ready, Set, Learn|Supplies, schedules and study tips|Get the guide|A+|books',
    'nature|Earth day|Protect What You Love|Small changes that help the planet|Take the pledge||forest||Carry a bottle/Skip plastic;Walk or bike/Short trips count;Buy local/Less shipping;Plant something/Even one pot',
    'sale|Last chance|Ends Tonight at Midnight|Final hours to save on all bestsellers|Shop now|40%|fashion',
    'food|Happy hour|Two for One Tacos|Every weekday from 4 to 6 PM|See the menu|2 FOR 1|food',
    'travel|Hidden gems|Seven Beaches You Have Not Heard Of|Quiet sand, clear water, fewer crowds|Read the guide|7|beach',
    'fitness|Studio class|Sunrise Yoga on the Roof|Every Wednesday at 6:30 AM|Book a mat|6:30 AM|nature',
    'business|Case study|How We Doubled Sales|What changed in six months, step by step|Read the story|2X|desk',
    'quotes|Note to self|Be proud of how far you have come|Keep going',
    'fashion|Beauty tip|Glow Like You Mean It|A simple three step evening routine|Watch now|3 STEPS|woman||Cleanse/Gentle and warm;Hydrate/Serum then cream;Rest/Eight hours helps',
    'event|Workshop|Pottery for Beginners|All materials included, no experience needed|Book a spot|$45|architecture',
    'birthday|Cheers to you|Sweet Sixteen|Dinner, dancing and lots of cake|RSVP|16|fruit',
    'wellness|Healthy habits|Drink More Water|Eight glasses, one day at a time|Start today|8 CUPS|lake',
    'tech|Did you know|Shortcuts That Save Time|Five keyboard tricks everyone should know|Learn more|5 TIPS|desk||Copy and paste/Ctrl C, Ctrl V;Undo/Ctrl Z;Find/Ctrl F;Switch apps/Alt Tab;Screenshot/Win Shift S',
    'realestate|Market update|Prices This Quarter|What buyers and sellers should know|Read the report|+3%|city',
    'nonprofit|Thank you|We Did It Together|Your support built a new library|See the impact|THANKS|books',
    'kids|Craft idea|Make a Paper Kite|An easy weekend project for the family|See the steps||sky||Cut the paper/A big diamond;Add sticks/Make a cross;Tie the string/Long and strong;Decorate/Colors and tails',
    'music|Festival lineup|Summer Sound Weekend|Three stages, forty artists, one field|Buy passes|JUL 14|music',
    'holiday|Happy new year|Hello 2027|Here is to fresh starts and big dreams|Make a wish|2027|sky',
    'pets|Pet tip|Keep Your Dog Cool|Five ways to beat the summer heat|Read tips|5 TIPS|nature',
    'education|Study smart|The Pomodoro Method|Work 25 minutes, rest 5, repeat|Try it|25 MIN|desk',
    'nature|Golden hour|Chasing Sunsets|The best spots to watch the sky glow|See the spots||sky',
    'sale|Grand opening|Celebrate With Us|Free gift with every purchase today|Visit the store|FREE|city',
    'food|From our kitchen|Homemade Pasta Night|Learn to roll, cut and cook it fresh|Join the class|$30|food',
    'travel|City guide|48 Hours in the City|Where to eat, sleep and explore|Plan your trip|48 HRS|city',
    'fitness|Personal best|New Year, New Goals|Book a free session with a trainer|Claim session|FREE|people',
    'business|Webinar|Grow Your Small Business|Practical marketing for busy owners|Register|JUN 9|laptop',
    'quotes|Daily reminder|Rest is part of the work|Take care of yourself',
    'fashion|Collab drop|Limited Edition Sneakers|Only 300 pairs worldwide|Get notified|300|fashion',
    'event|Comedy night|Laugh Out Loud|Five comedians, one unforgettable night|Get tickets|FRI 9PM|people',
    'kids|Family fun|Pumpkin Patch Day|Hayrides, cider and pumpkins to pick|Plan a visit|OCT|nature',
    'wellness|Meditation|Ten Minutes of Calm|A guided session for better sleep|Listen now|10 MIN|lake',
    'tech|Security tip|Turn On Two Step Sign In|One small step keeps your account safe|Learn how|2FA|laptop',
    'realestate|Sold|Another Happy Family|Congratulations on your new home|Contact us|SOLD|architecture',
    'nonprofit|Blood drive|Give Blood, Save Lives|Community center, Friday 9 AM to 3 PM|Book a slot|3 LIVES|people',
    'music|Open mic|Your Stage Tonight|Sign up at the bar from 7 PM|Learn more|7 PM|music'
  ];
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  D.cats.push({ id: 'ig-post', name: 'Instagram posts', type: 'ig-post', tags: 'social square instagram',
    layouts: ['stripe', 'tiles', 'echo', 'arch', 'ribbon', 'sunburst', 'dots', 'glass', 'badge', 'gradient', 'brutal', 'rise', 'collage', 'magazine', 'initial', 'checklist'],
    copy: D.social });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  D.cats.push({ id: 'story', name: 'Stories', type: 'story', tags: 'social vertical reel story',
    layouts: ['stripe', 'arch', 'ribbon', 'sunburst', 'dots', 'glass', 'badge', 'gradient', 'brutal', 'rise', 'collage', 'magazine', 'initial'],
    copy: D.social.slice(24).concat(D.social.slice(0, 24)) });
  D.cats.push({ id: 'ig-portrait', name: 'Portrait posts', type: 'ig-portrait', tags: 'social portrait 4:5 instagram',
    layouts: ['stripe', 'tiles', 'echo', 'arch', 'sunburst', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'initial', 'dots'],
    copy: D.social.slice(42).concat(D.social.slice(0, 42)) });
  D.cats.push({ id: 'fb-post', name: 'Facebook posts', type: 'fb-post', tags: 'social landscape facebook',
    layouts: ['stripe', 'arch', 'glass', 'badge', 'gradient', 'rise', 'collage', 'magazine', 'checklist', 'echo'],
    copy: D.social.slice(56).concat(D.social.slice(0, 56)) });
  D.cats.push({ id: 'x-post', name: 'X posts', type: 'x-post', tags: 'twitter social landscape',
    layouts: ['stripe', 'arch', 'ribbon', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'echo'],
    copy: D.social.slice(62).concat(D.social.slice(0, 62)) });
  D.cats.push({ id: 'pin', name: 'Pinterest pins', type: 'pin', tags: 'social vertical pinterest',
    layouts: ['stripe', 'arch', 'sunburst', 'glass', 'badge', 'gradient', 'collage', 'magazine', 'timeline', 'initial'],
    copy: D.social.slice(16).concat(D.social.slice(0, 16)) });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // Professional posts (LinkedIn and similar).
  D.pro = [
    'business|Hiring|We Are Growing the Team|Product designer, full time, remote friendly|Apply today|3 ROLES|workspace',
    'business|Milestone|10,000 Customers and Counting|Thank you for building this with us|Read the story|10K|people',
    'business|Insight|Five Lessons From Our First Year|What worked, what did not and what is next|Read more|5|desk||Talk to customers/Every single week;Ship small/Then improve;Hire slowly/Culture matters;Measure one thing/Focus beats noise;Rest/Burnout is expensive',
    'business|Event|Leadership Breakfast|Coffee and real talk with local founders|Save your seat|MAR 12|city',
    'business|Report|State of Remote Work|Survey of 2,000 teams across 30 countries|Download free|2,000|laptop',
    'tech|Release notes|New Dashboard Is Live|Faster charts, saved views and team sharing|See what is new|v3.1|laptop',
    'education|Course|Data Skills for Managers|Six short lessons, no code required|Enroll now|6 WEEKS|books',
    'business|Webinar|Pricing That Works|How to set prices customers understand|Register|APR 2|desk',
    'business|Welcome|Please Welcome Our New CFO|Twenty years of finance leadership joins the team|Meet the team|NEW|people',
    'business|Tip|Write Shorter Emails|Readers reply faster to five lines or fewer|Learn more|5 LINES|laptop||Lead with the ask/First line;Cut the warm up/Get to it;One topic/Per message;Clear deadline/If there is one',
    'realestate|Commercial space|Bright Office to Let|1,800 sq ft near the station, ready now|Book a tour|1,800 FT|architecture',
    'nonprofit|Impact report|What Your Support Built|Clean water for 12 villages this year|See the report|12|people',
    'tech|Case study|Cutting Load Time in Half|How one team sped up their app in a month|Read the case|2X|laptop',
    'business|Quote|Culture is what people do when no one is watching|Team values',
    'business|Panel|Women in Engineering|Four leaders share how they got here|Join live|JUN 18|people',
    'education|Certificate|I Finished My UX Course|Twelve weeks, four projects, one portfolio|See my work|12 WEEKS|desk',
    'business|Open to work|Looking for My Next Role|Marketing lead with eight years in retail|Get in touch|8 YRS|workspace',
    'business|Anniversary|Five Years in Business|Thank you to every client and partner|Celebrate with us|5 YEARS|city',
    'tech|Hackathon|Build Weekend 2027|48 hours, great prizes, free food|Sign up|48 HRS|laptop',
    'business|Checklist|Before Your Next Meeting|A short list that saves everyone time|Save this|4 STEPS|desk||Share an agenda/A day before;Invite fewer people/Only who decides;Set an end time/And keep it;Write next steps/Who and when'
  ];
  D.cats.push({ id: 'li-post', name: 'LinkedIn posts', type: 'li-post', tags: 'social professional business linkedin square',
    layouts: ['stripe', 'tiles', 'arch', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'checklist', 'corners', 'initial', 'tags', 'dots'],
    copy: D.pro });

  // Video thumbnails.
  D.yt = [
    'tech|Review|Is It Worth It?|One month with the new laptop|Watch|$999|laptop',
    'food|Recipe|Best Pasta Ever|Ready in 15 minutes|Watch|15 MIN|food',
    'travel|Vlog|I Quit My Job to Travel|Six countries in six months|Watch|6 MONTHS|beach',
    'fitness|Workout|No Gym Full Body|Twenty minutes at home|Watch|20 MIN|road',
    'education|Tutorial|Learn This in 10 Minutes|Beginner friendly guide|Watch|10 MIN|books',
    'business|Money|How I Saved My First $10K|Simple steps anyone can use|Watch|$10K|desk',
    'music|Cover|Acoustic Session|Live from the studio|Listen|LIVE|music',
    'fashion|Haul|Thrift Store Finds|Everything under $20|Watch|UNDER $20|fashion',
    'kids|Crafts|Easy Paper Animals|Fun for all ages|Watch|EASY|flowers',
    'tech|Setup tour|My Desk Setup 2027|Every gadget explained|Watch|TOUR|desk',
    'food|Challenge|Ten Dollar Dinner|Can we feed four people?|Watch|$10|food',
    'wellness|Routine|My 5 AM Morning|What actually changed|Watch|5 AM|plant',
    'travel|Guide|Do Not Visit Without This|Tips I wish I knew sooner|Watch|TIPS|city',
    'pets|Training|Teach Any Dog to Sit|Works in one week|Watch|1 WEEK|nature',
    'nature|Camping|Alone in the Woods|Three days off the grid|Watch|3 DAYS|forest',
    'tech|Versus|Phone A or Phone B?|The honest comparison|Watch|VS|camera',
    'education|Explained|Why the Sky Is Blue|Science made simple|Watch|WHY?|sky',
    'business|Interview|From Garage to Global|A founder story|Watch|EP 12|workspace',
    'fitness|Results|90 Day Transformation|What I ate and how I trained|Watch|90 DAYS|people',
    'music|Lesson|Play Guitar Today|Three chords, endless songs|Watch|3 CHORDS|music'
  ];
  D.cats.push({ id: 'yt-thumb', name: 'Video thumbnails', type: 'yt-thumb', tags: 'youtube video thumbnail landscape',
    layouts: ['thumb', 'stripe', 'brutal', 'badge', 'gradient', 'rise', 'collage', 'glass', 'magazine', 'echo'],
    copy: D.yt });

  // Presentations.
  D.deck = [
    'business|Quarterly review|Q3 Results and Next Steps|Prepared for the leadership team|||desk|October 2027',
    'business|Pitch deck|Making Cities Greener|Seed round, 2027|||city|Confidential',
    'education|Lecture 4|Introduction to Psychology|How memory works|||books|Room 204',
    'tech|Product roadmap|What We Ship Next|Plans for the next two quarters|||laptop|Product team',
    'business|Strategy|Growing Into New Markets|Three options and a recommendation|||architecture|Board meeting||Expand south/Lower cost, slower;Partner abroad/Fast, shared revenue;New product line/Higher risk, higher upside',
    'nonprofit|Annual meeting|A Year of Impact|Highlights from our programs|||people|Thank you',
    'education|Workshop|Design Thinking Basics|Empathize, define, ideate, test|||desk|Hands on session||Empathize/Listen first;Define/Name the problem;Ideate/Many ideas;Test/Learn fast',
    'business|Onboarding|Welcome to the Team|Everything you need for week one|||workspace|People team',
    'tech|Training|Staying Safe Online|Passwords, phishing and good habits|||laptop|IT team',
    'wellness|Health talk|Sleep Better Tonight|Simple science for busy people|||lake|Community center',
    'realestate|Proposal|Riverside Development|Mixed use plan for the old mill|||architecture|Draft for review',
    'event|Conference|Future of Work Summit|Opening keynote|||city|Main stage, 9 AM',
    'business|Sales kickoff|Hit the Ground Running|Targets, tools and team goals|||people|January 2027',
    'education|Book report|Lessons From the Sea|A summary of themes and characters|||sea|Class 8B',
    'food|Business plan|The Corner Bakery|Opening a neighborhood cafe|||coffee|Investor deck',
    'nature|Research|Protecting Wetlands|Field study results from two seasons|||lake|Environmental science'
  ];
  D.cats.push({ id: 'presentation', name: 'Presentations', type: 'presentation', tags: 'slides deck presentation landscape 16:9', fillNum: false,
    layouts: ['slide', 'stripe', 'gradient', 'glass', 'rise', 'timeline', 'checklist', 'corners', 'collage', 'initial', 'dots'],
    copy: D.deck });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // Posters and flyers.
  D.poster = [
    'music|Live in concert|Echoes of Summer|An evening of indie and soul|Get tickets|AUG 22|music|City Park Amphitheater',
    'event|Film night|Movies Under the Stars|Bring a blanket, we bring the popcorn|Free entry|FRI 8PM|sky|Riverside Lawn',
    'education|Science fair|Big Ideas Expo|Student projects, demos and prizes|All welcome|MAY 3|books|Westview High School',
    'nonprofit|Community cleanup|Love Your Neighborhood|Gloves and bags provided, all ages|Join us|SAT 9AM|nature|Meet at Main Street',
    'food|Farmers market|Fresh Every Sunday|Local fruit, bread, cheese and flowers|Visit us|SUN 8AM|fruit|Old Town Square',
    'fitness|Fun run|Color Dash 5K|Run, walk or dance to the finish|Register now|5K|road|Lakeside Trail',
    'sale|Garage sale|Everything Must Go|Furniture, books, toys and more|Come early|SAT 7AM|architecture|12 Maple Avenue',
    'event|Art show|New Voices Gallery|Work from twelve emerging artists|Free admission|OPENING|architecture|The Loft Gallery',
    'kids|Puppet show|The Brave Little Fox|A story about friendship for ages 3 to 8|Tickets $5|$5|flowers|Library Hall',
    'music|Jazz night|Blue Room Sessions|Live trio every Thursday|No cover|THU 9PM|music|The Blue Room',
    'education|Open day|Visit Our Campus|Tours, talks and student life|Book a tour|OCT 14|books|Northfield College',
    'wellness|Yoga in the park|Breathe and Stretch|Free class for every level|Bring a mat|FREE|nature|Central Park East Lawn',
    'tech|Meetup|Code and Coffee|Monthly chat for developers of all levels|RSVP free|1ST TUE|laptop|Hub Coworking',
    'pets|Adoption day|Find Your Best Friend|Dogs and cats ready for loving homes|Meet them|ADOPT|nature|Happy Tails Shelter',
    'holiday|Winter fair|Lights and Lanterns|Crafts, cocoa and a lantern parade|Free fun|DEC 18|forest|Town Green',
    'nature|Talk|Birds of the Valley|An evening with a local naturalist|Free talk|7 PM|forest|Visitor Center',
    'sale|Book sale|Fill a Bag for $10|Thousands of used books to choose from|Bring a friend|$10|books|Public Library',
    'food|Food truck rally|Eat the Street|Twenty trucks, live music, family fun|Come hungry|20 TRUCKS|food|Harbor Parking Lot',
    'event|Talent show|You Have Got Talent|Sing, dance, joke or juggle|Sign up now|JUN 6|people|Community Theater',
    'business|Workshop|Start Your Side Business|Free evening class for new founders|Save a seat|FREE|workspace|Business Center Room 3'
  ];
  D.cats.push({ id: 'poster', name: 'Posters', type: 'poster', tags: 'print poster event portrait',
    layouts: ['stripe', 'arch', 'ribbon', 'sunburst', 'dots', 'glass', 'badge', 'gradient', 'brutal', 'rise', 'magazine', 'echo', 'tiles', 'rings', 'corners'],
    copy: D.poster });
  D.cats.push({ id: 'flyer', name: 'Flyers', type: 'flyer', tags: 'print flyer letter handout',
    layouts: ['stripe', 'arch', 'checklist', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'timeline', 'tiles', 'sunburst', 'collage', 'tags'],
    copy: D.poster.slice(4).concat(D.social.filter(function (s) { return s.split('|').length > 8; })) });

  // Invitations.
  D.invite = [
    'wedding|Together with their families|Maya and Daniel|Request the pleasure of your company|RSVP by May 1|06.20|flowers|Rosewood Gardens, 4 PM',
    'wedding|Save the date|Priya and Arjun|Are getting married|Formal invite to follow|12.12|flowers|Udaipur, India',
    'birthday|Join us for|Lily Turns Five|Cake, games and a bouncy castle|RSVP to Mom|5|fruit|Saturday at 2 PM',
    'birthday|Surprise party|Shh, It Is for Dad|Help us celebrate 60 years|Do not tell him|60|people|The Oak Room, 7 PM',
    'event|You are invited|Housewarming Party|Come see the new place|Bring your appetite|SAT 6PM|architecture|14 Lake Street',
    'wedding|Engagement party|Sophie and James|Drinks, dinner and dancing|Kindly reply|SEP 9|flowers|The Glasshouse',
    'kids|Baby shower|Oh Baby!|Celebrating Hannah and baby boy|Gifts optional|BABY|flowers|Sunday at noon',
    'holiday|Holiday dinner|Join Us at the Table|A cozy evening with friends|RSVP by Dec 15|DEC 20|forest|Our home, 6 PM',
    'event|Graduation|Class of 2027|Celebrate with Noah|Party to follow|2027|books|Garden party, 3 PM',
    'birthday|Milestone|Fabulous at Forty|Dinner and dancing for Rachel|Dress up|40|flowers|Bella Vista, 8 PM',
    'wedding|Anniversary|25 Years of Love|Tom and Ellen renew their vows|Join us|25|lake|Lakeside Chapel',
    'event|Dinner party|An Evening in Tuscany|Wine, pasta and good company|Seats are limited|7 PM|food|Villa Luna',
    'kids|Sleepover|Pajama Party|Movies, popcorn and pillow forts|Bring a sleeping bag|FRI 6PM|sky|Emma\'s house',
    'event|Retirement party|Happy Retirement, Linda|Thirty years of great work|Come say thanks|30 YEARS|people|Office terrace, 5 PM',
    'wedding|Bridal shower|Showering the Bride|Brunch in honor of Ava|RSVP to Kate|BRUNCH|flowers|Saturday, 11 AM',
    'holiday|Garden party|Midsummer Picnic|Lemonade, lawn games and sunshine|Bring a blanket|JUN 21|nature|The Meadow'
  ];
  D.cats.push({ id: 'invite', name: 'Invitations', type: 'invite', tags: 'print invitation invite card wedding party', fillNum: false,
    layouts: ['corners', 'initial', 'rings', 'glass', 'stripe', 'gradient', 'dots', 'seal', 'magazine', 'ribbon'],
    copy: D.invite });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // Business cards: title is the name, sub the role, kicker the initials, foot the brand, body the contact lines.
  D.cards = [
    'business|AM|Alex Morgan|Creative Director||||NORTHWIND||+1 555 0142~alex@northwind.studio~northwind.studio',
    'realestate|JR|Jordan Reyes|Licensed Realtor||||KEYSTONE HOMES||+1 555 0188~jordan@keystonehomes.com~keystonehomes.com',
    'wellness|LP|Dr. Lena Park|Physiotherapist||||MOVE WELL CLINIC||+1 555 0110~lena@movewell.health~movewell.health',
    'tech|SK|Sam Kim|Software Engineer||||BYTEFORGE||+1 555 0167~sam@byteforge.dev~byteforge.dev',
    'food|RB|Rosa Bianchi|Head Chef||||TRATTORIA ROSA||+1 555 0133~rosa@trattoriarosa.com~trattoriarosa.com',
    'fashion|EV|Elise Vance|Stylist and Consultant||||ATELIER VANCE||+1 555 0121~elise@ateliervance.com~ateliervance.com',
    'education|MO|Marcus Obi|Math Tutor||||BRIGHT MINDS||+1 555 0159~marcus@brightminds.edu~brightminds.edu',
    'event|NH|Nina Hart|Event Planner||||HART AND CO||+1 555 0176~nina@hartandco.events~hartandco.events',
    'fitness|TD|Tyler Dunn|Personal Trainer||||IRON PEAK GYM||+1 555 0194~tyler@ironpeak.fit~ironpeak.fit',
    'nature|GW|Grace Wu|Landscape Architect||||GREENLINE STUDIO||+1 555 0105~grace@greenline.design~greenline.design',
    'music|DJ|Dee Jay Cole|DJ and Producer||||NIGHTSHIFT AUDIO||+1 555 0138~bookings@nightshift.audio~nightshift.audio',
    'pets|HB|Hannah Bell|Dog Groomer||||WAGS AND WHISKERS||+1 555 0147~hello@wagsandwhiskers.pet~wagsandwhiskers.pet',
    'business|OF|Omar Farouk|Financial Advisor||||LEDGER PARTNERS||+1 555 0152~omar@ledgerpartners.com~ledgerpartners.com',
    'wedding|CL|Chloe Laurent|Wedding Photographer||||LAURENT PHOTO||+1 555 0181~chloe@laurentphoto.com~laurentphoto.com',
    'tech|PN|Priya Nair|Product Manager||||CLOUDNEST||+1 555 0116~priya@cloudnest.io~cloudnest.io',
    'nonprofit|BA|Ben Adler|Program Director||||OPEN DOORS FOUNDATION||+1 555 0129~ben@opendoors.org~opendoors.org'
  ];
  D.cats.push({ id: 'biz-card', name: 'Business cards', type: 'biz-card', tags: 'print business card contact', fillNum: false,
    layouts: ['card', 'cardCenter', 'cardMono'], copy: D.cards });

  // Logos: title is the brand, sub the tagline, kicker the initials or year.
  D.logos = [
    'food|EST 2019|Golden Crust|Artisan bakery', 'tech|NX|Nexa Labs|Smart tools for teams', 'nature|PEAK|Summit Trail|Outdoor gear',
    'fitness|FIT|Pulse Studio|Move every day', 'business|AC|Atlas Consulting|Strategy and growth', 'pets|PAW|Happy Tails|Pet care',
    'fashion|LUX|Maison Lune|Modern tailoring', 'wellness|ZEN|Still Water|Spa and wellness', 'music|REC|Vinyl House|Records and coffee',
    'education|EDU|Little Oak|Learning center', 'realestate|HOME|Harbor Realty|Find your place', 'food|BREW|Night Owl|Coffee roasters',
    'kids|PLAY|Tiny Giants|Toys and games', 'event|LIVE|Stage Nine|Events and venues', 'nonprofit|CARE|Hands Together|Community aid',
    'holiday|1987|Pine Lodge|Cabins and cocoa', 'travel|GO|Northbound|Small group trips', 'tech|AI|Signal Box|Data made simple',
    'food|FARM|Green Acre|Organic produce', 'business|LAW|Reed and Lowe|Attorneys at law'
  ];
  D.cats.push({ id: 'logo', name: 'Logos', type: 'logo', tags: 'logo brand mark identity', fillNum: false,
    layouts: ['monogram', 'lockup', 'shield', 'emblem', 'wordmark', 'sticker'], copy: D.logos });

  // Resumes: title name, sub role, items skills, body profile.
  D.resumes = [
    'business||Jordan Ellis|Marketing Manager|||woman||Campaign planning;Brand strategy;Analytics;Team leadership;Copywriting|Marketing lead with eight years growing brands in retail and travel. I love turning data into clear stories.',
    'tech||Aisha Khan|Frontend Developer|||people||JavaScript;React;Accessibility;Testing;Design systems|Developer who builds fast, friendly interfaces. Five years shipping products used by millions.',
    'education||Daniel Brooks|Primary School Teacher|||woman||Lesson planning;Classroom care;Reading support;Parent contact;Art and music|Patient teacher who helps young learners feel confident and curious every day.',
    'wellness||Maria Santos|Registered Nurse|||people||Patient care;Triage;Medication safety;Record keeping;Calm under pressure|Caring nurse with ten years in emergency and community health.',
    'food||Leo Martin|Sous Chef|||woman||Menu design;Kitchen management;Food safety;Pastry;Ordering|Hands on chef who runs a calm kitchen and cooks with the seasons.',
    'fashion||Zoe Laurent|Graphic Designer|||people||Branding;Layout;Illustration;Typography;Photo editing|Designer with a love for bold type and clear ideas. Clients include cafes, studios and festivals.',
    'business||Chris Nguyen|Data Analyst|||woman||SQL;Spreadsheets;Dashboards;Statistics;Presenting|Analyst who finds the answer in the numbers and explains it in plain words.',
    'realestate||Sophia Reed|Project Coordinator|||people||Scheduling;Budgets;Vendors;Reporting;Problem solving|Organized coordinator who keeps teams on time and on budget.',
    'nonprofit||Sam Taylor|Volunteer Coordinator|||woman||Recruiting;Training;Events;Fundraising;Social media|People person who has built volunteer teams of over 200.',
    'tech||Ravi Patel|IT Support Specialist|||people||Networking;Help desk;Hardware;Security basics;Documentation|Friendly troubleshooter who fixes problems and explains them simply.',
    'event||Emma Clarke|Customer Service Lead|||woman||Communication;Conflict resolution;Training;CRM tools;Scheduling|Team lead known for happy customers and a happier team.',
    'education||Noah Kim|Recent Graduate|||people||Research;Writing;Teamwork;Excel;Spanish|Curious graduate in economics, ready to learn fast and contribute.'
  ];
  D.cats.push({ id: 'resume', name: 'Resumes', type: 'resume', tags: 'resume cv job document', fillNum: false,
    pals: ['paper', 'cream', 'sky', 'mint', 'ice', 'sand', 'sage', 'denim', 'terracotta', 'spruce', 'lilac', 'mono'],
    layouts: ['resume', 'resume2'], copy: D.resumes });

  // Certificates.
  D.certs = [
    'education|Certificate of Completion|Jamie Rivera|For finishing the Introduction to Design course||||Instructor signature',
    'business|Employee of the Month|Alex Chen|With thanks for outstanding work in March||||Manager signature',
    'kids|Super Star Award|Mia Lopez|For kindness and great effort this term||||Teacher',
    'fitness|Certificate of Achievement|Ryan Scott|For completing the 30 Day Challenge||||Coach',
    'education|Diploma|Olivia Grant|Has completed the requirements of the program||||Director',
    'nonprofit|Certificate of Appreciation|Sarah Lee|For 100 hours of volunteer service||||Program lead',
    'event|First Place|Team Rocket|Winners of the Spring Hackathon||||Judges',
    'wellness|Certified Yoga Teacher|Ana Costa|200 hour teacher training||||Lead trainer',
    'kids|Reading Champion|Leo Park|For reading 50 books this year||||Librarian',
    'business|Certificate of Training|Mark Evans|Workplace Safety Level 2||||Trainer',
    'holiday|Gift Certificate|Spa Day for Two|A relaxing day, on us||||Valid for 12 months',
    'education|Honor Roll|Priya Shah|For excellent grades in all subjects||||Principal'
  ];
  D.cats.push({ id: 'certificate', name: 'Certificates', type: 'certificate', tags: 'print certificate award diploma', fillNum: false,
    layouts: ['seal', 'corners', 'frame', 'initial', 'rings'], copy: D.certs });

  // Menus: items are dish / price.
  D.menus = [
    'food|Dinner|The Garden Table|Seasonal plates|||food|Ask about allergies|Tomato soup/8;Roast chicken/22;Mushroom risotto/18;Grilled salmon/24;Lemon tart/9',
    'food|Cafe|Morning Ritual|Coffee and pastries|||coffee|Oat milk available|Espresso/3;Flat white/4.5;Chai latte/4.5;Croissant/3.5;Banana bread/4',
    'food|Pizzeria|Forno Nero|Wood fired since 1998|||food|Gluten free bases on request|Margherita/12;Pepperoni/14;Four cheese/15;Veggie garden/13;Tiramisu/7',
    'food|Brunch|Sunny Side|Weekends 9 to 2|||fruit|Bottomless coffee $5|Pancake stack/11;Avocado toast/12;Eggs Benedict/14;Fruit bowl/8;Fresh juice/5',
    'food|Bar|Happy Hour|Every day 4 to 6|||music|Please drink responsibly|House lemonade/5;Iced tea/4;Nachos/9;Wings/11;Fries/5',
    'holiday|Festive|Holiday Feast|Three courses to share|||forest|Book your table early|Roast squash soup/9;Herb turkey/26;Glazed carrots/7;Cranberry sauce/3;Pudding/8',
    'food|Bakery|Fresh Today|Baked every morning|||food|Order cakes two days ahead|Sourdough/7;Baguette/4;Cinnamon roll/4.5;Brownie/3.5;Cheesecake slice/5',
    'kids|Kids menu|Little Eaters|For ages 10 and under|||fruit|Comes with juice|Mini pizza/7;Chicken bites/7;Pasta and butter/6;Fruit cup/4;Ice cream/3',
    'food|Street food|Taco Stand|Fresh tortillas daily|||food|Cash and card|Fish taco/4;Carnitas/4;Veggie taco/3.5;Elote/4;Horchata/3',
    'wellness|Juice bar|Green Room|Cold pressed and fresh|||fruit|Add protein $2|Green glow/7;Berry boost/7;Carrot ginger/6;Acai bowl/10;Energy bites/4'
  ];
  D.cats.push({ id: 'menu', name: 'Menus', type: 'menu', tags: 'print menu restaurant cafe food', fillNum: false,
    layouts: ['menu2', 'list'], copy: D.menus });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // Postcards.
  D.postcards = [
    'travel|Greetings from|The Coast|Wish you were here|||beach', 'travel|Hello from|The Mountains|Fresh air and big views|||mountain',
    'travel|Postcard|City Lights|Out exploring every night|||city', 'nature|Greetings from|The Lake House|Slow days by the water|||lake',
    'holiday|Season greetings|Warm Winter Wishes|From all of us to you|||forest', 'wedding|Thank you|For Celebrating With Us|Love, Maya and Daniel|||flowers',
    'business|You are invited|Studio Open House|Drop by, say hello|||workspace', 'travel|Greetings from|The Desert Road|Sunsets for days|||road',
    'kids|Hello|From Summer Camp|Having the best time|||nature', 'food|Thank you|For Dining With Us|See you again soon|||food',
    'realestate|We moved|New Home, Same Us|Come visit anytime|||architecture', 'travel|Bon voyage|Off on an Adventure|Back in two weeks|||sea'
  ];
  D.cats.push({ id: 'postcard', name: 'Postcards', type: 'postcard', tags: 'print postcard landscape mail', fillNum: false,
    layouts: ['stripe', 'arch', 'glass', 'gradient', 'rise', 'collage', 'magazine', 'corners', 'echo'], copy: D.postcards });

  // Book and album covers.
  D.books = [
    'nature|A novel|The Quiet Valley|Ella Morgan|||forest|Bestselling author', 'quotes|Poems|Small Lights|Noor Haddad|||sky|Collected poems',
    'travel|Memoir|Roads I Have Known|Peter Lang|||road|A true story', 'tech|Guide|Code for Beginners|Jamie Fox|||laptop|Second edition',
    'food|Cookbook|Simple Suppers|Rosa Bianchi|||food|100 easy recipes', 'kids|Picture book|The Moon and Me|Lily Hart|||sky|For ages 3 to 7',
    'business|Business|Lead With Care|Omar Farouk|||workspace|Practical leadership', 'event|Thriller|Midnight Station|Ray Carter|||city|A gripping read',
    'wellness|Self help|Rest Is Not Lazy|Ana Costa|||lake|A gentle guide', 'holiday|Romance|Snow in June|Clara Bell|||flowers|A love story',
    'nature|Field guide|Birds of the Coast|Sam Rivers|||sea|Illustrated edition', 'education|Textbook|World History|Grade 9|||books|Volume one'
  ];
  D.cats.push({ id: 'book-cover', name: 'Book covers', type: 'book-cover', tags: 'print book cover ebook novel', fillNum: false,
    layouts: ['book', 'cover', 'arch', 'gradient', 'magazine', 'rings', 'initial', 'corners', 'echo', 'rise'], copy: D.books });
  D.albums = [
    'music|Debut album|Neon Rivers|Kai and the Tides', 'music|EP|Slow Motion|Luna Vale', 'music|Mixtape|Summer Tapes|DJ Mara',
    'music|Single|Gold Hour|The Wildflowers', 'music|Live|Live at the Hall|Blue Room Trio', 'music|Album|Paper Planes|Northern Lights Band',
    'music|Soundtrack|City of Glass|Original score', 'music|Podcast|Deep Talk|New episodes weekly', 'music|Playlist|Focus Flow|Music for work',
    'music|Album|After Midnight|Jade Monroe'
  ];
  D.cats.push({ id: 'album-cover', name: 'Album and podcast covers', type: 'album-cover', tags: 'album cover music podcast square', fillNum: false,
    layouts: ['cover', 'rings', 'gradient', 'dots', 'echo', 'sunburst', 'brutal', 'glass', 'initial'], copy: D.albums });

  // Tickets, gift cards, bookmarks and labels.
  D.tickets = [
    'music|Admit one|Summer Sound Weekend|Main stage, general admission|Row A|JUL 14', 'event|Admit one|Comedy Night|Doors 8 PM, show 9 PM|Seat 12|FRI 9PM',
    'event|VIP pass|Design Week 2027|All talks and workshops|Badge required|MAY 4', 'kids|Admit one|Puppet Theater|Saturday matinee|Seat 7|SAT 2PM',
    'travel|Boarding pass|Weekend Getaway|Gate 4, seat 12A|Board 9:40|FLIGHT', 'event|Raffle|Charity Draw|Win great local prizes|No. 0042|$5',
    'music|Admit two|Jazz Night|The Blue Room|Table 3|THU', 'event|Entry|Film Festival|Opening night screening|Screen 1|OCT 3'
  ];
  D.cats.push({ id: 'ticket', name: 'Tickets', type: 'ticket', tags: 'print ticket event pass admission', fillNum: false,
    layouts: ['ticket', 'wideBlock', 'wideStripes', 'stripe', 'gradient'], copy: D.tickets });
  D.gifts = [
    'sale|Gift card|For You|A little something to spend on yourself||$50', 'wellness|Gift voucher|Spa Day|One full treatment of your choice||$120',
    'food|Gift card|Dinner Is on Us|Valid at any of our cafes||$25', 'fashion|Gift card|Treat Yourself|Shop online or in store||$100',
    'holiday|Holiday gift|Happy Holidays|With warm wishes this season||$40', 'birthday|Birthday gift|Happy Birthday|Make a wish and go shopping||$30',
    'kids|Gift voucher|Toy Shop Treat|Pick any toy you like||$20', 'fitness|Gift pass|One Month Free|Unlimited classes for a month||1 MONTH'
  ];
  D.cats.push({ id: 'gift-card', name: 'Gift cards', type: 'gift-card', tags: 'print gift card voucher', fillNum: false,
    layouts: ['gift', 'cardCenter', 'gradient', 'stripe', 'dots', 'glass'], copy: D.gifts });
  D.marks = [
    'education||Keep Reading|One more chapter||||Public Library', 'quotes||Dream Big|Then read bigger||||Story Corner',
    'nature||Wander|Between the pages||||Trail Books', 'kids||Book Buddy|This book belongs to||||Name here',
    'holiday||Cozy Reads|Blanket, tea, book||||Winter reading club', 'wellness||Slow Down|Read at your own pace||||Quiet Hours'
  ];
  D.cats.push({ id: 'bookmark', name: 'Bookmarks', type: 'bookmark', tags: 'print bookmark reading tall', fillNum: false,
    layouts: ['strip', 'stripe', 'gradient', 'dots', 'echo', 'rings'], copy: D.marks });
  D.labels = [
    'food|Homemade|Strawberry Jam|Small batch', 'food|Fresh|Sourdough|Baked today', 'wellness|Natural|Lavender Soap|Handmade',
    'nature|Organic|Wild Honey|Raw and pure', 'food|Hot sauce|Fire Kiss|Extra spicy', 'fashion|Handmade|Made With Love|Thank you',
    'kids|Party favor|Thanks for Coming|Love, Lily', 'holiday|Gift tag|Merry and Bright|To and from', 'business|Thank you|For Your Order|Hope you love it',
    'pets|Treats|Good Dog Biscuits|Peanut butter', 'food|Coffee|Morning Blend|Medium roast', 'wedding|Favor|Sweet Love|Thank you for coming'
  ];
  D.cats.push({ id: 'label', name: 'Labels and stickers', type: 'label', tags: 'print label sticker packaging tag round', fillNum: false,
    layouts: ['sticker', 'shield', 'emblem', 'rings', 'monogram'], copy: D.labels });

  // Banners and headers.
  D.banners = [
    'business|Hiring|Build the Future With Us|Design, engineering and sales roles open|See jobs|5 ROLES',
    'tech|Developer|Writing Code That Lasts|Open source, web and cloud|Follow me|DEV',
    'food|Now open|Fresh Bread Every Morning|Cafe and bakery on Main Street|Visit us|7 AM',
    'sale|Summer sale|Up to Half Off Everything|Ends Sunday at midnight|Shop now|50%',
    'education|Learn with us|Courses for Curious Minds|New classes every month|Browse courses|NEW',
    'music|New album|Out Everywhere Friday|Pre save it now|Listen|FRI',
    'travel|Explore|Small Trips, Big Memories|Weekend getaways from $199|Plan a trip|$199',
    'nonprofit|Join us|Every Hand Helps|Volunteer this weekend|Sign up|SAT',
    'fitness|Coaching|Stronger Every Week|Online programs for real life|Start free|FREE',
    'wellness|Newsletter|Calm in Your Inbox|One mindful note every Sunday|Subscribe|SUN',
    'realestate|Realtor|Helping You Find Home|Buy, sell and rent with care|Get in touch|HOME',
    'event|Conference|Future of Work Summit|Two days of talks and workshops|Register|JUN 9'
  ];
  D.cats.push({ id: 'li-banner', name: 'Profile banners', type: 'li-banner', tags: 'banner header linkedin cover wide',
    layouts: ['wideBlock', 'wideStripes', 'wideCenter', 'banner'], copy: D.banners });
  D.cats.push({ id: 'yt-banner', name: 'Channel art', type: 'yt-banner', tags: 'youtube channel banner art wide',
    layouts: ['wideBlock', 'wideStripes', 'wideCenter', 'banner', 'gradient'], copy: D.banners });
  D.cats.push({ id: 'fb-cover', name: 'Page covers', type: 'fb-cover', tags: 'facebook cover page header wide',
    layouts: ['wideBlock', 'wideStripes', 'wideCenter', 'banner', 'stripe'], copy: D.banners });
  D.cats.push({ id: 'email-header', name: 'Email headers', type: 'email-header', tags: 'email newsletter header banner',
    layouts: ['wideBlock', 'wideStripes', 'wideCenter', 'banner'], copy: D.banners });
  D.cats.push({ id: 'leaderboard', name: 'Web banners', type: 'leaderboard', tags: 'web ad banner leaderboard display',
    layouts: ['wideBlock', 'wideStripes', 'wideCenter'], copy: D.banners });
  D.cats.push({ id: 'ad-rect', name: 'Web ads', type: 'ad-rect', tags: 'web ad display rectangle marketing',
    layouts: ['stripe', 'badge', 'gradient', 'glass', 'rise', 'brutal', 'arch'], copy: D.banners.concat(D.social.slice(0, 8)) });

  // Infographics and wallpapers.
  D.info = D.social.filter(function (s) { return s.split('|').length > 8; }).concat([
    'business|How it works|From Idea to Launch|Four steps to your first product|Learn more||desk||Research/Talk to people;Plan/Pick one problem;Build/Start small;Launch/Then listen',
    'education|Study guide|How to Remember More|Science backed tips for students|Save this||books||Space it out/Review over days;Test yourself/Not just reread;Sleep/Memory sets overnight;Teach it/Explain to a friend'
  ]);
  D.cats.push({ id: 'infographic', name: 'Infographics', type: 'infographic', tags: 'infographic steps tall chart', fillNum: false,
    layouts: ['steps', 'steps2'], copy: D.info });
  D.walls = [
    'quotes||Stay Curious', 'nature||Go Outside', 'quotes||One Day at a Time', 'wellness||Breathe', 'tech||Focus Mode',
    'quotes||Make It Happen', 'nature||Wild and Free', 'holiday||Let It Snow', 'kids||Dream Big', 'music||Turn It Up'
  ];
  D.cats.push({ id: 'phone-wallpaper', name: 'Phone wallpapers', type: 'phone-wallpaper', tags: 'wallpaper phone lock screen', fillNum: false,
    layouts: ['wallpaper', 'gradient', 'rings', 'dots', 'sunburst', 'echo'], copy: D.walls });
  D.cats.push({ id: 'desktop-wallpaper', name: 'Desktop wallpapers', type: 'desktop-wallpaper', tags: 'wallpaper desktop background', fillNum: false,
    layouts: ['wallpaper', 'gradient', 'rings', 'dots', 'sunburst'], copy: D.walls });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  // More posters and flyers.
  var more = [
    'music|Battle of the bands|Loud and Local|Six bands, one trophy, all ages|Get tickets|MAR 8|music|The Warehouse',
    'event|Trivia night|Think You Know It All?|Teams of four, prizes for the top three|Sign up at the bar|WED 7PM|people|The Fox and Hound',
    'food|Chili cook-off|Bring the Heat|Taste twenty recipes and vote for the best|Entry $5|$5|food|Fire Station 9',
    'kids|Family fun day|Bounce, Paint and Play|Face painting, games and a petting zoo|Free entry|SUN 11AM|flowers|Maple Park',
    'education|Book club|Read With Us|This month: a mystery set by the sea|All welcome|LAST THU|books|Corner Bookshop',
    'nonprofit|Food drive|Fill the Shelves|Drop off canned goods all week|Donate today|1,000 CANS|people|City Hall Lobby',
    'fitness|Bootcamp|Sweat in the Sun|Outdoor training for every level|First class free|6 AM|road|Beach Park',
    'wellness|Health fair|Feel Good Saturday|Free checks, talks and healthy snacks|Walk in|FREE|plant|Community Center',
    'tech|Workshop|Build Your First Website|Two hours, no experience needed|Bring a laptop|SAT 10AM|laptop|Public Library Lab',
    'sale|Clearance|Everything Half Price|Final days before we move|Shop now|50%|fashion|Main Street Boutique',
    'event|Car show|Classics on Main|Vintage cars, music and food trucks|Free to look|JUN 1|road|Main Street',
    'music|Choir concert|Voices of Spring|An afternoon of songs old and new|Tickets $10|$10|music|St. Mary Hall',
    'holiday|Halloween|Spooky Street Party|Costume contest, treats and a haunted maze|Come dressed up|OCT 31|forest|Elm Street',
    'holiday|Fireworks|Light Up the Sky|Family picnic and fireworks at dusk|Free event|JUL 4|sky|River Park',
    'nature|Bird walk|Early Birds Club|Guided walk for beginners, binoculars provided|Meet at the gate|7 AM|forest|Wetland Reserve',
    'education|Spelling bee|Spell It Out|Grades 3 to 8, prizes for every winner|Register by Friday|APR 12|books|Lincoln School Gym',
    'pets|Dog show|Best in Park|Fun categories for every pup|Enter your dog|SAT 1PM|nature|Willow Park',
    'food|Bake sale|Sweet Treats for a Cause|Cakes, cookies and pies, all homemade|Every bite helps|SAT 9AM|food|School Entrance',
    'business|Job fair|Find Your Next Job|Thirty local employers hiring now|Bring your resume|30 EMPLOYERS|people|Convention Hall',
    'event|Poetry night|Open Words|Read your own or just listen|Free entry|FRI 7PM|books|The Ink Cafe',
    'sale|Plant swap|Swap a Plant, Take a Plant|Bring cuttings, leave with something new|Free|SUN 10AM|plant|Greenhouse Garden',
    'fitness|Charity walk|Walk for Hope|Five kilometers to raise money for research|Join a team|5K|road|Lakeshore Path',
    'kids|Lego club|Build It Big|Weekly build challenges for ages 6 to 12|Free|TUE 4PM|books|Library Kids Room',
    'music|DJ night|Midnight Groove|House and disco until late|Tickets $15|SAT 10PM|music|Club Neon',
    'wellness|Meditation|Sit, Breathe, Rest|Free guided sessions every Monday|Drop in|MON 6PM|lake|The Quiet Room',
    'education|Language exchange|Speak and Learn|Practice a new language over coffee|All levels|THU 6PM|coffee|Global Cafe',
    'nonprofit|Town meeting|Have Your Say|Plans for the new park, open to all residents|Join us|MAY 20|architecture|Town Hall',
    'event|Craft fair|Handmade Market|Fifty local makers under one roof|Free entry|DEC 2|flowers|Old Mill',
    'travel|Travel talk|Around the World on a Budget|Tips from a year on the road|Free talk|7 PM|beach|Library Auditorium',
    'food|Wine tasting|Taste of the Valley|Six local wineries, one evening|Tickets $25|$25|food|Vineyard Barn'
  ];
  D.poster2 = more;
  D.cats.push({ id: 'poster-more', name: 'Posters', type: 'poster', tags: 'print poster event portrait',
    layouts: ['stripe', 'arch', 'ribbon', 'sunburst', 'dots', 'glass', 'badge', 'gradient', 'brutal', 'rise', 'magazine', 'echo', 'tiles', 'rings', 'corners'],
    copy: more, catId: 'poster' });
  D.cats.push({ id: 'flyer-more', name: 'Flyers', type: 'flyer', tags: 'print flyer letter handout',
    layouts: ['stripe', 'arch', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'tiles', 'sunburst', 'collage', 'tags', 'dots', 'corners'],
    copy: more.slice(15).concat(more.slice(0, 15)), catId: 'flyer' });

  // More professional posts.
  var pro = [
    'business|Promotion|New Chapter|Excited to start as head of product|Say hello|NEW ROLE|workspace',
    'business|Event recap|Thank You, Summit Crowd|Slides and recordings are now online|Watch now|500|people',
    'tech|Open source|We Just Open Sourced It|Our design system is free for everyone|Star the repo|FREE|laptop',
    'business|Partnership|Better Together|Proud to partner with a great team|Read more|NEW|city',
    'education|Scholarship|Applications Are Open|Twenty awards for first year students|Apply now|20|books',
    'business|Award|Best Place to Work|Voted by our team for the second year|See why|2027|people',
    'tech|Funding|We Raised Our Seed Round|Thank you to everyone who believed early|Read the news|$4M|workspace',
    'business|Tip|Say No More Often|Protect your time for the work that matters|Read the post|NO|desk||Know your goals/Write them down;Check the ask/Does it fit?;Offer another time/Not now is fine',
    'business|Interview|Five Questions With Our CEO|On growth, culture and what comes next|Watch|5|people',
    'tech|Status|All Systems Running|Monthly uptime report for our customers|See details|99.9%|laptop',
    'business|Free guide|The Hiring Playbook|How small teams find great people|Download|FREE|desk||Write a clear role/Outcomes, not lists;Ask for work samples/Real tasks;Move fast/Reply within days',
    'education|Alumni|Where Are They Now?|Stories from our class of 2017|Read stories|10 YEARS|books',
    'nonprofit|Volunteer spotlight|Meet Priya|Three years of Saturday mornings at the shelter|Read her story|3 YEARS|people',
    'business|Survey|Tell Us What You Think|Five minutes to help us improve|Take the survey|5 MIN|laptop',
    'business|Announcement|We Are Moving|New office, same great team|See the space|NEW|architecture',
    'tech|Beta|Try It Before Anyone Else|Join the beta for our mobile app|Sign up|BETA|laptop',
    'business|Culture|Four Day Work Week|What we learned after one year|Read the report|4 DAYS|workspace',
    'business|Webinar|Pitch Like a Pro|Practice tips from experienced investors|Register|FREE|people',
    'education|Workshop|Public Speaking Basics|Feel calm and clear in front of a room|Book a seat|3 HRS|people',
    'business|Year in review|What a Year|Our biggest wins and lessons from 2027|Read the recap|2027|city',
    'wellness|Workplace|Mental Health Day|Every employee gets a day to rest|Learn more|1 DAY|lake',
    'business|Thank you|To Our First 100 Clients|We could not have done it without you|Celebrate|100|people',
    'tech|Guide|Keep Your Data Safe|Simple habits for small teams|Read the guide|5 TIPS|laptop||Use a password manager/One strong vault;Turn on 2FA/Everywhere;Back up weekly/Two copies;Update software/Do not wait',
    'business|Opening|Now Hiring Interns|Summer roles in design and marketing|Apply now|SUMMER|workspace',
    'business|Milestone|One Million Downloads|Thank you for every review and share|Download|1M|laptop',
    'education|Course launch|Excel in One Weekend|Formulas, charts and pivot tables|Enroll|2 DAYS|desk',
    'business|Advice|How to Ask for a Raise|Prepare, practice and pick the moment|Read tips|5 STEPS|desk||List your wins/With numbers;Check the market/Know the range;Pick the time/After a win;Ask clearly/Name a number;Follow up/In writing',
    'nonprofit|Report|Our Climate Pledge|Net zero operations by 2030|See the plan|2030|nature',
    'business|Behind the scenes|How We Plan Our Week|A peek at our Monday ritual|See the board|MON|desk',
    'tech|Launch|API Version Two|Faster, simpler and fully documented|Read the docs|v2|laptop'
  ];
  D.cats.push({ id: 'li-post-more', name: 'LinkedIn posts', type: 'li-post', tags: 'social professional business linkedin square',
    layouts: ['stripe', 'tiles', 'arch', 'glass', 'badge', 'gradient', 'rise', 'magazine', 'checklist', 'corners', 'initial', 'tags', 'dots'],
    copy: pro, catId: 'li-post' });

  // More video thumbnails.
  var yt = [
    'food|Taste test|Cheap vs Fancy Chocolate|Can you tell the difference?|Watch|$1 VS $20|food',
    'travel|Road trip|Coast to Coast in 10 Days|Every stop, every cost|Watch|10 DAYS|road',
    'tech|Unboxing|What Is Inside the Box?|First look at the new tablet|Watch|NEW|camera',
    'fitness|Challenge|100 Pushups a Day|What happened after a month|Watch|100|people',
    'education|History|The Lost City|A story buried for a thousand years|Watch|1000 YRS|architecture',
    'kids|Science|Make a Volcano|Easy kitchen experiment|Watch|BOOM|fruit',
    'business|Side hustle|I Tried Selling Online|My first month of real numbers|Watch|$500|laptop',
    'music|Reaction|First Time Hearing This|Is it as good as they say?|Watch|WOW|music',
    'wellness|Declutter|Clean With Me|One room, one hour|Watch|1 HOUR|plant',
    'food|Street food|Best Noodles in the City|Five stalls, one winner|Watch|TOP 5|food',
    'travel|Hotel review|Worst Rated Hotel|Is it really that bad?|Watch|1 STAR|city',
    'tech|Tips|Ten Phone Tricks|You will use every day|Watch|10 TIPS|camera',
    'nature|Survival|Build a Shelter|With only what the forest gives|Watch|NO TOOLS|forest',
    'fashion|Makeover|Ten Dollar Outfit|Styled three ways|Watch|$10|fashion',
    'pets|Funny pets|Cats vs Cucumbers|The internet was right|Watch|LOL|nature',
    'education|Study with me|Three Hour Focus|Lo-fi music and timers|Study now|3 HRS|desk',
    'fitness|Diet|What I Eat in a Day|Simple meals for busy people|Watch|DAY 1|fruit',
    'business|Interview|Ask a Millionaire|Ten questions, honest answers|Watch|10 Q|city',
    'music|Tutorial|Beat in Five Minutes|Beginner friendly production|Watch|5 MIN|music',
    'tech|Build|I Built a Robot|From scrap parts to rolling|Watch|DIY|desk',
    'travel|Food tour|Eating Only Street Food|For a whole week|Watch|7 DAYS|food',
    'kids|Story time|The Sleepy Dragon|A bedtime story read aloud|Listen|STORY|sky',
    'wellness|Yoga|Morning Stretch|Ten minutes to wake up|Start now|10 MIN|nature',
    'nature|Timelapse|A Year in One Minute|The same tree, every season|Watch|365|forest',
    'education|Language|Learn 50 Words Fast|Spanish for travelers|Watch|50|books',
    'food|Baking|Perfect Bread at Home|No mixer needed|Watch|EASY|food',
    'tech|Gaming|Can We Beat It?|The hardest level ever made|Watch|LVL 99|camera',
    'business|Money tips|Budget Like a Pro|The simple rule I use|Watch|50/30/20|desk',
    'fashion|Get ready|Night Out Look|Hair, makeup and outfit|Watch|GRWM|woman',
    'pets|Rescue|From Shelter to Home|A puppy story|Watch|HOME|nature'
  ];
  D.cats.push({ id: 'yt-thumb-more', name: 'Video thumbnails', type: 'yt-thumb', tags: 'youtube video thumbnail landscape',
    layouts: ['thumb', 'stripe', 'brutal', 'badge', 'gradient', 'rise', 'collage', 'glass', 'magazine', 'echo'],
    copy: yt, catId: 'yt-thumb' });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  var deck = [
    'business|Monthly update|April at a Glance|Numbers, wins and next steps|||desk|Team meeting',
    'tech|Architecture review|Moving to the Cloud|Plan, risks and timeline|||laptop|Engineering',
    'education|Lesson 1|The Water Cycle|Evaporation, clouds and rain|||sky|Grade 5 science||Evaporate/Sun warms water;Condense/Clouds form;Fall/Rain and snow;Collect/Rivers and seas',
    'business|Marketing plan|Launch Plan for Spring|Goals, channels and budget|||people|Marketing team',
    'nonprofit|Grant proposal|Books for Every Child|A reading program for rural schools|||books|Funding request',
    'business|Customer research|What Our Users Told Us|Twenty interviews, five big themes|||people|Research team',
    'education|Thesis defense|Urban Heat Islands|Causes and cooling solutions|||city|Department of Geography',
    'tech|Demo day|Meet Our New App|A quick walk through the features|||laptop|Product demo',
    'business|Budget review|Spending Plan 2028|Where the money goes and why|||desk|Finance',
    'wellness|Team training|Healthy Habits at Work|Small changes, big energy|||plant|People team||Move hourly/Short walks;Drink water/Keep a bottle;Eat lunch away/From the desk',
    'event|Event plan|Company Retreat 2028|Venue, agenda and travel|||mountain|Planning committee',
    'education|Class project|Life in the Ocean|Our group research on coral reefs|||sea|Team 3',
    'business|Pitch|A Better Way to Rent|Simple, fair rentals for students|||architecture|Pre-seed',
    'tech|Postmortem|What Went Wrong on Tuesday|Timeline, cause and fixes|||laptop|Incident review||Detect/Alerts fired late;Respond/Team on call;Fix/Rolled back;Prevent/New checks',
    'food|Menu proposal|Our New Summer Menu|Fresh dishes and pricing|||food|Kitchen team',
    'realestate|Market report|Housing Trends 2028|Prices, demand and outlook|||architecture|Quarterly brief',
    'business|Training|Customer Service Basics|Listen, solve and follow up|||people|New hire training',
    'education|Book talk|Why We Read|A short talk on stories and empathy|||books|Library series',
    'nature|Field trip|Exploring the Forest|What we saw and learned|||forest|Class 4A',
    'business|Board update|Six Month Progress|Goals met and goals ahead|||city|Board of directors',
    'tech|Roadmap|AI in Our Product|Where it helps and where it does not|||laptop|Strategy session',
    'education|Orientation|Welcome to University|Everything for your first week|||books|Student services',
    'business|Workshop|Writing Clear Reports|Structure, style and examples|||desk|Writing lab',
    'kids|Show and tell|My Favorite Animal|All about the red panda|||nature|By Emma, age 8'
  ];
  D.cats.push({ id: 'presentation-more', name: 'Presentations', type: 'presentation', tags: 'slides deck presentation landscape 16:9', fillNum: false,
    layouts: ['slide', 'stripe', 'gradient', 'glass', 'rise', 'timeline', 'checklist', 'corners', 'collage', 'initial', 'dots'],
    copy: deck, catId: 'presentation' });

  var inv = [
    'wedding|Join us for the wedding of|Elena and Marco|Dinner and dancing to follow|RSVP by August 1|09.14|flowers|Villa Serena, 5 PM',
    'birthday|You are invited|Jake Turns Ten|Laser tag, pizza and cake|RSVP to Dad|10|people|Saturday, 3 PM',
    'kids|Gender reveal|Boy or Girl?|Come find out with us|Wear pink or blue|REVEAL|flowers|Sunday, 2 PM',
    'event|Book launch|Small Lights, the Party|Readings, wine and signed copies|Free entry|7 PM|books|Corner Bookshop',
    'holiday|New Year party|Ring in the New Year|Bubbles, music and a midnight toast|Dress sparkly|DEC 31|sky|Rooftop, 9 PM',
    'wedding|Rehearsal dinner|An Evening Before|Join us the night before the big day|Kindly reply|FRI 7PM|food|Harbor Grill',
    'birthday|Tea party|Afternoon Tea for Grace|Celebrating 80 wonderful years|RSVP to June|80|flowers|The Rose Room, 3 PM',
    'event|Open studio|Come See Our Work|Art, snacks and good company|All welcome|SAT 4PM|architecture|Studio 12',
    'kids|Christening|Welcome Baby Theo|Join us for his christening|Lunch to follow|SUN 11AM|flowers|St. Anne Church',
    'event|Game night|Board Games and Pizza|Bring your favorite game|Just show up|FRI 7PM|people|Our place',
    'holiday|Cookie swap|Bake, Swap, Repeat|Bring a dozen, take a dozen home|RSVP by Dec 10|DEC 14|food|Maria\'s kitchen',
    'wedding|Elopement party|We Got Married!|Celebrate with us, a little late|No gifts please|OCT 5|lake|Lakeside Lodge',
    'birthday|Disco party|Groovy at Thirty|Wear your best seventies look|RSVP|30|music|The Velvet Room, 8 PM',
    'event|Farewell party|So Long, Sam|Send off before the big move|Bring a card|THU 6PM|city|Park Tavern',
    'kids|Camp out|Backyard Camp Night|Tents, stories and marshmallows|Bring a flashlight|SAT 6PM|forest|The Lee backyard',
    'holiday|Spring brunch|Easter Brunch and Egg Hunt|Food, games and a basket for every child|RSVP|APR 5|flowers|Garden at noon',
    'wedding|Bridal shower|Showering the Bride|Brunch in honor of Priya|RSVP to Anna|MAY 3|flowers|The Garden Cafe, 11 AM',
    'birthday|Pool party|Splash into Summer|Swimming, games and ice cream|Bring a towel|JUL 12|beach|Community Pool, 2 PM',
    'event|Retirement party|Cheers to Linda|Thirty years of great work|RSVP to HR|FRI 5PM|people|Main office lounge',
    'kids|Slumber party|Pajamas and Movies|Popcorn, pillows and a late night|Bring a sleeping bag|SAT 7PM|people|The Park house',
    'event|Housewarming|Our New Home|Come see the place and stay for dinner|Bring a plant|SUN 4PM|architecture|12 Elm Street',
    'holiday|Harvest dinner|Gather at Our Table|A fall feast with friends|Bring a side dish|NOV 22|food|The Barn, 6 PM'
  ];
  D.cats.push({ id: 'invite-more', name: 'Invitations', type: 'invite', tags: 'print invitation invite card wedding party', fillNum: false,
    layouts: ['corners', 'initial', 'rings', 'glass', 'stripe', 'gradient', 'dots', 'seal', 'magazine', 'ribbon'],
    copy: inv, catId: 'invite' });

  var pc = [
    'travel|Greetings from|The Island|Sun, sand and slow mornings|||beach', 'nature|Hello from|The Forest Cabin|No signal, all peace|||forest',
    'travel|Postcard|Old Town Streets|Coffee on every corner|||city', 'holiday|Happy holidays|Snowy Wishes|Warmth to you and yours|||forest',
    'event|Save the date|Reunion 2028|Class of 2018 gets together|||people', 'business|Thank you|For Shopping Local|Your support means the world|||coffee',
    'travel|Greetings from|The Vineyards|Tasting our way through the valley|||nature', 'kids|Hello|From Grandma\'s House|We baked cookies today|||flowers',
    'travel|Postcard|Northern Lights|The sky danced all night|||sky', 'nature|Greetings from|The Mountains|Above the clouds today|||mountain',
    'wedding|Just married|Thank You for the Love|We will treasure your gift|||flowers', 'realestate|Moving announcement|We Have a New Address|Our door is always open|||architecture',
    'travel|Greetings from|The Desert Road|Red rocks and open skies|||road', 'nature|Hello from|The Lake House|Swimming before breakfast|||lake',
    'travel|Postcard|Market Day|Fresh fruit and loud music|||fruit', 'food|Greetings from|The Bakery Tour|Six towns, twelve pastries|||food',
    'holiday|Season\'s greetings|Peace and Cocoa|Wishing you a slow, cozy winter|||coffee', 'event|Thank you|For Coming to Our Party|It was better because you were there|||people',
    'travel|Hello from|The Coast Path|Every bend a new view|||sea', 'kids|Hi from|Summer Camp|Canoes, crafts and new friends|||forest',
    'travel|Postcard|Rooftops at Dusk|The city glows at night|||city', 'nature|Greetings from|The Tulip Fields|Rows of color for miles|||flowers',
    'business|Welcome|To the Neighborhood|Stop by for a free coffee|||coffee', 'event|You are invited|Our Garden Open Day|Plants, tea and tours|||plant'
  ];
  D.cats.push({ id: 'postcard-more', name: 'Postcards', type: 'postcard', tags: 'print postcard landscape mail', fillNum: false,
    layouts: ['stripe', 'arch', 'rise', 'collage', 'magazine', 'slide', 'minimal', 'initial'], copy: pc, catId: 'postcard' });
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D) return;
  /* Topic blocks: each topic has an icon, search words and a few pieces of copy.
   * A line is: kicker | title | sub | cta | num | foot | items
   * Items "A vs B" make a match card; otherwise items are list rows ("Label/Detail;Label/Detail").
   * Each format takes three of a topic's lines (a different three per format), so the same words
   * don't repeat in every size.
   */
  D.addTopics = function (prefix, theme, extraTags, topics, formats, perFormat) {
    D.topicLog = D.topicLog || [];
    topics.forEach(function (tp) { D.topicLog.push({ tags: tp.tags, lines: tp.lines, theme: tp.theme || theme }); });
    formats.forEach(function (fm, fi) {
      var copy = [];
      topics.forEach(function (tp) {
        var n = tp.lines.length, take = Math.min(perFormat || 3, n);
        tp.lines.forEach(function (s, j) {
          if ((j - fi % n + n) % n >= take) return;
          var a = s.split('|').map(function (x) { return x.trim(); });
          var c = { theme: tp.theme || theme, icon: tp.icon, tags: tp.tags + ' ' + extraTags, kicker: a[0], title: a[1], sub: a[2], cta: a[3], num: a[4], foot: a[5] };
          if (a[6] && / vs /i.test(a[6])) { c.items = a[6].split(/ vs /i); c.vs = true; }
          else if (a[6]) c.items = a[6].split(';').map(function (x) { return x.trim().replace(/\//g, '|'); });
          if (tp.photo) c.photo = tp.photo;
          Object.keys(c).forEach(function (k) { if (c[k] === '' || c[k] == null) delete c[k]; });
          copy.push(c);
        });
      });
      D.cats.push({ id: prefix + '-' + fm[0], catId: fm[0], name: fm[1], type: fm[0], tags: fm[2], fillNum: false, layouts: fm[3], copy: copy });
    });
  };

  var SPORT = [
    { icon: 'football', tags: 'football soccer futbol footy goal striker kick pitch', lines: [
      'Matchday|Sunday League Final|Kick off at 4 PM at Riverside Ground|Get tickets|SUN 4PM|Riverside Ground|Riverside Rovers vs Eastfield United',
      'Tryouts open|Join the Under 14 Squad|Boys and girls welcome, bring boots and water|Register now|U-14|Saturday 9 AM, Park Field',
      'Five a side|Friday Night Football|Floodlit games every week, all levels|Book a pitch|5 V 5|Northside Sports Hub',
      'Full time|What a Comeback!|Two late goals seal the win at home|See highlights|3 - 2|Matchday 12|Harbour City vs Valley Athletic',
      'Coaching clinic|Football Skills Camp|Dribbling, passing and shooting for ages 8 to 12|Sign up|4 DAYS||Warm up/Ball work and stretches;Skills/Passing and control;Game/Small sided matches;Cool down/Feedback and fun'
    ] },
    { icon: 'cricket', tags: 'cricket bat ball wicket t20 odi test innings over bowler batsman ipl', lines: [
      'T20 showdown|Weekend Cricket Clash|Twenty overs, one trophy, all the drama|Book seats|SAT 2PM|City Oval|Kings XI Club vs Royal Strikers',
      'Nets open|Cricket Coaching for Juniors|Batting, bowling and fielding drills every evening|Enroll now|AGES 8+|Green Park Nets',
      'Man of the match|Century at the Oval|A brilliant 104 not out led the chase|Read the story|104*|Final, Season 6',
      'Community cup|Gully Cricket League|Street teams, tennis ball, big fun|Register your team|8 TEAMS|Every Sunday morning',
      'Season plan|Pre Season Training|Get match fit before the first ball|Join the squad|6 WEEKS||Fitness/Running and core work;Nets/Batting and bowling;Fielding/Catching and throwing;Match sim/Practice games'
    ] },
    { icon: 'badminton', tags: 'badminton shuttle shuttlecock racket racquet smash rally court doubles', lines: [
      'Open tournament|Badminton Championship|Singles and doubles, all age groups|Enter now|MAY 18|Indoor Sports Arena',
      'Club night|Smash It on Thursdays|Friendly games and coaching for every level|Book a court|7 PM|Community Hall Courts',
      'Doubles final|Battle at the Net|Two pairs, one title, a packed hall|Watch live|FINAL|Court 1|Team Falcon vs Team Comet',
      'Beginner course|Learn Badminton in 4 Weeks|Grip, footwork, serve and clear|Sign up|4 WEEKS||Week 1/Grip and stance;Week 2/Footwork;Week 3/Serve and clear;Week 4/Game play',
      'Summer camp|Shuttle Stars Junior Camp|Fun drills and matches for ages 7 to 14|Enroll today|AGES 7+|Mornings, June to July'
    ] },
    { icon: 'basketball', tags: 'basketball hoops court dunk three pointer slam', lines: [
      'Game night|Hoops Under the Lights|Home opener, doors open at 6 PM|Get tickets|FRI 7PM|Downtown Arena|City Comets vs Bay Breakers',
      '3 on 3|Streetball Tournament|Teams of three, knockout format, cash prizes|Register a team|3 V 3|Lakeside Courts',
      'Skills camp|Ball Handling Bootcamp|Dribble, pass and shoot like a pro|Sign up|5 DAYS||Handles/Crossovers and spins;Shooting/Form and range;Defense/Footwork and stance;Scrimmage/Put it together',
      'Final score|Buzzer Beater Win|A last second three sends us to the playoffs|Watch the clip|88 - 86|Semi final',
      'Tryouts|Varsity Basketball Tryouts|Show us your game, bring your best effort|Register now|AUG 12|School Gym'
    ] },
    { icon: 'tennis', tags: 'tennis racket racquet court serve ace grand slam', lines: [
      'Club open|Summer Tennis Open|Singles and mixed doubles on clay courts|Enter now|JUL 6|Hillside Tennis Club',
      'Lessons|Tennis for Beginners|Small groups, rackets provided|Book a lesson|6 WEEKS|Tuesday and Thursday evenings',
      'Final|Championship Sunday|Two rivals, one last set|Watch live|SUN 3PM|Centre Court|Ava Moreno vs Lena Park',
      'Junior academy|Serve, Rally, Win|Coaching for ages 6 to 16 all year round|Join the academy|AGES 6+||Serve/Toss and swing;Forehand/Topspin basics;Backhand/One or two hands;Match play/Scoring and tactics',
      'Court booking|Play Anytime|Floodlit courts open till 10 PM|Book a court|$12/HR|Riverside Courts'
    ] },
    { icon: 'volleyball', tags: 'volleyball beach volleyball spike set net serve', lines: [
      'Beach league|Sand and Spikes|Beach volleyball every Saturday, teams of four|Join a team|SAT|North Beach',
      'Tournament|Volleyball Cup|Twelve teams, one champion|Register now|12 TEAMS|Sports Complex Hall|Thunder vs Lightning',
      'Training|Spike Like a Pro|Jump, timing and power drills|Sign up|4 WEEKS||Serve/Float and jump;Pass/Platform and angle;Set/Hands and timing;Spike/Approach and swing',
      'Open play|Drop In Volleyball|All levels welcome, just show up|See times|WED 7PM|Community Gym',
      'Final set|Match Point!|Our girls take the regional title|See photos|3 - 1|Regional final'
    ] },
    { icon: 'baseball', tags: 'baseball softball bat diamond pitch home run inning', lines: [
      'Opening day|Play Ball!|First pitch at 1 PM, family deals all day|Get tickets|APR 4|Memorial Field|River Hawks vs Mill Town Bears',
      'Little league|Spring Signups Are Open|Ages 5 to 12, all skill levels|Register now|AGES 5+|Town Park Diamonds',
      'Batting cages|Swing Into Summer|Cages open daily, pitching machines and coaching|Book a cage|$15|Westside Cages',
      'Softball league|Co Ed Softball Nights|Social league, friendly games, cold drinks after|Join a team|THU|Lakeview Field',
      'Home run|Walk Off Win|Bottom of the ninth, bases loaded|Watch the replay|5 - 4|Game 3'
    ] },
    { icon: 'hockey', tags: 'hockey field hockey ice hockey stick puck goal rink', lines: [
      'Faceoff|Hockey Night|Ice is ready, puck drops at 7|Get tickets|SAT 7PM|Glacier Rink|Frost Wolves vs Steel Bears',
      'Field hockey|Inter School Hockey Cup|Sixteen schools, three days of action|See fixtures|16 TEAMS|Astro Turf Stadium',
      'Learn to skate|Hockey Starter Program|Skates, stick and coaching for beginners|Sign up|8 WEEKS||Skating/Balance and stops;Stickhandling/Control the puck;Passing/Tape to tape;Shooting/Wrist shot basics',
      'Tryouts|Make the Team|Hockey tryouts for the new season|Register now|SEP 3|Main Rink',
      'Victory|Champions on Ice|A season to remember for our club|See highlights|4 - 1|League final'
    ] },
    { icon: 'rugby', tags: 'rugby american football gridiron touchdown nfl tackle', lines: [
      'Game day|Friday Night Lights|Homecoming game, band and fireworks|Get tickets|FRI 7PM|Eagles Stadium|Eagles vs Panthers',
      'Rugby sevens|Sevens Festival|A weekend of fast rugby and food stalls|Buy passes|2 DAYS|Harbour Park',
      'Touch rugby|Mixed Touch League|Non contact, social, all levels|Join a team|TUE|Central Fields',
      'Training camp|Pre Season Rugby Camp|Fitness, tackling and set pieces|Sign up|5 DAYS||Fitness/Speed and power;Contact/Safe tackling;Set piece/Scrums and lineouts;Game/Full match',
      'Touchdown|Last Minute Touchdown|What a finish to the season opener|See highlights|21 - 17|Week 1'
    ] },
    { icon: 'pingpong', tags: 'table tennis ping pong pingpong paddle tt bat spin', lines: [
      'Tournament|Table Tennis Open|Singles knockout, all ages welcome|Enter now|JUN 9|Community Centre',
      'Club night|Ping Pong Fridays|Free play, music and snacks|Join us|FRI 6PM|The Rec Room',
      'Coaching|Spin to Win|Learn serves, loops and footwork|Book a session|6 WEEKS||Grip/Shakehand basics;Serve/Spin and placement;Loop/Topspin rally;Footwork/Move and recover',
      'Final|Battle of the Paddles|A best of five final you will not forget|Watch live|FINAL|Table 1|Kenji Ito vs Marco Silva',
      'Office league|Lunch Break Table Tennis|Sign up, get drawn, play at lunch|Join the league|12 PM|Break room'
    ] },
    { icon: 'swimming', tags: 'swimming swim pool aquatics lap freestyle gala', lines: [
      'Swim gala|Annual Swimming Gala|Races for every age group, cheer squads welcome|See events|SAT 10AM|City Aquatic Centre',
      'Learn to swim|Swim Lessons for Kids|Small classes, certified coaches|Book a class|AGES 4+|Weekday afternoons',
      'Adult classes|Never Too Late to Swim|Beginner lessons in a calm, warm pool|Sign up|8 WEEKS||Week 1/Breathing and floating;Week 3/Kick and glide;Week 5/Freestyle arms;Week 8/Swim a full lap',
      'Pool open|Summer Swim Season|Lap lanes, splash zone and lifeguards on duty|See hours|OPEN|Northside Pool',
      'Swim challenge|Swim 100 Laps in May|Log your laps and raise money for charity|Join the challenge|100 LAPS|All month long'
    ] },
    { icon: 'running', tags: 'running run marathon half marathon 5k 10k jog race runner', lines: [
      'Race day|City Marathon|42 km through the heart of the city|Register now|42K|Start at Central Square',
      'Fun run|Charity 5K Fun Run|Walk, jog or run for a good cause|Sign up|5K|Lakeside Park',
      'Run club|Sunrise Run Club|Easy group runs every Saturday at 7|Join free|SAT 7AM|Meet at the clock tower',
      'Training plan|Couch to 10K|A ten week plan to your first 10K|Get the plan|10K||Weeks 1 to 3/Run walk intervals;Weeks 4 to 6/Longer runs;Weeks 7 to 9/Steady pace;Week 10/Race day',
      'Night race|Glow Run 2028|Neon, music and a 5K after dark|Get your bib|8 PM|Waterfront'
    ] },
    { icon: 'cycling', tags: 'cycling cycle bike bicycle ride cyclist road bike mtb', lines: [
      'Group ride|Sunday Cycling Club|40 km social ride with a coffee stop|Join the ride|40 KM|Meet at the bike shop',
      'Race|Hill Climb Challenge|How fast can you reach the top?|Enter now|8 KM|Ridge Road',
      'Ride to work|Bike to Work Week|Leave the car, ride in, get a free breakfast|Pledge now|5 DAYS|All week',
      'Kids|Learn to Ride Day|Balance, brakes and safety for first time riders|Book a spot|AGES 4+|School playground',
      'Tour|Coast to Coast Ride|Three days, 300 km, one big adventure|Book your place|300 KM||Day 1/Coast road;Day 2/Mountain pass;Day 3/Finish at the sea'
    ] },
    { icon: 'gym', tags: 'gym fitness workout weights strength training lifting bodybuilding crossfit', lines: [
      'New gym|Grand Opening Week|Free classes and tours all week|Claim a free pass|FREE|Iron House Gym',
      'Membership deal|Train for Less|No joining fee this month only|Join today|50% OFF|All locations',
      'Strength program|12 Week Strength Plan|Squat, bench and deadlift with a coach|Start now|12 WEEKS||Squat/Legs and core;Bench/Chest and arms;Deadlift/Back and grip;Recovery/Sleep and stretch',
      'Personal training|Your Goals, Our Plan|One to one coaching that fits your week|Book a session|1:1|Studio 2',
      'Challenge|30 Day Gym Challenge|Show up every day, win a free month|Join the challenge|30 DAYS|Starts Monday'
    ] },
    { icon: 'yoga', tags: 'yoga meditation stretch mindfulness pilates asana', lines: [
      'Morning yoga|Sunrise Flow|Gentle yoga to start the day|Book a class|7 AM|Garden Studio',
      'Beginners|Yoga for Everyone|No experience needed, mats provided|Try a class free|FREE|Mondays at 6 PM',
      'Retreat|Weekend Yoga Retreat|Two days of yoga, healthy food and quiet|Reserve a place|2 DAYS|Hill Valley Retreat',
      'Yoga day|International Yoga Day|Join a free group session in the park|Join us|JUNE 21|Central Park lawn',
      'Daily practice|Ten Minute Stretch|A simple routine you can do anywhere|Save this|10 MIN||Neck/Slow rolls;Shoulders/Arm circles;Spine/Cat and cow;Legs/Forward fold'
    ] },
    { icon: 'boxing', tags: 'boxing boxer fight gloves kickboxing sparring ring', lines: [
      'Fight night|Saturday Fight Night|Six bouts, one title on the line|Get tickets|SAT 8PM|The Arena|Ray Cruz vs Tom Hale',
      'Boxing fitness|Box Fit Classes|Burn calories, learn to punch, no sparring|Try a class|45 MIN|Main Street Gym',
      'Beginners|Learn to Box|Stance, footwork and combinations|Sign up|6 WEEKS||Stance/Balance and guard;Jab/Speed and reach;Cross/Power from the hips;Footwork/Move and slip',
      'Kickboxing|Kickboxing for Women|Strong, safe and supportive classes|Book now|TUE & THU|Studio One',
      'Champion|New Belt Holder|Our club celebrates a regional title|Read more|CHAMP|Regional finals'
    ] },
    { icon: 'martial', tags: 'martial arts karate taekwondo judo kung fu mma self defense dojo belt', lines: [
      'Karate|Karate for Kids|Discipline, focus and fun for ages 5 to 12|Book a free class|AGES 5+|Rising Sun Dojo',
      'Self defense|Self Defense Workshop|Simple skills to stay safe|Reserve a spot|3 HOURS|Saturday at 10 AM',
      'Grading|Belt Grading Day|Show what you have learned|See the schedule|SAT|Main Dojo',
      'Taekwondo|Taekwondo Championship|Forms and sparring for all belts|Enter now|JUL 20|City Sports Hall',
      'Classes|Start Martial Arts Today|Adult classes for every fitness level|Join now|ALL LEVELS||Warm up/Mobility and cardio;Basics/Stances and strikes;Drills/Partner work;Cool down/Stretch and breathe'
    ] },
    { icon: 'golf', tags: 'golf golfer tee course putt putting green hole', lines: [
      'Charity golf|Golf Day for Good|Eighteen holes, lunch and prizes|Book a tee time|18 HOLES|Oak Hills Golf Club',
      'Lessons|Fix Your Swing|Coaching with video analysis|Book a lesson|1 HOUR|Driving Range',
      'Mini golf|Family Mini Golf|Eighteen fun holes for all ages|Play today|$8|Seaside Fun Park',
      'Tournament|Club Championship|Stroke play over two days|Enter now|2 DAYS|Pine Valley Course',
      'Beginners|Golf in Five Lessons|Everything you need for your first round|Sign up|5 LESSONS||Grip/Hold the club;Swing/Full and half;Chip/Around the green;Putt/Read the line'
    ] },
    { icon: 'chess', tags: 'chess board game checkmate grandmaster rapid blitz', lines: [
      'Tournament|Rapid Chess Open|Seven rounds, 15 minutes each|Register now|7 ROUNDS|Public Library Hall',
      'Chess club|Chess Club Tuesdays|Casual games and puzzles for all levels|Drop in|TUE 6PM|Corner Cafe',
      'Kids chess|Little Grandmasters|Chess classes for ages 6 to 14|Book a trial|AGES 6+|Weekends',
      'Simul|Play the Champion|One player, thirty boards, can you win?|Reserve a board|30 BOARDS|Town Hall',
      'Learn|Chess Basics in a Week|Moves, openings and simple tactics|Start learning|7 DAYS||Day 1/How pieces move;Day 3/Openings;Day 5/Tactics;Day 7/Endgames'
    ] },
    { icon: 'gaming', tags: 'esports gaming gamer video game tournament console pc stream lan', lines: [
      'Esports cup|Campus Esports Cup|Team battles, live shoutcasting, big prizes|Register your squad|5 V 5|Student Union Hall|Team Nova vs Pixel Raiders',
      'LAN party|Weekend LAN Party|Bring your rig, we bring the snacks|Grab a seat|48 HOURS|Tech Hub',
      'Stream|Live Tonight on Stream|Ranked grind and viewer games|Watch live|LIVE 9PM|Join the chat',
      'Gaming night|Retro Game Night|Classic consoles, couch co op and pizza|Join us|FRI 7PM|The Arcade Bar',
      'Tryouts|Join Our Esports Team|We are looking for new players|Apply now|OPEN||Role/All roles open;Rank/Gold and above;Practice/Three nights a week;Events/Monthly tournaments'
    ] },
    { icon: 'trophy', tags: 'kabaddi raid raider tackle mat pro kabaddi', lines: [
      'Kabaddi league|Village Kabaddi League|Eight teams, raid and tackle, all weekend|See fixtures|8 TEAMS|Panchayat Ground',
      'Big match|Kabaddi Final Tonight|Raiders face the defenders for the cup|Watch live|8 PM|Indoor Stadium|Thunder Raiders vs Iron Wall',
      'Coaching|Kabaddi Training Camp|Raiding, tackling and fitness for juniors|Join now|10 DAYS||Fitness/Speed and stamina;Raid/Touch and escape;Tackle/Ankle and thigh holds;Match/Full games',
      'School sports|Inter School Kabaddi|Boys and girls teams, register by Friday|Register|U-17|District Sports Complex',
      'Champions|Kabaddi Champions!|Our team lifts the district trophy|See photos|42 - 35|District final'
    ] },
    { icon: 'medal', tags: 'athletics track field sports day relay sprint long jump high jump school sports', lines: [
      'Sports day|Annual Sports Day|Races, relays and fun events for every class|See events|FRI 9AM|School Ground',
      'Track meet|Athletics Championship|Sprints, jumps and throws over two days|Enter now|2 DAYS|City Stadium',
      'Relay|4 x 100 Relay Final|Fastest teams, one baton|Watch live|FINAL|Lane 4',
      'Results|Medal Winners|Congratulations to every athlete|See the list|12 GOLD||Sprint/Gold for Year 6;Relay/Gold for Red House;Long jump/Silver;High jump/Bronze',
      'Training|Speed and Agility Camp|Sprint faster and move better|Sign up|6 WEEKS|Saturday mornings'
    ] },
    { icon: 'skate', tags: 'skating roller skating skate ice skating rink', lines: [
      'Roller disco|Roller Disco Night|Skates, lights and the best of the 80s|Get tickets|FRI 8PM|Starlight Rink',
      'Lessons|Learn to Skate|Beginner classes for kids and adults|Book a class|AGES 5+|Weekend mornings',
      'Ice rink|Winter Ice Rink Is Open|Skate under the stars this season|Book a slot|OPEN|Town Square',
      'Skate jam|Skate Park Jam|Tricks, music and prizes for best run|Enter now|SAT|Riverside Skate Park',
      'Family|Family Skate Day|Discounted skating for the whole family|See prices|$5|Sunday afternoon'
    ] },
    { icon: 'wave', tags: 'surfing surf beach waves surfer bodyboard paddle', lines: [
      'Surf school|Learn to Surf|Lessons for beginners, boards included|Book a lesson|2 HOURS|North Shore Beach',
      'Contest|Summer Surf Contest|Longboard and shortboard heats|Enter now|AUG 3|Sunset Point',
      'Surf camp|Surf and Stay Week|Lessons, yoga and beach dinners|Book your stay|7 DAYS|Coastal Camp',
      'Surf report|Waves Are Pumping|Clean swell and light winds this morning|See the report|6 FT|Today',
      'Paddle|Stand Up Paddle Tours|Calm water tours at sunrise|Reserve now|SUNRISE|Bay Marina'
    ] },
    { icon: 'target', tags: 'archery bow arrow target shooting darts bullseye', lines: [
      'Archery|Try Archery Day|Learn to shoot with a coach|Book a session|1 HOUR|Forest Range',
      'Competition|Archery Open|Recurve and compound divisions|Enter now|70 M|Field Range',
      'Darts|Pub Darts League|Teams of four, Thursday nights|Join a team|THU|The Red Lion',
      'Bullseye|Hit the Target|Focus, breathe and release|Learn more|10 RING||Stance/Feet and posture;Draw/Anchor point;Aim/Focus on the gold;Release/Follow through',
      'Kids|Junior Archery Club|Safe, fun lessons for ages 8 and up|Sign up|AGES 8+|Saturday afternoons'
    ] },
    { icon: 'trophy', tags: 'tournament championship trophy cup league winners awards season final', lines: [
      'Awards night|Sports Awards Night|Celebrating our best players of the year|Get tickets|DEC 5|Grand Hall',
      'Champions|We Won the Cup!|Thank you fans for a great season|See highlights|CHAMPS|Season 2028',
      'Tournament|Summer Sports League|Football, netball and cricket for all ages|Register now|8 WEEKS|Community Fields',
      'Fixtures|This Week\'s Fixtures|All games, times and venues|See the schedule|WEEK 5||Mon/Netball 6 PM;Wed/Football 7 PM;Fri/Cricket 5 PM;Sun/Finals 2 PM',
      'Player of the month|Star Player Award|Celebrating our top scorer|Vote now|MVP|Club news'
    ] },
    { icon: 'whistle', tags: 'coaching coach sports camp training academy referee practice drills', lines: [
      'Holiday camp|Multi Sport Holiday Camp|Football, basketball, swimming and more|Book a place|AGES 6+|Summer holidays',
      'Academy|Join Our Sports Academy|Pro coaching for young athletes|Apply now|U-18||Fitness/Strength and speed;Skills/Sport specific drills;Mindset/Focus and teamwork;Games/Weekly matches',
      'Referees wanted|Become a Referee|Free course, paid matches, flexible hours|Sign up|FREE|Course starts in March',
      'Coach tip|Warm Up Right|Five minutes that prevent injuries|Save this post|5 MIN||Jog/Easy pace;Swing/Leg swings;Lunge/Walking lunges;Sprint/Short bursts',
      'Practice|Team Practice Tonight|Bring water and your kit|See you there|6 PM|Field 2'
    ] }
  ];
  var S = 'sports sport game match tournament league team club';
  D.addTopics('sport', 'sports', S, SPORT, [
    ['ig-post', 'Instagram posts', 'social square instagram', ['iconHero', 'versus', 'iconScatter', 'badge']],
    ['story', 'Stories', 'social vertical reel story', ['iconHero', 'versus', 'iconBand', 'stripe']],
    ['poster', 'Posters', 'print poster event portrait', ['iconHero', 'versus', 'sunburst', 'iconScatter']],
    ['flyer', 'Flyers', 'print flyer letter handout', ['iconBand', 'iconHero', 'checklist', 'brutal']],
    ['yt-thumb', 'Video thumbnails', 'youtube video thumbnail landscape', ['iconBand', 'versus', 'gradient']],
    ['fb-post', 'Facebook posts', 'social landscape facebook', ['iconBand', 'versus', 'iconScatter', 'ribbon']],
    ['ig-portrait', 'Portrait posts', 'social portrait 4:5 instagram', ['iconHero', 'iconScatter', 'echo']],
    ['x-post', 'X posts', 'twitter social landscape', ['iconBand', 'versus', 'gradient']]
  ], 4);
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D || !D.addTopics) return;
  /* Festivals and holidays: greetings, sales, events and invites for each one. */
  var FEST = [
    { icon: 'diya', tags: 'diwali deepavali festival of lights diya lamp rangoli hindu india puja', lines: [
      "Festival of lights|Happy Diwali|May your home glow with joy, love and light|Share the joy|||",
      "Diwali sale|Festive Offers Are Here|Up to 40% off on gifts, sweets and decor|Shop now|40% OFF|This week only",
      "You are invited|Diwali Night Celebration|Dinner, music, lights and fireworks with friends|RSVP now|NOV 8|The Sharma Residence, 7 PM",
      "Season's greetings|Wishing You a Bright Diwali|From all of us at Lotus Sweets|Visit our store|||",
      "Diwali checklist|Get Ready for Diwali|Everything to do before the big night|Save this|5 DAYS||Clean/Declutter the house;Decorate/Lights and rangoli;Shop/Sweets and gifts;Puja/Lamps at dusk"
    ] },
    { icon: 'colors', tags: 'holi festival of colours colors spring rang gulal pichkari india', lines: [
      "Festival of colours|Happy Holi|Let the colours of joy fill your life|Share the colours|||",
      "Holi party|Colour Splash Festival|Organic colours, DJ, food stalls and dance|Get passes|MAR 14|Riverside Lawns, 10 AM",
      "Holi offer|Bright Deals for Holi|Flat 25% off on all colours and sweets|Shop now|25% OFF|Till Holi",
      "Play safe|Safe Holi Tips|Have fun and look after your skin and eyes|Save this|5 TIPS||Oil/Coat your skin and hair;Natural/Use herbal colours;Eyes/Wear sunglasses;Water/Save water, play dry",
      "Kids special|Little Hands Holi Party|Safe colours, games and snacks for children|Book a spot|AGES 3+|Sunny Park Society"
    ] },
    { icon: 'moon', tags: 'eid mubarak eid al fitr eid al adha ramadan ramzan islamic muslim crescent moon', lines: [
      "Eid Mubarak|Eid Mubarak|Wishing you peace, joy and blessings|Share the wishes|||",
      "Festive sale|Eid Collection Is Here|New kurtas, abayas and festive wear|Shop the collection|NEW|In store and online",
      "You are invited|Eid Dinner Gathering|Join us for a feast with family and friends|RSVP|EID DAY|Our home, 8 PM",
      "Blessed Eid|May This Eid Bring Happiness|Warm wishes from the Khan family|Send love|||",
      "Eid menu|Special Eid Feast Menu|Biryani, kebabs, sheer khurma and more|Order now|EID||Starters/Seekh kebab;Main/Mutton biryani;Sides/Raita and salad;Dessert/Sheer khurma"
    ] },
    { icon: 'lantern', tags: 'ramadan ramzan iftar suhoor fasting ramadan kareem lantern month islamic', lines: [
      "Ramadan Kareem|Ramadan Mubarak|A month of peace, prayer and reflection|Share the wishes|||",
      "Iftar|Community Iftar Night|Break your fast with neighbours and friends|Join us|SUNSET|Central Community Hall",
      "Iftar deals|Ramadan Iftar Specials|Family platters and fresh dates every evening|Order now|FROM 6PM|Al Noor Kitchen",
      "Timetable|Ramadan Timings|Suhoor and iftar times for this week|Save this|WEEK 1||Mon/Suhoor 4:52, Iftar 6:41;Tue/Suhoor 4:51, Iftar 6:42;Wed/Suhoor 4:50, Iftar 6:42;Thu/Suhoor 4:49, Iftar 6:43",
      "Give back|Ramadan Food Drive|Help us pack food boxes for families in need|Donate now|500 BOXES|Drop off at the masjid"
    ] },
    { icon: 'tree', tags: 'christmas xmas holiday season santa tree december merry noel', lines: [
      "Merry Christmas|Merry Christmas|Wishing you warmth, joy and good cheer|Share the cheer|||",
      "Holiday sale|Christmas Sale|Gifts for everyone on your list|Shop now|50% OFF|Ends December 24",
      "You are invited|Christmas Party|Food, games, music and a secret Santa swap|RSVP|DEC 20|The Miller House, 7 PM",
      "Countdown|12 Days of Christmas Deals|A new surprise offer every day|See today's deal|DAY 1|Online and in store",
      "Holiday hours|Our Christmas Opening Hours|Plan your visit over the holidays|Save this|DEC||Dec 24/9 AM to 3 PM;Dec 25/Closed;Dec 26/10 AM to 4 PM;Dec 31/9 AM to 2 PM"
    ] },
    { icon: 'gift', tags: 'christmas gift guide presents holiday shopping secret santa xmas', lines: [
      "Gift guide|Holiday Gift Guide|Thoughtful presents under $50|Shop the guide|UNDER $50|Curated for you",
      "Secret Santa|Secret Santa Swap|Draw a name, buy a gift, spread the fun|Join the swap|$20 LIMIT|Office party, Dec 19",
      "Wrapped and ready|Free Gift Wrapping|On every order this holiday season|Shop now|FREE|Until Christmas Eve",
      "Last chance|Order by December 18|For delivery before Christmas|Order today|DEC 18|Standard shipping",
      "Gift ideas|Gifts They Will Love|Our top picks this season|See all|TOP 4||Cozy/Knit blanket;Sweet/Cookie hamper;Fun/Board game night;Calm/Candle set"
    ] },
    { icon: 'pumpkin', tags: 'halloween spooky pumpkin trick or treat costume october scary haunted', lines: [
      "Trick or treat|Happy Halloween|Have a spooktacular night|Share the fright|||",
      "Costume party|Halloween Costume Party|Best costume wins a prize, come dressed to scare|RSVP|OCT 31|The Old Mill, 8 PM",
      "Spooky sale|Halloween Sale|Scary good deals on costumes and decor|Shop now|31% OFF|Till Oct 31",
      "Kids event|Trick or Treat Trail|Candy stops, crafts and a pumpkin patch|Join the trail|AGES 3+|Maple Street, 5 PM",
      "Haunted house|Enter if You Dare|Our haunted house opens this weekend|Get tickets|FRI TO SUN|Hollow Lane Barn"
    ] },
    { icon: 'leaf', tags: 'thanksgiving autumn fall harvest grateful turkey dinner november friendsgiving', lines: [
      "Give thanks|Happy Thanksgiving|Grateful for you and the table we share|Share the love|||",
      "Friendsgiving|Friendsgiving Dinner|Bring a dish and your appetite|RSVP|NOV 25|Our place, 6 PM",
      "Harvest sale|Fall Harvest Sale|Cozy deals for the season|Shop now|30% OFF|This weekend",
      "Menu|Thanksgiving Dinner Menu|A feast for the whole family|Reserve a table|NOV 27||Starter/Butternut squash soup;Main/Roast turkey and stuffing;Sides/Mash and greens;Dessert/Pumpkin pie",
      "Food drive|Thanksgiving Food Drive|Help us feed 200 families this season|Donate now|200 MEALS|Drop off at City Hall"
    ] },
    { icon: 'lantern', tags: 'lunar new year chinese new year spring festival red lantern lucky year of', lines: [
      "Lunar New Year|Happy Lunar New Year|Wishing you luck, health and prosperity|Share the luck|||",
      "Festival night|Lunar New Year Festival|Lion dance, lanterns, dumplings and fireworks|Get tickets|FEB 10|Chinatown Square",
      "Festive menu|New Year Banquet|Eight lucky dishes for the whole family|Book a table|8 DISHES|Golden Dragon Restaurant",
      "Lucky offer|Red Envelope Deals|Open a surprise discount with every order|Shop now|LUCKY 8|This week only",
      "Traditions|New Year Traditions|Small rituals for a lucky year|Save this|4 IDEAS||Clean/Sweep away bad luck;Red/Wear something red;Feast/Eat dumplings;Gift/Share red envelopes"
    ] },
    { icon: 'dandiya', tags: 'navratri garba dandiya durga puja dussehra nine nights dance gujarat', lines: [
      "Nine nights|Happy Navratri|May the goddess bless you with strength and joy|Share the wishes|||",
      "Garba night|Dandiya Raas Night|Live band, best dressed prizes and food stalls|Get passes|OCT 3|Royal Grounds, 8 PM",
      "Festive wear|Navratri Collection|Chaniya cholis and kediyus in nine colours|Shop now|NEW|In store now",
      "Workshop|Learn Garba in 3 Days|Steps for beginners before the big nights|Join the class|3 DAYS||Day 1/Basic two clap;Day 2/Dodhiyu;Day 3/Dandiya steps",
      "Happy Dussehra|Victory of Good Over Evil|Wishing you a joyful Dussehra|Share the wishes|||"
    ] },
    { icon: 'pot', tags: 'onam pongal harvest festival kerala tamil nadu sadya pookalam sankranti', lines: [
      "Harvest festival|Happy Onam|May this Onam bring prosperity to your home|Share the wishes|||",
      "Onam Sadya|Traditional Onam Sadya|26 dishes on a banana leaf|Book your plate|26 DISHES|Kerala Kitchen, 12 PM",
      "Happy Pongal|Pongalo Pongal|Wishing you a sweet and joyful harvest|Share the wishes|||",
      "Pookalam contest|Flower Carpet Contest|Make the best pookalam and win prizes|Register now|AUG 28|Society Clubhouse",
      "Festive menu|Pongal Special Thali|Sweet pongal, vadai, payasam and more|Order now|THALI||Sweet/Sakkarai pongal;Savoury/Ven pongal;Side/Medhu vadai;Dessert/Payasam"
    ] },
    { icon: 'kite', tags: 'makar sankranti uttarayan lohri kite festival january harvest', lines: [
      "Kite festival|Happy Makar Sankranti|May your dreams fly as high as your kites|Share the wishes|||",
      "Kite flying|Uttarayan Kite Festival|Rooftop party, music and til chikki|Join the fun|JAN 14|Sunrise Terrace",
      "Happy Lohri|Warm Lohri Wishes|Bonfire, songs and sweet rewari|Share the warmth|||",
      "Kite sale|Kites and Manja Sale|All sizes and colours, best prices in town|Shop now|20% OFF|Till Jan 15",
      "Bonfire night|Lohri Bonfire Night|Dhol, dance and popcorn by the fire|RSVP|JAN 13|Green Valley Society, 7 PM"
    ] },
    { icon: 'egg', tags: 'easter bunny egg hunt spring sunday chocolate april', lines: [
      "Happy Easter|Happy Easter|Wishing you a sweet and sunny spring|Share the joy|||",
      "Egg hunt|Easter Egg Hunt|Over 1,000 eggs hidden in the park|Register now|SAT 10AM|Willow Park",
      "Easter sale|Spring Easter Sale|Treats, baskets and decor|Shop now|25% OFF|This weekend",
      "Brunch|Easter Sunday Brunch|Family brunch with a kids craft corner|Book a table|SUN 11AM|The Garden Cafe",
      "Craft time|Egg Decorating Workshop|Paint, glitter and fun for all ages|Sign up|AGES 4+|Library, Saturday"
    ] },
    { icon: 'heart', tags: "valentine valentines day love romance couple february 14 date heart", lines: [
      "With love|Happy Valentine's Day|You make every day brighter|Send love|||",
      "Date night|Valentine's Dinner for Two|Four courses, candles and live music|Reserve now|FEB 14|Rosewood Bistro",
      "Love sale|Valentine's Gift Sale|Flowers, chocolates and jewellery|Shop now|20% OFF|Until Feb 14",
      "Galentine's|Galentine's Brunch|Celebrate your best friends|RSVP|FEB 13|The Pink Table",
      "Date ideas|Five Cozy Date Ideas|For the perfect Valentine's evening|Save this|5 IDEAS||Cook/Dinner at home;Walk/Sunset stroll;Movie/Film night;Write/Love letters"
    ] },
    { icon: 'heartHand', tags: "mothers day mom mum mother family love may brunch", lines: [
      "For mom|Happy Mother's Day|Thank you for everything you do|Share the love|||",
      "Brunch|Mother's Day Brunch|Treat mom to a special meal|Book a table|MAY 10|Bloom Cafe",
      "Gift sale|Gifts for Mom|Flowers, spa sets and more|Shop now|25% OFF|Until Sunday",
      "Spa day|Pamper Mom Spa Package|Massage, facial and afternoon tea|Book now|2 HOURS|Serenity Spa",
      "Thank you mom|To the Best Mom Ever|Love you more than words can say|Send a card|||"
    ] },
    { icon: 'tie', tags: "fathers day dad papa father family june gift", lines: [
      "For dad|Happy Father's Day|Thanks for being our hero|Share the love|||",
      "Gift ideas|Gifts Dad Will Love|Tools, gadgets, grooming and more|Shop now|20% OFF|Until Sunday",
      "BBQ|Father's Day BBQ|Grill, games and cold drinks|RSVP|JUN 15|Our backyard, 1 PM",
      "Special offer|Dad Eats Free|On Father's Day with any family meal|Book a table|JUN 15|Smokehouse Grill",
      "Thank you dad|To the World's Best Dad|You taught us everything|Send a card|||"
    ] },
    { icon: 'flag', tags: 'independence day republic day national day patriotic freedom flag august 15 july 4 nation', lines: [
      "Freedom|Happy Independence Day|Proud of our past, hopeful for our future|Share the pride|||",
      "Freedom sale|Independence Day Sale|Big savings to celebrate freedom|Shop now|UP TO 50%|3 days only",
      "Flag hoisting|Flag Hoisting Ceremony|Join us for the anthem and celebrations|Be there|8 AM|School Grounds",
      "Happy Republic Day|Celebrating Our Constitution|Unity, justice and liberty for all|Share the pride|||",
      "Parade|Community Parade and Fair|Floats, music, food and fireworks|Join us|10 AM|Main Street"
    ] },
    { icon: 'fireworks', tags: 'new year nye countdown party fireworks celebration resolution january december 31', lines: [
      "Cheers|Happy New Year|Here's to a year of joy and new beginnings|Share the cheer|||",
      "Countdown party|New Year's Eve Party|DJ, dinner and a midnight toast|Get tickets|DEC 31|Skyline Rooftop, 9 PM",
      "New year sale|New Year Sale|Start the year with big savings|Shop now|30% OFF|Jan 1 to Jan 7",
      "Resolutions|My Goals for the New Year|Small steps, big changes|Save this|5 GOALS||Move/Walk every day;Read/One book a month;Save/A little each week;Rest/Sleep by 11",
      "Thank you|Thank You for an Amazing Year|We can't wait for what's next|See our year|||"
    ] },
    { icon: 'menorah', tags: 'hanukkah chanukah festival of lights menorah jewish december dreidel', lines: [
      "Festival of lights|Happy Hanukkah|Wishing you eight nights of light and joy|Share the light|||",
      "Candle lighting|Community Menorah Lighting|Songs, latkes and doughnuts for all|Join us|DEC 14|Town Square, 5 PM",
      "Party|Hanukkah Party|Dreidel games, food and family fun|RSVP|NIGHT 3|The Cohen Home, 6 PM",
      "Gift sale|Eight Nights of Gifts|A new deal every night of Hanukkah|Shop now|8 DEALS|Online",
      "Recipes|Hanukkah Kitchen|Our favourite festive treats|Save this|4 DISHES||Latkes/Crispy potato pancakes;Sufganiyot/Jam doughnuts;Brisket/Slow roasted;Gelt/Chocolate coins"
    ] },
    { icon: 'rakhi', tags: 'raksha bandhan rakhi brother sister siblings bond august thread', lines: [
      "Siblings|Happy Raksha Bandhan|A thread of love, a lifetime of care|Share the love|||",
      "Rakhi store|Rakhi Collection|Handmade rakhis and gift hampers|Shop now|NEW|Ships worldwide",
      "Gift ideas|Gifts for Your Sister|Thoughtful presents she will love|See ideas|TOP 4||Jewellery/Silver studs;Sweet/Chocolate box;Self care/Spa kit;Books/Her wishlist",
      "Send rakhi|Send Rakhi Abroad|Delivered in 5 days with sweets|Order now|5 DAYS|Order by August 1",
      "Dear brother|To My Brother|Thank you for always having my back|Send a card|||"
    ] },
    { icon: 'sparkle', tags: 'ganesh chaturthi ganpati vinayaka modak festival maharashtra', lines: [
      "Ganpati Bappa Morya|Happy Ganesh Chaturthi|May Lord Ganesha remove every obstacle|Share the wishes|||",
      "Aarti|Ganpati Aarti and Prasad|Join our society celebrations every evening|Be there|10 DAYS|Clubhouse, 7 PM",
      "Eco friendly|Eco Ganesha Idols|Clay idols that dissolve safely in water|Order now|100% CLAY|Book early",
      "Modak special|Fresh Modaks Every Day|Ukadiche, chocolate and kesar modaks|Order now|21 PIECES|Delivery across the city",
      "Visarjan|Visarjan Procession|Dhol tasha and a green visarjan|Join us|DAY 10|Lake Road, 4 PM"
    ] },
    { icon: 'snow', tags: 'winter holidays season snow cozy december january winter sale', lines: [
      "Hello winter|Winter Is Here|Stay warm and cozy this season|Share the warmth|||",
      "Winter sale|Winter Clearance Sale|Coats, knits and boots, all marked down|Shop now|60% OFF|Ends Sunday",
      "Season's greetings|Happy Holidays|Warm wishes for the season from our team|Send wishes|||",
      "Winter fair|Winter Wonderland Fair|Ice skating, hot cocoa and craft stalls|Get tickets|DEC 6|Central Park",
      "Cozy list|Winter Comfort List|Little things for cold days|Save this|5 IDEAS||Drink/Hot chocolate;Read/A good book;Bake/Cinnamon rolls;Wear/Warm socks"
    ] },
    { icon: 'sun', tags: 'summer holidays vacation beach sunshine june july summer sale', lines: [
      "Hello summer|Summer Is Here|Sunshine, smiles and long days ahead|Share the sunshine|||",
      "Summer sale|Big Summer Sale|Swimwear, sandals and sunglasses|Shop now|40% OFF|This week",
      "Kids camp|Summer Fun Camp|Art, sports, science and swimming|Enroll now|JUNE|Ages 5 to 12",
      "Party|Summer Pool Party|Music, snacks and cool drinks|RSVP|SAT 2PM|Blue Lagoon Pool",
      "Checklist|Summer Bucket List|Things to do before the season ends|Save this|5 IDEAS||Beach/Day trip;Picnic/In the park;Camp/Under the stars;Ice cream/Try a new flavour"
    ] },
    { icon: 'star', tags: 'festival greetings holiday season wishes celebration festive occasion', lines: [
      "Season's greetings|Warm Festive Wishes|May this season bring you peace and joy|Share the wishes|||",
      "Festive sale|Festive Season Sale|Celebrate with up to 50% off|Shop now|50% OFF|Limited time",
      "Holiday hours|Festive Opening Hours|Plan your visit this season|Save this|HOLIDAYS||Weekdays/9 AM to 8 PM;Saturday/10 AM to 6 PM;Sunday/11 AM to 4 PM;Holiday/Closed",
      "Celebrate|Festival Gift Hampers|Sweets, dry fruits and treats in one box|Order now|FROM $29|Free delivery",
      "Thank you|Thank You for Celebrating With Us|See you next season|Follow us|||"
    ] }
  ];
  var X = 'festival festivals holiday holidays celebration greetings wishes festive season';
  D.addTopics('fest', 'festival', X, FEST, [
    ['ig-post', 'Instagram posts', 'social square instagram', ['iconHero', 'iconScatter', 'badge', 'ribbon']],
    ['story', 'Stories', 'social vertical reel story', ['iconHero', 'iconBand', 'iconScatter', 'stripe']],
    ['poster', 'Posters', 'print poster event portrait', ['iconHero', 'iconScatter', 'sunburst', 'corners']],
    ['flyer', 'Flyers', 'print flyer letter handout', ['iconBand', 'iconHero', 'checklist', 'ribbon']],
    ['fb-post', 'Facebook posts', 'social landscape facebook', ['iconBand', 'iconScatter', 'gradient']],
    ['invite', 'Invitations', 'print invitation invite card party', ['iconHero', 'iconScatter', 'corners']],
    ['ig-portrait', 'Portrait posts', 'social portrait 4:5 instagram', ['iconHero', 'iconScatter', 'echo']],
    ['x-post', 'X posts', 'twitter social landscape', ['iconBand', 'gradient', 'iconScatter']]
  ], 4);
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D || !D.addTopics) return;
  /* Everyday subjects people search for: school, work, small shops, events and hobbies. */
  var DAY = [
    { icon: 'grad', theme: 'education', tags: 'graduation graduate convocation class of commencement degree congrats', lines: [
      "Class of 2027|Congratulations, Graduate!|So proud of everything you achieved|Share the news|||",
      "You are invited|Graduation Party|Celebrate Maya's big day with us|RSVP|JUN 21|The Patel Home, 4 PM",
      "Convocation|Convocation Ceremony|Gowns, caps and proud families|See the schedule|MAY 30|Main Auditorium, 10 AM",
      "Next chapter|Graduation Checklist|Everything to sort before the big day|Save this|5 STEPS||Gown/Pick up cap and gown;Tickets/Invite family;Photos/Book a photographer;Party/Plan the celebration",
      "Proud parents|We Did It!|Four years of hard work, one big smile|Share the joy|||"
    ] },
    { icon: 'book', theme: 'education', tags: 'back to school school education class student teacher study classroom term', lines: [
      "New term|Back to School|Fresh books, new friends, big dreams|Shop supplies|AUG|New term starts soon",
      "Admissions open|Enroll for the New Session|Nursery to Grade 10, limited seats|Apply now|2027|Green Valley School",
      "Supplies sale|Back to School Sale|Bags, books and stationery|Shop now|30% OFF|Till Aug 31",
      "Study tips|How to Study Smarter|Five habits of top students|Save this|5 TIPS||Plan/Make a weekly plan;Focus/One task at a time;Review/Revise every day;Rest/Sleep well",
      "Parents meet|Parent Teacher Meeting|Talk with teachers about your child's progress|Book a slot|SAT 9AM|School Hall"
    ] },
    { icon: 'briefcase', theme: 'business', tags: 'hiring job vacancy career recruitment we are hiring work opportunity apply', lines: [
      "We're hiring|Join Our Team|We're looking for a Product Designer|Apply now|FULL TIME|Remote friendly",
      "Open roles|We Are Hiring!|Five open roles across design, sales and engineering|See all jobs|5 ROLES||Design/Product designer;Sales/Account executive;Engineering/Frontend developer;Ops/Office manager",
      "Internship|Summer Internship Program|Paid internships for students and new grads|Apply by May 1|PAID|12 weeks",
      "Job fair|Career Fair 2027|Meet 40 companies hiring right now|Register free|APR 18|City Convention Centre",
      "Welcome aboard|Welcome to the Team|Say hello to our newest teammate, Alex|Say hello|||"
    ] },
    { icon: 'laptop', theme: 'tech', tags: 'webinar online event zoom workshop live session virtual conference talk', lines: [
      "Free webinar|Grow Your Business Online|Practical tips from our marketing team|Save your seat|THU 6PM|Online, 45 minutes",
      "Live session|Ask Me Anything|Bring your questions, we'll answer live|Join live|FRI 5PM|On our channel",
      "Agenda|Webinar Agenda|What we'll cover in one hour|Register now|60 MIN||Intro/Welcome and goals;Talk/Main presentation;Demo/Live walkthrough;Q&A/Your questions",
      "Conference|Future of Work Summit|Talks, panels and networking for founders|Get tickets|OCT 12|Harbour Expo Hall",
      "Replay|Missed It? Watch the Replay|The full session is now online|Watch now|||"
    ] },
    { icon: 'mic', theme: 'music', tags: 'podcast episode new episode listen audio show interview host guest', lines: [
      "New episode|Episode 42 Is Out|How small habits change everything|Listen now|EP 42|Out now",
      "Guest|This Week's Guest|A chat with chef Lina Torres about her first restaurant|Listen now|EP 18|Wherever you listen",
      "Launch|Our Podcast Is Live|Weekly stories about money and life|Subscribe|NEW|Every Monday",
      "Quote|Quote of the Episode|Start before you feel ready|Hear more|||",
      "Coming up|Next on the Show|Three episodes we can't wait to share|Follow us|SOON||Ep 43/Remote work;Ep 44/Side projects;Ep 45/Saving early"
    ] },
    { icon: 'coffee', theme: 'food', tags: 'cafe coffee shop coffeehouse latte espresso barista brunch breakfast', lines: [
      "Now open|Fresh Coffee, Every Morning|Your new neighbourhood cafe is here|Visit us|7 AM|Corner Street Cafe",
      "Happy hour|Two Coffees for One|Every weekday from 3 to 5 PM|Come in|2 FOR 1|Weekdays",
      "New menu|Our Seasonal Drinks|Warm, sweet and freshly made|See the menu|NEW||Latte/Honey cinnamon;Mocha/Dark chocolate;Chai/Spiced oat;Cold brew/Vanilla cream",
      "Loyalty|Your 10th Coffee Is Free|Collect stamps with every cup|Get your card|FREE|In store",
      "Brunch|Weekend Brunch Menu|Pancakes, eggs and fresh juice|Book a table|SAT SUN|9 AM to 2 PM"
    ] },
    { icon: 'cake', theme: 'food', tags: 'bakery cake cakes pastry bread cupcake dessert baker sweets', lines: [
      "Fresh daily|Baked Fresh Every Morning|Bread, croissants and cakes from our oven|Visit us|6 AM|Rise and Shine Bakery",
      "Custom cakes|Order Your Dream Cake|Birthdays, weddings and every celebration|Order now|2 DAYS|Order two days ahead",
      "Today's special|Cupcake Friday|Buy six, get two free|Pick up today|6 + 2|Fridays only",
      "Menu|Our Bestsellers|Treats our customers love|See the menu|TOP 4||Red velvet/Slice $4;Croissant/Butter $3;Brownie/Fudge $3;Sourdough/Loaf $6",
      "Class|Baking Class for Beginners|Learn to bake bread at home|Book a seat|SAT 11AM|Our kitchen"
    ] },
    { icon: 'scissors', theme: 'fashion', tags: 'salon hair barber beauty haircut spa nails makeup grooming parlour', lines: [
      "New look|Fresh Cuts, Great Vibes|Walk ins welcome all week|Book now|7 DAYS|Studio Nine Salon",
      "Offer|First Visit 20% Off|Haircut, colour and styling|Book a visit|20% OFF|New clients",
      "Price list|Our Services|Simple prices, expert stylists|Book now|PRICES||Cut/From $25;Colour/From $60;Blow dry/$30;Beard trim/$15",
      "Bridal|Bridal Hair and Makeup|Look your best on the big day|Book a trial|BRIDES|By appointment",
      "Barber|Classic Barber Shop|Fades, shaves and beard care|Walk in today|$20|Main Street"
    ] },
    { icon: 'medical', theme: 'wellness', tags: 'clinic doctor health hospital medical checkup dental dentist care appointment', lines: [
      "Health check|Free Health Checkup Camp|Blood pressure, sugar and eye tests|Register now|SUN 9AM|Community Centre",
      "Now open|Your Family Clinic|Caring doctors close to home|Book an appointment|OPEN 7 DAYS|Lakeview Clinic",
      "Dental care|Smile Brighter|Cleaning, whitening and checkups|Book a visit|15% OFF|Bright Smile Dental",
      "Tips|Stay Healthy This Season|Simple habits that help|Save this|5 TIPS||Wash/Clean hands often;Water/Drink enough;Sleep/Rest well;Move/Walk daily",
      "Vaccination|Flu Shot Drive|Quick, free and walk in|Get yours|FREE|Till Nov 30"
    ] },
    { icon: 'heartHand', theme: 'nonprofit', tags: 'charity donate donation fundraiser volunteer ngo nonprofit cause help give', lines: [
      "Give today|Help Us Feed 1,000 Families|Every dollar becomes a meal|Donate now|$1 = 1 MEAL|Food for All",
      "Volunteer|Volunteers Wanted|Join our weekend clean up drive|Sign up|SAT 8AM|City Beach",
      "Fundraiser|Charity Fun Run|Run, walk or cheer for a good cause|Register|5K|Sunday morning",
      "Impact|What Your Gift Did|Thanks to you, this year we|See our report|2027||Meals/12,000 served;Kids/300 in school;Trees/2,000 planted;Volunteers/450 joined",
      "Thank you|Thank You, Donors|We couldn't do it without you|Read the story|||"
    ] },
    { icon: 'camera', theme: 'event', tags: 'photography photographer photoshoot portrait studio camera photo session', lines: [
      "Book a shoot|Portrait Sessions Open|Families, couples and solo portraits|Book now|1 HOUR|Light Room Studio",
      "Mini sessions|Autumn Mini Shoots|20 minutes, 10 edited photos|Grab a slot|$99|October weekends",
      "Workshop|Learn Photography Basics|Light, framing and your camera settings|Join the class|4 WEEKS||Week 1/Light;Week 2/Composition;Week 3/Camera modes;Week 4/Editing",
      "Contest|Photo Contest|Theme: everyday life in our city|Submit now|WIN $500|Entries close May 1",
      "Packages|Wedding Photography|Every moment, beautifully kept|See packages|FROM $900|Book early"
    ] },
    { icon: 'car', theme: 'sale', tags: 'car sale car wash auto garage service vehicle dealer test drive', lines: [
      "For sale|Car for Sale|One owner, low miles, full service history|Call now|$8,500|Well kept",
      "Car wash|Shine Like New|Full wash and wax in 30 minutes|Drive in|$15|Sparkle Car Wash",
      "Service|Car Service Special|Oil change, checks and a free wash|Book now|$49|This month",
      "Test drive|Test Drive Weekend|Try the new models, coffee on us|Book a drive|SAT SUN|City Motors",
      "Checklist|Road Trip Car Check|Before you hit the road|Save this|5 CHECKS||Tyres/Pressure and tread;Oil/Level;Lights/All working;Water/Coolant and wipers"
    ] },
    { icon: 'house', theme: 'realestate', tags: 'real estate house home property for sale rent apartment open house realtor flat', lines: [
      "Just listed|Family Home for Sale|3 bed, 2 bath with a garden|Book a viewing|$420K|Maple Avenue",
      "Open house|Open House Sunday|Walk through and meet the agent|Visit us|SUN 1PM|12 Oak Lane",
      "For rent|Bright 2 Bedroom Flat|Close to schools and the station|Enquire now|$1,400/MO|Available now",
      "Sold|Just Sold!|Another happy family moves in|List with us|SOLD|Pine Street",
      "Buyer tips|First Home Checklist|Before you make an offer|Save this|5 STEPS||Budget/Know your limit;Loan/Get pre approved;Visit/See it twice;Check/Get an inspection"
    ] },
    { icon: 'paw', theme: 'pets', tags: 'pets dog cat puppy kitten pet care grooming adoption vet animal', lines: [
      "Adopt|Adopt, Don't Shop|Meet our dogs and cats looking for homes|Meet them|SAT 10AM|Happy Paws Shelter",
      "Grooming|Pet Grooming Day|Bath, trim and nails for dogs and cats|Book now|FROM $30|Furry Friends Spa",
      "Lost pet|Have You Seen Max?|Brown dog, red collar, very friendly|Call us|MISSING|Last seen near the park",
      "Care tips|Keep Your Pet Happy|Simple daily care|Save this|5 TIPS||Walk/Every day;Food/Right portions;Vet/Yearly check;Play/Toys and love",
      "Pet party|Doggy Birthday Party|Treats, games and puppy friends|RSVP|SUN 3PM|Bark Park"
    ] },
    { icon: 'plane', theme: 'travel', tags: 'travel trip tour holiday vacation flight tourism getaway destination', lines: [
      "Getaway|Weekend in the Mountains|Two nights, cozy cabins, all meals|Book now|$299|Per person",
      "Tour package|Explore the Coast|Five days of beaches, food and boats|See the trip|5 DAYS||Day 1/Arrive and relax;Day 2/Island boat tour;Day 3/Old town walk;Day 4/Beach day",
      "Flight deals|Fly for Less|Big savings on summer flights|Search fares|FROM $89|Book by Sunday",
      "Travel tips|Pack Light Like a Pro|Fit a week in a carry on|Save this|5 TIPS||Roll/Roll your clothes;Layers/Mix and match;Shoes/Two pairs only;Kit/Travel size toiletries",
      "Wanderlust|Collect Moments, Not Things|Where to next?|Plan a trip|||"
    ] },
    { icon: 'pizza', theme: 'food', tags: 'restaurant food menu pizza burger takeaway delivery dinner lunch eat', lines: [
      "Now open|Fresh Pizza, Stone Baked|Hand stretched and topped your way|Order now|OPEN|Napoli Corner",
      "Deal|Two Large Pizzas for $20|Every Tuesday, dine in or delivery|Order now|$20|Tuesdays",
      "Menu|Tonight's Menu|Chef's picks for the weekend|Book a table|SPECIALS||Starter/Garlic bread;Main/Margherita;Side/Caesar salad;Dessert/Tiramisu",
      "Free delivery|We Deliver to Your Door|Free delivery on orders over $25|Order online|FREE|Within 5 km",
      "Grand opening|Grand Opening Night|Free tasting, live music and offers|Join us|FRI 7PM|Downtown"
    ] },
    { icon: 'music', theme: 'music', tags: 'concert gig live music band dj open mic karaoke show festival night', lines: [
      "Live tonight|Live Music Night|Local bands and great food|Get tickets|FRI 8PM|The Blue Room",
      "Open mic|Open Mic Night|Sing, play or read, everyone welcome|Sign up|WED 7PM|Corner Cafe",
      "Lineup|Festival Lineup|Three stages, one weekend|Buy passes|JUL 12||Main/The Night Owls;Garden/Sunny Days;Tent/DJ Mira;Late/The Echoes",
      "Karaoke|Karaoke Thursdays|Grab the mic, pick your song|Come along|THU 9PM|Lucky Bar",
      "Lessons|Guitar Lessons for All|Beginners to advanced|Book a lesson|1 ON 1|Sound School"
    ] },
    { icon: 'calendar', theme: 'event', tags: 'workshop class meetup event seminar course training session learn', lines: [
      "Workshop|Pottery Workshop|Make your own mug in two hours|Book a seat|SAT 2PM|Clay Studio",
      "Meetup|Monthly Tech Meetup|Talks, pizza and new friends|RSVP|THU 6PM|Hub Coworking",
      "Course|Public Speaking in 4 Weeks|Speak with confidence|Enroll now|4 WEEKS||Week 1/Structure;Week 2/Voice;Week 3/Stage presence;Week 4/Final talk",
      "Save the date|Save the Date|Our annual community day is coming|Mark your calendar|SEP 9|Town Park",
      "Seminar|Money Basics Seminar|Budgeting and saving made simple|Register free|FREE|Library Hall"
    ] },
    { icon: 'apple', theme: 'nature', tags: 'farmers market organic fresh produce fruit vegetables local market grocery', lines: [
      "Every Saturday|Farmers Market|Fresh fruit, veg, honey and bread|Come along|SAT 8AM|Town Square",
      "Organic|Farm Fresh Boxes|Seasonal produce delivered weekly|Subscribe|$25/WEEK|Free delivery",
      "In season|What's Fresh This Week|Picked this morning|See the list|FRESH||Fruit/Apples and pears;Veg/Squash and kale;Dairy/Fresh cheese;Bakery/Rye bread",
      "Grocery sale|Weekend Grocery Deals|Fresh savings on your basket|Shop now|20% OFF|Sat and Sun",
      "Eat well|Eat the Rainbow|Colourful food, happy body|Save this|||"
    ] },
    { icon: 'bag', theme: 'sale', tags: 'shop sale store new arrivals shopping boutique small business discount', lines: [
      "New arrivals|Fresh Picks Just Landed|New styles for the season|Shop now|NEW|In store and online",
      "Flash sale|24 Hour Flash Sale|Everything must go|Shop now|50% OFF|Today only",
      "Shop small|Support Small Business|Handmade by local makers|Visit us|LOCAL|Saturday market",
      "Grand opening|Our Store Is Open!|Come say hello, free gift for the first 50|Visit us|OPEN|High Street",
      "Bestsellers|Customer Favourites|What everyone is buying|Shop the list|TOP 4||Tote/Canvas bag;Mug/Hand painted;Candle/Soy wax;Card/Letterpress"
    ] },
    { icon: 'plant', theme: 'nature', tags: 'garden gardening plants plant shop nursery green eco environment earth day', lines: [
      "Plant sale|Indoor Plant Sale|Monstera, pothos and more|Shop now|FROM $5|This weekend",
      "Earth Day|Plant a Tree Day|Join us to plant 500 trees|Volunteer|APR 22|Riverside",
      "Care guide|Keep Your Plants Alive|Simple care that works|Save this|5 TIPS||Light/Bright, indirect;Water/When soil is dry;Pot/Good drainage;Feed/Once a month",
      "Workshop|Kitchen Garden Workshop|Grow herbs and greens at home|Book a seat|SUN 10AM|Green Thumb Nursery",
      "Go green|Small Steps for the Planet|Reuse, reduce and recycle|Share this|||"
    ] },
    { icon: 'megaphone', theme: 'business', tags: 'announcement news update launch notice important coming soon promo marketing', lines: [
      "Big news|We're Launching Something New|Be the first to know|Join the waitlist|SOON|Stay tuned",
      "Announcement|We Moved!|Find us at our new address|Get directions|NEW HOME|14 Bridge Road",
      "Notice|Holiday Closure|We'll be closed for the long weekend|See hours|CLOSED|Back on Tuesday",
      "Launch|Now Available|Our new app is here|Download now|NEW|iOS and Android",
      "Updates|What's New This Month|A quick round up|Read more|MONTH||Feature/Dark mode;Fix/Faster loading;Event/Webinar on 12th;Team/New hires"
    ] },
    { icon: 'bulb', theme: 'business', tags: 'tips ideas marketing business tips startup growth advice productivity how to', lines: [
      "Pro tip|Five Ways to Get More Customers|Simple ideas that work|Save this|5 TIPS||Reviews/Ask happy customers;Social/Post every week;Offers/First order deal;Referral/Reward sharing",
      "Did you know?|Small Changes, Big Results|One habit can change your week|Learn more|||",
      "Free guide|Start Your Business Guide|From idea to first sale|Download free|FREE|PDF guide",
      "Productivity|Plan Your Week in 10 Minutes|A Sunday habit that saves hours|Save this|10 MIN||Review/Last week;List/Top 3 goals;Block/Time on calendar;Prep/Monday tasks",
      "Myth vs fact|Marketing Myths|What really works for small shops|Read more|||"
    ] },
    { icon: 'palette', theme: 'kids', tags: 'art class painting drawing kids art craft creative studio exhibition', lines: [
      "Art class|Kids Art Club|Painting, clay and crafts every Saturday|Enroll now|AGES 5+|Little Artists Studio",
      "Exhibition|Student Art Show|Come see our young artists' work|Visit|DEC 3|School Gallery",
      "Workshop|Watercolour for Beginners|All materials included|Book a seat|SUN 11AM|Art Loft",
      "Supplies|Art Supplies Sale|Paints, brushes and sketchbooks|Shop now|25% OFF|This week",
      "Ideas|Rainy Day Craft Ideas|Fun projects for kids at home|Save this|5 IDEAS||Paper/Origami animals;Paint/Rock painting;Clay/Mini pots;Cards/Handmade cards"
    ] },
    { icon: 'chef', theme: 'food', tags: 'cooking class recipe chef kitchen catering home cook food blogger meal prep', lines: [
      "Cooking class|Learn to Cook Thai|Three dishes in one evening|Book a seat|FRI 6PM|Chef's Table",
      "Recipe|Easy 15 Minute Pasta|Weeknight dinner, done fast|See the recipe|15 MIN||Boil/Pasta;Cook/Garlic and tomato;Toss/Add basil;Serve/With cheese",
      "Catering|Catering for Every Event|Parties, offices and weddings|Get a quote|FROM $12|Per guest",
      "Meal prep|Healthy Meal Prep Boxes|Five lunches ready for your week|Order now|$45|Weekly",
      "Home chef|Sunday Family Lunch|Home cooked, served with love|Reserve|SUN 1PM|Grandma's Kitchen"
    ] },
    { icon: 'cake', theme: 'birthday', tags: 'birthday party bday happy birthday celebration kids party anniversary', lines: [
      "Party time|Happy Birthday!|Wishing you the best year yet|Send wishes|||",
      "You are invited|Leo Is Turning 7|Games, cake and a magic show|RSVP|SAT 3PM|Fun Zone",
      "Surprise|Surprise Party for Sam|Shh, keep it secret!|RSVP|FRI 8PM|The Loft",
      "Milestone|Happy 50th Birthday|Celebrating half a century of you|Join us|50|Garden Hall, 7 PM",
      "Anniversary|Happy Anniversary|Ten years and still counting|Share the love|10 YEARS|"
    ] }
  ];
  var X = 'everyday small business local';
  D.addTopics('day', 'event', X, DAY, [
    ['ig-post', 'Instagram posts', 'social square instagram', ['iconHero', 'iconScatter', 'badge', 'ribbon']],
    ['story', 'Stories', 'social vertical reel story', ['iconHero', 'iconBand', 'iconScatter', 'stripe']],
    ['poster', 'Posters', 'print poster event portrait', ['iconHero', 'iconScatter', 'sunburst', 'corners']],
    ['flyer', 'Flyers', 'print flyer letter handout', ['iconBand', 'iconHero', 'checklist', 'brutal']],
    ['fb-post', 'Facebook posts', 'social landscape facebook', ['iconBand', 'iconScatter', 'gradient']],
    ['li-post', 'LinkedIn posts', 'linkedin social professional', ['iconHero', 'iconBand', 'iconScatter']],
    ['ig-portrait', 'Portrait posts', 'social portrait 4:5 instagram', ['iconHero', 'iconScatter', 'echo']],
    ['x-post', 'X posts', 'twitter social landscape', ['iconBand', 'gradient', 'iconScatter']]
  ], 4);
})();
(function () {
  var D = window.PIX_TPL_DATA; if (!D || !D.addTopics) return;
  /* Subjects people search by: places, moods, people, seasons, nature and community. At least 100 each. */
  var SUB = [
    { icon: 'school', theme: 'education', tags: 'school schools education students classroom kids pupils primary high school campus', lines: [
      "Admissions open|Join Our School Family|Nursery to Grade 12, small classes and caring teachers|Apply now|2027|Green Valley School",
      "Annual day|School Annual Day|Dance, drama and music by our students|Join us|DEC 20|School Auditorium, 5 PM",
      "Sports day|School Sports Day|Races, relays and cheering for every house|See the events|FEB 9|Main Ground, 8 AM",
      "First day|Welcome Back, Students!|A new year of learning and friendship begins|Say hello|DAY 1|",
      "School rules|Our Classroom Promise|How we learn together every day|Print this|5 RULES||Kind/Be kind to everyone;Listen/Listen when others speak;Try/Always do your best;Tidy/Keep our room clean"
    ] },
    { icon: 'grad', theme: 'education', tags: 'college colleges university campus student undergraduate fresher semester hostel uni', lines: [
      "Freshers|Welcome Freshers 2027|Meet your seniors, clubs and new friends|See the plan|AUG 5|Main Lawn, 6 PM",
      "College fest|Annual College Fest|Three days of music, tech and cultural events|Get passes|3 DAYS|North Campus",
      "Admissions|Apply to Our Degree Programs|Arts, science and commerce courses|Apply now|2027|Applications close June 30",
      "Campus life|College Survival Guide|Small habits for a great first year|Save this|5 TIPS||Sleep/Keep a routine;Notes/Review after class;Clubs/Join one you love;Budget/Track your spending",
      "Inter college|Inter College Debate|Teams from twelve colleges, one trophy|Register a team|12 TEAMS|Seminar Hall"
    ] },
    { icon: 'building', theme: 'realestate', tags: 'building buildings architecture tower office block apartment skyscraper construction property', lines: [
      "Now leasing|Office Space in the City Tower|Bright floors with a skyline view|Book a visit|24 FLOORS|Central Business District",
      "New launch|Apartments That Rise Above|2 and 3 bedroom homes with a rooftop garden|Enquire now|2 & 3 BHK|Skyline Residency",
      "Architecture|Great Buildings Walk|A guided tour of the city's best architecture|Join the tour|SAT 10AM|Starts at Town Hall",
      "Grand opening|Our New Building Is Open|More space for our team and our customers|Visit us|NOW OPEN|12 Market Street",
      "Building facts|Inside Our Green Building|How we save energy every day|Learn more|4 WAYS||Solar/Rooftop panels;Water/Rain harvesting;Light/Daylight windows;Air/Natural cooling"
    ] },
    { icon: 'city', theme: 'travel', tags: 'city cities urban skyline downtown metro town street life citylife', lines: [
      "City guide|48 Hours in the City|Where to eat, walk and watch the sunset|Read the guide|2 DAYS|",
      "City lights|Life in the Big City|Busy streets, bright lights, big dreams|Explore more|||",
      "Walking tour|Old Town Walking Tour|Stories behind the streets and squares|Book a spot|SUN 9AM|Clock Tower",
      "City plan|Top Things to Do in Town|Our picks for your weekend|Save this|5 PICKS||Market/Morning food market;Museum/City history museum;Park/Riverside park;Rooftop/Sunset views",
      "Clean city|Keep Our City Clean|Join neighbours for a Saturday clean up|Sign up|SAT 7AM|Central Square"
    ] },
    { icon: 'photos', theme: 'event', tags: 'memories memory nostalgia throwback remember moments photos album flashback', lines: [
      "Throwback|Memories We Made|The best moments from this year|Look back|2026|",
      "Photo album|Our Favourite Memories|Little moments that mean the most|Share yours|||",
      "Reunion|Ten Years of Memories|Class reunion for the batch of 2017|RSVP|NOV 14|Old School Hall",
      "Memory lane|Then and Now|How far we have come together|See more|10 YEARS|",
      "Year in review|Moments to Remember|Our year in five pictures|Swipe through|5 MOMENTS||Spring/The first trip;Summer/Beach days;Autumn/New home;Winter/Family dinner"
    ] },
    { icon: 'smile', theme: 'quotes', tags: 'happy happiness joy smile cheerful good vibes positive glad fun mood', lines: [
      "Good vibes|Choose Happy Today|Little joys add up to a big smile|Share a smile|||",
      "Happiness|Happiness Is Homemade|Small moments, shared with people you love|Pass it on|||",
      "Smile day|World Smile Day|One smile can change someone's day|Join in|OCT 2|",
      "Daily joy|Five Ways to Feel Happier|Simple habits that lift your mood|Save this|5 WAYS||Walk/Get outside;Thanks/Write three good things;Call/Talk to a friend;Move/Dance a little",
      "Happy news|Something to Smile About|Great news is on its way|Stay tuned|SOON|"
    ] },
    { icon: 'sad', theme: 'quotes', tags: 'sad sadness feelings emotional low mood heartbreak missing you sorry grief comfort', lines: [
      "It's okay|It's Okay Not to Be Okay|Take your time, you are not alone|Reach out|||",
      "Missing you|Missing You Today|Some days are quieter without you|Send love|||",
      "Gentle reminder|Sad Days Pass Too|Tomorrow can feel lighter than today|Be kind to yourself|||",
      "Self care|When You Feel Low|Small steps that can help|Save this|4 STEPS||Talk/Call someone you trust;Rest/Sleep and drink water;Walk/Get some fresh air;Help/Ask a professional",
      "I'm sorry|I'm Sorry|I hope we can talk and make things right|Let's talk|||"
    ] },
    { icon: 'rain', theme: 'nature', tags: 'rain rainy monsoon cloud clouds weather storm umbrella drizzle', lines: [
      "Monsoon|Monsoon Is Here|Grab an umbrella and a hot cup of tea|Stay dry|JUNE|",
      "Rainy day|Rainy Day Specials|Hot soup and fritters, delivered warm|Order now|20% OFF|Till the rain stops",
      "Weather alert|Heavy Rain Expected|Plan your travel and stay safe|Read the tips|ALERT||Charge/Keep phones charged;Travel/Avoid flooded roads;Home/Clear the drains;Help/Check on neighbours",
      "Rain mood|Let It Rain|Some days are made for books and blankets|Cozy up|||",
      "Monsoon sale|Monsoon Sale|Raincoats, boots and umbrellas|Shop now|UP TO 40%|This week only"
    ] },
    { icon: 'lion', theme: 'nature', tags: 'animals animal wildlife zoo creatures safari lion tiger elephant wild animal day', lines: [
      "Zoo day|A Day at the Zoo|Meet lions, giraffes and more|Plan your visit|OPEN 9AM|City Zoo",
      "Wildlife week|Protect Wild Animals|Every species matters to our planet|Take action|OCT 1-7|",
      "Animal facts|Fun Animal Facts|Did you know these?|Learn more|4 FACTS||Lion/Sleeps up to 20 hours;Elephant/Never forgets a friend;Owl/Turns its head far;Octopus/Has three hearts",
      "Safari|Weekend Safari Trip|Jeep rides, guides and wild views|Book now|2 DAYS|National Park",
      "Kids club|Animal Art Workshop|Draw and paint your favourite animals|Sign up|AGES 5+|Saturday 11 AM"
    ] },
    { icon: 'bird', theme: 'nature', tags: 'birds bird birdwatching wings sparrow parrot nature feathers flight', lines: [
      "Bird walk|Morning Bird Walk|Spot over 30 species with a guide|Join us|SUN 6AM|Lakeside Trail",
      "Save sparrows|World Sparrow Day|Put out water and grains for little birds|Do your part|MAR 20|",
      "Birdwatching|Beginner's Birding Guide|What you need to start|Save this|4 THINGS||Binoculars/A light pair;Notebook/Log what you see;Guide/A local bird book;Patience/Quiet mornings",
      "Free as a bird|Spread Your Wings|New beginnings start today|Fly high|||",
      "Pet birds|Bird Care Clinic|Checkups for parrots, finches and more|Book a visit|SAT|Happy Paws Vet"
    ] },
    { icon: 'plant', theme: 'nature', tags: 'plants plant gardening garden green houseplants nursery seeds grow trees leaves', lines: [
      "Plant sale|Green Your Home|Indoor plants that are easy to love|Shop plants|BUY 2 GET 1|This weekend",
      "Plant a tree|Plant a Tree Day|Bring a sapling and grow our park|Join us|JUN 5|Community Park, 8 AM",
      "Plant care|Plant Care Basics|Keep your green friends happy|Save this|4 TIPS||Light/Bright indirect light;Water/Only when dry;Food/Feed in spring;Pot/Room for roots",
      "Grow your own|Kitchen Garden Workshop|Grow herbs and veggies on your balcony|Sign up|SAT 10AM|Green Thumb Nursery",
      "Plant parent|Proud Plant Parent|Twenty plants and counting|Show yours|20+|"
    ] },
    { icon: 'flower', theme: 'nature', tags: 'flowers flower bloom floral blossom roses bouquet florist spring garden', lines: [
      "Flower show|Spring Flower Show|Thousands of blooms in one garden|Get tickets|MAR 15|Botanical Garden",
      "Florist|Fresh Flowers Every Day|Bouquets for every moment|Order now|SAME DAY|Bloom & Petal",
      "Bloom|Bloom Where You Are Planted|Grow a little every day|Share this|||",
      "Bouquet guide|What Flowers Mean|Pick the right bloom|Save this|4 FLOWERS||Rose/Love;Sunflower/Joy;Lily/Peace;Tulip/New start",
      "Flower sale|Weekend Flower Market|Local growers, fresh cut stems|Visit us|SAT 8AM|Town Square"
    ] },
    { icon: 'palm', theme: 'nature', tags: 'jungle forest rainforest wild trees adventure trek wilderness tropical woods', lines: [
      "Jungle trek|Into the Jungle|A guided trek through the rainforest|Book now|2 DAYS|Green Hills Reserve",
      "Jungle party|Jungle Theme Party|Come dressed as your favourite animal|RSVP|SAT 4PM|The Party Barn",
      "Save forests|Protect Our Forests|Forests give us air, water and life|Take action|MAR 21|",
      "Trek checklist|Jungle Trek Packing List|Don't forget these|Save this|5 ITEMS||Shoes/Good grip boots;Water/Two litres;Spray/Insect repellent;Rain/Light poncho",
      "Wild camp|Jungle Adventure Camp|Treehouses, trails and campfires for kids|Enroll now|AGES 8+|Summer break"
    ] },
    { icon: 'mountain', theme: 'travel', tags: 'mountains mountain hills hiking trek peak summit hill station camping outdoors', lines: [
      "Hike|Weekend Mountain Hike|Sunrise at the summit, breakfast on top|Join the trek|SAT 4AM|Base Camp Parking",
      "Hill station|Escape to the Hills|Cool air, warm tea, slow mornings|Book a stay|3 NIGHTS|Pine Valley",
      "Trek tips|Mountain Trek Tips|Stay safe on the trail|Save this|4 TIPS||Start early/Beat the heat;Layers/Weather changes fast;Map/Know your route;Buddy/Never hike alone",
      "Summit|The Mountains Are Calling|And I must go|Plan a trip|||",
      "Camping|Mountain Camping Trip|Tents, stars and a campfire|Reserve a spot|2 DAYS|Eagle Ridge"
    ] },
    { icon: 'globe', theme: 'nature', tags: 'earth environment planet green climate save earth eco sustainability nature world', lines: [
      "Earth day|Happy Earth Day|Small changes, big difference|Pledge now|APR 22|",
      "Go green|Live a Greener Life|Easy swaps for every day|Save this|5 SWAPS||Bags/Carry cloth bags;Bottle/Refill, don't buy;Lights/Switch off;Travel/Walk or cycle",
      "Clean up|Beach and Park Clean Up|Gloves and bags provided|Volunteer|SUN 7AM|Meet at the Pier",
      "Climate|Act on Climate Today|Our planet needs everyone|Learn more|||",
      "World|One Planet, One Home|Let's take care of it together|Share this|||"
    ] },
    { icon: 'rocket', theme: 'tech', tags: 'space rocket astronaut planets stars galaxy science moon launch universe', lines: [
      "Space week|World Space Week|Talks, telescopes and stargazing|Join in|OCT 4-10|Science Centre",
      "Launch|We Have Lift Off|Our new app is live|Try it now|LAUNCH|",
      "Kids science|Junior Astronaut Camp|Build rockets and explore the planets|Enroll now|AGES 7+|Space Lab",
      "Planets|Meet the Planets|Our solar system in four facts|Learn more|8 PLANETS||Mercury/Closest to the sun;Venus/Hottest planet;Mars/The red planet;Jupiter/The biggest",
      "Stargazing|Stargazing Night|Telescopes, hot cocoa and the night sky|Book a spot|FRI 8PM|Hilltop Field"
    ] },
    { icon: 'people', theme: 'event', tags: 'friends friendship besties buddies bff squad friendship day pals gang', lines: [
      "Friendship day|Happy Friendship Day|Thanks for always being there|Tag a friend|AUG 2|",
      "Besties|Friends Like Family|The ones who stay through everything|Share the love|||",
      "Squad night|Friends Night Out|Games, food and too much laughing|RSVP|SAT 7PM|Our Place",
      "Friends forever|Ten Years of Friendship|Still the same silly squad|Celebrate|10 YEARS|",
      "Friendship|What Makes a Good Friend|The little things matter|Save this|4 THINGS||Listen/They really hear you;Honest/They tell you the truth;Fun/They make you laugh;There/They show up"
    ] },
    { icon: 'family', theme: 'event', tags: 'family families parents mom dad kids home together reunion family day siblings', lines: [
      "Family day|Happy Family Day|Home is wherever we are together|Share the love|||",
      "Family reunion|The Big Family Reunion|Three generations, one long table|RSVP|DEC 26|Grandma's House",
      "Family fun|Family Fun Fair|Rides, games and food for all ages|Get tickets|SUN 11AM|City Park",
      "Family time|Family Weekend Plan|Ideas for time together|Save this|4 IDEAS||Cook/Make dinner together;Walk/Evening stroll;Games/Board game night;Movie/Pick a classic",
      "Our family|We're Growing!|A new little one joins our family soon|Share the news|SOON|"
    ] },
    { icon: 'boy', theme: 'kids', tags: 'boy boys son kid child birthday boy little man baby boy', lines: [
      "Birthday boy|Happy Birthday, Little Man!|Join us for Arjun's 6th birthday|RSVP|SAT 4PM|Fun Zone",
      "It's a boy|It's a Boy!|Welcome to the world, baby Leo|Share the joy|NEW|",
      "Proud parent|Our Son, Our Star|So proud of everything you do|Share|||",
      "Boys camp|Summer Camp for Boys|Football, swimming and science fun|Enroll now|AGES 8+|June to July",
      "Growing up|Things Every Boy Should Know|Kind habits that last a lifetime|Save this|4 HABITS||Kind/Be kind;Help/Help at home;Feel/It's fine to cry;Try/Keep trying"
    ] },
    { icon: 'girl', theme: 'kids', tags: 'girl girls daughter kid child birthday girl little princess baby girl', lines: [
      "Birthday girl|Happy Birthday, Princess!|Join us for Aisha's 5th birthday|RSVP|SUN 3PM|Party Palace",
      "It's a girl|It's a Girl!|Welcome to the world, baby Mia|Share the joy|NEW|",
      "Girl power|Girls Can Do Anything|Dream big, little one|Share this|||",
      "Girls in science|Girls Coding Club|Build games and apps after school|Join now|AGES 10+|Thursdays 4 PM",
      "Daughters day|Happy Daughters Day|To the light of our lives|Celebrate|SEP 27|"
    ] },
    { icon: 'heart', theme: 'wedding', tags: 'love romance valentine couple romantic sweetheart crush i love you relationship', lines: [
      "With love|You Make Me Happy|Every day with you is my favourite|Send this|||",
      "Date night|Date Night Special|Dinner for two by candlelight|Book a table|FRI 8PM|Rosewood Bistro",
      "Love quote|Love Is in the Little Things|Coffee in bed, holding hands, saved seats|Share|||",
      "Together|Our Love Story|How it all began|Read more|5 YEARS||Met/At a friend's party;First date/Pizza by the lake;Trip/Our first holiday;Home/Moved in together",
      "Proposal|Will You Marry Me?|A question four years in the making|Say yes|||"
    ] },
    { icon: 'sun', theme: 'travel', tags: 'summer summertime sunny beach vacation holidays heat sunshine ice cream pool', lines: [
      "Summer sale|Summer Sale Is On|Fresh looks for sunny days|Shop now|50% OFF|Ends Sunday",
      "Summer camp|Summer Fun Camp|Sports, art and swimming for kids|Enroll now|AGES 6+|May to June",
      "Beach day|Hello Summer|Sun, sand and long days|Plan a trip|||",
      "Summer list|Summer Bucket List|Things to do before it ends|Save this|5 THINGS||Beach/A day at the sea;Picnic/Lunch in the park;Ice cream/Try a new flavour;Stars/Sleep under them",
      "Pool party|Summer Pool Party|Music, mocktails and a big splash|RSVP|SAT 2PM|The Blue Lagoon Club"
    ] },
    { icon: 'snow', theme: 'holiday', tags: 'winter cold snow snowfall cozy christmas season chilly frost holidays warm', lines: [
      "Winter sale|Winter Sale|Jackets, sweaters and boots|Shop now|40% OFF|Till Jan 15",
      "Cozy season|Hello Winter|Warm drinks and cozy blankets|Stay warm|||",
      "Winter camp|Snow Adventure Camp|Skiing, sledding and snowball fights|Book now|5 DAYS|Frost Valley",
      "Winter care|Winter Wellness Tips|Stay healthy when it's cold|Save this|4 TIPS||Layers/Dress warm;Water/Keep drinking;Skin/Moisturise daily;Move/Stay active",
      "Coat drive|Winter Coat Drive|Give a warm coat to someone in need|Donate|DEC 1-20|Community Centre"
    ] },
    { icon: 'flower', theme: 'nature', tags: 'spring springtime season blossom bloom fresh new season easter', lines: [
      "Spring sale|Spring Into Savings|Fresh styles for a fresh season|Shop now|30% OFF|This week",
      "Hello spring|Hello Spring|Flowers bloom, days grow longer|Step outside|||",
      "Spring clean|Spring Cleaning Checklist|Freshen up your home|Save this|5 JOBS||Windows/Wash them;Closet/Clear old clothes;Kitchen/Deep clean;Garden/Plant new seeds",
      "Spring fair|Spring Fair|Food, crafts and flowers|Visit us|APR 6|Town Green",
      "New season|New Season, New Start|Let something new grow|Begin today|||"
    ] },
    { icon: 'leaf', theme: 'nature', tags: 'autumn fall season leaves harvest cozy pumpkin spice october', lines: [
      "Fall sale|Fall Into Savings|Cozy layers for crisp days|Shop now|35% OFF|This weekend",
      "Hello autumn|Hello Autumn|Crunchy leaves and warm drinks|Cozy up|||",
      "Harvest|Harvest Festival|Fresh produce, music and pies|Join us|OCT 12|Farm Fields",
      "Fall list|Autumn Bucket List|Things to do this season|Save this|4 THINGS||Walk/Leaf walk in the park;Bake/Apple pie;Read/A cozy book;Pick/Pumpkin patch",
      "Fall menu|Autumn Menu Is Here|Spiced lattes and warm soups|See the menu|NEW|"
    ] },
    { icon: 'road', theme: 'travel', tags: 'roads road highway street travel road trip driving traffic route journey', lines: [
      "Road trip|The Great Road Trip|Five days, one car, endless views|Plan yours|5 DAYS|",
      "Road safety|Road Safety Week|Drive safe, arrive alive|Take the pledge|JAN 11-17|",
      "Safety tips|Safe Driving Rules|Simple rules that save lives|Save this|5 RULES||Belt/Always buckle up;Speed/Keep to the limit;Phone/Don't text and drive;Rest/Stop when tired",
      "Road works|New Road Opening Soon|A faster link between the city and the airport|Learn more|12 KM|Opens in March",
      "Journey|Life Is a Long Road|Enjoy every mile|Keep going|||"
    ] },
    { icon: 'bridge', theme: 'business', tags: 'infrastructure bridge bridges construction roads development civil engineering public works project transport', lines: [
      "Infrastructure|Building Tomorrow's City|New roads, bridges and metro lines|See the plan|2030|",
      "New bridge|The River Bridge Is Open|Cross the river in five minutes|Learn more|NOW OPEN|",
      "Project update|Infrastructure Progress Report|Where our projects stand this year|Read the report|4 PROJECTS||Metro/Line 2 tracks laid;Bridge/Deck complete;Roads/30 km resurfaced;Water/New treatment plant",
      "Civil engineering|Civil Engineering Expo|Ideas that shape cities|Register|NOV 3|Expo Centre",
      "Smart city|Smart City Summit|Leaders on transport, energy and housing|Get passes|SEP 18|City Hall"
    ] },
    { icon: 'crane', theme: 'business', tags: 'construction builder contractor building site renovation civil work in progress infrastructure', lines: [
      "Under construction|Something Big Is Coming|Our new home is being built|Stay tuned|2027|",
      "Builders|Quality Construction Services|Homes, offices and renovations|Get a quote|25 YEARS|Solid Build Co",
      "Safety first|Construction Site Safety|Rules for everyone on site|Print this|4 RULES||Helmet/Always wear it;Boots/Steel toe only;Signs/Follow every sign;Report/Speak up about risks",
      "Progress|Construction Update|Floor 10 is complete|See photos|10/20|",
      "Hiring|Site Workers Wanted|Masons, carpenters and helpers|Apply now|NOW HIRING|Daily pay"
    ] },
    { icon: 'bus', theme: 'travel', tags: 'transport bus transit commute public transport school bus travel metro train', lines: [
      "New route|New Bus Route Launched|Every 10 minutes from the station to the college|See timings|ROUTE 21|",
      "School bus|School Bus Service|Safe pickup and drop for every student|Register|NEW TERM|",
      "Commute|Go Green, Take the Bus|Less traffic, cleaner air|Plan your trip|||",
      "Bus tips|Bus Travel Tips|Make your commute easy|Save this|4 TIPS||Pass/Get a monthly pass;App/Track live buses;Early/Leave five minutes early;Kind/Give seats to elders",
      "Day trip|Bus Tour of the City|See twelve landmarks in a day|Book seats|SAT 9AM|Central Bus Stand"
    ] },
    { icon: 'hospital', theme: 'wellness', tags: 'hospital clinic healthcare doctor medical health care nurse emergency', lines: [
      "Now open|Our New Hospital Wing|More beds, more care, closer to you|Learn more|100 BEDS|City Care Hospital",
      "Health camp|Free Health Check Camp|Blood pressure, sugar and eye checks|Register free|SUN 9AM|Community Hall",
      "Thank you|Thank You, Nurses and Doctors|For caring for us every day|Share this|||",
      "Hospital info|Visiting Hours and Rules|Help our patients rest well|Read more|4 RULES||Hours/4 to 7 PM;Visitors/Two at a time;Quiet/Keep voices low;Hands/Wash on entry",
      "Blood drive|Donate Blood, Save Lives|One donation can help three people|Book a slot|JUN 14|City Care Hospital"
    ] },
    { icon: 'fist', theme: 'nonprofit', tags: 'union unions workers trade union labour labor rights solidarity student union unity strike', lines: [
      "Union meeting|General Body Meeting|All members, your voice matters|Attend|FRI 6PM|Union Office",
      "Solidarity|Stronger Together|Fair pay, safe work, respect for all|Join the union|||",
      "Student union|Student Union Elections|Vote for your representatives|Cast your vote|SEP 12|Campus Hall",
      "Workers day|Happy Workers' Day|Honouring every worker who keeps us going|Share|MAY 1|",
      "Our demands|What Our Union Stands For|Our goals for this year|Read more|4 GOALS||Pay/Fair wages;Safety/Safe workplaces;Hours/Reasonable shifts;Voice/A seat at the table"
    ] },
    { icon: 'handshake', theme: 'business', tags: 'partnership deal teamwork agreement collaboration unity together union handshake community', lines: [
      "Partnership|We're Teaming Up|Two brands, one big idea|Learn more|NEW|",
      "Teamwork|Teamwork Makes the Dream Work|Great things are never done alone|Share this|||",
      "Community|Neighbours Helping Neighbours|Join our community help network|Get involved|||",
      "Deal|Agreement Signed|A new chapter for both our teams|Read more|2027|",
      "Collaboration|How We Work Together|Our team values|Save this|4 VALUES||Trust/We keep our word;Share/We share what we know;Listen/Every voice counts;Win/We win together"
    ] },
    { icon: 'book', theme: 'education', tags: 'teacher teachers teachers day education school thank you teacher tutor mentor', lines: [
      "Teachers day|Happy Teachers' Day|Thank you for lighting the way|Share the thanks|SEP 5|",
      "Tuition|Home Tuition Classes|Maths and science for Grades 6 to 10|Book a demo|SMALL BATCH|",
      "Thank you|Thank You, Teacher|You made learning feel like magic|Send this|||",
      "Teaching tips|Tips for New Teachers|Start the year strong|Save this|4 TIPS||Names/Learn them fast;Routine/Keep it simple;Praise/Notice effort;Rest/Look after yourself",
      "Hiring|Teachers Wanted|Join our growing school|Apply now|5 ROLES|Green Valley School"
    ] }
  ];
  var X = 'subjects topics everyday';
  D.addTopics('sub', 'event', X, SUB, [
    ['ig-post', 'Instagram posts', 'social square instagram', ['iconHero', 'iconScatter', 'badge', 'ribbon']],
    ['story', 'Stories', 'social vertical reel story', ['iconHero', 'iconBand', 'iconScatter', 'stripe']],
    ['poster', 'Posters', 'print poster event portrait', ['iconHero', 'iconScatter', 'sunburst', 'corners']],
    ['flyer', 'Flyers', 'print flyer letter handout', ['iconBand', 'iconHero', 'checklist', 'brutal']],
    ['fb-post', 'Facebook posts', 'social landscape facebook', ['iconBand', 'iconScatter', 'gradient']],
    ['li-post', 'LinkedIn posts', 'linkedin social professional', ['iconHero', 'iconBand', 'iconScatter']],
    ['ig-portrait', 'Portrait posts', 'social portrait 4:5 instagram', ['iconHero', 'iconScatter', 'echo']],
    ['x-post', 'X posts', 'twitter social landscape', ['iconBand', 'gradient', 'iconScatter']]
  ], 5);
  /* Photo collages: grids of photos with a caption, for memories, friends, family and trips. */
  var COL = [
    { icon: 'photos', theme: 'event', tags: 'collage photo collage photos grid moodboard memories scrapbook album', lines: [
      "Photo collage|Our Best Moments|A year of memories in one place|Share yours|2026|",
      "Scrapbook|Summer Scrapbook|Beach days, ice cream and sunsets|See more|||",
      "Friends|Squad Goals|The best people, the best times|Tag your squad|||",
      "Family album|Family Moments|Little memories we will keep forever|Share the love|||",
      "Trip diary|Travel Diary|Five cities, one unforgettable trip|Swipe through|5 CITIES|",
      "Moodboard|Moodboard|Colours, textures and ideas|Save this|||"
    ] }
  ];
  D.addTopics('col', 'event', X + ' collage photos', COL, [
    ['ig-post', 'Instagram posts', 'social square instagram', ['collage', 'iconScatter', 'magazine', 'tiles']],
    ['story', 'Stories', 'social vertical reel story', ['collage', 'tiles', 'magazine', 'iconScatter']],
    ['poster', 'Posters', 'print poster portrait', ['collage', 'tiles', 'magazine']],
    ['fb-post', 'Facebook posts', 'social landscape facebook', ['collage', 'tiles', 'magazine']],
    ['ig-portrait', 'Portrait posts', 'social portrait 4:5 instagram', ['collage', 'tiles', 'magazine', 'iconScatter']],
    ['x-post', 'X posts', 'twitter social landscape', ['collage', 'tiles', 'gradient']]
  ], 6);
})();
(function () {
  /* Photo templates: real photos, full bleed, with dark fades, bold type and a strong accent color.
   * Photos come from Pexels (Pexels License: free to use, no attribution needed). They load from the
   * Pexels image CDN at the size each template needs, so the repository stays small. The source page of
   * every photo is listed in PHOTO_CREDITS.md. All layouts and copy here are original to Pixboard.
   */
  var K = window.PIX_TPL_KIT, K2 = window.PIX_TPL_KIT2, D = window.PIX_TPL_DATA;
  if (!K || !K2 || !D) return;
  var T = K.T, R = K.R, C = K.C, POLY = K.POLY, IMG = K.IMG, lin = K.lin, L = K2.L, U = K2.U, fit = K2.fit, fitBox = K2.fitBox,
    textH = K2.textH, headLH = K2.headLH, lum = K2.lum, alpha = K2.alpha, on = K2.on, isLand = K2.isLand;

  // While the template panel draws a thumbnail it sets window.PIX_THUMB, so photos load small.
  function px(id, w, h) {
    var k = window.PIX_THUMB ? 420 / Math.max(w, h) : Math.min(1, 1600 / Math.max(w, h));
    return 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=' +
      Math.max(40, Math.round(w * k)) + '&h=' + Math.max(40, Math.round(h * k));
  }
  K2.pexels = px;
  function pick(c, k) { var a = c.pxs || [c.px]; return a[k % a.length]; }
  function photoAt(o, c, k, x, y, w, h) { o.push(IMG(px(pick(c, k), w, h), x, y, w, h)); }
  // A fade from one darkness to another, top to bottom (or left to right).
  function fade(o, x, y, w, h, a0, a1, across, color) {
    var col = color || '0,0,0', g = lin(w, h, ['rgba(' + col + ',' + a0 + ')', 'rgba(' + col + ',' + a1 + ')'], true);
    if (across) g.coords = { x1: 0, y1: 0, x2: w, y2: 0 };
    o.push(R({ left: x, top: y, width: w, height: h, fill: g, name: 'Shade' }));
  }
  function acc(p) {
    var list = [p.accent, p.accent2, '#ffc93c'];
    for (var i = 0; i < list.length; i++) { var l = lum(list[i] || '#000'); if (l > 0.32 && l < 0.93) return list[i]; }
    return '#ffc93c';
  }
  function upper(f) { return !!(f.cond || /Archivo Black|Kanit|Bungee|Anton|League Spartan|Montserrat|Rubik|Sora|Poppins|Outfit/.test(f.h)); }
  function UPf(f) { return Object.assign({}, f, { wk: f.wk ? f.wk * 1.08 : f.cond ? 0.5 : 0.7 }); }
  function SH(u, a) { return { color: 'rgba(0,0,0,' + (a || 0.45) + ')', blur: 30 * u, offsetX: 0, offsetY: 6 * u }; }
  function rgbStr(c) { var v = lum(c); var m = String(c).match(/^#(..)(..)(..)$/); return m ? parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) : (v > 0.5 ? '255,255,255' : '0,0,0'); }

  /* A stack of text parts (kicker, title, sub, date chip and place, button) that fits a height. */
  function stack(c, f, u, w, a, opt) {
    var al = opt.align || 'left', ink = opt.ink || '#ffffff', gap = (opt.gap || 24) * u, parts = [];
    var chipFill = opt.chip || a, kick = opt.kickInk || a;
    if (c.kicker && opt.kicker !== false) parts.push({ key: 'kicker', h: 38 * u, d: function (o, x, y) {
      o.push(T(c.kicker.toUpperCase(), { left: x, top: y, width: w, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(30 * u, fit(c.kicker.toUpperCase(), w, 30 * u, null, 1)), fill: kick, charSpacing: 280, textAlign: al, shadow: opt.shadow === false ? null : SH(u, 0.3) }));
    } });
    var up = upper(f), title = up ? String(c.title || '').toUpperCase() : String(c.title || ''), ff = up ? UPf(f) : f;
    var ts = fitBox(title, w, opt.titleH, opt.titleMax || 170 * u, ff, opt.titleLines || 3), th = textH(title, ts, w, ff, headLH(f));
    parts.push({ key: 'title', h: th, d: function (o, x, y) {
      var t = T(title, { left: x, top: y, width: w, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: ink, lineHeight: headLH(f), textAlign: al, shadow: opt.shadow === false ? null : SH(u) });
      t.pbFitLines = Math.max(1, Math.round(th / (ts * headLH(f)))); o.push(t);
    } });
    if (c.sub && opt.sub !== false) {
      var ss = Math.min(34 * u, fit(c.sub, w, 34 * u, null, 2)), sh = textH(c.sub, ss, w, null, 1.25);
      parts.push({ key: 'sub', h: sh, d: function (o, x, y) {
        o.push(T(c.sub, { left: x, top: y, width: w, fontFamily: f.b, fontSize: ss, fill: ink, opacity: 0.92, lineHeight: 1.25, textAlign: al, shadow: opt.shadow === false ? null : SH(u, 0.3) }));
      } });
    }
    if ((c.num || c.foot) && opt.info !== false) {
      var chipH = 62 * u, cs = 32 * u, cw = c.num ? Math.min(w, c.num.length * cs * 0.68 + 48 * u) : 0, side = al === 'left' && c.num && c.foot && w - cw > 220 * u;
      var ih = c.num && c.foot && !side ? chipH + 50 * u : c.num ? chipH : 40 * u;
      parts.push({ key: 'info', h: ih, d: function (o, x, y) {
        if (c.num) {
          var cx = al === 'center' ? x + (w - cw) / 2 : al === 'right' ? x + w - cw : x, fs = Math.min(cs, fit(c.num, cw - 30 * u, cs, null, 1));
          o.push(R({ left: cx, top: y, width: cw, height: chipH, rx: 8 * u, ry: 8 * u, fill: chipFill }));
          o.push(T(c.num, { left: cx, top: y + (chipH - fs * 1.16) / 2, width: cw, fontFamily: f.b, fontWeight: 'bold', fontSize: fs, fill: on(chipFill), textAlign: 'center', charSpacing: 80 }));
        }
        if (c.foot) {
          var fx = side ? x + cw + 26 * u : x, fw = side ? w - cw - 26 * u : w, fy = side ? y + (chipH - 30 * u * 1.16) / 2 : c.num ? y + chipH + 14 * u : y;
          var fz = Math.min(30 * u, fit(c.foot, fw, 30 * u, null, 1));
          if (side) fy = y + (chipH - fz * 1.16) / 2;
          o.push(T(c.foot, { left: fx, top: fy, width: fw, fontFamily: f.b, fontWeight: 'bold', fontSize: fz, fill: ink, textAlign: side ? 'left' : al, shadow: opt.shadow === false ? null : SH(u, 0.3) }));
        }
      } });
    }
    if (c.cta && opt.cta !== false) {
      var bw = Math.min(w, K2.btnW(c.cta, u)), bh = 82 * u;
      parts.push({ key: 'cta', h: bh, d: function (o, x, y) {
        var bx = al === 'center' ? x + (w - bw) / 2 : al === 'right' ? x + w - bw : x;
        K2.button(o, c.cta, bx, y, bw, bh, opt.btn || a, f, u, opt.btnInk ? { ink: opt.btnInk } : null);
      } });
    }
    function total() { var s = 0; parts.forEach(function (q) { s += q.h; }); return s + gap * Math.max(0, parts.length - 1); }
    ['sub', 'cta', 'kicker', 'info'].forEach(function (k) {
      if (total() > opt.maxH) parts = parts.filter(function (q) { return q.key !== k; });
    });
    return { h: total(), draw: function (o, x, y) { parts.forEach(function (q) { q.d(o, x, y); y += q.h + gap; }); } };
  }

  // 1. Full-bleed photo, fade at the bottom, big headline stacked bottom left.
  L.phHero = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), pad = Math.min(W, H) * 0.075;
    photoAt(o, c, 0, 0, 0, W, H);
    if (land) { fade(o, 0, 0, W * 0.8, H, 0.9, 0, true); }
    else { fade(o, 0, H * 0.28, W, H * 0.72, 0, 0.92); fade(o, 0, 0, W, H * 0.2, 0.45, 0); }
    var tw = land ? W * 0.5 : W - 2 * pad, maxH = land ? H - 2 * pad : H * 0.6;
    var s = stack(c, f, u, tw, a, { titleH: maxH * 0.5, maxH: maxH, titleMax: (land ? 130 : 180) * u });
    s.draw(o, pad, land ? (H - s.h) / 2 : H - pad * 1.2 - s.h);
    o.push(R({ left: pad, top: pad, width: 90 * u, height: 10 * u, fill: a }));
    return { background: '#14161c', objects: o };
  };

  // 2. Spotlight: dark photo, thin frame, everything centred.
  L.phSpot = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), m = Math.min(W, H), ins = m * 0.045;
    photoAt(o, c, 1, 0, 0, W, H);
    o.push(R({ left: 0, top: 0, width: W, height: H, fill: 'rgba(0,0,0,0.38)', name: 'Shade' }));
    fade(o, 0, H * 0.45, W, H * 0.55, 0, 0.75);
    o.push(R({ left: ins, top: ins, width: W - 2 * ins, height: H - 2 * ins, fill: '', stroke: 'rgba(255,255,255,0.7)', strokeWidth: 3 * u, name: 'Frame' }));
    var tw = land ? W * 0.66 : W * 0.8, maxH = H - 4 * ins - 40 * u;
    var s = stack(c, f, u, tw, a, { align: 'center', titleH: maxH * 0.46, maxH: maxH, titleMax: (land ? 140 : 170) * u });
    s.draw(o, (W - tw) / 2, land ? (H - s.h) / 2 : Math.max(2 * ins, H * 0.56 - s.h / 2));
    return { background: '#101114', objects: o };
  };

  // A shield with initials, for match cards.
  function shield(o, cx, cy, s, fill, ink, name, f) {
    o.push(POLY([{ x: cx - s, y: cy - s * 1.1 }, { x: cx + s, y: cy - s * 1.1 }, { x: cx + s, y: cy + s * 0.25 }, { x: cx, y: cy + s * 1.2 }, { x: cx - s, y: cy + s * 0.25 }],
      { fill: fill, stroke: ink, strokeWidth: s * 0.07, shadow: { color: 'rgba(0,0,0,0.35)', blur: s * 0.3, offsetX: 0, offsetY: s * 0.08 } }));
    var ini = name.split(/\s+/).map(function (x) { return x.charAt(0); }).join('').slice(0, 2).toUpperCase();
    o.push(T(ini, { left: cx - s, top: cy - s * 0.6, width: 2 * s, fontFamily: f.h, fontWeight: f.hw, fontSize: s * 0.85, fill: on(fill), textAlign: 'center', lineHeight: 1 }));
  }

  // 3. Matchday: photo above, a slanted color slab below; two crests for a fixture.
  L.phMatch = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), ink = on(a), dark = '#111318', pad = Math.min(W, H) * 0.07;
    photoAt(o, c, 2, 0, 0, W, land ? H : H * 0.66);
    var vs = c.vs && c.items && c.items.length > 1;
    if (land) {
      fade(o, 0, 0, W, H, 0, 0.25);
      o.push(POLY([{ x: W * 0.44, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: W * 0.36, y: H }], { fill: dark }));
      o.push(POLY([{ x: W * 0.47, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: W * 0.39, y: H }], { fill: a }));
      var x0 = W * 0.5, tw = W - x0 - pad, y = pad;
      if (vs) {
        var s0 = H * 0.11, cy = pad + s0 * 1.2, A = c.items[0].split('|')[0], B = c.items[1].split('|')[0];
        shield(o, x0 + s0, cy, s0, '#ffffff', dark, A, f); shield(o, x0 + tw - s0, cy, s0, dark, '#ffffff', B, f);
        o.push(T('VS', { left: x0, top: cy - s0 * 0.4, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: s0 * 0.75, fill: ink, textAlign: 'center' }));
        y = cy + s0 * 1.5;
      }
      var s = stack(c, f, u, tw, a, { ink: ink, kickInk: ink, chip: dark, btn: dark, shadow: false, titleH: (H - y - pad) * 0.5, maxH: H - y - pad, titleMax: 110 * u, gap: 18 });
      s.draw(o, x0, y + (H - y - pad - s.h) / 2);
    } else {
      var top = H * 0.56;
      o.push(POLY([{ x: 0, y: top + H * 0.02 }, { x: W, y: top - H * 0.05 }, { x: W, y: H }, { x: 0, y: H }], { fill: dark }));
      o.push(POLY([{ x: 0, y: top + H * 0.045 }, { x: W, y: top - H * 0.025 }, { x: W, y: H }, { x: 0, y: H }], { fill: a }));
      var yy = top + H * 0.06;
      if (vs) {
        var s1 = W * 0.11, cy1 = top - s1 * 0.5, A1 = c.items[0].split('|')[0], B1 = c.items[1].split('|')[0];
        shield(o, W * 0.27, cy1, s1, '#ffffff', dark, A1, f); shield(o, W * 0.73, cy1, s1, dark, '#ffffff', B1, f);
        o.push(C({ left: W / 2 - s1 * 0.5, top: cy1 - s1 * 0.5, radius: s1 * 0.5, fill: dark, stroke: a, strokeWidth: 4 * u }));
        o.push(T('VS', { left: W / 2 - s1 * 0.5, top: cy1 - s1 * 0.22, width: s1, fontFamily: f.h, fontWeight: f.hw, fontSize: s1 * 0.4, fill: '#ffffff', textAlign: 'center', lineHeight: 1 }));
        var nm = A1.toUpperCase() + '  vs  ' + B1.toUpperCase(), nw = W - 2 * pad;
        yy = cy1 + s1 * 1.35 + 10 * u;
        o.push(T(nm, { left: pad, top: yy, width: nw, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(30 * u, fit(nm, nw, 30 * u, null, 1)), fill: ink, textAlign: 'center', charSpacing: 60 }));
        yy += 54 * u;
      }
      var tw2 = W - 2 * pad, mh = H - yy - pad;
      var s2 = stack(c, f, u, tw2, a, { align: 'center', ink: ink, kickInk: ink, chip: dark, btn: dark, shadow: false, titleH: mh * 0.45, maxH: mh, titleMax: 150 * u, gap: 20 });
      s2.draw(o, pad, yy + Math.max(0, (mh - s2.h) / 2));
    }
    return { background: dark, objects: o };
  };

  // 4. Line-up: a list of rows over a darkened photo (items, or the details of the event).
  L.phList = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), pad = Math.min(W, H) * 0.075;
    photoAt(o, c, 3, 0, 0, W, H);
    if (land) fade(o, 0, 0, W * 0.75, H, 0.9, 0.25, true);
    else { o.push(R({ left: 0, top: 0, width: W, height: H, fill: 'rgba(0,0,0,0.45)', name: 'Shade' })); fade(o, 0, H * 0.5, W, H * 0.5, 0, 0.6); }
    var rows;
    if (c.items && !c.vs) rows = c.items.map(function (s) { var q = s.split('|'); return [q[0], q[1] || '']; });
    else {
      rows = [];
      if (c.vs && c.items) rows.push([c.items[0].split('|')[0], 'Home'], [c.items[1].split('|')[0], 'Away']);
      if (c.num) rows.push([c.num, '']);
      if (c.foot) rows.push([c.foot, '']);
      if (c.sub && rows.length < 4) rows.push([c.sub, '']);
    }
    rows = rows.slice(0, 6);
    var tw = land ? W * 0.5 : W - 2 * pad, y = pad;
    var hc = { kicker: c.kicker, title: c.title };
    var RH = (land ? 92 : K2.isTall(W, H) ? 132 : 104) * u, listH = rows.length * RH, s = stack(hc, f, u, tw, a, { titleH: Math.max(H * 0.14, (H - 2 * pad - listH) * 0.7), maxH: H - 2 * pad - listH - 40 * u, titleMax: (land ? 110 : 150) * u, titleLines: 2 });
    s.draw(o, pad, y); y += s.h + 34 * u;
    var rh = Math.min(RH, (H - pad - y) / Math.max(1, rows.length));
    rows.forEach(function (r, i) {
      var ry = y + i * rh, ns = rh * 0.42, lab = String(r[0]).toUpperCase();
      o.push(T(('0' + (i + 1)).slice(-2), { left: pad, top: ry + (rh - ns * 1.1) / 2 - 4 * u, width: ns * 1.6, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: a }));
      var lx = pad + ns * 1.7, lw = tw - ns * 1.7, lk = r[1] ? 0.64 : 1, ls = Math.min(rh * 0.3, fit(lab, lw * lk - 4 * u, rh * 0.3, null, 1));
      o.push(T(lab, { left: lx, top: ry + (rh - ls * 1.16) / 2 - 4 * u, width: lw * lk, fontFamily: f.b, fontWeight: 'bold', fontSize: ls, fill: '#ffffff', charSpacing: 60 }));
      if (r[1]) { var ds = Math.min(rh * 0.24, fit(r[1], lw * 0.36, rh * 0.24, null, 1)); o.push(T(r[1], { left: lx + lw * 0.64, top: ry + (rh - ds * 1.16) / 2 - 4 * u, width: lw * 0.36, fontFamily: f.b, fontSize: ds, fill: '#ffffff', opacity: 0.75, textAlign: 'right' })); }
      o.push(R({ left: pad, top: ry + rh - 2 * u, width: tw, height: 2 * u, fill: 'rgba(255,255,255,0.28)' }));
    });
    return { background: '#121318', objects: o };
  };

  // 5. Split: photo on one part, a slanted dark panel with the words on the other.
  L.phSplit = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), panel = lum(p.bg) < 0.3 ? p.bg : '#15171d', ink = on(panel), pad = Math.min(W, H) * 0.075;
    if (land) {
      photoAt(o, c, 4, W * 0.4, 0, W * 0.6, H);
      o.push(POLY([{ x: 0, y: 0 }, { x: W * 0.52, y: 0 }, { x: W * 0.44, y: H }, { x: 0, y: H }], { fill: panel }));
      o.push(POLY([{ x: W * 0.52, y: 0 }, { x: W * 0.535, y: 0 }, { x: W * 0.455, y: H }, { x: W * 0.44, y: H }], { fill: a }));
      var tw = W * 0.38, s = stack(c, f, u, tw, a, { ink: ink, shadow: false, titleH: (H - 2 * pad) * 0.5, maxH: H - 2 * pad, titleMax: 120 * u });
      s.draw(o, pad, (H - s.h) / 2);
    } else {
      var ph = H * 0.55;
      photoAt(o, c, 4, 0, 0, W, ph + H * 0.06);
      o.push(POLY([{ x: 0, y: ph + H * 0.06 }, { x: W, y: ph - H * 0.02 }, { x: W, y: H }, { x: 0, y: H }], { fill: panel }));
      o.push(POLY([{ x: 0, y: ph + H * 0.06 }, { x: W, y: ph - H * 0.02 }, { x: W, y: ph - H * 0.02 + 12 * u }, { x: 0, y: ph + H * 0.06 + 12 * u }], { fill: a }));
      var top = ph + H * 0.08, tw2 = W - 2 * pad, mh = H - top - pad;
      var s2 = stack(c, f, u, tw2, a, { ink: ink, shadow: false, titleH: mh * 0.45, maxH: mh, titleMax: 150 * u, gap: 20 });
      s2.draw(o, pad, top + Math.max(0, (mh - s2.h) / 2));
    }
    return { background: panel, objects: o };
  };

  // 6. Color wash: the photo tinted with the palette, a huge outlined number, words at the bottom.
  L.phWash = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), dk = lum(p.bg) < 0.3, tint = dk ? p.bg : a, pad = Math.min(W, H) * 0.075;
    photoAt(o, c, 5, 0, 0, W, H);
    o.push(R({ left: 0, top: 0, width: W, height: H, fill: alpha(tint, 0.5), name: 'Tint' }));
    fade(o, 0, H * 0.35, W, H * 0.65, 0, 0.8);
    var hi = dk ? a : '#ffffff';
    if (c.num) {
      var nw = land ? W * 0.42 : W - 2 * pad, ns = fit(c.num, nw, (land ? 220 : 260) * u, Object.assign({}, f, { wk: 0.62 }), 1);
      o.push(T(c.num, { left: land ? W - pad - nw : pad, top: pad * 0.8, width: nw, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: '', stroke: hi, strokeWidth: Math.max(2, 4 * u), textAlign: land ? 'right' : 'center', lineHeight: 1 }));
    }
    var cc = Object.assign({}, c, { num: null });
    var tw = land ? W * 0.55 : W - 2 * pad, maxH = land ? H * 0.62 : H * 0.55;
    var s = stack(cc, f, u, tw, hi, { align: land ? 'left' : 'center', titleH: maxH * 0.5, maxH: maxH, titleMax: (land ? 130 : 170) * u, btn: hi });
    s.draw(o, pad, H - pad - s.h);
    return { background: '#121318', objects: o };
  };

  // 7. Framed print: the photo in a white frame on a plain page, the words under it.
  L.phFrame = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), pad = Math.min(W, H) * 0.07, bg = p.bg, ink = p.ink, a = acc(p);
    if (Math.abs(lum(a) - lum(bg)) < 0.3) a = ink;
    var b = 16 * u, px0, py0, pw, phh;
    if (land) { px0 = pad; py0 = pad; pw = W * 0.46; phh = H - 2 * pad; }
    else { px0 = pad; py0 = pad; pw = W - 2 * pad; phh = H * (H > W * 1.4 ? 0.52 : 0.5); }
    o.push(R({ left: px0 - b, top: py0 - b, width: pw + 2 * b, height: phh + 2 * b, fill: '#ffffff', shadow: { color: 'rgba(0,0,0,0.22)', blur: 40 * u, offsetX: 0, offsetY: 14 * u } }));
    photoAt(o, c, 6, px0, py0, pw, phh);
    if (land) {
      var tx = px0 + pw + W * 0.06, tw = W - tx - pad;
      var s = stack(c, f, u, tw, a, { ink: ink, kickInk: a, chip: a, btn: a, shadow: false, titleH: (H - 2 * pad) * 0.5, maxH: H - 2 * pad, titleMax: 120 * u });
      s.draw(o, tx, (H - s.h) / 2);
    } else {
      var top = py0 + phh + b + 44 * u, mh = H - top - pad * 0.8;
      var s2 = stack(c, f, u, pw, a, { align: 'center', ink: ink, kickInk: a, chip: a, btn: a, shadow: false, titleH: mh * 0.5, maxH: mh, titleMax: 140 * u, gap: 20 });
      s2.draw(o, px0, top + Math.max(0, (mh - s2.h) / 2));
    }
    return { background: lin(W, H, [bg, p.bg2 || bg], true), objects: o };
  };

  // 8. Headline on top, a solid bar of details along the bottom.
  L.phBar = function (W, H, p, f, c) {
    var u = U(W, H), o = [], land = isLand(W, H), a = acc(p), pad = Math.min(W, H) * 0.075, barH = (land ? 120 : 150) * u;
    photoAt(o, c, 7, 0, 0, W, H);
    fade(o, 0, 0, W, H * 0.62, 0.85, 0);
    fade(o, 0, H * 0.7, W, H * 0.3 - barH, 0, 0.5);
    var tw = W - 2 * pad, maxH = H * 0.56 - pad;
    var s = stack(Object.assign({}, c, { num: null, foot: null, cta: null }), f, u, tw, a, { align: 'center', titleH: maxH * 0.62, maxH: maxH, titleMax: (land ? 130 : 190) * u });
    s.draw(o, pad, pad * 1.1);
    o.push(R({ left: 0, top: H - barH, width: W, height: barH, fill: a }));
    var ink = on(a), cells = [c.num, c.foot, c.cta].filter(Boolean);
    if (!cells.length) cells = [c.kicker || ''];
    var cw = W / cells.length;
    cells.forEach(function (t, i) {
      var big = i === 0 && c.num, fs = Math.min(big ? 52 * u : 30 * u, fit(String(t).toUpperCase(), cw - 40 * u, big ? 52 * u : 30 * u, big ? f : null, 1));
      o.push(T(String(t).toUpperCase(), { left: i * cw + 20 * u, top: H - barH + (barH - fs * 1.16) / 2, width: cw - 40 * u, fontFamily: big ? f.h : f.b, fontWeight: big ? f.hw : 'bold', fontSize: fs, fill: ink, textAlign: 'center', charSpacing: big ? 40 : 120 }));
      if (i) o.push(R({ left: i * cw - 1.5 * u, top: H - barH + barH * 0.25, width: 3 * u, height: barH * 0.5, fill: alpha(ink, 0.35) }));
    });
    return { background: '#121318', objects: o };
  };

  var PHOTO_LAYOUTS = ['phHero', 'phSpot', 'phMatch', 'phList', 'phSplit', 'phWash', 'phFrame', 'phBar'];
  K2.photoLayouts = PHOTO_LAYOUTS;

  /* Topics: search words, the Pexels photo ids to use, and pieces of copy (kicker|title|sub|cta|num|foot|items). */
  var SPORTY = { pals: ['electric', 'neon', 'cobalt', 'marigold', 'fiesta', 'emerald', 'crimson', 'teal', 'midnight', 'tomato', 'sunset', 'lemon'],
    fonts: ['punchy', 'bold', 'oswald', 'bangers', 'kanit', 'poster', 'spartan'] };
  var FESTIVE = { pals: ['marigold', 'plum', 'rosegold', 'navygold', 'dusk', 'emerald', 'fiesta', 'crimson', 'midnight', 'espresso'],
    fonts: ['fat', 'bodoni', 'prata', 'dancing', 'parisienne', 'magazine', 'lobster', 'fraunces', 'elegant'] };
  var PARTY = { pals: ['electric', 'candy', 'dusk', 'neon', 'fiesta', 'cobalt', 'plum', 'midnight', 'bubblegum'],
    fonts: ['poster', 'spartan', 'bungee', 'modern', 'sora', 'kanit', 'punchy', 'pacifico', 'rubik'] };
  var CALM = { pals: ['espresso', 'clay', 'sand', 'olive', 'terracotta', 'navygold', 'midnight', 'sage', 'citrus', 'peach'],
    fonts: ['fat', 'magazine', 'lora', 'zilla', 'fraunces', 'prata', 'clean', 'sora', 'raleway'] };
  var PRO = { pals: ['midnight', 'navygold', 'cobalt', 'carbon', 'teal', 'emerald', 'denim', 'ice'],
    fonts: ['corporate', 'clean', 'sora', 'raleway', 'spartan', 'modern', 'tech'] };

  var TOPICS = [
    { theme: 'sports', style: SPORTY, tags: 'football soccer futbol footy matchday match day stadium goal striker kick pitch fixture lineup line up starting xi eleven squad team sheet photo real',
      px: [1657324, 1657322, 32545253, 12537018, 15362139, 26694125, 36227922, 33210166, 35898730, 34201726, 39222204, 34649310, 39757695, 39470745, 30651230, 37578663, 8994432, 40046943, 27915835, 34912371, 38928311, 38275739, 35571112, 31544363, 27428147, 19436350, 32285163, 9405210, 26891569, 38259022, 39815030, 38881867, 32204877, 38259007, 38740302], lines: [
      'Matchday|Derby Night|The biggest game of the season kicks off under the lights|Get tickets|SAT 7:45 PM|Northgate Stadium|North City FC vs Harbour Athletic',
      'Starting eleven|Our Line Up for Sunday|The squad picked to bring the points home|Follow live||Riverside Park|Keeper/Diaz;Defence/Okafor, Lund, Mei, Varga;Midfield/Rossi, Kato, Bello;Attack/Silva, Ahmed, Novak',
      'Football match|Game On|Two teams, ninety minutes, one result|Buy seats|7:00 PM|City Ground',
      'Full time|Champions!|A late winner seals the league title|Watch highlights|2 - 1|League Final|Blue Lions vs Red Falcons',
      'Kick off|Under the Lights|Friday night football is back for the new season|Book your seat|FRI 8 PM|Eastside Arena',
      'Trials|Join the First Team|Open trials for players aged 16 and over|Register now|AUG 3|Training Ground, 10 AM',
      'Watch party|Final on the Big Screen|Food, drinks and every goal in full HD|Reserve a table|SUN 6 PM|The Corner Bar',
      'Fan zone|We Sing as One|Bring your scarf and your loudest voice|Join the fans|HOME GAME|South Stand'
    ] },
    { theme: 'sports', style: SPORTY, tags: 'cricket bat ball wicket t20 odi test innings bowler batsman stadium match playing xi lineup squad photo real',
      px: [36741131, 36741130, 36230651, 31852382, 36950379, 2799556, 29949985, 31739439, 31131696, 21415109, 31723741, 30678437, 30401064, 40161692, 28758998, 9559761, 35887606, 3602833, 37169819, 30671896, 4747325, 30497263, 34273724, 29463867, 37043030, 15862398], lines: [
      'T20 night|Clash Under Lights|Twenty overs, one trophy, a full house|Get tickets|SAT 7 PM|City Cricket Ground|Royal Strikers vs Desert Kings',
      'Playing eleven|Our Squad for the Final|Picked to bat deep and bowl tight|Follow live||Green Park|Openers/Rao, Khan;Middle order/Iyer, Das, Pillai;All rounders/Shah, Ruiz;Bowlers/Malik, Joshi, Sen, Bose',
      'Cricket league|Season Opener|The first ball of the new season|Book seats|APR 2|Oval Ground',
      'Century|What an Innings!|A brilliant hundred led the chase|Watch highlights|112*|Match 14',
      'Nets open|Bat Like a Pro|Evening coaching for juniors and adults|Enroll now|AGES 8+|Club Nets, 5 PM',
      'Gully cricket|Street Cup Weekend|Tennis ball, eight teams, big fun|Register a team|8 TEAMS|Every Sunday morning'
    ] },
    { theme: 'sports', style: SPORTY, tags: 'basketball hoops court dunk three pointer slam streetball photo real',
      px: [34688570, 37080042, 31297927, 27857312, 36722090, 34170431, 13707176, 34345752, 965622, 30637224, 32600343, 33219229, 30049751, 6076409, 15754795, 11931734, 13373831], lines: [
      'Game night|Hoops Night|Home opener, doors open at 6 PM|Get tickets|FRI 7 PM|Downtown Arena|City Comets vs Bay Breakers',
      '3 on 3|Streetball Showdown|Knockout games on the outdoor courts|Register a team|3 V 3|Lakeside Courts',
      'Skills camp|Own the Court|Dribble, pass and shoot with our coaches|Sign up|5 DAYS|School Gym|',
      'Buzzer beater|Into the Playoffs|A last second three wins it|Watch the clip|88 - 86|Semi Final',
      'Tryouts|Make the Team|Show us your game this summer|Register now|AUG 12|Main Court',
      'Practice plan|Daily Hoop Drills|Ten minutes a day, real progress|Save this||Your driveway|Handles/Crossovers and spins;Shooting/Form shots close in;Footwork/Pivots and jab steps;Defense/Slides and stance'
    ] },
    { theme: 'sports', style: SPORTY, tags: 'tennis racket racquet court serve ace open padel pickleball photo real',
      px: [35214667, 38083825, 8224677, 21855870, 23379621, 3207474, 8224638, 31589110, 35214661, 7752990, 32968890, 10612276, 18016944, 35214665, 2996254], lines: [
      'Club open|Summer Tennis Open|Singles and doubles on clay courts|Enter now|JUL 6|Hillside Tennis Club',
      'Lessons|Learn to Serve|Small groups for beginners, rackets provided|Book a lesson|6 WEEKS|Tuesday evenings',
      'Final|Championship Sunday|Two rivals, one last set|Watch live|SUN 3 PM|Centre Court|Ava Moreno vs Lena Park',
      'Court booking|Play Any Day|Floodlit courts open until 10 PM|Book a court|$12 / HR|Riverside Courts',
      'Junior academy|Serve, Rally, Win|Coaching for ages 6 to 16|Join the academy|AGES 6+|All year round'
    ] },
    { theme: 'sports', style: SPORTY, tags: 'badminton shuttle shuttlecock racket smash rally court doubles photo real',
      px: [12887109, 2202685, 19902436, 8795115, 6878017, 8007497, 26238648, 12887199, 8007094, 8007494, 26238656, 31791127, 8007499, 8007500, 11053297, 12886738, 8007165], lines: [
      'Open tournament|Badminton Championship|Singles and doubles for every age|Enter now|MAY 18|Indoor Sports Arena',
      'Club night|Smash Thursdays|Friendly games and coaching for all levels|Book a court|7 PM|Community Hall',
      'Doubles final|Battle at the Net|Two pairs, one title, a packed hall|Watch live|FINAL|Court 1|Team Falcon vs Team Comet',
      'Summer camp|Shuttle Stars Camp|Fun drills and games for ages 7 to 14|Enroll today|AGES 7+|June to July',
      'Weekend play|Rally With Friends|Courts, rackets and shuttles ready to go|Book now|SAT & SUN|Park Courts'
    ] },
    { theme: 'sports', style: SPORTY, tags: 'running run marathon half marathon 5k 10k race runner jog fun run photo real',
      px: [41346950, 10168171, 29840338, 10313668, 10226364, 29840332, 41004470, 2526889, 2526884, 40516913, 10313865, 35388268, 18521752], lines: [
      'Race day|City Marathon|42 km through the heart of the city|Register now|42 KM|Start at Central Square',
      'Fun run|Run for a Cause|A 5K for every pace, all money to charity|Sign up|5K|Lakeside Park, 7 AM',
      'Run club|Sunrise Runners|Easy group runs every Saturday|Join free|SAT 6:30 AM|Meet at the clock tower',
      'Finish line|You Did It!|Every runner, every step, every medal|See results|10K|Race Results',
      'Training plan|Your First Half Marathon|Twelve weeks from start line to finish|Get the plan|21 KM||Weeks 1 to 4/Easy base miles;Weeks 5 to 8/Long runs grow;Weeks 9 to 11/Tempo and pace;Week 12/Rest and race'
    ] },
    { theme: 'fitness', style: SPORTY, tags: 'gym fitness workout training weights strength crossfit bodybuilding exercise fit photo real',
      px: [4716814, 32610333, 6628962, 9545914, 32695898, 29259727, 6389506, 3888405, 15442382, 3916766, 12250460, 31783554, 40006615, 16996376, 35567437, 20418621], lines: [
      'New gym|Stronger Starts Here|Open 24 hours with expert coaches|Join today|1ST MONTH FREE|Iron House Gym',
      'Challenge|30 Day Strength Challenge|Train with us and track every lift|Sign up|30 DAYS|Starts Monday',
      'Personal training|Your Coach, Your Goals|One to one plans built around you|Book a session|$40|Central Studio',
      'Workout|Full Body Burn|A quick session you can do today|Save this||45 MIN|Warm up/5 min mobility;Squats/4 sets of 10;Push ups/4 sets of 12;Rows/4 sets of 10;Plank/3 x 1 min',
      'Grand opening|No Excuses|A brand new gym is open in your area|Visit us|NOW OPEN|12 Park Road'
    ] },
    { theme: 'festival', style: FESTIVE, tags: 'diwali deepavali festival of lights diya diyas lamps rangoli lakshmi puja indian festival photo real',
      px: [8819837, 34473414, 8887374, 8887164, 8887279, 34641279, 8887173, 8887381, 40990286, 8887203, 4078516, 8887378, 8887295, 40897753, 8818590, 29422092, 10144526, 26833726, 8819845, 8887174], lines: [
      'Festival of lights|Happy Diwali|May every lamp bring joy, peace and light to your home|Send wishes||With love from our family',
      'Diwali sale|Festive Offers|Gifts, sweets and lights at special prices|Shop now|UP TO 40% OFF|This week only',
      'Celebration|Diwali Night|Lamps, music, food and fireworks with friends|Join us|NOV 1|Community Hall, 7 PM',
      'Shubh Deepavali|Light Up Your Home|Wishing you a bright and happy new year|Share the light||From all of us',
      'Diwali checklist|Get Ready for Diwali|Everything to do before the big night|Save this||5 STEPS|Clean/Clear and decorate;Rangoli/Draw at the door;Diyas/Fill and place lamps;Sweets/Make or buy treats;Gifts/Wrap for family'
    ] },
    { theme: 'festival', style: PARTY, tags: 'holi festival of colours colors gulal rang colour party spring indian festival photo real',
      px: [3367460, 3093518, 20770027, 3373054, 11511275, 3367459, 11526024, 31115335, 3913942, 11059847, 24862765, 36420252, 31158643, 24862862, 31236830, 36425046, 6439201, 31048854, 57724], lines: [
      'Festival of colours|Happy Holi|Let every colour bring you joy and laughter|Share wishes||From our family to yours',
      'Holi party|Colour Splash|Music, dhol, colours and thandai all day|Get passes|MAR 14|Riverside Lawns, 10 AM',
      'Play safe|Bura Na Mano, Holi Hai|Use natural colours and keep the fun kind|Read tips||HOLI 2028',
      'Holi offer|Colour Your Cart|Festive deals on colours, sweets and outfits|Shop now|30% OFF|Two days only',
      'Celebrate together|Holi Bash|A day of colour, dance and good food|Join us|SAT|Open Grounds'
    ] },
    { theme: 'holiday', style: FESTIVE, tags: 'christmas xmas merry christmas santa tree ornaments holidays december winter photo real',
      px: [6117267, 41415386, 41415368, 752536, 14578367, 19375531, 3219800, 5976750, 6283621, 14586199, 6314061, 29760895, 35036735, 755223, 29646918], lines: [
      'Season\'s greetings|Merry Christmas|Wishing you warmth, joy and time with the ones you love|Send love||With love, the Parkers',
      'Christmas party|Jingle and Mingle|Music, mulled drinks and a visit from Santa|RSVP|DEC 20|The Old Barn, 7 PM',
      'Holiday sale|Christmas Deals|Gifts for everyone on your list|Shop now|UP TO 50% OFF|Ends Dec 24',
      'Christmas market|Winter Wonderland|Crafts, treats and lights every evening|Visit us|DEC 1 - 24|Town Square',
      'Holiday hours|We Are Closed for Christmas|Back to serve you on December 27|See hours|DEC 24 - 26|'
    ] },
    { theme: 'festival', style: FESTIVE, tags: 'eid eid mubarak eid al fitr eid al adha ramadan ramzan iftar lantern celebration photo real',
      px: [37115811, 12049039, 9127571, 9127748, 9127162, 14496378, 12049051, 9127762, 9127749, 12049030, 12049052], lines: [
      'Blessed wishes|Eid Mubarak|May this Eid bring peace, joy and blessings to your home|Send wishes||From our family to yours',
      'Iftar night|Community Iftar|Break the fast together, everyone is welcome|Join us|7:10 PM|Community Centre',
      'Eid sale|Festive Eid Offers|New outfits, gifts and sweets for the family|Shop now|25% OFF|This week',
      'Celebrate together|Eid Dinner|Good food, family and a night to remember|RSVP|EID NIGHT|Our home, 8 PM',
      'Ramadan|Ramadan Kareem|Wishing you a month of peace and reflection|Share||'
    ] },
    { theme: 'holiday', style: PARTY, tags: 'new year new years eve nye fireworks countdown celebration 2028 party midnight photo real',
      px: [1503520, 27051702, 949592, 266497, 27530262, 6942352, 36189529, 35499112, 6358546, 40172493, 30097155, 19720556, 5912423, 27068360, 29187614, 36715186, 15617810, 18511395, 27051728, 33253, 12745599], lines: [
      'Countdown|Happy New Year|Here is to new beginnings and bright moments|Share wishes|2028|',
      'New year\'s eve|Midnight Party|DJ, fireworks and a countdown to remember|Get tickets|DEC 31|Skyline Rooftop, 9 PM',
      'Fireworks|Light Up the Sky|A night of colour over the river|See the show|9:00 PM|Riverside Promenade',
      'Thank you|Cheers to a Great Year|Thank you for being part of our story|See our year||2027 in review',
      'Goals|New Year, New Goals|Write them down, then make them happen|Save this||2028|Health/Move every day;Learn/One new skill;Save/A little each week;People/More time together'
    ] },
    { theme: 'music', style: PARTY, tags: 'concert gig live music festival band stage crowd tour show photo real',
      px: [4218027, 1179581, 40623998, 14364670, 34622947, 3385614, 23879815, 33565513, 7081216, 34766169, 17146421, 33986569, 33274220, 37937566, 18241950, 26447525, 13230484, 41038234, 36675302, 196652], lines: [
      'Live in concert|Louder Than Ever|One night, one stage, the songs you love|Get tickets|SAT 8 PM|The Grand Arena',
      'Music festival|Summer Sound Fest|Three stages, thirty artists, one weekend|Buy passes|JUL 12 - 14|Meadow Park',
      'On tour|The Night Drive Tour|New album live in twelve cities|See dates|12 CITIES|Tickets on sale now',
      'Open mic|Your Stage Tonight|Sing, play or just enjoy the show|Sign up|THU 7 PM|The Corner Cafe',
      'Line up|Who Is Playing|Doors open at 5 PM, first act at 6|Get tickets||Main Stage|6 PM/The Lanterns;7 PM/Sea of Echoes;8:30 PM/Nova Bloom;10 PM/Headliner'
    ] },
    { theme: 'birthday', style: PARTY, tags: 'party night club nightclub dj dance clubbing friends weekend celebration photo real',
      px: [9005510, 7269208, 7803665, 5156589, 5191739, 6405799, 8448547, 7271400, 9806458, 5175593, 12445489, 5191742, 12752962, 7502614, 6405786, 7803661, 5191740, 6405768], lines: [
      'Saturday night|Dance All Night|Two DJs, neon lights and no early nights|Get on the list|SAT 10 PM|Club Neon',
      'You are invited|Party Time|Good music, good friends, good vibes|RSVP|FRI 9 PM|Rooftop Lounge',
      'Ladies night|Glow Party|Free entry before 11, glow sticks for all|Book a table|THU|The Loft',
      'Office party|Year End Celebration|Thank you team, tonight we celebrate|Join us|DEC 15|Main Hall, 7 PM',
      'Retro night|Back to the 90s|Dress up, sing along, dance all night|Get tickets|SAT|The Music Room'
    ] },
    { theme: 'birthday', style: PARTY, tags: 'birthday bday happy birthday cake candles party celebration invite photo real',
      px: [27176823, 8104171, 23495684, 7600383, 36211802, 36211766, 30665228, 23384637, 15419197, 19301032, 30464425, 36211789, 10032953, 11308365, 9628367, 38473400], lines: [
      'Celebrate|Happy Birthday!|Wishing you a year full of laughter and love|Send wishes||Have the best day',
      'You are invited|Birthday Party|Cake, games and lots of fun|RSVP|SAT 4 PM|Our Garden',
      'Turning 30|Thirty and Thriving|Come celebrate with us|RSVP|30|Rooftop Bar, 8 PM',
      'Birthday wishes|Make a Wish|May all your dreams come true this year|Share||Love you always',
      'Kids party|Let\'s Party!|Balloons, cake and a magic show|Join us|SUN 3 PM|Play Hall'
    ] },
    { theme: 'wedding', style: FESTIVE, tags: 'wedding marriage shaadi bride groom couple save the date invitation reception photo real',
      px: [6679832, 31049062, 6291011, 26965603, 13434437, 17529930, 17794569, 8815267, 29237413, 9197335, 18322549, 8815274, 15686008, 13024222, 19796665, 15641348, 20479992, 27675447], lines: [
      'Save the date|Anna & Rahul|Are getting married|Save the date|06 . 12 . 2028|Lakeview Gardens',
      'Together with their families|We Are Getting Married|Join us as we say I do|RSVP|JUNE 12|Rose Chapel, 4 PM',
      'Thank you|Just Married|Thank you for celebrating with us||THE GREENS|',
      'Reception|Dinner and Dancing|Celebrate the newlyweds with us|RSVP|7 PM|The Grand Hall',
      'Wedding plan|Our Big Day|The order of the day|Save this||JUNE 12|3 PM/Ceremony;4 PM/Photos;6 PM/Dinner;8 PM/First dance'
    ] },
    { theme: 'food', style: CALM, tags: 'food restaurant menu dinner lunch chef dish cuisine eat foodie cafe photo real',
      px: [7160695, 36701449, 24866519, 31771054, 40708540, 19964396, 12737797, 7166541, 11485207, 31970812, 2293528, 17321123, 38464140, 38572179, 28603409, 9001223, 34964940], lines: [
      'Now open|Taste the Difference|Fresh food made from scratch every day|Book a table|OPEN DAILY|12 Market Street',
      'Today\'s special|Chef\'s Choice|Ask your server for today\'s dish|Order now|$14|Lunch only',
      'Weekend brunch|Brunch Club|Bottomless coffee and the best pancakes in town|Reserve|SAT & SUN|10 AM to 2 PM',
      'Delivery|Hot Food at Your Door|Order online, delivered in 30 minutes|Order now|FREE DELIVERY|Over $25',
      'Menu|Tonight\'s Menu|Small plates made to share|See menu||DINNER|Starter/Crispy croquettes;Main/Spiced chicken;Side/Garden salad;Dessert/Ice cream waffle'
    ] },
    { theme: 'food', style: CALM, tags: 'coffee cafe coffee shop latte cappuccino espresso barista brew morning photo real',
      px: [27860686, 31711944, 40843841, 5373242, 13013307, 41345624, 997670, 4913342, 459489, 111159, 19252265, 8700714, 31139336, 1235706, 2226091], lines: [
      'Good morning|But First, Coffee|Freshly roasted beans, poured with love|Visit us|7 AM|The Bean House',
      'New in|Try Our Iced Latte|Smooth, cold and perfect for summer|Order now|$4|All stores',
      'Happy hour|Two Coffees, One Price|Bring a friend every afternoon|Visit us|2 FOR 1|3 PM to 5 PM',
      'Barista class|Learn Latte Art|A hands on class for coffee lovers|Book a seat|SAT 10 AM|Roastery',
      'Loyalty|Your Tenth Cup Is Free|Collect a stamp with every coffee|Get your card|10TH FREE|'
    ] },
    { theme: 'travel', style: CALM, tags: 'travel beach vacation holiday summer trip tour sea ocean island tropical getaway photo real',
      px: [38259971, 8531053, 36468248, 38787572, 13270762, 38678862, 4577018, 30363420, 37159676, 8658637, 20738492, 30519147, 39616041, 16461181, 35044730], lines: [
      'Summer escape|Find Your Beach|Sun, sand and slow days by the sea|Book now|7 NIGHTS|From $499',
      'Travel deal|Island Getaway|Flights and stay in one simple package|See deals|30% OFF|Limited seats',
      'Weekend trip|Salt in the Air|A short coastal break for two|Plan a trip|2 DAYS|',
      'Travel guide|Best Beaches This Year|Our picks for clear water and soft sand|Read the guide||5 PLACES|Coast/Quiet coves;Islands/Turquoise bays;Cliffs/Sunset views;Towns/Seaside cafes',
      'Hello summer|Out of Office|Back soon, with a tan|Share||See you soon'
    ] },
    { theme: 'business', style: PRO, tags: 'business corporate company office meeting team conference seminar webinar startup hiring photo real',
      px: [13802140, 5466280, 4175023, 7693721, 7693743, 8133993, 6592700, 9490632, 5466271, 5583974, 5833878, 7698836], lines: [
      'Business summit|Grow Together|Talks and workshops for founders and teams|Register now|MAR 22|Convention Centre',
      'We are hiring|Join Our Team|Roles in sales, design and engineering|Apply now|12 ROLES|Remote and in office',
      'Webinar|Smarter Finance for Small Business|A free one hour session with Q and A|Save your seat|THU 6 PM|Online',
      'Partnership|Better Together|We are proud to announce our new partner|Learn more||Press release',
      'Our services|How We Help|From first idea to full launch|Book a call||4 STEPS|Plan/Goals and roadmap;Build/Product and brand;Launch/Marketing push;Grow/Measure and improve'
    ] }
  ];

  var FORMATS = [
    ['story', 'Stories', 'social vertical reel story'], ['ig-portrait', 'Instagram posts', 'social instagram portrait'],
    ['ig-post', 'Instagram posts', 'social instagram square'], ['poster', 'Posters', 'print poster'],
    ['flyer', 'Flyers', 'print flyer'], ['fb-post', 'Facebook posts', 'social facebook landscape'],
    ['yt-thumb', 'YouTube thumbnails', 'video youtube thumbnail'], ['x-post', 'X posts', 'social twitter x landscape']
  ];
  FORMATS.forEach(function (fm, fi) {
    var copy = [], pals = [], fonts = [];
    TOPICS.forEach(function (tp, ti) {
      var n = tp.lines.length, take = Math.min(tp.lines.length > 6 ? 6 : 4, n), np = tp.px.length;
      tp.lines.forEach(function (s, j) {
        if ((j - fi % n + n) % n >= take) return;
        var a = s.split('|').map(function (x) { return x.trim(); });
        var c = { theme: tp.theme, tags: tp.tags, kicker: a[0], title: a[1], sub: a[2], cta: a[3], num: a[4], foot: a[5], style: tp.style };
        if (a[6] && / vs /i.test(a[6])) { c.items = a[6].split(/ vs /i); c.vs = true; }
        else if (a[6]) c.items = a[6].split(';').map(function (x) { return x.trim().replace(/\//g, '|'); });
        var start = (j * 7 + fi * 3) % np, step = np > 8 ? 1 + ((fi + j) % 3) : 1;
        c.pxs = []; for (var k = 0; k < 8; k++) c.pxs.push(tp.px[(start + k * step) % np]);
        Object.keys(c).forEach(function (k) { if (c[k] === '' || c[k] == null) delete c[k]; });
        copy.push(c);
      });
    });
    // One category per style, so each gets palettes and fonts that suit it.
    [SPORTY, FESTIVE, PARTY, CALM, PRO].forEach(function (st, si) {
      var cc = copy.filter(function (c) { return c.style === st; });
      if (!cc.length) return;
      cc.forEach(function (c) { delete c.style; });
      D.cats.push({ id: 'photo' + si + '-' + fm[0], catId: fm[0], name: fm[1], type: fm[0], tags: fm[2] + ' photo realistic real photo template', fillNum: false,
        layouts: PHOTO_LAYOUTS, copy: cc, pals: st.pals, fonts: st.fonts });
    });
  });
  D.photoKit = { layouts: PHOTO_LAYOUTS, styles: [SPORTY, FESTIVE, PARTY, CALM, PRO], formats: FORMATS };
})();
(function () {
  /* Photo templates for every other topic: each topic's own words over free Pexels photos (credits in PHOTO_CREDITS.md). */
  var D = window.PIX_TPL_DATA; if (!D || !D.photoKit || !D.topicLog) return;
  var PK = D.photoKit, ST = PK.styles; /* SPORTY, FESTIVE, PARTY, CALM, PRO */
  var PX = {"jungle forest":[12273085,16628652,12186850,34854628,14013575,2336788,13803167,8387277,35930887,36523817],"school schools":[33415745,29659894,37476309,8617765,8141591,8423020,5212703,8923036,27093999,8423431],"volleyball beach":[14953188,12169045,30155568,6180430,6180399,17969765,19760805,6180392,22636435,27965328],"baseball softball":[26890858,12783350,163390,5184706,11901412,11901406,26890866,5184676],"hockey field":[6469035,6468928,6468923,6847602,6468938,6468601,38553413,34383777,13978860,35280848],"rugby american":[13142768,40515607,39704273,39703728,8530366,23947874,35102692,39829513,41018255],"table tennis":[38446271,40213154,40213147,38446229,33844643,33063727,709134,29548834,187329,13793163],"swimming swim":[18092431,36018788,6011880,8688609,18353095,40719514,30191394,30191397,14761078],"cycling cycle":[4758574,26726124,32884236,20500968,5807683,38393026,22765381,5807751,21588830,13358009],"yoga meditation":[15641820,3822454,35630584,13173120,29490926,14133435,10112444,8939959,36715238,40213768],"boxing boxer":[31403621,8745178,27302386,6740342,5424583,6699106,5535931,6456308],"martial arts":[6005463,6005459,8042000,9651851,10655527,10655516,15937400,8038507,33396517],"golf golfer":[7758348,38893195,38893196,37825484,9207749,36818362,6573260,11789585,137523,15877103],"chess board":[5960157,6202994,7021075,30182768,13799330,4800923,7416846,957312,136351,9501388],"esports gaming":[7862493,19012057,7858742,9072216,28993069,28993061,28993064,33888375,30469973],"kabaddi raid":[5217416,5217422,10228030,10019595,10347115,10079143,33227831,33531982],"athletics track":[8533636,8533779,18502968,8454925,37718513,8533790,10516108,34985567,10023188],"skating roller":[36678661,34402745,30933662,16767210,8734242,8733442,36678658,4737507,40431257],"surfing surf":[37606687,4591899,5007332,4591948,8799442,15875334,30158537,4611990,36428080],"archery bow":[16561360,6669224,6669227,33658887,6540679,6655613,6540726,6540729,6669394],"tournament championship":[6532380,6565248,38249219,6345327,31825809,38155492,35018096,6250930,34922072,29037243],"coaching coach":[6767224,8941569,39423323,38761310,15018955,7847888,32101180,6767336,32688082],"ramadan ramzan":[30313020,7956579,37115811,37115828,30859026,8758367,30868033,9127571,16067094,7427845],"halloween spooky":[18676949,28870076,5859785,5859782,29209410,5859586,5859584,5859561,9147706],"thanksgiving autumn":[11436366,701762,28881582,29029217,29007988,6073197,5876728,28561927,30240710,6554663],"lunar new":[19121466,30125651,16133738,37272344,6747363,7364211,34443046,5982949,15168451,32432993],"navratri garba":[17264037,18983063,29492764,18983041,34783845,8819317,29403685,39636556],"onam pongal":[38783396,34065634,31154802,18289217,8566097,38783573,33639630,38783483,33744275],"makar sankranti":[31358776,36676545,40441765,37264428,37512022,37033097,36985951,36676524,40441768],"easter bunny":[20821490,4108646,16153977,23512305,31444855,36861029,6598528,11940316,31155558],"independence day":[11958963,30649312,33468572,30476773,13225044,30475948,8489798,4108429,4108497],"hanukkah chanukah":[4038237,6150917,4033480,712325,6184953,6115298,6114560,6115925,6184489,6115924],"raksha bandhan":[38036019,13180094,13182150,12992568,18231728,18231729,7686386,27892245,18231731],"ganesh chaturthi":[33643802,28206212,10702312,29761594,38296716,40476728,28304899,9506889,10703196],"winter holidays":[5469778,41471357,35467173,35020768,35212374,5725836,19678620,35096937,34919459],"summer holidays":[324574,36838581,8455817,14368911,37870954,18353021,8455963,9259588,1712854],"festival greetings":[36513643,36651887,31559552,35093628,39493986,3810885,8887296,36950762,15302990,634618],"christmas gift":[6102142,29463054,34932733,5469794,34944548,6087540,14669206,6334621,5469753],"graduation graduate":[8106623,7972742,7713518,8106665,7944181,7713343,8106627,38846536,9829305,38846535],"back to":[8500353,37098586,37580640,13198519,5445616,8499594,16613920,5124906],"hiring job":[5439379,5439152,7644081,5439455,5439368,4225927,7643739,36733328,4226120],"webinar online":[8512178,3783110,5486096,7807108,7681019,6414713,6193572,5956918],"podcast episode":[31213674,31236103,5399014,27869524,39023274,33923585,6892700,5399030],"bakery cake":[39353245,38959004,3341067,38456849,30510114,28826563,14774815,3082785,10513887],"salon hair":[8867400,3993320,23349912,20046793,7195805,6487888,35844833,10028673,3993308],"clinic doctor":[32115957,7578811,19963167,6749778,5214965,6749773,32115962,5214968,27666717,7446987],"charity donate":[6646926,6646918,6646916,7156162,6646952,6646941,36713461,7156163,36713467],"photography photographer":[39283772,13827131,10972243,2505377,3584932,35270215,14122231,17728531,16135635,7205938],"real estate":[20296321,18078684,6342356,11014232,16370153,1438832,40319252,33213827,3958954],"pets dog":[32106865,9428235,8434696,38325079,8434605,5264088,29932030,20329050,32679682,16395147],"workshop class":[39722525,40573912,9850083,36979662,5531634,9853459,7181107,17315935],"car sale":[8498039,5731332,26834313,33253286,17342616,28287484,3753039,2810267,31175534,4827666],"farmers market":[868110,12956002,2924427,27173521,12969053,12394062,1635330,9127141,27052301,2383315],"shop sale":[31266794,30294811,38171767,9659846,3294472,37713979,14534753,40987873,33701974,41322509],"garden gardening":[38658640,6231862,7656453,7156439,4920272,5218004,38673905,5622467,12143081,36812098],"announcement news":[8898861,17619961,5935755,20081477,12357435,12984940,8638302,27427564],"tips ideas":[9040482,15483356,7718656,7439131,15483499,5712576,12561284,7583440,346731],"art class":[19598121,5756952,15685987,5757076,5757080,6925325,39178048,34721291,39205323,36764907],"cooking class":[32809021,6287459,36874496,6294463,8629103,6910727,3785706,5446785,6294418,36904788],"building buildings":[17729218,33410957,3882638,3137050,31500951,3137038,3137047,39228741,31012625,15290455],"college colleges":[5537996,5537982,7972354,6147143,7972544,5538000,6684600,6146977,7972542],"city cities":[5058118,16827297,2246476,7282788,10302423,15829235,18893526,373912,5132764],"memories memory":[1989747,3617568,17951025,17950967,19040558,1596882,3617531,1581711,17881206,10759013],"happy happiness":[30682919,40688414,819844,6786671,15463925,19236771,22303853],"sad sadness":[6669802,8973200,4447119,5202552,3209136,8727461,9902137,8588905,33265481,8071309],"rain rainy":[25961352,12542146,37557215,13594133,10593524,12348815,19116705,15033902,11585797,15034052],"animals animal":[26727614,20053492,12792487,19289098,35652350,28614276,30070549,32932231,10863273,29795332],"birds bird":[34589996,14865936,30177995,5116569,6819011,18631735,30102895,41334137,33693481,36039219],"flowers flower":[40234150,8920389,36778679,16997489,11729586,28954309,35678159,31739469,783413,38524143],"plants plant":[9507280,9412363,9414322,9414403,4505164,9724431,14534666,10894356,4503867,9413697],"mountains mountain":[33999682,19961158,14074626,14593926,10757816,3218443,18297445,34448034,15277972,33603099],"earth environment":[30596291,30596303,30596223,30596225,30596214,30596239,30596246,30596237],"space rocket":[13344256,18507018,956999,38337913,33630927,38565212,16002199,11748527,27103771,27414216],"friends friendship":[27869785,3764547,5663138,5506092,29334169,5449172,29563013,5506091,2612836,12807372],"family families":[32842395,40462717,38809379,38407506,35245328,5640438,18857314,31156736,37409074,25695907],"boy boys":[19017275,32272131,32330792,31994652,38245944,41014468,12809509,12943586,38915548],"girl girls":[7139042,11369561,670244,40702411,27467920,11472101,37653534,2491110,37629591,8227991],"love romance":[29377845,13989549,34193922,29382406,4148975,6712046,12163465,1927242,38048311,32439850],"summer summertime":[38259971,8531053,36468248,38787572,13270762,38259969,4577018,30363420,8658637],"winter cold":[19390783,20318968,20281802,6633884,6671840,35713204,37080318,11456670,29957326,35894522],"spring springtime":[16819443,20800356,20248901,32100132,37669998,12046870,8918294,35579199,36401260,31914266],"autumn fall":[19032913,34318891,20680807,28846992,19036207,29201444,18148208,34613874,6540763,1587280],"roads road":[12676275,18048834,16982346,9687802,8860492,8381615,11373628,12377553,13178602,7381786],"infrastructure bridge":[11579004,16309117,28674737,27018689,21273650,31626587,17886383,32821664],"construction builder":[32716845,4170184,37687676,15545122,3818947,6309085,36096169,12314551,30832160,14546924],"transport bus":[30405834,7065563,28537128,39794255,15687687,28757904,35041939,14567020,35778900,16469994],"hospital clinic":[31499386,33812025,6129152,6129232,6129234,4421486,6129691,6010928],"union unions":[11293626,901941,34670929,11757184,31090812,33694026,36574302,5667685,15393153,8058969,4630678,8008669],"partnership deal":[33175650,8112186,9870223,13116381,7792841,9951885,6773517,8441789,7979601,9301860],"teacher teachers":[8423069,8617627,5212340,4173338,22616347,8423062,5212350,8423011,6981004,5212342],"exam exams":[40490251,7092579,7092593,7092581,771317,31155018,3807755,34526411,35545648,7683732,40259576,7092334],"library reading":[41514628,9572540,30484324,31390421,6549588,6549372,6281132,14917166],"math maths":[39190845,6325941,6238050,39191009,6238030,8197538,3781338,6325944,6256253,6256258],"mental health":[5979734,6669935,6669924,3958401,7176137,7176298,9064327,8559997,5336886,7579189,7579187,37331936,6888687,31112509,9032520,6707086],"pharmacy medicine":[9629685,16051964,19471014,14797864,31406904,19471016,7659891,14797855,3850712],"mothers day":[69104,4589461,18332326,5789190,32878346,38409254,40592839,27087130,7880815,7879460],"skincare skin":[12115040,6925496,7020247,5468646,30809943,7019484,3851665,8076231,6417924,17891765,3762890],"motivation success":[6120395,7793999,6250975,3779409,3799806,3778966,6668815,5286746,7793634],"fathers day":[37680736,4259702,34188868,105952,6624455,37792723,7322201,35688948,34146084,8573550,27177666],"children child":[5275834,3661452,8544494,8535146,36590336,10044349,39485366,19230217,17408540,5278823,19928160,29214469],"teen teens":[10505795,10484489,7236409,7236165,4127410,7243959,7243765],"men mens":[39559269,32329615,33448216,9992819,10123244,4625626,35157693,16997937,3998407],"elderly seniors":[41491930,10427839,37185455,11890769,33080796,37860614,13600750,40678540,17787672,23995605],"anniversary love":[15198293,7910654,6532979,7911316,7867767,6030172,10075092,29823308],"engagement engaged":[40559683,35218299,40436101,38274758,28491852,15445086,35315663,9451085,3244413],"wine winery":[17313073,7282898,11851422,19721743,7282942,7282899,21967056,7282935,14465764,7270545,33166888],"burger burgers":[33502810,36007382,15010285,5374420,40294660,4628466,2299981,34407507,31148909,4253700,4749403,8162589],"juice smoothie":[12119029,16096610,18286721,6990114,28117065,7303426,5912010,7656388],"vegan plant":[6327125,19647374,9218610,6327537,38972076,5182123,69482,6805066,27534737,29138860],"hotel resort":[34496701,36916378,39894364,14750394,39894362,39894345,7745929,28962539,34496702,7722164],"lake lakes":[27786306,17789895,36292272,36103492,17863811,5236230,37796954,16257101,12810456,7504909],"desert sand":[11377054,28911994,2106194,4405243,13118525,31415631,9968067,29147668,16908866,8227510,29147670],"horse horses":[13340063,13340061,15383579,13340057,13340069,10823059,13340068,13340067,13340074,27740073],"fish fishing":[15543254,27465442,39894309,33646306,10922532,27947011,28207764,294674,37634247],"agriculture farm":[41369948,29294526,34411687,25945334,16947354,18431220,35505766,38712514,11678442,8542956],"shoes sneakers":[5560288,4901935,30063866,15398044,5037306,13450843,11962269,9333372],"jewelry jewellery":[29043373,5301351,12753202,13155693,13340660,7314466,7314460,28933801,29013500,8886925,14587263,28933799],"india incredible":[33448397,8973669,37248607,6522109,29231350,17802005,8840836,37907473],"perfume fragrance":[10873814,9790391,23230653,15096784,1666405,40479988,13875783,36389336,31707005],"interior design":[32579238,9757618,33685860,35189707,33685863,38310837,41389841,37930117,12379606,39733041],"leadership leader":[7644016,8463151,684387,9034228,7433929,6285113,7643753,4872020,8730270,4872019,5647566,1367275],"election vote":[5926417,8846714,8846070,5926402,5926278,1550337,7103201,8847039,5926265,5935749,8846310],"law legal":[7781900,34817073,5668806,8112112,8111876,34078745,7876197,7876144,8112198,7876094],"police safety":[15476182,7714668,7714736,7714710,7714678,38339137,7714732,7714700],"army military":[19343572,17446392,12337624,41180655,33482336,33451097,34563452,12357501],"firefighter fire":[19487945,21838999,2030190,20659632,41210022,34136296,19832609,8215955,7039939,34136293],"pollution plastic":[15060366,16884368,27798146,9034663,27798144,9034661,12788174,12050526,19660768,9034664],"electric vehicle":[24376862,9799991,33508511,9799740,28851165,9799992,4678065,9800006,3846205,37576219],"ai artificial":[8566521,8294792,35280153,8566470,29054364,8386437,8438972,8439093,40793083,8439064],"computer computers":[34804001,4218883,9553905,9553909,4974920,12902862,6805152,6805148,12899149,7988086,7988089],"phone mobile":[4910129,9366612,7278805,39853321,8217298,11285682,6611926,8276190,26772287,8217290,10225663,7970825],"cyber security":[5483248,5474024,3949101,5203849,4373997,3520679,7241421,34054502],"data analytics":[6248959,8204311,7693218,7693745,8837507,6476261,6248987,6829536,7876664,7691759,7794050],"sunset sunrise":[34234384,30876682,30876679,33926926,34638990,7822341,33057232,8763752,40036829,17725058,39621554,29355703],"fashion clothing":[11844304,8676432,28698700,29980468,5673958,12008287,29271917,907670],"technology tech":[6913227,6913311,8439002,8438995,5203849,3520679,34054502,4373997,4955393,7241421]};
  /* New photo topics: tags (first two words are the photo key), theme, and six lines of original copy each.
     Line: kicker|title|sub|cta|num|foot|items (items as Label/detail;...) */
  Object.assign(PX, {"movie film":[11248099,436413,7991528,7991266,7234386,14746411,8263369,7991321,33450578],"theatre theater":[27926553,27806693,8994700,39608316,33126401,20059728,39591668,12242087,12616962,19658083],"icecream ice":[7761650,9227980,6412948,28735384,12843687,15155623,31137289,9371719,1683546,16560445,38987559,9227977],"barbecue bbq":[37030068,9983077,37080275,8491090,34027185,37035283,36931011,37238864,37080235,37030067],"sushi japanese":[11064614,34313381,28291554,1028429,17894247,17894270,28559483,37260671,17894265,37260693],"rock band":[26804072,16118368,1778810,11963130,417473,8041027,18368848,6270219,5471749,7887204],"jazz saxophone":[14364672,359995,39874115,9418650,32599545,9399878,3857365,3984830,32297817,7586586,3984799,5650525],"hiphop hip":[26870547,16680486,15556644,19058485,5190960,9176793,37747673,18752341,1192025,29738024,39045679],"classical orchestra":[7095724,7095043,7095834,2296100,35061324,7095737,7095719,15096223,7095726,35358476,5353330],"guitar guitars":[11865671,9057791,10354611,35257326,7558112,725469,13095268,9057766,625788,34263980,37260024,12941989],"piano pianist":[6647449,37538883,14286077,14286057,7521285,14286079,17223179,8222319,4231581,17082397,11895469,14189677],"singing singer":[1625355,17722680,8412351,7090866,8198205,8512698,7090868,8197297,7086729,7090874,3775131,20733964],"karaoke sing":[30489716,29298514,7887038,31770775,11838969,7807298,9221770,19693296,17722679,3369978],"paris france":[29731407,30297579,27788519,5822697,23938418,11387246,30133220,29731398,28448939,27741502,38942025],"london england":[9825919,11796159,9828187,16870390,14936005,16771428,30029654,19466056,11001427,39473887,28288859,14944496],"dubai uae":[19612315,34025535,30554306,27206533,35687870,36260020,12748748,28350363,18795067,13256066,29410148],"goa beach":[14665858,28355680,35916755,37940208,978667,20717139,27869489,14860387,29023465,30441277,28518933],"japan tokyo":[32659118,39502224,13598678,19743524,34924711,30626074,12544861,40248688],"newyork new":[1461370,462267,18388935,12383955,32479340,28279109,38048122,27807670,29073691,16552906,32479839,20326816],"church christian":[37423094,37423175,37423127,36099309,37662931,37423340,37773155,37808899,37808942,37772363],"temple mandir":[38122489,36526508,39636442,14367176,12752175,30647799,1583244,11586455,36587828,7470318,37678479,36416486],"mosque masjid":[17824658,27397439,29414555,14356693,20557305,38572979,20556328,39783258,6152148],"knitting crochet":[5691896,7585238,29928838,5691897,29765604,7585222,7585216,5806919,7585220,20009453,5806963,4601228],"mechanic car":[8985702,38264261,40012863,8985712,29181490,7565175,6870328,36044141,3807517,8986105,33814734,8478261],"engineer engineering":[10369547,33694026,39174644,34054460,8961146,15063590,8960943,8961158,5802827,8961073,8961128,8482551,38763816,30379884],"astronomy telescope":[3915455,28886221,32224648,9295368,16091773,7130705,29647179,2034892,8465818],"farewell goodbye":[36985960,19591098,19591097,17071464,32980608,29209483,9789295,4746768,8384373,3692609,45644],"newyear new":[1503520,27051702,949592,266497,27530262,6942352,36189529,35499112,6358546,27530284,40172493,30097155],"ship ships":[34459849,23881493,6663231,8166101,38942758,34294069,38872677,33509386,32344252,8578111,23881492],"waterfall waterfalls":[30629679,12271848,12360414,10889621,12430629,7987626,14522906,14545976,33015839,15075530,15402122],"donut donuts":[34565248,30822876,590771,3338681,7440369,18580208,34491951,18253250,38638101,4553014,12846335],"noodles ramen":[16266742,16446206,31393431,27219790,34692771,30856693,12329098,16671603,39578134,20954902,10950869],"steak steaks":[39452689,28292008,7493599,39452692,18563182,39452688,27643037,4871104,39452693,27643030,9515248],"seafood fish":[14786461,566343,38222958,248455,21278221,6426095,18502881,33855988,31235407,20121107,3903587,24838083],"cocktail cocktails":[35087284,11538278,29319320,36189465,9119755,7841374,16985162,29093620,15082311,32206893,34989165,2946496],"beer beers":[33315800,14356408,5537952,30553178,13229769,1267318,27623559,27623973],"plumber plumbing":[8486978,8488058,8486975,33388390,8486923,7859953,35290675,8486972,32588548,12142829,32588559],"electrician electrical":[33694016,17018103,5691588,34054464,33118659,35290684,37492281,7285965,7285975,33388383,27928761,32588553],"laundry laundromat":[2927523,8774452,32835895,8774394,8774409,8774509,8774371,10565611,5591587,9669475,8774639,4397175],"truck trucks":[40226285,12261472,6940962,37124290,16370722,40953328,39072610,41158058,41158056,31361166,40728482],"motorcycle bike":[16330298,17095636,35837783,5195567,11529770,5722508,5794270,40161877,5195501,32076462,9481684],"skateboard skate":[13027744,5037667,4734781,7519516,4817386,7519690,7519503,10329147,11910652,7646486,7634778,7519680],"climbing climb":[9830455,24964830,1574216,6675610,17270017,5916156,5384169,24964834,35581841,8728635,14717372,3058762],"tattoo tattoos":[39626958,2928342,28991534,28991664,35833278,7005667,14242281,14086379,36607084,14242278,4125582],"saree sari":[7920188,27719401,17113983,7920055,11629757,28943474,37054322,39857905,7920194,14928074,28316406],"handbag handbags":[5352628,22432991,7953286,9327162,22434759,35666033,8989582,41378459,8335273,36933384,18601568,27954772],"insurance policy":[7736040,7688374,7736070,10341357,7688366,7734600,12955837,7599735],"tax taxes":[6963053,7821684,6927543,7247413,6963909,6963069,16282306,6928878,6964363,7654131],"accounting accountant":[7654131,8297076,8297034,8297225,8297051,7654190,7821716,8296970,8297351,7654167,8297220,7654122],"loan loans":[5849569,12955837,8470800,5849574,7579402,7578881,7578976,7599735,32045967],"investment invest":[8919512,8919548,8919511,8919575,35638668,6781365,8358133,6913327,8919515,8919513],"crypto cryptocurrency":[7267602,8048194,8369695,39083990,7267491,5980865,6771613,39083988,39262394,6765364,6771293,39228907],"comedy comedian":[1840320,10078868,35481826,12311203,9547593,2101487,17850551,10012375,18652036,18653022],"horror scary":[28859500,5600431,34818139,5435178,17664520,28859501,19132877,14064393,28829439,18984529,28302223],"museum museums":[36058209,36752250,16287997,36770103,33290450,3037096,8198742,10282748,41327107,20268597,30726097],"playground park":[35136501,5278980,11662603,8457809,19220157,12823961,19230075,5704232,8033864,19875328],"picnic picnics":[5050188,9053132,26615120,37707804,17891828,20412375,35652755,18019560,10071290,27661558,9187797,4577574],"drone drones":[5555813,28861949,997134,19116769,3722737,4058939,3823555,1334517,442589,14484022,3070563,28861948],"curry curries":[9345647,33643313,18548422,9792458,13243817,8366741,29850004,18840501,31653133,9397205,40986378],"biryani pulao":[9738983,24206918,35539325,33472114,5410401,7469285,31537385,8846746,36652961,30307761,5695615,28674660],"dosa idli":[20422123,20422121,20422133,39051060,12392915,20422138,20422131,20422129,9619560,35351659,20422126],"samosa samosas":[37153389,36170557,29037272,5031949,29037265,29037266,37586253,23286188,30900708,38043951,14883759],"chai tea":[34324342,37186989,20270270,18413481,40635279,10377676,29650995,36662612,5946623,29305701],"croissant croissants":[30403209,27969779,27969785,13425794,20002837,13736076,12660003,11675765,17581159,40600911,39183541,12540654],"pancake pancakes":[730922,37648012,16710367,6758386,6864216,38929325,6863801,28895993,6529790,30299143,7144317],"waffle waffles":[5848187,7786846,19664626,36999587,4963802,25067704,35054722,7440340,33566710,35545934,28919124,37326867],"cookies cookie":[5847092,35156656,35156661,14839145,40687778,3370702,7322624,11561104,29646620,5847100,12190,35401853],"momos dumplings":[33670191,41076413,18803174,3926123,18803177,38213587,37374102,3911228,41076505,41076403,36173262,38520712],"kebab kebabs":[37058644,31249644,14457194,16260571,37080236,37080266,32986491,36890237,8029196,37058646,17794709,32023378],"tacos taco":[18319038,6310256,5837196,28558349,18574186,18032209,5837188,8448179,8448106,8448069,18297042,15434305],"ballet ballerina":[35233104,17029900,35016568,17029893,17413599,33865974,30826710,36690019,13425165,29754697,37728303,17886091],"salsa ballroom":[270789,8281148,7070231,19187134,7070237,2188012,14699922,12675262,18812920,14100621,8281151],"bhangra punjabi":[23224411,1149632,37259427,37259442,37259431,2477361,33923813,37259429,26558729,31832663,26558731,2182061],"violin violinist":[11515563,40708339,13575087,40708330,40708310,40708342,40708370,12279545,5855909,40708315,40708355],"edm dj":[9005458,5949085,18987068,29263194,36098638,9005510,10781266,17586742,25819603,10781093,29825470,9005462],"opera singer":[7567423,14010740,10588382,10588378,14010739,30989671,17057605,33163350,11413568,8043841,8043988],"bali indonesia":[35428411,20993670,39953989,38868370,39604076,15994332,34054905,36810327,34356770,19512224,32191652,5777538],"thailand bangkok":[33823876,5587463,30540817,17713600,15217008,5247279,14826666,28461837,11104827,10543750,17572247],"singapore city":[18662417,28665040,15480459,5646180,16132156,18340309,39879579,15480456,32020754,15269569],"maldives island":[9149277,2548565,9149355,29901886,9394269,36661715,27099923,9482125,8356055,9149408],"switzerland swiss":[34666834,33712589,38486095,28451020,36343876,18454895,32514343,27910257,27222020,27910258],"italy italian":[34206528,38015361,3233012,37971547,29311263,37971532,20068237,38507258,5216383,39551448,28210579,31000616,39345479,20079042],"drums drum":[20252599,9008801,237464,7715572,30423003,8041089,11018964,11484397,13185330,7715573,7715647,30783142],"greece greek":[37844835,18976383,5961718,36050702,14375296,38642782,15532995,16607122],"egypt pyramids":[37269382,29390088,18291196,35453890,41487099,32160491,31133003,36505454,28013729,34852233,15127142,38242083],"korea seoul":[20837280,38650642,37319834,39521417,25587788,20837327,20849989,31872710,26319169],"kashmir srinagar":[29251278,35672518,10701431,40424902,6487376,25786565,40348598,32420393,17764447,25786566,34971545,15548423],"rajasthan jaipur":[36470626,36470562,28494456,36470540,36470511,35097359,29231351,35098427,29481959,17832085,36941609],"mumbai bombay":[11811346,9305033,16005628,29423536,19764951,38179295,13975198,38618775,15285718,16005639,10902406],"sydney australia":[26834515,5707634,33378301,783681,26834716,37930273,321172,15571947,40271498,32422415,57389,5707613],"hawaii hawaiian":[4321834,4592047,5007516,5232288,18904868,4602224,5007314,4600761,28134944,32194277,28134951,34614903],"lighthouse lighthouses":[12323405,11788439,25300713,37601416,18904347,20308734,10663687,35109032,37970358,6322461,27544989,32773468],"volcano volcanoes":[17404089,27564069,38106917,434554,34179051,38262907,35613494,11453937,10290196,8677512,35613488,36955230],"glacier glaciers":[12071906,19052921,5022610,29213491,14268208,9897340,31781215,35396068,36329354,4319663,14268211,29404865],"canyon canyons":[5717815,11183944,4671685,13979911,34567621,34931808,33688226,13641027,37736458,19330661,3273803,11573901],"cave caves":[13427457,28593362,17288260,32990230,36938416,15938633,11290773,40076443,14944882,28352757,9860899,14924484]});
  var EXTRA = [
    { tags: 'skincare skin care beauty glow routine serum facial spa makeup cosmetics', theme: 'fashion', lines: [
      'Glow up|Your Skin, Simplified|A three step routine that actually works|Shop the set|3 STEPS|Free shipping over $40',
      'New launch|Meet Our Daily Serum|Light, fast to absorb and kind to every skin type|Try it now|NEW|',
      'Self care Sunday|Facial and Chill|A calm hour for you and your skin|Book a slot|SUN 11AM|Studio Bloom',
      'Routine|Morning Skin Routine|Four steps before your coffee|Save this|4 STEPS||Cleanse/Gentle wash;Tone/Balance and prep;Serum/Vitamin C;Protect/SPF 30 or more',
      'Spa day|Treat Your Skin|Twenty percent off all facials this week|Book now|20% OFF|Ends Friday',
      'Tip of the day|Never Skip Sunscreen|Even on cloudy days, your skin will thank you|Learn more|SPF 30|' ] },
    { tags: 'motivation success inspiration motivational goals mindset hustle dream quote positive', theme: 'quotes', lines: [
      'Monday mindset|Start Before You Feel Ready|Small steps every day add up to big change||DAY 1|',
      'Keep going|Progress Over Perfection|You are further along than you think||',
      'Daily reminder|Your Only Limit Is You|Wake up, show up and never give up||',
      'Goal setting|Dream It. Plan It. Do It.|Write down three goals for this month|Start today|3 GOALS|',
      'Success habits|Five Habits of Achievers|Small routines, big results|Save this|5 HABITS||Wake early/Own your morning;Plan/Three tasks a day;Read/Ten pages daily;Move/Thirty minutes;Reflect/Review each night',
      'Mindset|Work Hard in Silence|Let your success make the noise||' ] },
    { tags: 'exam exams test study revision board results preparation tips students marks', theme: 'education', lines: [
      'Exam season|You\'ve Got This|Good luck to everyone writing exams this week||ALL THE BEST|',
      'Study smart|Exam Prep Plan|Thirty days to your best score|Download now|30 DAYS|',
      'Revision tips|How to Revise Better|Simple tricks that really work|Save this|4 TIPS||Plan/Make a timetable;Break/Study in short blocks;Test/Practise old papers;Rest/Sleep eight hours',
      'Results day|Results Are Out|Check your marks on the student portal|Check now|TODAY|',
      'Free session|Exam Stress Workshop|Stay calm and focused when it matters|Register|FRI 4PM|Room 204',
      'Crash course|Final Revision Classes|Last minute help for every subject|Enroll now|7 DAYS|Bright Minds Academy' ] },
    { tags: 'library reading books read book club reader bookstore literature novel', theme: 'education', lines: [
      'Book club|This Month We Read|Join us for coffee and great conversation|Join the club|LAST THU|City Library',
      'Library week|Find Your Next Story|Thousands of books, all free with a library card|Get a card|FREE|',
      'Reading challenge|Read 12 Books This Year|One book a month, one big habit|Join now|12 BOOKS|',
      'New arrivals|Fresh Off the Shelf|The newest titles are waiting for you|Visit us|NEW|Open daily 9 to 8',
      'Quiet corner|Read. Relax. Repeat.|Your favourite seat is waiting||',
      'Kids hour|Story Time at the Library|Stories, songs and crafts for little readers|Sign up|SAT 10AM|Children\'s wing' ] },
    { tags: 'math maths mathematics numbers algebra geometry tuition olympiad calculus', theme: 'education', lines: [
      'Math club|Numbers Are Fun|Puzzles, games and brain teasers every Friday|Join us|FRI 3PM|Room 12',
      'Tuition|Master Math This Term|Small groups, patient teachers, real progress|Book a trial|GRADES 6 TO 12|',
      'Olympiad|Math Olympiad 2027|Test your skills against the best young minds|Register|JAN 18|',
      'Formula sheet|Algebra Essentials|The formulas you need most|Save this|4 RULES||Square/(a+b)² expands out;Difference/a²-b² factors;Slope/Rise over run;Area/πr² for circles',
      'Free workshop|Beat Math Anxiety|Learn to love numbers with simple methods|Register|SAT 11AM|',
      'Did you know|Math Is Everywhere|From music to money, numbers shape our world|Learn more|' ] },
    { tags: 'mental health wellbeing mindfulness anxiety stress therapy counselling calm selfcare', theme: 'wellness', lines: [
      'Mental health matters|It\'s Okay Not to Be Okay|Talking helps. Reach out to someone you trust|Find support|',
      'Check in|How Are You, Really?|Take a moment to ask a friend today||',
      'Free sessions|Talk to a Counsellor|Confidential support for students and staff|Book a session|MON TO FRI|Wellness Centre',
      'Self care|Small Ways to Feel Better|Simple habits for calmer days|Save this|4 HABITS||Breathe/Slow deep breaths;Walk/Ten minutes outside;Sleep/Same time each night;Share/Talk it out',
      'Workshop|Managing Stress at Work|Practical tools for busy minds|Register|WED 5PM|Online',
      'Awareness week|Mind Matters Week|Events, talks and support all week long|Join in|OCT 10|' ] },
    { tags: 'pharmacy medicine medical chemist pharmacist drugstore prescription health tablets', theme: 'wellness', lines: [
      'Your local pharmacy|Care You Can Count On|Prescriptions, advice and more, open late|Visit us|OPEN TILL 10PM|',
      'Flu season|Get Your Flu Shot|Quick, walk-in vaccinations this month|Walk in today|NO APPOINTMENT|',
      'Free check|Free Health Checkup|Blood pressure and sugar tests this weekend|Book now|SAT AND SUN|',
      'Home delivery|Medicines at Your Door|Order on the phone, delivered the same day|Order now|SAME DAY|',
      'Ask your pharmacist|Know Your Medicines|Simple tips for taking them safely|Learn more|4 TIPS||Read/Check the label;Time/Take on schedule;Store/Cool and dry;Ask/Any side effects',
      'Health week|Healthy Habits Sale|Fifteen percent off vitamins and wellness|Shop now|15% OFF|' ] },
    { tags: 'mothers day mother mom mum maa motherhood mama love', theme: 'holiday', lines: [
      'Happy Mother\'s Day|For the Best Mom Ever|Thank you for everything you do||MAY 10|',
      'Mother\'s Day brunch|Treat Mom to Brunch|A special menu for the special one|Reserve a table|SUN 11AM|The Garden Cafe',
      'Gift guide|Gifts Mom Will Love|Thoughtful picks for every kind of mom|Shop now|UP TO 30% OFF|',
      'Mom, you are|Our Everyday Hero|Strong, kind and always there||',
      'Celebrate mom|Love You, Mom|Today and every day||',
      'Photo day|Mom and Me Portraits|Mini photo sessions this weekend|Book a slot|SAT 10AM|Lumen Studio' ] },
    { tags: 'fathers day father dad papa daddy fatherhood love', theme: 'holiday', lines: [
      'Happy Father\'s Day|To the World\'s Best Dad|Thanks for every lesson and every laugh||JUNE 21|',
      'Gift guide|Gifts for Dad|From grills to gadgets, find the perfect pick|Shop now|20% OFF|',
      'Dad, you are|My First Hero|Happy Father\'s Day||',
      'Father\'s Day special|Dinner for Dad|A hearty menu he\'ll love|Book a table|SUN 7PM|The Oak Grill',
      'Celebrate dad|Like Father, Like Son|Cheers to the man who taught us everything||',
      'Weekend plan|Dad and Kids Day Out|Games, food and fun for the whole family|Join us|SUN 10AM|Riverside Park' ] },
    { tags: 'children child kids childhood play care daycare playschool nursery', theme: 'kids', lines: [
      'Now enrolling|Little Steps Playschool|Where learning feels like play|Enroll now|AGES 2 TO 5|',
      'Summer camp|Fun Summer Camp for Kids|Art, games, sports and new friends|Register|4 WEEKS|',
      'Children\'s Day|Every Child Is a Star|Let them dream, play and grow||NOV 14|',
      'Daycare|Safe, Happy, Cared For|A warm home away from home|Book a visit|7AM TO 7PM|Sunny Days Daycare',
      'Play date|Kids Play Day|Bouncy castle, face paint and snacks|Join us|SAT 3PM|Community Park',
      'Parent tips|Screen Time Tips|Healthy habits for growing minds|Save this|4 TIPS||Limit/Set daily times;Together/Watch with them;Outside/Play every day;Bedtime/No screens late' ] },
    { tags: 'teen teens teenager youth young teenage college students hangout', theme: 'event', lines: [
      'Youth night|Teens Only Hangout|Music, games and free pizza|Join us|FRI 6PM|Youth Centre',
      'Summer program|Teen Leadership Camp|Learn, lead and make new friends|Apply now|AGES 13 TO 17|',
      'Open mic|Youth Open Mic|Sing, rap or read. The stage is yours|Sign up|SAT 5PM|',
      'Career talk|What Will You Be?|Meet people from twenty different careers|Register|THU 4PM|Main Hall',
      'Teen fitness|Get Moving Together|After school fitness for teens|Join free|MON WED FRI|',
      'Volunteer|Teens Who Give Back|Spend your weekend helping your community|Sign up|SUN 9AM|' ] },
    { tags: 'men mens grooming barber beard menswear gentleman style fashion', theme: 'fashion', lines: [
      'Barber shop|Sharp Cuts, Clean Fades|Walk in or book your chair today|Book now|FROM $15|Kings Barber',
      'Grooming|Beard Care 101|Keep it neat, soft and healthy|Save this|4 STEPS||Wash/Gentle beard wash;Oil/A few drops daily;Brush/Shape and tame;Trim/Every two weeks',
      'New season|Menswear Collection|Smart looks for every occasion|Shop now|NEW IN|',
      'Style tip|Dress Sharp, Feel Sharp|Five pieces every man needs||5 ESSENTIALS|',
      'Men\'s health|Check Yourself, Brother|Regular checkups save lives|Learn more|NOVEMBER|',
      'Grooming sale|Look Your Best|Thirty percent off all grooming kits|Shop now|30% OFF|' ] },
    { tags: 'elderly seniors senior grandparents aged elders old age care retirement', theme: 'nonprofit', lines: [
      'Senior care|Caring for Our Elders|Gentle, trusted care at home|Learn more|24/7 CARE|',
      'Grandparents Day|Thank You, Grandma and Grandpa|For the stories, hugs and wisdom||SEP 8|',
      'Seniors club|Golden Years Club|Tea, games and good company every week|Join us|TUE 3PM|Community Hall',
      'Health camp|Free Senior Health Camp|Eye, heart and bone checkups|Register|SAT 9AM|',
      'Stay active|Gentle Yoga for Seniors|Easy moves for strength and balance|Join free|MON AND THU|',
      'Volunteer|Spend Time With Seniors|A little company means a lot|Sign up|WEEKENDS|' ] },
    { tags: 'anniversary love couple years together celebration wedding milestone', theme: 'wedding', lines: [
      'Happy anniversary|Forever and Always|Celebrating another year of love||10 YEARS|',
      'Anniversary dinner|A Night for Two|Candlelight dinner with a special menu|Reserve now|FRI 8PM|Rosewood Bistro',
      'Our story|Ten Years of Us|And still choosing each other every day||10 YEARS|',
      'Save the date|25th Anniversary Party|Join us as we celebrate silver years|RSVP|DEC 12|The Grand Hall',
      'Happy anniversary|To My Best Friend|Thank you for every single day||',
      'Gift ideas|Anniversary Gift Guide|Ideas by year, from paper to diamond|Explore|5 IDEAS||1st/Paper;5th/Wood;10th/Tin;25th/Silver;50th/Gold' ] },
    { tags: 'engagement engaged proposal ring fiance couple love wedding', theme: 'wedding', lines: [
      'She said yes|We\'re Engaged!|The adventure of a lifetime begins||',
      'Engagement party|Celebrate With Us|Join us for the ring ceremony|RSVP|SAT 6PM|Lotus Banquet',
      'Save the date|Ananya and Rohan|are getting engaged|RSVP|FEB 14|',
      'Proposal ideas|Plan the Perfect Proposal|Simple ideas they\'ll never forget|Save this|4 IDEAS||Sunset/A quiet view;Picnic/Their favourite food;Home/Candles and music;Trip/Somewhere new',
      'Ring collection|Find the One|Engagement rings for every story|Shop now|NEW|',
      'Engaged|Two Hearts, One Promise|Thank you for all your love||' ] },
    { tags: 'wine winery vineyard tasting drinks cellar bar sommelier', theme: 'food', lines: [
      'Wine tasting|An Evening of Fine Wine|Six wines, small bites and good company|Book a seat|FRI 7PM|The Cellar Room',
      'Vineyard tour|From Vine to Glass|Walk the vineyard and taste the harvest|Book a tour|WEEKENDS|',
      'Wine night|Wine Down Wednesday|Half price bottles all evening|Reserve|WED 6PM|',
      'Pairing guide|Wine and Food Pairing|Simple rules to get it right|Save this|4 PAIRS||Red/Steak and lamb;White/Fish and chicken;Rose/Salads and pizza;Sparkling/Snacks and cheese',
      'New vintage|Fresh From the Cellar|Our new collection has arrived|Shop now|NEW|',
      'Celebrate|Cheers to Good Times|Raise a glass with friends||' ] },
    { tags: 'burger burgers fast food fries grill diner combo meal takeaway', theme: 'food', lines: [
      'New on the menu|The Double Stack|Two patties, melted cheese, all the flavour|Order now|$9.99|',
      'Combo deal|Burger, Fries and Drink|The full meal for one low price|Order now|$12|Today only',
      'Burger night|Two for Tuesday|Buy one burger, get one free|Order now|TUE|Grill House',
      'Grand opening|Your New Burger Spot|Free fries for the first 100 guests|Visit us|SAT 12PM|',
      'Build your own|Make It Your Way|Pick your bun, patty and toppings|Order now|20+ TOPPINGS|',
      'Late night|Midnight Cravings?|We\'re open until 2 AM|Order now|TILL 2AM|' ] },
    { tags: 'juice smoothie juices fresh healthy drink detox fruit cafe shake', theme: 'food', lines: [
      'Fresh pressed|Drink Your Fruits|Cold pressed juice made every morning|Order now|100% FRESH|',
      'Smoothie bowl|Start Your Day Bright|Packed with fruit, seeds and goodness|Order now|$6|',
      'Summer special|Beat the Heat|Any two juices for the price of one|Grab yours|2 FOR 1|Juice Bar',
      'Detox plan|Three Day Juice Cleanse|Feel lighter and fresher|Learn more|3 DAYS|',
      'Recipe|Green Morning Smoothie|Five ingredients, two minutes|Save this|4 ITEMS||Spinach/One handful;Banana/One ripe;Apple/Half, chopped;Water/One cup',
      'Now open|Your New Juice Spot|Fresh, healthy and made to order|Visit us|OPEN DAILY|' ] },
    { tags: 'vegan plant based vegetarian veggie salad healthy greens food', theme: 'food', lines: [
      'Plant powered|Eat More Plants|Fresh vegan meals full of flavour|Order now|100% VEGAN|',
      'New menu|Our Vegan Menu Is Here|Bowls, wraps and desserts without the dairy|Try it now|NEW|',
      'Recipe|Easy Vegan Buddha Bowl|Ready in twenty minutes|Save this|4 ITEMS||Base/Brown rice;Greens/Spinach and kale;Protein/Chickpeas;Dressing/Tahini lemon',
      'Veganuary|Try Vegan for a Month|Join thousands going plant based this January|Take the pledge|31 DAYS|',
      'Cooking class|Vegan Cooking Basics|Learn simple, tasty plant based dishes|Book a seat|SAT 11AM|Green Kitchen',
      'Salad bar|Fresh Greens Daily|Build your bowl with twenty toppings|Visit us|20+ TOPPINGS|' ] },
    { tags: 'hotel resort stay booking rooms hospitality luxury vacation getaway', theme: 'travel', lines: [
      'Book direct|Your Stay, Your Way|Best rates when you book on our site|Book now|SAVE 15%|',
      'Weekend getaway|Escape for the Weekend|Two nights with breakfast and spa access|Book now|FROM $199|Palm Grove Resort',
      'Luxury suite|Wake Up to the View|Ocean facing suites now open|Reserve|NEW|',
      'Staycation|Stay Close, Feel Far|A city break without the travel|Book now|25% OFF|',
      'Hotel perks|Why Stay With Us|Everything you need for a perfect stay|Learn more|4 PERKS||Pool/Rooftop infinity pool;Food/All day dining;Spa/Massage and sauna;Wifi/Fast and free',
      'Now hiring|Join Our Hotel Team|Front desk, kitchen and housekeeping roles|Apply now|10 ROLES|' ] },
    { tags: 'lake lakes lakeside water calm kayak boating shore', theme: 'nature', lines: [
      'Lakeside|Life Is Better at the Lake|Slow mornings and still waters||',
      'Kayak day|Paddle the Lake|Kayak rentals by the hour|Book now|FROM $10|Blue Lake Dock',
      'Retreat|Lakeside Cabin Retreat|Unplug for a weekend by the water|Book now|2 NIGHTS|',
      'Clean lakes|Save Our Lakes|Join the shoreline cleanup this Sunday|Volunteer|SUN 8AM|',
      'Weekend plan|Lake Day Checklist|Pack these for a perfect day|Save this|4 ITEMS||Sun/Hat and sunscreen;Snacks/Picnic basket;Water/Stay hydrated;Camera/Catch the sunset',
      'Sunset cruise|Golden Hour on the Water|A calm boat ride as the sun goes down|Book a seat|7PM|' ] },
    { tags: 'desert sand dunes safari camel arid sahara thar', theme: 'travel', lines: [
      'Desert safari|Ride the Dunes|Camel rides, campfires and starry skies|Book now|OVERNIGHT|',
      'Into the desert|Where the Sand Meets the Sky|A journey like no other||',
      'Desert camp|Nights Under the Stars|Luxury tents in the heart of the dunes|Reserve|2 NIGHTS|Golden Dunes Camp',
      'Travel tips|Desert Trip Essentials|What to pack for the dunes|Save this|4 ITEMS||Scarf/Sun and sand;Water/Lots of it;Shoes/Closed and light;Layers/Cold nights',
      'Festival|Desert Music Festival|Three nights of music in the sand|Get tickets|FEB 5 TO 7|',
      'Explore|Golden Hour in the Dunes|Sunset tours every evening|Book now|5PM|' ] },
    { tags: 'horse horses riding equestrian pony stable ranch rider', theme: 'pets', lines: [
      'Riding school|Learn to Ride|Lessons for beginners of all ages|Book a lesson|FROM $25|Willow Stables',
      'Trail ride|Ride Into the Hills|Guided horse trails every weekend|Book now|2 HOURS|',
      'Pony camp|Kids Pony Camp|Ride, groom and care for ponies|Enroll now|AGES 6 TO 12|',
      'Horse show|Spring Horse Show|Jumping, dressage and family fun|Get tickets|APR 20|',
      'Care guide|Horse Care Basics|Daily care for a happy horse|Save this|4 TASKS||Feed/Hay and fresh water;Groom/Brush every day;Hooves/Clean and check;Exercise/Ride or walk',
      'Free spirit|Wild and Free||' ] },
    { tags: 'fish fishing angler aquarium boat catch sea river tackle', theme: 'nature', lines: [
      'Fishing trip|Gone Fishing|A full day on the water with a local guide|Book now|FULL DAY|',
      'Fishing contest|Annual Fishing Derby|Biggest catch wins. All ages welcome|Register|SAT 6AM|Pine Lake',
      'Aquarium|Discover the Deep|Meet hundreds of colourful fish|Get tickets|OPEN DAILY|',
      'Fresh catch|Today\'s Fresh Fish|Straight from the boat to your plate|Order now|FRESH|Harbour Fish Market',
      'Beginner tips|How to Start Fishing|Easy steps for your first catch|Save this|4 STEPS||Rod/A simple starter rod;Bait/Worms work well;Spot/Calm, shady water;Patience/Wait and enjoy',
      'Weekend|Reel Life Starts Here||' ] },
    { tags: 'agriculture farm farming farmer harvest crops tractor field village rural organic', theme: 'nature', lines: [
      'Farm fresh|From Our Fields to Your Table|Organic vegetables picked this morning|Order now|ORGANIC|',
      'Harvest festival|Celebrate the Harvest|Food, music and farm games for all|Join us|OCT 5|Green Acres Farm',
      'Farm visit|A Day on the Farm|Feed animals, pick fruit and ride a tractor|Book now|WEEKENDS|',
      'Thank a farmer|No Farmers, No Food|Honouring the hands that feed us||',
      'Farming tips|Healthy Soil Basics|Simple steps for better crops|Save this|4 TIPS||Compost/Feed the soil;Rotate/Change crops;Water/Early morning;Cover/Mulch the beds',
      'Workshop|Modern Farming Workshop|Learn drip irrigation and organic methods|Register|MAR 2|' ] },
    { tags: 'india incredible indian tourism heritage culture travel taj monuments', theme: 'travel', lines: [
      'Incredible journeys|Discover India|Ancient forts, busy markets and endless colour|Plan your trip|14 DAYS|',
      'Heritage walk|Walk Through History|Guided tours of the old city|Book a tour|SAT 7AM|',
      'Tour package|Golden Triangle Tour|Delhi, Agra and Jaipur in one trip|Book now|6 DAYS|',
      'Culture|Unity in Diversity|Many languages, one proud nation||',
      'Travel tips|First Trip to India?|Know these before you go|Save this|4 TIPS||Dress/Light cotton layers;Food/Try street snacks;Travel/Book trains early;Cash/Carry small notes',
      'Taste of India|Flavours of Every State|A food festival from north to south|Join us|DEC 10|' ] },
    { tags: 'shoes sneakers footwear shoe boots heels running kicks store', theme: 'fashion', lines: [
      'New drop|Step Into Style|The new sneaker collection is here|Shop now|NEW IN|',
      'Shoe sale|Up to 50% Off Footwear|Sneakers, boots and heels on sale|Shop the sale|50% OFF|This week only',
      'Running shoes|Built for Every Mile|Lightweight comfort for daily runs|Shop now|FROM $49|',
      'Style guide|One Outfit, Four Shoes|Change your shoes, change your look|Save this|4 LOOKS||Sneakers/Casual day;Loafers/Smart office;Boots/Weekend out;Heels/Night out',
      'Back in stock|Your Favourites Are Back|Classic white sneakers in every size|Shop now|ALL SIZES|',
      'Store opening|Our New Shoe Store|Free socks with every pair this weekend|Visit us|SAT 10AM|' ] },
    { tags: 'jewelry jewellery gold diamond rings necklace earrings silver bridal', theme: 'fashion', lines: [
      'New collection|Made to Shine|Handcrafted pieces for every moment|Shop now|NEW|',
      'Gold sale|Festive Gold Offer|No making charges this weekend|Visit store|0% CHARGES|Aurum Jewellers',
      'Bridal|Bridal Jewellery Collection|Timeless designs for your big day|Book a viewing|BRIDAL|',
      'Gift idea|Gift Something That Lasts|Rings, chains and pendants she\'ll love|Shop gifts|FROM $59|',
      'Care tips|How to Clean Silver|Keep your jewellery bright|Save this|4 STEPS||Soak/Warm soapy water;Brush/Soft toothbrush;Rinse/Clean water;Dry/Lint free cloth',
      'Everyday luxury|Little Things That Sparkle||' ] },
    { tags: 'perfume fragrance scent cologne attar luxury beauty gift', theme: 'fashion', lines: [
      'New fragrance|Find Your Signature Scent|Fresh, warm and unforgettable|Shop now|NEW|',
      'Gift set|The Perfect Gift|Perfume gift sets for every budget|Shop gifts|FROM $35|',
      'Scent guide|Which Scent Are You?|Four moods, four fragrances|Save this|4 NOTES||Fresh/Citrus and mint;Floral/Rose and jasmine;Woody/Cedar and oud;Sweet/Vanilla and amber',
      'Sale|Fragrance Week Sale|Twenty five percent off all perfumes|Shop now|25% OFF|',
      'Luxury|Leave a Lasting Impression||',
      'Launch event|Scent Launch Evening|Be the first to try our new perfume|RSVP|THU 7PM|Maison Store' ] },
    { tags: 'interior design furniture decor home sofa living room makeover decorate', theme: 'realestate', lines: [
      'Interior design|Spaces That Feel Like You|Thoughtful design for every room|Book a consult|FREE CONSULT|',
      'Furniture sale|Big Furniture Sale|Sofas, beds and tables up to 40% off|Shop now|40% OFF|',
      'Room makeover|Before and After|A small living room, totally transformed|See more|',
      'Decor tips|Make a Small Room Feel Big|Simple tricks that work|Save this|4 TIPS||Light/Use light colours;Mirror/Hang one big mirror;Legs/Furniture on legs;Clear/Keep floors open',
      'New collection|Modern Living Collection|Clean lines, warm woods and soft fabrics|Shop now|NEW|',
      'Design studio|Your Dream Home Starts Here|Full home interiors, from plan to finish|Contact us|' ] },
    { tags: 'leadership leader management manager team coaching growth executive', theme: 'business', lines: [
      'Leadership summit|Lead With Purpose|Two days of talks from top leaders|Register|MAR 12 TO 13|Grand Convention Centre',
      'Workshop|First Time Manager|Everything they didn\'t tell you about leading a team|Sign up|FRI 10AM|',
      'Leadership tip|Great Leaders Listen First||',
      'Habits|Five Habits of Great Leaders|Small things that build trust|Save this|5 HABITS||Listen/Hear every voice;Clarity/Set clear goals;Credit/Share the wins;Feedback/Give it often;Learn/Keep growing',
      'Coaching|Executive Coaching|One to one sessions for senior leaders|Book a call|',
      'Team culture|Build a Team That Wins|How strong leaders create strong teams|Watch now|WEBINAR|' ] },
    { tags: 'election vote voting voter democracy ballot civic register citizens', theme: 'nonprofit', lines: [
      'Your voice matters|Every Vote Counts|Make sure you are registered to vote|Register now|',
      'Voter drive|Voter Registration Drive|Help is available at the community centre|Visit us|SAT 10AM|Community Centre',
      'Election day|Go Vote Today|Polls are open from 7 AM to 7 PM|Find your booth|7AM TO 7PM|',
      'First time voter|Your First Vote|A simple guide for new voters|Save this|4 STEPS||Register/Before the deadline;Check/Your polling booth;Carry/Your ID card;Vote/On election day',
      'Debate night|Meet the Candidates|An open discussion for every voter|Join us|THU 6PM|Town Hall',
      'Civic duty|Be Heard. Vote.||' ] },
    { tags: 'law legal lawyer attorney advocate court justice firm rights', theme: 'business', lines: [
      'Legal services|Trusted Legal Advice|Family, property and business law|Book a consult|FREE FIRST CALL|',
      'Know your rights|Your Rights at Work|A quick guide for every employee|Learn more|4 RIGHTS||Pay/Fair and on time;Hours/Reasonable limits;Safety/A safe workplace;Leave/Paid time off',
      'Law firm|Experience You Can Trust|Twenty years of results for our clients|Contact us|20 YEARS|Mehta and Partners',
      'Free clinic|Free Legal Aid Day|Get advice from volunteer lawyers|Walk in|SAT 10AM|City Library',
      'Webinar|Contracts Made Simple|What to check before you sign|Register|WED 6PM|',
      'Justice|Equal Before the Law||' ] },
    { tags: 'police safety security cop officers community patrol law', theme: 'nonprofit', lines: [
      'Community safety|Here to Help, Day and Night|Call us anytime you need support|Learn more|24/7|',
      'Safety tips|Stay Safe Online|Simple ways to avoid scams|Save this|4 TIPS||Passwords/Make them strong;Links/Don\'t click strangers;Codes/Never share OTPs;Report/Tell someone fast',
      'Open day|Meet Your Local Officers|Tours, demos and free snacks for families|Join us|SAT 11AM|',
      'Road safety|Drive Safe, Arrive Safe|Wear your seatbelt every single trip||',
      'Thank you|Thank You for Keeping Us Safe||',
      'Recruitment|Serve Your Community|Join the force. Applications now open|Apply now|' ] },
    { tags: 'army military soldiers defence forces veterans salute heroes armed', theme: 'holiday', lines: [
      'Salute our heroes|Thank You for Your Service|Honouring the brave who protect us||',
      'Armed Forces Day|Proud of Our Forces|Join the parade and celebrations|Join us|10AM|Central Square',
      'Veterans|Remember. Respect. Honour.|Standing with those who served||',
      'Join the forces|A Career With Purpose|Discover roles in the armed forces|Learn more|',
      'Fitness challenge|Train Like a Soldier|A tough morning workout for all|Sign up|SAT 6AM|',
      'Tribute|Brave Hearts, Strong Nation||' ] },
    { tags: 'firefighter fire firefighters rescue safety emergency fireman brigade', theme: 'nonprofit', lines: [
      'Fire safety|Be Fire Smart at Home|Check your smoke alarms today|Learn more|',
      'Safety tips|What to Do in a Fire|Know these steps before you need them|Save this|4 STEPS||Alert/Shout and warn others;Low/Stay low under smoke;Exit/Use stairs not lifts;Call/Emergency services',
      'Open house|Fire Station Open Day|Meet the crew and see the trucks|Join us|SAT 10AM|Station 7',
      'Thank you|Heroes Run Toward Danger||',
      'Join us|Become a Volunteer Firefighter|Training starts next month|Apply now|',
      'Fire drill|Fire Drill Today|Please follow the exit signs calmly||11AM|' ] },
    { tags: 'pollution plastic air waste clean environment smog litter trash', theme: 'nonprofit', lines: [
      'Say no to plastic|Ditch the Plastic|One reusable bag can save hundreds a year|Take the pledge|',
      'Clean air|Every Breath Matters|Fight air pollution in our city|Learn more|',
      'Cleanup drive|Beach Cleanup Day|Gloves and bags provided|Volunteer|SUN 7AM|North Beach',
      'Simple swaps|Cut Plastic at Home|Easy swaps for everyday life|Save this|4 SWAPS||Bags/Cloth not plastic;Bottles/Refill steel;Straws/Skip them;Wraps/Beeswax wraps',
      'Wake up call|There Is No Planet B||',
      'Awareness|Stop Pollution Today|Small changes, big impact|Join us|JUNE 5|' ] },
    { tags: 'electric vehicle ev car charging green battery mobility scooter', theme: 'tech', lines: [
      'Go electric|Drive the Future|Test drive our new electric car|Book a test drive|0 EMISSIONS|',
      'Charging|Charge in 30 Minutes|Fast chargers now open across the city|Find a station|30 MIN|',
      'Electric scooter|Zip Through the City|Rent an e-scooter by the minute|Ride now|FROM $1|',
      'EV facts|Why Go Electric?|Four reasons to switch|Save this|4 REASONS||Save/Lower fuel costs;Quiet/Smooth ride;Clean/Zero tailpipe;Easy/Charge at home',
      'Auto expo|Electric Vehicle Expo|See the latest EVs in one place|Get tickets|MAR 8|',
      'Clean ride|Plug In. Drive On.||' ] },
    { tags: 'ai artificial intelligence robot robots machine learning automation chatbot future', theme: 'tech', lines: [
      'AI workshop|AI for Beginners|Learn what AI can do for you, no code needed|Register|SAT 11AM|Online',
      'Future of work|Humans and AI, Together|How smart tools are changing every job|Watch now|WEBINAR|',
      'Robotics club|Build Your First Robot|Hands on robotics for curious minds|Join now|AGES 10+|',
      'AI tips|Use AI Like a Pro|Simple habits for better results|Save this|4 TIPS||Clear/Be specific;Context/Share the details;Check/Verify the facts;Edit/Make it yours',
      'Tech summit|AI Innovation Summit|Talks, demos and startups shaping tomorrow|Get tickets|APR 15|',
      'Think ahead|The Future Is Now||' ] },
    { tags: 'computer computers laptop coding programming software developer it digital', theme: 'tech', lines: [
      'Coding bootcamp|Learn to Code in 12 Weeks|From zero to job ready|Apply now|12 WEEKS|',
      'Computer classes|Computer Basics for All|Email, internet and office tools|Enroll now|MON TO FRI|Skill Centre',
      'Hackathon|48 Hour Hackathon|Build, pitch and win prizes|Register|NOV 2 TO 4|',
      'Dev tips|Write Cleaner Code|Habits every developer needs|Save this|4 HABITS||Names/Clear and simple;Small/Short functions;Tests/Write them early;Review/Ask for feedback',
      'Laptop sale|Back to Work Laptop Deals|Up to 30% off top laptops|Shop now|30% OFF|',
      'Repair|Laptop Running Slow?|Quick repairs and upgrades in a day|Book a repair|SAME DAY|' ] },
    { tags: 'phone mobile smartphone iphone android gadgets apps cell screen', theme: 'tech', lines: [
      'New phone|Say Hello to the Future|The latest smartphones now in store|Shop now|NEW|',
      'Exchange offer|Trade In Your Old Phone|Get up to $200 off a new one|Trade in now|UP TO $200|',
      'Phone repair|Cracked Screen? Fixed Today|Screen repairs in under an hour|Visit us|1 HOUR|',
      'Digital detox|Put Your Phone Down|Try one screen free hour a day||1 HOUR|',
      'Phone tips|Make Your Battery Last|Simple tricks for longer life|Save this|4 TIPS||Brightness/Turn it down;Apps/Close unused ones;Mode/Use battery saver;Heat/Keep it cool',
      'Accessories|Cases, Chargers and More|Twenty percent off all accessories|Shop now|20% OFF|' ] },
    { tags: 'cyber security cybersecurity hacking password privacy online scam data', theme: 'tech', lines: [
      'Cyber safety|Think Before You Click|Phishing emails look real. Stay alert|Learn more|',
      'Awareness month|Cyber Security Month|Simple habits to protect your accounts|Join in|OCTOBER|',
      'Password tips|Build a Strong Password|Keep hackers out|Save this|4 TIPS||Length/12 or more characters;Mix/Words and symbols;Unique/One per account;Extra/Turn on two step',
      'Workshop|Protect Your Business Online|A practical session for small teams|Register|THU 3PM|',
      'Alert|Never Share Your OTP|Your bank will never ask for it||',
      'Careers|Become an Ethical Hacker|Start a career in cyber security|Apply now|6 MONTHS|' ] },
    { tags: 'data analytics data science dashboard statistics insights charts reports', theme: 'business', lines: [
      'Data course|Learn Data Analytics|Excel, SQL and dashboards in eight weeks|Enroll now|8 WEEKS|',
      'Insight|Data Tells a Story|Learn to read it and share it||',
      'Annual report|Our Year in Numbers|Growth, impact and what comes next|Read the report|2026|',
      'Data tips|Better Charts in Minutes|Make your numbers easy to read|Save this|4 TIPS||Simple/One idea per chart;Label/Name your axes;Colour/Use it with purpose;Sort/Order your bars',
      'Webinar|From Data to Decisions|How teams use data to grow faster|Register|WED 4PM|',
      'Careers|Data Analyst Wanted|Join our insights team|Apply now|REMOTE|' ] },
    { tags: 'sunset sunrise golden hour evening sky dusk dawn horizon', theme: 'nature', lines: [
      'Golden hour|Chasing Sunsets||',
      'Good morning|Rise and Shine|Every sunrise is a fresh start||',
      'Sunset session|Golden Hour Photo Walk|Learn to shoot the perfect sunset|Join us|6PM|Hilltop Point',
      'Daily reminder|End Every Day Grateful||',
      'Rooftop|Sunset Rooftop Party|Music, drinks and the best view in town|Get passes|SAT 5PM|Sky Deck',
      'Yoga|Sunrise Yoga by the Beach|Start the weekend with calm|Join free|SUN 6AM|' ] },
    { tags: 'fashion clothing style outfit clothes boutique wardrobe trends apparel', theme: 'fashion', lines: [
      'New season|The New Collection|Fresh looks for the season ahead|Shop now|NEW IN|',
      'Style guide|Five Outfits, One Week|Mix and match with ten pieces|Save this|5 LOOKS||Mon/Shirt and chinos;Tue/Knit and jeans;Wed/Dress and flats;Thu/Blazer and tee;Fri/Linen set',
      'Boutique opening|Our Boutique Is Open|Ten percent off your first visit|Visit us|SAT 11AM|Thread and Co',
      'End of season|Final Sale|Up to 60% off everything|Shop the sale|60% OFF|',
      'Trend alert|Soft Colours Are Back||',
      'Fashion show|Runway Night|See the new collection live|Get passes|FRI 8PM|' ] },
    { tags: 'technology tech innovation gadgets startup digital future smart devices', theme: 'tech', lines: [
      'Tech meetup|Tech Talks Tonight|Lightning talks, demos and pizza|RSVP|THU 7PM|Hub Space',
      'Innovation|Build the Future|Ideas that change how we live and work||',
      'Gadget launch|Smart Home Made Simple|Control lights, music and more with your voice|Shop now|NEW|',
      'Tech tips|Speed Up Your Laptop|Simple fixes that help|Save this|4 TIPS||Restart/Once a week;Clean/Delete old files;Update/Keep software new;Startup/Fewer apps at boot',
      'Expo|Tech Expo 2027|Two hundred exhibitors, one big show|Get tickets|MAY 3 TO 5|',
      'Hiring|We\'re Hiring Engineers|Build products used by millions|Apply now|15 ROLES|' ] },
    /* More everyday words: films, music, food, travel, trades and money. */
    { tags: 'movie film films movies cinema cinemas bollywood hollywood screening premiere theater night popcorn', theme: 'event', lines: [
      "Movie night|Films Under the Stars|Bring a blanket, we bring the popcorn|Get seats|SAT 8PM|Riverside Lawn",
      "World premiere|The Last Lighthouse|A new drama, in cinemas this Friday|Book tickets|FRI|",
      "Film club|Classic Cinema Sundays|One old favourite every week, with a short talk after|Join the club|SUN 6PM|Room 4, Arts Centre",
      "Watch list|Five Films for a Rainy Day|Cozy picks for the whole family|Save this|5 FILMS||Comedy/Easy laughs;Mystery/Guess the twist;Animation/For the kids;Drama/Bring tissues;Classic/Black and white",
      "Film festival|Short Film Festival|Forty films from new directors, three days|Get passes|MAR 12 TO 14|Old Town Cinema",
      "Popcorn deal|Two Tickets and a Large Popcorn|Every Tuesday at all evening shows|Book now|$15|" ] },
    { tags: 'theatre theater drama play stage acting actor actors musical performance audition', theme: 'event', lines: [
      "Now showing|A Night at the Theatre|Live drama, six nights only|Book seats|FROM $20|Grand Hall Stage",
      "Auditions open|We Want Actors|Open call for our spring play, no experience needed|Sign up|APR 2|Community Theatre",
      "Musical|Songs of the City|A big new musical with a live band|Get tickets|OPENS FRI|",
      "Acting class|Learn to Act in Eight Weeks|Voice, movement and scene work for beginners|Enrol now|8 WEEKS|Saturday mornings",
      "Backstage|Meet the Cast|A free talk with the actors after Sunday's show|RSVP|SUN 5PM|",
      "Season pass|Four Plays, One Price|Our full season of new and classic plays|Buy a pass|4 SHOWS||Spring/Comedy;Summer/Musical;Autumn/Mystery;Winter/Family play" ] },
    { tags: 'icecream ice cream gelato dessert sundae cone scoop frozen sweet summer treat', theme: 'food', lines: [
      "Summer treat|Ice Cream Season Is Here|Twenty flavours, made fresh every morning|Visit us|20 FLAVOURS|",
      "Scoop deal|Buy One Scoop, Get One Free|Every weekday from three to five|Come by|2 FOR 1|Corner Scoops",
      "New flavour|Mango Chilli Gelato|Sweet, cold and a little bit hot|Try it today|NEW|",
      "Sundae Sunday|Build Your Own Sundae|Pick a base, add toppings, top with sauce|Order now|SUN|",
      "Menu|Our Best Sellers|The flavours people come back for|See menu|TOP 4||Vanilla Bean/Classic;Salted Caramel/Rich;Pistachio/Nutty;Berry Swirl/Fruity",
      "Party pack|Ice Cream for the Whole Party|Tubs, cones and toppings delivered cold|Order a pack|SERVES 20|" ] },
    { tags: 'barbecue bbq grill grilling cookout smoked meat outdoor party backyard ribs', theme: 'food', lines: [
      "Backyard party|Summer BBQ Cookout|Grill, games and good friends|RSVP|SAT 4PM|Our backyard",
      "Smokehouse|Slow Smoked for Twelve Hours|Real wood, real flavour, no shortcuts|Order now|12 HRS|",
      "Grill guide|Grill Like a Pro|Simple rules for a perfect barbecue|Save this|4 TIPS||Heat/Hot grill first;Oil/The grates, not the meat;Wait/Flip only once;Rest/Five minutes before cutting",
      "BBQ night|All You Can Eat Ribs|Every Thursday, with corn and slaw|Book a table|THU|",
      "Family pack|Barbecue Box for Four|Ribs, chicken, sides and sauce|Order a box|$45|Free delivery nearby",
      "Competition|Neighbourhood Grill Off|Bring your best recipe and win the trophy|Enter now|JUL 20|" ] },
    { tags: 'sushi japanese japan food maki roll sashimi nigiri restaurant asian seafood', theme: 'food', lines: [
      "Fresh today|Sushi Made to Order|Hand rolled by our chefs, every single piece|Order now|FRESH|",
      "Lunch deal|Sushi Lunch Box|Twelve pieces with miso soup|Grab yours|$12|Weekdays only",
      "Omakase|Chef's Choice Dinner|Nine courses picked by our head chef|Reserve|9 COURSES|",
      "Menu|Our Favourite Rolls|Most loved by our regulars|See menu|TOP 4||California/Classic;Spicy Tuna/Hot;Dragon/House special;Veggie/Light",
      "Sushi class|Roll Your Own Sushi|A hands on class with all ingredients included|Book a spot|SAT 2PM|",
      "Grand opening|New Sushi Bar in Town|Twenty percent off all week|Visit us|20% OFF|Opening week" ] },
    { tags: 'rock band rockband guitar concert gig live music metal stage loud', theme: 'music', lines: [
      "Live tonight|Rock Night at The Basement|Three bands, one loud night|Get tickets|FRI 9PM|The Basement",
      "New single|Turn It Up|Out now on all music apps|Listen now|NEW|",
      "Battle of the bands|Bring Your Band|Win studio time and a headline slot|Apply now|MAY 18|",
      "Tour|Summer Tour 2027|Ten cities, ten nights|Get tickets|10 CITIES||June/North;July/Coast;August/South;September/Final show",
      "Band wanted|Drummer Needed|Rock band looking for a steady drummer|Message us|AUDITIONS|",
      "Album launch|Loud and Clear|Our first full album, played live|RSVP|SAT 8PM|" ] },
    { tags: 'jazz saxophone sax trumpet blues swing music live lounge club evening', theme: 'music', lines: [
      "Live jazz|Jazz on a Friday Night|Smooth sounds, soft lights, good company|Reserve|FRI 8PM|Blue Note Lounge",
      "Jazz brunch|Sunday Jazz Brunch|Live trio and a full brunch menu|Book a table|SUN 11AM|",
      "Festival|City Jazz Festival|Three days, twenty acts, two stages|Get passes|AUG 4 TO 6|",
      "Learn sax|Saxophone for Beginners|Six weeks to your first jazz tune|Enrol now|6 WEEKS|",
      "Playlist|Jazz Classics to Know|Start your collection here|Save this|4 PICKS||Swing/Big bands;Bebop/Fast and bright;Cool/Calm and smooth;Blues/Where it began",
      "Open jam|Jazz Jam Session|Bring your instrument and join in|Come play|WED 9PM|" ] },
    { tags: 'hiphop hip hop rap rapper music beats dance street urban cypher', theme: 'music', lines: [
      "Live show|Hip Hop Night|Rappers, DJs and a full dance floor|Get tickets|SAT 10PM|",
      "Open mic|Rap Cypher Open Mic|Sign up at the door, eight bars each|Join in|THU 8PM|Studio 9",
      "New mixtape|Street Stories Vol 2|Fifteen new tracks out now|Stream now|OUT NOW|",
      "Dance class|Hip Hop Dance Basics|Learn grooves and a full routine|Enrol now|6 WEEKS|",
      "Beat battle|Producers Beat Battle|Bring your best beats, the crowd picks the winner|Enter now|JUN 9|",
      "Workshop|Write Your First Verse|A friendly class on rhymes and flow|Book a spot|4 STEPS||Listen/Study the greats;Write/Every day;Rhyme/Inside and end;Perform/Out loud" ] },
    { tags: 'classical orchestra symphony music concert violin piano conductor choir chamber', theme: 'music', lines: [
      "Concert|An Evening with the Orchestra|Music by the great composers, played live|Book seats|SAT 7PM|City Concert Hall",
      "Season opening|Symphony Season 2027|Twelve concerts, one season pass|Buy a pass|12 CONCERTS|",
      "Family concert|Music for Little Ears|A short, fun concert for children|Get tickets|SUN 11AM|",
      "Chamber music|Strings by Candlelight|A string quartet in a quiet old church|Reserve|FRI 8PM|",
      "Programme|Tonight's Programme|Four pieces, one unforgettable night|See details|4 PIECES||Overture/Bright start;Concerto/Piano solo;Interval/Twenty minutes;Symphony/Big finish",
      "Join us|Community Orchestra Auditions|All instruments welcome|Apply now|MAR 3|" ] },
    { tags: 'guitar guitars guitarist acoustic electric music lessons strings chords band', theme: 'music', lines: [
      "Guitar lessons|Learn Guitar in Ten Weeks|For total beginners, guitar provided|Enrol now|10 WEEKS|",
      "Acoustic night|Unplugged Sessions|Just guitars and voices|Come along|WED 8PM|The Little Cafe",
      "Gear sale|Guitar Sale This Weekend|Up to thirty percent off|Shop now|30% OFF|",
      "Chords|Four Chords for Hundreds of Songs|Start here|Save this|4 CHORDS||G/Major;C/Major;D/Major;E Minor/Minor",
      "Guitar repair|Strings, Setups and Repairs|Same day restrings|Book a slot|FROM $20|",
      "Contest|Best Guitar Solo|Show us your solo and win a new guitar|Enter now|JUL 1|" ] },
    { tags: 'piano pianist keyboard music lessons concert recital keys classical', theme: 'music', lines: [
      "Piano lessons|Learn Piano at Any Age|Friendly lessons for children and adults|Book a trial|FIRST FREE|",
      "Recital|Spring Piano Recital|Our students play their best pieces|Come listen|APR 22|Music School Hall",
      "Solo concert|Moonlight Piano Evening|A quiet night of solo piano|Get tickets|FRI 8PM|",
      "Practice plan|Practise Smarter, Not Longer|Twenty minutes a day works|Save this|4 STEPS||Warm up/Scales;Slow/Hard bars first;Hands/Separate then together;Play/One full piece",
      "Piano bar|Live Piano Every Night|Requests welcome|Visit us|NIGHTLY|",
      "Sale|Digital Pianos on Sale|Free stand and bench this month|Shop now|FREE STAND|" ] },
    { tags: 'singing singer vocals voice choir music lessons song sing performance talent', theme: 'music', lines: [
      "Voice lessons|Find Your Voice|Singing lessons for every level|Book a trial|FIRST FREE|",
      "Choir|Join Our Community Choir|No audition, just a love of singing|Join us|TUE 7PM|",
      "Talent show|Sing Your Heart Out|Open singing contest with cash prizes|Sign up|JUN 15|",
      "Tips|Warm Up Your Voice|Five minutes before you sing|Save this|4 STEPS||Breathe/Slow and deep;Hum/Gentle start;Lip trill/Relax;Scales/Up and down",
      "Live tonight|Acoustic Singer Night|Three singers, one cozy room|Come along|FRI 8PM|",
      "New song|Hear My New Song|Out now everywhere|Listen now|OUT NOW|" ] },
    { tags: 'karaoke sing singing party night music bar fun friends microphone', theme: 'birthday', lines: [
      "Karaoke night|Sing Your Heart Out|Every Friday, all songs welcome|Join us|FRI 9PM|The Corner Bar",
      "Private room|Book a Karaoke Room|Up to twelve friends, three hours|Book now|$60|",
      "Contest|Karaoke Star Contest|Win dinner for four|Sign up|SAT 8PM|",
      "Party|Birthday Karaoke Party|Songs, snacks and a lot of noise|RSVP|SAT 7PM|",
      "Song list|Crowd Favourites|Songs everyone sings along to|Save this|4 PICKS||Pop/Big chorus;Rock/Air guitar;Duet/Bring a friend;Retro/Old favourite",
      "Happy hour|Half Price Songs Before Eight|Every weekday|Come early|50% OFF|" ] },
    { tags: 'paris france french eiffel travel europe city romance holiday trip', theme: 'travel', lines: [
      "Travel deal|Paris for Four Nights|Flights and hotel from one low price|Book now|FROM $699|",
      "City guide|A Weekend in Paris|What to see, eat and skip|Save this|4 STOPS||Morning/Market and coffee;Noon/River walk;Evening/Museum;Night/Dinner by the river",
      "Honeymoon|Paris in Spring|Romance, pastries and long walks|Plan your trip|APRIL|",
      "French class|Learn French Before You Go|Ten easy lessons for travellers|Join now|10 LESSONS|",
      "Photo tour|See Paris at Sunrise|A small group walking tour|Book a spot|6AM|",
      "Postcard|Greetings from Paris|Wish you were here||" ] },
    { tags: 'london england uk britain travel city trip europe holiday thames', theme: 'travel', lines: [
      "City break|Three Days in London|Museums, markets and the river|Plan your trip|3 DAYS|",
      "Travel deal|London Flights on Sale|Book by Sunday|Book now|FROM $399|",
      "Guide|London on a Budget|Great days that cost less|Save this|4 TIPS||Museums/Many are free;Travel/Use a day pass;Eat/Markets for lunch;Walk/Along the river",
      "Study abroad|Study in London|Open day for next year's students|Register|MAR 5|",
      "Tour|London by Night|An evening bus tour of the lights|Book now|8PM|",
      "Postcard|Hello from London|Rain, tea and the best views||" ] },
    { tags: 'dubai uae desert city skyline luxury travel holiday shopping arabia', theme: 'travel', lines: [
      "Travel deal|Five Nights in Dubai|Hotel, flights and a desert trip|Book now|FROM $899|",
      "Desert safari|Sunset in the Desert|Dune drive, dinner and stars|Book a seat|DAILY|",
      "Shopping festival|Big Shopping Days|Deals across the whole city|Plan your trip|JAN|",
      "Guide|Dubai in Four Days|Old and new in one trip|Save this|4 DAYS||Day 1/Old town;Day 2/Desert;Day 3/Beach;Day 4/Skyline",
      "Luxury stay|Wake Up Above the City|Rooms with skyline views|Book now|20% OFF|",
      "Postcard|Greetings from Dubai|Sun, sand and tall towers||" ] },
    { tags: 'goa beach india travel holiday party sea coast sunset vacation', theme: 'travel', lines: [
      "Beach break|Goa Is Calling|Sun, sea and slow days|Book now|FROM $299|",
      "Weekend trip|Four Days in Goa|Beaches, food and old churches|Plan your trip|4 DAYS|",
      "Beach party|Sunset Party on the Sand|Live DJ from six till late|Get passes|SAT 6PM|",
      "Guide|Goa Beyond the Beach|Things most people miss|Save this|4 IDEAS||Spice farm/Morning tour;Old town/Colourful streets;Waterfall/Day trip;Market/Night stalls",
      "Group trip|Friends Trip to Goa|Shared villa, pool and scooters|Join us|DEC 26|",
      "Postcard|Hello from Goa|Feet in the sand, heart at peace||" ] },
    { tags: 'japan tokyo japanese travel kyoto asia trip culture holiday temples', theme: 'travel', lines: [
      "Travel deal|Discover Japan|Ten days, three cities, one rail pass|Book now|FROM $1,499|",
      "Spring trip|Cherry Blossom Season|See Japan in pink|Plan your trip|APRIL|",
      "Guide|First Time in Tokyo|What to know before you go|Save this|4 TIPS||Rail pass/Buy before;Cash/Still useful;Quiet/On trains;Shoes/Off indoors",
      "Culture class|Learn Basic Japanese|Ten short lessons for travellers|Join now|10 LESSONS|",
      "Food tour|Tokyo Night Food Walk|Six stops, small group|Book a spot|7PM|",
      "Postcard|Hello from Japan|Old temples and bright lights||" ] },
    { tags: 'newyork new york nyc city usa america travel manhattan skyline trip', theme: 'travel', lines: [
      "City break|Four Days in New York|Big city, bigger memories|Plan your trip|4 DAYS|",
      "Travel deal|New York Flights on Sale|Book by Friday|Book now|FROM $499|",
      "Guide|New York on Foot|A full day walking route|Save this|4 STOPS||Morning/Central park;Noon/Bridge walk;Afternoon/Museum;Night/Rooftop view",
      "Broadway night|A Night in the City|Show, dinner and city lights|Book now|SAT|",
      "Study trip|Study Tour to New York|Ten days for students|Apply now|JUL|",
      "Postcard|Greetings from New York|The city that never sleeps||" ] },
    { tags: 'church christian christianity worship sunday service prayer faith jesus chapel', theme: 'nonprofit', lines: [
      "Sunday service|Join Us This Sunday|Worship, music and a warm welcome|All welcome|SUN 10AM|Grace Community Church",
      "Prayer night|An Evening of Prayer|Quiet time together|Come along|WED 7PM|",
      "Youth group|Friday Youth Night|Games, music and talks for teens|Join us|FRI 6PM|",
      "Choir|Church Choir Is Growing|New voices always welcome|Sign up|THU 7PM|",
      "Events|This Month at Church|Something for everyone|See all|4 EVENTS||Sunday/Service;Tuesday/Bible study;Thursday/Choir;Saturday/Food drive",
      "Faith|Love One Another|A simple word for every day||" ] },
    { tags: 'temple mandir hindu worship puja prayer pooja devotion faith spiritual', theme: 'festival', lines: [
      "Puja|Special Puja This Friday|All devotees are welcome|Join us|FRI 6PM|Shri Ram Mandir",
      "Temple festival|Annual Temple Utsav|Three days of prayers, music and prasad|All welcome|3 DAYS|",
      "Daily timings|Temple Darshan Timings|Plan your visit|Save this|4 TIMES||Morning/6 AM;Noon/12 PM;Evening/6 PM;Aarti/7 PM",
      "Bhajan night|Evening of Bhajans|Sing together with the temple group|Come along|SAT 7PM|",
      "Seva|Volunteer at the Temple|Help with food, cleaning and events|Sign up|WEEKENDS|",
      "Blessings|Peace and Blessings to All|With faith, all is possible||" ] },
    { tags: 'mosque masjid islam muslim prayer namaz jummah faith worship community', theme: 'festival', lines: [
      "Jummah|Friday Prayer|All brothers and sisters are welcome|Join us|FRI 1PM|Community Masjid",
      "Open day|Visit Our Mosque|Meet the community and ask questions|All welcome|SAT 11AM|",
      "Classes|Quran Classes for Children|Weekend classes with kind teachers|Enrol now|WEEKENDS|",
      "Prayer times|Daily Prayer Times|Updated every week|Save this|5 PRAYERS||Fajr/Dawn;Dhuhr/Noon;Asr/Afternoon;Maghrib/Sunset;Isha/Night",
      "Charity|Help Feed a Family|Give to our food drive this month|Donate|$25 FEEDS 4|",
      "Community|Peace Begins at Home|Kindness to all, always||" ] },
    { tags: 'knitting crochet yarn wool craft handmade sewing knit diy hobby', theme: 'education', lines: [
      "Craft circle|Knit and Chat Night|Bring your yarn and a friend|Join us|TUE 6PM|The Wool Shop",
      "Beginner class|Learn to Knit|Four weeks, needles and yarn included|Enrol now|4 WEEKS|",
      "Pattern|Easy Winter Scarf|Your first project in one weekend|Save this|4 STEPS||Cast on/30 stitches;Knit/Every row;Measure/Long enough;Bind off/Neat edge",
      "Yarn sale|Yarn Sale This Week|Up to forty percent off|Shop now|40% OFF|",
      "Handmade|Made with Love|Every piece knitted by hand|Shop now|HANDMADE|",
      "Crochet class|Crochet for Beginners|Learn the basic stitches|Book a spot|SAT 10AM|" ] },
    { tags: 'mechanic car repair garage auto service workshop vehicle engine maintenance', theme: 'business', lines: [
      "Car service|Full Car Service|Oil, filters and a full check|Book now|FROM $79|City Auto Garage",
      "Same day|Quick Repairs While You Wait|Brakes, batteries and tyres|Visit us|SAME DAY|",
      "Checklist|Before a Long Drive|Check these four things|Save this|4 CHECKS||Tyres/Pressure;Oil/Level;Lights/All working;Brakes/Feel firm",
      "Winter offer|Get Your Car Winter Ready|Free battery test with every service|Book now|FREE TEST|",
      "Hiring|Mechanics Wanted|Join a friendly garage team|Apply now|3 ROLES|",
      "Trust|Honest Work, Fair Prices|Family garage since 1998||" ] },
    { tags: 'engineer engineering engineers construction civil site building project technical', theme: 'business', lines: [
      "Hiring|Civil Engineers Wanted|Build the roads and bridges of tomorrow|Apply now|8 ROLES|",
      "Engineers day|Happy Engineers Day|Thank you to everyone who builds our world||",
      "Project update|Bridge Project on Track|Phase two complete this month|Read more|PHASE 2|",
      "Course|Site Safety for Engineers|A one day course with certificate|Book a seat|1 DAY|",
      "Steps|How a Project Gets Built|From idea to opening|Save this|4 STEPS||Plan/Survey and design;Approve/Permits;Build/On site;Inspect/Hand over",
      "Career talk|Why Study Engineering|A free talk for students and parents|Register|SAT 11AM|" ] },
    { tags: 'astronomy telescope stars space night sky galaxy stargazing planets moon science', theme: 'education', lines: [
      "Star party|Stargazing Night|Telescopes set up for everyone, all ages|Join us|SAT 9PM|Hilltop Park",
      "Astronomy club|Look Up Tonight|Monthly meetups for sky lovers|Join the club|1ST FRI|",
      "Sky guide|What to See This Month|No telescope needed for most|Save this|4 SIGHTS||Moon/Full on the 14th;Planet/Bright in the west;Meteors/Late night;Milky Way/Dark skies",
      "Workshop|Your First Telescope|How to pick and use one|Book a seat|SAT 4PM|",
      "Eclipse|Watch the Eclipse Together|Safe viewing glasses for all|RSVP|AUG 12|",
      "Science talk|Life of a Star|A free public talk|Register|THU 7PM|City Library" ] },
    { tags: 'farewell goodbye send off leaving retirement last day farewell party miss you', theme: 'event', lines: [
      "Farewell party|Goodbye and Good Luck|Join us to send off a dear friend|RSVP|FRI 5PM|Office lounge",
      "Last day|It's Not Goodbye, It's See You Soon|Thank you for everything||",
      "Send off|Farewell Lunch for Priya|Six great years, one last lunch|Join us|THU 1PM|",
      "Memories|Moments We Will Miss|A few favourites from our time together|See more|4 MEMORIES||First day/Nervous smiles;Big launch/Late nights;Team trip/Mountain hike;Last day/Hugs all round",
      "Retirement|Happy Retirement|Forty years of great work, now enjoy every day||",
      "Class farewell|Farewell to Our Seniors|A night of music and memories|Join us|SAT 6PM|" ] },
    { tags: 'newyear new year nye countdown fireworks celebration party resolution january', theme: 'holiday', lines: [
      "Countdown|New Year's Eve Party|Music, dinner and midnight fireworks|Get passes|DEC 31|",
      "Happy New Year|Cheers to a Fresh Start|Wishing you joy all year long||",
      "Resolutions|Five Goals for the New Year|Small steps, big year|Save this|5 GOALS||Move/Walk daily;Read/One book a month;Save/A little each week;Learn/A new skill;Rest/Sleep more",
      "Sale|New Year Sale|Up to fifty percent off storewide|Shop now|50% OFF|Jan 1 to 7",
      "Family night|Ring in the New Year at Home|Games, food and a big countdown|Join us|9PM|",
      "Greetings|Hello 2027|May this year be your best one yet||" ] },
    { tags: 'ship ships cruise boat sea ocean voyage port sailing travel', theme: 'travel', lines: [
      "Cruise deal|Seven Night Ocean Cruise|All meals and shows included|Book now|FROM $899|",
      "Set sail|Your Holiday Starts at Sea|Wake up somewhere new every day|Plan your trip|7 PORTS|",
      "Guide|First Cruise Checklist|Pack smart, sail happy|Save this|4 TIPS||Documents/In carry on;Seasick/Bring tablets;Dress/Layers;Excursions/Book early",
      "Harbour tour|Harbour Boat Tour|One hour around the old port|Book a seat|HOURLY|",
      "Careers|Work on a Cruise Ship|Jobs in food, service and fun|Apply now|50 ROLES|",
      "Postcard|Greetings from the Sea|Sun, salt and open water||" ] },
    { tags: 'waterfall waterfalls nature hike trek falls river forest travel adventure', theme: 'nature', lines: [
      "Day hike|Hike to the Hidden Falls|A six kilometre trail through the forest|Join the hike|SUN 7AM|",
      "Nature trip|Waterfall Weekend|Three falls, two days, one group|Book now|2 DAYS|",
      "Guide|Before You Go|Stay safe near falls|Save this|4 TIPS||Shoes/Good grip;Rocks/Can be slippery;Water/Check the flow;Group/Never go alone",
      "Monsoon trail|Falls at Their Best|Visit after the rain|Plan your trip|JUL TO SEP|",
      "Calm|Let It Flow|Some days you just need the sound of water||",
      "Photo walk|Shoot the Falls|A beginner photo walk|Book a spot|SAT 6AM|" ] },
    { tags: 'donut donuts doughnut doughnuts bakery sweet dessert glazed treat coffee', theme: 'food', lines: [
      "Fresh today|Donuts, Hot and Fresh|Glazed every morning at six|Visit us|6AM|The Donut Shop",
      "Deal|Dozen for the Price of Ten|Every Friday|Order now|12 FOR 10|",
      "New flavour|Maple Pecan Donut|Back for a short time|Try it today|NEW|",
      "Menu|Our Top Donuts|The ones that sell out first|See menu|TOP 4||Glazed/Classic;Chocolate/Rich;Sprinkle/Fun;Cream filled/Soft",
      "Party box|Donut Box for the Office|Twenty four mixed donuts|Order a box|$24|",
      "Donut day|Free Donut with Any Coffee|One day only|Come by|FREE|" ] },
    { tags: 'noodles ramen noodle soup asian food bowl restaurant japanese chinese', theme: 'food', lines: [
      "Ramen night|Hot Bowls, Cold Nights|Rich broth simmered for twelve hours|Order now|12 HRS|",
      "Lunch deal|Noodle Bowl and a Drink|Weekdays from noon to three|Grab yours|$10|Noodle House",
      "New on the menu|Spicy Miso Ramen|Hot, rich and very filling|Try it|NEW|",
      "Menu|Pick Your Bowl|Four bowls, all made fresh|See menu|4 BOWLS||Shoyu/Light;Miso/Rich;Spicy/Hot;Veggie/Clean",
      "Cooking class|Make Noodles by Hand|A fun evening class|Book a spot|SAT 6PM|",
      "Grand opening|New Noodle Bar in Town|Free egg on every bowl this week|Visit us|OPENING WEEK|" ] },
    { tags: 'steak steaks steakhouse grill beef dinner restaurant meat fine dining', theme: 'food', lines: [
      "Steak night|Steak and Fries Night|Every Wednesday|Book a table|WED|The Grill Room",
      "Date night|Steak Dinner for Two|Two steaks, sides and dessert|Reserve|$59|",
      "Guide|How to Cook a Perfect Steak|Simple steps at home|Save this|4 STEPS||Dry/Pat it dry;Season/Salt early;Sear/Very hot pan;Rest/Five minutes",
      "Chef special|Slow Aged Ribeye|Our best cut, while it lasts|Order now|LIMITED|",
      "Grand opening|New Steakhouse Opens|Free dessert all week|Visit us|OPENING WEEK|",
      "Menu|Choose Your Cut|Cooked how you like it|See menu|4 CUTS||Ribeye/Rich;Sirloin/Lean;Fillet/Tender;T bone/Big" ] },
    { tags: 'seafood fish prawns shrimp lobster oysters crab restaurant coast dinner', theme: 'food', lines: [
      "Fresh catch|Seafood Straight from the Boat|Caught this morning, cooked tonight|Book a table|FRESH|Harbour Kitchen",
      "Seafood feast|Seafood Platter for Two|Prawns, fish, mussels and more|Order now|$49|",
      "Weekend special|Garlic Butter Prawns|Only on weekends|Try it|SAT AND SUN|",
      "Market|Fish Market Open Daily|From the boats to your kitchen|Visit us|7AM|",
      "Menu|Today's Catch|Changes with the tide|See menu|4 DISHES||Grilled fish/Lemon;Prawns/Garlic;Mussels/White wine;Crab/Chilli",
      "Festival|Coastal Seafood Festival|Food stalls, music and cooking shows|Get passes|JUN 7|" ] },
    { tags: 'cocktail cocktails whisky whiskey bar drinks mocktail mixology happy hour lounge', theme: 'food', lines: [
      "Happy hour|Two for One Cocktails|Every day from five to seven|Come by|5 TO 7PM|The Rooftop Bar",
      "New menu|Summer Cocktail Menu|Eight new drinks, all fresh fruit|Try one|8 NEW|",
      "Masterclass|Mix Your Own Cocktails|Learn three classics in one evening|Book a spot|THU 7PM|",
      "Menu|Bar Favourites|What our regulars order|See menu|4 DRINKS||Mojito/Fresh mint;Old fashioned/Whisky;Margarita/Salt rim;Mocktail/No alcohol",
      "Whisky tasting|An Evening of Whisky|Five pours with a guide|Reserve|FRI 8PM|",
      "Rooftop|Drinks with a View|Open till late every weekend|Visit us|SAT|" ] },
    { tags: 'beer beers brewery craft pub bar drinks ale tasting oktoberfest', theme: 'food', lines: [
      "Tap takeover|Craft Beer Night|Twelve local beers on tap|Come by|FRI 7PM|The Hop Room",
      "Brewery tour|See How Beer Is Made|Tour and tasting included|Book a spot|SAT 3PM|",
      "Happy hour|Half Price Pints|Weekdays from four to six|Come early|50% OFF|",
      "Menu|On Tap This Week|Fresh from the brewery|See all|4 BEERS||Lager/Crisp;Pale ale/Hoppy;Wheat/Light;Stout/Dark",
      "Beer festival|Autumn Beer Festival|Forty brewers, one weekend|Get passes|OCT 10|",
      "Game night|Pub Quiz and Pints|Teams of up to six|Join in|TUE 8PM|" ] },
    { tags: 'plumber plumbing pipes leak repair home service handyman water bathroom', theme: 'business', lines: [
      "Plumbing|Leaks Fixed Today|Fast, tidy and fairly priced|Call now|SAME DAY|City Plumbing",
      "Emergency|Burst Pipe? We're On the Way|Open every hour of every day|Call now|24/7|",
      "Services|What We Fix|No job too small|See all|4 SERVICES||Leaks/Taps and pipes;Drains/Blocked or slow;Heaters/Hot water;Bathrooms/New fittings",
      "Winter tip|Protect Your Pipes This Winter|A free check before the cold|Book now|FREE CHECK|",
      "Hiring|Plumbers Wanted|Steady work and good pay|Apply now|4 ROLES|",
      "Trust|Licensed and Insured|Twenty years of happy homes||" ] },
    { tags: 'electrician electrical wiring power repair home service lights safety electric', theme: 'business', lines: [
      "Electrician|Safe, Certified Electrical Work|Homes and shops, big or small|Book now|CERTIFIED|Bright Spark Electric",
      "Emergency|Power Out? Call Us|Fast help day or night|Call now|24/7|",
      "Services|What We Do|Done right the first time|See all|4 SERVICES||Wiring/New and old;Lights/Inside and out;Panels/Upgrades;Safety/Full checks",
      "Safety tip|Check Your Smoke Alarms|Test them once a month|Learn more|MONTHLY|",
      "Offer|Free Home Safety Check|With any job this month|Book now|FREE|",
      "Hiring|Apprentice Electricians|Learn while you earn|Apply now|3 ROLES|" ] },
    { tags: 'laundry laundromat dry cleaning wash clothes ironing service fresh clean', theme: 'business', lines: [
      "Laundry|Fresh Clothes, Zero Effort|Pickup and delivery in one day|Book a pickup|24 HRS|Fresh Fold Laundry",
      "Offer|First Wash Free|For new customers this month|Try us|FREE|",
      "Services|What We Clean|Care for every fabric|See all|4 SERVICES||Wash and fold/By the kilo;Dry clean/Suits and dresses;Ironing/Crisp shirts;Shoes/Like new",
      "Laundromat|Open Every Day|Twenty machines, free wifi|Visit us|7AM TO 11PM|",
      "Tips|Make Clothes Last Longer|Small habits, big savings|Save this|4 TIPS||Cold/Wash cool;Inside out/Darks;Air dry/When you can;Sort/By colour",
      "Student deal|Student Laundry Pass|Ten washes, one low price|Buy a pass|$30|" ] },
    { tags: 'truck trucks trucking logistics transport freight delivery cargo driver haulage', theme: 'business', lines: [
      "Logistics|Freight That Arrives on Time|Across the country, every day|Get a quote|ON TIME|Road Line Logistics",
      "Hiring|Truck Drivers Wanted|Good pay and home most weekends|Apply now|20 ROLES|",
      "Services|How We Move Your Goods|Simple and safe|See all|4 SERVICES||Full loads/Big orders;Part loads/Share a truck;Cold chain/Fresh goods;Tracking/Live updates",
      "Safety|Drive Safe, Arrive Safe|Rest every two hours on long trips||",
      "Fleet|Fifty New Trucks on the Road|Cleaner, quieter, faster|Read more|50 TRUCKS|",
      "Moving day|Need a Truck to Move?|Truck and two helpers|Book now|FROM $99|" ] },
    { tags: 'motorcycle bike bikes biker motorbike ride riding road trip rally adventure', theme: 'sports', lines: [
      "Group ride|Sunday Morning Ride|Two hundred kilometres of open road|Join the ride|SUN 6AM|Meet at the old fuel station",
      "Bike rally|Riders Rally 2027|Bikes, music and food|Get passes|MAR 15|",
      "Checklist|Before Every Ride|Four quick checks|Save this|4 CHECKS||Tyres/Pressure;Brakes/Front and back;Lights/Working;Gear/Helmet on",
      "Service|Bike Service Special|Full service and wash|Book now|$49|",
      "Riding course|Learn to Ride Safely|Weekend course for new riders|Enrol now|2 DAYS|",
      "Road trip|Mountain Ride Weekend|Three days, five passes|Join us|3 DAYS|" ] },
    { tags: 'skateboard skate skating skater skatepark board street sport youth', theme: 'sports', lines: [
      "Skate jam|Summer Skate Jam|Contests, music and free pizza|Join in|SAT 2PM|City Skatepark",
      "Lessons|Learn to Skate|Kids and adults, boards provided|Book a lesson|FIRST FREE|",
      "Tricks|First Five Tricks|Start here|Save this|5 TRICKS||Push/Find balance;Turn/Lean;Ollie/Pop and jump;Manual/Two wheels;Drop in/Be brave",
      "Shop|New Decks In Store|Boards, wheels and shoes|Shop now|NEW|",
      "Contest|Best Trick Contest|Cash prizes for every age group|Enter now|JUL 9|",
      "Park opening|New Skatepark Opens|Come ride the bowl|Join us|SUN 10AM|" ] },
    { tags: 'climbing climb rock climber bouldering wall gym mountain adventure outdoors', theme: 'sports', lines: [
      "Climbing gym|Try Bouldering|First visit with shoes included|Book now|$15|Up Wall Gym",
      "Outdoor trip|Rock Climbing Weekend|Guides and gear included|Join us|2 DAYS|",
      "Tips|Climb Better Today|Simple tips for new climbers|Save this|4 TIPS||Feet/Look down first;Arms/Keep them straight;Rest/Shake out;Plan/Read the route",
      "Kids club|Climbing for Kids|Safe fun every Saturday|Sign up|SAT 10AM|",
      "Competition|Boulder Bash|Climb as many routes as you can|Enter now|APR 20|",
      "Mindset|One Hold at a Time|Every summit starts with one step||" ] },
    { tags: 'tattoo tattoos ink artist studio art body design piercing', theme: 'fashion', lines: [
      "Tattoo studio|Custom Tattoos by Appointment|Your idea, our art|Book now|BOOKINGS OPEN|Black Line Studio",
      "Flash day|Flash Tattoo Day|Small designs at set prices|Walk in|SAT 11AM|",
      "Aftercare|Caring for a New Tattoo|Heal it right|Save this|4 STEPS||Wash/Gently;Moisturise/Thin layer;Sun/Keep it covered;Wait/No swimming",
      "Guest artist|Guest Artist This Month|Fine line and colour work|Book a slot|LIMITED|",
      "Gift card|Tattoo Gift Cards|Give art they will keep forever|Buy now|FROM $50|",
      "Portfolio|See Our Work|New pieces every week|View all|NEW|" ] },
    { tags: 'saree sari ethnic wear indian traditional fashion silk festive wedding clothing', theme: 'fashion', lines: [
      "New collection|Silk Sarees for the Season|Handwoven, rich colours|Shop now|NEW|Rang Mahal",
      "Festive sale|Saree Sale|Up to forty percent off|Shop now|40% OFF|This weekend",
      "Styling|Five Ways to Drape a Saree|Same saree, new look|Save this|5 STYLES||Classic/Nivi;Butterfly/Light pleats;Pant/Modern;Belted/Party;Gown/Easy",
      "Wedding wear|Bridal Saree Collection|Made for your big day|Book a visit|BY APPOINTMENT|",
      "Handloom|Made by Hand, Made to Last|Support local weavers||",
      "Exhibition|Saree Exhibition|Two hundred designs under one roof|Visit us|FRI TO SUN|" ] },
    { tags: 'handbag handbags bag bags purse accessories fashion leather style shopping', theme: 'fashion', lines: [
      "New in|Handbags for Every Day|Soft leather, simple shapes|Shop now|NEW|",
      "Sale|Bag Sale This Weekend|Up to thirty percent off|Shop now|30% OFF|",
      "Guide|Which Bag Do You Need?|Pick by your day|Save this|4 BAGS||Tote/Work;Crossbody/Travel;Clutch/Evening;Backpack/Weekend",
      "Gift|The Perfect Gift|Free gift wrap on every bag|Shop now|FREE WRAP|",
      "Handmade|Made by Hand in Small Batches|Each bag tells a story||",
      "Launch|Meet the City Tote|Fits a laptop and your whole day|Pre order|LAUNCH|" ] },
    { tags: 'insurance policy cover health life car home protection claim finance', theme: 'business', lines: [
      "Peace of mind|Cover for What Matters Most|Health, home and car in one plan|Get a quote|FREE QUOTE|",
      "Family plan|Protect Your Family|Simple life cover from a few dollars a month|Learn more|FROM $9|",
      "Guide|Which Cover Do You Need?|Start with the basics|Save this|4 TYPES||Health/Doctor bills;Life/Family support;Home/Damage and theft;Car/Accidents",
      "Claims|Claims Made Simple|Most claims settled in a week|See how|7 DAYS|",
      "Renewal|Time to Renew Your Policy|Renew by the end of the month and save|Renew now|10% OFF|",
      "Talk to us|Free Insurance Check Up|Fifteen minutes with an advisor|Book a call|15 MIN|" ] },
    { tags: 'tax taxes return filing income accountant finance deadline refund money', theme: 'business', lines: [
      "Tax season|File Your Taxes Stress Free|We do the forms, you relax|Book now|FROM $49|",
      "Deadline|Tax Deadline Is Coming|Don't leave it to the last day|Start now|APR 15|",
      "Checklist|What to Bring|Have these ready before you file|Save this|4 ITEMS||Income/Salary slips;Bank/Interest letters;Receipts/Deductions;ID/Tax number",
      "Refund|Get Every Dollar Back|We look for every deduction|Book a slot|FREE CHECK|",
      "Small business|Tax Help for Small Business|Monthly plans that fit|Learn more|FROM $29|",
      "Workshop|Taxes Explained in One Hour|A free evening class|Register|THU 7PM|" ] },
    { tags: 'accounting accountant bookkeeping finance books audit business payroll money numbers', theme: 'business', lines: [
      "Accounting|Books Done, Every Month|Bookkeeping for small business|Get a quote|MONTHLY|Clear Ledger",
      "Services|How We Help|One team for your numbers|See all|4 SERVICES||Bookkeeping/Monthly;Payroll/On time;Tax/Filed right;Reports/Easy to read",
      "Hiring|Junior Accountant Wanted|Grow with a friendly team|Apply now|2 ROLES|",
      "Tip|Keep Receipts Digital|Snap a photo the day you pay|Learn more|TIP|",
      "Free call|Talk to an Accountant|Thirty minutes, no charge|Book a call|30 MIN|",
      "Year end|Year End Made Easy|We close the books for you|Start now|DEC 31|" ] },
    { tags: 'loan loans home loan mortgage finance bank house car personal money', theme: 'realestate', lines: [
      "Home loan|Your Dream Home Is Closer|Low rates on new home loans|Check rates|FROM 6.9%|",
      "Approval|Quick Loan Approval|Most answers in two days|Apply now|48 HRS|",
      "Steps|How to Get a Home Loan|Four simple steps|Save this|4 STEPS||Check/Your budget;Compare/Rates;Apply/With papers;Move in/Get the keys",
      "Refinance|Pay Less Each Month|Move your loan and save|Learn more|SAVE MORE|",
      "Car loan|Drive Home Today|Simple car loans for new and used cars|Apply now|FROM 7.5%|",
      "Advice|Free Loan Advice|Talk to an expert first|Book a call|FREE|" ] },
    { tags: 'investment invest investing stocks finance money savings wealth market growth', theme: 'business', lines: [
      "Investing|Start Investing Today|Small amounts, big habits|Learn more|FROM $10|",
      "Webinar|Investing for Beginners|A free online class|Register|THU 7PM|",
      "Basics|Four Rules of Investing|Keep it simple|Save this|4 RULES||Start early/Time helps;Spread/Many baskets;Steady/Invest monthly;Patience/Think long term",
      "Planning|Plan for Your Future|Talk to a financial planner|Book a call|FREE CALL|",
      "Report|Market Update This Week|Five things to know|Read more|5 THINGS|",
      "Quote|Grow Your Money Slowly and Surely|Patience is the best strategy||" ] },
    { tags: 'crypto cryptocurrency bitcoin blockchain digital coins finance trading web3', theme: 'tech', lines: [
      "Crypto basics|Crypto Explained Simply|A free beginners class|Register|THU 7PM|",
      "Webinar|What Is Blockchain?|One hour, no jargon|Join online|FREE|",
      "Safety|Stay Safe With Crypto|Simple habits that protect you|Save this|4 TIPS||Wallet/Keep it private;Scams/Too good is fake;Research/Before you buy;Risk/Only what you can lose",
      "Meetup|Crypto Meetup Night|Talks, questions and snacks|RSVP|FRI 7PM|Tech Hub",
      "News|This Week in Crypto|Short updates every Monday|Subscribe|WEEKLY|",
      "Course|Learn Blockchain Development|Eight week online course|Enrol now|8 WEEKS|" ] },
    { tags: 'comedy comedian standup stand up funny laugh show night open mic jokes', theme: 'event', lines: [
      "Comedy night|Stand Up Comedy Night|Five comics, one big laugh|Get tickets|FRI 9PM|The Laugh Room",
      "Open mic|Comedy Open Mic|Five minutes, first come first served|Sign up|WED 8PM|",
      "Special|An Evening of Laughter|A full show from our headliner|Book seats|SAT 8PM|",
      "Workshop|Write Your First Joke|A fun class for new comics|Book a spot|4 STEPS||Notice/Daily life;Write/The setup;Twist/The punchline;Try/On stage",
      "Comedy tour|Laugh Out Loud Tour|Twelve cities this summer|Get tickets|12 CITIES|",
      "Quote|Laughter Is the Best Medicine|Take a dose every day||" ] },
    { tags: 'horror scary spooky haunted fear thriller night halloween ghost movie', theme: 'event', lines: [
      "Horror night|Scream Night Marathon|Three scary films, one long night|Get tickets|FRI 10PM|",
      "Haunted house|Enter If You Dare|A walk through haunted rooms|Book a slot|OCT 31|",
      "Story night|Ghost Stories by the Fire|Bring a torch and a brave friend|Join us|SAT 9PM|",
      "Watch list|Five Scary Films to Watch|Not for the faint of heart|Save this|5 FILMS||Haunted/House;Monster/In the dark;Psychological/Mind games;Classic/Black and white;Funny/Scary but fun",
      "Escape room|Can You Escape?|Sixty minutes, one dark room|Book now|60 MIN|",
      "New book|The House on Hollow Hill|A new horror novel, out now|Read now|OUT NOW|" ] },
    { tags: 'museum museums gallery history art exhibition culture visit heritage tour', theme: 'education', lines: [
      "Exhibition|New Exhibition Opens|Two thousand years of history|Visit us|OPENS SAT|City Museum",
      "Free day|Free Entry Sunday|First Sunday of every month|Plan a visit|FREE|",
      "Guide|Make the Most of Your Visit|Small tips, big day|Save this|4 TIPS||Early/Fewer crowds;Map/Pick three rooms;Audio guide/Learn more;Cafe/Take a break",
      "Kids day|Museum Explorers for Kids|Hands on fun every Saturday|Sign up|SAT 10AM|",
      "Night at the museum|Late Opening Fridays|Drinks, talks and music|Book now|FRI 7PM|",
      "Tour|Guided Highlights Tour|One hour with an expert|Book a spot|DAILY 11AM|" ] },
    { tags: 'playground park kids children play outdoor fun swings slide family', theme: 'kids', lines: [
      "Playground|New Playground Is Open|Slides, swings and a climbing tower|Come play|OPEN NOW|Green Park",
      "Play date|Saturday Play Date|Meet other families at the park|Join us|SAT 10AM|",
      "Safety|Safe Play Tips|For happy little climbers|Save this|4 TIPS||Shoes/Closed toe;Sun/Hat and water;Watch/Stay close;Turns/Share the slide",
      "Summer fun|Park Games Day|Races, bubbles and ice cream|Join us|SUN 3PM|",
      "Fundraiser|Help Build a Playground|Every gift adds a swing|Donate|$5,000 GOAL|",
      "Quote|Play Is How Children Learn||" ] },
    { tags: 'picnic picnics park outdoor lunch blanket summer friends family food', theme: 'food', lines: [
      "Picnic day|Picnic in the Park|Bring a blanket and a dish to share|Join us|SUN 12PM|Riverside Park",
      "Picnic basket|Ready Made Picnic Baskets|Food, drinks and a blanket for two|Order now|$39|",
      "Checklist|Pack the Perfect Picnic|Don't forget these|Save this|4 ITEMS||Blanket/Big and soft;Snacks/Easy to share;Drinks/Cold;Bag/For rubbish",
      "Family picnic|Community Family Picnic|Games for kids, music for all|RSVP|SAT 11AM|",
      "Date idea|Sunset Picnic for Two|Simple and sweet||",
      "Recipe|Easy Picnic Sandwiches|Ready in ten minutes|Save this|10 MIN|" ] },
    { tags: 'drone drones aerial flying camera photography video tech pilot sky', theme: 'tech', lines: [
      "Drone class|Learn to Fly a Drone|Beginner class with practice drones|Enrol now|SAT 9AM|",
      "Aerial photos|See Your Home From Above|Aerial photos and video|Book a shoot|FROM $99|",
      "Rules|Fly Safe and Legal|Know these before you fly|Save this|4 RULES||Height/Stay low;Distance/Away from airports;Sight/Keep it in view;People/Not over crowds",
      "Drone race|Drone Racing Cup|Fast, loud and fun to watch|Get tickets|MAY 21|",
      "Launch|Meet Our New Drone|Lighter, longer flights|Shop now|NEW|",
      "Services|Drone Surveys for Builders|Fast maps of any site|Get a quote|SAME WEEK|" ] },
    { tags: 'curry curries indian food spicy restaurant dinner gravy masala takeaway', theme: 'food', lines: [
      "Curry night|All You Can Eat Curry|Every Thursday, six curries to try|Book a table|THU|Spice Route Kitchen",
      "Chef special|Butter Chicken, Our Way|Slow cooked, rich and creamy|Order now|BEST SELLER|",
      "Menu|Curries on the Menu|From mild to very hot|See menu|4 CURRIES||Korma/Mild;Butter chicken/Medium;Rogan josh/Warm;Vindaloo/Hot",
      "Cooking class|Cook a Curry at Home|Spices, tips and a full meal|Book a spot|SAT 5PM|",
      "Takeaway|Curry for Four|Two curries, rice and breads|Order now|$35|",
      "Thali|Lunch Thali|Three curries, rice, bread and dessert|Grab yours|$12|" ] },
    { tags: 'biryani pulao rice indian food hyderabadi dum spicy restaurant feast', theme: 'food', lines: [
      "Biryani|Real Dum Biryani|Slow cooked in a sealed pot|Order now|DUM COOKED|Biryani House",
      "Weekend feast|Family Biryani Pack|Serves four with raita and salan|Order now|$32|",
      "Menu|Choose Your Biryani|All cooked fresh every day|See menu|4 TYPES||Chicken/Classic;Mutton/Rich;Veg/Fragrant;Egg/Simple",
      "Festival|Biryani Festival|Ten styles from across the country|Visit us|FRI TO SUN|",
      "Party order|Biryani for Your Party|Big pots for big groups|Order now|SERVES 20|",
      "Deal|Free Dessert With Every Biryani|This week only|Order now|FREE|" ] },
    { tags: 'dosa idli south indian breakfast food sambar chutney crispy restaurant', theme: 'food', lines: [
      "Breakfast|Crispy Dosa Mornings|Served hot from seven|Visit us|7AM|Udupi Corner",
      "Menu|Our Dosa Menu|Crisp, light and filling|See menu|4 DOSAS||Plain/Classic;Masala/Potato;Rava/Crunchy;Cheese/Kids love it",
      "Combo|Idli, Vada and Coffee|The perfect start|Order now|$6|",
      "Recipe|Make Dosa Batter at Home|Soak, grind, rest|Save this|3 STEPS|",
      "Weekend|South Indian Brunch|All you can eat every Sunday|Book a table|SUN 9AM|",
      "Grand opening|New Dosa Cafe Opens|Free filter coffee all week|Visit us|OPENING WEEK|" ] },
    { tags: 'samosa samosas snack indian street food tea time fried chaat', theme: 'food', lines: [
      "Snack time|Hot Samosas, Fresh Batches|Every hour from noon|Grab one|$1 EACH|Chaat Corner",
      "Tea time|Samosa and Chai Combo|The perfect evening break|Order now|$3|",
      "Party pack|Samosas for Your Party|Fifty pieces with chutneys|Order now|50 PCS|",
      "Fillings|Pick Your Filling|All made fresh daily|See menu|4 KINDS||Potato/Classic;Paneer/Soft;Keema/Meaty;Corn cheese/New",
      "Rainy day|Rain Outside, Samosa Inside|Warm treats for cold days||",
      "Recipe|Crispy Samosa at Home|Easy step by step|Save this|4 STEPS||Dough/Firm;Filling/Spiced;Fold/Cone shape;Fry/Low heat" ] },
    { tags: 'chai tea masala chai cutting cafe drink hot cup morning break', theme: 'food', lines: [
      "Chai time|Fresh Masala Chai|Brewed with ginger and spices|Visit us|ALL DAY|The Chai Stop",
      "Offer|Second Chai Free|Every afternoon from three to five|Come by|2 FOR 1|",
      "Menu|Our Chai Menu|Something for every mood|See menu|4 CHAIS||Masala/Spiced;Ginger/Strong;Cardamom/Fragrant;Iced/Cool",
      "Recipe|Perfect Chai at Home|Four simple steps|Save this|4 STEPS||Boil/Water and spices;Tea/Strong leaves;Milk/Full cream;Sugar/To taste",
      "Grand opening|New Chai Cafe Opens|Free snack with every cup|Visit us|OPENING WEEK|",
      "Quote|Life Happens, Chai Helps||" ] },
    { tags: 'croissant croissants bakery pastry french breakfast cafe bread butter fresh', theme: 'food', lines: [
      "Fresh today|Butter Croissants Fresh at Seven|Baked in small batches all morning|Visit us|7AM|Le Petit Four",
      "Breakfast deal|Croissant and Coffee|Our favourite way to start the day|Order now|$5|",
      "Menu|Croissant Flavours|Flaky in every bite|See menu|4 KINDS||Plain/Classic;Almond/Sweet;Chocolate/Rich;Ham cheese/Savoury",
      "Baking class|Learn to Make Croissants|A weekend pastry class|Book a spot|SAT 9AM|",
      "Weekend box|Six Croissants to Share|Fresh for weekend brunch|Order now|$15|",
      "New|Pistachio Croissant|Back for the season|Try it|NEW|" ] },
    { tags: 'pancake pancakes breakfast brunch syrup cafe sweet fluffy morning stack', theme: 'food', lines: [
      "Brunch|Fluffy Pancake Brunch|Every weekend from nine|Book a table|SAT AND SUN|",
      "Pancake day|Pancakes All Day|Toppings bar included|Come by|TUE|",
      "Menu|Stack It Your Way|Choose a topping|See menu|4 STACKS||Classic/Butter and syrup;Berry/Fresh fruit;Choco/Chocolate sauce;Banana/And nuts",
      "Recipe|Easy Fluffy Pancakes|Ten minutes, one bowl|Save this|10 MIN|",
      "Kids eat free|Kids Eat Free on Sundays|One kids stack with every adult meal|Visit us|SUN|",
      "Quote|Weekend Plans: Pancakes||" ] },
    { tags: 'waffle waffles breakfast dessert brunch belgian sweet cafe treat', theme: 'food', lines: [
      "Waffle bar|Build Your Own Waffle|Pick a base and pile on toppings|Visit us|DAILY|The Waffle Spot",
      "Offer|Waffle and Shake Combo|Every afternoon|Order now|$8|",
      "Menu|Waffle Favourites|Crisp outside, soft inside|See menu|4 WAFFLES||Classic/Butter and honey;Berry/Cream;Choco/Ice cream;Savoury/Fried chicken",
      "New|Red Velvet Waffle|For a short time only|Try it|NEW|",
      "Brunch|Sunday Waffle Brunch|With coffee refills|Book a table|SUN 10AM|",
      "Party|Waffle Party Pack|Batter, toppings and fun|Order now|SERVES 10|" ] },
    { tags: 'cookies cookie baking bakery sweet treats homemade dessert chocolate chip', theme: 'food', lines: [
      "Fresh baked|Warm Cookies Every Hour|Soft inside, crisp edges|Visit us|HOURLY|Crumb and Co",
      "Gift box|Cookie Gift Box|A dozen cookies in a pretty box|Order now|$18|",
      "Menu|Cookie Flavours|Baked fresh today|See menu|4 KINDS||Choc chip/Classic;Oatmeal/Raisin;Double choc/Rich;Peanut butter/Nutty",
      "Baking class|Bake Cookies with Kids|A fun family class|Book a spot|SAT 2PM|",
      "Bake sale|Charity Bake Sale|All money goes to the shelter|Come by|SAT 10AM|",
      "Recipe|Best Chocolate Chip Cookies|Easy and always good|Save this|12 COOKIES|" ] },
    { tags: 'momos dumplings momo dimsum steamed snack street food nepali chinese', theme: 'food', lines: [
      "Momo time|Steamed Momos, Hot and Juicy|Served with spicy chutney|Order now|8 PIECES|Momo Junction",
      "Combo|Momo Platter for Two|Steamed, fried and tandoori|Order now|$14|",
      "Menu|Pick Your Momos|Made fresh all day|See menu|4 KINDS||Veg/Classic;Chicken/Juicy;Paneer/Soft;Chocolate/Dessert",
      "Deal|Momo Mondays|Buy one plate, get one free|Come by|2 FOR 1|",
      "Party order|Momos for the Party|One hundred pieces with dips|Order now|100 PCS|",
      "Winter|Cold Weather, Hot Momos||" ] },
    { tags: 'kebab kebabs grill skewers tikka bbq street food middle eastern meat', theme: 'food', lines: [
      "Grill night|Kebab Night|Charcoal grilled skewers and warm bread|Book a table|FRI|Kebab Corner",
      "Platter|Mixed Kebab Platter|Six kinds for sharing|Order now|$28|",
      "Menu|Fresh off the Grill|Choose your kebab|See menu|4 KEBABS||Chicken tikka/Smoky;Seekh/Spiced;Paneer/Veg;Lamb/Rich",
      "Wrap deal|Kebab Wrap and Drink|Quick lunch, big taste|Grab one|$8|",
      "Catering|Kebabs for Your Event|Live grill at your party|Get a quote|LIVE GRILL|",
      "New|Peri Peri Chicken Skewers|Hot and new|Try it|NEW|" ] },
    { tags: 'tacos taco mexican food street food tortilla restaurant spicy fiesta', theme: 'food', lines: [
      "Taco Tuesday|Tacos for Two Dollars|Every Tuesday, all day|Come by|$2 EACH|Casa Verde",
      "Menu|Taco Favourites|Soft corn tortillas, fresh fillings|See menu|4 TACOS||Chicken/Grilled;Beef/Slow cooked;Fish/Crispy;Veg/Beans",
      "Party|Taco Bar for Your Party|We bring the fillings, you bring friends|Book now|SERVES 20|",
      "Fiesta|Mexican Food Fiesta|Music, food and fun|Join us|SAT 6PM|",
      "New|Spicy Paneer Taco|A new twist|Try it|NEW|",
      "Recipe|Easy Fish Tacos|Ready in twenty minutes|Save this|20 MIN|" ] },
    { tags: 'ballet ballerina dance dancer classical performance recital stage studio class', theme: 'event', lines: [
      "Ballet recital|Spring Ballet Recital|Our young dancers on the big stage|Get tickets|APR 26|Town Hall Theatre",
      "Classes|Ballet for Little Dancers|Ages four to eight|Enrol now|SAT 10AM|",
      "Performance|A Winter Ballet Evening|A classic story told in dance|Book seats|DEC 14|",
      "Basics|Five Ballet Positions|Where every dancer starts|Save this|5 POSITIONS||First/Heels together;Second/Feet apart;Third/Heel to arch;Fourth/One in front;Fifth/Crossed",
      "Adult ballet|Never Too Late for Ballet|Beginner classes for adults|Book a trial|FIRST FREE|",
      "Quote|Dance Like Nobody Is Watching||" ] },
    { tags: 'salsa ballroom dance dancing couple tango latin class social night', theme: 'event', lines: [
      "Salsa night|Latin Dance Social|Live band and a free beginners class|Join us|FRI 8PM|Studio Rhythm",
      "Classes|Learn Salsa in Six Weeks|No partner needed|Enrol now|6 WEEKS|",
      "Couples|Wedding Dance Lessons|Look great on your first dance|Book now|3 LESSONS|",
      "Steps|Your First Salsa Steps|Start with these|Save this|4 STEPS||Basic/Forward and back;Side/Left and right;Turn/Right turn;Style/Have fun",
      "Ballroom|Ballroom Dance Evening|Waltz, tango and more|Get tickets|SAT 7PM|",
      "Contest|Dance Off Night|Couples battle for the trophy|Enter now|MAY 2|" ] },
    { tags: 'bhangra punjabi dance dhol folk festival music celebration wedding culture', theme: 'festival', lines: [
      "Bhangra night|Bhangra and Dhol Night|Dance till you drop|Get passes|SAT 8PM|",
      "Classes|Learn Bhangra|Fun, high energy classes for all ages|Enrol now|8 WEEKS|",
      "Wedding|Bhangra for Your Wedding|Group routines for the sangeet|Book now|PACKAGES|",
      "Moves|Five Bhangra Moves|Start dancing tonight|Save this|5 MOVES||Shoulders/Up and down;Jump/Both feet;Arms/Up high;Step/Side to side;Smile/Always",
      "Festival|Punjabi Culture Fest|Food, music and dance|Join us|APR 13|",
      "Celebrate|Let the Dhol Play||" ] },
    { tags: 'violin violinist strings music lessons classical concert orchestra instrument', theme: 'music', lines: [
      "Violin lessons|Learn the Violin|Kind teachers, all ages|Book a trial|FIRST FREE|",
      "Recital|Violin Students Recital|An afternoon of strings|Come listen|SUN 3PM|",
      "Concert|Violin by Candlelight|Famous pieces in a quiet hall|Get tickets|FRI 8PM|",
      "Tips|Practise the Violin Well|Little and often|Save this|4 TIPS||Tune/Every time;Bow/Straight;Slow/Then faster;Listen/Record yourself",
      "Sale|Student Violins on Sale|Case and bow included|Shop now|FROM $149|",
      "Quote|Where Words Fail, Music Speaks||" ] },
    { tags: 'edm dj electronic music party club rave festival night dance techno', theme: 'music', lines: [
      "Club night|EDM Night|Three DJs, lights and lasers|Get tickets|SAT 10PM|Pulse Club",
      "Festival|Electronic Music Festival|Two stages, one long weekend|Get passes|AUG 22|",
      "DJ class|Learn to DJ|Mixing basics in four weeks|Enrol now|4 WEEKS|",
      "Lineup|Tonight's Lineup|All night long|See all|4 SETS||10PM/Opener;11PM/House;1AM/Headliner;3AM/Closing",
      "New mix|New Mix Out Now|One hour of fresh tracks|Listen now|OUT NOW|",
      "Book a DJ|DJ for Your Party|Weddings, birthdays and events|Get a quote|BOOK NOW|" ] },
    { tags: 'opera singer singing classical music stage performance theatre voice concert', theme: 'music', lines: [
      "Opera night|A Night at the Opera|A classic story in song|Book seats|SAT 7PM|City Opera House",
      "Gala|Opera Gala Evening|The greatest arias in one night|Get tickets|FRI 8PM|",
      "Intro|Opera for Beginners|A short talk before the show|Register|6PM|",
      "Season|This Season's Operas|Four nights to remember|See all|4 SHOWS||Autumn/Comedy;Winter/Tragedy;Spring/Romance;Summer/Gala",
      "Students|Student Tickets for Ten Dollars|Under twenty five|Book now|$10|",
      "Quote|Music Is the Voice of the Heart||" ] },
    { tags: 'bali indonesia island travel beach temples rice terraces tropical holiday', theme: 'travel', lines: [
      "Travel deal|Seven Nights in Bali|Villa, flights and tours|Book now|FROM $799|",
      "Retreat|Bali Yoga Retreat|Rest, move and eat well|Join us|6 DAYS|",
      "Guide|Bali in Five Days|Beaches, temples and rice fields|Save this|5 DAYS||Day 1/Beach;Day 2/Temples;Day 3/Rice terraces;Day 4/Waterfalls;Day 5/Sunset",
      "Honeymoon|Honeymoon in Bali|Private pool villas|Plan your trip|20% OFF|",
      "Group trip|Friends Trip to Bali|Shared villa and scooters|Join us|AUG|",
      "Postcard|Hello from Bali|Island time all the time||" ] },
    { tags: 'thailand bangkok thai travel asia beach street food temples holiday trip', theme: 'travel', lines: [
      "Travel deal|Thailand for Ten Days|City, islands and food|Book now|FROM $899|",
      "Food tour|Bangkok Street Food Night|Eight stops, small group|Book a spot|7PM|",
      "Guide|First Time in Thailand|Good to know|Save this|4 TIPS||Temples/Cover shoulders;Money/Carry cash;Transport/Use tuk tuks;Water/Bottled only",
      "Islands|Island Hopping Week|Four islands, one boat|Join us|7 DAYS|",
      "Festival|Water Festival Trip|Celebrate the new year in April|Plan your trip|APRIL|",
      "Postcard|Greetings from Thailand|Smiles everywhere||" ] },
    { tags: 'singapore city travel asia skyline gardens marina trip holiday food', theme: 'travel', lines: [
      "City break|Four Days in Singapore|Gardens, food and skyline views|Plan your trip|4 DAYS|",
      "Travel deal|Singapore Stopover|Two nights and a city tour|Book now|FROM $299|",
      "Guide|Singapore With Kids|Easy family days|Save this|4 STOPS||Zoo/Morning;Gardens/Light show;Beach/Island day;Food court/Dinner",
      "Food tour|Hawker Food Trail|Ten dishes, one evening|Book a spot|6PM|",
      "Study abroad|Study in Singapore|Open day for students|Register|MAR 9|",
      "Postcard|Hello from Singapore|Clean, green and full of flavour||" ] },
    { tags: 'maldives island beach resort honeymoon travel ocean tropical luxury holiday', theme: 'travel', lines: [
      "Island escape|Five Nights in the Maldives|Water villa and all meals|Book now|FROM $1,999|",
      "Honeymoon|Honeymoon by the Sea|Sunsets just for two|Plan your trip|SPECIAL OFFER|",
      "Guide|Maldives Must Dos|Make it count|Save this|4 IDEAS||Snorkel/Reef fish;Sandbank/Picnic;Dolphins/Boat trip;Spa/Over water",
      "Diving|Dive Week in the Maldives|For all levels|Join us|7 DAYS|",
      "Deal|Book Early and Save|Up to thirty percent off|Book now|30% OFF|",
      "Postcard|Hello from Paradise|Blue water as far as you can see||" ] },
    { tags: 'switzerland swiss alps mountains travel europe lakes snow trains holiday', theme: 'travel', lines: [
      "Travel deal|Swiss Alps Holiday|Mountains, lakes and scenic trains|Book now|FROM $1,299|",
      "Winter trip|Ski in Switzerland|Lessons for all levels|Plan your trip|DEC TO MAR|",
      "Guide|Switzerland by Train|Five stops, no driving|Save this|5 STOPS||City/Old town;Lake/Boat ride;Mountain/Cable car;Village/Chocolate;Glacier/Train up",
      "Summer hike|Alpine Hiking Week|Small group, local guide|Join us|7 DAYS|",
      "Honeymoon|Snowy Mountain Honeymoon|Cozy cabins and views|Book now|SPECIAL|",
      "Postcard|Greetings from the Alps|Fresh air and big views||" ] },
    { tags: 'italy italian rome venice europe travel food history holiday trip', theme: 'travel', lines: [
      "Travel deal|Ten Days in Italy|Rome, Florence and Venice|Book now|FROM $1,199|",
      "Food tour|Taste of Italy|Pasta, gelato and coffee|Book a spot|DAILY|",
      "Guide|Italy in Ten Days|Three cities, one trip|Save this|4 STOPS||Rome/Old ruins;Florence/Art;Venice/Canals;Coast/Sea views",
      "Cooking class|Cook Like an Italian|Fresh pasta from scratch|Book a spot|SAT 5PM|",
      "Honeymoon|Romance in Venice|Boat rides and sunsets|Plan your trip|SPECIAL|",
      "Postcard|Ciao from Italy|Good food, good life||" ] },
    { tags: 'drums drum drummer percussion music lessons band rhythm beat instrument', theme: 'music', lines: [
      "Drum lessons|Learn the Drums|Kids and adults, all kits provided|Book a trial|FIRST FREE|",
      "Drum circle|Community Drum Circle|Bring a drum or borrow one|Join us|SUN 5PM|Park Pavilion",
      "Tips|Keep the Beat|Practise better|Save this|4 TIPS||Count/Out loud;Slow/Use a metronome;Hands/Even strokes;Play/With songs",
      "Sale|Drum Kits on Sale|Starter kits with stool|Shop now|FROM $299|",
      "Show|Drum Battle Night|Six drummers, one winner|Get tickets|FRI 8PM|",
      "Quote|Life Is Better With Rhythm||" ] },
    { tags: 'greece greek islands travel europe athens santorini history holiday sea', theme: 'travel', lines: [
      "Travel deal|Greek Island Week|Three islands, one ferry pass|Book now|FROM $999|",
      "History tour|Ancient Athens Tour|Walk where history began|Book a spot|DAILY 9AM|",
      "Guide|Greece in One Week|Old ruins and blue seas|Save this|4 STOPS||Athens/History;Island/Beaches;Village/White houses;Sunset/Cliff views",
      "Honeymoon|Sunsets in Greece|Cliff top rooms for two|Plan your trip|SPECIAL|",
      "Food tour|Taste of Greece|Olives, cheese and fresh fish|Book now|7PM|",
      "Postcard|Greetings from Greece|Blue sea, white walls||" ] },
    { tags: 'egypt pyramids cairo nile history desert travel ancient tour holiday', theme: 'travel', lines: [
      "Travel deal|Discover Egypt|Pyramids, river cruise and more|Book now|FROM $899|",
      "Tour|See the Pyramids at Sunrise|Small group with a guide|Book a spot|5AM|",
      "Guide|Egypt in Seven Days|History at every stop|Save this|4 STOPS||Cairo/Museums;Pyramids/Desert;River/Cruise;Temples/South",
      "River cruise|Four Nights on the Nile|Temples by day, stars by night|Book now|4 NIGHTS|",
      "School trip|History Comes Alive|Student tour to Egypt|Apply now|OCT|",
      "Postcard|Greetings from Egypt|Where history stands tall||" ] },
    { tags: 'korea seoul korean travel asia kpop food city culture trip', theme: 'travel', lines: [
      "Travel deal|Seven Days in Korea|Seoul, the coast and the mountains|Book now|FROM $1,099|",
      "Food tour|Seoul Street Food Night|Eight dishes, small group|Book a spot|7PM|",
      "Guide|First Time in Seoul|Good to know|Save this|4 TIPS||Card/Transit pass;Palaces/Wear traditional dress;Markets/Night food;Cafes/Everywhere",
      "Class|Learn Basic Korean|Ten lessons for travellers|Join now|10 LESSONS|",
      "Fan trip|Music Fan Tour|Concerts and city sights|Join us|SEP|",
      "Postcard|Hello from Seoul|Old palaces, bright lights||" ] },
    { tags: 'kashmir srinagar valley mountains lake snow travel india holiday paradise', theme: 'travel', lines: [
      "Travel deal|Six Days in Kashmir|Lakes, gardens and snow|Book now|FROM $499|",
      "Houseboat|Stay on a Houseboat|Wake up on the lake|Book now|2 NIGHTS|",
      "Guide|Kashmir in Five Days|Valleys and lakes|Save this|5 DAYS||Day 1/Lake ride;Day 2/Gardens;Day 3/Snow fields;Day 4/Valley drive;Day 5/Market",
      "Winter|Snow Holiday in Kashmir|Skiing and sledging|Plan your trip|DEC TO FEB|",
      "Honeymoon|Honeymoon in the Valley|Quiet, cool and romantic|Plan your trip|SPECIAL|",
      "Postcard|Hello from Kashmir|Heaven on earth||" ] },
    { tags: 'rajasthan jaipur forts palaces desert india travel heritage culture holiday', theme: 'travel', lines: [
      "Travel deal|Royal Rajasthan Tour|Forts, palaces and desert camps|Book now|FROM $599|",
      "Desert camp|A Night in the Desert|Camel ride, music and stars|Book now|1 NIGHT|",
      "Guide|Rajasthan in Seven Days|Colour at every stop|Save this|4 STOPS||Pink city/Palaces;Blue city/Fort;Golden city/Desert;Lake city/Sunset",
      "Festival|Desert Festival Trip|Music, dance and colour|Plan your trip|FEB|",
      "Heritage stay|Stay in a Palace Hotel|Live like royalty|Book now|20% OFF|",
      "Postcard|Greetings from Rajasthan|Colour, culture and castles||" ] },
    { tags: 'mumbai bombay city india travel street food sea face local trip', theme: 'travel', lines: [
      "City guide|Two Days in Mumbai|Sea, street food and city life|Plan your trip|2 DAYS|",
      "Food walk|Mumbai Street Food Walk|Ten bites, one evening|Book a spot|6PM|",
      "Guide|Mumbai Must Dos|For first timers|Save this|4 IDEAS||Sea face/Evening walk;Markets/Shopping;Old town/Heritage;Local train/Experience",
      "Monsoon|Mumbai in the Rain|Best seen in July|Plan your trip|JULY|",
      "Business trip|Mumbai Meetings Made Easy|Hotels near the business district|Book now|FROM $79|",
      "Postcard|Hello from Mumbai|The city of dreams||" ] },
    { tags: 'sydney australia city harbour beach travel trip opera house holiday', theme: 'travel', lines: [
      "Travel deal|Sydney and the Coast|Ten days down under|Book now|FROM $1,399|",
      "Harbour cruise|Sunset Harbour Cruise|Dinner on the water|Book a seat|DAILY 6PM|",
      "Guide|Three Days in Sydney|Beach, city and bush|Save this|4 STOPS||Harbour/Walk;Beach/Swim;Zoo/Animals;Mountains/Day trip",
      "New Year|New Year's Eve in Sydney|See the fireworks over the harbour|Plan your trip|DEC 31|",
      "Study abroad|Study in Sydney|Open day for students|Register|MAY 4|",
      "Postcard|G'day from Sydney|Sun, surf and city lights||" ] },
    { tags: 'hawaii hawaiian islands beach surf tropical travel volcano holiday aloha', theme: 'travel', lines: [
      "Island escape|Seven Days in Hawaii|Beaches, volcanoes and waterfalls|Book now|FROM $1,299|",
      "Surf camp|Learn to Surf in Hawaii|Lessons every morning|Join us|5 DAYS|",
      "Guide|Hawaii Must Dos|Make it count|Save this|4 IDEAS||Sunrise/Volcano top;Snorkel/Turtles;Hike/Waterfall;Luau/Dinner show",
      "Honeymoon|Aloha Honeymoon|Ocean view suites|Plan your trip|SPECIAL|",
      "Party|Hawaiian Theme Party|Leis, music and fruit punch|RSVP|SAT 7PM|",
      "Postcard|Aloha from Hawaii|Warm sand, warm hearts||" ] },
    { tags: 'lighthouse lighthouses coast sea ocean travel nature seaside shore landmark', theme: 'nature', lines: [
      "Coastal walk|Walk to the Lighthouse|Five kilometres along the cliffs|Join us|SUN 8AM|",
      "Tour|Climb the Old Lighthouse|One hundred steps, one big view|Book a spot|DAILY|",
      "Quote|Be a Lighthouse|Shine for others in the storm||",
      "Guide|Coast Trip Ideas|A weekend by the sea|Save this|4 STOPS||Lighthouse/Sunrise;Harbour/Lunch;Beach/Swim;Cliffs/Sunset",
      "Photo walk|Lighthouse at Night|Shoot the stars and the light|Book a spot|SAT 9PM|",
      "Stay|Sleep in a Lighthouse Cottage|A cozy coastal weekend|Book now|2 NIGHTS|" ] },
    { tags: 'volcano volcanoes lava mountain nature adventure travel trek hike geology', theme: 'nature', lines: [
      "Adventure|Hike a Volcano|Sunrise trek with a guide|Book a spot|4AM|",
      "Science talk|How Volcanoes Work|A free family talk|Register|SAT 11AM|",
      "Facts|Five Volcano Facts|Hot and fascinating|Save this|5 FACTS||Magma/Under ground;Lava/Above ground;Ash/Travels far;Soil/Very rich;Islands/Born from fire",
      "Travel deal|Volcano and Hot Springs Tour|Three days of wonder|Book now|3 DAYS|",
      "School project|Build a Volcano Model|Easy science for kids|Save this|5 STEPS|",
      "Nature|The Earth Is Alive||" ] },
    { tags: 'glacier glaciers ice iceberg arctic snow nature climate travel cold', theme: 'nature', lines: [
      "Expedition|Glacier Walk Adventure|Crampons and guide included|Book now|FULL DAY|",
      "Climate|Our Glaciers Are Melting|Small changes help protect them|Learn more|ACT NOW|",
      "Facts|Glacier Facts|Big, old and moving|Save this|4 FACTS||Water/Most fresh water;Age/Thousands of years;Move/Slowly downhill;Colour/Blue ice",
      "Boat tour|Iceberg Boat Tour|Sail between giant blocks of ice|Book a seat|DAILY|",
      "Photo trip|Arctic Photo Week|Small group, big views|Join us|7 DAYS|",
      "Nature|Still, Cold and Beautiful||" ] },
    { tags: 'canyon canyons desert rocks hiking nature travel adventure valley national park', theme: 'nature', lines: [
      "Hike|Canyon Trail Day Hike|Twelve kilometres, big views|Join the hike|SUN 6AM|",
      "Road trip|Canyon Country Road Trip|Five parks in one week|Plan your trip|7 DAYS|",
      "Tips|Hike Safe in the Desert|Heat is the danger|Save this|4 TIPS||Water/More than you think;Start/Early;Shade/Rest often;Tell/Someone your plan",
      "Rafting|River Rafting Through the Canyon|Two days on the water|Book now|2 DAYS|",
      "Sunrise|Sunrise at the Rim|The best view of the day|Book a spot|5AM|",
      "Nature|Carved by Time||" ] },
    { tags: 'cave caves caving underground adventure nature tour stalactites rocks explore', theme: 'nature', lines: [
      "Cave tour|Explore the Hidden Caves|Guided tour with lamps|Book a spot|HOURLY|",
      "Adventure|Caving for Beginners|Helmets and lights included|Join us|SAT 9AM|",
      "Facts|Cave Facts|Dark, cool and amazing|Save this|4 FACTS||Stalactites/Hang down;Stalagmites/Grow up;Bats/Live here;Temperature/Always cool",
      "School trip|Cave Science Trip|A day of rocks and wonder|Book now|FOR SCHOOLS|",
      "Photo walk|Light in the Dark|Learn cave photography|Book a spot|SUN 10AM|",
      "Nature|Go Deeper||" ] }
  ];
  var STYLE = { sports: 0, festival: 1, holiday: 1, event: 2, kids: 2, wedding: 2, birthday: 2, music: 2, party: 2,
    education: 4, business: 4, tech: 4, realestate: 4, nonprofit: 4, wellness: 4, sale: 4, fashion: 2 };
  var seen = {}, topics = [];
  D.topicLog.forEach(function (tp) {
    var key = tp.tags.split(/\s+/).slice(0, 2).join(' ');
    if (!PX[key] || seen[key]) return;
    seen[key] = 1;
    topics.push({ theme: tp.theme, style: STYLE[tp.theme] != null ? STYLE[tp.theme] : 3, tags: tp.tags + ' photo real', px: PX[key], lines: tp.lines });
  });
  EXTRA.forEach(function (tp) {
    var key = tp.tags.split(/\s+/).slice(0, 2).join(' ');
    if (!PX[key] || seen[key]) return;
    seen[key] = 1;
    topics.push({ theme: tp.theme, style: STYLE[tp.theme] != null ? STYLE[tp.theme] : 3, tags: tp.tags + ' photo real', px: PX[key], lines: tp.lines });
  });
  PK.formats.forEach(function (fm, fi) {
    var copy = [];
    topics.forEach(function (tp) {
      var n = tp.lines.length, take = n, np = tp.px.length; /* every title in every size */
      tp.lines.forEach(function (s, j) {
        if ((j - fi % n + n) % n >= take) return;
        var a = s.split('|').map(function (x) { return x.trim(); });
        var c = { theme: tp.theme, tags: tp.tags, kicker: a[0], title: a[1], sub: a[2], cta: a[3], num: a[4], foot: a[5], style: tp.style };
        if (a[6] && / vs /i.test(a[6])) { c.items = a[6].split(/ vs /i); c.vs = true; }
        else if (a[6]) c.items = a[6].split(';').map(function (x) { return x.trim().replace(/\//g, '|'); });
        var start = (j * 5 + fi * 3) % np, step = np > 8 ? 1 + ((fi + j) % 3) : 1;
        c.pxs = []; for (var k = 0; k < 8; k++) c.pxs.push(tp.px[(start + k * step) % np]);
        Object.keys(c).forEach(function (k) { if (c[k] === '' || c[k] == null) delete c[k]; });
        copy.push(c);
      });
    });
    ST.forEach(function (st, si) {
      var cc = copy.filter(function (c) { return c.style === si; });
      if (!cc.length) return;
      cc.forEach(function (c) { delete c.style; });
      D.cats.push({ id: 'photo' + (5 + si) + '-' + fm[0], catId: fm[0], name: fm[1], type: fm[0], tags: fm[2] + ' photo realistic real photo template', fillNum: false,
        layouts: PK.layouts, copy: cc, pals: st.pals, fonts: st.fonts });
    });
  });
})();
/* @@CATEGORIES@@ */

/* ---------- Generate ---------- */
(function () {
  'use strict';
  var K = window.PIX_TPL_KIT, K2 = window.PIX_TPL_KIT2, D = window.PIX_TPL_DATA;
  if (!K || !K2 || !D || window.PIX_TEMPLATE_LIBRARY) return;
  var L = K2.L, P = K2.P, F = K2.F, THEMES = D.THEMES;

  // Layouts that need something a piece of copy may not have, and what to use instead.
  var ICON_RESERVE = ['iconScatter', 'iconBand', 'iconHero', 'boldCenter', 'gradient'];
  var RESERVE = ['corners', 'initial', 'dots', 'minimal', 'frame', 'rings', 'boldCenter', 'glass', 'stripe', 'echo'];
  function suits(lname, c) {
    if (lname === 'quote') return c.theme === 'quotes';
    if (lname === 'checklist' || lname === 'timeline' || lname === 'cards' || lname === 'list' || lname === 'menu2') return !!(c.items && c.items.length >= 3);
    if (lname === 'badge' || lname === 'bigNumber') return !!c.num;
    if (lname === 'versus') return !!(c.vs && c.items && c.items.length >= 2);
    if (K2.iconNative && K2.iconNative[lname] && lname !== 'versus') return !!c.icon;
    return true;
  }
  // Fonts that suit a layout regardless of theme (formal, compact or structured pieces).
  var LAYOUT_FONTS = { resume: ['corporate', 'editorial', 'clean', 'sora', 'lora'], resume2: ['corporate', 'clean', 'raleway', 'zilla', 'tech', 'lora'],
    card: ['corporate', 'editorial', 'tech', 'raleway'], cardCenter: ['bodoni', 'clean', 'editorial', 'sora', 'prata', 'corporate'], cardMono: ['corporate', 'modern', 'tech', 'fraunces', 'spartan'],
    seal: ['classic', 'bodoni', 'editorial', 'prata', 'merri'], menu2: ['fat', 'editorial', 'magazine', 'lora', 'zilla', 'lobster'], list: ['editorial', 'magazine', 'friendly', 'lora'] };

  var list = [], seen = {}, byCat = {};
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  D.cats.forEach(function (cat) {
    var t = K.type(cat.type), copies = cat.copy.map(function (x) { return typeof x === 'string' ? D.cp(x) : x; });
    var nl = cat.layouts.length, nc = copies.length, used = {};
    copies.forEach(function (c, ci) {
      var th = THEMES[c.theme] || THEMES.business;
      if (!c.photo) c.photo = th.photos[ci % th.photos.length];
      if (!c.num && th.num && cat.fillNum !== false) c.num = th.num;
      c.photos = [c.photo].concat(th.photos.filter(function (x) { return x !== c.photo; })).concat(['sky', 'nature']).slice(0, 3);
      used[ci] = {};
    });
    // Round r gives every copy one layout, shifted by one each round, so neighbours always differ.
    for (var r = 0; r < nl; r++) {
      for (var ci = 0; ci < nc; ci++) {
        var c = copies[ci], th = THEMES[c.theme] || THEMES.business;
        var lname = cat.layouts[(r + ci) % nl];
        if (!suits(lname, c) || used[ci][lname]) {
          lname = null;
          var reserve = c.icon ? ICON_RESERVE.concat(RESERVE) : RESERVE;
          for (var k = 0; k < reserve.length; k++) if (!used[ci][reserve[k]] && suits(reserve[k], c) && cat.layouts.indexOf(reserve[k]) === -1) { lname = reserve[k]; break; }
          if (!lname) continue;
        }
        used[ci][lname] = true;
        var pals = cat.pals || th.pals, fonts = LAYOUT_FONTS[lname] || cat.fonts || th.fonts;
        var pi = c.icon ? hash(cat.id + '|' + ci + '|' + lname) : ci * 3 + r * 5 + (hash(cat.id) % 7);
        var fo = c.icon ? hash(lname + '|' + ci + '|' + cat.id) : ci * 2 + r * 3 + (hash(cat.id + lname) % 5);
        var pal = P[pals[pi % pals.length]] || P.mono;
        var font = F[fonts[fo % fonts.length]] || F.modern;
        var id = 'lib-' + cat.id + '-' + ci + '-' + lname;
        if (seen[id]) continue;
        seen[id] = true;
        var name = (c.title || c.sub || cat.name).replace(/\n/g, ' ');
        list.push({
          id: id, name: name, category: cat.catId || cat.id, theme: c.theme, w: t.w, h: t.h, typeName: t.name, typeId: t.id, lib: true,
          topic: c.tags ? String(c.tags).split(/\s+/)[0].toLowerCase() : '',
          tags: [cat.name, cat.tags || '', th.name, t.name, t.group, lname, c.kicker || '', c.sub || '', c.cta || '', c.tags || ''].join(' ').toLowerCase(),
          fonts: [font.h, font.b],
          build: (function (fn, pal, font, c, mark) {
            return function (W, H) { var j = fn(W, H, pal, font, c); if (mark) j.objects = K2.iconMark(c.icon, W, H).concat(j.objects); return j; };
          })(L[lname], pal, font, c, !!(c.icon && K2.iconMark && !K2.iconNative[lname]))
        });
        byCat[cat.catId || cat.id] = (byCat[cat.catId || cat.id] || 0) + 1;
      }
    }
  });

  // Extra blocks can add to an existing category (catId), so list each category once.
  var cats = [], catSeen = {};
  D.cats.forEach(function (c) { var id = c.catId || c.id; if (!catSeen[id]) { catSeen[id] = true; cats.push({ id: id, name: c.name }); } });
  var themes = Object.keys(THEMES).map(function (k) { return { id: k, name: THEMES[k].name }; });
  window.PIX_TEMPLATE_LIBRARY = { list: list, cats: cats, themes: themes, counts: byCat };
})();
