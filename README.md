# Pixboard

A free, open source design editor that runs entirely in the browser. Make social posts, thumbnails, posters, slides, business cards and more, then download them as PNG, JPG, PDF or SVG. No server, no build step and no account needed, so it deploys to GitHub Pages as is.

## Features

- **Templates**: 10 starter designs (sale post, quote card, video thumbnail, event poster, presentation, business card, story, webinar banner, menu, blank)
- **Text**: heading, subheading and body presets, 6 font pairings, 17 fonts, bold, italic, underline, uppercase, alignment, size, line height, letter spacing, and styling of selected characters while editing
- **Elements**: 12 shapes, 4 line styles, 8 decorative elements; fill, border, border width and corner radius
- **Uploads**: upload, drag and drop, or paste images; brightness, contrast, saturation, blur, black and white, sepia
- **Background**: solid colors, custom color picker and gradients
- **Layers**: reorder by dragging, show or hide, lock or unlock
- **Arrange**: align to page, bring forward or back, group and ungroup, flip, drop shadow, transparency, exact position, size and rotation
- **Smart guides**: snaps to the page center and edges while you drag
- **Pages**: multiple pages per design, duplicate, reorder and delete pages
- **Sizes**: 9 presets plus any custom size
- **Undo and redo** with full history
- **Autosave** in the browser, plus Save and Open for `.pixboard.json` project files
- **Download** as PNG (optionally transparent), JPG, multi-page PDF or SVG, at 1x, 2x or 3x quality

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| Ctrl+C / Ctrl+V / Ctrl+X | Copy / paste / cut |
| Ctrl+D | Duplicate |
| Ctrl+G | Group or ungroup |
| Ctrl+A | Select all |
| Ctrl+S | Save project file |
| Delete or Backspace | Delete |
| Arrow keys | Nudge (hold Shift for 10px) |
| T | Add text |
| Esc | Deselect or stop editing text |
| Ctrl + mouse wheel | Zoom |

On a Mac, use Cmd instead of Ctrl.

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub, for example `pixboard`.
2. Upload the contents of this folder to the repository (keep the `.github` folder). Either drag the files into the GitHub web page with "Add file > Upload files", or from a terminal:
   ```bash
   cd pixboard
   git init
   git add .
   git commit -m "Add Pixboard editor"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/pixboard.git
   git push -u origin main
   ```
3. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The "Deploy to GitHub Pages" workflow runs on every push to `main` (run it by hand with "Run workflow" if it has not started).
5. When it finishes, your editor is live at `https://YOUR-USERNAME.github.io/pixboard/`.

Note: the web uploader on GitHub sometimes skips hidden folders such as `.github`. If the Actions tab shows no workflow, create the file `.github/workflows/pages.yml` in the GitHub web editor and paste in the contents from this project, or use the simpler option below.

**Simpler option without Actions**: in Settings > Pages, set Source to "Deploy from a branch", choose `main` and `/ (root)`, and save. The site works the same way, because there is nothing to build.

## Run it locally

Any static file server works. For example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk also works in most browsers.

## Project structure

```
index.html            Page layout
styles.css            All styling
js/app.js             Editor logic
js/templates.js       Starter templates and font pairings (add your own here)
vendor/fabric.min.js  Fabric.js 5.3.0 canvas library (MIT)
vendor/jspdf.umd.min.js  jsPDF 2.5.1 for PDF export (MIT)
favicon.svg           Logo
.github/workflows/pages.yml  GitHub Pages deploy workflow
```

### Adding a template

Open `js/templates.js` and add an entry to `window.PIX_TEMPLATES`:

```js
{
  name: 'My template', w: 1080, h: 1080,
  build: function (W, H) {
    return {
      background: '#ffffff',
      objects: [ text('Hello', { left: 100, top: 100, width: 880, fontSize: 120 }) ]
    };
  }
}
```

## Notes

- Your designs are stored in your own browser (localStorage). Use **Save** to keep a project file you can open on another computer.
- Fonts load from Google Fonts. Everything else is bundled, so the editor does not depend on any other service.
- `vendor/fabric.min.js` carries two small fixes to Fabric.js 5.3.0 (a crash when saving text without style data, and a text baseline warning in recent Chrome).

## License

MIT. See `LICENSE`.
