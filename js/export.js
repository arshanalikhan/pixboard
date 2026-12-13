/* Pixboard downloads: PNG, JPG, PDF, print PDF with bleed and crop marks, SVG, MP4 or WebM video, GIF,
 * ZIP for multi-page images and the project file.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, state = PB.state;

  function seq(list, fn) { return list.reduce(function (p, x, k) { return p.then(function () { return fn(x, k); }); }, Promise.resolve()); }
  PB.seq = seq;
  function tick() { return new Promise(function (r) { setTimeout(r, 0); }); }
  function even(v) { return Math.max(2, Math.round(v / 2) * 2); }

  /* ---------- ZIP (stored, no compression: images are already compressed) ---------- */
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  PB.zip = function (files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = f.data, crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var size = central.reduce(function (s, p) { return s + p.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  };
  function dataURLBytes(url) {
    var bin = atob(url.split(',')[1]), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* ---------- Dialog ---------- */
  var dlg = $('#dlgDownload');
  PB.openDownload = function (type) {
    if (type) $('#exportType').value = type;
    else if (!dlg._used && hasAnimation()) $('#exportType').value = 'video';
    syncExport();
    $('#exportProgress').hidden = true;
    var b = $('#btnDoExport'); b.disabled = false; b.textContent = 'Download';
    dlg.showModal();
  };
  function hasAnimation() {
    state.pages[state.current] = PB.snapshot();
    return state.pageMeta.some(function (m) { return m && ((m.anim && m.anim.type) || (m.transition && m.transition.type)); }) ||
      state.pages.some(function (p) { return p.indexOf('"anim":{') > -1 || p.indexOf('"pbTime":{') > -1; });
  }
  function syncExport() {
    var t = $('#exportType').value;
    $$('#dlgDownload .ex-opt').forEach(function (el) { el.hidden = el.getAttribute('data-ex').split(' ').indexOf(t) === -1; });
    $('#exportRange').hidden = $('#exportPages').value !== 'custom' || t === 'json';
    var s = +$('#exportScale').value;
    $('#exportScaleVal').textContent = s + 'x';
    var dims = Math.round(PB.W() * s) + ' x ' + Math.round(PB.H() * s) + ' px';
    if (t === 'pdfprint') dims += '. Adds a bleed around the page and crop marks for printers.';
    $('#exportDims').textContent = dims;
    $('#exportQualityVal').textContent = $('#exportQuality').value;
    $('#exportDurVal').textContent = $('#exportDur').value + 's';
    if (t === 'video') { var vs = videoSize(); $('#exportVidDims').textContent = vs.w + ' x ' + vs.h + ' px'; }
  }
  ['#exportType', '#exportPages', '#exportScale', '#exportQuality', '#exportDur', '#exportRes', '#exportGifSize'].forEach(function (s) {
    $(s).addEventListener('input', syncExport); $(s).addEventListener('change', syncExport);
  });
  function setProgress(f, label) {
    var p = $('#exportProgress'); p.hidden = false;
    p.firstElementChild.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%';
    $('#btnDoExport').textContent = (label || 'Preparing') + ' ' + Math.round(Math.max(0, Math.min(1, f)) * 100) + '%';
  }
  function selectedPages() {
    var v = $('#exportPages').value, n = state.pages.length, all = state.pages.map(function (_, i) { return i; });
    if (v === 'current') return [state.current];
    if (v === 'all') return all;
    var out = [];
    ($('#exportRange').value || '').split(/[,;\s]+/).forEach(function (part) {
      var m = part.match(/^(\d+)(?:-(\d+))?$/); if (!m) return;
      var a = +m[1], b = m[2] ? +m[2] : a;
      for (var i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= n && out.indexOf(i - 1) === -1) out.push(i - 1);
    });
    out.sort(function (x, y) { return x - y; });
    if (!out.length) { PB.toast('Type the pages to download, for example 1-3, 5.'); return null; }
    return out;
  }
  function fileBase(pages, i) { return PB.safeName() + (pages.length > 1 || state.pages.length > 1 ? '-' + (i + 1) : ''); }
  function durOf(i) { return (state.pageMeta[i] && state.pageMeta[i].dur) || +$('#exportDur').value || 5; }
  // Where each downloaded page sits in the download and on the design timeline (for the sound).
  function audioPlan(pages) {
    var at = 0, segs = pages.map(function (i) {
      var d = durOf(i), sg = { json: JSON.parse(i === state.current ? PB.snapshot() : state.pages[i]), at: at, dur: d, g: PB.pageStart(i) };
      at += d; return sg;
    });
    return { segs: segs, total: at };
  }

  $('#btnDoExport').addEventListener('click', function () {
    var t = $('#exportType').value, btn = this;
    dlg._used = true;
    var pages = t === 'json' ? [] : selectedPages();
    if (!pages) return;
    if (PB.cropping) PB.endCrop(true);
    PB.stopPreview && PB.stopPreview();
    state.pages[state.current] = PB.snapshot();
    btn.disabled = true; setProgress(0);
    if (PB.watermark && PB.watermark.forExport) PB.watermark.active = PB.watermark.forExport(t);
    var job;
    try {
      job = PB.exporters && PB.exporters[t] ? PB.exporters[t](pages, setProgress) :
        t === 'json' ? Promise.resolve(PB.saveProjectFile()) :
        (t === 'png' || t === 'jpeg') ? exportImages(pages, t) :
        t === 'svg' ? exportSVG(pages) :
        t === 'pptx' ? PB.exportPPTX(pages, setProgress, $('#exportPptxText').checked) :
        t === 'pdf' ? exportPDF(pages, false) :
        t === 'pdfprint' ? exportPDF(pages, true) :
        t === 'video' ? exportVideo(pages) : exportGIF(pages);
    } catch (e) { job = Promise.reject(e); }
    job.then(function () { if (dlg.open) dlg.close(); PB.toast('Your download is ready.'); })
      .catch(function (err) {
        console.error(err);
        var msg = err && err.name === 'SecurityError' ? 'A photo in this design blocks downloads (its website does not allow it). Replace it and try again.' :
          'Download failed' + (err && err.message ? ': ' + err.message : '.');
        PB.toast(msg, 6000);
      })
      .then(function () { btn.disabled = false; btn.textContent = 'Download'; $('#exportProgress').hidden = true; if (PB.watermark) PB.watermark.active = null; });
  });

  /* ---------- Images ---------- */
  function exportImages(pages, fmt) {
    var scale = +$('#exportScale').value, q = +$('#exportQuality').value / 100;
    var transparent = fmt === 'png' && $('#exportTransparent').checked, ext = fmt === 'jpeg' ? 'jpg' : 'png', files = [];
    return seq(pages, function (i, k) {
      return PB.renderPage(i, fmt, { scale: scale, quality: q, transparent: transparent }).then(function (url) {
        if (!url) throw new Error('could not draw page ' + (i + 1));
        files.push({ name: fileBase(pages, i) + '.' + ext, data: dataURLBytes(url) });
        setProgress((k + 1) / pages.length);
      });
    }).then(function () {
      if (files.length === 1) PB.download(new Blob([files[0].data], { type: 'image/' + fmt }), files[0].name);
      else PB.download(PB.zip(files), PB.safeName() + '.zip');
    });
  }

  /* ---------- SVG ---------- */
  function fontImport(json) {
    var fams = PB.fontsIn(json).filter(function (f) { var i = window.PB_FONTS.info(f); return i && i[1] !== 'System'; });
    if (!fams.length) return '';
    var url = 'https://fonts.googleapis.com/css2?' + fams.map(function (f) { return 'family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':wght@400;700'; }).join('&') + '&display=swap';
    return '<style>@import url(\'' + url.replace(/&/g, '&amp;') + '\');</style>';
  }
  function exportSVG(pages) {
    var files = [];
    return seq(pages, function (i, k) {
      var json = i === state.current ? PB.snapshot() : state.pages[i];
      return PB.renderPage(i, 'svg').then(function (svg) {
        var style = fontImport(json);
        if (style) svg = svg.replace(/(<svg[^>]*>)/, '$1\n' + style);
        files.push({ name: fileBase(pages, i) + '.svg', data: new TextEncoder().encode(svg) });
        setProgress((k + 1) / pages.length);
      });
    }).then(function () {
      if (files.length === 1) PB.download(new Blob([files[0].data], { type: 'image/svg+xml' }), files[0].name);
      else PB.download(PB.zip(files), PB.safeName() + '-svg.zip');
    });
  }

  /* ---------- PDF ---------- */
  var PRINT_DPI = { '1240x1754': 150, '1754x1240': 150, '1275x1650': 150, '1650x1275': 150, '1050x600': 300, '600x1050': 300,
    '1500x2100': 300, '2100x1500': 300, '1800x1200': 300, '1200x1800': 300, '1800x2400': 150, '2400x1800': 150, '2000x1414': 240, '1414x2000': 240 };
  PB.printDpi = function () { return state.dpi || PRINT_DPI[PB.W() + 'x' + PB.H()] || 96; };
  function mirrorBleed(src, b) {
    var w = src.width, hh = src.height, c = document.createElement('canvas');
    c.width = w + 2 * b; c.height = hh + 2 * b;
    var x = c.getContext('2d');
    x.drawImage(src, b, b);
    var bb = Math.min(b, w, hh);
    // Source point (sx, sy) lands on (dx, dy); flipped strips grow outward from the page edge.
    function strip(sx, sy, sw, sh, dx, dy, flipX, flipY) {
      x.save(); x.translate(dx, dy); x.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      x.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); x.restore();
    }
    strip(0, 0, w, bb, b, b, false, true);                 // top
    strip(0, hh - bb, w, bb, b, b + hh + bb, false, true);  // bottom
    strip(0, 0, bb, hh, b, b, true, false);                 // left
    strip(w - bb, 0, bb, hh, b + w + bb, b, true, false);   // right
    strip(0, 0, bb, bb, b, b, true, true);                  // corners
    strip(w - bb, 0, bb, bb, b + w + bb, b, true, true);
    strip(0, hh - bb, bb, bb, b, b + hh + bb, true, true);
    strip(w - bb, hh - bb, bb, bb, b + w + bb, b + hh + bb, true, true);
    return c;
  }
  function exportPDF(pages, print) {
    var jsPDF = window.jspdf.jsPDF, W = PB.W(), H = PB.H(), dpi = PB.printDpi(), k = 72 / dpi;
    var scale = +$('#exportScale').value, q = print ? 0.95 : +$('#exportQuality').value / 100;
    var bleed = print ? Math.round(Math.min(W, H) * 0.02) : 0, marks = print ? Math.round(dpi * 0.3) : 0, off = bleed + marks;
    var pw = (W + 2 * off) * k, ph = (H + 2 * off) * k;
    var pdf = new jsPDF({ orientation: pw > ph ? 'l' : 'p', unit: 'pt', format: [pw, ph], compress: true });
    pdf.setProperties({ title: state.name, creator: 'Pixboard' });
    return seq(pages, function (i, k2) {
      return PB.renderPage(i, 'canvas', { fn: function (sc) { return sc.toCanvasElement(scale); } }).then(function (cv) {
        if (!cv) throw new Error('could not draw page ' + (i + 1));
        if (k2 > 0) pdf.addPage([pw, ph], pw > ph ? 'l' : 'p');
        var img = print ? mirrorBleed(cv, Math.round(bleed * scale)) : cv;
        var data = img.toDataURL('image/jpeg', q);
        pdf.addImage(data, 'JPEG', marks * k, marks * k, (W + 2 * bleed) * k, (H + 2 * bleed) * k, undefined, 'FAST');
        if (print) {
          pdf.setDrawColor(0); pdf.setLineWidth(0.5);
          var tl = off * k, tr = (off + W) * k, tt = off * k, tb = (off + H) * k, m = marks * k * 0.85;
          [[tl, tt], [tr, tt], [tl, tb], [tr, tb]].forEach(function (c, ci) {
            var dx = ci % 2 === 0 ? -1 : 1, dy = ci < 2 ? -1 : 1;
            var startX = c[0] + dx * bleed * k, startY = c[1] + dy * bleed * k;
            pdf.line(c[0], startY, c[0], startY + dy * m);   // vertical mark outside the bleed
            pdf.line(startX, c[1], startX + dx * m, c[1]);   // horizontal mark outside the bleed
          });
        }
        PB.pageLinks(i).forEach(function (l) { pdf.link((off + l.x) * k, (off + l.y) * k, l.w * k, l.h * k, { url: l.url }); });
        setProgress((k2 + 1) / pages.length);
      });
    }).then(function () {
      PB.download(pdf.output('blob'), PB.safeName() + (print ? '-print' : '') + '.pdf');
    });
  }

  /* ---------- Video (MP4 through WebCodecs, or a real time recording as a fallback) ---------- */
  // Quality is the length of the short side, like 1080p; the long side stays within 4K.
  function videoSize() {
    var W = PB.W(), H = PB.H(), q = +(($('#exportRes') || {}).value) || 1080;
    var s = Math.min(q / Math.min(W, H), (q >= 2160 ? 4096 : 1920 * q / 1080) / Math.max(W, H));
    return { w: even(W * s), h: even(H * s), s: s };
  }
  function renderSequence(pages, size, onFrame, fps) {
    // Calls onFrame(timestamp, duration) after drawing each frame on size.canvas.
    fps = fps || 30;
    var total = pages.reduce(function (s, i) { return s + durOf(i); }, 0), done = 0, prevSnap = null;
    var ctx = size.canvas.getContext('2d'), rect = { x: 0, y: 0, w: size.w, h: size.h };
    return seq(pages, function (i, k) {
      var dur = durOf(i);
      return PB.makePlayer(i, size.w / PB.W(), { media: { frames: { fps: fps, dur: dur } } }).then(function (pl) {
        var trans = k > 0 ? (state.pageMeta[i] || {}).transition : null;
        if (pl.setIncoming) pl.setIncoming(!!prevSnap);
        var td = trans && trans.type && trans.type !== 'none' ? (trans.dur || 0.7) : 0;
        var activeEnd = Math.max(pl.animEnd, td) + 0.05, t = 0;
        // Exit animations at the end of the page need every frame again.
        var exitStart = pl.exitAt < Infinity ? Math.max(0, pl.exitAt - 0.02) : dur;
        function draw(at) { return Promise.resolve(pl.prepareAt ? pl.prepareAt(at) : null).then(function () { pl.renderAt(at); }); }
        function step() {
          if (t >= dur - 1e-6) return draw(dur).then(function () { prevSnap = PB.copyCanvas(pl.el); pl.dispose(); done += dur; });
          var still = !pl.hasLoop && t >= activeEnd && t < exitStart - 1e-6, fd = still ? Math.min(0.5, dur - t, exitStart - t) : 1 / fps, at = t;
          return draw(at).then(function () {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size.w, size.h);
            PB.composite(ctx, pl.el, prevSnap, trans, at, rect);
            var ts = done + at; t += fd;
            setProgress((done + t) / total, 'Making video');
            return Promise.resolve(onFrame(ts, fd)).then(step);
          });
        }
        return step();
      });
    });
  }
  function exportVideo(pages) {
    var vs = videoSize(), out = document.createElement('canvas');
    out.width = vs.w; out.height = vs.h; vs.canvas = out;
    var plan = audioPlan(pages);
    setProgress(0, 'Preparing sound');
    var soundP = PB.media ? PB.media.mix(plan.segs, plan.total) : Promise.resolve(null);
    if (!window.VideoEncoder) return soundP.then(function (snd) { return exportVideoRecorder(pages, vs, snd); });
    return Promise.all([PB.loadMediabunny(), soundP]).then(function (r0) {
      var M = r0[0], snd = r0[1];
      return M.getFirstEncodableVideoCodec(['avc'], { width: vs.w, height: vs.h }).then(function (avc) {
        if (avc) return { codec: avc, mp4: true };
        return M.getFirstEncodableVideoCodec(['vp9', 'vp8', 'av1'], { width: vs.w, height: vs.h }).then(function (c) { return { codec: c, mp4: false }; });
      }).then(function (r) {
        if (!r.codec) throw new Error('no video encoder');
        var format = r.mp4 ? new M.Mp4OutputFormat({ fastStart: 'in-memory' }) : new M.WebMOutputFormat();
        var acP = snd ? M.getFirstEncodableAudioCodec(format.getSupportedAudioCodecs(), { numberOfChannels: snd.numberOfChannels, sampleRate: snd.sampleRate }).catch(function () { return null; }) : Promise.resolve(null);
        return acP.then(function (acodec) {
          var output = new M.Output({ format: format, target: new M.BufferTarget() });
          var src = new M.CanvasSource(out, { codec: r.codec, quality: M.QUALITY_HIGH, keyFrameInterval: 2 });
          output.addVideoTrack(src, { frameRate: 30 });
          var asrc = null, aAt = 0;
          if (snd && acodec) { asrc = new M.AudioBufferSource({ codec: acodec, bitrate: M.QUALITY_HIGH }); output.addAudioTrack(asrc); }
          else if (snd) console.warn('No audio encoder in this browser; the video is silent.');
          // Sound goes in one second at a time, next to the frames.
          function feedAudio(until) {
            if (!asrc || aAt >= plan.total - 1e-6 || aAt > until) return Promise.resolve();
            var to = Math.min(plan.total, aAt + 1), part = PB.media.slice(snd, aAt, to);
            aAt = to;
            return (part ? asrc.add(part) : Promise.resolve()).then(function () { return feedAudio(until); });
          }
          return output.start()
            .then(function () { return renderSequence(pages, vs, function (ts, d) { return feedAudio(ts + 1).then(function () { return src.add(ts, d); }); }); })
            .then(function () { return feedAudio(Infinity); })
            .then(function () { return output.finalize(); })
            .then(function () {
              PB.download(new Blob([output.target.buffer], { type: r.mp4 ? 'video/mp4' : 'video/webm' }), PB.safeName() + (r.mp4 ? '.mp4' : '.webm'));
            });
        });
      }).catch(function (err) {
        console.warn('Fast video export unavailable, recording in real time instead.', err);
        return exportVideoRecorder(pages, vs, snd);
      });
    });
  }
  function exportVideoRecorder(pages, vs, snd) {
    if (!window.MediaRecorder || !vs.canvas.captureStream) return Promise.reject(new Error('video is not supported in this browser'));
    var types = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8,opus', 'video/webm'];
    var mime = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || '';
    var stream = vs.canvas.captureStream(30), chunks = [], ac = null, node = null;
    if (snd && window.AudioContext) {
      // Play the mixed sound into the recording while the frames are drawn in real time.
      ac = new AudioContext(); var dest = ac.createMediaStreamDestination();
      node = ac.createBufferSource(); node.buffer = snd; node.connect(dest);
      dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
    }
    var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8000000 } : {});
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    PB.toast('Recording the video in real time. Keep this tab open.', 4000);
    return new Promise(function (resolve, reject) {
      rec.onstop = function () {
        if (ac) ac.close().catch(function () { /* ignore */ });
        var type = (rec.mimeType || mime || 'video/webm').split(';')[0];
        PB.download(new Blob(chunks, { type: type }), PB.safeName() + (type.indexOf('mp4') > -1 ? '.mp4' : '.webm'));
        resolve();
      };
      rec.onerror = function (e) { reject(e.error || new Error('recording failed')); };
      rec.start(250);
      if (node) node.start();
      var start = performance.now();
      renderSequence(pages, vs, function (ts) {
        // Wait until the wall clock reaches this frame's time so the recording keeps real timing.
        var wait = start + ts * 1000 - performance.now();
        return new Promise(function (r) { setTimeout(r, Math.max(0, wait)); });
      }).then(function () { setTimeout(function () { rec.stop(); }, 300); }, function (e) { try { rec.stop(); } catch (x) { /* ignore */ } reject(e); });
    });
  }

  /* ---------- GIF ---------- */
  function medianCut(samples, max) {
    function stats(px) {
      var rmin = 255, rmax = 0, gmin = 255, gmax = 0, bmin = 255, bmax = 0;
      for (var j = 0; j < px.length; j++) {
        var c = px[j], r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
        if (r < rmin) rmin = r; if (r > rmax) rmax = r; if (g < gmin) gmin = g; if (g > gmax) gmax = g; if (b < bmin) bmin = b; if (b > bmax) bmax = b;
      }
      var rr = rmax - rmin, gr = gmax - gmin, br = bmax - bmin, range = Math.max(rr, gr, br);
      return { px: px, score: px.length > 1 ? range * Math.sqrt(px.length) : 0, axis: range === rr ? 16 : range === gr ? 8 : 0 };
    }
    var boxes = [stats(samples)];
    while (boxes.length < max) {
      var bi = -1, best = 0;
      for (var i = 0; i < boxes.length; i++) if (boxes[i].score > best) { best = boxes[i].score; bi = i; }
      if (bi < 0) break;
      var box = boxes[bi], sh = box.axis;
      box.px.sort(function (a, c) { return ((a >> sh) & 255) - ((c >> sh) & 255); });
      var mid = box.px.length >> 1;
      boxes.splice(bi, 1, stats(box.px.slice(0, mid)), stats(box.px.slice(mid)));
    }
    return boxes.map(function (b) {
      var r = 0, g = 0, bl = 0, n = b.px.length || 1;
      b.px.forEach(function (c) { r += c >> 16 & 255; g += c >> 8 & 255; bl += c & 255; });
      return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)];
    });
  }
  function sample(data, into, maxCount) {
    var total = data.length / 4, step = Math.max(1, Math.floor(total / maxCount));
    for (var i = 0; i < total; i += step) { var o = i * 4; into.push((data[o] << 16) | (data[o + 1] << 8) | data[o + 2]); }
  }
  function Mapper(pal) {
    var cache = new Int16Array(32768).fill(-1);
    return function (data, out) {
      for (var p = 0, n = data.length / 4; p < n; p++) {
        var o = p * 4, r = data[o], g = data[o + 1], b = data[o + 2];
        var key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), ci = cache[key];
        if (ci < 0) {
          var bd = 1e9;
          for (var k = 0; k < pal.length; k++) {
            var dr = r - pal[k][0], dg = g - pal[k][1], db = b - pal[k][2], d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
            if (d < bd) { bd = d; ci = k; }
          }
          cache[key] = ci;
        }
        out[p] = ci;
      }
      return out;
    };
  }
  function lzw(indices, minCode) {
    var clear = 1 << minCode, eoi = clear + 1, next = eoi + 1, size = minCode + 1;
    var buf = new Uint8Array(Math.max(1024, indices.length + 1024)), pos = 0, cur = 0, shift = 0;
    var table = new Map();
    function put(byte) { if (pos >= buf.length) { var nb = new Uint8Array(buf.length * 2); nb.set(buf); buf = nb; } buf[pos++] = byte; }
    function emit(code) { cur |= code << shift; shift += size; while (shift >= 8) { put(cur & 255); cur >>>= 8; shift -= 8; } }
    emit(clear);
    var prefix = indices[0];
    for (var i = 1; i < indices.length; i++) {
      var k = indices[i], key = (prefix << 8) | k, code = table.get(key);
      if (code !== undefined) { prefix = code; continue; }
      emit(prefix);
      if (next === 4096) { emit(clear); next = eoi + 1; size = minCode + 1; table.clear(); }
      else { if (next >= (1 << size)) size++; table.set(key, next++); }
      prefix = k;
    }
    emit(prefix); emit(eoi);
    if (shift > 0) put(cur & 255);
    return buf.subarray(0, pos);
  }
  function GifWriter(w, hh, pal) {
    var chunks = [];
    function bytes(a) { chunks.push(a instanceof Uint8Array ? a : new Uint8Array(a)); }
    function le(v) { return [v & 255, (v >> 8) & 255]; }
    bytes([71, 73, 70, 56, 57, 97].concat(le(w), le(hh), [0xF7, 0, 0]));
    var p = new Uint8Array(768); pal.forEach(function (c, i) { p[i * 3] = c[0]; p[i * 3 + 1] = c[1]; p[i * 3 + 2] = c[2]; }); bytes(p);
    bytes([0x21, 0xFF, 11, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48, 3, 1, 0, 0, 0]);
    return {
      frame: function (indices, delayCs) {
        bytes([0x21, 0xF9, 4, 0x04].concat(le(Math.max(2, Math.min(65535, Math.round(delayCs)))), [0, 0]));
        bytes([0x2C, 0, 0, 0, 0].concat(le(w), le(hh), [0, 8]));
        var data = lzw(indices, 8);
        for (var i = 0; i < data.length; i += 255) {
          var n = Math.min(255, data.length - i), blk = new Uint8Array(n + 1);
          blk[0] = n; blk.set(data.subarray(i, i + n), 1); chunks.push(blk);
        }
        bytes([0]);
      },
      finish: function () { bytes([0x3B]); return new Blob(chunks, { type: 'image/gif' }); }
    };
  }
  function exportGIF(pages) {
    var W = PB.W(), H = PB.H(), s = Math.min(1, (+(($('#exportGifSize') || {}).value) || 720) / Math.max(W, H));
    var gw = Math.max(2, Math.round(W * s)), gh = Math.max(2, Math.round(H * s)), fps = 12.5, step = 1 / fps;
    var out = document.createElement('canvas'); out.width = gw; out.height = gh;
    var ctx = out.getContext('2d', { willReadFrequently: true }), rect = { x: 0, y: 0, w: gw, h: gh };
    var samples = [];
    // Pass 1: build one palette for the whole GIF from a few frames of each page.
    return seq(pages, function (i, k) {
      return PB.makePlayer(i, gw / W, {}).then(function (pl) {
        [0.15, Math.max(0.3, pl.animEnd * 0.5), durOf(i)].forEach(function (t) {
          pl.renderAt(t); ctx.drawImage(pl.el, 0, 0, gw, gh);
          sample(ctx.getImageData(0, 0, gw, gh).data, samples, 12000);
        });
        pl.dispose(); setProgress(0.1 * (k + 1) / pages.length, 'Making GIF');
      });
    }).then(function () {
      var pal = medianCut(samples, 256);
      while (pal.length < 256) pal.push([0, 0, 0]);
      var map = Mapper(pal), gif = GifWriter(gw, gh, pal), idx = new Uint8Array(gw * gh);
      var pending = null, prevData = null, total = pages.reduce(function (a, i) { return a + durOf(i); }, 0), done = 0, prevSnap = null;
      function flush() { if (pending) gif.frame(pending.idx, pending.delay); pending = null; }
      // Pass 2: draw each frame, skip repeats by extending the previous frame.
      return seq(pages, function (i, k) {
        var dur = durOf(i);
        return PB.makePlayer(i, gw / W, { media: { frames: { fps: fps, dur: dur } } }).then(function (pl) {
          var trans = k > 0 ? (state.pageMeta[i] || {}).transition : null;
          if (pl.setIncoming) pl.setIncoming(!!prevSnap);
          var frames = Math.max(1, Math.round(dur * fps)), f = 0;
          function next() {
            if (f >= frames) { prevSnap = PB.copyCanvas(pl.el); pl.dispose(); done += dur; return Promise.resolve(); }
            var t = f * step; f++;
            return Promise.resolve(pl.prepareAt ? pl.prepareAt(t) : null).then(function () { return frame(t); });
          }
          function frame(t) {
            pl.renderAt(t);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, gw, gh);
            PB.composite(ctx, pl.el, prevSnap, trans, t, rect);
            var data = ctx.getImageData(0, 0, gw, gh).data;
            if (prevData && pending && same(prevData, data)) pending.delay += 100 / fps;
            else { flush(); pending = { idx: map(data, idx).slice(), delay: 100 / fps }; prevData = data; }
            setProgress(0.1 + 0.9 * (done + t) / total, 'Making GIF');
            return (f % 6 === 0 ? tick() : Promise.resolve()).then(next);
          }
          return next();
        });
      }).then(function () { flush(); PB.download(gif.finish(), PB.safeName() + '.gif'); });
    });
  }
  function same(a, b) {
    if (a.length !== b.length) return false;
    var x = new Uint32Array(a.buffer, a.byteOffset, a.length >> 2), y = new Uint32Array(b.buffer, b.byteOffset, b.length >> 2);
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }

  /* ---------- Project file ---------- */
  PB.saveProjectFile = function () {
    var d = PB.designData();
    d.app = 'pixboard'; d.version = 2;
    // Videos and audio are kept in this browser only, so the project file carries a copy of them.
    return PB.media.pack(PB.media.idsIn(d.pages, d.audio)).then(function (media) {
      if (media.length) d.media = media;
      PB.download(new Blob([JSON.stringify(d)], { type: 'application/json' }), PB.safeName() + '.pixboard.json');
      PB.toast('Project file saved. Open it any time with File > Open project file.');
    });
  };

  $('#btnDownload').addEventListener('click', function () { PB.openDownload(); });
})();
