/* Pixboard captions: turn speech in a video or an audio track into timed caption text.
 * Speech is recognised on this device with an open Whisper model (transformers.js, downloaded once and cached by the browser).
 * Captions can also come from an .srt or .vtt file, or be typed in. Each caption is a normal text box that shows for its time.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, h = PB.h, state = PB.state, canvas = PB.canvas, M = PB.media;
  var TRANSFORMERS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
  var MODELS = { fast: 'Xenova/whisper-tiny', better: 'Xenova/whisper-base' };
  var LANGS = [['', 'Detect it'], ['english', 'English'], ['hindi', 'Hindi'], ['spanish', 'Spanish'], ['french', 'French'], ['german', 'German'],
    ['portuguese', 'Portuguese'], ['italian', 'Italian'], ['arabic', 'Arabic'], ['bengali', 'Bengali'], ['urdu', 'Urdu'], ['tamil', 'Tamil'], ['telugu', 'Telugu'],
    ['marathi', 'Marathi'], ['japanese', 'Japanese'], ['korean', 'Korean'], ['chinese', 'Chinese'], ['russian', 'Russian'], ['indonesian', 'Indonesian'], ['turkish', 'Turkish']];
  var STYLES = [['box', 'White on dark box'], ['outline', 'Bold with outline'], ['yellow', 'Yellow with shadow'], ['plain', 'Plain']];

  /* ---------- Speech recognition ---------- */
  var lib = null, pipes = {};
  function transformers() {
    if (!lib) lib = import(TRANSFORMERS).catch(function (e) { lib = null; throw e; });
    return lib;
  }
  function recognizer(quality, onProgress) {
    var id = MODELS[quality] || MODELS.fast;
    if (!pipes[id]) {
      pipes[id] = transformers().then(function (T) {
        T.env.allowLocalModels = false;
        var opts = { progress_callback: onProgress, dtype: { encoder_model: 'fp32', decoder_model_merged: 'q8' } };
        if (navigator.gpu) opts.device = 'webgpu';
        return T.pipeline('automatic-speech-recognition', id, opts).catch(function () {
          delete opts.device; // WebGPU can fail on some machines; the CPU path always works
          return T.pipeline('automatic-speech-recognition', id, opts);
        });
      }).catch(function (e) { delete pipes[id]; throw e; });
    }
    return pipes[id];
  }
  // Mono 16 kHz samples of part of a decoded file, which is what the model reads.
  function samples16k(buf, from, len) {
    from = Math.max(0, from || 0);
    len = Math.max(0.1, Math.min(len || buf.duration, buf.duration - from));
    var n = Math.ceil(len * 16000), oc = new OfflineAudioContext(1, n, 16000);
    var src = oc.createBufferSource(); src.buffer = buf; src.connect(oc.destination); src.start(0, from, len);
    return oc.startRendering().then(function (r) { return r.getChannelData(0); });
  }
  // Split a timed sentence into captions of a few words, sharing its time by length.
  function splitSegment(text, s, e, maxWords) {
    var words = text.trim().split(/\s+/).filter(Boolean), out = [];
    if (!words.length) return out;
    var groups = [];
    for (var i = 0; i < words.length; i += maxWords) groups.push(words.slice(i, i + maxWords).join(' '));
    var total = groups.reduce(function (a, g) { return a + g.length; }, 0) || 1, at = s;
    groups.forEach(function (g) { var d = (e - s) * g.length / total; out.push({ start: at, end: at + d, text: g }); at += d; });
    return out;
  }
  function transcribe(src, opts, status) {
    status('Getting the audio...');
    return M.decode(src.media).then(function (buf) {
      if (!buf) throw new Error('This file has no sound that the browser can read.');
      return samples16k(buf, src.from, src.len);
    }).then(function (pcm) {
      var seen = {};
      status('Getting the speech model ready. The first time this downloads about ' + (opts.quality === 'better' ? '150' : '45') + ' MB, then it is kept on this device...');
      return recognizer(opts.quality, function (p) {
        if (p && p.status === 'progress' && p.file) { seen[p.file] = p.progress || 0; var v = Object.keys(seen).map(function (k) { return seen[k]; }); status('Downloading the speech model ' + Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) + '%'); }
      }).then(function (asr) {
        status('Listening to ' + M.fmtTime(pcm.length / 16000) + ' of audio. Long clips take a while...');
        var o = { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5, task: 'transcribe' };
        if (opts.language) o.language = opts.language;
        return asr(pcm, o);
      });
    }).then(function (res) {
      var out = [];
      (res.chunks || [{ text: res.text, timestamp: [0, src.len] }]).forEach(function (c) {
        var s = c.timestamp[0] || 0, e = c.timestamp[1] != null ? c.timestamp[1] : s + 2;
        if (/^\s*\[.*\]\s*$/.test(c.text)) return; // [Music], [BLANK_AUDIO] and the like
        out = out.concat(splitSegment(c.text, s, e, opts.maxWords));
      });
      return out;
    });
  }

  /* ---------- Caption files ---------- */
  function parseTime(t) {
    var m = String(t).trim().replace(',', '.').match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/);
    return m ? (+m[1] || 0) * 3600 + (+m[2]) * 60 + (+m[3]) : NaN;
  }
  PB.parseCaptions = function (text) {
    var out = [];
    String(text).replace(/\r\n?/g, '\n').split(/\n\s*\n/).forEach(function (block) {
      var lines = block.split('\n').filter(function (l) { return l.trim() !== ''; });
      var k = lines.findIndex(function (l) { return l.indexOf('-->') > -1; });
      if (k < 0) return;
      var p = lines[k].split('-->'), s = parseTime(p[0]), e = parseTime((p[1] || '').trim().split(/\s+/)[0]);
      var txt = lines.slice(k + 1).join(' ').replace(/<[^>]+>/g, '').trim();
      if (!isNaN(s) && !isNaN(e) && txt) out.push({ start: s, end: Math.max(e, s + 0.2), text: txt });
    });
    return out;
  };
  function srtTime(s) {
    var ms = Math.round(s * 1000), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, r = ms % 1000;
    var p = function (v, n) { return ('000' + v).slice(-n); };
    return p(hh, 2) + ':' + p(mm, 2) + ':' + p(ss, 2) + ',' + p(r, 3);
  }
  PB.toSRT = function (list) {
    return list.map(function (c, i) { return (i + 1) + '\n' + srtTime(c.start) + ' --> ' + srtTime(c.end) + '\n' + c.text + '\n'; }).join('\n');
  };

  /* ---------- Where captions go ---------- */
  // The things with sound on this design: videos on the current page and audio tracks.
  function sources() {
    var out = [];
    M.videosIn(canvas).forEach(function (v, i) {
      var pv = v.pbVideo, life = PB.elementLife(v, PB.pageDur(state.current));
      out.push({ key: 'v' + i, label: 'Video: ' + (v.name || 'Video ' + (i + 1)) + ' (this page)', media: pv.id, from: pv.start || 0, len: M.srcLen(pv), video: v, page: state.current, at: life[0], speed: M.speed(pv) });
    });
    (state.audio || []).forEach(function (tr) {
      out.push({ key: 'a' + tr.id, label: 'Audio: ' + tr.name + ' (starts at ' + M.fmtTime(tr.at) + ')', media: tr.media, from: tr.from || 0, len: tr.len, track: tr });
    });
    return out;
  }
  // Source time (seconds into the file) to design time.
  function place(src, t) {
    if (src.video) return { page: src.page, t: src.at + (t - src.from) / src.speed };
    var g = src.track.at + (t - src.from), i = 0;
    while (i < state.pages.length - 1 && g >= PB.pageStart(i + 1)) i++;
    return { page: i, t: g - PB.pageStart(i) };
  }
  function styleCaption(t, style) {
    t.fontSize = Math.round(40 * PB.base());
    if (style === 'box') { t.set({ fill: '#ffffff' }); PB.applyTextEffect(t, 'background', { round: 35, spread: 45, transparency: 25, color: '#000000' }); }
    else if (style === 'outline') { t.set({ fill: '#ffffff', fontWeight: '800' }); PB.applyTextEffect(t, 'outline', { thickness: 45, color: '#000000' }); }
    else if (style === 'yellow') { t.set({ fill: '#ffe14d', fontWeight: '700' }); PB.applyTextEffect(t, 'shadow', { offset: 12, dir: -45, blur: 20, transparency: 20, color: '#000000' }); }
    else t.set({ fill: '#ffffff' });
  }
  function makeCaption(c, style, group, pageDur) {
    var W = PB.W(), H = PB.H();
    var t = PB.makeText(c.text, { width: W * 0.82, name: 'Caption', fontFamily: 'Inter', textAlign: 'center' });
    styleCaption(t, style);
    t.initDimensions();
    t.setPositionByOrigin(new fabric.Point(W / 2, H * 0.86), 'center', 'center');
    t.pbCaption = group;
    t.pbTime = { start: Math.max(0, Math.round(c.start * 100) / 100), end: Math.min(pageDur, Math.round(Math.max(c.end, c.start + 0.3) * 100) / 100) };
    return t;
  }
  function removeGroup(group) {
    var n = 0;
    canvas.getObjects().slice().forEach(function (o) { if (o.pbCaption && (!group || o.pbCaption === group)) { canvas.remove(o); n++; } });
    state.pages.forEach(function (p, i) {
      if (i === state.current || p.indexOf('"pbCaption"') < 0) return;
      var j = JSON.parse(p), before = j.objects.length;
      j.objects = j.objects.filter(function (o) { return !(o.pbCaption && (!group || o.pbCaption === group)); });
      n += before - j.objects.length;
      state.pages[i] = JSON.stringify(j);
    });
    return n;
  }
  PB.removeCaptions = removeGroup;
  function addCaptions(list, src, style) {
    var group = 'cap' + PB.uid(), byPage = {}, added = 0;
    list.forEach(function (c) {
      var a = place(src, c.start), b = place(src, c.end);
      if (a.page < 0 || a.page >= state.pages.length || !c.text.trim()) return;
      var dur = PB.pageDur(a.page);
      if (a.t >= dur) return;
      (byPage[a.page] = byPage[a.page] || []).push({ start: a.t, end: b.page === a.page ? b.t : dur, text: c.text.trim() });
    });
    Object.keys(byPage).forEach(function (k) {
      var i = +k, objs = byPage[k].map(function (c) { return makeCaption(c, style, group, PB.pageDur(i)); });
      added += objs.length;
      if (i === state.current) objs.forEach(function (o) { canvas.add(o); });
      else {
        var j = JSON.parse(state.pages[i]);
        objs.forEach(function (o) { j.objects.push(o.toObject(PB.EXTRA)); });
        state.pages[i] = JSON.stringify(j);
      }
    });
    canvas.requestRenderAll(); PB.commit(); PB.regenerateAllThumbs(); PB.scheduleSave();
    return added;
  }

  /* ---------- Dialog ---------- */
  var dlg = h('dialog', { class: 'dialog wide cap-dialog', id: 'dlgCaptions' });
  dlg.innerHTML =
    '<div class="dlg-head"><h2>Captions</h2><button class="icon-btn" data-x title="Close"><span data-icon="x"></span></button></div>' +
    '<p class="muted small">Pixboard listens to the speech and writes timed captions. It runs on this device, so nothing is uploaded. You can also open an .srt or .vtt caption file, or type captions in.</p>' +
    '<div class="row"><label class="field">Speech from <select class="select cap-src"></select></label></div>' +
    '<div class="row"><label class="field">Language <select class="select cap-lang"></select></label>' +
    '<label class="field">Quality <select class="select cap-q"><option value="fast">Fast</option><option value="better">More accurate (slower)</option></select></label></div>' +
    '<div class="row"><label class="field">Style <select class="select cap-style"></select></label>' +
    '<label class="field">Words per caption <input type="number" class="cap-words" min="1" max="20" value="6"></label></div>' +
    '<div class="cap-actions"><button class="btn primary cap-run"><span data-icon="captions"></span>Make captions</button>' +
    '<label class="btn"><span data-icon="file-input"></span>Open caption file<input type="file" accept=".srt,.vtt,text/vtt" hidden></label>' +
    '<button class="btn cap-add-line"><span data-icon="plus"></span>Type a caption</button></div>' +
    '<p class="muted small cap-status" aria-live="polite"></p>' +
    '<div class="cap-list"></div>' +
    '<div class="dialog-actions"><button class="btn cap-clear" title="Remove every caption from this design">Remove captions</button><button class="btn cap-srt">Download .srt</button><span class="spacer"></span>' +
    '<button class="btn" data-x>Cancel</button><button class="btn primary cap-apply">Add to design</button></div>';
  document.body.appendChild(dlg);
  var $d = function (s) { return dlg.querySelector(s); };
  LANGS.forEach(function (l) { $d('.cap-lang').appendChild(h('option', { value: l[0], text: l[1] })); });
  STYLES.forEach(function (s) { $d('.cap-style').appendChild(h('option', { value: s[0], text: s[1] })); });
  dlg.addEventListener('click', function (e) { if (e.target.closest('[data-x]') || e.target === dlg) dlg.close(); });
  var list = [], srcs = [], busy = false;
  function status(s) { $d('.cap-status').textContent = s || ''; }
  function curSrc() { var k = $d('.cap-src').value; return srcs.filter(function (s) { return s.key === k; })[0] || null; }
  function renderList() {
    var box = $d('.cap-list'); box.innerHTML = '';
    list.forEach(function (c, i) {
      var row = h('div', { class: 'cap-row' });
      var s = h('input', { type: 'number', step: '0.1', min: '0', class: 'cap-t', title: 'Starts (seconds)' }); s.value = (Math.round(c.start * 10) / 10);
      var e = h('input', { type: 'number', step: '0.1', min: '0', class: 'cap-t', title: 'Ends (seconds)' }); e.value = (Math.round(c.end * 10) / 10);
      var t = h('input', { type: 'text', class: 'cap-text' }); t.value = c.text;
      var del = h('button', { class: 'icon-btn small', title: 'Delete this caption' }, PB.icon('trash-2'));
      s.addEventListener('change', function () { c.start = Math.max(0, +s.value || 0); });
      e.addEventListener('change', function () { c.end = Math.max(c.start + 0.1, +e.value || 0); });
      t.addEventListener('input', function () { c.text = t.value; });
      del.addEventListener('click', function () { list.splice(i, 1); renderList(); });
      row.appendChild(s); row.appendChild(e); row.appendChild(t); row.appendChild(del);
      box.appendChild(row);
    });
    $d('.cap-apply').disabled = !list.length; $d('.cap-srt').disabled = !list.length;
  }
  PB.openCaptions = function (opts) {
    opts = opts || {};
    if (state.readOnly) return;
    srcs = sources();
    var sel = $d('.cap-src'); sel.innerHTML = '';
    srcs.forEach(function (s) { sel.appendChild(h('option', { value: s.key, text: s.label })); });
    if (!srcs.length) sel.appendChild(h('option', { value: '', text: 'No video on this page and no audio yet' }));
    if (opts.video) { var v = srcs.filter(function (s) { return s.video === opts.video; })[0]; if (v) sel.value = v.key; }
    if (opts.track) { var a = srcs.filter(function (s) { return s.track === opts.track; })[0]; if (a) sel.value = a.key; }
    list = []; renderList(); status('');
    PB.fillIcons(dlg);
    dlg.showModal();
  };
  $d('.cap-run').addEventListener('click', function () {
    var src = curSrc(); if (busy) return;
    if (!src) { status('Add a video to this page, or an audio track, first.'); return; }
    busy = true; this.disabled = true;
    var btn = this;
    transcribe(src, { quality: $d('.cap-q').value, language: $d('.cap-lang').value, maxWords: Math.max(1, Math.min(20, +$d('.cap-words').value || 6)) }, status)
      .then(function (out) {
        list = out; renderList();
        status(out.length ? out.length + ' captions. Check the words, then add them to the design.' : 'No speech was found in this clip.');
      })
      .catch(function (e) { console.error(e); status('Captions could not be made: ' + (e && e.message ? e.message : 'the speech model did not load') + '. You can open a caption file or type captions instead.'); })
      .then(function () { busy = false; btn.disabled = false; });
  });
  $d('input[type=file]').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    f.text().then(function (s) {
      list = PB.parseCaptions(s); renderList();
      status(list.length ? list.length + ' captions read from ' + f.name + '. Their times count from the start of the clip.' : 'No captions were found in that file.');
    });
  });
  $d('.cap-add-line').addEventListener('click', function () {
    var last = list[list.length - 1], s = last ? last.end : 0;
    list.push({ start: s, end: s + 2, text: '' }); renderList();
    var inputs = dlg.querySelectorAll('.cap-text'); if (inputs.length) inputs[inputs.length - 1].focus();
  });
  $d('.cap-srt').addEventListener('click', function () { PB.download(new Blob([PB.toSRT(list)], { type: 'text/plain' }), PB.safeName() + '.srt'); });
  $d('.cap-clear').addEventListener('click', function () {
    var n = removeGroup(null);
    canvas.requestRenderAll(); PB.commit(); PB.regenerateAllThumbs(); PB.scheduleSave();
    status(n ? n + ' captions removed.' : 'This design has no captions yet.');
  });
  $d('.cap-apply').addEventListener('click', function () {
    var src = curSrc();
    if (!src) src = { track: { at: PB.pageStart(state.current) }, from: 0 }; // typed captions with nothing playing: time from this page
    var n = addCaptions(list.filter(function (c) { return c.text.trim(); }), src, $d('.cap-style').value);
    dlg.close();
    PB.toast(n ? n + (n === 1 ? ' caption added. It shows' : ' captions added. Each shows') + ' for its time when the design plays.' : 'No captions were added.');
    if (n && PB.timeline) PB.timeline.show(true);
  });
})();
