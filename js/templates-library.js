/* Pixboard template library: thousands of extra templates.
 * Loaded after the editor starts (see PB.loadTemplateLibrary in panels.js), so the first paint stays fast.
 * Every template here is generated from four ingredients: a layout, a color palette, a font pairing and
 * a piece of copy. Each (copy, layout) pair is used once per category, and the palette and fonts are
 * picked per pair, so neighbouring templates never repeat the same look.
 * All copy, layouts and palettes are original to Pixboard. Photos are the same Picsum (Unsplash license)
 * photos the base templates use.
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
    fat: { h: 'Abril Fatface', hw: 'normal', b: 'Lato', serif: true },
    bodoni: { h: 'Bodoni Moda', hw: 'bold', b: 'Raleway', serif: true },
    fraunces: { h: 'Fraunces', hw: '900', b: 'Manrope', serif: true },
    oswald: { h: 'Oswald', hw: '700', b: 'Lato', cond: true },
    poppins: { h: 'Poppins', hw: '800', b: 'Poppins' },
    sora: { h: 'Sora', hw: '800', b: 'Inter' },
    pacifico: { h: 'Pacifico', hw: 'normal', b: 'Quicksand', serif: true },
    dancing: { h: 'Dancing Script', hw: '700', b: 'Lora', script: true },
    lobster: { h: 'Lobster', hw: 'normal', b: 'Open Sans', serif: true },
    prata: { h: 'Prata', hw: 'normal', b: 'Mulish', serif: true },
    bungee: { h: 'Bungee', hw: 'normal', b: 'Rubik' },
    mono: { h: 'Space Mono', hw: 'bold', b: 'Space Mono' },
    kanit: { h: 'Kanit', hw: '900', b: 'Kanit' },
    merri: { h: 'Merriweather', hw: '900', b: 'Figtree', serif: true },
    amatic: { h: 'Amatic SC', hw: '700', b: 'Josefin Sans', cond: true },
    titan: { h: 'Titan One', hw: 'normal', b: 'Nunito' },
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
    var k = f && (f.cond || f.script) ? 0.42 : f && f.serif ? 0.52 : 0.58, word = 0;
    String(str).split(/\s+/).forEach(function (x) { word = Math.max(word, x.length); });
    for (var i = 0; i < 16 && (textH(str, s, w, f, 1) > n * s * 1.001 || word * k * 1.05 * s > w); i++) s *= 0.93;
    return K.fit(str, w, s, f, n);
  }
  function isTall(W, H) { return H > W * 1.25; }
  function lines(W, H) { return isTall(W, H) ? 3 : 2; }
  function headLH(f) { return f.cond ? 0.92 : f.script ? 1.15 : 1.04; }
  // Rough height of a block of text, for stacking.
  function textH(str, size, width, f, lh) {
    var k = f && f.cond ? 0.42 : f && f.script ? 0.42 : f && f.serif ? 0.52 : 0.58;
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

  window.PIX_TPL_KIT2 = { L: L, P: P, F: F, on: on, lum: lum };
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
/* @@CATEGORIES@@ */

/* ---------- Generate ---------- */
(function () {
  'use strict';
  var K = window.PIX_TPL_KIT, K2 = window.PIX_TPL_KIT2, D = window.PIX_TPL_DATA;
  if (!K || !K2 || !D || window.PIX_TEMPLATE_LIBRARY) return;
  var L = K2.L, P = K2.P, F = K2.F, THEMES = D.THEMES;

  // Layouts that need something a piece of copy may not have, and what to use instead.
  var RESERVE = ['corners', 'initial', 'dots', 'minimal', 'frame', 'rings', 'boldCenter', 'glass', 'stripe', 'echo'];
  function suits(lname, c) {
    if (lname === 'quote') return c.theme === 'quotes';
    if (lname === 'checklist' || lname === 'timeline' || lname === 'cards' || lname === 'list' || lname === 'menu2') return !!(c.items && c.items.length >= 3);
    if (lname === 'badge' || lname === 'bigNumber') return !!c.num;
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
          for (var k = 0; k < RESERVE.length; k++) if (!used[ci][RESERVE[k]] && suits(RESERVE[k], c) && cat.layouts.indexOf(RESERVE[k]) === -1) { lname = RESERVE[k]; break; }
          if (!lname) continue;
        }
        used[ci][lname] = true;
        var pals = cat.pals || th.pals, fonts = LAYOUT_FONTS[lname] || cat.fonts || th.fonts;
        var pal = P[pals[(ci * 3 + r * 5 + (hash(cat.id) % 7)) % pals.length]] || P.mono;
        var font = F[fonts[(ci * 2 + r * 3 + (hash(cat.id + lname) % 5)) % fonts.length]] || F.modern;
        var id = 'lib-' + cat.id + '-' + ci + '-' + lname;
        if (seen[id]) continue;
        seen[id] = true;
        var name = (c.title || c.sub || cat.name).replace(/\n/g, ' ');
        list.push({
          id: id, name: name, category: cat.catId || cat.id, theme: c.theme, w: t.w, h: t.h, typeName: t.name, typeId: t.id, lib: true,
          tags: [cat.name, cat.tags || '', th.name, t.name, t.group, lname, c.kicker || '', c.sub || '', c.cta || ''].join(' ').toLowerCase(),
          fonts: [font.h, font.b],
          build: (function (fn, pal, font, c) { return function (W, H) { return fn(W, H, pal, font, c); }; })(L[lname], pal, font, c)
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
