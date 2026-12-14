/* Pixboard side panels: templates, text, brand kit, uploads, photos, draw, background. */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state, h = PB.h;
  var isText = PB.isText, isImage = PB.isImage;

  /* ---------- Scaling page content to a new size (templates and resize) ---------- */
  PB.scalePageJSON = function (json, fromW, fromH, toW, toH) {
    var j = typeof json === 'string' ? JSON.parse(json) : JSON.parse(JSON.stringify(json));
    if (fromW === toW && fromH === toH) return j;
    var s = Math.min(toW / fromW, toH / fromH), sc = Math.max(toW / fromW, toH / fromH);
    var ox = (toW - fromW * s) / 2, oy = (toH - fromH * s) / 2, cx = (toW - fromW * sc) / 2, cy = (toH - fromH * sc) / 2;
    if (j.background && j.background.colorStops) {
      var spec = { stops: j.background.colorStops.slice().sort(function (a, b) { return a.offset - b.offset; }).map(function (x) { return x.color; }) };
      var c = j.background.coords || {};
      spec.dir = j.background.type === 'radial' ? 'r' : (c.x1 === c.x2) ? 'v' : (c.y1 === c.y2) ? 'h' : 'd';
      j.background = PB.makeGradient(spec, toW, toH).toObject();
    }
    (j.objects || []).forEach(function (o) {
      var w = (o.width || 0) * Math.abs(o.scaleX || 1), hh = (o.height || 0) * Math.abs(o.scaleY || 1);
      if (o.type === 'circle') { w = hh = (o.radius || 0) * 2 * Math.abs(o.scaleX || 1); }
      var covers = !o.angle && w >= fromW * 0.95 && hh >= fromH * 0.95;
      var k = covers ? sc : s, dx = covers ? cx : ox, dy = covers ? cy : oy;
      if (covers && o.type === 'image') {
        // Full-page photos: refit to cover the new page exactly.
        o.left = 0; o.top = 0; o.pbFit = 'cover'; o.pbBoxW = toW; o.pbBoxH = toH;
        o.width = (o.width || toW); o.height = (o.height || toH); o.cropX = 0; o.cropY = 0;
        o.scaleX = toW / o.width; o.scaleY = toH / o.height;
        return;
      }
      if (covers && o.type === 'rect' && !o.angle) {
        o.left = (o.left || 0) * toW / fromW; o.top = (o.top || 0) * toH / fromH;
        o.scaleX = (o.scaleX || 1) * toW / fromW; o.scaleY = (o.scaleY || 1) * toH / fromH;
        if (o.fill && o.fill.colorStops && o.fill.coords) { /* gradient in object units scales with the object */ }
        return;
      }
      o.left = (o.left || 0) * k + dx; o.top = (o.top || 0) * k + dy;
      if (o.type === 'textbox' && (o.scaleX || 1) === 1 && (o.scaleY || 1) === 1) {
        o.width *= k; o.fontSize *= k; if (o.padding) o.padding *= k;
        if (o.strokeWidth) o.strokeWidth *= k;
        if (o.shadow) { o.shadow.blur *= k; o.shadow.offsetX *= k; o.shadow.offsetY *= k; }
        if (o.styles) Object.keys(o.styles).forEach(function (l) { Object.keys(o.styles[l]).forEach(function (ch) { if (o.styles[l][ch].fontSize) o.styles[l][ch].fontSize *= k; }); });
      } else {
        o.scaleX = (o.scaleX || 1) * k; o.scaleY = (o.scaleY || 1) * k;
        if (o.pbBoxW) { o.pbBoxW *= k; o.pbBoxH *= k; }
        if (o.type === 'image' && o.pbRadius) o.pbRadius *= k;
      }
    });
    return j;
  };

  /* ---------- Text ---------- */
  var TEXT_PRESETS = {
    heading: { text: 'Add a heading', size: 96, weight: 'bold' },
    subheading: { text: 'Add a subheading', size: 56, weight: '600' },
    body: { text: 'Add a little bit of body text', size: 32, weight: 'normal' }
  };
  PB.addTextPreset = function (kind, fontOverride) {
    var p = TEXT_PRESETS[kind], b = PB.base();
    var font = fontOverride || (PB.brand && PB.brand.fonts[kind]) || 'Inter';
    PB.loadFont(font).then(function () {
      var t = PB.makeText(p.text, { fontFamily: font, fontSize: p.size * b, fontWeight: p.weight });
      PB.fitTextWidth(t, 0.85);
      PB.addObject(t);
    });
  };
  $$('[data-text]').forEach(function (b) { b.addEventListener('click', function () { PB.addTextPreset(b.getAttribute('data-text')); }); });
  $('#addTextBox').addEventListener('click', function () {
    var b = PB.base(), font = (PB.brand && PB.brand.fonts.body) || 'Inter';
    PB.loadFont(font).then(function () {
      var t = PB.makeText('Your text here', { fontFamily: font, fontSize: 40 * b });
      PB.fitTextWidth(t, 0.8); PB.addObject(t);
      t.enterEditing(); t.selectAll(); canvas.requestRenderAll();
    });
  });
  PB.addCombo = function (c) {
    var b = PB.base();
    Promise.all([PB.loadFont(c.a[0]), PB.loadFont(c.b[0])]).then(function () {
      var a = PB.makeText(c.a[2], { fontFamily: c.a[0], fontWeight: c.a[1], fontSize: 110 * b, textAlign: 'center' });
      PB.fitTextWidth(a, 0.85);
      var s = PB.makeText(c.b[2], { fontFamily: c.b[0], fontWeight: c.b[1], fontSize: 40 * b, textAlign: 'center' });
      PB.fitTextWidth(s, 0.85);
      var cx = PB.W() / 2, topY = PB.H() / 2 - (a.height + s.height + 16 * b) / 2;
      a.set({ left: cx - a.width / 2, top: topY });
      s.set({ left: cx - s.width / 2, top: topY + a.height + 16 * b });
      a.setCoords(); s.setCoords();
      var g = new fabric.Group([a, s], { name: 'Text group' });
      canvas.add(g); canvas.setActiveObject(g);
      canvas.requestRenderAll(); PB.commit();
    });
  };
  function renderCombos() {
    var cg = $('#comboGrid'), q = ($('#textSearch').value || '').toLowerCase().trim();
    cg.innerHTML = '';
    var shown = 0;
    // Styled combinations first: layered, colourful text drawn as a picture of the real result.
    if (window.PB_COMBOS) PB_COMBOS.list.forEach(function (c) {
      if (!PB_COMBOS.matches(c, q)) return;
      shown++;
      var b = h('button', { class: 'combo-card styled', title: c.name });
      var cap = h('span', { class: 'combo-wait', text: c.name });
      b.appendChild(cap);
      PB_COMBOS.thumbnail(c).then(function (src) {
        var img = new Image(); img.alt = c.name; img.src = src; img.draggable = false;
        cap.replaceWith(img);
      }).catch(function () {});
      b.addEventListener('click', function () { PB_COMBOS.add(c); });
      cg.appendChild(b);
    });
    var pairs = PB_FONTS.pairs.filter(function (c) { return !q || (c.a[0] + ' ' + c.b[0] + ' ' + c.name + ' ' + c.a[2] + ' ' + c.b[2]).toLowerCase().indexOf(q) > -1; });
    if (pairs.length) cg.appendChild(h('h4', { class: 'combo-sub', text: 'Simple font pairings' }));
    pairs.forEach(function (c) {
      shown++;
      var b = h('button', { class: 'combo-card', title: c.a[0] + ' and ' + c.b[0] });
      var w1 = c.a[1] === 'normal' ? '400' : c.a[1] === 'bold' ? '700' : c.a[1];
      b.innerHTML = '<div class="c1"></div><div class="c2"></div>';
      b.children[0].textContent = c.a[2]; b.children[0].style.font = w1 + ' 21px "' + c.a[0] + '"';
      b.children[1].textContent = c.b[2]; b.children[1].style.font = '11px "' + c.b[0] + '"';
      b.addEventListener('click', function () { PB.addCombo(c); });
      cg.appendChild(b);
    });
    if (q) {
      var fonts = PB_FONTS.list.filter(function (f) { return f[0].toLowerCase().indexOf(q) > -1; }).slice(0, 12);
      if (fonts.length) cg.appendChild(h('h4', { class: 'combo-sub', text: 'Fonts' }));
      fonts.forEach(function (f) {
        shown++;
        var b = h('button', { class: 'combo-card font-only' });
        b.textContent = f[0]; b.style.fontFamily = '"' + f[0] + '"';
        b.addEventListener('click', function () { PB.addTextPreset('subheading', f[0]); });
        cg.appendChild(b);
      });
      if (!shown) cg.appendChild(h('p', { class: 'muted small combo-sub', text: 'No combinations or fonts match "' + q + '".' }));
    }
  }
  $('#textSearch').addEventListener('input', renderCombos);
  function loadComboFonts() {
    var fams = {};
    PB_FONTS.pairs.forEach(function (c) { fams[c.a[0]] = 1; fams[c.b[0]] = 1; });
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + Object.keys(fams).map(function (f) { return 'family=' + f.replace(/ /g, '+'); }).join('&') + '&display=swap';
    document.head.appendChild(l);
    PB_FONTS.loadPreviews();
  }
  PB.on('panel', function (n) { if (n === 'text') { if (!$('#comboGrid').children.length) { loadComboFonts(); renderCombos(); } renderBrandText(); } });

  // Page numbers: one per page, kept in sync with page order.
  $('#addPageNumbers').addEventListener('click', function () {
    var b = PB.base();
    state.pages[state.current] = PB.snapshot();
    state.pages = state.pages.map(function (p, i) {
      var j = JSON.parse(p);
      if ((j.objects || []).some(function (o) { return o.pbType === 'pagenum'; })) return p;
      j.objects.push({ type: 'textbox', text: String(i + 1), left: PB.W() - 140 * b, top: PB.H() - 90 * b, width: 100 * b, fontFamily: 'Inter', fontSize: 30 * b,
        fill: '#4b5263', textAlign: 'right', pbType: 'pagenum', name: 'Page number', styles: {} });
      return JSON.stringify(j);
    });
    PB.loadJSON(state.pages[state.current], function () { PB.commit(); PB.regenerateAllThumbs(); PB.toast('Page numbers added to every page.'); });
  });
  PB.syncPageNumbers = function () {
    var changed = false;
    state.pages = state.pages.map(function (p, i) {
      if (p.indexOf('pagenum') === -1) return p;
      var j = JSON.parse(p), dirty = false;
      (j.objects || []).forEach(function (o) { if (o.pbType === 'pagenum' && o.text !== String(i + 1)) { o.text = String(i + 1); dirty = true; } });
      if (dirty) { changed = true; return JSON.stringify(j); }
      return p;
    });
    canvas.getObjects().forEach(function (o) { if (o.pbType === 'pagenum' && o.text !== String(state.current + 1)) { o.set('text', String(state.current + 1)); canvas.requestRenderAll(); } });
    return changed;
  };
  PB.on('page', function () { PB.syncPageNumbers(); });

  $('#addStickyNote').addEventListener('click', function () {
    var b = PB.base();
    PB.loadFont('Patrick Hand').then(function () {
      var t = PB.makeText('Write a note', { fontFamily: 'Patrick Hand', fontSize: 40 * b, width: 300 * b, textAlign: 'left', fill: '#3a3200',
        pbNote: '#ffe98a', padding: 28 * b, name: 'Sticky note' });
      PB.addObject(t);
    });
  });

  /* ---------- Templates ---------- */
  var tplCat = 'all', tplThumbs = {}, tplObserver = null;
  function aspectGroup(w, h) { var r = w / h; return r > 1.25 ? 'land' : r < 0.8 ? 'port' : 'square'; }
  function templateMatches(t, q) {
    if (!q) return true;
    var text = t.name + ' ' + t.tags + ' ' + t.typeName;
    if (window.PIX_TPL_MATCH) return window.PIX_TPL_MATCH(text, q);
    return q.toLowerCase().split(/\s+/).every(function (w) { return text.toLowerCase().indexOf(w) > -1; });
  }
  PB.renderTemplateThumb = function (t, img) {
    if (t.thumb) tplThumbs[t.id] = t.thumb;
    if (tplThumbs[t.id]) { img.src = tplThumbs[t.id]; img.classList.add('ready'); return; }
    // Photo templates ask for small photos while a thumbnail is drawn.
    var json; window.PIX_THUMB = true;
    try { json = t.build(t.w, t.h); } finally { window.PIX_THUMB = false; }
    PB.loadFontsFor([json]).then(function () {
      return PB.withStatic(json, t.w, t.h, function (sc) {
        PB.refreshTextMetrics(sc); sc.renderAll();
        try { return sc.toDataURL({ format: 'jpeg', quality: 0.8, multiplier: 320 / Math.max(t.w, t.h) }); } catch (e) { return null; }
      });
    }).then(function (d) { if (d) { tplThumbs[t.id] = d; img.src = d; img.classList.add('ready'); } });
  };
  function observeThumb(t, img) {
    if (!tplObserver) {
      tplObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          tplObserver.unobserve(en.target);
          var tt = en.target._tpl; if (tt) PB.renderTemplateThumb(tt, en.target);
        });
      }, { rootMargin: '300px' });
    }
    img._tpl = t; tplObserver.observe(img);
  }
  PB.observeThumb = observeThumb;
  PB.templateCard = function (t, onClick) {
    var card = h('button', { class: 'template-card', title: t.name + ' (' + t.typeName + ')' });
    card.innerHTML = '<span class="tc-img" style="aspect-ratio:' + t.w + '/' + t.h + '"><img alt=""></span><span class="tc-name"></span>';
    card.querySelector('.tc-name').textContent = t.name;
    observeThumb(t, card.querySelector('img'));
    card.addEventListener('click', function () { onClick(t); });
    if (t.mine) {
      card.appendChild(h('span', { class: 'tc-mine', text: 'Yours' }));
      var del = h('span', { class: 'tc-del', role: 'button', tabindex: '0', title: 'Delete this template', 'aria-label': 'Delete template ' + t.name }, PB.icon('trash-2'));
      function kill(e) { e.preventDefault(); e.stopPropagation(); PB.deleteUserTemplate(t); }
      del.addEventListener('click', kill);
      del.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') kill(e); });
      card.appendChild(del);
    }
    return card;
  };
  /* The large generated library (js/templates-library.js) loads after start-up, so the first paint stays fast. */
  var libPromise = null;
  PB.loadTemplateLibrary = function () {
    if (libPromise) return libPromise;
    libPromise = new Promise(function (resolve) {
      if (window.PIX_TEMPLATE_LIBRARY) return resolve();
      var sc = document.createElement('script');
      sc.src = 'js/templates-library.js'; sc.async = true;
      sc.onload = function () { resolve(); };
      sc.onerror = function () { libPromise = null; resolve(); };
      document.head.appendChild(sc);
    }).then(function () {
      var lib = window.PIX_TEMPLATE_LIBRARY;
      if (!lib || lib.merged) return;
      lib.merged = true;
      var all = window.PIX_TEMPLATES, cats = window.PIX_TEMPLATE_CATS, have = {};
      Array.prototype.push.apply(all, lib.list);
      cats.forEach(function (c) { have[c.id] = true; });
      lib.cats.forEach(function (c) { if (!have[c.id]) { cats.push(c); have[c.id] = true; } });
      window.PIX_TEMPLATE_THEMES = lib.themes;
      PB.emit('templates');
    });
    return libPromise;
  };
  (window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); })(function () { PB.loadTemplateLibrary(); }, { timeout: 2500 });

  // Show templates in pages of 40, adding more as the list scrolls into view.
  PB.renderInChunks = function (grid, items, makeCard, opts) {
    opts = opts || {};
    var i = 0, size = opts.size || 40, cols = null, hts = [], extra = opts.extra || 0.15;
    if (grid._chunkObs) { grid._chunkObs.disconnect(); grid._chunkObs = null; }
    // Masonry fills the shortest column next, so the first row holds the first results in order.
    if (opts.masonry) {
      cols = [];
      for (var n = opts.masonry === true ? 2 : opts.masonry, k = 0; k < n; k++) { cols.push(h('div', { class: 'tcol' })); hts.push(0); grid.appendChild(cols[k]); }
    }
    var sentinel = h('div', { class: 'tpl-more', 'aria-hidden': 'true' });
    function more() {
      var end = Math.min(items.length, i + size);
      for (; i < end; i++) {
        var t = items[i], card = makeCard(t);
        if (cols) { var c = 0; for (var m = 1; m < hts.length; m++) if (hts[m] < hts[c]) c = m; cols[c].appendChild(card); hts[c] += t.h / t.w + extra; }
        else grid.insertBefore(card, sentinel.parentNode === grid ? sentinel : null);
      }
      if (i >= items.length) { obs.disconnect(); if (sentinel.parentNode) sentinel.parentNode.removeChild(sentinel); }
    }
    var obs = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) more(); }, { rootMargin: '600px' });
    grid._chunkObs = obs;
    if (!cols) grid.appendChild(sentinel);
    more();
    if (i < items.length) { if (cols) grid.appendChild(sentinel); obs.observe(sentinel); }
  };

  // Filters shared by the side panel and the home page.
  PB.fillTemplateFilters = function (sizeSel, themeSel) {
    var all = window.PIX_TEMPLATES, used = {};
    all.forEach(function (t) { if (t.typeId) used[t.typeId] = (used[t.typeId] || 0) + 1; });
    var keep = sizeSel.value;
    sizeSel.innerHTML = '<option value="">Any size</option>';
    (window.PIX_TYPES || []).forEach(function (ty) {
      if (!used[ty.id]) return;
      var o = document.createElement('option'); o.value = ty.id; o.textContent = ty.name + ' (' + used[ty.id] + ')'; sizeSel.appendChild(o);
    });
    sizeSel.value = keep && used[keep] ? keep : '';
    if (themeSel) {
      var kt = themeSel.value;
      themeSel.innerHTML = '<option value="">Any theme</option>';
      (window.PIX_TEMPLATE_THEMES || []).forEach(function (th) {
        var o = document.createElement('option'); o.value = th.id; o.textContent = th.name; themeSel.appendChild(o);
      });
      themeSel.value = kt || '';
    }
  };

  function renderTemplates() {
    var cats = $('#tplCats'); cats.innerHTML = '';
    var list = [{ id: 'all', name: 'All' }, { id: 'size', name: 'This size' }].concat(window.PIX_TEMPLATE_CATS);
    list.forEach(function (c) {
      var b = h('button', { class: 'chip' + (c.id === tplCat ? ' on' : ''), text: c.name });
      b.addEventListener('click', function () { tplCat = c.id; renderTemplates(); });
      cats.appendChild(b);
    });
    PB.fillTemplateFilters($('#tplSize'), $('#tplTheme'));
    var size = $('#tplSize').value, theme = $('#tplTheme').value;
    var q = ($('#tplSearch').value || '').toLowerCase().trim();
    var grid = $('#tplGrid'); grid.innerHTML = '';
    var ag = aspectGroup(PB.W(), PB.H());
    var items = window.PIX_TEMPLATES.filter(function (t) {
      if (tplCat === 'size' && !(aspectGroup(t.w, t.h) === ag && Math.abs(t.w / t.h - PB.W() / PB.H()) < 0.12)) return false;
      if (tplCat !== 'all' && tplCat !== 'size' && t.category !== tplCat) return false;
      if (size && t.typeId !== size) return false;
      if (theme && t.theme !== theme) return false;
      return templateMatches(t, q);
    });
    if (tplCat === 'all' && !q && !size) {
      // Show the current size first.
      var near = function (t) { return Math.abs(t.w / t.h - PB.W() / PB.H()) < 0.12 ? 0 : 1; };
      items = items.map(function (t, i) { return [near(t), i, t]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
    }
    if (q && window.PIX_TPL_RANK) items = window.PIX_TPL_RANK(items, q);
    $('#tplHint').textContent = items.length.toLocaleString() + ' template' + (items.length === 1 ? '' : 's') + '. Click one to use it on this page.';
    if (!items.length) { grid.appendChild(h('p', { class: 'muted small', text: 'No templates match. Try another word or clear a filter.' })); return; }
    PB.renderInChunks(grid, items, function (t) { return PB.templateCard(t, PB.applyTemplate); }, { masonry: true });
  }
  PB.renderTemplates = renderTemplates;
  $('#tplSearch').addEventListener('input', PB.debounce(renderTemplates, 200));
  $('#tplSize').addEventListener('change', renderTemplates);
  $('#tplTheme').addEventListener('change', renderTemplates);
  PB.on('panel', function (n) { if (n === 'templates') { PB.loadTemplateLibrary(); if (!$('#tplGrid').children.length) renderTemplates(); } });
  PB.on('load', function () { if (PB.currentPanel() === 'templates') renderTemplates(); });
  PB.on('size', function () { if (PB.currentPanel() === 'templates') renderTemplates(); });
  PB.on('templates', function () { if (PB.currentPanel && PB.currentPanel() === 'templates') renderTemplates(); else $('#tplGrid').innerHTML = ''; });

  PB.pageIsEmpty = function () { return canvas.getObjects().length === 0; };
  PB.applyTemplate = function (t) {
    if (t.mine && t.pages && t.pages.length > 1 && state.pages.length === 1 && PB.pageIsEmpty() && PB.replaceDesignPages) {
      PB.replaceDesignPages(t); return;
    }
    var json = t.build(t.w, t.h);
    var same = t.w === PB.W() && t.h === PB.H();
    var designEmpty = state.pages.length === 1 && PB.pageIsEmpty();
    PB.toast('Applying template...', 1200);
    PB.loadFontsFor([json]).then(function () {
      fabric.util.clearFabricFontCache();
      if (!same && designEmpty) {
        state.width = t.w; state.height = t.h; PB.zoomFit(); PB.emit('size');
      } else if (!same) {
        json = PB.scalePageJSON(json, t.w, t.h, PB.W(), PB.H());
      }
      PB.loadJSON(json, function () {
        PB.refreshTextMetrics();
        PB.commit(); PB.renderPageStrip();
        if (!same && designEmpty) { PB.regenerateAllThumbs(); PB.toast('Design size set to ' + t.w + ' x ' + t.h + ' px.'); }
        else if (!same) PB.toast('Template fitted to your design size.');
      });
    });
  };

  /* ---------- Brand kit ---------- */
  PB.brand = { colors: [], fonts: { heading: '', subheading: '', body: '' }, logos: [] };
  function saveBrand() { window.PB_STORE.setMeta('brand', PB.brand); }
  function renderBrand() {
    var lg = $('#brandLogos'); lg.innerHTML = '';
    PB.brand.logos.forEach(function (src, i) {
      var b = h('div', { class: 'up-item' }, '<button class="up-img" title="Add to page"><img alt=""></button><button class="up-del" title="Remove">' + PB.icon('x') + '</button>');
      b.querySelector('img').src = src;
      b.querySelector('.up-img').addEventListener('click', function () { PB.usePhoto(src, { name: 'Logo' }); });
      b.querySelector('.up-del').addEventListener('click', function () { PB.brand.logos.splice(i, 1); saveBrand(); renderBrand(); });
      lg.appendChild(b);
    });
    if (!PB.brand.logos.length) lg.innerHTML = '<p class="muted small">No logos yet.</p>';
    var cg = $('#brandColors'); cg.innerHTML = '';
    PB.brand.colors.forEach(function (c, i) {
      var b = h('button', { class: 'swatch', title: c + ' (right-click to remove)' });
      b.style.background = c;
      b.addEventListener('click', function () {
        if (PB.active()) { PB.applyFillColor(c); PB.commit(); }
        else { PB.setBackground(c); }
      });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); PB.brand.colors.splice(i, 1); saveBrand(); renderBrand(); });
      cg.appendChild(b);
    });
    $$('[data-bfont]').forEach(function (b) {
      var k = b.getAttribute('data-bfont'), f = PB.brand.fonts[k];
      b.textContent = f || 'Choose font'; b.style.fontFamily = f ? '"' + f + '"' : '';
      if (f) PB.loadFont(f);
    });
  }
  PB.renderBrand = renderBrand;
  $('#brandAddColor').addEventListener('click', function () {
    var inp = document.createElement('input'); inp.type = 'color'; inp.value = '#0f9d8a';
    inp.style.position = 'fixed'; inp.style.opacity = '0'; inp.style.left = '200px'; inp.style.top = '200px';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () { if (PB.brand.colors.indexOf(inp.value) === -1) PB.brand.colors.push(inp.value); saveBrand(); renderBrand(); inp.remove(); });
    inp.addEventListener('blur', function () { setTimeout(function () { inp.remove(); }, 500); });
    inp.click();
  });
  $('#brandLogoInput').addEventListener('change', function () {
    Array.prototype.forEach.call(this.files, function (f) {
      var r = new FileReader();
      r.onload = function () { PB.brand.logos.push(r.result); saveBrand(); renderBrand(); };
      r.readAsDataURL(f);
    });
    this.value = '';
  });
  $$('[data-bfont]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-bfont');
      PB.openFonts(function (f) { PB.brand.fonts[k] = f; saveBrand(); renderBrand(); PB.openPanel('brand'); });
    });
  });
  var brandShift = 0;
  $('#brandApplyColors').addEventListener('click', function () {
    var cols = PB.brand.colors; if (!cols.length) { PB.toast('Add some brand colors first.'); return; }
    var counts = {};
    function walk(list) { list.forEach(function (o) { if (o.type === 'group' && o.pbType !== 'sticker') walk(o._objects); else if (typeof o.fill === 'string' && o.fill && !isImage(o)) { var k = PB.hex(o.fill); counts[k] = (counts[k] || 0) + 1; } }); }
    walk(canvas.getObjects());
    var bg = typeof canvas.backgroundColor === 'string' ? PB.hex(canvas.backgroundColor) : null;
    var order = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    if (bg) order.unshift('bg');
    var map = {};
    order.forEach(function (k, i) { map[k] = cols[(i + brandShift) % cols.length]; });
    brandShift++;
    function apply(list) { list.forEach(function (o) { if (o.type === 'group' && o.pbType !== 'sticker') { apply(o._objects); o.dirty = true; } else if (typeof o.fill === 'string' && map[PB.hex(o.fill)] && !isImage(o)) o.set('fill', map[PB.hex(o.fill)]); }); }
    apply(canvas.getObjects());
    if (bg) canvas.setBackgroundColor(map.bg, function () {});
    canvas.requestRenderAll(); PB.commit();
    PB.toast('Brand colors applied. Click again to shuffle.');
  });
  function renderBrandText() {
    var box = $('#brandTextStyles'); box.innerHTML = '';
    var f = PB.brand.fonts;
    if (!f.heading && !f.subheading && !f.body) return;
    box.appendChild(h('h3', { text: 'Brand text styles' }));
    [['heading', 'Heading', 24], ['subheading', 'Subheading', 17], ['body', 'Body text', 13]].forEach(function (x) {
      if (!f[x[0]]) return;
      PB.loadFont(f[x[0]]);
      var b = h('button', { class: 'text-add' }); b.textContent = x[1]; b.style.font = (x[0] === 'body' ? '400 ' : '700 ') + x[2] + 'px "' + f[x[0]] + '"';
      b.addEventListener('click', function () { PB.addTextPreset(x[0]); });
      box.appendChild(b);
    });
  }
  PB.on('panel', function (n) { if (n === 'brand') renderBrand(); });

  /* ---------- Uploads ---------- */
  PB.uploads = [];
  var upTab = 'image';
  function saveUploads() {
    // Keep the newest 60 images and every video and audio item (those are small: the files live in the media store).
    var imgs = PB.uploads.filter(function (u) { return !u.kind; }).slice(-60);
    PB.uploads = PB.uploads.filter(function (u) { return u.kind || imgs.indexOf(u) > -1; });
    window.PB_STORE.setMeta('uploads', PB.uploads);
  }
  PB.addUpload = function (src, name) {
    if (PB.uploads.some(function (u) { return u.src === src; })) return;
    PB.uploads.push({ id: PB.uid(), src: src, name: name || 'Upload' }); saveUploads(); renderUploads();
  };
  PB.addMediaUpload = function (rec) { addMediaUpload(rec); };
  function addMediaUpload(rec) {
    PB.uploads.push({ id: PB.uid(), kind: rec.kind, media: rec.id, name: rec.name, poster: rec.poster || null, duration: rec.duration || 0, w: rec.w || 0, h: rec.h || 0 });
    saveUploads();
    setUpTab(rec.kind);
  }
  function setUpTab(k) {
    upTab = k;
    $$('#uploadTabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-up') === k); });
    renderUploads();
  }
  $('#uploadTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-up]'); if (b) setUpTab(b.getAttribute('data-up')); });
  function useMediaUpload(u, at) {
    PB.media.get(u.media).then(function (rec) {
      if (!rec) { PB.toast('This file is no longer stored in this browser. Upload it again.', 4500); return; }
      if (rec.kind === 'video') PB.media.addVideo(rec, { at: at });
      else { var tr = PB.media.addAudioTrack(rec, PB.timeline ? PB.timeline.playhead() : 0); if (tr && PB.timeline) PB.timeline.show(true, tr.id); PB.toast('Audio added to the timeline.'); }
    });
  }
  function renderUploads() {
    var g = $('#uploadGrid'); g.innerHTML = '';
    g.className = upTab === 'audio' ? 'upload-list' : 'upload-grid';
    var list = PB.uploads.filter(function (u) { return (u.kind || 'image') === upTab; }).reverse();
    if (!list.length) {
      g.innerHTML = '<p class="muted small up-empty">' + (upTab === 'video' ? 'Videos you upload appear here.' : upTab === 'audio' ? 'Music and sounds you upload appear here.' : 'Images you upload appear here.') + '</p>';
      return;
    }
    list.forEach(function (u) {
      var b;
      if (upTab === 'audio') {
        b = h('div', { class: 'up-audio' }, '<button class="up-a-main" title="Add to the timeline">' + PB.icon('audio-lines') + '<span class="up-a-name"></span><span class="up-a-len"></span></button><button class="up-del" title="Delete">' + PB.icon('x') + '</button>');
        b.querySelector('.up-a-name').textContent = u.name || 'Audio';
        b.querySelector('.up-a-len').textContent = PB.media.clock(u.duration);
        b.querySelector('.up-a-main').addEventListener('click', function () { useMediaUpload(u); });
      } else {
        b = h('div', { class: 'up-item' }, '<button class="up-img" title="Add to page" draggable="true"><img alt=""></button><button class="up-del" title="Delete">' + PB.icon('x') + '</button>');
        b.querySelector('img').src = u.kind ? u.poster : u.src;
        var ib = b.querySelector('.up-img');
        if (u.kind === 'video') {
          ib.insertAdjacentHTML('beforeend', '<span class="up-badge">' + PB.icon('video') + PB.media.clock(u.duration) + '</span>');
          ib.title = 'Add to page: ' + (u.name || 'Video');
          ib.addEventListener('click', function () { useMediaUpload(u); });
          ib.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-pb-media', u.id); });
        } else {
          ib.addEventListener('click', function () { addFileSrc(u.src, u.name); });
          ib.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-pb-image', u.src); });
        }
      }
      b.querySelector('.up-del').addEventListener('click', function () { PB.uploads = PB.uploads.filter(function (x) { return x.id !== u.id; }); saveUploads(); renderUploads(); });
      g.appendChild(b);
    });
  }
  PB.renderUploads = renderUploads;
  PB.addMediaUpload = addMediaUpload;
  PB.useMediaUpload = function (id, at) { var u = PB.uploads.filter(function (x) { return x.id === id; })[0]; if (u) useMediaUpload(u, at); };
  function addFileSrc(src, name, at) {
    if (/^data:image\/svg/.test(src)) {
      var svg = atob(src.split(',')[1] || '');
      try { svg = decodeURIComponent(escape(svg)); } catch (e) { /* plain ascii */ }
      fabric.loadSVGFromString(svg, function (objs, opts) {
        if (!objs || !objs.length) { PB.usePhoto(src, { at: at }); return; }
        var g = fabric.util.groupSVGElements(objs, opts);
        var s = Math.min(PB.W() * 0.5 / (g.width || 1), PB.H() * 0.5 / (g.height || 1));
        g.set({ scaleX: s, scaleY: s, name: name || 'Graphic' });
        if (at) { g.setPositionByOrigin(at, 'center', 'center'); PB.addObject(g, { keepPosition: true }); } else PB.addObject(g);
      });
      return;
    }
    PB.usePhoto(src, { at: at, name: name });
  }
  function readMedia(f, at) {
    var kind = PB.media.kindOf(f);
    PB.toast(kind === 'video' ? 'Adding video...' : 'Adding audio...', 30000);
    if (f.size > 400e6) PB.toast('This is a large file. It may take a while and use a lot of browser storage.', 5000);
    PB.media.importFile(f).then(function (rec) {
      addMediaUpload(rec);
      if (rec.kind === 'video') return PB.media.addVideo(rec, { at: at }).then(function () { PB.toast('Video added.', 1500); });
      var tr = PB.media.addAudioTrack(rec, PB.timeline ? PB.timeline.playhead() : 0);
      if (tr && PB.timeline) PB.timeline.show(true, tr.id);
      PB.toast('Audio added to the timeline.', 2000);
    }).catch(function (e) { PB.toast((e && e.message) || 'Could not add that file.', 5000); });
  }
  PB.readFiles = function (files, at) {
    Array.prototype.forEach.call(files, function (f) {
      if (PB.media && PB.media.kindOf(f)) { readMedia(f, at); return; }
      if (!/^image\//.test(f.type) && !/\.svg$/i.test(f.name)) { PB.toast('This kind of file cannot be added. Use images, videos or audio.'); return; }
      var r = new FileReader();
      r.onload = function () {
        var src = r.result;
        // Downscale huge photos so designs stay fast and fit in browser storage.
        if (/^data:image\/(jpeg|png|webp)/.test(src)) {
          var im = new Image();
          im.onload = function () {
            var max = 2400, s = Math.min(1, max / Math.max(im.width, im.height));
            if (s < 1) {
              var c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
              c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
              src = c.toDataURL(/png/.test(r.result.slice(0, 20)) ? 'image/png' : 'image/jpeg', 0.9);
            }
            PB.addUpload(src, f.name); addFileSrc(src, f.name, at);
          };
          im.src = src;
        } else { PB.addUpload(src, f.name); addFileSrc(src, f.name, at); }
      };
      r.readAsDataURL(f);
    });
  };
  $('#uploadInput').addEventListener('change', function () { PB.readFiles(this.files); this.value = ''; });
  var drop = $('#uploadDrop');
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('drag'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('drag'); }); });
  drop.addEventListener('drop', function (e) { e.preventDefault(); PB.readFiles(e.dataTransfer.files); });

  // Drag and drop onto the page: files, uploads, photos, elements.
  var ws = $('#workspace'), holder = $('#canvasHolder');
  ws.addEventListener('dragover', function (e) {
    var types = Array.prototype.slice.call(e.dataTransfer.types || []);
    if (types.indexOf('Files') > -1 || types.indexOf('text/x-pb-image') > -1 || types.indexOf('text/x-pb-el') > -1 || types.indexOf('text/x-pb-media') > -1) { e.preventDefault(); holder.classList.add('drag'); }
  });
  ws.addEventListener('dragleave', function (e) { if (!ws.contains(e.relatedTarget)) holder.classList.remove('drag'); });
  ws.addEventListener('drop', function (e) {
    holder.classList.remove('drag');
    var pt = canvas.getPointer(e); var at = new fabric.Point(pt.x, pt.y);
    var img = e.dataTransfer.getData('text/x-pb-image'), el = e.dataTransfer.getData('text/x-pb-el'), media = e.dataTransfer.getData('text/x-pb-media');
    if (media) { e.preventDefault(); PB.useMediaUpload(media, at); return; }
    if (img) { e.preventDefault(); var cr = e.dataTransfer.getData('text/x-pb-credit'); PB.usePhoto(img, { at: at, credit: cr || null }); return; }
    if (el && PB.dropElement) { e.preventDefault(); PB.dropElement(el, at); return; }
    if (e.dataTransfer.files && e.dataTransfer.files.length) { e.preventDefault(); PB.readFiles(e.dataTransfer.files, at); }
  });
  $('#scroller').addEventListener('mousedown', function (e) {
    if (e.target === this || e.target === holder) { canvas.discardActiveObject(); canvas.requestRenderAll(); }
  });
  document.addEventListener('paste', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if ((tag === 'input' || tag === 'textarea') && e.target !== (PB.active() || {}).hiddenTextarea) return;
    if (!$('#home').hidden) return;
    var a = PB.active(); if (a && a.isEditing) return;
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) { e.preventDefault(); PB.readFiles([items[i].getAsFile()]); return; }
    }
    if (PB.hasClipboard()) { e.preventDefault(); PB.pasteClipboard(); return; }
    var txt = e.clipboardData && e.clipboardData.getData('text/plain');
    if (txt && txt.trim()) {
      e.preventDefault();
      var t = PB.makeText(txt.trim().slice(0, 2000), { fontSize: 40 * PB.base() }); PB.fitTextWidth(t, 0.8); PB.addObject(t);
    }
  });

  /* ---------- Photos (Openverse search and Picsum) ---------- */
  var photoState = { q: '', page: 1, kind: 'photograph', loading: false, done: false };
  var PHOTO_CHIPS = ['Nature', 'Business', 'Food', 'Travel', 'People', 'Technology', 'Abstract', 'City', 'Flowers', 'Animals', 'Texture', 'Sky'];
  function photoTile(thumb, full, credit, w, hgt, fallback) {
    var b = h('button', { class: 'photo-tile', title: credit || 'Photo', draggable: 'true' });
    b.style.aspectRatio = (w && hgt) ? (w + '/' + hgt) : '3/2';
    b.innerHTML = '<img alt="" loading="lazy">';
    b.firstChild.src = thumb;
    b.firstChild.onerror = function () { b.remove(); };
    b.addEventListener('click', function () {
      PB.toast('Adding photo...', 1500);
      var target = PB.photoTarget(); PB.replaceTarget = null;
      var go = function (url) {
        if (target) return PB.fillFrame(target, url, credit);
        return PB.loadImage(url).then(function (img) {
          var s = Math.min((PB.W() * 0.7) / img.width, (PB.H() * 0.7) / img.height, 1);
          img.set({ scaleX: s, scaleY: s, name: 'Photo', pbCredit: credit || null }); PB.addObject(img); return img;
        });
      };
      Promise.resolve(go(full)).then(function (r) { if (!r && fallback) return go(fallback); }).catch(function () { if (fallback) go(fallback).catch(function () { PB.toast('Could not load that photo.'); }); else PB.toast('Could not load that photo.'); });
    });
    b.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-pb-image', full); e.dataTransfer.setData('text/x-pb-credit', credit || ''); });
    return b;
  }
  function photoCols(grid) {
    if (!grid._cols) { grid.innerHTML = ''; grid._cols = [h('div', { class: 'pcol' }), h('div', { class: 'pcol' })]; grid._h = [0, 0]; grid.appendChild(grid._cols[0]); grid.appendChild(grid._cols[1]); }
    return grid;
  }
  function addToCols(grid, tile, ratio) {
    photoCols(grid);
    var i = grid._h[0] <= grid._h[1] ? 0 : 1; grid._cols[i].appendChild(tile); grid._h[i] += ratio;
  }
  function resetGrid(grid) { grid.innerHTML = ''; grid._cols = null; }
  function loadPicsum(grid, page, size) {
    return fetch('https://picsum.photos/v2/list?page=' + page + '&limit=' + (size || 30)).then(function (r) { if (!r.ok) throw new Error('photos ' + r.status); return r.json(); }).then(function (list) {
      list.forEach(function (p) {
        var ratio = p.height / p.width;
        var w = 1600, hh = Math.round(1600 * ratio);
        addToCols(grid, photoTile('https://picsum.photos/id/' + p.id + '/300/' + Math.round(300 * ratio), 'https://picsum.photos/id/' + p.id + '/' + w + '/' + hh,
          'Photo by ' + p.author + ' (Unsplash license)', p.width, p.height), ratio);
      });
      return list.length;
    });
  }
  PB.loadPicsum = loadPicsum;
  function searchPhotos(reset) {
    var grid = $('#photoGrid');
    if (reset) { photoState.page = 1; photoState.done = false; resetGrid(grid); $('#photoNote').hidden = true; }
    if (photoState.loading || photoState.done) return;
    photoState.loading = true;
    $('#photoMore').hidden = true;
    var q = photoState.q;
    var p;
    if (!q) {
      p = loadPicsum(grid, photoState.page + 3, 30).then(function (n) { if (!n) photoState.done = true; });
    } else {
      // Openverse allows at most 20 results a page without an API key.
      var url = 'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(q) + '&page_size=20&page=' + photoState.page + '&mature=false' +
        (photoState.kind !== 'all' ? '&category=' + photoState.kind : '');
      // A search that stalls falls back to free stock photos instead of spinning forever.
      var ctrl = window.AbortController ? new AbortController() : null, timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : 0;
      p = fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('search failed ' + r.status); return r.json(); }).then(function (data) {
        var res = data.results || [];
        if (!res.length && photoState.page === 1) grid.innerHTML = '<p class="muted">No results. Try another word.</p>';
        res.forEach(function (it) {
          var ratio = it.width && it.height ? it.height / it.width : 0.7;
          var thumb = 'https://api.openverse.org/v1/images/' + it.id + '/thumb/';
          var full = 'https://api.openverse.org/v1/images/' + it.id + '/thumb/?full_size=true&compressed=true';
          var credit = '"' + (it.title || 'Image') + '" by ' + (it.creator || 'unknown') + ' (' + (it.license || '').toUpperCase() + ' ' + (it.license_version || '') + ', ' + (it.source || '') + ')';
          addToCols(grid, photoTile(thumb, full, credit, it.width, it.height, it.url), ratio);
        });
        if (data.page_count && photoState.page >= data.page_count) photoState.done = true;
        if (!res.length) photoState.done = true;
      });
    }
    p.catch(function (e) {
      console.warn('Photo search failed', e);
      // The note sits above the grid, so filling the grid does not wipe it.
      if (photoState.page === 1) { resetGrid(grid); var note = $('#photoNote'); note.textContent = 'Photo search is not available right now. Showing free stock photos instead.'; note.hidden = false; }
      photoState.q = ''; return loadPicsum(photoCols(grid), 5, 30);
    }).catch(function () {
      photoState.done = true;
      resetGrid(grid); grid.innerHTML = '<p class="muted">Photos need an internet connection. You can still upload your own images.</p>';
    }).then(function () { photoState.loading = false; photoState.page++; $('#photoMore').hidden = photoState.done; });
  }
  $('#photoSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') { photoState.q = this.value.trim(); searchPhotos(true); } });
  $('#photoSearch').addEventListener('search', function () { photoState.q = this.value.trim(); searchPhotos(true); });
  $('#photoMore').addEventListener('click', function () { searchPhotos(false); });
  $$('#photoKind button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#photoKind button').forEach(function (x) { x.classList.toggle('on', x === b); });
      photoState.kind = b.getAttribute('data-k'); if (photoState.q) searchPhotos(true);
    });
  });
  (function () {
    var c = $('#photoChips');
    PHOTO_CHIPS.forEach(function (w) {
      var b = h('button', { class: 'chip', text: w });
      b.addEventListener('click', function () { $('#photoSearch').value = w; photoState.q = w; searchPhotos(true); });
      c.appendChild(b);
    });
  })();
  $('.panel-body').addEventListener('scroll', function () {
    if (PB.currentPanel() !== 'photos') return;
    var el = this; if (el.scrollTop + el.clientHeight > el.scrollHeight - 300) searchPhotos(false);
  });
  PB.on('panel', function (n) { if (n === 'photos' && !$('#photoGrid').children.length) searchPhotos(true); });

  /* ---------- Draw ---------- */
  var draw = { brush: 'pen', color: '#1d2230', size: 8, opacity: 100 };
  PB.drawing = false;
  function setBrush() {
    var b = draw.brush === 'eraser' ? null : new fabric.PencilBrush(canvas);
    if (!b) { canvas.isDrawingMode = false; canvas.defaultCursor = 'crosshair'; return; }
    canvas.isDrawingMode = true;
    var col = draw.color, alpha = draw.opacity / 100, w = draw.size;
    if (draw.brush === 'marker') { w = draw.size * 2.2; }
    if (draw.brush === 'highlighter') { w = draw.size * 4; alpha = Math.min(alpha, 0.4); }
    b.color = PB.rgba(col, alpha); b.width = w * PB.base() * 1.2;
    b.strokeLineCap = draw.brush === 'highlighter' ? 'square' : 'round';
    b.decimate = 2;
    canvas.freeDrawingBrush = b;
  }
  PB.startDrawing = function () {
    if (PB.cropping) PB.endCrop(true);
    canvas.discardActiveObject(); PB.drawing = true; setBrush();
    document.body.classList.add('is-drawing'); canvas.requestRenderAll();
  };
  PB.stopDrawing = function () {
    PB.drawing = false; canvas.isDrawingMode = false; canvas.defaultCursor = 'default';
    document.body.classList.remove('is-drawing');
  };
  canvas.on('path:created', function (e) {
    var p = e.path; if (!p) return;
    p.set({ pbType: 'draw', name: draw.brush === 'highlighter' ? 'Highlight' : 'Drawing', strokeUniform: false });
    PB.commit();
  });
  var erasing = false;
  canvas.on('mouse:down', function (e) { if (PB.drawing && draw.brush === 'eraser') { erasing = true; eraseAt(e); } });
  canvas.on('mouse:move', function (e) { if (erasing) eraseAt(e); });
  canvas.on('mouse:up', function () { if (erasing) { erasing = false; PB.commit(); } });
  function eraseAt(e) { var t = e.target; if (t && t.pbType === 'draw') { canvas.remove(t); canvas.requestRenderAll(); } }
  $$('#drawTools [data-brush]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#drawTools [data-brush]').forEach(function (x) { x.classList.toggle('on', x === b); });
      draw.brush = b.getAttribute('data-brush'); if (!PB.drawing) PB.startDrawing(); else setBrush();
    });
  });
  (function () {
    var sw = $('#drawSwatches');
    ['#1d2230', '#ffffff', '#e63946', '#ff914d', '#ffde59', '#00bf63', '#0f9d8a', '#38b6ff', '#5271ff', '#8c52ff', '#ff66c4', '#a6a6a6'].forEach(function (c) {
      var b = h('button', { class: 'swatch', title: c }); b.style.background = c;
      b.addEventListener('click', function () { draw.color = c; $('#drawColorChip').style.background = c; setBrush(); });
      sw.appendChild(b);
    });
    $('#drawColorChip').style.background = draw.color;
    $('#drawColorChip').addEventListener('click', function () {
      var inp = document.createElement('input'); inp.type = 'color'; inp.value = PB.hex(draw.color);
      inp.addEventListener('input', function () { draw.color = inp.value; $('#drawColorChip').style.background = inp.value; setBrush(); });
      inp.click();
    });
  })();
  $('#drawSize').addEventListener('input', function () { draw.size = +this.value; setBrush(); });
  $('#drawOpacity').addEventListener('input', function () { draw.opacity = +this.value; setBrush(); });
  $('#drawDone').addEventListener('click', function () { PB.stopDrawing(); PB.openPanel('elements'); });
  PB.on('panel', function (n) { if (n === 'draw') PB.startDrawing(); else if (PB.drawing) PB.stopDrawing(); });

  /* ---------- Background ---------- */
  var PATTERNS = [
    { name: 'Dots', draw: function (x, s, fg) { x.fillStyle = fg; x.beginPath(); x.arc(s / 2, s / 2, s * 0.12, 0, Math.PI * 2); x.fill(); } },
    { name: 'Grid', draw: function (x, s, fg) { x.strokeStyle = fg; x.lineWidth = s * 0.04; x.strokeRect(0, 0, s, s); } },
    { name: 'Stripes', draw: function (x, s, fg) { x.fillStyle = fg; x.save(); x.beginPath(); x.moveTo(0, s * 0.5); x.lineTo(s * 0.5, 0); x.lineTo(s * 0.75, 0); x.lineTo(0, s * 0.75); x.closePath(); x.fill(); x.beginPath(); x.moveTo(s * 0.5, s); x.lineTo(s, s * 0.5); x.lineTo(s, s * 0.75); x.lineTo(s * 0.75, s); x.closePath(); x.fill(); x.restore(); } },
    { name: 'Checks', draw: function (x, s, fg) { x.fillStyle = fg; x.globalAlpha = 0.5; x.fillRect(0, 0, s / 2, s / 2); x.fillRect(s / 2, s / 2, s / 2, s / 2); } },
    { name: 'Waves', draw: function (x, s, fg) { x.strokeStyle = fg; x.lineWidth = s * 0.06; x.beginPath(); x.moveTo(0, s / 2); x.bezierCurveTo(s * 0.25, s * 0.2, s * 0.25, s * 0.2, s * 0.5, s / 2); x.bezierCurveTo(s * 0.75, s * 0.8, s * 0.75, s * 0.8, s, s / 2); x.stroke(); } },
    { name: 'Plus', draw: function (x, s, fg) { x.fillStyle = fg; x.fillRect(s * 0.45, s * 0.3, s * 0.1, s * 0.4); x.fillRect(s * 0.3, s * 0.45, s * 0.4, s * 0.1); } },
    { name: 'Triangles', draw: function (x, s, fg) { x.fillStyle = fg; x.globalAlpha = 0.6; x.beginPath(); x.moveTo(s / 2, s * 0.2); x.lineTo(s * 0.8, s * 0.75); x.lineTo(s * 0.2, s * 0.75); x.closePath(); x.fill(); } },
    { name: 'Confetti', draw: function (x, s, fg) { var cols = ['#ff6a3d', '#ffd60a', '#0f9d8a', '#5271ff', '#f72585']; for (var i = 0; i < 6; i++) { x.fillStyle = cols[i % 5]; x.save(); x.translate((i * 37 % 100) / 100 * s, (i * 61 % 100) / 100 * s); x.rotate(i); x.fillRect(-s * 0.04, -s * 0.1, s * 0.08, s * 0.2); x.restore(); } } }
  ];
  var BG_COLORS = ['#ffffff', '#f4f1de', '#f4efe6', '#eef1f5', '#d9d9d9', '#1d2230', '#000000', '#0f9d8a', '#2b4c7e', '#2575fc',
    '#6a11cb', '#e63946', '#ff6a3d', '#ffb347', '#ffd60a', '#90be6d', '#43aa8b', '#f72585', '#fde2e4', '#e8f6f1', '#eaf4ff', '#ede7f6', '#fff3b0', '#14110f'];
  (function () {
    var sw = $('#bgSwatches');
    BG_COLORS.forEach(function (c) {
      var b = h('button', { class: 'swatch', title: c }); b.style.background = c;
      b.addEventListener('click', function () { PB.setBackground(c); PB.updateCtx(); $('#bgChip').style.background = c; });
      sw.appendChild(b);
    });
    var gg = $('#bgGradients');
    PB.GRADIENTS.forEach(function (g, i) {
      var dir = ['d', 'v', 'h', 'r'][i % 4];
      var b = h('button', { class: 'swatch' });
      b.style.background = dir === 'r' ? 'radial-gradient(circle,' + g.join(',') + ')' : 'linear-gradient(' + (dir === 'v' ? '180deg' : dir === 'h' ? '90deg' : '135deg') + ',' + g.join(',') + ')';
      b.addEventListener('click', function () { PB.setBackground({ stops: g, dir: dir }); PB.updateCtx(); });
      gg.appendChild(b);
    });
    var pg = $('#bgPatterns');
    PATTERNS.forEach(function (p) {
      var b = h('button', { class: 'swatch square', title: p.name });
      b.style.backgroundImage = 'url(' + patternTile(p, '#1d2230', '#ffffff', 60) + ')';
      b.style.backgroundSize = '30px';
      b.addEventListener('click', function () { applyPattern(p); });
      pg.appendChild(b);
    });
  })();
  $('#bgPick').addEventListener('click', function () { PB.openColor(PB.colorFor('bg')); });
  $('#bgRemoveImg').addEventListener('click', function () { PB.removeBackgroundImage(); });
  PB.on('panel', function (n) {
    if (n !== 'background') return;
    var bg = canvas.backgroundColor; $('#bgChip').style.background = typeof bg === 'string' ? bg : '#fff';
    var grid = $('#bgPhotos');
    if (!grid.children.length) {
      fetch('https://picsum.photos/v2/list?page=8&limit=24').then(function (r) { return r.json(); }).then(function (list) {
        list.forEach(function (p) {
          var ratio = p.height / p.width;
          var b = h('button', { class: 'photo-tile', title: 'Photo by ' + p.author }); b.style.aspectRatio = p.width + '/' + p.height;
          b.innerHTML = '<img alt="" loading="lazy">'; b.firstChild.src = 'https://picsum.photos/id/' + p.id + '/240/' + Math.round(240 * ratio);
          b.addEventListener('click', function () {
            var w = Math.min(2400, Math.round(Math.max(PB.W(), PB.H() / ratio)));
            PB.loadImage('https://picsum.photos/id/' + p.id + '/' + w + '/' + Math.round(w * ratio)).then(function (img) {
              img.set({ pbCredit: 'Photo by ' + p.author + ' (Unsplash license)' }); canvas.add(img); PB.setImageAsBackground(img);
            }).catch(function () { PB.toast('Could not load that photo.'); });
          });
          grid.appendChild(b);
        });
      }).catch(function () { grid.innerHTML = '<p class="muted small">Photos need an internet connection.</p>'; });
    }
  });

  function patternTile(p, fg, bg, s) {
    var c = document.createElement('canvas'); c.width = c.height = s;
    var x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, s, s); p.draw(x, s, fg);
    return c.toDataURL();
  }
  function applyPattern(p) {
    var cur = PB.selectionColor ? null : null;
    var bg = typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#ffffff';
    var lum = new fabric.Color(bg).getSource(); var dark = (lum[0] * 0.3 + lum[1] * 0.59 + lum[2] * 0.11) < 128;
    var fg = dark ? 'rgba(255,255,255,0.35)' : 'rgba(29,34,48,0.18)';
    var tile = Math.round(Math.min(PB.W(), PB.H()) / 12);
    var c = document.createElement('canvas'); c.width = PB.W(); c.height = PB.H();
    var x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    var t = document.createElement('canvas'); t.width = t.height = tile;
    var tx = t.getContext('2d'); p.draw(tx, tile, fg);
    x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, c.width, c.height);
    var url = c.toDataURL('image/png');
    PB.loadImage(url).then(function (img) { img.set({ name: 'Pattern' }); canvas.add(img); PB.setImageAsBackground(img); });
  }

  /* ---------- Load stored brand kit and uploads ---------- */
  /* ---------- Your templates: designs saved as templates, kept in this browser ---------- */
  var MINE = 'mine';
  function mineToTemplate(r) {
    return { id: 'u_' + r.id, name: r.name, category: MINE, w: r.width, h: r.height, typeName: 'Your template',
      tags: ('your template mine ' + r.name).toLowerCase(), thumb: r.thumb || null, mine: true, rec: r,
      pages: r.pages, pageMeta: r.pageMeta || [], fonts: [], build: function () { return r.pages[0]; } };
  }
  function syncMine(list) {
    var all = window.PIX_TEMPLATES, cats = window.PIX_TEMPLATE_CATS;
    for (var i = all.length - 1; i >= 0; i--) if (all[i].mine) all.splice(i, 1);
    list.slice().sort(function (a, b) { return (b.created || 0) - (a.created || 0); }).forEach(function (r, i) { all.splice(i, 0, mineToTemplate(r)); });
    var has = cats.some(function (c) { return c.id === MINE; });
    if (list.length && !has) cats.unshift({ id: MINE, name: 'Your templates' });
    if (!list.length && has) cats.splice(cats.map(function (c) { return c.id; }).indexOf(MINE), 1);
  }
  PB.userTemplates = [];
  PB.loadUserTemplates = function () {
    return window.PB_STORE.getMeta('userTemplates', []).then(function (list) {
      PB.userTemplates = Array.isArray(list) ? list : []; syncMine(PB.userTemplates);
    });
  };
  function storeMine() {
    syncMine(PB.userTemplates);
    if (PB.currentPanel && PB.currentPanel() === 'templates') renderTemplates(); else $('#tplGrid').innerHTML = '';
    if (PB.renderHomeTemplates) PB.renderHomeTemplates();
    return window.PB_STORE.setMeta('userTemplates', PB.userTemplates);
  }
  PB.saveAsTemplate = function () {
    PB.prompt('Name your template. It is saved in this browser and shows under Your templates.', state.name, 'Save template').then(function (name) {
      if (!name) return;
      var d = PB.designData();
      var rec = { id: PB.uid(), name: name.slice(0, 80), width: d.width, height: d.height, pages: d.pages.slice(),
        pageMeta: JSON.parse(JSON.stringify(d.pageMeta || [])), thumb: state.thumbs[0] || null, created: Date.now() };
      PB.userTemplates.push(rec);
      return storeMine().then(function () { PB.toast('Saved "' + rec.name + '" to Your templates.'); },
        function () { PB.toast('Could not save the template to browser storage.'); });
    });
  };
  // An empty design takes every page of your own template, at the template's size.
  PB.replaceDesignPages = function (t) {
    var d = PB.designData();
    d.width = t.w; d.height = t.h; d.pages = t.pages.slice(); d.current = 0;
    d.pageMeta = JSON.parse(JSON.stringify(t.pageMeta || []));
    return PB.loadDesign(d).then(function () {
      PB.emit('size'); PB.renderPageStrip(); PB.saveNow();
      PB.toast('Template applied: ' + t.pages.length + ' pages.');
    });
  };
  PB.deleteUserTemplate = function (t) {
    return PB.confirm('Delete the template "' + t.name + '"? Designs you made from it stay as they are.', 'Delete template', true).then(function (ok) {
      if (!ok) return false;
      PB.userTemplates = PB.userTemplates.filter(function (r) { return 'u_' + r.id !== t.id; });
      return storeMine().then(function () { PB.toast('Template deleted.'); return true; });
    });
  };

  PB.loadUserData = function () {
    return Promise.all([
      PB.loadUserTemplates().catch(function () { /* ignore */ }),
      window.PB_STORE.getMeta('brand', null).then(function (b) { if (b) PB.brand = Object.assign({ colors: [], fonts: { heading: '', subheading: '', body: '' }, logos: [] }, b); }),
      window.PB_STORE.getMeta('uploads', null).then(function (u) {
        if (u) PB.uploads = u;
        else { try { PB.uploads = JSON.parse(localStorage.getItem('pixboard.uploads.v1') || '[]').map(function (src) { return { id: PB.uid(), src: src, name: 'Upload' }; }); } catch (e) { PB.uploads = []; } }
        renderUploads();
      })
    ]);
  };
})();
