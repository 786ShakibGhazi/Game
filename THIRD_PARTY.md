# Third-party software

The static directory includes Lucide 0.468.0 under its [ISC and MIT terms](Lucide-LICENSE) and chess.js 1.4.0 under its [BSD terms](Chess-LICENSE). Original game interfaces and drawings use native CSS, Canvas and system glyphs.

Python dependencies are installed separately. See requirements.txt for versions and each distribution's metadata and licence files for authoritative terms.

| Component | Licence family or consideration |
| --- | --- |
| Flask, Waitress | BSD and ZPL respectively |
| Pillow, openpyxl, python-docx, python-pptx | Pillow licence and MIT |
| pypdf, ReportLab, qrcode, PyYAML, Markdown, sqlparse | BSD or MIT family |
| pypdfium2 | Apache or BSD terms plus PDFium and bundled notices |
| OpenCV | Apache and bundled codec notices |
| jsbeautifier | MIT |
| imageio-ffmpeg | BSD wrapper. Check the exact FFmpeg binary build and codecs separately, including applicable GPL or LGPL source distribution obligations. |
| Playwright | Apache 2.0, test tooling only |

Do not redistribute the local dependency cache, browser installation or generated container until the full dependency tree, embedded binaries and licence obligations have been reviewed. No production licence audit has been completed.
