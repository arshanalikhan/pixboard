/* Pixboard editor features: top bar, File menu, zoom, rulers and guides, resize, find and replace,
 * share links, project files, copies and trash, and the background remover.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state, h = PB.h;
  var isText = PB.isText, isImage = PB.isImage, STORE = window.PB_STORE;

  /* ---------- Units ---------- */
  var DPI = 96;
  PB.toPx = function (v, unit) { return unit === 'in' ? v * DPI : unit === 'mm' ? v * DPI / 25.4 : unit === 'cm' ? v * DPI / 2.54 : v; };
  PB.fromPx = function (px, unit) {
    var v = unit === 'in' ? px / DPI : unit === 'mm' ? px * 25.4 / DPI : unit === 'cm' ? px * 2.54 / DPI : px;
    return unit === 'px' ? Math.round(v) : Math.round(v * 100) / 100;
  };

  /* ---------- Confirm dialog (non-blocking) ---------- */
  PB.confirm = function (message, okLabel, danger) {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog');
      d.className = 'dialog confirm';
      d.innerHTML = '<p class="confirm-msg"></p><div class="dialog-actions"><button class="btn" data-v="0">Cancel</button><button class="btn primary" data-v="1"></button></div>';
      d.querySelector('.confirm-msg').textContent = message;
      var ok = d.querySelector('[data-v="1"]'); ok.textContent = okLabel || 'OK';
      if (danger) ok.classList.add('danger');
      document.body.appendChild(d);
      var answered = false;
      function done(v) { if (answered) return; answered = true; resolve(v); if (d.open) d.close(); setTimeout(function () { d.remove(); }, 50); }
      d.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) done(b.getAttribute('data-v') === '1'); else if (e.target === d) done(false); });
      d.addEventListener('close', function () { done(false); });
      d.showModal(); ok.focus();
    });
  };

  /* ---------- Top bar ---------- */
  $('#btnUndo').addEventListener('click', function () { PB.undo(); });
  $('#btnRedo').addEventListener('click', function () { PB.redo(); });
  $('#btnHome').addEventListener('click', function () { if (PB.goHome) PB.goHome(); else location.hash = '#/'; });
  $('#btnResize').addEventListener('click', function () { PB.openResize(); });
  $('#btnPresent').addEventListener('click', function () { PB.present(0); });
  $('#btnShare').addEventListener('click', function () { PB.openShare(); });
  $('#btnFullscreen').addEventListener('click', function () { PB.present(state.current); });
  var nameEl = $('#designName');
  function fitName() { nameEl.style.width = Math.min(320, Math.max(90, nameEl.value.length * 8.4 + 26)) + 'px'; }
  PB.setDesignName = function (n) {
    state.name = (n || '').trim() || 'Untitled design';
    nameEl.value = state.name; fitName();
    document.title = state.name + ' | Pixboard';
  };
  nameEl.addEventListener('input', fitName);
  nameEl.addEventListener('change', function () { PB.setDesignName(nameEl.value); PB.saveNow(); });
  nameEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') nameEl.blur();
    if (e.key === 'Escape') { nameEl.value = state.name; nameEl.blur(); }
  });
  PB.on('load', function () { PB.setDesignName(state.name); });

  /* ---------- File menu ---------- */
  var fm = $('#fileMenu');
  function setLabel(cmd, text) {
    var b = fm.querySelector('[data-cmd="' + cmd + '"]'); if (!b) return;
    for (var i = 0; i < b.childNodes.length; i++) { var n = b.childNodes[i]; if (n.nodeType === 3 && n.textContent.trim()) { n.textContent = text; return; } }
  }
  $('#btnFile').addEventListener('click', function () {
    if (!fm.hidden) { fm.hidden = true; return; }
    $('#fileMenuName').textContent = state.name;
    $('#fileMenuSize').textContent = state.width + ' x ' + state.height + ' px, ' + state.pages.length + ' page' + (state.pages.length === 1 ? '' : 's');
    setLabel('rulers', state.showRulers ? 'Hide rulers' : 'Show rulers and guides');
    setLabel('margins', state.showMargins ? 'Hide margins' : 'Show margins');
    setLabel('bleed', state.showBleed ? 'Hide print bleed' : 'Show print bleed');
    fm.hidden = false;
  });
  fm.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cmd]'); if (!b) return;
    fm.hidden = true;
    var c = b.getAttribute('data-cmd');
    if (c === 'new') { if (PB.openCreate) PB.openCreate(); }
    else if (c === 'copy') PB.makeCopy();
    else if (c === 'upload') { PB.openPanel('uploads'); $('#uploadInput').click(); }
    else if (c === 'rulers') PB.toggleRulers();
    else if (c === 'guides') openGuides();
    else if (c === 'clearGuides') { state.guides = { v: [], h: [] }; canvas.requestRenderAll(); drawRulers(); PB.scheduleSave(); PB.toast('Guides cleared.'); }
    else if (c === 'margins') { state.showMargins = !state.showMargins; canvas.requestRenderAll(); }
    else if (c === 'bleed') { state.showBleed = !state.showBleed; canvas.requestRenderAll(); }
    else if (c === 'find') PB.openFind();
    else if (c === 'save') PB.saveProjectFile();
    else if (c === 'open') $('#openFile').click();
    else if (c === 'download') PB.openDownload();
    else if (c === 'shortcuts') PB.showShortcuts();
    else if (c === 'delete') PB.trashCurrent();
  });

  /* ---------- Zoom ---------- */
  PB.fitMode = true;
  var zoomFit = PB.zoomFit;
  PB.zoomFit = function () { PB.fitMode = true; zoomFit(); };
  $('#zoomOut').addEventListener('click', function () { PB.fitMode = false; PB.setZoom(state.zoom / 1.25); });
  $('#zoomIn').addEventListener('click', function () { PB.fitMode = false; PB.setZoom(state.zoom * 1.25); });
  $('#zoomRange').addEventListener('input', function () { PB.fitMode = false; PB.setZoom(+this.value / 100); });
  $('#zoomFit').addEventListener('click', function () {
    var anchor = this;
    PB.popover(anchor, function (p) {
      var m = h('div', { class: 'menu-list' });
      [['fit', 'Fit to screen'], ['fill', 'Fill screen'], [0.1], [0.25], [0.5], [0.75], [1], [1.25], [1.5], [2], [3]].forEach(function (z) {
        var b = h('button', { text: typeof z[0] === 'number' ? Math.round(z[0] * 100) + '%' : z[1] });
        b.addEventListener('click', function () {
          if (z[0] === 'fit') PB.zoomFit();
          else if (z[0] === 'fill') {
            var s = $('#scroller'); PB.fitMode = false;
            PB.setZoom(Math.max((s.clientWidth - 40) / PB.W(), (s.clientHeight - 40) / PB.H()));
          } else { PB.fitMode = false; PB.setZoom(z[0]); }
          PB.closePopover();
        });
        m.appendChild(b);
      });
      p.appendChild(m);
    }, { cls: 'narrow' });
  });
  var scroller = $('#scroller');
  scroller.addEventListener('wheel', function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    var cr = canvas.lowerCanvasEl.getBoundingClientRect();
    var px = (e.clientX - cr.left) / state.zoom, py = (e.clientY - cr.top) / state.zoom;
    var dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    PB.fitMode = false;
    PB.setZoom(state.zoom * Math.pow(1.0018, -dy));
    var cr2 = canvas.lowerCanvasEl.getBoundingClientRect();
    scroller.scrollLeft += cr2.left + px * state.zoom - e.clientX;
    scroller.scrollTop += cr2.top + py * state.zoom - e.clientY;
  }, { passive: false });
  window.addEventListener('resize', PB.debounce(function () {
    if (!$('#editor').hidden && PB.fitMode) PB.zoomFit();
    canvas.calcOffset(); drawRulers();
  }, 120));
  PB.on('panel', function () { setTimeout(function () { if (PB.fitMode) PB.zoomFit(); drawRulers(); }, 60); });

  /* ---------- Rulers and guides ---------- */
  var RS = 20;
  PB.toggleRulers = function (on) {
    state.showRulers = on == null ? !state.showRulers : !!on;
    $('#stage').classList.toggle('with-rulers', state.showRulers);
    ['#rulerH', '#rulerV', '#rulerCorner'].forEach(function (s) { $(s).hidden = !state.showRulers; });
    if (PB.fitMode) PB.zoomFit();
    canvas.calcOffset(); drawRulers(); canvas.requestRenderAll();
    if (state.showRulers && !state.guides.v.length && !state.guides.h.length) PB.toast('Drag from a ruler onto the page to add a guide. Drag a guide off the page to remove it.', 4200);
  };
  function niceStep(z) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000];
    for (var i = 0; i < steps.length; i++) if (steps[i] * z >= 64) return steps[i];
    return 10000;
  }
  function drawRulers() {
    if (!state.showRulers) return;
    var cr = canvas.lowerCanvasEl.getBoundingClientRect(), z = state.zoom, dpr = window.devicePixelRatio || 1;
    var a = PB.active(), box = a ? a.getBoundingRect(true, true) : null;
    [['#rulerH', true], ['#rulerV', false]].forEach(function (r) {
      var el = $(r[0]), horiz = r[1], rr = el.getBoundingClientRect();
      var len = horiz ? rr.width : rr.height; if (!len) return;
      el.width = Math.round((horiz ? len : RS) * dpr); el.height = Math.round((horiz ? RS : len) * dpr);
      var c = el.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#f3f4f7'; c.fillRect(0, 0, horiz ? len : RS, horiz ? RS : len);
      var origin = horiz ? cr.left - rr.left : cr.top - rr.top, size = horiz ? PB.W() : PB.H();
      c.fillStyle = '#ffffff';
      if (horiz) c.fillRect(origin, 0, size * z, RS); else c.fillRect(0, origin, RS, size * z);
      if (box) {
        c.fillStyle = 'rgba(15,157,138,0.16)';
        if (horiz) c.fillRect(origin + box.left * z, 0, box.width * z, RS); else c.fillRect(0, origin + box.top * z, RS, box.height * z);
      }
      var major = niceStep(z), minor = major / (major * z / 10 >= 6 ? 10 : 5);
      var start = Math.floor(-origin / z / minor) * minor, end = (len - origin) / z;
      c.strokeStyle = '#a9afbd'; c.fillStyle = '#6b7385'; c.lineWidth = 1; c.font = '9px Inter, system-ui, sans-serif';
      c.beginPath();
      for (var v = start; v <= end; v += minor) {
        var p = Math.round(origin + v * z) + 0.5, isMajor = Math.abs(v / major - Math.round(v / major)) < 1e-6;
        var isHalf = !isMajor && Math.abs(v / (major / 2) - Math.round(v / (major / 2))) < 1e-6;
        var tl = isMajor ? RS : isHalf ? RS * 0.45 : RS * 0.25;
        if (horiz) { c.moveTo(p, RS); c.lineTo(p, RS - tl); } else { c.moveTo(RS, p); c.lineTo(RS - tl, p); }
        if (isMajor) {
          var label = String(Math.round(v));
          if (horiz) c.fillText(label, p + 3, 9);
          else { c.save(); c.translate(9, p - 3); c.rotate(-Math.PI / 2); c.fillText(label, 0, 0); c.restore(); }
        }
      }
      c.stroke();
      c.strokeStyle = '#d5d9e1'; c.beginPath();
      if (horiz) { c.moveTo(0, RS - 0.5); c.lineTo(len, RS - 0.5); } else { c.moveTo(RS - 0.5, 0); c.lineTo(RS - 0.5, len); }
      c.stroke();
      c.fillStyle = '#00b4d8';
      (horiz ? state.guides.v : state.guides.h).forEach(function (g) {
        var p2 = origin + g * z; c.beginPath();
        if (horiz) { c.moveTo(p2 - 5, RS - 7); c.lineTo(p2 + 5, RS - 7); c.lineTo(p2, RS); }
        else { c.moveTo(RS - 7, p2 - 5); c.lineTo(RS - 7, p2 + 5); c.lineTo(RS, p2); }
        c.fill();
      });
    });
  }
  PB.drawRulers = drawRulers;
  PB.on('zoom', function () { drawRulers(); });
  PB.on('size', function () { drawRulers(); });
  PB.on('load', function () { setTimeout(drawRulers, 50); });
  PB.on('select', function () { drawRulers(); });
  PB.on('geometry', PB.debounce(drawRulers, 30));
  scroller.addEventListener('scroll', function () { drawRulers(); });

  var hud = $('#hud');
  function guideHud(e, axis, v) {
    var st = $('#stage').getBoundingClientRect();
    hud.textContent = (axis === 'v' ? 'x ' : 'y ') + Math.round(v); hud.hidden = false;
    hud.style.left = (e.clientX - st.left + 14) + 'px'; hud.style.top = (e.clientY - st.top + 14) + 'px';
  }
  function startGuideDrag(axis, idx, e) {
    e.preventDefault();
    var list = state.guides[axis];
    if (idx < 0) { list.push(-1e6); idx = list.length - 1; }
    function pos(ev) {
      var cr = canvas.lowerCanvasEl.getBoundingClientRect();
      return axis === 'h' ? (ev.clientY - cr.top) / state.zoom : (ev.clientX - cr.left) / state.zoom;
    }
    function move(ev) {
      var v = Math.round(pos(ev)), max = axis === 'h' ? PB.H() : PB.W();
      // Snap guides to the page center and edges.
      [0, max / 2, max].forEach(function (s) { if (Math.abs(v - s) * state.zoom < 6) v = Math.round(s); });
      list[idx] = v; guideHud(ev, axis, v);
      canvas.requestRenderAll(); drawRulers();
    }
    function up(ev) {
      document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
      var v = pos(ev), max = axis === 'h' ? PB.H() : PB.W();
      if (v < 0 || v > max) list.splice(idx, 1);
      hud.hidden = true; canvas.requestRenderAll(); drawRulers(); PB.scheduleSave();
    }
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    move(e);
  }
  $('#rulerH').addEventListener('mousedown', function (e) { startGuideDrag('h', -1, e); });
  $('#rulerV').addEventListener('mousedown', function (e) { startGuideDrag('v', -1, e); });
  $('#rulerCorner').addEventListener('dblclick', function () { state.guides = { v: [], h: [] }; canvas.requestRenderAll(); drawRulers(); PB.scheduleSave(); });
  function guideNear(e) {
    if (!state.showRulers || PB.cropping || PB.drawing || state.readOnly) return null;
    var cr = canvas.lowerCanvasEl.getBoundingClientRect(), x = (e.clientX - cr.left) / state.zoom, y = (e.clientY - cr.top) / state.zoom, tol = 4 / state.zoom;
    for (var i = 0; i < state.guides.v.length; i++) if (Math.abs(state.guides.v[i] - x) < tol) return { axis: 'v', i: i };
    for (var j = 0; j < state.guides.h.length; j++) if (Math.abs(state.guides.h[j] - y) < tol) return { axis: 'h', i: j };
    return null;
  }
  canvas.wrapperEl.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    var g = guideNear(e); if (!g) return;
    var target = canvas.findTarget(e);
    if (target && target.selectable !== false && !target.locked) return;
    e.stopPropagation();
    startGuideDrag(g.axis, g.i, e);
  }, true);
  canvas.wrapperEl.addEventListener('mousemove', function (e) {
    if (e.buttons) return;
    var g = guideNear(e); if (g) canvas.upperCanvasEl.style.cursor = g.axis === 'v' ? 'col-resize' : 'row-resize';
  });

  // Guides dialog
  var GUIDE_PRESETS = [
    { name: 'Center', cols: 2, rows: 2, gap: 0, margin: 0 }, { name: '2 columns', cols: 2, rows: 0, gap: 40, margin: 60 },
    { name: '3 columns', cols: 3, rows: 0, gap: 40, margin: 60 }, { name: 'Thirds', cols: 3, rows: 3, gap: 0, margin: 0 },
    { name: '4 x 4 grid', cols: 4, rows: 4, gap: 0, margin: 0 }, { name: '12 columns', cols: 12, rows: 0, gap: 20, margin: 60 }
  ];
  function computeGuides(n, total, gap, margin) {
    var out = [];
    if (margin > 0) out.push(margin, total - margin);
    if (n > 1) {
      var inner = total - 2 * margin, cell = (inner - gap * (n - 1)) / n;
      for (var i = 1; i < n; i++) { var x = margin + i * cell + (i - 1) * gap; out.push(x); if (gap > 0) out.push(x + gap); }
    }
    return out.map(Math.round).filter(function (v, i, a) { return v > 0 && v < total && a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
  }
  function openGuides() {
    var box = $('#guidePresets'); box.innerHTML = '';
    GUIDE_PRESETS.forEach(function (p) {
      var vs = computeGuides(p.cols, 100, p.gap / 10, p.margin / 10), hs = computeGuides(p.rows, 100, p.gap / 10, p.margin / 10);
      var svg = '<svg viewBox="0 0 100 100" class="guide-prev"><rect x="1" y="1" width="98" height="98" rx="4"/>' +
        vs.map(function (v) { return '<line x1="' + v + '" y1="0" x2="' + v + '" y2="100"/>'; }).join('') +
        hs.map(function (v) { return '<line x1="0" y1="' + v + '" x2="100" y2="' + v + '"/>'; }).join('') + '</svg>';
      var b = h('button', { class: 'tile' }, svg + '<span>' + p.name + '</span>');
      b.addEventListener('click', function () {
        $('#guideCols').value = p.cols; $('#guideRows').value = p.rows;
        $('#guideGap').value = Math.round(p.gap * PB.base()); $('#guideMargin').value = Math.round(p.margin * PB.base());
        $$('.tile', box).forEach(function (t) { t.classList.toggle('on', t === b); });
      });
      box.appendChild(b);
    });
    $('#dlgGuides').showModal();
  }
  $('#guidesApply').addEventListener('click', function () {
    var cols = Math.max(0, +$('#guideCols').value || 0), rows = Math.max(0, +$('#guideRows').value || 0);
    var gap = Math.max(0, +$('#guideGap').value || 0), margin = Math.max(0, +$('#guideMargin').value || 0);
    state.guides = { v: computeGuides(cols, PB.W(), gap, margin), h: computeGuides(rows, PB.H(), gap, margin) };
    $('#dlgGuides').close();
    canvas.requestRenderAll(); drawRulers(); PB.scheduleSave();
    PB.toast(state.guides.v.length + state.guides.h.length + ' guides added. Elements snap to them while you drag.');
  });

  /* ---------- Resize ---------- */
  var resizeUnit = 'px';
  PB.openResize = function () {
    resizeUnit = 'px'; $('#resizeUnit').value = 'px';
    $('#resizeW').value = state.width; $('#resizeH').value = state.height; $('#resizeSearch').value = '';
    renderResizeTypes();
    $('#dlgResize').showModal();
  };
  PB.typeThumb = function (w, hh) {
    var s = 34 / Math.max(w, hh);
    return '<span class="ti-thumb"><span style="width:' + Math.max(6, Math.round(w * s)) + 'px;height:' + Math.max(6, Math.round(hh * s)) + 'px"></span></span>';
  };
  function renderResizeTypes() {
    var q = ($('#resizeSearch').value || '').toLowerCase().trim(), box = $('#resizeTypes'); box.innerHTML = '';
    var w = Math.round(PB.toPx(+$('#resizeW').value, resizeUnit)), hh = Math.round(PB.toPx(+$('#resizeH').value, resizeUnit));
    (window.PIX_TYPES || []).forEach(function (t) {
      if (q && (t.name + ' ' + t.group).toLowerCase().indexOf(q) === -1) return;
      var b = h('button', { class: 'type-item' + (t.w === w && t.h === hh ? ' on' : '') }, PB.typeThumb(t.w, t.h) + '<span class="ti-text"><span class="ti-name"></span><span class="ti-size">' + t.w + ' x ' + t.h + ' px</span></span>');
      b.querySelector('.ti-name').textContent = t.name;
      b.addEventListener('click', function () {
        $('#resizeW').value = PB.fromPx(t.w, resizeUnit); $('#resizeH').value = PB.fromPx(t.h, resizeUnit);
        $$('.type-item', box).forEach(function (x) { x.classList.toggle('on', x === b); });
      });
      box.appendChild(b);
    });
  }
  $('#resizeSearch').addEventListener('input', renderResizeTypes);
  $('#resizeUnit').addEventListener('change', function () {
    var w = PB.toPx(+$('#resizeW').value, resizeUnit), hh = PB.toPx(+$('#resizeH').value, resizeUnit);
    resizeUnit = this.value; $('#resizeW').value = PB.fromPx(w, resizeUnit); $('#resizeH').value = PB.fromPx(hh, resizeUnit);
  });
  function resizedPages(w, hh, scale) {
    state.pages[state.current] = PB.snapshot();
    return state.pages.map(function (p) { return scale ? JSON.stringify(PB.scalePageJSON(p, state.width, state.height, w, hh)) : p; });
  }
  function readResize() {
    var w = Math.round(PB.toPx(+$('#resizeW').value, resizeUnit)), hh = Math.round(PB.toPx(+$('#resizeH').value, resizeUnit));
    if (!(w >= 16 && hh >= 16 && w <= 8000 && hh <= 8000)) { PB.toast('Pick a size between 16 and 8000 px.'); return null; }
    return { w: w, h: hh };
  }
  $('#resizeApply').addEventListener('click', function () {
    var s = readResize(); if (!s) return;
    var pages = resizedPages(s.w, s.h, $('#resizeScale').checked);
    var d = { id: state.id, name: state.name, width: s.w, height: s.h, pages: pages, pageMeta: state.pageMeta, guides: { v: [], h: [] }, current: state.current };
    $('#dlgResize').close();
    PB.loadDesign(d).then(function () { PB.saveNow(); PB.toast('Resized to ' + s.w + ' x ' + s.h + ' px.'); });
  });
  $('#resizeCopy').addEventListener('click', function () {
    var s = readResize(); if (!s) return;
    var d = { id: STORE.uid(), name: state.name + ' (' + s.w + ' x ' + s.h + ')', width: s.w, height: s.h, pages: resizedPages(s.w, s.h, $('#resizeScale').checked),
      pageMeta: JSON.parse(JSON.stringify(state.pageMeta)), current: 0, updated: Date.now() };
    $('#dlgResize').close();
    PB.saveNow().then(function () { return STORE.put(d); }).then(function () { PB.openDesign(d.id); PB.toast('Resized copy created. The original is unchanged.'); });
  });

  /* ---------- Find and replace ---------- */
  var findState = { list: [], pos: -1 };
  PB.openFind = function () {
    var d = $('#dlgFind');
    var a = PB.active();
    if (a && isText(a) && a.isEditing && a.selectionStart !== a.selectionEnd) $('#findText').value = a.text.slice(a.selectionStart, a.selectionEnd);
    $('#findInfo').textContent = '';
    findState = { list: [], pos: -1 };
    if (!d.open) d.show();
    setTimeout(function () { $('#findText').focus(); $('#findText').select(); }, 20);
  };
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function collect() {
    var q = $('#findText').value, cs = $('#findCase').checked, out = [];
    if (!q) return out;
    state.pages[state.current] = PB.snapshot();
    var re = new RegExp(escRe(q), cs ? 'g' : 'gi');
    state.pages.forEach(function (p, pi) {
      var j = JSON.parse(p);
      (function walk(list, path) {
        (list || []).forEach(function (o, oi) {
          if (o.objects && o.type === 'group') walk(o.objects, path.concat(oi));
          else if (typeof o.text === 'string') {
            var m; re.lastIndex = 0;
            while ((m = re.exec(o.text))) { out.push({ page: pi, path: path.concat(oi), start: m.index, end: m.index + m[0].length, text: o.text }); if (!m[0].length) break; }
          }
        });
      })(j.objects, []);
    });
    return out;
  }
  function objAt(path) {
    var o = canvas.getObjects()[path[0]];
    for (var i = 1; o && i < path.length; i++) o = o._objects && o._objects[path[i]];
    return { top: canvas.getObjects()[path[0]], obj: o };
  }
  function showMatch(m) {
    function sel() {
      var r = objAt(m.path); if (!r.top) return;
      canvas.setActiveObject(r.top); canvas.requestRenderAll();
      var ctxText = m.text.slice(Math.max(0, m.start - 24), m.start) + '[' + m.text.slice(m.start, m.end) + ']' + m.text.slice(m.end, m.end + 24);
      $('#findInfo').textContent = 'Match ' + (findState.pos + 1) + ' of ' + findState.list.length + ' on page ' + (m.page + 1) + ': ' + ctxText.replace(/\n/g, ' ');
    }
    if (m.page !== state.current) { PB.gotoPage(m.page); setTimeout(sel, 120); } else sel();
  }
  $('#findNext').addEventListener('click', function () {
    findState.list = collect();
    if (!findState.list.length) { $('#findInfo').textContent = 'No matches.'; return; }
    findState.pos = (findState.pos + 1) % findState.list.length;
    showMatch(findState.list[findState.pos]);
  });
  $('#findText').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#findNext').click(); } });
  $('#findText').addEventListener('input', function () { findState.pos = -1; $('#findInfo').textContent = ''; });
  function replaceIn(o, re, rep) {
    var t = o.text.replace(re, rep);
    if (t === o.text) return 0;
    var n = (o.text.match(re) || []).length;
    if (t.length !== o.text.length) o.styles = {};
    o.text = t;
    if (o.upperOn) o.originalText = t;
    return n;
  }
  $('#replaceOne').addEventListener('click', function () {
    var list = collect();
    if (!list.length) { $('#findInfo').textContent = 'No matches.'; return; }
    var m = list[Math.max(0, Math.min(findState.pos, list.length - 1))], rep = $('#replaceText').value;
    if (m.page !== state.current) { findState.pos = list.indexOf(m) - 1; $('#findNext').click(); return; }
    var r = objAt(m.path), o = r.obj; if (!o) return;
    var t = o.text.slice(0, m.start) + rep + o.text.slice(m.end);
    if (t.length !== o.text.length) o.set('styles', {});
    o.set('text', t); if (o.initDimensions) o.initDimensions();
    if (r.top !== o) { r.top.addWithUpdate && r.top.dirty !== undefined; r.top.dirty = true; }
    canvas.requestRenderAll(); PB.commit();
    findState.list = collect(); findState.pos = Math.min(findState.pos, findState.list.length - 1) - 1;
    $('#findInfo').textContent = 'Replaced. ' + findState.list.length + ' match' + (findState.list.length === 1 ? '' : 'es') + ' left.';
  });
  $('#replaceAll').addEventListener('click', function () {
    var q = $('#findText').value; if (!q) return;
    var re = new RegExp(escRe(q), $('#findCase').checked ? 'g' : 'gi'), rep = $('#replaceText').value.replace(/\$/g, '$$$$'), count = 0;
    state.pages[state.current] = PB.snapshot();
    state.pages = state.pages.map(function (p, pi) {
      if (pi === state.current) return p;
      var j = JSON.parse(p), n = 0;
      (function walk(list) { (list || []).forEach(function (o) { if (o.objects && o.type === 'group') walk(o.objects); else if (typeof o.text === 'string') n += replaceIn(o, re, rep); }); })(j.objects);
      count += n;
      return n ? JSON.stringify(j) : p;
    });
    canvas.getObjects().forEach(function walk(o) {
      if (o._objects && o.type === 'group') { o._objects.forEach(walk); o.dirty = true; return; }
      if (typeof o.text === 'string') {
        var n = (o.text.match(re) || []).length;
        if (n) { var t = o.text.replace(re, rep); if (t.length !== o.text.length) o.set('styles', {}); o.set('text', t); if (o.upperOn) o.originalText = t; o.initDimensions && o.initDimensions(); count += n; }
      }
    });
    canvas.requestRenderAll(); PB.commit(); PB.regenerateAllThumbs();
    findState = { list: [], pos: -1 };
    $('#findInfo').textContent = count ? 'Replaced ' + count + ' match' + (count === 1 ? '' : 'es') + '.' : 'No matches.';
  });

  /* ---------- Share links (the design travels inside the link) ---------- */
  function b64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64url(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  PB.encodeDesign = function (d) {
    var json = JSON.stringify({ n: d.name, w: d.width, h: d.height, p: d.pages, m: d.pageMeta, v: 2 });
    if (window.CompressionStream) {
      var stream = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return new Response(stream).arrayBuffer().then(function (b) { return 'z' + b64url(new Uint8Array(b)); });
    }
    return Promise.resolve('u' + b64url(new TextEncoder().encode(json)));
  };
  PB.decodeDesign = function (s) {
    var kind = s.charAt(0), bytes = unb64url(s.slice(1));
    var p = kind === 'z' ? new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
      : Promise.resolve(new TextDecoder().decode(bytes));
    return p.then(function (txt) {
      var o = JSON.parse(txt);
      return { name: o.n, width: o.w, height: o.h, pages: o.p, pageMeta: o.m || [] };
    });
  };
  PB.openShare = function () {
    var d = $('#dlgShare'), link = $('#shareLink');
    link.value = 'Creating link...'; $('#shareNote').textContent = '';
    d.showModal();
    PB.encodeDesign(PB.designData()).then(function (code) {
      var url = location.href.split('#')[0] + '#/view/' + code;
      link.value = url;
      var kb = Math.round(url.length / 1024);
      $('#shareNote').textContent = url.length > 60000
        ? 'This link is long (' + kb + ' KB) because the design contains uploaded images. Very long links may not open in every app. For those, send the project file instead.'
        : 'Anyone with this link can view the design as a presentation and make their own editable copy.';
    }).catch(function () { link.value = ''; $('#shareNote').textContent = 'Could not create a link in this browser. Use the project file instead.'; });
  };
  $('#shareCopy').addEventListener('click', function () {
    var v = $('#shareLink').value; if (!/^http/.test(v)) return;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { PB.toast('Link copied.'); })
      .catch(function () { $('#shareLink').select(); document.execCommand('copy'); PB.toast('Link copied.'); });
  });
  $('#shareLink').addEventListener('focus', function () { this.select(); });
  $('#shareDownload').addEventListener('click', function () { $('#dlgShare').close(); PB.openDownload(); });
  $('#sharePresent').addEventListener('click', function () { $('#dlgShare').close(); PB.present(0); });
  $('#shareProject').addEventListener('click', function () { $('#dlgShare').close(); PB.saveProjectFile(); });

  /* ---------- Open a project file ---------- */
  PB.importProjectFile = function (file) {
    return file.text().then(function (txt) {
      var d = JSON.parse(txt);
      if (!d || !Array.isArray(d.pages) || !d.pages.length || !d.width || !d.height) throw new Error('not a project');
      var nd = { id: STORE.uid(), name: d.name || file.name.replace(/(\.pixboard)?\.json$/i, ''), width: d.width, height: d.height,
        pages: d.pages.map(function (p) { return typeof p === 'string' ? p : JSON.stringify(p); }), pageMeta: d.pageMeta || [],
        guides: d.guides || { v: [], h: [] }, current: 0, updated: Date.now() };
      return STORE.put(nd).then(function () { PB.openDesign(nd.id); PB.toast('Opened ' + nd.name + '.'); });
    }).catch(function () { PB.toast('That file is not a Pixboard project.'); });
  };
  $('#openFile').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = '';
    if (f) PB.importProjectFile(f);
  });

  /* ---------- Copies and trash ---------- */
  PB.makeCopy = function () {
    var d = PB.designData();
    d.id = STORE.uid(); d.name = 'Copy of ' + state.name; d.thumb = state.thumbs[0] || null; d.updated = Date.now(); d.starred = false;
    return PB.saveNow().then(function () { return STORE.put(d); }).then(function () { PB.openDesign(d.id); PB.toast('Copy created.'); });
  };
  PB.trashCurrent = function () {
    var id = state.id, name = state.name;
    PB.confirm('Move "' + name + '" to the trash? You can restore it from the home page.', 'Move to trash', true).then(function (ok) {
      if (!ok) return;
      PB.saveNow().then(function () { return STORE.patch(id, { trashed: Date.now() }); }).then(function () {
        state.id = null;
        if (PB.goHome) PB.goHome(); else location.hash = '#/';
        PB.toast('Moved to trash.');
      });
    });
  };

  /* ---------- Background remover ---------- */
  var TRANSFORMERS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
  var bgPipe = null;
  function loadBgPipe() {
    if (bgPipe) return bgPipe;
    PB.toast('Loading the background remover. The first time takes a minute.', 60000);
    bgPipe = import(TRANSFORMERS).then(function (T) {
      T.env.allowLocalModels = false;
      var last = 0;
      var opts = { dtype: 'fp32', progress_callback: function (p) {
        if (p && p.status === 'progress' && p.total > 2e6 && Date.now() - last > 400) { last = Date.now(); PB.toast('Downloading the background remover... ' + Math.round(p.progress || 0) + '%', 20000); }
      } };
      function make(device) { return T.pipeline('background-removal', 'Xenova/modnet', Object.assign({ device: device }, opts)); }
      var p = navigator.gpu ? make('webgpu').catch(function () { return make('wasm'); }) : make('wasm');
      return p.then(function (pipe) { return pipe; });
    });
    bgPipe.catch(function () { bgPipe = null; });
    return bgPipe;
  }
  function borderInfo(data, w, hh) {
    var d = data.data, pts = [], step = Math.max(1, Math.floor((w + hh) / 400));
    function at(x, y) { var o = (y * w + x) * 4; pts.push([d[o], d[o + 1], d[o + 2], d[o + 3]]); }
    for (var x = 0; x < w; x += step) { at(x, 0); at(x, hh - 1); }
    for (var y = 0; y < hh; y += step) { at(0, y); at(w - 1, y); }
    var transparent = pts.filter(function (p) { return p[3] < 30; }).length / pts.length;
    var opaque = pts.filter(function (p) { return p[3] >= 30; });
    if (!opaque.length) return { transparent: transparent };
    var r = 0, g = 0, b = 0;
    opaque.forEach(function (p) { r += p[0]; g += p[1]; b += p[2]; });
    r /= opaque.length; g /= opaque.length; b /= opaque.length;
    var close = opaque.filter(function (p) { return Math.abs(p[0] - r) + Math.abs(p[1] - g) + Math.abs(p[2] - b) < 60; }).length / opaque.length;
    return { transparent: transparent, color: [r, g, b], uniform: close };
  }
  function floodRemove(img, w, hh, bg) {
    var d = img.data, n = w * hh, mark = new Uint8Array(n), stack = [], tol = 42 * 3;
    function dist(i) { var o = i * 4; return Math.abs(d[o] - bg[0]) + Math.abs(d[o + 1] - bg[1]) + Math.abs(d[o + 2] - bg[2]); }
    function push(i) { if (!mark[i] && dist(i) < tol) { mark[i] = 1; stack.push(i); } }
    for (var x = 0; x < w; x++) { push(x); push((hh - 1) * w + x); }
    for (var y = 0; y < hh; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) {
      var i = stack.pop(), px = i % w;
      if (px > 0) push(i - 1); if (px < w - 1) push(i + 1);
      if (i >= w) push(i - w); if (i < n - w) push(i + w);
    }
    for (var k = 0; k < n; k++) {
      if (mark[k]) { d[k * 4 + 3] = 0; continue; }
      // Soften the edge: pixels next to the background fade by how close their color is.
      var px2 = k % w, edge = (px2 > 0 && mark[k - 1]) || (px2 < w - 1 && mark[k + 1]) || (k >= w && mark[k - w]) || (k < n - w && mark[k + w]);
      if (edge) { var a = Math.min(1, dist(k) / (tol * 1.6)); d[k * 4 + 3] = Math.round(d[k * 4 + 3] * (0.35 + 0.65 * a)); }
    }
    var c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').putImageData(img, 0, 0);
    return c;
  }
  function swapElement(img, url, scale, keepOrig) {
    return new Promise(function (resolve, reject) {
      var el = new Image();
      el.onload = function () {
        var saved = { cropX: img.cropX, cropY: img.cropY, width: img.width, height: img.height, scaleX: img.scaleX, scaleY: img.scaleY };
        var c = img.getCenterPoint();
        img.setElement(el);
        img.set({ cropX: saved.cropX * scale, cropY: saved.cropY * scale, width: saved.width * scale, height: saved.height * scale,
          scaleX: saved.scaleX / scale, scaleY: saved.scaleY / scale });
        if (keepOrig) Object.assign(img, keepOrig);
        if (img.filters && img.filters.length) img.applyFilters();
        img.setPositionByOrigin(c, 'center', 'center'); img.setCoords(); img.dirty = true;
        canvas.requestRenderAll(); PB.commit();
        resolve(img);
      };
      el.onerror = reject;
      el.src = url;
    });
  }
  var removing = false;
  PB.removeBackground = function (img) {
    img = img || PB.active();
    if (!isImage(img) || removing) return;
    if (img.pbEmpty) { PB.toast('Add a photo to this frame first.'); return; }
    if (img.pbOrigSrc) { PB.toast('The background is already removed. Use Restore original in Edit image to undo it.'); return; }
    var el = img.getElement(), nw = el.naturalWidth || el.width, nh = el.naturalHeight || el.height;
    var s = Math.min(1, 2048 / Math.max(nw, nh)), w = Math.max(1, Math.round(nw * s)), hh = Math.max(1, Math.round(nh * s));
    var work = document.createElement('canvas'); work.width = w; work.height = hh;
    var wctx = work.getContext('2d', { willReadFrequently: true }); wctx.drawImage(el, 0, 0, w, hh);
    var data;
    try { data = wctx.getImageData(0, 0, w, hh); } catch (e) { PB.toast('This photo comes from a website that does not allow editing it.'); return; }
    var info = borderInfo(data, w, hh);
    if (info.transparent > 0.9) { PB.toast('This image already has a transparent background.'); return; }
    removing = true; document.body.classList.add('busy');
    var job;
    if (info.color && info.uniform > 0.88 && info.transparent < 0.2) {
      PB.toast('Removing background...', 20000);
      job = Promise.resolve(floodRemove(data, w, hh, info.color));
    } else {
      job = loadBgPipe().then(function (pipe) {
        PB.toast('Removing background...', 60000);
        return pipe(work);
      }).then(function (out) { return (out[0] || out).toCanvas(); });
    }
    job.then(function (result) {
      return swapElement(img, result.toDataURL('image/png'), s, { pbOrigSrc: el.src, pbOrigScale: s });
    }).then(function () {
      PB.toast('Background removed. Restore the original any time from Edit image.');
      if (PB.currentPanel() === 'adjust' && PB.renderAdjust) PB.renderAdjust();
    }).catch(function (err) {
      console.error(err);
      PB.toast('The background remover could not run here. It needs an internet connection the first time.', 6000);
    }).then(function () { removing = false; document.body.classList.remove('busy'); });
  };
  PB.restoreOriginal = function (img) {
    img = img || PB.active();
    if (!isImage(img) || !img.pbOrigSrc) return;
    var src = img.pbOrigSrc, s = img.pbOrigScale || 1;
    swapElement(img, src, 1 / s, { pbOrigSrc: null, pbOrigScale: null }).then(function () {
      PB.toast('Original image restored.');
      if (PB.currentPanel() === 'adjust' && PB.renderAdjust) PB.renderAdjust();
    }).catch(function () { PB.toast('Could not load the original image.'); });
  };
})();
