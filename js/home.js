/* Pixboard home page and routing: the dashboard of saved designs, creating designs, the trash,
 * opening designs, and read-only views of shared links.
 *
 * Routes:
 *   #/                 home
 *   #/design/<id>      open a saved design
 *   #/new/<type|WxH>   create a design of a size, then open it
 *   #/template/<id>    create a design from a template, then open it
 *   #/view/<code>      view a shared design as a presentation
 */
(function () {
  'use strict';
  var PB = window.PB, $ = PB.$, $$ = PB.$$, h = PB.h, state = PB.state, STORE = window.PB_STORE;
  var TYPES = window.PIX_TYPES || [], TEMPLATES = window.PIX_TEMPLATES || [], CATS = window.PIX_TEMPLATE_CATS || [];
  var homeEl = $('#home'), editorEl = $('#editor');
  var DAY = 864e5, TRASH_DAYS = 30;
  var mode = null, filter = 'all', tplCat = 'all', designs = [], folders = [], routeToken = 0;

  /* ---------- Helpers ---------- */
  function typeById(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return null; }
  function typeLabel(d) {
    var t = d.type && typeById(d.type);
    if (t && t.w === d.width && t.h === d.height) return t.name;
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].w === d.width && TYPES[i].h === d.height) return TYPES[i].name;
    return d.width + ' x ' + d.height + ' px';
  }
  function ago(t) {
    if (!t) return '';
    var s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) { var m = Math.floor(s / 60); return m + (m === 1 ? ' minute ago' : ' minutes ago'); }
    if (s < 86400) { var hr = Math.floor(s / 3600); return hr + (hr === 1 ? ' hour ago' : ' hours ago'); }
    if (s < 2 * 86400) return 'yesterday';
    if (s < 7 * 86400) return Math.floor(s / 86400) + ' days ago';
    var dt = new Date(t), now = new Date();
    return 'on ' + dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: dt.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
  }
  function words(q) { return (q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); }
  function matches(text, q) { var t = (text || '').toLowerCase(); return words(q).every(function (w) { return t.indexOf(w) > -1; }); }

  /* ---------- Switching between home and editor ---------- */
  function showHome() {
    if (PB.exitPresent) PB.exitPresent(true);
    mode = 'home';
    state.readOnly = false;
    document.body.classList.remove('viewing');
    editorEl.hidden = true; homeEl.hidden = false;
    document.title = 'Pixboard | Free Online Design Editor';
    $$('dialog[open]').forEach(function (d) { if (d.id !== 'dlgCreate') d.close(); });
    renderTypeStrip();
    if (!$('#homeTplGrid').children.length) renderHomeTemplates();
    return refreshDesigns();
  }
  function showEditor() {
    var wasHidden = editorEl.hidden;
    homeEl.hidden = true; editorEl.hidden = false;
    PB.closePopover();
    // On small screens the side panel covers the page, so start with it closed.
    if (wasHidden && narrow()) collapsePanel();
  }
  function narrow() { return window.innerWidth < 860; }
  function collapsePanel() { $('#leftPanel').classList.add('collapsed'); document.body.classList.remove('panel-open'); }
  $('#stage').addEventListener('pointerdown', function () { if (narrow()) collapsePanel(); });

  /* ---------- Routing ---------- */
  function nav(hash, replace) {
    if (location.hash === hash) { route(); return; }
    if (replace) { history.replaceState(null, '', hash); route(); } else location.hash = hash;
  }
  function route() {
    var hash = location.hash || '#/', tok = ++routeToken, m;
    var leaving = mode === 'editor' && state.id && !state.readOnly ? PB.saveNow() : Promise.resolve();
    return leaving.catch(function () { /* saving errors are shown by the editor */ }).then(function () {
      if (tok !== routeToken) return;
      if ((m = hash.match(/^#\/design\/([\w-]+)/))) return openDesign(m[1], tok);
      if ((m = hash.match(/^#\/new\/([\w.-]+)/))) return createFromSpec(decodeURIComponent(m[1]));
      if ((m = hash.match(/^#\/template\/([\w-]+)/))) return createFromTemplate(m[1]);
      if ((m = hash.match(/^#\/view\/(.+)$/))) return openView(m[1], tok);
      return showHome();
    }).catch(function (e) {
      console.error(e);
      PB.toast('Something went wrong while opening that page.');
      if (tok === routeToken) { history.replaceState(null, '', '#/'); showHome(); }
    });
  }
  window.addEventListener('hashchange', route);

  function openDesign(id, tok) {
    if (mode === 'editor' && state.id === id && !state.readOnly) { showEditor(); return Promise.resolve(); }
    return STORE.get(id).then(function (d) {
      if (tok !== routeToken) return;
      if (!d || !d.pages || !d.pages.length) {
        PB.toast('That design is not saved in this browser.');
        history.replaceState(null, '', '#/'); return showHome();
      }
      if (d.trashed) {
        PB.toast('That design is in the trash. Restore it to edit it.');
        filter = 'trash'; history.replaceState(null, '', '#/'); return showHome();
      }
      if (PB.exitPresent) PB.exitPresent(true);
      state.readOnly = false; document.body.classList.remove('viewing');
      mode = 'editor';
      showEditor();
      return PB.loadDesign(d).then(function () {
        if (tok === routeToken) PB.setDesignName(state.name);
      });
    });
  }
  PB.openDesign = function (id) { nav('#/design/' + id); };
  PB.goHome = function () { nav('#/'); };

  /* ---------- Creating designs ---------- */
  function record(w, hh, name, page, typeId) {
    var now = Date.now();
    return { id: STORE.uid(), name: name || 'Untitled design', width: Math.round(w), height: Math.round(hh), pages: [page || PB.blankPage()],
      pageMeta: [{}], guides: { v: [], h: [] }, current: 0, updated: now, created: now, type: typeId || '' };
  }
  function parseSpec(spec) {
    var t = typeById(spec);
    if (t) return { w: t.w, h: t.h, name: 'Untitled design', type: t.id };
    var m = spec.match(/^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)(px|in|mm|cm)?$/);
    if (!m) return null;
    var unit = m[3] || 'px', w = Math.round(PB.toPx(+m[1], unit)), hh = Math.round(PB.toPx(+m[2], unit));
    if (!(w >= 16 && hh >= 16 && w <= 8000 && hh <= 8000)) return null;
    return { w: w, h: hh, name: 'Untitled design', type: '' };
  }
  function createFromSpec(spec) {
    var s = parseSpec(spec);
    if (!s) { PB.toast('That size is not supported. Pick a size between 16 and 8000 px.'); history.replaceState(null, '', '#/'); return showHome(); }
    var d = record(s.w, s.h, s.name, null, s.type);
    return STORE.put(d).then(function () { nav('#/design/' + d.id, true); });
  }
  function createFromTemplate(id, retried) {
    var t = TEMPLATES.filter(function (x) { return x.id === id; })[0];
    if (!t && !retried && PB.loadTemplateLibrary) return PB.loadTemplateLibrary().then(function () { return createFromTemplate(id, true); });
    if (!t) { PB.toast('That template was not found.'); history.replaceState(null, '', '#/'); return showHome(); }
    var json = t.build(t.w, t.h);
    var typeId = (TYPES.filter(function (x) { return x.w === t.w && x.h === t.h; })[0] || {}).id;
    var d = record(t.w, t.h, t.name, typeof json === 'string' ? json : JSON.stringify(json), typeId);
    if (t.mine && t.pages) { d.pages = t.pages.slice(); d.pageMeta = JSON.parse(JSON.stringify(t.pageMeta || [])); d.thumb = t.thumb || null; }
    return STORE.put(d).then(function () { nav('#/design/' + d.id, true); });
  }
  // From the editor a new design opens in a new tab, so the current one stays open.
  function startNew(spec) {
    var hash = '#/new/' + encodeURIComponent(spec);
    if (mode === 'editor' && !state.readOnly) {
      var w = window.open(location.pathname + location.search + hash, '_blank');
      if (w) { try { w.opener = null; } catch (e) { /* ignore */ } return; }
    }
    nav(hash);
  }
  PB.newDesign = startNew;

  /* ---------- Create dialog ---------- */
  var createUnit = 'px';
  PB.openCreate = function () {
    $('#createSearch').value = '';
    renderCreateTypes();
    $('#dlgCreate').showModal();
    setTimeout(function () { $('#createSearch').focus(); }, 30);
  };
  function renderCreateTypes() {
    var box = $('#createTypes'), q = $('#createSearch').value;
    box.innerHTML = '';
    var groups = {}, order = [];
    TYPES.forEach(function (t) {
      if (q && !matches(t.name + ' ' + t.group + ' ' + t.w + 'x' + t.h, q)) return;
      if (!groups[t.group]) { groups[t.group] = []; order.push(t.group); }
      groups[t.group].push(t);
    });
    if (!order.length) { box.appendChild(h('p', { class: 'muted small', text: 'No sizes match. Enter a custom size below.' })); return; }
    order.forEach(function (g) {
      box.appendChild(h('h4', { class: 'type-group', text: g }));
      groups[g].forEach(function (t) {
        var b = h('button', { class: 'type-item' }, PB.typeThumb(t.w, t.h) + '<span class="ti-text"><span class="ti-name"></span><span class="ti-size">' + t.w + ' x ' + t.h + ' px</span></span>');
        b.querySelector('.ti-name').textContent = t.name;
        b.addEventListener('click', function () { $('#dlgCreate').close(); startNew(t.id); });
        box.appendChild(b);
      });
    });
  }
  $('#createSearch').addEventListener('input', renderCreateTypes);
  $('#createUnit').addEventListener('change', function () {
    var w = PB.toPx(+$('#createW').value, createUnit), hh = PB.toPx(+$('#createH').value, createUnit);
    createUnit = this.value; $('#createW').value = PB.fromPx(w, createUnit); $('#createH').value = PB.fromPx(hh, createUnit);
  });
  $('#createCustom').addEventListener('click', function () {
    var w = Math.round(PB.toPx(+$('#createW').value, createUnit)), hh = Math.round(PB.toPx(+$('#createH').value, createUnit));
    if (!(w >= 16 && hh >= 16 && w <= 8000 && hh <= 8000)) { PB.toast('Pick a size between 16 and 8000 px.'); return; }
    $('#dlgCreate').close();
    startNew(w + 'x' + hh);
  });
  ['#createW', '#createH'].forEach(function (s) {
    $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#createCustom').click(); });
  });

  /* ---------- Home: design types ---------- */
  var QUICK = [
    { id: 'ig-post', icon: 'square', tint: '#e8f6f1', ink: '#0f9d8a' },
    { id: 'presentation', icon: 'presentation', tint: '#fff1e6', ink: '#e86a1f', name: 'Presentation' },
    { id: 'story', icon: 'smartphone', tint: '#f3ecff', ink: '#7a4ce0' },
    { id: 'video', icon: 'clapperboard', tint: '#ffe9ee', ink: '#e0355d', name: 'Video' },
    { id: 'yt-thumb', icon: 'monitor-play', tint: '#ffecec', ink: '#d93025' },
    { id: 'poster', icon: 'file-image', tint: '#e9f2ff', ink: '#2575fc' },
    { id: 'flyer', icon: 'newspaper', tint: '#fff6d8', ink: '#b88400', name: 'Flyer' },
    { id: 'logo', icon: 'hexagon', tint: '#e7f8ff', ink: '#0b88b8' },
    { id: 'resume', icon: 'file-text', tint: '#eef1f5', ink: '#3d4a5c' },
    { id: 'biz-card', icon: 'id-card', tint: '#eaf7ea', ink: '#2e8b3e' },
    { id: 'invite', icon: 'party-popper', tint: '#ffeef7', ink: '#c2408b', name: 'Invitation' }
  ];
  function renderTypeStrip() {
    var box = $('#typeStrip'); if (box.children.length) return;
    QUICK.forEach(function (q) {
      var t = typeById(q.id); if (!t) return;
      var b = h('button', { class: 'type-chip', title: t.name + ' (' + t.w + ' x ' + t.h + ' px)' },
        '<span class="tc-ic">' + PB.icon(q.icon) + '</span><span class="tc-label"></span>');
      b.querySelector('.tc-ic').style.background = q.tint; b.querySelector('.tc-ic').style.color = q.ink;
      b.querySelector('.tc-label').textContent = q.name || t.name;
      b.addEventListener('click', function () { startNew(t.id); });
      box.appendChild(b);
    });
    var c = h('button', { class: 'type-chip', title: 'Pick any size' }, '<span class="tc-ic">' + PB.icon('ruler') + '</span><span class="tc-label">Custom size</span>');
    c.querySelector('.tc-ic').style.background = '#f1f3f5'; c.querySelector('.tc-ic').style.color = '#1d2230';
    c.addEventListener('click', PB.openCreate);
    box.appendChild(c);
  }

  /* ---------- Home: recent designs ---------- */
  function refreshDesigns() {
    return Promise.all([STORE.list(), STORE.getMeta('folders', [])]).then(function (r) {
      var all = r[0];
      folders = Array.isArray(r[1]) ? r[1] : [];
      var now = Date.now();
      designs = all.filter(function (d) {
        if (d.trashed && now - d.trashed > TRASH_DAYS * DAY) { STORE.remove(d.id); return false; }
        return true;
      });
      renderDesigns();
    });
  }
  function renderDesigns() {
    if (mode !== 'home') return;
    var q = $('#homeSearch').value;
    var fold = currentFolder();
    if (filter.indexOf('folder:') === 0 && !fold) filter = 'all';
    $$('#recentFilter button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === filter); });
    renderFolders();
    var items = designs.filter(function (d) {
      if (filter === 'trash' ? !d.trashed : d.trashed) return false;
      if (filter === 'starred' && !d.starred) return false;
      if (fold && d.folder !== fold.id) return false;
      return !q || matches(d.name + ' ' + typeLabel(d), q);
    });
    $('#recentTitle').textContent = fold ? fold.name : filter === 'trash' ? 'Trash' : filter === 'starred' ? 'Starred designs' : q ? 'Your designs' : 'Recent designs';
    $('#folderRename').hidden = $('#folderDelete').hidden = !fold;
    $('#trashNote').hidden = filter !== 'trash';
    $('#emptyTrash').hidden = filter !== 'trash' || !items.length;
    var grid = $('#designGrid'); grid.innerHTML = '';
    if (!items.length) { grid.appendChild(emptyState(q)); return; }
    items.forEach(function (d) { grid.appendChild(designCard(d)); });
  }
  function emptyState(q) {
    var box = h('div', { class: 'empty-state' });
    var msg = q ? 'No designs match "' + q.trim() + '".'
      : filter === 'trash' ? 'The trash is empty.'
      : filter === 'starred' ? 'Star a design to keep it here for quick access.'
      : filter.indexOf('folder:') === 0 ? 'This folder is empty. Use a design\'s More options menu and pick Move to folder.'
      : 'You have not made any designs yet. Pick a size above, or start from a template below.';
    box.appendChild(h('span', { class: 'es-ic' }, PB.icon(filter === 'trash' ? 'trash-2' : filter === 'starred' ? 'star' : filter.indexOf('folder:') === 0 ? 'folder' : 'sparkles')));
    box.appendChild(h('p', { text: msg }));
    if (filter === 'all' && !q) {
      var b = h('button', { class: 'btn primary' }, PB.icon('plus') + 'Create a design');
      b.addEventListener('click', PB.openCreate); box.appendChild(b);
    }
    return box;
  }
  function designCard(d) {
    var card = h('div', { class: 'design-card' + (d.trashed ? ' trashed' : '') });
    card.dataset.id = d.id;
    if (!d.trashed) card.draggable = true;
    var thumb = h('button', { class: 'dc-thumb', title: d.trashed ? 'Restore this design to open it' : 'Open' });
    if (d.thumb) {
      var img = h('img', { alt: '', loading: 'lazy' }); img.src = d.thumb;
      img.style.aspectRatio = d.width + '/' + d.height;
      thumb.appendChild(img);
    } else {
      var ph = h('span', { class: 'dc-ph' }); ph.style.aspectRatio = d.width + '/' + d.height; thumb.appendChild(ph);
    }
    if (d.pages > 1) thumb.appendChild(h('span', { class: 'dc-pages', text: d.pages + ' pages' }));
    thumb.addEventListener('click', function () { if (!d.trashed) PB.openDesign(d.id); else restore(d); });
    card.appendChild(thumb);
    if (!d.trashed) {
      var star = h('button', { class: 'dc-star' + (d.starred ? ' on' : ''), title: d.starred ? 'Remove star' : 'Star' }, PB.icon('star'));
      star.addEventListener('click', function (e) { e.stopPropagation(); toggleStar(d); });
      card.appendChild(star);
    }
    var more = h('button', { class: 'dc-more', title: 'More options' }, PB.icon('ellipsis'));
    more.addEventListener('click', function (e) { e.stopPropagation(); cardMenu(d, more, card); });
    card.appendChild(more);
    var info = h('div', { class: 'dc-info' });
    var name = h('div', { class: 'dc-name', text: d.name || 'Untitled design', title: d.name || 'Untitled design' });
    if (!d.trashed) name.addEventListener('dblclick', function () { rename(d, card); });
    info.appendChild(name);
    var meta = d.trashed
      ? 'Deleted for good in ' + Math.max(1, Math.ceil((d.trashed + TRASH_DAYS * DAY - Date.now()) / DAY)) + ' days'
      : typeLabel(d) + ' · Edited ' + ago(d.updated);
    info.appendChild(h('div', { class: 'dc-meta', text: meta }));
    card.appendChild(info);
    card.addEventListener('contextmenu', function (e) { e.preventDefault(); cardMenu(d, more, card); });
    return card;
  }
  function cardMenu(d, anchor, card) {
    PB.popover(anchor, function (pop) {
      var list = h('div', { class: 'menu-list' });
      function item(icon, label, fn, danger) {
        var b = h('button', { class: danger ? 'danger' : '' }, PB.icon(icon) + '<span></span>');
        b.lastChild.textContent = label;
        b.addEventListener('click', function () { PB.closePopover(); fn(); });
        list.appendChild(b);
      }
      if (d.trashed) {
        item('rotate-ccw', 'Restore', function () { restore(d); });
        item('trash-2', 'Delete forever', function () { deleteForever(d); }, true);
      } else {
        item('square-pen', 'Open', function () { PB.openDesign(d.id); });
        item('external-link', 'Open in a new tab', function () { window.open(location.pathname + location.search + '#/design/' + d.id, '_blank'); });
        item('pencil', 'Rename', function () { rename(d, card); });
        item('copy-plus', 'Make a copy', function () { copyDesign(d); });
        item('star', d.starred ? 'Remove star' : 'Star', function () { toggleStar(d); });
        item('folder-input', 'Move to folder', function () { setTimeout(function () { folderMenu(d, anchor); }, 0); });
        item('save', 'Save project file', function () { exportRecord(d); });
        item('trash-2', 'Move to trash', function () { trash(d); }, true);
      }
      pop.appendChild(list);
    }, { cls: 'menu-pop' });
  }
  function rename(d, card) {
    var name = card.querySelector('.dc-name'); if (!name) return;
    var input = h('input', { class: 'dc-rename', value: d.name || '' });
    name.replaceWith(input); input.focus(); input.select();
    var done = false;
    function finish(save) {
      if (done) return; done = true;
      var v = input.value.trim();
      if (save && v && v !== d.name) {
        d.name = v;
        STORE.patch(d.id, { name: v }).then(refreshDesigns);
        if (state.id === d.id) PB.setDesignName(v);
      } else renderDesigns();
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') finish(true); else if (e.key === 'Escape') finish(false); });
    input.addEventListener('blur', function () { finish(true); });
  }
  function toggleStar(d) {
    d.starred = !d.starred;
    STORE.patch(d.id, { starred: d.starred }).then(refreshDesigns);
    PB.toast(d.starred ? 'Starred.' : 'Star removed.');
  }
  function copyDesign(d) {
    STORE.get(d.id).then(function (full) {
      if (!full) return;
      var c = JSON.parse(JSON.stringify(full));
      c.id = STORE.uid(); c.name = 'Copy of ' + (full.name || 'Untitled design'); c.starred = false; c.trashed = 0;
      c.updated = c.created = Date.now();
      return STORE.put(c);
    }).then(function () { refreshDesigns(); PB.toast('Copy created.'); });
  }
  function exportRecord(d) {
    STORE.get(d.id).then(function (full) {
      if (!full) return;
      var out = { id: full.id, name: full.name, width: full.width, height: full.height, pages: full.pages, pageMeta: full.pageMeta || [],
        guides: full.guides || { v: [], h: [] }, audio: full.audio || [], current: 0, app: 'pixboard', version: 2 };
      var fname = (full.name || 'design').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'design';
      return PB.media.pack(PB.media.idsIn(out.pages, out.audio)).then(function (media) {
        if (media.length) out.media = media;
        PB.download(new Blob([JSON.stringify(out)], { type: 'application/json' }), fname + '.pixboard.json');
      });
    });
  }
  function trash(d) {
    STORE.patch(d.id, { trashed: Date.now() }).then(function () {
      refreshDesigns();
      showUndoToast('Moved "' + (d.name || 'Untitled design') + '" to the trash.', function () { STORE.patch(d.id, { trashed: 0 }).then(refreshDesigns); });
    });
  }
  function restore(d) {
    STORE.patch(d.id, { trashed: 0 }).then(function () { refreshDesigns(); PB.toast('Restored "' + (d.name || 'Untitled design') + '".'); });
  }
  function deleteForever(d) {
    PB.confirm('Delete "' + (d.name || 'Untitled design') + '" forever? This cannot be undone.', 'Delete forever', true).then(function (ok) {
      if (!ok) return;
      STORE.remove(d.id).then(function () { refreshDesigns(); PB.toast('Deleted.'); });
    });
  }
  $('#emptyTrash').addEventListener('click', function () {
    var items = designs.filter(function (d) { return d.trashed; });
    if (!items.length) return;
    PB.confirm('Delete ' + items.length + ' design' + (items.length === 1 ? '' : 's') + ' in the trash forever? This cannot be undone.', 'Empty trash', true).then(function (ok) {
      if (!ok) return;
      Promise.all(items.map(function (d) { return STORE.remove(d.id); })).then(function () { refreshDesigns(); PB.toast('Trash emptied.'); });
    });
  });
  function showUndoToast(msg, undo) {
    var t = $('#toast');
    PB.toast(msg, 6000);
    var b = h('button', { class: 'toast-action', text: 'Undo' });
    b.addEventListener('click', function () { t.classList.remove('show'); undo(); });
    t.appendChild(document.createTextNode(' ')); t.appendChild(b);
  }
  /* ---------- Home: folders ---------- */
  function currentFolder() {
    if (filter.indexOf('folder:') !== 0) return null;
    var id = filter.slice(7);
    return folders.filter(function (f) { return f.id === id; })[0] || null;
  }
  function saveFolders() { return STORE.setMeta('folders', folders); }
  function renderFolders() {
    var row = $('#folderRow'); row.innerHTML = '';
    if (filter === 'trash') { row.hidden = true; return; }
    row.hidden = false;
    folders.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (f) {
      var n = designs.filter(function (d) { return !d.trashed && d.folder === f.id; }).length;
      var b = h('button', { class: 'chip folder-chip' + (filter === 'folder:' + f.id ? ' on' : ''), title: 'Open the folder ' + f.name },
        PB.icon('folder') + '<span class="fc-name"></span><span class="fc-count">' + n + '</span>');
      b.querySelector('.fc-name').textContent = f.name;
      b.addEventListener('click', function () { filter = filter === 'folder:' + f.id ? 'all' : 'folder:' + f.id; renderDesigns(); });
      b.addEventListener('dragover', function (e) { if (dragId) { e.preventDefault(); b.classList.add('drop'); } });
      b.addEventListener('dragleave', function () { b.classList.remove('drop'); });
      b.addEventListener('drop', function (e) {
        b.classList.remove('drop');
        if (!dragId) return;
        e.preventDefault(); e.stopPropagation();
        var d = designs.filter(function (x) { return x.id === dragId; })[0]; dragId = null;
        if (d) moveToFolder(d, f.id);
      });
      row.appendChild(b);
    });
    var add = h('button', { class: 'chip folder-chip add', title: 'Make a folder to group designs' }, PB.icon('folder-plus') + '<span>New folder</span>');
    add.addEventListener('click', function () { newFolder(); });
    row.appendChild(add);
  }
  function newFolder(thenMove) {
    return PB.prompt('Name the new folder', '', 'Create folder').then(function (name) {
      if (!name) return null;
      var f = { id: 'f' + PB.uid(), name: name.slice(0, 60), created: Date.now() };
      folders.push(f);
      return saveFolders().then(function () {
        if (thenMove) return moveToFolder(thenMove, f.id);
        filter = 'folder:' + f.id; renderDesigns(); PB.toast('Folder "' + f.name + '" created.');
      }).then(function () { return f; });
    });
  }
  function moveToFolder(d, folderId) {
    d.folder = folderId || '';
    var f = folders.filter(function (x) { return x.id === folderId; })[0];
    return STORE.patch(d.id, { folder: d.folder }).then(refreshDesigns).then(function () {
      PB.toast(f ? 'Moved "' + (d.name || 'Untitled design') + '" to ' + f.name + '.' : 'Removed from the folder.');
    });
  }
  function folderMenu(d, anchor) {
    PB.popover(anchor, function (pop) {
      var list = h('div', { class: 'menu-list' });
      list.appendChild(h('div', { class: 'menu-label', text: 'Move to folder' }));
      folders.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (f) {
        var b = h('button', { class: d.folder === f.id ? 'on' : '' }, PB.icon(d.folder === f.id ? 'check' : 'folder') + '<span></span>');
        b.lastChild.textContent = f.name;
        b.addEventListener('click', function () { PB.closePopover(); if (d.folder !== f.id) moveToFolder(d, f.id); });
        list.appendChild(b);
      });
      if (d.folder) {
        var none = h('button', {}, PB.icon('x') + '<span>Take out of folder</span>');
        none.addEventListener('click', function () { PB.closePopover(); moveToFolder(d, ''); });
        list.appendChild(none);
      }
      var nb = h('button', {}, PB.icon('folder-plus') + '<span>New folder...</span>');
      nb.addEventListener('click', function () { PB.closePopover(); newFolder(d); });
      list.appendChild(nb);
      pop.appendChild(list);
    }, { cls: 'menu-pop' });
  }
  $('#folderRename').addEventListener('click', function () {
    var f = currentFolder(); if (!f) return;
    PB.prompt('Rename the folder', f.name, 'Rename').then(function (name) {
      if (!name || name === f.name) return;
      f.name = name.slice(0, 60); saveFolders().then(renderDesigns);
    });
  });
  $('#folderDelete').addEventListener('click', function () {
    var f = currentFolder(); if (!f) return;
    PB.confirm('Delete the folder "' + f.name + '"? The designs in it stay in your designs.', 'Delete folder', true).then(function (ok) {
      if (!ok) return;
      folders = folders.filter(function (x) { return x.id !== f.id; });
      var inside = designs.filter(function (d) { return d.folder === f.id; });
      Promise.all(inside.map(function (d) { d.folder = ''; return STORE.patch(d.id, { folder: '' }); })).then(saveFolders).then(function () {
        filter = 'all'; refreshDesigns(); PB.toast('Folder deleted. Its designs are still here.');
      });
    });
  });
  // Drag a design card onto a folder to file it.
  var dragId = null;
  $('#designGrid').addEventListener('dragstart', function (e) {
    var c = e.target.closest && e.target.closest('.design-card'); if (!c || !c.dataset.id) return;
    dragId = c.dataset.id; e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', c.dataset.id); } catch (err) { /* ignore */ }
  });
  $('#designGrid').addEventListener('dragend', function () { dragId = null; });

  $('#recentFilter').addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]'); if (!b) return;
    filter = b.getAttribute('data-f'); renderDesigns();
  });

  /* ---------- Home: templates ---------- */
  function renderHomeTemplates() {
    var cats = $('#homeTplCats'); cats.innerHTML = '';
    [{ id: 'all', name: 'All' }].concat(CATS).forEach(function (c) {
      var n = c.id === 'all' ? TEMPLATES.length : TEMPLATES.filter(function (t) { return t.category === c.id; }).length;
      if (!n) return;
      var b = h('button', { class: 'chip' + (c.id === tplCat ? ' on' : ''), text: c.name });
      b.addEventListener('click', function () { tplCat = c.id; renderHomeTemplates(); });
      cats.appendChild(b);
    });
    if (PB.fillTemplateFilters) PB.fillTemplateFilters($('#homeTplSize'), $('#homeTplTheme'));
    var q = $('#homeSearch').value, size = $('#homeTplSize').value, theme = $('#homeTplTheme').value;
    var items = TEMPLATES.filter(function (t) {
      if (tplCat !== 'all' && t.category !== tplCat) return false;
      if (size && t.typeId !== size) return false;
      if (theme && t.theme !== theme) return false;
      return !q || (window.PIX_TPL_MATCH || matches)(t.name + ' ' + t.tags + ' ' + t.typeName, q);
    });
    if (q && window.PIX_TPL_RANK) items = window.PIX_TPL_RANK(items, q);
    $('#tplCount').textContent = items.length.toLocaleString() + ' template' + (items.length === 1 ? '' : 's');
    var grid = $('#homeTplGrid'); grid.innerHTML = '';
    if (!items.length) { grid.classList.remove('masonry'); grid.appendChild(h('p', { class: 'muted', text: 'No templates match. Try another word or clear a filter.' })); return; }
    grid.classList.add('masonry');
    homeCols = homeColumns();
    PB.renderInChunks(grid, items, function (t) {
      var card = PB.templateCard(t, function () { nav('#/template/' + t.id); });
      card.appendChild(h('span', { class: 'tc-type', text: t.typeName }));
      return card;
    }, { size: 30, masonry: homeCols, extra: 0.3 });
  }
  // Columns for the home template grid: about 216px each, two to five.
  var homeCols = 0;
  function homeColumns() { var w = $('#homeTplGrid').clientWidth || window.innerWidth; return w < 560 ? 2 : Math.max(2, Math.min(5, Math.floor((w + 16) / 216))); }
  window.addEventListener('resize', PB.debounce(function () { if (mode === 'home' && homeCols && homeColumns() !== homeCols) renderHomeTemplates(); }, 250));
  PB.renderHomeTemplates = function () { if (mode === 'home') renderHomeTemplates(); else $('#homeTplGrid').innerHTML = ''; };
  $('#homeSearch').addEventListener('input', PB.debounce(function () { renderDesigns(); renderHomeTemplates(); }, 180));
  $('#homeTplSize').addEventListener('change', function () { renderHomeTemplates(); });
  $('#homeTplTheme').addEventListener('change', function () { renderHomeTemplates(); });
  PB.on('templates', function () { if (mode === 'home') renderHomeTemplates(); else $('#homeTplGrid').innerHTML = ''; });
  $('#homeCreate').addEventListener('click', PB.openCreate);
  $('#homeImport').addEventListener('click', function () { $('#openFile').click(); });
  document.addEventListener('keydown', function (e) {
    if (homeEl.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea') { e.preventDefault(); $('#homeSearch').focus(); }
  });

  // Dropping a project file anywhere opens it.
  function isProjectFile(f) { return f && /\.json$/i.test(f.name || ''); }
  document.addEventListener('dragover', function (e) {
    if (!homeEl.hidden && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') > -1) e.preventDefault();
  });
  document.addEventListener('drop', function (e) {
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length && isProjectFile(files[0])) { e.preventDefault(); e.stopPropagation(); PB.importProjectFile(files[0]); }
    else if (!homeEl.hidden) e.preventDefault();
  }, true);

  // Refresh the list when another tab changes designs.
  document.addEventListener('visibilitychange', function () { if (!document.hidden && mode === 'home') refreshDesigns(); });

  /* ---------- Shared view links ---------- */
  function openView(code, tok) {
    return PB.decodeDesign(code).then(function (d) {
      if (tok !== routeToken) return;
      if (!d || !Array.isArray(d.pages) || !d.pages.length) throw new Error('bad link');
      if (PB.exitPresent) PB.exitPresent(true);
      mode = 'view';
      state.id = null; state.readOnly = true;
      document.body.classList.add('viewing');
      showEditor();
      return PB.loadDesign({ name: d.name, width: d.width, height: d.height, pages: d.pages, pageMeta: d.pageMeta, current: 0 }).then(function () {
        if (tok !== routeToken) return;
        document.title = (d.name || 'Shared design') + ' | Pixboard';
        PB.present(0, { viewer: true, noFullscreen: true });
      });
    }).catch(function (e) {
      if (tok !== routeToken) return;
      console.error(e);
      PB.toast('This share link is broken or incomplete. Ask for a new link.');
      history.replaceState(null, '', '#/'); return showHome();
    });
  }
  $('#viewEdit').addEventListener('click', function () {
    if (mode !== 'view') return;
    var d = PB.designData();
    d.id = STORE.uid(); d.updated = d.created = Date.now(); d.current = 0;
    d.thumb = state.thumbs[0] || null;
    state.readOnly = false;
    PB.exitPresent(true);
    STORE.put(d).then(function () {
      mode = 'home'; // so routing does not try to save the view
      nav('#/design/' + d.id);
      PB.toast('This copy is yours to edit. It is saved in this browser.');
    });
  });

  /* ---------- Start ---------- */
  function boot() {
    var migrate = STORE.migrate ? STORE.migrate().catch(function () { /* ignore */ }) : Promise.resolve();
    var user = PB.loadUserData ? PB.loadUserData().catch(function () { /* ignore */ }) : Promise.resolve();
    Promise.all([migrate, user]).then(function () {
      document.body.classList.add('ready');
      route();
    });
  }
  window.addEventListener('beforeunload', function () { if (mode === 'editor' && state.id) PB.saveNow(); });
  window.addEventListener('pagehide', function () { if (mode === 'editor' && state.id) PB.saveNow(); });
  boot();
})();
