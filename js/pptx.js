/* Pixboard PowerPoint download (.pptx).
 *
 * Each page becomes a slide. Plain text boxes that sit on top of the page stay editable as PowerPoint
 * text; everything else (photos, shapes, curved or styled text, text under other elements) is drawn
 * into one picture behind them, so the slide looks like the page. Speaker notes go with each slide.
 *
 * PB.pptx.build(spec) turns a plain description into the files of the package, so it can be tested
 * without a browser. PB.exportPPTX(pages, setProgress) draws the pages and downloads the file.
 */
(function () {
  'use strict';
  var PB = window.PB || (window.PB = {});

  var EMU_PX = 9525, MAX_EMU = 51206400, MIN_EMU = 914400;
  function xml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; })
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, '');
  }
  var HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var NS_A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
  var NS_R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  var NS_P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  var REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';

  // Pixels to EMU, shrunk evenly when the page is bigger than PowerPoint allows (56 inches a side).
  function unitFor(w, h) {
    var k = EMU_PX, big = Math.max(w, h) * k, small = Math.min(w, h) * k;
    if (big > MAX_EMU) k *= MAX_EMU / big;
    if (Math.min(w, h) * k < MIN_EMU) k = Math.min(MAX_EMU / Math.max(w, h), MIN_EMU / Math.min(w, h));
    return k;
  }
  function hex6(c) {
    var m = String(c || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) { var v = m[1]; if (v.length === 3) v = v.replace(/./g, '$&$&'); return { hex: v.toUpperCase(), a: 1 }; }
    m = String(c || '').match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i);
    if (m) {
      var a = m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4];
      return { hex: [m[1], m[2], m[3]].map(function (n) { return ('0' + Math.max(0, Math.min(255, +n)).toString(16)).slice(-2); }).join('').toUpperCase(), a: a };
    }
    return { hex: '1D2230', a: 1 };
  }
  function fill(color, opacity) {
    var c = hex6(color), a = Math.max(0, Math.min(1, c.a * (opacity == null ? 1 : opacity)));
    return '<a:solidFill><a:srgbClr val="' + c.hex + '">' + (a < 1 ? '<a:alpha val="' + Math.round(a * 100000) + '"/>' : '') + '</a:srgbClr></a:solidFill>';
  }

  /* ---------- Parts that do not change ---------- */
  function theme() {
    var fonts = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
    var solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
    var line = '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>';
    return HEAD + '<a:theme ' + NS_A + ' name="Pixboard"><a:themeElements>' +
      '<a:clrScheme name="Pixboard"><a:dk1><a:srgbClr val="1D2230"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>' +
      '<a:dk2><a:srgbClr val="2A3040"/></a:dk2><a:lt2><a:srgbClr val="EEF1F5"/></a:lt2><a:accent1><a:srgbClr val="0F9D8A"/></a:accent1>' +
      '<a:accent2><a:srgbClr val="E86A1F"/></a:accent2><a:accent3><a:srgbClr val="7A4CE0"/></a:accent3><a:accent4><a:srgbClr val="E0355D"/></a:accent4>' +
      '<a:accent5><a:srgbClr val="2575FC"/></a:accent5><a:accent6><a:srgbClr val="B88400"/></a:accent6><a:hlink><a:srgbClr val="2575FC"/></a:hlink>' +
      '<a:folHlink><a:srgbClr val="7A4CE0"/></a:folHlink></a:clrScheme>' +
      '<a:fontScheme name="Pixboard"><a:majorFont>' + fonts + '</a:majorFont><a:minorFont>' + fonts + '</a:minorFont></a:fontScheme>' +
      '<a:fmtScheme name="Pixboard"><a:fillStyleLst>' + solid + solid + solid + '</a:fillStyleLst>' +
      '<a:lnStyleLst>' + line + line + line + '</a:lnStyleLst>' +
      '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>' +
      '<a:bgFillStyleLst>' + solid + solid + solid + '</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
  }
  var EMPTY_TREE = '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
    '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>';
  function master() {
    return HEAD + '<p:sldMaster ' + NS_A + ' ' + NS_R + ' ' + NS_P + '>' +
      EMPTY_TREE.replace('<p:cSld>', '<p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>') +
      '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>' +
      '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>';
  }
  function layout() {
    return HEAD + '<p:sldLayout ' + NS_A + ' ' + NS_R + ' ' + NS_P + ' type="blank" preserve="1">' +
      EMPTY_TREE.replace('<p:cSld>', '<p:cSld name="Blank">') + '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>';
  }
  function notesMaster() {
    return HEAD + '<p:notesMaster ' + NS_A + ' ' + NS_R + ' ' + NS_P + '>' + EMPTY_TREE +
      '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:notesMaster>';
  }
  function rels(list) {
    return HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      list.map(function (r, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + (/^http/.test(r[0]) ? r[0] : REL + r[0]) + '" Target="' + xml(r[1]) + '"' + (r[2] ? ' TargetMode="External"' : '') + '/>'; }).join('') +
      '</Relationships>';
  }

  /* ---------- A slide ---------- */
  // t: { x, y, w, h, angle (deg), text, font, size (px), color, opacity, bold, italic, underline, strike, align, lineHeight, charSpacing, link }
  function textShape(t, id, k, linkRid) {
    var off = 'x="' + Math.round(t.x * k) + '" y="' + Math.round(t.y * k) + '"', ext = 'cx="' + Math.max(1, Math.round(t.w * k)) + '" cy="' + Math.max(1, Math.round(t.h * k)) + '"';
    var rot = t.angle ? ' rot="' + Math.round((((t.angle % 360) + 360) % 360) * 60000) + '"' : '';
    var pt = t.size * k / 12700, sz = Math.max(100, Math.min(400000, Math.round(pt * 100)));
    var algn = { center: 'ctr', right: 'r', justify: 'just', 'justify-left': 'just', 'justify-center': 'just', 'justify-right': 'just' }[t.align] || 'l';
    var lnSpc = t.lineHeight ? '<a:lnSpc><a:spcPct val="' + Math.round(Math.max(0.5, Math.min(4, t.lineHeight / 1.16)) * 100000) + '"/></a:lnSpc>' : '';
    var spc = t.charSpacing ? ' spc="' + Math.round(t.charSpacing / 1000 * pt * 100) + '"' : '';
    var font = xml(t.font || 'Calibri');
    var rPr = '<a:rPr lang="en-US" sz="' + sz + '"' + (t.bold ? ' b="1"' : '') + (t.italic ? ' i="1"' : '') + (t.underline ? ' u="sng"' : '') +
      (t.strike ? ' strike="sngStrike"' : '') + spc + ' dirty="0">' + fill(t.color, t.opacity) +
      '<a:latin typeface="' + font + '"/><a:ea typeface="' + font + '"/><a:cs typeface="' + font + '"/>' +
      (linkRid ? '<a:hlinkClick r:id="' + linkRid + '"/>' : '') + '</a:rPr>';
    var paras = String(t.text || '').split('\n').map(function (line) {
      return '<a:p><a:pPr algn="' + algn + '">' + lnSpc + '</a:pPr>' + (line ? '<a:r>' + rPr + '<a:t>' + xml(line) + '</a:t></a:r>' : '') +
        '<a:endParaRPr lang="en-US" sz="' + sz + '" dirty="0"/></a:p>';
    }).join('');
    return '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Text ' + id + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>' +
      '<p:spPr><a:xfrm' + rot + '><a:off ' + off + '/><a:ext ' + ext + '/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>' +
      '<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>' + paras + '</p:txBody></p:sp>';
  }
  function slideXml(s, k, W, H) {
    var shapes = '', id = 2, relsOut = [['slideLayout', '../slideLayouts/slideLayout1.xml']];
    if (s.image) {
      relsOut.push(['image', '../media/' + s.imageName]);
      shapes += '<p:pic><p:nvPicPr><p:cNvPr id="' + (id++) + '" name="Page"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>' +
        '<p:blipFill><a:blip r:embed="rId' + relsOut.length + '"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>' +
        '<p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + Math.round(W * k) + '" cy="' + Math.round(H * k) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>';
    }
    (s.texts || []).forEach(function (t) {
      var rid = null;
      if (t.link && /^(https?:|mailto:)/i.test(t.link)) { relsOut.push(['hyperlink', t.link, true]); rid = 'rId' + relsOut.length; }
      shapes += textShape(t, id++, k, rid);
    });
    var hasNotes = !!(s.notes && String(s.notes).trim());
    if (hasNotes) relsOut.push(['notesSlide', '../notesSlides/notesSlide' + s.n + '.xml']);
    var body = HEAD + '<p:sld ' + NS_A + ' ' + NS_R + ' ' + NS_P + '>' +
      EMPTY_TREE.replace('</p:spTree>', shapes + '</p:spTree>') + '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
    return { xml: body, rels: rels(relsOut), notes: hasNotes };
  }
  function notesXml(text) {
    var paras = String(text).split('\n').map(function (l) { return '<a:p>' + (l ? '<a:r><a:rPr lang="en-US" dirty="0"/><a:t>' + xml(l) + '</a:t></a:r>' : '') + '</a:p>'; }).join('');
    return HEAD + '<p:notes ' + NS_A + ' ' + NS_R + ' ' + NS_P + '><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
      '<p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>' +
      '<p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>' + paras + '</p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>';
  }

  /* ---------- The package ---------- */
  // spec: { width, height, title, slides: [{ image: Uint8Array (PNG or JPEG), imageType: 'png'|'jpeg', texts: [...], notes }] }
  // Returns [{ name, data: Uint8Array }], ready for PB.zip.
  function build(spec) {
    var enc = new TextEncoder(), W = spec.width, H = spec.height, k = unitFor(W, H), files = [];
    function add(name, s) { files.push({ name: name, data: typeof s === 'string' ? enc.encode(s) : s }); }
    var slides = spec.slides.map(function (s, i) {
      s = Object.assign({ n: i + 1 }, s);
      if (s.image) s.imageName = 'image' + s.n + '.' + (s.imageType === 'jpeg' ? 'jpeg' : 'png');
      return s;
    });
    var anyNotes = slides.some(function (s) { return s.notes && String(s.notes).trim(); });
    var ct = '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
      '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>' +
      '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>' +
      '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>' +
      '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
      (anyNotes ? '<Override PartName="/ppt/theme/theme2.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
        '<Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/>' : '') +
      '<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>' +
      '<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>' +
      '<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      slides.map(function (s) {
        return '<Override PartName="/ppt/slides/slide' + s.n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>' +
          (s.notes && String(s.notes).trim() ? '<Override PartName="/ppt/notesSlides/notesSlide' + s.n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>' : '');
      }).join('') + '</Types>';
    add('[Content_Types].xml', HEAD + ct);
    add('_rels/.rels', rels([['officeDocument', 'ppt/presentation.xml'], ['http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml'], ['extended-properties', 'docProps/app.xml']]));
    var now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    add('docProps/core.xml', HEAD + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + xml(spec.title || 'Presentation') + '</dc:title><dc:creator>Pixboard</dc:creator>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>');
    add('docProps/app.xml', HEAD + '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Pixboard</Application><Slides>' + slides.length + '</Slides></Properties>');

    var presRels = [['slideMaster', 'slideMasters/slideMaster1.xml']];
    slides.forEach(function (s) { presRels.push(['slide', 'slides/slide' + s.n + '.xml']); });
    var nmRid = null;
    if (anyNotes) { presRels.push(['notesMaster', 'notesMasters/notesMaster1.xml']); nmRid = 'rId' + presRels.length; }
    presRels.push(['presProps', 'presProps.xml'], ['viewProps', 'viewProps.xml'], ['theme', 'theme/theme1.xml'], ['tableStyles', 'tableStyles.xml']);
    add('ppt/presentation.xml', HEAD + '<p:presentation ' + NS_A + ' ' + NS_R + ' ' + NS_P + ' saveSubsetFonts="1">' +
      '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>' +
      (nmRid ? '<p:notesMasterIdLst><p:notesMasterId r:id="' + nmRid + '"/></p:notesMasterIdLst>' : '') +
      '<p:sldIdLst>' + slides.map(function (s, i) { return '<p:sldId id="' + (256 + i) + '" r:id="rId' + (i + 2) + '"/>'; }).join('') + '</p:sldIdLst>' +
      '<p:sldSz cx="' + Math.round(W * k) + '" cy="' + Math.round(H * k) + '"/><p:notesSz cx="6858000" cy="9144000"/>' +
      '<p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle></p:presentation>');
    add('ppt/_rels/presentation.xml.rels', rels(presRels));
    add('ppt/presProps.xml', HEAD + '<p:presentationPr ' + NS_A + ' ' + NS_R + ' ' + NS_P + '/>');
    add('ppt/viewProps.xml', HEAD + '<p:viewPr ' + NS_A + ' ' + NS_R + ' ' + NS_P + '><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>');
    add('ppt/tableStyles.xml', HEAD + '<a:tblStyleLst ' + NS_A + ' def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>');
    add('ppt/theme/theme1.xml', theme());
    add('ppt/slideMasters/slideMaster1.xml', master());
    add('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ['theme', '../theme/theme1.xml']]));
    add('ppt/slideLayouts/slideLayout1.xml', layout());
    add('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['slideMaster', '../slideMasters/slideMaster1.xml']]));
    if (anyNotes) {
      add('ppt/theme/theme2.xml', theme());
      add('ppt/notesMasters/notesMaster1.xml', notesMaster());
      add('ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['theme', '../theme/theme2.xml']]));
    }
    slides.forEach(function (s) {
      var out = slideXml(s, k, W, H);
      add('ppt/slides/slide' + s.n + '.xml', out.xml);
      add('ppt/slides/_rels/slide' + s.n + '.xml.rels', out.rels);
      if (s.image) add('ppt/media/' + s.imageName, s.image);
      if (out.notes) {
        add('ppt/notesSlides/notesSlide' + s.n + '.xml', notesXml(s.notes));
        add('ppt/notesSlides/_rels/notesSlide' + s.n + '.xml.rels', rels([['notesMaster', '../notesMasters/notesMaster1.xml'], ['slide', '../slides/slide' + s.n + '.xml']]));
      }
    });
    return files;
  }
  PB.pptx = { build: build, unitFor: unitFor, hex6: hex6 };

  if (typeof document === 'undefined' || !PB.renderPage) return; // a test outside the browser stops here

  /* ---------- From the canvas ---------- */
  function isPlainText(o) {
    return o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text') && o.visible !== false &&
      !o.pbCurve && !(PB.warpOn && PB.warpOn(o)) && !o.pbEffect && !o.pbNote && !o.pbBubble && !o.pbList && !o.clipPath && typeof o.fill === 'string' && o.fill &&
      !o.shadow && !(o.stroke && o.strokeWidth) && !Math.abs(o.skewX || 0) && !Math.abs(o.skewY || 0) && !o.flipX && !o.flipY &&
      String(o.text || '').trim();
  }
  function overlaps(a, b) { return a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height; }
  function textInfo(o) {
    var c = o.getCenterPoint(), sx = Math.abs(o.scaleX || 1), sy = Math.abs(o.scaleY || 1);
    var w = (o.width || 0) * sx, h = (o.height || 0) * sy, wt = o.fontWeight;
    return { x: c.x - w / 2, y: c.y - h / 2, w: w, h: h, angle: o.angle || 0, text: o.text, font: o.fontFamily, size: (o.fontSize || 16) * sy,
      color: o.fill, opacity: o.opacity == null ? 1 : o.opacity, bold: wt === 'bold' || +wt >= 600, italic: o.fontStyle === 'italic',
      underline: !!o.underline, strike: !!o.linethrough, align: o.textAlign, lineHeight: o.lineHeight, charSpacing: o.charSpacing || 0, link: o.pbLink || '' };
  }
  function dataURLBytes(url) {
    var bin = atob(url.split(',')[1]), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Draws one page without its plain text on top, and returns the picture and those text boxes.
  function slideFor(i, editable) {
    var W = PB.W(), H = PB.H(), mult = Math.min(2, 3840 / Math.max(W, H));
    return PB.renderPage(i, 'canvas', { fn: function (sc) {
      var objs = sc.getObjects(), texts = [];
      if (editable) {
        var keep = objs.map(function (o) { return !isPlainText(o); });
        objs.forEach(function (o, idx) {
          if (keep[idx]) return;
          var box = o.getBoundingRect(true, true);
          for (var j = idx + 1; j < objs.length; j++) {
            if (!keep[j] || objs[j].visible === false) continue;
            if (overlaps(box, objs[j].getBoundingRect(true, true))) { keep[idx] = true; return; }
          }
        });
        objs.slice().forEach(function (o, idx) { if (!keep[idx]) { texts.push(textInfo(o)); sc.remove(o); } });
        sc.renderAll();
      }
      return { image: dataURLBytes(sc.toDataURL({ format: 'png', multiplier: mult })), imageType: 'png', texts: texts };
    } });
  }
  PB.exportPPTX = function (pages, setProgress, editable) {
    var slides = [];
    return PB.seq(pages, function (i, k) {
      return slideFor(i, editable !== false).then(function (s) {
        if (!s) throw new Error('could not draw page ' + (i + 1));
        s.notes = (PB.state.pageMeta[i] && PB.state.pageMeta[i].notes) || '';
        slides.push(s);
        if (setProgress) setProgress((k + 1) / pages.length);
      });
    }).then(function () {
      var files = build({ width: PB.W(), height: PB.H(), title: PB.state.name, slides: slides });
      var blob = PB.zip(files);
      PB.download(new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), PB.safeName() + '.pptx');
    });
  };
})();
