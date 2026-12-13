# Recon map: Canva design editor (web)

Scope: the web design editor and its home: create a design, edit it, animate it, present it, download and share it. Not Docs, Whiteboards, Websites, Print or the Teams admin.
For: Pixboard, a free, open source, serverless design editor. The goal is feature parity in Pixboard's own design and words, not a copy of Canva.
Date: 2026-12-13

## Rules this recon followed

- Public pages only. Canva's Terms of Use, section "e. Restrictions on Use of the Service", forbid copying or replicating the service and using it to build a competing product. So the user's own Canva account was not used, and nothing behind a login was read.
- No Canva code, assets, screenshots or copy go into Pixboard. Features are rebuilt from what they do.
- The Canva name, logo, colours and trademarks stay out of Pixboard.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | features catalogue | https://www.canva.com/features/ | about 300 feature pages in video, photo, style, office, apps |
| 2 | pricing and plan comparison | https://www.canva.com/pricing/ | Free, Pro Lite, Pro, Business; which features are gated |
| 3 | terms of use | https://www.canva.com/policies/terms-of-use/ | section e, restrictions on use |
| 4 | Pixboard README and code | README.md, js/ | what the clone already has |

The help centre and automated fetches return 403, so help articles were not read. Screen details below come from the feature pages and from how Pixboard already works, and are marked medium confidence.

## Core loop

Pick a size or template, change it on the canvas (text, photos, elements, video), then download or share it. Pixboard already covers the loop end to end.

## Screens

| ID | screen | how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home | open the app | find and start designs | size shortcuts, design grid, search, folders, trash | empty, filled |
| S02 | Template gallery | home, or the editor's Templates tab | start from a template | categories, search, previews | loading, filled, no results |
| S03 | Editor | open or create a design | edit the design | side panel tabs, canvas, contextual toolbar, page strip, timeline | single page, many pages, video |
| S04 | Side panel tabs | editor, left | add content | Design, Elements, Text, Brand, Uploads, Photos, Videos, Audio, Draw, Apps | each tab: loading, results, empty |
| S05 | Photo edit panel | select a photo, Edit | change a photo | filters, adjustments, effects, background remover, AI tools | applying, applied |
| S06 | Animate panel | select an element, Animate | animate | animation list, timing, motion path | none, set |
| S07 | Timeline | editor, bottom | timing | page clips, audio tracks, playhead, split | stopped, playing |
| S08 | Present | Present button | show the design | full screen, presenter view, autoplay, record | presenting, recording |
| S09 | Download dialog | Share, Download | export | file type, pages, quality, transparent, compression | ready, exporting, done |
| S10 | Share dialog | Share | link, collaborators | link access, invite, public view link | view only, can edit |
| S11 | Resize dialog | Resize | change size or copy | sizes, custom, copy and resize | |
| S12 | Comments | select, Comment | feedback | thread, mentions, resolve | none, open, resolved |

## Flows

```
F01 Make a social post from a template
    S01 -> S02 -> S03 (edit text, swap photo) -> S09 PNG
    happy path clicks: about 6
F02 Make a short video
    S01 video size -> S03 add clips -> S07 trim, split, add music -> S06 animate -> S09 MP4
    edge: very long clips, clips with no audio, browsers without MP4 encoding
F03 Present a deck
    S01 presentation -> S03 pages and notes -> S08 presenter view
F04 Resize for other formats
    S03 -> S11 copy and resize -> S03 fix the layout -> S09
F05 Get feedback
    S03 -> S10 share link -> reviewer comments S12 -> resolve
    edge: needs accounts and a server; Pixboard's link is view only
```

## Components

Pixboard already has the component set (buttons, side panel, toolbar, colour and font pickers, dialogs, page strip, timeline). New ones needed by the gaps: folder tree, split marker on the timeline, caption track, CSV mapping table.

## Inferred data model

```
Design   id, name, width, height, unit, pages[], folder, starred, trashed, created, updated
         evidence: S01, Pixboard store.js; confidence: high
Page     elements[], background, duration, transition, notes, title
Element  type, position, size, rotation, styles, animation in/out/loop, timing, link
Folder   id, name, parent        (guess, needed for the folder feature)
Template id, name, size, pages   (user templates: a Design marked as a template)
Comment  id, design, element, author, text, resolved   (only with a server)
```

## Feature matrix

See `features.csv`: 70 rows. Pixboard has 31 of them, 5 partly, 29 are missing and 5 are skipped.

## Out of scope (cannot or should not be cloned)

- Canva's name, logo, look, wording and any of its images or templates.
- The licensed library of 141 million stock items and 3.6 million templates.
- Print ordering, the apps marketplace, social scheduling, teams billing: these are partner deals, services or accounts, not editor features.
- Real-time co-editing and comments need a server. Pixboard is serverless today; adding a backend is a separate decision.
- AI generation (images, writing, translation, magic eraser, expand) needs models. Only features that can run in the browser, or with a key the user brings, fit Pixboard.

## Size

Screens 12, flows 5, entities 6. Hard parts: video split and speed on the existing timeline and export pipeline; auto captions in the browser; PPTX and PDF import and export. Size of the remaining gaps: M (a few weeks), done as milestones.

## Suggested Milestone 4 (highest value gaps that fit a serverless app)

1. Video: split at the playhead, speed and slow motion, flip and rotate, filters and adjustments on video (reuse the photo engine).
2. Captions: auto captions with in-browser speech recognition, editable caption track, styles.
3. Home: folders, and save a design as a template.
4. Elements: speech bubbles, text warp styles, watermark.
5. Office: PowerPoint download, PDF import as editable pages.
