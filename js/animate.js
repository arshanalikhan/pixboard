/* Pixboard animation: element and page animations, page transitions, the Animate panel,
 * previews on the page and full screen presentation mode.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state, h = PB.h;
  var isText = PB.isText;

  /* ---------- Catalog ---------- */
  var ANIMS = [
    { id: 'none', name: 'None' },
    { id: 'rise', name: 'Rise', dirs: ['up', 'down', 'left', 'right'], dir: 'up' },
    { id: 'pan', name: 'Pan', dirs: ['right', 'left', 'up', 'down'], dir: 'right' },
    { id: 'fade', name: 'Fade' },
    { id: 'drift', name: 'Drift', dirs: ['left', 'right', 'up', 'down'], dir: 'left', dur: 1.6 },
    { id: 'pop', name: 'Pop' },
    { id: 'wipe', name: 'Wipe', dirs: ['right', 'left', 'up', 'down'], dir: 'right' },
    { id: 'baseline', name: 'Baseline', dirs: ['up', 'down'], dir: 'up' },
    { id: 'tumble', name: 'Tumble' },
    { id: 'zoom', name: 'Zoom in' },
    { id: 'stomp', name: 'Stomp' },
    { id: 'bounce', name: 'Bounce', dur: 1.1 },
    { id: 'spin', name: 'Spin' },
    { id: 'block', name: 'Block', dur: 1.1 },
    { id: 'flicker', name: 'Flicker', dur: 1.2 },
    { id: 'typewriter', name: 'Typewriter', dur: 1.6 },
    { id: 'breathe', name: 'Breathe', loop: true },
    { id: 'photozoom', name: 'Slow zoom', loop: true },
    { id: 'wiggle', name: 'Wiggle', loop: true }
  ];
  var BY_ID = {};
  ANIMS.forEach(function (a) { BY_ID[a.id] = a; });
  var TRANSITIONS = [['none', 'None'], ['dissolve', 'Dissolve'], ['slide', 'Slide'], ['push', 'Push'], ['wipe', 'Wipe'], ['circle', 'Circle'],
    ['zoom', 'Zoom'], ['dip', 'Dip to black']];
  PB.ANIMS = ANIMS; PB.TRANSITIONS = TRANSITIONS;

  /* ---------- Easing ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  PB.ease = { outCubic: outCubic, inOut: inOut };

  /* ---------- Per frame state ---------- */
  function baseOf(o) {
    return {
      left: o.left, top: o.top, scaleX: o.scaleX, scaleY: o.scaleY, angle: o.angle || 0, opacity: o.opacity == null ? 1 : o.opacity,
      center: o.getCenterPoint(), box: o.getBoundingRect(true, true), text: isText(o) ? o.text : null, clipPath: o.clipPath || null
    };
  }
  function reset(o, b) {
    o.left = b.left; o.top = b.top; o.scaleX = b.scaleX; o.scaleY = b.scaleY; o.angle = b.angle; o.opacity = b.opacity;
    o.clipPath = b.clipPath;
    if (b.text != null && o.text !== b.text) o.set('text', b.text);
    o.dirty = true;
  }
  function scaleAbout(o, b, s) {
    s = Math.max(0.001, s);
    o.scaleX = b.scaleX * s; o.scaleY = b.scaleY * s;
    o.setPositionByOrigin(b.center, 'center', 'center');
  }
  function clipRect(x, y, w, hh) {
    return new fabric.Rect({ left: x, top: y, width: Math.max(0.01, w), height: Math.max(0.01, hh), originX: 'left', originY: 'top', absolutePositioned: true });
  }
  function dirVec(dir) {
    return dir === 'down' ? [0, -1] : dir === 'left' ? [1, 0] : dir === 'right' ? [-1, 0] : [0, 1];
  }

  /* Put one animated element in its state at time t (seconds since the page appeared). */
  function applyFrame(it, t, pageDur, overlays) {
    var o = it.o, b = it.b, a = it.a, def = BY_ID[a.type] || {};
    reset(o, b);
    var dur = a.dur || def.dur || 0.8, delay = a.delay || 0;
    var p = clamp((t - delay) / dur), e = outCubic(p), D = it.dist, dir = a.dir || def.dir;
    var type = a.type;
    if (type === 'typewriter' && b.text == null) type = 'wipe';
    if (!def.loop && t < delay) { o.opacity = 0; return; }
    if (!def.loop && p >= 1 && type !== 'block') return;
    var fade = clamp(p * 1.8);
    var box = b.box, padX = box.width * 0.25 + 20, padY = box.height * 0.25 + 20;
    switch (type) {
      case 'fade': o.opacity = b.opacity * inOut(p); break;
      case 'rise': case 'pan': case 'drift': {
        var v = dirVec(dir), dist = type === 'drift' ? D * 0.5 : type === 'pan' ? D * 1.4 : D;
        o.left = b.left + v[0] * dist * (1 - e); o.top = b.top + v[1] * dist * (1 - e);
        o.opacity = b.opacity * fade; break;
      }
      case 'pop': scaleAbout(o, b, Math.max(0.01, outBack(p))); o.opacity = b.opacity * clamp(p * 3); break;
      case 'zoom': scaleAbout(o, b, 0.55 + 0.45 * e); o.opacity = b.opacity * fade; break;
      case 'stomp': scaleAbout(o, b, 1 + 1.4 * (1 - outCubic(p))); o.opacity = b.opacity * clamp(p * 2.5); break;
      case 'tumble':
        o.angle = b.angle - 30 * (1 - e); scaleAbout(o, b, 0.8 + 0.2 * e); o.opacity = b.opacity * fade; break;
      case 'spin': o.angle = b.angle - 200 * (1 - e); scaleAbout(o, b, Math.max(0.01, e)); break;
      case 'bounce': o.top = b.top - D * 2.2 * (1 - outBounce(p)); o.opacity = b.opacity * clamp(p * 6); break;
      case 'wipe': {
        var x = box.left - padX, y = box.top - padY, w = box.width + padX * 2, hh = box.height + padY * 2;
        if (dir === 'right') o.clipPath = clipRect(x, y, padX + box.width * inOut(p), hh);
        else if (dir === 'left') o.clipPath = clipRect(box.left + box.width * (1 - inOut(p)), y, box.width * inOut(p) + padX, hh);
        else if (dir === 'down') o.clipPath = clipRect(x, y, w, padY + box.height * inOut(p));
        else o.clipPath = clipRect(x, box.top + box.height * (1 - inOut(p)), w, box.height * inOut(p) + padY);
        break;
      }
      case 'baseline': {
        o.clipPath = clipRect(box.left - padX, box.top, box.width + padX * 2, box.height);
        o.top = b.top + (dir === 'down' ? -1 : 1) * box.height * (1 - e); break;
      }
      case 'block': {
        var col = isText(o) ? PB.textEffectColor(o) : (a.color || PB.ACCENT);
        if (p < 0.5) { o.opacity = 0; overlays.push({ x: box.left, y: box.top, w: box.width * inOut(p * 2), h: box.height, color: col }); }
        else if (p < 1) { var q = inOut((p - 0.5) * 2); overlays.push({ x: box.left + box.width * q, y: box.top, w: box.width * (1 - q), h: box.height, color: col }); }
        break;
      }
      case 'flicker': {
        var steps = [0, 0.9, 0.1, 1, 0.25, 1, 0.6, 1];
        o.opacity = b.opacity * steps[Math.min(steps.length - 1, Math.floor(p * steps.length))]; break;
      }
      case 'typewriter': {
        var n = Math.round(b.text.length * p);
        if (n < b.text.length) o.set('text', b.text.slice(0, n));
        break;
      }
      case 'breathe': scaleAbout(o, b, 1 + 0.06 * (0.5 - 0.5 * Math.cos(Math.PI * 2 * Math.max(0, t - delay) / 2.6))); break;
      case 'photozoom': scaleAbout(o, b, 1 + 0.15 * clamp((t - delay) / Math.max(1, pageDur - delay))); break;
      case 'wiggle': o.angle = b.angle + 5 * Math.sin(Math.PI * 2 * Math.max(0, t - delay) / 0.9); o.setPositionByOrigin(b.center, 'center', 'center'); break;
    }
  }

  /* Elements to animate on a page: their own animation, or the page animation with a stagger. */
  PB.pageAnimItems = function (cv, meta) {
    var items = [], order = 0, dist = Math.min(PB.W(), PB.H()) * 0.12;
    var pa = meta && meta.anim && meta.anim.type && meta.anim.type !== 'none' ? meta.anim : null;
    cv.getObjects().forEach(function (o) {
      if (o.excludeFromExport || o.visible === false) return;
      var a = o.anim && o.anim.type && o.anim.type !== 'none' ? o.anim : null;
      if (!a && pa && !o.pbIsBg) { a = Object.assign({}, pa, { delay: (pa.delay || 0) + Math.min(order * 0.15, 1.5) }); order++; }
      if (!a) return;
      items.push({ o: o, a: a, dist: dist, b: baseOf(o) });
    });
    return items;
  };
  function timing(items) {
    var end = 0, loop = false;
    items.forEach(function (it) {
      var def = BY_ID[it.a.type] || {};
      if (def.loop) loop = true;
      else end = Math.max(end, (it.a.delay || 0) + (it.a.dur || def.dur || 0.8));
    });
    return { end: end, loop: loop };
  }
  function drawOverlays(ctx, overlays, m) {
    if (!overlays.length) return;
    ctx.save(); ctx.setTransform(m, 0, 0, m, 0, 0);
    overlays.forEach(function (ov) { ctx.fillStyle = ov.color; ctx.fillRect(ov.x, ov.y, ov.w, ov.h); });
    ctx.restore();
  }

  /* A player renders one page at any point in time on its own canvas. */
  PB.makePlayer = function (i, scale, opts) {
    opts = opts || {};
    var W = PB.W(), H = PB.H(), meta = state.pageMeta[i] || {};
    var json = JSON.parse(i === state.current ? PB.snapshot() : state.pages[i]);
    if (!json.background) json.background = '#ffffff';
    return new Promise(function (resolve) {
      var el = document.createElement('canvas');
      var sc = new fabric.StaticCanvas(el, { width: Math.max(1, Math.round(W * scale)), height: Math.max(1, Math.round(H * scale)), enableRetinaScaling: false, renderOnAddRemove: false });
      var done = false;
      var finish = function () {
        if (done) return; done = true;
        sc.setZoom(scale);
        PB.fixupObjects(sc);
        var items = PB.pageAnimItems(sc, meta), tm = timing(items), overlays = [];
        var player = {
          el: el, sc: sc, index: i, scale: scale, items: items, animEnd: tm.end, hasLoop: tm.loop,
          duration: meta.dur || opts.defaultDur || 5, links: PB.pageLinks(i),
          renderAt: function (t) {
            overlays.length = 0;
            for (var k = 0; k < items.length; k++) applyFrame(items[k], t, player.duration, overlays);
            sc.renderAll();
            drawOverlays(sc.getContext(), overlays, scale);
          },
          dispose: function () { try { sc.dispose(); } catch (e) { /* ignore */ } }
        };
        player.renderAt(opts.at || 0);
        resolve(player);
      };
      try { sc.loadFromJSON(json, finish); } catch (e) { finish(); }
      setTimeout(finish, 15000);
    });
  };

  /* Draw a page frame, with the transition from the previous page when there is one. */
  PB.composite = function (ctx, cur, prev, trans, t, r) {
    var tr = trans && trans.type && trans.type !== 'none' && prev ? trans : null;
    var td = tr ? (tr.dur || 0.7) : 0, p = td ? clamp(t / td) : 1, e = inOut(p);
    ctx.save();
    if (!tr || p >= 1) { ctx.drawImage(cur, r.x, r.y, r.w, r.h); ctx.restore(); return; }
    var x = r.x, y = r.y, w = r.w, hh = r.h;
    ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
    switch (tr.type) {
      case 'dissolve': ctx.drawImage(prev, x, y, w, hh); ctx.globalAlpha = e; ctx.drawImage(cur, x, y, w, hh); break;
      case 'slide': ctx.drawImage(prev, x, y, w, hh); ctx.drawImage(cur, x + w * (1 - e), y, w, hh); break;
      case 'push': ctx.drawImage(prev, x - w * e, y, w, hh); ctx.drawImage(cur, x + w * (1 - e), y, w, hh); break;
      case 'wipe': ctx.drawImage(prev, x, y, w, hh); ctx.beginPath(); ctx.rect(x, y, w * e, hh); ctx.clip(); ctx.drawImage(cur, x, y, w, hh); break;
      case 'circle':
        ctx.drawImage(prev, x, y, w, hh); ctx.beginPath(); ctx.arc(x + w / 2, y + hh / 2, Math.max(0.1, Math.sqrt(w * w + hh * hh) / 2 * e), 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(cur, x, y, w, hh); break;
      case 'zoom': {
        ctx.drawImage(prev, x, y, w, hh); ctx.globalAlpha = e; var s = 0.8 + 0.2 * e;
        ctx.drawImage(cur, x + w * (1 - s) / 2, y + hh * (1 - s) / 2, w * s, hh * s); break;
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
  PB.previewAnimation = function (onlyObjects) {
    PB.stopPreview();
    if (PB.cropping) return;
    var items = PB.pageAnimItems(canvas, state.pageMeta[state.current]);
    if (onlyObjects) items = items.filter(function (it) { return onlyObjects.indexOf(it.o) > -1; });
    if (!items.length) return;
    var sel = PB.active(), single = sel && sel.type !== 'activeSelection' ? sel : null;
    canvas.discardActiveObject();
    items.forEach(function (it) { it.b = baseOf(it.o); });
    var tm = timing(items), end = Math.max(tm.end, tm.loop ? 3 : 0) + 0.25, t0 = performance.now(), overlays = [];
    preview = { items: items, sel: single, raf: 0 };
    PB.previewing = true;
    (function step() {
      if (!preview) return;
      var t = (performance.now() - t0) / 1000;
      overlays.length = 0;
      items.forEach(function (it) { applyFrame(it, t, 5, overlays); });
      canvas.renderAll();
      drawOverlays(canvas.getContext(), overlays, state.zoom * canvas.getRetinaScaling());
      if (t < end) preview.raf = requestAnimationFrame(step); else PB.stopPreview();
    })();
  };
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

  /* ---------- Animate panel ---------- */
  var animTab = null;
  function animTile(def, on, onClick) {
    var b = h('button', { class: 'anim-tile' + (on ? ' on' : ''), title: def.name },
      '<span class="ap ap-' + def.id + '"><i>Aa</i></span><span class="an">' + PB.esc(def.name) + '</span>');
    b.addEventListener('click', onClick);
    return b;
  }
  function optionRows(root, a, onChange, opts) {
    var def = BY_ID[a.type] || {};
    if (def.dirs) {
      root.appendChild(h('h3', { text: 'Direction' }));
      var seg = h('div', { class: 'seg' });
      var names = { up: 'Up', down: 'Down', left: 'Left', right: 'Right' };
      def.dirs.forEach(function (d) {
        var b = h('button', { text: names[d] });
        if ((a.dir || def.dir) === d) b.classList.add('on');
        b.addEventListener('click', function () { a.dir = d; onChange(true); });
        seg.appendChild(b);
      });
      root.appendChild(seg);
    }
    if (!def.loop) {
      root.appendChild(PB.slider('Speed (seconds)', 0.2, 4, 0.1, a.dur || def.dur || 0.8, function (v) { a.dur = v; }, function () { onChange(true); }));
    }
    if (opts && opts.delay) {
      root.appendChild(PB.slider('Delay (seconds)', 0, 10, 0.1, a.delay || 0, function (v) { a.delay = v; }, function () { onChange(true); }));
    }
  }
  PB.renderAnimate = function () {
    var root = $('#animatePanel'); if (!root) return;
    root.innerHTML = '';
    var a = PB.active();
    var objs = a ? (a.type === 'activeSelection' ? a.getObjects() : [a]) : [];
    var meta = state.pageMeta[state.current] = state.pageMeta[state.current] || {};
    if (!animTab || (animTab === 'element' && !objs.length)) animTab = objs.length ? 'element' : 'page';
    var tabs = h('div', { class: 'seg tabs' });
    [['element', 'Element'], ['page', 'Page'], ['transition', 'Transition']].forEach(function (t) {
      var b = h('button', { text: t[1] });
      if (t[0] === animTab) b.classList.add('on');
      if (t[0] === 'element' && !objs.length) { b.disabled = true; b.title = 'Select an element first'; }
      b.addEventListener('click', function () { animTab = t[0]; PB.renderAnimate(); });
      tabs.appendChild(b);
    });
    root.appendChild(tabs);

    if (animTab === 'element') {
      var cur = (objs[0].anim && objs[0].anim.type) || 'none';
      root.appendChild(h('p', { class: 'muted small', text: 'Animates the selected element when its page appears. Element animations replace the page animation for that element.' }));
      var g = h('div', { class: 'anim-grid' });
      ANIMS.forEach(function (def) {
        if (def.id === 'typewriter' && !objs.some(isText)) return;
        g.appendChild(animTile(def, cur === def.id, function () {
          objs.forEach(function (o) { o.anim = def.id === 'none' ? null : { type: def.id, dur: (o.anim && o.anim.dur) || def.dur || 0.8, dir: def.dir, delay: (o.anim && o.anim.delay) || 0 }; });
          PB.commit(); PB.renderAnimate();
          if (def.id !== 'none') PB.previewAnimation(objs);
        }));
      });
      root.appendChild(g);
      if (cur !== 'none') {
        var opt = JSON.parse(JSON.stringify(objs[0].anim));
        optionRows(root, opt, function (play) {
          objs.forEach(function (o) { o.anim = Object.assign({}, o.anim || {}, opt); });
          PB.commit(); PB.renderAnimate(); if (play) PB.previewAnimation(objs);
        }, { delay: true });
        var row = h('div', { class: 'grid2' });
        var play = h('button', { class: 'btn small' }, PB.icon('play') + 'Play');
        play.addEventListener('click', function () { PB.previewAnimation(objs); });
        var rm = h('button', { class: 'btn ghost small' }, PB.icon('x') + 'Remove');
        rm.addEventListener('click', function () { objs.forEach(function (o) { o.anim = null; }); PB.commit(); PB.renderAnimate(); });
        row.appendChild(play); row.appendChild(rm); root.appendChild(row);
      }
    } else if (animTab === 'page') {
      var pcur = (meta.anim && meta.anim.type) || 'none';
      root.appendChild(h('p', { class: 'muted small', text: 'Animates every element on this page, one after another, in presentations and video downloads.' }));
      var pg = h('div', { class: 'anim-grid' });
      ANIMS.forEach(function (def) {
        pg.appendChild(animTile(def, pcur === def.id, function () {
          meta.anim = def.id === 'none' ? null : { type: def.id, dur: (meta.anim && meta.anim.dur) || def.dur || 0.8, dir: def.dir };
          PB.scheduleSave(); PB.renderAnimate(); PB.emit('meta');
          if (def.id !== 'none') PB.previewAnimation();
        }));
      });
      root.appendChild(pg);
      if (pcur !== 'none') {
        var popt = JSON.parse(JSON.stringify(meta.anim));
        optionRows(root, popt, function (play) { meta.anim = popt; PB.scheduleSave(); PB.renderAnimate(); if (play) PB.previewAnimation(); });
      }
      var prow = h('div', { class: 'grid2' });
      var pplay = h('button', { class: 'btn small' }, PB.icon('play') + 'Play page');
      pplay.addEventListener('click', function () { PB.previewAnimation(); });
      var all = h('button', { class: 'btn ghost small' }, PB.icon('copy') + 'Apply to all pages');
      all.addEventListener('click', function () {
        state.pageMeta = state.pages.map(function (_, i) { var m = Object.assign({}, state.pageMeta[i] || {}); m.anim = meta.anim ? JSON.parse(JSON.stringify(meta.anim)) : null; return m; });
        PB.scheduleSave(); PB.toast('Page animation applied to all ' + state.pages.length + ' pages.');
      });
      prow.appendChild(pplay); prow.appendChild(all); root.appendChild(prow);
      root.appendChild(h('h3', { text: 'Timing' }));
      root.appendChild(PB.slider('Page duration (seconds)', 1, 30, 0.5, meta.dur || 5, function (v) { meta.dur = v; }, function () { PB.scheduleSave(); PB.updateCtx(); }));
    } else {
      var tcur = (meta.transition && meta.transition.type) || 'none';
      root.appendChild(h('p', { class: 'muted small', text: state.current === 0 ? 'The first page has no page before it. Transitions play when you move to this page in presentations and videos.' : 'Plays when the presentation or video moves from page ' + state.current + ' to this page.' }));
      var tg = h('div', { class: 'anim-grid' });
      TRANSITIONS.forEach(function (tr) {
        var b = h('button', { class: 'anim-tile' + (tcur === tr[0] ? ' on' : '') }, '<span class="tp tp-' + tr[0] + '"><i></i><b></b></span><span class="an">' + tr[1] + '</span>');
        b.addEventListener('click', function () {
          meta.transition = tr[0] === 'none' ? null : { type: tr[0], dur: (meta.transition && meta.transition.dur) || 0.7 };
          PB.scheduleSave(); PB.renderAnimate(); PB.emit('meta');
        });
        tg.appendChild(b);
      });
      root.appendChild(tg);
      if (tcur !== 'none') {
        root.appendChild(PB.slider('Duration (seconds)', 0.2, 3, 0.1, meta.transition.dur || 0.7, function (v) { meta.transition.dur = v; }, function () { PB.scheduleSave(); }));
      }
      var trow = h('div', { class: 'grid2' });
      var tall = h('button', { class: 'btn ghost small' }, PB.icon('copy') + 'Apply to all pages');
      tall.addEventListener('click', function () {
        state.pageMeta = state.pages.map(function (_, i) { var m = Object.assign({}, state.pageMeta[i] || {}); m.transition = meta.transition ? JSON.parse(JSON.stringify(meta.transition)) : null; return m; });
        PB.scheduleSave(); PB.toast('Transition applied to all pages.'); PB.emit('meta');
      });
      var tplay = h('button', { class: 'btn small' }, PB.icon('play') + 'Preview');
      tplay.addEventListener('click', function () { PB.present(Math.max(0, state.current - 1), { noFullscreen: false, autoAdvanceOnce: state.current > 0 }); });
      trow.appendChild(tplay); trow.appendChild(tall); root.appendChild(trow);
    }
  };
  PB.on('page', function () { if (PB.currentPanel && PB.currentPanel() === 'animate') PB.renderAnimate(); });

  /* ---------- Presentation mode ---------- */
  var P = null, uiTimer = null;
  var pres = $('#present'), pc = $('#presentCanvas');
  PB.present = function (start, opts) {
    opts = opts || {};
    if (P) PB.exitPresent(true);
    PB.stopPreview();
    if (PB.cropping) PB.endCrop(true);
    if (PB.drawing && PB.stopDrawing) PB.stopDrawing();
    if (canvas.getActiveObject() && canvas.getActiveObject().isEditing) canvas.getActiveObject().exitEditing();
    canvas.discardActiveObject(); canvas.requestRenderAll();
    state.pages[state.current] = PB.snapshot();
    P = { i: 0, players: {}, auto: !!opts.auto, viewer: !!opts.viewer, raf: 0, t0: 0, cur: null, prev: null, trans: null,
      notes: false, full: false, token: 0, leaving: false };
    pres.hidden = false; pres.classList.toggle('viewer', P.viewer);
    document.body.classList.add('presenting');
    $('#viewBanner').hidden = !P.viewer;
    $('#presentExit').hidden = P.viewer;
    $('#presentNotes').hidden = true;
    setAutoIcon();
    PB.fillIcons(pres);
    if (!opts.noFullscreen && pres.requestFullscreen) {
      try { var fp = pres.requestFullscreen(); if (fp && fp.then) fp.then(function () { if (P) P.full = true; }).catch(function () {}); } catch (e) { /* not allowed */ }
    }
    sizePresent();
    go(Math.max(0, Math.min(start || 0, state.pages.length - 1)), false);
    if (opts.autoAdvanceOnce) setTimeout(function () { if (P) next(); }, 700);
    showUi();
  };
  function sizePresent() {
    if (!P) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, hh = window.innerHeight;
    pc.width = Math.round(w * dpr); pc.height = Math.round(hh * dpr);
    pc.style.width = w + 'px'; pc.style.height = hh + 'px';
    var s = Math.min(w / PB.W(), hh / PB.H());
    P.css = { x: (w - PB.W() * s) / 2, y: (hh - PB.H() * s) / 2, s: s };
    P.rect = { x: P.css.x * dpr, y: P.css.y * dpr, w: PB.W() * s * dpr, h: PB.H() * s * dpr };
    var newScale = s * dpr;
    if (P.scale && Math.abs(P.scale - newScale) > 0.001) {
      Object.keys(P.players).forEach(function (k) { P.players[k].then(function (pl) { if (pl !== P.cur) pl.dispose(); }); });
      P.players = {};
    }
    P.scale = newScale;
  }
  function player(i) {
    if (!P.players[i]) P.players[i] = PB.makePlayer(i, P.scale, { defaultDur: 5 });
    return P.players[i];
  }
  function go(i, withTrans) {
    if (!P || i < 0 || i >= state.pages.length) return;
    var prevSnap = withTrans && P.cur ? PB.copyCanvas(P.cur.el) : null;
    P.i = i; var tok = ++P.token;
    $('#presentCount').textContent = (i + 1) + ' / ' + state.pages.length;
    renderNotes(); clearLinks();
    player(i).then(function (pl) {
      if (!P || P.token !== tok) return;
      P.cur = pl; P.prev = prevSnap;
      P.trans = withTrans ? ((state.pageMeta[i] || {}).transition || null) : null;
      P.t0 = performance.now();
      placeLinks(pl);
      loop();
      if (i + 1 < state.pages.length) player(i + 1);
    });
  }
  function loop() {
    if (!P || !P.cur) return;
    cancelAnimationFrame(P.raf);
    var t = (performance.now() - P.t0) / 1000, pl = P.cur;
    pl.renderAt(t);
    var ctx = pc.getContext('2d');
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, pc.width, pc.height);
    PB.composite(ctx, pl.el, P.prev, P.trans, t, P.rect);
    var td = P.trans && P.trans.type && P.trans.type !== 'none' ? (P.trans.dur || 0.7) : 0;
    if (P.auto && t >= pl.duration) { next(true); return; }
    if (t < Math.max(pl.animEnd, td) + 0.1 || pl.hasLoop || P.auto) P.raf = requestAnimationFrame(loop);
  }
  function next(auto) {
    if (!P) return;
    if (P.i < state.pages.length - 1) go(P.i + 1, true);
    else if (P.auto && auto) go(0, true);
    else if (!auto) PB.toast(P.viewer ? 'That was the last page.' : 'End of presentation. Press Esc to exit.', 1800);
  }
  function prev() { if (P && P.i > 0) go(P.i - 1, false); }
  PB.presentNext = next; PB.presentPrev = prev;
  PB.exitPresent = function (silent) {
    if (!P) return;
    cancelAnimationFrame(P.raf);
    Object.keys(P.players).forEach(function (k) { P.players[k].then(function (pl) { pl.dispose(); }); });
    var i = P.i, viewer = P.viewer;
    P.leaving = true;
    if (document.fullscreenElement) { try { document.exitFullscreen().catch(function () {}); } catch (e) { /* ignore */ } }
    P = null;
    pres.hidden = true; document.body.classList.remove('presenting');
    clearLinks();
    if (!silent && !viewer && !state.readOnly && i !== state.current) PB.gotoPage(i);
  };
  function setAutoIcon() {
    var b = $('#presentAuto'); if (!b || !P) return;
    b.innerHTML = PB.icon(P.auto ? 'pause' : 'play'); b.title = P.auto ? 'Stop autoplay (A)' : 'Autoplay (A)';
    b.classList.toggle('on', P.auto);
  }
  function toggleAuto() { if (!P) return; P.auto = !P.auto; setAutoIcon(); if (P.auto) { P.t0 = performance.now(); loop(); } }
  function renderNotes() {
    var n = $('#presentNotes'); if (!P) return;
    var txt = ((state.pageMeta[P.i] || {}).notes || '').trim();
    n.textContent = txt || 'No notes for this page.';
    n.hidden = !P.notes;
  }
  function toggleNotes() { if (!P) return; P.notes = !P.notes; renderNotes(); var b = $('#presentNotesBtn'); if (b) b.classList.toggle('on', P.notes); }
  function toggleFull() {
    if (!P) return;
    if (document.fullscreenElement) { P.full = false; document.exitFullscreen().catch(function () {}); }
    else if (pres.requestFullscreen) pres.requestFullscreen().then(function () { if (P) P.full = true; }).catch(function () {});
  }
  function clearLinks() { $$('.present-link', pres).forEach(function (a) { a.remove(); }); }
  function placeLinks(pl) {
    clearLinks();
    (pl.links || []).forEach(function (l) {
      var a = document.createElement('a');
      a.className = 'present-link'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = l.url;
      a.style.left = (P.css.x + l.x * P.css.s) + 'px'; a.style.top = (P.css.y + l.y * P.css.s) + 'px';
      a.style.width = (l.w * P.css.s) + 'px'; a.style.height = (l.h * P.css.s) + 'px';
      a.addEventListener('click', function (e) { e.stopPropagation(); });
      pres.appendChild(a);
    });
  }
  function showUi() {
    pres.classList.add('ui-on');
    clearTimeout(uiTimer);
    uiTimer = setTimeout(function () { pres.classList.remove('ui-on'); }, 2600);
  }
  pres.addEventListener('mousemove', showUi);
  pc.addEventListener('click', function (e) {
    if (!P) return;
    if (e.clientX < window.innerWidth * 0.2) prev(); else next();
  });
  pc.addEventListener('contextmenu', function (e) { e.preventDefault(); prev(); });
  $('#presentPrev').addEventListener('click', function () { prev(); });
  $('#presentNext').addEventListener('click', function () { next(); });
  $('#presentAuto').addEventListener('click', toggleAuto);
  $('#presentExit').addEventListener('click', function () { PB.exitPresent(); });
  var nb = $('#presentNotesBtn'); if (nb) nb.addEventListener('click', toggleNotes);
  var fb = $('#presentFull'); if (fb) fb.addEventListener('click', toggleFull);
  document.addEventListener('keydown', function (e) {
    if (!P) return;
    var k = e.key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, false); }
    else if (k === 'End') { e.preventDefault(); go(state.pages.length - 1, false); }
    else if (k === 'Escape') { if (!P.viewer) { e.preventDefault(); PB.exitPresent(); } }
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 'a' || k === 'A') toggleAuto();
    else if (k === 'n' || k === 'N') toggleNotes();
    else return;
    showUi();
  }, true);
  document.addEventListener('fullscreenchange', function () {
    if (!P) return;
    if (document.fullscreenElement) P.full = true;
    else if (P.full && !P.viewer) { PB.exitPresent(); return; }
    setTimeout(function () { if (P) { sizePresent(); go(P.i, false); } }, 60);
  });
  window.addEventListener('resize', PB.debounce(function () { if (P) { sizePresent(); go(P.i, false); } }, 150));
})();
