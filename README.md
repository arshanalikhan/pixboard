# Pixboard

A free, open source design editor that runs entirely in the browser. Make social posts, presentations, videos, posters, invitations, resumes and more, then download them as PNG, JPG, PDF, SVG, MP4, GIF or a shareable link. No server, no build step and no account, so it deploys to GitHub Pages as is.

Live: https://arshanalikhan.github.io/pixboard/

## Features

**Home**
- Dashboard of your designs with thumbnails, search, stars, rename, make a copy and a trash you can restore from (emptied after 30 days)
- One click to start a design for 27 sizes (Instagram, story, presentation, video, YouTube, poster, flyer, logo, resume, business card and more) or any custom size in px, in, mm or cm
- Template gallery with categories and search; open any template as a new design

**Editor**
- Pages: add, duplicate, reorder by dragging, delete, page titles, speaker notes, grid view
- Templates for every size, applied to the current page and fitted to your size
- Elements: shapes, lines and arrows, about 2,000 icons, emoji stickers, photo frames, photo grids, charts, tables and QR codes
- Text: 83 fonts, 16 font combinations, brand fonts, size, color, bold, italic, underline, strikethrough, uppercase, alignment, lists, spacing, curved text and effects (shadow, lift, hollow, splice, outline, echo, glitch, neon, background, glow)
- Photos: free stock photo search, uploads (drag and drop or paste), crop, flip, shape masks, rounded corners, 13 filters, 14 adjustments (brightness, contrast, highlights, shadows, saturation, vibrance, temperature, tint, hue, sharpness, blur, vignette, grain, pixelate), set as background, and a background remover that runs in your browser
- Draw: pen, marker, highlighter and eraser
- Brand kit: logos, brand colors and brand fonts, saved in your browser
- Animations: 18 element and page animations, 7 page transitions, page timing, preview
- Layers, positioning, alignment, distribution, grouping, locking, links, copy and paste style
- Rulers, draggable guides, column and row guide presets, margins and print bleed
- Resize a design (or a copy of it) to any size, with content scaled to fit
- Find and replace text
- Present full screen with transitions, autoplay, speaker notes and clickable links
- Undo and redo, autosave, keyboard shortcuts (press ? in the editor)

**Download and share**
- PNG (optionally transparent, all pages as a ZIP), JPG, PDF, PDF Print with bleed and crop marks, SVG
- MP4 video (WebM in browsers without MP4 encoding) and animated GIF, with animations and transitions
- Share link: the whole design travels inside the link, so anyone can view it as a presentation and make an editable copy. Nothing is uploaded anywhere.
- Pixboard project files (`.pixboard.json`) to move designs between devices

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
js/animate.js              Animation engine, animate panel, presentation mode
js/export.js               PNG, JPG, PDF, SVG, video, GIF and ZIP downloads
js/features.js             Top bar, File menu, zoom, rulers and guides, resize, find and replace, share links, background remover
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
- Fonts load from Google Fonts and stock photos from Openverse and Picsum. Video encoding (Mediabunny) and the background remover model load from public CDNs the first time you use them.
- `vendor/fabric.min.js` carries two small fixes to Fabric.js 5.3.0 (a crash when saving text without style data, and a text baseline warning in recent Chrome).

## License

MIT. See `LICENSE`. Third-party components keep their own licenses, listed in `THIRD_PARTY_NOTICES.md`.
