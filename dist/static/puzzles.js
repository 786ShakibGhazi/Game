export function puzzle(
  i,
  { hint, msg, board, range, pick, shuffle, points, end, play },
) {
  if (i === 2) {
    hint(
      "Word square. Across and down use the same clues. 1. A round toy. 2. A region. 3. To guide. 4. A woman of rank. Tap a cell to cycle through letters.",
    );
    const solution = "BALLAREALEADLADY",
      letters = " ABDELRY",
      a = Array(16).fill(" ");
    function draw() {
      board(4, a, (j) => {
        a[j] = letters[(letters.indexOf(a[j]) + 1) % letters.length];
        draw();
        if (a.join("") === solution) end("Solved!", 100);
      });
    }
    draw();
  } else if (i === 25) {
    hint(
      "Swap adjacent gems to make lines of three or more. You have 20 successful moves.",
    );
    let selection = null,
      left = 20;
    const symbols = ["🔵", "🟢", "🟣", "🟠", "🔴"],
      a = range(49).map(() => pick(symbols));
    function clear() {
      const hit = new Set();
      for (let j = 0; j < a.length; j++)
        for (let d of [1, 7]) {
          if (d === 1 && j % 7 >= 5) continue;
          if (a[j] === a[j + d] && a[j] === a[j + 2 * d]) {
            hit.add(j);
            hit.add(j + d);
            hit.add(j + 2 * d);
          }
        }
      for (let col = 0; col < 7; col++) {
        const idx = range(7).map((k) => k * 7 + col),
          vals = idx.filter((j) => !hit.has(j)).map((j) => a[j]);
        while (vals.length < 7) vals.unshift(pick(symbols));
        idx.forEach((j, k) => (a[j] = vals[k]));
      }
      return hit.size;
    }
    while (clear()) {}
    function draw() {
      msg(left + " moves left");
      board(
        7,
        a,
        (j) => {
          if (selection === null) {
            selection = j;
            draw();
            return;
          }
          const k = selection;
          selection = null;
          if (
            Math.abs(k - j) === 7 ||
            (Math.abs(k - j) === 1 && Math.floor(k / 7) === Math.floor(j / 7))
          ) {
            [a[k], a[j]] = [a[j], a[k]];
            let n = clear();
            if (!n) [a[k], a[j]] = [a[j], a[k]];
            else {
              left--;
              while (n) {
                points(n * 10);
                n = clear();
              }
            }
          }
          draw();
          if (!left) end("Round complete");
        },
        [selection],
      );
    }
    draw();
  } else if (i === 26) {
    hint(
      "Select a tube, then a destination. Move the top ball to an empty tube or the same colour. Group all colours.",
    );
    let tubes = [
        ["🔵", "🟠", "🔵", "🟠"],
        ["🟣", "🔵", "🟠", "🟣"],
        ["🟠", "🟣", "🟣", "🔵"],
        [],
        [],
      ],
      from = null;
    function draw() {
      board(
        5,
        range(20).map((j) => tubes[j % 5][3 - Math.floor(j / 5)] || "·"),
        (j) => {
          let k = j % 5,
            to = tubes[k];
          if (from === null) {
            if (to.length) from = k;
          } else {
            const src = tubes[from];
            if (
              k !== from &&
              to.length < 4 &&
              (!to.length || to.at(-1) === src.at(-1))
            )
              to.push(src.pop());
            from = null;
          }
          draw();
          if (
            tubes.every(
              (t) => !t.length || (t.length === 4 && new Set(t).size === 1),
            )
          )
            end("Sorted!", 100);
        },
        range(20).filter((j) => j % 5 === from),
      );
    }
    draw();
  } else if (i === 27) {
    hint(
      "Place each block from its top-left square. Complete rows and columns to clear them.",
    );
    let cells = new Set(),
      shapes = [[0], [0, 1], [0, 8], [0, 1, 8, 9], [0, 1, 2], [0, 8, 16]],
      shape = pick(shapes);
    function fits(j) {
      return shape.every(
        (x) => j + x < 64 && (x % 8) + (j % 8) < 8 && !cells.has(j + x),
      );
    }
    function draw() {
      msg(
        "Next block • " +
          [
            "single",
            "two across",
            "two down",
            "square",
            "three across",
            "three down",
          ][shapes.indexOf(shape)],
      );
      board(
        8,
        range(64).map((j) => (cells.has(j) ? "◆" : "")),
        (j) => {
          if (!fits(j)) return;
          shape.forEach((x) => cells.add(j + x));
          points(shape.length);
          const full = [];
          for (let k = 0; k < 8; k++)
            for (const line of [
              range(8).map((x) => 8 * k + x),
              range(8).map((x) => 8 * x + k),
            ])
              if (line.every((x) => cells.has(x))) full.push(...line);
          for (const x of full) cells.delete(x);
          points(full.length);
          shape = pick(shapes);
          draw();
          if (!range(64).some(fits)) end("No room left");
        },
        [...cells],
      );
    }
    draw();
  } else if (i === 29) {
    hint(
      "Remove pairs of identical tiles. A tile is free if its left or right side is open.",
    );
    const a = shuffle([..."☀◆★♣♥●▲♫".repeat(4)]),
      free = (j) => j % 8 === 0 || j % 8 === 7 || !a[j - 1] || !a[j + 1];
    let from = null;
    function draw() {
      board(
        8,
        a,
        (j) => {
          if (!a[j] || !free(j)) return;
          if (from !== null && from !== j && a[from] === a[j]) {
            a[from] = a[j] = "";
            points(10);
            from = null;
          } else from = j;
          draw();
          const available = a.filter((v, j) => v && free(j));
          if (!available.length) end("Cleared!");
          else if (available.length === new Set(available).size)
            end("No pairs left");
        },
        [from],
      );
    }
    draw();
  } else if (i === 22) {
    hint(
      "Local checkers. Black starts. Captures are mandatory. Select a piece and destination. Crowned pieces move both ways.",
    );
    let a = range(64).map((j) =>
        ((j % 8) + Math.floor(j / 8)) % 2
          ? j < 24
            ? "b"
            : j >= 40
              ? "w"
              : ""
          : "",
      ),
      side = "b",
      selected = null,
      chain = false;
    function moves() {
      let list = [];
      a.forEach((v, j) => {
        if (v.toLowerCase() !== side || (chain && j !== selected)) return;
        for (const d of [-1, 1])
          for (const r of v === v.toUpperCase()
            ? [-1, 1]
            : [side === "b" ? 1 : -1]) {
            let k = j + r * 8 + d,
              z = k + r * 8 + d;
            if ((j % 8) + d < 0 || (j % 8) + d > 7) continue;
            if (a[k] === "" && !chain) list.push([j, k]);
            if (
              a[k] &&
              a[k].toLowerCase() !== side &&
              a[z] === "" &&
              (j % 8) + 2 * d >= 0 &&
              (j % 8) + 2 * d < 8
            )
              list.push([j, z, k]);
          }
      });
      return list.some((m) => m.length === 3)
        ? list.filter((m) => m.length === 3)
        : list;
    }
    function draw() {
      const options = moves();
      board(
        8,
        a.map((v) => ({ b: "●", w: "○", B: "♛", W: "♕" })[v] || ""),
        (j) => {
          const move = options.find((m) => m[0] === selected && m[1] === j);
          if (move) {
            let [x, y, z] = move,
              piece = a[x];
            a[x] = "";
            a[y] = y < 8 || y >= 56 ? piece.toUpperCase() : piece;
            if (z !== undefined) a[z] = "";
            selected = y;
            chain = z !== undefined && piece === a[y];
            if (!chain || !moves().length) {
              selected = null;
              chain = false;
              side = side === "b" ? "w" : "b";
            }
          } else if (!chain) selected = j;
          draw();
        },
        [
          selected,
          ...options.filter((m) => m[0] === selected).map((m) => m[1]),
        ],
      );
      if (!options.length)
        end((side === "b" ? "White" : "Black") + " wins", 100);
      else msg((side === "b" ? "Black" : "White") + " to move");
    }
    draw();
  }
}
