/* Pixboard starter templates.
 * Each template returns a Fabric.js canvas JSON (background + objects).
 * Add your own by pushing a new entry to window.PIX_TEMPLATES.
 */
(function () {
  function text(str, o) {
    return Object.assign({
      type: 'textbox', text: str, left: 0, top: 0, width: 400,
      fontFamily: 'Inter', fontSize: 40, fill: '#1d2230', textAlign: 'left',
      lineHeight: 1.16, charSpacing: 0, fontWeight: 'normal', splitByGrapheme: false, styles: {}
    }, o);
  }
  function rect(o) { return Object.assign({ type: 'rect', left: 0, top: 0, width: 100, height: 100, fill: '#0f9d8a', rx: 0, ry: 0, strokeWidth: 0 }, o); }
  function circle(o) { return Object.assign({ type: 'circle', left: 0, top: 0, radius: 50, fill: '#0f9d8a', strokeWidth: 0 }, o); }
  function tri(o) { return Object.assign({ type: 'triangle', left: 0, top: 0, width: 100, height: 100, fill: '#0f9d8a', strokeWidth: 0 }, o); }
  function lin(w, h, stops) {
    return { type: 'linear', gradientUnits: 'pixels', coords: { x1: 0, y1: 0, x2: w, y2: h },
      colorStops: stops.map(function (c, i) { return { offset: i / (stops.length - 1), color: c }; }) };
  }

  window.PIX_TEMPLATES = [
    {
      name: 'Big sale post', w: 1080, h: 1080,
      build: function (W, H) {
        return {
          background: lin(W, H, ['#ff6a3d', '#ffb347']),
          objects: [
            circle({ left: 640, top: -160, radius: 340, fill: 'rgba(255,255,255,0.16)' }),
            circle({ left: -180, top: 700, radius: 300, fill: 'rgba(255,255,255,0.12)' }),
            text('WEEKEND', { left: 90, top: 250, width: 900, fontFamily: 'Bebas Neue', fontSize: 120, fill: '#fff', charSpacing: 200 }),
            text('SALE', { left: 80, top: 340, width: 920, fontFamily: 'Bebas Neue', fontSize: 360, fill: '#fff', lineHeight: 0.9 }),
            rect({ left: 90, top: 720, width: 470, height: 110, rx: 55, ry: 55, fill: '#1d2230' }),
            text('UP TO 50% OFF', { left: 90, top: 750, width: 470, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 44, fill: '#fff', textAlign: 'center' }),
            text('Shop now at yourstore.com', { left: 90, top: 900, width: 900, fontFamily: 'Inter', fontSize: 36, fill: '#fff' })
          ]
        };
      }
    },
    {
      name: 'Quote card', w: 1080, h: 1080,
      build: function (W, H) {
        return {
          background: '#f4efe6',
          objects: [
            rect({ left: 60, top: 60, width: 960, height: 960, fill: 'rgba(0,0,0,0)', stroke: '#1d2230', strokeWidth: 4 }),
            text('“', { left: 90, top: 120, width: 900, fontFamily: 'Playfair Display', fontSize: 300, fill: '#c2703d', textAlign: 'center', lineHeight: 1 }),
            text('Design is not just what it looks like. Design is how it works.', { left: 140, top: 400, width: 800, fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 64, fill: '#1d2230', textAlign: 'center', lineHeight: 1.25 }),
            rect({ left: 490, top: 800, width: 100, height: 4, fill: '#c2703d' }),
            text('YOUR NAME', { left: 140, top: 840, width: 800, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 30, fill: '#1d2230', textAlign: 'center', charSpacing: 300 })
          ]
        };
      }
    },
    {
      name: 'Video thumbnail', w: 1280, h: 720,
      build: function (W, H) {
        return {
          background: lin(W, H, ['#141e30', '#243b55']),
          objects: [
            rect({ left: 780, top: 0, width: 500, height: 720, fill: '#ffd60a' }),
            tri({ left: 780, top: 720, width: 300, height: 720, fill: '#ffd60a', angle: 180, flipX: true }),
            text('10 TIPS', { left: 60, top: 120, width: 760, fontFamily: 'Bebas Neue', fontSize: 210, fill: '#ffd60a', lineHeight: 0.9 }),
            text('TO DESIGN FASTER', { left: 64, top: 330, width: 700, fontFamily: 'Bebas Neue', fontSize: 110, fill: '#ffffff', lineHeight: 0.95 }),
            rect({ left: 64, top: 570, width: 260, height: 70, rx: 12, ry: 12, fill: '#e63946' }),
            text('NEW VIDEO', { left: 64, top: 584, width: 260, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 34, fill: '#fff', textAlign: 'center' }),
            circle({ left: 900, top: 200, radius: 160, fill: '#141e30' }),
            text('Add your photo here', { left: 900, top: 340, width: 320, fontFamily: 'Inter', fontSize: 22, fill: '#ffd60a', textAlign: 'center' })
          ]
        };
      }
    },
    {
      name: 'Event poster', w: 1240, h: 1754,
      build: function (W, H) {
        return {
          background: '#101820',
          objects: [
            circle({ left: 220, top: 260, radius: 400, fill: '#fee715' }),
            circle({ left: 520, top: 520, radius: 260, fill: '#ff5f5f' }),
            text('SUMMER', { left: 80, top: 1080, width: 1080, fontFamily: 'Bebas Neue', fontSize: 260, fill: '#fee715', lineHeight: 0.9 }),
            text('MUSIC FESTIVAL', { left: 84, top: 1300, width: 1080, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 72, fill: '#ffffff', charSpacing: 150 }),
            rect({ left: 84, top: 1440, width: 1072, height: 3, fill: '#ffffff' }),
            text('JULY 21 - 23  |  CITY PARK  |  10 AM ONWARDS', { left: 84, top: 1480, width: 1072, fontFamily: 'Inter', fontWeight: 'bold', fontSize: 36, fill: '#fee715' }),
            text('Tickets at yourfestival.com', { left: 84, top: 1560, width: 1072, fontFamily: 'Inter', fontSize: 34, fill: '#c9ced6' })
          ]
        };
      }
    },
    {
      name: 'Presentation title', w: 1920, h: 1080,
      build: function (W, H) {
        return {
          background: '#ffffff',
          objects: [
            rect({ left: 0, top: 0, width: 760, height: 1080, fill: '#0f9d8a' }),
            circle({ left: 520, top: 640, radius: 260, fill: '#0b7d6e' }),
            text('Q3', { left: 120, top: 140, width: 520, fontFamily: 'Poppins', fontWeight: 'bold', fontSize: 260, fill: '#ffffff' }),
            text('Project Update', { left: 880, top: 380, width: 940, fontFamily: 'Poppins', fontWeight: 'bold', fontSize: 120, fill: '#1d2230', lineHeight: 1.05 }),
            text('Results, learnings and next steps for the team', { left: 884, top: 560, width: 900, fontFamily: 'Inter', fontSize: 44, fill: '#6b7385' }),
            rect({ left: 884, top: 700, width: 140, height: 8, fill: '#0f9d8a' }),
            text('Presented by Your Name', { left: 884, top: 760, width: 900, fontFamily: 'Inter', fontWeight: 'bold', fontSize: 34, fill: '#1d2230' })
          ]
        };
      }
    },
    {
      name: 'Business card', w: 1050, h: 600,
      build: function (W, H) {
        return {
          background: '#fbfaf7',
          objects: [
            rect({ left: 0, top: 0, width: 24, height: 600, fill: '#2b4c7e' }),
            text('Alex Morgan', { left: 90, top: 150, width: 800, fontFamily: 'Merriweather', fontWeight: 'bold', fontSize: 64, fill: '#2b4c7e' }),
            text('PRODUCT DESIGNER', { left: 92, top: 240, width: 800, fontFamily: 'Montserrat', fontSize: 26, fill: '#6b7385', charSpacing: 300 }),
            rect({ left: 92, top: 310, width: 80, height: 4, fill: '#d9a441' }),
            text('+1 555 0100\nhello@example.com\nexample.com', { left: 92, top: 350, width: 600, fontFamily: 'Inter', fontSize: 28, fill: '#1d2230', lineHeight: 1.4 }),
            circle({ left: 760, top: 330, radius: 110, fill: '#2b4c7e' }),
            text('AM', { left: 760, top: 395, width: 220, fontFamily: 'Merriweather', fontWeight: 'bold', fontSize: 80, fill: '#fbfaf7', textAlign: 'center' })
          ]
        };
      }
    },
    {
      name: 'Story announcement', w: 1080, h: 1920,
      build: function (W, H) {
        return {
          background: lin(0, H, ['#6a11cb', '#2575fc']),
          objects: [
            rect({ left: 90, top: 520, width: 900, height: 880, rx: 40, ry: 40, fill: '#ffffff' }),
            text('BIG NEWS', { left: 90, top: 300, width: 900, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 90, fill: '#ffffff', textAlign: 'center', charSpacing: 200 }),
            text('We are launching something new', { left: 160, top: 640, width: 760, fontFamily: 'Poppins', fontWeight: 'bold', fontSize: 84, fill: '#1d2230', textAlign: 'center', lineHeight: 1.1 }),
            text('Swipe up to be the first to try it', { left: 160, top: 1080, width: 760, fontFamily: 'Inter', fontSize: 44, fill: '#6b7385', textAlign: 'center' }),
            rect({ left: 340, top: 1220, width: 400, height: 100, rx: 50, ry: 50, fill: '#2575fc' }),
            text('Learn more', { left: 340, top: 1245, width: 400, fontFamily: 'Inter', fontWeight: 'bold', fontSize: 40, fill: '#ffffff', textAlign: 'center' }),
            text('@yourbrand', { left: 90, top: 1700, width: 900, fontFamily: 'Inter', fontSize: 40, fill: '#ffffff', textAlign: 'center' })
          ]
        };
      }
    },
    {
      name: 'Webinar banner', w: 1200, h: 628,
      build: function (W, H) {
        return {
          background: '#0d1b2a',
          objects: [
            circle({ left: 820, top: 120, radius: 220, fill: '#1b263b' }),
            circle({ left: 900, top: 200, radius: 140, fill: '#e0a96d' }),
            text('FREE WEBINAR', { left: 70, top: 90, width: 600, fontFamily: 'Montserrat', fontWeight: 'bold', fontSize: 28, fill: '#e0a96d', charSpacing: 300 }),
            text('Grow your brand on social media', { left: 70, top: 150, width: 680, fontFamily: 'Poppins', fontWeight: 'bold', fontSize: 68, fill: '#ffffff', lineHeight: 1.08 }),
            text('Thursday, 7 PM  |  Online', { left: 70, top: 400, width: 680, fontFamily: 'Inter', fontSize: 30, fill: '#c9ced6' }),
            rect({ left: 70, top: 470, width: 260, height: 70, rx: 10, ry: 10, fill: '#e0a96d' }),
            text('Register', { left: 70, top: 487, width: 260, fontFamily: 'Inter', fontWeight: 'bold', fontSize: 30, fill: '#0d1b2a', textAlign: 'center' })
          ]
        };
      }
    },
    {
      name: 'Minimal menu', w: 1240, h: 1754,
      build: function (W, H) {
        var items = [['Avocado toast', '8'], ['Pancake stack', '9'], ['Shakshuka', '11'], ['Granola bowl', '7'], ['Flat white', '4'], ['Fresh juice', '5']];
        var objs = [
          text('Morning Cafe', { left: 100, top: 160, width: 1040, fontFamily: 'Dancing Script', fontWeight: 'bold', fontSize: 150, fill: '#3d405b', textAlign: 'center' }),
          text('BREAKFAST MENU', { left: 100, top: 360, width: 1040, fontFamily: 'Raleway', fontWeight: 'bold', fontSize: 40, fill: '#e07a5f', textAlign: 'center', charSpacing: 400 }),
          rect({ left: 520, top: 450, width: 200, height: 3, fill: '#3d405b' })
        ];
        items.forEach(function (it, i) {
          objs.push(text(it[0], { left: 180, top: 560 + i * 170, width: 700, fontFamily: 'Raleway', fontWeight: 'bold', fontSize: 52, fill: '#3d405b' }));
          objs.push(text('$' + it[1], { left: 880, top: 560 + i * 170, width: 180, fontFamily: 'Raleway', fontSize: 52, fill: '#e07a5f', textAlign: 'right' }));
        });
        return { background: '#f4f1de', objects: objs };
      }
    },
    {
      name: 'Blank', w: 1080, h: 1080,
      build: function () { return { background: '#ffffff', objects: [] }; }
    }
  ];

  window.PIX_COMBOS = [
    { a: ['Bebas Neue', 'normal', 'BOLD STATEMENT'], b: ['Inter', 'normal', 'Supporting line of text'] },
    { a: ['Playfair Display', 'bold', 'Elegant Title'], b: ['Montserrat', 'normal', 'MODERN SUBTITLE'] },
    { a: ['Pacifico', 'normal', 'Hello there'], b: ['Poppins', 'normal', 'Fun and friendly'] },
    { a: ['Montserrat', '900', 'STRONG'], b: ['Merriweather', 'normal', 'A classic body serif'] },
    { a: ['Lobster', 'normal', 'Grand Opening'], b: ['Raleway', 'normal', 'This Saturday at noon'] },
    { a: ['Oswald', 'bold', 'HEADLINE NEWS'], b: ['Roboto Mono', 'normal', 'code_and_data'] }
  ];
})();
