# Pixboard

A free, open source design editor that runs entirely in the browser. Make social posts, presentations, videos, posters, invitations, resumes and more, then download them as PNG, JPG, PDF, SVG, MP4, GIF or a shareable link. No server, no build step and no account, so it deploys to GitHub Pages as is.

Live: https://arshanalikhan.github.io/pixboard/

## Features

**Home**
- Dashboard of your designs with thumbnails, search, stars, rename, make a copy and a trash you can restore from (emptied after 30 days)
- Folders to group designs: make, rename and delete them, and move a design in from its menu or by dragging it onto a folder
- One click to start a design for 27 sizes (Instagram, story, presentation, video, YouTube, poster, flyer, logo, resume, business card and more) or any custom size in px, in, mm or cm
- Template gallery with categories and search; open any template as a new design
- Save any design as your own template (File > Save as template); it shows under Your templates

**Editor**
- Pages: add, duplicate, reorder by dragging, delete, page titles, speaker notes, grid view
- Templates for every size, applied to the current page and fitted to your size
- Elements: shapes, lines and arrows, about 2,000 icons, emoji stickers, photo frames, photo grids, charts, tables and QR codes
- Text: 125 fonts, 157 colorful text combinations (layered words with labels, outlines, 3D, neon, gradients and color blocks, all still editable) plus 16 simple font pairings, brand fonts, size, color, bold, italic, underline, strikethrough, uppercase, alignment, lists, spacing, curved and warped text (wave, flag, rise, bulge, pinch) and effects (shadow, lift, hollow, splice, outline, echo, glitch, neon, background, glow)
- Photos: free stock photo search, uploads (drag and drop or paste), replace a photo in place, crop with ratios and straighten, flip, shape masks, rounded corners and set as background
- Edit image: 23 filters with intensity; adjustments for white balance, light, color and texture (temperature, tint, brightness, contrast, highlights, shadows, whites, blacks, vibrance, saturation, hue, clarity, sharpness, vignette); auto adjust; color edit for the photo's main colors; invert
- Selective edits: adjust only the foreground, only the background, or an area you brush
- Photo effects: duotone, auto focus, blur, pixelate, grain, screen, glitch and poster, which can be combined
- Photo shadows: glow, drop, outline, curved, page lift, angled and backdrop, each with its own controls
- Background remover that runs in your browser, with erase and restore brushes to touch up the edges
- Magic eraser: brush over an object or blemish and it is filled in from the rest of the photo
- Expand a photo to all sides, the page shape or a set ratio (square, 4:5, 9:16, 16:9, 3:2); hidden parts of a cropped photo come back first and new edges are filled with matching texture
- Upscale a photo to twice its resolution with a super-resolution model that runs in your browser
- Grab text: turns the text in a photo into editable text boxes in a matching size and color, and removes it from the photo
- Speech bubbles: 7 styles (round, oval, square, thought, shout, whisper, caption box) with text you type straight into the bubble, a tail you point in any of 6 directions and your own colors
- 3D text: extruded letters with depth, direction and side color
- Draw: pen, marker, highlighter and eraser
- Brand kit: logos, brand colors and brand fonts, saved in your browser
- Videos: upload, play on the page, trim to the part you want, split a clip in two (press S where you want to cut), speed from 0.25x to 4x with the sound keeping its pitch, volume and mute, loop until the page ends, crop, flip, shapes and borders
- Video filters, effects and adjustments, drawn on every frame while playing, presenting and in downloads
- Audio: background music and sound on the timeline, with trimming, volume, fade in and fade out
- Timeline: pages as clips you drag to change their length, a playhead, audio tracks, and element timing rows to set when each element appears and leaves
- Animations: 35 animations (basic, exaggerated, text, photo movement and emphasis loops) that play on enter, on exit or both, text that animates by line, word or letter, motion paths you draw with the mouse, intensity and duration controls, and Magic animate for a page or the whole design
- Page transitions: 12 kinds, including match and move, which glides matching elements from one page to the next
- Layers, positioning, alignment, distribution, grouping, locking, links, copy and paste style
- Rulers, draggable guides, column and row guide presets, margins and print bleed
- Resize a design (or a copy of it) to any size, with content scaled to fit
- Find and replace text
- Tools panel:
  - Bulk create: paste spreadsheet rows or open a CSV, connect columns to the text and photos on a page, and get one page per row
  - Import a PDF as a new design with its text editable, in place, over a picture of the rest of the page
  - Captions: timed captions from the speech in a video or audio track, made in your browser by a Whisper model, or from an .srt or .vtt file; edit them and download an .srt
  - Voiceover: record your voice while the design plays; it lands on the timeline as an audio track
  - Beat sync: finds the beat of your music and moves page changes onto it
  - Styles: change fonts and colors across a page or the whole design in one click, keeping light and dark where they were
  - Color palettes: pull the main colors from a photo, and see complementary, analogous, triadic and other matching colors
  - Mockups: your page on a phone, laptop, tablet, browser window, framed poster or printed card, added as a page or downloaded
  - Translate the text of a page or the design, with the translator built into the browser (recent Chrome and Edge on computers)
  - Version history: a version when you open a design and every 10 minutes after, plus versions you name; restore one or open it as a copy
- Present full screen, with autoplay, or in presenter view: your notes, the next page and a timer in a second window (or beside the page when the browser blocks new windows)
- Present and record: record yourself presenting with your camera in a corner bubble and your voice, then download the video or add it to your uploads
- Magic shortcuts while presenting: B blur, C confetti, D drumroll, M mic drop, O bubbles, Q quiet, U curtain call, X clear, 1 to 9 for a timer in minutes (press ? while presenting to see them)
- Exit animations play before the next page, and clickable links work while presenting
- Undo and redo, autosave, keyboard shortcuts (press ? in the editor)

**Download and share**
- PNG (optionally transparent, all pages as a ZIP), JPG, PDF, PDF Print with bleed and crop marks, SVG
- PowerPoint (.pptx): plain text stays editable, everything else comes in as one picture per slide, with your speaker notes
- MP4 video (WebM in browsers without MP4 encoding) with your music, the sound of your videos, animations and transitions; animated GIF
- Watermark on downloads: your text tiled across the page, large in the center or in a corner, with adjustable opacity. Only the download gets it; the design stays as it is
- Share link: the whole design travels inside the link, so anyone can view it as a presentation and make an editable copy. Nothing is uploaded anywhere.
- Pixboard project files (`.pixboard.json`) to move designs between devices
- Web page: one HTML file with every page and its links, ready to host anywhere
- Embed code for the share link, to put a design on a website

## Run it locally

Any static file server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys every push to `main`. In the repository settings, open **Settings > Pages** and set **Source** to **GitHub Actions** once. Alternatively choose "Deploy from a branch" with `main` and `/ (root)`; there is nothing to build.

## Project structure

```
index.html                 Page layout (home, editor, dialogs)
styles.css                 All styling
js/core.js                 Canvas, rendering extensions, history, pages, zoom, snapping, saving
js/ui.js                   Side panels, contextual toolbar, color and font pickers, effects, layers, page strip, shortcuts
js/panels.js               Templates, text, brand kit, uploads, photos, drawing, backgrounds
js/elements.js             Shapes, lines, icons, stickers, frames, grids, charts, tables, QR codes
js/animate.js              Animation engine: element and page animations, motion paths, timing, transitions, previews
js/animate-panel.js        The Animate panel, Magic animate and drawing motion paths
js/present.js              Presenting: Present menu, presenter view, present and record, magic shortcuts
js/media.js                Videos and audio: storage, playback, trimming, volume and the sound mix for downloads
js/timeline.js             Timeline: page clips, playhead, audio tracks and element timing
js/export.js               PNG, JPG, PDF, SVG, video, GIF and ZIP downloads
js/photo.js                Photo engine: filters, adjustments, effects, selective edits, shadows, background remover and brushes
js/photo-tools.js          Magic eraser, expand, upscale, grab text (with the fill engine they share) and download watermarks
js/features.js             Top bar, File menu, zoom, rulers and guides, resize, find and replace, share links
js/bubbles.js              Speech bubbles
js/bulk.js                 Bulk create from spreadsheet rows
js/captions.js             Captions: speech to text in the browser, .srt and .vtt
js/pdf-import.js           PDF import with editable text
js/voiceover.js            Voiceover recording
js/tools.js                Tools panel: styles, palettes, mockups, translate, beat sync, version history, web page download, embed code
js/home.js                 Home dashboard, routing, creating and opening designs, shared view links
js/store.js                Design storage in IndexedDB
js/templates.js            Design sizes and the template library
js/templates-featured.js   Hand-made featured templates
js/fonts.js                Font list and loading
js/ui-icons.js             Interface icons
vendor/                    Third-party libraries and icon and sticker sets
```

## Notes

- Designs, uploads and your brand kit are stored in your own browser (IndexedDB). Save a project file to move them to another computer.
- Fonts load from Google Fonts and stock photos from Openverse and Picsum. Video encoding (Mediabunny), the subject model behind the background remover (about 100 MB), the upscaler model (8 MB) the text reader (Tesseract, about 5 MB), the caption model (Whisper, about 40 MB, or 150 MB for the more accurate one) and the PDF reader (pdf.js) load from public CDNs the first time you use them and stay in your browser's cache afterwards. The magic eraser and expand run fully offline.
- `vendor/fabric.min.js` carries two small fixes to Fabric.js 5.3.0 (a crash when saving text without style data, and a text baseline warning in recent Chrome).

## License

MIT. See `LICENSE`. Third-party components keep their own licenses, listed in `THIRD_PARTY_NOTICES.md`.
