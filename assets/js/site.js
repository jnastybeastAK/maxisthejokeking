/* ==========================================================================
   Max Is The Joke King: shared script for every page.

   1. SITE: the list of pages. The sidebar menu, the homepage cards and the
      random-joke picker are all built from it. To add a page, add one line.
   2. FEATURES: small, independent functions that run on every page.
      To add a feature, write a function and add it to the FEATURES list.
   ========================================================================== */

const SITE = {
  name: "Max Is The Joke King",

  // Each page: file, label, icon, blurb (shown on cards).
  //   hidden: true  -> page exists but is left out of the menu and cards
  //                    (flip it to false once the page has content)
  //   random: true  -> jokes on this page can show up in "Random joke"
  sections: [
    {
      id: "clean",
      title: "Clean jokes",
      pages: [
        { file: "short-jokes.html", label: "Short Jokes", icon: "⚡", blurb: "Quick hits and one-liners.", random: true },
        { file: "long-jokes.html",  label: "Long Jokes",  icon: "📜", blurb: "Settle in. It's worth it.", random: true },
        { file: "Tom-jokes.html",   label: "Tom Jokes",   icon: "🎤", blurb: "Tom's personal favorites.", random: true },
        { file: "clean-jokes.html", label: "Clean Jokes", icon: "🧼", blurb: "Safe for grandma.", random: true },
        { file: "puns.html",        label: "Puns",        icon: "🥁", blurb: "Groans guaranteed.", random: true },
        { file: "asian.html",       label: "Asian Jokes", icon: "⚾", blurb: "Psych.", },
        { file: "dad-jokes.html",   label: "Dad Jokes",   icon: "👨", blurb: "Hi hungry, I'm Dad.", hidden: true },
        { file: "riddles.html",     label: "Riddles",     icon: "🧩", blurb: "Think you can solve them?", hidden: true },
        { file: "memes.html",       label: "Memes",       icon: "🖼️", blurb: "Pictures worth a thousand groans.", hidden: true },
      ],
    },
    {
      id: "nsfw",
      title: "NSFW",
      nsfw: true,
      pages: [
        { file: "dirty-jokes.html",     label: "Dirty Jokes",       icon: "🐴", blurb: "Start here. Adults only." },
        { file: "dirtyshortjokes.html", label: "Dirty Short Jokes", icon: "🌶️", blurb: "Short and filthy." },
        { file: "dirtylongjokes.html",  label: "Dirty Long Jokes",  icon: "🍆", blurb: "Long and filthy." },
        { file: "dirty-limericks.html", label: "Dirty Limericks",   icon: "📝", blurb: "There once was a man from Nantucket...", hidden: true },
        { file: "dirty-memes.html",     label: "Dirty Memes",       icon: "🔥", blurb: "Not for the office.", hidden: true },
        { file: "nsfwmaterial.html",    label: "Other NSFW",        icon: "🔞", blurb: "Everything else.", hidden: true },
      ],
    },
  ],
};

/* ---------- Helpers ---------- */

const AGE_KEY = "mjk-age-ok";

function storageGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
}

// "short-jokes.html", "/short-jokes" and "short-jokes" all become "short-jokes".
function pageKey(path) {
  const last = (path || "").split("/").pop().split(/[?#]/)[0];
  return (last || "index.html").replace(/\.html$/i, "").toLowerCase();
}

function currentPageKey() {
  return pageKey(location.pathname);
}

function visiblePages(section) {
  return section.pages.filter((p) => !p.hidden);
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === "text") node.textContent = v;
    else if (k === "class") node.className = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const child of [].concat(children || [])) {
    if (child) node.append(child);
  }
  return node;
}

/* Runs right away, before the page draws, so adult pages
   start blurred instead of flashing their content. */
document.documentElement.classList.add("js");
if (storageGet(AGE_KEY) === "yes") document.documentElement.classList.add("age-ok");

/* ==========================================================================
   FEATURES: each runs once the page has loaded.
   ========================================================================== */

/* Sidebar menu with the current page highlighted and a mobile toggle. */
function sidebar() {
  const here = currentPageKey();

  const toggle = el("button", {
    class: "nav-toggle",
    type: "button",
    "aria-expanded": "false",
    "aria-controls": "site-nav",
    text: "☰ Menu",
  });

  const homeLink = el("a", { href: "index.html", "aria-current": here === "index" ? "page" : false }, [
    "🏠 Home",
  ]);
  const nav = el("nav", { id: "site-nav", "aria-label": "Joke categories" }, [
    el("div", { class: "nav-section" }, [el("ul", {}, [el("li", {}, [homeLink])])]),
  ]);

  for (const section of SITE.sections) {
    const heading = el("h2", {}, [section.title, section.nsfw ? el("span", { class: "badge", text: "18+" }) : null]);
    const list = el("ul");
    for (const page of visiblePages(section)) {
      const link = el("a", { href: page.file, "aria-current": pageKey(page.file) === here ? "page" : false });
      link.append(el("span", { "aria-hidden": "true", text: page.icon || "•" }), page.label);
      list.append(el("li", {}, [link]));
    }
    nav.append(el("div", { class: "nav-section" + (section.nsfw ? " is-nsfw" : "") }, [heading, list]));
  }

  const brand = el("a", { class: "brand", href: "index.html" });
  brand.innerHTML = "<span>👑</span> Max Is The Joke King";

  const aside = el("aside", { class: "sidebar" }, [el("div", { class: "sidebar-top" }, [brand, toggle]), nav]);

  toggle.addEventListener("click", () => {
    const open = aside.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕ Close" : "☰ Menu";
  });

  document.body.prepend(aside);
}

/* Fills any <div data-cards="clean"> (or "nsfw") with category cards. */
function categoryCards() {
  const here = currentPageKey();
  document.querySelectorAll("[data-cards]").forEach((grid) => {
    const section = SITE.sections.find((s) => s.id === grid.dataset.cards);
    if (!section) return;
    for (const page of visiblePages(section)) {
      if (pageKey(page.file) === here) continue; // don't link a page to itself
      const card = el("a", { class: "category-card" + (section.nsfw ? " is-nsfw" : ""), href: page.file }, [
        el("div", { class: "icon", "aria-hidden": "true", text: page.icon || "😂" }),
        el("h3", { text: page.label }),
        el("p", { text: page.blurb || "" }),
      ]);
      grid.append(card);
    }
  });
}

/* Asks for confirmation on adult pages (<body data-nsfw>). Remembers the answer. */
function ageGate() {
  if (!document.body.hasAttribute("data-nsfw")) return;
  if (document.documentElement.classList.contains("age-ok")) return;

  const yes = el("button", { class: "button", type: "button", text: "I'm 18+, let me in" });
  const no = el("a", { class: "button secondary", href: "index.html", text: "Take me back" });
  const gate = el("div", { class: "age-gate", role: "dialog", "aria-modal": "true", "aria-labelledby": "age-gate-title" }, [
    el("div", { class: "age-gate-box" }, [
      el("div", { class: "badge", text: "18+" }),
      el("h2", { id: "age-gate-title", text: "Adults only" }),
      el("p", { text: "This section has crude, explicit jokes. You must be 18 or older to continue." }),
      el("div", { class: "actions" }, [yes, no]),
    ]),
  ]);

  yes.addEventListener("click", () => {
    storageSet(AGE_KEY, "yes");
    document.documentElement.classList.add("age-ok");
    gate.remove();
  });

  document.body.append(gate);
  yes.focus();
}

/* Adds a joke count and a "Random joke" button above each joke list. */
function jokeTools() {
  document.querySelectorAll(".joke-list").forEach((list) => {
    const jokes = () => [...list.children].filter((li) => li.textContent.trim());
    const count = jokes().length;
    if (count === 0) return;

    const button = el("button", { class: "button secondary", type: "button", text: "🎲 Random joke" });
    button.addEventListener("click", () => {
      const all = jokes();
      const previous = list.querySelector(".is-highlighted");
      let pick;
      do { pick = all[Math.floor(Math.random() * all.length)]; } while (all.length > 1 && pick === previous);
      if (previous) previous.classList.remove("is-highlighted");
      pick.classList.add("is-highlighted");
      pick.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    const toolbar = el("div", { class: "joke-toolbar" }, [
      el("span", { text: count + (count === 1 ? " joke" : " jokes") }),
      count > 1 ? button : null,
    ]);
    list.before(toolbar);
  });
}

/* Homepage box that pulls a random joke from any page marked random: true.
   Needs the site to be served (it fetches pages), so it stays hidden
   when the file is opened directly from disk. */
function randomJokeBox() {
  const box = document.querySelector("[data-random-joke]");
  if (!box) return;

  const sources = SITE.sections.flatMap((s) => s.pages.filter((p) => p.random && !p.hidden && !s.nsfw));
  const textEl = box.querySelector(".joke-text");
  const sourceEl = box.querySelector(".joke-source");
  const again = box.querySelector("[data-random-again]");
  const cache = {};

  async function jokesFrom(page) {
    if (!cache[page.file]) {
      const res = await fetch(page.file);
      if (!res.ok) throw new Error(res.status);
      const doc = new DOMParser().parseFromString(await res.text(), "text/html");
      cache[page.file] = [...doc.querySelectorAll(".joke-list li")]
        .map((li) => li.innerHTML.trim())
        .filter(Boolean);
    }
    return cache[page.file];
  }

  async function showOne() {
    try {
      const page = sources[Math.floor(Math.random() * sources.length)];
      const jokes = await jokesFrom(page);
      if (!jokes.length) return showOne();
      textEl.innerHTML = jokes[Math.floor(Math.random() * jokes.length)];
      sourceEl.innerHTML = "";
      sourceEl.append("From ", el("a", { href: page.file, text: page.label }));
      box.hidden = false;
    } catch (e) {
      box.hidden = true; // opened from disk, or offline
    }
  }

  again.addEventListener("click", showOne);
  showOne();
}

/* Small footer on every page. */
function footer() {
  const main = document.querySelector(".main-content");
  if (!main) return;
  main.append(el("footer", { class: "site-footer", text: "© " + new Date().getFullYear() + " " + SITE.name }));
}

/* ---------- Turn features on/off here ---------- */
const FEATURES = [sidebar, categoryCards, ageGate, jokeTools, randomJokeBox, footer];

document.addEventListener("DOMContentLoaded", () => {
  for (const feature of FEATURES) {
    try { feature(); } catch (e) { console.error(feature.name, e); }
  }
});
