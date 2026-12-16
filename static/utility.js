export function utility(el, g, i, t, toast) {
  const $ = (s) => el.querySelector(s),
    btn = '<button class="btn primary">Run</button>',
    area = '<textarea aria-label="Input" placeholder="Enter text…"></textarea>';
  if (g === 8 && i === 16) {
    el.innerHTML = area + "Saved in this browser";
    $("textarea").value = localStorage.note || "";
    $("textarea").oninput = (e) => (localStorage.note = e.target.value);
    return;
  }
  if (g === 8 && [12, 13, 19].includes(i)) {
    el.innerHTML =
      (i === 13
        ? '<label>Seconds<input type="number" min="1" value="60"></label>'
        : "") +
      '<h2></h2><div class="line">' +
      btn +
      '<button class="btn">Reset</button></div>';
    let timer,
      start,
      total = 0;
    function show() {
      const elapsed = total + (timer ? performance.now() - start : 0),
        ms =
          i === 12
            ? elapsed
            : Math.max(
                0,
                (i === 19 ? 1500 : Number($("input").value)) * 1000 - elapsed,
              );
      $("h2").textContent = (ms / 1000).toFixed(2) + " s";
      if (!ms && timer && i !== 12) {
        clearInterval(timer);
        timer = null;
        $("button").textContent = "Run";
        toast("Time is up");
      }
    }
    $("button").onclick = () => {
      if (timer) {
        total += performance.now() - start;
        clearInterval(timer);
        timer = null;
      } else {
        start = performance.now();
        timer = setInterval(show, 40);
      }
      $("button").textContent = timer ? "Pause" : "Run";
    };
    $("button:last-child").onclick = () => {
      clearInterval(timer);
      timer = null;
      total = 0;
      $("button").textContent = "Run";
      show();
    };
    if ($("input")) $("input").oninput = show;
    show();
    return;
  }
  if (g === 5 || (g === 8 && [17, 18].includes(i))) {
    el.innerHTML =
      btn + "<p></p><video muted playsinline autoplay></video><div></div>";
    let stream,
      rec,
      chunks = [];
    $("button").onclick = async () => {
      try {
        if (!stream) {
          stream = await (g === 5
            ? navigator.mediaDevices.getUserMedia({ audio: true })
            : i === 17
              ? navigator.mediaDevices.getDisplayMedia({ video: true })
              : navigator.mediaDevices.getUserMedia({ video: true }));
          $("video").srcObject = stream;
          if (i !== 18) {
            rec = new MediaRecorder(stream);
            chunks = [];
            rec.ondataavailable = (e) => chunks.push(e.data);
            rec.onstop = () =>
              download(
                new Blob(chunks, { type: rec.mimeType }),
                rec.mimeType.includes("mp4") ? "mp4" : "webm",
              );
            rec.start();
            stream.getTracks()[0].onended = () => {
              if (stream) $("button").click();
            };
          }
          $("button").textContent = i === 18 ? "Capture" : "Stop";
        } else {
          if (i === 18) {
            let c = document.createElement("canvas"),
              v = $("video");
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            c.getContext("2d").drawImage(v, 0, 0);
            c.toBlob((b) => download(b, "png"));
          } else if (rec.state !== "inactive") rec.stop();
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
          $("button").textContent = "Run";
        }
      } catch (e) {
        $("p").textContent = e.message;
      }
    };
    function download(b, ext) {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "capture." + ext;
      a.textContent = "Download recording";
      $("div").replaceChildren(a);
    }
    return;
  }
  const hints = {
    3: "Enter JSON. Converts to a typed XML tree.",
    4: "Converts element names and text to JSON.",
    27: "Enter ISO date or Unix seconds",
    26: "Daily time HH:MM or interval in minutes (1–59)",
    29: "Two CSS colours separated by a comma",
    30: "Offset X, offset Y, blur in pixels separated by commas",
    24: "Enter text and a regular expression without delimiters",
    12: "Payload only, signature is not verified",
  };
  const everyday = {
    5: "Use + - * / ^, parentheses, pi, sqrt, sin, cos, tan or log (radians)",
    3: "Password length (8–128)",
    4: "Password (local estimate)",
    6: "Birth date YYYY-MM-DD",
    7: "Principal, annual interest %, months",
    8: "Percentage, amount",
    9: "Metres",
    10: "Celsius",
    11: "Two dates YYYY-MM-DD separated by commas",
    14: "Minimum, maximum integers",
    15: "One name per line",
  };
  const compare = t.includes("Comparison"),
    reverse = g === 7 && [9, 10, 11, 13, 14, 15].includes(i);
  el.innerHTML =
    "<p>" +
    (g === 8 ? everyday[i] || "" : g === 7 ? hints[i] || "" : "") +
    "</p>" +
    (g === 7 && [17, 28, 31].includes(i) ? "" : area) +
    (compare
      ? area.replace("Input", "Second text")
      : reverse
        ? '<select aria-label="Operation"><option>Encode</option><option>Decode</option></select>'
        : t === "Case Converter"
          ? '<select aria-label="Case"><option>Upper</option><option>Lower</option></select>'
          : t === "Find and Replace"
            ? '<input placeholder="Find"><input placeholder="Replace with">'
            : t === "Regex Tester"
              ? '<input placeholder="Pattern">'
              : "") +
    btn +
    '<pre aria-live="polite"></pre><button class="btn">Copy output</button>';
  $("button:last-child").onclick = async () => {
    await navigator.clipboard.writeText($("pre").textContent);
    toast("Copied");
  };
  $("button").onclick = async () => {
    try {
      $("pre").textContent = await run($("textarea")?.value || "");
    } catch (e) {
      $("pre").textContent = e.message;
    }
  };
  const bytes = (s) => new TextEncoder().encode(s),
    decode = (a) => new TextDecoder().decode(Uint8Array.from(a)),
    hex = (a) => Array.from(a, (n) => n.toString(16).padStart(2, "0")).join("");
  const rand = (n) =>
    Math.floor(
      (crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * n,
    );
  async function run(s) {
    const lines = s.split("\n"),
      other = $("textarea+textarea")?.value.split("\n"),
      rev = $("select")?.selectedIndex;
    if (compare)
      return (
        Array.from({ length: Math.max(lines.length, other.length) }, (_, j) =>
          lines[j] === other[j]
            ? ""
            : j + 1 + " − " + (lines[j] ?? "") + "\n  + " + (other[j] ?? ""),
        )
          .filter(Boolean)
          .join("\n") || "Identical"
      );
    if (g === 3)
      return [
        () => s.trim().split(/\s+/).filter(Boolean).length,
        () => [...s].length,
        () => s.split(/[.!?]+/).filter((x) => x.trim()).length,
        () => (rev ? s.toLowerCase() : s.toUpperCase()),
        () => [...new Set(lines)].join("\n"),
        () => s.replaceAll($("input").value, $("input+input").value),
        () =>
          lines
            .map((x) => x.trim())
            .filter(Boolean)
            .join("\n"),
        () => s.trim().replace(/\s+/g, " "),
      ][i - 24]();
    if (g === 8) {
      const [x, y, z] = s.split(",").map(Number);
      if (i === 3) {
        const chars =
          "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*-_";
        return Array.from(
          { length: Math.max(8, Math.min(x || 16, 128)) },
          () => chars[rand(chars.length)],
        ).join("");
      }
      if (i === 4)
        return s.length < 10 || new Set(s).size < 6
          ? "Weak"
          : s.length < 15
            ? "Moderate"
            : "Long • use a unique random password";
      if (i === 5) return calculate(s);
      if (i === 6) {
        let d = new Date(s + "T00:00:00"),
          now = new Date(),
          years = now.getFullYear() - d.getFullYear();
        d.setFullYear(now.getFullYear());
        if (isNaN(d)) throw Error("Check date");
        return years - Number(d > now) + " years";
      }
      if (i === 11) {
        const [a, b] = s.split(",").map((x) => Date.parse(x.trim()));
        if (!isFinite(a + b)) throw Error("Check dates");
        return Math.abs(a - b) / 86400000 + " days";
      }
      if (i === 15) {
        let names = lines.filter((x) => x.trim());
        return names[rand(names.length)] || "Add names";
      }
      if (
        !s.trim() ||
        !Number.isFinite(x) ||
        ([7, 8, 14].includes(i) && !Number.isFinite(y))
      )
        throw Error("Enter the requested numbers separated by commas");
      if (i === 7) {
        if (!(z > 0)) throw Error("Enter months");
        let r = y / 1200;
        return (r ? (x * r) / (1 - (1 + r) ** -z) : x / z).toFixed(2);
      }
      if (i === 8) return (x * y) / 100;
      if (i === 9)
        return x * 100 + " cm • " + x / 1000 + " km • " + x / 0.3048 + " ft";
      if (i === 10) return x * 1.8 + 32 + " °F • " + (x + 273.15) + " K";
      if (i === 14) return Math.min(x, y) + rand(Math.abs(x - y) + 1);
    }
    if (i < 3) {
      let obj = JSON.parse(s);
      return i === 1 ? "Valid JSON" : JSON.stringify(obj, null, i ? 0 : 2);
    }
    if (i === 3) {
      const doc = document.implementation.createDocument(null, "root");
      function fill(node, value) {
        node.setAttribute(
          "type",
          Array.isArray(value)
            ? "array"
            : value === null
              ? "null"
              : typeof value,
        );
        if (value && typeof value === "object")
          Object.entries(value).forEach(([k, v]) => {
            const child = doc.createElement("item");
            child.setAttribute("name", k);
            node.appendChild(child);
            fill(child, v);
          });
        else node.textContent = String(value);
      }
      fill(doc.documentElement, JSON.parse(s));
      return new XMLSerializer().serializeToString(doc);
    }
    if (i === 4 || i === 5) {
      let doc = new DOMParser().parseFromString(s, "application/xml");
      if (doc.querySelector("parsererror")) throw Error("Invalid XML");
      if (i === 4) {
        const read = (node) => ({
          name: node.tagName,
          attributes: Object.fromEntries(
            Array.from(node.attributes, (a) => [a.name, a.value]),
          ),
          children: Array.from(node.childNodes, (n) =>
            n.nodeType === 1 ? read(n) : n.textContent,
          ),
        });
        return JSON.stringify(read(doc.documentElement), null, 2);
      }
      let depth = 0;
      return new XMLSerializer()
        .serializeToString(doc)
        .replace(/>\s*</g, ">\n<")
        .split("\n")
        .map((l) => {
          if (/^<\//.test(l)) depth--;
          let line = "  ".repeat(Math.max(depth, 0)) + l;
          if (/^<\w/.test(l) && !/<\/|\/>$/.test(l)) depth++;
          return line;
        })
        .join("\n");
    }
    if (i === 9)
      return rev
        ? decode(Array.from(atob(s), (c) => c.charCodeAt(0)))
        : btoa(Array.from(bytes(s), (n) => String.fromCharCode(n)).join(""));
    if (i === 10) return rev ? decodeURIComponent(s) : encodeURIComponent(s);
    if (i === 11) {
      const node = document.createElement("textarea");
      if (rev) {
        node.innerHTML = s.replaceAll("<", "&lt;");
        return node.value;
      }
      node.textContent = s;
      return node.innerHTML.replaceAll('"', "&quot;");
    }
    if (i === 12)
      return JSON.stringify(
        JSON.parse(
          decode(
            Array.from(
              atob(s.split(".")[1].replaceAll("-", "+").replaceAll("_", "/")),
              (c) => c.charCodeAt(0),
            ),
          ),
        ),
        null,
        2,
      );
    if (i === 13 || i === 14) {
      let base = i === 13 ? 16 : 2,
        width = i === 13 ? 2 : 8;
      return rev
        ? decode(
            (
              s.replace(/\s/g, "").match(new RegExp(".{" + width + "}", "g")) ||
              []
            ).map((x) => parseInt(x, base)),
          )
        : Array.from(bytes(s), (n) =>
            n.toString(base).padStart(width, "0"),
          ).join(" ");
    }
    if (i === 15)
      return rev
        ? s.replace(/U\+([0-9a-f]+)/gi, (_, n) =>
            String.fromCodePoint(parseInt(n, 16)),
          )
        : Array.from(s, (x) => "U+" + x.codePointAt(0).toString(16)).join("");
    if (i === 16)
      return hex(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes(s))),
      );
    if (i === 17) return crypto.randomUUID();
    if (i === 24)
      return (
        [...s.matchAll(new RegExp($("input").value, "g"))]
          .map((m) => m.index + " " + m[0])
          .join("\n") || "No matches"
      );
    if (i === 26) {
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(s))
        return Number(s.slice(3)) + " " + Number(s.slice(0, 2)) + " * * *";
      if (/^[1-9]\d?$/.test(s) && Number(s) < 60) return "*/" + s + " * * * *";
      throw Error("Use HH:MM or minutes (1–59)");
    }
    if (i === 27)
      return /^\d+$/.test(s)
        ? new Date(+s * 1000).toISOString()
        : Math.floor(Date.parse(s) / 1000);
    if (i === 28) return Math.floor(Date.now() / 1000);
    if (i === 29) return "background: linear-gradient(135deg, " + s + ");";
    if (i === 30)
      return (
        "box-shadow: " +
        s
          .split(",")
          .map((x) => Number(x) + "px")
          .join(" ") +
        " #0004;"
      );
    if (i === 31)
      return Array.from(
        { length: 5 },
        () => "#" + hex(crypto.getRandomValues(new Uint8Array(3))),
      ).join(" ");
  }
}
function calculate(source) {
  const tokens =
    source.toLowerCase().match(/\d*\.?\d+(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) || [];
  let at = 0;
  function expr(min = 0) {
    const token = tokens[at++];
    let x;
    if (token === "-") x = -expr(3);
    else if (token === "pi") x = Math.PI;
    else if (
      token === "(" ||
      ["sin", "cos", "tan", "sqrt", "log"].includes(token)
    ) {
      if (token !== "(" && tokens[at++] !== "(") throw Error("Expected (");
      x = expr();
      if (tokens[at++] !== ")") throw Error("Expected )");
      if (token !== "(") x = Math[token](x);
    } else x = Number(token);
    while (true) {
      let op = tokens[at],
        prec = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 }[op];
      if (!Number.isInteger(prec) || prec < min) break;
      at++;
      let y = expr(prec + (op === "^" ? 0 : 1));
      x =
        op === "+"
          ? x + y
          : op === "-"
            ? x - y
            : op === "*"
              ? x * y
              : op === "/"
                ? x / y
                : x ** y;
    }
    return x;
  }
  const answer = expr();
  if (at !== tokens.length || !Number.isFinite(answer))
    throw Error("Invalid expression or undefined result");
  return answer;
}
