/* Pixboard template library.
 * Templates are generated from a set of layouts, color palettes and copy for each design type,
 * so every category gets several distinct starting points. Each template's build(W, H)
 * returns Fabric.js canvas JSON.
 */
(function () {
  'use strict';

  /* ---------- Design types (sizes) ---------- */
  var TYPES = [
    { id: 'ig-post', name: 'Instagram post', w: 1080, h: 1080, group: 'Social media' },
    { id: 'ig-portrait', name: 'Instagram portrait', w: 1080, h: 1350, group: 'Social media' },
    { id: 'story', name: 'Story', w: 1080, h: 1920, group: 'Social media' },
    { id: 'fb-post', name: 'Facebook post', w: 1200, h: 630, group: 'Social media' },
    { id: 'x-post', name: 'X post', w: 1600, h: 900, group: 'Social media' },
    { id: 'pin', name: 'Pinterest pin', w: 1000, h: 1500, group: 'Social media' },
    { id: 'yt-thumb', name: 'YouTube thumbnail', w: 1280, h: 720, group: 'Video' },
    { id: 'yt-banner', name: 'YouTube banner', w: 2560, h: 1440, group: 'Video' },
    { id: 'video', name: 'Video (16:9)', w: 1920, h: 1080, group: 'Video' },
    { id: 'li-banner', name: 'LinkedIn banner', w: 1584, h: 396, group: 'Social media' },
    { id: 'fb-cover', name: 'Facebook cover', w: 1640, h: 624, group: 'Social media' },
    { id: 'presentation', name: 'Presentation (16:9)', w: 1920, h: 1080, group: 'Business' },
    { id: 'presentation-43', name: 'Presentation (4:3)', w: 1440, h: 1080, group: 'Business' },
    { id: 'doc', name: 'A4 document', w: 1240, h: 1754, group: 'Business' },
    { id: 'resume', name: 'Resume', w: 1240, h: 1754, group: 'Business' },
    { id: 'biz-card', name: 'Business card', w: 1050, h: 600, group: 'Business' },
    { id: 'logo', name: 'Logo', w: 500, h: 500, group: 'Business' },
    { id: 'email-header', name: 'Email header', w: 600, h: 200, group: 'Marketing' },
    { id: 'infographic', name: 'Infographic', w: 800, h: 2000, group: 'Marketing' },
    { id: 'poster', name: 'Poster', w: 1800, h: 2400, group: 'Print' },
    { id: 'flyer', name: 'Flyer (Letter)', w: 1275, h: 1650, group: 'Print' },
    { id: 'invite', name: 'Invitation (5x7)', w: 1500, h: 2100, group: 'Print' },
    { id: 'postcard', name: 'Postcard', w: 1800, h: 1200, group: 'Print' },
    { id: 'certificate', name: 'Certificate', w: 2000, h: 1414, group: 'Print' },
    { id: 'menu', name: 'Menu', w: 1240, h: 1754, group: 'Print' },
    { id: 'desktop-wallpaper', name: 'Desktop wallpaper', w: 1920, h: 1080, group: 'Personal' },
    { id: 'phone-wallpaper', name: 'Phone wallpaper', w: 1080, h: 1920, group: 'Personal' },
    { id: 'li-post', name: 'LinkedIn post', w: 1200, h: 1200, group: 'Social media' },
    { id: 'ad-rect', name: 'Web ad (rectangle)', w: 600, h: 500, group: 'Marketing' },
    { id: 'leaderboard', name: 'Web banner (leaderboard)', w: 1456, h: 180, group: 'Marketing' },
    { id: 'book-cover', name: 'Book cover', w: 1600, h: 2560, group: 'Print' },
    { id: 'album-cover', name: 'Album cover', w: 1400, h: 1400, group: 'Personal' },
    { id: 'ticket', name: 'Ticket', w: 2000, h: 700, group: 'Print' },
    { id: 'gift-card', name: 'Gift card', w: 1500, h: 900, group: 'Print' },
    { id: 'bookmark', name: 'Bookmark', w: 600, h: 1800, group: 'Print' },
    { id: 'label', name: 'Label or sticker', w: 1200, h: 1200, group: 'Print' }
  ];
  function type(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return TYPES[0]; }

  /* ---------- Palettes ---------- */
  var P = {
    sunset: { bg: '#ff6a3d', bg2: '#ffb347', ink: '#ffffff', accent: '#1d2230', accent2: '#ffe066', soft: 'rgba(255,255,255,0.16)' },
    ocean: { bg: '#0b3d91', bg2: '#1fa2ff', ink: '#ffffff', accent: '#ffd166', accent2: '#06d6a0', soft: 'rgba(255,255,255,0.12)' },
    mint: { bg: '#e8f6f1', bg2: '#c6ece0', ink: '#13322b', accent: '#0f9d8a', accent2: '#ff7a59', soft: 'rgba(15,157,138,0.12)' },
    night: { bg: '#101820', bg2: '#243b55', ink: '#ffffff', accent: '#fee715', accent2: '#ff5f5f', soft: 'rgba(254,231,21,0.12)' },
    cream: { bg: '#f4efe6', bg2: '#e9dfcf', ink: '#2b2118', accent: '#c2703d', accent2: '#6b8f71', soft: 'rgba(194,112,61,0.12)' },
    berry: { bg: '#6a11cb', bg2: '#f72585', ink: '#ffffff', accent: '#ffd60a', accent2: '#4cc9f0', soft: 'rgba(255,255,255,0.14)' },
    forest: { bg: '#1b4332', bg2: '#2d6a4f', ink: '#f1faee', accent: '#b7e4c7', accent2: '#ffb703', soft: 'rgba(183,228,199,0.14)' },
    blush: { bg: '#fde2e4', bg2: '#fad2e1', ink: '#3d2c3e', accent: '#e5687a', accent2: '#8e7dbe', soft: 'rgba(229,104,122,0.14)' },
    mono: { bg: '#ffffff', bg2: '#f1f3f5', ink: '#111111', accent: '#111111', accent2: '#e63946', soft: 'rgba(0,0,0,0.06)' },
    lemon: { bg: '#fff3b0', bg2: '#ffe066', ink: '#1d2230', accent: '#e63946', accent2: '#2b4c7e', soft: 'rgba(230,57,70,0.12)' },
    slate: { bg: '#1d2230', bg2: '#2f3545', ink: '#f8f9fa', accent: '#0f9d8a', accent2: '#ffb347', soft: 'rgba(15,157,138,0.16)' },
    sky: { bg: '#eaf4ff', bg2: '#cfe6ff', ink: '#0b2545', accent: '#2575fc', accent2: '#ff6a3d', soft: 'rgba(37,117,252,0.12)' },
    coral: { bg: '#ff7f6e', bg2: '#ffb4a2', ink: '#2d1e2f', accent: '#ffffff', accent2: '#2d1e2f', soft: 'rgba(255,255,255,0.2)' },
    gold: { bg: '#14110f', bg2: '#2a2420', ink: '#f5e6c8', accent: '#d4af37', accent2: '#f5e6c8', soft: 'rgba(212,175,55,0.14)' },
    lilac: { bg: '#ede7f6', bg2: '#d1c4e9', ink: '#311b92', accent: '#7c4dff', accent2: '#ff4081', soft: 'rgba(124,77,255,0.12)' },
    tomato: { bg: '#e63946', bg2: '#a8202c', ink: '#ffffff', accent: '#f1faee', accent2: '#ffd166', soft: 'rgba(255,255,255,0.14)' }
  };

  /* ---------- Font sets ---------- */
  var F = {
    bold: { h: 'Bebas Neue', hw: 'normal', b: 'Inter', cond: true },
    modern: { h: 'Montserrat', hw: '900', b: 'Inter' },
    editorial: { h: 'Playfair Display', hw: 'bold', b: 'Inter', serif: true },
    elegant: { h: 'Great Vibes', hw: 'normal', b: 'Cormorant Garamond', script: true },
    friendly: { h: 'Fredoka', hw: '700', b: 'Nunito' },
    tech: { h: 'Space Grotesk', hw: 'bold', b: 'DM Sans' },
    classic: { h: 'Cinzel', hw: 'bold', b: 'EB Garamond', serif: true },
    punchy: { h: 'Anton', hw: 'normal', b: 'Roboto', cond: true },
    retro: { h: 'Righteous', hw: 'normal', b: 'Josefin Sans' },
    hand: { h: 'Permanent Marker', hw: 'normal', b: 'Patrick Hand' },
    slab: { h: 'Alfa Slab One', hw: 'normal', b: 'Barlow' },
    clean: { h: 'Outfit', hw: '700', b: 'DM Sans' },
    magazine: { h: 'DM Serif Display', hw: 'normal', b: 'Work Sans', serif: true },
    corporate: { h: 'Plus Jakarta Sans', hw: '800', b: 'Open Sans' }
  };

  /* ---------- Stock photos (Picsum, Unsplash license) ---------- */
  var PH = {
    mountain: 1018, lake: 1015, forest: 1043, beach: 1053, city: 1067, desk: 0, laptop: 180, coffee: 425,
    food: 292, flowers: 106, road: 1071, people: 1005, woman: 64, workspace: 48, architecture: 1040, sea: 1039,
    nature: 1036, books: 24, camera: 250, fashion: 996, fruit: 1080, plant: 152, sky: 1003, music: 145
  };
  function photo(key, w, h) {
    var id = PH[key] != null ? PH[key] : key;
    return 'https://picsum.photos/id/' + id + '/' + Math.round(w) + '/' + Math.round(h);
  }

  /* ---------- Object helpers ---------- */
  // Text boxes carry fit hints (planned width and line count). Once the real font is loaded the editor
  // shrinks any text that wraps onto more lines than planned or has a word wider than its box.
  function T(str, o) {
    var t = Object.assign({ type: 'textbox', text: str, left: 0, top: 0, width: 400, fontFamily: 'Inter', fontSize: 40,
      fill: '#1d2230', textAlign: 'left', lineHeight: 1.16, charSpacing: 0, fontWeight: 'normal', splitByGrapheme: false, styles: {} }, o);
    t.pbFitW = t.width;
    if (fitLines[t.fontSize]) t.pbFitLines = Math.max(fitLines[t.fontSize], String(str).split('\n').length);
    return t;
  }
  function R(o) { return Object.assign({ type: 'rect', left: 0, top: 0, width: 100, height: 100, fill: '#000', rx: 0, ry: 0, strokeWidth: 0 }, o); }
  function C(o) { return Object.assign({ type: 'circle', left: 0, top: 0, radius: 50, fill: '#000', strokeWidth: 0 }, o); }
  // Fabric places a polygon by the top-left corner of its points' bounding box, so start it there.
  function POLY(points, o) {
    var mx = Infinity, my = Infinity;
    points.forEach(function (q) { mx = Math.min(mx, q.x); my = Math.min(my, q.y); });
    return Object.assign({ type: 'polygon', points: points, left: mx, top: my, fill: '#000', strokeWidth: 0 }, o);
  }
  function PATH(d, o) { return Object.assign({ type: 'path', path: d, fill: '#000', strokeWidth: 0 }, o); }
  // A photo frame: the app crops the image to cover the box after loading (pbFit).
  function IMG(src, x, y, w, h, clip, extra) {
    return Object.assign({ type: 'image', src: src, crossOrigin: 'anonymous', left: x, top: y, width: w, height: h, scaleX: 1, scaleY: 1,
      pbFit: 'cover', pbBoxW: w, pbBoxH: h, pbClip: clip || '', pbRadius: 0, name: 'Photo', strokeWidth: 0 }, extra || {});
  }
  function lin(w, h, stops, vertical) {
    return { type: 'linear', gradientUnits: 'pixels', coords: vertical ? { x1: 0, y1: 0, x2: 0, y2: h } : { x1: 0, y1: 0, x2: w, y2: h },
      colorStops: stops.map(function (c, i) { return { offset: i / (stops.length - 1), color: c }; }) };
  }
  // Rough font size so a string fits the width in the given number of lines.
  var fitLines = {};
  function fit(str, width, max, font, lines) {
    var f = (font && font.wk) ? font.wk : (font && font.cond) ? 0.42 : (font && font.script) ? 0.42 : (font && font.serif) ? 0.52 : 0.58;
    var longest = 0;
    String(str).split('\n').forEach(function (l) { longest = Math.max(longest, l.length); });
    var per = Math.max(1, Math.ceil(longest / (lines || 1)));
    var size = Math.max(10, Math.min(max, width / (per * f)));
    fitLines[size] = lines || 1;
    return size;
  }

  /* ---------- Layouts ----------
   * Each layout gets (W, H, pal, font, copy) and returns { background, objects }.
   * copy: { kicker, title, sub, body, cta, foot, items[], photo, num }
   */
  var L = {};

  L.boldCenter = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    o.push(C({ left: W * 0.62, top: -H * 0.12, radius: Math.min(W, H) * 0.34, fill: p.soft }));
    o.push(C({ left: -W * 0.14, top: H * 0.68, radius: Math.min(W, H) * 0.28, fill: p.soft }));
    var tw = W * 0.84, ts = fit(c.title, tw, 300 * u, f, H > W * 1.2 ? 3 : 2);
    var mid = H * 0.5;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: mid - ts * 1.35 - 70 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 34 * u, fill: p.accent2 === p.ink ? p.accent : p.accent2, textAlign: 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.08, top: mid - ts * 1.2, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center', lineHeight: f.cond ? 0.9 : 1.05 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.12, top: mid + ts * 1.05, width: W * 0.76, fontFamily: f.b, fontSize: 38 * u, fill: p.ink, textAlign: 'center', opacity: 0.9 }));
    if (c.cta) {
      var bw = Math.min(W * 0.6, (c.cta.length * 24 + 120) * u);
      o.push(R({ left: (W - bw) / 2, top: H - 220 * u, width: bw, height: 96 * u, rx: 48 * u, ry: 48 * u, fill: p.accent }));
      o.push(T(c.cta.toUpperCase(), { left: (W - bw) / 2, top: H - 220 * u + 28 * u, width: bw, fontFamily: f.b, fontWeight: 'bold', fontSize: 36 * u, fill: p.bg === p.accent ? p.ink : (p.accent === '#ffffff' || p.accent === '#f1faee' ? p.bg : '#ffffff'), textAlign: 'center', charSpacing: 100 }));
    }
    return { background: lin(W, H, [p.bg, p.bg2]), objects: o };
  };

  L.splitPhoto = function (W, H, p, f, c) {
    var land = W >= H, o = [], u = Math.min(W, H) / 1080;
    var px = land ? W * 0.5 : 0, py = 0, pw = land ? W * 0.5 : W, ph = land ? H : H * 0.5;
    o.push(IMG(photo(c.photo || 'mountain', pw, ph), px, py, pw, ph));
    var tx = land ? W * 0.06 : W * 0.08, ty = land ? H * 0.18 : H * 0.56, tw = land ? W * 0.38 : W * 0.84;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: tx, top: ty, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 250 }));
    var ts = fit(c.title, tw, 170 * u, f, 3);
    o.push(T(c.title, { left: tx, top: ty + 56 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: f.cond ? 0.92 : 1.05 }));
    var after = ty + 56 * u + ts * (Math.ceil(c.title.length * (f.cond ? 0.42 : 0.58) * ts / tw) + 0.4) * 1.05;
    if (c.sub) o.push(T(c.sub, { left: tx, top: Math.min(after, H - 260 * u), width: tw, fontFamily: f.b, fontSize: 34 * u, fill: p.ink, opacity: 0.85, lineHeight: 1.3 }));
    if (c.cta) {
      o.push(R({ left: tx, top: H - (land ? 160 : 140) * u, width: 300 * u, height: 80 * u, rx: 10 * u, ry: 10 * u, fill: p.accent }));
      o.push(T(c.cta, { left: tx, top: H - (land ? 160 : 140) * u + 20 * u, width: 300 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 32 * u, fill: p.accent === '#ffffff' ? p.bg : '#ffffff', textAlign: 'center' }));
    }
    return { background: p.bg, objects: o };
  };

  L.overlay = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    o.push(IMG(photo(c.photo || 'lake', W, H), 0, 0, W, H));
    o.push(R({ left: 0, top: 0, width: W, height: H, fill: lin(W, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.78)'], true) }));
    var tw = W * 0.84, ts = fit(c.title, tw, 220 * u, f, 2);
    o.push(T(c.title, { left: W * 0.08, top: H - ts * 2.3 - 150 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: '#ffffff', lineHeight: f.cond ? 0.92 : 1.05 }));
    if (c.kicker) o.push(R({ left: W * 0.08, top: H - ts * 2.3 - 230 * u, width: (c.kicker.length * 20 + 50) * u, height: 56 * u, rx: 8 * u, ry: 8 * u, fill: p.accent }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: H - ts * 2.3 - 218 * u, width: (c.kicker.length * 20 + 50) * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.accent === '#ffffff' || p.accent === '#fee715' || p.accent === '#ffd166' || p.accent === '#ffd60a' ? '#1d2230' : '#ffffff', textAlign: 'center', charSpacing: 150 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.08, top: H - 130 * u, width: tw, fontFamily: f.b, fontSize: 34 * u, fill: '#ffffff', opacity: 0.9 }));
    return { background: '#222222', objects: o };
  };

  L.frame = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [], m = 50 * u;
    o.push(R({ left: m, top: m, width: W - 2 * m, height: H - 2 * m, fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: 4 * u }));
    o.push(R({ left: m + 16 * u, top: m + 16 * u, width: W - 2 * m - 32 * u, height: H - 2 * m - 32 * u, fill: 'rgba(0,0,0,0)', stroke: p.accent, strokeWidth: 1.5 * u }));
    var tw = W * 0.74, ts = fit(c.title, tw, 190 * u, f, 2);
    var top = H * 0.5 - ts * 1.1;
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.13, top: top - 90 * u, width: tw, fontFamily: f.b, fontSize: 30 * u, fill: p.ink, textAlign: 'center', charSpacing: 400 }));
    o.push(T(c.title, { left: W * 0.13, top: top, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.accent, textAlign: 'center', lineHeight: 1.05 }));
    o.push(R({ left: W / 2 - 60 * u, top: top + ts * 2.3, width: 120 * u, height: 3 * u, fill: p.accent }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.15, top: top + ts * 2.3 + 40 * u, width: W * 0.7, fontFamily: f.b, fontSize: 36 * u, fill: p.ink, textAlign: 'center', lineHeight: 1.35 }));
    if (c.foot) o.push(T(c.foot.toUpperCase(), { left: W * 0.13, top: H - m - 120 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: p.ink, textAlign: 'center', charSpacing: 300 }));
    return { background: p.bg, objects: o };
  };

  L.diagonal = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    o.push(POLY([{ x: 0, y: H * 0.55 }, { x: W, y: H * 0.3 }, { x: W, y: H }, { x: 0, y: H }], { fill: p.accent }));
    o.push(POLY([{ x: 0, y: H * 0.62 }, { x: W, y: H * 0.37 }, { x: W, y: H * 0.4 }, { x: 0, y: H * 0.65 }], { fill: p.accent2 }));
    var tw = W * 0.84, ts = fit(c.title, tw, 230 * u, f, 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: H * 0.07, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.08, top: H * 0.07 + 60 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: f.cond ? 0.9 : 1.02 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.08, top: H * 0.78, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 40 * u, fill: p.accent === '#ffffff' ? p.bg : '#ffffff' }));
    if (c.foot) o.push(T(c.foot, { left: W * 0.08, top: H * 0.78 + 70 * u, width: tw, fontFamily: f.b, fontSize: 30 * u, fill: p.accent === '#ffffff' ? p.bg : '#ffffff', opacity: 0.85 }));
    return { background: p.bg, objects: o };
  };

  L.circlePhoto = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [], land = W > H * 1.2;
    var d = land ? H * 0.7 : Math.min(W, H) * 0.56;
    var cx = land ? W * 0.72 : W / 2, cy = land ? H / 2 : H * 0.36;
    o.push(C({ left: cx - d / 2 - 24 * u, top: cy - d / 2 - 24 * u, radius: d / 2 + 24 * u, fill: p.accent }));
    o.push(IMG(photo(c.photo || 'woman', d, d), cx - d / 2, cy - d / 2, d, d, 'circle'));
    var tx = land ? W * 0.07 : W * 0.08, tw = land ? W * 0.48 : W * 0.84, ty = land ? H * 0.28 : cy + d / 2 + 70 * u;
    var ts = fit(c.title, tw, 140 * u, f, 2);
    o.push(T(c.title, { left: tx, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: land ? 'left' : 'center', lineHeight: 1.02 }));
    if (c.sub) o.push(T(c.sub, { left: tx, top: ty + ts * 2.3, width: tw, fontFamily: f.b, fontSize: 34 * u, fill: p.ink, textAlign: land ? 'left' : 'center', opacity: 0.85 }));
    return { background: lin(W, H, [p.bg, p.bg2], true), objects: o };
  };

  L.cards = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [], items = c.items || ['Plan', 'Build', 'Launch'], land = W >= H;
    var tw = W * 0.84, ts = fit(c.title, tw, 120 * u, f, 1);
    o.push(T(c.title, { left: W * 0.08, top: H * 0.08, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.12, top: H * 0.08 + ts * 1.3, width: W * 0.76, fontFamily: f.b, fontSize: 32 * u, fill: p.ink, textAlign: 'center', opacity: 0.8 }));
    var n = Math.min(items.length, land ? 3 : 4), gap = 30 * u;
    var top = H * (land ? 0.42 : 0.3), avail = land ? W * 0.84 : H * 0.6;
    for (var i = 0; i < n; i++) {
      var cw = land ? (avail - gap * (n - 1)) / n : W * 0.84, ch = land ? H * 0.44 : (avail - gap * (n - 1)) / n;
      var x = land ? W * 0.08 + i * (cw + gap) : W * 0.08, y = land ? top : top + i * (ch + gap);
      o.push(R({ left: x, top: y, width: cw, height: ch, rx: 24 * u, ry: 24 * u, fill: '#ffffff', shadow: { color: 'rgba(0,0,0,0.12)', blur: 30 * u, offsetX: 0, offsetY: 10 * u } }));
      o.push(C({ left: x + 30 * u, top: y + 30 * u, radius: 40 * u, fill: i % 2 ? p.accent2 : p.accent }));
      o.push(T(String(i + 1), { left: x + 30 * u, top: y + 44 * u, width: 80 * u, fontFamily: f.h, fontWeight: 'bold', fontSize: 44 * u, fill: '#ffffff', textAlign: 'center' }));
      var it = items[i].split('|');
      o.push(T(it[0], { left: x + 30 * u, top: y + (land ? 140 : 30) * u, width: cw - (land ? 60 : 160) * u, fontFamily: f.h, fontWeight: f.hw, fontSize: 46 * u, fill: '#1d2230' }));
      if (!land) o[o.length - 1].left = x + 140 * u;
      if (it[1]) o.push(T(it[1], { left: land ? x + 30 * u : x + 140 * u, top: y + (land ? 210 : 92) * u, width: cw - (land ? 60 : 170) * u, fontFamily: f.b, fontSize: 28 * u, fill: '#4b5263', lineHeight: 1.3 }));
    }
    return { background: p.bg, objects: o };
  };

  L.minimal = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    var tw = W * 0.8, ts = fit(c.title, tw, 200 * u, f, 3);
    var cw = (f && f.wk) ? f.wk : (f && (f.cond || f.script)) ? 0.42 : (f && f.serif) ? 0.52 : 0.58, tl = Math.min(3, Math.max(1, Math.ceil(String(c.title).length * cw * ts / tw)));
    var room = c.sub ? H * 0.42 : H * 0.55;
    if (ts * 1.05 * tl > room) { ts = room / (1.05 * tl); tl = Math.min(3, Math.max(1, Math.ceil(String(c.title).length * cw * ts / tw))); }
    o.push(R({ left: W * 0.08, top: H * 0.12, width: 90 * u, height: 10 * u, fill: p.accent }));
    if (c.kicker) o.push(T(c.kicker, { left: W * 0.08, top: H * 0.12 + 40 * u, width: tw, fontFamily: f.b, fontSize: 32 * u, fill: p.ink, opacity: 0.7 }));
    o.push(T(c.title, { left: W * 0.08, top: H * 0.3, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: 1.02 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.08, top: H * 0.3 + ts * 1.05 * tl + 60 * u, width: W * 0.7, fontFamily: f.b, fontSize: 34 * u, fill: p.ink, opacity: 0.8, lineHeight: 1.35 }));
    if (c.foot) o.push(T(c.foot, { left: W * 0.08, top: H - 110 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent }));
    return { background: p.bg, objects: o };
  };

  L.band = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    o.push(IMG(photo(c.photo || 'city', W, H), 0, 0, W, H));
    var bh = Math.max(H * 0.36, 300 * u);
    o.push(R({ left: 0, top: (H - bh) / 2, width: W, height: bh, fill: p.bg, opacity: 0.93 }));
    var tw = W * 0.84, ts = fit(c.title, tw, 180 * u, f, 1);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: (H - bh) / 2 + 30 * u, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, textAlign: 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.08, top: H / 2 - ts * 0.6, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.08, top: (H + bh) / 2 - 70 * u, width: tw, fontFamily: f.b, fontSize: 30 * u, fill: p.ink, textAlign: 'center', opacity: 0.85 }));
    return { background: '#333333', objects: o };
  };

  L.polaroid = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [], land = W > H * 1.15;
    var cw = land ? H * 0.72 : Math.min(W * 0.62, H * 0.5), chh = cw * 1.18;
    var cx = land ? W * 0.68 : W / 2, cy = land ? H / 2 : H * 0.4;
    o.push(R({ left: cx - cw / 2, top: cy - chh / 2, width: cw, height: chh, fill: '#ffffff', angle: -4, shadow: { color: 'rgba(0,0,0,0.25)', blur: 40 * u, offsetX: 0, offsetY: 16 * u } }));
    var g = cw * 0.07;
    var img = IMG(photo(c.photo || 'beach', cw - 2 * g, cw - 2 * g), cx - cw / 2 + g, cy - chh / 2 + g, cw - 2 * g, cw - 2 * g, '', { angle: -4 });
    // Rotate the photo around the card's top-left corner so both stay aligned.
    var a = -4 * Math.PI / 180, ox = cx - cw / 2, oy = cy - chh / 2;
    img.left = ox + g * Math.cos(a) - g * Math.sin(a); img.top = oy + g * Math.sin(a) + g * Math.cos(a);
    o.push(img);
    var cap = T(c.kicker || 'Memories', { left: ox, top: oy, width: cw, fontFamily: 'Caveat', fontSize: 64 * u, fill: '#333333', textAlign: 'center', angle: -4 });
    var capY = cw - g + 20 * u;
    cap.left = ox - capY * Math.sin(a); cap.top = oy + capY * Math.cos(a);
    o.push(cap);
    var tx = land ? W * 0.06 : W * 0.08, tw = land ? W * 0.4 : W * 0.84, ty = land ? H * 0.3 : cy + chh / 2 + 60 * u;
    var lines = land ? 2 : 1, ts = fit(c.title, tw, 130 * u, f, lines);
    o.push(T(c.title, { left: tx, top: ty, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: land ? 'left' : 'center' }));
    if (c.sub) o.push(T(c.sub, { left: tx, top: ty + ts * 1.25 * lines + 10 * u, width: tw, fontFamily: f.b, fontSize: 32 * u, fill: p.ink, opacity: 0.8, textAlign: land ? 'left' : 'center' }));
    return { background: p.bg, objects: o };
  };

  L.list = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [], items = c.items || [];
    var tw = W * 0.84, ts = fit(c.title, tw, 150 * u, f, 1);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: H * 0.06, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 300, textAlign: 'center' }));
    o.push(T(c.title, { left: W * 0.08, top: H * 0.06 + 50 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    var top = H * 0.06 + 50 * u + ts * 1.5, rowH = Math.min(150 * u, (H * 0.86 - top) / Math.max(1, items.length));
    items.forEach(function (it, i) {
      var parts = it.split('|'), y = top + i * rowH;
      o.push(T(parts[0], { left: W * 0.1, top: y, width: W * 0.6, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(44 * u, rowH * 0.36), fill: p.ink }));
      if (parts[2]) o.push(T(parts[2], { left: W * 0.7, top: y, width: W * 0.2, fontFamily: f.b, fontWeight: 'bold', fontSize: Math.min(44 * u, rowH * 0.36), fill: p.accent, textAlign: 'right' }));
      if (parts[1]) o.push(T(parts[1], { left: W * 0.1, top: y + Math.min(56 * u, rowH * 0.45), width: W * 0.75, fontFamily: f.b, fontSize: Math.min(28 * u, rowH * 0.24), fill: p.ink, opacity: 0.7 }));
      if (i < items.length - 1) o.push(R({ left: W * 0.1, top: y + rowH - 16 * u, width: W * 0.8, height: 2 * u, fill: p.ink, opacity: 0.12 }));
    });
    if (c.foot) o.push(T(c.foot, { left: W * 0.08, top: H - 90 * u, width: tw, fontFamily: f.b, fontSize: 26 * u, fill: p.ink, textAlign: 'center', opacity: 0.7 }));
    return { background: p.bg, objects: o };
  };

  L.emblem = function (W, H, p, f, c) {
    var s = Math.min(W, H), u = s / 500, o = [], cx = W / 2, cy = H / 2, r = s * 0.36;
    o.push(C({ left: cx - r, top: cy - r, radius: r, fill: p.accent }));
    o.push(C({ left: cx - r * 0.86, top: cy - r * 0.86, radius: r * 0.86, fill: 'rgba(0,0,0,0)', stroke: p.bg, strokeWidth: 3 * u }));
    var ts = fit(c.title, r * 1.4, 64 * u, f, 1);
    o.push(T(c.title, { left: cx - r * 0.75, top: cy - ts * 0.62, width: r * 1.5, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.bg, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: cx - r * 0.75, top: cy + ts * 0.62, width: r * 1.5, fontFamily: f.b, fontWeight: 'bold', fontSize: 13 * u, fill: p.bg, textAlign: 'center', charSpacing: 300 }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: cx - r * 0.75, top: cy - ts * 0.62 - 30 * u, width: r * 1.5, fontFamily: f.b, fontSize: 12 * u, fill: p.bg, textAlign: 'center', charSpacing: 400 }));
    return { background: p.bg, objects: o };
  };

  L.wordmark = function (W, H, p, f, c) {
    var s = Math.min(W, H), u = s / 500, o = [];
    var mark = 90 * u;
    o.push(R({ left: W / 2 - mark / 2, top: H * 0.26, width: mark, height: mark, rx: mark * 0.28, ry: mark * 0.28, fill: p.accent, angle: 0 }));
    o.push(C({ left: W / 2 - mark * 0.22, top: H * 0.26 + mark * 0.28, radius: mark * 0.22, fill: p.bg }));
    var ts = fit(c.title, W * 0.8, 70 * u, f, 1);
    o.push(T(c.title, { left: W * 0.1, top: H * 0.26 + mark + 24 * u, width: W * 0.8, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, textAlign: 'center' }));
    if (c.sub) o.push(T(c.sub.toUpperCase(), { left: W * 0.1, top: H * 0.26 + mark + 24 * u + ts * 1.25, width: W * 0.8, fontFamily: f.b, fontSize: 14 * u, fill: p.ink, textAlign: 'center', charSpacing: 400, opacity: 0.75 }));
    return { background: p.bg, objects: o };
  };

  L.bigNumber = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    var ns = fit(c.num || '50%', W * 0.84, 460 * u, f, 1);
    o.push(T(c.num || '50%', { left: W * 0.08, top: H * 0.5 - ns * 0.75, width: W * 0.84, fontFamily: f.h, fontWeight: f.hw, fontSize: ns, fill: p.accent, textAlign: 'center', lineHeight: 0.9 }));
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.08, top: H * 0.5 - ns * 0.75 - 80 * u, width: W * 0.84, fontFamily: f.b, fontWeight: 'bold', fontSize: 34 * u, fill: p.ink, textAlign: 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.1, top: H * 0.5 + ns * 0.3, width: W * 0.8, fontFamily: f.b, fontWeight: 'bold', fontSize: fit(c.title, W * 0.8, 64 * u, f, 2), fill: p.ink, textAlign: 'center' }));
    if (c.foot) o.push(T(c.foot, { left: W * 0.1, top: H - 110 * u, width: W * 0.8, fontFamily: f.b, fontSize: 28 * u, fill: p.ink, textAlign: 'center', opacity: 0.7 }));
    return { background: p.bg, objects: o };
  };

  L.blobs = function (W, H, p, f, c) {
    var u = Math.min(W, H) / 1080, o = [];
    var blob = 'M52 6 C72 4 92 18 94 40 C96 62 86 86 60 92 C36 98 10 86 6 60 C2 36 22 8 52 6 Z';
    o.push(PATH(blob, { left: -W * 0.12, top: -H * 0.1, scaleX: W * 0.006, scaleY: W * 0.006, fill: p.accent, opacity: 0.9 }));
    o.push(PATH(blob, { left: W * 0.62, top: H * 0.66, scaleX: W * 0.005, scaleY: W * 0.005, fill: p.accent2, opacity: 0.9, angle: 40 }));
    o.push(C({ left: W * 0.78, top: H * 0.12, radius: 30 * u, fill: p.accent2 }));
    o.push(C({ left: W * 0.12, top: H * 0.8, radius: 18 * u, fill: p.accent }));
    var tw = W * 0.76, ts = fit(c.title, tw, 200 * u, f, 2);
    o.push(R({ left: W * 0.08, top: H * 0.5 - ts * 1.4, width: W * 0.84, height: ts * 2.6 + (c.sub ? 110 * u : 0), rx: 36 * u, ry: 36 * u, fill: '#ffffff', opacity: 0.94 }));
    o.push(T(c.title, { left: W * 0.12, top: H * 0.5 - ts * 1.15, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: '#1d2230', textAlign: 'center', lineHeight: 1.0 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.12, top: H * 0.5 + ts * 1.0, width: tw, fontFamily: f.b, fontSize: 34 * u, fill: '#4b5263', textAlign: 'center' }));
    return { background: p.bg, objects: o };
  };

  L.card = function (W, H, p, f, c) {
    // Business card: brand mark left, details right.
    var u = H / 600, o = [];
    o.push(R({ left: 0, top: 0, width: W * 0.36, height: H, fill: p.accent }));
    o.push(C({ left: W * 0.18 - 70 * u, top: H / 2 - 110 * u, radius: 70 * u, fill: 'rgba(0,0,0,0)', stroke: p.bg, strokeWidth: 6 * u }));
    o.push(T((c.kicker || 'AB').slice(0, 2).toUpperCase(), { left: W * 0.18 - 70 * u, top: H / 2 - 82 * u, width: 140 * u, fontFamily: f.h, fontWeight: f.hw, fontSize: 64 * u, fill: p.bg, textAlign: 'center' }));
    o.push(T(c.foot || 'BRAND', { left: 0, top: H / 2 + 60 * u, width: W * 0.36, fontFamily: f.b, fontWeight: 'bold', fontSize: 24 * u, fill: p.bg, textAlign: 'center', charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.42, top: H * 0.2, width: W * 0.54, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.title, W * 0.54, 70 * u, f, 1), fill: p.ink }));
    o.push(T(c.sub || 'Job title', { left: W * 0.42, top: H * 0.2 + 84 * u, width: W * 0.54, fontFamily: f.b, fontSize: 30 * u, fill: p.accent }));
    o.push(R({ left: W * 0.42, top: H * 0.2 + 140 * u, width: 80 * u, height: 4 * u, fill: p.accent }));
    o.push(T(c.body || '+1 555 0100\nhello@brand.com\nbrand.com', { left: W * 0.42, top: H * 0.2 + 170 * u, width: W * 0.54, fontFamily: f.b, fontSize: 28 * u, fill: p.ink, lineHeight: 1.5 }));
    return { background: p.bg, objects: o };
  };

  L.resume = function (W, H, p, f, c) {
    var u = W / 1240, o = [], side = W * 0.34;
    o.push(R({ left: 0, top: 0, width: side, height: H, fill: p.accent }));
    o.push(IMG(photo(c.photo || 'woman', 260 * u, 260 * u), side / 2 - 130 * u, 90 * u, 260 * u, 260 * u, 'circle'));
    var sideInk = '#ffffff';
    o.push(T('CONTACT', { left: 50 * u, top: 420 * u, width: side - 100 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: sideInk, charSpacing: 300 }));
    o.push(T('+1 555 0100\nhello@email.com\nyourwebsite.com\nCity, Country', { left: 50 * u, top: 470 * u, width: side - 100 * u, fontFamily: f.b, fontSize: 24 * u, fill: sideInk, lineHeight: 1.6 }));
    o.push(T('SKILLS', { left: 50 * u, top: 720 * u, width: side - 100 * u, fontFamily: f.b, fontWeight: 'bold', fontSize: 26 * u, fill: sideInk, charSpacing: 300 }));
    (c.items ? c.items.map(function (x) { return x.split('|')[0]; }).slice(0, 5) : ['Brand strategy', 'Visual design', 'Typography', 'Team leadership', 'Client relations']).forEach(function (s, i) {
      o.push(T(s, { left: 50 * u, top: (770 + i * 74) * u, width: side - 100 * u, fontFamily: f.b, fontSize: 24 * u, fill: sideInk }));
      o.push(R({ left: 50 * u, top: (806 + i * 74) * u, width: side - 100 * u, height: 8 * u, rx: 4 * u, ry: 4 * u, fill: 'rgba(255,255,255,0.3)' }));
      o.push(R({ left: 50 * u, top: (806 + i * 74) * u, width: (side - 100 * u) * (0.95 - i * 0.1), height: 8 * u, rx: 4 * u, ry: 4 * u, fill: '#ffffff' }));
    });
    var x = side + 70 * u, tw = W - side - 130 * u;
    o.push(T(c.title, { left: x, top: 100 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.title, tw, 96 * u, f, 1), fill: p.ink }));
    o.push(T((c.sub || 'Graphic Designer').toUpperCase(), { left: x, top: 220 * u, width: tw, fontFamily: f.b, fontSize: 28 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.body || 'Creative designer with eight years of experience building brands, campaigns and digital products for startups and agencies.', { left: x, top: 290 * u, width: tw, fontFamily: f.b, fontSize: 24 * u, fill: p.ink, lineHeight: 1.5, opacity: 0.85 }));
    var y = 470 * u;
    [['EXPERIENCE', [['Senior Designer', 'Studio North  |  2021 to now', 'Led rebrands for 20+ clients and mentored a team of four.'], ['Designer', 'Bright Agency  |  2017 to 2021', 'Created campaigns across print, social and web.']]],
      ['EDUCATION', [['BA Visual Communication', 'City University  |  2013 to 2017', 'Graduated with honors.']]]].forEach(function (sec) {
      o.push(T(sec[0], { left: x, top: y, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.ink, charSpacing: 300 }));
      o.push(R({ left: x, top: y + 48 * u, width: tw, height: 2 * u, fill: p.ink, opacity: 0.15 }));
      y += 80 * u;
      sec[1].forEach(function (job) {
        o.push(T(job[0], { left: x, top: y, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 30 * u, fill: p.ink }));
        o.push(T(job[1], { left: x, top: y + 42 * u, width: tw, fontFamily: f.b, fontSize: 22 * u, fill: p.accent }));
        o.push(T(job[2], { left: x, top: y + 80 * u, width: tw, fontFamily: f.b, fontSize: 22 * u, fill: p.ink, opacity: 0.8, lineHeight: 1.4 }));
        y += 170 * u;
      });
      y += 30 * u;
    });
    return { background: p.bg, objects: o };
  };

  L.slide = function (W, H, p, f, c) {
    // Presentation title slide with a photo strip.
    var u = Math.min(W, H) / 1080, o = [];
    o.push(IMG(photo(c.photo || 'workspace', W * 0.42, H), W * 0.58, 0, W * 0.42, H));
    o.push(R({ left: W * 0.06, top: H * 0.2, width: 14 * u, height: H * 0.42, fill: p.accent }));
    var tw = W * 0.46, ts = fit(c.title, tw, 140 * u, f, 2);
    if (c.kicker) o.push(T(c.kicker.toUpperCase(), { left: W * 0.09, top: H * 0.2, width: tw, fontFamily: f.b, fontWeight: 'bold', fontSize: 28 * u, fill: p.accent, charSpacing: 300 }));
    o.push(T(c.title, { left: W * 0.09, top: H * 0.2 + 60 * u, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink, lineHeight: 1.02 }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.09, top: H * 0.2 + 60 * u + ts * 2.3, width: tw, fontFamily: f.b, fontSize: 34 * u, fill: p.ink, opacity: 0.8 }));
    if (c.foot) o.push(T(c.foot, { left: W * 0.09, top: H - 120 * u, width: tw, fontFamily: f.b, fontSize: 26 * u, fill: p.ink, opacity: 0.6 }));
    return { background: p.bg, objects: o };
  };

  L.banner = function (W, H, p, f, c) {
    // Very wide formats (banners, headers).
    var u = H / 400, o = [];
    o.push(C({ left: W * 0.78, top: -H * 0.5, radius: H * 0.9, fill: p.soft }));
    o.push(C({ left: W * 0.9, top: H * 0.3, radius: H * 0.5, fill: p.accent, opacity: 0.85 }));
    var tw = W * 0.6, ts = fit(c.title, tw, 120 * u, f, 1);
    o.push(T(c.title, { left: W * 0.06, top: H * 0.5 - ts * 0.85, width: tw, fontFamily: f.h, fontWeight: f.hw, fontSize: ts, fill: p.ink }));
    if (c.sub) o.push(T(c.sub, { left: W * 0.06, top: H * 0.5 + ts * 0.35, width: tw, fontFamily: f.b, fontSize: Math.min(32 * u, ts * 0.38), fill: p.ink, opacity: 0.85 }));
    return { background: lin(W, H, [p.bg, p.bg2]), objects: o };
  };

  L.wallpaper = function (W, H, p, f, c) {
    var o = [], s = Math.min(W, H);
    for (var i = 0; i < 6; i++) {
      o.push(C({ left: W * ((i * 37) % 100) / 100 - s * 0.2, top: H * ((i * 53 + 10) % 100) / 100 - s * 0.2, radius: s * (0.18 + (i % 3) * 0.08),
        fill: [p.accent, p.accent2, p.soft][i % 3], opacity: 0.55 }));
    }
    if (c.title) o.push(T(c.title, { left: W * 0.1, top: H * 0.45, width: W * 0.8, fontFamily: f.h, fontWeight: f.hw, fontSize: fit(c.title, W * 0.8, s * 0.12, f, 1), fill: p.ink, textAlign: 'center', opacity: 0.92 }));
    return { background: lin(W, H, [p.bg, p.bg2]), objects: o };
  };

  /* ---------- Categories: which layouts, palettes, fonts and copy each one uses ---------- */
  var CATS = [
    { id: 'ig-post', name: 'Instagram posts', type: 'ig-post', tags: 'social square',
      layouts: ['boldCenter', 'overlay', 'splitPhoto', 'blobs', 'bigNumber', 'frame', 'diagonal', 'polaroid', 'circlePhoto', 'minimal', 'band', 'cards'],
      copy: [
        { kicker: 'This weekend only', title: 'Mega Sale', sub: 'Up to 50% off everything in store', cta: 'Shop now', num: '50%', photo: 'fashion' },
        { kicker: 'New arrival', title: 'Fresh Drop', sub: 'Our summer collection is here', cta: 'Discover', photo: 'beach' },
        { kicker: 'Daily reminder', title: 'Do more of what makes you happy', sub: '@yourhandle', photo: 'flowers', foot: '@yourhandle' },
        { kicker: 'Join us', title: 'Coffee Tasting Night', sub: 'Friday, 7 PM at the roastery', cta: 'Book a seat', photo: 'coffee', num: '7PM' },
        { kicker: 'Tips', title: '3 Ways to Grow', sub: 'Swipe for simple habits', items: ['Read daily|Ten pages a day', 'Move more|A short walk', 'Rest well|Sleep eight hours'], photo: 'plant' },
        { kicker: 'We are hiring', title: 'Join Our Team', sub: 'Designers and developers wanted', cta: 'Apply today', photo: 'workspace', num: '12 roles' }
      ] },
    { id: 'story', name: 'Stories', type: 'story', tags: 'social vertical reel',
      layouts: ['overlay', 'boldCenter', 'splitPhoto', 'circlePhoto', 'blobs', 'polaroid', 'diagonal', 'minimal', 'band'],
      copy: [
        { kicker: 'New post', title: 'Check out our latest drop', sub: 'Tap the link in bio', cta: 'Swipe up', photo: 'fashion' },
        { kicker: 'Weekend vibes', title: 'Travel Diaries', sub: 'Five days on the coast', photo: 'sea' },
        { kicker: 'Live now', title: 'Q and A Session', sub: 'Ask me anything', cta: 'Join live', photo: 'woman' },
        { kicker: 'Menu', title: 'Taco Tuesday', sub: 'Two for one all night', cta: 'Order now', photo: 'food' }
      ] },
    { id: 'ig-portrait', name: 'Portrait posts', type: 'ig-portrait', tags: 'social portrait 4:5',
      layouts: ['overlay', 'boldCenter', 'splitPhoto', 'frame', 'minimal', 'blobs'],
      copy: [
        { kicker: 'Workshop', title: 'Learn Watercolor', sub: 'Beginners welcome, all materials included', cta: 'Sign up', photo: 'flowers' },
        { kicker: 'Quote', title: 'Simplicity is the ultimate sophistication', sub: 'Leonardo da Vinci', photo: 'architecture' },
        { kicker: 'Product launch', title: 'Meet the New Bottle', sub: 'Keeps drinks cold for 24 hours', cta: 'Pre-order', photo: 'nature' }
      ] },
    { id: 'fb-post', name: 'Facebook posts', type: 'fb-post', tags: 'social landscape',
      layouts: ['splitPhoto', 'boldCenter', 'overlay', 'diagonal', 'circlePhoto', 'banner'],
      copy: [
        { kicker: 'Community', title: 'Neighborhood Cleanup Day', sub: 'Saturday 9 AM, gloves provided', cta: 'Volunteer', photo: 'nature' },
        { kicker: 'Announcement', title: 'We Moved!', sub: 'Visit our new store on Main Street', cta: 'Get directions', photo: 'city' },
        { kicker: 'Event', title: 'Spring Craft Fair', sub: 'Local makers, food trucks and music', photo: 'flowers' }
      ] },
    { id: 'x-post', name: 'X posts', type: 'x-post', tags: 'twitter social landscape',
      layouts: ['minimal', 'splitPhoto', 'bigNumber', 'overlay'],
      copy: [
        { kicker: 'Thread', title: 'Ten lessons from building a startup', sub: 'A short thread', foot: '@founder', photo: 'laptop', num: '10' },
        { kicker: 'Stat of the day', title: 'of people read headlines only', num: '80%', foot: 'Source: your research', photo: 'books' }
      ] },
    { id: 'pin', name: 'Pinterest pins', type: 'pin', tags: 'social vertical',
      layouts: ['overlay', 'splitPhoto', 'cards', 'band', 'polaroid'],
      copy: [
        { kicker: 'Easy recipe', title: 'Green Smoothie Bowl', sub: '5 ingredients, 10 minutes', photo: 'fruit', items: ['Blend|Spinach, banana, mango', 'Pour|Into a chilled bowl', 'Top|Granola and berries'] },
        { kicker: 'Home', title: 'Cozy Reading Nook Ideas', sub: 'Make the most of a small corner', photo: 'books', items: ['Light|Warm lamps', 'Texture|Soft throws', 'Green|A few plants'] }
      ] },
    { id: 'yt-thumb', name: 'YouTube thumbnails', type: 'yt-thumb', tags: 'video thumbnail',
      layouts: ['splitPhoto', 'diagonal', 'overlay', 'circlePhoto', 'boldCenter', 'bigNumber'],
      copy: [
        { kicker: 'New video', title: '10 Tips to Design Faster', sub: 'Beginner friendly', photo: 'laptop', num: '10' },
        { kicker: 'Vlog', title: 'I Hiked for 7 Days', sub: 'Was it worth it?', photo: 'mountain', num: '7 DAYS' },
        { kicker: 'Review', title: 'Best Camera Under $500', sub: 'Honest review', photo: 'camera', num: '$500' },
        { kicker: 'Recipe', title: 'Perfect Pasta at Home', sub: 'Only 15 minutes', photo: 'food', num: '15 MIN' }
      ] },
    { id: 'presentation', name: 'Presentations', type: 'presentation', tags: 'slides deck pitch',
      layouts: ['slide', 'minimal', 'cards', 'bigNumber', 'boldCenter', 'splitPhoto', 'overlay'],
      copy: [
        { kicker: 'Quarterly review', title: 'Growth Strategy 2027', sub: 'Marketing team presentation', foot: 'Company name  |  Q1', photo: 'workspace', items: ['Research|Know the market', 'Design|Shape the offer', 'Launch|Go to market'], num: '+48%' },
        { kicker: 'Pitch deck', title: 'The Future of Urban Farming', sub: 'Seed round 2027', foot: 'Confidential', photo: 'plant', items: ['Problem|Food travels too far', 'Solution|Vertical farms in cities', 'Market|$12B by 2030'], num: '$12B' },
        { kicker: 'Lesson 1', title: 'Introduction to Photography', sub: 'Light, composition and color', foot: 'Course name', photo: 'camera', items: ['Light|Find the best hour', 'Frame|Rule of thirds', 'Color|Mood and tone'], num: '1/3' }
      ] },
    { id: 'poster', name: 'Posters', type: 'poster', tags: 'print event',
      layouts: ['boldCenter', 'overlay', 'diagonal', 'frame', 'blobs', 'band', 'splitPhoto'],
      copy: [
        { kicker: 'Live music', title: 'Summer Music Festival', sub: 'August 12 to 14, City Park', cta: 'Get tickets', foot: 'festival.com', photo: 'music' },
        { kicker: 'Exhibition', title: 'Modern Art Week', sub: 'Gallery 21, opening night 6 PM', foot: 'Free entry', photo: 'architecture' },
        { kicker: 'Fitness', title: 'Run the City 10K', sub: 'Sunday 7 AM, register online', cta: 'Register', foot: 'runthecity.com', photo: 'road' }
      ] },
    { id: 'flyer', name: 'Flyers', type: 'flyer', tags: 'print marketing',
      layouts: ['splitPhoto', 'boldCenter', 'cards', 'overlay', 'list', 'diagonal'],
      copy: [
        { kicker: 'Grand opening', title: 'Bakery and Cafe', sub: 'Free coffee for the first 100 guests', cta: 'Visit us', photo: 'coffee', items: ['Fresh bread|Baked every morning', 'Pastries|Sweet and savory', 'Coffee|Locally roasted'] },
        { kicker: 'Lost dog', title: 'Have You Seen Max?', sub: 'Last seen near Oak Street. Call 555 0100', photo: 'mountain', items: ['Breed|Golden retriever', 'Age|4 years', 'Collar|Red with tag'] },
        { kicker: 'Services', title: 'Home Cleaning Experts', sub: 'Reliable, insured and eco friendly', cta: 'Book now', photo: 'architecture', items: ['Deep clean|Top to bottom', 'Move out|Get your deposit back', 'Weekly|Always spotless'] }
      ] },
    { id: 'biz-card', name: 'Business cards', type: 'biz-card', tags: 'print card contact',
      layouts: ['card', 'card', 'card', 'minimal', 'frame'],
      copy: [
        { kicker: 'JD', title: 'Jordan Doe', sub: 'Creative Director', foot: 'STUDIO', body: '+1 555 0100\njordan@studio.com\nstudio.com' },
        { kicker: 'AR', title: 'Alex Rivera', sub: 'Real Estate Agent', foot: 'HOMES', body: '+1 555 0123\nalex@homes.com\nhomes.com' },
        { kicker: 'SK', title: 'Sam Kim', sub: 'Software Engineer', foot: 'DEVCO', body: '+1 555 0199\nsam@devco.io\ndevco.io' }
      ] },
    { id: 'logo', name: 'Logos', type: 'logo', tags: 'brand mark',
      layouts: ['emblem', 'wordmark', 'emblem', 'wordmark'],
      copy: [
        { kicker: 'Est 2026', title: 'Brew', sub: 'Coffee House' },
        { title: 'Northwind', sub: 'Outdoor gear' },
        { kicker: 'Studio', title: 'PIXEL', sub: 'Creative agency' },
        { title: 'Bloom', sub: 'Flower shop' },
        { kicker: 'The', title: 'Bakery', sub: 'Fresh daily' },
        { title: 'Atlas', sub: 'Travel co' }
      ] },
    { id: 'invite', name: 'Invitations', type: 'invite', tags: 'wedding birthday party print',
      layouts: ['frame', 'circlePhoto', 'blobs', 'boldCenter', 'polaroid'],
      copy: [
        { kicker: 'Together with their families', title: 'Sophia and Liam', sub: 'invite you to celebrate their wedding\nSaturday, June 20, 2027\nRose Garden Estate', foot: 'RSVP by May 1', photo: 'flowers' },
        { kicker: 'You are invited', title: 'Emma turns 30', sub: 'Dinner, drinks and dancing\nFriday at 8 PM', foot: 'The Loft, 12 King St', photo: 'woman' },
        { kicker: 'Please join us', title: 'Baby Shower', sub: 'Honoring Mia\nSunday, 2 PM', foot: 'RSVP to Kate', photo: 'flowers' }
      ] },
    { id: 'certificate', name: 'Certificates', type: 'certificate', tags: 'award print',
      layouts: ['frame', 'frame', 'minimal'],
      copy: [
        { kicker: 'Certificate of achievement', title: 'Jane Smith', sub: 'For outstanding performance in the 2026 design program', foot: 'Director  |  December 2026' },
        { kicker: 'Certificate of completion', title: 'Alex Johnson', sub: 'Has successfully completed the Web Development Bootcamp', foot: 'Instructor  |  Date' },
        { kicker: 'Employee of the month', title: 'Sam Lee', sub: 'In recognition of dedication and teamwork', foot: 'Manager  |  Date' }
      ] },
    { id: 'resume', name: 'Resumes', type: 'resume', tags: 'cv job document',
      layouts: ['resume', 'resume', 'resume'],
      copy: [
        { title: 'Olivia Wilson', sub: 'Graphic Designer', photo: 'woman' },
        { title: 'Daniel Gallego', sub: 'Product Manager', photo: 'people' },
        { title: 'Priya Nair', sub: 'Data Analyst', photo: 'woman' }
      ] },
    { id: 'menu', name: 'Menus', type: 'menu', tags: 'restaurant food cafe print',
      layouts: ['list', 'list', 'list'],
      copy: [
        { kicker: 'Our menu', title: 'Cafe Breakfast', items: ['Avocado toast|Sourdough, chili, lime|$9', 'Pancake stack|Maple syrup, berries|$11', 'Granola bowl|Yogurt, honey, fruit|$8', 'Eggs Benedict|Ham, hollandaise|$13', 'Flat white|Double shot|$4'], foot: 'Open daily 7 AM to 2 PM' },
        { kicker: 'Dinner', title: 'Trattoria', items: ['Bruschetta|Tomato, basil, garlic|$8', 'Margherita|Wood fired pizza|$14', 'Carbonara|Guanciale, pecorino|$16', 'Tiramisu|House recipe|$7', 'House wine|Glass|$9'], foot: 'Reservations 555 0100' },
        { kicker: 'Drinks', title: 'Juice Bar', items: ['Green detox|Kale, apple, ginger|$7', 'Sunrise|Orange, carrot, turmeric|$7', 'Berry blast|Mixed berries, banana|$8', 'Cold brew|18 hour steep|$5'], foot: 'Ask about our daily special' }
      ] },
    { id: 'li-banner', name: 'LinkedIn banners', type: 'li-banner', tags: 'banner header profile',
      layouts: ['banner', 'banner', 'banner'],
      copy: [
        { title: 'Helping brands tell better stories', sub: 'Brand strategist  |  Speaker  |  Writer' },
        { title: 'Building tools for developers', sub: 'Software engineer at a startup' },
        { title: 'Design that drives growth', sub: 'Product designer, open to projects' }
      ] },
    { id: 'yt-banner', name: 'YouTube banners', type: 'yt-banner', tags: 'channel art banner',
      layouts: ['banner', 'banner', 'overlay'],
      copy: [
        { title: 'Cooking with Maya', sub: 'New recipes every Tuesday', photo: 'food' },
        { title: 'Tech Explained', sub: 'Gadgets, reviews and how-tos', photo: 'laptop' }
      ] },
    { id: 'fb-cover', name: 'Facebook covers', type: 'fb-cover', tags: 'banner header',
      layouts: ['banner', 'band', 'banner'],
      copy: [
        { kicker: 'Welcome', title: 'Green Leaf Garden Center', sub: 'Plants, pots and expert advice', photo: 'plant' },
        { kicker: 'Since 1998', title: 'Harbor Fish Market', sub: 'Fresh catch every morning', photo: 'sea' }
      ] },
    { id: 'email-header', name: 'Email headers', type: 'email-header', tags: 'newsletter banner',
      layouts: ['banner', 'banner', 'banner'],
      copy: [{ title: 'The Monday Newsletter', sub: 'Issue 42' }, { title: 'Holiday Sale', sub: '30% off sitewide' }, { title: 'Product Update', sub: 'What is new this month' }] },
    { id: 'infographic', name: 'Infographics', type: 'infographic', tags: 'data chart steps',
      layouts: ['cards', 'list', 'cards'],
      copy: [
        { title: 'How Coffee Is Made', sub: 'From farm to cup', items: ['Harvest|Cherries are picked by hand', 'Process|Beans are washed and dried', 'Roast|Heat brings out flavor', 'Brew|Hot water meets ground coffee'] },
        { kicker: 'Guide', title: 'Healthy Habits', items: ['Drink water|Eight glasses a day', 'Walk|10,000 steps', 'Sleep|Seven to nine hours', 'Unplug|An hour before bed', 'Stretch|Five minutes each morning'], foot: 'Small steps, big results' }
      ] },
    { id: 'postcard', name: 'Postcards', type: 'postcard', tags: 'print travel',
      layouts: ['overlay', 'polaroid', 'splitPhoto', 'band'],
      copy: [
        { kicker: 'Greetings from', title: 'The Mountains', sub: 'Wish you were here', photo: 'mountain' },
        { kicker: 'Hello from', title: 'Sunny Beach', sub: 'Sun, sand and sea', photo: 'beach' }
      ] },
    { id: 'desktop-wallpaper', name: 'Desktop wallpapers', type: 'desktop-wallpaper', tags: 'background personal',
      layouts: ['wallpaper', 'wallpaper', 'wallpaper', 'overlay'],
      copy: [{ title: 'Stay focused' }, { title: '' }, { title: 'Dream big' }, { title: 'Breathe', sub: 'One thing at a time', photo: 'lake' }] },
    { id: 'phone-wallpaper', name: 'Phone wallpapers', type: 'phone-wallpaper', tags: 'background personal',
      layouts: ['wallpaper', 'wallpaper', 'overlay'],
      copy: [{ title: 'Good vibes' }, { title: '' }, { title: 'Wander', sub: 'Explore more', photo: 'forest' }] }
  ];

  var PAL_ORDER = ['sunset', 'mint', 'night', 'cream', 'berry', 'ocean', 'forest', 'blush', 'mono', 'lemon', 'slate', 'sky', 'coral', 'gold', 'lilac', 'tomato'];
  var FONT_ORDER = ['bold', 'modern', 'editorial', 'friendly', 'tech', 'punchy', 'classic', 'retro', 'clean', 'magazine', 'slab', 'hand', 'corporate', 'elegant'];
  var LAYOUT_FONTS = { frame: ['elegant', 'classic', 'editorial'], emblem: ['slab', 'classic', 'retro', 'modern', 'editorial', 'bold'], wordmark: ['clean', 'tech', 'editorial', 'friendly', 'modern', 'retro'],
    card: ['corporate', 'editorial', 'tech'], resume: ['corporate', 'editorial', 'clean'], list: ['editorial', 'magazine', 'friendly'], banner: ['modern', 'editorial', 'tech', 'friendly', 'clean'] };
  var LAYOUT_PALS = { frame: ['cream', 'gold', 'blush', 'mono', 'forest'], resume: ['slate', 'ocean', 'forest'], card: ['mono', 'cream', 'slate', 'mint'], list: ['cream', 'mono', 'mint', 'night'],
    overlay: ['sunset', 'berry', 'lemon', 'ocean', 'tomato'], band: ['mono', 'cream', 'night', 'lemon'], emblem: ['cream', 'night', 'forest', 'tomato', 'mint', 'gold'], wordmark: ['mono', 'sky', 'cream', 'lilac', 'mint', 'night'] };

  var list = [];
  CATS.forEach(function (cat, ci) {
    var t = type(cat.type);
    cat.layouts.forEach(function (lname, i) {
      var copy = cat.copy[i % cat.copy.length];
      var pals = LAYOUT_PALS[lname] || PAL_ORDER, fonts = LAYOUT_FONTS[lname] || FONT_ORDER;
      var pal = P[pals[(i + ci * 3) % pals.length]], font = F[fonts[(i * 2 + ci) % fonts.length]];
      if (lname === 'frame' && cat.id === 'invite' && i > 0) font = F[['classic', 'editorial'][i % 2]];
      var name = (copy.title || copy.sub || cat.name).replace(/\n/g, ' ');
      list.push({
        id: cat.id + '-' + i, name: name, category: cat.id, w: t.w, h: t.h, typeName: t.name, typeId: t.id,
        tags: [cat.name, cat.tags, lname, copy.kicker || '', copy.sub || ''].join(' ').toLowerCase(),
        fonts: [font.h, font.b],
        build: (function (fn, pal, font, copy) { return function (W, H) { return fn(W, H, pal, font, copy); }; })(L[lname], pal, font, copy)
      });
    });
  });

  // The hand-made featured designs from version 1.
  (window.PIX_FEATURED || []).forEach(function (t, i) {
    var ft = TYPES.filter(function (x) { return x.w === t.w && x.h === t.h; })[0];
    list.push({ id: 'featured-' + i, name: t.name, category: 'featured', w: t.w, h: t.h, typeName: ft ? ft.name : t.w + ' x ' + t.h, typeId: ft ? ft.id : '',
      tags: ('featured ' + t.name + ' ' + (ft ? ft.name + ' ' + ft.group : '')).toLowerCase(), build: t.build, fonts: [] });
  });

  var categories = [{ id: 'featured', name: 'Featured' }].concat(CATS.map(function (c) { return { id: c.id, name: c.name }; }));

  window.PIX_TYPES = TYPES;
  window.PIX_TEMPLATES = list;
  window.PIX_TEMPLATE_CATS = categories;
  window.PIX_PHOTOS = PH;
  // The building blocks, shared with the larger generated library in templates-library.js.
  window.PIX_TPL_KIT = { TYPES: TYPES, type: type, P: P, F: F, PH: PH, photo: photo, T: T, R: R, C: C, POLY: POLY, PATH: PATH, IMG: IMG,
    lin: lin, fit: fit, L: L };
})();

/* Template search: every word of the query has to match the start of a word in the template's name, tags or size name.
 * A word also matches its singular ("sports" finds "sport") and a few common other words for the
 * same thing ("soccer" finds football templates, "gym" finds fitness ones).
 */
(function () {
  'use strict';
  var ALIAS = {
    soccer: 'football', futbol: 'football', footy: 'football', football: 'soccer rugby', sport: 'sports fitness', sports: 'sport fitness',
    gym: 'fitness workout', workout: 'fitness gym', fitness: 'gym workout', exercise: 'fitness workout gym', training: 'workout coaching',
    pingpong: 'table tennis ping pong', tt: 'table tennis', game: 'match sports gaming', games: 'match sports gaming', match: 'versus game',
    gaming: 'esports game', gamer: 'esports gaming', esport: 'esports', marathon: 'running run', jog: 'running', jogging: 'running',
    bicycle: 'cycling', biking: 'cycling', swim: 'swimming', karate: 'martial', judo: 'martial', taekwondo: 'martial',
    xmas: 'christmas', bday: 'birthday', bdays: 'birthday', deepavali: 'diwali', ramzan: 'ramadan', eid: 'ramadan',
    party: 'birthday event celebration', celebration: 'party festival', festival: 'festivals holiday', festivals: 'festival holiday', holiday: 'festival season',
    school: 'education class', class: 'education lesson', teacher: 'education school', study: 'education', college: 'education university',
    restaurant: 'food menu cafe', cafe: 'coffee', drinks: 'food drink', meal: 'food',
    job: 'hiring career resume', jobs: 'hiring career', hiring: 'job career', vacancy: 'hiring job',
    sale: 'offer discount deal', offer: 'sale discount deal', discount: 'sale offer', deal: 'sale offer',
    doctor: 'clinic medical health', hospital: 'clinic medical', health: 'wellness medical', dentist: 'clinic dental',
    wedding: 'marriage invite', marriage: 'wedding', thanks: 'thank', thankyou: 'thank',
    meeting: 'business', company: 'business corporate', startup: 'business tech', podcast: 'podcast album', music: 'concert song band',
    building: 'architecture', buildings: 'building architecture', architecture: 'building', jungle: 'forest wildlife', forest: 'jungle',
    infrastructure: 'construction bridge', infra: 'infrastructure construction', union: 'unions', unions: 'union', collage: 'collages photos memories',
    memory: 'memories', memories: 'memory throwback', animal: 'animals wildlife', animals: 'animal wildlife pets', plant: 'plants gardening', plants: 'plant gardening',
    kid: 'kids', kids: 'kid children', child: 'kids children', children: 'kids', son: 'boy', daughter: 'girl', friend: 'friends friendship', friends: 'friendship',
    happy: 'happiness', happiness: 'happy', sad: 'sadness', road: 'roads', roads: 'road highway', autumn: 'fall', monsoon: 'rain', university: 'college',
    concert: 'music live', dj: 'music party', travel: 'trip holiday tour', trip: 'travel', tour: 'travel trip', vacation: 'travel holiday',
    film: 'movie cinema', films: 'movie film cinema', movie: 'film cinema', movies: 'movie film cinema', cinema: 'movie film', bollywood: 'movie dance',
    hollywood: 'movie', theater: 'theatre', drama: 'theatre', icecream: 'ice', gelato: 'icecream ice', bbq: 'barbecue', grill: 'barbecue',
    ramen: 'noodles', noodle: 'noodles', whisky: 'cocktail', whiskey: 'cocktail', cocktails: 'cocktail', mocktail: 'cocktail', pub: 'beer',
    tokyo: 'japan', kyoto: 'japan', rome: 'italy', venice: 'italy', bangkok: 'thailand', seoul: 'korea', nyc: 'newyork', bombay: 'mumbai',
    jaipur: 'rajasthan', srinagar: 'kashmir', athens: 'greece', santorini: 'greece', cairo: 'egypt', pyramids: 'egypt', uae: 'dubai',
    rap: 'hiphop', rapper: 'hiphop', sax: 'jazz', saxophone: 'jazz', orchestra: 'classical', symphony: 'classical', vocals: 'singing',
    sari: 'saree', purse: 'handbag', bag: 'handbag', bags: 'handbag', doughnut: 'donut', doughnuts: 'donut', idli: 'dosa', pulao: 'biryani',
    momo: 'momos', dumplings: 'momos', dimsum: 'momos', taco: 'tacos', tea: 'chai', biscuits: 'cookies', bike: 'cycling motorcycle',
    motorbike: 'motorcycle', biker: 'motorcycle', skate: 'skateboard skating', bouldering: 'climbing', ink: 'tattoo', bitcoin: 'crypto',
    stocks: 'investment', mortgage: 'loan', bookkeeping: 'accounting', standup: 'comedy', comedian: 'comedy', scary: 'horror', haunted: 'horror',
    gallery: 'museum', farewell: 'goodbye', goodbye: 'farewell', cruise: 'ship', boat: 'ship', falls: 'waterfall', techno: 'edm',
    ballerina: 'ballet', tango: 'salsa ballroom', dhol: 'bhangra', masjid: 'mosque', mandir: 'temple', chapel: 'church', crochet: 'knitting',
    garage: 'mechanic', newyear: 'nye', nye: 'newyear', iceberg: 'glacier'
  };
  function variants(w) {
    var v = [w];
    if (ALIAS[w]) v = v.concat(ALIAS[w].split(' ').filter(Boolean));
    if (w.length > 4 && /ies$/.test(w)) v.push(w.slice(0, -3) + 'y');
    else if (w.length > 4 && /(sh|ch|x|ss)es$/.test(w)) v.push(w.slice(0, -2));
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) v.push(w.slice(0, -1));
    return v;
  }
  function clean(s) { return ' ' + String(s || '').toLowerCase().replace(/[^a-z0-9&]+/g, ' ') + ' '; }
  // Every word used by the templates, so a query word that is a whole word somewhere ("holi")
  // matches only whole words, and an unfinished word ("footb") still matches as a prefix.
  var vocab = null, vocabN = -1, modes = {};
  function whole(x) {
    var all = window.PIX_TEMPLATES || [];
    if (!vocab || vocabN !== all.length) {
      vocab = Object.create(null); vocabN = all.length; modes = {};
      all.forEach(function (t) { vocab[clean(t.name + ' ' + t.tags + ' ' + t.typeName)] = 1; });
      vocab = Object.keys(vocab).join('');
    }
    return vocab.indexOf(' ' + x + ' ') > -1;
  }
  function plan(w) {
    if (modes[w]) return modes[w];
    var v = variants(w).map(function (x) { return clean(x).trim(); }).filter(Boolean);
    var exact = v.some(whole);
    return (modes[w] = { v: v, exact: exact });
  }
  window.PIX_TPL_MATCH = function (text, q) {
    var t = clean(text);
    return clean(q).trim().split(' ').filter(Boolean).every(function (w) {
      var m = plan(w);
      return m.v.some(function (x) {
        if (!m.exact) return t.indexOf(' ' + x) > -1;
        return t.indexOf(' ' + x + ' ') > -1 || t.indexOf(' ' + x + 's ') > -1 || t.indexOf(' ' + x + 'es ') > -1;
      });
    });
  };

  /* Search results: your own templates first, then the photo templates (the ones made for that word first), then the rest, each in library order. */
  window.PIX_TPL_RANK = function (items, q) {
    if (!q || !String(q).trim()) return items;
    var words = String(q).toLowerCase().split(/\s+/).filter(Boolean);
    /* A photo template made for the word itself (jungle for "jungle") comes before photo templates that only mention it. */
    /* The words a topic can be named by: each word, its other words ("film" also means movie) and two
       words run together ("new year" is the newyear topic, "ice cream" the icecream one). */
    var named = {};
    words.forEach(function (w, i) {
      variants(w).forEach(function (x) { named[x] = 1; });
      if (words[i + 1]) named[w + words[i + 1]] = 1;
    });
    function rank(t) { return t.mine ? 0 : /^lib-photo\d/.test(t.id) ? (t.topic && named[t.topic] ? 1 : 2) : 3; }
    /* Within the photo groups, take one of each title before repeating any, and start each title in a
       different size, so the first results differ in both wording and shape. */
    var tIdx = {}, fIdx = {}, nt = 0, nf = 0;
    var rows = items.map(function (t, i) {
      var r = rank(t);
      if (r === 1 || r === 2) {
        if (tIdx[r + '|' + t.name] == null) tIdx[r + '|' + t.name] = nt++;
        if (fIdx[r + '|' + t.typeId] == null) fIdx[r + '|' + t.typeId] = nf++;
      }
      return { r: r, i: i, t: t };
    });
    var groups = {};
    rows.forEach(function (x) {
      if (x.r !== 1 && x.r !== 2) return;
      var k = x.r + '|' + x.t.name;
      (groups[k] = groups[k] || []).push(x);
    });
    Object.keys(groups).forEach(function (k) {
      var ti = tIdx[k], g = groups[k], F = Math.max(1, nf);
      var c = {};
      g.forEach(function (x) { x.o = ((fIdx[x.r + '|' + x.t.typeId] - ti) % F + F) % F; x.c = c[x.t.typeId] = (c[x.t.typeId] || 0) + 1; });
      g.sort(function (a, b) { return a.c - b.c || a.o - b.o || a.i - b.i; });
      g.forEach(function (x, n) { x.n = n + 1; });
    });
    return rows
      .sort(function (a, b) { return a.r - b.r || (a.n || 0) - (b.n || 0) || (a.n ? tIdx[a.r + '|' + a.t.name] - tIdx[b.r + '|' + b.t.name] : 0) || a.i - b.i; })
      .map(function (x) { return x.t; });
  };
})();
