# Nexora Hub

Local preview for trusted users. The original requirements are in [brief.md](brief.md). The catalogue includes 195 accessible tools and games, with 22 distinct requests marked unavailable. Several tools implement a limited variant. This build needs additional work before public deployment.

## Run on Windows

The Vite build writes a root-deployable site to `dist/`. The local Flask entry point also serves that build.

```powershell
npm install
npm run build
.\.venv\Scripts\python.exe app.py
```

For React hot reload, run the Vite dev server in a separate terminal:

```powershell
npm run dev
```

Vite runs on `http://127.0.0.1:5173` and proxies Flask API/static requests to port `8000`; keep `python app.py` running separately.

```powershell
npm test
npm run build
```

Use Python 3.12. In this prepared folder run `python app.py` from PowerShell, then open [Nexora Hub](http://127.0.0.1:8000/). Keep the terminal running. Ctrl+C stops it. The local .vendor directory supplies dependencies missing from this machine. A fresh checkout uses the following commands.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Use the origin root. Opening index.html directly will not work. Set HOST, PORT and TRUSTED_HOSTS as process environment variables if needed. The sample .env file is reference only. Defaults bind to IPv4 loopback on port 8000. For Docker use `docker compose up --build` with the native server stopped. The container configuration keeps the published port on loopback, limits memory and CPU, and uses temporary storage. Container support is unverified.

## Components and storage

- Flask and Waitress serve the ES modules and job API. The user interface uses native browser APIs and Lucide. No Node build or external service keys are required.
- static/catalog.json stores categories in order. static/unavailable.json lists disabled zero-based indexes. Keep both files and the tool handlers synchronized. Running catalog.py regenerates the catalogue from brief.md.
- static/app.js handles navigation, Ctrl+K, filters and local favourites. static/tools.js manages uploads and direct links. static/utility.js runs browser utilities. The game modules share controls and local high scores.
- worker.py runs in a subprocess for each conversion. Files use random temporary directories. Jobs are limited to three concurrent processes and 150 seconds each. Submission is capped at 120 per minute per server and about 100 MB per request. Outputs expire five minutes after processing. Cleanup requires the server to remain running. Abrupt shutdown can leave temporary files.
- No account system or database is enabled. The browser stores fav and recent as JSON arrays, counts as a JSON object, theme and note as strings, and best plus the game index as numeric text. Clear site data to erase everything. Settings clears activity only. Documents and link URLs are never written to account storage.
- The service worker caches the shell, catalogues and game modules. Server processing requires a connection. Camera, screen and microphone capture need a supported browser, permissions and localhost or HTTPS.

## API

Import [openapi.json](openapi.json) into an OpenAPI 3 viewer. With the server running the same file is available at [/openapi.json](http://127.0.0.1:8000/openapi.json).

Send multipart form fields to POST /api/jobs with header X-Nexora set to 1. The PDF merge operation uses g=1 and i=15. Supply one file part per PDF under the repeated name file. For QR generation use g=8, i=0 and text. See static/tools.js for operation-specific fields a and b. Only server-side tools use the API.

Poll GET /api/jobs/{id}. The response contains status running, done or failed. The progress field shows elapsed media position or completed units where available. For a completed job append ?download=1 to fetch the attachment. DELETE /api/jobs/{id} stops an active worker. Treat job IDs as private bearer credentials.

## Coverage and limitations

- The category pages list unavailable items below the active tools. These include Office, HTML and Markdown PDF rendering, searchable PDF, SVG and HEIC imports, image OCR, full Word editing, resumes, PowerPoint viewing and rasterisation, text and watermark overlays for video, HTML and CSS formatters, code minification, playgrounds, API testing and internet speed testing.
- PDF to Word preserves extracted text only. PDF preview shows page one. Grayscale rendering rasterises pages. Typed PDF overlays are basic. Signatures place an image on every page and carry no certificate or identity verification. Text rendering has limited font coverage.
- Image background removal uses the top-left colour and a fixed tolerance. Image exports use the first frame. Compression can increase size. Batch results are delivered as ZIP where supported. Some workflows only accept one input. Media merging requires compatible streams. Video merging needs audio on every clip. Output size caps can shorten long media.
- Spreadsheets use first-sheet values. Word conversions focus on paragraphs. Presentations use simple title and body slides. Markdown previews strip active elements. Treat exported HTML, PDFs and other documents as untrusted. The password meter is a heuristic. Some calculations and converters support limited units, formats and ranges.
- Download from Link fetches direct media URLs server-side and resolves supported public video pages, including public Instagram Reels. Downloads are limited to 50 MB. Some providers may require login or block automated access; private content and DRM-protected media are not supported.
- All 30 game titles have implementations. Several are small variants with one level, limited word sets, local multiplayer or simplified rules. Chess auto-promotes to queens. The selection called Popular Games is editorial. High scores are local. Saved mid-game sessions, achievements, full leaderboards, audio and difficulty choices remain unfinished.
- The contact page needs operator details. There is no public analytics service, account sync, external hosting configuration or migration schema.

## Tests

Run the server and install requests and playwright in the test environment. Browser scripts use installed Microsoft Edge. Run `python check.py` for selected output content and invalid PDF checks, `python sweep.py` for conversion smoke tests, `python extras.py` for merging and QR checks, `python browser.py` for search and mobile flow, `python verify.py` for cancellation, browser downloads and game moves, and `python routes.py` for mobile route and offline checks. Tests assume the default origin. Run sequentially to avoid rate limits.

## Hosting

GitHub Pages and a static Hostinger deployment only serve files. They cannot run this Flask application, its conversion workers, or its video downloader. The tools submit jobs to `/api/jobs`, so the frontend and Flask API must be served from the same origin.

To make the tools work in production, deploy the full application using the repository's Dockerfile to a container platform such as Azure Container Apps, Google Cloud Run, or a Docker-compatible PaaS. The image builds the Vite frontend and runs Flask/Waitress, serving both the site and API. Configure HTTPS, the platform's listening port, and `TRUSTED_HOSTS` as a comma-separated list of the hostnames users will visit (for example, the platform hostname and your custom domain, with no spaces). Point the domain to that service; do not keep serving the site as an unrelated static deployment. The GitHub Pages workflow remains a static-only build and does not provide the API.

### Deploy on Render

1. In Render, create a **Web Service** and connect this GitHub repository. Select **Docker** as the runtime and use the repository root as the Docker context.
2. Set `TRUSTED_HOSTS` in the service's environment variables to the exact Render hostname shown after creation, plus the custom domain(s) you plan to use, comma-separated with no spaces. For example: `your-service.onrender.com,thetecheghazi.com,www.thetecheghazi.com`. Save changes and wait for the service to redeploy.
3. Open the Render service URL and test a tool such as Merge PDFs. Since the app and API are on the same origin, requests to `/api/jobs` should reach Flask.
4. In Render's **Custom Domains** settings, add the domain and follow the DNS records Render displays in Hostinger's DNS settings. Wait until Render reports the domain and HTTPS certificate are ready before relying on it.
5. Once the custom domain opens the Render service correctly, stop using the separate static `public_html` build for that domain. Keep GitHub Pages if desired; it remains a static demo and its server-backed tools need an API.

Choose a paid instance with enough memory for file processing; large PDFs, images, and videos can require substantial CPU, RAM, and temporary disk. The app keeps active job state in memory and temporary files on the instance, so an instance restart will interrupt active conversions. This project is not hardened for unrestricted public hosting; configure quotas/abuse protection and review the public deployment risks before launch.

For local Docker testing, build and run the image with `docker build -t nexorahub .` and `docker run --rm -p 8000:8000 -e TRUSTED_HOSTS=localhost,127.0.0.1 nexorahub`, then open `http://127.0.0.1:8000`. The app reads the container platform's `PORT` environment variable when deployed.

For static hosting such as Hostinger, run `npm run build` and publish the **contents** of `dist/` to the domain's document root (for example, `public_html`). The root-based build is included in `dist/` so Git deployments without a Node build step can publish that directory; otherwise, upload its contents to `public_html`. The build defaults to `/` as its asset base and includes the site's `static/` files. The GitHub Pages workflow sets `VITE_BASE=/Game/` for the project-site URL. A static deployment does not run Flask, so server-backed tools such as downloads and conversions require a separately hosted Flask API. Configure the host to serve `index.html` as the fallback for client-side routes.

This project is currently intended for trusted local use and is not ready for unrestricted public hosting. Before opening it to the internet, isolate conversion and media-download workers, add authentication or strict per-client quotas/rate limits to resource-intensive endpoints, and set request/execution limits and abuse monitoring. The current request throttling is per process, not per client.

## Deployment boundary

Use trusted local inputs only until the deployment boundary above is addressed. Before public exposure, isolate each worker in a disposable sandbox with restricted network and filesystem access, add malware and parser protections, test archive and decompression limits, and implement cleanup after crashes. Review browser resource exhaustion risks including regular expressions. Configure trusted proxy and host handling, access controls, monitoring, dependency audits and licence review. Run load, accessibility, cross-browser and adversarial tests and verify conversion fidelity with representative real documents. See [third-party notes](THIRD_PARTY.md).
