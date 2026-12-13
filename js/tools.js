/* Pixboard Tools panel: bulk create, captions, voiceover, PDF import, styles, color palettes, mockups,
 * translate, beat sync and version history. Everything runs in the browser.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, h = PB.h, state = PB.state, canvas = PB.canvas, STORE = window.PB_STORE;

  /* ---------- Shared helpers ---------- */
  // Pages as JSON, with the page being edited up to date.
  function pagesNow() { var p = state.pages.slice(); if (!state.loading) p[state.current] = PB.snapshot(); return p; }
  function walk(list, fn) { (list || []).forEach(function (o) { fn(o); if (o.objects && o.pbType !== 'sticker') walk(o.objects, fn); }); }
  // Replace pages' JSON. The page on screen is reloaded as one undoable step.
  function putPages(map) {
    var cur = map[state.current];
    Object.keys(map).forEach(function (k) { if (+k !== state.current) { state.pages[+k] = map[k]; state.thumbs[+k] = null; } });
    return PB.loadFontsFor(Object.keys(map).map(function (k) { return map[k]; })).catch(function () { }).then(function () {
      fabric.util.clearFabricFontCache();
      return new Promise(function (resolve) {
        if (cur == null) { resolve(); return; }
        PB.loadJSON(cur, function () { PB.refreshTextMetrics && PB.refreshTextMetrics(canvas); canvas.requestRenderAll(); PB.commit(); resolve(); });
      });
    }).then(function () { PB.regenerateAllThumbs(); PB.scheduleSave(); });
  }
  function scopePages(scope) { return scope === 'all' ? state.pages.map(function (_, i) { return i; }) : [state.current]; }
  function lum(c) { var s = new fabric.Color(c).getSource(); return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]; }
  function solid(c) { return typeof c === 'string' && c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c.replace(/\s/g, '')); }
  function hsl(c) {
    var s = new fabric.Color(c).getSource(), r = s[0] / 255, g = s[1] / 255, b = s[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, hh = 0, ss = 0, d = mx - mn;
    if (d) { ss = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    return [hh, ss * 100, l * 100];
  }
  function fromHsl(hh, ss, l) {
    var h = (((hh % 360) + 360) % 360) / 360, sat = Math.max(0, Math.min(100, ss)) / 100, li = Math.max(0, Math.min(100, l)) / 100;
    var q = li < 0.5 ? li * (1 + sat) : li + sat - li * sat, p = 2 * li - q;
    function ch(t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    var v = sat ? [ch(h + 1 / 3), ch(h), ch(h - 1 / 3)] : [li, li, li];
    return '#' + v.map(function (x) { var n = Math.round(x * 255).toString(16); return n.length < 2 ? '0' + n : n; }).join('');
  }
  function swatch(c, onClick, title) {
    var b = h('button', { class: 'tool-swatch', title: title || c }); b.style.background = c;
    b.addEventListener('click', function () { onClick(c); });
    return b;
  }
  function applyColor(c) {
    if (!PB.active()) { PB.toast('Select something on the page to give it this color.'); return; }
    PB.applyFillColor(c); PB.commit();
  }

  /* ---------- Styles: one set of fonts and colors across the design ---------- */
  var STYLES = [
    { name: 'Fresh mint', fonts: ['Poppins', 'Inter'], colors: ['#0b3d3a', '#0f9d8a', '#7fd8c6', '#f2fbf8', '#ffb547'] },
    { name: 'Sunset', fonts: ['Playfair Display', 'Lato'], colors: ['#2b1b3d', '#c8435b', '#f08a5d', '#f9d56e', '#fff7ec'] },
    { name: 'Ocean', fonts: ['Montserrat', 'Open Sans'], colors: ['#0a2342', '#2ca6a4', '#98d9e6', '#f2f7fa', '#f6c344'] },
    { name: 'Clay', fonts: ['DM Serif Display', 'DM Sans'], colors: ['#3a2a20', '#b5653b', '#e0b48f', '#f6ede4', '#6d8a6a'] },
    { name: 'Neon night', fonts: ['Space Grotesk', 'Inter'], colors: ['#0d0221', '#2d1e6b', '#ff2a6d', '#05d9e8', '#f7f7ff'] },
    { name: 'Forest', fonts: ['Merriweather', 'Nunito'], colors: ['#1b2d24', '#3f6e4f', '#9bbf8b', '#f3f1e6', '#d98f3e'] },
    { name: 'Candy', fonts: ['Quicksand', 'Nunito'], colors: ['#4a2c5e', '#ff6fa5', '#ffc6d9', '#fff5fa', '#7ad3f7'] },
    { name: 'Monochrome', fonts: ['Archivo', 'Work Sans'], colors: ['#111111', '#444444', '#9a9a9a', '#f4f4f4', '#e63946'] },
    { name: 'Royal', fonts: ['Cinzel', 'Lora'], colors: ['#1c1b3a', '#433d8b', '#c9a227', '#f5f1e3', '#8e1b3a'] },
    { name: 'Citrus', fonts: ['Outfit', 'Figtree'], colors: ['#203020', '#e3a018', '#f3d250', '#fffbea', '#2f9c95'] },
    { name: 'Editorial', fonts: ['Bodoni Moda', 'Libre Baskerville'], colors: ['#161616', '#5a5a5a', '#d9cfc1', '#faf7f2', '#b23a48'] },
    { name: 'Tech', fonts: ['Sora', 'Manrope'], colors: ['#0f172a', '#334155', '#38bdf8', '#f8fafc', '#a3e635'] }
  ];
  /* Recolor pages with a palette (keeping light and dark where they were) and, if given, set heading and body fonts. */
  PB.applyStyle = function (style, scope) {
    var idx = scopePages(scope), pages = pagesNow(), used = {}, parsed = {};
    function count(c) { if (solid(c)) { var x = PB.hex(c); used[x] = (used[x] || 0) + 1; } }
    idx.forEach(function (i) {
      var j = parsed[i] = JSON.parse(pages[i]);
      count(j.background);
      walk(j.objects, function (o) {
        if (o.type === 'image' || o.pbType === 'sticker') return;
        count(o.fill); if (o.stroke) count(o.stroke);
        if (o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (ch) { count(o.styles[l][ch].fill); }); });
        if (o.pbBubble) { count(o.pbBubble.fill); }
      });
    });
    var cols = Object.keys(used).sort(function (a, b) { return lum(a) - lum(b); });
    var pal = (style.colors || []).slice().sort(function (a, b) { return lum(a) - lum(b); }), map = {};
    cols.forEach(function (c, k) { map[c] = pal.length ? pal[cols.length < 2 ? 0 : Math.round(k * (pal.length - 1) / (cols.length - 1))] : c; });
    function mc(c) { return solid(c) && map[PB.hex(c)] ? map[PB.hex(c)] : c; }
    var out = {};
    idx.forEach(function (i) {
      var j = parsed[i], maxFs = 0;
      if (style.colors) j.background = mc(j.background);
      walk(j.objects, function (o) { if (/text/.test(o.type)) maxFs = Math.max(maxFs, (o.fontSize || 0) * Math.abs(o.scaleY || 1)); });
      walk(j.objects, function (o) {
        if (o.type === 'image' || o.pbType === 'sticker') return;
        if (style.colors) {
          o.fill = mc(o.fill); if (o.stroke) o.stroke = mc(o.stroke);
          if (o.pbBaseFill) o.pbBaseFill = mc(o.pbBaseFill);
          if (o.pbBubble) o.pbBubble = Object.assign({}, o.pbBubble, { fill: mc(o.pbBubble.fill), stroke: mc(o.pbBubble.stroke) });
          if (o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (ch) { if (o.styles[l][ch].fill) o.styles[l][ch].fill = mc(o.styles[l][ch].fill); }); });
        }
        if (style.fonts && /text/.test(o.type)) {
          var big = (o.fontSize || 0) * Math.abs(o.scaleY || 1) >= maxFs * 0.62;
          o.fontFamily = big ? style.fonts[0] : style.fonts[1];
          if (o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (ch) { delete o.styles[l][ch].fontFamily; }); });
        }
      });
      out[i] = JSON.stringify(j);
    });
    return putPages(out);
  };

  /* ---------- Colors: palette from a photo and color harmonies ---------- */
  // Main colors of a picture: k-means on a small copy, biggest groups first.
  PB.paletteFromImage = function (el, k) {
    k = k || 6;
    var c = document.createElement('canvas'), n = 72; c.width = n; c.height = n;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(el, 0, 0, n, n);
    var d = x.getImageData(0, 0, n, n).data, px = [];
    for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 128) px.push([d[i], d[i + 1], d[i + 2]]);
    if (!px.length) return [];
    function dist(a, b) { var r = a[0] - b[0], g = a[1] - b[1], bl = a[2] - b[2]; return r * r + g * g + bl * bl; }
    var cents = [px[Math.floor(px.length / 2)]];
    while (cents.length < k) { // start far apart so small bright accents get a group too
      var far = null, fd = -1;
      for (var p = 0; p < px.length; p += 7) { var m = Infinity; cents.forEach(function (ce) { m = Math.min(m, dist(px[p], ce)); }); if (m > fd) { fd = m; far = px[p]; } }
      cents.push(far.slice());
    }
    var sizes = [];
    for (var it = 0; it < 12; it++) {
      var sums = cents.map(function () { return [0, 0, 0, 0]; });
      px.forEach(function (q) { var bi = 0, bd = Infinity; cents.forEach(function (ce, ci) { var dd = dist(q, ce); if (dd < bd) { bd = dd; bi = ci; } }); var s = sums[bi]; s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; s[3]++; });
      cents = sums.map(function (s, ci) { return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cents[ci]; });
      sizes = sums.map(function (s) { return s[3]; });
    }
    return cents.map(function (ce, ci) { return { c: '#' + new fabric.Color('rgb(' + ce.map(Math.round).join(',') + ')').toHex(), n: sizes[ci] }; })
      .filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).map(function (x) { return x.c; });
  };
  PB.harmonies = function (c) {
    var v = hsl(c), H = v[0], S = v[1], L = v[2];
    return [
      ['Complementary', [c, fromHsl(H + 180, S, L)]],
      ['Analogous', [fromHsl(H - 30, S, L), c, fromHsl(H + 30, S, L)]],
      ['Triadic', [c, fromHsl(H + 120, S, L), fromHsl(H + 240, S, L)]],
      ['Split complementary', [c, fromHsl(H + 150, S, L), fromHsl(H + 210, S, L)]],
      ['Square', [c, fromHsl(H + 90, S, L), fromHsl(H + 180, S, L), fromHsl(H + 270, S, L)]],
      ['Shades', [fromHsl(H, S, Math.max(8, L - 30)), fromHsl(H, S, Math.max(4, L - 15)), c, fromHsl(H, S, Math.min(92, L + 15)), fromHsl(H, S, Math.min(97, L + 30))]]
    ];
  };
  function addBrandColors(list) {
    if (!PB.brand) return;
    list.forEach(function (c) { if (PB.brand.colors.indexOf(c) < 0) PB.brand.colors.push(c); });
    STORE.setMeta('brand', PB.brand);
    PB.toast('Added to your brand colors.');
  }

  /* ---------- Mockups ---------- */
  var MOCKUPS = [['phone', 'Phone'], ['laptop', 'Laptop'], ['tablet', 'Tablet'], ['browser', 'Browser window'], ['poster', 'Framed poster'], ['card', 'Printed card']];
  function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function drawCover(x, img, X, Y, W, H) {
    var s = Math.max(W / img.width, H / img.height), sw = W / s, sh = H / s;
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, X, Y, W, H);
  }
  function fitBox(aw, ah, maxW, maxH) { var s = Math.min(maxW / aw, maxH / ah); return { w: aw * s, h: ah * s }; }
  function shadow(x, blur, dy, a) { x.shadowColor = 'rgba(20,24,35,' + (a || 0.28) + ')'; x.shadowBlur = blur; x.shadowOffsetY = dy; }
  function mockBg(kind) { return kind === 'poster' ? '#e6e0d6' : '#e6eaf0'; }
  PB.drawMockup = function (kind, img) {
    var W = 1600, H = 1200, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.fillStyle = mockBg(kind); x.fillRect(0, 0, W, H); // flat, so the page around it can match
    var ar = img.width / img.height;
    if (kind === 'phone') {
      var ph = 1000, pw = ph * 0.49, px = (W - pw) / 2, py = (H - ph) / 2;
      x.save(); shadow(x, 60, 30); rr(x, px, py, pw, ph, 70); x.fillStyle = '#16181d'; x.fill(); x.restore();
      rr(x, px + 22, py + 22, pw - 44, ph - 44, 52); x.save(); x.clip(); x.fillStyle = '#fff'; x.fill(); drawCover(x, img, px + 22, py + 22, pw - 44, ph - 44); x.restore();
      rr(x, W / 2 - 60, py + 38, 120, 30, 15); x.fillStyle = '#16181d'; x.fill();
    } else if (kind === 'tablet') {
      var tb = fitBox(ar >= 1 ? 4 : 3, ar >= 1 ? 3 : 4, 1240, 960), tx = (W - tb.w) / 2, ty = (H - tb.h) / 2;
      x.save(); shadow(x, 60, 30); rr(x, tx, ty, tb.w, tb.h, 48); x.fillStyle = '#1f2229'; x.fill(); x.restore();
      x.save(); rr(x, tx + 34, ty + 34, tb.w - 68, tb.h - 68, 16); x.clip(); drawCover(x, img, tx + 34, ty + 34, tb.w - 68, tb.h - 68); x.restore();
    } else if (kind === 'laptop') {
      var sw = 1120, sh = 700, sx = (W - sw) / 2, sy = 190;
      x.save(); shadow(x, 50, 20); rr(x, sx, sy, sw, sh, 26); x.fillStyle = '#20232a'; x.fill(); x.restore();
      x.save(); x.beginPath(); x.rect(sx + 28, sy + 28, sw - 56, sh - 64); x.clip(); x.fillStyle = '#fff'; x.fillRect(sx, sy, sw, sh); drawCover(x, img, sx + 28, sy + 28, sw - 56, sh - 64); x.restore();
      x.save(); shadow(x, 40, 18, 0.22); x.beginPath(); x.moveTo(sx - 110, sy + sh + 8); x.lineTo(sx + sw + 110, sy + sh + 8); x.lineTo(sx + sw + 70, sy + sh + 52); x.lineTo(sx - 70, sy + sh + 52); x.closePath();
      var bg = x.createLinearGradient(0, sy + sh, 0, sy + sh + 52); bg.addColorStop(0, '#c9ced6'); bg.addColorStop(1, '#9aa1ad'); x.fillStyle = bg; x.fill(); x.restore();
      rr(x, W / 2 - 90, sy + sh + 8, 180, 14, 7); x.fillStyle = '#8b929e'; x.fill();
    } else if (kind === 'browser') {
      var bw = 1340, bh = 940, bx = (W - bw) / 2, by = (H - bh) / 2;
      x.save(); shadow(x, 60, 24); rr(x, bx, by, bw, bh, 18); x.fillStyle = '#fff'; x.fill(); x.restore();
      x.save(); rr(x, bx, by, bw, bh, 18); x.clip(); x.fillStyle = '#e8ebf0'; x.fillRect(bx, by, bw, 64);
      ['#ff5f57', '#febc2e', '#28c840'].forEach(function (col, i) { x.beginPath(); x.arc(bx + 34 + i * 30, by + 32, 9, 0, Math.PI * 2); x.fillStyle = col; x.fill(); });
      rr(x, bx + 150, by + 16, bw - 300, 32, 16); x.fillStyle = '#fff'; x.fill();
      drawCover(x, img, bx, by + 64, bw, bh - 64); x.restore();
    } else if (kind === 'poster') {
      var pb = fitBox(img.width, img.height, 720, 840), fx = (W - pb.w) / 2, fy = (H - pb.h) / 2 - 30, f = 34, m = 46;
      x.save(); shadow(x, 50, 26, 0.32); x.fillStyle = '#2a2622'; x.fillRect(fx - f - m, fy - f - m, pb.w + 2 * (f + m), pb.h + 2 * (f + m)); x.restore();
      x.fillStyle = '#fbfaf7'; x.fillRect(fx - m, fy - m, pb.w + 2 * m, pb.h + 2 * m);
      x.drawImage(img, fx, fy, pb.w, pb.h);
      x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 2; x.strokeRect(fx - m, fy - m, pb.w + 2 * m, pb.h + 2 * m);
    } else {
      var cb = fitBox(img.width, img.height, 900, 820);
      x.save(); x.translate(W / 2, H / 2); x.rotate(-0.07); shadow(x, 40, 22, 0.3);
      x.fillStyle = '#fff'; x.fillRect(-cb.w / 2, -cb.h / 2, cb.w, cb.h); x.shadowColor = 'transparent';
      x.drawImage(img, -cb.w / 2, -cb.h / 2, cb.w, cb.h); x.restore();
    }
    return c;
  };
  function pageImage() {
    return PB.renderPage(state.current, 'png', { scale: Math.min(2, 1600 / Math.max(PB.W(), PB.H())) }).then(function (url) {
      return new Promise(function (resolve, reject) { var im = new Image(); im.onload = function () { resolve(im); }; im.onerror = reject; im.src = url; });
    });
  }
  function addPageWithImage(c, bg) {
    var img = new fabric.Image(c), s = Math.min(PB.W() / c.width, PB.H() / c.height);
    img.set({ scaleX: s, scaleY: s, name: 'Mockup' });
    img.setPositionByOrigin(new fabric.Point(PB.W() / 2, PB.H() / 2), 'center', 'center');
    var o = img.toObject(PB.EXTRA); o.src = c.toDataURL('image/jpeg', 0.92);
    PB.addPage(JSON.stringify({ version: fabric.version, objects: [o], background: bg || '#ffffff' }), state.pages.length);
  }

  /* ---------- Translate (the browser's own on-device translator) ---------- */
  var LANG_NAMES = [['en', 'English'], ['hi', 'Hindi'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'], ['it', 'Italian'],
    ['ar', 'Arabic'], ['bn', 'Bengali'], ['ta', 'Tamil'], ['te', 'Telugu'], ['mr', 'Marathi'], ['ja', 'Japanese'], ['ko', 'Korean'], ['zh', 'Chinese'],
    ['ru', 'Russian'], ['tr', 'Turkish'], ['nl', 'Dutch'], ['pl', 'Polish'], ['vi', 'Vietnamese'], ['th', 'Thai'], ['id', 'Indonesian'], ['uk', 'Ukrainian']];
  PB.canTranslate = function () { return 'Translator' in self; };
  PB.translateDesign = function (to, scope, status) {
    if (!PB.canTranslate()) return Promise.reject(new Error('This browser has no built-in translator. A recent Chrome or Edge on a computer has one.'));
    var idx = scopePages(scope), pages = pagesNow(), parsed = {}, texts = [];
    idx.forEach(function (i) { var j = parsed[i] = JSON.parse(pages[i]); walk(j.objects, function (o) { if (/text/.test(o.type) && o.text && o.text.trim()) texts.push(o); }); });
    if (!texts.length) return Promise.reject(new Error('There is no text to translate.'));
    var sample = texts.map(function (o) { return o.text; }).join('\n').slice(0, 2000);
    var detect = 'LanguageDetector' in self ? self.LanguageDetector.create().then(function (d) { return d.detect(sample); }).then(function (r) { return r && r[0] && r[0].detectedLanguage; }).catch(function () { return 'en'; }) : Promise.resolve('en');
    return detect.then(function (from) {
      from = from && from !== 'und' ? from : 'en';
      if (from === to) throw new Error('The design already looks like it is in that language.');
      status('Getting the translator ready...');
      return self.Translator.create({ sourceLanguage: from, targetLanguage: to, monitor: function (m) { m.addEventListener('downloadprogress', function (e) { status('Downloading the language pack ' + Math.round((e.loaded || 0) * 100) + '%'); }); } });
    }).then(function (tr) {
      var k = 0;
      return texts.reduce(function (p, o) {
        return p.then(function () { return tr.translate(o.text); }).then(function (t) { o.text = t; o.styles = {}; status('Translated ' + (++k) + ' of ' + texts.length); });
      }, Promise.resolve());
    }).then(function () {
      var out = {}; idx.forEach(function (i) { out[i] = JSON.stringify(parsed[i]); });
      return putPages(out).then(function () { return texts.length; });
    });
  };

  /* ---------- Beat sync ---------- */
  // Beats of an audio track: onset strength, tempo from its autocorrelation, then the beat grid that fits the onsets best.
  function findBeats(buf) {
    var sr = buf.sampleRate, hop = 512, ch = buf.getChannelData(0), n = Math.floor(ch.length / hop), env = new Float32Array(n), prev = 0;
    for (var i = 0; i < n; i++) {
      var e = 0; for (var k = i * hop; k < (i + 1) * hop; k++) e += ch[k] * ch[k];
      e = Math.sqrt(e / hop); env[i] = Math.max(0, e - prev); prev = e;
    }
    var fps = sr / hop, best = 0, lag = 0;
    for (var bpm = 70; bpm <= 180; bpm += 0.5) {
      var L = fps * 60 / bpm, s = 0;
      for (var j = 0; j + L < n; j += 1) s += env[j] * env[Math.round(j + L)];
      s *= 1 + 0.15 * Math.exp(-Math.pow((bpm - 120) / 40, 2)); // a gentle lean toward common tempos
      if (s > best) { best = s; lag = L; }
    }
    if (!lag) return null;
    var bestPhase = 0, bestS = -1;
    for (var ph = 0; ph < lag; ph += 1) { var t = 0; for (var q = ph; q < n; q += lag) t += env[Math.round(q)]; if (t > bestS) { bestS = t; bestPhase = ph; } }
    var beats = []; for (var b = bestPhase; b < n; b += lag) beats.push(b / fps);
    return { bpm: Math.round(60 * fps / lag), beats: beats };
  }
  PB.beatSync = function (tr) {
    PB.toast('Listening for the beat...', 20000);
    PB.media.decode(tr.media).then(function (buf) {
      if (!buf) throw new Error('This audio could not be read.');
      var r = findBeats(buf); if (!r || r.beats.length < 4) throw new Error('No steady beat was found in this audio.');
      var beats = r.beats.filter(function (t) { return t >= tr.from && t <= tr.from + tr.len; }).map(function (t) { return tr.at + t - tr.from; });
      var n = state.pages.length;
      if (n < 2) throw new Error('Add more pages first. Beat sync changes pages on the beat.');
      return PB.confirm('The beat is about ' + r.bpm + ' beats per minute. Change page lengths so each page changes on a beat?', 'Sync to the beat').then(function (ok) {
        if (!ok) return;
        var prevEnd = 0, minLen = 60 / r.bpm;
        for (var i = 0; i < n; i++) {
          var end = PB.pageStart(i) + PB.pageDur(i), cands = beats.filter(function (t) { return t >= prevEnd + minLen * 0.99; });
          var snap = cands.reduce(function (a, t) { return Math.abs(t - end) < Math.abs(a - end) ? t : a; }, cands[0]);
          if (snap == null) break; // the audio ended: later pages keep their length
          state.pageMeta[i] = Object.assign({}, state.pageMeta[i], { dur: Math.round((snap - prevEnd) * 100) / 100 });
          prevEnd = snap;
        }
        PB.scheduleSave(); PB.emit('meta');
        if (PB.timeline) PB.timeline.show(true);
        PB.toast('Pages now change on the beat (' + r.bpm + ' BPM).');
      });
    }).catch(function (e) { PB.toast(e && e.message ? e.message : 'Beat sync did not work for this audio.', 5000); });
  };

  /* ---------- Version history ---------- */
  var MAX_VERSIONS = 25, EVERY = 10 * 60 * 1000;
  function vkey(id) { return 'versions:' + id; }
  PB.listVersions = function (id) { return STORE.getMeta(vkey(id || state.id), []); };
  PB.saveVersion = function (label) {
    if (!state.id || state.readOnly) return Promise.resolve();
    var id = state.id, d = PB.designData(); d.thumb = state.thumbs[0] || null;
    return PB.listVersions(id).then(function (list) {
      list = (list || []).slice();
      var last = list[0];
      if (last && !label && JSON.stringify(last.data.pages) === JSON.stringify(d.pages)) return list;
      list.unshift({ t: Date.now(), label: label || '', thumb: d.thumb, data: d });
      // Keep the named versions, and the newest unnamed ones up to the limit.
      var named = list.filter(function (v) { return v.label; }), auto = list.filter(function (v) { return !v.label; });
      list = list.filter(function (v) { return v.label || auto.indexOf(v) < Math.max(5, MAX_VERSIONS - named.length); });
      return STORE.setMeta(vkey(id), list).then(function () { return list; });
    });
  };
  var lastAuto = 0;
  var save = PB.saveNow;
  PB.saveNow = function () {
    return save.apply(this, arguments).then(function (r) {
      if (state.id && !state.readOnly && Date.now() - lastAuto > EVERY) { lastAuto = Date.now(); PB.saveVersion(); }
      return r;
    });
  };
  PB.scheduleSave = PB.debounce(PB.saveNow, 800);
  PB.on('load', function () { lastAuto = Date.now(); setTimeout(function () { PB.saveVersion(); }, 1500); }); // the design as it was opened
  PB.restoreVersion = function (v) {
    return PB.saveVersion('Before restoring').then(function () {
      var d = Object.assign({}, v.data, { id: state.id, name: state.name });
      return PB.loadDesign(d);
    }).then(function () { PB.saveNow(); PB.toast('Version restored. Your work before it is saved as a version too.'); });
  };

  /* ---------- Website (one HTML file) ---------- */
  PB.exporters = PB.exporters || {};
  PB.exporters.html = function (pages, progress) {
    var parts = [], W = PB.W(), H = PB.H(), chain = Promise.resolve();
    pages.forEach(function (i, k) {
      chain = chain.then(function () { return PB.renderPage(i, 'jpeg', { scale: Math.min(2, 2400 / Math.max(W, H)), quality: 0.9 }); }).then(function (url) {
        var links = PB.pageLinks(i).map(function (l) {
          if (!/^(https?:|mailto:|tel:)/i.test(l.url)) return '';
          return '<a class="hot" href="' + PB.esc(l.url) + '" target="_blank" rel="noopener" style="left:' + (l.x / W * 100) + '%;top:' + (l.y / H * 100) + '%;width:' + (l.w / W * 100) + '%;height:' + (l.h / H * 100) + '%"></a>';
        }).join('');
        var title = ((state.pageMeta[i] || {}).title || '');
        parts.push('<section id="p' + (k + 1) + '" aria-label="' + PB.esc(title || 'Page ' + (k + 1)) + '"><div class="pg"><img src="' + url + '" alt="' + PB.esc(title || state.name + ', page ' + (k + 1)) + '">' + links + '</div></section>');
        progress((k + 1) / pages.length, 'Building');
      });
    });
    return chain.then(function () {
      var nav = pages.length > 1 ? '<nav>' + pages.map(function (_, k) { return '<a href="#p' + (k + 1) + '" title="Page ' + (k + 1) + '"></a>'; }).join('') + '</nav>' : '';
      var html = '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + PB.esc(state.name) + '</title>\n' +
        '<style>html{scroll-behavior:smooth}body{margin:0;background:#f3f4f6;font-family:system-ui,sans-serif}section{display:flex;justify-content:center;padding:0}' +
        '.pg{position:relative;width:min(100vw,' + W + 'px);aspect-ratio:' + W + '/' + H + '}.pg img{display:block;width:100%;height:100%}' +
        '.hot{position:absolute;display:block}.hot:hover{outline:2px solid rgba(15,157,138,.6)}' +
        'nav{position:fixed;right:14px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px}nav a{width:10px;height:10px;border-radius:50%;background:rgba(0,0,0,.25)}nav a:hover{background:rgba(0,0,0,.6)}' +
        '@media(min-width:' + W + 'px){section{padding:0}}</style>\n</head><body>\n' + parts.join('\n') + '\n' + nav + '\n</body></html>\n';
      PB.download(new Blob([html], { type: 'text/html' }), PB.safeName() + '.html');
    });
  };

  /* ---------- Embed code in the share dialog ---------- */
  var shareBox = $('#dlgShare');
  if (shareBox) {
    var emb = h('div', { class: 'embed-box' }, '<label class="field">Embed in a website<textarea class="embed-code" rows="3" readonly></textarea></label><button class="btn small embed-copy">Copy embed code</button>');
    var row = shareBox.querySelector('.share-row'); row.parentNode.insertBefore(emb, $('#shareNote').nextSibling);
    var area = emb.querySelector('textarea');
    var sync = function () {
      var v = $('#shareLink').value;
      emb.hidden = !/^http/.test(v);
      var w = 800, hh = Math.round(800 * PB.H() / PB.W());
      area.value = '<iframe src="' + v.replace(/"/g, '&quot;') + '" width="' + w + '" height="' + hh + '" style="border:0;max-width:100%" allow="fullscreen" loading="lazy" title="' + PB.esc(state.name) + '"></iframe>';
    };
    new MutationObserver(sync).observe($('#shareNote'), { childList: true, characterData: true, subtree: true });
    emb.hidden = true;
    area.addEventListener('focus', function () { area.select(); });
    emb.querySelector('.embed-copy').addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).then(function () { PB.toast('Embed code copied.'); }).catch(function () { area.select(); document.execCommand('copy'); PB.toast('Embed code copied.'); });
    });
  }

  /* ---------- The Tools panel ---------- */
  var root = $('#toolsPanel'), view = 'home';
  var TOOLS = [
    ['Create', [
      ['bulk', 'table', 'Bulk create', 'One page per spreadsheet row', function () { PB.openBulk(); }],
      ['pdf', 'file-input', 'Import a PDF', 'Opens it as a new design with editable text', function () { PB.pickPDF(); }],
      ['mockups', 'smartphone', 'Mockups', 'Show this page on a phone, laptop or poster', function () { show('mockups'); }]
    ]],
    ['Video and audio', [
      ['captions', 'captions', 'Captions', 'Timed captions from speech or a caption file', function () { PB.openCaptions(); }],
      ['voiceover', 'mic', 'Voiceover', 'Record your voice while the design plays', function () { PB.openVoiceover(); }],
      ['beat', 'drum', 'Beat sync', 'Change pages on the beat of your music', function () {
        var tr = (PB.timeline && PB.timeline.selected()) || (state.audio || [])[0];
        if (!tr) { PB.toast('Add music first (Uploads > Audio), then try beat sync.'); return; }
        PB.beatSync(tr);
      }]
    ]],
    ['Style', [
      ['styles', 'swatch-book', 'Styles', 'Fonts and colors for the whole design', function () { show('styles'); }],
      ['colors', 'palette', 'Color palettes', 'Colors from a photo, and colors that go together', function () { show('colors'); }],
      ['translate', 'languages', 'Translate', 'Translate the text in this design', function () { show('translate'); }]
    ]],
    ['Design', [
      ['versions', 'history', 'Version history', 'See and restore earlier versions', function () { show('versions'); }],
      ['website', 'globe', 'Save as a web page', 'One HTML file you can host anywhere', function () { PB.openDownload('html'); }]
    ]]
  ];
  function show(v) { view = v; render(); }
  function back(title) {
    var hd = h('div', { class: 'el-head' }, '<button class="link-btn">' + PB.icon('arrow-left') + ' Tools</button><h3></h3>');
    hd.lastChild.textContent = title;
    hd.firstChild.addEventListener('click', function () { show('home'); });
    root.appendChild(hd);
  }
  function scopeSeg() {
    var seg = h('div', { class: 'seg small' }, '<button data-s="page" class="on">This page</button><button data-s="all">All pages</button>');
    seg.value = 'page';
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; seg.value = b.getAttribute('data-s');
      seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
    return seg;
  }
  function render() {
    if (!root) return;
    root.innerHTML = '';
    if (view === 'home') {
      TOOLS.forEach(function (sec) {
        root.appendChild(h('h3', { text: sec[0] }));
        var g = h('div', { class: 'tool-list' });
        sec[1].forEach(function (t) {
          var b = h('button', { class: 'tool-item', 'data-tool': t[0] }, PB.icon(t[1]) + '<span class="tool-text"><strong></strong><span class="muted small"></span></span>');
          b.querySelector('strong').textContent = t[2]; b.querySelector('.muted').textContent = t[3];
          b.addEventListener('click', t[4]);
          g.appendChild(b);
        });
        root.appendChild(g);
      });
      return;
    }
    if (view === 'styles') {
      back('Styles');
      root.appendChild(h('p', { class: 'muted small', text: 'Pick a style to change the fonts and colors together. Light and dark stay where they were, so text stays readable. Undo brings back the page as it was.' }));
      var seg = scopeSeg(); root.appendChild(seg);
      var only = h('div', { class: 'seg small' }, '<button data-o="both" class="on">Fonts and colors</button><button data-o="colors">Colors</button><button data-o="fonts">Fonts</button>');
      only.value = 'both';
      only.addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (!b) return; only.value = b.getAttribute('data-o'); only.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); });
      root.appendChild(only);
      var list = h('div', { class: 'style-list' });
      var brand = PB.brand && (PB.brand.colors.length || PB.brand.fonts.heading) ? [{ name: 'Your brand', fonts: PB.brand.fonts.heading ? [PB.brand.fonts.heading, PB.brand.fonts.body || PB.brand.fonts.heading] : null, colors: PB.brand.colors.length ? PB.brand.colors.slice(0, 6) : null }] : [];
      brand.concat(STYLES).forEach(function (s) {
        var b = h('button', { class: 'style-card' }, '<span class="style-name"></span><span class="style-sw"></span>');
        b.firstChild.textContent = s.name; b.firstChild.style.fontFamily = s.fonts ? '"' + s.fonts[0] + '"' : '';
        (s.colors || []).forEach(function (c) { var d = h('i'); d.style.background = c; b.lastChild.appendChild(d); });
        if (s.fonts) { var f = h('span', { class: 'muted small style-fonts' }); f.textContent = s.fonts[0] + ' and ' + s.fonts[1]; b.appendChild(f); }
        b.addEventListener('mouseenter', function () { if (s.fonts) s.fonts.forEach(function (f) { PB.loadFont(f); }); });
        b.addEventListener('click', function () {
          var st = { colors: only.value !== 'fonts' ? s.colors : null, fonts: only.value !== 'colors' ? s.fonts : null };
          if (!st.colors && !st.fonts) return;
          PB.applyStyle(st, seg.value).then(function () { PB.toast(s.name + ' applied.'); });
        });
        list.appendChild(b);
      });
      root.appendChild(list);
      var sh = h('button', { class: 'btn full', text: 'Shuffle' });
      sh.addEventListener('click', function () {
        var pal = STYLES[Math.floor(Math.random() * STYLES.length)].colors.slice().sort(function () { return Math.random() - 0.5; });
        PB.applyStyle({ colors: pal }, seg.value);
      });
      root.appendChild(sh);
      return;
    }
    if (view === 'colors') {
      back('Color palettes');
      var a = PB.active(), el = a && PB.isImage(a) ? (a._originalElement || a._element) : null;
      root.appendChild(h('h4', { text: 'Colors from a photo' }));
      if (!el) root.appendChild(h('p', { class: 'muted small', text: 'Select a photo on the page to pull its main colors.' }));
      else {
        var pal;
        try { pal = PB.paletteFromImage(el, 6); } catch (e) { pal = null; }
        if (!pal) root.appendChild(h('p', { class: 'muted small', text: 'This photo\'s website does not let Pixboard read its colors.' }));
        else {
          var row = h('div', { class: 'tool-sw-row' }); pal.forEach(function (c) { row.appendChild(swatch(c, applyColor, c + '. Click to color the selection.')); });
          root.appendChild(row);
          var acts = h('div', { class: 'tool-acts' });
          var b1 = h('button', { class: 'btn small', text: 'Add to brand colors' }); b1.addEventListener('click', function () { addBrandColors(pal); });
          var b2 = h('button', { class: 'btn small', text: 'Color the design with these' }); b2.addEventListener('click', function () { PB.applyStyle({ colors: pal }, 'page'); });
          acts.appendChild(b1); acts.appendChild(b2); root.appendChild(acts);
        }
      }
      root.appendChild(h('h4', { text: 'Colors that go together' }));
      var base = PB.colorRow('Start from', (PB.selectionColor && a ? PB.selectionColor() : '#0f9d8a'), function (c) { harm(c); });
      root.appendChild(base);
      var hbox = h('div'); root.appendChild(hbox);
      var harm = function (c) {
        hbox.innerHTML = '';
        PB.harmonies(c).forEach(function (hm) {
          var r = h('div', { class: 'harm-row' }, '<span class="small"></span>'); r.firstChild.textContent = hm[0];
          var sw = h('div', { class: 'tool-sw-row' }); hm[1].forEach(function (x) { sw.appendChild(swatch(x, applyColor)); }); r.appendChild(sw);
          var use = h('button', { class: 'link-btn small', text: 'Use' }); use.title = 'Color the page with these';
          use.addEventListener('click', function () { PB.applyStyle({ colors: hm[1] }, 'page'); });
          r.appendChild(use); hbox.appendChild(r);
        });
      };
      harm(base.querySelector('input').value);
      return;
    }
    if (view === 'mockups') {
      back('Mockups');
      root.appendChild(h('p', { class: 'muted small', text: 'See this page on a device or in print. Add the mockup as a new page, or download it.' }));
      var grid = h('div', { class: 'mock-grid' }); root.appendChild(grid);
      var out = h('div', { class: 'mock-out' }); root.appendChild(out);
      pageImage().then(function (img) {
        MOCKUPS.forEach(function (m) {
          var c = PB.drawMockup(m[0], img), t = document.createElement('canvas'); t.width = 240; t.height = 180; t.getContext('2d').drawImage(c, 0, 0, 240, 180);
          var b = h('button', { class: 'mock-btn', title: m[1] }, '<img alt=""><span></span>'); b.firstChild.src = t.toDataURL(); b.lastChild.textContent = m[1];
          b.addEventListener('click', function () {
            out.innerHTML = '';
            var prev = h('img', { class: 'mock-prev', alt: m[1] + ' mockup' }); prev.src = c.toDataURL('image/jpeg', 0.85); out.appendChild(prev);
            var acts = h('div', { class: 'tool-acts' });
            var add = h('button', { class: 'btn small primary', text: 'Add as a new page' }); add.addEventListener('click', function () { addPageWithImage(c, mockBg(m[0])); PB.toast('Mockup added as the last page.'); });
            var dl = h('button', { class: 'btn small', text: 'Download PNG' }); dl.addEventListener('click', function () { c.toBlob(function (bl) { PB.download(bl, PB.safeName() + '-' + m[0] + '-mockup.png'); }); });
            acts.appendChild(add); acts.appendChild(dl); out.appendChild(acts);
          });
          grid.appendChild(b);
        });
      }).catch(function () { grid.appendChild(h('p', { class: 'muted small', text: 'This page could not be drawn. A photo from another website may block it.' })); });
      return;
    }
    if (view === 'translate') {
      back('Translate');
      if (!PB.canTranslate()) {
        root.appendChild(h('p', { class: 'muted small', text: 'Translating uses the translator built into your browser, so your text stays on this device. This browser does not have one. A recent Chrome or Edge on a computer does.' }));
        return;
      }
      root.appendChild(h('p', { class: 'muted small', text: 'Pixboard detects the language of your text and translates it on this device. Check the result, because long words can change how text fits.' }));
      var lab = h('label', { class: 'field' }, 'Translate to'), sel = h('select', { class: 'select' });
      LANG_NAMES.forEach(function (l) { sel.appendChild(h('option', { value: l[0], text: l[1] })); });
      lab.appendChild(sel); root.appendChild(lab);
      var sc = scopeSeg(); root.appendChild(sc);
      var msg = h('p', { class: 'muted small' });
      var go = h('button', { class: 'btn primary full', text: 'Translate' });
      go.addEventListener('click', function () {
        go.disabled = true;
        PB.translateDesign(sel.value, sc.value, function (s) { msg.textContent = s; })
          .then(function (n) { msg.textContent = n + ' text boxes translated.'; })
          .catch(function (e) { msg.textContent = e && e.message ? e.message : 'Translation did not work.'; })
          .then(function () { go.disabled = false; });
      });
      root.appendChild(go); root.appendChild(msg);
      return;
    }
    if (view === 'versions') {
      back('Version history');
      root.appendChild(h('p', { class: 'muted small', text: 'Pixboard keeps a version when you open a design and every 10 minutes while you work. Versions stay in this browser.' }));
      var name = h('button', { class: 'btn full' }, PB.icon('bookmark-plus') + ' Save this version');
      name.addEventListener('click', function () {
        PB.prompt('Name this version', new Date().toLocaleString(), 'Save').then(function (n) { if (n) PB.saveVersion(n).then(function () { render(); PB.toast('Version saved.'); }); });
      });
      root.appendChild(name);
      var box = h('div', { class: 'ver-list' }); root.appendChild(box);
      PB.listVersions().then(function (list) {
        if (!list || !list.length) { box.appendChild(h('p', { class: 'muted small', text: 'No versions yet.' })); return; }
        list.forEach(function (v) {
          var it = h('div', { class: 'ver-item' }, '<img alt=""><span class="ver-text"><strong></strong><span class="muted small"></span></span>');
          if (v.thumb) it.firstChild.src = v.thumb; else it.firstChild.remove();
          it.querySelector('strong').textContent = v.label || new Date(v.t).toLocaleString();
          it.querySelector('.muted').textContent = (v.label ? new Date(v.t).toLocaleString() + ', ' : '') + v.data.pages.length + ' page' + (v.data.pages.length === 1 ? '' : 's');
          var r = h('button', { class: 'btn small', text: 'Restore' });
          r.addEventListener('click', function () {
            PB.confirm('Restore this version? The design as it is now is kept as a version first, so you can come back to it.', 'Restore').then(function (ok) { if (ok) PB.restoreVersion(v).then(render); });
          });
          var c = h('button', { class: 'btn small', text: 'Copy' }); c.title = 'Open this version as a new design';
          c.addEventListener('click', function () {
            var d = Object.assign({}, v.data, { id: STORE.uid(), name: state.name + ' (' + (v.label || new Date(v.t).toLocaleDateString()) + ')', updated: Date.now(), created: Date.now(), starred: false });
            PB.saveNow().then(function () { return STORE.put(d); }).then(function () { PB.openDesign(d.id); });
          });
          var acts = h('div', { class: 'ver-acts' }); acts.appendChild(r); acts.appendChild(c); it.appendChild(acts);
          box.appendChild(it);
        });
      });
    }
  }
  PB.openTools = function (v) { view = v || 'home'; PB.openPanel('tools'); };
  PB.on('panel', function (n) { if (n === 'tools') render(); });
  PB.on('select', function () { if (PB.currentPanel() === 'tools' && view === 'colors') render(); });
})();

/* File menu entries for the new tools. features.js ignores commands it does not know. */
(function () {
  var PB = window.PB, fm = PB.$('#fileMenu');
  if (!fm) return;
  fm.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cmd]'); if (!b) return;
    var c = b.getAttribute('data-cmd');
    if (c === 'importPdf') PB.pickPDF();
    else if (c === 'bulk') PB.openBulk();
    else if (c === 'versions') PB.openTools('versions');
  });
})();
