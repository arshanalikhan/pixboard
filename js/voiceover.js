/* Pixboard voiceover: record your voice while the design plays, and add it as an audio track in the right place.
 * The recording stays on this device, like any other upload.
 */
(function () {
  'use strict';
  var PB = window.PB, h = PB.h, state = PB.state, M = PB.media;

  var dlg = h('dialog', { class: 'dialog vo-dialog', id: 'dlgVoiceover' });
  dlg.innerHTML =
    '<div class="dlg-head"><h2>Record a voiceover</h2><button class="icon-btn" data-x title="Close"><span data-icon="x"></span></button></div>' +
    '<p class="muted small">Talk over your design while it plays. The recording goes onto the timeline where you started, and into your uploads. Headphones keep other sounds out of the recording.</p>' +
    '<label class="field">Microphone <select class="select vo-mic"><option value="">Default microphone</option></select></label>' +
    '<div class="rec-meter" title="Microphone level"><span class="vo-meter"></span></div>' +
    '<label class="check"><input type="checkbox" class="vo-play" checked> Play the design while I record</label>' +
    '<label class="field">Start <select class="select vo-from"><option value="page">At this page</option><option value="head">At the playhead</option><option value="start">At the beginning</option></select></label>' +
    '<p class="muted small vo-msg" aria-live="polite"></p>' +
    '<div class="dialog-actions"><button class="btn" data-x>Cancel</button><button class="btn primary vo-go"><span data-icon="mic"></span>Start recording</button></div>';
  document.body.appendChild(dlg);
  var bar = h('div', { class: 'vo-bar', hidden: '' }, '<span class="rec-dot"></span><span class="vo-state">Recording</span><span class="vo-time">0:00</span><button class="btn small danger vo-stop"><span data-icon="square"></span>Stop</button>');
  document.body.appendChild(bar);
  PB.fillIcons(dlg); PB.fillIcons(bar);
  var $d = function (s) { return dlg.querySelector(s); };
  var stream = null, meterRaf = 0, ac = null, rec = null;

  function stopStream() {
    cancelAnimationFrame(meterRaf);
    if (ac) { try { ac.close(); } catch (e) { /* ignore */ } ac = null; }
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  }
  function openMic() {
    stopStream();
    var id = $d('.vo-mic').value;
    return navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id }, echoCancellation: true, noiseSuppression: true } : { echoCancellation: true, noiseSuppression: true } })
      .then(function (s) {
        stream = s;
        ac = new (window.AudioContext || window.webkitAudioContext)();
        var an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(s).connect(an);
        var buf = new Uint8Array(an.fftSize), el = $d('.vo-meter');
        (function tick() {
          an.getByteTimeDomainData(buf);
          var m = 0; for (var i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
          el.style.width = Math.min(100, m / 128 * 160) + '%';
          var bm = bar.querySelector('.rec-dot'); if (bm) bm.style.transform = 'scale(' + (1 + m / 128) + ')';
          meterRaf = requestAnimationFrame(tick);
        })();
        return navigator.mediaDevices.enumerateDevices();
      }).then(function (list) {
        var sel = $d('.vo-mic'), keep = sel.value;
        sel.innerHTML = '<option value="">Default microphone</option>';
        list.filter(function (d) { return d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default'; }).forEach(function (d, i) {
          sel.appendChild(h('option', { value: d.deviceId, text: d.label || 'Microphone ' + (i + 1) }));
        });
        sel.value = keep;
        $d('.vo-msg').textContent = '';
        $d('.vo-go').disabled = false;
      }).catch(function (e) {
        $d('.vo-go').disabled = true;
        $d('.vo-msg').textContent = e && e.name === 'NotAllowedError' ? 'Pixboard needs your permission to use the microphone. Allow it in your browser, then open this again.' : 'No microphone was found.';
      });
  }
  $d('.vo-mic').addEventListener('change', openMic);
  dlg.addEventListener('click', function (e) { if (e.target.closest('[data-x]') || e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (!rec) stopStream(); });

  PB.openVoiceover = function () {
    if (state.readOnly) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { PB.toast('This browser cannot record sound.'); return; }
    $d('.vo-msg').textContent = 'Starting your microphone...';
    dlg.showModal();
    openMic();
  };

  function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function countdown(n) {
    return new Promise(function (resolve) {
      var el = h('div', { class: 'vo-count' }); document.body.appendChild(el);
      (function next(k) {
        if (!k) { el.remove(); resolve(); return; }
        el.textContent = k; setTimeout(function () { next(k - 1); }, 800);
      })(n);
    });
  }
  $d('.vo-go').addEventListener('click', function () {
    if (!stream) return;
    var withPlay = $d('.vo-play').checked && PB.timeline, from = $d('.vo-from').value;
    if (PB.timeline && from !== 'head') PB.timeline.seek(from === 'start' ? 0 : PB.pageStart(state.current));
    dlg.close();
    countdown(3).then(function () { start(withPlay); });
  });
  function start(withPlay) {
    var type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0] || '';
    var chunks = [], r = new MediaRecorder(stream, type ? { mimeType: type } : undefined), t0 = 0, playAt = 0, at = 0, timer = 0;
    rec = r;
    r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    r.onstart = function () {
      t0 = performance.now();
      at = PB.timeline ? PB.timeline.playhead() : 0;
      if (withPlay) { PB.timeline.play(); playAt = performance.now(); at = PB.timeline.playhead(); } else playAt = t0;
      bar.hidden = false;
      timer = setInterval(function () {
        bar.querySelector('.vo-time').textContent = fmt((performance.now() - t0) / 1000);
        if (withPlay && !PB.timeline.playing() && r.state === 'recording') r.stop(); // the design ended
      }, 250);
    };
    r.onstop = function () {
      clearInterval(timer); bar.hidden = true; rec = null;
      if (withPlay) PB.timeline.stop();
      stopStream();
      var blob = new Blob(chunks, { type: r.mimeType || type || 'audio/webm' });
      var n = (state.audio || []).filter(function (t) { return /^Voiceover/.test(t.name); }).length + 1;
      var ext = /mp4/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
      var file = new File([blob], 'Voiceover ' + n + '.' + ext, { type: blob.type });
      var lead = Math.max(0, (playAt - t0) / 1000);
      M.importFile(file).then(function (recd) {
        if (PB.addMediaUpload) PB.addMediaUpload(recd);
        var tr = M.addAudioTrack(recd, at);
        if (tr && lead > 0.02 && tr.len > lead + 0.2) { tr.from = lead; tr.len = tr.len - lead; PB.scheduleSave(); PB.emit('audio', tr); }
        if (tr && PB.timeline) { PB.timeline.seek(at); PB.timeline.show(true, tr.id); }
        PB.toast('Voiceover added to the timeline.');
      }).catch(function (e) { PB.toast((e && e.message) || 'The recording could not be added.', 5000); });
    };
    r.start(250);
  }
  bar.querySelector('.vo-stop').addEventListener('click', function () { if (rec && rec.state !== 'inactive') rec.stop(); });
})();
