# Third-party notices

Pixboard uses the following open source software and content. Each keeps its own license.

## Bundled in this repository

| Component | Files | License |
| --- | --- | --- |
| Fabric.js 5.3.0 (with two small Pixboard patches) | `vendor/fabric.min.js` | MIT, Copyright (c) 2008-2015 Printio (Juriy Zaytsev, Maxim Chernyak) |
| jsPDF 2.5.1 | `vendor/jspdf.umd.min.js` | MIT, Copyright (c) 2010-2021 James Hall, yWorks GmbH |
| QR Code Generator for JavaScript | `vendor/qrcode.js` | MIT, Copyright (c) 2009 Kazuhiko Arase |
| Lucide icons | `vendor/icons/lucide.json`, `js/ui-icons.js` | ISC, Copyright (c) Lucide Contributors; parts MIT, Copyright (c) 2013-2022 Cole Bemis (Feather) |
| Fluent Emoji (flat) | `vendor/stickers/*.json` | MIT, Copyright (c) Microsoft Corporation |

## Loaded from public CDNs when a feature is first used

| Component | Used for | License |
| --- | --- | --- |
| Mediabunny 1.66.0 | MP4 and WebM video encoding | MPL-2.0 |
| ONNX Runtime Web 1.31.1 (Microsoft) | Runs the subject model in the browser | MIT |
| BiRefNet Lite (Peng Zheng et al.), 512 px ONNX export by Studio Ludens | Background remover, foreground and background edits, Auto focus | MIT |
| Swin2SR lightweight x2 (Conde et al.), ONNX export by Xenova | Upscale | Apache-2.0 |
| Tesseract.js 7.0.0, Tesseract.js-core and the English language data | Grab text | Apache-2.0 |
| Google Fonts (Inter and the editor font list) | Fonts | SIL Open Font License 1.1 or Apache-2.0, per font |

## Photos

Stock photos come from Openverse (each photo keeps its own Creative Commons license; Pixboard stores the credit line with the photo) and from Picsum, which serves photos under the Unsplash License.

The photo templates use photos from Pexels under the Pexels License (https://www.pexels.com/license/), which allows free use and changes without attribution. Pixboard credits them anyway: PHOTO_CREDITS.md lists the Pexels page of every photo used. The photos load from the Pexels image CDN and are not stored in this repository.

## MIT License text

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## ISC License text (Lucide)

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
