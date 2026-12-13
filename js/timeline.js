/* Pixboard timeline: how long each page lasts, audio tracks, a playhead, and playing the whole design
 * (animations, transitions, videos and sound) right inside the editor.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, h = PB.h, canvas = PB.canvas, state = PB.state, M = PB.media;
  var TL = PB.timeline = {};
  var head = 0, pps = 40, selTrack = null, shown = false, play = null, timingOn = false;
  var box = $('#timeline'), scroll = $('#tlScroll'), inner = $('#tlInner'), ruler = $('#tlRuler'), rowPages = $('#tlPages'), rowTracks = $('#tlTracks'), headEl = $('#tlHead');
  // Element timing rows sit between the pages and the audio.
  var rowTiming = h('div', { class: 'tl-timing', id: 'tlTiming' });
  rowPages.parentNode.insertBefore(rowTiming, rowPages.nextSibling);

  function total() { return PB.totalDuration(); }
  function audioEnd() { return state.audio.reduce(function (m, t) { return Math.max(m, t.at + t.len); }, 0); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function pageAt(T) {
    var s = 0, n = state.pages.length;
    for (var i = 0; i < n; i++) {
      var d = PB.pageDur(i);
      if (T < s + d || i === n - 1) return { i: i, t: Math.max(0, T - s), start: s };
      s += d;
    }
    return { i: 0, t: 0, start: 0 };
  }
  TL.playhead = function () { return head; };
  TL.seek = function (T) { seek(T); };
  TL.selected = function () { return selTrack ? M.trackById(selTrack) : null; };
  TL.isShown = function () { return shown; };

  /* ---------- Showing and drawing ---------- */
  TL.show = function (on, trackId) {
    shown = on == null ? !shown : !!on;
    box.hidden = !shown;
    $('#btnTimeline').classList.toggle('on', shown);
    document.body.classList.toggle('tl-open', shown);
    try { localStorage.setItem('pixboard.timeline', shown ? '1' : '0'); } catch (e) { /* private mode */ }
    if (trackId) selectTrack(trackId);
    render();
    if (PB.zoomFit) setTimeout(PB.zoomFit, 0);
  };
  function fitScale() {
    var w = Math.max(200, scroll.clientWidth - 40);
    pps = Math.max(8, Math.min(140, w / Math.max(4, total())));
  }
  function render() {
    placeHead();
    if (!shown) return;
    fitScale();
    var T = total(), end = Math.max(T, audioEnd());
    inner.style.width = Math.ceil(end * pps + 40) + 'px';
    // Ruler
    var step = pps >= 70 ? 1 : pps >= 30 ? 2 : pps >= 14 ? 5 : pps >= 7 ? 10 : 30, html = '';
    for (var s = 0; s <= end + 0.001; s += step) html += '<span style="left:' + (s * pps) + 'px">' + M.clock(s) + '</span>';
    ruler.innerHTML = html;
    ruler.style.setProperty('--minor', (step * pps / (step >= 5 ? 5 : 2)) + 'px');
    // Pages
    rowPages.innerHTML = '';
    var x = 0;
    state.pages.forEach(function (_, i) {
      var d = PB.pageDur(i), w = d * pps, meta = state.pageMeta[i] || {};
      var c = h('div', { class: 'tl-page' + (i === state.current ? ' on' : ''), title: 'Page ' + (i + 1) + ', ' + M.fmtTime(d) });
      c.style.left = x + 'px'; c.style.width = Math.max(6, w - 3) + 'px';
      if (state.thumbs[i]) c.style.backgroundImage = 'url(' + state.thumbs[i] + ')';
      c.innerHTML = '<span class="tl-pn">' + (i + 1) + '</span><span class="tl-pd">' + M.fmtTime(d) + '</span><b class="tl-grip" title="Drag to change how long this page lasts"></b>';
      if (i > 0) {
        var has = meta.transition && meta.transition.type && meta.transition.type !== 'none', td = has && PB.transDef ? PB.transDef(meta.transition.type) : null;
        var tr = h('button', { class: 'tl-tr' + (has ? '' : ' add'), title: has ? 'Transition: ' + (td ? td.name : meta.transition.type) : 'Add a transition' }, PB.icon(has ? 'blend' : 'plus'));
        tr.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        tr.addEventListener('click', function (e) { e.stopPropagation(); TL.stop(); if (i !== state.current) PB.gotoPage(i); setTimeout(function () { PB.openPanel('animate'); if (PB.animateTab) PB.animateTab('transition'); }, 80); });
        c.appendChild(tr);
      }
      c.addEventListener('pointerdown', function (e) {
        if (e.target.classList.contains('tl-grip')) { dragDuration(e, i, c); return; }
        TL.stop();
        var r = rowPages.getBoundingClientRect();
        seek((e.clientX - r.left) / pps);
      });
      rowPages.appendChild(c);
      x += w;
    });
    renderTiming();
    // Audio tracks
    rowTracks.innerHTML = '';
    state.audio.forEach(function (tr) {
      var row = h('div', { class: 'tl-track' });
      var clip = h('div', { class: 'tl-clip' + (tr.id === selTrack ? ' on' : ''), title: tr.name + ' (' + M.fmtTime(tr.len) + ')' });
      clip.style.left = (tr.at * pps) + 'px'; clip.style.width = Math.max(8, tr.len * pps) + 'px';
      clip.innerHTML = '<canvas class="tl-wave"></canvas><span class="tl-cname">' + PB.icon('audio-lines') + '<i></i></span><b class="tl-h tl-hl" title="Drag to trim the start"></b><b class="tl-h tl-hr" title="Drag to trim the end"></b>';
      clip.querySelector('.tl-cname i').textContent = tr.name;
      if (tr.at + tr.len > T + 0.05) {
        var over = h('div', { class: 'tl-over', title: 'Plays past the end of the design, so this part is not heard' });
        over.style.left = Math.max(0, (T - tr.at) * pps) + 'px'; clip.appendChild(over);
      }
      if (tr.fadeIn > 0) { var fi = h('i', { class: 'tl-fade tl-fi' }); fi.style.width = (tr.fadeIn * pps) + 'px'; clip.appendChild(fi); }
      if (tr.fadeOut > 0) { var fo = h('i', { class: 'tl-fade tl-fo' }); fo.style.width = (tr.fadeOut * pps) + 'px'; clip.appendChild(fo); }
      clip.addEventListener('pointerdown', function (e) { dragTrack(e, tr, clip); });
      row.appendChild(clip); rowTracks.appendChild(row);
      drawWave(clip.querySelector('.tl-wave'), tr);
    });
    var add = h('button', { class: 'tl-add', title: 'Add music or sound from your uploads' }, PB.icon('plus') + '<span>Add audio</span>');
    add.addEventListener('click', function () {
      PB.openPanel('uploads');
      var b = $('#uploadTabs [data-up="audio"]'); if (b) b.click();
      PB.toast('Upload an audio file, or pick one you uploaded before.', 3500);
    });
    rowTracks.appendChild(add);
    PB.fillIcons(box);
  }
  var renderSoon = PB.debounce(render, 60);
  TL.render = render;

  /* ---------- Element timing ---------- */
  function timedObjs() {
    if (!timingOn || play) return [];
    var a = canvas.getActiveObject();
    var list = a ? (a.type === 'activeSelection' ? a.getObjects() : [a]) : [];
    return list.filter(function (o) { return canvas.getObjects().indexOf(o) > -1 && !o.pbIsBg; }).slice(0, 4);
  }
  function nameOf(o) {
    if (PB.isText(o)) { var t = (o.text || '').replace(/\s+/g, ' ').trim(); return t.length > 24 ? t.slice(0, 22) + '...' : t || 'Text'; }
    if (o.type === 'image') return PB.isVideo && PB.isVideo(o) ? 'Video' : 'Photo';
    return o.name || 'Element';
  }
  function renderTiming() {
    rowTiming.innerHTML = '';
    var objs = timedObjs(); if (!objs.length) return;
    var ps = PB.pageStart(state.current), pd = PB.pageDur(state.current);
    objs.forEach(function (o) {
      var life = PB.elementLife(o, pd), row = h('div', { class: 'tl-trow' });
      var span = h('div', { class: 'tl-tspan' }); span.style.left = (ps * pps) + 'px'; span.style.width = Math.max(6, pd * pps - 3) + 'px';
      var bar = h('div', { class: 'tl-tbar', title: 'Drag the ends to change when this element shows up and leaves. Drag the middle to move it.' });
      bar.style.left = ((ps + life[0]) * pps) + 'px'; bar.style.width = Math.max(10, (life[1] - life[0]) * pps - 3) + 'px';
      bar.innerHTML = '<span class="tl-tname"><i></i><em></em></span><b class="tl-h tl-hl"></b><b class="tl-h tl-hr"></b>';
      bar.querySelector('i').textContent = nameOf(o);
      bar.querySelector('em').textContent = M.fmtTime(life[0]) + ' to ' + M.fmtTime(life[1]);
      bar.addEventListener('pointerdown', function (e) { dragTiming(e, o, bar, ps, pd); });
      row.appendChild(span); row.appendChild(bar);
      rowTiming.appendChild(row);
    });
    var close = h('button', { class: 'tl-tclose', title: 'Hide element timing' }, PB.icon('x') + '<span>Hide timing</span>');
    close.addEventListener('click', function () { timingOn = false; render(); });
    rowTiming.appendChild(close);
  }
  function dragTiming(e, o, bar, ps, pd) {
    e.preventDefault(); e.stopPropagation();
    TL.stop();
    var which = e.target.classList.contains('tl-hl') ? 'l' : e.target.classList.contains('tl-hr') ? 'r' : 'm';
    var life = PB.elementLife(o, pd), s0 = life[0], e0 = life[1], x0 = e.clientX, s = s0, en = e0, moved = false;
    function move(ev) {
      var d = (ev.clientX - x0) / pps;
      if (Math.abs(ev.clientX - x0) > 2) moved = true;
      if (which === 'l') s = Math.max(0, Math.min(en - 0.1, round1(s0 + d)));
      else if (which === 'r') en = Math.min(pd, Math.max(s + 0.1, round1(e0 + d)));
      else { var len = e0 - s0; s = Math.max(0, Math.min(pd - len, round1(s0 + d))); en = round1(s + len); }
      bar.style.left = ((ps + s) * pps) + 'px'; bar.style.width = Math.max(10, (en - s) * pps - 3) + 'px';
      bar.querySelector('em').textContent = M.fmtTime(s) + ' to ' + M.fmtTime(en);
    }
    function up() {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (!moved) return;
      if (s <= 0.001 && en >= pd - 0.001) delete o.pbTime;
      else o.pbTime = { start: round1(s), end: en >= pd - 0.001 ? null : round1(en) };
      if (PB.isVideo && PB.isVideo(o)) M.refitPage();
      PB.commit(); render();
      if (PB.currentPanel() === 'animate' && PB.renderAnimate) PB.renderAnimate();
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }
  TL.showTiming = function (objs) {
    timingOn = true;
    if (objs && objs.length && canvas.getActiveObject() !== objs[0] && objs.length === 1) { canvas.setActiveObject(objs[0]); canvas.requestRenderAll(); }
    if (!shown) TL.show(true); else render();
  };
  TL.timingShown = function () { return timingOn; };
  function drawWave(cv, tr) {
    M.peaks(tr.media).then(function (pk) {
      if (!pk || !cv.isConnected) return;
      var w = Math.max(1, Math.round(cv.clientWidth)), hh = Math.max(1, Math.round(cv.clientHeight)), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = hh * dpr;
      var x = cv.getContext('2d'), n = pk.length, a = tr.dur ? tr.from / tr.dur : 0, b = tr.dur ? (tr.from + tr.len) / tr.dur : 1;
      x.scale(dpr, dpr); x.fillStyle = 'rgba(255,255,255,.55)';
      for (var px = 0; px < w; px += 3) {
        var f = a + (b - a) * (px / w), v = pk[Math.min(n - 1, Math.floor(f * n))] || 0, bh = Math.max(1, v * (hh - 6));
        x.fillRect(px, (hh - bh) / 2, 2, bh);
      }
    });
  }
  function placeHead() {
    var T = total();
    if (head > T) head = T;
    if (headEl) headEl.style.left = (head * pps) + 'px';
    var t = $('#playTime'); if (t) t.textContent = M.clock(head) + ' / ' + M.clock(T);
  }
  function seek(T) {
    head = Math.max(0, Math.min(total(), T));
    placeHead();
    var at = pageAt(Math.min(head, total() - 0.001));
    if (at.i !== state.current) PB.gotoPage(at.i);
  }
  TL.seek = seek;

  /* ---------- Dragging ---------- */
  function dragDuration(e, i, c) {
    e.preventDefault(); e.stopPropagation();
    TL.stop();
    var x0 = e.clientX, d0 = PB.pageDur(i), lbl = c.querySelector('.tl-pd');
    function move(ev) {
      var d = Math.max(0.3, Math.min(600, round1(d0 + (ev.clientX - x0) / pps)));
      state.pageMeta[i] = Object.assign({}, state.pageMeta[i], { dur: d, durAuto: false });
      c.style.width = Math.max(6, d * pps - 3) + 'px'; lbl.textContent = M.fmtTime(d);
      placeHead();
    }
    function up() { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); PB.scheduleSave(); PB.emit('meta'); }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }
  function dragTrack(e, tr, clip) {
    e.preventDefault(); e.stopPropagation();
    TL.stop();
    selectTrack(tr.id);
    var which = e.target.classList.contains('tl-hl') ? 'l' : e.target.classList.contains('tl-hr') ? 'r' : 'm';
    var x0 = e.clientX, at0 = tr.at, from0 = tr.from, len0 = tr.len, moved = false;
    function move(ev) {
      var d = (ev.clientX - x0) / pps;
      if (Math.abs(ev.clientX - x0) > 2) moved = true;
      if (which === 'm') tr.at = Math.max(0, round1(at0 + d));
      else if (which === 'l') {
        var nf = Math.max(0, Math.min(from0 + len0 - 0.3, from0 + d));
        if (at0 + (nf - from0) < 0) nf = from0 - at0;
        var delta = nf - from0;
        tr.from = round1(nf); tr.at = round1(at0 + delta); tr.len = round1(len0 - delta);
      } else tr.len = Math.max(0.3, Math.min((tr.dur || len0) - tr.from, round1(len0 + d)));
      clip.style.left = (tr.at * pps) + 'px'; clip.style.width = Math.max(8, tr.len * pps) + 'px';
    }
    function up() {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (moved) { PB.scheduleSave(); render(); PB.updateCtx(); }
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }
  function selectTrack(id) {
    selTrack = id;
    if (id && canvas.getActiveObject()) { canvas.discardActiveObject(); canvas.requestRenderAll(); }
    $$('.tl-clip', rowTracks).forEach(function (c, k) { c.classList.toggle('on', state.audio[k] && state.audio[k].id === id); });
    PB.updateCtx();
  }
  TL.selectTrack = selectTrack;
  ruler.addEventListener('pointerdown', function (e) {
    e.preventDefault(); TL.stop();
    var r = ruler.getBoundingClientRect();
    seek((e.clientX - r.left) / pps);
    function move(ev) { head = Math.max(0, Math.min(total(), (ev.clientX - r.left) / pps)); placeHead(); }
    function up() { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); seek(head); }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  });

  /* ---------- Audio toolbar (shown when a track is selected) ---------- */
  TL.trackControls = function (ctx, btn, sep) {
    var tr = TL.selected(); if (!tr) return;
    ctx.appendChild(h('span', { class: 'cb-title' }, PB.icon('audio-lines') + ' ' + PB.esc(tr.name)));
    var vol = tr.volume == null ? 1 : tr.volume;
    ctx.appendChild(btn(vol > 0 ? 'volume-2' : 'volume-x', 'Volume', function (e, b) {
      PB.popover(b, function (p) {
        p.appendChild(PB.slider('Volume', 0, 100, 1, Math.round(vol * 100), function (v) { tr.volume = v / 100; }, function () { PB.scheduleSave(); PB.updateCtx(); }));
      });
    }, { label: Math.round(vol * 100) + '%', cls: 'labeled' }));
    ctx.appendChild(btn('audio-waveform', 'Fade in and fade out', function (e, b) {
      PB.popover(b, function (p) {
        p.appendChild(PB.slider('Fade in (seconds)', 0, 10, 0.1, tr.fadeIn || 0, function (v) { tr.fadeIn = Math.min(v, tr.len / 2); }, function () { PB.scheduleSave(); render(); }));
        p.appendChild(PB.slider('Fade out (seconds)', 0, 10, 0.1, tr.fadeOut || 0, function (v) { tr.fadeOut = Math.min(v, tr.len / 2); }, function () { PB.scheduleSave(); render(); }));
      });
    }, { label: 'Fade', cls: 'labeled', on: tr.fadeIn > 0 || tr.fadeOut > 0 }));
    ctx.appendChild(btn('scissors', 'Trim: drag the ends of the clip in the timeline. Click to fit it to the design.', function () {
      var T = total(); tr.len = Math.max(0.3, Math.min(tr.dur - tr.from, T - tr.at)); PB.scheduleSave(); render(); PB.updateCtx();
      PB.toast('The audio now ends with the design. Drag its ends in the timeline to trim it further.', 3500);
    }, { label: 'Fit to design', cls: 'labeled' }));
    ctx.appendChild(h('span', { class: 'trim-len' }, M.fmtTime(tr.len)));
    if (PB.openCaptions) ctx.appendChild(btn('captions', 'Captions: write the speech in this audio as timed text', function () { PB.openCaptions({ track: tr }); }, { label: 'Captions', cls: 'labeled' }));
    if (PB.beatSync) ctx.appendChild(btn('drum', 'Beat sync: change pages on the beat of this audio', function () { PB.beatSync(tr); }, { label: 'Beat sync', cls: 'labeled' }));
    ctx.appendChild(sep());
    ctx.appendChild(btn('trash-2', 'Delete this audio (Delete)', function () { deleteTrack(tr.id); }, { label: 'Delete', cls: 'labeled' }));
    ctx.appendChild(h('span', { class: 'spacer' }));
    ctx.appendChild(btn('check', 'Done', function () { selectTrack(null); }, { label: 'Done', cls: 'labeled primary' }));
  };
  function deleteTrack(id) { M.removeAudioTrack(id); selTrack = null; render(); PB.updateCtx(); }

  /* ---------- Playing the design in the editor ---------- */
  TL.playing = function () { return !!play; };
  TL.toggle = function () { if (play) TL.stop(); else TL.play(); };
  function setPlayIcon() {
    var b = $('#btnPlay'); if (!b) return;
    b.innerHTML = PB.icon(play ? 'pause' : 'play'); b.title = play ? 'Pause (Space)' : 'Play (Space)';
    b.classList.toggle('on', !!play);
  }
  TL.play = function () {
    if (play || state.readOnly === 'present') return;
    if (PB.cropping) PB.endCrop(true);
    if (PB.photo && PB.photo.brushing()) PB.photo.endBrush(true);
    if (M.trimming()) M.endTrim(true);
    M.stop();
    var a = canvas.getActiveObject(); if (a && a.isEditing) a.exitEditing();
    canvas.discardActiveObject(); canvas.requestRenderAll();
    state.pages[state.current] = PB.snapshot();
    // From the end, play the whole design again. Otherwise start from the page
    // being edited when the playhead is somewhere else.
    if (head >= total() - 0.05) head = 0;
    else if (pageAt(head).i !== state.current) head = PB.pageStart(state.current);
    var dpr = Math.min(2, window.devicePixelRatio || 1), cw = canvas.getWidth(), ch = canvas.getHeight();
    var ov = document.createElement('canvas');
    ov.className = 'play-overlay'; ov.width = Math.round(cw * dpr); ov.height = Math.round(ch * dpr);
    ov.style.width = cw + 'px'; ov.style.height = ch + 'px';
    ov.title = 'Click to pause';
    ov.addEventListener('pointerdown', function (e) { e.preventDefault(); TL.stop(); });
    canvas.wrapperEl.appendChild(ov);
    play = { ov: ov, ctx: ov.getContext('2d'), scale: state.zoom * dpr, players: {}, cur: null, i: -1, start: 0, T0: head, t0: performance.now(), prev: null, trans: null, raf: 0, token: 0 };
    document.body.classList.add('tl-playing');
    setPlayIcon();
    M.prepareAudio();
    step();
  };
  function playerFor(i) {
    if (!play.players[i]) play.players[i] = PB.makePlayer(i, play.scale, { media: { live: true } });
    return play.players[i];
  }
  function step() {
    if (!play) return;
    var p = play, now = performance.now(), T = p.T0 + (now - p.t0) / 1000, tot = total();
    if (T >= tot) { head = tot; TL.stop(); return; }
    var at = pageAt(T);
    if (at.i !== p.i) {
      var snap = p.cur ? PB.copyCanvas(p.cur.el) : null;
      if (p.cur && p.cur.pauseMedia) p.cur.pauseMedia();
      p.i = at.i; p.cur = null; p.start = at.start; p.prev = snap;
      p.trans = snap ? (state.pageMeta[at.i] || {}).transition || null : null;
      var tok = ++p.token;
      playerFor(at.i).then(function (pl) { if (play === p && p.token === tok) { p.cur = pl; if (pl.setIncoming) pl.setIncoming(!!snap); } });
      if (at.i + 1 < state.pages.length) playerFor(at.i + 1);
    }
    if (!p.cur) {
      // Hold the clock while the page (and its videos) load.
      p.T0 = T; p.t0 = now;
      M.syncAudio(T, false);
    } else {
      var t = T - p.start;
      p.cur.renderAt(t, true);
      p.ctx.clearRect(0, 0, p.ov.width, p.ov.height);
      PB.composite(p.ctx, p.cur.el, p.prev, p.trans, t, { x: 0, y: 0, w: p.ov.width, h: p.ov.height });
      M.syncAudio(T, true);
    }
    head = T; placeHead();
    p.raf = requestAnimationFrame(step);
  }
  TL.stop = function () {
    if (!play) return;
    var p = play; play = null;
    cancelAnimationFrame(p.raf);
    Object.keys(p.players).forEach(function (k) { p.players[k].then(function (pl) { if (pl.pauseMedia) pl.pauseMedia(); pl.dispose(); }); });
    p.ov.remove();
    M.stopAudio();
    document.body.classList.remove('tl-playing');
    setPlayIcon();
    var at = pageAt(Math.min(head, total() - 0.001));
    if (at.i !== state.current) PB.gotoPage(at.i);
    placeHead();
  };

  /* ---------- Wiring ---------- */
  $('#btnPlay').addEventListener('click', function () { TL.toggle(); });
  $('#btnTimeline').addEventListener('click', function () { TL.show(); });
  ['page', 'meta', 'audio', 'thumb', 'size'].forEach(function (ev) { PB.on(ev, renderSoon); });
  PB.on('page', function () {
    // Keep the playhead on the page being edited.
    if (play) return;
    var s = PB.pageStart(state.current), e = s + PB.pageDur(state.current);
    var last = state.current === state.pages.length - 1;
    // The very end of the design belongs to the last page.
    if (head < s - 1e-6 || head > e + 1e-6 || (!last && head >= e - 1e-6)) { head = s; placeHead(); }
  });
  PB.on('load', function () {
    TL.stop(); head = 0; selTrack = null; timingOn = false;
    var hasMedia = state.audio.length > 0 || state.pages.some(function (p) { return p.indexOf('"pbVideo":{') > -1; });
    var pref = null; try { pref = localStorage.getItem('pixboard.timeline'); } catch (e) { /* private mode */ }
    TL.show(hasMedia || pref === '1');
  });
  PB.on('zoom', function () { if (play) TL.stop(); });
  PB.on('audio', function (tr) { if (tr && tr.id) { if (!shown) TL.show(true); selectTrack(tr.id); } });
  PB.on('video', function () { if (!shown && !play) TL.show(true); });
  canvas.on('selection:created', function () { if (selTrack) { selTrack = null; renderSoon(); } else if (timingOn) renderSoon(); });
  canvas.on('selection:updated', function () { if (timingOn) renderSoon(); });
  canvas.on('selection:cleared', function () { if (timingOn) renderSoon(); });
  canvas.on('mouse:down', function () { if (selTrack && !canvas.getActiveObject()) { selTrack = null; renderSoon(); PB.updateCtx(); } });
  window.addEventListener('resize', PB.debounce(function () { if (shown) render(); }, 120));
  document.addEventListener('keydown', function (e) {
    if ($('#editor') && $('#editor').hidden) return;
    if (!$('#present').hidden || document.querySelector('dialog[open]')) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    var a = canvas.getActiveObject();
    if (a && a.isEditing) return;
    if (e.key === ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && (play || shown || state.audio.length)) { e.preventDefault(); e.stopPropagation(); TL.toggle(); return; }
    if (play && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); TL.stop(); return; }
    if (selTrack && !a && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); e.stopPropagation(); deleteTrack(selTrack); }
  }, true);
  setPlayIcon();
})();
