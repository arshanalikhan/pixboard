/* Pixboard editor UI: side panel navigation, contextual toolbar, color/font/effects/position/image panels,
 * floating toolbar, context menu, layers, pages and keyboard shortcuts.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state, P = PB.photo;
  var isText = PB.isText, isImage = PB.isImage;

  /* ---------- Icons ---------- */
  PB.icon = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ((window.PB_ICONS || {})[name] || '') + '</svg>';
  };
  PB.fillIcons = function (root) {
    $$('[data-icon]', root || document).forEach(function (el) {
      if (el.getAttribute('data-filled')) return;
      el.insertAdjacentHTML('afterbegin', PB.icon(el.getAttribute('data-icon')));
      el.setAttribute('data-filled', '1');
    });
  };

  /* ---------- Small helpers ---------- */
  function h(tag, attrs, html) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    });
    if (html != null) el.innerHTML = html;
    return el;
  }
  PB.h = h;
  function slider(label, min, max, step, value, onInput, onChange, fmt) {
    var wrap = h('div', { class: 'slider' });
    var head = h('div', { class: 'slider-head' }, '<span></span><input type="number" class="num">');
    head.firstChild.textContent = label;
    var num = head.lastChild; num.min = min; num.max = max; num.step = step; num.value = value;
    var r = h('input', { type: 'range', min: min, max: max, step: step });
    r.value = value;
    r.addEventListener('input', function () { num.value = fmt ? fmt(+r.value) : r.value; onInput(+r.value); });
    r.addEventListener('change', function () { if (onChange) onChange(+r.value); });
    num.addEventListener('change', function () { var v = Math.max(min, Math.min(max, +num.value || 0)); r.value = v; onInput(v); if (onChange) onChange(v); });
    wrap.appendChild(head); wrap.appendChild(r);
    wrap.set = function (v) { r.value = v; num.value = v; };
    return wrap;
  }
  PB.slider = slider;

  /* ---------- Side panel navigation ---------- */
  var mainPage = 'templates', ctxPage = null;
  PB.openPanel = function (name) {
    var panel = $('#leftPanel');
    panel.classList.remove('collapsed');
    var pageEl = $('.panel-page[data-page="' + name + '"]');
    var isCtx = pageEl && pageEl.hasAttribute('data-title');
    if (isCtx) ctxPage = name; else { mainPage = name; ctxPage = null; }
    $$('.rail-btn').forEach(function (x) { x.classList.toggle('active', !isCtx && x.getAttribute('data-panel') === name); });
    $$('.panel-page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === name); });
    $('#panelHead').hidden = !isCtx;
    if (isCtx) $('#panelTitle').textContent = pageEl.getAttribute('data-title');
    $('.panel-body').scrollTop = 0;
    document.body.classList.toggle('panel-open', true);
    PB.emit('panel', name);
    setTimeout(function () { canvas.calcOffset(); }, 50);
  };
  PB.closeCtxPanel = function () { if (ctxPage) { ctxPage = null; PB.openPanel(mainPage); } };
  PB.currentPanel = function () { return ctxPage || mainPage; };
  PB.togglePanel = function (name) {
    var panel = $('#leftPanel');
    if (PB.currentPanel() === name && !panel.classList.contains('collapsed')) { panel.classList.add('collapsed'); document.body.classList.remove('panel-open'); setTimeout(function () { canvas.calcOffset(); }, 50); return; }
    PB.openPanel(name);
  };

  /* ---------- Color utilities ---------- */
  var DEFAULT_COLORS = ['#000000', '#545454', '#737373', '#a6a6a6', '#d9d9d9', '#ffffff',
    '#ff3131', '#ff5757', '#ff66c4', '#cb6ce6', '#8c52ff', '#5e17eb',
    '#0097b2', '#0cc0df', '#5ce1e6', '#38b6ff', '#5271ff', '#004aad',
    '#00bf63', '#7ed957', '#c1ff72', '#ffde59', '#ffbd59', '#ff914d',
    '#0f9d8a', '#1d2230', '#f4efe6', '#c2703d', '#2b4c7e', '#e63946'];
  var GRADIENTS = [['#ff6a3d', '#ffb347'], ['#6a11cb', '#2575fc'], ['#141e30', '#243b55'], ['#43cea2', '#185a9d'], ['#f857a6', '#ff5858'],
    ['#fdfbfb', '#ebedee'], ['#f6d365', '#fda085'], ['#a1c4fd', '#c2e9fb'], ['#0f9d8a', '#1d2230'], ['#ff9a9e', '#fecfef'], ['#30cfd0', '#330867'],
    ['#d4fc79', '#96e6a1'], ['#fa709a', '#fee140'], ['#000000', '#434343'], ['#ee0979', '#ff6a00'], ['#00c6ff', '#0072ff'], ['#f093fb', '#f5576c'], ['#5ee7df', '#b490ca']];
  PB.DEFAULT_COLORS = DEFAULT_COLORS; PB.GRADIENTS = GRADIENTS;

  PB.documentColors = function () {
    var seen = {}, out = [];
    function add(c) {
      if (!c || typeof c !== 'string' || c === 'transparent' || /rgba\(0,\s*0,\s*0,\s*0\)/.test(c)) return;
      var hx = PB.hex(c); if (seen[hx]) return; seen[hx] = 1; out.push(hx);
    }
    var pages = state.pages.slice(); pages[state.current] = PB.snapshot();
    pages.forEach(function (p) {
      try {
        var j = JSON.parse(p);
        if (typeof j.background === 'string') add(j.background);
        else if (j.background && j.background.colorStops) j.background.colorStops.forEach(function (s) { add(s.color); });
        (function walk(list) { (list || []).forEach(function (o) {
          if (typeof o.fill === 'string') add(o.fill); else if (o.fill && o.fill.colorStops) o.fill.colorStops.forEach(function (s) { add(s.color); });
          if (o.stroke && o.type !== 'image') add(o.stroke);
          if (o.objects && o.pbType !== 'sticker') walk(o.objects);
        }); })(j.objects);
      } catch (e) { /* ignore */ }
    });
    return out.slice(0, 24);
  };

  /* Color panel: target kinds are text, fill, stroke, bg, draw, or a custom callback. */
  var colorCtx = null;
  PB.openColor = function (opts) {
    colorCtx = opts;
    PB.openPanel('color');
    renderColorPanel();
  };
  function renderColorPanel() {
    var root = $('#colorPanel'), o = colorCtx || {};
    root.innerHTML = '';
    $('#panelTitle').textContent = o.title || 'Color';
    var current = o.get ? o.get() : null;
    var top = h('div', { class: 'color-top' });
    var native = h('input', { type: 'color', class: 'native-color', title: 'Pick any color' });
    native.value = PB.hex(typeof current === 'string' ? current : '#000000');
    var hexIn = h('input', { type: 'text', class: 'hex-input', maxlength: 9, spellcheck: 'false' });
    hexIn.value = typeof current === 'string' ? PB.hex(current) : '';
    var pickLabel = h('label', { class: 'rainbow', title: 'Add a new color' }); pickLabel.appendChild(native);
    top.appendChild(pickLabel); top.appendChild(hexIn);
    if (window.EyeDropper) {
      var eye = h('button', { class: 'icon-btn', title: 'Pick a color from the screen' }, PB.icon('pipette'));
      eye.addEventListener('click', function () { new window.EyeDropper().open().then(function (r) { pick(r.sRGBHex, true); }).catch(function () {}); });
      top.appendChild(eye);
    }
    root.appendChild(top);
    native.addEventListener('input', function () { hexIn.value = native.value; pick(native.value, false); });
    native.addEventListener('change', function () { pick(native.value, true); });
    hexIn.addEventListener('change', function () { var v = hexIn.value.trim(); if (!/^#/.test(v)) v = '#' + v; if (/^#[0-9a-f]{3,8}$/i.test(v)) pick(v, true); });

    function pick(c, commit) {
      if (o.set) o.set(c);
      if (commit) { if (o.commit) o.commit(c); else PB.commit(); }
      hexIn.value = typeof c === 'string' ? PB.hex(c) : '';
      $$('.swatch.sel', root).forEach(function (s) { s.classList.remove('sel'); });
    }
    function section(title, colors, isGrad) {
      if (!colors.length) return;
      root.appendChild(h('h3', { text: title }));
      var g = h('div', { class: 'swatch-grid' });
      colors.forEach(function (c) {
        var b = h('button', { class: 'swatch', title: isGrad ? 'Gradient' : c });
        b.style.background = isGrad ? 'linear-gradient(135deg,' + c.join(',') + ')' : c;
        if (!isGrad && typeof current === 'string' && PB.hex(current) === PB.hex(c)) b.classList.add('sel');
        b.addEventListener('click', function () { pick(isGrad ? { stops: c, dir: 'd' } : c, true); b.classList.add('sel'); });
        g.appendChild(b);
      });
      root.appendChild(g);
    }
    var docCols = PB.documentColors();
    section('Document colors', docCols);
    var brand = (PB.brand && PB.brand.colors) || [];
    if (brand.length) section('Brand colors', brand);
    section('Default colors', DEFAULT_COLORS);
    if (o.gradients) section('Gradients', GRADIENTS, true);
    if (o.allowNone) {
      var none = h('button', { class: 'btn ghost small full' }, 'No color (transparent)');
      none.addEventListener('click', function () { pick('', true); });
      root.appendChild(none);
    }
    if (o.photoColors) {
      var pc = o.photoColors();
      if (pc && pc.length) section('Photo colors', pc);
    }
  }
  PB.refreshColorPanel = function () { if (PB.currentPanel() === 'color') renderColorPanel(); };

  // Apply a color to the selected elements.
  PB.setTextColor = function (t, c) {
    if (t.isEditing && t.selectionStart !== t.selectionEnd) { t.setSelectionStyles({ fill: c }); return; }
    if (t.pbEffect === 'hollow') { t.set({ stroke: c, pbBaseFill: c }); return; }
    if (t.pbEffect === 'splice') { t.set({ stroke: c, pbBaseFill: c }); return; }
    t.set('fill', c); t.pbBaseFill = c;
    if (t.styles) Object.keys(t.styles).forEach(function (l) { Object.keys(t.styles[l]).forEach(function (ch) { delete t.styles[l][ch].fill; }); });
    if (t.pbEffect === 'neon') PB.applyTextEffect(t, 'neon', t.pbEffectOpts);
  };
  PB.applyFillColor = function (c) {
    PB.deepObjects().forEach(function (o) {
      if (isImage(o)) return;
      if (isText(o)) { PB.setTextColor(o, c); return; }
      if (c && c.stops) { o.set('fill', new fabric.Gradient({ type: 'linear', gradientUnits: 'percentage', coords: { x1: 0, y1: 0, x2: 1, y2: 1 },
        colorStops: c.stops.map(function (s, i) { return { offset: i / (c.stops.length - 1), color: s }; }) })); return; }
      if (PB.strokeOnly(o)) o.set('stroke', c);
      else o.set('fill', c);
    });
    var a = PB.active(); if (a && a.type === 'group') a.dirty = true;
    canvas.requestRenderAll();
  };
  PB.selectionColor = function (kind) {
    var o = PB.deepObjects()[0]; if (!o) return '#000000';
    if (kind === 'stroke') return o.stroke || '#000000';
    if (isText(o)) {
      if (o.isEditing && o.selectionStart !== o.selectionEnd) { var st = o.getSelectionStyles()[0]; if (st && st.fill) return st.fill; }
      return PB.textEffectColor(o);
    }
    if (PB.strokeOnly(o)) return o.stroke;
    return typeof o.fill === 'string' ? o.fill : (o.fill && o.fill.colorStops ? o.fill.colorStops[0].color : '#000000');
  };
  PB.colorFor = function (kind) {
    if (kind === 'bg') {
      return { title: 'Background color', gradients: true, get: function () { return typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#ffffff'; },
        set: function (c) { if (c && c.stops) PB.setBackground(c, true); else { canvas.setBackgroundColor(c || '#ffffff', canvas.requestRenderAll.bind(canvas)); } updateCtx(); } };
    }
    if (kind === 'stroke') {
      return { title: 'Border color', get: function () { return PB.selectionColor('stroke'); },
        set: function (c) { PB.deepObjects().forEach(function (o) { if (PB.strokeOnly(o)) o.set('stroke', c); else { o.set('stroke', c); if (!o.strokeWidth) o.set('strokeWidth', Math.max(2, 4 * PB.base())); } }); canvas.requestRenderAll(); updateCtx(); } };
    }
    var anyText = PB.deepObjects().some(isText);
    return { title: anyText ? 'Text color' : 'Color', gradients: !anyText, get: function () { return PB.selectionColor('fill'); },
      set: function (c) { PB.applyFillColor(c); updateCtx(); } };
  };

  /* ---------- Popover ---------- */
  var pop = $('#popover'), popAnchor = null;
  PB.popover = function (anchor, build, opts) {
    opts = opts || {};
    if (!pop.hidden && popAnchor === anchor) { PB.closePopover(); return; }
    pop.innerHTML = ''; pop.className = 'popover' + (opts.cls ? ' ' + opts.cls : '');
    build(pop);
    PB.fillIcons(pop);
    pop.hidden = false; popAnchor = anchor;
    var r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.min(window.innerWidth - pw - 8, Math.max(8, r.left + r.width / 2 - pw / 2));
    var top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 8);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  };
  PB.closePopover = function () { pop.hidden = true; popAnchor = null; };
  document.addEventListener('mousedown', function (e) {
    if (!pop.hidden && !pop.contains(e.target) && (!popAnchor || !popAnchor.contains(e.target))) PB.closePopover();
    var cm = $('#ctxMenu'); if (!cm.hidden && !cm.contains(e.target)) cm.hidden = true;
    var fm = $('#fileMenu'); if (!fm.hidden && !fm.contains(e.target) && e.target.closest('#btnFile') == null) fm.hidden = true;
  });

  /* ---------- Contextual toolbar ---------- */
  var ctx = $('#ctxbar');
  function btn(icon, title, onClick, opts) {
    opts = opts || {};
    var b = h('button', { class: 'cb' + (opts.cls ? ' ' + opts.cls : ''), title: title }, (icon ? PB.icon(icon) : '') + (opts.label ? '<span>' + PB.esc(opts.label) + '</span>' : ''));
    if (opts.on) b.classList.add('on');
    b.addEventListener('click', function (e) { onClick(e, b); });
    return b;
  }
  function sep() { return h('span', { class: 'cb-sep' }); }
  function colorBtn(color, title, onClick, textStyle) {
    var b = h('button', { class: 'cb color-btn' + (textStyle ? ' text-color' : ''), title: title });
    var sw = h('span', { class: textStyle ? 'a-letter' : 'cdot' }, textStyle ? 'A' : '');
    if (textStyle) { var bar = h('span', { class: 'abar' }); bar.style.background = color && color.indexOf ? color : '#000'; b.appendChild(sw); b.appendChild(bar); }
    else { sw.style.background = typeof color === 'string' && color ? color : 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0/10px 10px'; b.appendChild(sw); }
    b.addEventListener('click', onClick);
    return b;
  }
  function transparencyBtn(objs) {
    return btn('blend', 'Transparency', function (e, b) {
      PB.popover(b, function (p) {
        var a = PB.active();
        var s = slider('Transparency', 0, 100, 1, Math.round((a ? a.opacity : 1) * 100), function (v) {
          var x = PB.active(); if (x) { x.set('opacity', v / 100); canvas.requestRenderAll(); }
        }, function () { PB.commit(); });
        p.appendChild(s);
      });
    });
  }
  function moreBtn() {
    return btn('ellipsis', 'More', function (e, b) { var r = b.getBoundingClientRect(); PB.showContextMenu(r.left, r.bottom + 6); });
  }

  function textControls(objs) {
    var t = objs.filter(isText)[0];
    var st = t.isEditing && t.selectionStart !== t.selectionEnd ? (t.getSelectionStyles()[0] || {}) : {};
    var fam = st.fontFamily || t.fontFamily, size = st.fontSize || t.fontSize;
    var fb = h('button', { class: 'cb font-btn', title: 'Font' });
    fb.textContent = fam; fb.style.fontFamily = '"' + fam + '"';
    fb.addEventListener('click', function () { PB.openFonts(); });
    ctx.appendChild(fb);
    var sizeWrap = h('div', { class: 'size-ctl' });
    var dec = h('button', { class: 'cb', title: 'Decrease font size' }, PB.icon('minus'));
    var inp = h('input', { type: 'number', class: 'size-in', min: 1, max: 1600, title: 'Font size' });
    inp.value = Math.round(size * 10) / 10;
    var inc = h('button', { class: 'cb', title: 'Increase font size' }, PB.icon('plus'));
    function setSize(v) { v = Math.max(1, Math.min(1600, v)); inp.value = Math.round(v * 10) / 10; PB.applyText('fontSize', v); }
    dec.addEventListener('click', function () { setSize(Math.round(+inp.value) - (+inp.value > 40 ? 4 : 1)); PB.commit(); });
    inc.addEventListener('click', function () { setSize(Math.round(+inp.value) + (+inp.value >= 40 ? 4 : 1)); PB.commit(); });
    inp.addEventListener('change', function () { setSize(+inp.value || 12); PB.commit(); });
    inp.addEventListener('focus', function () {
      PB.popover(inp, function (p) {
        var list = h('div', { class: 'size-list' });
        [6, 8, 10, 12, 14, 16, 18, 21, 24, 28, 32, 36, 42, 48, 56, 64, 72, 80, 96, 120, 144, 180, 240, 320].forEach(function (v) {
          var b = h('button', { text: String(v) }); b.addEventListener('mousedown', function (e) { e.preventDefault(); setSize(v); PB.commit(); PB.closePopover(); inp.blur(); });
          list.appendChild(b);
        });
        p.appendChild(list);
      }, { cls: 'narrow' });
    });
    sizeWrap.appendChild(dec); sizeWrap.appendChild(inp); sizeWrap.appendChild(inc);
    ctx.appendChild(sizeWrap);
    ctx.appendChild(colorBtn(PB.selectionColor('fill'), 'Text color', function () { PB.openColor(PB.colorFor('fill')); }, true));
    var fw = st.fontWeight || t.fontWeight;
    ctx.appendChild(btn('bold', 'Bold (Ctrl+B)', function () { PB.toggleTextStyle('bold'); }, { on: fw === 'bold' || +fw >= 600 }));
    ctx.appendChild(btn('italic', 'Italic (Ctrl+I)', function () { PB.toggleTextStyle('italic'); }, { on: (st.fontStyle || t.fontStyle) === 'italic' }));
    ctx.appendChild(btn('underline', 'Underline (Ctrl+U)', function () { PB.toggleTextStyle('underline'); }, { on: st.underline != null ? st.underline : t.underline }));
    ctx.appendChild(btn('strikethrough', 'Strikethrough', function () { PB.toggleTextStyle('linethrough'); }, { on: st.linethrough != null ? st.linethrough : t.linethrough }));
    ctx.appendChild(btn('case-sensitive', 'Uppercase (Ctrl+Shift+K)', function () { PB.toggleTextStyle('upper'); }, { on: t.upperOn }));
    var al = { left: 'align-left', center: 'align-center', right: 'align-right', justify: 'align-justify' };
    ctx.appendChild(btn(al[t.textAlign] || 'align-center', 'Alignment', function () {
      var order = ['left', 'center', 'right', 'justify'], next = order[(order.indexOf(t.textAlign) + 1) % 4];
      PB.deepObjects().filter(isText).forEach(function (x) { x.set('textAlign', next); x.initDimensions(); });
      canvas.requestRenderAll(); PB.commit();
    }));
    ctx.appendChild(btn(t.pbList === 'number' ? 'list-ordered' : 'list', 'List', function () { PB.toggleList(); }, { on: !!t.pbList }));
    ctx.appendChild(btn('letter-text', 'Spacing', function (e, b) {
      PB.popover(b, function (p) {
        var x = PB.deepObjects().filter(isText)[0];
        p.appendChild(slider('Letter spacing', -200, 800, 10, x.charSpacing || 0, function (v) { PB.applyText('charSpacing', v); }, function () { PB.commit(); }));
        p.appendChild(slider('Line spacing', 0.5, 3, 0.05, x.lineHeight, function (v) { PB.applyText('lineHeight', v); }, function () { PB.commit(); }));
      });
    }));
    ctx.appendChild(sep());
    ctx.appendChild(btn('sparkles', 'Effects', function () { PB.openPanel('effects'); }, { label: 'Effects', cls: 'labeled' }));
  }

  function shapeControls(objs) {
    var o = objs[0];
    if (!(objs.length === 1 && o.pbType === 'sticker')) {
      ctx.appendChild(colorBtn(PB.selectionColor('fill'), 'Color', function () { PB.openColor(PB.colorFor('fill')); }));
    }
    var hasStroke = objs.some(function (x) { return !PB.strokeOnly(x) && !x.pbType; });
    var lineish = objs.every(PB.strokeOnly);
    if (hasStroke || lineish) {
      ctx.appendChild(btn(lineish ? 'minus' : 'square-dashed', lineish ? 'Line style' : 'Border style', function (e, b) { PB.popover(b, function (p) { borderPopover(p, lineish); }); }));
      if (hasStroke) ctx.appendChild(colorBtn(PB.selectionColor('stroke'), 'Border color', function () { PB.openColor(PB.colorFor('stroke')); }));
    }
  }
  function borderPopover(p, lineish) {
    var o = PB.deepObjects()[0];
    var styles = h('div', { class: 'seg' });
    [['solid', 'Solid'], ['dash', 'Dashed'], ['dot', 'Dotted']].forEach(function (s) {
      var b = h('button', { text: s[1] });
      var cur = !o.strokeDashArray ? 'solid' : (o.strokeDashArray[0] <= 2 ? 'dot' : 'dash');
      if (cur === s[0]) b.classList.add('on');
      b.addEventListener('click', function () {
        PB.deepObjects().forEach(function (x) {
          var w = Math.max(1, x.strokeWidth || 1);
          x.set({ strokeDashArray: s[0] === 'solid' ? null : s[0] === 'dash' ? [w * 3, w * 2] : [0.1, w * 2], strokeLineCap: s[0] === 'dot' ? 'round' : 'butt' });
          if (!lineish && !x.strokeWidth) x.set({ strokeWidth: 4 * PB.base(), stroke: x.stroke || '#1d2230' });
        });
        $$('button', styles).forEach(function (q) { q.classList.remove('on'); }); b.classList.add('on');
        canvas.requestRenderAll(); PB.commit();
      });
      styles.appendChild(b);
    });
    p.appendChild(styles);
    p.appendChild(slider(lineish ? 'Line weight' : 'Border weight', 0, 100, 1, Math.round(o.strokeWidth || 0), function (v) {
      PB.deepObjects().forEach(function (x) {
        if (isImage(x)) { x.set({ strokeWidth: v, stroke: v ? (x.stroke || '#1d2230') : null }); x.dirty = true; return; }
        if (PB.strokeOnly(x)) { x.set('strokeWidth', Math.max(1, v)); return; }
        x.set({ strokeWidth: v, stroke: v ? (x.stroke || '#1d2230') : null, strokeUniform: true });
      });
      canvas.requestRenderAll();
    }, function () { PB.commit(); }));
    if (o.type === 'rect' || isImage(o)) {
      p.appendChild(slider('Corner rounding', 0, 300, 1, Math.round(o.type === 'rect' ? (o.rx || 0) : (o.pbRadius || 0)), function (v) {
        PB.deepObjects().forEach(function (x) {
          if (x.type === 'rect') { var m = Math.min(x.width, x.height) / 2; x.set({ rx: Math.min(v, m), ry: Math.min(v, m) }); }
          if (isImage(x)) { x.set('pbRadius', v); x.dirty = true; }
        });
        canvas.requestRenderAll();
      }, function () { PB.commit(); }));
    }
    if (lineish && (o.pbType === 'line' || o.type === 'line')) {
      var ends = h('div', { class: 'seg' });
      [['none', 'No arrow'], ['end', 'Arrow end'], ['both', 'Both ends']].forEach(function (s) {
        var b = h('button', { text: s[1] });
        b.addEventListener('click', function () { if (PB.setLineEnds) PB.setLineEnds(s[0]); PB.closePopover(); });
        ends.appendChild(b);
      });
      p.appendChild(ends);
    }
  }

  function imageControls(objs) {
    var img = objs[0];
    if (PB.isVideo(img)) { videoControls(img); return; }
    ctx.appendChild(btn('sliders-horizontal', 'Edit image: filters, effects, shadows and adjustments', function () { PB.openPhoto('main'); }, { label: 'Edit', cls: 'labeled' }));
    ctx.appendChild(btn('wand-sparkles', img.pbMask ? 'Erase or restore parts of the cut-out' : 'Remove the background', function () { PB.removeBackground(img); }, { label: 'BG remover', cls: 'labeled', on: !!img.pbMask }));
    ctx.appendChild(btn('crop', 'Crop and straighten (double-click)', function () { PB.startCrop(img); }, { label: 'Crop', cls: 'labeled' }));
    ctx.appendChild(btn('replace', 'Replace this photo', function (e, b) { replacePopover(b, img); }, { label: 'Replace', cls: 'labeled' }));
    ctx.appendChild(flipBtn());
    ctx.appendChild(shapeBtn(img));
    ctx.appendChild(btn('square-dashed', 'Border and corners', function (e, b) { PB.popover(b, function (p) { borderPopover(p, false); }); }));
  }
  function flipBtn() {
    return btn('flip-horizontal-2', 'Flip', function (e, b) {
      PB.popover(b, function (p) {
        var m = h('div', { class: 'menu-list' });
        [['flip-horizontal-2', 'Flip horizontal', 'flipX'], ['flip-vertical-2', 'Flip vertical', 'flipY']].forEach(function (f) {
          var q = h('button', null, PB.icon(f[0]) + '<span>' + f[1] + '</span>');
          q.addEventListener('click', function () { var a = PB.active(); if (a) { a.toggle(f[2]); canvas.requestRenderAll(); PB.commit(); } PB.closePopover(); });
          m.appendChild(q);
        });
        p.appendChild(m);
      });
    }, { label: 'Flip', cls: 'labeled' });
  }
  function shapeBtn(img) {
    return btn('frame', 'Shape (mask)', function (e, b) {
      PB.popover(b, function (p) {
        var g = h('div', { class: 'mask-grid' });
        ['rect', 'rounded', 'circle', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'burst', 'heart', 'arch', 'blob', 'speech'].forEach(function (name) {
          var q = h('button', { title: name }, maskIcon(name));
          if ((img.pbClip || 'rect') === name) q.classList.add('on');
          q.addEventListener('click', function () {
            var x = PB.active(); if (!isImage(x)) return;
            x.set('pbClip', name === 'rect' ? '' : name); x.dirty = true;
            if (name === 'circle' && Math.abs(x.width * x.scaleX - x.height * x.scaleY) > 2) {
              // Make circles round: crop to a square.
              var s = Math.min(x.width, x.height), c = x.getCenterPoint();
              x.set({ cropX: x.cropX + (x.width - s) / 2, cropY: x.cropY + (x.height - s) / 2, width: s, height: s });
              x.setPositionByOrigin(c, 'center', 'center'); x.setCoords();
            }
            canvas.requestRenderAll(); PB.commit(); PB.closePopover();
          });
          g.appendChild(q);
        });
        p.appendChild(g);
      });
    }, { label: 'Shape', cls: 'labeled' });
  }
  // Videos: play, trim, volume and looping, plus the photo tools that make sense for a moving picture.
  function videoControls(v) {
    var M = PB.media, pv = v.pbVideo || {}, playing = M.isPlaying(v), vol = pv.volume == null ? 1 : pv.volume;
    ctx.appendChild(btn(playing ? 'pause' : 'play', playing ? 'Pause' : 'Play this video', function () { M.toggle(v); }, { label: playing ? 'Pause' : 'Play', cls: 'labeled' }));
    ctx.appendChild(btn('scissors', 'Trim: choose the part of the video to keep', function () { M.startTrim(v); }, { label: 'Trim ' + M.fmtTime(M.clipLen(pv)), cls: 'labeled' }));
    ctx.appendChild(btn('split', 'Split the clip where it is playing, or at the timeline playhead (S)', function () { M.split(v); }, { label: 'Split', cls: 'labeled' }));
    if (PB.openCaptions) ctx.appendChild(btn('captions', 'Captions: write the speech in this video as timed text', function () { PB.openCaptions({ video: v }); }, { label: 'Captions', cls: 'labeled' }));
    var sp = M.speed(pv);
    ctx.appendChild(btn('gauge', 'Playback speed', function (e, b) {
      PB.popover(b, function (p) {
        p.appendChild(h('h3', { text: 'Speed' }));
        var g = h('div', { class: 'speed-grid' });
        [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4].forEach(function (x) {
          var c = h('button', { class: 'ratio-btn' + (Math.abs(sp - x) < 0.001 ? ' on' : ''), text: x + 'x' });
          c.addEventListener('click', function () {
            var was = M.isPlaying(v);
            if (was) M.stop(v);
            v.pbVideo = Object.assign({}, v.pbVideo, { speed: x });
            M.refitPage(); PB.commit(); PB.closePopover(); updateCtx();
            if (was) M.play(v);
            PB.toast(x === 1 ? 'Normal speed.' : 'Plays at ' + x + 'x: the clip now lasts ' + M.fmtTime(M.clipLen(v.pbVideo)) + '.', 2500);
          });
          g.appendChild(c);
        });
        p.appendChild(g);
        p.appendChild(h('p', { class: 'muted small', text: 'The sound keeps its pitch. Below 1x is slow motion.' }));
      });
    }, { label: sp === 1 ? '1x' : sp + 'x', cls: 'labeled', on: sp !== 1 }));
    ctx.appendChild(btn(vol > 0 ? 'volume-2' : 'volume-x', 'Volume', function (e, b) {
      PB.popover(b, function (p) {
        p.appendChild(slider('Volume', 0, 100, 1, Math.round(vol * 100), function (x) { M.setVolume(v, x / 100); }, function () { PB.commit(); updateCtx(); }));
        var mute = h('button', { class: 'btn ghost small' }, PB.icon(vol > 0 ? 'volume-x' : 'volume-2') + (vol > 0 ? 'Mute' : 'Unmute'));
        mute.addEventListener('click', function () { M.setVolume(v, vol > 0 ? 0 : 1); PB.commit(); PB.closePopover(); updateCtx(); });
        p.appendChild(mute);
      });
    }, { label: vol > 0 ? '' : 'Muted', cls: vol > 0 ? '' : 'labeled' }));
    ctx.appendChild(btn('repeat', pv.loop ? 'Looping: plays again from the start until the page ends. Click to play once.' : 'Play once. Click to loop until the page ends.', function () {
      v.pbVideo = Object.assign({}, v.pbVideo, { loop: !pv.loop }); PB.media.refitPage(); PB.commit(); updateCtx();
      PB.toast(v.pbVideo.loop ? 'The video loops until the page ends.' : 'The video plays once.', 2000);
    }, { label: 'Loop', cls: 'labeled', on: !!pv.loop }));
    ctx.appendChild(sep());
    ctx.appendChild(btn('sliders-horizontal', 'Filters, effects and adjustments', function () { PB.openPhoto('main'); }, { label: 'Edit', cls: 'labeled', on: P.uses(v) }));
    ctx.appendChild(btn('crop', 'Crop (double-click)', function () { PB.startCrop(v); }, { label: 'Crop', cls: 'labeled' }));
    ctx.appendChild(flipBtn());
    ctx.appendChild(shapeBtn(v));
    ctx.appendChild(btn('square-dashed', 'Border and corners', function (e, b) { PB.popover(b, function (p) { borderPopover(p, false); }); }));
  }
  // Replace keeps the photo's size, position, shape, border and shadow.
  function replacePopover(anchor, img) {
    PB.popover(anchor, function (p) {
      var m = h('div', { class: 'menu-list' });
      [['upload', 'Upload a photo', function () { PB.replaceTarget = img; $('#uploadInput').click(); }],
        ['image', 'Choose from your uploads', function () { PB.replaceTarget = img; PB.openPanel('uploads'); PB.toast('Pick a photo to put in place of the selected one.', 4000); }],
        ['image-plus', 'Choose a stock photo', function () { PB.replaceTarget = img; PB.openPanel('photos'); PB.toast('Pick a photo to put in place of the selected one.', 4000); }]
      ].forEach(function (it) {
        var q = h('button', null, PB.icon(it[0]) + '<span>' + it[1] + '</span>');
        q.addEventListener('click', function () { PB.closePopover(); it[2](); });
        m.appendChild(q);
      });
      p.appendChild(m);
    });
  }
  function maskIcon(name) {
    var c = document.createElement('canvas'); c.width = 40; c.height = 40;
    var x = c.getContext('2d'); x.translate(20, 20); PB.CLIPS[name](x, 30, 30, 0); x.fillStyle = '#7a8295'; x.fill();
    return '<img alt="" src="' + c.toDataURL() + '">';
  }

  var CROP_RATIOS = [['Original', 'original', 0], ['Square 1:1', 1, 1], ['Portrait 4:5', 4, 5], ['Landscape 5:4', 5, 4], ['Portrait 3:4', 3, 4], ['Landscape 4:3', 4, 3],
    ['Portrait 2:3', 2, 3], ['Landscape 3:2', 3, 2], ['Story 9:16', 9, 16], ['Widescreen 16:9', 16, 9]];
  function cropControls() {
    var img = PB.cropImage();
    ctx.appendChild(h('span', { class: 'cb-title' }, 'Crop'));
    ctx.appendChild(btn('frame', 'Aspect ratio', function (e, b) {
      PB.popover(b, function (p) {
        var m = h('div', { class: 'menu-list' });
        CROP_RATIOS.forEach(function (r) {
          var q = h('button', null, '<span>' + r[0] + '</span>');
          q.addEventListener('click', function () { PB.cropToRatio(r[1], r[2]); PB.closePopover(); });
          m.appendChild(q);
        });
        p.appendChild(m);
      });
    }, { label: 'Ratio', cls: 'labeled' }));
    if (img) {
      var st = h('label', { class: 'cb-range', title: 'Straighten (double-click to reset)' }, '<span>Straighten</span><input type="range" min="-45" max="45" step="0.5"><output></output>');
      var inp = st.querySelector('input'), out = st.querySelector('output'), raf = 0;
      inp.value = img.pbStraighten || 0; out.textContent = (+inp.value) + '\u00b0';
      var apply = function (v) {
        img.pbStraighten = v; out.textContent = v + '\u00b0';
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; P.render(img); PB.refreshCropGhost(); });
      };
      inp.addEventListener('input', function () { apply(+inp.value); });
      inp.addEventListener('dblclick', function () { inp.value = 0; apply(0); });
      ctx.appendChild(st);
    }
    ctx.appendChild(sep());
    ctx.appendChild(btn('rotate-ccw', 'Reset crop', function () { PB.resetCrop(); }, { label: 'Reset', cls: 'labeled' }));
    ctx.appendChild(h('span', { class: 'spacer' }));
    ctx.appendChild(btn('x', 'Cancel (Esc)', function () { PB.endCrop(false); }, { label: 'Cancel', cls: 'labeled' }));
    ctx.appendChild(btn('check', 'Done (Enter)', function () { PB.endCrop(true); }, { label: 'Done', cls: 'labeled primary' }));
  }

  // While erasing, restoring or brushing an area to adjust.
  function brushControls() {
    var b = P.brushState(); if (!b) return;
    var alpha = b.kind === 'alpha', heal = b.kind === 'heal';
    ctx.appendChild(h('span', { class: 'cb-title' }, alpha ? 'Erase and restore' : heal ? 'Brush over what to remove' : 'Brush the area to adjust'));
    (alpha ? [['erase', 'Erase', 'eraser'], ['restore', 'Restore', 'brush']] : [['paint', 'Brush', 'brush'], ['erase', 'Erase', 'eraser']]).forEach(function (m) {
      ctx.appendChild(btn(m[2], m[1], function () { P.setBrush('mode', m[0]); updateCtx(); }, { label: m[1], cls: 'labeled', on: b.mode === m[0] }));
    });
    ctx.appendChild(sep());
    var sz = h('label', { class: 'cb-range', title: 'Brush size ([ and ] keys)' }, '<span>Size</span><input type="range" min="6" max="300" step="1"><output></output>');
    var si = sz.querySelector('input'), so = sz.querySelector('output');
    si.value = b.size; so.textContent = b.size;
    si.addEventListener('input', function () { P.setBrush('size', +si.value); so.textContent = si.value; });
    ctx.appendChild(sz);
    ctx.appendChild(btn('rotate-ccw', alpha ? 'Start over' : 'Clear the brushed area', function () { P.resetBrush(); }, { label: 'Reset', cls: 'labeled' }));
    if (heal) ctx.appendChild(h('span', { class: 'muted small cb-hint' }, 'Cover the whole object, with a little margin.'));
    ctx.appendChild(h('span', { class: 'spacer' }));
    ctx.appendChild(btn('x', 'Cancel (Esc)', function () { P.endBrush(false); }, { label: 'Cancel', cls: 'labeled' }));
    ctx.appendChild(btn('check', heal ? 'Remove the brushed area (Enter)' : 'Done (Enter)', function () { P.endBrush(true); }, { label: heal ? 'Erase' : 'Done', cls: 'labeled primary' }));
  }

  function pageControls() {
    var bg = canvas.backgroundColor;
    ctx.appendChild(colorBtn(typeof bg === 'string' ? bg : (bg && bg.colorStops ? bg.colorStops[0].color : '#fff'), 'Background color', function () { PB.openColor(PB.colorFor('bg')); }));
    ctx.appendChild(btn('clapperboard', 'Page animation', function () { PB.openPanel('animate'); }, { label: 'Animate', cls: 'labeled' }));
    var meta = state.pageMeta[state.current] || {};
    ctx.appendChild(btn('timer', 'Page duration in presentations and videos', function (e, b) {
      PB.popover(b, function (p) {
        p.appendChild(slider('Seconds', 1, 30, 0.5, meta.dur || 5, function (v) { state.pageMeta[state.current] = Object.assign({}, state.pageMeta[state.current], { dur: v, durAuto: false }); }, function () { PB.scheduleSave(); PB.emit('meta'); }));
      });
    }, { label: (meta.dur || 5) + 's', cls: 'labeled' }));
  }

  var updateCtx = PB.updateCtx = function () {
    ctx.innerHTML = '';
    if (state.readOnly) return;
    if (PB.cropping) { cropControls(); PB.fillIcons(ctx); return; }
    if (P.brushing()) { brushControls(); PB.fillIcons(ctx); return; }
    if (PB.media.trimming()) { PB.media.trimControls(ctx, btn, sep); PB.fillIcons(ctx); return; }
    var a = PB.active(), objs = PB.deepObjects();
    if (!a && PB.timeline && PB.timeline.selected()) { PB.timeline.trackControls(ctx, btn, sep); PB.fillIcons(ctx); return; }
    if (!a) { pageControls(); PB.fillIcons(ctx); return; }
    var anyText = objs.some(isText), allImg = objs.length && objs.every(isImage);
    var special = objs.length === 1 && a.pbType && /^(chart|table|qr)$/.test(a.pbType);
    if (special) {
      ctx.appendChild(btn('square-pen', 'Edit data', function () { PB.editData(a); }, { label: a.pbType === 'qr' ? 'Edit QR code' : 'Edit data', cls: 'labeled' }));
    } else if (anyText) textControls(objs);
    else if (allImg && objs.length === 1) imageControls(objs);
    else if (!allImg) shapeControls(objs.filter(function (o) { return !isImage(o); }));
    if (!anyText && (allImg || objs.some(function (o) { return !isText(o); }))) {
      ctx.appendChild(sep());
      // A single photo has its shadows and effects in Edit image.
      if (!(allImg && objs.length === 1 && !PB.isVideo(objs[0]))) ctx.appendChild(btn('sparkles', 'Shadows', function () { PB.openPanel('effects'); }, { label: 'Effects', cls: 'labeled' }));
    }
    ctx.appendChild(btn('clapperboard', 'Animate', function () { PB.openPanel('animate'); }, { label: 'Animate', cls: 'labeled' }));
    ctx.appendChild(btn('move', 'Position', function () { PB.openPanel('position'); }, { label: 'Position', cls: 'labeled' }));
    ctx.appendChild(h('span', { class: 'spacer' }));
    if (a.type === 'activeSelection') ctx.appendChild(btn('group', 'Group (Ctrl+G)', function () { PB.toggleGroup(); }, { label: 'Group', cls: 'labeled' }));
    if (a.type === 'group' && !a.pbType) ctx.appendChild(btn('ungroup', 'Ungroup (Ctrl+Shift+G)', function () { PB.toggleGroup(); }, { label: 'Ungroup', cls: 'labeled' }));
    ctx.appendChild(transparencyBtn(objs));
    ctx.appendChild(btn('link', 'Link', function () { PB.openLinkDialog(); }, { on: !!a.pbLink }));
    ctx.appendChild(btn(a.locked ? 'lock' : 'lock-open', a.locked ? 'Unlock' : 'Lock', function () { PB.toggleLock(); updateCtx(); }, { on: !!a.locked }));
    ctx.appendChild(moreBtn());
    PB.fillIcons(ctx);
  };

  /* ---------- Text styling helpers ---------- */
  PB.applyText = function (prop, value) {
    PB.deepObjects().filter(isText).forEach(function (t) {
      if (t.isEditing && t.selectionStart !== t.selectionEnd) {
        var s = {}; s[prop] = value; t.setSelectionStyles(s);
      } else {
        t.set(prop, value);
        if (t.styles) Object.keys(t.styles).forEach(function (line) { Object.keys(t.styles[line]).forEach(function (ch) { delete t.styles[line][ch][prop]; }); });
      }
      t.initDimensions && t.initDimensions(); t.setCoords();
    });
    canvas.requestRenderAll();
  };
  PB.toggleTextStyle = function (kind) {
    var ts = PB.deepObjects().filter(isText); if (!ts.length) return;
    var t = ts[0], st = t.isEditing && t.selectionStart !== t.selectionEnd ? (t.getSelectionStyles()[0] || {}) : {};
    if (kind === 'bold') { var fw = st.fontWeight || t.fontWeight; PB.applyText('fontWeight', (fw === 'bold' || +fw >= 600) ? 'normal' : 'bold'); }
    if (kind === 'italic') PB.applyText('fontStyle', (st.fontStyle || t.fontStyle) === 'italic' ? 'normal' : 'italic');
    if (kind === 'underline') PB.applyText('underline', !(st.underline != null ? st.underline : t.underline));
    if (kind === 'linethrough') PB.applyText('linethrough', !(st.linethrough != null ? st.linethrough : t.linethrough));
    if (kind === 'upper') {
      ts.forEach(function (x) {
        if (x.upperOn) x.set({ text: x.originalText != null ? x.originalText : x.text.toLowerCase(), upperOn: false });
        else x.set({ originalText: x.text, text: x.text.toUpperCase(), upperOn: true });
        x.initDimensions(); x.setCoords();
      });
    }
    canvas.requestRenderAll(); PB.commit(); updateCtx();
  };
  PB.toggleList = function () {
    PB.deepObjects().filter(isText).forEach(function (t) {
      var lines = t.text.split('\n').map(function (l) { return l.replace(/^(• |\d+\. )/, ''); });
      var next = !t.pbList ? 'bullet' : t.pbList === 'bullet' ? 'number' : '';
      t.pbList = next || null;
      t.set('text', lines.map(function (l, i) { return next === 'bullet' ? '• ' + l : next === 'number' ? (i + 1) + '. ' + l : l; }).join('\n'));
      if (next && t.textAlign === 'center') t.set('textAlign', 'left');
      t.initDimensions(); t.setCoords();
    });
    canvas.requestRenderAll(); PB.commit(); updateCtx();
  };

  /* ---------- Font panel ---------- */
  var fontCat = 'All';
  PB.openFonts = function (onPick) {
    PB.openPanel('fonts');
    PB_FONTS.loadPreviews();
    fontPick = onPick || null;
    renderFonts();
    setTimeout(function () { $('#fontSearch').focus(); }, 30);
  };
  var fontPick = null;
  function currentFont() { var t = PB.deepObjects().filter(isText)[0]; return t ? t.fontFamily : ''; }
  function renderFonts() {
    var cats = ['All', 'Sans serif', 'Serif', 'Display', 'Script', 'Handwriting', 'Monospace'];
    var cr = $('#fontCats'); cr.innerHTML = '';
    cats.forEach(function (c) {
      var b = h('button', { class: 'chip' + (c === fontCat ? ' on' : ''), text: c });
      b.addEventListener('click', function () { fontCat = c; renderFonts(); });
      cr.appendChild(b);
    });
    var q = ($('#fontSearch').value || '').toLowerCase();
    var list = $('#fontList'); list.innerHTML = '';
    var cur = currentFont();
    var brandFonts = PB.brand ? [PB.brand.fonts.heading, PB.brand.fonts.subheading, PB.brand.fonts.body].filter(Boolean) : [];
    var recent = (PB.recentFonts || []).filter(function (f) { return brandFonts.indexOf(f) === -1; });
    function row(f, extra) {
      var b = h('button', { class: 'font-row' + (f === cur ? ' on' : '') });
      b.innerHTML = '<span class="fname"></span>' + (extra ? '<span class="muted small">' + extra + '</span>' : '') + (f === cur ? PB.icon('check') : '');
      b.firstChild.textContent = f; b.firstChild.style.fontFamily = '"' + f + '", sans-serif';
      b.addEventListener('click', function () { pickFont(f); });
      list.appendChild(b);
    }
    if (!q && fontCat === 'All') {
      if (brandFonts.length) { list.appendChild(h('h3', { text: 'Brand fonts' })); brandFonts.forEach(function (f) { row(f); }); }
      if (recent.length) { list.appendChild(h('h3', { text: 'Recently used' })); recent.slice(0, 5).forEach(function (f) { row(f); }); }
      list.appendChild(h('h3', { text: 'All fonts' }));
    }
    PB_FONTS.list.forEach(function (f) {
      if (fontCat !== 'All' && f[1] !== fontCat) return;
      if (q && f[0].toLowerCase().indexOf(q) === -1 && f[1].toLowerCase().indexOf(q) === -1) return;
      row(f[0]);
    });
  }
  $('#fontSearch').addEventListener('input', renderFonts);
  PB.recentFonts = [];
  function pickFont(f) {
    PB.recentFonts = [f].concat(PB.recentFonts.filter(function (x) { return x !== f; })).slice(0, 8);
    PB.toast('Loading ' + f + '...', 900);
    PB.loadFont(f).then(function () {
      fabric.util.clearFabricFontCache(f);
      if (fontPick) { fontPick(f); }
      else { PB.applyText('fontFamily', f); PB.commit(); }
      renderFonts(); updateCtx();
    });
  }

  /* ---------- Effects panel ---------- */
  var TEXT_EFFECTS = [
    ['none', 'None'], ['shadow', 'Shadow'], ['lift', 'Lift'], ['hollow', 'Hollow'], ['splice', 'Splice'], ['outline', 'Outline'],
    ['echo', 'Echo'], ['glitch', 'Glitch'], ['neon', 'Neon'], ['background', 'Background'], ['glow', 'Glow'], ['extrude', '3D']
  ];
  var EFFECT_DEFAULTS = {
    shadow: { offset: 20, dir: -45, blur: 10, transparency: 30, color: '#000000' },
    lift: { intensity: 50 },
    hollow: { thickness: 50 },
    splice: { thickness: 50, offset: 25, dir: -45, color: '#ffd60a' },
    outline: { thickness: 40, color: '#000000' },
    echo: { offset: 30, dir: -45, color: '' },
    glitch: { offset: 15, dir: 0, pair: 'cyan-magenta' },
    neon: { intensity: 50 },
    background: { round: 50, spread: 50, transparency: 0, color: '#ffd60a' },
    glow: { size: 50, transparency: 30, color: '#ffd60a' },
    extrude: { depth: 40, dir: -45, color: '' }
  };
  PB.applyTextEffect = function (t, name, opts) {
    var base = PB.textEffectColor(t);
    opts = Object.assign({}, EFFECT_DEFAULTS[name] || {}, opts || {});
    // Reset anything a previous effect set.
    t.set({ shadow: null, stroke: null, strokeWidth: 0, paintFirst: 'fill', pbEffect: null, pbEffectOpts: null });
    if (t.pbBaseFill && (t.fill === '' || t.fill === 'rgba(0,0,0,0)' || t.fill === null)) t.set('fill', t.pbBaseFill);
    t.pbBaseFill = base;
    var fs = t.fontSize;
    if (name === 'none' || !name) { t.set('fill', base); return; }
    t.pbEffect = name; t.pbEffectOpts = opts;
    if (name === 'shadow') {
      var d = (opts.dir) * Math.PI / 180, off = opts.offset * fs / 200;
      t.set('shadow', new fabric.Shadow({ color: PB.rgba(opts.color, 1 - opts.transparency / 100), blur: opts.blur * fs / 100, offsetX: Math.cos(d) * off, offsetY: -Math.sin(d) * off }));
      t.pbEffect = 'shadow';
    } else if (name === 'lift') {
      var k = opts.intensity / 100;
      t.set('shadow', new fabric.Shadow({ color: 'rgba(0,0,0,' + (0.15 + 0.45 * k).toFixed(2) + ')', blur: fs * (0.1 + 0.35 * k), offsetX: 0, offsetY: fs * 0.06 }));
    } else if (name === 'hollow') {
      t.set({ fill: 'rgba(0,0,0,0)', stroke: base, strokeWidth: Math.max(1, opts.thickness / 100 * fs * 0.06), paintFirst: 'fill' });
    } else if (name === 'splice') {
      t.set({ fill: 'rgba(0,0,0,0)', stroke: base, strokeWidth: Math.max(1, opts.thickness / 100 * fs * 0.06) });
    } else if (name === 'outline') {
      t.set({ fill: base, stroke: opts.color, strokeWidth: Math.max(1, opts.thickness / 100 * fs * 0.15), paintFirst: 'stroke', strokeLineJoin: 'round' });
    } else if (name === 'neon') {
      var col = new fabric.Color(base), hsl = col.getSource();
      var light = fabric.Color.fromRgb('rgb(' + Math.round(hsl[0] + (255 - hsl[0]) * 0.55) + ',' + Math.round(hsl[1] + (255 - hsl[1]) * 0.55) + ',' + Math.round(hsl[2] + (255 - hsl[2]) * 0.55) + ')');
      t.set({ fill: '#' + light.toHex(), shadow: new fabric.Shadow({ color: base, blur: fs * (0.15 + 0.5 * opts.intensity / 100), offsetX: 0, offsetY: 0 }) });
    } else if (name === 'glow') {
      t.set('shadow', new fabric.Shadow({ color: PB.rgba(opts.color, 1 - opts.transparency / 100), blur: fs * (0.1 + 0.6 * opts.size / 100), offsetX: 0, offsetY: 0 }));
    } else if (name === 'echo' || name === 'glitch' || name === 'background' || name === 'extrude') {
      t.set('fill', base);
    }
    t.dirty = true;
  };
  function renderEffects() {
    var root = $('#effectsPanel'); root.innerHTML = '';
    var objs = PB.deepObjects();
    if (!objs.length) { root.appendChild(h('p', { class: 'muted', text: 'Select an element to add effects.' })); return; }
    var texts = objs.filter(isText);
    if (texts.length) {
      var t = texts[0], cur = t.pbEffect || 'none';
      if (t.pbBubble && PB.bubbleOptions) PB.bubbleOptions(root, texts, renderEffects);
      root.appendChild(h('h3', { text: 'Style' }));
      var g = h('div', { class: 'effect-grid' });
      TEXT_EFFECTS.forEach(function (e) {
        var b = h('button', { class: 'effect-tile' + (cur === e[0] ? ' on' : '') }, '<span class="fx-prev fx-' + e[0] + '">Ag</span><span>' + e[1] + '</span>');
        b.addEventListener('click', function () {
          texts.forEach(function (x) { PB.applyTextEffect(x, e[0], x.pbEffect === e[0] ? x.pbEffectOpts : null); x.initDimensions(); x.setCoords(); });
          canvas.requestRenderAll(); PB.commit(); renderEffects();
        });
        g.appendChild(b);
      });
      root.appendChild(g);
      if (cur !== 'none') textEffectOptions(root, texts, cur);
      root.appendChild(h('h3', { text: 'Shape' }));
      var sg = h('div', { class: 'effect-grid' });
      var shapeNow = t.pbCurve ? 'curve' : PB.warpOn(t) ? t.pbWarp.type : 'none';
      [['none', 'None'], ['curve', 'Curve'], ['wave', 'Wave'], ['flag', 'Flag'], ['rise', 'Rise'], ['bulge', 'Bulge'], ['pinch', 'Pinch']].forEach(function (s) {
        var b = h('button', { class: 'effect-tile' + (shapeNow === s[0] ? ' on' : ''), title: s[1] },
          '<span class="fx-prev fx-shape fx-' + s[0] + '">' + shapePreview(s[0]) + '</span><span>' + s[1] + '</span>');
        b.addEventListener('click', function () {
          texts.forEach(function (x) {
            if (s[0] === 'curve') { x.pbCurve = x.pbCurve || 50; x.pbWarp = null; }
            else if (s[0] === 'none') { x.pbCurve = 0; x.pbWarp = null; }
            else { x.pbCurve = 0; x.pbWarp = { type: s[0], amount: x.pbWarp && x.pbWarp.amount != null ? x.pbWarp.amount : 50 }; }
            x.initDimensions(); x.setCoords(); x.dirty = true;
          });
          canvas.requestRenderAll(); PB.commit(); renderEffects();
        });
        sg.appendChild(b);
      });
      root.appendChild(sg);
      if (t.pbCurve) {
        root.appendChild(slider('Curve', -100, 100, 1, t.pbCurve, function (v) {
          texts.forEach(function (x) { x.pbCurve = v || 1; x.initDimensions(); x.setCoords(); x.dirty = true; }); canvas.requestRenderAll();
        }, function () { PB.commit(); }));
      } else if (PB.warpOn(t)) {
        root.appendChild(slider('Strength', -100, 100, 1, t.pbWarp.amount == null ? 50 : t.pbWarp.amount, function (v) {
          texts.forEach(function (x) { if (x.pbWarp) { x.pbWarp = { type: x.pbWarp.type, amount: v }; x.initDimensions(); x.setCoords(); x.dirty = true; } }); canvas.requestRenderAll();
        }, function () { PB.commit(); }));
      }
      return;
    }
    var onePhoto = objs.length === 1 && isImage(objs[0]) && !PB.isVideo(objs[0]);
    root.appendChild(h('h3', { text: 'Shadows' }));
    shadowGrid(root, objs, onePhoto ? P.SHADOWS.map(function (s) { return s[0]; }) : SHAPE_SHADOWS, renderEffects);
    shadowOptions(root, objs);
    if (objs.some(function (o) { return isImage(o) && !PB.isVideo(o); })) {
      root.appendChild(h('p', { class: 'muted small' }, 'Filters, effects, adjustments and the background remover are in <b>Edit image</b>.'));
      var eb = h('button', { class: 'btn ghost full', text: 'Edit image' }); eb.addEventListener('click', function () { PB.openPhoto('main'); });
      root.appendChild(eb);
    }
  }
  // A small drawing of each text shape: four letters set along the shape, in SVG.
  function shapePreview(kind) {
    if (kind === 'none') return 'ABCD';
    var letters = 'ABCDE', out = '';
    for (var i = 0; i < 5; i++) {
      var u = (i + 0.5) / 5, x = 8 + u * 64, y = 20, r = 0, sy = 1, d = 2 * u - 1;
      if (kind === 'curve') { var a = (u - 0.5) * 1.6; x = 40 + 34 * Math.sin(a); y = 36 - 30 * Math.cos(a); r = a * 57.3; }
      else if (kind === 'wave') { y = 20 + 7 * Math.sin(u * Math.PI * 3); r = 25 * Math.cos(u * Math.PI * 3); }
      else if (kind === 'flag') { y = 20 + 5 * Math.sin(u * Math.PI * 2); sy = 1 + 0.25 * Math.cos(u * Math.PI * 2); }
      else if (kind === 'rise') { y = 20 - 7 * d; sy = 1 + 0.35 * d; }
      else if (kind === 'bulge') sy = 1 + 0.6 * (1 - d * d);
      else if (kind === 'pinch') sy = 1 - 0.45 * (1 - d * d);
      out += '<text x="0" y="0" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + r.toFixed(1) + ') scale(1 ' + sy.toFixed(2) + ')">' + letters[i] + '</text>';
    }
    return '<svg viewBox="0 0 80 40" width="64" height="32" aria-hidden="true"><g font-size="13" font-weight="800" text-anchor="middle" dominant-baseline="middle" fill="currentColor">' + out + '</g></svg>';
  }
  PB.colorRow = function (label, value, onChange) { return colorRow(label, value, onChange); };
  function colorRow(label, value, onChange) {
    var row = h('label', { class: 'color-row' }, '<span></span>');
    row.firstChild.textContent = label;
    var inp = h('input', { type: 'color' }); inp.value = PB.hex(value || '#000000');
    inp.addEventListener('input', function () { onChange(inp.value); });
    inp.addEventListener('change', function () { PB.commit(); });
    row.appendChild(inp);
    return row;
  }
  function textEffectOptions(root, texts, name) {
    var t = texts[0], o = Object.assign({}, EFFECT_DEFAULTS[name], t.pbEffectOpts || {});
    function upd(k) {
      return function (v) { o[k] = v; texts.forEach(function (x) { PB.applyTextEffect(x, name, o); x.initDimensions(); x.setCoords(); }); canvas.requestRenderAll(); };
    }
    var box = h('div', { class: 'fx-opts' });
    var defs = {
      shadow: [['offset', 'Offset', 0, 100], ['dir', 'Direction', -180, 180], ['blur', 'Blur', 0, 100], ['transparency', 'Transparency', 0, 100], ['color', 'Color']],
      lift: [['intensity', 'Intensity', 0, 100]],
      hollow: [['thickness', 'Thickness', 1, 100]],
      splice: [['thickness', 'Thickness', 1, 100], ['offset', 'Offset', 0, 100], ['dir', 'Direction', -180, 180], ['color', 'Color']],
      outline: [['thickness', 'Thickness', 1, 100], ['color', 'Color']],
      echo: [['offset', 'Offset', 0, 100], ['dir', 'Direction', -180, 180], ['color', 'Color']],
      glitch: [['offset', 'Offset', 0, 100], ['dir', 'Direction', -180, 180]],
      neon: [['intensity', 'Intensity', 0, 100]],
      background: [['round', 'Roundness', 0, 100], ['spread', 'Spread', 0, 100], ['transparency', 'Transparency', 0, 100], ['color', 'Color']],
      glow: [['size', 'Size', 0, 100], ['transparency', 'Transparency', 0, 100], ['color', 'Color']],
      extrude: [['depth', 'Depth', 0, 100], ['dir', 'Direction', -180, 180], ['color', 'Side color']]
    }[name] || [];
    defs.forEach(function (d) {
      if (d[0] === 'color') box.appendChild(colorRow(d[1], o.color || (name === 'extrude' ? PB.shade(PB.textEffectColor(t), -0.38) : PB.textEffectColor(t)), upd('color')));
      else box.appendChild(slider(d[1], d[2], d[3], 1, o[d[0]], upd(d[0]), PB.commit));
    });
    if (name === 'glitch') {
      var seg = h('div', { class: 'seg' });
      [['cyan-magenta', 'Cyan and pink'], ['blue-red', 'Blue and red']].forEach(function (p) {
        var b = h('button', { text: p[1] }); if (o.pair === p[0]) b.classList.add('on');
        b.addEventListener('click', function () { upd('pair')(p[0]); PB.commit(); renderEffects(); });
        seg.appendChild(b);
      });
      box.appendChild(seg);
    }
    root.appendChild(box);
  }

  /* ---------- Position panel ---------- */
  function renderPosition() {
    var root = $('#positionPanel'); root.innerHTML = '';
    var a = PB.active();
    var tabs = h('div', { class: 'seg tabs' }, '<button class="on" data-t="arrange">Arrange</button><button data-t="layers">Layers</button>');
    root.appendChild(tabs);
    var body = h('div'); root.appendChild(body);
    function arrange() {
      body.innerHTML = '';
      if (!a) { body.appendChild(h('p', { class: 'muted', text: 'Select an element to arrange it.' })); return; }
      var g = h('div', { class: 'grid2' });
      [['bring-to-front', 'Forward', 'forward'], ['send-to-back', 'Backward', 'backward'], ['arrow-up', 'To front', 'front'], ['arrow-down', 'To back', 'back']].forEach(function (x) {
        var b = h('button', { class: 'btn ghost small' }, PB.icon(x[0]) + x[1]); b.addEventListener('click', function () { PB.arrange(x[2]); });
        g.appendChild(b);
      });
      body.appendChild(h('h3', { text: 'Layer order' })); body.appendChild(g);
      var multi = a.type === 'activeSelection';
      body.appendChild(h('h3', { text: multi ? 'Align elements' : 'Align to page' }));
      var g2 = h('div', { class: 'grid2' });
      [['align-start-horizontal', 'Top', 'top'], ['align-start-vertical', 'Left', 'left'], ['align-center-horizontal', 'Middle', 'vcenter'], ['align-center-vertical', 'Center', 'hcenter'], ['align-end-horizontal', 'Bottom', 'bottom'], ['align-end-vertical', 'Right', 'right']].forEach(function (x) {
        var b = h('button', { class: 'btn ghost small' }, PB.icon(x[0]) + x[1]); b.addEventListener('click', function () { PB.alignToPage(x[2]); });
        g2.appendChild(b);
      });
      body.appendChild(g2);
      if (multi) {
        body.appendChild(h('h3', { text: 'Space evenly' }));
        var g3 = h('div', { class: 'grid2' });
        [['align-vertical-distribute-center', 'Vertically', 'v'], ['align-horizontal-distribute-center', 'Horizontally', 'h']].forEach(function (x) {
          var b = h('button', { class: 'btn ghost small' }, PB.icon(x[0]) + x[1]); b.addEventListener('click', function () { PB.distribute(x[2]); });
          g3.appendChild(b);
        });
        body.appendChild(g3);
      }
      body.appendChild(h('h3', { text: 'Advanced' }));
      var adv = h('div', { class: 'adv-grid' });
      function num(label, get, set) {
        var l = h('label', { class: 'field' }, '<span></span><input type="number">');
        l.firstChild.textContent = label;
        var inp = l.lastChild; inp.value = Math.round(get());
        inp.addEventListener('change', function () { var x = PB.active(); if (!x || isNaN(+inp.value)) return; set(x, +inp.value); x.setCoords(); canvas.requestRenderAll(); PB.commit(); });
        adv.appendChild(l);
        return inp;
      }
      var ratio = true;
      var wIn = num('Width', function () { return a.getScaledWidth(); }, function (x, v) {
        if (v < 1) return;
        if (x.type === 'textbox') { x.set('width', v / x.scaleX); x.initDimensions(); return; }
        var r = v / x.getScaledWidth(); x.set('scaleX', x.scaleX * r); if (ratio) x.set('scaleY', x.scaleY * r);
        hIn.value = Math.round(x.getScaledHeight());
      });
      var hIn = num('Height', function () { return a.getScaledHeight(); }, function (x, v) {
        if (v < 1 || x.type === 'textbox') return;
        var r = v / x.getScaledHeight(); x.set('scaleY', x.scaleY * r); if (ratio) x.set('scaleX', x.scaleX * r);
        wIn.value = Math.round(x.getScaledWidth());
      });
      var xIn = num('X', function () { return a.left; }, function (x, v) { x.set('left', v); });
      var yIn = num('Y', function () { return a.top; }, function (x, v) { x.set('top', v); });
      var rIn = num('Rotate', function () { return a.angle || 0; }, function (x, v) { x.rotate(v); });
      var lock = h('label', { class: 'check' }, '<input type="checkbox" checked> Lock aspect ratio');
      lock.firstChild.addEventListener('change', function () { ratio = this.checked; });
      body.appendChild(adv); body.appendChild(lock);
      PB.on('geometry', function () { if (PB.currentPanel() !== 'position' || !document.body.contains(wIn)) return; var x = PB.active(); if (!x) return; wIn.value = Math.round(x.getScaledWidth()); hIn.value = Math.round(x.getScaledHeight()); xIn.value = Math.round(x.left); yIn.value = Math.round(x.top); rIn.value = Math.round(x.angle || 0); });
    }
    function layers() { body.innerHTML = ''; var ul = h('ul', { class: 'layer-list' }); body.appendChild(ul); renderLayerList(ul); }
    $$('button', tabs).forEach(function (b) {
      b.addEventListener('click', function () { $$('button', tabs).forEach(function (q) { q.classList.toggle('on', q === b); }); if (b.getAttribute('data-t') === 'arrange') arrange(); else layers(); });
    });
    arrange();
  }

  /* ---------- Edit image panel: tools, filters, effects, shadows and adjustments ---------- */
  PB.rebuildFilters = function (img) { P.refresh(img); };
  var photoView = 'main', photoFor = null, fxSel = null, ceSel = null, region = 'all', regionBusy = null;
  var VIEWS = { main: 'Edit image', filters: 'Filters', effects: 'Effects', shadows: 'Shadows', adjust: 'Adjust', expand: 'Expand' };
  var ADJ_GROUPS = [
    ['White balance', [['temperature', 'Temperature'], ['tint', 'Tint']]],
    ['Light', [['brightness', 'Brightness'], ['contrast', 'Contrast'], ['highlights', 'Highlights'], ['shadows', 'Shadows'], ['whites', 'Whites'], ['blacks', 'Blacks']]],
    ['Color', [['vibrance', 'Vibrance'], ['saturation', 'Saturation'], ['hue', 'Hue']]],
    ['Texture', [['clarity', 'Clarity'], ['sharpness', 'Sharpness']]],
    ['Vignette', [['vignette', 'Vignette']]]
  ];
  var SHAPE_SHADOWS = ['none', 'glow', 'drop', 'outline'];
  // The photo being edited: the selected one, or the one being cropped or brushed.
  function editImg() {
    var b = P.brushState(); if (b) return b.img;
    var c = PB.cropImage && PB.cropImage(); if (c) return c;
    var objs = PB.deepObjects();
    return objs.length === 1 && isImage(objs[0]) ? objs[0] : null;
  }
  PB.editImage = editImg;
  PB.openPhoto = function (view) {
    photoView = view || 'main';
    if (PB.currentPanel() === 'adjust') { renderAdjust(); $('.panel-body').scrollTop = 0; } else PB.openPanel('adjust');
  };
  // The panel's back arrow steps out of a sub-page before it closes the panel.
  PB.panelBack = function () {
    if (PB.currentPanel() === 'adjust' && photoView !== 'main') { setView('main'); return true; }
    return false;
  };
  function setView(v) { photoView = v; renderAdjust(); $('.panel-body').scrollTop = 0; }

  // Thumbnails render a few per frame so the panel opens at once.
  var thumbQueue = [], thumbRaf = 0;
  function queueThumb(holder, img, change) {
    thumbQueue.push({ holder: holder, img: img, change: change });
    if (!thumbRaf) thumbRaf = requestAnimationFrame(runThumbs);
  }
  function runThumbs() {
    thumbRaf = 0;
    var t0 = performance.now();
    while (thumbQueue.length && performance.now() - t0 < 14) {
      var j = thumbQueue.shift();
      if (!document.body.contains(j.holder)) continue;
      var c = P.thumb(j.img, j.change, 120);
      if (c) { c.className = 'pthumb-c'; j.holder.innerHTML = ''; j.holder.appendChild(c); }
    }
    if (thumbQueue.length) thumbRaf = requestAnimationFrame(runThumbs);
  }
  function sectionHead(root, title, onAll) {
    var hd = h('div', { class: 'psec-head' }, '<h3></h3>');
    hd.firstChild.textContent = title;
    if (onAll) { var a = h('button', { class: 'link-btn', text: 'See all' }); a.addEventListener('click', onAll); hd.appendChild(a); }
    root.appendChild(hd);
  }
  function thumbTile(label, on, img, change, onClick, cls) {
    var b = h('button', { class: 'ptile' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), title: label }, '<span class="pthumb"></span><span class="plabel"></span>');
    b.lastChild.textContent = label;
    if (img && change) queueThumb(b.firstChild, img, change);
    b.addEventListener('click', onClick);
    return b;
  }
  function toggleRow(label, on, onChange) {
    var row = h('label', { class: 'toggle-row' }, '<span></span><input type="checkbox" class="switch">');
    row.firstChild.textContent = label;
    var cb = row.lastChild; cb.checked = !!on;
    cb.addEventListener('change', function () { onChange(cb.checked); });
    return row;
  }
  function done(img) { P.refresh(img); if (PB.cropping) PB.refreshCropGhost(); PB.commit(); renderAdjust(); }

  /* Filters */
  function curFilter(img) { return (img.pbFilter && img.pbFilter.id) || 'none'; }
  function setFilter(img, id) {
    var k = img.pbFilter && img.pbFilter.k ? img.pbFilter.k : 100;
    img.pbFilter = id === 'none' ? null : { id: id, k: k };
    done(img);
  }
  function filterIntensity(root, img, sticky) {
    if (curFilter(img) === 'none') return;
    var s = slider('Intensity', 0, 100, 1, img.pbFilter.k == null ? 100 : img.pbFilter.k, function (v) {
      img.pbFilter = { id: img.pbFilter.id, k: v }; P.preview(img);
    }, function () { PB.commit(); });
    if (sticky) s.classList.add('sticky-opt');
    root.appendChild(s);
  }
  function filterTile(img, f) {
    return thumbTile(f.name, curFilter(img) === f.id, img, { pbFilter: { id: f.id, k: 100 } }, function () { setFilter(img, f.id); });
  }
  function viewFilters(root, img) {
    filterIntensity(root, img, true);
    var g = h('div', { class: 'photo-grid' });
    P.FILTERS.forEach(function (f) { g.appendChild(filterTile(img, f)); });
    root.appendChild(g);
  }

  /* Effects */
  function fxOf(img, id) { return img.pbFx && img.pbFx[id]; }
  function fxIsOn(img, id) { var f = fxOf(img, id); return !!(f && f.k > 0); }
  function setFx(img, id, val) {
    var fx = Object.assign({}, img.pbFx || {});
    if (val) fx[id] = val; else delete fx[id];
    img.pbFx = Object.keys(fx).length ? fx : null;
  }
  function effectDef(id) { return P.EFFECTS.filter(function (e) { return e.id === id; })[0]; }
  function pickEffect(img, id, tile) {
    var e = effectDef(id);
    if (fxIsOn(img, id)) {
      if (fxSel === id && photoView === 'effects') { setFx(img, id, null); fxSel = null; done(img); return; }
      fxSel = id; setView('effects'); return;
    }
    var go = function () { setFx(img, id, Object.assign({}, e.def)); fxSel = id; P.refresh(img); PB.commit(); if (photoView === 'effects') renderAdjust(); else setView('effects'); };
    if (e.subject && !img.pbSubject) {
      if (tile) tile.classList.add('working');
      P.findSubject(img).then(go, function () { renderAdjust(); });
      return;
    }
    go();
  }
  // Each tile previews its effect on its own, on top of the photo's filter and adjustments.
  function effectChange(e) { var fx = {}; fx[e.id] = Object.assign({}, e.def); return { pbFx: fx }; }
  function effectTile(img, e) {
    var b = thumbTile(e.name, fxIsOn(img, e.id), img, effectChange(e), function () { pickEffect(img, e.id, b); }, fxSel === e.id ? 'sel' : '');
    return b;
  }
  function effectOptions(root, img, id) {
    var f = fxOf(img, id), e = effectDef(id); if (!f || !e) return;
    var box = h('div', { class: 'fx-opts' });
    box.appendChild(h('h4', { text: e.name }));
    function upd(key) { return function (v) { var n = Object.assign({}, fxOf(img, id)); n[key] = v; setFx(img, id, n); P.preview(img); }; }
    if (id === 'duotone') {
      var sw = h('div', { class: 'duo-grid' });
      P.DUOTONES.forEach(function (pair) {
        var b = h('button', { class: 'duo' + (f.a === pair[0] && f.b === pair[1] ? ' sel' : ''), title: 'Use these colors' });
        b.style.background = 'linear-gradient(135deg,' + pair[0] + ' 0 50%,' + pair[1] + ' 50% 100%)';
        b.addEventListener('click', function () { setFx(img, id, Object.assign({}, fxOf(img, id), { a: pair[0], b: pair[1] })); done(img); });
        sw.appendChild(b);
      });
      box.appendChild(sw);
      box.appendChild(colorRow('Highlights', f.b, upd('b')));
      box.appendChild(colorRow('Shadows', f.a, upd('a')));
    }
    if (id === 'focus') box.appendChild(h('p', { class: 'muted small', text: 'Keeps the main subject sharp and blurs what is behind it.' }));
    box.appendChild(slider(id === 'focus' ? 'Blur intensity' : 'Intensity', 0, 100, 1, f.k, upd('k'), function () { PB.commit(); }));
    if (id === 'screen') box.appendChild(slider('Dot size', 0, 100, 1, f.size == null ? 30 : f.size, upd('size'), function () { PB.commit(); }));
    if (id === 'poster') box.appendChild(slider('Colors', 2, 10, 1, f.levels || 4, upd('levels'), function () { PB.commit(); }));
    var rm = h('button', { class: 'btn ghost small full', text: 'Remove effect' });
    rm.addEventListener('click', function () { setFx(img, id, null); fxSel = null; done(img); });
    box.appendChild(rm);
    root.appendChild(box);
  }
  function viewEffects(root, img) {
    if (fxSel && !fxOf(img, fxSel)) fxSel = null;
    if (!fxSel) { var on = P.EFFECTS.filter(function (e) { return fxIsOn(img, e.id); })[0]; if (on) fxSel = on.id; }
    var g = h('div', { class: 'photo-grid' });
    // Auto focus needs the subject of each frame, so videos do not get it.
    P.EFFECTS.forEach(function (e) { if (!(PB.isVideo(img) && e.id === 'focus')) g.appendChild(effectTile(img, e)); });
    root.appendChild(g);
    root.appendChild(h('p', { class: 'muted small', text: 'Click an effect to add it, click it again to remove it. Effects can be combined.' }));
    if (fxSel) effectOptions(root, img, fxSel);
  }

  /* Shadows (photos get every kind; shapes the ones that follow their outline) */
  function shadowName(o) { return o.pbEffect || (o.shadow ? 'drop' : 'none'); }
  function shadowGrid(root, objs, names, refresh) {
    var cur = shadowName(objs[0]);
    var g = h('div', { class: 'photo-grid' });
    P.SHADOWS.forEach(function (s) {
      if (names.indexOf(s[0]) < 0) return;
      var b = h('button', { class: 'ptile' + (cur === s[0] ? ' on' : ''), title: s[1] }, '<span class="pthumb sh-prev sh-' + s[0] + '"></span><span class="plabel"></span>');
      b.lastChild.textContent = s[1];
      b.addEventListener('click', function () {
        objs.forEach(function (x) { P.applyShadow(x, s[0], x.pbEffect === s[0] ? P.shadowOpts(x, s[0]) : null); });
        canvas.requestRenderAll(); PB.commit(); refresh();
      });
      g.appendChild(b);
    });
    root.appendChild(g);
  }
  function shadowOptions(root, objs) {
    var o = objs[0], name = shadowName(o), ctrl = P.SHADOW_CTRL[name];
    if (!ctrl || !o.pbEffect) return;
    var opts = P.shadowOpts(o, name), box = h('div', { class: 'fx-opts' });
    function apply() { objs.forEach(function (x) { P.applyShadow(x, name, Object.assign({}, opts)); }); canvas.requestRenderAll(); }
    ctrl.forEach(function (c) {
      if (c[0] === 'color') box.appendChild(colorRow(c[1], opts.color, function (v) { opts.color = v; apply(); }));
      else box.appendChild(slider(c[1], c[2], c[3], 1, Math.round(opts[c[0]] || 0), function (v) { opts[c[0]] = v; apply(); }, function () { PB.commit(); }));
    });
    root.appendChild(box);
  }
  function viewShadows(root, img) {
    shadowGrid(root, [img], P.SHADOWS.map(function (s) { return s[0]; }), renderAdjust);
    shadowOptions(root, [img]);
  }

  /* Adjust */
  function regionVals(img, r) { return (r === 'all' ? img.pbAdjust : img.pbRegions && img.pbRegions[r]) || {}; }
  function setRegionVal(img, r, k, v) {
    if (r === 'all') { img.pbAdjust = Object.assign({}, img.pbAdjust || {}); img.pbAdjust[k] = v; return; }
    var regs = Object.assign({}, img.pbRegions || {});
    regs[r] = Object.assign({}, regs[r] || {}); regs[r][k] = v;
    img.pbRegions = regs;
  }
  function pickRegion(img, r) {
    if (P.brushing() === 'area' && r !== 'area') P.endBrush(true);
    if ((r === 'fg' || r === 'bg') && !img.pbSubject) {
      regionBusy = r; renderAdjust();
      P.findSubject(img).then(function () { regionBusy = null; region = r; done(img); }, function () { regionBusy = null; renderAdjust(); });
      return;
    }
    region = r;
    if (r === 'area' && !img.pbArea && !P.brushing()) { P.startBrush(img, 'area', 'paint'); return; }
    renderAdjust();
  }
  function colorEdit(root, img) {
    var cols = P.colors(img, 6); if (!cols.length) return;
    root.appendChild(h('h4', { text: 'Color edit' }));
    var find = function (c) { return (img.pbColorEdit || []).filter(function (x) { return x.c === c; })[0]; };
    var row = h('div', { class: 'ce-row' });
    cols.forEach(function (c) {
      var ent = find(c), b = h('button', { class: 'swatch' + (ceSel === c ? ' sel' : '') + (ent && (ent.h || ent.s || ent.l) ? ' edited' : ''), title: 'Change this color in the photo' });
      b.style.background = c;
      b.addEventListener('click', function () { ceSel = ceSel === c ? null : c; renderAdjust(); });
      row.appendChild(b);
    });
    root.appendChild(row);
    if (!ceSel || cols.indexOf(ceSel) < 0) { root.appendChild(h('p', { class: 'muted small', text: 'Pick a color from the photo to change it.' })); return; }
    var cur = find(ceSel) || {}, box = h('div', { class: 'ce-box' });
    function upd(k) {
      return function (v) {
        var e = Object.assign({ c: ceSel, h: 0, s: 0, l: 0 }, find(ceSel) || {}); e[k] = v;
        img.pbColorEdit = (img.pbColorEdit || []).filter(function (x) { return x.c !== ceSel; }).concat([e]).slice(-6);
        P.preview(img);
      };
    }
    box.appendChild(slider('Hue', -100, 100, 1, cur.h || 0, upd('h'), function () { PB.commit(); }));
    box.appendChild(slider('Saturation', -100, 100, 1, cur.s || 0, upd('s'), function () { PB.commit(); }));
    box.appendChild(slider('Brightness', -100, 100, 1, cur.l || 0, upd('l'), function () { PB.commit(); }));
    var rs = h('button', { class: 'link-btn', text: 'Reset this color' });
    rs.addEventListener('click', function () { img.pbColorEdit = (img.pbColorEdit || []).filter(function (x) { return x.c !== ceSel; }); if (!img.pbColorEdit.length) img.pbColorEdit = null; done(img); });
    box.appendChild(rs);
    root.appendChild(box);
  }
  function viewAdjust(root, img) {
    if (PB.isVideo(img)) region = 'all';
    var seg = h('div', { class: 'seg tabs small region-seg' });
    if (PB.isVideo(img)) seg.hidden = true;
    [['all', 'Whole image'], ['fg', 'Foreground'], ['bg', 'Background'], ['area', 'Brush']].forEach(function (r) {
      var b = h('button', { text: r[1], title: { all: 'Adjust the whole photo', fg: 'Adjust only the main subject', bg: 'Adjust everything behind the subject', area: 'Paint the area to adjust' }[r[0]] });
      if (region === r[0]) b.classList.add('on');
      if (regionBusy === r[0]) b.classList.add('working');
      b.addEventListener('click', function () { pickRegion(img, r[0]); });
      seg.appendChild(b);
    });
    root.appendChild(seg);
    if (regionBusy) root.appendChild(h('p', { class: 'muted small', text: 'Finding the subject in the photo...' }));
    if (region === 'area') {
      var brushing = P.brushing() === 'area';
      root.appendChild(h('p', { class: 'muted small', text: brushing ? 'Paint over the part to adjust, then move the sliders. Press Done above the page when finished.' : 'The sliders change only the area you brushed.' }));
      if (!brushing) {
        var eb = h('button', { class: 'btn ghost small full' }, PB.icon('brush') + '<span>Edit the brushed area</span>');
        eb.addEventListener('click', function () { P.startBrush(img, 'area', 'paint'); });
        root.appendChild(eb);
      }
    } else if (region !== 'all') {
      root.appendChild(h('p', { class: 'muted small', text: region === 'fg' ? 'The sliders change only the main subject.' : 'The sliders change only what is behind the subject.' }));
    } else {
      root.appendChild(toggleRow('Auto adjust', !!img.pbAuto, function (on) { img.pbAuto = on ? P.autoValues(img) : null; done(img); }));
    }
    var vals = regionVals(img, region);
    ADJ_GROUPS.forEach(function (g) {
      if (g[0] === 'Vignette' && region !== 'all') return;
      root.appendChild(h('h3', { text: g[0] }));
      g[1].forEach(function (k) {
        var v = k[0] === 'sharpness' ? (vals.sharpness || vals.sharpen || 0) : (vals[k[0]] || 0);
        root.appendChild(slider(k[1], -100, 100, 1, v, function (x) { setRegionVal(img, region, k[0], x); P.preview(img); }, function () { PB.commit(); }));
      });
      if (g[0] === 'Color' && region === 'all') {
        colorEdit(root, img);
        root.appendChild(toggleRow('Invert colors', !!img.pbInvert, function (on) { img.pbInvert = on; done(img); }));
      }
    });
    var reset = h('button', { class: 'btn ghost small full', text: region === 'all' ? 'Reset adjustments' : 'Reset this selection' });
    reset.addEventListener('click', function () {
      if (region === 'all') { img.pbAdjust = null; img.pbAuto = null; img.pbColorEdit = null; img.pbInvert = false; ceSel = null; }
      else { var regs = Object.assign({}, img.pbRegions || {}); delete regs[region]; img.pbRegions = Object.keys(regs).length ? regs : null; }
      done(img);
    });
    root.appendChild(reset);
  }

  /* Main page */
  function viewMain(root, img) {
    var tools = h('div', { class: 'photo-tools' });
    function tool(icon, label, title, fn, on) {
      var b = h('button', { class: 'ptool' + (on ? ' on' : ''), title: title }, PB.icon(icon) + '<span></span>');
      b.lastChild.textContent = label; b.addEventListener('click', fn); tools.appendChild(b);
    }
    var cut = !!img.pbMask;
    if (PB.isVideo(img)) {
      // Videos: the edits that can be drawn on every frame.
      tool('sliders-horizontal', 'Adjust', 'Light, color, texture and more', function () { setView('adjust'); });
      tool('crop', 'Crop', 'Crop', function () { PB.startCrop(img); });
    } else {
    tool('wand-sparkles', 'BG remover', cut ? 'Erase or restore parts of the cut-out' : 'Remove the background', function () { P.removeBackground(img); }, cut);
    tool('eraser', 'Erase', 'Erase parts of the photo with a brush', function () { P.startBrush(img, 'alpha', 'erase'); });
    if (P.heal) {
      tool('sparkles', 'Magic eraser', 'Brush over an object or blemish and it disappears', function () { P.startBrush(img, 'heal', 'paint'); });
      tool('maximize', 'Expand', 'Make the photo bigger and fill the new edges', function () { setView('expand'); });
      tool('scan-text', 'Grab text', 'Turn the text in this photo into text you can edit', function () { P.grabText(img); });
      tool('zoom-in', 'Upscale', 'Double the resolution of this photo', function () { P.upscale(img); });
    }
    tool('sliders-horizontal', 'Adjust', 'Light, color, texture and more', function () { setView('adjust'); });
    tool('crop', 'Crop', 'Crop and straighten', function () { PB.startCrop(img); });
    tool('image', 'Set as BG', 'Make this photo the page background', function () { PB.setImageAsBackground(img); });
    if (cut) tool('undo-2', 'Restore BG', 'Bring the removed background back', function () { P.restoreBackground(img); });
    if (img.pbOrigSrc && PB.restoreOriginal) tool('undo-2', 'Original', 'Restore the photo from before an older background removal', function () { PB.restoreOriginal(img); });
    }
    root.appendChild(tools);

    sectionHead(root, 'Filters', function () { setView('filters'); });
    var cur = curFilter(img), picks = ['none', 'natural', 'vivid', 'warm'];
    if (picks.indexOf(cur) < 0) picks[3] = cur;
    var fr = h('div', { class: 'photo-grid row4' });
    picks.forEach(function (id) { fr.appendChild(filterTile(img, P.FILTERS.filter(function (f) { return f.id === id; })[0])); });
    root.appendChild(fr);
    filterIntensity(root, img);

    sectionHead(root, 'Effects', function () { setView('effects'); });
    var active = P.EFFECTS.filter(function (e) { return fxIsOn(img, e.id); }).map(function (e) { return e.id; });
    var ef = active.concat(['duotone', PB.isVideo(img) ? 'grain' : 'focus', 'blur', 'screen'].filter(function (id) { return active.indexOf(id) < 0; })).slice(0, 4);
    var er = h('div', { class: 'photo-grid row4' });
    ef.forEach(function (id) { er.appendChild(effectTile(img, effectDef(id))); });
    root.appendChild(er);

    sectionHead(root, 'Shadows', function () { setView('shadows'); });
    var cs = shadowName(img), sp = ['none', 'glow', 'drop', 'outline'];
    if (sp.indexOf(cs) < 0) sp[3] = cs;
    shadowGrid(root, [img], sp, function () { if (img.pbEffect) setView('shadows'); else renderAdjust(); });
    root.lastChild.classList.add('row4');

    sectionHead(root, 'Adjust', function () { setView('adjust'); });
    root.appendChild(toggleRow('Auto adjust', !!img.pbAuto, function (on) { img.pbAuto = on ? P.autoValues(img) : null; done(img); }));
    var more = h('button', { class: 'btn ghost small full' }, PB.icon('sliders-horizontal') + '<span>Light, color and texture</span>');
    more.addEventListener('click', function () { setView('adjust'); });
    root.appendChild(more);

    var edited = img.pbAdjust || img.pbAuto || img.pbFilter || img.pbFx || img.pbColorEdit || img.pbRegions || img.pbInvert;
    if (edited) {
      var reset = h('button', { class: 'btn ghost small full reset-all', text: 'Reset photo edits' });
      reset.addEventListener('click', function () {
        ['pbAdjust', 'pbAuto', 'pbFilter', 'pbFx', 'pbColorEdit', 'pbRegions'].forEach(function (k) { img[k] = null; });
        img.pbInvert = false; fxSel = null; ceSel = null; region = 'all';
        done(img); PB.toast('Photo edits reset.');
      });
      root.appendChild(reset);
    }
  }

  function renderAdjust() {
    var root = $('#adjustPanel'); root.innerHTML = ''; thumbQueue = [];
    var img = editImg();
    if (img !== photoFor) { photoFor = img; region = 'all'; fxSel = null; ceSel = null; regionBusy = null; }
    if (PB.currentPanel() === 'adjust') $('#panelTitle').textContent = VIEWS[photoView] || 'Edit image';
    if (!img) { root.appendChild(h('p', { class: 'muted', text: 'Select a photo to edit it.' })); return; }
    if (img.pbEmpty) { root.appendChild(h('p', { class: 'muted', text: 'Add a photo to this frame first: pick one in Photos or Uploads, or drop one onto it.' })); return; }
    P.migrate(img);
    ({ main: viewMain, filters: viewFilters, effects: viewEffects, shadows: viewShadows, adjust: viewAdjust, expand: function (r, im) { P.expandView(r, im, h, function () { setView('main'); }); } }[photoView] || viewMain)(root, img);
    PB.fillIcons(root);
  }
  PB.renderAdjust = renderAdjust;
  PB.on('photo', function () { if (PB.currentPanel() === 'adjust') renderAdjust(); updateCtx(); });
  PB.on('brush', function () { updateCtx(); if (PB.currentPanel() === 'adjust') renderAdjust(); });

  /* ---------- Floating toolbar ---------- */
  var fb = $('#floatbar');
  function placeFloatbar() {
    var a = PB.active();
    if (!a || PB.cropping || (a.isEditing) || state.readOnly) { fb.hidden = true; return; }
    a.setCoords();
    var br = a.getBoundingRect(); // viewport coords inside canvas element
    var cEl = canvas.upperCanvasEl.getBoundingClientRect(), stage = $('#stage').getBoundingClientRect();
    fb.hidden = false;
    var x = cEl.left - stage.left + br.left + br.width / 2 - fb.offsetWidth / 2;
    var y = cEl.top - stage.top + br.top - fb.offsetHeight - 52;
    if (y < 4) y = cEl.top - stage.top + br.top + br.height + 40;
    fb.style.left = Math.max(4, Math.min(stage.width - fb.offsetWidth - 4, x)) + 'px';
    fb.style.top = Math.max(4, y) + 'px';
    var lockB = fb.querySelector('[data-fb="lock"]');
    lockB.innerHTML = PB.icon(a.locked ? 'lock' : 'lock-open'); lockB.title = a.locked ? 'Unlock' : 'Lock';
  }
  PB.placeFloatbar = placeFloatbar;
  fb.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fb]'); if (!b) return;
    var k = b.getAttribute('data-fb');
    if (k === 'dup') PB.duplicate();
    if (k === 'lock') { PB.toggleLock(); updateCtx(); }
    if (k === 'del') PB.deleteSelection();
    if (k === 'more') { var r = b.getBoundingClientRect(); PB.showContextMenu(r.left, r.bottom + 6); }
    placeFloatbar();
  });
  // Page thumbnails render this canvas with another zoom: only follow renders of the page itself.
  canvas.on('after:render', function (e) { if (e && e.ctx && e.ctx !== canvas.contextContainer) return; if (!fb.hidden || PB.active()) placeFloatbar(); });
  canvas.on('mouse:down', function () { fb.classList.add('dim'); });
  canvas.on('mouse:up', function () { fb.classList.remove('dim'); placeFloatbar(); });
  $('#scroller').addEventListener('scroll', function () { placeFloatbar(); });

  /* HUD showing size and angle while transforming. */
  var hud = $('#hud');
  canvas.on('object:rotating', function (e) { showHud(e, Math.round(((e.target.angle % 360) + 360) % 360) + '°'); });
  canvas.on('object:scaling', function (e) { var t = e.target; showHud(e, 'w ' + Math.round(t.getScaledWidth()) + '  h ' + Math.round(t.getScaledHeight())); });
  canvas.on('mouse:up', function () { hud.hidden = true; });
  function showHud(e, text) {
    if (!e.e) return;
    var stage = $('#stage').getBoundingClientRect();
    hud.textContent = text; hud.hidden = false;
    hud.style.left = (e.e.clientX - stage.left + 16) + 'px'; hud.style.top = (e.e.clientY - stage.top + 18) + 'px';
  }

  /* ---------- Context menu ---------- */
  PB.showContextMenu = function (x, y) {
    var m = $('#ctxMenu'), a = PB.active();
    m.innerHTML = '';
    function item(icon, label, fn, kbd, disabled) {
      var b = h('button', null, PB.icon(icon) + '<span>' + label + '</span>' + (kbd ? '<kbd>' + kbd + '</kbd>' : ''));
      if (disabled) b.disabled = true;
      b.addEventListener('click', function () { m.hidden = true; fn(); });
      m.appendChild(b);
    }
    function hr() { m.appendChild(h('hr')); }
    if (a) {
      item('copy', 'Copy', PB.copySelection, 'Ctrl+C');
      item('clipboard-paste', 'Paste', PB.pasteClipboard, 'Ctrl+V', !PB.hasClipboard());
      item('copy-plus', 'Duplicate', PB.duplicate, 'Ctrl+D');
      item('trash-2', 'Delete', PB.deleteSelection, 'Del');
      hr();
      item('paintbrush', 'Copy style', PB.copyStyle, 'Ctrl+Alt+C');
      item('paint-bucket', 'Paste style', PB.pasteStyle, 'Ctrl+Alt+V');
      hr();
      item('bring-to-front', 'Bring forward', function () { PB.arrange('forward'); }, 'Ctrl+]');
      item('arrow-up', 'Bring to front', function () { PB.arrange('front'); }, 'Ctrl+Alt+]');
      item('send-to-back', 'Send backward', function () { PB.arrange('backward'); }, 'Ctrl+[');
      item('arrow-down', 'Send to back', function () { PB.arrange('back'); }, 'Ctrl+Alt+[');
      item('align-center-vertical', 'Align to page', function () { PB.openPanel('position'); });
      hr();
      if (a.type === 'activeSelection') item('group', 'Group', PB.toggleGroup, 'Ctrl+G');
      if (a.type === 'group' && !a.pbType) item('ungroup', 'Ungroup', PB.toggleGroup, 'Ctrl+Shift+G');
      item(a.locked ? 'lock-open' : 'lock', a.locked ? 'Unlock' : 'Lock', function () { PB.toggleLock(); updateCtx(); }, 'Alt+Shift+L');
      item('link', 'Link', PB.openLinkDialog, 'Ctrl+K');
      hr();
      item('clapperboard', 'Animate', function () { PB.openPanel('animate'); if (PB.animateTab) PB.animateTab('element'); });
      item('timer', 'Show timing', function () { if (PB.timeline) PB.timeline.showTiming(a.type === 'activeSelection' ? a.getObjects() : [a]); });
      if (isImage(a)) { hr(); item('crop', 'Crop image', function () { PB.startCrop(a); }); item('image', 'Set image as background', function () { PB.setImageAsBackground(a); }); }
    } else {
      item('clipboard-paste', 'Paste', PB.pasteClipboard, 'Ctrl+V', !PB.hasClipboard());
      item('scan', 'Select all', PB.selectAll, 'Ctrl+A');
      hr();
      item('plus', 'Add page', function () { PB.addPage(); }, 'Ctrl+Enter');
      item('copy', 'Duplicate page', function () { PB.duplicatePage(state.current); });
      item('trash-2', 'Delete page', function () { PB.deletePage(state.current); });
      if (canvas.getObjects().some(function (o) { return o.pbIsBg; })) item('image', 'Detach image from background', function () {
        var bg = canvas.getObjects().filter(function (o) { return o.pbIsBg; })[0];
        bg.set({ pbIsBg: false, selectable: true, evented: true }); PB.setLocked(bg, false); canvas.setActiveObject(bg); canvas.requestRenderAll(); PB.commit();
      });
      hr();
      item('ruler', state.showRulers ? 'Hide rulers' : 'Show rulers', function () { PB.toggleRulers(); }, 'Shift+R');
    }
    m.hidden = false;
    var w = m.offsetWidth, hh = m.offsetHeight;
    m.style.left = Math.min(x, window.innerWidth - w - 8) + 'px';
    m.style.top = Math.min(y, window.innerHeight - hh - 8) + 'px';
  };
  canvas.on('mouse:down', function (e) {
    if (e.button === 3 && e.e) {
      if (e.target && !e.target.locked && canvas.getActiveObjects().indexOf(e.target) === -1 && e.target.selectable !== false) { canvas.setActiveObject(e.target); canvas.requestRenderAll(); }
      if (!e.target) { canvas.discardActiveObject(); canvas.requestRenderAll(); }
      PB.showContextMenu(e.e.clientX, e.e.clientY);
    }
  });
  $('#scroller').addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- Link dialog ---------- */
  PB.openLinkDialog = function () {
    var a = PB.active(); if (!a) return;
    $('#linkUrl').value = a.pbLink || '';
    $('#dlgLink').showModal(); setTimeout(function () { $('#linkUrl').focus(); }, 30);
  };
  $('#linkSave').addEventListener('click', function () {
    var a = PB.active(), v = $('#linkUrl').value.trim();
    if (a) { if (v && !/^(https?:|mailto:|tel:)/i.test(v)) v = 'https://' + v; a.pbLink = v || null; PB.commit(); }
    $('#dlgLink').close(); updateCtx();
  });
  $('#linkRemove').addEventListener('click', function () { var a = PB.active(); if (a) { a.pbLink = null; PB.commit(); } $('#dlgLink').close(); updateCtx(); });

  /* ---------- Layers ---------- */
  var EYE = PB.icon('eye'), EYE_OFF = PB.icon('eye-off'), LOCK = PB.icon('lock'), UNLOCK = PB.icon('lock-open');
  function layerName(o) {
    if (isText(o)) return (o.text || 'Text').replace(/\s+/g, ' ').slice(0, 40);
    return o.name || ({ rect: 'Rectangle', circle: 'Circle', triangle: 'Triangle', polygon: 'Shape', path: 'Shape', line: 'Line', image: 'Image', group: 'Group' }[o.type] || o.type);
  }
  function renderLayerList(list) {
    list.innerHTML = '';
    var objs = canvas.getObjects().filter(function (o) { return !o.excludeFromExport; }), sel = PB.selected();
    if (!objs.length) { list.innerHTML = '<li class="muted">Nothing on this page yet.</li>'; return; }
    objs.slice().reverse().forEach(function (o) {
      var li = h('li', { class: 'layer-item' + (sel.indexOf(o) > -1 ? ' selected' : '') + (o.visible === false ? ' hidden-layer' : '') });
      li.draggable = true;
      var thumb = '';
      try { thumb = o.toDataURL({ multiplier: Math.min(1, 72 / Math.max(o.getScaledWidth(), o.getScaledHeight(), 1)) / state.zoom }); } catch (e) { /* ignore */ }
      li.innerHTML = '<span class="thumb" style="background-image:url(' + thumb + ')"></span><span class="lname"></span>' +
        '<button class="icon-btn" data-l="vis" title="Show or hide">' + (o.visible === false ? EYE_OFF : EYE) + '</button>' +
        '<button class="icon-btn" data-l="lock" title="Lock or unlock">' + (o.locked ? LOCK : UNLOCK) + '</button>';
      li.querySelector('.lname').textContent = layerName(o);
      li.addEventListener('click', function (e) {
        var b = e.target.closest('[data-l]');
        if (b && b.getAttribute('data-l') === 'vis') { o.visible = o.visible === false; if (!o.visible) canvas.discardActiveObject(); canvas.requestRenderAll(); PB.commit(); return; }
        if (b && b.getAttribute('data-l') === 'lock') { PB.setLocked(o, !o.locked); if (o.pbIsBg && !o.locked) o.set({ pbIsBg: false, selectable: true, evented: true }); canvas.requestRenderAll(); PB.commit(); return; }
        if (o.visible === false || o.selectable === false) return;
        canvas.setActiveObject(o); canvas.requestRenderAll();
      });
      li.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-layer', String(canvas.getObjects().indexOf(o))); });
      li.addEventListener('dragover', function (e) { e.preventDefault(); });
      li.addEventListener('drop', function (e) {
        e.preventDefault();
        var from = +e.dataTransfer.getData('text/x-layer'), to = canvas.getObjects().indexOf(o);
        var moving = canvas.getObjects()[from];
        if (moving && from !== to) { canvas.discardActiveObject(); canvas.moveTo(moving, to); canvas.requestRenderAll(); PB.commit(); }
      });
      list.appendChild(li);
    });
  }
  var refreshLayers = PB.debounce(function () {
    if (PB.currentPanel() === 'layers') renderLayerList($('#layerList'));
    if (PB.currentPanel() === 'position') { var ul = $('#positionPanel .layer-list'); if (ul) renderLayerList(ul); }
  }, 150);

  /* ---------- Pages strip, page tools, grid view, notes ---------- */
  function renderPageStrip() {
    var strip = $('#pageStrip'); strip.innerHTML = '';
    state.pages.forEach(function (_, i) {
      var b = h('div', { class: 'page-thumb' + (i === state.current ? ' active' : ''), title: 'Page ' + (i + 1), draggable: 'true' });
      b.style.aspectRatio = PB.W() + ' / ' + PB.H();
      b.innerHTML = (state.thumbs[i] ? '<img alt="" src="' + state.thumbs[i] + '">' : '') + '<span class="pnum">' + (i + 1) + '</span>';
      b.addEventListener('click', function () { if (i !== state.current) PB.gotoPage(i); });
      b.addEventListener('contextmenu', function (e) {
        e.preventDefault(); if (i !== state.current) PB.gotoPage(i);
        setTimeout(function () { canvas.discardActiveObject(); PB.showContextMenu(e.clientX, e.clientY - 200); }, 60);
      });
      b.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-page', String(i)); });
      b.addEventListener('dragover', function (e) { e.preventDefault(); b.classList.add('drop'); });
      b.addEventListener('dragleave', function () { b.classList.remove('drop'); });
      b.addEventListener('drop', function (e) { e.preventDefault(); b.classList.remove('drop'); var from = +e.dataTransfer.getData('text/x-page'); if (!isNaN(from)) PB.movePage(from, i); });
      strip.appendChild(b);
    });
    var add = h('button', { class: 'page-add', title: 'Add page (Ctrl+Enter)' }, PB.icon('plus'));
    add.addEventListener('click', function () { PB.addPage(); });
    strip.appendChild(add);
    $('#pageCount').textContent = (state.current + 1) + ' / ' + state.pages.length;
    $('#pageLabel').textContent = 'Page ' + (state.current + 1) + (state.pageMeta[state.current] && state.pageMeta[state.current].title ? ' - ' + state.pageMeta[state.current].title : '');
    var act = strip.querySelector('.active'); if (act) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('#notesText').value = (state.pageMeta[state.current] || {}).notes || '';
    if (!$('#gridView').hidden) renderGridView();
  }
  PB.renderPageStrip = renderPageStrip;
  PB.on('thumb', function (i) {
    var img = $$('#pageStrip .page-thumb')[i];
    if (img && state.thumbs[i]) { var im = img.querySelector('img'); if (im) im.src = state.thumbs[i]; else renderPageStrip(); }
    var g = $$('#gridViewBody .gv-page')[i]; if (g && state.thumbs[i]) { var gi = g.querySelector('img'); if (gi) gi.src = state.thumbs[i]; }
  });
  $('#pageTools').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pt]'); if (!b) return;
    var k = b.getAttribute('data-pt');
    if (k === 'up') { PB.movePage(state.current, state.current - 1); renderPageStrip(); }
    if (k === 'down') { PB.movePage(state.current, state.current + 1); renderPageStrip(); }
    if (k === 'dup') PB.duplicatePage(state.current);
    if (k === 'del') PB.deletePage(state.current);
    if (k === 'add') PB.addPage();
  });
  $('#btnAddPageBelow').addEventListener('click', function () { PB.addPage(); });
  function renderGridView() {
    var body = $('#gridViewBody'); body.innerHTML = '';
    state.pages.forEach(function (_, i) {
      var c = h('div', { class: 'gv-page' + (i === state.current ? ' active' : ''), draggable: 'true' });
      c.innerHTML = '<div class="gv-img" style="aspect-ratio:' + PB.W() + '/' + PB.H() + '">' + (state.thumbs[i] ? '<img alt="" src="' + state.thumbs[i] + '">' : '') + '</div><span>' + (i + 1) + '</span>';
      c.addEventListener('click', function () { if (i !== state.current) PB.gotoPage(i); $$('.gv-page', body).forEach(function (x, j) { x.classList.toggle('active', j === i); }); });
      c.addEventListener('dblclick', function () { $('#gridView').hidden = true; });
      c.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/x-page', String(i)); });
      c.addEventListener('dragover', function (e) { e.preventDefault(); });
      c.addEventListener('drop', function (e) { e.preventDefault(); var from = +e.dataTransfer.getData('text/x-page'); if (!isNaN(from)) { PB.movePage(from, i); renderPageStrip(); } });
      body.appendChild(c);
    });
    var add = h('button', { class: 'gv-add' }, PB.icon('plus') + 'Add page');
    add.addEventListener('click', function () { PB.addPage(); });
    body.appendChild(add);
  }
  $('#btnGridView').addEventListener('click', function () { $('#gridView').hidden = false; PB.fillIcons($('#gridView')); renderGridView(); });
  $('#gridViewClose').addEventListener('click', function () { $('#gridView').hidden = true; });
  $('#btnPagesToggle').addEventListener('click', function () { document.body.classList.toggle('pages-hidden'); });
  $('#btnNotes').addEventListener('click', function () { var n = $('#notesPanel'); n.hidden = !n.hidden; $('#btnNotes').classList.toggle('on', !n.hidden); if (!n.hidden) $('#notesText').focus(); });
  $('#notesText').addEventListener('input', function () { state.pageMeta[state.current] = Object.assign({}, state.pageMeta[state.current], { notes: this.value }); PB.scheduleSave(); });

  /* ---------- Wire events to UI refreshes ---------- */
  function onSelect() {
    updateCtx(); placeFloatbar(); refreshLayers();
    if (PB.replaceTarget && PB.active() !== PB.replaceTarget) PB.replaceTarget = null;
    var p = PB.currentPanel();
    if (p === 'effects') renderEffects();
    if (p === 'position') renderPosition();
    if (p === 'adjust') renderAdjust();
    if (p === 'color') renderColorPanel();
    if (p === 'animate' && PB.renderAnimate) PB.renderAnimate();
    if (p === 'fonts') renderFonts();
    if (p === 'data' && PB.renderDataPanel) PB.renderDataPanel();
    // Context pages that need a selection close when it goes away.
    if (PB.cropping || P.brushing()) { /* the photo is still being edited */ }
    else if (!PB.active() && /^(effects|position|adjust|fonts|data)$/.test(p)) PB.closeCtxPanel();
    else if (p === 'adjust' && !editImg()) PB.closeCtxPanel();
  }
  PB.on('select', onSelect);
  PB.on('change', function () { refreshLayers(); if (!PB.cropping) updateCtx(); });
  PB.on('page', function () { renderPageStrip(); updateCtx(); });
  PB.on('crop', function () { updateCtx(); placeFloatbar(); });
  PB.on('video', function () { if (!PB.cropping && !P.brushing()) updateCtx(); });
  PB.on('panel', function (name) {
    if (name === 'effects') renderEffects();
    if (name === 'position') renderPosition();
    if (name === 'adjust') renderAdjust();
    if (name === 'layers') renderLayerList($('#layerList'));
    if (name === 'animate' && PB.renderAnimate) PB.renderAnimate();
  });
  PB.on('load', function () { renderPageStrip(); });

  /* ---------- Rail and panel header ---------- */
  $$('.rail-btn').forEach(function (b) { b.addEventListener('click', function () { PB.togglePanel(b.getAttribute('data-panel')); }); });
  $('#panelBack').addEventListener('click', function () { if (!PB.panelBack()) PB.closeCtxPanel(); });
  $('#panelClose').addEventListener('click', PB.closeCtxPanel);

  /* ---------- Keyboard shortcuts ---------- */
  PB.SHORTCUTS = [
    ['Ctrl+Z', 'Undo'], ['Ctrl+Y or Ctrl+Shift+Z', 'Redo'], ['Ctrl+C / Ctrl+V / Ctrl+X', 'Copy, paste, cut'], ['Ctrl+D', 'Duplicate'],
    ['Delete', 'Delete'], ['Ctrl+A', 'Select all'], ['Ctrl+G / Ctrl+Shift+G', 'Group, ungroup'], ['Alt+Shift+L', 'Lock or unlock'],
    ['Ctrl+] / Ctrl+[', 'Bring forward, send backward'], ['Ctrl+Alt+] / Ctrl+Alt+[', 'Bring to front, send to back'],
    ['Ctrl+Alt+C / Ctrl+Alt+V', 'Copy style, paste style'], ['Arrows', 'Nudge (Shift for 10px)'], ['T', 'Add text'], ['R', 'Add rectangle'],
    ['C', 'Add circle'], ['L', 'Add line'], ['D', 'Draw'], ['Ctrl+B / I / U', 'Bold, italic, underline'], ['Ctrl+Shift+K', 'Uppercase'],
    ['Ctrl+Shift+L / E / R / J', 'Align text left, center, right, justify'], ['Ctrl+Shift+, / .', 'Smaller, larger text'], ['Ctrl+K', 'Add link'],
    ['Ctrl+Enter', 'Add page'], ['Ctrl+F', 'Find and replace'], ['Shift+R', 'Rulers and guides'], ['Ctrl+Alt+P', 'Present'],
    ['Ctrl + / Ctrl -', 'Zoom in, zoom out'], ['Ctrl+0', 'Zoom to fit'], ['Ctrl + scroll', 'Zoom'], ['Alt + drag', 'Move without snapping'],
    ['Enter or double-click', 'Edit text, crop image'], ['Esc', 'Deselect, finish crop'], ['Ctrl+S', 'Save project file'], ['?', 'Show shortcuts']
  ];
  document.addEventListener('keydown', function (e) {
    if (state.readOnly || !$('#home').hidden || !$('#present').hidden) return;
    var tag = (e.target.tagName || '').toLowerCase(), itype = (e.target.type || '').toLowerCase();
    if (document.querySelector('dialog[open]')) return;
    if (tag === 'textarea' && e.target !== (PB.active() || {}).hiddenTextarea) return;
    if (e.target.isContentEditable) return;
    if (tag === 'input' && /^(text|number|search|email|url)$/.test(itype)) return;
    if ((tag === 'input' || tag === 'select') && /^(arrow|enter| )/i.test(e.key)) return;
    if (P.brushing()) return;
    var a = PB.active(), mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (PB.cropping) {
      if (k === 'enter') { e.preventDefault(); PB.endCrop(true); }
      if (k === 'escape') { e.preventDefault(); PB.endCrop(false); }
      return;
    }
    if (a && a.isEditing) {
      if (k === 'escape' && e.target !== a.hiddenTextarea) { a.exitEditing(); canvas.requestRenderAll(); }
      if (mod && !e.shiftKey && (k === 'b' || k === 'i' || k === 'u')) { e.preventDefault(); PB.toggleTextStyle(k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline'); }
      return;
    }
    var textSel = PB.deepObjects().some(isText);
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); PB.undo(); }
    else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); PB.redo(); }
    else if (mod && e.altKey && k === 'c') { e.preventDefault(); PB.copyStyle(); }
    else if (mod && e.altKey && k === 'v') { e.preventDefault(); PB.pasteStyle(); }
    else if (mod && e.altKey && k === 'p') { e.preventDefault(); if (PB.present) PB.present(state.current); }
    else if (mod && e.altKey && (e.code === 'BracketRight')) { e.preventDefault(); PB.arrange('front'); }
    else if (mod && e.altKey && (e.code === 'BracketLeft')) { e.preventDefault(); PB.arrange('back'); }
    else if (mod && e.code === 'BracketRight') { e.preventDefault(); PB.arrange('forward'); }
    else if (mod && e.code === 'BracketLeft') { e.preventDefault(); PB.arrange('backward'); }
    else if (mod && k === 'c') { PB.copySelection(); }
    else if (mod && k === 'x') { PB.copySelection(); PB.deleteSelection(); }
    else if (mod && k === 'd') { e.preventDefault(); PB.duplicate(); }
    else if (mod && k === 'g') { e.preventDefault(); PB.toggleGroup(); }
    else if (mod && k === 'a') { e.preventDefault(); PB.selectAll(); }
    else if (mod && k === 's') { e.preventDefault(); if (PB.saveProjectFile) PB.saveProjectFile(); }
    else if (mod && k === 'f') { e.preventDefault(); if (PB.openFind) PB.openFind(); }
    else if (mod && k === 'k') { e.preventDefault(); PB.openLinkDialog(); }
    else if (mod && k === 'enter') { e.preventDefault(); PB.addPage(); }
    else if (mod && (k === '=' || k === '+')) { e.preventDefault(); PB.setZoom(state.zoom * 1.2); }
    else if (mod && k === '-') { e.preventDefault(); PB.setZoom(state.zoom / 1.2); }
    else if (mod && k === '0') { e.preventDefault(); PB.zoomFit(); }
    else if (mod && textSel && (k === 'b' || k === 'i' || k === 'u')) { e.preventDefault(); PB.toggleTextStyle(k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline'); }
    else if (mod && e.shiftKey && textSel && k === 'k') { e.preventDefault(); PB.toggleTextStyle('upper'); }
    else if (mod && e.shiftKey && textSel && /^[lerj]$/.test(k)) {
      e.preventDefault(); var map = { l: 'left', e: 'center', r: 'right', j: 'justify' };
      PB.deepObjects().filter(isText).forEach(function (t) { t.set('textAlign', map[k]); t.initDimensions(); }); canvas.requestRenderAll(); PB.commit(); updateCtx();
    }
    else if (mod && e.shiftKey && textSel && (e.key === '<' || e.key === '>' || e.key === ',' || e.key === '.')) {
      e.preventDefault(); var t0 = PB.deepObjects().filter(isText)[0], up = e.key === '>' || e.key === '.';
      PB.applyText('fontSize', Math.max(1, Math.round(t0.fontSize * (up ? 1.1 : 1 / 1.1)))); PB.commit(); updateCtx();
    }
    else if (e.altKey && e.shiftKey && k === 'l') { e.preventDefault(); PB.toggleLock(); updateCtx(); }
    else if (k === 'delete' || k === 'backspace') { if (a) { e.preventDefault(); PB.deleteSelection(); } }
    else if (k === 'escape') { if (PB.drawing && PB.stopDrawing) PB.stopDrawing(); canvas.discardActiveObject(); canvas.requestRenderAll(); PB.closePopover(); }
    else if (k === 'enter' && a) {
      e.preventDefault();
      if (isText(a) && !a.locked) { a.enterEditing(); a.selectAll(); canvas.requestRenderAll(); }
      else if (isImage(a)) PB.startCrop(a);
    }
    else if (!mod && !e.altKey && e.shiftKey && k === 'r') { e.preventDefault(); PB.toggleRulers && PB.toggleRulers(); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 't') { PB.addTextPreset('body'); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 's' && a && PB.isVideo(a)) { e.preventDefault(); PB.media.split(a); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 'r') { PB.quickShape && PB.quickShape('rect'); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 'c') { PB.quickShape && PB.quickShape('circle'); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 'l') { PB.quickShape && PB.quickShape('line'); }
    else if (!mod && !e.altKey && !e.shiftKey && k === 'd') { PB.openPanel('draw'); PB.startDrawing && PB.startDrawing(); }
    else if (e.key === '?') { PB.showShortcuts(); }
    else if (k.indexOf('arrow') === 0 && a) {
      e.preventDefault(); var d = e.shiftKey ? 10 : 1;
      PB.nudge(k === 'arrowleft' ? -d : k === 'arrowright' ? d : 0, k === 'arrowup' ? -d : k === 'arrowdown' ? d : 0);
    }
    else if (k === 'pagedown' || (k === 'arrowdown' && !a && e.altKey)) { if (state.current < state.pages.length - 1) PB.gotoPage(state.current + 1); }
    else if (k === 'pageup') { if (state.current > 0) PB.gotoPage(state.current - 1); }
  });
  PB.showShortcuts = function () {
    var g = $('#shortcutGrid'); g.innerHTML = '';
    PB.SHORTCUTS.forEach(function (s) { g.appendChild(h('div', { class: 'sc' }, '<kbd></kbd><span></span>')); var el = g.lastChild; el.firstChild.textContent = s[0]; el.lastChild.textContent = s[1]; });
    $('#dlgShortcuts').showModal();
  };
  // Close buttons inside dialogs.
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) d.close(); if (e.target === d) d.close(); });
  });

  PB.fillIcons();
})();
