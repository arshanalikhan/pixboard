/* Pixboard photo tools: magic eraser, expand, upscale, grab text and download watermarks.
 * The magic eraser, expand and grab text fill areas with patches from the rest of the photo
 * (multi-scale PatchMatch, run in a background worker). Upscale runs a small super-resolution
 * model (Swin2SR) in the browser, and grab text reads text with Tesseract. Nothing is uploaded.
 */
(function () {
  'use strict';
  var PB = window.PB, canvas = PB.canvas, isImage = PB.isImage, P = PB.photo;

  /* ---------- Fill engine (runs in a worker) ---------- */
  function workerMain() {
    var R = 3;
    var seed = 88172645;
    function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }

    function down(L) {
      var w = L.w, h = L.h, w2 = (w + 1) >> 1, h2 = (h + 1) >> 1;
      var img = new Float32Array(w2 * h2 * 3), hole = new Uint8Array(w2 * h2);
      for (var y = 0; y < h2; y++) for (var x = 0; x < w2; x++) {
        var r = 0, g = 0, b = 0, n = 0, any = 0;
        for (var dy = 0; dy < 2; dy++) for (var dx = 0; dx < 2; dx++) {
          var sx = 2 * x + dx, sy = 2 * y + dy;
          if (sx >= w || sy >= h) continue;
          var i = sy * w + sx;
          if (L.hole[i]) { any = 1; continue; }
          r += L.img[i * 3]; g += L.img[i * 3 + 1]; b += L.img[i * 3 + 2]; n++;
        }
        var o = y * w2 + x;
        // A coarse pixel is a hole when any of its children is, so known colors are never mixed with the hole.
        if (any || !n) hole[o] = 1;
        if (n) { img[o * 3] = r / n; img[o * 3 + 1] = g / n; img[o * 3 + 2] = b / n; }
      }
      return { w: w2, h: h2, img: img, hole: hole };
    }

    // Which patches are complete (sources) and which touch the hole (targets).
    function prep(L) {
      var w = L.w, h = L.h, W1 = w + 1, I = new Int32Array(W1 * (h + 1));
      for (var y = 0; y < h; y++) {
        var row = 0;
        for (var x = 0; x < w; x++) { row += L.hole[y * w + x]; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + row; }
      }
      function sum(x0, y0, x1, y1) {
        if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 > w - 1) x1 = w - 1; if (y1 > h - 1) y1 = h - 1;
        return I[(y1 + 1) * W1 + x1 + 1] - I[y0 * W1 + x1 + 1] - I[(y1 + 1) * W1 + x0] + I[y0 * W1 + x0];
      }
      var valid = new Uint8Array(w * h), isT = new Uint8Array(w * h), vl = [], tl = [];
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
        var p = yy * w + xx;
        if (xx >= R && xx < w - R && yy >= R && yy < h - R && sum(xx - R, yy - R, xx + R, yy + R) === 0) { valid[p] = 1; vl.push(p); }
        if (sum(xx - R, yy - R, xx + R, yy + R) > 0) { isT[p] = 1; tl.push(p); }
      }
      L.valid = valid; L.isT = isT; L.vlist = Int32Array.from(vl); L.tlist = Int32Array.from(tl);
      L.nnx = new Int32Array(w * h); L.nny = new Int32Array(w * h); L.nd = new Float32Array(w * h);
    }

    function dist(L, px, py, qx, qy, best) {
      var w = L.w, h = L.h, img = L.img, s = 0;
      for (var dy = -R; dy <= R; dy++) {
        var ty = py + dy; if (ty < 0) ty = 0; else if (ty >= h) ty = h - 1;
        var trow = ty * w, srow = (qy + dy) * w + qx;
        for (var dx = -R; dx <= R; dx++) {
          var tx = px + dx; if (tx < 0) tx = 0; else if (tx >= w) tx = w - 1;
          var a = (trow + tx) * 3, b = (srow + dx) * 3;
          var d0 = img[a] - img[b], d1 = img[a + 1] - img[b + 1], d2 = img[a + 2] - img[b + 2];
          s += d0 * d0 + d1 * d1 + d2 * d2;
        }
        if (s >= best) return s;
      }
      return s;
    }

    function randomValid(L) { var v = L.vlist[(rnd() * L.vlist.length) | 0]; return [v % L.w, (v / L.w) | 0]; }

    function patchMatch(L, iters) {
      var t = L.tlist, n = t.length, w = L.w, h = L.h, nnx = L.nnx, nny = L.nny, nd = L.nd, valid = L.valid, isT = L.isT;
      var maxR = Math.max(w, h);
      for (var it = 0; it < iters; it++) {
        var fwd = it % 2 === 0, st = fwd ? 1 : -1;
        for (var k = fwd ? 0 : n - 1; fwd ? k < n : k >= 0; k += st) {
          var p = t[k], x = p % w, y = (p / w) | 0;
          var bx = nnx[p], by = nny[p], bd = nd[p], cx, cy, d;
          var nx = x - st;
          if (nx >= 0 && nx < w && isT[p - st]) {
            cx = nnx[p - st] + st; cy = nny[p - st];
            if (cx >= 0 && cx < w && valid[cy * w + cx] && (cx !== bx || cy !== by)) { d = dist(L, x, y, cx, cy, bd); if (d < bd) { bd = d; bx = cx; by = cy; } }
          }
          var ny = y - st;
          if (ny >= 0 && ny < h && isT[p - st * w]) {
            cx = nnx[p - st * w]; cy = nny[p - st * w] + st;
            if (cy >= 0 && cy < h && valid[cy * w + cx] && (cx !== bx || cy !== by)) { d = dist(L, x, y, cx, cy, bd); if (d < bd) { bd = d; bx = cx; by = cy; } }
          }
          for (var rad = maxR; rad >= 1; rad = rad >> 1) {
            cx = bx + Math.round((rnd() * 2 - 1) * rad); cy = by + Math.round((rnd() * 2 - 1) * rad);
            if (cx < R || cx >= w - R || cy < R || cy >= h - R || !valid[cy * w + cx]) continue;
            d = dist(L, x, y, cx, cy, bd); if (d < bd) { bd = d; bx = cx; by = cy; }
          }
          nnx[p] = bx; nny[p] = by; nd[p] = bd;
        }
      }
    }

    function redist(L) {
      var t = L.tlist, w = L.w;
      for (var k = 0; k < t.length; k++) { var p = t[k]; L.nd[p] = dist(L, p % w, (p / w) | 0, L.nnx[p], L.nny[p], Infinity); }
    }

    function vote(L) {
      var w = L.w, h = L.h, img = L.img, hole = L.hole, t = L.tlist, n = t.length;
      var acc = new Float32Array(w * h * 3), ws = new Float32Array(w * h);
      var sample = [], step = Math.max(1, Math.floor(n / 2000));
      for (var s = 0; s < n; s += step) sample.push(L.nd[t[s]]);
      sample.sort(function (a, b) { return a - b; });
      var sig2 = Math.max(1e-3, sample[Math.floor(sample.length * 0.75)] || 1);
      for (var k = 0; k < n; k++) {
        var p = t[k], x = p % w, y = (p / w) | 0, qx = L.nnx[p], qy = L.nny[p];
        var wt = Math.exp(-L.nd[p] / (2 * sig2)) + 1e-6;
        for (var dy = -R; dy <= R; dy++) {
          var ty = y + dy; if (ty < 0 || ty >= h) continue;
          for (var dx = -R; dx <= R; dx++) {
            var tx = x + dx; if (tx < 0 || tx >= w) continue;
            var tt = ty * w + tx; if (!hole[tt]) continue;
            var sp = ((qy + dy) * w + qx + dx) * 3;
            acc[tt * 3] += wt * img[sp]; acc[tt * 3 + 1] += wt * img[sp + 1]; acc[tt * 3 + 2] += wt * img[sp + 2]; ws[tt] += wt;
          }
        }
      }
      for (var i = 0; i < w * h; i++) if (hole[i] && ws[i] > 0) { img[i * 3] = acc[i * 3] / ws[i]; img[i * 3 + 1] = acc[i * 3 + 1] / ws[i]; img[i * 3 + 2] = acc[i * 3 + 2] / ws[i]; }
    }

    // Coarsest level: grow the known colors inwards, ring by ring.
    function onion(L) {
      var w = L.w, h = L.h, img = L.img, known = new Uint8Array(w * h), left = 0;
      for (var i = 0; i < w * h; i++) { known[i] = L.hole[i] ? 0 : 1; if (!known[i]) left++; }
      if (left === w * h) { for (var j = 0; j < w * h * 3; j++) img[j] = 128; return; }
      while (left > 0) {
        var add = [];
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var p = y * w + x; if (known[p]) continue;
          var r = 0, g = 0, b = 0, n = 0;
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            var q = yy * w + xx; if (!known[q]) continue;
            r += img[q * 3]; g += img[q * 3 + 1]; b += img[q * 3 + 2]; n++;
          }
          if (n) add.push(p, r / n, g / n, b / n);
        }
        if (!add.length) break;
        for (var a = 0; a < add.length; a += 4) { var pp = add[a]; img[pp * 3] = add[a + 1]; img[pp * 3 + 1] = add[a + 2]; img[pp * 3 + 2] = add[a + 3]; known[pp] = 1; left--; }
      }
    }

    // Coarsest level: fill ring by ring from the edge of the hole, each pixel from the patch that best
    // matches what is already known around it, so lines and edges carry on into the hole.
    function onionMatch(L) {
      var w = L.w, h = L.h, img = L.img, vl = L.vlist;
      if (!vl.length) { onion(L); return; }
      var known = new Uint8Array(w * h), left = 0, stride = Math.max(1, Math.floor(vl.length / 1800));
      for (var i = 0; i < w * h; i++) { known[i] = L.hole[i] ? 0 : 1; if (!known[i]) left++; }
      while (left > 0) {
        var ring = [];
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var p = y * w + x; if (known[p]) continue;
          var nb = 0;
          for (var dy = -1; dy <= 1 && !nb; dy++) for (var dx = -1; dx <= 1 && !nb; dx++) {
            var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && known[yy * w + xx]) nb = 1;
          }
          if (nb) ring.push(p);
        }
        if (!ring.length) break;
        var cols = [];
        for (var r = 0; r < ring.length; r++) {
          var q = ring[r], qx = q % w, qy = (q / w) | 0, best = Infinity, bv = vl[0];
          for (var k = (r * 7) % stride; k < vl.length; k += stride) {
            var v = vl[k], vx = v % w, vy = (v / w) | 0, sum = 0, n = 0;
            for (var ey = -R; ey <= R; ey++) {
              var ty = qy + ey; if (ty < 0 || ty >= h) continue;
              for (var ex = -R; ex <= R; ex++) {
                var tx = qx + ex; if (tx < 0 || tx >= w) continue;
                var t = ty * w + tx; if (!known[t]) continue;
                var a = t * 3, b = ((vy + ey) * w + vx + ex) * 3;
                var d0 = img[a] - img[b], d1 = img[a + 1] - img[b + 1], d2 = img[a + 2] - img[b + 2];
                sum += d0 * d0 + d1 * d1 + d2 * d2; n++;
              }
            }
            if (n && sum / n < best) { best = sum / n; bv = v; }
          }
          cols.push(bv);
        }
        for (var c = 0; c < ring.length; c++) { var pp = ring[c], sv = cols[c]; img[pp * 3] = img[sv * 3]; img[pp * 3 + 1] = img[sv * 3 + 1]; img[pp * 3 + 2] = img[sv * 3 + 2]; known[pp] = 1; left--; }
      }
      if (left > 0) onion(L);
    }

    // Final pass: each hole pixel takes the center of its best patch, which keeps texture sharp.
    function copyCenters(L) {
      var w = L.w, t = L.tlist;
      for (var k = 0; k < t.length; k++) {
        var p = t[k]; if (!L.hole[p]) continue;
        var s = L.nny[p] * w + L.nnx[p];
        L.img[p * 3] = L.img[s * 3]; L.img[p * 3 + 1] = L.img[s * 3 + 1]; L.img[p * 3 + 2] = L.img[s * 3 + 2];
      }
    }

    function inpaint(px, w, h, hole, progress) {
      var img = new Float32Array(w * h * 3);
      for (var i = 0; i < w * h; i++) { img[i * 3] = px[i * 4]; img[i * 3 + 1] = px[i * 4 + 1]; img[i * 3 + 2] = px[i * 4 + 2]; }
      var levels = [{ w: w, h: h, img: img, hole: hole }];
      while (true) {
        var L = levels[levels.length - 1];
        // The coarsest level keeps 80 to 160 pixels, so there is still room for clean patches between details.
        if (Math.max(L.w, L.h) < 160 || Math.min(L.w, L.h) <= 12 * R + 4) break;
        levels.push(down(L));
      }
      var top = levels.length - 1;
      for (var lv = top; lv >= 0; lv--) {
        var C = levels[lv], up = levels[lv + 1];
        prep(C);
        if (!up) onionMatch(C);
        else {
          for (var y = 0; y < C.h; y++) for (var x = 0; x < C.w; x++) {
            var p = y * C.w + x; if (!C.hole[p]) continue;
            var q = Math.min(up.h - 1, y >> 1) * up.w + Math.min(up.w - 1, x >> 1);
            C.img[p * 3] = up.img[q * 3]; C.img[p * 3 + 1] = up.img[q * 3 + 1]; C.img[p * 3 + 2] = up.img[q * 3 + 2];
          }
        }
        if (!C.vlist.length || !C.tlist.length) { progress((top - lv + 1) / (top + 1)); continue; }
        for (var k = 0; k < C.tlist.length; k++) {
          var t = C.tlist[k], tx = t % C.w, ty = (t / C.w) | 0, cx = -1, cy = -1;
          if (up && up.hasNN) {
            var cp = Math.min(up.h - 1, ty >> 1) * up.w + Math.min(up.w - 1, tx >> 1);
            if (up.isT[cp]) { cx = up.nnx[cp] * 2 + (tx & 1); cy = up.nny[cp] * 2 + (ty & 1); }
          }
          if (cx < 0 || cy < 0 || cx >= C.w || cy >= C.h || !C.valid[cy * C.w + cx]) { var rv = randomValid(C); cx = rv[0]; cy = rv[1]; }
          C.nnx[t] = cx; C.nny[t] = cy;
        }
        C.hasNN = true;
        var em = lv === top ? 6 : lv === 0 ? 2 : 3, pm = lv === 0 ? 2 : 3;
        for (var e = 0; e < em; e++) { redist(C); patchMatch(C, pm); vote(C); }
        if (lv === 0) { redist(C); patchMatch(C, 1); copyCenters(C); }
        progress((top - lv + 1) / (top + 1));
      }
      var out = new Uint8ClampedArray(px.length);
      out.set(px);
      for (var o = 0; o < w * h; o++) if (hole[o]) { out[o * 4] = img[o * 3]; out[o * 4 + 1] = img[o * 3 + 1]; out[o * 4 + 2] = img[o * 3 + 2]; out[o * 4 + 3] = 255; }
      return out;
    }

    self.onmessage = function (e) {
      var d = e.data;
      try {
        var out = inpaint(d.px, d.w, d.h, d.hole, function (p) { self.postMessage({ id: d.id, progress: p }); });
        self.postMessage({ id: d.id, px: out }, [out.buffer]);
      } catch (err) { self.postMessage({ id: d.id, error: String((err && err.message) || err) }); }
    };
  }

  var worker = null, jobs = {}, jobId = 0;
  function fillWorker() {
    if (worker) return worker;
    var url = URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = function (e) {
      var d = e.data, j = jobs[d.id]; if (!j) return;
      if (d.progress != null) { j.progress(d.progress); return; }
      delete jobs[d.id];
      if (d.error) j.reject(new Error(d.error)); else j.resolve(d.px);
    };
    worker.onerror = function (e) {
      Object.keys(jobs).forEach(function (k) { jobs[k].reject(new Error(e.message || 'fill failed')); delete jobs[k]; });
      worker = null;
    };
    return worker;
  }
  // Fills the hole (1 = fill) in an RGBA image. Resolves to new RGBA pixels.
  function fill(px, w, h, hole, progress) {
    return new Promise(function (resolve, reject) {
      var id = ++jobId;
      jobs[id] = { resolve: resolve, reject: reject, progress: progress || function () {} };
      fillWorker().postMessage({ id: id, px: px, w: w, h: h, hole: hole }, [px.buffer, hole.buffer]);
    });
  }

  /* ---------- Shared helpers ---------- */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function srcOf(img) { return img.getSrc ? img.getSrc() || '' : ''; }
  // JPEG keeps designs small; photos that can be transparent stay PNG.
  function mimeFor(img) {
    var s = srcOf(img);
    if (/^data:image\/jpe?g/i.test(s) || /\.jpe?g(\?|#|$)/i.test(s)) return 'image/jpeg';
    if (/^data:image\//i.test(s) || /\.(png|webp|gif|svg)(\?|#|$)/i.test(s)) return 'image/png';
    return 'image/jpeg';
  }
  var busy = false;
  function guard(img) {
    if (!isImage(img) || PB.isVideo(img)) return false;
    if (img.pbEmpty) { PB.toast('Add a photo to this frame first.'); return false; }
    if (busy) { PB.toast('Still working on the last photo edit. One moment.'); return false; }
    if (!img._originalElement) return false;
    return true;
  }
  function start(msg) { busy = true; document.body.classList.add('busy'); PB.toast(msg, 120000); }
  function stop() { busy = false; document.body.classList.remove('busy'); }
  function failed(e, msg) {
    stop(); console.warn(e);
    PB.toast(e && e.name === 'SecurityError' ? 'This photo comes from a website that does not allow editing it.' : msg, 6000);
  }
  function pixels(c) { return c.getContext('2d').getImageData(0, 0, c.width, c.height); }

  // Puts new pixels into the photo. k: new pixels per old pixel. rect: the new image's extent in the old image's pixels.
  function swap(img, cv, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      var el = new Image();
      el.onload = function () {
        var k = opts.k || 1, s = { cropX: img.cropX || 0, cropY: img.cropY || 0, width: img.width, height: img.height, scaleX: img.scaleX, scaleY: img.scaleY };
        var center = img.getCenterPoint();
        if (opts.rect) {
          var r = opts.rect, d = new fabric.Point(r.x + r.w / 2 - (s.cropX + s.width / 2), r.y + r.h / 2 - (s.cropY + s.height / 2));
          center = fabric.util.transformPoint(d, img.calcTransformMatrix());
        }
        img.setElement(el);
        if (opts.rect) img.set({ cropX: 0, cropY: 0, width: opts.rect.w, height: opts.rect.h, scaleX: s.scaleX, scaleY: s.scaleY });
        else img.set({ cropX: s.cropX * k, cropY: s.cropY * k, width: s.width * k, height: s.height * k, scaleX: s.scaleX / k, scaleY: s.scaleY / k });
        if (opts.clearMasks) { img.pbMask = null; img.pbSubject = null; img.pbArea = null; img.pbRegions = null; }
        img._pbOutF = img._pbOutP = null; img._pbColors = null; img._pbSil = null; img._pbLive = null;
        if (img.filters && img.filters.length) img.applyFilters();
        img.setPositionByOrigin(center, 'center', 'center'); img.setCoords();
        P.render(img); img.dirty = true; if (img.group) img.group.dirty = true;
        (img.canvas || canvas).requestRenderAll();
        if (!opts.noCommit) PB.commit();
        PB.emit('photo', img);
        resolve(img);
      };
      el.onerror = function () { reject(new Error('Could not load the edited photo')); };
      el.src = cv.toDataURL(opts.mime || mimeFor(img), 0.92);
    });
  }

  // Fills the masked part of the photo. mask: canvas over the whole photo, white = remove. Resolves to a full-size canvas.
  function healCanvas(img, mask, onProgress) {
    var src = img._originalElement, nat = P.natural(img), NW = nat[0], NH = nat[1];
    var md = pixels(mask).data, mw = mask.width, mh = mask.height, k = mw / NW;
    var x0 = mw, y0 = mh, x1 = -1, y1 = -1;
    for (var y = 0; y < mh; y++) for (var x = 0; x < mw; x++) if (md[(y * mw + x) * 4] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return Promise.resolve(null);
    var bx = x0 / k, by = y0 / k, bw = (x1 - x0 + 1) / k, bh = (y1 - y0 + 1) / k;
    var m = Math.max(40, 0.7 * Math.max(bw, bh));
    var wx = Math.max(0, Math.floor(bx - m)), wy = Math.max(0, Math.floor(by - m));
    var ww = Math.min(NW, Math.ceil(bx + bw + m)) - wx, wh = Math.min(NH, Math.ceil(by + bh + m)) - wy;
    var s = Math.min(1, 720 / Math.max(ww, wh)), dw = Math.max(8, Math.round(ww * s)), dh = Math.max(8, Math.round(wh * s));
    var work = mk(dw, dh), wc = work.getContext('2d');
    wc.drawImage(src, wx, wy, ww, wh, 0, 0, dw, dh);
    var px = wc.getImageData(0, 0, dw, dh).data;
    var hm = mk(dw, dh), hc = hm.getContext('2d');
    hc.drawImage(mask, wx * k, wy * k, ww * k, wh * k, 0, 0, dw, dh);
    var hd = hc.getImageData(0, 0, dw, dh).data, hole = new Uint8Array(dw * dh);
    // Grow the hole by a pixel so no edge of the object is left behind.
    for (var yy = 0; yy < dh; yy++) for (var xx = 0; xx < dw; xx++) {
      var on = 0;
      for (var oy = -1; oy <= 1 && !on; oy++) for (var ox = -1; ox <= 1 && !on; ox++) {
        var ax = xx + ox, ay = yy + oy; if (ax < 0 || ay < 0 || ax >= dw || ay >= dh) continue;
        if (hd[(ay * dw + ax) * 4] > 60) on = 1;
      }
      hole[yy * dw + xx] = on;
    }
    var holeCopy = hole.slice();
    return fill(new Uint8ClampedArray(px), dw, dh, hole, onProgress).then(function (out) {
      var res = mk(dw, dh); res.getContext('2d').putImageData(new ImageData(out, dw, dh), 0, 0);
      // Feathered alpha of the hole, so the fill blends into the photo.
      var a = mk(dw, dh), ac = a.getContext('2d'), ad = ac.createImageData(dw, dh);
      for (var i = 0; i < dw * dh; i++) { ad.data[i * 4 + 3] = holeCopy[i] ? 255 : 0; }
      ac.putImageData(ad, 0, 0);
      var layer = mk(ww, wh), lc = layer.getContext('2d');
      lc.imageSmoothingQuality = 'high';
      lc.drawImage(res, 0, 0, ww, wh);
      lc.globalCompositeOperation = 'destination-in';
      lc.filter = 'blur(' + Math.max(1, 1.2 / s).toFixed(1) + 'px)';
      lc.drawImage(a, 0, 0, ww, wh);
      var full = mk(NW, NH), fc = full.getContext('2d');
      fc.drawImage(src, 0, 0, NW, NH);
      fc.drawImage(layer, wx, wy);
      return full;
    });
  }

  /* ---------- Magic eraser ---------- */
  P.heal = function (img, mask) {
    if (!guard(img)) return Promise.resolve();
    start('Removing...');
    var job;
    try { job = healCanvas(img, mask, function (p) { PB.toast('Removing... ' + Math.round(p * 100) + '%', 120000); }); }
    catch (e) { failed(e, 'Could not remove that. Please try again.'); return Promise.resolve(); }
    return job.then(function (full) {
      if (!full) { stop(); PB.toast('Brush over what you want to remove first.'); return; }
      return swap(img, full).then(function () { stop(); PB.toast('Removed. Press Ctrl+Z to undo.', 3500); });
    }).catch(function (e) { failed(e, 'Could not remove that. Please try again.'); });
  };

  /* ---------- Expand ---------- */
  var RATIOS = [['all', 'All sides', 0], ['page', 'Fit the page', -1], ['1:1', 'Square', 1], ['4:5', 'Portrait 4:5', 4 / 5], ['9:16', 'Story 9:16', 9 / 16], ['16:9', 'Wide 16:9', 16 / 9], ['3:2', 'Landscape 3:2', 3 / 2]];
  var pick = 'all';
  P.expandView = function (root, img, h, back) {
    root.appendChild(h('p', { class: 'muted small', text: 'Make the photo bigger. Hidden parts of a cropped photo come back first; new edges are filled with matching texture from the photo.' }));
    var grid = h('div', { class: 'ratio-grid' });
    RATIOS.forEach(function (r) {
      var b = h('button', { class: 'ratio-btn' + (pick === r[0] ? ' on' : ''), text: r[1] });
      b.addEventListener('click', function () { pick = r[0]; Array.prototype.forEach.call(grid.children, function (c) { c.classList.toggle('on', c === b); }); });
      grid.appendChild(b);
    });
    root.appendChild(grid);
    var go = h('button', { class: 'btn primary full', text: 'Expand' });
    go.addEventListener('click', function () { P.expand(img, pick).then(function (ok) { if (ok) back(); }); });
    root.appendChild(go);
    root.appendChild(h('p', { class: 'muted small', text: 'Works best on backgrounds like sky, walls, water, grass or plain studio colors. Press Ctrl+Z to undo.' }));
  };
  P.expand = function (img, ratio) {
    if (!guard(img)) return Promise.resolve(false);
    if (img.group) { PB.toast('Photos inside a frame or grid cannot be expanded. Take the photo out of the frame first.', 4500); return Promise.resolve(false); }
    if (img.pbStraighten) { PB.toast('Set Straighten back to 0 in Crop before expanding.', 4500); return Promise.resolve(false); }
    var src = img._originalElement, nat = P.natural(img), NW = nat[0], NH = nat[1];
    var V = { x: img.cropX || 0, y: img.cropY || 0, w: img.width, h: img.height };
    var r = (RATIOS.filter(function (x) { return x[0] === ratio; })[0] || RATIOS[0])[2];
    if (r === -1) r = PB.W() / PB.H();
    var T = { w: V.w, h: V.h };
    if (!r) { T.w = V.w * 1.3; T.h = V.h * 1.3; }
    else if (r > V.w / V.h) T.w = V.h * r; else T.h = V.w / r;
    if (T.w - V.w < 2 && T.h - V.h < 2) { PB.toast('The photo already has that shape. Try All sides.'); return Promise.resolve(false); }
    var cap = Math.min(1, 4096 / Math.max(T.w, T.h));
    T.w = Math.round(T.w * cap); T.h = Math.round(T.h * cap);
    T.x = Math.round(V.x + V.w / 2 - T.w / 2); T.y = Math.round(V.y + V.h / 2 - T.h / 2);
    var inside = T.x >= 0 && T.y >= 0 && T.x + T.w <= NW && T.y + T.h <= NH;
    var masked = !!(img.pbMask || img.pbSubject || img.pbArea || img.pbRegions);
    var done = function () {
      stop();
      PB.toast(masked ? 'Expanded. Background removal and selective edits were reset because the photo changed shape.' : 'Expanded. Press Ctrl+Z to undo.', 4500);
      return true;
    };
    start('Expanding...');
    try {
      if (inside) {
        // Only cropped-out pixels are needed: no fill.
        var c0 = mk(T.w, T.h); c0.getContext('2d').drawImage(src, -T.x, -T.y, NW, NH);
        return swap(img, c0, { rect: T, clearMasks: true }).then(done).catch(function (e) { failed(e, 'Could not expand this photo.'); return false; });
      }
      var s = Math.min(1, 960 / Math.max(T.w, T.h)), dw = Math.round(T.w * s), dh = Math.round(T.h * s);
      var work = mk(dw, dh), wc = work.getContext('2d');
      wc.drawImage(src, -T.x * s, -T.y * s, NW * s, NH * s);
      var px = wc.getImageData(0, 0, dw, dh).data, hole = new Uint8Array(dw * dh);
      var kx0 = (-T.x) * s + 1, ky0 = (-T.y) * s + 1, kx1 = (NW - T.x) * s - 1, ky1 = (NH - T.y) * s - 1;
      for (var y = 0; y < dh; y++) for (var x = 0; x < dw; x++) hole[y * dw + x] = (x < kx0 || x >= kx1 || y < ky0 || y >= ky1) ? 1 : 0;
      return fill(new Uint8ClampedArray(px), dw, dh, hole, function (p) { PB.toast('Expanding... ' + Math.round(p * 100) + '%', 120000); }).then(function (out) {
        var res = mk(dw, dh); res.getContext('2d').putImageData(new ImageData(out, dw, dh), 0, 0);
        var full = mk(T.w, T.h), fc = full.getContext('2d');
        fc.imageSmoothingQuality = 'high';
        fc.drawImage(res, 0, 0, T.w, T.h);
        fc.drawImage(src, -T.x, -T.y, NW, NH);
        return swap(img, full, { rect: T, clearMasks: true, mime: 'image/jpeg' });
      }).then(done).catch(function (e) { failed(e, 'Could not expand this photo.'); return false; });
    } catch (e) { failed(e, 'Could not expand this photo.'); return Promise.resolve(false); }
  };

  /* ---------- Upscale (Swin2SR, 2x) ---------- */
  var UPSCALE = {
    key: 'https://pixboard.models/swin2sr-lightweight-x2-64-v1.onnx',
    sha256: 'c2abbfe0cc8e685b5e11964970f8ebe3d24072e904fd5545a30ac31ec1e110db', size: 8078888,
    sources: [['https://huggingface.co/Xenova/swin2SR-lightweight-x2-64/resolve/92a21aca5713f20faf9a87590cdfbdce2e34112c/onnx/model.onnx']]
  };
  var upP = null;
  // WebGPU when the browser has it (several times faster, same result), otherwise WASM.
  function upSession(onProgress, forceWasm) {
    if (upP && !forceWasm) return upP;
    upP = P.loadOrt().then(function (ort) {
      return P.modelBytes(UPSCALE, onProgress).then(function (buf) {
        var make = function (eps) { return ort.InferenceSession.create(buf.slice(0), { executionProviders: eps, graphOptimizationLevel: 'all', logSeverityLevel: 3 }); };
        var gpu = navigator.gpu && !forceWasm;
        var p = gpu ? make(['webgpu']).catch(function (e) { console.warn('WebGPU unavailable for the upscaler, using WASM', e); gpu = false; return make(['wasm']); }) : make(['wasm']);
        return p.then(function (s) { return { ort: ort, s: s, gpu: gpu }; });
      });
    });
    upP.catch(function () { upP = null; });
    return upP;
  }
  // A correct 2x result stays close to a plain 2x enlargement of its input (it only sharpens), so a tile
  // that differs a lot, or has values out of range, came from a GPU that ran the model wrongly.
  function badOutput(r, f, pw, ph) {
    var d = r.data, RW = r.dims[3], RH = r.dims[2], rp = RW * RH, plane = pw * ph, diff = 0, n = 0;
    for (var y = 0; y < RH; y += 3) for (var x = 0; x < RW; x += 3) {
      var o = y * RW + x, i = Math.min(ph - 1, y >> 1) * pw + Math.min(pw - 1, x >> 1);
      for (var c = 0; c < 3; c++) {
        var v = d[c * rp + o];
        if (!(v > -0.5 && v < 1.5)) return true;
        diff += Math.abs(v - f[c * plane + i]); n++;
      }
    }
    return n > 0 && diff / n > 0.12;
  }
  var TILE = 192, PAD = 8;
  P.upscale = function (img) {
    if (!guard(img)) return Promise.resolve();
    var src = img._originalElement, nat = P.natural(img), NW = nat[0], NH = nat[1];
    if (Math.max(NW, NH) > 2048) { PB.toast('This photo is already high resolution (' + NW + ' x ' + NH + ').', 4000); return Promise.resolve(); }
    if (NW * NH > 1600 * 1200) { PB.toast('This photo is too large to upscale in the browser. Crop it first, or use a smaller copy.', 5000); return Promise.resolve(); }
    var c = mk(NW, NH), cx = c.getContext('2d');
    var data;
    try { cx.drawImage(src, 0, 0, NW, NH); data = cx.getImageData(0, 0, NW, NH).data; }
    catch (e) { failed(e, 'Could not upscale this photo.'); return Promise.resolve(); }
    start(upP ? 'Upscaling...' : 'Getting the upscaler ready (8 MB, only the first time)...');
    var last = 0;
    return upSession(function (p) { if (Date.now() - last > 300) { last = Date.now(); PB.toast('Downloading the upscaler... ' + Math.round(p * 100) + '%', 120000); } }).then(function (m) {
      var OW = NW * 2, OH = NH * 2, out = mk(OW, OH), oc = out.getContext('2d'), od = oc.createImageData(OW, OH);
      var tiles = [];
      for (var ty = 0; ty < NH; ty += TILE) for (var tx = 0; tx < NW; tx += TILE) tiles.push([tx, ty]);
      var n = 0;
      return tiles.reduce(function (pr, t) {
        return pr.then(function () {
          var x0 = Math.max(0, t[0] - PAD), y0 = Math.max(0, t[1] - PAD);
          var x1 = Math.min(NW, t[0] + TILE + PAD), y1 = Math.min(NH, t[1] + TILE + PAD);
          var tw = x1 - x0, th = y1 - y0, pw = Math.ceil(tw / 8) * 8, ph = Math.ceil(th / 8) * 8;
          var f = new Float32Array(3 * pw * ph), plane = pw * ph;
          for (var y = 0; y < ph; y++) for (var x = 0; x < pw; x++) {
            var sx = x0 + Math.min(x, tw - 1), sy = y0 + Math.min(y, th - 1), i = (sy * NW + sx) * 4, o = y * pw + x;
            f[o] = data[i] / 255; f[plane + o] = data[i + 1] / 255; f[2 * plane + o] = data[i + 2] / 255;
          }
          var run = function () {
            var feeds = {}; feeds[m.s.inputNames[0]] = new m.ort.Tensor('float32', f, [1, 3, ph, pw]);
            return m.s.run(feeds).then(function (res) {
              var out = res[m.s.outputNames[0]];
              if (m.gpu && badOutput(out, f, pw, ph)) throw new Error('bad GPU output');
              return out;
            });
          };
          return run().catch(function (e) {
            if (!m.gpu) throw e;
            // The GPU failed on this machine: carry on with WASM.
            console.warn('Upscaler WebGPU run failed, switching to WASM', e);
            return upSession(function () {}, true).then(function (m2) { m = m2; return run(); });
          }).then(function (r) {
            var rd = r.data, RW = r.dims[3], RH = r.dims[2], rp = RW * RH;
            var cx0 = (t[0] - x0) * 2, cy0 = (t[1] - y0) * 2;
            var cw = Math.min(TILE, NW - t[0]) * 2, ch = Math.min(TILE, NH - t[1]) * 2;
            for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) {
              var si = (cy0 + yy) * RW + cx0 + xx, di = ((t[1] * 2 + yy) * OW + t[0] * 2 + xx) * 4;
              od.data[di] = rd[si] * 255; od.data[di + 1] = rd[rp + si] * 255; od.data[di + 2] = rd[2 * rp + si] * 255; od.data[di + 3] = 255;
            }
            if (r.dispose) r.dispose();
            n++;
            PB.toast('Upscaling... ' + Math.round(n / tiles.length * 100) + '%', 120000);
            return new Promise(function (ok) { setTimeout(ok, 0); });
          });
        });
      }, Promise.resolve()).then(function () {
        oc.putImageData(od, 0, 0);
        if (mimeFor(img) === 'image/png') {
          // Keep transparency: take the alpha from a smooth 2x copy of the photo.
          var a = mk(OW, OH), ac = a.getContext('2d'); ac.imageSmoothingQuality = 'high'; ac.drawImage(src, 0, 0, OW, OH);
          oc.globalCompositeOperation = 'destination-in'; oc.drawImage(a, 0, 0); oc.globalCompositeOperation = 'source-over';
        }
        return swap(img, out, { k: 2 });
      });
    }).then(function () {
      stop(); PB.toast('Upscaled to ' + NW * 2 + ' x ' + NH * 2 + ' pixels.', 3500);
    }).catch(function (e) {
      failed(e, navigator.onLine === false ? 'The upscaler needs an internet connection the first time.' : 'Could not upscale this photo. Please try again.');
    });
  };

  /* ---------- Grab text (Tesseract) ---------- */
  var TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
  var tessP = null;
  function tesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tessP) return tessP;
    tessP = new Promise(function (resolve, reject) {
      var s = document.createElement('script'); s.src = TESS; s.crossOrigin = 'anonymous';
      s.onload = function () { window.Tesseract ? resolve(window.Tesseract) : reject(new Error('Tesseract missing')); };
      s.onerror = function () { tessP = null; reject(new Error('Could not load the text reader')); };
      document.head.appendChild(s);
    });
    return tessP;
  }
  function median(a) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
  function hex2(v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }
  // The text color: pixels in the line that differ most from its background.
  function inkColor(d, W, b) {
    var rs = [], gs = [], bs = [], all = [];
    for (var y = b.y0; y < b.y1; y++) for (var x = b.x0; x < b.x1; x++) { var i = (y * W + x) * 4; rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); all.push(i); }
    var bg = [median(rs), median(gs), median(bs)], ds = all.map(function (i) { return Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]); });
    var cut = median(ds.slice().sort(function (x, y) { return y - x; }).slice(0, Math.max(1, ds.length >> 3)));
    var r = 0, g = 0, bb = 0, n = 0;
    ds.forEach(function (v, k) { if (v >= cut * 0.8 && v > 30) { var i = all[k]; r += d[i]; g += d[i + 1]; bb += d[i + 2]; n++; } });
    if (!n) return '#1d2230';
    return '#' + hex2(r / n) + hex2(g / n) + hex2(bb / n);
  }
  // Text on a busy background comes back as lines of noise with real words inside: keep the runs of
  // words the reader is sure about, each as its own line.
  function confidentRuns(l) {
    var words = l.words || [], runs = [], cur = [];
    function flush() {
      var t = cur.map(function (w) { return w.text; }).join(' ').trim();
      if (cur.length && (t.replace(/[^A-Za-z0-9]/g, '').length >= 2)) {
        runs.push({ text: t, confidence: Math.min.apply(null, cur.map(function (w) { return w.confidence; })),
          bbox: { x0: Math.min.apply(null, cur.map(function (w) { return w.bbox.x0; })), y0: Math.min.apply(null, cur.map(function (w) { return w.bbox.y0; })),
            x1: Math.max.apply(null, cur.map(function (w) { return w.bbox.x1; })), y1: Math.max.apply(null, cur.map(function (w) { return w.bbox.y1; })) } });
      }
      cur = [];
    }
    if (!words.length) return l.confidence >= 55 && /[A-Za-z0-9]/.test(l.text || '') ? [{ text: l.text.trim(), confidence: l.confidence, bbox: l.bbox }] : [];
    words.forEach(function (w) {
      var ok = /[A-Za-z0-9]/.test(w.text || '') && w.confidence >= (w.text.length > 2 ? 60 : 85);
      if (ok) cur.push(w); else flush();
    });
    flush();
    return runs;
  }
  P.grabText = function (img) {
    if (!guard(img)) return Promise.resolve();
    if (img.group) { PB.toast('Take the photo out of its frame or grid first.', 4000); return Promise.resolve(); }
    var src = img._originalElement, nat = P.natural(img), NW = nat[0], NH = nat[1];
    var s = Math.min(1, 2200 / Math.max(NW, NH)), cw = Math.round(NW * s), ch = Math.round(NH * s);
    var c = mk(cw, ch), cx = c.getContext('2d'), d;
    try { cx.drawImage(src, 0, 0, cw, ch); d = cx.getImageData(0, 0, cw, ch).data; }
    catch (e) { failed(e, 'Could not read this photo.'); return Promise.resolve(); }
    start(window.Tesseract ? 'Reading the text...' : 'Getting the text reader ready (the first time downloads about 5 MB)...');
    var worker = null;
    // The text reader works best on dark text, so it also reads an inverted copy for light text.
    var inv = mk(cw, ch), ic = inv.getContext('2d');
    ic.filter = 'invert(1)'; ic.drawImage(c, 0, 0);
    return tesseract().then(function (T) { return T.createWorker('eng'); }).then(function (w) {
      worker = w; PB.toast('Reading the text...', 120000);
      return w.recognize(c, {}, { blocks: true }).then(function (a) {
        // Sparse text mode: light text often sits on busy backgrounds the normal layout skips.
        return w.setParameters({ tessedit_pageseg_mode: '11' }).then(function () {
          return w.recognize(inv, {}, { blocks: true });
        }).then(function (b) { return [a, b]; });
      });
    }).then(function (both) {
      if (worker) worker.terminate();
      var paras = [], boxes = [];
      function overlaps(b) { return boxes.some(function (o) { return b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; }); }
      both.forEach(function (res) {
        (res.data.blocks || []).forEach(function (bl) { (bl.paragraphs || []).forEach(function (p) {
          var lines = [];
          (p.lines || []).forEach(function (l) { confidentRuns(l).forEach(function (r) { if (!overlaps(r.bbox)) lines.push(r); }); });
          // Lines of clearly different sizes become separate text boxes.
          var run = [];
          lines.forEach(function (l) {
            var hh = l.bbox.y1 - l.bbox.y0, prev = run[run.length - 1];
            if (prev && Math.abs(hh - (prev.bbox.y1 - prev.bbox.y0)) / hh > 0.2) { paras.push(run); run = []; }
            run.push(l);
          });
          if (run.length) paras.push(run);
          lines.forEach(function (l) { boxes.push(l.bbox); });
        }); });
      });
      // Only text in the visible part of a cropped photo.
      var vx0 = (img.cropX || 0) * s, vy0 = (img.cropY || 0) * s, vx1 = vx0 + img.width * s, vy1 = vy0 + img.height * s;
      paras = paras.map(function (ls) { return ls.filter(function (l) { var mx = (l.bbox.x0 + l.bbox.x1) / 2, my = (l.bbox.y0 + l.bbox.y1) / 2; return mx > vx0 && mx < vx1 && my > vy0 && my < vy1; }); })
        .filter(function (ls) { return ls.length; });
      if (!paras.length) { stop(); PB.toast('No text found in this photo.', 3500); return; }
      // Remove the text from the photo, then add it back as text boxes.
      var mask = mk(cw, ch), mc = mask.getContext('2d');
      mc.fillStyle = '#000'; mc.fillRect(0, 0, cw, ch); mc.fillStyle = '#fff';
      paras.forEach(function (ls) { ls.forEach(function (l) { var b = l.bbox, p = Math.max(2, (b.y1 - b.y0) * 0.18); mc.fillRect(b.x0 - p, b.y0 - p, b.x1 - b.x0 + 2 * p, b.y1 - b.y0 + 2 * p); }); });
      var M = img.calcTransformMatrix(), sc = Math.abs(img.scaleY), items = paras.map(function (ls) {
        var x0 = Math.min.apply(null, ls.map(function (l) { return l.bbox.x0; })), x1 = Math.max.apply(null, ls.map(function (l) { return l.bbox.x1; }));
        var y0 = Math.min.apply(null, ls.map(function (l) { return l.bbox.y0; })), y1 = Math.max.apply(null, ls.map(function (l) { return l.bbox.y1; }));
        var lh = median(ls.map(function (l) { return l.bbox.y1 - l.bbox.y0; }));
        var pitch = ls.length > 1 ? (y1 - y0) / ls.length : lh * 1.2;
        var mx = (x0 + x1) / 2 / s, my = (y0 + y1) / 2 / s;
        var at = fabric.util.transformPoint(new fabric.Point(mx - (img.cropX || 0) - img.width / 2, my - (img.cropY || 0) - img.height / 2), M);
        // How much of the font size a line's box covers depends on its letters: capitals and tall
        // letters reach about 0.73 of it, small letters 0.55, and letters below the line add 0.21.
        var all = ls.map(function (l) { return l.text; }).join('');
        var cover = (/[A-Z0-9bdfhklt]/.test(all) ? 0.73 : 0.55) + (/[gjpqy,;]/.test(all) ? 0.21 : 0);
        var size = lh / cover / s * sc;
        return {
          text: ls.map(function (l) { return l.text.replace(/\s+$/, ''); }).join('\n'), at: at, size: size,
          width: (x1 - x0) / s * Math.abs(img.scaleX) * 1.12 + size * 0.5, lineHeight: Math.max(1, Math.min(1.8, pitch / (lh / cover))),
          color: inkColor(d, cw, { x0: Math.max(0, Math.floor(x0)), y0: Math.max(0, Math.floor(ls[0].bbox.y0)), x1: Math.min(cw, Math.ceil(x1)), y1: Math.min(ch, Math.ceil(ls[0].bbox.y1)) })
        };
      });
      PB.toast('Removing the text from the photo...', 120000);
      return healCanvas(img, mask).then(function (full) { return full ? swap(img, full, { noCommit: true }) : null; }).then(function () {
        return PB.loadFont('Inter').catch(function () {});
      }).then(function () {
        var added = items.map(function (it) {
          var t = PB.makeText(it.text, { fontFamily: 'Inter', fontSize: it.size, fill: it.color, textAlign: 'left', width: it.width, lineHeight: it.lineHeight, angle: img.angle || 0, originX: 'center', originY: 'center', left: it.at.x, top: it.at.y });
          canvas.add(t); t.setCoords();
          return t;
        });
        canvas.discardActiveObject();
        if (added.length === 1) canvas.setActiveObject(added[0]);
        else canvas.setActiveObject(new fabric.ActiveSelection(added, { canvas: canvas }));
        canvas.requestRenderAll(); PB.commit();
        stop();
        PB.toast(added.length === 1 ? 'Text grabbed. Double-click it to edit.' : added.length + ' text boxes grabbed. Double-click one to edit it.', 4000);
      });
    }).catch(function (e) {
      if (worker) try { worker.terminate(); } catch (er) { /* ignore */ }
      failed(e, navigator.onLine === false ? 'The text reader needs an internet connection the first time.' : 'Could not read the text in this photo.');
    });
  };

  /* ---------- Watermark on downloads ---------- */
  var WM_KEY = 'pixboard.watermark.v1';
  function wmSettings() {
    var d = { on: false, text: '', style: 'tiled', opacity: 35 };
    try { return Object.assign(d, JSON.parse(localStorage.getItem(WM_KEY) || '{}')); } catch (e) { return d; }
  }
  PB.watermark = { active: null, settings: wmSettings };
  // Adds the watermark to a page's JSON while a download runs.
  PB.addWatermark = function (json) {
    var w = PB.watermark.active; if (!w || !w.text) return json;
    var W = PB.W(), H = PB.H(), a = Math.max(0.05, Math.min(1, w.opacity / 100));
    var base = { type: 'textbox', version: fabric.version, originX: 'center', originY: 'center', fontFamily: 'Inter', fontWeight: 'bold',
      fill: 'rgba(255,255,255,' + a + ')', stroke: 'rgba(0,0,0,' + (a * 0.45) + ')', strokeWidth: 0, textAlign: 'center', lineHeight: 1.1,
      shadow: { color: 'rgba(0,0,0,' + (a * 0.6) + ')', blur: 6, offsetX: 0, offsetY: 1 }, styles: {}, text: w.text, pbWatermark: true, selectable: false, evented: false };
    var out = [], m = Math.min(W, H);
    if (w.style === 'corner') {
      var fs = m * 0.035;
      out.push(Object.assign({}, base, { fontSize: fs, width: W * 0.6, textAlign: 'right', originX: 'right', originY: 'bottom', left: W - m * 0.03, top: H - m * 0.03 }));
    } else if (w.style === 'center') {
      out.push(Object.assign({}, base, { fontSize: m * 0.09, width: W * 0.9, left: W / 2, top: H / 2, angle: -20 }));
    } else {
      var f = m * 0.045, gx = Math.max(f * w.text.length * 0.75, m * 0.32), gy = f * 4.5, row = 0;
      for (var y = -gy; y < H + gy; y += gy, row++) for (var x = (row % 2 ? gx / 2 : 0) - gx; x < W + gx; x += gx) {
        out.push(Object.assign({}, base, { fontSize: f, width: gx * 1.2, left: x, top: y, angle: -25 }));
      }
    }
    json.objects = (json.objects || []).concat(out);
    return json;
  };
  // Download dialog controls.
  (function () {
    var $ = PB.$, on = $('#wmOn'); if (!on) return;
    var st = wmSettings(), text = $('#wmText'), style = $('#wmStyle'), op = $('#wmOpacity'), opv = $('#wmOpacityVal'), box = $('#wmOpts');
    function save() { try { localStorage.setItem(WM_KEY, JSON.stringify({ on: on.checked, text: text.value, style: style.value, opacity: +op.value })); } catch (e) { /* ignore */ } }
    function sync() { box.hidden = !on.checked; opv.textContent = op.value + '%'; }
    on.checked = !!st.on; text.value = st.text || ''; style.value = st.style; op.value = st.opacity;
    if (!text.value && PB.brand && PB.brand.name) text.value = PB.brand.name;
    [on, text, style, op].forEach(function (el) { el.addEventListener('input', function () { sync(); save(); }); el.addEventListener('change', function () { sync(); save(); }); });
    sync();
    PB.watermark.forExport = function (type) {
      if (type === 'json' || !on.checked) return null;
      var t = text.value.trim();
      if (!t) return null;
      return { text: t, style: style.value, opacity: +op.value };
    };
  })();
})();
