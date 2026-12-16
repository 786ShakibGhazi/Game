const shell = [
  "/",
  "/static/style.css",
  "/static/n.svg",
  "/static/react/index.html",
  "/static/unavailable.json",
  "/static/catalog.json",
  "/static/icons.js",
  "/static/tools.js",
  "/static/utility.js",
  "/static/game.js",
  "/static/table.js",
  "/static/chess.js",
  "/static/puzzles.js",
  "/static/arcade.js",
  "/static/app.webmanifest",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open("nexora-1").then((c) => c.addAll(shell)));
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    u.pathname.startsWith("/api/")
  )
    return;
  if (e.request.mode === "navigate" || shell.includes(u.pathname))
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.match(e.request.mode === "navigate" ? "/" : u.pathname),
      ),
    );
};
