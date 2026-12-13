/* Pixboard bulk create: make one page per spreadsheet row from the current page.
 * Paste rows from a spreadsheet or open a CSV file, connect columns to text and images, and Pixboard fills in a page per row.
 * Text can also hold {{Column name}} placeholders, which are filled in where they sit.
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, h = PB.h, state = PB.state, canvas = PB.canvas, STORE = window.PB_STORE;

  /* ---------- Reading rows ---------- */
  // CSV or tab separated text, with quoted fields. The first row holds the column names.
  PB.parseTable = function (text) {
    text = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var first = text.split('\n')[0] || '';
    var sep = first.split('\t').length > 1 ? '\t' : first.split(';').length > first.split(',').length ? ';' : ',';
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
    if (!rows.length) return { cols: [], rows: [] };
    var cols = rows[0].map(function (c, k) { return c.trim() || 'Column ' + (k + 1); });
    return { cols: cols, rows: rows.slice(1).map(function (r) { var o = {}; cols.forEach(function (c, k) { o[c] = (r[k] || '').trim(); }); return o; }) };
  };

  /* ---------- Dialog ---------- */
  var dlg = h('dialog', { class: 'dialog wide bulk-dialog', id: 'dlgBulk' });
  dlg.innerHTML =
    '<div class="dlg-head"><h2>Bulk create</h2><button class="icon-btn" data-x title="Close"><span data-icon="x"></span></button></div>' +
    '<p class="muted small">Make one page for each row of a spreadsheet, using this page as the layout. Paste rows copied from a spreadsheet, or open a CSV file. The first row holds the column names. ' +
    'You can also type <b>{{Column name}}</b> inside any text to fill it in where it sits.</p>' +
    '<div class="bulk-step"><div class="bulk-data-head"><strong>1. Your data</strong><span class="spacer"></span>' +
    '<label class="btn small"><span data-icon="upload"></span>Open CSV file<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden></label></div>' +
    '<textarea class="bulk-text" rows="6" placeholder="Name, Title, Photo&#10;Ana Silva, Designer, https://...&#10;Ravi Kumar, Engineer, https://..."></textarea>' +
    '<p class="muted small bulk-count"></p></div>' +
    '<div class="bulk-step"><strong>2. Connect columns to this page</strong><div class="bulk-map"></div></div>' +
    '<div class="bulk-step"><strong>3. Make pages</strong>' +
    '<div class="seg small bulk-where"><button data-w="here" class="on">Add to this design</button><button data-w="new">As a new design</button></div></div>' +
    '<div class="progress" hidden><div></div></div>' +
    '<div class="dialog-actions"><button class="btn" data-x>Cancel</button><button class="btn primary bulk-go">Make pages</button></div>';
  document.body.appendChild(dlg);
  PB.fillIcons(dlg);
  var txt = dlg.querySelector('.bulk-text'), mapBox = dlg.querySelector('.bulk-map'), count = dlg.querySelector('.bulk-count');
  var go = dlg.querySelector('.bulk-go'), where = 'here', table = { cols: [], rows: [] }, targets = [];
  dlg.addEventListener('click', function (e) { if (e.target.closest('[data-x]') || e.target === dlg) dlg.close(); });
  dlg.querySelector('.bulk-where').addEventListener('click', function (e) {
    var b = e.target.closest('[data-w]'); if (!b) return;
    where = b.getAttribute('data-w');
    dlg.querySelectorAll('.bulk-where button').forEach(function (x) { x.classList.toggle('on', x === b); });
  });
  dlg.querySelector('input[type=file]').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = '';
    if (!f) return;
    f.text().then(function (s) { txt.value = s; refresh(); });
  });
  txt.addEventListener('input', PB.debounce(refresh, 250));

  function label(o) {
    if (PB.isText(o)) { var s = (o.text || '').replace(/\s+/g, ' ').trim(); return '"' + (s.length > 42 ? s.slice(0, 40) + '...' : s) + '"'; }
    return o.name || 'Image';
  }
  function placeholders(s) { var out = [], re = /\{\{\s*([^}]+?)\s*\}\}/g, m; while ((m = re.exec(s))) out.push(m[1]); return out; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  function guess(o) {
    if (PB.isText(o)) {
      if (placeholders(o.text).length) return '{}';
      var t = norm(o.text), hit = table.cols.filter(function (c) { return norm(c) === t; })[0];
      return hit || '';
    }
    return table.cols.filter(function (c) { return /photo|image|picture|logo|img|avatar|url/i.test(c) && table.rows.some(function (r) { return /^(https?:|data:image)/.test(r[c]); }); })[0] || '';
  }
  function refresh() {
    table = PB.parseTable(txt.value);
    count.textContent = table.cols.length ? table.rows.length + ' row' + (table.rows.length === 1 ? '' : 's') + ' and ' + table.cols.length + ' column' + (table.cols.length === 1 ? '' : 's') + ': ' + table.cols.join(', ') : '';
    renderMap();
  }
  function renderMap() {
    mapBox.innerHTML = '';
    targets = canvas.getObjects().filter(function (o) { return (PB.isText(o) || (PB.isImage(o) && !PB.isVideo(o))) && !o.pbIsBg && !o.excludeFromExport; });
    if (!targets.length) { mapBox.appendChild(h('p', { class: 'muted small', text: 'This page has no text or images to fill in. Add some first.' })); return; }
    targets.forEach(function (o, i) {
      var row = h('div', { class: 'bulk-row' }, '<span class="bulk-ico"></span><span class="bulk-name"></span>');
      row.firstChild.innerHTML = PB.icon(PB.isText(o) ? 'type' : 'image');
      row.children[1].textContent = label(o);
      var sel = h('select', { class: 'select' });
      sel.appendChild(h('option', { value: '', text: 'Keep as it is' }));
      if (PB.isText(o) && placeholders(o.text).length) sel.appendChild(h('option', { value: '{}', text: 'Fill in its {{placeholders}}' }));
      table.cols.forEach(function (c) { sel.appendChild(h('option', { value: c, text: (PB.isText(o) ? 'Text from ' : 'Image link from ') + c })); });
      sel.value = guess(o);
      o._bulkCol = sel.value;
      sel.addEventListener('change', function () { o._bulkCol = sel.value; });
      sel.addEventListener('focus', function () { canvas.setActiveObject(o); canvas.requestRenderAll(); });
      row.appendChild(sel);
      mapBox.appendChild(row);
    });
  }
  PB.openBulk = function () {
    if (state.readOnly) return;
    refresh();
    dlg.querySelector('.progress').hidden = true; go.disabled = false; go.textContent = 'Make pages';
    dlg.showModal();
  };

  /* ---------- Making the pages ---------- */
  function loadEl(url) {
    return new Promise(function (resolve) {
      var el = new Image();
      if (!/^data:|^blob:/.test(url)) el.crossOrigin = 'anonymous';
      el.onload = function () { resolve(el); }; el.onerror = function () { resolve(null); };
      el.src = url;
    });
  }
  // Show a new photo in an image's box, filling it and cropping the overflow from the middle.
  function swapImage(o, el) {
    var dispW = o.width * o.scaleX, dispH = o.height * o.scaleY;
    var nw = el.naturalWidth, nh = el.naturalHeight, s = Math.max(dispW / nw, dispH / nh);
    o.setElement(el);
    o.set({ cropX: (nw - dispW / s) / 2, cropY: (nh - dispH / s) / 2, width: dispW / s, height: dispH / s, scaleX: s * Math.sign(o.scaleX || 1), scaleY: s * Math.sign(o.scaleY || 1), pbOrigSrc: null, filters: [] });
    o.applyFilters && o.applyFilters();
  }
  function fillPage(json, row, plan) {
    return PB.withStatic(json, PB.W(), PB.H(), function (sc) {
      var objs = sc.getObjects(), jobs = [];
      plan.forEach(function (p) {
        var o = objs[p.index]; if (!o) return;
        if (PB.isText(o)) {
          var v = p.col === '{}' ? o.text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (m, k) { return row[k] != null ? row[k] : (row[Object.keys(row).filter(function (c) { return norm(c) === norm(k); })[0]] || ''); }) : row[p.col];
          if (v == null) return;
          o.set({ text: String(v), styles: {} }); o.pbBulk = p.col;
          o.initDimensions && o.initDimensions();
          if (PB.fitText && o.pbFit) PB.fitText(o);
        } else if (row[p.col]) {
          jobs.push(loadEl(row[p.col]).then(function (el) { if (el) swapImage(o, el); }));
        }
      });
      return Promise.all(jobs).then(function () { sc.renderAll(); return JSON.stringify(sc.toJSON(PB.EXTRA)); });
    });
  }
  go.addEventListener('click', function () {
    if (!table.rows.length) { PB.toast('Add at least one row of data under the column names.'); return; }
    var plan = [];
    targets.forEach(function (o) { if (o._bulkCol) plan.push({ index: canvas.getObjects().indexOf(o), col: o._bulkCol }); });
    if (!plan.length) { PB.toast('Connect at least one column to a text or image.'); return; }
    var rows = table.rows.slice(0, 500);
    state.pages[state.current] = PB.snapshot();
    var json = state.pages[state.current], meta = state.pageMeta[state.current] || {}, out = [];
    var bar = dlg.querySelector('.progress'); bar.hidden = false; go.disabled = true;
    var chain = Promise.resolve();
    rows.forEach(function (r, k) {
      chain = chain.then(function () { return fillPage(json, r, plan); }).then(function (p) {
        out.push(p); bar.firstElementChild.style.width = Math.round((k + 1) / rows.length * 100) + '%';
        go.textContent = 'Making ' + (k + 1) + ' of ' + rows.length;
      });
    });
    chain.then(function () {
      var metas = out.map(function () { return JSON.parse(JSON.stringify(meta)); });
      if (where === 'new') {
        var now = Date.now();
        var d = { id: STORE.uid(), name: state.name + ' (bulk)', width: PB.W(), height: PB.H(), pages: out, pageMeta: metas, guides: state.guides,
          current: 0, updated: now, created: now, audio: [] };
        return PB.saveNow().then(function () { return STORE.put(d); }).then(function () { dlg.close(); PB.openDesign(d.id); PB.toast(out.length + ' pages made in a new design.'); });
      }
      var at = state.pages.length;
      Array.prototype.splice.apply(state.pages, [at, 0].concat(out));
      Array.prototype.splice.apply(state.pageMeta, [at, 0].concat(metas));
      Array.prototype.splice.apply(state.thumbs, [at, 0].concat(out.map(function () { return null; })));
      dlg.close();
      PB.gotoPage(at, true);
      PB.regenerateAllThumbs(); PB.scheduleSave();
      PB.toast(out.length + (out.length === 1 ? ' page' : ' pages') + ' added at the end.');
    }).catch(function (e) { console.error(e); PB.toast('Bulk create stopped: ' + (e && e.message ? e.message : 'something went wrong.')); go.disabled = false; go.textContent = 'Make pages'; });
  });
})();
