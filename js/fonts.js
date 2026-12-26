/* Pixboard font catalog. Fonts load on demand from Google Fonts. */
(function () {
  'use strict';
  // [family, category, weights]
  var LIST = [
    ['Inter', 'Sans serif', '400;600;700;800;900'],
    ['Poppins', 'Sans serif', '400;500;600;700;800;900'],
    ['Montserrat', 'Sans serif', '400;500;700;800;900'],
    ['Raleway', 'Sans serif', '400;700;900'],
    ['Roboto', 'Sans serif', '400;500;700;900'],
    ['Open Sans', 'Sans serif', '400;600;700;800'],
    ['Lato', 'Sans serif', '400;700;900'],
    ['Nunito', 'Sans serif', '400;700;800;900'],
    ['Work Sans', 'Sans serif', '400;600;700;800'],
    ['DM Sans', 'Sans serif', '400;500;700'],
    ['Manrope', 'Sans serif', '400;600;700;800'],
    ['Rubik', 'Sans serif', '400;500;700;900'],
    ['Outfit', 'Sans serif', '400;600;700;900'],
    ['Plus Jakarta Sans', 'Sans serif', '400;600;700;800'],
    ['Quicksand', 'Sans serif', '400;600;700'],
    ['Josefin Sans', 'Sans serif', '400;600;700'],
    ['Archivo', 'Sans serif', '400;600;700;900'],
    ['Barlow', 'Sans serif', '400;600;700;900'],
    ['Kanit', 'Sans serif', '400;600;700;900'],
    ['Space Grotesk', 'Sans serif', '400;500;700'],
    ['Sora', 'Sans serif', '400;600;700;800'],
    ['League Spartan', 'Sans serif', '400;600;700;900'],
    ['Lexend', 'Sans serif', '400;600;700;900'],
    ['Mulish', 'Sans serif', '400;700;900'],
    ['Figtree', 'Sans serif', '400;600;700;900'],
    ['Unbounded', 'Sans serif', '400;700;800;900'],
    ['Big Shoulders Display', 'Sans serif', '400;700;900'],
    ['Baloo 2', 'Sans serif', '400;600;800'],
    ['Syne', 'Sans serif', '400;800'],
    ['Teko', 'Sans serif', '400;700'],
    ['Comfortaa', 'Sans serif', '400;700'],
    ['Oswald', 'Display', '400;500;700'],
    ['Bebas Neue', 'Display', '400'],
    ['Anton', 'Display', '400'],
    ['Archivo Black', 'Display', '400'],
    ['Alfa Slab One', 'Display', '400'],
    ['Abril Fatface', 'Display', '400'],
    ['Righteous', 'Display', '400'],
    ['Bungee', 'Display', '400'],
    ['Russo One', 'Display', '400'],
    ['Black Ops One', 'Display', '400'],
    ['Bowlby One', 'Display', '400'],
    ['Fredoka', 'Display', '400;600;700'],
    ['Titan One', 'Display', '400'],
    ['Luckiest Guy', 'Display', '400'],
    ['Bangers', 'Display', '400'],
    ['Monoton', 'Display', '400'],
    ['Lilita One', 'Display', '400'],
    ['Bagel Fat One', 'Display', '400'],
    ['Shrikhand', 'Display', '400'],
    ['Chewy', 'Display', '400'],
    ['Coiny', 'Display', '400'],
    ['Knewave', 'Display', '400'],
    ['Bungee Shade', 'Display', '400'],
    ['Racing Sans One', 'Display', '400'],
    ['Orbitron', 'Display', '400;700;900'],
    ['Rye', 'Display', '400'],
    ['Creepster', 'Display', '400'],
    ['Rubik Mono One', 'Display', '400'],
    ['Sedgwick Ave Display', 'Display', '400'],
    ['Bungee Inline', 'Display', '400'],
    ['Limelight', 'Display', '400'],
    ['Poiret One', 'Display', '400'],
    ['Audiowide', 'Display', '400'],
    ['Londrina Solid', 'Display', '400;900'],
    ['Gluten', 'Display', '400;800'],
    ['Ultra', 'Display', '400'],
    ['Passion One', 'Display', '400;700'],
    ['Staatliches', 'Display', '400'],
    ['Fascinate', 'Display', '400'],
    ['Paytone One', 'Display', '400'],
    ['Rammetto One', 'Display', '400'],
    ['Playfair Display', 'Serif', '400;700;900'],
    ['Merriweather', 'Serif', '400;700;900'],
    ['Lora', 'Serif', '400;600;700'],
    ['Libre Baskerville', 'Serif', '400;700'],
    ['Cormorant Garamond', 'Serif', '400;600;700'],
    ['EB Garamond', 'Serif', '400;600;700'],
    ['DM Serif Display', 'Serif', '400'],
    ['Prata', 'Serif', '400'],
    ['Cinzel', 'Serif', '400;700;900'],
    ['Bodoni Moda', 'Serif', '400;700;900'],
    ['Crimson Text', 'Serif', '400;600;700'],
    ['Roboto Slab', 'Serif', '400;700;900'],
    ['Zilla Slab', 'Serif', '400;600;700'],
    ['Fraunces', 'Serif', '400;700;900'],
    ['Yeseva One', 'Serif', '400'],
    ['Lobster', 'Script', '400'],
    ['Pacifico', 'Script', '400'],
    ['Dancing Script', 'Script', '400;700'],
    ['Great Vibes', 'Script', '400'],
    ['Sacramento', 'Script', '400'],
    ['Satisfy', 'Script', '400'],
    ['Allura', 'Script', '400'],
    ['Parisienne', 'Script', '400'],
    ['Kaushan Script', 'Script', '400'],
    ['Yellowtail', 'Script', '400'],
    ['Playball', 'Script', '400'],
    ['Mr Dafoe', 'Script', '400'],
    ['Damion', 'Script', '400'],
    ['Caveat', 'Handwriting', '400;700'],
    ['Shadows Into Light', 'Handwriting', '400'],
    ['Indie Flower', 'Handwriting', '400'],
    ['Permanent Marker', 'Handwriting', '400'],
    ['Amatic SC', 'Handwriting', '400;700'],
    ['Patrick Hand', 'Handwriting', '400'],
    ['Gloria Hallelujah', 'Handwriting', '400'],
    ['Kalam', 'Handwriting', '400;700'],
    ['Rock Salt', 'Handwriting', '400'],
    ['Homemade Apple', 'Handwriting', '400'],
    ['Gochi Hand', 'Handwriting', '400'],
    ['Roboto Mono', 'Monospace', '400;700'],
    ['Space Mono', 'Monospace', '400;700'],
    ['JetBrains Mono', 'Monospace', '400;700'],
    ['Courier Prime', 'Monospace', '400;700'],
    ['Press Start 2P', 'Monospace', '400'],
    ['Pixelify Sans', 'Monospace', '400;700'],
    ['Silkscreen', 'Monospace', '400;700'],
    ['VT323', 'Monospace', '400'],
    ['Special Elite', 'Monospace', '400'],
    ['Arial', 'System', ''],
    ['Georgia', 'System', ''],
    ['Times New Roman', 'System', ''],
    ['Courier New', 'System', ''],
    ['Verdana', 'System', '']
  ];

  var loaded = {}, linkPromises = {};
  function injectCss(family, weights) {
    if (linkPromises[family]) return linkPromises[family];
    var p = new Promise(function (resolve) {
      function add(href, fallback) {
        var l = document.createElement('link');
        l.rel = 'stylesheet'; l.href = href;
        l.onload = function () { resolve(); };
        l.onerror = function () { l.remove(); if (fallback) add(fallback, null); else resolve(); };
        document.head.appendChild(l);
      }
      var fam = family.replace(/ /g, '+');
      var full = 'https://fonts.googleapis.com/css2?family=' + fam + (weights ? ':wght@' + weights : '') + '&display=swap';
      add(full, 'https://fonts.googleapis.com/css2?family=' + fam + '&display=swap');
    });
    linkPromises[family] = p;
    return p;
  }

  function info(family) { for (var i = 0; i < LIST.length; i++) if (LIST[i][0] === family) return LIST[i]; return null; }

  /* Load a font family (all catalog weights). Resolves when the browser has it or after a timeout. */
  function load(family) {
    if (!family) return Promise.resolve();
    if (loaded[family]) return loaded[family];
    var meta = info(family);
    if (meta && meta[1] === 'System') return (loaded[family] = Promise.resolve());
    var weights = meta ? meta[2] : '400;700';
    var p = injectCss(family, weights).then(function () {
      if (!document.fonts || !document.fonts.load) return;
      var ws = (weights || '400').split(';');
      var want = ['400'];
      if (ws.indexOf('700') > -1) want.push('700'); else if (ws.length > 1) want.push(ws[ws.length - 1]);
      return Promise.all(want.map(function (w) { return document.fonts.load(w + ' 40px "' + family + '"'); }));
    }).catch(function () {});
    loaded[family] = Promise.race([p, new Promise(function (r) { setTimeout(r, 6000); })]);
    return loaded[family];
  }

  /* Small preview stylesheet so font menus can show each family. Uses the text= subset to stay tiny. */
  var previewDone = false;
  function loadPreviews() {
    if (previewDone) return; previewDone = true;
    var fams = LIST.filter(function (f) { return f[1] !== 'System'; });
    for (var i = 0; i < fams.length; i += 20) {
      var chunk = fams.slice(i, i + 20).map(function (f) { return 'family=' + f[0].replace(/ /g, '+'); }).join('&');
      var names = fams.slice(i, i + 20).map(function (f) { return f[0]; }).join('');
      var chars = Array.from(new Set(names.split(''))).join('');
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?' + chunk + '&text=' + encodeURIComponent(chars) + '&display=swap';
      document.head.appendChild(l);
    }
  }

  // Font pairings: [heading family, heading weight, sample], [body family, body weight, sample]
  var PAIRS = [
    { name: 'Modern', a: ['Montserrat', '900', 'BOLD IDEAS'], b: ['Lora', 'normal', 'Thoughtful supporting copy'] },
    { name: 'Editorial', a: ['Playfair Display', 'bold', 'The Journal'], b: ['Inter', 'normal', 'Stories worth reading'] },
    { name: 'Loud', a: ['Bebas Neue', 'normal', 'GAME DAY'], b: ['Roboto', 'normal', 'Saturday 7 PM at the arena'] },
    { name: 'Friendly', a: ['Fredoka', '700', 'Hello there'], b: ['Nunito', 'normal', 'Warm and welcoming words'] },
    { name: 'Elegant', a: ['Great Vibes', 'normal', 'Sophia and Liam'], b: ['Cormorant Garamond', 'normal', 'request the pleasure of your company'] },
    { name: 'Tech', a: ['Space Grotesk', 'bold', 'Launch Week'], b: ['JetBrains Mono', 'normal', 'v2.0 ships on Monday'] },
    { name: 'Classic', a: ['Cinzel', 'bold', 'GRAND OPENING'], b: ['EB Garamond', 'normal', 'Join us for an evening of celebration'] },
    { name: 'Playful', a: ['Luckiest Guy', 'normal', 'PARTY TIME'], b: ['Quicksand', '600', 'Games, snacks and good vibes'] },
    { name: 'Handmade', a: ['Permanent Marker', 'normal', 'Fresh Market'], b: ['Patrick Hand', 'normal', 'Local produce every weekend'] },
    { name: 'Minimal', a: ['Outfit', '600', 'Less, but better'], b: ['DM Sans', 'normal', 'Simple design for everyday life'] },
    { name: 'Magazine', a: ['DM Serif Display', 'normal', 'Summer Issue'], b: ['Work Sans', 'normal', 'Travel, food and culture'] },
    { name: 'Retro', a: ['Righteous', 'normal', 'Groovy Nights'], b: ['Josefin Sans', 'normal', 'Disco classics all night long'] },
    { name: 'Corporate', a: ['Plus Jakarta Sans', '800', 'Quarterly Review'], b: ['Open Sans', 'normal', 'Results, highlights and next steps'] },
    { name: 'Bold slab', a: ['Alfa Slab One', 'normal', 'Burger Bar'], b: ['Barlow', 'normal', 'Smash burgers and shakes'] },
    { name: 'Calligraphy', a: ['Sacramento', 'normal', 'Thank you'], b: ['Raleway', 'normal', 'for being part of our story'] },
    { name: 'Comic', a: ['Bangers', 'normal', 'POW! SALE'], b: ['Kalam', 'normal', 'Today only, while stocks last'] }
  ];

  window.PB_FONTS = { list: LIST, load: load, info: info, loadPreviews: loadPreviews, pairs: PAIRS,
    names: LIST.map(function (f) { return f[0]; }) };
})();
