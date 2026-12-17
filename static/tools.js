import { utility } from "./utility.js";
export default function (work, g, i, title, toast) {
  const $ = (s) => work.querySelector(s),
    id = g + "-" + i;
  if (g === 6) return downloader(work);
  const textMode =
    (g >= 7 && id !== "8-1") || (g === 3 && [7, 21, 22, 33, 34].includes(i));
  if (
    (g === 7 && ![6, 7, 18, 21, 25].includes(i)) ||
    (g === 8 && ![0, 1, 2].includes(i)) ||
    (g === 3 && i >= 24 && i < 33) ||
    id === "5-11"
  )
    return utility(work, g, i, title, toast);
  const options = {
    "1-17": "Pages in order, separated by commas|1",
    "1-18": "Pages to delete|1",
    "1-19": "New page order|2,1",
    "1-20": "Clockwise degrees (multiples of 90)|90",
    "1-23": "Watermark|Draft",
    "1-24": "Centred text|Hello",
    "1-27": "New password",
    "1-28": "Current password",
    "2-13": "Width in pixels|800|Height (blank preserves ratio)",
    "2-14": "JPEG quality (1–95)|75",
    "2-15": "Left, top, width, height|0,0,100,100",
    "2-16": "Clockwise degrees|90",
    "2-19": "Background colour|#FFFFFF",
    "2-21": "Brightness multiplier|1.3",
    "2-22": "Contrast multiplier|1.3",
    "2-23": "Saturation multiplier|1.3",
    "2-24": "Blur radius|4",
    "2-26": "Watermark|Sample",
    "2-27": "Centred text|Hello",
    "2-30": "Block size|12",
    "4-2": "Centre crop width,height|320,240",
    "4-3": "Width|640",
    "4-12": "Time in seconds|0",
    "4-13": "Speed (0.5–2)|1.5",
    "4-14": "Seconds per frame (up to 100 frames)|2",
    "5-8": "Volume multiplier|1.5",
    "5-9": "Speed (0.5–2)|1.5",
    "5-13": "Track title|Untitled",
  };
  if (["4-1", "5-5", "5-14"].includes(id))
    options[id] = "Start in seconds|0|Duration in seconds|10";
  const [a, v, b, w] = (options[id] || "").split("|");
  const multi =
    ["1-25", "1-26", "4-5", "5-6"].includes(id) ||
    g === 2 ||
    (g === 1 && (i < 4 || i === 15)) ||
    id === "3-17";
  const hint =
    {
      "1-25":
        "Select PDF first, then an image for the lower right of each page.",
      "1-26":
        "Select PDF first, then a signature image. Simple electronic mark on every page, not certificate-based.",
      "3-4": "Extracts plain text only.",
      "4-5": "Use matching dimensions and audio on every clip.",
      "5-6": "Select two or more audio files.",
      "1-14": "Extracts text only. Layout and scanned pages are unsupported.",
      "1-29": "First page preview",
      "2-18":
        "Removes colours close to the top-left pixel. Best for flat backgrounds.",
      "2-19": "Replaces the top-left background colour.",
      "2-34": "35 × 45 mm at 300 dpi. Check local requirements.",
      "3-21": "Separate slides with blank lines. First line becomes the title.",
      "3-22": "Separate slides with blank lines. First line becomes the title.",
      "3-16": "First sheet as CSV",
      "3-33": "Edit Markdown and export HTML source.",
      "7-25": "Preview HTML source. Scripts do not run.",
    }[id] || "";
  const accept = ["1-25", "1-26"].includes(id)
    ? ".pdf,image/*"
    : id === "8-1"
      ? "image/*"
      : id === "3-4"
        ? ".html"
        : g === 1
          ? i < 4
            ? "image/*"
            : i === 8
              ? ".txt"
              : ".pdf"
          : g === 2
            ? "image/*"
            : g === 4
              ? "video/*,image/gif"
              : g === 5
                ? "audio/*"
                : i === 2
                  ? ".txt"
                  : i < 9
                    ? ".docx"
                    : [10, 14].includes(i)
                      ? ".csv"
                      : [12, 15].includes(i)
                        ? ".json"
                        : ".xlsx";
  work.innerHTML =
    "<p>" +
    hint +
    " Processed on this server. 100 MB total limit.</p><form>" +
    (textMode
      ? '<textarea name="text" aria-label="Input" placeholder="Enter text…" required></textarea>'
      : '<label class="drop">Drop ' +
        accept +
        " here or select " +
        (multi ? "files" : "a file") +
        '<input type="file" required name="file" accept="' +
        accept +
        '" ' +
        (multi ? "multiple" : "") +
        '></label><div id="before"></div>') +
    (a
      ? "<label>" +
        a +
        '<input type="' +
        (a.includes("password") ? "password" : "text") +
        '" name="a" required value="' +
        (v || "") +
        '"></label>'
      : "") +
    (b
      ? "<label>" + b + '<input name="b" value="' + (w || "") + '"></label>'
      : "") +
    '<div class="line"><button class="primary btn" id="run">Process</button><button type="button" class="btn" id="cancel" disabled>Cancel</button></div></form><p role="status"></p><div id="after"></div>';
  const form = $("form"),
    input = $("[type=file]"),
    status = $("[role=status]"),
    out = $("#after");
  if (input) {
    $(".drop").ondragover = (e) => e.preventDefault();
    $(".drop").ondrop = (e) => {
      e.preventDefault();
      input.files = e.dataTransfer.files;
      input.onchange();
    };
    input.onchange = () => {
      const el = $("#before");
      el.textContent = Array.from(input.files, (f) => f.name).join(", ");
      if (input.files.length) preview(el, input.files[0]);
      if (id === "2-29") {
        const img = el.querySelector("img");
        if (img)
          img.onclick = (e) => {
            const c = document.createElement("canvas").getContext("2d");
            c.drawImage(
              img,
              -Math.floor((e.offsetX * img.naturalWidth) / img.width),
              -Math.floor((e.offsetY * img.naturalHeight) / img.height),
            );
            status.textContent =
              "#" +
              Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3), (n) =>
                n.toString(16).padStart(2, "0"),
              ).join("");
          };
      }
    };
  }
  if (id === "2-29") {
    $(".line").remove();
    status.textContent = "Select an image and click a pixel.";
    return;
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    data.set("g", g);
    data.set("i", i);
    if (
      input &&
      Array.from(input.files).reduce((s, f) => s + f.size, 0) > 100000000
    ) {
      toast("Maximum 100 MB");
      return;
    }
    $("#run").disabled = true;
    $("#cancel").disabled = false;
    let url,
      cancelled = false;
    $("#cancel").onclick = () => {
      cancelled = true;
      status.textContent = "Cancelling…";
    };
    out.innerHTML = "<progress></progress>";
    status.textContent = "Uploading…";
    try {
      let r = await fetch("/api/jobs", {
        method: "POST",
        headers: { "X-Nexora": "1" },
        body: data,
      });
      if (!r.ok)
        throw Error(
          "Upload failed (" + r.status + "). Check limits and retry.",
        );
      url = "/api/jobs/" + (await r.json()).id;
      while (!cancelled) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        const job = await (await fetch(url)).json();
        if (job.status === "failed") throw Error(job.error);
        if (job.status === "done") {
          const response = await fetch(url + "?download");
          if (!response.ok) throw Error("Output expired or unavailable");
          const blob = await response.blob();
          if (cancelled) break;
          out.replaceChildren();
          status.textContent =
            "Ready • " + job.size.toLocaleString() + " bytes";
          preview(out, blob);
          save(out, blob, job.file);
          if (/\.(json|txt|csv|html|yaml)$/.test(job.file)) {
            let p = document.createElement("pre");
            p.textContent = (await blob.text()).slice(0, 50000);
            if (job.file.endsWith(".html")) {
              const display = document.createElement("article");
              const doc = new DOMParser().parseFromString(
                p.textContent,
                "text/html",
              );
              function render(src, dest) {
                for (let child of src.childNodes) {
                  if (child.nodeType === 3)
                    dest.append(document.createTextNode(child.textContent));
                  else if (child.nodeType === 1) {
                    const tag = child.localName;
                    if (
                      ["script", "style", "iframe", "object", "embed"].includes(
                        tag,
                      )
                    )
                      continue;
                    const node = document.createElement(
                      [
                        "h1",
                        "h2",
                        "h3",
                        "h4",
                        "h5",
                        "h6",
                        "p",
                        "ol",
                        "ul",
                        "li",
                        "em",
                        "strong",
                        "blockquote",
                        "pre",
                        "code",
                        "br",
                        "hr",
                      ].includes(tag)
                        ? tag
                        : "span",
                    );
                    render(child, node);
                    dest.append(node);
                  }
                }
              }
              render(doc.body, display);
              out.append(display);
            }
            out.append(p);
          }
          return;
        }
        status.textContent = "Processing… " + job.progress;
      }
      await fetch(url, { method: "DELETE" });
      throw Error("Cancelled");
    } catch (err) {
      status.textContent = err.message;
      out.replaceChildren();
    } finally {
      $("#run").disabled = false;
      $("#cancel").disabled = true;
    }
  };
}
function preview(el, blob) {
  let tag = { image: "img", audio: "audio", video: "video" }[
    blob.type.split("/")[0]
  ];
  if (tag) {
    let node = document.createElement(tag);
    node.src = URL.createObjectURL(blob);
    node.controls = true;
    el.append(document.createElement("br"), node);
  }
}
function save(el, blob, name) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.textContent = "Download " + name;
  a.className = "btn primary";
  el.append(a);
}
function downloader(el) {
  el.innerHTML =
    '<p>Use authorised direct HTTPS links that allow browser access. Original quality only, up to 50 MB.</p><input type="url" placeholder="https://" aria-label="Media URL"><div class="line"><button class="primary btn">Analyse Link</button><button class="btn">Cancel</button></div><p role="status"></p><div id="file"></div>';
  const [start, cancel] = el.querySelectorAll("button"),
    status = el.querySelector("[role=status]"),
    out = el.querySelector("#file");
  start.onclick = async () => {
    const c = new AbortController(),
      timer = setTimeout(() => c.abort(), 60000);
    cancel.onclick = () => c.abort();
    start.disabled = true;
    out.replaceChildren();
    try {
      let u = new URL(el.querySelector("input").value);
      if (
        u.protocol !== "https:" ||
        u.username ||
        u.password ||
        !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname) ||
        /\.(local|internal|localhost)$/.test(u.hostname)
      )
        throw Error("Use a public HTTPS domain.");
      status.textContent = "Checking link…";
      const r = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Nexora": "1" },
        body: JSON.stringify({ url: u.href }),
        signal: c.signal,
      });
      if (!r.ok) {
        const message =
          r.status === 413 ? "File exceeds the 50 MB limit." :
          r.status === 415 ? "Unsupported file type." :
          r.status === 400 ? "Use a public HTTPS domain." :
          r.status === 403 ? "This video requires a login or is unavailable." :
          r.status === 422 ? "This video could not be downloaded. The page may be private or the link may be expired." :
          "Download could not be accessed.";
        throw Error(message);
      }
      const type = r.headers.get("content-type")?.split(";")[0],
        blob = await r.blob(),
        bytes = blob.size,
        ext = type.split("/")[1],
        disposition = r.headers.get("content-disposition") || "",
        filenameMatch = disposition.match(/filename="([^"]+)"/),
        filename = filenameMatch ? filenameMatch[1] :
          (u.pathname.split("/").pop().split(".")[0] || "file") + "." + ext;
      status.textContent = type + " • " + bytes + " bytes • Original";
      preview(out, blob);
      save(out, blob, filename);
    } catch (e) {
      status.textContent =
        e.name === "TypeError"
          ? "Invalid or restricted link. Check browser access and redirects."
          : e.message;
    } finally {
      clearTimeout(timer);
      start.disabled = false;
    }
  };
}
