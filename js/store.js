/* Pixboard storage: designs live in IndexedDB so large projects with photos fit. */
(function () {
  'use strict';
  var DB_NAME = 'pixboard', DB_VER = 2, dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no indexeddb')); return; }
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('designs')) db.createObjectStore('designs', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        // Videos and audio files: too big for design JSON, so designs keep only their id.
        if (!db.objectStoreNames.contains('media')) db.createObjectStore('media', { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(store, mode), s = t.objectStore(store), out;
        var r = fn(s);
        if (r) r.onsuccess = function () { out = r.result; };
        t.oncomplete = function () { resolve(out); };
        t.onerror = t.onabort = function () { reject(t.error); };
      });
    });
  }

  // Fallback to localStorage when IndexedDB is unavailable (private windows in some browsers).
  var LS = 'pixboard.designs.v2';
  function lsAll() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } }
  function lsWrite(all) { try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) { /* full */ } }

  var api = {
    uid: function () { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    list: function () {
      return tx('designs', 'readonly', function (s) { return s.getAll(); }).then(function (all) {
        return (all || []).map(function (d) { return { id: d.id, name: d.name, width: d.width, height: d.height, thumb: d.thumb, updated: d.updated, pages: (d.pages || []).length, starred: !!d.starred, folder: d.folder || '', trashed: d.trashed || 0, type: d.type || '', created: d.created || d.updated }; })
          .sort(function (a, b) { return b.updated - a.updated; });
      }).catch(function () {
        var all = lsAll();
        return Object.keys(all).map(function (k) { var d = all[k]; return { id: d.id, name: d.name, width: d.width, height: d.height, thumb: d.thumb, updated: d.updated, pages: (d.pages || []).length, starred: !!d.starred, folder: d.folder || '', trashed: d.trashed || 0, type: d.type || '', created: d.created || d.updated }; })
          .sort(function (a, b) { return b.updated - a.updated; });
      });
    },
    get: function (id) {
      return tx('designs', 'readonly', function (s) { return s.get(id); }).catch(function () { return lsAll()[id]; });
    },
    put: function (d) {
      d.updated = d.updated || Date.now();
      return tx('designs', 'readwrite', function (s) { return s.put(d); }).catch(function () { var all = lsAll(); all[d.id] = d; lsWrite(all); });
    },
    patch: function (id, fields) {
      return api.get(id).then(function (d) { if (!d) return; Object.assign(d, fields); return api.put(d); });
    },
    remove: function (id) {
      return tx('designs', 'readwrite', function (s) { return s.delete(id); }).catch(function () { var all = lsAll(); delete all[id]; lsWrite(all); });
    },
    getMeta: function (key, dflt) {
      return tx('meta', 'readonly', function (s) { return s.get(key); }).then(function (r) { return r ? r.value : dflt; })
        .catch(function () { try { var v = localStorage.getItem('pixboard.meta.' + key); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } });
    },
    setMeta: function (key, value) {
      return tx('meta', 'readwrite', function (s) { return s.put({ key: key, value: value }); })
        .catch(function () { try { localStorage.setItem('pixboard.meta.' + key, JSON.stringify(value)); } catch (e) { /* full */ } });
    },
    // Media files (Blob plus details). Without IndexedDB they only last until the page is closed.
    putMedia: function (rec) {
      memMedia[rec.id] = rec;
      return tx('media', 'readwrite', function (s) { return s.put(rec); }).then(function () { return rec; }, function () { return rec; });
    },
    getMedia: function (id) {
      if (memMedia[id]) return Promise.resolve(memMedia[id]);
      return tx('media', 'readonly', function (s) { return s.get(id); }).then(function (r) { if (r) memMedia[id] = r; return r || null; }, function () { return null; });
    },
    removeMedia: function (id) {
      delete memMedia[id];
      return tx('media', 'readwrite', function (s) { return s.delete(id); }).catch(function () { /* ignore */ });
    },
    mediaIds: function () {
      return tx('media', 'readonly', function (s) { return s.getAllKeys(); }).then(function (k) { return k || []; }, function () { return Object.keys(memMedia); });
    }
  };
  var memMedia = {};

  // One-time migration of the single autosaved design from version 1.
  api.migrate = function () {
    var old = null;
    try { old = JSON.parse(localStorage.getItem('pixboard.project.v1') || 'null'); } catch (e) { old = null; }
    if (!old || !old.pages) return Promise.resolve();
    var d = { id: api.uid(), name: old.name || 'Untitled design', width: old.width, height: old.height, pages: old.pages, pageMeta: [], current: 0, updated: Date.now() };
    return api.put(d).then(function () { try { localStorage.removeItem('pixboard.project.v1'); } catch (e) { /* ignore */ } });
  };

  window.PB_STORE = api;
})();
