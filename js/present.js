/* Pixboard presenting: full screen, presenter view (a second window with the notes, the next page and a timer),
 * autoplay, present and record (camera and microphone), and magic shortcuts while presenting: blur, confetti,
 * drumroll, mic drop, bubbles, quiet, curtain call and a countdown timer. The effects are drawn in code and
 * their sounds are made in code too, so nothing is downloaded.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, canvas = PB.canvas, state = PB.state;
  var P = null, PV = null, uiTimer = null;
  var pres = $('#present'), pc = $('#presentCanvas'), fxc = $('#presentFx');
  function clamp(v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function shortTime(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); }
  function clock(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(s % 60); }
  var FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  /* ---------- Ways to present ---------- */
  var TYPES = [
    { id: 'full', name: 'Full screen', icon: 'maximize-2', desc: 'Show your design across the whole screen.' },
    { id: 'presenter', name: 'Presenter view', icon: 'presentation', desc: 'See your notes, the next page and a timer in a second window.' },
    { id: 'auto', name: 'Autoplay', icon: 'play', desc: 'Pages move on by themselves, using each page\'s duration.' },
    { id: 'record', name: 'Present and record', icon: 'video', desc: 'Record yourself presenting with your camera and microphone.' }
  ];
  PB.PRESENT_TYPES = TYPES;
  var TYPE_KEY = 'pb.presentType';
  function savedType() {
    var t = null;
    try { t = localStorage.getItem(TYPE_KEY); } catch (e) { /* storage blocked */ }
    return TYPES.some(function (x) { return x.id === t; }) ? t : 'full';
  }
  function saveType(t) { try { localStorage.setItem(TYPE_KEY, t); } catch (e) { /* storage blocked */ } }
  // Start a presentation of the given kind.
  PB.presentAs = function (type, start) {
    start = start || 0;
    if (type === 'presenter') PB.present(start, { presenter: true });
    else if (type === 'auto') PB.present(start, { auto: true });
    else if (type === 'record') PB.openRecordStudio(start);
    else PB.present(start);
  };
  // The Present menu in the top bar: pick how to present, then start.
  PB.presentMenu = function (anchor) {
    var type = savedType(), from = 'first';
    PB.popover(anchor, function (p) {
      p.innerHTML = '<h3>Present</h3>';
      var list = document.createElement('div'); list.className = 'pm-list';
      TYPES.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pm-opt' + (t.id === type ? ' on' : ''); b.setAttribute('data-type', t.id);
        b.innerHTML = PB.icon(t.icon) + '<span class="pm-txt"><b>' + PB.esc(t.name) + '</b><span>' + PB.esc(t.desc) + '</span></span>';
        b.addEventListener('click', function () {
          type = t.id;
          $$('.pm-opt', list).forEach(function (x) { x.classList.toggle('on', x === b); });
        });
        b.addEventListener('dblclick', function () { begin(); });
        list.appendChild(b);
      });
      p.appendChild(list);
      if (state.pages.length > 1) {
        var seg = document.createElement('div'); seg.className = 'seg pm-from';
        [['first', 'From the first page'], ['current', 'From this page']].forEach(function (o) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('data-from', o[0]);
          if (o[0] === from) b.classList.add('on');
          b.addEventListener('click', function () { from = o[0]; $$('button', seg).forEach(function (x) { x.classList.toggle('on', x === b); }); });
          seg.appendChild(b);
        });
        p.appendChild(seg);
      }
      var go = document.createElement('button');
      go.type = 'button'; go.className = 'btn primary full pm-go'; go.innerHTML = PB.icon('play') + '<span>Present</span>';
      go.addEventListener('click', begin);
      p.appendChild(go);
      function begin() { PB.closePopover(); saveType(type); PB.presentAs(type, from === 'current' ? state.current : 0); }
    }, { cls: 'present-pop' });
  };

  /* ---------- Presentation ---------- */
  PB.present = function (start, opts) {
    opts = opts || {};
    if (P) PB.exitPresent(true);
    PB.stopPreview();
    if (PB.timeline) PB.timeline.stop();
    if (PB.media) { PB.media.stop(); PB.media.prepareAudio(); }
    if (PB.cropping) PB.endCrop(true);
    if (PB.drawing && PB.stopDrawing) PB.stopDrawing();
    if (canvas.getActiveObject() && canvas.getActiveObject().isEditing) canvas.getActiveObject().exitEditing();
    canvas.discardActiveObject(); canvas.requestRenderAll();
    state.pages[state.current] = PB.snapshot();
    P = { i: 0, players: {}, auto: !!opts.auto, viewer: !!opts.viewer, raf: 0, t0: 0, cur: null, prev: null, trans: null,
      notes: false, full: false, exitWithFull: false, token: 0, leaving: false, exiting: null,
      side: false, inline: null, rec: null, noteSize: 18, tick: 0,
      clock: { acc: 0, from: performance.now(), paused: false } };
    pres.hidden = false; pres.classList.toggle('viewer', P.viewer);
    document.body.classList.add('presenting');
    $('#viewBanner').hidden = !P.viewer;
    $('#presentExit').hidden = P.viewer;
    $('#presentNotes').hidden = true;
    $('#presentKeysPanel').hidden = true;
    setAutoIcon();
    PB.fillIcons(pres);
    clearFx(true);
    var popup = false;
    if (opts.presenter) {
      popup = openPresenterWindow();
      if (!popup) PB.toast('Your browser blocked the presenter window, so your notes, the next page and the timer are shown beside the page.', 6000);
    }
    setSide(!!(opts.record || (opts.presenter && !popup)));
    if (opts.record) setupRecording(opts.record);
    if (!opts.noFullscreen && !opts.presenter && !opts.record && pres.requestFullscreen) {
      P.exitWithFull = true;
      try { var fp = pres.requestFullscreen(); if (fp && fp.then) fp.then(function () { if (P) P.full = true; }).catch(function () {}); } catch (e) { /* not allowed */ }
    }
    sizePresent();
    P.tick = setInterval(tick, 500);
    go(Math.max(0, Math.min(start || 0, state.pages.length - 1)), false);
    if (opts.autoAdvanceOnce) setTimeout(function () { if (P) next(); }, 700);
    if (popup) PB.toast('Presenter view is open in its own window. Press F on this screen to show it full screen.', 5000);
    showUi();
    tick();
  };
  PB.presenting = function () { return !!P; };
  // Where the page sits: the whole screen, or the space left by the side panel and the recording bar.
  function stage() {
    var w = window.innerWidth, hh = window.innerHeight, top = P.rec ? 56 : 0;
    var side = P.side ? ($('#presentSide').offsetWidth || 340) : 0, padding = (P.side || P.rec) ? 24 : 0;
    return { x: padding, y: top + padding, w: Math.max(40, w - side - padding * 2), h: Math.max(40, hh - top - padding * 2) };
  }
  function sizePresent() {
    if (!P) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, hh = window.innerHeight;
    [pc, fxc].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(hh * dpr); c.style.width = w + 'px'; c.style.height = hh + 'px'; });
    var b = stage(), s = Math.min(b.w / PB.W(), b.h / PB.H());
    P.dpr = dpr;
    P.css = { x: b.x + (b.w - PB.W() * s) / 2, y: b.y + (b.h - PB.H() * s) / 2, s: s };
    P.rect = { x: P.css.x * dpr, y: P.css.y * dpr, w: PB.W() * s * dpr, h: PB.H() * s * dpr };
    var newScale = s * dpr;
    if (P.scale && Math.abs(P.scale - newScale) > 0.001) {
      Object.keys(P.players).forEach(function (k) { P.players[k].then(function (pl) { if (!P || pl !== P.cur) pl.dispose(); }); });
      P.players = {};
    }
    P.scale = newScale;
    placeCam();
    if (fxBusy()) fxStart();
  }
  function player(i) {
    if (!P.players[i]) P.players[i] = PB.makePlayer(i, P.scale, { defaultDur: 5, media: { live: true } });
    return P.players[i];
  }
  // Audio runs on its own clock so it keeps playing while a page stays up longer than its duration.
  function audioTime() { return P && P.aT0 != null ? (performance.now() - P.aT0) / 1000 : 0; }
  function go(i, withTrans) {
    if (!P || i < 0 || i >= state.pages.length) return;
    var prevSnap = withTrans && P.cur ? PB.copyCanvas(P.cur.el) : null;
    if (P.cur && P.cur.pauseMedia) P.cur.pauseMedia();
    P.exiting = null;
    var ps = PB.pageStart(i), aT = audioTime();
    if (P.aT0 == null || aT < ps || aT >= ps + PB.pageDur(i)) P.aT0 = performance.now() - ps * 1000;
    P.i = i; var tok = ++P.token;
    $('#presentCount').textContent = (i + 1) + ' / ' + state.pages.length;
    // Moving on lifts the mic drop and opens the curtains.
    if (FX.mic) FX.mic = null;
    openCurtain();
    renderNotes(); clearLinks(); updatePanels();
    player(i).then(function (pl) {
      if (!P || P.token !== tok) return;
      P.cur = pl; P.prev = prevSnap;
      P.trans = withTrans ? ((state.pageMeta[i] || {}).transition || null) : null;
      if (pl.setIncoming) pl.setIncoming(!!prevSnap);
      P.t0 = performance.now();
      placeLinks(pl);
      loop();
      drawNext();
    });
  }
  function loop() {
    if (!P || !P.cur) return;
    cancelAnimationFrame(P.raf);
    var t = (performance.now() - P.t0) / 1000, pl = P.cur;
    if (P.exiting) {
      // Exit animations play out before the next page.
      t = P.exiting.from + (performance.now() - P.exiting.t0) / 1000;
      if (t >= pl.duration) { var to = P.exiting.to; P.exiting = null; go(to, true); return; }
    } else if (!P.auto && pl.exitAt < Infinity) t = Math.min(t, pl.exitAt); // the page waits for the presenter
    pl.renderAt(t, true);
    if (PB.media && !P.viewer) PB.media.syncAudio(audioTime(), true);
    var ctx = pc.getContext('2d');
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, pc.width, pc.height);
    PB.composite(ctx, pl.el, P.prev, P.trans, t, P.rect);
    mirror();
    var td = P.trans && P.trans.type && P.trans.type !== 'none' ? (P.trans.dur || 0.7) : 0;
    if (P.auto && t >= pl.duration) { next(true); return; }
    if (P.exiting || t < Math.max(pl.animEnd, td) + 0.1 || pl.hasLoop || P.auto || (state.audio && state.audio.length)) P.raf = requestAnimationFrame(loop);
  }
  function next(auto) {
    if (!P) return;
    var to = P.i < state.pages.length - 1 ? P.i + 1 : (P.auto && auto ? 0 : -1);
    if (to < 0) { if (!auto) PB.toast(P.viewer ? 'That was the last page.' : 'End of presentation. Press Esc to exit.', 1800); return; }
    var pl = P.cur;
    // Elements set to animate on exit leave first, unless the presenter skips ahead again.
    if (!auto && !P.exiting && pl && pl.exitAt < pl.duration - 0.02) { P.exiting = { from: pl.exitAt, t0: performance.now(), to: to }; loop(); return; }
    go(to, true);
  }
  function prev() { if (P && P.i > 0) go(P.i - 1, false); }
  PB.presentNext = next; PB.presentPrev = prev;
  PB.presentGo = function (i) { go(i, false); };
  PB.exitPresent = function (silent) {
    if (!P) return;
    cancelAnimationFrame(P.raf); clearInterval(P.tick);
    if (PB.media) PB.media.stopAudio();
    if (P.rec) endRecording(P.rec);
    Object.keys(P.players).forEach(function (k) { P.players[k].then(function (pl) { pl.dispose(); }); });
    var i = P.i, viewer = P.viewer;
    P.leaving = true;
    closePresenterWindow();
    clearFx(true);
    if (document.fullscreenElement) { try { document.exitFullscreen().catch(function () {}); } catch (e) { /* ignore */ } }
    P = null;
    var side = $('#presentSide'); side.hidden = true; side.innerHTML = '';
    $('#presentRec').hidden = true; $('#presentKeysPanel').hidden = true;
    var cam = $('#presentCam'); cam.hidden = true; cam.srcObject = null;
    pres.classList.remove('side', 'rec', 'fx-blur');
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
  function toggleNotes() {
    if (!P) return;
    // With the notes already beside the page, N opens the presenter window instead of a second copy.
    P.notes = !P.notes; renderNotes();
    var b = $('#presentNotesBtn'); if (b) b.classList.toggle('on', P.notes);
  }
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
    if (e.clientX < P.css.x + PB.W() * P.css.s * 0.2) prev(); else next();
  });
  pc.addEventListener('contextmenu', function (e) { e.preventDefault(); prev(); });
  $('#presentPrev').addEventListener('click', function () { prev(); });
  $('#presentNext').addEventListener('click', function () { next(); });
  $('#presentAuto').addEventListener('click', toggleAuto);
  $('#presentExit').addEventListener('click', function () { PB.exitPresent(); });
  $('#presentNotesBtn').addEventListener('click', toggleNotes);
  $('#presentFull').addEventListener('click', toggleFull);
  $('#presentPv').addEventListener('click', function () { openPresenterFromShow(); });
  $('#presentKeys').addEventListener('click', toggleKeys);
  function openPresenterFromShow() {
    if (!P) return;
    if (PV && !PV.win.closed) { try { PV.win.focus(); } catch (e) { /* ignore */ } return; }
    if (openPresenterWindow()) { updatePanels(); drawNext(); mirror(); if (P.side && !P.rec) { setSide(false); sizePresent(); go(P.i, false); } }
    else if (!P.side) { setSide(true); sizePresent(); go(P.i, false); PB.toast('Your browser blocked the presenter window, so the notes are shown beside the page.', 4000); }
  }

  /* ---------- Keyboard ---------- */
  function onKey(e) {
    if (!P) return;
    var k = e.key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    var lk = k && k.length === 1 ? k.toLowerCase() : k;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, false); }
    else if (k === 'End') { e.preventDefault(); go(state.pages.length - 1, false); }
    else if (k === 'Escape') {
      if ($('#presentKeysPanel').hidden === false) { e.preventDefault(); toggleKeys(); }
      else if (!P.viewer) { e.preventDefault(); PB.exitPresent(); }
    }
    else if (lk === 'f') toggleFull();
    else if (lk === 'a') toggleAuto();
    else if (lk === 'n') toggleNotes();
    else if (lk === 'p') openPresenterFromShow();
    else if (k === '?') toggleKeys();
    else if (MAGIC[lk]) { e.preventDefault(); MAGIC[lk](); fxStart(); }
    else if (/^[0-9]$/.test(k)) { e.preventDefault(); setTimer(+k); fxStart(); }
    else return;
    showUi();
  }
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('fullscreenchange', function () {
    if (!P) return;
    if (document.fullscreenElement) P.full = true;
    else { var was = P.full; P.full = false; if (was && P.exitWithFull && !P.viewer) { PB.exitPresent(); return; } }
    setTimeout(function () { if (P) { sizePresent(); go(P.i, false); } }, 60);
  });
  window.addEventListener('resize', PB.debounce(function () { if (P) { sizePresent(); go(P.i, false); } }, 150));

  /* ---------- Magic shortcuts ---------- */
  var KEYS = [
    ['B', 'Blur the page'], ['C', 'Confetti'], ['D', 'Drumroll'], ['M', 'Mic drop'], ['O', 'Bubbles'],
    ['Q', 'Quiet'], ['U', 'Curtain call'], ['X', 'Clear the effects'], ['1 to 9', 'Timer, in minutes'], ['0', 'Clear the timer']
  ];
  (function buildKeys() {
    var host = $('#presentKeysPanel');
    host.innerHTML = '<h4>Magic shortcuts</h4><dl>' + KEYS.map(function (x) {
      return '<dt><kbd>' + x[0] + '</kbd></dt><dd>' + x[1] + '</dd>';
    }).join('') + '</dl><p class="pk-more">Arrows move between pages. A autoplays, N shows notes, P opens presenter view, F goes full screen and Esc ends the presentation.</p>';
  })();
  function toggleKeys() {
    var host = $('#presentKeysPanel'); host.hidden = !host.hidden;
    $('#presentKeys').classList.toggle('on', !host.hidden);
  }
  var FX = { blur: false, parts: [], drum: null, mic: null, quiet: null, curtain: null, timer: null, count: null, raf: 0, last: 0, pops: 0 };
  var MAGIC = {
    b: function () { FX.blur = !FX.blur; pres.classList.toggle('fx-blur', FX.blur); },
    c: confetti,
    d: function () { FX.drum = { t0: performance.now(), dur: 3700, crash: 2850 }; sound('drumroll'); },
    m: function () { FX.mic = { t0: performance.now(), thud: false }; },
    o: bubbles,
    q: function () { FX.quiet = { t0: performance.now(), dur: 3600 }; sound('shh'); },
    u: function () { if (FX.curtain && !FX.curtain.opening) return; FX.curtain = { t0: performance.now(), opening: false, from: 0 }; sound('applause'); },
    x: function () { clearFx(false); }
  };
  PB.presentFx = function () {
    return { blur: FX.blur, parts: FX.parts.length, drum: !!FX.drum, mic: !!FX.mic, quiet: !!FX.quiet,
      curtain: FX.curtain ? (FX.curtain.opening ? 'opening' : 'closed') : null, timer: FX.timer ? Math.max(0, Math.ceil((FX.timer.end - performance.now()) / 1000)) : null,
      countdown: !!FX.count, sounds: playing.length };
  };
  function clearFx(all) {
    FX.blur = false; pres.classList.remove('fx-blur');
    FX.parts = []; FX.drum = null; FX.mic = null; FX.quiet = null;
    if (all) { FX.curtain = null; FX.timer = null; FX.count = null; } else openCurtain();
    stopSounds();
    if (all) { var c = fxc.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fxc.width, fxc.height); }
    else fxStart();
  }
  function fxBusy() { return !!(FX.parts.length || FX.drum || FX.mic || FX.quiet || FX.curtain || FX.timer || FX.count || (P && P.rec && P.rec.state === 'paused')); }
  function fxStart() { if (!FX.raf && P) { FX.last = performance.now(); FX.raf = requestAnimationFrame(fxLoop); } }
  function fxLoop(now) {
    FX.raf = 0;
    if (!P || !P.rect) return;
    var dt = Math.min(0.05, Math.max(0, (now - FX.last) / 1000)); FX.last = now;
    drawFx(now, dt);
    mirror();
    if (fxBusy()) FX.raf = requestAnimationFrame(fxLoop);
  }
  function drawFx(now, dt) {
    var ctx = fxc.getContext('2d'), r = P.rect, u = Math.min(r.w, r.h) / 100;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, fxc.width, fxc.height);
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    if (FX.curtain) drawCurtain(ctx, r, u, now);
    if (FX.parts.length) stepParts(ctx, r, u, dt);
    if (FX.drum) drawDrum(ctx, r, u, now);
    if (FX.quiet) drawQuiet(ctx, r, u, now);
    if (FX.mic) drawMic(ctx, r, u, now);
    if (FX.count) drawCount(ctx, r, u, now);
    if (P.rec && P.rec.state === 'paused') drawPaused(ctx, r, u);
    if (FX.timer) drawTimer(ctx, r, u, now);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, rad) {
    rad = Math.min(rad, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
  }
  function pill(ctx, cx, cy, text, fs, bg) {
    ctx.font = '700 ' + Math.round(fs) + 'px ' + FONT;
    var tw = ctx.measureText(text).width, w = tw + fs * 1.6, h = fs * 1.9;
    ctx.fillStyle = bg; roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + fs * 0.05);
  }

  // Confetti flies up from both bottom corners and flutters down.
  var CONFETTI = ['#ff4d6d', '#ffb703', '#06d6a0', '#3a86ff', '#8338ec', '#fb5607', '#ff8fab', '#00bbf9'];
  function confetti() {
    for (var k = 0; k < 240; k++) {
      var left = k % 2 === 0;
      FX.parts.push({ kind: 'conf', x: left ? 0.01 : 0.99, y: 1.03, vx: (left ? 1 : -1) * (0.12 + Math.random() * 0.5), vy: -(1.0 + Math.random() * 0.85),
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12, s: 1.1 + Math.random() * 1.1, c: CONFETTI[k % CONFETTI.length],
        wob: Math.random() * 6.28, dot: Math.random() < 0.22, age: 0, delay: Math.random() * 0.22 });
    }
    sound('pop');
  }
  // Bubbles rise from the bottom and pop on the way up.
  function bubbles() {
    for (var k = 0; k < 34; k++) {
      FX.parts.push({ kind: 'bub', x: 0.04 + Math.random() * 0.92, y: 1.1 + Math.random() * 0.7, s: 2.4 + Math.random() * 5.6, vy: -(0.15 + Math.random() * 0.17),
        wob: Math.random() * 6.28, popAt: 0.04 + Math.random() * 0.55, age: 0, delay: 0 });
    }
    sound('bloop');
  }
  function stepParts(ctx, r, u, dt) {
    var keep = [];
    for (var k = 0; k < FX.parts.length; k++) {
      var p = FX.parts[k];
      if (p.delay > 0) { p.delay -= dt; keep.push(p); continue; }
      p.age += dt;
      var px, py;
      if (p.kind === 'conf') {
        p.vx *= Math.pow(0.4, dt);
        p.vy += 1.25 * dt;
        if (p.vy > 0.3) p.vy = 0.3 + (p.vy - 0.3) * Math.pow(0.02, dt);
        p.x += (p.vx + (p.vy > 0 ? Math.sin(p.age * 4 + p.wob) * 0.06 : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y > 1.08 && p.vy > 0) continue;
        px = r.x + p.x * r.w; py = r.y + p.y * r.h;
        ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.dot) { ctx.beginPath(); ctx.arc(0, 0, p.s * u * 0.45, 0, 6.2832); ctx.fill(); }
        else { ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(p.age * 7 + p.wob))); ctx.fillRect(-p.s * u * 0.45, -p.s * u * 0.8, p.s * u * 0.9, p.s * u * 1.6); }
        ctx.restore();
      } else if (p.kind === 'bub') {
        p.y += p.vy * dt; p.x += Math.cos(p.age * 2.2 + p.wob) * 0.025 * dt;
        if (p.y < p.popAt) {
          keep.push({ kind: 'ring', x: p.x, y: p.y, s: p.s, age: 0, delay: 0 });
          if (FX.pops++ % 2 === 0) sound('bloop', 0.5);
          continue;
        }
        px = r.x + p.x * r.w; py = r.y + p.y * r.h;
        var rad = p.s * u, g = ctx.createRadialGradient(px - rad * 0.3, py - rad * 0.3, rad * 0.1, px, py, rad);
        g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.75, 'rgba(160,210,255,0.18)'); g.addColorStop(1, 'rgba(205,235,255,0.6)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.2832); ctx.fill();
        ctx.lineWidth = Math.max(1, rad * 0.06); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px - rad * 0.38, py - rad * 0.42, rad * 0.22, rad * 0.11, -0.7, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
      } else if (p.kind === 'ring') {
        if (p.age > 0.35) continue;
        var q = p.age / 0.35;
        ctx.beginPath(); ctx.arc(r.x + p.x * r.w, r.y + p.y * r.h, p.s * u * (1 + q * 0.8), 0, 6.2832);
        ctx.lineWidth = Math.max(1, p.s * u * 0.08); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - q)) + ')'; ctx.stroke();
      }
      keep.push(p);
    }
    FX.parts = keep;
  }
  // A drum with two sticks rolling faster and faster, then a crash.
  function drawDrum(ctx, r, u, now) {
    var D = FX.drum, t = now - D.t0;
    if (t > D.dur) { FX.drum = null; return; }
    var a = Math.min(1, t / 200, (D.dur - t) / 400), ct = t - D.crash;
    ctx.save(); ctx.globalAlpha = a;
    if (ct > 0 && ct < 500) { ctx.fillStyle = 'rgba(255,255,255,' + (0.35 * (1 - ct / 500)) + ')'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    var cx = r.x + r.w / 2, w = 30 * u, hgt = 13 * u, cy = r.y + r.h - hgt / 2 - 9 * u, ry = w * 0.13;
    if (ct > 0 && ct < 700) {
      // A burst behind the drum on the crash.
      var q = ct / 700;
      ctx.strokeStyle = 'rgba(255,214,102,' + (1 - q) + ')'; ctx.lineWidth = 1.2 * u; ctx.lineCap = 'round';
      for (var k = 0; k < 12; k++) {
        var an = k / 12 * 6.2832, r0 = w * (0.45 + q * 0.4), r1 = r0 + 6 * u;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r0, cy - hgt / 2 + Math.sin(an) * r0 * 0.6); ctx.lineTo(cx + Math.cos(an) * r1, cy - hgt / 2 + Math.sin(an) * r1 * 0.6); ctx.stroke();
      }
    }
    var shake = ct < 0 ? Math.sin(t / 16) * 0.25 * u * Math.min(1, t / 2800) : 0;
    ctx.translate(shake, 0);
    var bg = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    bg.addColorStop(0, '#8f1d27'); bg.addColorStop(0.5, '#d8424e'); bg.addColorStop(1, '#8f1d27');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - hgt / 2); ctx.lineTo(cx - w / 2, cy + hgt / 2);
    ctx.ellipse(cx, cy + hgt / 2, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + w / 2, cy - hgt / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 0.5 * u;
    ctx.beginPath();
    for (var z = 0; z <= 6; z++) { var zx = cx - w / 2 + w * z / 6; ctx.lineTo(zx, z % 2 ? cy + hgt / 2 + ry * 0.6 : cy - hgt / 2 + ry * 0.6); }
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - hgt / 2, w / 2, ry, 0, 0, 6.2832); ctx.fillStyle = '#f4efe4'; ctx.fill();
    ctx.lineWidth = 0.9 * u; ctx.strokeStyle = '#f2c14e'; ctx.stroke();
    // Sticks: they alternate quickly while rolling and lift on the crash.
    var roll = ct < 0 ? Math.sin(t / 1000 * 6.2832 * (7 + 6 * Math.min(1, t / D.crash))) : 0;
    [-1, 1].forEach(function (side, j) {
      var lift = ct < 0 ? (1 + (j ? -roll : roll)) * 2.4 * u : 8 * u;
      var hx = cx + side * w * 0.62, hy = cy - hgt / 2 - 15 * u, tx = cx + side * w * 0.16, ty = cy - hgt / 2 - ry * 0.2 - lift;
      ctx.strokeStyle = '#b5835a'; ctx.lineWidth = 1.6 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, ty, 1.2 * u, 0, 6.2832); ctx.fillStyle = '#d9b48c'; ctx.fill();
    });
    ctx.restore();
  }
  // A microphone falls, hits the floor, tips over, and the screen goes dark.
  function drawMic(ctx, r, u, now) {
    var M = FX.mic, t = (now - M.t0) / 1000, floor = r.y + r.h - 3 * u, x = r.x + r.w / 2, fall = 0.55, y, ang = 0;
    if (t < fall) { var e = t / fall; y = r.y - 4 * u + (floor - r.y + 4 * u) * e * e; }
    else {
      y = floor;
      if (!M.thud) { M.thud = true; sound('thud'); }
      var k = clamp((t - fall) / 0.5);
      ang = -1.2 * (1 - Math.pow(1 - k, 3)) + Math.sin(k * Math.PI) * 0.1;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-1.8 * u, 0); ctx.lineTo(1.8 * u, 0); ctx.lineTo(2.6 * u, -22 * u); ctx.lineTo(-2.6 * u, -22 * u); ctx.closePath();
    var g = ctx.createLinearGradient(-2.6 * u, 0, 2.6 * u, 0); g.addColorStop(0, '#1d2028'); g.addColorStop(0.45, '#4a4f5c'); g.addColorStop(1, '#16181e');
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#9aa0ad'; ctx.fillRect(-3.2 * u, -25 * u, 6.4 * u, 3.2 * u);
    var hy = -31 * u, hr = 6.6 * u, hg = ctx.createRadialGradient(-2 * u, hy - 2.5 * u, hr * 0.2, 0, hy, hr);
    hg.addColorStop(0, '#eef0f4'); hg.addColorStop(0.6, '#a9aeb9'); hg.addColorStop(1, '#5d626e');
    ctx.beginPath(); ctx.arc(0, hy, hr, 0, 6.2832); ctx.fillStyle = hg; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,44,54,0.35)'; ctx.lineWidth = Math.max(1, 0.35 * u);
    for (var m = -6; m <= 6; m++) {
      ctx.beginPath(); ctx.moveTo(m * u * 1.2 - hr, hy - hr); ctx.lineTo(m * u * 1.2 + hr, hy + hr); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m * u * 1.2 + hr, hy - hr); ctx.lineTo(m * u * 1.2 - hr, hy + hr); ctx.stroke();
    }
    ctx.restore(); ctx.restore();
    var dark = clamp((t - 0.95) / 0.9);
    if (dark > 0) { ctx.fillStyle = 'rgba(0,0,0,' + dark + ')'; ctx.fillRect(r.x, r.y, r.w, r.h); }
  }
  // Quiet: the page dims behind a face asking for quiet.
  function drawQuiet(ctx, r, u, now) {
    var Q = FX.quiet, t = now - Q.t0;
    if (t > Q.dur) { FX.quiet = null; return; }
    var a = Math.min(1, t / 250, (Q.dur - t) / 450);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,10,16,0.62)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2 - 5 * u, R = 16 * u * (1 + 0.03 * Math.sin(t / 170));
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#3b2a12'; ctx.lineCap = 'round'; ctx.lineWidth = 1.3 * u;
    ctx.beginPath(); ctx.arc(cx - 5.5 * u, cy - 3.5 * u, 2.4 * u, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 5.5 * u, cy - 3.5 * u, 2.4 * u, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.lineWidth = 1.8 * u; ctx.beginPath(); ctx.moveTo(cx - 4.5 * u, cy + 6 * u); ctx.quadraticCurveTo(cx, cy + 7.5 * u, cx + 4.5 * u, cy + 6 * u); ctx.stroke();
    ctx.fillStyle = '#f0a868'; roundRect(ctx, cx - 1.7 * u, cy - 1 * u, 3.4 * u, 15 * u, 1.7 * u); ctx.fill();
    ctx.lineWidth = 0.5 * u; ctx.strokeStyle = 'rgba(59,42,18,0.5)'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 ' + Math.round(6 * u) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('Quiet please', cx, cy + R + 4 * u);
    ctx.restore();
  }
  // Curtain call: two drapes close in from the sides under a valance.
  function curtainAmount(now) {
    var c = FX.curtain; if (!c) return 0;
    var k = clamp((now - c.t0) / (c.opening ? 1300 : 1700)), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    return c.opening ? c.from * (1 - e) : e;
  }
  function openCurtain() {
    if (!FX.curtain || FX.curtain.opening) return;
    FX.curtain = { t0: performance.now(), opening: true, from: curtainAmount(performance.now()) };
    fxStart();
  }
  function drape(ctx, x, y, w, h, right, u) {
    if (w <= 0) return;
    var folds = Math.max(3, Math.round(w / (7 * u))), g = ctx.createLinearGradient(x, 0, x + w, 0);
    for (var k = 0; k <= folds * 2; k++) g.addColorStop(k / (folds * 2), k % 2 ? '#b3202d' : '#6e0f18');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    var edge = right ? x : x + w - 4 * u, sg = ctx.createLinearGradient(edge, 0, edge + 4 * u, 0);
    sg.addColorStop(0, right ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0)'); sg.addColorStop(1, right ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.4)');
    ctx.fillStyle = sg; ctx.fillRect(edge, y, 4 * u, h);
  }
  function drawCurtain(ctx, r, u, now) {
    var c = curtainAmount(now);
    if (FX.curtain.opening && c <= 0.001) { FX.curtain = null; return; }
    var wv = r.w / 2 * c + (c > 0.99 ? 2 : 0);
    drape(ctx, r.x, r.y, wv, r.h, false, u);
    drape(ctx, r.x + r.w - wv, r.y, wv, r.h, true, u);
    var vh = 10 * u * Math.min(1, c * 4);
    if (vh > 0.5) {
      var vg = ctx.createLinearGradient(0, r.y, 0, r.y + vh); vg.addColorStop(0, '#5c0b13'); vg.addColorStop(1, '#9a1622');
      ctx.fillStyle = vg; ctx.fillRect(r.x, r.y, r.w, vh);
      var n = Math.max(6, Math.round(r.w / (12 * u))), sw = r.w / n;
      for (var k = 0; k < n; k++) { ctx.beginPath(); ctx.arc(r.x + sw * (k + 0.5), r.y + vh, sw / 2, 0, Math.PI); ctx.fill(); }
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(r.x, r.y + vh - 0.6 * u, r.w, 0.6 * u);
    }
  }
  // The countdown timer from the number keys.
  function setTimer(min) {
    if (!min) { if (FX.timer) { FX.timer = null; PB.toast('Timer cleared.', 1200); } return; }
    FX.timer = { end: performance.now() + min * 60000, total: min * 60000, done: 0 };
  }
  function drawTimer(ctx, r, u, now) {
    var T = FX.timer, left = T.end - now;
    if (left <= 0 && !T.done) { T.done = now; sound('chime'); }
    if (T.done && now - T.done > 8000) { FX.timer = null; return; }
    var s = Math.ceil(Math.max(0, left) / 1000), txt = T.done ? 'Time\'s up' : Math.floor(s / 60) + ':' + pad(s % 60);
    var fs = Math.max(12, 3.6 * u), padX = fs * 0.8, padY = fs * 0.45;
    ctx.font = '700 ' + Math.round(fs) + 'px ' + FONT;
    var tw = ctx.measureText(txt).width, bw = tw + padX * 2 + fs * 1.3, bh = fs + padY * 2, bx = r.x + r.w - bw - 2.5 * u, by = r.y + 2.5 * u;
    var warn = T.done || left < 10000, blink = T.done ? Math.floor((now - T.done) / 400) % 2 === 0 : true;
    ctx.fillStyle = warn ? (blink ? 'rgba(214,64,75,0.95)' : 'rgba(150,40,48,0.95)') : 'rgba(20,24,36,0.82)';
    roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    var ix = bx + padX + fs * 0.45, iy = by + bh / 2, ir = fs * 0.42;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, fs * 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix, iy - ir * 0.6); ctx.moveTo(ix, iy); ctx.lineTo(ix + ir * 0.45, iy); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, ix + ir + fs * 0.45, iy + fs * 0.04);
  }
  // 3, 2, 1 before a recording starts.
  function drawCount(ctx, r, u, now) {
    var t = (now - FX.count.t0) / 1000;
    if (t >= 3) { var done = FX.count.done; FX.count = null; if (done) done(); return; }
    ctx.fillStyle = 'rgba(8,10,16,0.55)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = 14 * u, f = t % 1;
    ctx.lineWidth = 1.6 * u; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (1 - f)); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 ' + Math.round(13 * u) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(3 - Math.floor(t)), cx, cy + u);
    ctx.font = '600 ' + Math.round(3.4 * u) + 'px ' + FONT; ctx.fillText('Recording starts in', cx, cy - R - 5 * u);
  }
  function drawPaused(ctx, r, u) {
    ctx.fillStyle = 'rgba(8,10,16,0.45)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    pill(ctx, r.x + r.w / 2, r.y + r.h / 2, 'Recording paused', Math.max(12, 3.8 * u), 'rgba(20,24,36,0.9)');
  }

  /* ---------- Sounds, made in code ---------- */
  var AC = null, SND = {}, playing = [];
  function audio() {
    if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume().catch(function () { /* waits for a click */ });
    return AC;
  }
  function sound(name, vol) {
    var ac = audio(); if (!ac) return;
    var buf = SND[name] || (SND[name] = synth(name, ac));
    var src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf; g.gain.value = vol == null ? 0.8 : vol;
    src.connect(g); g.connect(ac.destination);
    if (P && P.rec && P.rec.dest) g.connect(P.rec.dest); // sounds are part of a recording too
    src.onended = function () { var k = playing.indexOf(src); if (k > -1) playing.splice(k, 1); };
    playing.push(src);
    src.start();
  }
  function stopSounds() { playing.slice().forEach(function (s) { try { s.stop(); } catch (e) { /* already ended */ } }); playing = []; }
  function synth(name, ac) {
    var sr = ac.sampleRate, len = { drumroll: 4.3, applause: 3.8, shh: 1.5, thud: 1.4, pop: 0.8, bloop: 0.22, chime: 2.4 }[name] || 1;
    var buf = ac.createBuffer(1, Math.ceil(len * sr), sr), d = buf.getChannelData(0), i;
    function rnd() { return Math.random() * 2 - 1; }
    function at(t) { return Math.floor(t * sr); }
    function snare(t0, a, body) {
      var i0 = at(t0), n = at(0.12), p = 0;
      for (var j = 0; j < n && i0 + j < d.length; j++) {
        var tt = j / sr, z = rnd(), hp = z - p; p = z;
        d[i0 + j] += a * (0.55 * hp * Math.exp(-tt / 0.03) + (body || 0.45) * Math.sin(6.2832 * 185 * tt) * Math.exp(-tt / 0.035));
      }
    }
    function kick(t0, a) {
      var i0 = at(t0), n = at(0.7), ph = 0;
      for (var j = 0; j < n && i0 + j < d.length; j++) { var tt = j / sr, f = 45 + 75 * Math.exp(-tt / 0.06); ph += 6.2832 * f / sr; d[i0 + j] += a * Math.sin(ph) * Math.exp(-tt / 0.28); }
    }
    function hiss(t0, a, decay) {
      var i0 = at(t0), p = 0, lp = 0;
      for (var j = 0; i0 + j < d.length; j++) { var tt = j / sr, z = rnd(), hp = z - p; p = z; lp += (hp - lp) * 0.6; d[i0 + j] += a * lp * Math.min(1, tt / 0.004) * Math.exp(-tt / decay); }
    }
    function tone(t0, f, a, decay, l) {
      var i0 = at(t0), n = at(l);
      for (var j = 0; j < n && i0 + j < d.length; j++) {
        var tt = j / sr;
        d[i0 + j] += a * Math.min(1, tt / 0.005) * Math.exp(-tt / decay) * (Math.sin(6.2832 * f * tt) + 0.35 * Math.sin(6.2832 * f * 2 * tt) + 0.12 * Math.sin(6.2832 * f * 3 * tt));
      }
    }
    function clap(t0, a) {
      for (var b = 0; b < 3; b++) {
        var i0 = at(t0 + b * 0.0045), n = at(b === 2 ? 0.05 : 0.008), p = 0, dec = b === 2 ? 0.012 : 0.0025;
        for (var j = 0; j < n && i0 + j < d.length; j++) { var tt = j / sr, z = rnd(), hp = z - p; p = z; d[i0 + j] += a * hp * 0.6 * Math.exp(-tt / dec); }
      }
    }
    if (name === 'drumroll') {
      var t = 0.02, k = 0;
      while (t < 2.8) { var q = t / 2.8; snare(t + rnd() * 0.004, (0.16 + 0.55 * Math.pow(q, 1.6)) * (k % 2 ? 0.82 : 1)); t += 1 / (12 + 12 * q); k++; }
      kick(2.85, 1); hiss(2.85, 0.9, 0.9); snare(2.85, 0.9, 0.8);
    } else if (name === 'applause') {
      for (var c = 0; c < 2600; c++) {
        var ct = Math.random() * 3.6, env = Math.min(1, ct / 0.35) * (ct > 2.4 ? Math.max(0, 1 - (ct - 2.4) / 1.2) : 1);
        if (Math.random() < env) clap(ct, 0.2 + Math.random() * 0.45);
      }
    } else if (name === 'shh') {
      var p0 = 0, lp0 = 0;
      for (i = 0; i < d.length; i++) {
        var ts = i / sr, z0 = rnd(), hp0 = z0 - p0; p0 = z0; lp0 += (hp0 - lp0) * 0.45;
        d[i] = lp0 * 0.6 * Math.min(1, ts / 0.12) * (ts > 0.85 ? Math.max(0, 1 - (ts - 0.85) / 0.55) : 1);
      }
    } else if (name === 'thud') {
      kick(0, 1.2);
      var lp1 = 0; for (i = 0; i < d.length; i++) { lp1 += (rnd() - lp1) * 0.02; d[i] += lp1 * 3 * Math.exp(-i / sr / 0.18); }
      hiss(0.01, 0.12, 0.25);
    } else if (name === 'pop') {
      hiss(0, 0.9, 0.018);
      var ph = 0; for (i = 0; i < at(0.25); i++) { var tp = i / sr; ph += 6.2832 * (160 + 360 * Math.exp(-tp / 0.05)) / sr; d[i] += 0.6 * Math.sin(ph) * Math.exp(-tp / 0.07); }
      for (var s = 0; s < 6; s++) tone(0.08 + Math.random() * 0.4, 1500 + Math.random() * 1100, 0.12, 0.05, 0.25);
    } else if (name === 'bloop') {
      var ph2 = 0; for (i = 0; i < d.length; i++) { var tb = i / sr; ph2 += 6.2832 * (280 + 650 * tb / len) / sr; d[i] = 0.5 * Math.sin(ph2) * Math.sin(Math.PI * Math.min(1, tb / len)); }
    } else if (name === 'chime') {
      tone(0, 987.8, 0.35, 0.5, 2); tone(0.22, 1318.5, 0.35, 0.6, 2); tone(0.44, 1975.5, 0.22, 0.5, 1.9);
    }
    var peak = 0; for (i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    if (peak > 0.95) for (i = 0; i < d.length; i++) d[i] *= 0.95 / peak;
    return buf;
  }

  /* ---------- Presenter view ---------- */
  // The same panel shows in the presenter window and beside the page when that window cannot open.
  var PANEL_CSS = [
    '[hidden]{display:none!important}',
    'body.pv-body{margin:0;height:100vh;background:#11141b;overflow:hidden}',
    '.pv{display:flex;flex-direction:column;height:100%;color:#e9ecf2;font:14px/1.45 ' + FONT + ';box-sizing:border-box}',
    '.pv *{box-sizing:border-box}',
    '.pv .ic{width:18px;height:18px;display:block}',
    '.pv-top{display:flex;align-items:center;gap:6px;padding:10px 14px;border-bottom:1px solid #262c38}',
    '.pv-timer{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;margin-right:6px}',
    '.pv-timer.paused{color:#8b94a7}',
    '.pv-grow{flex:1}',
    '.pv-btn{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;padding:0 8px;border:0;border-radius:8px;background:#232937;color:#e9ecf2;cursor:pointer;font:inherit;font-weight:600}',
    '.pv-btn:hover{background:#2e3547}',
    '.pv-btn.sm{min-width:30px;height:28px;font-size:12px}',
    '.pv-end{border:0;border-radius:8px;padding:8px 14px;background:#d6404b;color:#fff;font:inherit;font-weight:600;cursor:pointer}',
    '.pv-end:hover{background:#b9323c}',
    '.pv-main{flex:1;display:flex;gap:16px;padding:14px;min-height:0}',
    '.pv-cur{flex:1.7;min-width:0;min-height:0;position:relative;background:#0b0d12;border-radius:10px;overflow:hidden}',
    '.pv-cur canvas,.pv-next canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block}',
    '.pv-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;min-height:0}',
    '.pv-lbl{display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#8b94a7}',
    '.pv-next{position:relative;width:100%;max-height:32vh;background:#0b0d12;border-radius:8px;overflow:hidden;flex:none}',
    '.pv-none{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#8b94a7;font-size:13px}',
    '.pv-notes{flex:1;overflow-y:auto;background:#1b2029;border-radius:8px;padding:12px 14px;white-space:pre-wrap;min-height:80px}',
    '.pv-notes.empty{color:#7b8496;font-style:italic}',
    '.pv-nav{display:flex;align-items:center;justify-content:center;gap:10px;padding:10px;border-top:1px solid #262c38}',
    '.pv-count{min-width:64px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}',
    '.pv-inline .pv-top{padding:10px 12px}',
    '.pv-inline .pv-main{padding:12px}'
  ].join('\n');
  (function () { var st = document.createElement('style'); st.id = 'pbPresenterCss'; st.textContent = PANEL_CSS; document.head.appendChild(st); })();
  function buildPanel(doc, host, popup) {
    var root = doc.createElement('div');
    root.className = 'pv ' + (popup ? 'pv-popup' : 'pv-inline');
    root.innerHTML =
      '<div class="pv-top">' +
        '<span class="pv-timer" data-r="timer" title="Time since you started">00:00</span>' +
        '<button class="pv-btn" type="button" data-act="pause" title="Pause the timer">' + PB.icon('pause') + '</button>' +
        '<button class="pv-btn" type="button" data-act="reset" title="Reset the timer">' + PB.icon('timer-reset') + '</button>' +
        '<span class="pv-grow"></span>' +
        (popup ? '<button class="pv-end" type="button" data-act="end">End presentation</button>' : '') +
      '</div>' +
      '<div class="pv-main">' +
        (popup ? '<div class="pv-cur" data-r="curBox"><canvas data-r="cur"></canvas></div>' : '') +
        '<div class="pv-col">' +
          '<div class="pv-lbl">Next</div>' +
          '<div class="pv-next" data-r="nextBox"><canvas data-r="next"></canvas><span class="pv-none" data-r="nextNone" hidden>End of presentation</span></div>' +
          '<div class="pv-lbl">Notes<span class="pv-grow"></span>' +
            '<button class="pv-btn sm" type="button" data-act="smaller" title="Smaller notes">A-</button>' +
            '<button class="pv-btn sm" type="button" data-act="bigger" title="Bigger notes">A+</button></div>' +
          '<div class="pv-notes" data-r="notes"></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-nav">' +
        '<button class="pv-btn" type="button" data-act="prev" title="Previous page">' + PB.icon('chevron-left') + '</button>' +
        '<span class="pv-count" data-r="count">1 / 1</span>' +
        '<button class="pv-btn" type="button" data-act="next" title="Next page">' + PB.icon('chevron-right') + '</button>' +
      '</div>';
    host.appendChild(root);
    var refs = { root: root, doc: doc };
    Array.prototype.forEach.call(root.querySelectorAll('[data-r]'), function (n) { refs[n.getAttribute('data-r')] = n; });
    refs.nextBox.style.aspectRatio = PB.W() + ' / ' + PB.H();
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b) panelAct(b.getAttribute('data-act')); });
    return refs;
  }
  function panels() {
    var a = [];
    if (P && P.inline) a.push(P.inline);
    if (PV) { if (PV.win.closed) PV = null; else a.push(PV.refs); }
    return a;
  }
  function setSide(on) {
    P.side = on; pres.classList.toggle('side', on);
    var host = $('#presentSide'); host.hidden = !on;
    if (on && !P.inline) { host.innerHTML = ''; P.inline = buildPanel(document, host, false); }
    if (!on && P.inline) { host.innerHTML = ''; P.inline = null; }
  }
  function updatePanels() {
    if (!P) return;
    var notes = ((state.pageMeta[P.i] || {}).notes || '').trim();
    panels().forEach(function (r) {
      r.count.textContent = (P.i + 1) + ' / ' + state.pages.length;
      r.notes.textContent = notes || 'No notes for this page.';
      r.notes.classList.toggle('empty', !notes);
      r.notes.style.fontSize = P.noteSize + 'px';
      var last = P.i + 1 >= state.pages.length;
      r.nextNone.hidden = !last; r.next.hidden = last;
    });
    setPauseIcons();
  }
  // The next page as it looks once its animations have played.
  function drawNext() {
    if (!P || !panels().length) return;
    var j = P.i + 1, tok = P.token;
    if (j >= state.pages.length) return;
    player(j).then(function (pl) {
      if (!P || P.token !== tok || pl === P.cur) return;
      var t = isFinite(pl.exitAt) ? pl.exitAt : pl.animEnd;
      pl.renderAt(Math.min(t, pl.duration), false);
      panels().forEach(function (r) { paintInto(r.next, pl.el, 0, 0, pl.el.width, pl.el.height); });
    });
  }
  function paintInto(cv, src, sx, sy, sw, sh, over) {
    var box = cv.parentNode, win = cv.ownerDocument.defaultView || window, dpr = Math.min(2, win.devicePixelRatio || 1);
    var bw = box.clientWidth - 2, bh = box.clientHeight - 2;
    if (bw < 4 || bh < 4 || sw < 1 || sh < 1) return;
    var s = Math.min(bw / sw, bh / sh), w = Math.max(1, Math.floor(sw * s)), h = Math.max(1, Math.floor(sh * s));
    var cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    var c = cv.getContext('2d');
    c.clearRect(0, 0, cw, ch);
    c.drawImage(src, sx, sy, sw, sh, 0, 0, cw, ch);
    if (over) c.drawImage(over, sx, sy, sw, sh, 0, 0, cw, ch);
  }
  // The presenter window shows the page as the audience sees it.
  function mirror() {
    if (!PV || !P || !P.rect) return;
    if (PV.win.closed) { PV = null; return; }
    var r = P.rect;
    paintInto(PV.refs.cur, pc, r.x, r.y, r.w, r.h, fxBusy() ? fxc : null);
  }
  function elapsed() { var c = P.clock; return c.acc + (c.paused ? 0 : performance.now() - c.from); }
  function tick() {
    if (!P) return;
    var txt = clock(elapsed() / 1000);
    panels().forEach(function (r) { r.timer.textContent = txt; r.timer.classList.toggle('paused', P.clock.paused); });
    if (P.rec) setRecBar();
  }
  function setPauseIcons() {
    if (!P) return;
    panels().forEach(function (r) {
      var b = r.root.querySelector('[data-act="pause"]');
      if (b) { b.innerHTML = PB.icon(P.clock.paused ? 'play' : 'pause'); b.title = P.clock.paused ? 'Start the timer' : 'Pause the timer'; }
    });
  }
  function panelAct(a) {
    if (!P) return;
    if (a === 'prev') prev();
    else if (a === 'next') next();
    else if (a === 'pause') {
      var c = P.clock;
      if (c.paused) { c.paused = false; c.from = performance.now(); } else { c.acc += performance.now() - c.from; c.paused = true; }
      setPauseIcons(); tick();
    } else if (a === 'reset') { P.clock = { acc: 0, from: performance.now(), paused: P.clock.paused }; tick(); }
    else if (a === 'smaller' || a === 'bigger') { P.noteSize = clamp(P.noteSize + (a === 'bigger' ? 2 : -2), 12, 40); updatePanels(); }
    else if (a === 'end') PB.exitPresent();
  }
  function openPresenterWindow() {
    var w = null;
    try { w = window.open('', 'pixboard-presenter', 'popup=yes,width=1200,height=760,left=40,top=40'); } catch (e) { w = null; }
    if (!w) return false;
    var doc;
    try {
      doc = w.document;
      doc.open();
      doc.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Presenter view | ' + PB.esc(state.name || 'Pixboard') + '</title><style>' + PANEL_CSS + '</style></head><body class="pv-body"></body></html>');
      doc.close();
    } catch (e) { try { w.close(); } catch (x) { /* ignore */ } return false; }
    var refs = buildPanel(doc, doc.body, true);
    PV = { win: w, doc: doc, refs: refs };
    doc.addEventListener('keydown', onKey, true);
    w.addEventListener('resize', PB.debounce(function () { if (P && PV && PV.win === w) { drawNext(); mirror(); } }, 120));
    w.addEventListener('pagehide', function () { if (PV && PV.win === w) PV = null; });
    try { w.focus(); } catch (e) { /* ignore */ }
    return true;
  }
  function closePresenterWindow() {
    if (!PV) return;
    var w = PV.win; PV = null;
    try { w.close(); } catch (e) { /* ignore */ }
  }
  PB.presenterWindow = function () { return PV && !PV.win.closed ? PV.win : null; };

  /* ---------- Present and record ---------- */
  var studio = { stream: null, camId: '', micId: '', start: 0, tok: 0, src: null, meterRaf: 0 };
  var dlgRec = $('#dlgRecord'), dlgDone = $('#dlgRecDone');
  PB.openRecordStudio = function (start) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      PB.toast('This browser cannot record. Try a recent version of Chrome, Edge or Firefox.', 5000); return;
    }
    studio.start = start || 0;
    PB.fillIcons(dlgRec);
    if (!dlgRec.open) dlgRec.showModal();
    $('#recStart').disabled = true;
    setStudioMsg('Starting your camera...');
    studioStreams().then(fillDevices);
  };
  function setStudioMsg(msg) { $('#recNoCam').hidden = !msg; $('#recCamMsg').textContent = msg || ''; }
  function studioStreams() {
    var tok = ++studio.tok;
    stopStudio(true);
    var wantCam = studio.camId !== 'off', wantMic = studio.micId !== 'off';
    var v = wantCam ? Object.assign({ width: { ideal: 1280 }, height: { ideal: 720 } }, studio.camId ? { deviceId: { exact: studio.camId } } : {}) : false;
    var a = wantMic ? Object.assign({ echoCancellation: true, noiseSuppression: true }, studio.micId ? { deviceId: { exact: studio.micId } } : {}) : false;
    // Ask for both, then for each alone, so a missing camera or microphone does not stop the other.
    var tries = [];
    if (v && a) tries.push({ video: v, audio: a });
    if (a) tries.push({ video: false, audio: a });
    if (v) tries.push({ video: v, audio: false });
    var k = 0, err = null;
    function attempt() {
      if (k >= tries.length) return Promise.resolve(null);
      return navigator.mediaDevices.getUserMedia(tries[k++]).catch(function (e) { err = e; return attempt(); });
    }
    return attempt().then(function (s) {
      if (tok !== studio.tok) { if (s) s.getTracks().forEach(function (t) { t.stop(); }); return; }
      studio.stream = s;
      var hasCam = !!(s && s.getVideoTracks().length), hasMic = !!(s && s.getAudioTracks().length), v2 = $('#recCam');
      v2.srcObject = hasCam ? s : null;
      if (hasCam) v2.play().catch(function () { /* muted preview */ });
      if (hasCam) setStudioMsg('');
      else if (!wantCam) setStudioMsg('Camera is off');
      else setStudioMsg(err && /NotAllowed|Security/.test(err.name || '') ? 'Pixboard is not allowed to use your camera. Allow it in your browser\'s site settings, or record without it.' : 'No camera found. You can still record your voice and the pages.');
      $('#recMicNote').textContent = hasMic ? '' : (wantMic ? 'No microphone found. The recording will have no sound.' : 'Microphone is off. The recording will have no voice.');
      $('#recStart').disabled = false;
      meter(s);
    });
  }
  function fillDevices() {
    if (!navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (list) {
      fillSel($('#recCamSel'), list.filter(function (d) { return d.kind === 'videoinput'; }), 'Camera', 'No camera', studio.camId, trackDevice('video'));
      fillSel($('#recMicSel'), list.filter(function (d) { return d.kind === 'audioinput'; }), 'Microphone', 'No microphone', studio.micId, trackDevice('audio'));
    }).catch(function () { /* the lists stay as they are */ });
  }
  function fillSel(sel, devs, word, offLabel, chosen, active) {
    sel.innerHTML = '';
    devs.forEach(function (d, k) {
      var o = document.createElement('option'); o.value = d.deviceId; o.textContent = d.label || (word + ' ' + (k + 1)); sel.appendChild(o);
    });
    var off = document.createElement('option'); off.value = 'off'; off.textContent = offLabel; sel.appendChild(off);
    var want = chosen === 'off' ? 'off' : (active || chosen || (devs[0] && devs[0].deviceId) || 'off');
    sel.value = want; if (sel.value !== want) sel.selectedIndex = 0;
  }
  function trackDevice(kind) {
    var s = studio.stream, t = s && (kind === 'video' ? s.getVideoTracks()[0] : s.getAudioTracks()[0]);
    var st = t && t.getSettings ? t.getSettings() : null;
    return (st && st.deviceId) || '';
  }
  function meter(s) {
    cancelAnimationFrame(studio.meterRaf);
    if (studio.src) { try { studio.src.disconnect(); } catch (e) { /* ignore */ } studio.src = null; }
    var bar = $('#recMeter'); bar.style.width = '0%';
    if (!s || !s.getAudioTracks().length) return;
    var ac = audio(); if (!ac) return;
    var src = ac.createMediaStreamSource(s), an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); studio.src = src;
    var data = new Uint8Array(an.fftSize);
    (function step() {
      if (!dlgRec.open) return;
      an.getByteTimeDomainData(data);
      var m = 0; for (var i = 0; i < data.length; i++) m = Math.max(m, Math.abs(data[i] - 128));
      bar.style.width = Math.min(100, m / 128 * 220) + '%';
      studio.meterRaf = requestAnimationFrame(step);
    })();
  }
  function stopStudio(stopTracks) {
    cancelAnimationFrame(studio.meterRaf);
    if (studio.src) { try { studio.src.disconnect(); } catch (e) { /* ignore */ } studio.src = null; }
    if (stopTracks && studio.stream) studio.stream.getTracks().forEach(function (t) { t.stop(); });
    studio.stream = null;
    $('#recCam').srcObject = null;
  }
  $('#recCamSel').addEventListener('change', function () { studio.camId = this.value; studioStreams(); });
  $('#recMicSel').addEventListener('change', function () { studio.micId = this.value; studioStreams(); });
  dlgRec.addEventListener('close', function () { studio.tok++; stopStudio(true); });
  $('#recStart').addEventListener('click', function () {
    var s = studio.stream; studio.stream = null; // the presentation takes over the camera and microphone
    stopStudio(false);
    dlgRec.close();
    PB.present(studio.start, { record: { stream: s } });
  });

  function setupRecording(o) {
    var R = P.rec = { stream: o.stream || null, state: 'countdown', chunks: [], pausedMs: 0, camOn: true, micOn: true };
    R.hasCam = !!(R.stream && R.stream.getVideoTracks().length);
    R.hasMic = !!(R.stream && R.stream.getAudioTracks().length);
    pres.classList.add('rec');
    $('#presentRec').hidden = false;
    var cam = $('#presentCam');
    cam.hidden = !R.hasCam;
    if (R.hasCam) { cam.srcObject = R.stream; cam.muted = true; cam.play().catch(function () { /* muted preview */ }); }
    $('#recCamBtn').disabled = !R.hasCam; $('#recMicBtn').disabled = !R.hasMic;
    PB.fillIcons($('#presentRec'));
    setRecBar();
    FX.count = { t0: performance.now(), done: startRecorder };
    fxStart();
  }
  var REC_TYPES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  function startRecorder() {
    var R = P && P.rec;
    if (!R || R.state !== 'countdown') return;
    var ar = PB.W() / PB.H(), long = 1280;
    var cw = ar >= 1 ? long : Math.round(long * ar), ch = ar >= 1 ? Math.round(long / ar) : long;
    cw += cw % 2; ch += ch % 2;
    R.canvas = document.createElement('canvas'); R.canvas.width = cw; R.canvas.height = ch;
    R.ctx = R.canvas.getContext('2d');
    var vs = R.canvas.captureStream(30), ac = audio();
    if (ac) {
      // The voice and the effect sounds go into the recording through one mix.
      R.dest = ac.createMediaStreamDestination();
      if (R.hasMic) { R.mic = ac.createMediaStreamSource(R.stream); R.micGain = ac.createGain(); R.mic.connect(R.micGain); R.micGain.connect(R.dest); }
      R.dest.stream.getAudioTracks().forEach(function (t) { vs.addTrack(t); });
    } else if (R.hasMic) R.stream.getAudioTracks().forEach(function (t) { vs.addTrack(t); });
    var mime = REC_TYPES.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || '';
    try { R.rec = new MediaRecorder(vs, mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : {}); }
    catch (e) { PB.toast('Recording could not start in this browser.', 4000); PB.exitPresent(); return; }
    R.mime = mime; R.vs = vs;
    R.rec.ondataavailable = function (e) { if (e.data && e.data.size) R.chunks.push(e.data); };
    R.rec.onstop = function () { recordingReady(R); };
    // The page starts again so its animations are in the recording.
    P.clock = { acc: 0, from: performance.now(), paused: false };
    go(P.i, false);
    recFrame();
    R.rec.start(1000);
    R.t0 = performance.now(); R.state = 'recording';
    R.frame = setInterval(recFrame, 1000 / 30);
    setRecBar();
  }
  // Each frame of the recording: the page with its effects, and the camera in a circle.
  function recFrame() {
    var R = P && P.rec;
    if (!R || !R.ctx || R.state === 'paused') return;
    var c = R.ctx, cw = R.canvas.width, ch = R.canvas.height, r = P.rect;
    c.save();
    c.fillStyle = '#000'; c.fillRect(0, 0, cw, ch);
    if (FX.blur) c.filter = 'blur(' + Math.round(cw / 70) + 'px)';
    c.drawImage(pc, r.x, r.y, r.w, r.h, 0, 0, cw, ch);
    c.restore();
    c.drawImage(fxc, r.x, r.y, r.w, r.h, 0, 0, cw, ch);
    var v = $('#presentCam');
    if (R.hasCam && R.camOn && v.readyState >= 2 && v.videoWidth) {
      var g = camGeom(cw, ch), d = g.d, x = g.x, y = g.y;
      c.save(); c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2, 0, 6.2832); c.clip();
      var s = Math.max(d / v.videoWidth, d / v.videoHeight);
      c.drawImage(v, x + (d - v.videoWidth * s) / 2, y + (d - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
      c.restore();
      c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2 - 1, 0, 6.2832); c.lineWidth = Math.max(2, d * 0.025); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    }
  }
  function camGeom(w, h) { var m = Math.min(w, h), d = Math.round(m * 0.26), g = Math.round(m * 0.04); return { d: d, x: g, y: h - g - d }; }
  function placeCam() {
    if (!P || !P.rec) return;
    var cam = $('#presentCam'), sw = PB.W() * P.css.s, sh = PB.H() * P.css.s, g = camGeom(sw, sh);
    cam.style.width = cam.style.height = g.d + 'px';
    cam.style.left = (P.css.x + g.x) + 'px'; cam.style.top = (P.css.y + g.y) + 'px';
  }
  function recElapsed(R) {
    if (!R.t0) return 0;
    var now = performance.now();
    return now - R.t0 - R.pausedMs - (R.state === 'paused' ? now - R.pausedAt : 0);
  }
  function setRecBar() {
    var R = P && P.rec; if (!R) return;
    var bar = $('#presentRec');
    bar.classList.toggle('paused', R.state === 'paused'); bar.classList.toggle('waiting', R.state === 'countdown');
    $('#recState').textContent = R.state === 'countdown' ? 'Get ready' : R.state === 'paused' ? 'Paused' : 'Recording';
    $('#recTime').textContent = clock(recElapsed(R) / 1000);
    var pb = $('#recPause'), paused = R.state === 'paused';
    pb.disabled = R.state === 'countdown';
    if (pb.getAttribute('data-state') !== String(paused)) {
      pb.setAttribute('data-state', String(paused));
      pb.innerHTML = PB.icon(paused ? 'circle-dot' : 'pause') + '<span>' + (paused ? 'Resume' : 'Pause') + '</span>';
    }
    var cb = $('#recCamBtn'), mb = $('#recMicBtn');
    cb.innerHTML = PB.icon(R.camOn && R.hasCam ? 'video' : 'video-off'); cb.title = R.camOn ? 'Hide the camera' : 'Show the camera'; cb.classList.toggle('off', !R.camOn || !R.hasCam);
    mb.innerHTML = PB.icon(R.micOn && R.hasMic ? 'mic' : 'mic-off'); mb.title = R.micOn ? 'Mute the microphone' : 'Unmute the microphone'; mb.classList.toggle('off', !R.micOn || !R.hasMic);
  }
  function togglePauseRec() {
    var R = P && P.rec; if (!R || !R.rec || R.state === 'countdown') return;
    if (R.state === 'paused') {
      R.pausedMs += performance.now() - R.pausedAt; R.state = 'recording';
      if (FX.raf || fxBusy()) drawFx(performance.now(), 0);
      recFrame();
      try { R.rec.resume(); } catch (e) { /* ignore */ }
    } else {
      try { R.rec.pause(); } catch (e) { /* ignore */ }
      R.state = 'paused'; R.pausedAt = performance.now();
    }
    fxStart(); setRecBar();
  }
  $('#recPause').addEventListener('click', togglePauseRec);
  $('#recEnd').addEventListener('click', function () { PB.exitPresent(); });
  $('#recCamBtn').addEventListener('click', function () {
    var R = P && P.rec; if (!R || !R.hasCam) return;
    R.camOn = !R.camOn; $('#presentCam').hidden = !R.camOn; setRecBar();
  });
  $('#recMicBtn').addEventListener('click', function () {
    var R = P && P.rec; if (!R || !R.hasMic) return;
    R.micOn = !R.micOn;
    if (R.micGain) R.micGain.gain.value = R.micOn ? 1 : 0;
    else R.stream.getAudioTracks().forEach(function (t) { t.enabled = R.micOn; });
    setRecBar();
  });
  function endRecording(R) {
    clearInterval(R.frame);
    if (R.rec && R.rec.state !== 'inactive') {
      R.duration = recElapsed(R);
      if (R.state === 'paused') { R.pausedMs += performance.now() - R.pausedAt; }
      R.state = 'stopping';
      try { R.rec.stop(); } catch (e) { stopRecTracks(R); }
    } else stopRecTracks(R); // it ended during the countdown, so there is nothing to keep
    R.state = R.rec ? 'stopping' : 'cancelled';
  }
  function stopRecTracks(R) {
    if (R.stream) R.stream.getTracks().forEach(function (t) { t.stop(); });
    if (R.vs) R.vs.getTracks().forEach(function (t) { t.stop(); });
    [R.mic, R.micGain].forEach(function (n) { if (n) { try { n.disconnect(); } catch (e) { /* ignore */ } } });
  }
  var last = null;
  function recordingReady(R) {
    stopRecTracks(R);
    var type = (R.rec.mimeType || R.mime || 'video/webm').split(';')[0] || 'video/webm';
    var blob = new Blob(R.chunks, { type: type });
    if (!blob.size) { PB.toast('The recording was empty.', 3000); return; }
    if (last && last.url) URL.revokeObjectURL(last.url);
    last = { blob: blob, type: type, ext: type.indexOf('mp4') > -1 ? 'mp4' : 'webm', url: URL.createObjectURL(blob), duration: (R.duration || 0) / 1000, saved: false };
    var v = $('#recResult'); v.src = last.url;
    $('#recInfo').textContent = 'Length ' + shortTime(last.duration) + ', ' + (blob.size / 1048576).toFixed(1) + ' MB, ' + last.ext.toUpperCase() + ' video. It stays on this device until you download it or add it to your uploads.';
    $('#recUpload').disabled = false;
    PB.fillIcons(dlgDone);
    if (!dlgDone.open) dlgDone.showModal();
  }
  PB.lastRecording = function () { return last; };
  $('#recDownload').addEventListener('click', function () {
    if (!last) return;
    PB.download(last.blob, PB.safeName() + '-recording.' + last.ext);
    last.saved = true;
  });
  $('#recUpload').addEventListener('click', function () {
    if (!last || !PB.media) return;
    var b = this; b.disabled = true;
    var f = new File([last.blob], (state.name || 'Design') + ' recording.' + last.ext, { type: last.type });
    PB.toast('Adding the recording to your uploads...', 20000);
    PB.media.importFile(f).then(function (rec) {
      if (PB.addMediaUpload) PB.addMediaUpload(rec);
      last.saved = true;
      PB.toast('The recording is in Uploads, under Videos.', 3000);
    }).catch(function (e) { b.disabled = false; PB.toast((e && e.message) || 'Could not add the recording.', 5000); });
  });
  function closeDone(force) {
    if (!last || last.saved || force) { dlgDone.close(); $('#recResult').removeAttribute('src'); return; }
    PB.confirm('Discard this recording? It has not been downloaded or added to your uploads.', 'Discard', true).then(function (ok) {
      if (ok) { last.saved = true; dlgDone.close(); $('#recResult').removeAttribute('src'); }
    });
  }
  $('#recDiscard').addEventListener('click', function () { closeDone(false); });
  $('#recDoneClose').addEventListener('click', function () { closeDone(false); });
  dlgDone.addEventListener('cancel', function (e) { e.preventDefault(); closeDone(false); });
  dlgDone.addEventListener('close', function () { var v = $('#recResult'); try { v.pause(); } catch (e) { /* ignore */ } });
})();
