const base = new URL("./", self.registration.scope).pathname;
const shell = [
  base,
  `${base}style.css`,
  `${base}n.svg`,
  `${base}unavailable.json`,
  `${base}catalog.json`,
  `${base}icons.js`,
  `${base}tools.js`,
  `${base}utility.js`,
  `${base}game.js`,
  `${base}table.js`,
  `${base}chess.js`,
  `${base}puzzles.js`,
  `${base}arcade.js`,
  `${base}app.webmanifest`,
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
