export async function table(
  i,
  { board, hint, msg, end, points, range, pick, shuffle, play },
) {
  if (i === 21) {
    const { Chess } = await import("./chess.js");
    const chess = new Chess();
    hint(
      "Two local players. Select a piece and a highlighted destination. Pawns promote to queens.",
    );
    let selected;
    const square = (j) => "abcdefgh"[j % 8] + (8 - Math.floor(j / 8));
    function draw() {
      const moves = selected
        ? chess.moves({ square: selected, verbose: true })
        : [];
      board(
        8,
        chess
          .board()
          .flat()
          .map((p) =>
            p
              ? String.fromCodePoint(
                  9812 + "kqrbnp".indexOf(p.type) + (p.color === "b" ? 6 : 0),
                )
              : "",
          ),
        (j) => {
          let to = square(j);
          if (moves.some((m) => m.to === to)) {
            chess.move({ from: selected, to, promotion: "q" });
            selected = null;
          } else selected = to;
          draw();
        },
        range(64).filter(
          (j) =>
            selected === square(j) || moves.some((m) => m.to === square(j)),
        ),
      );
      play.querySelectorAll(".board button").forEach((b, j) => {
        if (((j % 8) + Math.floor(j / 8)) % 2 && !b.classList.contains("lit"))
          b.style.background = "#8089af65";
      });
      if (chess.isCheckmate())
        end((chess.turn() === "w" ? "Black" : "White") + " wins", 100);
      else if (chess.isDraw()) end("Draw");
      else
        msg(
          (chess.turn() === "w" ? "White" : "Black") +
            " to move" +
            (chess.inCheck() ? " • Check" : ""),
        );
    }
    draw();
  } else if (i === 15) {
    hint(
      "Tap a column to shoot straight up. Connect three matching bubbles to clear them. After five misses a new row drops.",
    );
    const colours = ["🔵", "🟢", "🟠", "🟣"],
      a = range(80).map((j) => (j < 32 ? pick(colours) : ""));
    let shot = pick(colours),
      miss = 0;
    function draw() {
      msg("Next " + shot + " • " + (5 - miss) + " misses until drop");
      board(8, a, (j) => {
        let x = 72 + (j % 8);
        while (x >= 0 && !a[x]) x -= 8;
        x += 8;
        if (x >= 80) return end("Column full");
        a[x] = shot;
        const seen = new Set();
        function walk(k) {
          if (seen.has(k) || a[k] !== shot) return;
          seen.add(k);
          walk(k - 8);
          walk(k + 8);
          if (k % 8) walk(k - 1);
          if (k % 8 !== 7) walk(k + 1);
        }
        walk(x);
        if (seen.size >= 3) {
          seen.forEach((k) => (a[k] = ""));
          points(seen.size * 10);
        } else if (++miss === 5) {
          if (a.slice(72).some(Boolean)) return end("Out of space");
          a.splice(72, 8);
          a.unshift(...range(8).map(() => pick(colours)));
          miss = 0;
        }
        if (!a.some(Boolean)) {
          board(8, a, () => {});
          return end("Cleared!");
        }
        shot = pick(a.filter(Boolean));
        draw();
      });
    }
    draw();
  } else {
    hint(
      "Klondike • Draw one. Stack alternating colours downward. Move aces up to foundations by suit. Select a face-up card, then a column or foundation.",
    );
    const deck = shuffle(range(52)),
      stacks = range(7).map((j) => deck.splice(0, j + 1)),
      hidden = range(7),
      waste = [],
      bases = [[], [], [], []];
    const suit = (n) => Math.floor(n / 13),
      rank = (n) => n % 13,
      label = (n) => "A23456789TJQK"[rank(n)] + "♠♥♣♦"[suit(n)];
    let selected;
    function button(parent, s, click, n) {
      let b = document.createElement("button");
      b.textContent = s;
      b.onclick = click;
      if (n != null) {
        b.style.color = suit(n) % 2 ? "#dc214a" : "#182241";
        b.style.background = selected?.cards[0] === n ? "#ffdf84" : "#fafafa";
      }
      parent.append(b);
    }
    function draw() {
      play.innerHTML = '<div class="line"></div><div class="columns"></div>';
      const row = play.firstChild;
      button(row, deck.length ? "Draw " + deck.length : "Recycle", () => {
        selected = null;
        if (deck.length) waste.push(deck.pop());
        else deck.push(...waste.splice(0).reverse());
        draw();
      });
      if (waste.length)
        button(
          row,
          label(waste.at(-1)),
          () => {
            selected = { src: waste, cards: waste.slice(-1) };
            draw();
          },
          waste.at(-1),
        );
      bases.forEach((base, k) =>
        button(
          row,
          base.length ? label(base.at(-1)) : "♠♥♣♦"[k],
          () => {
            if (
              selected &&
              selected.cards.length === 1 &&
              suit(selected.cards[0]) === k &&
              rank(selected.cards[0]) === base.length
            ) {
              base.push(selected.src.pop());
              points(10);
              selected = null;
              draw();
              if (bases.every((b) => b.length === 13)) {
                play.replaceChildren();
                end("All suits complete!");
              }
            }
          },
          base.at(-1),
        ),
      );
      stacks.forEach((stack, k) => {
        let col = document.createElement("div");
        play.lastChild.append(col);
        hidden[k] = Math.max(0, Math.min(hidden[k], stack.length - 1));
        function click(j) {
          if (selected && selected.src !== stack) {
            let top = stack.at(-1),
              n = selected.cards[0];
            if (
              !stack.length
                ? rank(n) === 12
                : rank(n) + 1 === rank(top) && suit(top) % 2 !== suit(n) % 2
            ) {
              stack.push(...selected.src.splice(-selected.cards.length));
              selected = null;
              draw();
              return;
            }
          }
          selected = stack.length
            ? { src: stack, cards: stack.slice(j) }
            : null;
          draw();
        }
        if (!stack.length) button(col, "K", () => click(0));
        stack.forEach((n, j) =>
          j < hidden[k]
            ? button(col, "▧", () => {})
            : button(col, label(n), () => click(j), n),
        );
      });
    }
    draw();
  }
}
