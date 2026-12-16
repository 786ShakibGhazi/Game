const base = new URL("./", self.registration.scope).pathname;
const asset = (path) => `${base}static/${path}`;
const shell = [
  base,
  asset("style.css"),
  asset("n.svg"),
  asset("unavailable.json"),
  asset("catalog.json"),
  asset("icons.js"),
  asset("tools.js"),
  asset("utility.js"),
  asset("game.js"),
  asset("table.js"),
  asset("chess.js"),
  asset("puzzles.js"),
  asset("arcade.js"),
  asset("app.webmanifest"),
];
self.oninstall = (e) =>
  e.waitUntil(caches.open("nexora-1").then((c) => c.addAll(shell)));
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    u.pathname.startsWith(`${base}api/`)
  )
    return;
  if (e.request.mode === "navigate" || shell.includes(u.pathname))
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.match(e.request.mode === "navigate" ? base : u.pathname),
      ),
    );
};
