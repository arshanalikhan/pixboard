/* Pixboard PDF import: open a PDF as a new design, one page per PDF page.
 * Text comes in as editable text boxes in its place, size and color. The rest of the page (photos, shapes, lines)
 * comes in as the page background. PDF.js reads the file in the browser, so nothing is uploaded.
 */
(function () {
  'use strict';
  var PB = window.PB, h = PB.h, STORE = window.PB_STORE;
  var PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
  var MAX_PAGES = 60, MAX_SIDE = 4000;

  var lib = null;
  function pdfjs() {
    if (!lib) {
      lib = import(PDFJS + 'build/pdf.min.mjs').then(function (m) {
        m.GlobalWorkerOptions.workerSrc = PDFJS + 'build/pdf.worker.min.mjs';
        return m;
      }).catch(function (e) { lib = null; throw e; });
    }
    return lib;
  }

  /* ---------- Fonts ---------- */
  function cleanName(n) { return String(n || '').replace(/^[A-Z]{6}\+/, ''); }
  function pickFont(fontObj, style) {
    var raw = cleanName(fontObj && fontObj.name), fam = raw.replace(/[-,_](Bold|Italic|Oblique|Regular|Medium|Light|Semibold|SemiBold|Black|Heavy|Book|Roman|MT|PS|BoldItalic|BoldMT)+$/i, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2').replace(/MT$|PS$/, '').trim();
    var bold = /bold|black|heavy|semibold|demi/i.test(raw) || (fontObj && fontObj.bold), italic = /italic|oblique/i.test(raw) || (fontObj && fontObj.italic);
    var info = window.PB_FONTS && window.PB_FONTS.info(fam);
    var family = info ? fam : /mono|courier|consol/i.test(raw + ' ' + (style && style.fontFamily)) ? 'Roboto Mono'
      : /serif/i.test((style && style.fontFamily) || '') && !/sans/i.test((style && style.fontFamily) || '') || /times|georgia|garamond|minion|cambria|book/i.test(raw) ? 'Lora' : 'Inter';
    return { family: family, weight: bold ? '700' : '400', style: italic ? 'italic' : 'normal' };
  }

  /* ---------- Text lines ---------- */
  // Join PDF text runs into lines, then lines into paragraphs that share a left edge, size and line spacing.
  function textBlocks(items, styles, fonts, vt, Util) {
    var runs = [];
    items.forEach(function (it) {
      if (!it.str || !it.str.trim() && !it.hasEOL) return;
      var tx = Util.transform(vt, it.transform), fh = Math.hypot(tx[2], tx[3]);
      if (!(fh > 1)) return;
      var st = styles[it.fontName] || {}, asc = st.ascent != null && st.ascent > 0.4 ? st.ascent : 0.85;
      var w = it.width * Math.hypot(vt[0], vt[1]);
      runs.push({ str: it.str, x: tx[4], base: tx[5], fh: fh, w: w, top: tx[5] - fh * asc, angle: Math.atan2(tx[1], tx[0]), font: it.fontName, style: st });
    });
    var lines = [];
    runs.forEach(function (r) {
      var l = lines[lines.length - 1];
      if (l && Math.abs(l.base - r.base) < l.fh * 0.35 && Math.abs(l.fh - r.fh) < l.fh * 0.25 && r.x - (l.x + l.w) < l.fh * 1.2 && r.x - (l.x + l.w) > -l.fh * 0.5 && Math.abs(r.angle - l.angle) < 0.01) {
        var gap = r.x - (l.x + l.w);
        l.str += (gap > l.fh * 0.12 && !/\s$/.test(l.str) && !/^\s/.test(r.str) ? ' ' : '') + r.str;
        l.w = r.x + r.w - l.x;
      } else lines.push(Object.assign({}, r));
    });
    lines = lines.filter(function (l) { return l.str.trim(); });
    var blocks = [];
    lines.forEach(function (l) {
      var b = blocks[blocks.length - 1];
      var step = b ? l.base - b.lastBase : 0;
      if (b && b.lines.length && Math.abs(l.x - b.x) < l.fh * 0.6 && Math.abs(l.fh - b.fh) < b.fh * 0.12 && step > b.fh * 0.9 && step < b.fh * 1.75 &&
        l.font === b.font && Math.abs(l.angle) < 0.01 && (b.lines.length === 1 || Math.abs(step - b.step) < b.fh * 0.2)) {
        b.lines.push(l.str.trim()); b.step = step; b.lastBase = l.base; b.w = Math.max(b.w, l.w); b.bottom = l.base + l.fh * 0.25;
      } else blocks.push({ x: l.x, top: l.top, fh: l.fh, w: l.w, lines: [l.str.trim()], lastBase: l.base, step: 0, font: l.font, style: l.style, angle: l.angle, bottom: l.base + l.fh * 0.25 });
    });
    blocks.forEach(function (b) { b.font = pickFont(fonts[b.font], b.style); });
    return blocks;
  }
  // The text's color: the average of the pixels that the text changed between the full page and the page without text.
  function colorAt(full, bare, w, b) {
    var x0 = Math.max(0, Math.floor(b.x)), y0 = Math.max(0, Math.floor(b.top)), x1 = Math.min(w.w, Math.ceil(b.x + b.w)), y1 = Math.min(w.h, Math.ceil(b.bottom));
    if (x1 <= x0 || y1 <= y0) return '#000000';
    var a = full.getImageData(x0, y0, x1 - x0, y1 - y0).data, c = bare.getImageData(x0, y0, x1 - x0, y1 - y0).data;
    var r = 0, g = 0, bl = 0, n = 0, best = 0;
    for (var i = 0; i < a.length; i += 4) {
      var d = Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]);
      if (d > best) best = d;
      if (d > 120) { r += a[i]; g += a[i + 1]; bl += a[i + 2]; n++; }
    }
    if (!n) return '#000000';
    var hex = function (v) { return ('0' + Math.round(v / n).toString(16)).slice(-2); };
    return '#' + hex(r) + hex(g) + hex(bl);
  }

  /* ---------- Pages ---------- */
  function renderPage(page, scale, noText) {
    var vp = page.getViewport({ scale: scale });
    var c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
    if (noText) { ctx.fillText = function () { }; ctx.strokeText = function () { }; }
    return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () { return { canvas: c, ctx: ctx, vp: vp }; });
  }
  function pageJSON(m, page, opts, size) {
    var scale = size.w / page.getViewport({ scale: 1 }).width;
    // Draw a little sharper than the design size, so the background stays crisp when zoomed.
    var drawScale = scale * Math.min(2, MAX_SIDE / Math.max(size.w, size.h));
    return Promise.all([renderPage(page, drawScale, false), opts.editable ? renderPage(page, drawScale, true) : null, opts.editable ? page.getTextContent() : null])
      .then(function (r) {
        var full = r[0], bare = r[1], tc = r[2], k = scale / drawScale, objs = [];
        var bgCanvas = bare ? bare.canvas : full.canvas;
        var img = new fabric.Image(bgCanvas, { left: 0, top: 0, scaleX: k, scaleY: k, pbIsBg: true, name: 'PDF page', selectable: false, evented: false, locked: true,
          lockMovementX: true, lockMovementY: true, hasControls: false });
        var o = img.toObject(PB.EXTRA); o.src = bgCanvas.toDataURL('image/jpeg', 0.9);
        objs.push(o);
        if (tc) {
          var fonts = {};
          Object.keys(tc.styles).forEach(function (f) { try { fonts[f] = page.commonObjs.get(f); } catch (e) { fonts[f] = null; } });
          var blocks = textBlocks(tc.items, tc.styles, fonts, full.vp.transform, m.Util);
          blocks.forEach(function (b) {
            var color = colorAt(full.ctx, bare.ctx, { w: full.canvas.width, h: full.canvas.height }, b);
            var fs = b.fh * k, lh = b.lines.length > 1 ? Math.max(0.9, Math.min(2.2, b.step / b.fh)) : 1.16;
            var t = new fabric.Textbox(b.lines.join('\n'), {
              left: b.x * k, top: b.top * k, width: Math.max(b.w * k * 1.08 + fs * 0.4, fs * 2), fontSize: fs, lineHeight: lh, fill: color,
              fontFamily: b.font.family, fontWeight: b.font.weight, fontStyle: b.font.style, textAlign: 'left', angle: b.angle * 180 / Math.PI,
              name: 'Text', styles: {}
            });
            objs.push(t.toObject(PB.EXTRA));
          });
        }
        page.cleanup();
        return JSON.stringify({ version: fabric.version, objects: objs, background: '#ffffff' });
      });
  }
  PB.importPDF = function (file, opts) {
    opts = Object.assign({ editable: true }, opts || {});
    var toast = function (s) { PB.toast(s, 60000); };
    toast('Opening ' + file.name + '...');
    return Promise.all([pdfjs(), file.arrayBuffer()]).then(function (r) {
      var m = r[0];
      return m.getDocument({ data: new Uint8Array(r[1]), cMapUrl: PDFJS + 'cmaps/', cMapPacked: true, standardFontDataUrl: PDFJS + 'standard_fonts/' }).promise.then(function (doc) {
        var n = Math.min(doc.numPages, MAX_PAGES);
        return doc.getPage(1).then(function (p1) {
          var v = p1.getViewport({ scale: 1 });
          // PDF points are 1/72 inch; Pixboard works at 96 per inch.
          var w = Math.round(v.width * 96 / 72), hh = Math.round(v.height * 96 / 72);
          var f = Math.min(1, 8000 / Math.max(w, hh)); w = Math.round(w * f); hh = Math.round(hh * f);
          var pages = [], chain = Promise.resolve();
          for (var i = 1; i <= n; i++) (function (i) {
            chain = chain.then(function () { return doc.getPage(i); }).then(function (pg) {
              toast('Reading page ' + i + ' of ' + n + '...');
              return pageJSON(m, pg, opts, { w: w, h: hh });
            }).then(function (j) { pages.push(j); });
          })(i);
          return chain.then(function () {
            var now = Date.now();
            var d = { id: STORE.uid(), name: String(file.name || 'PDF').replace(/\.pdf$/i, ''), width: w, height: hh, pages: pages, pageMeta: pages.map(function () { return {}; }),
              guides: { v: [], h: [] }, current: 0, updated: now, created: now };
            return (PB.state.id && !PB.state.readOnly ? PB.saveNow() : Promise.resolve()).then(function () { return STORE.put(d); }).then(function () {
              PB.openDesign(d.id);
              PB.toast(n + ' page' + (n === 1 ? '' : 's') + ' imported.' + (doc.numPages > n ? ' Only the first ' + MAX_PAGES + ' pages were imported.' : '') + (opts.editable ? ' Click any text to edit it.' : ''), 5000);
            });
          });
        });
      });
    }).catch(function (e) {
      console.error(e);
      PB.toast(e && e.name === 'PasswordException' ? 'This PDF is locked with a password. Unlock it first, then import it.' : 'That PDF could not be opened' + (e && e.message ? ': ' + e.message : '.'), 6000);
    });
  };

  /* ---------- File picker ---------- */
  var input = h('input', { type: 'file', accept: 'application/pdf,.pdf', hidden: '' });
  document.body.appendChild(input);
  input.addEventListener('change', function () { var f = input.files && input.files[0]; input.value = ''; if (f) PB.importPDF(f); });
  PB.pickPDF = function () { input.click(); };
})();
