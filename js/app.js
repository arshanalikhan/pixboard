/* Pixboard: a free, open source browser design editor built on Fabric.js. */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var STORAGE_KEY = 'pixboard.project.v1';
  var UPLOADS_KEY = 'pixboard.uploads.v1';
  var ACCENT = '#0f9d8a';
  var FONTS = ['Inter', 'Poppins', 'Montserrat', 'Raleway', 'Oswald', 'Bebas Neue', 'Playfair Display',
    'Merriweather', 'Lobster', 'Pacifico', 'Dancing Script', 'Roboto Mono',
    'Arial', 'Georgia', 'Times New Roman', 'Courier New', 'Verdana'];
  // Custom properties we keep when saving, copying and undoing.
  var EXTRA = ['name', 'locked', 'lockMovementX', 'lockMovementY', 'lockScalingX', 'lockScalingY',
    'lockRotation', 'hasControls', 'editable', 'upperOn', 'originalText'];

  var state = { name: 'Untitled design', width: 1080, height: 1080, pages: [], thumbs: [], current: 0, zoom: 0.5, uploads: [] };

  /* ---------- Canvas setup ---------- */
  fabric.Object.prototype.set({
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: ACCENT, borderColor: ACCENT,
    cornerSize: 11, cornerStyle: 'circle', borderScaleFactor: 1.6, padding: 0
  });
  fabric.Textbox.prototype.set({ cursorColor: ACCENT, editingBorderColor: ACCENT, selectionColor: 'rgba(15,157,138,0.25)' });

  var canvas = new fabric.Canvas('c', {
    preserveObjectStacking: true, backgroundColor: '#ffffff', stopContextMenu: true,
    selectionColor: 'rgba(15,157,138,0.08)', selectionBorderColor: ACCENT, selectionLineWidth: 1
  });

  function W() { return state.width; }
  function H() { return state.height; }
  function base() { return Math.min(W(), H()) / 1080; }

  /* ---------- Helpers ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  function hex(c) {
    if (!c || typeof c !== 'string') return '#000000';
    try { return '#' + new fabric.Color(c).toHex(); } catch (e) { return '#000000'; }
  }
  function isText(o) { return o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text'); }
  function isImage(o) { return o && o.type === 'image'; }
  function strokeOnly(o) { return o && (o.type === 'line' || (o.type === 'path' && (!o.fill || o.fill === 'transparent' || o.fill === 'rgba(0,0,0,0)'))); }
  function snapshot() { return JSON.stringify(canvas.toJSON(EXTRA)); }
  function safeName() { return (state.name || 'design').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'design'; }
  function centerObj(o) { o.setPositionByOrigin(new fabric.Point(W() / 2, H() / 2), 'center', 'center'); o.setCoords(); }

  function download(dataURLorBlob, filename) {
    var url = typeof dataURLorBlob === 'string' ? URL.createObjectURL(dataURLtoBlob(dataURLorBlob)) : URL.createObjectURL(dataURLorBlob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function dataURLtoBlob(d) {
    var parts = d.split(','), mime = parts[0].match(/:(.*?);/)[1];
    var bin = atob(parts[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  /* Render any page JSON on an offscreen canvas. Returns a Promise. */
  function withStatic(json, w, h, fn) {
    return new Promise(function (resolve) {
      var el = document.createElement('canvas');
      var sc = new fabric.StaticCanvas(el, { width: w, height: h, enableRetinaScaling: false, renderOnAddRemove: false });
      sc.loadFromJSON(json, function () {
        sc.renderAll();
        var out = fn(sc);
        sc.dispose();
        resolve(out);
      });
    });
  }

  /* ---------- History (undo / redo) ---------- */
  var history = [], hIndex = -1, hLock = false;
  function resetHistory() { history = [snapshot()]; hIndex = 0; updateUndoButtons(); }
  function commit() {
    if (hLock) return;
    var s = snapshot();
    if (history[hIndex] === s) return;
    history = history.slice(0, hIndex + 1);
    history.push(s);
    if (history.length > 100) history.shift();
    hIndex = history.length - 1;
    updateUndoButtons();
    state.pages[state.current] = s;
    afterChange();
  }
  function loadJSON(json, cb) {
    hLock = true;
    canvas.discardActiveObject();
    canvas.loadFromJSON(json, function () {
      canvas.getObjects().forEach(function (o) { if (o.locked) setLocked(o, true); });
      canvas.renderAll();
      hLock = false;
      if (cb) cb();
    });
  }
  function undo() {
    if (hIndex <= 0) return;
    hIndex--; loadJSON(history[hIndex], function () { state.pages[state.current] = history[hIndex]; updateUndoButtons(); afterChange(); });
  }
  function redo() {
    if (hIndex >= history.length - 1) return;
    hIndex++; loadJSON(history[hIndex], function () { state.pages[state.current] = history[hIndex]; updateUndoButtons(); afterChange(); });
  }
  function updateUndoButtons() {
    $('#btnUndo').disabled = hIndex <= 0;
    $('#btnRedo').disabled = hIndex >= history.length - 1;
  }

  var afterChange = function () { refreshLayers(); updateProps(); scheduleThumb(); scheduleSave(); };

  /* ---------- Autosave ---------- */
  var scheduleSave = debounce(function () {
    state.pages[state.current] = snapshot();
    var data = { app: 'pixboard', version: 1, name: state.name, width: W(), height: H(), pages: state.pages, current: state.current };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
    catch (e) { toast('Browser storage is full. Use Save to download your project file.'); }
  }, 700);

  function saveUploads() {
    try { localStorage.setItem(UPLOADS_KEY, JSON.stringify(state.uploads.slice(-24))); } catch (e) { /* storage full, keep in memory */ }
  }

  /* ---------- Zoom ---------- */
  function setZoom(z) {
    z = Math.max(0.05, Math.min(3, z));
    state.zoom = z;
    canvas.setDimensions({ width: Math.round(W() * z), height: Math.round(H() * z) });
    canvas.setZoom(z);
    canvas.calcOffset();
    $('#zoomRange').value = Math.round(z * 100);
    $('#zoomLabel').textContent = Math.round(z * 100) + '%';
  }
  function zoomFit() {
    var s = $('#scroller');
    var z = Math.min((s.clientWidth - 80) / W(), (s.clientHeight - 80) / H());
    setZoom(Math.max(0.05, z));
  }

  /* ---------- Size ---------- */
  function setSize(w, h) {
    state.width = Math.round(w); state.height = Math.round(h);
    syncSizeSelect();
    zoomFit();
    // Gradient backgrounds are sized in pixels; stretch them to the new size.
    if (canvas.backgroundColor && canvas.backgroundColor.colorStops) setBackground(gradientSpec(canvas.backgroundColor), true);
    commit();
    regenerateAllThumbs();
  }
  function syncSizeSelect() {
    var sel = $('#sizePreset'), key = W() + 'x' + H();
    var opt = Array.prototype.find.call(sel.options, function (o) { return o.value === key; });
    var custom = sel.querySelector('option[value="custom"]');
    if (opt) { sel.value = key; custom.textContent = 'Custom size...'; }
    else { sel.value = 'custom'; custom.textContent = 'Custom (' + W() + ' x ' + H() + ')'; }
  }

  /* ---------- Pages ---------- */
  function blankPage(bg) { return JSON.stringify({ version: fabric.version, objects: [], background: bg || '#ffffff' }); }
  function gotoPage(i, skipSave) {
    if (!skipSave) state.pages[state.current] = snapshot();
    state.current = i;
    loadJSON(state.pages[i], function () { resetHistory(); afterChange(); renderPageStrip(); });
  }
  function addPage(json, at) {
    state.pages[state.current] = snapshot();
    var idx = at == null ? state.pages.length : at;
    state.pages.splice(idx, 0, json || blankPage());
    state.thumbs.splice(idx, 0, null);
    gotoPage(idx, true);
  }
  function deletePage(i) {
    if (state.pages.length <= 1) { toast('A design needs at least one page.'); return; }
    state.pages[state.current] = snapshot();
    state.pages.splice(i, 1); state.thumbs.splice(i, 1);
    gotoPage(Math.min(i, state.pages.length - 1), true);
  }
  function movePage(i, dir) {
    var j = i + dir;
    if (j < 0 || j >= state.pages.length) return;
    state.pages[state.current] = snapshot();
    var p = state.pages[i]; state.pages[i] = state.pages[j]; state.pages[j] = p;
    var t = state.thumbs[i]; state.thumbs[i] = state.thumbs[j]; state.thumbs[j] = t;
    if (state.current === i) state.current = j; else if (state.current === j) state.current = i;
    renderPageStrip(); scheduleSave();
  }
  function renderPageStrip() {
    var strip = $('#pageStrip');
    strip.innerHTML = '';
    state.pages.forEach(function (_, i) {
      var b = document.createElement('div');
      b.className = 'page-thumb' + (i === state.current ? ' active' : '');
      b.style.aspectRatio = W() + ' / ' + H();
      b.title = 'Page ' + (i + 1);
      b.innerHTML = (state.thumbs[i] ? '<img alt="" src="' + state.thumbs[i] + '">' : '') +
        '<span class="pnum">' + (i + 1) + '</span>' +
        '<span class="pmenu"><span data-act="left" title="Move left">&lt;</span><span data-act="right" title="Move right">&gt;</span>' +
        '<span data-act="dup" title="Duplicate page">Copy</span><span data-act="del" title="Delete page">Del</span></span>';
      b.addEventListener('click', function (e) {
        var act = e.target.getAttribute('data-act');
        if (act === 'dup') { state.pages[state.current] = snapshot(); addPage(state.pages[i], i + 1); }
        else if (act === 'del') deletePage(i);
        else if (act === 'left') movePage(i, -1);
        else if (act === 'right') movePage(i, 1);
        else if (i !== state.current) gotoPage(i);
      });
      strip.appendChild(b);
    });
  }
  var scheduleThumb = debounce(function () {
    if (!canvas.getWidth()) return;
    var mult = 120 / (H() * state.zoom);
    state.thumbs[state.current] = canvas.toDataURL({ format: 'png', multiplier: mult });
    var img = $('#pageStrip .page-thumb.active img');
    if (img) img.src = state.thumbs[state.current]; else renderPageStrip();
  }, 350);
  function regenerateAllThumbs() {
    state.pages.forEach(function (p, i) {
      if (i === state.current) return;
      withStatic(p, W(), H(), function (sc) { return sc.toDataURL({ format: 'png', multiplier: 120 / H() }); })
        .then(function (d) { state.thumbs[i] = d; renderPageStrip(); });
    });
    scheduleThumb();
  }

  /* ---------- Fonts ---------- */
  function loadFont(f) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([document.fonts.load('400 40px "' + f + '"'), document.fonts.load('700 40px "' + f + '"')]).catch(function () {});
  }
  function refreshTextMetrics() {
    fabric.util.clearFabricFontCache();
    canvas.getObjects().forEach(function fix(o) {
      if (o.initDimensions) { o.initDimensions(); o.setCoords(); }
      if (o._objects) o._objects.forEach(fix);
    });
    canvas.requestRenderAll();
  }

  /* ---------- Adding things ---------- */
  function addObject(o, opts) {
    opts = opts || {};
    if (!opts.keepPosition) centerObj(o);
    canvas.add(o);
    if (!opts.noSelect) canvas.setActiveObject(o);
    canvas.requestRenderAll();
    commit();
    return o;
  }

  var TEXT_PRESETS = {
    heading: { text: 'Add a heading', size: 96, weight: 'bold', font: 'Inter' },
    subheading: { text: 'Add a subheading', size: 56, weight: '600', font: 'Inter' },
    body: { text: 'Add a little bit of body text', size: 32, weight: 'normal', font: 'Inter' }
  };
  function makeText(str, o) {
    var b = base();
    return new fabric.Textbox(str, Object.assign({
      fontFamily: 'Inter', fontSize: 48 * b, fill: '#1d2230', width: W() * 0.7, textAlign: 'center', lineHeight: 1.16, splitByGrapheme: false
    }, o));
  }
  function addTextPreset(kind) {
    var p = TEXT_PRESETS[kind], b = base();
    var t = makeText(p.text, { fontFamily: p.font, fontSize: p.size * b, fontWeight: p.weight });
    t.set('width', Math.min(W() * 0.8, Math.max(t.calcTextWidth() + 20, W() * 0.3)));
    addObject(t);
  }
  function addCombo(c) {
    var b = base();
    Promise.all([loadFont(c.a[0]), loadFont(c.b[0])]).then(function () {
      var a = makeText(c.a[2], { fontFamily: c.a[0], fontWeight: c.a[1], fontSize: 110 * b });
      var s = makeText(c.b[2], { fontFamily: c.b[0], fontWeight: c.b[1], fontSize: 40 * b });
      a.set({ left: W() * 0.15, top: H() / 2 - a.height * 0.85 });
      s.set({ left: W() * 0.15, top: a.top + a.height + 16 * b });
      canvas.add(a); canvas.add(s);
      canvas.setActiveObject(new fabric.ActiveSelection([a, s], { canvas: canvas }));
      canvas.requestRenderAll(); commit();
    });
  }

  function polyPoints(n, outer, inner, rot) {
    var pts = [], step = Math.PI / (inner ? n : n / 2), total = inner ? n * 2 : n;
    for (var i = 0; i < total; i++) {
      var r = inner ? (i % 2 ? inner : outer) : outer;
      var a = (rot || -Math.PI / 2) + i * (inner ? step : (Math.PI * 2 / n));
      pts.push({ x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) });
    }
    return pts;
  }
  function ptsToSvg(p) { return p.map(function (q) { return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' '); }

  var SHAPES = [
    { name: 'Square', svg: '<rect x="8" y="8" width="84" height="84"/>', make: function (s, c) { return new fabric.Rect({ width: s, height: s, fill: c }); } },
    { name: 'Rounded square', svg: '<rect x="8" y="8" width="84" height="84" rx="18"/>', make: function (s, c) { return new fabric.Rect({ width: s, height: s, rx: s * 0.18, ry: s * 0.18, fill: c }); } },
    { name: 'Circle', svg: '<circle cx="50" cy="50" r="42"/>', make: function (s, c) { return new fabric.Circle({ radius: s / 2, fill: c }); } },
    { name: 'Triangle', svg: '<polygon points="50,8 94,92 6,92"/>', make: function (s, c) { return new fabric.Triangle({ width: s, height: s * 0.9, fill: c }); } },
    { name: 'Diamond', pts: [{ x: 50, y: 4 }, { x: 96, y: 50 }, { x: 50, y: 96 }, { x: 4, y: 50 }] },
    { name: 'Pentagon', pts: polyPoints(5, 46) },
    { name: 'Hexagon', pts: polyPoints(6, 46, 0, 0) },
    { name: 'Star', pts: polyPoints(5, 47, 20) },
    { name: 'Heart', d: 'M50 90 C22 68 4 52 4 32 C4 17 15 7 29 7 C39 7 46 13 50 21 C54 13 61 7 71 7 C85 7 96 17 96 32 C96 52 78 68 50 90 Z' },
    { name: 'Arrow', d: 'M4 38 H58 V16 L96 50 L58 84 V62 H4 Z' },
    { name: 'Speech bubble', d: 'M12 8 H88 Q96 8 96 16 V62 Q96 70 88 70 H42 L22 92 V70 H12 Q4 70 4 62 V16 Q4 8 12 8 Z' },
    { name: 'Plus', d: 'M38 4 H62 V38 H96 V62 H62 V96 H38 V62 H4 V38 H38 Z' }
  ];
  var LINES = [
    { name: 'Line', svg: '<line x1="6" y1="50" x2="94" y2="50" stroke-width="6"/>', make: function (c) { return new fabric.Line([0, 0, 500 * base(), 0], { stroke: c, strokeWidth: 8 * base(), strokeUniform: true }); } },
    { name: 'Dashed line', svg: '<line x1="6" y1="50" x2="94" y2="50" stroke-width="6" stroke-dasharray="12 8"/>', make: function (c) { return new fabric.Line([0, 0, 500 * base(), 0], { stroke: c, strokeWidth: 8 * base(), strokeDashArray: [24 * base(), 16 * base()], strokeUniform: true }); } },
    { name: 'Dotted line', svg: '<line x1="6" y1="50" x2="94" y2="50" stroke-width="6" stroke-dasharray="1 10" stroke-linecap="round"/>', make: function (c) { return new fabric.Line([0, 0, 500 * base(), 0], { stroke: c, strokeWidth: 10 * base(), strokeDashArray: [1, 20 * base()], strokeLineCap: 'round', strokeUniform: true }); } },
    { name: 'Arrow line', svg: '<path d="M6 50 H92 M74 34 L92 50 L74 66" stroke-width="6" fill="none"/>', make: function (c) { return new fabric.Path('M0 40 H200 M168 8 L200 40 L168 72', { stroke: c, strokeWidth: 8, fill: '', strokeLineCap: 'round', strokeLineJoin: 'round', scaleX: 2.5 * base(), scaleY: 2.5 * base(), strokeUniform: true }); } }
  ];
  var DECOS = [
    { name: 'Ring', svg: '<circle cx="50" cy="50" r="38" fill="none" stroke-width="10"/>', make: function (c) { return new fabric.Circle({ radius: 150 * base(), fill: '', stroke: c, strokeWidth: 24 * base(), strokeUniform: true }); } },
    { name: 'Frame', svg: '<rect x="10" y="10" width="80" height="80" fill="none" stroke-width="8"/>', make: function (c) { return new fabric.Rect({ width: 400 * base(), height: 400 * base(), fill: '', stroke: c, strokeWidth: 12 * base(), strokeUniform: true }); } },
    { name: 'Burst', pts: polyPoints(14, 48, 36) },
    { name: 'Sparkle', pts: polyPoints(4, 48, 12) },
    { name: 'Blob', d: 'M52 6 C72 4 92 18 94 40 C96 62 86 86 60 92 C36 98 10 86 6 60 C2 36 22 8 52 6 Z' },
    { name: 'Half circle', d: 'M4 70 A46 46 0 0 1 96 70 Z' },
    { name: 'Wave', svg: '<path d="M4 50 Q20 26 36 50 T68 50 T100 50" fill="none" stroke-width="8"/>', make: function (c) { return new fabric.Path('M0 50 Q16 26 32 50 T64 50 T96 50 T128 50', { stroke: c, strokeWidth: 8, fill: '', strokeLineCap: 'round', scaleX: 3 * base(), scaleY: 3 * base(), strokeUniform: true }); } },
    { name: 'Dots', svg: [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (q) { return '<circle cx="' + (22 + q * 28) + '" cy="' + (22 + r * 28) + '" r="8"/>'; }).join(''); }).join(''),
      make: function (c) {
        var dots = [], s = 60 * base();
        for (var r = 0; r < 4; r++) for (var q = 0; q < 4; q++) dots.push(new fabric.Circle({ left: q * s, top: r * s, radius: s * 0.22, fill: c }));
        return new fabric.Group(dots);
      } }
  ];

  function makeShape(def, color) {
    var size = Math.min(W(), H()) * 0.32;
    if (def.make) return def.make.length === 2 ? def.make(size, color) : def.make(color);
    if (def.pts) return new fabric.Polygon(def.pts.map(function (p) { return { x: p.x * size / 100, y: p.y * size / 100 }; }), { fill: color, strokeUniform: true });
    return new fabric.Path(def.d, { fill: color, scaleX: size / 100, scaleY: size / 100, strokeUniform: true });
  }
  function shapePreview(def) {
    var inner = def.svg || (def.pts ? '<polygon points="' + ptsToSvg(def.pts) + '"/>' : '<path d="' + def.d + '"/>');
    return '<svg viewBox="0 0 100 100">' + inner + '</svg>';
  }
  function buildShapeGrid(id, list, color) {
    var g = $(id);
    list.forEach(function (def) {
      var b = document.createElement('button');
      b.className = 'shape-btn'; b.title = def.name; b.innerHTML = shapePreview(def);
      b.addEventListener('click', function () { var o = makeShape(def, color); o.name = def.name; addObject(o); });
      g.appendChild(b);
    });
  }

  /* ---------- Images ---------- */
  function readFiles(files) {
    Array.prototype.forEach.call(files, function (f) {
      if (!/^image\//.test(f.type)) return;
      var r = new FileReader();
      r.onload = function () { addUpload(r.result); addImage(r.result); };
      r.readAsDataURL(f);
    });
  }
  function addUpload(url) {
    if (state.uploads.indexOf(url) === -1) { state.uploads.push(url); saveUploads(); renderUploads(); }
  }
  function renderUploads() {
    var g = $('#uploadGrid'); g.innerHTML = '';
    state.uploads.slice().reverse().forEach(function (u) {
      var b = document.createElement('button'); b.title = 'Add to page';
      b.innerHTML = '<img alt="" src="' + u + '">';
      b.addEventListener('click', function () { addImage(u); });
      g.appendChild(b);
    });
  }
  function addImage(url, at) {
    fabric.Image.fromURL(url, function (img) {
      if (!img || !img.width) { toast('Could not load that image.'); return; }
      var s = Math.min((W() * 0.6) / img.width, (H() * 0.6) / img.height, 1);
      img.set({ scaleX: s, scaleY: s, name: 'Image' });
      if (at) { img.setPositionByOrigin(at, 'center', 'center'); addObject(img, { keepPosition: true }); }
      else addObject(img);
    });
  }

  /* ---------- Background ---------- */
  var BG_COLORS = ['#ffffff', '#f4f1de', '#f4efe6', '#eef1f5', '#d9d9d9', '#1d2230', '#000000', '#0f9d8a', '#2b4c7e', '#2575fc',
    '#6a11cb', '#e63946', '#ff6a3d', '#ffb347', '#ffd60a', '#90be6d', '#43aa8b', '#f72585'];
  var BG_GRADS = [['#ff6a3d', '#ffb347'], ['#6a11cb', '#2575fc'], ['#141e30', '#243b55'], ['#43cea2', '#185a9d'], ['#f857a6', '#ff5858'],
    ['#fdfbfb', '#ebedee'], ['#f6d365', '#fda085'], ['#a1c4fd', '#c2e9fb'], ['#0f9d8a', '#1d2230'], ['#ff9a9e', '#fecfef'], ['#30cfd0', '#330867'], ['#d4fc79', '#96e6a1']];

  function gradientSpec(g) { return { stops: g.colorStops.map(function (s) { return s.color; }), dir: g.coords && g.coords.x2 === 0 ? 'v' : 'd' }; }
  function setBackground(val, silent) {
    var bg = val;
    if (val && val.stops) {
      bg = new fabric.Gradient({
        type: 'linear', gradientUnits: 'pixels',
        coords: val.dir === 'v' ? { x1: 0, y1: 0, x2: 0, y2: H() } : { x1: 0, y1: 0, x2: W(), y2: H() },
        colorStops: val.stops.map(function (c, i) { return { offset: i / (val.stops.length - 1), color: c }; })
      });
    }
    canvas.setBackgroundColor(bg, function () { canvas.requestRenderAll(); if (!silent) commit(); });
  }

  /* ---------- Templates ---------- */
  function buildTemplates() {
    var grid = $('#templateGrid');
    window.PIX_TEMPLATES.forEach(function (t) {
      var card = document.createElement('button');
      card.className = 'template-card'; card.title = t.name + ' (' + t.w + ' x ' + t.h + ')';
      card.innerHTML = '<img alt="" style="aspect-ratio:' + t.w + '/' + t.h + '"><span>' + t.name + '</span>';
      card.addEventListener('click', function () { applyTemplate(t); });
      grid.appendChild(card);
      t._img = card.querySelector('img');
    });
  }
  function renderTemplateThumbs() {
    window.PIX_TEMPLATES.reduce(function (p, t) {
      return p.then(function () {
        return withStatic(t.build(t.w, t.h), t.w, t.h, function (sc) { return sc.toDataURL({ format: 'png', multiplier: 280 / t.w }); })
          .then(function (d) { t._img.src = d; });
      });
    }, Promise.resolve());
  }
  function applyTemplate(t) {
    var json = t.build(t.w, t.h);
    var sizeChanged = t.w !== W() || t.h !== H();
    if (sizeChanged) { state.width = t.w; state.height = t.h; syncSizeSelect(); zoomFit(); }
    loadJSON(json, function () {
      commit(); renderPageStrip();
      if (sizeChanged) { regenerateAllThumbs(); toast('Design resized to ' + t.w + ' x ' + t.h + '.'); }
    });
  }

  /* ---------- Selection actions ---------- */
  function active() { return canvas.getActiveObject(); }
  function selected() { return canvas.getActiveObjects(); }
  function deepObjects() {
    var out = [];
    selected().forEach(function walk(o) { if (o.type === 'group') o._objects.forEach(walk); else out.push(o); });
    return out;
  }

  function deleteSelection() {
    var objs = selected();
    if (!objs.length) return;
    if (objs.length === 1 && objs[0].locked) { toast('Unlock this element to delete it.'); return; }
    canvas.discardActiveObject();
    objs.forEach(function (o) { if (!o.locked) canvas.remove(o); });
    canvas.requestRenderAll(); commit();
  }

  var clipboard = null;
  function copySelection() {
    var a = active(); if (!a) return;
    a.clone(function (c) { clipboard = c; }, EXTRA);
  }
  function pasteClipboard() {
    if (!clipboard) return;
    clipboard.clone(function (c) {
      canvas.discardActiveObject();
      c.set({ left: c.left + 24, top: c.top + 24, evented: true });
      if (c.type === 'activeSelection') {
        c.canvas = canvas;
        c.forEachObject(function (o) { canvas.add(o); });
        c.setCoords();
      } else canvas.add(c);
      clipboard.left += 24; clipboard.top += 24;
      canvas.setActiveObject(c); canvas.requestRenderAll(); commit();
    }, EXTRA);
  }
  function duplicate() {
    var a = active(); if (!a) return;
    a.clone(function (c) {
      canvas.discardActiveObject();
      c.set({ left: c.left + 24, top: c.top + 24 });
      if (c.type === 'activeSelection') { c.canvas = canvas; c.forEachObject(function (o) { canvas.add(o); }); c.setCoords(); }
      else canvas.add(c);
      canvas.setActiveObject(c); canvas.requestRenderAll(); commit();
    }, EXTRA);
  }
  function setLocked(o, on) {
    o.set({ locked: on, lockMovementX: on, lockMovementY: on, lockScalingX: on, lockScalingY: on, lockRotation: on, hasControls: !on });
    if (isText(o)) o.set('editable', !on);
  }
  function toggleLock() {
    var a = active(); if (!a) return;
    var objs = a.type === 'activeSelection' ? a.getObjects() : [a];
    var on = !objs.every(function (o) { return o.locked; });
    objs.forEach(function (o) { setLocked(o, on); });
    if (a.type === 'activeSelection') a.set({ hasControls: !on, lockMovementX: on, lockMovementY: on });
    canvas.requestRenderAll(); commit();
    toast(on ? 'Locked' : 'Unlocked');
  }
  function toggleGroup() {
    var a = active(); if (!a) return;
    if (a.type === 'activeSelection') { a.toGroup(); }
    else if (a.type === 'group') { a.toActiveSelection(); }
    else return;
    canvas.requestRenderAll(); commit();
  }
  function nudge(dx, dy) {
    var a = active(); if (!a || a.lockMovementX) return;
    a.set({ left: a.left + dx, top: a.top + dy }); a.setCoords();
    canvas.requestRenderAll(); commitSoon();
  }
  var commitSoon = debounce(commit, 400);

  function alignToPage(where) {
    var a = active(); if (!a) return;
    var br = a.getBoundingRect(true, true), dx = 0, dy = 0;
    if (where === 'left') dx = -br.left;
    if (where === 'right') dx = W() - (br.left + br.width);
    if (where === 'hcenter') dx = W() / 2 - (br.left + br.width / 2);
    if (where === 'top') dy = -br.top;
    if (where === 'bottom') dy = H() - (br.top + br.height);
    if (where === 'vcenter') dy = H() / 2 - (br.top + br.height / 2);
    a.set({ left: a.left + dx, top: a.top + dy }); a.setCoords();
    canvas.requestRenderAll(); commit();
  }

  /* ---------- Properties panel ---------- */
  var applying = false;
  function show(sel, on) { $$(sel).forEach(function (el) { el.hidden = !on; }); }
  function setVal(id, v) { var el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; }
  function setOn(id, on) { var el = document.getElementById(id); if (el) el.classList.toggle('on', !!on); }

  function updateProps() {
    var a = active();
    var objs = deepObjects();
    $('#propsEmpty').hidden = !!a;
    $('#propsBody').hidden = !a;
    $('#props').classList.toggle('has-selection', !!a);
    if (!a) return;
    var first = objs[0] || a;
    var anyText = objs.some(isText), anyImg = objs.some(isImage);
    var anyFill = objs.some(function (o) { return !isImage(o); });
    show('[data-for="text"]', anyText);
    show('[data-for="image"]', anyImg && objs.length === 1);
    show('[data-for="fill"]', anyFill);
    show('[data-for="rect"]', objs.some(function (o) { return o.type === 'rect'; }));
    var strokeField = $('#pStroke').parentElement;
    strokeField.hidden = objs.every(strokeOnly);

    var t = objs.filter(isText)[0];
    if (t) {
      var st = t.isEditing && t.selectionStart !== t.selectionEnd ? t.getSelectionStyles()[0] || {} : {};
      setVal('pFont', st.fontFamily || t.fontFamily);
      setVal('pFontSize', Math.round(st.fontSize || t.fontSize));
      setVal('pLineHeight', t.lineHeight);
      setVal('pCharSpacing', t.charSpacing);
      var fw = st.fontWeight || t.fontWeight;
      setOn('pBold', fw === 'bold' || +fw >= 600);
      setOn('pItalic', (st.fontStyle || t.fontStyle) === 'italic');
      setOn('pUnderline', st.underline != null ? st.underline : t.underline);
      setOn('pUpper', t.upperOn);
      $$('[data-align]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-align') === t.textAlign); });
    }
    var fillSrc = objs.filter(function (o) { return !isImage(o); })[0] || first;
    setVal('pFill', hex(strokeOnly(fillSrc) ? fillSrc.stroke : (typeof fillSrc.fill === 'string' && fillSrc.fill ? fillSrc.fill : fillSrc.stroke)));
    setVal('pStroke', hex(fillSrc.stroke || '#000000'));
    setVal('pStrokeWidth', strokeOnly(fillSrc) ? 0 : (fillSrc.stroke ? fillSrc.strokeWidth : 0));
    if (first.type === 'rect') setVal('pRadius', first.rx || 0);
    setVal('pOpacity', a.opacity);
    $('#pShadow').checked = !!first.shadow;

    if (anyImg && objs.length === 1) {
      var f = function (type, key) { var x = (first.filters || []).filter(function (q) { return q && q.type === type; })[0]; return x ? x[key] : null; };
      setVal('fBrightness', f('Brightness', 'brightness') || 0);
      setVal('fContrast', f('Contrast', 'contrast') || 0);
      setVal('fSaturation', f('Saturation', 'saturation') || 0);
      setVal('fBlur', f('Blur', 'blur') || 0);
      $('#fGray').checked = (first.filters || []).some(function (q) { return q && q.type === 'Grayscale'; });
      $('#fSepia').checked = (first.filters || []).some(function (q) { return q && q.type === 'Sepia'; });
    }
    updateGeometry();
    $('#actGroup').title = a.type === 'group' ? 'Ungroup (Ctrl+Shift+G)' : 'Group (Ctrl+G)';
    $('#actGroup').disabled = !(a.type === 'group' || a.type === 'activeSelection');
    $('#actLock').classList.toggle('on', objs.every(function (o) { return o.locked; }));
  }
  function updateGeometry() {
    var a = active(); if (!a) return;
    setVal('pX', Math.round(a.left)); setVal('pY', Math.round(a.top));
    setVal('pW', Math.round(a.getScaledWidth())); setVal('pH', Math.round(a.getScaledHeight()));
    setVal('pAngle', Math.round(a.angle || 0));
  }

  // Apply a change to each selected object. For text being edited with a selection, only style the selected characters.
  function applyText(prop, value) {
    deepObjects().filter(isText).forEach(function (t) {
      if (t.isEditing && t.selectionStart !== t.selectionEnd) {
        var s = {}; s[prop] = value; t.setSelectionStyles(s);
      } else {
        t.set(prop, value);
        if (t.styles && Object.keys(t.styles).length) t.cleanStyle && t.cleanStyle(prop);
        // Remove character overrides so the whole box follows the new value.
        if (t.styles) Object.keys(t.styles).forEach(function (line) { Object.keys(t.styles[line]).forEach(function (ch) { delete t.styles[line][ch][prop]; }); });
      }
      t.initDimensions && t.initDimensions(); t.setCoords();
    });
    canvas.requestRenderAll();
  }
  function applyEach(fn) { deepObjects().forEach(fn); var a = active(); if (a && a.type === 'group') a.addWithUpdate && a.addWithUpdate(); canvas.requestRenderAll(); }

  function bindProps() {
    // Font list
    var sel = $('#pFont');
    FONTS.forEach(function (f) { var o = document.createElement('option'); o.value = f; o.textContent = f; o.style.fontFamily = f; sel.appendChild(o); });
    sel.addEventListener('change', function () {
      var f = sel.value;
      loadFont(f).then(function () { fabric.util.clearFabricFontCache(f); applyText('fontFamily', f); commit(); });
    });
    $('#pFontSize').addEventListener('input', function () { var v = +this.value; if (v > 0) applyText('fontSize', v); });
    $('#pFontSize').addEventListener('change', commit);
    $('#pLineHeight').addEventListener('input', function () { var v = +this.value; if (v > 0) applyText('lineHeight', v); });
    $('#pLineHeight').addEventListener('change', commit);
    $('#pCharSpacing').addEventListener('input', function () { applyText('charSpacing', +this.value); });
    $('#pCharSpacing').addEventListener('change', commit);
    $('#pBold').addEventListener('click', function () { applyText('fontWeight', this.classList.contains('on') ? 'normal' : 'bold'); commit(); });
    $('#pItalic').addEventListener('click', function () { applyText('fontStyle', this.classList.contains('on') ? 'normal' : 'italic'); commit(); });
    $('#pUnderline').addEventListener('click', function () { applyText('underline', !this.classList.contains('on')); commit(); });
    $('#pUpper').addEventListener('click', function () {
      deepObjects().filter(isText).forEach(function (t) {
        if (t.upperOn) { t.set({ text: t.originalText != null ? t.originalText : t.text, upperOn: false }); }
        else { t.set({ originalText: t.text, text: t.text.toUpperCase(), upperOn: true }); }
        t.initDimensions(); t.setCoords();
      });
      canvas.requestRenderAll(); commit();
    });
    $$('[data-align]').forEach(function (b) {
      b.addEventListener('click', function () { deepObjects().filter(isText).forEach(function (t) { t.set('textAlign', b.getAttribute('data-align')); }); canvas.requestRenderAll(); commit(); });
    });

    $('#pFill').addEventListener('input', function () {
      var v = this.value;
      deepObjects().forEach(function (o) {
        if (isImage(o)) return;
        if (strokeOnly(o)) o.set('stroke', v);
        else if (isText(o) && o.isEditing && o.selectionStart !== o.selectionEnd) o.setSelectionStyles({ fill: v });
        else if (!o.fill && o.stroke) o.set('stroke', v);
        else { o.set('fill', v); if (isText(o) && o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (c) { delete o.styles[l][c].fill; }); }); }
      });
      canvas.requestRenderAll();
    });
    $('#pFill').addEventListener('change', commit);
    $('#pStroke').addEventListener('input', function () {
      var v = this.value;
      applyEach(function (o) { if (!isImage(o) && !strokeOnly(o)) { o.set('stroke', v); if (!o.strokeWidth) o.set('strokeWidth', Math.max(2, 4 * base())); } });
      setVal('pStrokeWidth', deepObjects()[0] ? deepObjects()[0].strokeWidth : 0);
    });
    $('#pStroke').addEventListener('change', commit);
    $('#pStrokeWidth').addEventListener('input', function () {
      var v = +this.value, c = $('#pStroke').value;
      applyEach(function (o) {
        if (isImage(o)) return;
        if (strokeOnly(o)) { o.set('strokeWidth', Math.max(1, v)); return; }
        o.set({ strokeWidth: v, stroke: v ? (o.stroke || c) : null, strokeUniform: true, paintFirst: isText(o) ? 'stroke' : 'fill' });
      });
    });
    $('#pStrokeWidth').addEventListener('change', commit);
    $('#pRadius').addEventListener('input', function () { var v = +this.value; applyEach(function (o) { if (o.type === 'rect') o.set({ rx: v, ry: v }); }); });
    $('#pRadius').addEventListener('change', commit);

    $('#pOpacity').addEventListener('input', function () { var a = active(); if (a) { a.set('opacity', +this.value); canvas.requestRenderAll(); } });
    $('#pOpacity').addEventListener('change', commit);
    $('#pShadow').addEventListener('change', function () {
      var on = this.checked, b = base();
      selected().forEach(function (o) { o.set('shadow', on ? new fabric.Shadow({ color: 'rgba(0,0,0,0.35)', blur: 24 * b, offsetX: 10 * b, offsetY: 10 * b }) : null); });
      canvas.requestRenderAll(); commit();
    });
    $('#pFlipX').addEventListener('click', function () { var a = active(); if (a) { a.toggle('flipX'); canvas.requestRenderAll(); commit(); } });
    $('#pFlipY').addEventListener('click', function () { var a = active(); if (a) { a.toggle('flipY'); canvas.requestRenderAll(); commit(); } });

    $$('[data-palign]').forEach(function (b) { b.addEventListener('click', function () { alignToPage(b.getAttribute('data-palign')); }); });
    $('#zFront').addEventListener('click', function () { var a = active(); if (a) { canvas.bringToFront(a); commit(); } });
    $('#zForward').addEventListener('click', function () { var a = active(); if (a) { canvas.bringForward(a); commit(); } });
    $('#zBackward').addEventListener('click', function () { var a = active(); if (a) { canvas.sendBackwards(a); commit(); } });
    $('#zBack').addEventListener('click', function () { var a = active(); if (a) { canvas.sendToBack(a); commit(); } });

    function geo(id, fn) {
      $(id).addEventListener('change', function () {
        var a = active(), v = +this.value; if (!a || isNaN(v)) return;
        fn(a, v); a.setCoords(); canvas.requestRenderAll(); commit();
      });
    }
    geo('#pX', function (a, v) { a.set('left', v); });
    geo('#pY', function (a, v) { a.set('top', v); });
    geo('#pW', function (a, v) { if (v < 1) return; if (a.type === 'textbox') a.set('width', v / a.scaleX); else a.set('scaleX', v / a.width); });
    geo('#pH', function (a, v) { if (v < 1 || a.type === 'textbox') return; a.set('scaleY', v / a.height); });
    geo('#pAngle', function (a, v) { a.rotate(v); });

    // Image filters
    function rebuildFilters() {
      var img = deepObjects().filter(isImage)[0]; if (!img) return;
      var F = fabric.Image.filters, list = [];
      var br = +$('#fBrightness').value, ct = +$('#fContrast').value, sa = +$('#fSaturation').value, bl = +$('#fBlur').value;
      if (br) list.push(new F.Brightness({ brightness: br }));
      if (ct) list.push(new F.Contrast({ contrast: ct }));
      if (sa) list.push(new F.Saturation({ saturation: sa }));
      if (bl) list.push(new F.Blur({ blur: bl }));
      if ($('#fGray').checked) list.push(new F.Grayscale());
      if ($('#fSepia').checked) list.push(new F.Sepia());
      img.filters = list; img.applyFilters(); canvas.requestRenderAll();
    }
    ['#fBrightness', '#fContrast', '#fSaturation', '#fBlur'].forEach(function (id) {
      $(id).addEventListener('input', rebuildFilters); $(id).addEventListener('change', commit);
    });
    ['#fGray', '#fSepia'].forEach(function (id) { $(id).addEventListener('change', function () { rebuildFilters(); commit(); }); });
    $('#fReset').addEventListener('click', function () {
      ['#fBrightness', '#fContrast', '#fSaturation', '#fBlur'].forEach(function (id) { $(id).value = 0; });
      $('#fGray').checked = $('#fSepia').checked = false; rebuildFilters(); commit();
    });

    $('#actDuplicate').addEventListener('click', duplicate);
    $('#actDelete').addEventListener('click', deleteSelection);
    $('#actLock').addEventListener('click', toggleLock);
    $('#actGroup').addEventListener('click', toggleGroup);
  }

  /* ---------- Layers ---------- */
  var EYE = '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var UNLOCK = '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>';
  function layerName(o) {
    if (isText(o)) return (o.text || 'Text').replace(/\s+/g, ' ').slice(0, 40);
    return o.name || ({ rect: 'Rectangle', circle: 'Circle', triangle: 'Triangle', polygon: 'Shape', path: 'Shape', line: 'Line', image: 'Image', group: 'Group' }[o.type] || o.type);
  }
  var refreshLayers = debounce(function () {
    var list = $('#layerList');
    if (!list.offsetParent) return; // panel hidden
    list.innerHTML = '';
    var objs = canvas.getObjects(), sel = selected();
    if (!objs.length) { list.innerHTML = '<li class="muted">Nothing on this page yet.</li>'; return; }
    objs.slice().reverse().forEach(function (o) {
      var li = document.createElement('li');
      li.className = 'layer-item' + (sel.indexOf(o) > -1 ? ' selected' : '') + (o.visible === false ? ' hidden-layer' : '');
      li.draggable = true;
      var thumb = '';
      try { thumb = o.toDataURL({ multiplier: Math.min(1, 72 / Math.max(o.getScaledWidth(), o.getScaledHeight(), 1)) / state.zoom }); } catch (e) { /* ignore */ }
      li.innerHTML = '<span class="thumb" style="background-image:url(' + thumb + ')"></span><span class="lname"></span>' +
        '<button class="icon-btn" data-l="vis" title="Show or hide">' + (o.visible === false ? EYE_OFF : EYE) + '</button>' +
        '<button class="icon-btn" data-l="lock" title="Lock or unlock">' + (o.locked ? LOCK : UNLOCK) + '</button>';
      li.querySelector('.lname').textContent = layerName(o);
      li.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-l]');
        if (btn && btn.getAttribute('data-l') === 'vis') { o.visible = o.visible === false; if (!o.visible) canvas.discardActiveObject(); canvas.requestRenderAll(); commit(); return; }
        if (btn && btn.getAttribute('data-l') === 'lock') { setLocked(o, !o.locked); canvas.requestRenderAll(); commit(); return; }
        if (o.visible === false) return;
        canvas.setActiveObject(o); canvas.requestRenderAll();
      });
      li.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', String(canvas.getObjects().indexOf(o))); });
      li.addEventListener('dragover', function (e) { e.preventDefault(); });
      li.addEventListener('drop', function (e) {
        e.preventDefault();
        var from = +e.dataTransfer.getData('text/plain'), to = canvas.getObjects().indexOf(o);
        var moving = canvas.getObjects()[from];
        if (moving && from !== to) { canvas.discardActiveObject(); canvas.moveTo(moving, to); canvas.requestRenderAll(); commit(); }
      });
      list.appendChild(li);
    });
  }, 120);

  /* ---------- Smart guides (snap to page center and edges) ---------- */
  var guides = { v: null, h: null };
  canvas.on('object:moving', function (e) {
    var o = e.target, th = 8 / state.zoom, br = o.getBoundingRect(true, true);
    var cx = br.left + br.width / 2, cy = br.top + br.height / 2, dx = 0, dy = 0;
    guides.v = guides.h = null;
    if (Math.abs(cx - W() / 2) < th) { dx = W() / 2 - cx; guides.v = W() / 2; }
    else if (Math.abs(br.left) < th) { dx = -br.left; guides.v = 0; }
    else if (Math.abs(br.left + br.width - W()) < th) { dx = W() - br.left - br.width; guides.v = W(); }
    if (Math.abs(cy - H() / 2) < th) { dy = H() / 2 - cy; guides.h = H() / 2; }
    else if (Math.abs(br.top) < th) { dy = -br.top; guides.h = 0; }
    else if (Math.abs(br.top + br.height - H()) < th) { dy = H() - br.top - br.height; guides.h = H(); }
    if (dx || dy) { o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); }
  });
  canvas.on('after:render', function () {
    if (guides.v == null && guides.h == null) return;
    var ctx = canvas.getContext(), z = state.zoom;
    ctx.save(); ctx.strokeStyle = '#f72585'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    if (guides.v != null) { ctx.beginPath(); ctx.moveTo(guides.v * z + 0.5, 0); ctx.lineTo(guides.v * z + 0.5, H() * z); ctx.stroke(); }
    if (guides.h != null) { ctx.beginPath(); ctx.moveTo(0, guides.h * z + 0.5); ctx.lineTo(W() * z, guides.h * z + 0.5); ctx.stroke(); }
    ctx.restore();
  });
  canvas.on('mouse:up', function () { if (guides.v != null || guides.h != null) { guides.v = guides.h = null; canvas.requestRenderAll(); } });

  /* ---------- Canvas events ---------- */
  canvas.on('selection:created', function () { updateProps(); refreshLayers(); });
  canvas.on('selection:updated', function () { updateProps(); refreshLayers(); });
  canvas.on('selection:cleared', function () { updateProps(); refreshLayers(); });
  canvas.on('object:moving', updateGeometry);
  canvas.on('object:scaling', updateGeometry);
  canvas.on('object:rotating', updateGeometry);
  canvas.on('text:selection:changed', updateProps);
  canvas.on('object:modified', function (e) {
    // Corner-scaling a text box changes its font size instead of stretching it.
    var t = e.target;
    if (t && t.type === 'textbox' && (t.scaleX !== 1 || t.scaleY !== 1)) {
      var s = t.scaleX;
      if (Math.abs(t.scaleX - t.scaleY) < 0.001) t.set({ fontSize: t.fontSize * s, width: t.width * s, scaleX: 1, scaleY: 1 });
      else t.set({ width: t.width * t.scaleX, scaleX: 1, scaleY: 1 });
      t.initDimensions(); t.setCoords();
    }
    commit();
  });
  canvas.on('text:editing:exited', function (e) {
    var t = e.target;
    if (t && !t.text.trim()) canvas.remove(t);
    if (t && t.upperOn) t.originalText = t.text;
    commit();
  });
  canvas.on('text:changed', function () { scheduleThumb(); });

  /* ---------- Export ---------- */
  function exportDesign() {
    var type = $('#exportType').value, scale = +$('#exportScale').value;
    var all = $('#exportAll').checked, transparent = $('#exportTransparent').checked && type === 'png';
    state.pages[state.current] = snapshot();
    $('#downloadMenu').classList.remove('open');
    var pages = (type === 'pdf' || all) ? state.pages.map(function (p, i) { return i; }) : [state.current];
    toast('Preparing your download...');

    function render(i, fmt) {
      var json = JSON.parse(state.pages[i]);
      if (transparent) json.background = '';
      else if (!json.background) json.background = '#ffffff';
      return withStatic(json, W(), H(), function (sc) {
        if (fmt === 'svg') return sc.toSVG({ width: W(), height: H(), viewBox: { x: 0, y: 0, width: W(), height: H() } });
        return sc.toDataURL({ format: fmt, quality: 0.92, multiplier: scale });
      });
    }

    if (type === 'pdf') {
      var jsPDF = window.jspdf.jsPDF, orient = W() >= H() ? 'landscape' : 'portrait';
      var doc = new jsPDF({ orientation: orient, unit: 'px', format: [W(), H()], hotfixes: ['px_scaling'], compress: true });
      pages.reduce(function (p, i, n) {
        return p.then(function () { return render(i, 'jpeg'); }).then(function (img) {
          if (n > 0) doc.addPage([W(), H()], orient);
          doc.addImage(img, 'JPEG', 0, 0, W(), H(), undefined, 'FAST');
        });
      }, Promise.resolve()).then(function () { doc.save(safeName() + '.pdf'); toast('PDF downloaded'); });
      return;
    }
    var ext = type === 'jpeg' ? 'jpg' : type;
    pages.reduce(function (p, i) {
      return p.then(function () { return render(i, type); }).then(function (out) {
        var fname = safeName() + (pages.length > 1 ? '-page-' + (i + 1) : '') + '.' + ext;
        if (type === 'svg') download(new Blob([out], { type: 'image/svg+xml' }), fname);
        else download(out, fname);
        return new Promise(function (r) { setTimeout(r, 250); });
      });
    }, Promise.resolve()).then(function () { toast('Download ready'); });
  }

  /* ---------- Project files ---------- */
  function projectData() {
    state.pages[state.current] = snapshot();
    return { app: 'pixboard', version: 1, name: state.name, width: W(), height: H(), pages: state.pages, current: state.current };
  }
  function loadProject(d) {
    if (!d || !Array.isArray(d.pages) || !d.pages.length || !d.width || !d.height) throw new Error('Not a Pixboard project file');
    state.name = d.name || 'Untitled design';
    state.width = d.width; state.height = d.height;
    state.pages = d.pages.map(function (p) { return typeof p === 'string' ? p : JSON.stringify(p); });
    state.thumbs = state.pages.map(function () { return null; });
    state.current = Math.min(d.current || 0, state.pages.length - 1);
    $('#designName').value = state.name;
    syncSizeSelect(); zoomFit();
    gotoPage(state.current, true);
    regenerateAllThumbs();
  }
  function newDesign() {
    if (!confirm('Start a new design? Your current design will be replaced. Use Save first if you want to keep it.')) return;
    loadProject({ name: 'Untitled design', width: W(), height: H(), pages: [blankPage()], current: 0 });
  }

  /* ---------- UI wiring ---------- */
  function bindUI() {
    // Left rail
    $$('.rail-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var panel = $('#leftPanel'), name = b.getAttribute('data-panel');
        if (b.classList.contains('active') && !panel.classList.contains('collapsed')) { panel.classList.add('collapsed'); return; }
        panel.classList.remove('collapsed');
        $$('.rail-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
        $$('.panel-page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === name); });
        if (name === 'layers') refreshLayers();
      });
    });

    // Text
    $$('[data-text]').forEach(function (b) { b.addEventListener('click', function () { addTextPreset(b.getAttribute('data-text')); }); });
    var cg = $('#comboGrid');
    window.PIX_COMBOS.forEach(function (c) {
      var b = document.createElement('button'); b.className = 'combo-card';
      b.innerHTML = '<div style="font:' + (c.a[1] === 'normal' ? '' : c.a[1] === 'bold' ? '700 ' : c.a[1] + ' ') + '22px \'' + c.a[0] + '\'"></div><div style="font:11px \'' + c.b[0] + '\';color:#6b7385"></div>';
      b.children[0].textContent = c.a[2]; b.children[1].textContent = c.b[2];
      b.addEventListener('click', function () { addCombo(c); });
      cg.appendChild(b);
    });

    // Elements
    buildShapeGrid('#shapeGrid', SHAPES, '#7a8295');
    buildShapeGrid('#lineGrid', LINES, '#1d2230');
    buildShapeGrid('#decoGrid', DECOS, ACCENT);

    // Uploads
    $('#uploadInput').addEventListener('change', function () { readFiles(this.files); this.value = ''; });
    var drop = $('#uploadDrop');
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('drag'); }); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); readFiles(e.dataTransfer.files); });

    var ws = $('#workspace'), holder = $('#canvasHolder');
    ws.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') > -1) { e.preventDefault(); holder.classList.add('drag'); } });
    ws.addEventListener('dragleave', function (e) { if (!ws.contains(e.relatedTarget)) holder.classList.remove('drag'); });
    ws.addEventListener('drop', function (e) {
      holder.classList.remove('drag');
      if (!e.dataTransfer.files.length) return;
      e.preventDefault();
      var pt = canvas.getPointer(e);
      Array.prototype.forEach.call(e.dataTransfer.files, function (f) {
        if (!/^image\//.test(f.type)) return;
        var r = new FileReader();
        r.onload = function () { addUpload(r.result); addImage(r.result, new fabric.Point(pt.x, pt.y)); };
        r.readAsDataURL(f);
      });
    });
    // Click on the grey area clears the selection.
    $('#scroller').addEventListener('mousedown', function (e) {
      if (e.target === this || e.target === holder) { canvas.discardActiveObject(); canvas.requestRenderAll(); }
    });

    // Background
    var sw = $('#bgSwatches');
    BG_COLORS.forEach(function (c) {
      var b = document.createElement('button'); b.className = 'swatch'; b.style.background = c; b.title = c;
      b.addEventListener('click', function () { setBackground(c); $('#bgColor').value = c; });
      sw.appendChild(b);
    });
    var gg = $('#bgGradients');
    BG_GRADS.forEach(function (g, i) {
      var b = document.createElement('button'); b.className = 'swatch';
      var dir = i % 3 === 1 ? 'v' : 'd';
      b.style.background = 'linear-gradient(' + (dir === 'v' ? '180deg' : '135deg') + ',' + g.join(',') + ')';
      b.addEventListener('click', function () { setBackground({ stops: g, dir: dir }); });
      gg.appendChild(b);
    });
    $('#bgColor').addEventListener('input', function () { canvas.setBackgroundColor(this.value, canvas.requestRenderAll.bind(canvas)); });
    $('#bgColor').addEventListener('change', commit);

    // Top bar
    $('#designName').addEventListener('input', function () { state.name = this.value; scheduleSave(); });
    $('#btnUndo').addEventListener('click', undo);
    $('#btnRedo').addEventListener('click', redo);
    $('#btnNew').addEventListener('click', newDesign);
    $('#btnSave').addEventListener('click', function () {
      download(new Blob([JSON.stringify(projectData())], { type: 'application/json' }), safeName() + '.pixboard.json');
      toast('Project file saved. Open it later with the Open button.');
    });
    $('#btnOpen').addEventListener('click', function () { $('#openFile').click(); });
    $('#openFile').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { loadProject(JSON.parse(r.result)); toast('Project opened'); }
        catch (e) { toast('That file is not a Pixboard project.'); }
      };
      r.readAsText(f); this.value = '';
    });

    $('#sizePreset').addEventListener('change', function () {
      if (this.value === 'custom') { $('#customW').value = W(); $('#customH').value = H(); $('#sizeDialog').showModal(); return; }
      var p = this.value.split('x'); setSize(+p[0], +p[1]);
    });
    $('#sizeDialog').addEventListener('close', function () {
      if (this.returnValue === 'ok') {
        var w = Math.max(50, Math.min(8000, +$('#customW').value || 0)), h = Math.max(50, Math.min(8000, +$('#customH').value || 0));
        setSize(w, h);
      } else syncSizeSelect();
    });

    $('#btnDownload').addEventListener('click', function (e) { e.stopPropagation(); $('#downloadMenu').classList.toggle('open'); });
    $('#downloadMenu').addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { $('#downloadMenu').classList.remove('open'); });
    $('#btnDoExport').addEventListener('click', exportDesign);

    // Pages and zoom
    $('#btnAddPage').addEventListener('click', function () { addPage(); });
    $('#zoomRange').addEventListener('input', function () { setZoom(this.value / 100); });
    $('#zoomIn').addEventListener('click', function () { setZoom(state.zoom * 1.2); });
    $('#zoomOut').addEventListener('click', function () { setZoom(state.zoom / 1.2); });
    $('#zoomFit').addEventListener('click', zoomFit);
    $('#scroller').addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault(); setZoom(state.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
    }, { passive: false });
    window.addEventListener('resize', debounce(function () { canvas.calcOffset(); }, 200));

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase(), itype = (e.target.type || '').toLowerCase();
      // Typing fields keep their keys. Pickers, sliders and dropdowns only keep arrows and Enter.
      if (tag === 'textarea' || e.target.isContentEditable) return;
      if (tag === 'input' && /^(text|number|search|email|url)$/.test(itype)) return;
      if ((tag === 'input' || tag === 'select') && /^(arrow|enter| )/i.test(e.key)) return;
      var a = active();
      var mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (a && a.isEditing) {
        // Focus may be on a panel control while the text box is still in edit mode.
        if (k === 'escape' && e.target !== a.hiddenTextarea) { a.exitEditing(); canvas.requestRenderAll(); }
        return;
      }
      if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      else if (mod && k === 'c') { copySelection(); }
      else if (mod && k === 'x') { copySelection(); deleteSelection(); }
      else if (mod && k === 'd') { e.preventDefault(); duplicate(); }
      else if (mod && k === 'g') { e.preventDefault(); toggleGroup(); }
      else if (mod && k === 'a') { e.preventDefault(); canvas.discardActiveObject(); var objs = canvas.getObjects().filter(function (o) { return o.visible !== false && !o.locked; }); if (objs.length) { canvas.setActiveObject(new fabric.ActiveSelection(objs, { canvas: canvas })); canvas.requestRenderAll(); } }
      else if (mod && k === 's') { e.preventDefault(); $('#btnSave').click(); }
      else if (k === 'delete' || k === 'backspace') { if (a) { e.preventDefault(); deleteSelection(); } }
      else if (k === 'escape') { canvas.discardActiveObject(); canvas.requestRenderAll(); }
      else if (k === 't' && !mod) { addTextPreset('body'); }
      else if (k.indexOf('arrow') === 0 && a) {
        e.preventDefault(); var d = e.shiftKey ? 10 : 1;
        nudge(k === 'arrowleft' ? -d : k === 'arrowright' ? d : 0, k === 'arrowup' ? -d : k === 'arrowdown' ? d : 0);
      }
    });
    document.addEventListener('paste', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var a = active(); if (a && a.isEditing) return;
      var items = (e.clipboardData && e.clipboardData.items) || [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') === 0) { e.preventDefault(); readFiles([items[i].getAsFile()]); return; }
      }
      if (clipboard) { e.preventDefault(); pasteClipboard(); }
    });
  }

  /* ---------- Start ---------- */
  function start() {
    bindUI(); bindProps(); buildTemplates();
    try { state.uploads = JSON.parse(localStorage.getItem(UPLOADS_KEY) || '[]'); } catch (e) { state.uploads = []; }
    renderUploads();
    if (window.innerWidth < 860) $('#leftPanel').classList.add('collapsed');

    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
    var startProject = function () {
      try { if (saved) { loadProject(saved); return; } } catch (e) { /* fall through to a fresh design */ }
      var t = window.PIX_TEMPLATES[0];
      loadProject({ name: 'Untitled design', width: t.w, height: t.h, pages: [JSON.stringify(t.build(t.w, t.h))], current: 0 });
    };
    // Wait for web fonts so text measures correctly, but never block for long.
    var fontsReady = Promise.all(FONTS.slice(0, 12).map(loadFont));
    var timeout = new Promise(function (r) { setTimeout(r, 2500); });
    Promise.race([fontsReady, timeout]).then(function () {
      startProject();
      renderTemplateThumbs();
      fontsReady.then(function () { refreshTextMetrics(); scheduleThumb(); });
    });
  }

  // Expose a small API for debugging and tests.
  window.pixboard = { canvas: canvas, state: state, addTextPreset: addTextPreset, addImage: addImage, applyTemplate: applyTemplate, exportDesign: exportDesign, undo: undo, redo: redo, addPage: addPage, gotoPage: gotoPage };
  start();
})();
