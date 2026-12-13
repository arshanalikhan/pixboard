/* Pixboard media: videos and audio.
 * Files live in IndexedDB (PB_STORE media) because they are too big for design JSON. A video on a page is a
 * fabric.Image that shows a poster frame and carries pbVideo = { id, dur, start, end, volume, loop }; while it
 * plays, the image draws a <video> element instead. Audio tracks belong to the whole design:
 * state.audio = [{ id, media, name, at, from, len, dur, volume, fadeIn, fadeOut }], where `at` is where the clip
 * starts on the design timeline, `from` is where it starts inside the file and `len` is how long it plays.
 */
(function () {
  'use strict';
  var PB = window.PB, canvas = PB.canvas, state = PB.state, STORE = window.PB_STORE;
  var M = PB.media = {};
  state.audio = state.audio || [];
  PB.MEDIABUNNY = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.0/dist/bundles/mediabunny.min.mjs';
  var mbP = null;
  PB.loadMediabunny = function () {
    if (!mbP) mbP = import(PB.MEDIABUNNY).catch(function (e) { mbP = null; throw e; });
    return mbP;
  };
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  M.fmtTime = function (s) {
    s = Math.max(0, s || 0);
    if (s < 60) return (Math.round(s * 10) / 10).toFixed(1) + 's';
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  };
  M.clock = function (s) {
    s = Math.max(0, s || 0);
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  };

  /* ---------- Files ---------- */
  var recs = {}, urls = {};
  M.get = function (id) {
    if (!id) return Promise.resolve(null);
    if (recs[id]) return Promise.resolve(recs[id]);
    return STORE.getMedia(id).then(function (r) { if (r) recs[id] = r; return r || null; });
  };
  M.url = function (id) {
    if (urls[id]) return Promise.resolve(urls[id]);
    return M.get(id).then(function (r) {
      if (!r || !r.blob) return null;
      if (!urls[id]) urls[id] = URL.createObjectURL(r.blob);
      return urls[id];
    });
  };
  M.kindOf = function (f) {
    var t = (f && f.type) || '', n = (f && f.name) || '';
    if (/^video\//.test(t) || /\.(mp4|m4v|webm|mov|ogv|mkv)$/i.test(n)) return 'video';
    if (/^audio\//.test(t) || /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|weba)$/i.test(n)) return 'audio';
    return null;
  };
  function newId() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  // Some recordings report an endless duration until the end of the file has been read.
  function realDuration(el) {
    return new Promise(function (resolve) {
      if (isFinite(el.duration) && el.duration > 0) { resolve(el.duration); return; }
      var done = false;
      function fin() {
        if (done) return; done = true;
        el.removeEventListener('durationchange', chk); el.removeEventListener('timeupdate', chk);
        resolve(isFinite(el.duration) && el.duration > 0 ? el.duration : 0);
      }
      function chk() { if (isFinite(el.duration) && el.duration > 0) fin(); }
      el.addEventListener('durationchange', chk); el.addEventListener('timeupdate', chk);
      try { el.currentTime = 1e7; } catch (e) { fin(); }
      setTimeout(fin, 5000);
    });
  }
  function seekTo(v, t) {
    return new Promise(function (resolve) {
      var done = false;
      function fin() { if (done) return; done = true; v.removeEventListener('seeked', fin); resolve(v); }
      if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) { resolve(v); return; }
      v.addEventListener('seeked', fin);
      setTimeout(fin, 6000);
      try { v.currentTime = Math.max(0, t); } catch (e) { fin(); }
    });
  }
  M.seekTo = seekTo;
  function loadVideo(url) {
    return new Promise(function (resolve, reject) {
      var v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('playsinline', '');
      var t = setTimeout(function () { reject(new Error('The video took too long to load.')); }, 25000);
      v.addEventListener('loadeddata', function () { clearTimeout(t); v.width = v.videoWidth; v.height = v.videoHeight; resolve(v); }, { once: true });
      v.addEventListener('error', function () { clearTimeout(t); reject(new Error('This video format does not play in this browser.')); }, { once: true });
      v.src = url;
    });
  }
  M.loadVideo = loadVideo;
  function frameCanvas(v, maxSide) {
    var s = Math.min(1, (maxSide || 1280) / Math.max(v.videoWidth, v.videoHeight));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(v.videoWidth * s)); c.height = Math.max(1, Math.round(v.videoHeight * s));
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return c;
  }
  M.frameCanvas = frameCanvas;
  function probeVideo(blob) {
    var url = URL.createObjectURL(blob), v = null;
    return loadVideo(url).then(function (el) {
      v = el;
      if (!v.videoWidth) throw new Error('This file has no picture.');
      return realDuration(v);
    }).then(function (dur) {
      return seekTo(v, Math.min(0.05, dur / 2)).then(function () {
        var out = { duration: dur, w: v.videoWidth, h: v.videoHeight, poster: frameCanvas(v, 1280).toDataURL('image/jpeg', 0.85) };
        release(v); URL.revokeObjectURL(url);
        return out;
      });
    }).catch(function (e) { if (v) release(v); URL.revokeObjectURL(url); throw e; });
  }
  function probeAudio(blob) {
    var url = URL.createObjectURL(blob);
    return new Promise(function (resolve, reject) {
      var a = new Audio(); a.preload = 'metadata';
      var t = setTimeout(function () { reject(new Error('The audio took too long to load.')); }, 20000);
      a.addEventListener('loadedmetadata', function () {
        clearTimeout(t);
        realDuration(a).then(function (d) { a.removeAttribute('src'); URL.revokeObjectURL(url); resolve({ duration: d }); });
      }, { once: true });
      a.addEventListener('error', function () { clearTimeout(t); URL.revokeObjectURL(url); reject(new Error('This audio format does not play in this browser.')); }, { once: true });
      a.src = url;
    });
  }
  function release(v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* ignore */ } }
  M.release = release;
  // Store a video or audio file and work out its length, size and poster frame.
  M.importFile = function (file) {
    var kind = M.kindOf(file);
    if (!kind) return Promise.reject(new Error('Only videos and audio files can be added here.'));
    var rec = { id: newId(), kind: kind, name: String(file.name || kind).replace(/\.[^.]+$/, '') || kind, type: file.type || '', size: file.size || 0, blob: file, created: Date.now() };
    return (kind === 'video' ? probeVideo(file) : probeAudio(file)).then(function (info) {
      Object.assign(rec, info);
      recs[rec.id] = rec;
      return STORE.putMedia(rec);
    }).then(function () { return rec; });
  };

  /* ---------- Decoded audio (waveforms and video downloads) ---------- */
  var decoded = {};
  M.decode = function (id) {
    if (!decoded[id]) {
      decoded[id] = M.get(id).then(function (r) {
        if (!r || !r.blob) return null;
        return r.blob.arrayBuffer().then(function (buf) {
          var ac = new OfflineAudioContext(2, 1, 48000);
          return new Promise(function (resolve) {
            try { ac.decodeAudioData(buf, resolve, function () { resolve(null); }); } catch (e) { resolve(null); }
          });
        });
      }).catch(function () { return null; });
    }
    return decoded[id];
  };
  // Peaks for drawing a waveform: 0..1 values spread over the whole file.
  M.peaks = function (id, n) {
    n = n || 600;
    return M.get(id).then(function (r) {
      if (!r) return null;
      if (r.peaks && r.peaks.length) return r.peaks;
      return M.decode(id).then(function (ab) {
        if (!ab) return null;
        var out = [], ch = [], len = ab.length, step = Math.max(1, Math.floor(len / n));
        for (var c = 0; c < ab.numberOfChannels; c++) ch.push(ab.getChannelData(c));
        var max = 0;
        for (var i = 0; i < n; i++) {
          var s = i * step, e = Math.min(len, s + step), m = 0;
          for (var k = s; k < e; k += 4) for (var q = 0; q < ch.length; q++) { var v = Math.abs(ch[q][k]); if (v > m) m = v; }
          out.push(m); if (m > max) max = m;
        }
        out = out.map(function (v) { return max ? Math.round(v / max * 100) / 100 : 0; });
        r.peaks = out; STORE.putMedia(r);
        return out;
      });
    });
  };

  /* ---------- Videos on the page ---------- */
  var isVideo = M.isVideo = PB.isVideo = function (o) { return !!(o && o.type === 'image' && o.pbVideo); };
  // Playback speed of a clip: 0.25x to 4x.
  var speedOf = M.speed = function (pv) { var v = +(pv && pv.speed) || 1; return Math.max(0.25, Math.min(4, v)); };
  // Seconds of the source video the clip uses.
  var srcLen = M.srcLen = function (pv) {
    var end = pv.end != null ? pv.end : pv.dur;
    return Math.max(0.1, (end || 0) - (pv.start || 0));
  };
  // Seconds the clip lasts on the page (its source part played at its speed).
  var clipLen = M.clipLen = function (pv) { return Math.max(0.1, srcLen(pv) / speedOf(pv)); };
  // Source time to show `local` seconds after the clip started.
  var srcTime = M.srcTime = function (pv, local) {
    var s = pv.start || 0, len = srcLen(pv), u = local * speedOf(pv);
    if (local <= 0) return s;
    if (pv.loop) return s + (u % len);
    return s + Math.min(u, Math.max(0, len - 0.02));
  };
  function posterSize(o) {
    var el = o._originalElement || o._element;
    return el ? [el.naturalWidth || el.width, el.naturalHeight || el.height] : [o.width, o.height];
  }
  // Draw a <video> (or a decoded frame) in place of the poster, scaled into the poster's pixel space.
  function showFrame(o, el, w, h) {
    var ps = posterSize(o);
    // Filters and adjustments are drawn onto every frame.
    if (PB.photo && PB.photo.renderFrame && PB.photo.uses(o)) {
      var out = PB.photo.renderFrame(o, el, w || el.videoWidth || el.width, h || el.videoHeight || el.height);
      if (out) { el = out; w = out.width; h = out.height; }
    }
    o._element = el;
    o._filterScalingX = (w || el.videoWidth || el.width) / ps[0];
    o._filterScalingY = (h || el.videoHeight || el.height) / ps[1];
    o.objectCaching = false; o.dirty = true;
    if (o.group) { o.group.objectCaching = false; o.group.dirty = true; }
  }
  function showPoster(o) {
    o._element = o._originalElement;
    o._filterScalingX = 1; o._filterScalingY = 1;
    delete o.objectCaching; o.dirty = true;
    if (o.group) { delete o.group.objectCaching; o.group.dirty = true; }
    if (PB.photo && PB.photo.uses(o)) PB.photo.render(o);
  }
  M.showPoster = showPoster;
  // A page with videos lasts as long as its longest clip, until the person sets the page duration themselves.
  function fitPageDuration(o) {
    var meta = state.pageMeta[state.current] = state.pageMeta[state.current] || {};
    var need = clipLen(o.pbVideo) + ((o.pbTime && o.pbTime.start) || 0);
    if (o.pbVideo.loop) return;
    if (!meta.dur || meta.durAuto || meta.dur < need - 0.05) {
      if (!meta.dur || meta.dur < need - 0.05) meta.durAuto = true;
      M.refitPage();
    }
  }
  M.fitPageDuration = fitPageDuration;
  M.refitPage = function () {
    var meta = state.pageMeta[state.current] = state.pageMeta[state.current] || {};
    if (meta.dur && !meta.durAuto) return;
    var need = 0;
    videosIn(canvas).forEach(function (o) { if (!o.pbVideo.loop) need = Math.max(need, clipLen(o.pbVideo) + ((o.pbTime && o.pbTime.start) || 0)); });
    if (!need) return;
    need = Math.round(need * 10) / 10;
    if (meta.dur !== need) { meta.dur = need; meta.durAuto = true; PB.scheduleSave(); PB.emit('meta'); }
  };
  // Add a video to the page, or put it into the selected frame or the frame it was dropped on.
  M.addVideo = function (rec, opts) {
    opts = opts || {};
    if (!rec || !rec.poster) { PB.toast('This video is missing. Upload it again.'); return Promise.resolve(null); }
    var pv = { id: rec.id, dur: rec.duration || 0, start: 0, end: rec.duration || 0, volume: 1, loop: false };
    var target = !opts.at && PB.photoTarget ? PB.photoTarget() : null;
    if (!target && opts.at && PB.frameAt) target = PB.frameAt(opts.at);
    if (target && isVideo(target)) { M.stop(target); target.set('pbVideo', null); }
    if (target) {
      return PB.fillFrame(target, rec.poster).then(function (t) {
        if (!t) return null;
        t.set({ pbVideo: pv, name: rec.name || 'Video' });
        fitPageDuration(t); canvas.requestRenderAll(); PB.commit(); PB.emit('video', t);
        return t;
      });
    }
    return PB.loadImage(rec.poster).then(function (img) {
      var s = Math.min(PB.W() * (opts.frac || 0.8) / img.width, PB.H() * (opts.frac || 0.8) / img.height);
      img.set({ scaleX: s, scaleY: s, name: rec.name || 'Video', pbVideo: pv });
      if (opts.at) { img.setPositionByOrigin(opts.at, 'center', 'center'); PB.addObject(img, { keepPosition: true, noCommit: true }); }
      else PB.addObject(img, { noCommit: true });
      fitPageDuration(img); PB.commit(); PB.emit('video', img);
      return img;
    }).catch(function () { PB.toast('Could not add that video.'); return null; });
  };

  /* Playing a video inside the editor (the Play button on its toolbar). */
  var live = [], raf = 0;
  M.isPlaying = function (o) { return live.some(function (e) { return e.o === o; }); };
  M.anyPlaying = function () { return live.length > 0; };
  M.play = function (o) {
    if (!isVideo(o) || M.isPlaying(o)) return Promise.resolve();
    var pv = o.pbVideo, entry = { o: o, v: null, stopped: false };
    live.push(entry); PB.emit('video', o);
    return M.url(pv.id).then(function (url) {
      if (!url) throw new Error('missing');
      return loadVideo(url).then(function (v) {
        if (entry.stopped) { release(v); return; }
        entry.v = v;
        setVolume(v, pv);
        return seekTo(v, pv.start || 0).then(function () {
          if (entry.stopped) return;
          showFrame(o, v);
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () { v.muted = true; v.play().catch(function () { /* ignore */ }); });
          tick();
        });
      });
    }).catch(function (e) {
      PB.toast(e && e.message === 'missing' ? 'This video file is not on this device. Videos stay in the browser they were uploaded in.' : 'This video could not be played in this browser.', 5000);
      stopEntry(entry);
    });
  };
  function setVolume(v, pv) {
    var vol = pv.volume == null ? 1 : pv.volume;
    v.volume = clamp01(vol); v.muted = !(vol > 0);
    v.playbackRate = speedOf(pv);
    if ('preservesPitch' in v) v.preservesPitch = true;
  }
  M.setVolume = function (o, vol) {
    if (!isVideo(o)) return;
    o.pbVideo = Object.assign({}, o.pbVideo, { volume: clamp01(vol) });
    live.forEach(function (e) { if (e.o === o && e.v) setVolume(e.v, o.pbVideo); });
  };
  function tick() {
    if (raf) return;
    raf = requestAnimationFrame(function step() {
      raf = 0;
      if (!live.length) return;
      live.slice().forEach(function (e) {
        if (!e.v) return;
        var pv = e.o.pbVideo || {}, end = pv.end != null ? pv.end : pv.dur;
        if (e.v.ended || (end && e.v.currentTime >= end - 0.02)) {
          if (pv.loop) { e.v.currentTime = pv.start || 0; if (e.v.paused) e.v.play().catch(function () { /* ignore */ }); }
          else { stopEntry(e); return; }
        }
        if (PB.photo && PB.photo.uses(e.o)) showFrame(e.o, e.v);
        e.o.dirty = true;
      });
      canvas.requestRenderAll();
      if (live.length) raf = requestAnimationFrame(step);
    });
  }
  function stopEntry(e) {
    e.stopped = true;
    var i = live.indexOf(e); if (i > -1) live.splice(i, 1);
    if (e.v) release(e.v);
    showPoster(e.o); canvas.requestRenderAll();
    PB.emit('video', e.o);
  }
  M.stop = function (o) { live.slice().forEach(function (e) { if (!o || e.o === o) stopEntry(e); }); };
  M.toggle = function (o) { if (M.isPlaying(o)) M.stop(o); else M.play(o); };
  canvas.on('object:removed', function (e) { if (e.target && M.isPlaying(e.target)) M.stop(e.target); });
  var deleteSelection = PB.deleteSelection;
  PB.deleteSelection = function () {
    var had = PB.deepObjects().some(isVideo);
    deleteSelection.apply(this, arguments);
    if (had) M.refitPage();
  };

  // A new poster frame (after trimming, the page shows where the clip starts).
  M.updatePoster = function (o, v) {
    return new Promise(function (resolve) {
      var ps = posterSize(o), c = document.createElement('canvas');
      c.width = ps[0]; c.height = ps[1];
      try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); } catch (e) { resolve(); return; }
      var img = new Image();
      img.onload = function () {
        o._originalElement = img; if (!M.isPlaying(o)) { o._element = img; o._filterScalingX = o._filterScalingY = 1; }
        o.dirty = true; canvas.requestRenderAll(); resolve();
      };
      img.onerror = function () { resolve(); };
      img.src = c.toDataURL('image/jpeg', 0.85);
    });
  };

  /* ---------- Splitting a video ---------- */
  // Where to cut, in seconds since the clip started: the playing video's position, or the timeline playhead.
  M.splitPoint = function (o) {
    var e = live.filter(function (x) { return x.o === o && x.v; })[0], pv = o.pbVideo;
    if (e) return (e.v.currentTime - (pv.start || 0)) / speedOf(pv);
    if (PB.timeline && PB.timeline.isShown()) return PB.timeline.playhead() - PB.pageStart(state.current) - ((o.pbTime && o.pbTime.start) || 0);
    return null;
  };
  function splitAnim(a, keep) {
    a = PB.normAnim ? PB.normAnim(a) : a;
    if (!a) return null;
    var mode = a.mode || 'enter';
    if (mode === 'both') return Object.assign({}, a, { mode: keep });
    if (mode === keep) return a;
    return a.loop ? { type: 'none', loop: a.loop, loopDur: a.loopDur, loopInt: a.loopInt } : null;
  }
  // Cuts the clip in two: the first part ends at the cut, the second starts there and plays on.
  M.split = function (o) {
    if (!isVideo(o)) return Promise.resolve(null);
    var pv = o.pbVideo;
    if (pv.loop) { PB.toast('Turn off Loop to split this video.', 3500); return Promise.resolve(null); }
    var local = M.splitPoint(o), len = clipLen(pv);
    if (local == null || local < 0.1 || local > len - 0.1) {
      PB.toast('Play the video and press S where you want to cut, or move the timeline playhead into the clip.', 5000);
      return Promise.resolve(null);
    }
    M.stop(o);
    var cut = Math.round(srcTime(pv, local) * 100) / 100, ts = o.pbTime || {}, at = Math.round(((ts.start || 0) + local) * 100) / 100;
    return new Promise(function (resolve) {
      o.clone(function (c) {
        o.set('pbVideo', Object.assign({}, pv, { end: cut }));
        o.set('pbTime', Object.assign({}, ts, { start: ts.start || 0, end: at }));
        c.set('pbVideo', Object.assign({}, pv, { start: cut }));
        var t2 = Object.assign({}, ts, { start: at }); if (ts.end == null) delete t2.end;
        c.set('pbTime', t2);
        o.anim = splitAnim(o.anim, 'enter'); c.anim = splitAnim(c.anim, 'exit');
        c.pbUid = null;
        canvas.insertAt(c, canvas.getObjects().indexOf(o) + 1);
        canvas.discardActiveObject(); canvas.setActiveObject(c);
        M.refitPage(); canvas.requestRenderAll(); PB.commit();
        PB.toast('Split at ' + M.fmtTime(local) + '. The second part is selected.', 3000);
        PB.emit('video', c);
        // The second part shows the frame it starts with.
        M.url(pv.id).then(function (url) { return url ? loadVideo(url) : null; }).then(function (v) {
          if (!v) return;
          return seekTo(v, cut).then(function () { return M.updatePoster(c, v); }).then(function () { release(v); PB.scheduleSave(); });
        }).catch(function () { /* keep the first frame */ });
        resolve(c);
      }, PB.EXTRA.concat(['anim']));
    });
  };

  /* ---------- Trimming a video ---------- */
  var trim = null;
  M.trimming = function () { return !!trim; };
  M.trimTarget = function () { return trim ? trim.o : null; };
  M.startTrim = function (o) {
    if (!isVideo(o)) return;
    M.stop(o);
    if (PB.cropping) PB.endCrop(true);
    var pv = o.pbVideo;
    trim = { o: o, start: pv.start || 0, end: pv.end != null ? pv.end : pv.dur, dur: pv.dur, v: null, thumbs: [], playing: false };
    var t = trim;
    M.url(pv.id).then(function (url) {
      if (!url) throw new Error('missing');
      return loadVideo(url);
    }).then(function (v) {
      if (trim !== t) { release(v); return; }
      t.v = v; v.muted = true;
      if (!t.dur) t.dur = v.duration;
      return seekTo(v, t.start).then(function () { showFrame(o, v); canvas.requestRenderAll(); makeStrip(t); });
    }).catch(function () { PB.toast('This video file is not on this device, so it cannot be trimmed here.', 5000); M.endTrim(false); });
    PB.updateCtx();
  };
  function makeStrip(t) {
    var n = 10, k = 0, v = t.v;
    (function next() {
      if (trim !== t || k >= n) { if (trim === t) seekTo(v, t.start).then(function () { canvas.requestRenderAll(); }); return; }
      var at = (k + 0.5) / n * t.dur;
      seekTo(v, at).then(function () {
        if (trim !== t) return;
        var c = frameCanvas(v, 120);
        t.thumbs[k] = c.toDataURL('image/jpeg', 0.7);
        var cell = document.querySelectorAll('#ctxbar .trim-strip .ts-frames span')[k];
        if (cell) cell.style.backgroundImage = 'url(' + t.thumbs[k] + ')';
        k++; next();
      });
    })();
  }
  function trimPreview(at) {
    if (!trim || !trim.v) return;
    var t = trim;
    if (t.playing) { t.v.pause(); t.playing = false; }
    if (t.seeking) { t.pendingSeek = at; return; }
    t.seeking = true;
    seekTo(t.v, at).then(function () {
      t.seeking = false; canvas.requestRenderAll();
      if (t.pendingSeek != null) { var p = t.pendingSeek; t.pendingSeek = null; trimPreview(p); }
    });
  }
  M.trimControls = function (ctx, btn, sep) {
    var t = trim; if (!t) return;
    var h = PB.h;
    ctx.appendChild(h('span', { class: 'cb-title' }, 'Trim'));
    var play = btn('play', 'Play the trimmed clip', function () {
      if (!t.v) return;
      if (t.playing) { t.v.pause(); t.playing = false; play.innerHTML = PB.icon('play'); return; }
      t.v.muted = false; setVolume(t.v, t.o.pbVideo);
      seekTo(t.v, t.start).then(function () {
        t.playing = true; play.innerHTML = PB.icon('pause');
        t.v.play().catch(function () { t.v.muted = true; t.v.play().catch(function () { /* ignore */ }); });
        (function loop() {
          if (trim !== t || !t.playing) return;
          if (t.v.currentTime >= t.end - 0.02 || t.v.ended) { t.v.pause(); t.playing = false; play.innerHTML = PB.icon('play'); seekTo(t.v, t.start).then(function () { canvas.requestRenderAll(); }); return; }
          t.o.dirty = true; canvas.requestRenderAll(); requestAnimationFrame(loop);
        })();
      });
    });
    ctx.appendChild(play);
    var strip = h('div', { class: 'trim-strip', title: 'Drag the handles to choose the part of the video to keep' },
      '<div class="ts-frames">' + new Array(11).join('<span></span>') + '</div><div class="ts-shade ts-l"></div><div class="ts-shade ts-r"></div>' +
      '<div class="ts-win"><b class="ts-h ts-hl"></b><b class="ts-h ts-hr"></b></div>');
    t.thumbs.forEach(function (u, i) { var c = strip.querySelectorAll('.ts-frames span')[i]; if (c && u) c.style.backgroundImage = 'url(' + u + ')'; });
    var label = h('span', { class: 'trim-len' });
    function layout() {
      var d = t.dur || 1, a = t.start / d * 100, b = t.end / d * 100;
      strip.querySelector('.ts-win').style.left = a + '%'; strip.querySelector('.ts-win').style.width = (b - a) + '%';
      strip.querySelector('.ts-l').style.width = a + '%'; strip.querySelector('.ts-r').style.width = (100 - b) + '%';
      label.textContent = M.fmtTime(t.end - t.start);
    }
    function drag(e, which) {
      e.preventDefault(); e.stopPropagation();
      var r = strip.getBoundingClientRect(), d = t.dur || 1, x0 = e.clientX, s0 = t.start, e0 = t.end;
      function move(ev) {
        var dt = (ev.clientX - x0) / r.width * d;
        if (which === 'l') t.start = Math.max(0, Math.min(t.end - 0.3, s0 + dt));
        else if (which === 'r') t.end = Math.min(d, Math.max(t.start + 0.3, e0 + dt));
        else { var len = e0 - s0, ns = Math.max(0, Math.min(d - len, s0 + dt)); t.start = ns; t.end = ns + len; }
        layout(); trimPreview(which === 'r' ? t.end - 0.05 : t.start);
      }
      function up() { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); trimPreview(t.start); }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    }
    strip.querySelector('.ts-hl').addEventListener('pointerdown', function (e) { drag(e, 'l'); });
    strip.querySelector('.ts-hr').addEventListener('pointerdown', function (e) { drag(e, 'r'); });
    strip.querySelector('.ts-win').addEventListener('pointerdown', function (e) { if (!e.target.classList.contains('ts-h')) drag(e, 'm'); });
    ctx.appendChild(strip); ctx.appendChild(label);
    layout();
    ctx.appendChild(h('span', { class: 'spacer' }));
    ctx.appendChild(btn('x', 'Cancel (Esc)', function () { M.endTrim(false); }, { label: 'Cancel', cls: 'labeled' }));
    ctx.appendChild(btn('check', 'Done (Enter)', function () { M.endTrim(true); }, { label: 'Done', cls: 'labeled primary' }));
  };
  M.endTrim = function (apply) {
    var t = trim; if (!t) return;
    trim = null;
    var o = t.o, fin = function () {
      if (t.v) release(t.v);
      showPoster(o); canvas.requestRenderAll();
      if (apply) { PB.commit(); PB.emit('video', o); }
      PB.updateCtx();
    };
    if (t.v) { t.v.pause(); }
    if (apply && t.v) {
      o.pbVideo = Object.assign({}, o.pbVideo, { start: Math.round(t.start * 100) / 100, end: Math.round(t.end * 100) / 100, dur: t.dur });
      M.refitPage(); fitPageDuration(o);
      seekTo(t.v, t.start).then(function () { return M.updatePoster(o, t.v); }).then(fin);
    } else fin();
  };
  document.addEventListener('keydown', function (e) {
    if (!trim) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); M.endTrim(false); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); M.endTrim(true); }
  }, true);

  /* ---------- Videos in players (presenting, playing the timeline, downloads) ---------- */
  function videosIn(cv) {
    var out = [];
    cv.getObjects().forEach(function walk(o) { if (o._objects) o._objects.forEach(walk); if (isVideo(o)) out.push(o); });
    return out;
  }
  M.videosIn = videosIn;
  function timeRange(o) {
    var ts = o.pbTime || {};
    return [ts.start || 0, ts.end != null ? ts.end : Infinity];
  }
  // mode 'live': real <video> elements that play with sound. mode 'frames': exact frames for downloads.
  M.attach = function (pl, opts) {
    opts = opts || {};
    var objs = videosIn(pl.sc);
    if (!objs.length) return Promise.resolve();
    pl.hasMedia = true;
    var items = objs.map(function (o) { return { o: o, pv: o.pbVideo, range: timeRange(o) }; });
    items.forEach(function (it) { it.o.objectCaching = false; if (it.o.group) it.o.group.objectCaching = false; });
    pl.mediaItems = items;
    if (opts.frames) return attachFrames(pl, items, opts.frames);
    if (!opts.live) return Promise.resolve();
    var loads = items.map(function (it) {
      return M.url(it.pv.id).then(function (url) { return url ? loadVideo(url) : null; }).then(function (v) {
        if (!v) return;
        it.v = v; setVolume(v, it.pv); if (opts.muted) v.muted = true;
        return seekTo(v, it.pv.start || 0).then(function () { showFrame(it.o, v); });
      }).catch(function () { /* keep the poster */ });
    });
    pl.syncMedia = function (t, playing) {
      items.forEach(function (it) {
        var v = it.v; if (!v) return;
        var local = t - it.range[0], len = clipLen(it.pv), want = srcTime(it.pv, local);
        var on = playing && local >= 0 && t < it.range[1] && (it.pv.loop || local < len - 0.03);
        if (on) {
          if (v.paused) {
            if (Math.abs(v.currentTime - want) > 0.05) v.currentTime = want;
            var pr = v.play(); if (pr && pr.catch) pr.catch(function () { v.muted = true; v.play().catch(function () { /* ignore */ }); });
          } else if (Math.abs(v.currentTime - want) > 0.35) v.currentTime = want;
        } else {
          if (!v.paused) v.pause();
          if (!v.seeking && Math.abs(v.currentTime - want) > 0.06) v.currentTime = want;
        }
        if (v.readyState >= 2) showFrame(it.o, v);
      });
    };
    pl.pauseMedia = function () { items.forEach(function (it) { if (it.v && !it.v.paused) it.v.pause(); }); };
    var dispose = pl.dispose;
    pl.dispose = function () { items.forEach(function (it) { if (it.v) release(it.v); }); dispose(); };
    return Promise.race([Promise.all(loads), new Promise(function (r) { setTimeout(r, 8000); })]);
  };
  // Frames for downloads: Mediabunny decodes exactly the frames needed; seeking a <video> is the fallback.
  function attachFrames(pl, items, fr) {
    var fps = fr.fps || 30, dur = fr.dur || 5, n = Math.max(1, Math.round(dur * fps));
    items.forEach(function (it) {
      var times = [];
      for (var k = 0; k <= n; k++) {
        var t = Math.min(dur, k / fps), local = t - it.range[0];
        times.push(srcTime(it.pv, local));
      }
      it.times = times; it.k = -1; it.last = null;
    });
    function source(it) {
      if (it.src) return it.src;
      var ps = posterSize(it.o);
      it.src = M.get(it.pv.id).then(function (rec) {
        if (!rec || !rec.blob) return null;
        return PB.loadMediabunny().then(function (MB) {
          var input = new MB.Input({ source: new MB.BlobSource(rec.blob), formats: MB.ALL_FORMATS });
          return input.getPrimaryVideoTrack().then(function (track) {
            if (!track) throw new Error('no video track');
            return track.canDecode().then(function (ok) {
              if (!ok) throw new Error('cannot decode');
              var sink = new MB.CanvasSink(track, { width: ps[0], height: ps[1], fit: 'fill', poolSize: 3 });
              return { gen: sink.canvasesAtTimestamps(it.times), input: input };
            });
          });
        }).catch(function () {
          return M.url(it.pv.id).then(function (url) { return url ? loadVideo(url) : null; }).then(function (v) { return v ? { v: v } : null; });
        });
      }).catch(function () { return null; });
      return it.src;
    }
    function frame(it, t) {
      var k = Math.max(0, Math.min(it.times.length - 1, Math.round(t * fps)));
      return source(it).then(function (s) {
        if (!s) return;
        if (s.v) {
          // Seeking fallback: one frame at a time.
          return seekTo(s.v, it.times[k]).then(function () {
            var c = it.fc || (it.fc = document.createElement('canvas')), ps = posterSize(it.o);
            c.width = ps[0]; c.height = ps[1]; c.getContext('2d').drawImage(s.v, 0, 0, c.width, c.height);
            showFrame(it.o, c, c.width, c.height);
          });
        }
        if (k <= it.k) { if (it.last) showFrame(it.o, it.last, it.last.width, it.last.height); return; }
        var pull = function () {
          return s.gen.next().then(function (r) {
            it.k++;
            if (r.done) { it.k = it.times.length; return; }
            if (r.value && r.value.canvas) it.last = r.value.canvas;
            if (it.k < k) return pull();
          });
        };
        return pull().then(function () { if (it.last) showFrame(it.o, it.last, it.last.width, it.last.height); });
      }).catch(function () { /* keep the poster */ });
    }
    pl.prepareAt = function (t) { return Promise.all(items.map(function (it) { return frame(it, t); })); };
    var dispose = pl.dispose;
    pl.dispose = function () {
      items.forEach(function (it) {
        if (!it.src) return;
        it.src.then(function (s) { if (!s) return; if (s.v) release(s.v); if (s.gen && s.gen.return) s.gen.return().catch(function () { /* ignore */ }); });
      });
      dispose();
    };
    return Promise.resolve();
  }

  /* ---------- Audio tracks ---------- */
  function totalDuration() {
    return state.pages.reduce(function (s, _, i) { return s + PB.pageDur(i); }, 0);
  }
  PB.pageDur = function (i) { return (state.pageMeta[i] && state.pageMeta[i].dur) || 5; };
  PB.totalDuration = totalDuration;
  PB.pageStart = function (i) { var s = 0; for (var k = 0; k < i; k++) s += PB.pageDur(k); return s; };
  M.addAudioTrack = function (rec, at) {
    if (!rec || rec.kind !== 'audio') return null;
    at = Math.max(0, at || 0);
    // The clip keeps its full length; playing and downloads stop where the design ends.
    var len = rec.duration || 0;
    var tr = { id: PB.uid(), media: rec.id, name: rec.name || 'Audio', at: at, from: 0, len: Math.max(0.2, len), dur: rec.duration || len, volume: 1, fadeIn: 0, fadeOut: 0 };
    state.audio.push(tr);
    PB.scheduleSave(); PB.emit('audio', tr);
    return tr;
  };
  M.removeAudioTrack = function (id) {
    state.audio = state.audio.filter(function (t) { return t.id !== id; });
    if (aud[id]) { aud[id].pause(); delete aud[id]; }
    PB.scheduleSave(); PB.emit('audio');
  };
  M.trackById = function (id) { return state.audio.filter(function (t) { return t.id === id; })[0] || null; };
  var gainAt = M.gainAt = function (tr, u) {
    var g = tr.volume == null ? 1 : tr.volume;
    if (tr.fadeIn > 0) g *= clamp01(u / tr.fadeIn);
    if (tr.fadeOut > 0) g *= clamp01((tr.len - u) / tr.fadeOut);
    return clamp01(g);
  };
  // Keep <audio> elements in step with a point on the design timeline while playing.
  var aud = {};
  M.prepareAudio = function () {
    return Promise.all(state.audio.map(function (tr) {
      if (aud[tr.id] && aud[tr.id].src) return null;
      var a = aud[tr.id] = aud[tr.id] || new Audio();
      a.preload = 'auto';
      return M.url(tr.media).then(function (u) {
        if (!u) return;
        a.src = u;
        return new Promise(function (r) { a.addEventListener('canplay', r, { once: true }); a.addEventListener('error', r, { once: true }); setTimeout(r, 3000); });
      });
    }));
  };
  M.syncAudio = function (T, playing) {
    state.audio.forEach(function (tr) {
      var a = aud[tr.id];
      var on = playing && T >= tr.at && T < tr.at + tr.len - 0.02;
      if (!on) { if (a && !a.paused) a.pause(); return; }
      if (!a || !a.src) { if (!a) M.prepareAudio(); return; }
      var want = tr.from + (T - tr.at);
      a.volume = gainAt(tr, T - tr.at);
      if (a.paused) { a.currentTime = want; a.play().catch(function () { /* blocked until the person interacts */ }); }
      else if (Math.abs(a.currentTime - want) > 0.3) a.currentTime = want;
    });
  };
  M.stopAudio = function () { Object.keys(aud).forEach(function (k) { if (!aud[k].paused) aud[k].pause(); }); };
  PB.on('load', function () { M.stopAudio(); aud = {}; M.stop(); });

  /* Mix every sound in a download into one buffer: the audio tracks and the sound of the videos.
   * segments: [{ json, at, dur, g }]: a page's objects, where it starts in the download, its length
   * and where it starts on the design timeline. */
  M.mix = function (segments, total) {
    var jobs = [];
    segments.forEach(function (sg) {
      (function walk(list) {
        (list || []).forEach(function (o) {
          if (o.objects) walk(o.objects);
          if (o.type !== 'image' || !o.pbVideo || !(o.pbVideo.volume == null || o.pbVideo.volume > 0) || o.visible === false) return;
          var pv = o.pbVideo, r = timeRange(o), t = r[0], t1 = Math.min(sg.dur, r[1]), len = clipLen(pv);
          while (t < t1 - 0.01) {
            var l = Math.min(len, t1 - t);
            jobs.push({ id: pv.id, when: sg.at + t, offset: pv.start || 0, len: l, vol: pv.volume == null ? 1 : pv.volume, speed: speedOf(pv) });
            if (!pv.loop) break;
            t += len;
          }
        });
      })(sg.json.objects);
      state.audio.forEach(function (tr) {
        var a = Math.max(sg.g, tr.at), b = Math.min(sg.g + sg.dur, tr.at + tr.len);
        if (b - a < 0.01) return;
        jobs.push({ id: tr.media, when: sg.at + (a - sg.g), offset: tr.from + (a - tr.at), len: b - a, tr: tr, u0: a - tr.at });
      });
    });
    if (!jobs.length || !window.OfflineAudioContext) return Promise.resolve(null);
    var ids = jobs.map(function (j) { return j.id; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    return Promise.all(ids.map(M.decode)).then(function (bufs) {
      var map = {}; ids.forEach(function (id, k) { map[id] = bufs[k]; });
      var ok = jobs.filter(function (j) { return map[j.id]; });
      if (!ok.length) return null;
      var rate = 48000, ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * rate)), rate);
      ok.forEach(function (j) {
        var src = ctx.createBufferSource(), g = ctx.createGain();
        // A faster or slower clip: stretch its sound without changing the pitch.
        if (j.speed && Math.abs(j.speed - 1) > 0.01) { src.buffer = stretch(ctx, map[j.id], j.offset, j.len * j.speed, j.speed); j.offset = 0; }
        else src.buffer = map[j.id];
        if (j.tr) {
          gainPoints(j.tr, j.u0, j.u0 + j.len).forEach(function (p, k) {
            var at = j.when + (p[0] - j.u0);
            if (k === 0) g.gain.setValueAtTime(p[1], at); else g.gain.linearRampToValueAtTime(p[1], at);
          });
        } else g.gain.value = j.vol;
        src.connect(g); g.connect(ctx.destination);
        src.start(j.when, Math.max(0, j.offset), Math.max(0.01, j.len));
      });
      return ctx.startRendering();
    }).catch(function (e) { console.warn('Could not mix the audio', e); return null; });
  };
  // Time stretch (WSOLA): plays `len` seconds of the buffer from `from` at `speed`, keeping the pitch.
  function stretch(ctx, buf, from, len, speed) {
    var rate = buf.sampleRate, ch = buf.numberOfChannels, a = Math.max(0, Math.floor(from * rate)), n = Math.min(buf.length - a, Math.floor(len * rate));
    var outLen = Math.max(1, Math.floor(n / speed)), out = ctx.createBuffer(ch, outLen, rate);
    var W = Math.round(rate * 0.04), H = W >> 1, tol = Math.round(rate * 0.01);
    var win = new Float32Array(W); for (var i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W);
    // One mono mix to find where each window lines up best, then the same offsets for every channel.
    var mono = new Float32Array(n);
    for (var c = 0; c < ch; c++) { var d = buf.getChannelData(c); for (var k = 0; k < n; k++) mono[k] += d[a + k] / ch; }
    var offs = [], prevEnd = 0;
    for (var o = 0, m = 0; o + W < outLen; o += H, m++) {
      var ideal = Math.round(o * speed), best = ideal, bestScore = -Infinity;
      if (m > 0) {
        for (var dlt = -tol; dlt <= tol; dlt += 4) {
          var p = ideal + dlt; if (p < 0 || p + W >= n) continue;
          var sc = 0; for (var q = 0; q < H; q += 2) sc += mono[p + q] * mono[prevEnd + q];
          if (sc > bestScore) { bestScore = sc; best = p; }
        }
      }
      best = Math.max(0, Math.min(n - W - 1, best));
      offs.push(best); prevEnd = Math.min(n - H - 1, best + H);
    }
    for (var c2 = 0; c2 < ch; c2++) {
      var sd = buf.getChannelData(c2), od = out.getChannelData(c2), norm = new Float32Array(outLen);
      offs.forEach(function (sp, idx) {
        var o0 = idx * H;
        for (var z = 0; z < W && o0 + z < outLen; z++) { od[o0 + z] += sd[a + sp + z] * win[z]; norm[o0 + z] += win[z]; }
      });
      for (var y = 0; y < outLen; y++) if (norm[y] > 1e-3) od[y] /= norm[y];
    }
    return out;
  }
  M.stretch = stretch;
  function gainPoints(tr, u0, u1) {
    var us = [u0, u1];
    if (tr.fadeIn > 0 && tr.fadeIn > u0 && tr.fadeIn < u1) us.push(tr.fadeIn);
    var fo = tr.len - (tr.fadeOut || 0);
    if (tr.fadeOut > 0 && fo > u0 && fo < u1) us.push(fo);
    us.sort(function (a, b) { return a - b; });
    return us.map(function (u) { return [u, gainAt(tr, u)]; });
  }
  // A part of a buffer as its own AudioBuffer (downloads add audio in steps, next to the frames).
  M.slice = function (buf, from, to) {
    var a = Math.max(0, Math.floor(from * buf.sampleRate)), b = Math.min(buf.length, Math.floor(to * buf.sampleRate));
    if (b <= a) return null;
    var out = new AudioBuffer({ length: b - a, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
    for (var c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(a, b), c);
    return out;
  };

  /* Media used by a design, so project files can carry it and share links can say what is left out. */
  M.idsIn = function (pages, audio) {
    var out = {};
    (pages || []).forEach(function (p) {
      var s = typeof p === 'string' ? p : JSON.stringify(p), re = /"pbVideo":\{"id":"([^"]+)"/g, m;
      while ((m = re.exec(s))) out[m[1]] = 1;
    });
    (audio || []).forEach(function (t) { if (t.media) out[t.media] = 1; });
    return Object.keys(out);
  };
  function blobToDataURL(b) {
    return new Promise(function (resolve, reject) { var r = new FileReader(); r.onload = function () { resolve(r.result); }; r.onerror = reject; r.readAsDataURL(b); });
  }
  M.pack = function (ids) {
    return Promise.all(ids.map(function (id) {
      return M.get(id).then(function (r) {
        if (!r || !r.blob) return null;
        return blobToDataURL(r.blob).then(function (data) {
          var o = {}; Object.keys(r).forEach(function (k) { if (k !== 'blob' && k !== 'peaks') o[k] = r[k]; });
          o.data = data; return o;
        });
      });
    })).then(function (list) { return list.filter(Boolean); });
  };
  M.unpack = function (list) {
    return Promise.all((list || []).map(function (o) {
      if (!o || !o.id || !o.data) return null;
      return M.get(o.id).then(function (have) {
        if (have) return null;
        var rec = {}; Object.keys(o).forEach(function (k) { if (k !== 'data') rec[k] = o[k]; });
        rec.blob = PB.dataURLtoBlob(o.data);
        recs[rec.id] = rec;
        return STORE.putMedia(rec);
      });
    }));
  };
})();
