/* Pixboard styled text combinations: layered, colourful text sets for the Text panel.
   Every piece stays editable: words are text boxes with Pixboard's own text effects
   (outline, background label, 3D, neon, splice, echo, glow, glitch, hollow, shadow),
   and colour blocks are ordinary shapes. All fonts are free Google Fonts. */
(function () {
  'use strict';

  // Layer helpers. Positions are the layer's centre, in design units around (0, 0).
  // o: w weight, a angle, fx [effect, options], sh [colour, blur, dx, dy], cs letter spacing, lh line height, it italic.
  function t(text, font, size, fill, x, y, o) { return Object.assign({ t: text, f: font, s: size, c: fill, x: x, y: y }, o || {}); }
  function box(w, h, fill, x, y, o) { return Object.assign({ box: 1, bw: w, bh: h, c: fill, x: x, y: y }, o || {}); }
  function grad(d) { return { g: Array.prototype.slice.call(arguments, 1), d: d }; }
  function label(color, round, spread) { return ['background', { color: color, round: round != null ? round : 30, spread: spread != null ? spread : 55, transparency: 0 }]; }
  function line(color, thick) { return ['outline', { color: color, thickness: thick != null ? thick : 40 }]; }
  function deep(color, depth, dir) { return ['extrude', { color: color, depth: depth != null ? depth : 30, dir: dir != null ? dir : -45 }]; }
  var GOLD = grad('v', '#f6d365', '#c9962b', '#f9e29c');

  var C = [
    /* ---- Sale ---- */
    { name: 'Mega sale', tags: 'sale discount deal offer shop shopping promo', l: [
      t('MEGA', 'Anton', 120, '#ff3b30', 0, -70, { fx: deep('#7a0f0a', 26) }),
      t('SALE', 'Anton', 150, '#ffc300', 0, 60, { fx: deep('#9a5b00', 26) }),
      t('UP TO 70% OFF', 'Montserrat', 30, '#ffffff', 0, 175, { w: '800', a: -3, cs: 80, fx: label('#111111', 25) })] },
    { name: 'Sale stack', tags: 'sale repeat outline stack clearance shop', l: [
      t('SALE', 'Archivo Black', 100, '#7b2cff', 0, -105),
      t('SALE', 'Archivo Black', 100, '#7b2cff', 0, 0, { fx: ['hollow', { thickness: 55 }] }),
      t('SALE', 'Archivo Black', 100, '#7b2cff', 0, 105, { fx: ['hollow', { thickness: 55 }] })] },
    { name: 'Flash deal', tags: 'sale flash deal today offer limited', l: [
      t('FLASH', 'Bungee', 100, '#111111', 0, -55, { fx: ['splice', { color: '#ffd60a', offset: 30, thickness: 60 }] }),
      t('DEAL', 'Bungee', 100, '#111111', 0, 55, { fx: ['splice', { color: '#ffd60a', offset: 30, thickness: 60 }] }),
      t('today only!', 'Permanent Marker', 38, '#ff3b30', 120, 135, { a: -8 })] },
    { name: 'Price drop', tags: 'sale price drop discount offer', l: [
      t('PRICE', 'Bebas Neue', 130, '#0f172a', 0, -60),
      t('DROP', 'Bebas Neue', 130, '#ffffff', 0, 70, { a: -4, fx: label('#ff3b30', 12, 35) })] },
    { name: 'Weekend deals', tags: 'sale weekend deals shop offer', l: [
      t('weekend', 'Pacifico', 64, '#ff5a1f', -40, -70, { a: -7 }),
      t('DEALS', 'Anton', 150, '#1d1d1d', 0, 40, { fx: ['echo', { color: '#ff5a1f', offset: 34 }] })] },
    { name: 'Last chance', tags: 'sale last chance clearance limited gradient', l: [
      t('LAST', 'Montserrat', 34, '#ffffff', -120, -80, { w: '800', a: -8, cs: 120, fx: label('#2b0a3d', 100) }),
      t('CHANCE', 'Lilita One', 130, grad('h', '#ff512f', '#dd2476'), 0, 20, { fx: line('#2b0a3d', 28) })] },
    { name: 'New arrivals', tags: 'shop new arrivals fashion store launch', l: [
      box(420, 150, '#ffd1dc', 20, 10, { a: -3, r: 8 }),
      t('NEW', 'Archivo Black', 90, '#111111', -60, -40),
      t('arrivals', 'Yellowtail', 90, '#e5383b', 40, 50, { a: -6 })] },
    { name: 'Buy one get one', tags: 'sale bogo offer free deal shop', l: [
      t('BUY 1', 'Bagel Fat One', 100, '#ffffff', 0, -60, { fx: line('#06d6a0', 55), sh: ['#073b4c', 0, 6, 8] }),
      t('GET 1 FREE', 'Bagel Fat One', 70, '#073b4c', 0, 50, { a: -3, fx: label('#ffd166', 40) })] },

    /* ---- Party ---- */
    { name: 'Dance night', tags: 'party dance night club fun sticker', l: [
      t("let's", 'Pacifico', 70, '#ff2e93', -95, -75, { a: -10, fx: line('#ffffff', 70), sh: ['#ffb3d1', 0, 5, 7] }),
      t('DANCE', 'Lilita One', 140, '#ffd60a', 0, 35, { a: -5, fx: line('#ff2e93', 45), sh: ['#2b0a3d', 0, 6, 9] })] },
    { name: 'Birthday bash', tags: 'party birthday bash celebrate fun kids', l: [
      t('Birthday', 'Shrikhand', 90, '#ff6b6b', 0, -55, { a: -4, fx: deep('#8b1e3f', 22) }),
      t('BASH', 'Bungee', 120, '#4dabf7', 0, 65, { a: -4, fx: deep('#1c3d78', 24) })] },
    { name: 'Party neon', tags: 'party neon night club glow dark', l: [
      box(560, 330, '#160d2e', 0, 0, { r: 28 }),
      t('PARTY', 'Monoton', 100, '#ff2ecf', 0, -35, { fx: ['neon', { intensity: 70 }] }),
      t('all night', 'Mr Dafoe', 70, '#00e5ff', 60, 80, { a: -8, fx: ['neon', { intensity: 60 }] })] },
    { name: 'Pool party', tags: 'party pool summer swim splash', l: [
      t('POOL', 'Bagel Fat One', 130, grad('v', '#48cae4', '#0072ff'), 0, -40, { fx: line('#ffffff', 45), sh: ['#003a70', 0, 6, 9] }),
      t('party', 'Pacifico', 76, '#ff8a00', 70, 75, { a: -10, fx: line('#ffffff', 60), sh: ['#003a70', 0, 4, 6] })] },
    { name: 'Karaoke', tags: 'party karaoke music sing night', l: [
      t('KARAOKE', 'Bungee', 80, '#ffffff', 0, -30, { a: -3, fx: label('#7b2cff', 20, 45) }),
      t('night', 'Yellowtail', 90, '#ff2e93', 90, 70, { a: -8 })] },
    { name: 'Glow up', tags: 'party glow neon beauty dark', l: [
      box(520, 320, '#111827', 0, 0, { r: 160 }),
      t('GLOW UP', 'Righteous', 100, '#ffd6f5', 0, 0, { fx: ['glow', { color: '#ff2ecf', size: 45, transparency: 0 }] })] },
    { name: 'Best day ever', tags: 'party fun cute labels best day celebrate', l: [
      t('BEST', 'Fredoka', 80, '#111111', -90, -85, { w: '700', a: -7, fx: label('#ffbe0b', 30, 40) }),
      t('DAY', 'Fredoka', 80, '#ffffff', 70, 0, { w: '700', a: 5, fx: label('#3a86ff', 30, 40) }),
      t('EVER!', 'Fredoka', 80, '#ffffff', -30, 90, { w: '700', a: -4, fx: label('#ff006e', 30, 40) })] },

    /* ---- Events ---- */
    { name: 'Save the date', tags: 'event wedding save the date invitation', l: [
      t('save the', 'Sacramento', 74, '#b5838d', 0, -70),
      t('DATE', 'Playfair Display', 120, '#6d3b47', 0, 15, { w: '900', cs: 200 }),
      t('06 . 14 . 2027', 'Montserrat', 24, '#6d3b47', 0, 100, { w: '600', cs: 400 })] },
    { name: 'Grand opening gold', tags: 'event grand opening gold launch store', l: [
      t('GRAND', 'Cinzel', 100, GOLD, 0, -55, { w: '900', sh: ['#5c3d00', 0, 3, 4] }),
      t('OPENING', 'Cinzel', 46, '#222222', 0, 30, { w: '700', cs: 400 }),
      t('THIS SATURDAY', 'Montserrat', 22, '#ffffff', 0, 100, { w: '800', cs: 200, fx: label('#c1121f', 100) })] },
    { name: 'Live music', tags: 'event live music concert gig band', l: [
      t('LIVE', 'Anton', 130, '#ff3b30', -10, -60, { a: -4 }),
      t('MUSIC', 'Anton', 130, '#111111', 0, 60, { a: -4, fx: ['hollow', { thickness: 50 }] }),
      t('Friday 9 PM', 'Permanent Marker', 34, '#111111', 120, 160, { a: 4, fx: label('#ffd60a', 0, 35) })] },
    { name: 'Free workshop', tags: 'event workshop class free register learn', l: [
      t('FREE', 'Montserrat', 30, '#ffffff', -150, -75, { w: '800', a: -8, fx: label('#00a86b', 30, 45) }),
      t('Workshop', 'DM Serif Display', 100, '#111111', 0, 0, { fx: label('#ffffff', 25, 40), sh: ['rgba(0,0,0,0.12)', 18, 0, 6] }),
      t('REGISTER NOW', 'Montserrat', 24, '#111111', 130, 80, { w: '800', a: 5, fx: label('#ffc2d1', 30, 45) })] },
    { name: 'Webinar', tags: 'event webinar online live talk business', l: [
      t('Join our', 'Caveat', 56, '#5c5cff', -100, -70, { w: '700', a: -6 }),
      t('WEBINAR', 'Unbounded', 80, '#111111', 0, 10, { w: '900' }),
      t('LIVE  7 PM', 'Montserrat', 24, '#ffffff', 0, 90, { w: '800', cs: 200, fx: label('#ff3b30', 100) })] },
    { name: 'Summer fest', tags: 'event festival summer music outdoor', l: [
      t('SUMMER', 'Bagel Fat One', 110, '#ff7a00', 0, -40, { fx: line('#ffffff', 40), sh: ['#9d0208', 0, 6, 8] }),
      t('FEST 2027', 'Bebas Neue', 62, '#2b2d42', 0, 65, { cs: 300 })] },

    /* ---- Food ---- */
    { name: 'Taco night', tags: 'food taco mexican restaurant night menu', l: [
      t('Taco', 'Shrikhand', 120, '#ff6b00', 0, -35, { a: -5, fx: deep('#a33a00', 24) }),
      t('TUESDAY', 'Bebas Neue', 60, '#ffffff', 0, 75, { cs: 200, fx: label('#2a9d8f', 20, 50) })] },
    { name: 'Fresh bakes', tags: 'food bakery bread cake bakes cafe', l: [
      t('Fresh', 'Pacifico', 80, '#8a4b2a', -60, -60, { a: -6 }),
      t('BAKES', 'Alfa Slab One', 120, '#f4a261', 0, 40, { fx: line('#5a2e17', 30) })] },
    { name: 'Hot pizza', tags: 'food pizza hot restaurant delivery', l: [
      t('HOT', 'Bangers', 150, '#ffd60a', 0, -40, { a: -6, fx: line('#c1121f', 55), sh: ['#6a040f', 0, 6, 8] }),
      t('pizza', 'Kaushan Script', 80, '#c1121f', 40, 75, { a: -6 })] },
    { name: 'Coffee break', tags: 'food coffee cafe break drink', l: [
      t('coffee', 'Yellowtail', 100, '#6f4e37', 0, -50, { a: -4 }),
      t('BREAK', 'Archivo Black', 80, '#ffffff', 0, 50, { cs: 200, fx: label('#6f4e37', 25, 45) })] },
    { name: 'Smoothie bar', tags: 'food smoothie juice drink healthy bar', l: [
      t('SMOOTHIE', 'Lilita One', 100, grad('h', '#ff6fb5', '#ffb86b'), 0, -25, { fx: line('#ffffff', 45), sh: ['#c2185b', 0, 5, 7] }),
      t('bar', 'Caveat', 70, '#2a9d8f', 120, 60, { w: '700', a: -8 })] },
    { name: "Chef's menu", tags: 'food menu chef restaurant elegant dinner', l: [
      t("Chef's", 'Great Vibes', 80, '#c9a227', -60, -60, { a: -6 }),
      t('MENU', 'Cinzel', 120, '#1b1b1b', 0, 30, { w: '900', cs: 300 })] },
    { name: 'Boba time', tags: 'food bubble tea boba drink cute', l: [
      t('boba', 'Coiny', 130, '#8d6e63', 0, -30, { fx: line('#ffffff', 50), sh: ['#4e342e', 0, 5, 7] }),
      t('time!', 'Pacifico', 64, '#ff70a6', 90, 70, { a: -8, fx: line('#ffffff', 60) })] },
    { name: 'Burger joint', tags: 'food burger grill diner fast food', l: [
      t('SMASH', 'Racing Sans One', 110, '#ffbe0b', 0, -45, { fx: deep('#9b2226', 30) }),
      t('BURGERS', 'Bebas Neue', 70, '#9b2226', 0, 60, { cs: 250 })] },

    /* ---- Business ---- */
    { name: 'Grow your brand', tags: 'business brand marketing growth plan', l: [
      t('GROW', 'Unbounded', 110, '#0b6e4f', 0, -55, { w: '900' }),
      t('your brand', 'Playfair Display', 62, '#0b6e4f', 0, 30, { it: 1 }),
      t('2027 PLAN', 'Montserrat', 24, '#0b6e4f', 0, 100, { w: '800', cs: 250, fx: label('#c7f9cc', 100) })] },
    { name: "We're hiring", tags: 'business hiring job career team recruit', l: [
      t("WE'RE", 'Montserrat', 40, '#ffffff', -110, -80, { w: '800', a: -5, fx: label('#3a86ff', 25, 45) }),
      t('HIRING', 'Anton', 150, '#111111', 0, 15),
      t('join the team', 'Caveat', 48, '#3a86ff', 90, 110, { w: '700', a: -5 })] },
    { name: 'Big news', tags: 'business news announcement update', l: [
      t('BIG', 'Archivo Black', 110, '#111111', -40, -55, { a: -3, fx: label('#ffd60a', 0, 35) }),
      t('NEWS', 'Archivo Black', 110, '#ffffff', 30, 65, { a: 2, fx: label('#111111', 0, 35) })] },
    { name: 'Case study', tags: 'business case study report outline', l: [
      t('CASE', 'Space Grotesk', 110, '#111111', 0, -55, { w: '700' }),
      t('STUDY', 'Space Grotesk', 110, '#111111', 0, 55, { w: '700', fx: ['hollow', { thickness: 45 }] }),
      t('01', 'Space Grotesk', 34, '#ffffff', 185, -95, { w: '700', fx: label('#ff5a1f', 100, 60) })] },
    { name: 'Launch day', tags: 'business launch product startup tech gradient', l: [
      t('LAUNCH', 'Sora', 100, grad('h', '#7b2cff', '#00c2ff'), 0, -45, { w: '800' }),
      t('DAY', 'Sora', 100, '#111111', -60, 50, { w: '800' }),
      t('is here', 'Caveat', 52, '#7b2cff', 110, 60, { w: '700', a: -8 })] },
    { name: 'Money tips', tags: 'business money finance tips savings', l: [
      t('MONEY', 'Bebas Neue', 160, '#0f3d2e', -20, 0),
      t('TIPS', 'Montserrat', 40, '#ffffff', 150, 30, { w: '800', cs: 250, fx: label('#2ec4b6', 0, 45) })] },
    { name: 'Ideas that stick', tags: 'business ideas marketing content creative', l: [
      t('Ideas that', 'Kaushan Script', 52, '#6c757d', 0, -60),
      t('STICK', 'Archivo Black', 130, '#0b6e4f', 0, 25, { sh: ['#95d5b2', 0, 8, 8] })] },
    { name: 'Ask me anything', tags: 'business q&a question ask social live', l: [
      t('ASK ME', 'Lilita One', 90, '#ffffff', 0, -50, { a: -3, fx: label('#ff006e', 35, 45) }),
      t('ANYTHING', 'Lilita One', 90, '#ff006e', 0, 55, { a: -3, fx: line('#ffffff', 40), sh: ['#3d0019', 0, 4, 6] })] },

    /* ---- Travel ---- */
    { name: 'Wanderlust', tags: 'travel wanderlust adventure trip explore', l: [
      t('wander', 'Pacifico', 90, '#0096c7', 0, -60, { a: -5 }),
      t('LUST', 'Anton', 120, '#ff7b00', 0, 50, { cs: 300 })] },
    { name: 'Beach vibes', tags: 'travel beach summer holiday vacation sea', l: [
      t('BEACH', 'Bagel Fat One', 110, '#ffd166', 0, -35, { fx: line('#0077b6', 50), sh: ['#023e8a', 0, 6, 8] }),
      t('vibes', 'Pacifico', 70, '#ef476f', 80, 70, { a: -8, fx: line('#ffffff', 60) })] },
    { name: 'Explore more', tags: 'travel explore adventure outdoor hiking', l: [
      box(520, 260, '#264653', 0, 0, { r: 12 }),
      t('EXPLORE', 'Bebas Neue', 120, '#ffffff', 0, -15, { cs: 150 }),
      t('more', 'Caveat', 70, '#e9c46a', 110, 70, { w: '700', a: -8 })] },
    { name: 'Next stop', tags: 'travel city trip next stop destination', l: [
      t('next stop', 'Caveat', 56, '#e76f51', -90, -70, { w: '700', a: -6 }),
      t('LISBON', 'Unbounded', 96, '#264653', 0, 10, { w: '900' }),
      t('7 DAYS', 'Montserrat', 26, '#ffffff', 120, 90, { w: '800', cs: 200, a: 4, fx: label('#e76f51', 100) })] },
    { name: 'Road trip ready', tags: 'travel road trip car weekend getaway', l: [
      t('ROAD TRIP', 'Racing Sans One', 90, '#ffffff', 0, -20, { a: -4, fx: label('#00a86b', 35, 45) }),
      t('ready?', 'Permanent Marker', 50, '#111111', 110, 75, { a: -6 })] },

    /* ---- Retro ---- */
    { name: 'Retro 3D', tags: 'retro 3d vintage vibes 70s', l: [
      t('RETRO', 'Righteous', 120, '#ff6b35', 0, -35, { fx: deep('#2b2d42', 34) }),
      t('VIBES', 'Righteous', 60, '#2b2d42', 0, 70, { cs: 400 })] },
    { name: 'Disco fever', tags: 'retro disco 70s party music dark neon', l: [
      box(560, 320, '#1a0b2e', 0, 0, { r: 28 }),
      t('DISCO', 'Monoton', 110, '#ff4ecd', 0, -30, { fx: ['neon', { intensity: 60 }] }),
      t('fever', 'Mr Dafoe', 80, '#ffbe0b', 90, 80, { a: -10 })] },
    { name: 'Totally rad', tags: 'retro 80s rad dark gaming', l: [
      box(560, 340, '#0d0221', 0, 0, { r: 28 }),
      t('TOTALLY', 'Bungee', 50, '#00e5ff', 0, -85, { cs: 300 }),
      t('RAD', 'Bungee Shade', 150, '#ff2ecf', 0, 30)] },
    { name: 'Open late diner', tags: 'retro diner open late food sign', l: [
      t('Open', 'Lobster', 90, '#e63946', -40, -55, { a: -6, fx: line('#ffffff', 50), sh: ['#1d3557', 0, 5, 7] }),
      t('24/7', 'Bungee', 120, '#1d3557', 0, 55, { fx: ['splice', { color: '#a8dadc', offset: 25, thickness: 45 }] })] },
    { name: 'Old town', tags: 'retro vintage western est classic badge', l: [
      t('EST. 1987', 'Montserrat', 22, '#ffffff', 0, -95, { w: '800', cs: 300, fx: label('#9d0208', 100) }),
      t('Old Town', 'Rye', 90, '#370617', 0, -10),
      t('supply co.', 'Playfair Display', 40, '#9d0208', 0, 75, { it: 1 })] },
    { name: 'Groovy', tags: 'retro groovy 70s hippie gradient', l: [
      t('groovy', 'Shrikhand', 120, grad('v', '#ffbe0b', '#ff5400', '#9d4edd'), 0, -20, { a: -5, fx: line('#2b2d42', 30) }),
      t('baby', 'Pacifico', 56, '#2b2d42', 120, 75, { a: -8 })] },
    { name: 'Night drive', tags: 'retro synthwave 80s night drive dark gradient', l: [
      box(560, 320, '#140028', 0, 0, { r: 28 }),
      t('NIGHT', 'Orbitron', 100, grad('v', '#ffbe0b', '#ff2ecf'), 0, -35, { w: '900' }),
      t('DRIVE', 'Orbitron', 62, '#00e5ff', 0, 60, { w: '700', cs: 400, fx: ['hollow', { thickness: 50 }] })] },

    /* ---- Cute ---- */
    { name: 'Hello sunshine', tags: 'cute hello sunshine happy summer sticker', l: [
      t('hello', 'Pacifico', 80, '#ff8fab', -80, -60, { a: -8, fx: line('#ffffff', 70), sh: ['#ffc2d1', 0, 5, 7] }),
      t('SUNSHINE', 'Fredoka', 90, '#ffbe0b', 0, 40, { w: '700', fx: line('#ffffff', 50), sh: ['#ff9f1c', 0, 5, 7] })] },
    { name: 'Sweet treats', tags: 'cute sweet treats candy dessert bakery', l: [
      t('sweet', 'Chewy', 100, '#ff70a6', -40, -50, { a: -5, fx: line('#ffffff', 50), sh: ['#c9184a', 0, 4, 6] }),
      t('treats', 'Chewy', 100, '#70d6ff', 40, 50, { a: 4, fx: line('#ffffff', 50), sh: ['#0077b6', 0, 4, 6] })] },
    { name: 'Good vibes only', tags: 'cute good vibes positive quote', l: [
      t('good vibes', 'Baloo 2', 90, '#ff5d8f', 0, -30, { w: '800' }),
      t('ONLY', 'Fredoka', 44, '#ffffff', 0, 55, { w: '700', cs: 300, fx: label('#8338ec', 100, 60) })] },
    { name: 'Yay', tags: 'cute yay happy celebrate sticker fun', l: [
      t('yay!', 'Knewave', 150, '#ffd60a', 0, 0, { a: -8, fx: line('#ff006e', 50), sh: ['#3d0019', 0, 6, 8] })] },
    { name: 'So soft', tags: 'cute soft pastel pink shadow', l: [
      t('SO SOFT', 'Baloo 2', 110, '#ffffff', 0, 0, { w: '800', fx: ['shadow', { color: '#ff8fab', offset: 25, dir: -45, blur: 0, transparency: 0 }] })] },
    { name: 'Little one', tags: 'cute baby shower kids little one', l: [
      t('little', 'Playball', 80, '#6c9bd2', -40, -50, { a: -6 }),
      t('ONE', 'Fredoka', 110, '#ffd1dc', 20, 45, { w: '700', fx: line('#6c9bd2', 40) })] },

    /* ---- Elegant ---- */
    { name: 'With love', tags: 'elegant love wedding script romance', l: [
      t('with love', 'Great Vibes', 110, '#7d5a50', 0, -25),
      t('ALWAYS', 'Cormorant Garamond', 34, '#7d5a50', 0, 60, { w: '600', cs: 700 })] },
    { name: 'Wedding names', tags: 'elegant wedding names invitation married', l: [
      t('Anna & Noah', 'Great Vibes', 100, '#8a6d3b', 0, -20),
      t('ARE GETTING MARRIED', 'Cormorant Garamond', 28, '#333333', 0, 60, { w: '600', cs: 400 })] },
    { name: 'Luxe', tags: 'elegant luxe luxury gold fashion collection', l: [
      t('LUXE', 'Bodoni Moda', 150, GOLD, 0, -20, { w: '900', sh: ['rgba(92,61,0,0.35)', 6, 2, 4] }),
      t('collection', 'Parisienne', 62, '#222222', 70, 60, { a: -5 })] },
    { name: 'Flower market', tags: 'elegant flower market spring bloom garden', l: [
      t('Bloom', 'Playball', 120, '#6a994e', 0, -25),
      t('FLOWER MARKET', 'Cinzel', 28, '#386641', 0, 60, { w: '700', cs: 400 })] },
    { name: 'Annual gala', tags: 'elegant gala event night black tie', l: [
      t('Annual', 'Parisienne', 64, '#c9a227', -90, -70, { a: -6 }),
      t('GALA', 'Bodoni Moda', 140, '#111111', 0, 10, { w: '900', cs: 200 }),
      t('NIGHT', 'Montserrat', 24, '#ffffff', 0, 100, { w: '600', cs: 600, fx: label('#111111', 0, 60) })] },
    { name: 'Thank you so much', tags: 'elegant thank you thanks card', l: [
      t('Thank you', 'Allura', 120, '#b5838d', 0, -20),
      t('SO MUCH', 'Montserrat', 24, '#6d6875', 0, 60, { w: '600', cs: 600 })] },

    /* ---- Gaming ---- */
    { name: 'Press start', tags: 'gaming game pixel arcade press start retro dark', l: [
      box(560, 300, '#0b0b1f', 0, 0, { r: 20 }),
      t('PRESS', 'Press Start 2P', 44, '#00e5ff', 0, -55),
      t('START', 'Press Start 2P', 70, '#ffd60a', 0, 30, { fx: deep('#ff006e', 22) })] },
    { name: 'Game over', tags: 'gaming game over pixel glitch arcade dark', l: [
      box(560, 300, '#111111', 0, 0, { r: 20 }),
      t('GAME', 'Silkscreen', 100, '#ff2e2e', 0, -50, { w: '700', fx: ['glitch', { offset: 18 }] }),
      t('OVER', 'Silkscreen', 100, '#ffffff', 0, 55, { w: '700', fx: ['glitch', { offset: 18 }] })] },
    { name: 'Level up', tags: 'gaming level up pixel neon dark', l: [
      box(560, 320, '#0d1b2a', 0, 0, { r: 20 }),
      t('LEVEL', 'Pixelify Sans', 90, '#39ff14', 0, -55, { w: '700', fx: ['neon', { intensity: 55 }] }),
      t('UP!', 'Pixelify Sans', 120, '#ffd60a', 0, 55, { w: '700', fx: deep('#ff6b00', 26) })] },
    { name: 'Live now', tags: 'gaming stream live now streaming video', l: [
      t('LIVE NOW', 'Russo One', 90, '#ffffff', 0, -30, { fx: label('#ff0033', 20, 45) }),
      t('STREAMING', 'Orbitron', 50, '#7b2cff', 0, 65, { w: '900', cs: 300 })] },
    { name: 'Victory', tags: 'gaming victory win champions esports gradient', l: [
      t('VICTORY', 'Black Ops One', 110, grad('v', '#ffd60a', '#ff6b00'), 0, -25, { fx: line('#2b0a3d', 35), sh: ['#2b0a3d', 0, 6, 8] }),
      t('CHAMPIONS', 'Bebas Neue', 50, '#2b0a3d', 0, 65, { cs: 500 })] },
    { name: 'Hello world', tags: 'gaming code terminal tech hacker dark', l: [
      box(600, 220, '#0a0f0a', 0, 0, { r: 16 }),
      t('> hello world_', 'VT323', 90, '#39ff14', 0, 0, { fx: ['glow', { color: '#39ff14', size: 40, transparency: 40 }] })] },

    /* ---- Sport and fitness ---- */
    { name: 'Match day', tags: 'sport match day football game team', l: [
      t('MATCH', 'Racing Sans One', 110, '#e63946', 0, -55),
      t('DAY', 'Bebas Neue', 130, '#1d3557', 0, 45, { fx: ['hollow', { thickness: 55 }] }),
      t('HOME vs AWAY', 'Montserrat', 22, '#ffffff', 0, 130, { w: '800', cs: 250, fx: label('#1d3557', 100) })] },
    { name: 'No pain no gain', tags: 'sport fitness gym workout motivation', l: [
      t('NO PAIN', 'Anton', 100, '#111111', 0, -55),
      t('NO GAIN', 'Anton', 100, '#ffffff', 0, 55, { a: -3, fx: label('#ff3b30', 10, 35) })] },
    { name: 'Run club', tags: 'sport run running club fitness', l: [
      t('RUN', 'Big Shoulders Display', 170, '#ff5400', 0, -10, { w: '900', fx: ['echo', { color: '#ff5400', offset: 28 }] }),
      t('club', 'Rock Salt', 48, '#111111', 90, 85, { a: -6 })] },

    /* ---- School ---- */
    { name: 'Back to school', tags: 'school education back to school kids class', l: [
      t('back to', 'Caveat', 64, '#3a86ff', -60, -65, { w: '700', a: -6 }),
      t('SCHOOL', 'Bagel Fat One', 110, '#ffbe0b', 0, 30, { fx: line('#3a86ff', 40), sh: ['#1d3557', 0, 6, 8] })] },
    { name: 'Study notes', tags: 'school study notes highlighter class education', l: [
      t('Study notes', 'Patrick Hand', 90, '#111111', 0, -15, { fx: label('#fff176', 0, 25) }),
      t('CHAPTER 3', 'Montserrat', 24, '#e63946', -90, 60, { w: '800', cs: 250 })] },
    { name: 'Apply today', tags: 'school apply enroll sign up today labels', l: [
      t('Apply', 'Roboto Slab', 90, '#111111', -50, -45, { w: '700', a: -7, fx: label('#ffd60a', 15, 40) }),
      t('today!', 'Roboto Slab', 90, '#111111', 60, 60, { w: '700', a: 5, fx: label('#06d6a0', 15, 40) })] },

    /* ---- Holidays ---- */
    { name: 'Merry and bright', tags: 'holiday christmas merry bright winter', l: [
      t('merry', 'Mr Dafoe', 110, '#c1121f', 0, -40, { a: -5 }),
      t('& BRIGHT', 'Montserrat', 46, '#2d6a4f', 0, 55, { w: '800', cs: 300 })] },
    { name: 'New year', tags: 'holiday new year party gold celebrate', l: [
      t('HAPPY', 'Montserrat', 32, '#111111', 0, -90, { w: '800', cs: 600 }),
      t('NEW YEAR', 'Abril Fatface', 100, GOLD, 0, -10, { sh: ['rgba(0,0,0,0.25)', 4, 2, 4] }),
      t('2027', 'Monoton', 70, '#c9962b', 0, 85)] },
    { name: 'Spooky season', tags: 'holiday halloween spooky scary october', l: [
      t('SPOOKY', 'Creepster', 120, '#ff7518', 0, -30, { sh: ['#000000', 0, 5, 6] }),
      t('season', 'Caveat', 64, '#6a0dad', 80, 60, { w: '700', a: -6 })] },

    /* ---- Loud ---- */
    { name: 'Louder', tags: 'loud echo bold poster', l: [
      t('LOUDER', 'Anton', 130, '#ff006e', 0, 0, { fx: ['echo', { color: '#ff006e', offset: 40 }] })] },
    { name: 'Bold split', tags: 'bold split color splice poster', l: [
      t('BOLD', 'Archivo Black', 150, '#3a86ff', 0, 0, { fx: ['splice', { color: '#ff006e', offset: 30, thickness: 55 }] })] },
    { name: 'Color block', tags: 'bold color block shapes modern poster', l: [
      box(260, 140, '#ffbe0b', -70, -30, { a: -6 }),
      box(260, 140, '#3a86ff', 70, 30, { a: 4 }),
      t('MAKE IT', 'Archivo Black', 44, '#111111', -60, -35, { a: -6 }),
      t('POP', 'Archivo Black', 90, '#ffffff', 70, 30, { a: 4 })] }
  ];

  function fillOf(c) {
    if (!c || typeof c === 'string') return c || '#1d2230';
    var d = c.d, coords = d === 'h' ? { x1: 0, y1: 0, x2: 1, y2: 0 } : d === 'd' ? { x1: 0, y1: 0, x2: 1, y2: 1 } : { x1: 0, y1: 0, x2: 0, y2: 1 };
    return new fabric.Gradient({ type: 'linear', gradientUnits: 'percentage', coords: coords,
      colorStops: c.g.map(function (s, i) { return { offset: i / (c.g.length - 1), color: s }; }) });
  }
  function firstColor(c) { return typeof c === 'string' ? c : (c && c.g ? c.g[0] : '#1d2230'); }

  /* Build the layers of a combination as fabric objects, k pixels per design unit. */
  function build(c, k) {
    return c.l.map(function (L) {
      var o;
      if (L.box) {
        o = new fabric.Rect({ width: L.bw * k, height: L.bh * k, rx: (L.r || 0) * k, ry: (L.r || 0) * k, fill: fillOf(L.c), strokeWidth: 0 });
      } else {
        o = new fabric.Textbox(L.t, { fontFamily: L.f, fontWeight: L.w || 'normal', fontStyle: L.it ? 'italic' : 'normal',
          fontSize: L.s * k, fill: firstColor(L.c), textAlign: 'center', lineHeight: L.lh || 1.05, charSpacing: L.cs || 0,
          width: 20000, styles: {}, splitByGrapheme: false });
        var w = 0;
        o._textLines.forEach(function (ln, i) { w = Math.max(w, o.getLineWidth(i)); });
        o.set('width', Math.ceil(w + Math.max(2, L.s * k * 0.06))); o.initDimensions();
        if (L.fx && PB.applyTextEffect) PB.applyTextEffect(o, L.fx[0], L.fx[1]);
        if (L.c && L.c.g && !(L.fx && (L.fx[0] === 'hollow' || L.fx[0] === 'splice'))) { o.set('fill', fillOf(L.c)); o.pbBaseFill = firstColor(L.c); }
      }
      if (L.sh) o.set('shadow', new fabric.Shadow({ color: L.sh[0], blur: L.sh[1] * k, offsetX: L.sh[2] * k, offsetY: L.sh[3] * k, affectStroke: true }));
      o.set({ angle: L.a || 0 });
      o.setPositionByOrigin(new fabric.Point(L.x * k, L.y * k), 'center', 'center');
      o.setCoords();
      return o;
    });
  }

  /* A group sized so it fits maxW by maxH pixels. */
  function groupFitting(c, maxW, maxH) {
    var probe = new fabric.Group(build(c, 1));
    var k = Math.min(maxW / (probe.width || 1), maxH / (probe.height || 1));
    return new fabric.Group(build(c, k), { name: c.name });
  }

  /* Fonts (family and weight) a combination needs, loaded and measured before building. */
  var ready = {};
  function fontsReady(c) {
    if (ready[c.name]) return ready[c.name];
    var fams = {}, faces = {};
    c.l.forEach(function (L) {
      if (L.box) return;
      fams[L.f] = 1;
      faces[(L.it ? 'italic ' : '') + (L.w || '400').replace('normal', '400').replace('bold', '700') + ' 40px "' + L.f + '"'] = 1;
    });
    ready[c.name] = Promise.all(Object.keys(fams).map(PB.loadFont)).then(function () {
      if (!document.fonts || !document.fonts.load) return;
      return Promise.all(Object.keys(faces).map(function (f) { return document.fonts.load(f).catch(function () {}); }));
    }).then(function () { Object.keys(fams).forEach(function (f) { fabric.util.clearFabricFontCache(f); }); });
    return ready[c.name];
  }

  /* Picture of a combination for the Text panel, drawn with the same code that adds it. */
  var thumbCanvas = null, thumbs = {}, queue = Promise.resolve();
  var TW = 360, TH = 300;
  function thumbnail(c) {
    if (thumbs[c.name]) return thumbs[c.name];
    thumbs[c.name] = fontsReady(c).then(function () {
      queue = queue.then(function () {
        if (!thumbCanvas) thumbCanvas = new fabric.StaticCanvas(null, { width: TW, height: TH, enableRetinaScaling: false, renderOnAddRemove: false });
        thumbCanvas.clear();
        var g = groupFitting(c, TW * 0.84, TH * 0.8);
        g.set({ left: TW / 2, top: TH / 2, originX: 'center', originY: 'center' });
        thumbCanvas.add(g); thumbCanvas.renderAll();
        return thumbCanvas.toDataURL({ format: 'png' });
      });
      return queue;
    });
    return thumbs[c.name];
  }

  /* Add a combination to the page as one editable group. */
  function add(c) {
    return fontsReady(c).then(function () {
      var g = groupFitting(c, PB.W() * 0.78, PB.H() * 0.6);
      PB.addObject(g);
      return g;
    });
  }

  function matches(c, q) {
    if (!q) return true;
    var hay = (c.name + ' ' + c.tags + ' ' + c.l.map(function (L) { return L.box ? '' : L.t + ' ' + L.f; }).join(' ')).toLowerCase();
    return q.split(/\s+/).every(function (w) { return !w || hay.indexOf(w) > -1; });
  }

  window.PB_COMBOS = { list: C, thumbnail: thumbnail, add: add, matches: matches, fontsReady: fontsReady };
})();
