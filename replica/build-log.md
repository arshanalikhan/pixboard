# Build log

Method: the Replica skill (github.com/Jakeschincariol/replica-skill), replica-build step 3, clean room. Every line written fresh from the recon map; no Canva code, assets, copy or screenshots, and no sign-in to Canva.

| date | feature | state | notes |
| --- | --- | --- | --- |
| 2026-12-13 | Folders on home | done | Folder chips with counts, new, rename, delete (designs stay), Move to folder in the card menu, drag a card onto a folder. Folders live in the meta store under `folders`. |
| 2026-12-13 | Save as your own template | done | File > Save as template. Saved in the meta store under `userTemplates`, shown first under Your templates on home and in the Design panel, with a delete button. A multi-page template fills an empty design with all its pages. |
| 2026-12-13 | PowerPoint download | done | `js/pptx.js`. Plain text boxes on top of the page become editable PowerPoint text; photos, shapes and styled, curved or covered text are one picture behind them. Speaker notes and text links come along. The package was checked by opening it with python-pptx; not yet opened in PowerPoint itself. |
| 2026-12-13 | Warp and bend text | done | Effects > Shape now has Curve, Wave, Flag, Rise, Bulge and Pinch, with a Strength slider. Saved as `pbWarp` on the text. Warped text stays one line, like curved text, and goes into the picture in PowerPoint downloads. |

| 2026-12-13 | Speech bubbles | done | `js/bubbles.js`. A bubble is a text box that draws its own outline and tail (`pbBubble`), so the words stay editable and the bubble grows with them. 7 styles, tail direction and length, corner round, fill, border. Goes into SVG too. |
| 2026-12-13 | Bulk create | done | `js/bulk.js`. CSV, TSV or pasted rows; each column connects to a text box or a photo on the page, or fills `{{name}}` placeholders. Adds pages here or makes a new design. |
| 2026-12-13 | Captions | done | `js/captions.js`. Whisper (tiny or base) through transformers.js 3.8.1 from jsDelivr, on WebGPU where available. Also reads .srt and .vtt and writes .srt. Captions are timed text with `pbTime`. |
| 2026-12-13 | PDF import | done | `js/pdf-import.js`. pdf.js 4.10.38 from jsDelivr. Each page is drawn twice, once without text, which becomes the locked background; text runs become text boxes grouped into lines and paragraphs, with color read from the difference between the two drawings. |
| 2026-12-13 | Voiceover | done | `js/voiceover.js`. Countdown, then records the microphone while the timeline plays; the take is added as an audio track where recording started. |
| 2026-12-13 | 3D text | done | New `extrude` text effect in core.js. |
| 2026-12-13 | Tools panel | done | `js/tools.js`: styles, palette from a photo, harmonies, mockups, translate (browser Translator API), beat sync, version history (meta store `versions:<id>`), web page download (`PB.exporters.html`), embed code in the share dialog. |

Features were picked from public sources (help pages, reviews, videos), not from inside Canva's editor, because Canva's terms forbid copying the service.

Not checked in a browser in this session (no browser was available where it was built). Needs a click-through before merging: home folders, save and use a template, PPTX download, text shapes.
