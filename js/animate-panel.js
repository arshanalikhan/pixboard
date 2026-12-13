/* Pixboard Animate panel: element, text and page animations, emphasis, motion paths drawn by dragging,
 * element timing, page transitions and Magic animate.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, h = PB.h, canvas = PB.canvas, state = PB.state, isText = PB.isText;
  var animTab = null, magicOpen = false, lastSel = '';
  var DIRS = { up: 'Up', down: 'Down', left: 'Left', right: 'Right' };
  var CATS = { text: 'Text animations', basic: 'Basic', bold: 'Exaggerated', photo: 'Photo movement' };

  function def(id) { return PB.animDef(id) || PB.animDef('none'); }
  // Changes made in the panel end any preview first, so the panel can redraw.
  function refresh() { PB.stopPreview(); PB.renderAnimate(); }
  function norm(o) { return PB.normAnim(o.anim); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function tileHtml(d) {
    var glyph = d.cat === 'text' ? '<i class="ap-l"><s>A</s><s>b</s><s>c</s></i>' : '<i>Aa</i>';
    return '<span class="ap ap-' + d.id + '">' + glyph + '</span><span class="an">' + PB.esc(d.name) + '</span>';
  }
  function tile(d, on, onClick) {
    var b = h('button', { class: 'anim-tile' + (on ? ' on' : ''), title: d.name }, tileHtml(d));
    b.addEventListener('click', onClick);
    return b;
  }
  function seg(label, options, cur, onPick) {
    var wrap = h('div', { class: 'anim-opt' });
    if (label) wrap.appendChild(h('h3', { text: label }));
    var s = h('div', { class: 'seg' });
    options.forEach(function (op) {
      var b = h('button', { text: op[1] });
      if (op[0] === cur) b.classList.add('on');
      b.addEventListener('click', function () { onPick(op[0]); });
      s.appendChild(b);
    });
    wrap.appendChild(s);
    return wrap;
  }
  function toggleRow(label, on, onChange) {
    var row = h('label', { class: 'toggle-row' }, '<span></span><input type="checkbox" class="switch">');
    row.firstChild.textContent = label;
    var cb = row.lastChild; cb.checked = !!on;
    cb.addEventListener('change', function () { onChange(cb.checked); });
    return row;
  }
  function btnRow(list) {
    var row = h('div', { class: 'grid2' });
    list.forEach(function (x) {
      var b = h('button', { class: 'btn small' + (x[3] ? ' ghost' : '') }, PB.icon(x[0]) + x[1]);
      b.addEventListener('click', x[2]); row.appendChild(b);
    });
    return row;
  }
  PB.animateTab = function (tab) { animTab = tab; if (PB.currentPanel() === 'animate') refresh(); };

  /* ---------- Changing animations ---------- */
  function update(objs, patch, play) {
    PB.stopPreview();
    objs.forEach(function (o) { o.anim = PB.normAnim(Object.assign({}, norm(o) || { type: 'none' }, patch)); });
    PB.commit(); refresh();
    if (play) PB.previewAnimation(objs);
  }
  function setMain(objs, id) {
    PB.stopPreview();
    var d = def(id);
    objs.forEach(function (o) {
      var a = norm(o) || {};
      if (id === 'none') { o.anim = a.loop ? { type: 'none', loop: a.loop, loopDur: a.loopDur, loopInt: a.loopInt } : null; return; }
      var n = { type: id, dur: d.dur || 0.8, dir: d.dir, mode: a.mode || 'enter', int: a.int, loop: a.loop, loopDur: a.loopDur, loopInt: a.loopInt, delay: a.delay };
      if (isText(o) && (d.units || d.by)) n.by = d.by || (a.by && a.by !== 'element' ? a.by : undefined);
      o.anim = PB.normAnim(JSON.parse(JSON.stringify(n)));
    });
    PB.commit(); refresh();
    if (id !== 'none') PB.previewAnimation(objs);
  }
  function setLoop(objs, id) {
    PB.stopPreview();
    var same = objs.every(function (o) { var a = norm(o); return a && a.loop === id; });
    objs.forEach(function (o) {
      var a = Object.assign({ type: 'none' }, norm(o) || {});
      if (!id || same) { delete a.loop; delete a.loopDur; delete a.loopInt; } else { a.loop = id; a.loopDur = def(id).period; }
      o.anim = PB.normAnim(a);
    });
    PB.commit(); refresh();
    if (id && !same) PB.previewAnimation(objs, { length: 3 });
  }
  function pageDur() { return PB.pageDur(state.current); }

  /* ---------- Element and text tab ---------- */
  function elementTab(root, objs) {
    var a0 = norm(objs[0]) || { type: 'none' }, d0 = def(a0.type);
    var allText = objs.every(isText), allPhotos = objs.every(function (o) { return o.type === 'image'; });
    root.appendChild(h('p', { class: 'muted small', text: allText ? 'Animates the selected text in presentations, the timeline and video downloads.' : 'Animates the selected element in presentations, the timeline and video downloads. It replaces the page animation for this element.' }));
    if (d0.id !== 'none') root.appendChild(d0.id === 'path' ? pathCard(objs[0], a0) : mainCard(objs, a0, d0, allText));
    var cats = allText ? ['text', 'basic', 'bold'] : allPhotos ? ['basic', 'bold', 'photo'] : ['basic', 'bold'];
    cats.forEach(function (cat, k) {
      root.appendChild(h('h3', { text: CATS[cat] }));
      var g = h('div', { class: 'anim-grid' });
      if (k === 0) g.appendChild(tile(def('none'), d0.id === 'none', function () { setMain(objs, 'none'); }));
      PB.ANIMS.forEach(function (d) { if (d.cat === cat) g.appendChild(tile(d, d0.id === d.id, function () { setMain(objs, d.id); })); });
      root.appendChild(g);
    });
    // Emphasis plays on top of the animation above, for as long as the element is on the page.
    root.appendChild(h('h3', { text: 'Emphasis' }));
    root.appendChild(h('p', { class: 'muted small', text: 'Keeps moving while the element is on the page. Works together with the animation above.' }));
    var eg = h('div', { class: 'anim-grid' });
    PB.ANIMS.forEach(function (d) { if (d.cat === 'emph') eg.appendChild(tile(d, a0.loop === d.id, function () { setLoop(objs, d.id); })); });
    root.appendChild(eg);
    if (a0.loop) root.appendChild(loopCard(objs, a0));
    // Motion path
    if (objs.length === 1) {
      root.appendChild(h('h3', { text: 'Create an animation' }));
      root.appendChild(h('p', { class: 'muted small', text: 'Drag the element along the path you want it to travel. It plays back exactly as you drew it.' }));
      var draw = h('button', { class: 'btn full' }, PB.icon('route') + (d0.id === 'path' ? 'Draw the path again' : 'Draw a path'));
      draw.addEventListener('click', function () { startPath(objs[0]); });
      root.appendChild(draw);
    }
    if (objs.length === 1) root.appendChild(timingCard(objs[0]));
  }
  function mainCard(objs, a, d, allText) {
    var card = h('div', { class: 'anim-card' });
    card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('clapperboard') + '<b></b>'));
    card.querySelector('b').textContent = d.name;
    if (!d.span) card.appendChild(seg('Animate', [['enter', 'On enter'], ['exit', 'On exit'], ['both', 'Both']], a.mode || 'enter', function (v) { update(objs, { mode: v }, true); }));
    if (d.dirs) card.appendChild(seg('Direction', d.dirs.map(function (x) { return [x, DIRS[x]]; }), a.dir || d.dir, function (v) { update(objs, { dir: v }, true); }));
    if (allText && (d.units || d.by) && !objs.some(function (o) { return o.pbCurve || (PB.warpOn && PB.warpOn(o)); })) {
      var opts = (d.by ? [] : [['element', 'Element']]).concat([['line', 'Line'], ['word', 'Word'], ['letter', 'Letter']]);
      card.appendChild(seg('Writing style', opts, a.by || d.by || 'element', function (v) { update(objs, { by: v }, true); }));
    }
    var tmp = {};
    if (!d.span) card.appendChild(PB.slider('Duration (seconds)', 0.2, 5, 0.1, a.dur || d.dur || 0.8, function (v) { tmp.dur = v; }, function (v) { update(objs, { dur: v }, true); }));
    if (d.int) card.appendChild(PB.slider('Intensity', 0, 100, 1, Math.round((a.int != null ? a.int : 0.5) * 100), function () {}, function (v) { update(objs, { int: v / 100 }, true); }));
    card.appendChild(btnRow([
      ['play', 'Play', function () { PB.previewAnimation(objs); }],
      ['x', 'Remove', function () { setMain(objs, 'none'); }, true]
    ]));
    return card;
  }
  function loopCard(objs, a) {
    var d = def(a.loop), card = h('div', { class: 'anim-card' });
    card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('sparkle') + '<b></b>'));
    card.querySelector('b').textContent = d.name;
    card.appendChild(PB.slider('Time per cycle (seconds)', 0.3, 8, 0.1, a.loopDur || d.period || 2, function () {}, function (v) { update(objs, { loopDur: v }); PB.previewAnimation(objs, { length: 3 }); }));
    if (d.id !== 'rotate') card.appendChild(PB.slider('Strength', 0, 100, 1, Math.round((a.loopInt != null ? a.loopInt : 0.5) * 100), function () {}, function (v) { update(objs, { loopInt: v / 100 }); PB.previewAnimation(objs, { length: 3 }); }));
    card.appendChild(btnRow([
      ['play', 'Play', function () { PB.previewAnimation(objs, { length: 3 }); }],
      ['x', 'Remove', function () { setLoop(objs, null); }, true]
    ]));
    return card;
  }
  function pathCard(o, a) {
    var p = a.path || {}, card = h('div', { class: 'anim-card' });
    card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('route') + '<b>Custom path</b>'));
    function setPath(patch, play) { update([o], { path: Object.assign({}, p, patch) }, play); }
    card.appendChild(seg('Movement style', [['original', 'Original'], ['smooth', 'Smooth'], ['steady', 'Steady']], p.style || 'smooth', function (v) { setPath({ style: v }, true); }));
    card.appendChild(toggleRow('Turn to follow the path', p.orient, function (on) { setPath({ orient: on }, true); }));
    card.appendChild(PB.slider('Speed (%)', 25, 300, 5, Math.round((p.speed || 1) * 100), function () {}, function (v) { setPath({ speed: v / 100 }, true); }));
    var m = PB.pathModel(p);
    if (m) card.appendChild(h('p', { class: 'muted small', text: 'The path takes ' + round1(m.dur / (p.speed || 1)) + 's. The element waits at the end of it.' }));
    card.appendChild(btnRow([
      ['play', 'Play', function () { PB.previewAnimation([o]); }],
      ['trash-2', 'Delete path', function () { setMain([o], 'none'); }, true]
    ]));
    return card;
  }

  /* ---------- Element timing ---------- */
  function timingCard(o) {
    var card = h('div', { class: 'anim-card' }), D = pageDur(), life = PB.elementLife(o, D);
    card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('timer') + '<b>Timing</b>'));
    card.appendChild(h('p', { class: 'muted small', text: 'When this element shows up and leaves. The page lasts ' + round1(D) + 's.' }));
    var s = life[0], e = life[1];
    function apply() {
      if (s <= 0.001 && e >= D - 0.001) delete o.pbTime;
      else o.pbTime = { start: round1(s), end: e >= D - 0.001 ? null : round1(e) };
      if (PB.isVideo && PB.isVideo(o) && PB.media) PB.media.refitPage();
      PB.commit(); refresh(); PB.emit('meta');
    }
    card.appendChild(PB.slider('Appears at (seconds)', 0, round1(Math.max(0.1, D - 0.1)), 0.1, round1(s), function () {}, function (v) { s = v; if (e < s + 0.1) e = Math.min(D, s + 0.1); apply(); }));
    card.appendChild(PB.slider('Leaves at (seconds)', 0.1, round1(D), 0.1, round1(e), function () {}, function (v) { e = v; if (s > e - 0.1) s = Math.max(0, e - 0.1); apply(); }));
    card.appendChild(btnRow([
      ['timer', 'Show timing', function () { if (PB.timeline) PB.timeline.showTiming([o]); }],
      ['rotate-ccw', 'Reset timing', function () { s = 0; e = D; apply(); }, true]
    ]));
    return card;
  }

  /* ---------- Page tab ---------- */
  function pageTab(root, meta) {
    var pa = PB.normAnim(meta.anim) || { type: 'none' }, pd = def(pa.type);
    root.appendChild(h('p', { class: 'muted small', text: 'Animates every element on this page, one after another, in presentations, the timeline and video downloads.' }));
    if (pd.id !== 'none') {
      var card = h('div', { class: 'anim-card' });
      card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('clapperboard') + '<b></b>'));
      card.querySelector('b').textContent = pd.name;
      var set = function (patch, play) { meta.anim = Object.assign({}, pa, patch); PB.scheduleSave(); refresh(); PB.emit('meta'); if (play) PB.previewAnimation(); };
      if (!pd.span) card.appendChild(seg('Animate', [['enter', 'On enter'], ['exit', 'On exit'], ['both', 'Both']], pa.mode || 'enter', function (v) { set({ mode: v }, true); }));
      if (pd.dirs) card.appendChild(seg('Direction', pd.dirs.map(function (x) { return [x, DIRS[x]]; }), pa.dir || pd.dir, function (v) { set({ dir: v }, true); }));
      if (!pd.span) card.appendChild(PB.slider('Duration (seconds)', 0.2, 5, 0.1, pa.dur || pd.dur || 0.8, function () {}, function (v) { set({ dur: v }, true); }));
      if (pd.int) card.appendChild(PB.slider('Intensity', 0, 100, 1, Math.round((pa.int != null ? pa.int : 0.5) * 100), function () {}, function (v) { set({ int: v / 100 }, true); }));
      root.appendChild(card);
    }
    ['basic', 'bold'].forEach(function (cat, k) {
      root.appendChild(h('h3', { text: CATS[cat] }));
      var g = h('div', { class: 'anim-grid' });
      if (k === 0) g.appendChild(tile(def('none'), pd.id === 'none', function () { meta.anim = null; PB.scheduleSave(); refresh(); PB.emit('meta'); }));
      PB.ANIMS.forEach(function (d) {
        if (d.cat !== cat) return;
        g.appendChild(tile(d, pd.id === d.id, function () {
          meta.anim = { type: d.id, dur: d.dur || 0.8, dir: d.dir, mode: pa.mode || 'enter' };
          PB.scheduleSave(); refresh(); PB.emit('meta'); PB.previewAnimation();
        }));
      });
      root.appendChild(g);
    });
    root.appendChild(btnRow([
      ['play', 'Play page', function () { PB.previewAnimation(); }],
      ['copy', 'Apply to all pages', function () {
        state.pageMeta = state.pages.map(function (_, i) { var m = Object.assign({}, state.pageMeta[i] || {}); m.anim = meta.anim ? JSON.parse(JSON.stringify(meta.anim)) : null; return m; });
        PB.scheduleSave(); PB.emit('meta'); PB.toast('Page animation applied to all ' + state.pages.length + ' pages.');
      }, true]
    ]));
    var clear = h('button', { class: 'btn ghost small full' }, PB.icon('eraser') + 'Remove all animations from the design');
    clear.addEventListener('click', removeAll);
    root.appendChild(clear);
    root.appendChild(h('h3', { text: 'Timing' }));
    root.appendChild(PB.slider('Page duration (seconds)', 1, 30, 0.5, meta.dur || 5, function (v) { meta.dur = v; meta.durAuto = false; }, function () { PB.scheduleSave(); PB.updateCtx(); PB.emit('meta'); refresh(); }));
  }
  function removeAll() {
    PB.stopPreview();
    var n = 0;
    canvas.getObjects().forEach(function (o) { if (o.anim) { o.anim = null; n++; } });
    state.pages.forEach(function (p, i) {
      if (i === state.current) return;
      try {
        var j = JSON.parse(p), ch = false;
        (j.objects || []).forEach(function (o) { if (o.anim) { delete o.anim; ch = true; n++; } });
        if (ch) state.pages[i] = JSON.stringify(j);
      } catch (e) { /* leave the page as it is */ }
    });
    state.pageMeta = state.pages.map(function (_, i) { var m = Object.assign({}, state.pageMeta[i] || {}); if (m.anim) n++; m.anim = null; return m; });
    PB.commit(); PB.scheduleSave(); PB.emit('meta'); refresh();
    PB.toast(n ? 'Removed the animations from every page. Transitions and timing stay.' : 'There were no animations to remove.');
  }

  /* ---------- Transition tab ---------- */
  function transitionTab(root, meta) {
    var tcur = (meta.transition && meta.transition.type) || 'none', td = PB.transDef(tcur) || PB.transDef('none');
    root.appendChild(h('p', { class: 'muted small', text: state.current === 0 ? 'The first page has no page before it. Pick another page to add a transition into it.' : 'Plays when the presentation, timeline or video moves from page ' + state.current + ' to this page.' }));
    function set(patch) { meta.transition = Object.assign({}, meta.transition || {}, patch); PB.scheduleSave(); refresh(); PB.emit('meta'); }
    if (tcur !== 'none') {
      var card = h('div', { class: 'anim-card' });
      card.appendChild(h('div', { class: 'anim-card-head' }, PB.icon('blend') + '<b></b>'));
      card.querySelector('b').textContent = td.name;
      if (tcur === 'match') card.appendChild(h('p', { class: 'muted small', text: 'Elements that are on both pages glide to their new place, size and color. Duplicate a page, then move things around to use it.' }));
      if (td.dirs) card.appendChild(seg('Direction', td.dirs.map(function (x) { return [x, DIRS[x]]; }), meta.transition.dir || td.dir, function (v) { set({ dir: v }); }));
      if (td.color) {
        card.appendChild(h('h3', { text: 'Color' }));
        var row = h('div', { class: 'swatch-row' }), curC = meta.transition.color || PB.ACCENT;
        var cols = [PB.ACCENT, '#1d2230', '#ffffff', '#ff5757', '#ffde59', '#5271ff'].concat(PB.documentColors().slice(0, 4));
        var seen = {};
        cols.filter(function (c) { var k = PB.hex(c).toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).forEach(function (c) {
          var b = h('button', { class: 'swatch' + (PB.hex(c) === PB.hex(curC) ? ' sel' : ''), title: c }); b.style.background = c;
          b.addEventListener('click', function () { set({ color: c }); });
          row.appendChild(b);
        });
        var pick = h('input', { type: 'color', class: 'swatch-pick', title: 'Pick any color' }); pick.value = PB.hex(curC);
        pick.addEventListener('change', function () { set({ color: pick.value }); });
        row.appendChild(pick);
        card.appendChild(row);
      }
      card.appendChild(PB.slider('Duration (seconds)', 0.2, 3, 0.1, meta.transition.dur || td.dur || 0.7, function (v) { meta.transition.dur = v; }, function () { PB.scheduleSave(); PB.emit('meta'); }));
      root.appendChild(card);
    }
    var tg = h('div', { class: 'anim-grid' });
    PB.TRANSITIONS.forEach(function (tr) {
      var b = h('button', { class: 'anim-tile' + (tcur === tr.id ? ' on' : ''), title: tr.name }, '<span class="tp tp-' + tr.id + '"><i></i><b></b></span><span class="an">' + PB.esc(tr.name) + '</span>');
      b.addEventListener('click', function () {
        meta.transition = tr.id === 'none' ? null : { type: tr.id, dur: tr.dur || 0.7, dir: tr.dir, color: tr.color ? PB.ACCENT : undefined };
        if (meta.transition) meta.transition = JSON.parse(JSON.stringify(meta.transition));
        PB.scheduleSave(); refresh(); PB.emit('meta');
      });
      tg.appendChild(b);
    });
    root.appendChild(tg);
    root.appendChild(btnRow([
      ['play', 'Preview', function () { PB.present(Math.max(0, state.current - 1), { autoAdvanceOnce: state.current > 0 }); }],
      ['copy', 'Apply between all pages', function () {
        state.pageMeta = state.pages.map(function (_, i) { var m = Object.assign({}, state.pageMeta[i] || {}); m.transition = i > 0 && meta.transition ? JSON.parse(JSON.stringify(meta.transition)) : null; return m; });
        PB.scheduleSave(); PB.toast(meta.transition ? 'Transition added between all pages.' : 'Transitions removed from all pages.'); PB.emit('meta');
      }, true]
    ]));
  }

  /* ---------- Magic animate ---------- */
  var MAGIC = [
    { id: 'smooth', name: 'Smooth', head: { type: 'rise', by: 'word', dur: 1 }, body: { type: 'fade', by: 'line', dur: 1 }, photo: { type: 'photozoom' }, other: { type: 'fade', dur: 0.8 }, trans: { type: 'dissolve', dur: 0.7 } },
    { id: 'lively', name: 'Lively', head: { type: 'cascade', by: 'letter', dur: 1.3 }, body: { type: 'rise', by: 'line', dur: 0.9 }, photo: { type: 'pop', dur: 0.8 }, other: { type: 'bounce', dur: 1.1 }, trans: { type: 'slide', dir: 'left', dur: 0.6 } },
    { id: 'bold', name: 'Bold', head: { type: 'stomp', by: 'word', dur: 1 }, body: { type: 'baseline', by: 'line', dur: 0.8 }, photo: { type: 'zoom', dur: 0.8 }, other: { type: 'stomp', dur: 0.8 }, trans: { type: 'colorwipe', dir: 'right', dur: 0.9 } },
    { id: 'calm', name: 'Calm', head: { type: 'blur', by: 'word', dur: 1.4 }, body: { type: 'fade', by: 'line', dur: 1.2 }, photo: { type: 'photoout' }, other: { type: 'drift', dur: 1.6 }, trans: { type: 'flow', dir: 'left', dur: 1 } }
  ];
  function kindOf(o) {
    if (!o || o.pbIsBg || o.visible === false || o.excludeFromExport) return null;
    if (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text') return 'text';
    if (o.type === 'image') return o.pbVideo ? 'video' : 'photo';
    return 'other';
  }
  function magicList(list, style) {
    var maxFs = 0;
    list.forEach(function (x) { if (x.kind === 'text') maxFs = Math.max(maxFs, x.fs); });
    list.sort(function (a, b) { return a.top - b.top; });
    list.forEach(function (x, i) {
      var rule = x.kind === 'text' ? (x.fs >= Math.max(36, maxFs * 0.7) ? style.head : style.body) : x.kind === 'photo' ? style.photo : x.kind === 'video' ? { type: 'fade', dur: 0.8 } : style.other;
      var a = Object.assign({ mode: 'enter' }, rule);
      if (x.kind !== 'text') delete a.by;
      if (!def(a.type).span) a.delay = round1(Math.min(i * 0.2, 1.6));
      x.set(a);
    });
  }
  function applyMagic(style, all) {
    PB.stopPreview();
    var list = [];
    canvas.getObjects().forEach(function (o) {
      var k = kindOf(o); if (!k) return;
      list.push({ kind: k, top: o.getBoundingRect(true, true).top, fs: isText(o) ? o.fontSize * (o.scaleY || 1) : 0, set: function (a) { o.anim = a; } });
    });
    magicList(list, style);
    var pages = all ? state.pages.map(function (_, i) { return i; }) : [state.current];
    pages.forEach(function (i) {
      var m = state.pageMeta[i] = Object.assign({}, state.pageMeta[i] || {});
      m.anim = null;
      if (i > 0) m.transition = JSON.parse(JSON.stringify(style.trans));
      if (i === state.current) return;
      try {
        var j = JSON.parse(state.pages[i]), l2 = [];
        (j.objects || []).forEach(function (o) {
          var k = kindOf(o); if (!k) return;
          l2.push({ kind: k, top: o.top || 0, fs: (o.fontSize || 0) * (o.scaleY || 1), set: function (a) { o.anim = a; } });
        });
        magicList(l2, style);
        state.pages[i] = JSON.stringify(j);
      } catch (e) { /* leave the page as it is */ }
    });
    PB.commit(); PB.scheduleSave(); PB.emit('meta'); refresh();
    PB.previewAnimation();
    PB.toast(style.name + ' animations added to ' + (all ? 'all ' + state.pages.length + ' pages' : 'this page') + '. Pick any element to change its animation.', 4000);
  }
  function magicCard(root) {
    var card = h('div', { class: 'magic-card' + (magicOpen ? ' open' : '') });
    var head = h('button', { class: 'magic-head' }, PB.icon('sparkles') + '<span><b>Magic animate</b><small>Animate the whole design in one click</small></span>' + PB.icon(magicOpen ? 'chevron-up' : 'chevron-down'));
    head.addEventListener('click', function () { magicOpen = !magicOpen; refresh(); });
    card.appendChild(head);
    if (magicOpen) {
      var scope = 'page';
      var sc = seg(null, [['page', 'This page'], ['all', 'All pages']], scope, function (v) {
        scope = v; $$('button', sc).forEach(function (b, i) { b.classList.toggle('on', (i === 0 ? 'page' : 'all') === v); });
      });
      card.appendChild(sc);
      var g = h('div', { class: 'magic-grid' });
      MAGIC.forEach(function (st) {
        var b = h('button', { class: 'magic-style ms-' + st.id }, '<span class="ms-art"><i></i><i></i><i></i></span><span>' + st.name + '</span>');
        b.addEventListener('click', function () { applyMagic(st, scope === 'all'); });
        g.appendChild(b);
      });
      card.appendChild(g);
      card.appendChild(h('p', { class: 'muted small', text: 'Picks animations for each element by its kind and size, adds them in reading order, and adds transitions between pages.' }));
    }
    root.appendChild(card);
  }

  /* ---------- The panel ---------- */
  PB.renderAnimate = function () {
    var root = $('#animatePanel'); if (!root) return;
    // A preview hides the selection for a moment; keep the panel as it is until it ends.
    if (PB.previewing) return;
    var scrollTop = root.parentNode ? root.parentNode.scrollTop : 0;
    root.innerHTML = '';
    var a = PB.active();
    var objs = a ? (a.type === 'activeSelection' ? a.getObjects() : [a]) : [];
    var meta = state.pageMeta[state.current] = state.pageMeta[state.current] || {};
    // Picking an element shows its animations; with nothing picked the page tab shows instead.
    var key = objs.map(function (o) { return o.pbUid || o.type; }).join(',');
    if (objs.length && key !== lastSel) animTab = 'element';
    lastSel = key;
    var tab = animTab || (objs.length ? 'element' : 'page');
    if (tab === 'element' && !objs.length) tab = 'page';
    magicCard(root);
    var tabs = h('div', { class: 'seg tabs' });
    var elName = objs.length && objs.every(isText) ? 'Text' : 'Element';
    [['element', elName], ['page', 'Page'], ['transition', 'Transition']].forEach(function (t) {
      var b = h('button', { text: t[1] });
      if (t[0] === tab) b.classList.add('on');
      if (t[0] === 'element' && !objs.length) { b.disabled = true; b.title = 'Select an element first'; }
      b.addEventListener('click', function () { animTab = t[0]; refresh(); });
      tabs.appendChild(b);
    });
    root.appendChild(tabs);
    if (tab === 'element') elementTab(root, objs);
    else if (tab === 'page') pageTab(root, meta);
    else transitionTab(root, meta);
    PB.fillIcons(root);
    if (root.parentNode) root.parentNode.scrollTop = scrollTop;
    canvas.requestRenderAll();
  };
  PB.on('page', function () { if (PB.currentPanel && PB.currentPanel() === 'animate') refresh(); });
  PB.on('panel', function () { canvas.requestRenderAll(); });

  /* ---------- Drawing a motion path ---------- */
  var rec = null;
  function toPage(e) {
    var r = canvas.lowerCanvasEl.getBoundingClientRect(), v = canvas.viewportTransform;
    return { x: (e.clientX - r.left - v[4]) / v[0], y: (e.clientY - r.top - v[5]) / v[3] };
  }
  function startPath(o) {
    if (rec) stopPath(false);
    PB.stopPreview();
    if (PB.timeline) PB.timeline.stop();
    if (o.locked) { PB.toast('Unlock the element first.'); return; }
    var cw = canvas.getWidth(), ch = canvas.getHeight(), dpr = Math.min(2, window.devicePixelRatio || 1);
    var ov = document.createElement('canvas');
    ov.className = 'path-overlay'; ov.width = Math.round(cw * dpr); ov.height = Math.round(ch * dpr);
    ov.style.width = cw + 'px'; ov.style.height = ch + 'px';
    canvas.wrapperEl.appendChild(ov);
    var bar = h('div', { class: 'path-bar' }, PB.icon('route') + '<span>Drag the element to draw its path. Let go to finish.</span>');
    var cancel = h('button', { class: 'btn ghost small', text: 'Cancel' });
    cancel.addEventListener('click', function () { stopPath(false); });
    bar.appendChild(cancel);
    ($('.workspace') || document.body).appendChild(bar);
    rec = { o: o, ov: ov, bar: bar, dpr: dpr, start: o.getCenterPoint(), pts: [], down: null, cur: null, raf: 0, t0: 0 };
    canvas.discardActiveObject(); canvas.requestRenderAll();
    ov.addEventListener('pointerdown', pathDown);
    document.addEventListener('keydown', pathKey, true);
    drawRec();
  }
  PB.startMotionPath = startPath;
  PB.recordingPath = function () { return !!rec; };
  function pathKey(e) { if (rec && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stopPath(false); } }
  function pathDown(e) {
    if (!rec || rec.down) return;
    e.preventDefault();
    try { rec.ov.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
    rec.down = toPage(e); rec.cur = rec.down; rec.t0 = performance.now(); rec.pts = [[0, 0, 0]];
    rec.ov.addEventListener('pointermove', pathMove);
    rec.ov.addEventListener('pointerup', pathUp);
    rec.ov.addEventListener('pointercancel', pathUp);
    rec.raf = requestAnimationFrame(sample);
  }
  function pathMove(e) { if (rec && rec.down) rec.cur = toPage(e); }
  function sample() {
    if (!rec || !rec.down) return;
    var t = (performance.now() - rec.t0) / 1000, dx = rec.cur.x - rec.down.x, dy = rec.cur.y - rec.down.y;
    rec.pts.push([round1(dx), round1(dy), Math.round(t * 1000) / 1000]);
    rec.o.setPositionByOrigin(new fabric.Point(rec.start.x + dx, rec.start.y + dy), 'center', 'center');
    canvas.requestRenderAll(); drawRec();
    if (t >= 10) { PB.toast('Paths can be up to 10 seconds long.'); stopPath(true); return; }
    rec.raf = requestAnimationFrame(sample);
  }
  function pathUp() { if (rec && rec.down) { cancelAnimationFrame(rec.raf); sample(); if (rec) stopPath(true); } }
  function thin(pts) {
    var out = [pts[0]], last = pts[0];
    for (var i = 1; i < pts.length - 1; i++) {
      var q = pts[i];
      if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 1.5 || q[2] - last[2] >= 0.12) { out.push(q); last = q; }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function stopPath(save) {
    var r = rec; if (!r) return;
    rec = null;
    cancelAnimationFrame(r.raf);
    r.ov.remove(); r.bar.remove();
    document.removeEventListener('keydown', pathKey, true);
    r.o.setPositionByOrigin(r.start, 'center', 'center'); r.o.setCoords();
    var moved = r.pts.some(function (q) { return Math.hypot(q[0], q[1]) > 6; });
    canvas.setActiveObject(r.o);
    if (save && moved && r.pts.length > 2) {
      var a = norm(r.o) || {}, old = a.path || {};
      r.o.anim = { type: 'path', path: { pts: thin(r.pts), style: old.style || 'smooth', orient: !!old.orient, speed: old.speed || 1 }, loop: a.loop, loopDur: a.loopDur, loopInt: a.loopInt };
      r.o.anim = JSON.parse(JSON.stringify(r.o.anim));
      PB.commit(); refresh();
      PB.previewAnimation([r.o]);
    } else {
      if (save) PB.toast('Drag the element a little further to draw a path.');
      canvas.requestRenderAll(); refresh();
    }
  }
  function drawRec() {
    if (!rec) return;
    var ctx = rec.ov.getContext('2d'), z = canvas.viewportTransform[0] * rec.dpr, v = canvas.viewportTransform;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, rec.ov.width, rec.ov.height);
    ctx.setTransform(z, 0, 0, z, v[4] * rec.dpr, v[5] * rec.dpr);
    if (rec.pts.length > 1) {
      ctx.lineWidth = 2.5 / v[0]; ctx.setLineDash([8 / v[0], 6 / v[0]]); ctx.strokeStyle = '#7c5cff'; ctx.lineCap = 'round';
      ctx.beginPath();
      rec.pts.forEach(function (q, i) { var x = rec.start.x + q[0], y = rec.start.y + q[1]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
    }
    ctx.setLineDash([]); ctx.fillStyle = '#7c5cff';
    ctx.beginPath(); ctx.arc(rec.start.x, rec.start.y, 5 / v[0], 0, Math.PI * 2); ctx.fill();
  }
  // Show the path of the selected element while the Animate panel is open.
  canvas.on('after:render', function (e) {
    if (e && e.ctx && e.ctx !== canvas.contextContainer) return;
    if (rec || PB.previewing || PB.currentPanel() !== 'animate') return;
    var o = canvas.getActiveObject(); if (!o || o.type === 'activeSelection') return;
    var a = norm(o); if (!a || a.type !== 'path') return;
    var m = PB.pathModel(a.path); if (!m) return;
    var ctx = canvas.contextContainer, v = canvas.viewportTransform, r = canvas.getRetinaScaling(), c = o.getCenterPoint();
    ctx.save();
    ctx.setTransform(v[0] * r, v[1] * r, v[2] * r, v[3] * r, v[4] * r, v[5] * r);
    ctx.lineWidth = 2.5 / v[0]; ctx.setLineDash([8 / v[0], 6 / v[0]]); ctx.strokeStyle = '#7c5cff'; ctx.lineCap = 'round';
    ctx.beginPath();
    m.pts.forEach(function (q, i) { if (i) ctx.lineTo(c.x + q.x, c.y + q.y); else ctx.moveTo(c.x + q.x, c.y + q.y); });
    ctx.stroke();
    var last = m.pts[m.pts.length - 1];
    ctx.setLineDash([]); ctx.fillStyle = '#7c5cff';
    ctx.beginPath(); ctx.arc(c.x + last.x, c.y + last.y, 6 / v[0], 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  PB.on('load', function () { if (rec) stopPath(false); });
  PB.on('page', function () { if (rec) stopPath(false); });
})();
