# Build log

Method: the Replica skill (github.com/Jakeschincariol/replica-skill), replica-build step 3, clean room. Every line written fresh from the recon map; no Canva code, assets, copy or screenshots, and no sign-in to Canva.

| date | feature | state | notes |
| --- | --- | --- | --- |
| 2026-12-13 | Folders on home | done | Folder chips with counts, new, rename, delete (designs stay), Move to folder in the card menu, drag a card onto a folder. Folders live in the meta store under `folders`. |
| 2026-12-13 | Save as your own template | done | File > Save as template. Saved in the meta store under `userTemplates`, shown first under Your templates on home and in the Design panel, with a delete button. A multi-page template fills an empty design with all its pages. |
| 2026-12-13 | PowerPoint download | done | `js/pptx.js`. Plain text boxes on top of the page become editable PowerPoint text; photos, shapes and styled, curved or covered text are one picture behind them. Speaker notes and text links come along. The package was checked by opening it with python-pptx; not yet opened in PowerPoint itself. |
| 2026-12-13 | Warp and bend text | done | Effects > Shape now has Curve, Wave, Flag, Rise, Bulge and Pinch, with a Strength slider. Saved as `pbWarp` on the text. Warped text stays one line, like curved text, and goes into the picture in PowerPoint downloads. |

Not checked in a browser in this session (no browser was available where it was built). Needs a click-through before merging: home folders, save and use a template, PPTX download, text shapes.
