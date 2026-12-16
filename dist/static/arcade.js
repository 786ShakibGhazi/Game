export function arcade(el, i, hint, points, end, paused) {
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d");
  canvas.width = 420;
  canvas.height = 420;
  el.append(canvas);
  const labels = {
    11: "Bounce the ball off your paddle to clear all bricks.",
    12: "Jump over every obstacle. The course speeds up.",
    13: "Move and fire at falling comets.",
    14: "Flap through the gaps.",
    16: "Catch the fruit. Three misses end the round.",
    19: "Jump between platforms to reach the gold flag.",
  };
  hint(labels[i] + " Use arrows and Space or the controls below.");
  let active = false,
    keys = new Set(),
    action = false,
    done = false;
  const row = document.createElement("div");
  row.className = "line";
  el.append(row);
  function press(k) {
    active = true;
    keys.add(k);
    if (k === 0) action = true;
  }
  for (const k of [-1, 0, 1]) {
    if ([12, 14].includes(i) && k) continue;
    let b = document.createElement("button");
    b.className = "btn primary";
    b.textContent =
      k === 0
        ? { 13: "Fire", 14: "Flap", 11: "Start", 16: "Start" }[i] || "Jump"
        : k === 1
          ? "Right"
          : "Left";
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      press(k);
    };
    b.onlostpointercapture = () => keys.delete(k);
    b.onclick = (e) => {
      if (!e.detail) {
        press(k);
        setTimeout(() => keys.delete(k), 120);
      }
    };
    row.append(b);
  }
  const controls = { ArrowLeft: -1, ArrowRight: 1, Space: 0, ArrowUp: 0 };
  window.onkeydown = (e) => {
    if (e.code in controls && !e.repeat) {
      e.preventDefault();
      press(controls[e.code]);
    }
  };
  window.onkeyup = (e) => keys.delete(controls[e.code]);
  canvas.onclick = () => {
    press(0);
    keys.delete(0);
  };
  let x = [12, 14, 19].includes(i) ? 30 : 195,
    y = i === 14 ? 180 : 350,
    v = 0,
    ground = true,
    frame = 0,
    lives = 3,
    objects = [],
    shots = [],
    ball = { x: 210, y: 330, vx: 2.7, vy: -3 },
    last = 0;
  const platforms = [
    [0, 378, 96],
    [120, 315, 74],
    [247, 260, 80],
    [339, 184, 80],
    [208, 114, 72],
    [49, 65, 102],
  ];
  if (i === 11)
    for (let j = 0; j < 35; j++)
      objects.push([12 + (j % 7) * 57, 35 + Math.floor(j / 7) * 26]);
  function rect(x, y, w, h, col = "#8a77ff") {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function dot(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function finish(s) {
    done = true;
    end(s);
  }
  function run(now) {
    if (done) return;
    requestAnimationFrame(run);
    if (paused() || now - last < 15) return;
    last = now;
    rect(0, 0, 420, 420, "#0c1028");
    for (let j = 0; j < 50; j++)
      dot((j * 337) % 420, (j * j * 23) % 415, 1, "#464580");
    if (!active) {
      c.fillStyle = "white";
      c.font = "18px sans-serif";
      c.fillText("Tap to start", 163, 210);
      return;
    }
    frame++;
    let dx = (+keys.has(1) - keys.has(-1)) * 5;
    if (![12, 14].includes(i))
      x = Math.min(i === 11 || i === 16 ? 346 : 392, Math.max(0, x + dx));
    if (i === 11) {
      rect(x, 380, 74, 10, "#57dcff");
      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.x <= 7 || ball.x >= 413) ball.vx *= -1;
      if (ball.y <= 7) ball.vy = Math.abs(ball.vy);
      if (ball.y >= 373 && ball.y <= 384 && ball.x >= x && ball.x <= x + 74)
        ball.vy = -Math.abs(ball.vy);
      for (let j = 0; j < objects.length; j++) {
        let [u, w] = objects[j];
        rect(u, w, 52, 20, "hsl(" + w * 2 + " 80% 64%)");
        if (
          ball.x >= u - 4 &&
          ball.x <= u + 56 &&
          ball.y >= w - 5 &&
          ball.y <= w + 25
        ) {
          ball.vy *= -1;
          objects.splice(j, 1);
          points(10);
          break;
        }
      }
      dot(ball.x, ball.y, 7, "white");
      if (ball.y > 420) finish("Ball lost");
      if (!objects.length) finish("All clear!");
    } else if (i === 12 || i === 19) {
      if (action && ground) {
        v = -11;
        ground = false;
      }
      let prev = y + 28;
      y += v;
      v += 0.46;
      ground = false;
      for (let [u, w, width] of i === 12 ? [[0, 378, 420]] : platforms) {
        rect(u, w, width, 10);
        if (prev <= w && y + 28 >= w && x + 25 > u && x < u + width) {
          y = w - 28;
          v = 0;
          ground = true;
        }
      }
      if (i === 12) {
        if (frame % 85 === 1) objects.push([420, 22 + Math.random() * 30]);
        objects = objects.filter((obj) => {
          let [u, h] = obj;
          obj[0] -= Math.min(10, 4 + frame / 800);
          rect(u, 378 - h, 24, h, "#ff668e");
          if (x + 25 > u && x < u + 24 && y + 28 > 378 - h)
            finish("Obstacle hit");
          if (u < -24) {
            points(10);
            return false;
          }
          return true;
        });
      } else {
        rect(60, 20, 6, 45, "gold");
        rect(66, 20, 28, 17, "gold");
        if (y === 37 && x < 90) {
          points(100);
          finish("Summit reached!");
        }
        if (y > 420) finish("Try again");
      }
      rect(x, y, 25, 28, "#51f0df");
    } else if (i === 14) {
      if (action) v = -5.5;
      y += v;
      v += 0.25;
      if (frame % 100 === 1) objects.push([420, 45 + Math.random() * 195]);
      for (const pair of objects) {
        let [u, h] = pair;
        pair[0] -= 2;
        rect(u, 0, 42, h);
        rect(u, h + 132, 42, 420);
        if (u < 52 && u + 42 > 28 && (y < h + 12 || y > h + 120))
          finish("Hit a barrier");
        if (u === -16) points(10);
      }
      objects = objects.filter((o) => o[0] > -50);
      dot(40, y, 12, "gold");
      if (y < 12 || y > 408) finish("Out of bounds");
    } else {
      if (i === 13) {
        rect(x, 375, 28, 18, "#64ebff");
        rect(x + 10, 362, 8, 20, "#64ebff");
        if (action || (keys.has(0) && frame % 10 === 0))
          shots.push([x + 14, 362]);
        for (let s of shots) {
          s[1] -= 7;
          rect(s[0], s[1], 3, 12, "#ffd474");
        }
        shots = shots.filter((s) => s[1] > 0);
      } else rect(x, 375, 74, 16, "#ffbc55");
      if (frame % 55 === 1) objects.push([16 + Math.random() * 388, 0]);
      objects = objects.filter((o) => {
        let [u, h] = o;
        o[1] += 2.6;
        dot(u, h, 13, i === 13 ? "#fe719e" : "#aaf462");
        if (
          i === 13 &&
          shots.some((s) => {
            if (Math.hypot(s[0] - u, s[1] - h) < 16) {
              s[1] = -60;
              return true;
            }
            return false;
          })
        ) {
          points(10);
          return false;
        }
        if (h > 360 && u >= x - 10 && u <= x + (i === 13 ? 38 : 84)) {
          if (i === 13) finish("Collision");
          else points(10);
          return false;
        }
        if (h > 420) {
          if (!--lives) finish("No lives left");
          return false;
        }
        return true;
      });
      c.fillStyle = "white";
      c.fillText("Lives " + lives, 12, 25);
    }
    action = false;
  }
  requestAnimationFrame(run);
}
