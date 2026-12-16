# Project: Nexora Hub – All-in-One Digital Utility Platform

## 1. Project Objective

Develop a modern, production-ready, responsive web platform named **Nexora Hub**, providing free online utilities, interactive browser games, document management tools, image editing tools, media downloading functionality and developer utilities.

The website should have its own original design, branding and functionality. It can take functional inspiration from iLovePDF, iLoveIMG and online gaming portals without copying their interfaces.

All features must be functional. Do not create dummy buttons, placeholder tools, fake downloads or hardcoded conversion results.

Use free and open-source libraries wherever possible. Avoid paid APIs, premium subscriptions and mandatory third-party API keys.

## 2. UI/UX Design Requirements

Create an exceptionally modern, futuristic and technical interface.

### Design style

- Premium dark and light themes.
- Glassmorphism cards.
- Animated gradient backgrounds.
- Neon blue, violet and cyan accents.
- Modern typography.
- Smooth page transitions.
- Interactive hover effects.
- Animated icons and buttons.
- Collapsible sidebar.
- Responsive navigation bar.
- Global search with keyboard shortcut Ctrl + K.
- Attractive loading animations and progress bars.
- Professional toast notifications.
- Drag-and-drop file upload interfaces.
- Mobile, tablet and desktop support.
- Accessible colour combinations and keyboard navigation.
- Reduced-motion support.

The website should feel like a premium technology platform rather than a conventional utility website.

## 3. Main Navigation

Create the following primary sections:

- Home
- Games
- PDF Tools
- Image Tools
- Document Tools
- Video Tools
- Audio Tools
- Download from Link
- Developer Tools
- Everyday Utilities
- Favourites
- Recent Activity
- Settings

Each section must have its own dedicated page and searchable tool catalogue.

## 4. Homepage

Create a visually impressive homepage with:

- Animated Nexora Hub branding.
- Hero section with the tagline "Your Entire Digital Toolkit, One Place."
- Global tool search.
- Quick-access tool cards.
- Popular games.
- Frequently used tools.
- Favourite tools.
- Recently accessed tools.
- Category filters.
- Trending tools based on real usage, if analytics are enabled.
- Responsive footer with privacy policy, terms, contact and about pages.

Do not display fabricated user counts, download counts or ratings.

## 5. Games Section

Create an original browser-based gaming portal where users can play games without downloading applications.

### Word and puzzle games

1. Word Search
2. Word Guess
3. Crossword
4. Sudoku
5. Anagram Puzzle
6. Word Scramble
7. Hangman
8. Number Merge
9. Sliding Puzzle
10. Memory Card Game

### Arcade and casual games

11. Snake
12. Brick Breaker
13. Endless Runner
14. Space Shooter
15. Flappy Runner
16. Bubble Shooter
17. Fruit Catcher
18. Reaction Time Challenge
19. Minesweeper
20. Classic Platformer

### Board and strategy games

21. Tic-Tac-Toe
22. Chess
23. Checkers
24. Connect Four
25. Solitaire

### Match and logic games

26. Original Match-3 Puzzle
27. Colour Sorting
28. Block Puzzle
29. Maze Escape
30. Tile Matching

All games must use original or appropriately licensed artwork, sounds, levels and branding.

### Gaming features

- Fully functional game mechanics.
- Multiple difficulty levels.
- Score tracking.
- Personal high scores.
- Pause, resume and restart.
- Sound and music controls.
- Touchscreen controls.
- Keyboard controls.
- Fullscreen mode.
- Game instructions.
- Offline support where possible.
- Local leaderboard.
- Achievements and progress.
- Save game progress using IndexedDB or LocalStorage.

Use HTML5 Canvas, JavaScript, Phaser.js or other free open-source gaming libraries.

## 6. PDF Tools Section

Develop working PDF utilities with a professional file-upload and conversion interface.

### PDF conversion

- JPG to PDF
- PNG to PDF
- WEBP to PDF
- Multiple Images to PDF
- PDF to JPG
- PDF to PNG
- PDF to WEBP
- PDF to Text
- Text to PDF
- Word to PDF
- Excel to PDF
- PowerPoint to PDF
- HTML to PDF
- Scanned PDF to Searchable PDF
- PDF to Word, with best-effort formatting preservation

### PDF management

- Merge PDFs
- Split PDF
- Extract PDF Pages
- Delete PDF Pages
- Reorder PDF Pages
- Rotate PDF
- Compress PDF
- Add Page Numbers
- Add Watermark
- Add Text
- Add Image
- Add Electronic Signature
- Protect PDF with Password
- Unlock PDF using an authorised password
- Preview PDF
- Convert PDF to Grayscale

Use libraries such as PDF.js, pdf-lib, jsPDF, Tesseract.js and suitable open-source backend utilities.

Clearly distinguish a simple electronic signature from a certificate-based digital signature.

## 7. Image Tools Section

Develop a complete image-processing platform.

### Image conversion

- JPG to PNG
- PNG to JPG
- JPG to WEBP
- WEBP to JPG
- WEBP to PNG
- PNG to WEBP
- BMP conversion
- TIFF conversion
- GIF conversion
- SVG to PNG
- HEIC to JPG
- ICO Generator
- AVIF conversion where supported

### Image editing

- Image Resizer
- Image Compressor
- Image Cropper
- Image Rotator
- Image Flipper
- Background Remover
- Background Colour Changer
- Image Filters
- Brightness Adjustment
- Contrast Adjustment
- Saturation Adjustment
- Blur Image
- Sharpen Image
- Image Watermark
- Text on Image
- Image Collage Maker
- Colour Picker
- Image Pixelator
- Remove Image Metadata
- Extract Image Metadata
- Image to Text using OCR
- Passport Size Photo Maker

### Image processing features

- Before-and-after comparison.
- Batch image processing.
- Custom dimensions.
- Aspect ratio locking.
- Quality adjustment.
- Image preview.
- Transparent background support.
- Individual and ZIP downloads.
- Estimated output file size.

Use Canvas API, Fabric.js, Cropper.js, browser-image-compression, Sharp, OpenCV.js and free locally executable AI models where appropriate.

Ensure that any background removal model and its dependencies permit the intended usage.

## 8. Document Tools Section

Create a dedicated document utility centre.

### Word tools

- Word to PDF
- DOCX to TXT
- TXT to DOCX
- DOCX to HTML
- HTML to DOCX
- Extract Text from Word
- Online Word Editor
- Word Document Generator
- Resume Builder

### Excel tools

- Excel to CSV
- CSV to Excel
- Excel to JSON
- JSON to Excel
- Excel to PDF
- CSV to JSON
- JSON to CSV
- Excel File Viewer
- Merge Spreadsheets
- Remove Duplicate Rows

### Presentation tools

- PowerPoint to PDF
- Presentation to Images
- Text to PowerPoint
- Presentation Generator
- PowerPoint Viewer

### Text tools

- Word Counter
- Character Counter
- Sentence Counter
- Case Converter
- Remove Duplicate Lines
- Find and Replace
- Text Formatter
- Remove Extra Spaces
- Text Comparison
- Markdown Editor
- Markdown to HTML
- Markdown to PDF

Use LibreOffice Headless, Mammoth.js, docx, ExcelJS, SheetJS Community Edition and PptxGenJS.

Use server-side processing for conversions that cannot be performed reliably inside a browser.

## 9. Video Tools Section

Provide practical video processing utilities.

- Video Compressor
- Video Trimmer
- Video Cropper
- Video Resizer
- Video Rotator
- Merge Videos
- MP4 to WEBM
- WEBM to MP4
- Video to GIF
- GIF to Video
- Extract Audio from Video
- Remove Audio from Video
- Video Thumbnail Generator
- Video Speed Changer
- Extract Video Frames
- Add Text to Video
- Add Watermark to Video

Use FFmpeg and FFmpeg.wasm.

For large videos, provide a backend processing option with reasonable file-size and processing limits.

Display actual conversion progress and allow users to cancel processing.

## 10. Audio Tools Section

Provide the following audio utilities:

- MP3 Converter
- WAV Converter
- OGG Converter
- FLAC Converter
- M4A Converter
- Audio Cutter
- Audio Merger
- Audio Compressor
- Volume Booster
- Audio Speed Changer
- Fade In and Fade Out
- Voice Recorder
- Audio Waveform Viewer
- Audio Metadata Editor
- Ringtone Maker

Use FFmpeg, Web Audio API, MediaRecorder API and WaveSurfer.js.

## 11. Download From Link

Create a dedicated media downloader page.

Users should be able to paste a supported URL and download publicly accessible or otherwise authorised media directly to their devices.

### Supported downloads

- Direct image links
- Direct video links
- Direct audio links
- PDF links
- ZIP files
- Publicly accessible documents
- Public-domain media
- Openly licensed media
- User-owned content
- Media from platforms offering authorised download APIs or mechanisms

### Downloader interface

- URL input field.
- Analyse Link button.
- File name detection.
- File type detection.
- File size detection, when available.
- Media preview.
- Available format selection.
- Available quality selection.
- Real download progress.
- Download button.
- Cancel download.
- Clear error messages.

Do not promise that every URL can be downloaded. Some websites restrict downloads, require authentication or protect their media.

Do not bypass DRM, paywalls, authentication, platform download restrictions or copyright protections.

### Security requirements

- Allow only valid HTTP and HTTPS URLs.
- Implement SSRF protection.
- Block private IP addresses and localhost.
- Block cloud metadata endpoints.
- Validate URLs after every redirect.
- Prevent DNS rebinding attacks.
- Enforce download size limits.
- Implement connection and processing timeouts.
- Validate content types.
- Prevent malicious file execution.
- Apply rate limiting.

Use native streaming HTTP requests and authorised platform APIs where applicable.

## 12. Developer Tools Section

Create a dedicated toolkit for software engineers.

### JSON and XML tools

- JSON Formatter
- JSON Validator
- JSON Minifier
- JSON to XML
- XML to JSON
- XML Formatter
- YAML to JSON
- JSON to YAML
- CSV to JSON

### Encoding and decoding

- Base64 Encode and Decode
- URL Encode and Decode
- HTML Encode and Decode
- JWT Decoder
- Hexadecimal Converter
- Binary Converter
- Unicode Converter
- Hash Generator
- UUID Generator

### Code utilities

- JavaScript Formatter
- HTML Formatter
- CSS Formatter
- SQL Formatter
- Code Minifier
- Code Comparison
- Regex Tester
- Markdown Previewer
- Cron Expression Generator
- Timestamp Converter
- Unix Timestamp Generator
- CSS Gradient Generator
- CSS Box Shadow Generator
- Colour Palette Generator
- JavaScript Playground
- HTML and CSS Playground
- API Request Tester

Use Monaco Editor, Prettier, sql-formatter, js-yaml, Crypto API and appropriate open-source libraries.

Run executable user code in an isolated environment. Never execute untrusted code directly on the production server.

## 13. Everyday Utilities

Add the following utilities:

- QR Code Generator
- QR Code Scanner
- Barcode Generator
- Password Generator
- Password Strength Checker
- Scientific Calculator
- Age Calculator
- EMI Calculator
- Percentage Calculator
- Unit Converter
- Temperature Converter
- Date Difference Calculator
- Stopwatch
- Countdown Timer
- Random Number Generator
- Random Name Picker
- Online Notepad
- Screen Recorder
- Camera Capture
- Pomodoro Timer
- Internet Speed Tester using controlled or authorised endpoints

## 14. User Account System

The website must allow users to access most tools without creating an account.

An optional account system may provide:

- Registration and login.
- User profile.
- Favourite tools.
- Game progress.
- High scores.
- Achievements.
- Personal preferences.
- Activity history.

Never save uploaded documents, images, videos or download URLs to a user account without explicit permission.

Use secure password hashing, session management and authentication.

## 15. File Processing Experience

Every file-related tool should follow a consistent workflow:

1. Select or drag and drop files.
2. Preview uploaded files.
3. Configure processing options.
4. Start conversion.
5. Display actual processing progress.
6. Preview processed output when supported.
7. Download the generated file.
8. Automatically remove temporary files.

Additional requirements:

- Batch processing.
- Multiple file uploads.
- File type validation.
- File size validation.
- ZIP export.
- Cancel processing.
- Retry failed processing.
- Meaningful error messages.
- Automatic temporary file cleanup.

Process files inside the user's browser whenever possible to improve privacy and minimise server costs.

## 16. Recommended Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Motion
- Lucide Icons
- shadcn/ui
- Zustand
- TanStack Query

### Backend

- Java 21
- Spring Boot
- Spring Security
- REST APIs
- Maven
- Spring Data JPA
- Optional Python worker services for specialised AI processing

### Database

- SQLite for lightweight local development
- PostgreSQL for production
- IndexedDB for browser-based storage
- LocalStorage for preferences

### Processing engines

- FFmpeg
- LibreOffice Headless
- PDF.js
- pdf-lib
- Tesseract.js
- OpenCV
- Apache POI
- Apache PDFBox
- Apache Tika
- Sharp, if a Node.js processing worker is used
- ImageMagick with a restrictive security policy

Use only compatible, maintained versions of libraries and verify their licences before production deployment.

## 17. Application Architecture

Use a modular architecture with separate components for:

- Frontend application
- Authentication
- PDF processing
- Document processing
- Image processing
- Video processing
- Audio processing
- URL downloading
- Games
- Developer utilities
- File management
- Background processing
- Database

Implement asynchronous background jobs for resource-intensive operations.

Expose processing status through polling, Server-Sent Events or WebSockets.

Ensure the application can cancel jobs and recover gracefully from processing errors.

## 18. Security and Privacy

Implement production-grade security.

- HTTPS
- Secure authentication
- Rate limiting
- CSRF protection where applicable
- XSS protection
- SQL injection prevention
- Content Security Policy
- Secure HTTP headers
- Restricted CORS configuration
- File signature validation
- Upload size restrictions
- File-processing sandboxing
- Archive bomb protection
- SSRF protection
- Dependency vulnerability scanning
- Automatic temporary file cleanup
- Resource consumption limits
- Secure error handling

Never expose passwords, tokens or API keys in frontend code.

Do not execute uploaded files, document macros or embedded scripts.

Prefer browser-side processing for confidential documents.

## 19. SEO and Performance

- Individual SEO-friendly URLs for every tool.
- Unique titles and meta descriptions.
- Open Graph metadata.
- Structured data where appropriate.
- XML sitemap.
- Robots.txt.
- Lazy loading.
- Code splitting.
- Optimised assets.
- Progressive Web App support.
- Installable website.
- Offline availability for compatible utilities and games.
- Fast initial loading.

Load resource-intensive libraries such as FFmpeg and OCR engines only when the corresponding tool is opened.

## 20. Free Deployment Strategy

Use free tools and infrastructure wherever practical.

- GitHub for source control.
- GitHub Actions for CI/CD.
- Cloudflare Pages or GitHub Pages for static frontend hosting.
- Free-tier backend hosting for lightweight APIs, subject to provider limits.
- PostgreSQL free-tier service or locally hosted database.
- Docker and Docker Compose for local deployment.
- Let's Encrypt for free SSL certificates when self-hosting.

Heavy document conversion, media processing and background removal may exceed free hosting limits.

Design the system to maximise browser-side processing and provide an optional self-hosted backend for intensive tasks.

Do not introduce any paid service without explicitly explaining why it is required and offering alternatives.

## 21. Testing Requirements

- Unit testing.
- Integration testing.
- API testing.
- End-to-end testing using Playwright.
- Responsive UI testing.
- Game functionality testing.
- File conversion accuracy testing.
- Security testing.
- Invalid file testing.
- Large file testing.
- Performance testing.

Verify each tool with real test files. Ensure generated files can be opened successfully in standard applications.

## 22. Development Deliverables

Generate:

- Complete frontend source code.
- Complete backend source code.
- Working games.
- Functional conversion tools.
- Processing worker services where required.
- Database schema.
- REST API documentation.
- Swagger/OpenAPI integration.
- Dockerfile.
- Docker Compose configuration.
- Environment configuration template.
- Installation guide.
- Deployment guide.
- Test cases.
- README.md.
- Third-party licence documentation.

## 23. Final Instructions

Build the application feature by feature.

Do not stop after creating the homepage or visual interface.

Every advertised feature must have an actual working implementation. If a feature cannot be implemented using the selected free resources, clearly mark it as unavailable until implemented.

Maintain consistent premium UI design across every page.

Use reusable components, clean code, modular architecture and proper documentation.

The final product should be a professional, scalable, secure and fully functional all-in-one digital platform.