import { table } from "./table.js";
import { puzzle } from "./puzzles.js";
import { arcade } from "./arcade.js";
export default function game(el, g, i, title, toast) {
  const $ = (s) => el.querySelector(s),
    pick = (a) => a[Math.floor(Math.random() * a.length)],
    range = (n) => Array.from({ length: n }, (_, j) => j);
  function shuffle(a) {
    for (let j = a.length - 1; j; j--) {
      let k = Math.floor(Math.random() * (j + 1));
      [a[j], a[k]] = [a[k], a[j]];
    }
    return a;
  }
  el.innerHTML =
    '<div class="line"><button class="btn">Restart</button><button class="btn" id="pause">Pause</button><button class="btn" id="full">Fullscreen</button></div><p id="hint"></p><b id="msg" aria-live="polite"></b><div id="play"></div><p id="best"></p>';
  let score = 0,
    paused = false,
    ended = false,
    tick,
    move,
    key = "best" + i;
  const play = $("#play"),
    msg = (s) => ($("#msg").textContent = s),
    hint = (s) => ($("#hint").textContent = s);
  function points(n) {
    score += n;
    localStorage[key] = Math.max(score, Number(localStorage[key] || 0));
    $("#best").textContent =
      "Score " + score + " • Personal best " + localStorage[key];
  }
  points(0);
  function end(s, n = 0) {
    ended = true;
    points(n);
    msg(s);
    clearInterval(tick);
  }
  $("button").onclick = () => location.reload();
  $("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.querySelector(".box").requestFullscreen();
  $("#pause").onclick = (e) => {
    if (ended) return;
    paused = !paused;
    play.hidden = paused;
    e.target.textContent = paused ? "Resume" : "Pause";
  };
  function board(width, values, click, lit = []) {
    let grid = $(".board");
    if (!grid) {
      grid = document.createElement("div");
      grid.className = "board";
      play.prepend(grid);
    }
    grid.style.gridTemplateColumns = "repeat(" + width + ",1fr)";
    let old = Array.from(grid.children).indexOf(document.activeElement);
    grid.replaceChildren(
      ...values.map((v, j) => {
        let b = document.createElement("button");
        b.textContent = v;
        b.ariaLabel = "Cell " + (j + 1) + " " + v;
        if (lit.includes(j)) b.className = "lit";
        b.onclick = () => {
          if (!paused && !ended) click(j);
        };
        return b;
      }),
    );
    if (old >= 0) grid.children[old].focus({ preventScroll: true });
  }
  function arrows(fn) {
    move = fn;
    const row = document.createElement("div");
    row.className = "line";
    ["←", "↑", "→", "↓"].forEach((v, j) => {
      let b = document.createElement("button");
      b.className = "btn";
      b.textContent = v;
      b.onclick = () => {
        if (!paused && !ended) move(j);
      };
      row.append(b);
    });
    play.append(row);
    window.addEventListener("keydown", (e) => {
      let d = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].indexOf(
        e.key,
      );
      if (d >= 0 && !paused && !ended) {
        e.preventDefault();
        move(d);
      }
    });
  }
  const words =
      "ORBIT CLOUD SPARK RIVER TIGER OCEAN LIGHT DREAM PLANT EARTH PIANO MAGIC STORM LEMON PEACH".split(
        " ",
      ),
    word = pick(words);
  if ([15, 21, 24].includes(i))
    return table(i, {
      hint,
      msg,
      board,
      range,
      pick,
      shuffle,
      points,
      end,
      play,
    });
  if ([2, 22, 25, 26, 27, 29].includes(i))
    return puzzle(i, {
      hint,
      msg,
      board,
      range,
      pick,
      shuffle,
      points,
      end,
      play,
    });
  if ([11, 12, 13, 14, 16, 19].includes(i))
    return arcade(play, i, hint, points, end, () => paused);
  if (i === 0) {
    hint(
      "Select the first and last letters of " + word + ". Look across or down.",
    );
    let letters = range(64).map(() => pick("ABCDEFGHIJKLMNOPQRSTUVWXYZ")),
      step = pick([1, 8]),
      first = pick(range(64).filter((j) => (step === 1 ? j % 8 < 4 : j < 32))),
      from;
    for (let j = 0; j < 5; j++) letters[first + j * step] = word[j];
    function choose(j) {
      if (from == null) from = j;
      else {
        let d = (j - from) / 4;
        if (
          [1, 8, -1, -8].includes(d) &&
          range(5)
            .map((k) => letters[from + k * d])
            .join("") === word
        )
          return end("Found " + word, 100);
        from = null;
      }
      board(8, letters, choose, [from]);
    }
    board(8, letters, choose);
  } else if ([1, 4, 5, 6].includes(i)) {
    let tries = 6,
      used = [],
      scramble;
    do {
      scramble = shuffle([...word]).join("");
    } while (scramble === word);
    hint(
      i === 1
        ? "Guess a five-letter word. ● correct position, ○ present, – absent."
        : i === 6
          ? "Reveal the word with single letters. Six misses allowed."
          : "Unscramble " + scramble,
    );
    play.innerHTML =
      '<form><input aria-label="Guess" required pattern="[A-Za-z]{' +
      (i === 6 ? 1 : 5) +
      '}"><button class="btn primary">Guess</button></form><pre></pre>';
    const masked = () =>
      [...word].map((c) => (used.includes(c) ? c : "_")).join(" ");
    if (i === 6) msg(masked());
    $("form").onsubmit = (e) => {
      e.preventDefault();
      if (ended || paused) return;
      const v = $("input").value.toUpperCase();
      $("input").value = "";
      if (i === 6) {
        if (used.includes(v)) return;
        used.push(v);
        if (!word.includes(v)) tries--;
        if (!masked().includes("_")) return end(word + " • Solved!", 100);
        msg(masked() + " • " + tries + " misses left");
        $("pre").textContent = used.join(" ");
      } else {
        if (
          v === word ||
          (i === 4 &&
            words.includes(v) &&
            [...word].sort().join() === [...v].sort().join())
        )
          return end("Solved! " + v, tries * 20);
        tries--;
        let rest = [...word].filter((c, j) => v[j] !== c);
        $("pre").textContent +=
          v +
          " " +
          [...v]
            .map((c, j) =>
              c === word[j]
                ? "●"
                : rest.includes(c) && rest.splice(rest.indexOf(c), 1)
                  ? "○"
                  : "–",
            )
            .join("") +
          "\n";
        msg(tries + " guesses left");
      }
      if (!tries) end("Answer • " + word);
    };
  } else if (i === 3) {
    hint(
      "Fill each row, column and 3×3 square with 1–9. Tap an empty cell to cycle digits.",
    );
    let nums = shuffle(range(9).map((x) => x + 1)),
      solution = range(81).map(
        (j) => nums[((j % 9) + Math.floor(j / 9) * 3 + Math.floor(j / 27)) % 9],
      ),
      open = shuffle(range(81)).slice(0, 29),
      cells = solution.map((v, j) => (open.includes(j) ? "" : v));
    function draw() {
      board(
        9,
        cells,
        (j) => {
          if (open.includes(j)) {
            cells[j] = (+cells[j] + 1) % 10 || "";
            draw();
            let valid = (a) => a.every(Boolean) && new Set(a).size === 9;
            if (
              range(9).every(
                (k) =>
                  valid(range(9).map((x) => cells[k * 9 + x])) &&
                  valid(range(9).map((x) => cells[x * 9 + k])) &&
                  valid(
                    range(9).map(
                      (x) =>
                        cells[
                          Math.floor(k / 3) * 27 +
                            (k % 3) * 3 +
                            Math.floor(x / 3) * 9 +
                            (x % 3)
                        ],
                    ),
                  ),
              )
            )
              end("Solved!", 200);
          }
        },
        open,
      );
    }
    draw();
  } else if (i === 20 || i === 23) {
    let width = i === 20 ? 3 : 7,
      goal = i === 20 ? 3 : 4,
      a = Array(width * (width === 3 ? 3 : 6)).fill(""),
      turn = "X";
    hint("Two players on one device. Connect " + goal + " in a row.");
    function draw() {
      msg(turn + " to move");
      board(width, a, (j) => {
        if (width === 7) {
          j %= width;
          while (a[j + width] === "") j += width;
        }
        if (a[j]) return;
        a[j] = turn;
        let player = turn;
        turn = turn === "X" ? "O" : "X";
        draw();
        for (let x = 0; x < a.length; x++)
          for (let d of [1, width, width - 1, width + 1]) {
            if (
              range(goal).every(
                (k) =>
                  a[x + d * k] === player &&
                  Math.abs(((x + d * k) % width) - (x % width)) <= k,
              )
            )
              return end(player + " wins!", 100);
          }
        if (!a.includes("")) end("Draw");
      });
    }
    draw();
  } else if (i === 9) {
    let a = shuffle([...range(8), ...range(8)]),
      open = [],
      done = [];
    hint("Flip two cards to find matching pairs.");
    function draw() {
      board(
        4,
        a.map((v, j) =>
          open.includes(j) || done.includes(j) ? "◆●★▲♣☀♥♫"[v] : "?",
        ),
        (j) => {
          if (done.includes(j) || open.includes(j)) return;
          if (open.length === 2) open = [];
          open.push(j);
          if (open.length === 2 && a[j] === a[open[0]]) {
            done.push(...open);
            open = [];
            points(10);
          }
          draw();
          if (done.length === 16) end("All pairs found!");
        },
        done,
      );
    }
    draw();
  } else if (i === 17) {
    hint("Wait for GO, then press the button as fast as you can.");
    play.innerHTML = '<button class="btn primary">Wait…</button>';
    let remaining = 80 + Math.random() * 200,
      start;
    tick = setInterval(() => {
      if (!paused && !start && --remaining <= 0) {
        start = performance.now();
        $("#play button").textContent = "GO!";
      }
    }, 15);
    $("#play button").onclick = () => {
      if (ended || paused) return;
      let ms = Math.round(performance.now() - start);
      if (!start) end("Too early!");
      else end(ms + " ms", Math.max(0, 1000 - ms));
    };
  } else if (i === 18) {
    hint("Reveal every safe square. Numbers count adjacent mines.");
    let mines = [],
      seen = new Set(),
      near = (j) =>
        range(64).filter(
          (x) =>
            Math.abs((x % 8) - (j % 8)) <= 1 &&
            Math.abs((x >> 3) - (j >> 3)) <= 1,
        ),
      count = (j) => near(j).filter((x) => mines.includes(x)).length;
    function reveal(j) {
      if (seen.has(j)) return;
      seen.add(j);
      if (!count(j)) near(j).forEach(reveal);
    }
    function draw() {
      board(
        8,
        range(64).map((j) =>
          ended && mines.includes(j) ? "✹" : seen.has(j) ? count(j) : "",
        ),
        (j) => {
          if (!mines.length)
            mines = shuffle(
              range(64).filter((x) => !near(j).includes(x)),
            ).slice(0, 10);
          if (mines.includes(j)) end("Mine hit");
          else {
            reveal(j);
            points(seen.size - score);
            if (seen.size === 54) end("Cleared!");
          }
          draw();
        },
        [...seen],
      );
    }
    draw();
  } else if (i === 8) {
    let a = [1, 2, 3, 4, 5, 6, 7, 8, ""];
    function swap(j) {
      let k = a.indexOf("");
      if (
        Math.abs((j % 3) - (k % 3)) +
          Math.abs(Math.floor(j / 3) - Math.floor(k / 3)) ===
        1
      ) {
        a[k] = a[j];
        a[j] = "";
      }
    }
    for (let k = 0; k < 300; k++) swap(pick(range(9)));
    hint("Slide adjacent tiles into the gap to order 1–8.");
    function draw() {
      board(3, a, (j) => {
        swap(j);
        draw();
        if (a.join("") === "12345678") end("Solved!", 100);
      });
    }
    draw();
  } else if (i === 7) {
    hint("Use arrows to merge equal tiles. Reach 2048.");
    let a = Array(16).fill(0);
    function add() {
      a[pick(range(16).filter((j) => !a[j]))] = Math.random() < 0.9 ? 2 : 4;
      board(
        4,
        a.map((x) => x || ""),
        () => {},
        range(16).filter((j) => a[j] >= 8),
      );
    }
    add();
    add();
    arrows((d) => {
      let before = a.join();
      for (let r = 0; r < 4; r++) {
        let indexes = range(4).map((x) => (d % 2 ? x * 4 + r : r * 4 + x));
        if (d > 1) indexes.reverse();
        let row = indexes.map((j) => a[j]).filter(Boolean);
        for (let j = 0; j < row.length - 1; j++)
          if (row[j] === row[j + 1]) {
            row.splice(j, 2, row[j] * 2);
            points(row[j]);
          }
        indexes.forEach((j, x) => (a[j] = row[x] || 0));
      }
      if (before !== a.join()) add();
      if (a.includes(2048)) end("2048 reached!");
      else if (
        a.every(
          (v, j) => v && v !== a[j + 4] && (j % 4 === 3 || v !== a[j + 1]),
        )
      )
        end("No moves left");
    });
  } else if (i === 10 || i === 28) {
    let snake = [i === 10 ? 44 : 0],
      dir = 1,
      next = 1,
      food = 99,
      walls =
        i === 10
          ? []
          : [
              2, 12, 22, 32, 42, 43, 44, 45, 46, 47, 57, 67, 77, 87, 54, 64, 74,
              84, 94, 16, 26, 36, 38, 58, 78, 80, 81, 82,
            ];
    hint(
      i === 10
        ? "Use arrows to eat the stars. Avoid walls and your tail. Press a direction to start."
        : "Use arrows to reach the star.",
    );
    function draw() {
      board(
        10,
        range(100).map((j) =>
          j === food
            ? "★"
            : walls.includes(j)
              ? "■"
              : snake.includes(j)
                ? "●"
                : "",
        ),
        () => {},
        snake,
      );
    }
    function step() {
      if (paused || ended) return;
      dir = next;
      let j = snake[0] + dir;
      if (
        j < 0 ||
        j >= 100 ||
        Math.abs((j % 10) - (snake[0] % 10)) > 1 ||
        walls.includes(j) ||
        snake.includes(j)
      ) {
        if (i === 10) end("Game over");
        return;
      }
      snake.unshift(j);
      if (j === food) {
        points(10);
        if (i === 28 || snake.length === 100) return end("You win!");
        food = pick(range(100).filter((x) => !snake.includes(x)));
      } else snake.pop();
      draw();
    }
    draw();
    arrows((d) => {
      let delta = [-1, -10, 1, 10][d];
      if (i === 10 && delta === -dir && snake.length > 1) return;
      next = delta;
      if (i === 28) step();
      else if (!tick) tick = setInterval(step, 240);
    });
  }
}
