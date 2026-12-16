import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesColumn,
  Gamepad2,
  History,
  House,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { slug } from "./app-utils";

function useBrowserLocation() {
  const base = import.meta.env.BASE_URL;
  const normalize = (pathname) => {
    const relative = pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname;
    return relative === "" ? "/" : relative;
  };
  const [pathname, setPathname] = useState(normalize(window.location.pathname));
  useEffect(() => {
    const update = () => setPathname(normalize(window.location.pathname));
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return { pathname };
}

function Link({ to, onClick, children, ...props }) {
  const base = import.meta.env.BASE_URL;
  const href = base === "/" ? to : `${base}${to.replace(/^\//, "")}`;
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onClick?.(event);
        window.history.pushState({}, "", href);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }}
    >
      {children}
    </a>
  );
}

const iconForNav = [House, Gamepad2, LayoutGrid, LayoutGrid, LayoutGrid, LayoutGrid, LayoutGrid, LayoutGrid, LayoutGrid, LayoutGrid, Gamepad2, Star, History, Settings];
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage[key] || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};
const quick = [
  "Merge PDFs",
  "Image Compressor",
  "Video Trimmer",
  "QR Code Generator",
  "PDF to Word",
  "Image Resizer",
  "JSON Formatter",
  "MP3 Converter",
];
const mapping = {
  PDF: "PDF Tools",
  Image: "Image Tools",
  Video: "Video Tools",
  Audio: "Audio Tools",
  Documents: "Document Tools",
  Developer: "Developer Tools",
  Everyday: "Everyday Utilities",
};

export default function App() {
  const location = useBrowserLocation();
  const [catalog, setCatalog] = useState({});
  const [unavailable, setUnavailable] = useState([]);
  const [fav, setFav] = useState(() => read("fav", []));
  const [recent, setRecent] = useState(() => read("recent", []));
  const [counts, setCounts] = useState(() => read("counts", {}));
  const [theme, setTheme] = useState(() => localStorage.theme === "light" ? "light" : "dark");
  const [closed, setClosed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [toastValue, setToastValue] = useState("");
  const dialogRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch(`${import.meta.env.BASE_URL}catalog.json`).then((r) => r.json()),
      fetch(`${import.meta.env.BASE_URL}unavailable.json`).then((r) => r.json()),
    ]).then(([catalogData, unavailableData]) => {
      setCatalog(catalogData);
      setUnavailable(unavailableData);
    });
  }, []);

  useEffect(() => {
    document.body.classList.toggle("light", theme === "light");
  }, [theme]);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL });
  }, []);

  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  });

  const groups = Object.keys(catalog);
  const nav = ["Home", ...groups, "HeadCrush Game", "Favourites", "Recent Activity", "Settings"];
  const tools = useMemo(() => {
    const result = {};
    groups.forEach((group, groupIndex) => {
      (catalog[group] || []).forEach((title, index) => {
        if (!(unavailable[groupIndex] || []).includes(index) && !result[title]) {
          result[title] = { k: groupIndex, i: index, g: group };
        }
      });
    });
    return result;
  }, [catalog, unavailable, groups.join("|")]);
  const all = Object.keys(tools);
  const page = useMemo(() => {
    const titles = [...nav, ...all, "Privacy", "Terms", "About", "Contact"];
    return titles.find((title) => slug(title) === location.pathname) || "Home";
  }, [location.pathname, nav.join("|"), all.join("|")]);
  const active = tools[page]?.g || page;

  useEffect(() => {
    document.title = page + " • Nexora Hub";
  }, [page]);

  function toast(message) {
    setToastValue(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastValue(""), 2400);
  }

  function openSearch() {
    setSearchValue("");
    setSearchOpen(true);
  }

  useEffect(() => {
    if (searchOpen) dialogRef.current?.showModal();
  }, [searchOpen]);

  function closeSearch() {
    dialogRef.current?.close();
    setSearchOpen(false);
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.theme = next;
  }

  function toggleFavourite(title) {
    const exists = fav.includes(title);
    const next = exists ? fav.filter((item) => item !== title) : [...fav, title];
    setFav(next);
    localStorage.fav = JSON.stringify(next);
    toast(exists ? "Removed from favourites" : "Added to favourites");
  }

  function cards(titles) {
    return (
      <div className="grid">
        {titles.filter((title) => tools[title]).map((title) => {
          const tool = tools[title];
          return (
            <div className="card" key={title}>
              <Link to={slug(title)}>
                {tool.k === 0 ? <div className="art"><div>{title === "Snake" ? "▰▰▰<br />　　 ▰<br />　▰▰  ●" : title === "Number Merge" ? "2  4  8<br />4  8 16" : "Game"}</div></div> :
                  <div className="badge">{title.slice(0, 1)}</div>}
                {title}
              </Link>
              <p>{tool.g}</p>
              <button
                aria-label={`Favourite ${title}`}
                className={"star " + (fav.includes(title) ? "saved" : "")}
                onClick={() => toggleFavourite(title)}
              >
                <Star />
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  function section(title, Icon, titles) {
    if (!titles.length) return null;
    return (
      <>
        <h2><Icon />{title}</h2>
        {cards(titles)}
      </>
    );
  }

  const matchingSearch = all.filter((title) => title.toLowerCase().includes(searchValue.toLowerCase()));

  return (
    <div className={closed ? "closed" : ""}>
      <aside>
        <Link className="logo" to="/"><img src={`${import.meta.env.BASE_URL}n.svg`} alt="" />Nexora<em>Hub</em></Link>
        {nav.map((title, index) => {
          const Icon = iconForNav[index] || LayoutGrid;
          return (
            <React.Fragment key={title}>
              {(index === 1 || index === 11) && <small>{index === 1 ? "Workspace" : "Personal"}</small>}
              <Link className={(title === active || (title === "Home" && location.pathname === "/")) ? "active" : ""} to={index === 0 ? "/" : slug(title)}>
                <Icon />{title}
              </Link>
            </React.Fragment>
          );
        })}
      </aside>
      <header>
        <button id="menu" aria-label="Toggle navigation" onClick={() => setClosed((value) => !value)}><Menu /></button>
        <b id="crumb">{active}</b><span />
        <button id="lookup" aria-label="Search" onClick={openSearch}><Search /></button>
        <button id="theme" aria-label="Switch theme" onClick={toggleTheme}>{theme === "light" ? <Moon /> : <Sun />}</button>
        <Link to="/settings" className="avatar" aria-label="Local settings">N</Link>
      </header>
      <main>
        {location.pathname === "/headcrush-game" ? <HeadCrushPage /> : location.pathname === "/" ? <Home
          cards={cards}
          section={section}
          fav={fav}
          recent={recent}
          counts={counts}
          catalog={catalog}
          tools={tools}
          openSearch={openSearch}
        /> : tools[page] ? <ToolPage
          tool={tools[page]}
          title={page}
          active={active}
          toast={toast}
        /> : catalog[page] || ["Favourites", "Recent Activity"].includes(page) ? <ListPage
          title={page}
          items={catalog[page] || (page === "Favourites" ? fav : recent)}
          tools={tools}
          cards={cards}
        /> : <InfoPage title={page} />}
      </main>
      <footer>
        Nexora Hub<span /><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link>
      </footer>
      <dialog ref={dialogRef} onClick={(event) => { if (event.target === dialogRef.current) closeSearch(); }}>
        <button className="search-close" aria-label="Close search" onClick={closeSearch}><X /></button>
        <input
          type="search"
          placeholder="Search tools and games…"
          aria-label="Search tools"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && matchingSearch[0]) {
              window.history.pushState({}, "", slug(matchingSearch[0]));
              window.dispatchEvent(new PopStateEvent("popstate"));
              closeSearch();
            }
          }}
        />
        <div>
          {matchingSearch.length ? matchingSearch.map((title) => <Link key={title} to={slug(title)} onClick={closeSearch}>{title}</Link>) : "No matching tools"}
        </div>
      </dialog>
      <output id="toast">{toastValue}</output>
    </div>
  );
}

function HeadCrushPage() {
  return (
    <section className="headcrush-page" aria-label="HeadCrush Game">
      <iframe
        title="HeadCrush Game"
        src={`${import.meta.env.BASE_URL}headcrush/index.html`}
        className="headcrush-frame"
      />
    </section>
  );
}

function Home({ cards, section, fav, recent, counts, catalog, tools, openSearch }) {
  const [filter, setFilter] = useState("All Tools");
  const filtered = filter === "All Tools" ? quick : (catalog[mapping[filter]] || []).filter((title) => tools[title]);
  const popular = ["Snake", "Number Merge", "Tic-Tac-Toe", "Memory Card Game"].filter((title) => tools[title]);
  const frequent = Object.keys(counts).filter((title) => counts[title] > 1).sort((a, b) => counts[b] - counts[a]).slice(0, 4);
  return (
    <>
      <div className="hero">
        <h1>Your Entire Digital<br />Toolkit, <strong>One Place.</strong></h1>
        <button className="search" onClick={openSearch}><Search /><span>Search tools, games and more...</span><kbd>Ctrl K</kbd></button>
      </div>
      <h2><Zap />Quick Access</h2>
      <div className="filters">
        {["All Tools", ...Object.keys(mapping)].map((title) => (
          <button key={title} className={filter === title ? "on" : ""} onClick={() => setFilter(title)}>
            <LayoutGrid />{title}
          </button>
        ))}
      </div>
      <div id="quick">{cards(filtered)}</div>
      <div id="favs">{section("Favourites", Star, fav)}</div>
      {section("Popular Games", Gamepad2, popular)}
      {section("Recently Used", History, recent.slice(0, 4))}
      {section("Frequently Used", ChartNoAxesColumn, frequent)}
    </>
  );
}

function ListPage({ title, items, tools, cards }) {
  const [query, setQuery] = useState("");
  const matching = (items || []).filter((item) => tools[item] && item.toLowerCase().includes(query.toLowerCase()));
  const unavailableCount = (items || []).filter((item) => !tools[item]).length;
  return (
    <>
      <h1>{title}</h1>
      <input type="search" placeholder={`Search ${title.toLowerCase()}…`} aria-label="Filter" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div id="list">{matching.length ? cards(matching) : <p>No tools here yet.</p>}</div>
      {unavailableCount > 0 && <details><summary>Unavailable ({unavailableCount})</summary>{(items || []).filter((item) => !tools[item]).join(" · ")}</details>}
    </>
  );
}

function ToolPage({ tool, title, active, toast }) {
  const workRef = useRef(null);
  useEffect(() => {
    if (!workRef.current) return;
    const recent = read("recent", []);
    localStorage.recent = JSON.stringify([title, ...recent.filter((item) => item !== title)].slice(0, 50));
    const counts = read("counts", {});
    counts[title] = (counts[title] || 0) + 1;
    localStorage.counts = JSON.stringify(counts);
    let mounted = true;
    import(tool.k ? `${import.meta.env.BASE_URL}tools.js` : `${import.meta.env.BASE_URL}game.js`).then((module) => {
      if (mounted) module.default(workRef.current, tool.k, tool.i, title, toast);
    });
    return () => { mounted = false; workRef.current?.replaceChildren(); };
  }, [tool.k, tool.i, title]);
  return (
    <section className="box">
      <Link to={tool.g === active ? "/" : slug(active)}><ArrowLeft />Back</Link>
      <h1>{title}</h1>
      <div id="work" ref={workRef} />
    </section>
  );
}

function InfoPage({ title }) {
  if (title === "Privacy" || title === "Terms") {
    const legalPath = title === "Privacy"
      ? `${import.meta.env.BASE_URL}headcrush/privacy-policy.html`
      : `${import.meta.env.BASE_URL}headcrush/terms.html`;
    return (
      <section className="legal-page" aria-label={`${title} page`}>
        <iframe
          title={`${title} page`}
          src={legalPath}
          className="legal-frame"
        />
      </section>
    );
  }
  const content = {
    About: "Nexora Hub brings free utilities and games together in a self-hosted workspace.",
    Contact: "Contact the operator of this installation. No public support address has been configured.",
  };
  return (
    <>
      <h1>{title}</h1>
      <div className="box">
        {title === "Settings" ? <SettingsPage /> : content[title]}
      </div>
    </>
  );
}

function SettingsPage() {
  const clearActivity = () => {
    delete localStorage.recent;
    delete localStorage.counts;
  };
  return (
    <div className="line">
      <button className="btn" id="clear" onClick={clearActivity}>Clear activity</button>
    </div>
  );
}
