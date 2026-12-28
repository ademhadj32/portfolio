/* ==========================================================================
   Adem Hadj : logique du site (toutes les pages)
   1. Outils et icônes     2. Illustrations      3. Thème et navigation
   4. Fenêtres, messages   5. Emails   6. Comptes et OTP
   7. Commandes, contact   8. Projets, galerie   9. Visionneuse
  10. Démo et fiche projet 11. Accueil          12. Animations et curseur
  13. Chatbot             14. Terminal, matrix, mascotte
   ========================================================================== */
(() => {
  "use strict";

  /* 1. Outils et icônes ---------------------------------------------------- */
  const CONFIG = window.CONFIG;
  const PROJECTS = window.PROJECTS;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger) && !reduced;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /* Toute donnée saisie par un visiteur passe par esc() avant innerHTML */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = (markup) => {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstElementChild;
  };
  const store = {
    get(area, key, fallback) {
      try { return JSON.parse(area.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(area, key, value) { area.setItem(key, JSON.stringify(value)); }
  };

  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
    whatsapp: '<path d="M3 21l1.700-4.900A9 9 0 1 1 8 19.500z"/><path d="M8.600 7.800l1.300 2.500-1 1.200c.6 1.100 1.500 2 2.600 2.600l1.200-1 2.500 1.300c0 1.500-1.200 2.300-2.300 2.100-3.300-.6-6-3.300-6.500-6.500-.2-1.100.7-2.200 2.200-2.200z" fill="currentColor" stroke="none"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><path d="M17.5 6.5h.01"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
    pen: '<path d="m12 19 7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    film: '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="M7 3v18M17 3v18M2 12h20M2 7.5h5M2 16.5h5M17 7.5h5M17 16.5h5"/>',
    pad: '<path d="M7 7h10a5 5 0 0 1 4.900 6l-.700 3.300a2.500 2.500 0 0 1-4.300 1.100L15 15H9l-1.900 2.400a2.500 2.500 0 0 1-4.300-1.100L2.100 13A5 5 0 0 1 7 7ZM8 9.500v3M6.500 11h3M15.500 10v.010M17.500 12v.010"/>',
    term: '<rect x="2" y="3.5" width="20" height="17" rx="3"/><path d="m6.5 9 3 3-3 3M12.5 15.5h5"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    reset: '<path d="M3 9V3h6M21 15v6h-6M3 3l7 7M21 21l-7-7"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 7 9 6 9-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    user: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0"/>',
    eye: '<path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10 5.2A10 10 0 0 1 12 5c7 0 10.5 7 10.5 7a17 17 0 0 1-3 3.8M6.5 6.6A17 17 0 0 0 1.5 12S5 19 12 19a10 10 0 0 0 5-1.3"/>',
    bag: '<path d="M6 8h12l1.5 13h-15L6 8zM9 8V6a3 3 0 0 1 6 0v2"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>'
  };
  const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  $$("[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.dataset.icon); });
  $$("[data-link]").forEach((el) => { el.href = CONFIG.links[el.dataset.link]; });
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* 2. Illustrations (SVG intégrés, remplaçables par tes images) ----------- */
  const svg = (w, h, body, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="--ratio:${w / h}" aria-hidden="true">${body}</svg>`;
  const txt = (x, y, size, fill, content, extra = "") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="Syne, sans-serif" font-weight="800" ${extra}>${content}</text>`;
  const mid = 'text-anchor="middle"';

  /* Fruit couronné, centré sur (0,0), environ 150 px de large */
  const fruit = (body, leaf, crown) => `
    <circle cy="18" r="62" fill="${body}"/>
    <path d="M0-40c10-22 34-26 50-20-6 18-26 28-50 20z" fill="${leaf}"/>
    <path d="M-44-34-52-84l28 20L0-98l24 34 28-20-8 50z" fill="${crown}"/>
    <path d="M-26 22a26 26 0 0 0 26 26" fill="none" stroke="${crown}" stroke-width="8" stroke-linecap="round"/>`;

  const ART = {
    dashboard: () => svg(800, 500, `
      <rect width="800" height="500" fill="var(--surface-2)"/>
      <g transform="translate(90 70)"><rect width="760" height="470" rx="22" fill="var(--bg)"/>
      <circle cx="38" cy="42" r="13" fill="var(--accent)"/>
      ${[100, 146, 192, 238].map((y, i) => `<rect x="25" y="${y}" width="26" height="26" rx="8" fill="${i ? "var(--surface-2)" : "var(--accent)"}"/>`).join("")}
      ${txt(100, 56, 28, "var(--ink)", "Ventes du mois")}
      ${[["Ventes", "482k"], ["Commandes", "316"], ["Panier", "1 525"]].map(([l, v], i) => `<g transform="translate(${100 + i * 196} 84)"><rect width="180" height="92" rx="16" fill="var(--surface-2)"/><text x="18" y="32" font-size="15" fill="var(--muted)">${l}</text>${txt(18, 70, 30, "var(--ink)", v)}</g>`).join("")}
      <path d="M100 360C150 330 180 345 230 300s90 30 140-20 90-10 130-50 80-10 188-40v230H100z" fill="var(--accent)" opacity=".25"/>
      <path d="M100 360C150 330 180 345 230 300s90 30 140-20 90-10 130-50 80-10 188-40" fill="none" stroke="var(--accent-text)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="500" cy="230" r="9" fill="var(--bg)" stroke="var(--accent-text)" stroke-width="5"/></g>`),
    "fruits-kingdom": () => svg(800, 500, `
      <rect width="800" height="500" fill="#ff8f1f"/>
      <g transform="translate(120 90) rotate(-18) scale(1.1)">${fruit("#d9263e", "#0f5a35", "#ffd84a")}</g>
      <g transform="translate(700 110) rotate(16) scale(1.25)">${fruit("#8ec63f", "#0f5a35", "#fff3d1")}</g>
      <g transform="translate(90 420) rotate(12) scale(1.2)">${fruit("#6a2a86", "#8ec63f", "#ffd84a")}</g>
      <g transform="translate(710 420) rotate(-12)">${fruit("#d9263e", "#0f5a35", "#fff3d1")}</g>
      ${txt(400, 246, 76, "#5b1d0c", "Fruits", mid)}${txt(400, 318, 76, "#5b1d0c", "Kingdom", mid)}`),
    /* Trois écrans dessinés d'après la présentation de Sahla : feed, carte, suivi */
    sahla: () => {
      const phone = (x, y, body) => `<g transform="translate(${x} ${y})"><rect width="184" height="372" rx="30" fill="#0d0628" stroke="#6b4bd0" stroke-width="2"/><rect x="9" y="9" width="166" height="354" rx="23" fill="#1a0d47"/>${body}</g>`;
      const t = (x, y, size, fill, text, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${text}</text>`;
      const pin = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0c-9-11-13-16-13-23a13 13 0 0 1 26 0c0 7-4 12-13 23z" fill="${c}"/><circle cy="-23" r="5" fill="#f6f5fb"/></g>`;
      const step = (y, on, a) => `<circle cx="34" cy="${y}" r="7" fill="${on ? "#0088ff" : "#2d1b69"}"/>${t(52, y + 4, 12, on ? "#f6f5fb" : "#a99fd0", a)}`;
      return svg(800, 500, `<defs><linearGradient id="sah" x2="1" y2="1"><stop stop-color="#2d1b69"/><stop offset="1" stop-color="#1a0d47"/></linearGradient></defs>
        <rect width="800" height="500" fill="url(#sah)"/>
        <g font-family="inherit" font-weight="600">
        ${phone(84, 92, `<rect x="9" y="9" width="166" height="354" rx="23" fill="#2d1b69"/><path d="M62 118h60l8 118H54z" fill="#ff2a5f"/><path d="M74 118a18 18 0 0 1 36 0" fill="none" stroke="#f6f5fb" stroke-width="5"/>
          ${t(24, 42, 15, "#f6f5fb", "Explore")}<circle cx="152" cy="206" r="13" fill="#481c9e"/><path d="M152 212l-6-6a4 4 0 0 1 6-5 4 4 0 0 1 6 5z" fill="#f6f5fb"/><circle cx="152" cy="240" r="13" fill="#481c9e"/><path d="M146 236h12v8h-7l-3 3v-3h-2z" fill="#f6f5fb"/>
          ${t(24, 294, 13, "#f6f5fb", "Sac en cuir")}${t(24, 312, 11, "#c9c0ea", "Atelier à 800 m")}<rect x="24" y="324" width="136" height="26" rx="13" fill="#0088ff"/>${t(92, 341, 11, "#fff", "Ajouter au panier", 'text-anchor="middle"')}`)}
        ${phone(308, 42, `<path d="M9 150l70-30 40 50 56-30M60 9l20 110-30 120 40 124M119 170l-20 80 76 40" fill="none" stroke="#2d1b69" stroke-width="13"/><path d="M50 239l49 11 20-80" fill="none" stroke="#0088ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>
          ${pin(119, 170, "#ff2a5f")}${pin(50, 128, "#0088ff")}${pin(140, 300, "#0088ff")}<circle cx="50" cy="239" r="9" fill="#f6f5fb"/><circle cx="50" cy="239" r="5" fill="#0088ff"/>
          <rect x="22" y="24" width="140" height="30" rx="15" fill="#481c9e"/>${t(38, 43, 11, "#f6f5fb", "Boutiques proches")}`)}
        ${phone(532, 92, `${t(24, 42, 15, "#f6f5fb", "Ma commande")}<rect x="22" y="58" width="140" height="74" rx="14" fill="#481c9e"/>${t(34, 84, 11, "#d9d0f5", "Livraison vers")}${t(34, 108, 17, "#f6f5fb", "Oran")}
          <path d="M34 172v132" stroke="#2d1b69" stroke-width="3"/><path d="M34 172v88" stroke="#0088ff" stroke-width="3"/>${step(172, 1, "Commande reçue")}${step(216, 1, "Préparée")}${step(260, 1, "En route")}${step(304, 0, "Livrée")}`)}
        </g>`);
    },
    motion: () => svg(800, 500, `
      <rect width="800" height="500" fill="#1b0f3d"/>
      <circle class="m3" cx="400" cy="250" r="185" fill="#6f42ff"/>
      <g class="m2"><rect x="305" y="155" width="190" height="190" rx="28" fill="#ff5d8f"/></g>
      <g class="m1"><circle cx="400" cy="250" r="62" fill="#ffd84a"/></g>
      <path d="M382 218v64l54-32z" fill="#1b0f3d"/>`, "art-motion"),
    identite: () => svg(800, 500, `
      <rect width="800" height="500" fill="#c9c6ff"/>
      <g transform="translate(400 260)">
      <g transform="rotate(-17) translate(-210 -20)"><rect x="-150" y="-92" width="300" height="184" rx="14" fill="#0f3d3a"/>${txt(-20, 12, 32, "#f3dfb4", "Dar Nour", mid)}</g>
      <g transform="rotate(14) translate(215 0)"><rect x="-150" y="-92" width="300" height="184" rx="14" fill="#ff8f1f"/><g transform="translate(0 8) scale(.85)">${fruit("#d9263e", "#0f5a35", "#ffd84a")}</g></g>
      <g transform="rotate(-3)"><rect x="-165" y="-101" width="330" height="202" rx="14" fill="#15132b"/>${txt(0, 19, 58, "#fff", "Adem.", mid)}</g></g>`),
    portfolio: () => svg(800, 500, `
      <rect width="800" height="500" fill="var(--accent)"/>
      <text font-family="Syne, sans-serif" font-weight="800" font-size="330" fill="var(--accent-ink)" letter-spacing="-22" x="28" y="350">Adem.</text>
      <g transform="translate(470 330) rotate(-7)"><rect width="250" height="120" rx="18" fill="var(--bg)"/><text x="24" y="50" font-size="22" font-family="monospace" fill="var(--ok)">$ whoami</text><text x="24" y="86" font-size="22" font-family="monospace" fill="var(--ink)">adem</text></g>`)
  };
  const projectArt = (p) => p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : ART[p.id]?.() ?? "";

  /* Galerie design : créations réelles d'Adem, exportées de Canva dans assets/design.
     pic(fichier, largeur, hauteur, description). back = verso d'une carte. */
  const pic = (file, w, h, alt) => `<img src="assets/design/${file}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" draggable="false">`;
  const GALLERY = {
    logos: [
      { title: "Safi", note: "Yaourts et lait d'amande", art: pic("logo-safi", 1200, 720, "Logo Safi") },
      { title: "HISN", note: "Cybersécurité", art: pic("logo-hisn", 1200, 720, "Logo HISN") },
      { title: "Fruit's Kingdom", note: "Coffee shop et jus frais", art: pic("logo-fruits", 1200, 720, "Logo Fruit's Kingdom") },
      { title: "Trilogy's", note: "Création de sites", art: pic("logo-trilogy", 1200, 720, "Logo Trilogy's") },
      { title: "Inkwave", note: "Vêtements personnalisés", art: pic("logo-inkwave", 1200, 720, "Logo Inkwave") },
      { title: "Pizzeria Edwak", note: "Restaurant", art: pic("logo-edwak", 1200, 720, "Logo Pizzeria Edwak") }
    ],
    cards: [
      { title: "Trilogy's", note: "Création de sites", art: pic("carte-trilogy", 945, 591, "Carte de visite Trilogy's"), back: pic("carte-trilogy-dos", 945, 591, "Carte de visite Trilogy's, verso") },
      { title: "Inkwave", note: "Vêtements personnalisés", art: pic("carte-inkwave", 945, 591, "Carte de visite Inkwave"), back: pic("carte-inkwave-dos", 945, 591, "Carte de visite Inkwave, verso") },
      { title: "Pizzeria Edwak", note: "Restaurant", art: pic("carte-edwak", 945, 591, "Carte de visite Pizzeria Edwak") }
    ],
    packaging: [
      { title: "Safi, lait d'amande", note: "Bouteille", art: pic("pack-bouteille", 1200, 1200, "Bouteille de lait d'amande Safi") },
      { title: "Safi, fraise", note: "Étiquette de yaourt protéiné", art: pic("pack-fraise", 1200, 1200, "Étiquette Safi à la fraise") },
      { title: "Safi, myrtille", note: "Étiquette de yaourt grec", art: pic("pack-myrtille", 1200, 1200, "Étiquette Safi à la myrtille") }
    ],
    fruits: [
      { title: "Cocktails", note: "Fruit's Kingdom", art: pic("post-cocktails", 1200, 1200, "Post Instagram des cocktails Fruit's Kingdom") },
      { title: "Ramadan Kareem", note: "Fruit's Kingdom", art: pic("post-ramadan", 1200, 1200, "Post Instagram Ramadan Kareem") },
      { title: "Les solos", note: "Fruit's Kingdom", art: pic("post-solos", 1200, 1200, "Post Instagram des jus solo Fruit's Kingdom") },
      { title: "Nouvel an", note: "Fruit's Kingdom", art: pic("post-nouvel-an", 1200, 1200, "Post Instagram du nouvel an Fruit's Kingdom") },
      { title: "Cheesecake", note: "Fruit's Kingdom", art: pic("post-cheesecake", 1200, 1200, "Post Instagram du cheesecake Fruit's Kingdom") },
      { title: "Ouverture", note: "Fruit's Kingdom", art: pic("post-ouverture", 1200, 1200, "Post Instagram de l'ouverture de Fruit's Kingdom") }
    ],
    clothes: [
      { title: "Gear 5, hoodie", note: "Vêtements personnalisés", art: pic("post-hoodie", 1200, 1200, "Post Instagram de deux sweats Gear 5") },
      { title: "Naruto", note: "Vêtements personnalisés", art: pic("post-naruto", 1200, 1200, "Post Instagram de deux sweats Naruto") },
      { title: "Vagabond", note: "Vêtements personnalisés", art: pic("post-vagabond", 1200, 1200, "Post Instagram d'un sweat Vagabond") },
      { title: "Gear 5, motif", note: "Vêtements personnalisés", art: pic("post-gear5", 1200, 1200, "Post Instagram du motif Gear 5") },
      { title: "Jutsu it", note: "Vêtements personnalisés", art: pic("post-jutsu", 1200, 1200, "Post Instagram d'un sweat Jutsu it") }
    ],
    menus: [
      { title: "Burger viande", note: "Affiche, Pizzeria Edwak", art: pic("affiche-burger", 1100, 1556, "Affiche burger de la Pizzeria Edwak") },
      { title: "Pizza 4 fromages", note: "Affiche, Pizzeria Edwak", art: pic("affiche-pizza", 1100, 1556, "Affiche pizza de la Pizzeria Edwak") },
      { title: "Cocktails et mojitos", note: "Menu, Fruit's Kingdom", art: pic("menu-cocktails", 1100, 1556, "Menu de cocktails Fruit's Kingdom") }
    ]
  };

  /* 3. Thème et navigation --------------------------------------------------- */
  const theme = {
    get current() { return root.dataset.theme; },
    saved: () => { try { return localStorage.adem_theme === "light" ? "light" : "dark"; } catch { return "dark"; } },
    set(name) {
      root.dataset.theme = name;
      if (name !== "matrix") { try { localStorage.adem_theme = name; } catch { /* stockage bloqué */ } }
      document.dispatchEvent(new CustomEvent("themechange"));
    }
  };
  /* Transition animée entre deux états. Un clic pendant une transition la remplace. */
  let swapId = 0;
  const swap = (cls, update, done = () => {}) => {
    if (!document.startViewTransition || reduced) { update(); done(); return; }
    const id = ++swapId;
    root.classList.remove("theme-swap");
    root.classList.add(cls);
    const vt = document.startViewTransition(update);
    vt.ready.catch(() => {}); // transition interrompue par une autre : sans gravité
    vt.finished.catch(() => {}).then(() => { if (id === swapId) { root.classList.remove(cls); done(); } });
  };
  $$("[data-theme-toggle]").forEach((btn) => btn.addEventListener("click", () => {
    const next = theme.current === "matrix" ? theme.saved() : theme.current === "light" ? "dark" : "light";
    /* Le nouveau thème s'ouvre en cercle depuis le bouton */
    const r = btn.getBoundingClientRect();
    root.style.setProperty("--tx", `${r.left + r.width / 2}px`);
    root.style.setProperty("--ty", `${r.top + r.height / 2}px`);
    swap("theme-swap", () => theme.set(next));
  }));

  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new window.Lenis({ lerp: 0.11 });
    if (hasGsap) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  } else if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const burger = $(".burger");
  const menuEl = $("#menu");
  const setMenu = (open) => {
    menuEl.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener("click", () => setMenu(!menuEl.classList.contains("is-open")));

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = $(a.getAttribute("href") === "#" ? "body" : a.getAttribute("href"));
    if (!target) return;
    setMenu(false);
    if (lenis && !a.classList.contains("skip")) {
      e.preventDefault();
      lenis.scrollTo(target.id === "accueil" ? 0 : target, { offset: -70, duration: 1.3 });
      history.replaceState(null, "", a.getAttribute("href"));
    }
  });

  const navEl = $(".nav");
  const onScroll = () => navEl.classList.toggle("is-stuck", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav-links a[href^="#"]');
  if (navLinks.length) {
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((l) => l.classList.toggle("is-active", l.hash === `#${en.target.id}`));
    }), { rootMargin: "-45% 0px -50%" });
    navLinks.forEach((l) => { const s = $(l.hash); if (s) spy.observe(s); });
  }

  /* 4. Fenêtres et messages ---------------------------------------------------- */
  const makeDialog = (cls, label, inner) => {
    const d = html(`<dialog class="${cls}" aria-label="${label}" data-lenis-prevent>${inner}</dialog>`);
    document.body.append(d);
    /* Échap est géré par <dialog>. Ici : clic extérieur et boutons fermer. */
    let downOutside = false;
    d.addEventListener("pointerdown", (e) => { downOutside = e.target === d; });
    d.addEventListener("click", (e) => {
      if ((e.target === d && downOutside) || e.target.closest("[data-close]")) d.close();
    });
    d.addEventListener("close", () => { if (!$("dialog[open]")) lenis?.start(); });
    return d;
  };
  const openDialog = (d) => {
    $$("dialog[open]").forEach((o) => o !== d && o.close());
    if (!d.open) d.showModal();
    lenis?.stop();
  };
  const closeBtn = `<button class="icon-btn" type="button" data-close aria-label="Fermer">${icon("close")}</button>`;

  const toastEl = html('<div class="toast" popover="manual" role="status"></div>');
  document.body.append(toastEl);
  let toastTimer;
  const toast = (message) => {
    toastEl.textContent = message;
    /* Ré-ouvrir le popover le replace au-dessus des fenêtres */
    if (toastEl.showPopover) {
      if (toastEl.matches(":popover-open")) toastEl.hidePopover();
      toastEl.showPopover();
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.hidePopover?.(), 4500);
  };
  const setMsg = (el, text, kind = "") => {
    el.textContent = text;
    el.className = `form-msg ${kind && `is-${kind}`}`;
  };
  /* Bloque le bouton pendant une action asynchrone */
  const busy = async (form, fn) => {
    const btn = $("button:not([type=button])", form);
    btn.disabled = true;
    try { return await fn(); } finally { btn.disabled = false; }
  };

  /* 5. Emails (script Google, outils/emails.gs) -------------------------------------- */
  const mail = {
    get ready() { return Boolean(CONFIG.mail?.endpoint); },
    /* Texte simple : évite la requête préalable, que Google Apps Script n'accepte pas */
    async call(action, data) {
      const res = await fetch(CONFIG.mail.endpoint, { method: "POST", body: JSON.stringify({ action, ...data }), signal: AbortSignal.timeout(30000) });
      const out = await res.json();
      if (!out.ok) throw Object.assign(new Error("mail"), { reason: out.error });
      return out;
    },
    link: (subject, body) => `mailto:${CONFIG.owner.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  };

  /* 6. Comptes et OTP ---------------------------------------------------------------
     Démonstration côté navigateur : les comptes vivent dans localStorage, sur cet
     appareil. Le mot de passe n'est jamais stocké, seulement son empreinte PBKDF2
     salée. Pour de vrais comptes, il faut un serveur (voir README). */
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
  const hashSecret = async (secret, salt) => {
    if (!crypto.subtle) throw new Error("insecure");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 210000 }, key, 256));
  };
  const accounts = {
    all: () => store.get(localStorage, "adem_users", {}),
    save(user) { const all = this.all(); all[user.email] = user; store.set(localStorage, "adem_users", all); },
    find(email) { const all = this.all(); return Object.hasOwn(all, email) ? all[email] : null; },
    get current() { const email = store.get(sessionStorage, "adem_session", null); return email ? this.find(email) : null; },
    signIn(email) { store.set(sessionStorage, "adem_session", email); renderAccount(); },
    signOut() { sessionStorage.removeItem("adem_session"); renderAccount(); toast("Vous êtes déconnecté."); }
  };

  /* Compteur de visites : ni cookie ni adresse IP. Absent en local et sur l'appareil de l'admin */
  if (mail.ready && location.hostname.endsWith("github.io") && !localStorage.adem_admin) {
    const file = location.pathname.split("/").pop().replace(".html", "");
    const page = { cv: "cv", "project-design": "design", "project-web": "web", "portfolio-standard": "projet" }[file] ?? "accueil";
    const from = document.referrer ? new URL(document.referrer).hostname : "";
    const day = new Date().toLocaleDateString("en-CA");
    const first = localStorage.adem_visit !== day;
    localStorage.adem_visit = day;
    const user = accounts.current;
    mail.call("visit", {
      page, first, mobile: !finePointer, email: user?.email, token: user?.token,
      from: !from ? "direct" : ["instagram", "facebook", "whatsapp", "linkedin", "github", "google"].find((s) => from.includes(s)) ?? "autre"
    }).catch(() => {});
  }

  const accountSlot = $("[data-account]");
  function renderAccount() {
    const u = accounts.current;
    accountSlot.classList.remove("is-open");
    accountSlot.innerHTML = u
      ? `<button class="btn" type="button" data-menu aria-expanded="false" aria-haspopup="true"><span>${esc(u.name.split(" ")[0])}</span></button>
         <div class="account-menu"><p>${esc(u.email)}</p>
         <button type="button" data-orders>${icon("bag")}Mes commandes</button>
         <button type="button" data-logout>${icon("out")}Se déconnecter</button></div>`
      : '<button class="btn" type="button" data-login data-magnetic>Connexion</button>';
    fillContact(u);
  }
  /* Client connecté : nom et email déjà écrits dans le contact, effacés à la déconnexion */
  function fillContact(u) {
    const form = $("[data-contact]");
    if (!form) return;
    [form.elements.name, form.elements.email].forEach((c) => {
      if (u && (!c.value || c.dataset.auto === c.value)) c.value = c.dataset.auto = u[c.name];
      else if (!u && c.value && c.dataset.auto === c.value) c.value = "";
    });
    $(".known", form).hidden = !u;
    form.dispatchEvent(new Event("refresh"));
  }
  const setAccountMenu = (open) => {
    accountSlot.classList.toggle("is-open", open);
    $("[data-menu]", accountSlot)?.setAttribute("aria-expanded", open);
  };
  accountSlot.addEventListener("click", (e) => {
    if (e.target.closest("[data-login]")) showAuth("login");
    if (e.target.closest("[data-menu]")) setAccountMenu(!accountSlot.classList.contains("is-open"));
    if (e.target.closest("[data-orders]")) { setAccountMenu(false); showOrders(); }
    if (e.target.closest("[data-logout]")) accounts.signOut();
  });
  document.addEventListener("click", (e) => { if (!accountSlot.contains(e.target)) setAccountMenu(false); });
  renderAccount();

  const eye = `<button class="eye" type="button" aria-label="Afficher le mot de passe" aria-pressed="false">${icon("eye")}</button>`;
  /* Connexion comme un jeu : une question à la fois, et le personnage de l'accueil réagit */
  const authDialog = makeDialog("studio auth", "Compte", `<div class="studio-in"><div class="studio-main"></div>
    <div class="auth-face" aria-hidden="true"><p class="says"></p><div class="bust"><canvas></canvas></div></div></div>`);
  let face = null;         // humeur du personnage, créé à la première ouverture
  let authAt = 0;          // question affichée
  let pending = null;      // inscription ou connexion en attente du code OTP (mémoire seulement)
  let afterLogin = null;   // commande à rouvrir une fois connecté
  const say = (text, mood = "") => {
    const p = $(".says", authDialog);
    if (p.dataset.text !== text) { p.dataset.text = text; p.textContent = text; typeIn(p); }
    face?.(mood);
  };

  const ASK = {
    name: ["Comment vous appelez-vous ?", 'name="name" autocomplete="name" required maxlength="60" placeholder="Votre nom"', "Marhaba. On fait connaissance ?"],
    email: ["Quel est votre email ?", 'name="email" type="email" autocomplete="username" required maxlength="120" placeholder="nom@exemple.com"', "Je vous y envoie un code."],
    password: ["Votre mot de passe ?", 'name="password" type="password" autocomplete="current-password" required', "Je me retourne, je ne regarde pas."],
    newpass: ["Choisissez un mot de passe", 'name="password" type="password" autocomplete="new-password" required minlength="8" aria-describedby="s-hint"', "Je me retourne, je ne regarde pas."],
    code: ["Quel est le code reçu ?", 'name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000"', "Le code est dans votre boîte mail."]
  };
  const AUTH_STEPS = { login: ["email", "password"], signup: ["name", "email", "newpass"], otp: ["code"] };
  const askStep = (key) => `<section class="step" data-ask="${key}" hidden><h2><label for="a-${key}">${ASK[key][0]}</label></h2>
    ${key === "code" ? `<p>Un code à 6 chiffres a été envoyé à ${esc(pending.email)}. Regardez aussi dans les spams. Il expire dans 10 minutes.</p>` : ""}
    <div class="field"><div class="control"><input id="a-${key}" ${ASK[key][1]}>${/pass/.test(key) ? eye : ""}</div></div>
    ${key === "newpass" ? '<p class="hint" id="s-hint">8 caractères minimum. Votre mot de passe reste dans ce navigateur. Adem voit votre nom, votre email, vos commandes et la date de votre dernière visite.</p>' : ""}</section>`;
  const authGo = (i) => {
    authAt = i;
    const steps = $$(".step", authDialog), step = steps[i];
    steps.forEach((el, n) => { el.hidden = n !== i; });
    const form = $("form", authDialog), view = form.dataset.form, total = view === "otp" ? (pending.login ? 3 : 4) : steps.length + 1;
    const at = view === "otp" ? total : i + 1;
    $("[data-prev]", authDialog).hidden = !i;
    $(".studio-bar", authDialog).innerHTML = `${"<i></i>".repeat(total)}<span class="runner"></span>`;
    $(".studio-bar", authDialog).style.setProperty("--at", at / total);
    $(".btn-main", form).textContent = view === "otp" ? (pending.login ? "Se connecter" : "Valider mon compte") : i < steps.length - 1 ? "Continuer" : "Recevoir mon code";
    setMsg($(".form-msg", form), "");
    const name = $("[name=name]", form)?.value.trim().split(" ")[0];
    say(step.dataset.ask === "email" && name ? `Enchanté, ${name}.` : ASK[step.dataset.ask][2], /pass/.test(step.dataset.ask) ? "away" : "");
    $("input", step).focus();
  };
  /* WhatsApp : message prêt à envoyer, sans compte */
  const waLink = (text) => `https://wa.me/${CONFIG.owner.whatsapp}?text=${encodeURIComponent(text)}`;
  const waButton = (text, label = "Écrire sur WhatsApp") => (CONFIG.owner.whatsapp
    ? `<a class="btn btn-wa" href="${esc(waLink(text))}" target="_blank" rel="noopener">${icon("whatsapp")}${label}</a>` : "");
  const waHello = "Bonjour Adem, je viens de votre portfolio et j'ai une question.";
  const waOrder = ([kind, , , lines]) => `Bonjour Adem, voici ma commande, ${ORDER_FORMS[kind].title}.\n${lines}`;
  $$("[data-wa]").forEach((el) => { el.innerHTML = waButton(el.dataset.wa === "cv" ? "Bonjour Adem, j'ai lu votre CV et je souhaite échanger avec vous." : waHello); });
  /* CV à lire sur place : ni clic droit ni glisser-déposer. L'impression est bloquée dans index.css (15).
     Cela décourage la copie, mais une capture d'écran reste toujours possible. */
  const cv = $("[data-cv]");
  if (cv) ["contextmenu", "dragstart"].forEach((type) => cv.addEventListener(type, (e) => e.preventDefault()));

  function showAuth(view) {
    $(".studio-main", authDialog).innerHTML = `<div class="studio-top"><button class="icon-btn" type="button" data-prev aria-label="Question précédente">${icon("back")}</button><div class="studio-bar" aria-hidden="true"></div>${closeBtn}</div>
      <form class="studio-form" data-form="${view}" novalidate><div class="studio-stage">${AUTH_STEPS[view].map(askStep).join("")}</div>
        <div class="studio-foot"><p class="form-msg" role="alert"></p><button class="btn btn-main"></button></div></form>
      <div class="auth-links">${{
        login: '<p>Pas encore de compte ? <button class="link" type="button" data-view="signup">Créer un compte</button></p>',
        signup: '<p>Déjà inscrit ? <button class="link" type="button" data-view="login">Se connecter</button></p>',
        otp: '<p><button class="link" type="button" data-resend>Renvoyer un code</button></p>'
      }[view]}${afterLogin && view !== "otp" ? waButton(waOrder(afterLogin), "Commander sur WhatsApp") : ""}</div>`;
    openDialog(authDialog);
    face ??= makeBust($(".bust", authDialog));
    authGo(0);
    if (view === "otp") { face("yes"); }
    else if (afterLogin) say("Votre ticket est prêt. Il manque votre nom.");
  }
  /* Connexion fermée sans se connecter : on retrouve sa commande telle qu'elle était */
  authDialog.addEventListener("close", () => {
    const back = afterLogin;
    afterLogin = null;
    if (back) showOrder(back[0], back[1], back[2]);
  });

  const MAIL_ERRORS = {
    ferme: "L'envoi des codes par email n'est pas encore activé. Écrivez-moi sur WhatsApp, je m'occupe de votre demande.",
    attente: "Un code vient de partir. Patientez 40 secondes avant d'en demander un autre.",
    limite: "Trop de demandes pour le moment. Réessayez plus tard ou écrivez-moi sur WhatsApp.",
    code: "Code incorrect. Vérifiez les 6 chiffres.",
    expire: "Ce code a expiré. Demandez-en un nouveau.",
    essais: "Trop d'essais. Demandez un nouveau code.",
    champs: "Vérifiez votre nom et votre email."
  };
  async function issueOtp() {
    if (!mail.ready) throw Object.assign(new Error("mail"), { reason: "ferme" });
    await mail.call("otp", { email: pending.email, name: pending.name });
    pending.expires = Date.now() + 10 * 60 * 1000;
    pending.sentAt = Date.now();
    pending.tries = 0;
  }
  const finishLogin = async (name, welcome) => {
    const next = afterLogin;
    afterLogin = null;
    say(`C'est bon. Marhaba ${name.split(" ")[0]} !`, "yes");
    if (!reduced) await wait(1100);
    authDialog.close();
    toast(welcome ? `Marhaba ${name} ! Votre compte est prêt.` : `Marhaba ${name} !`);
    if (next) showOrder(next[0], next[1], next[2], true);
  };

  const AUTH_ACTIONS = {
    async login(data, msg) {
      const email = data.email.trim().toLowerCase();
      const user = accounts.find(email);
      const hash = await hashSecret(data.password, user?.salt ?? "vide");
      if (!user || hash !== user.hash) return setMsg(msg, "Email ou mot de passe incorrect.", "error");
      /* Mot de passe bon : un code envoyé par email termine la connexion */
      pending = { name: user.name, email, login: true };
      await issueOtp();
      showAuth("otp");
    },
    async signup(data, msg) {
      const email = data.email.trim().toLowerCase();
      const name = data.name.trim();
      if (!name) return setMsg(msg, "Indiquez votre nom.", "error");
      if (accounts.find(email)) return setMsg(msg, "Un compte existe déjà avec cet email. Connectez-vous.", "error");
      const salt = randomHex(16);
      pending = { name, email, salt, hash: await hashSecret(data.password, salt) };
      await issueOtp();
      showAuth("otp");
    },
    async otp(data, msg) {
      if (!pending) return showAuth("login");
      if (Date.now() > pending.expires) return setMsg(msg, "Ce code a expiré. Demandez-en un nouveau.", "error");
      if (pending.tries >= 5) return setMsg(msg, "Trop d'essais. Demandez un nouveau code.", "error");
      pending.tries += 1;
      /* Le code est créé et vérifié par le serveur, jamais dans la page */
      const { token } = await mail.call("check", { email: pending.email, code: data.code });
      const { name, email, salt, hash, login } = pending;
      pending = null;
      const known = login && accounts.find(email);
      accounts.save(known ? { ...known, token } : { name, email, salt, hash, token, orders: [] });
      accounts.signIn(email);
      await finishLogin(name, !login);
    }
  };
  authDialog.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const msg = $(".form-msg", form);
    const steps = $$(".step", form), input = $("input", steps[authAt]);
    setMsg(msg, "");
    const oops = (text) => {
      say(text, "no");
      if (!reduced) $(".step:not([hidden]) .control", form)?.animate([0, -12, 11, -8, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420 });
    };
    if (!input.validity.valid) {
      setMsg(msg, { name: "Indiquez votre nom.", email: "Écrivez un email valide, avec un @.", password: "Écrivez votre mot de passe.", newpass: "Il faut au moins 8 caractères.", code: "Le code contient 6 chiffres." }[steps[authAt].dataset.ask], "error");
      input.focus();
      return oops("Presque. Regardez encore.");
    }
    if (authAt < steps.length - 1) return authGo(authAt + 1);
    say("Je vérifie.", "wait");
    busy(form, () => AUTH_ACTIONS[form.dataset.form](Object.fromEntries(new FormData(form)), msg)).catch((err) => setMsg(msg,
      err.message === "insecure" ? "Les comptes demandent une connexion sécurisée. Ouvrez le site en https ou sur localhost."
        : MAIL_ERRORS[err.reason] ?? "Le service d'emails ne répond pas. Vérifiez votre connexion et réessayez.", "error"))
      .then(() => { if (msg.textContent.includes("WhatsApp")) msg.insertAdjacentHTML("beforeend", waButton(afterLogin ? waOrder(afterLogin) : waHello));
        if (!form.isConnected || !msg.classList.contains("is-error")) return;
        const wrong = /incorrect|Trop d'essais|expiré/.test(msg.textContent);
        oops(wrong ? "Raté. On réessaie ?" : "Il y a un problème.");
        if (wrong) { input.value = ""; input.focus(); }
      });
  });
  /* Il se retourne dès qu'on tape un mot de passe, et regarde le code s'écrire */
  authDialog.addEventListener("input", (e) => {
    setMsg($(".form-msg", authDialog), "");
    if (e.target.name === "password") say(e.target.type === "text" ? "Bon, juste un petit coup d'œil." : ASK.password[2], e.target.type === "text" ? "peek" : "away");
  });
  authDialog.addEventListener("click", async (e) => {
    if (e.target.closest("[data-prev]")) return authGo(authAt - 1);
    const view = e.target.closest("[data-view]");
    if (view) return showAuth(view.dataset.view);
    const eyeBtn = e.target.closest(".eye");
    if (eyeBtn) {
      const input = $("input", eyeBtn.parentElement);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      eyeBtn.innerHTML = icon(show ? "eyeoff" : "eye");
      eyeBtn.setAttribute("aria-pressed", show);
      eyeBtn.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe");
      say(show ? "Bon, juste un petit coup d'œil." : ASK.password[2], show ? "peek" : "away");
      return;
    }
    const resend = e.target.closest("[data-resend]");
    if (resend && pending) {
      const left = Math.ceil((pending.sentAt + 45000 - Date.now()) / 1000);
      if (left > 0) return toast(`Patientez ${left} s avant de demander un autre code.`);
      resend.disabled = true;
      try { await issueOtp(); showAuth("otp"); toast("Nouveau code envoyé."); }
      catch (err) { toast(MAIL_ERRORS[err.reason] ?? "Le code n'a pas pu être envoyé. Réessayez."); }
      resend.disabled = false;
    }
  });

  /* 7. Commandes et contact ----------------------------------------------------------- */
  /* La question posée à l'écran, si elle diffère de l'intitulé écrit sur le ticket et dans l'email */
  const QUESTIONS = {
    "Type de site": "Quel site voulez-vous ?", "Type d'application": "Quelle application ?", "Budget": "Quel budget avez-vous ?", "Pour quand ?": "C'est pour quand ?",
    "Style souhaité": "Quel style vous plaît ?", "Votre métier": "Quel est votre métier ?", "Type de création": "Que faut-il créer ?", "Type de vidéo": "Quelle vidéo voulez-vous ?",
    "Durée": "Elle dure combien de temps ?", "Type de mission": "De quoi avez-vous besoin ?", "Le site concerné": "À qui est le site ?", "Type de travail": "Quel travail avez-vous ?",
    "Université ou école": "Vous étudiez où ?", "Filière": "Quelle filière ?", "Année d'étude": "En quelle année ?"
  };
  /* Tous les services. Le premier champ de chaque formulaire donne les boutons affichés sur l'accueil.
     Un champ : [nom, question, choix], ou un type : "text", "area", "delai", "ecole", "filiere", "annee". */
  const BUDGET = ["budget", "Budget", ["À discuter", "Petit budget", "Budget moyen", "Budget important"]];
  const LIMIT = ["delai", "Pour quand ?", "delai"];
  const ORDER_FORMS = {
    site: { title: "Site web", text: "Pensé pour le téléphone, rapide et sécurisé.", fields: [
      ["type", "Type de site", ["Site vitrine", "Boutique en ligne", "Dashboard / SaaS", "Blog", "Refonte d'un site"]],
      BUDGET, LIMIT,
      ["details", "Détails", "area", "Votre activité, les pages souhaitées, des sites que vous aimez"]] },
    app: { title: "Application", text: "Du premier écran à la mise en ligne.", fields: [
      ["type", "Type d'application", ["Application mobile", "Application web", "Logiciel de bureau", "API et base de données"]],
      BUDGET, LIMIT,
      ["details", "Détails", "area", "À quoi sert l'application, qui va l'utiliser, les fonctions importantes"]] },
    portfolio: { title: "Création de portfolio", text: "Votre travail, présenté comme il le mérite.", fields: [
      ["style", "Style souhaité", ["Minimaliste", "Cyberpunk / Tech", "Professionnel"]],
      ["specialite", "Votre métier", ["Étudiant", "Développeur", "Designer", "Photographe ou vidéaste", "Architecte", "Autre métier"]],
      LIMIT,
      ["details", "Contenu", "area", "Vos projets, votre parcours, vos liens"]] },
    design: { title: "Design et marque", text: "Une identité claire, du logo aux réseaux.", fields: [
      ["type", "Type de création", ["Logo", "Carte de visite", "Posts Instagram", "Menu ou affiche", "Étiquette et packaging", "Maquette UI/UX"]],
      ["logo", "Avez-vous déjà un logo ?", ["Oui", "Non", "À refaire"]],
      LIMIT,
      ["marque", "Nom de la marque", "text"],
      ["details", "Détails", "area", "Les textes, les couleurs, le format, des exemples que vous aimez"]] },
    video: { title: "Montage vidéo", text: "Du format vertical au film de présentation.", fields: [
      ["type", "Type de vidéo", ["Reel ou TikTok", "Publicité", "Motion design", "Film de présentation", "Étalonnage"]],
      ["duree", "Durée", ["Moins de 30 s", "30 s à 1 min", "1 à 3 min", "Plus de 3 min"]],
      ["images", "Avez-vous déjà les images ?", ["Oui, toutes", "Une partie", "Non"]],
      LIMIT,
      ["details", "Détails", "area", "Le style, la musique, un exemple que vous aimez"]] },
    cyber: { title: "Cybersécurité", text: "Je cherche les failles avant les autres.", fields: [
      ["type", "Type de mission", ["Audit de site", "Sécurisation d'un site", "Conseil et formation"]],
      ["accord", "Le site concerné", ["Il m'appartient", "J'ai l'accord écrit du propriétaire", "Aucun site concerné"]],
      LIMIT,
      ["details", "Détails", "area", "L'adresse du site, ce qui vous inquiète. N'écrivez aucun mot de passe ici."]] },
    etudes: { title: "Services éducatifs", text: "Toutes les filières, de la L1 au doctorat, partout en Algérie.", fields: [
      ["travail", "Type de travail", ["TP", "Résumé de cours", "Cours / Explication", "Mini-projet", "Projet", "Projet de fin d'études (PFE)", "Présentation / Exposé", "Rapport / Mémoire", "Logiciel", "Autre travail"]],
      ["ecole", "Université ou école", "ecole"],
      ["filiere", "Filière", "filiere"],
      ["annee", "Année d'étude", "annee"],
      LIMIT,
      ["module", "Module", "text"],
      ["details", "Détails", "area", "Le sujet, les consignes, ce qui est déjà fait"]] }
  };
  const servicesEl = $("[data-services]");
  if (servicesEl) {
    servicesEl.innerHTML = Object.entries(ORDER_FORMS).map(([kind, f]) => `<li class="service">
      <div><h3>${f.title}</h3><p>${f.text}</p></div>
      <div class="choices" role="group" aria-label="${f.title}">${f.fields[0][2].map((c) => `<button type="button" data-order="${kind}" data-choice="${esc(c)}">${c}</button>`).join("")}</div></li>`).join("");
  }
  const orderDialog = makeDialog("modal", "Commande", '<div class="modal-in"></div>');
  const OTHER = { ecole: "Autre établissement", filiere: "Autre filière" };
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const isoDay = (d) => d.toLocaleDateString("en-CA");
  const longDay = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const DELAIS = [["3", "3 jours"], ["7", "1 semaine"], ["14", "2 semaines"], ["30", "1 mois"], ["libre", "Pas pressé"], ["date", "Autre date"]];
  /* Un choix : texte, ou [valeur, texte, précision] */
  const pills = (name, list, checked) => `<div class="pills">${list.map((o) => {
    const [value, text, note] = [].concat(o);
    return `<label><input type="radio" name="${name}" value="${esc(value)}" required${value === checked ? " checked" : ""}>${esc(text ?? value)}${note ? `<small>${note}</small>` : ""}</label>`;
  }).join("")}</div>`;
  /* Longue liste : on tape quelques lettres, les réponses se filtrent */
  const picker = (name, label, groups, other) => `<div class="finder"><input type="search" aria-label="Chercher : ${label}" placeholder="Tapez quelques lettres" autocomplete="off">
    <div class="found">${Object.entries(groups).map(([g, list]) => `<div><h3>${esc(g)}</h3>${pills(name, list)}</div>`).join("")}</div>${pills(name, [other])}</div>`;
  /* data-when="champ=valeur" (ou "champ!=valeur") : visible seulement si la réponse correspond */
  const when = (rule, inner) => `<div data-when="${esc(rule)}" hidden>${inner}</div>`;
  const other = (name, label) => `<input name="${name}_autre" aria-label="${label}" placeholder="${label}" required maxlength="120">`;
  const orderControls = {
    delai: () => pills("delai", DELAIS.map(([v, t]) => [v, t, Number(v) ? inDays(Number(v)).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) : ""]))
      + when("delai=date", `<input type="date" name="jour" aria-label="Date souhaitée" required min="${isoDay(new Date())}" max="${isoDay(inDays(730))}">`),
    ecole: () => pills("ecole", [...ETUDES.proches, ["liste", "Autre"]])
      + when("ecole=liste", picker("ecole_liste", "Université ou école", ETUDES.ecoles, OTHER.ecole))
      + when(`ecole_liste=${OTHER.ecole}`, other("ecole", "Nom de votre établissement")),
    filiere: () => when("ecole=USTO-MB", picker("filiere", "Filière à l'USTO", ETUDES.usto, OTHER.filiere))
      + when("ecole!=USTO-MB", picker("filiere", "Filière", ETUDES.filieres, OTHER.filiere))
      + when(`filiere=${OTHER.filiere}`, other("filiere", "Nom de votre filière")),
    annee: () => pills("cycle", Object.keys(ETUDES.annees))
      + Object.entries(ETUDES.annees).map(([cycle, list]) => when(`cycle=${cycle}`, pills("annee", list))).join("")
  };
  /* Réponses en clair, pour l'email et WhatsApp */
  const orderAnswer = {
    delai: (d) => {
      if (d.delai === "libre") return "Pas pressé";
      const day = d.delai === "date" ? new Date(`${d.jour}T12:00`) : inDays(Number(d.delai));
      const left = Math.round((new Date(`${isoDay(day)}T12:00`) - new Date(`${isoDay(new Date())}T12:00`)) / 864e5);
      return `${longDay(day)} (${left ? `dans ${left} jour${left > 1 ? "s" : ""}` : "aujourd'hui"})`;
    },
    ecole: (d) => d.ecole_autre ?? d.ecole_liste ?? d.ecole,
    filiere: (d) => d.filiere_autre ?? d.filiere,
    annee: (d) => `${d.cycle}, ${d.annee}`
  };
  const isText = (type) => type === "area" || type === "text";
  const orderField = ([name, label, type, placeholder = ""]) => (isText(type)
    ? `<div class="field"><label for="f-${name}">${label} <span class="hint">(facultatif)</span></label>${type === "area"
      ? `<textarea id="f-${name}" name="${name}" maxlength="3000" placeholder="${placeholder}"></textarea>`
      : `<input id="f-${name}" name="${name}" maxlength="120">`}</div>`
    : `<fieldset class="field"><legend><h2 tabindex="-1">${QUESTIONS[label] ?? label}</h2></legend>${Array.isArray(type) ? pills(name, type) : orderControls[type]()}</fieldset>`);
  /* Montre les questions utiles et désactive les autres : une question cachée n'est ni exigée ni envoyée */
  const syncOrder = (form) => $$("[data-when]", form).forEach((el) => {
    const [, name, not, value] = el.dataset.when.match(/^(\w+)(!?)=(.*)$/);
    const now = new FormData(form).get(name);
    const show = not ? Boolean(now) && now !== value : now === value;
    el.hidden = !show;
    $$("input, select", el).forEach((c) => { c.disabled = !show; if (!show && c.type === "radio") c.checked = false; });
  });
  /* Reprend l'université, la filière et l'année de la dernière commande */
  const refill = (form, saved) => Object.entries(saved).forEach(([name, value]) => {
    syncOrder(form);
    $$(`[name="${name}"]:enabled`, form).forEach((c) => {
      if (c.type === "radio") c.checked = c.value === value;
      else if (c.tagName !== "SELECT" || [...c.options].some((o) => o.value === value)) c.value = value;
    });
  });
  /* Écran de commande : une question à la fois, et un ticket qui se remplit à côté */
  const studio = makeDialog("studio", "Commande", '<div class="studio-in"></div>');
  const drafts = {}; // réponses gardées si l'écran est fermé avant l'envoi
  let flow = null;   // { kind, def, ref, form, steps, i }
  const formData = (form) => Object.fromEntries(new FormData(form));
  const stepDone = (step) => $$("input, textarea", step).every((c) => c.disabled || c.validity.valid);
  const answersOf = ({ def, form, steps }) => {
    const data = formData(form);
    return def.fields.map(([name, label, type], i) => {
      const done = isText(type) || stepDone(steps[i]);
      return { label: label.replace(/ \?$/, ""), text: isText(type), answer: done ? (orderAnswer[type]?.(data) ?? data[name] ?? "").trim() : "", step: Math.min(i, steps.length - 1) };
    });
  };
  const linesOf = (f) => answersOf(f).filter((a) => a.answer).map((a) => `${a.label} : ${a.answer}`).join("\n");
  /* Le ticket s'écrit lettre par lettre, comme un terminal, quand une réponse change */
  const typeIn = (el) => {
    const text = el.textContent;
    if (reduced || !text) return;
    el.classList.add("is-typing");
    const t0 = performance.now(), time = Math.min(600, 120 + text.length * 22);
    const tick = (t) => {
      const k = clamp((t - t0) / time, 0, 1);
      el.textContent = text.slice(0, Math.ceil(k * text.length));
      if (k < 1 && el.isConnected) requestAnimationFrame(tick); else { el.textContent = text; el.classList.remove("is-typing"); }
    };
    requestAnimationFrame(tick);
  };
  /* La réponse touchée s'envole vers le ticket */
  const fly = (label) => {
    const to = $(".ticket-lines [aria-current]", studio)?.getBoundingClientRect();
    const end = to?.width ? to : $(".ticket-head", studio).getBoundingClientRect();
    if (reduced || !label.animate) return;
    const from = label.getBoundingClientRect();
    const ghost = html(`<span class="ghost">${esc(label.firstElementChild.nextSibling.textContent)}</span>`);
    Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    studio.append(ghost);
    const x = end.left - from.left, y = end.top + end.height / 2 - from.top - from.height / 2;
    ghost.animate([{ transform: "none" }, { transform: `translate(${x * .5}px, ${y * .5 - 70}px) rotate(-5deg) scale(.8)`, offset: .5 }, { transform: `translate(${x}px, ${y}px) scale(.35)`, opacity: .2 }],
      { duration: 480, easing: "cubic-bezier(.5, 0, .3, 1)" }).finished.catch(() => {}).then(() => ghost.remove());
  };
  /* Commande envoyée : une gerbe de caractères de code */
  const burst = () => {
    if (reduced) return;
    const c = html('<canvas class="burst" aria-hidden="true"></canvas>'), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    studio.append(c);
    const box = $(".ticket-paper", studio).getBoundingClientRect(), colors = ["#a3a1ff", "#5653ff", "#b98cff", "#4ade9c", getComputedStyle($(".ticket", studio)).getPropertyValue("--paper")];
    const bits = Array.from({ length: innerWidth < 900 ? 70 : 130 }, () => {
      const a = Math.random() * Math.PI * 2, v = 260 + Math.random() * 720;
      return { x: box.left + box.width / 2, y: box.top + Math.min(box.height, 300) / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 320, s: 14 + Math.random() * 20, r: Math.random() * 6, c: colors[Math.random() * colors.length | 0], g: "01{}<>=;#/&+"[Math.random() * 12 | 0] };
    });
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      x.clearRect(0, 0, c.width, c.height);
      bits.forEach((b) => {
        x.save(); x.globalAlpha = clamp(1.9 - t, 0, 1); x.fillStyle = b.c; x.font = `700 ${b.s}px Consolas, monospace`;
        x.translate(b.x + b.vx * t, b.y + b.vy * t + 620 * t * t); x.rotate(b.r + t * 3); x.fillText(b.g, 0, 0); x.restore();
      });
      if (t < 1.9 && c.isConnected) requestAnimationFrame(tick); else c.remove();
    };
    requestAnimationFrame(tick);
  };
  const drawTicket = () => {
    const list = answersOf(flow);
    const before = flow.shown ?? [];
    flow.shown = list.map((a) => a.answer);
    $(".ticket-lines", studio).innerHTML = list.filter((a) => !a.text || a.answer).map((a) => `<li><button type="button" data-goto="${a.step}"${a.step === flow.i ? ' aria-current="step"' : ""}>
      <span>${a.label}</span><strong${a.answer ? "" : ' class="is-empty"'}${!a.text && a.answer && a.answer !== before[list.indexOf(a)] ? " data-new" : ""}>${a.answer ? esc(a.answer) : "À choisir"}</strong></button></li>`).join("");
    $$("[data-new]", studio).forEach(typeIn);
    const asked = list.filter((a) => !a.text);
    $(".ticket-count", studio).textContent = ((n) => `${n} réponse${n > 1 ? "s" : ""} sur ${asked.length}`)(asked.filter((a) => a.answer).length);
  };
  const goTo = (i, focus = true) => {
    flow.i = i;
    flow.steps.forEach((s, n) => { s.hidden = n !== i; });
    const last = i === flow.steps.length - 1;
    $("[data-prev]", studio).hidden = !i;
    $("[data-next]", studio).hidden = last;
    $("form .btn-main:not([type=button])", studio).hidden = !last;
    setMsg($(".form-msg", studio), "");
    const runner = $(".runner", studio);
    $(".studio-bar", studio).style.setProperty("--at", (i + 1) / flow.steps.length);
    if (!reduced) runner.animate([{ translate: "0 0" }, { translate: "0 -14px", offset: .4 }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
    $(".studio-stage", studio).scrollTop = 0;
    $(".ticket", studio).classList.remove("is-open");
    drawTicket();
    if (focus) $("h2", flow.steps[i]).focus({ preventScroll: true });
  };
  /* Question suivante sans réponse ; sinon la dernière étape */
  const goNext = () => {
    if (!stepDone(flow.steps[flow.i])) return setMsg($(".form-msg", studio), "Choisissez une réponse pour continuer.", "error");
    const n = flow.steps.findIndex((s, k) => k > flow.i && !stepDone(s));
    goTo(n < 0 ? flow.steps.length - 1 : n);
  };
  function showOrder(kind, choice, draft, send) {
    const def = ORDER_FORMS[kind];
    const asked = def.fields.filter((f) => !isText(f[2]));
    $(".studio-in", studio).innerHTML = `<div class="studio-main">
        <div class="studio-top"><button class="icon-btn" type="button" data-prev aria-label="Question précédente">${icon("back")}</button><div class="studio-bar" aria-hidden="true">${"<i></i>".repeat(asked.length + 1)}<span class="runner"></span></div>${closeBtn}</div>
        <form class="studio-form" data-kind="${kind}" novalidate><div class="studio-stage">
          ${asked.map((f) => `<section class="step" hidden>${orderField(f)}</section>`).join("")}
          <section class="step" hidden><h2 tabindex="-1">Un détail à ajouter ?</h2>${def.fields.filter((f) => isText(f[2])).map(orderField).join("")}</section></div>
          <div class="studio-foot"><p class="form-msg" role="alert"></p><button class="btn btn-main" type="button" data-next>Continuer</button><button class="btn btn-main" hidden>Envoyer la commande</button></div></form></div>
      <aside class="ticket" data-kind="${kind}" aria-label="Votre ticket"><div class="ticket-paper">
        <button class="ticket-head" type="button" data-ticket><span class="ticket-logo">Adem.</span><strong>${def.title}</strong><span class="ticket-count"></span></button>
        <ul class="ticket-lines"></ul><p class="ticket-ref">Commande <span></span></p></div></aside>`;
    flow = { kind, def, ref: `AH-${randomHex(3).toUpperCase()}`, form: $("form", studio), steps: $$(".step", studio) };
    $(".ticket-ref span", studio).textContent = flow.ref;
    const known = kind === "etudes" ? accounts.current?.study : null;
    refill(flow.form, { ...known, ...drafts[kind], ...draft, ...(choice && { [def.fields[0][0]]: choice }) });
    syncOrder(flow.form);
    openDialog(studio);
    const first = flow.steps.findIndex((s) => !stepDone(s));
    goTo(first < 0 ? flow.steps.length - 1 : first);
    if (send) flow.form.requestSubmit();
  }
  studio.addEventListener("close", () => { $(".burst", studio)?.remove(); if (flow) drafts[flow.kind] = formData(flow.form); });
  studio.addEventListener("input", (e) => {
    if (e.target.type === "search") {
      const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const q = plain(e.target.value.trim());
      $$(".found > div", e.target.parentElement).forEach((g) => {
        const labels = $$("label", g);
        labels.forEach((l) => { l.hidden = !plain(l.textContent).includes(q); });
        g.hidden = labels.every((l) => l.hidden);
      });
      return;
    }
    if (flow && e.target.form) { syncOrder(flow.form); drawTicket(); }
  });
  studio.addEventListener("click", (e) => {
    if (e.target.closest("[data-prev]")) return goTo(flow.i - 1);
    if (e.target.closest("[data-next]")) return goNext();
    if (e.target.closest("[data-ticket]")) return $(".ticket", studio).classList.toggle("is-open");
    const line = e.target.closest("[data-goto]");
    if (line && flow) return goTo(Number(line.dataset.goto));
    /* Une réponse touchée fait avancer. Au clavier (detail = 0), on garde le bouton Continuer */
    if (e.target.type === "radio" && e.detail && flow) {
      const { i } = flow;
      fly(e.target.parentElement);
      setTimeout(() => { if (flow?.i === i && stepDone(flow.steps[i])) goNext(); }, 260);
    }
  });
  /* Touches 1 à 9, comme dans un jeu */
  studio.addEventListener("keydown", (e) => {
    if (!flow || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || e.target.matches("textarea, input:not([type=radio])")) return;
    const pick = $$(".pills input:enabled", flow.steps[flow.i]).filter((c) => c.offsetParent)[e.key - 1];
    if (!pick) return;
    e.preventDefault();
    pick.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
  });
  $$("[data-order]").forEach((b) => b.addEventListener("click", () => showOrder(b.dataset.order, b.dataset.choice)));

  studio.addEventListener("submit", (e) => {
    e.preventDefault();
    if (flow.i < flow.steps.length - 1) return goNext();
    const missing = flow.steps.findIndex((s) => !stepDone(s));
    if (missing >= 0) return goTo(missing);
    const { kind, def, ref, form } = flow;
    const lines = linesOf(flow);
    const data = formData(form);
    const user = accounts.current;
    /* Le compte vient à la fin : les réponses attendent, puis la commande part toute seule */
    if (!user) { afterLogin = [kind, "", data, lines]; return showAuth(Object.keys(accounts.all()).length ? "login" : "signup"); }
    busy(form, async () => {
      const subject = `Commande ${ref}, ${def.title}`;
      const body = `Client : ${user.name} (${user.email})\n${lines}`;
      const wa = waButton(`Bonjour Adem, voici ma commande ${ref}, ${def.title}.\nNom : ${user.name}\n${lines}`, "Envoyer sur WhatsApp");
      let clientMailed = false;
      if (mail.ready) {
        /* Si l'envoi échoue, le formulaire reste rempli et WhatsApp prend le relais */
        try { clientMailed = (await mail.call("order", { token: user.token, name: user.name, email: user.email, subject, message: lines, ref, kind, title: def.title })).copy; }
        catch (err) {
          const msg = $(".form-msg", form);
          setMsg(msg, `${err.reason === "limite" ? "Trop de commandes aujourd'hui." : "La commande n'est pas partie."} Réessayez, ou envoyez-la sur WhatsApp.`, "error");
          msg.insertAdjacentHTML("beforeend", wa);
          return;
        }
      }
      user.orders = [{ ref, title: def.title, date: Date.now(), lines }, ...(user.orders ?? [])];
      if (data.ecole) user.study = Object.fromEntries(Object.entries(data).filter(([k]) => /^(ecole|filiere|cycle|annee)/.test(k)));
      accounts.save(user);
      drawTicket();
      flow = null;
      delete drafts[kind];
      $(".studio-main", studio).innerHTML = `<div class="studio-top"><span></span>${closeBtn}</div><div class="studio-done"><h2 tabindex="-1">Marhaba ${esc(user.name)}, c'est ${mail.ready ? "envoyé" : "prêt"}.</h2>
        ${mail.ready
          ? `<p>Votre commande ${ref} est bien arrivée.${clientMailed ? " Une confirmation part dans votre boîte mail." : ""} Je vous réponds avec une proposition.</p>
             <button class="btn btn-main" type="button" data-close>Fermer</button>${wa}`
          : `<p>Votre commande ${ref} est prête. Une dernière étape : envoyez-la.</p>
             ${wa}<a class="btn btn-main" href="${esc(mail.link(subject, body))}">Envoyer par email</a>`}</div>`;
      $$(".ticket button", studio).forEach((b) => { b.disabled = true; });
      $(".ticket", studio).classList.add(mail.ready ? "is-sent" : "is-ready");
      $("h2", studio).focus();
      if (mail.ready) setTimeout(() => { if (studio.open) burst(); }, 450);
    });
  });

  function showOrders() {
    const list = accounts.current?.orders ?? [];
    $(".modal-in", orderDialog).innerHTML = `<div class="modal-head"><h2>Mes commandes</h2>${closeBtn}</div>
      ${list.length
        ? `<ul class="orders">${list.map((o) => `<li><strong>${esc(o.title)}</strong> <span>${esc(o.ref)}</span><br><time>${new Date(o.date).toLocaleDateString("fr-FR", { dateStyle: "long" })}</time></li>`).join("")}</ul>`
        : '<p>Aucune commande pour le moment. Choisissez un service pour commencer.</p><a class="btn btn-main" href="index.html#services" data-close>Voir les services</a>'}`;
    openDialog(orderDialog);
  }

  /* Contact comme un niveau de jeu : le personnage avance et ouvre un bloc à chaque réponse.
     Sans JavaScript, le formulaire reste entier. */
  const quest = $("[data-contact]");
  if (quest) {
    const asks = $$("[data-ask]", quest), msg = $(".form-msg", quest), btn = $(".form-end .btn-main", quest);
    const level = html(`<div class="level full">${asks.map((a, i) => `<button type="button" class="bloc" data-to="${i}" style="--x:${i}"><b aria-hidden="true">?</b><span>${a.dataset.ask}</span></button>`).join("")}
      <span class="drapeau" aria-hidden="true"></span><span class="runner" aria-hidden="true"></span></div>`);
    const again = html('<button class="btn btn-main" type="button" hidden>Écrire un autre message</button>');
    const valid = (a) => $$("input, textarea", a).every((c) => c.validity.valid);
    const paint = () => $$(".bloc", level).forEach((b, i) => {
      const done = valid(asks[i]);
      if (done && !b.classList.contains("is-done") && !reduced) b.animate([{ translate: "0 0" }, { translate: "0 -12px" }, { translate: "0 0" }], { duration: 300, easing: "ease-out" });
      b.classList.toggle("is-done", done);
      $("b", b).textContent = done ? "✓" : "?";
    });
    let at = 0;
    const jump = () => { if (!reduced) $(".runner", level).animate([{ translate: "0 0" }, { translate: "0 -38px", offset: .45 }, { translate: "0 0" }], { duration: 520, easing: "ease-out" }); };
    const walk = (i, focus = true) => {
      at = i;
      asks.forEach((a, n) => { a.hidden = n !== i; });
      $$(".bloc", level).forEach((b, n) => { if (n === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      level.style.setProperty("--step", i);
      const end = i === asks.length;
      btn.hidden = end; again.hidden = !end;
      btn.textContent = i === asks.length - 1 ? "Envoyer le message" : "Continuer";
      level.classList.toggle("is-won", end);
      jump(); paint();
      if (focus && !end) $("input, textarea", asks[i]).focus({ preventScroll: true });
    };
    quest.noValidate = true;
    quest.classList.add("is-game");
    quest.prepend(level);
    $(".form-end", quest).append(again);
    quest.addEventListener("refresh", paint);
    quest.addEventListener("input", () => { setMsg(msg, ""); paint(); });
    level.addEventListener("click", (e) => {
      const b = e.target.closest("[data-to]");
      if (b && at < asks.length) walk(Number(b.dataset.to));
    });
    /* Un projet touché fait avancer. Au clavier (detail = 0), on garde le bouton Continuer */
    asks[0].addEventListener("click", (e) => { if (e.target.type === "radio" && e.detail) setTimeout(() => { if (at === 0) walk(1); }, 280); });
    again.addEventListener("click", () => { quest.reset(); setMsg(msg, ""); fillContact(accounts.current); walk(0); });
    quest.addEventListener("submit", (e) => {
      e.preventDefault();
      if (at === asks.length) return;
      const bad = asks.findIndex((a, i) => (i <= at || at === asks.length - 1) && !valid(a));
      if (bad >= 0) {
        if (bad !== at) walk(bad);
        setMsg(msg, ["Choisissez un projet.", "Écrivez quelques mots sur votre idée.", "Il me faut votre nom et un email valide."][bad], "error");
        return $$("input, textarea", asks[bad]).find((c) => !c.validity.valid).focus();
      }
      if (at < asks.length - 1) return walk(at + 1);
      const d = Object.fromEntries(new FormData(quest));
      const subject = `${d.service}, message de ${d.name}`;
      const body = `Nom : ${d.name}\nEmail : ${d.email}\nService : ${d.service}\n\n${d.message}`;
      if (!mail.ready) {
        setMsg(msg, "Votre message est prêt. ", "ok");
        msg.append(html(`<a class="link" style="color:inherit" href="${esc(mail.link(subject, body))}">L'envoyer depuis ma messagerie</a>`));
        return;
      }
      busy(quest, () => mail.call("contact", { email: d.email, subject, message: body }))
        .then(() => { walk(asks.length); setMsg(msg, `Marhaba ${d.name}, votre message est envoyé.`, "ok"); })
        .catch(() => setMsg(msg, `Le message n'est pas parti. Réessayez ou écrivez à ${CONFIG.owner.email}.`, "error"));
    });
    walk(0, false);
  }

  /* Bandes défilantes : elles avancent seules, en boucle, et se font glisser au doigt.
     Elles s'arrêtent au survol, au clavier, hors de l'écran et avec leur bouton. */
  const clip = (file, alt, ext = "webm") => `<video muted loop playsinline preload="none" poster="assets/videos/${file}.webp" aria-label="${esc(alt)}"><source src="assets/videos/${file}.${ext}" type="video/${ext}"></video>`;
  const makeReel = (section, { speed = 0.03 } = {}) => {
    const reel = $("[data-reel]", section);
    const track = $(".reel-track", reel);
    const btn = $("[data-reel-toggle]", section.closest("section"));
    let playing = !reduced;
    let hold = false;
    let seen = false;
    let count = 0;
    let loop = 0; // largeur d'un jeu complet
    let pos = 0;
    let last = 0;
    let items = [];
    const build = () => {
      count = items.length;
      track.innerHTML = items.join("");
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const width = track.scrollWidth + gap;
      loop = width;
      for (let n = Math.ceil(reel.clientWidth / width) + 1; n > 0; n--) track.insertAdjacentHTML("beforeend", items.join(""));
      [...track.children].slice(count).forEach((c) => { c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; });
      pos = speed < 0 ? loop : 0;
      reel.scrollLeft = pos;
    };
    const tick = (t) => {
      const dt = Math.min(50, t - last);
      last = t;
      if (loop) {
        if (Math.abs(reel.scrollLeft - pos) > 2) pos = reel.scrollLeft; // le visiteur a fait glisser la bande
        if (playing && !hold) {
          pos += dt * speed;
          if (pos >= loop) pos -= loop;
          else if (pos <= 0) pos += loop;
          reel.scrollLeft = pos;
        }
      }
      if (seen) requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      const was = seen;
      seen = e.isIntersecting;
      if (seen && !was) { last = performance.now(); requestAnimationFrame(tick); }
    }).observe(reel);
    [["pointerenter", true], ["pointerleave", false], ["focusin", true], ["focusout", false]].forEach(([type, v]) => reel.addEventListener(type, () => { hold = v; }));
    const label = () => { btn.textContent = playing ? "Mettre en pause" : "Faire défiler"; };
    btn.addEventListener("click", () => { playing = !playing; label(); });
    label();
    let w = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; build(); } });
    return (list) => { items = list; build(); };
  };

  /* 8. Projets et galerie ---------------------------------------------------------------- */
  const projectsEl = $("[data-projects]");
  const layoutProjects = () => {
    /* Rythme 7/5 puis 5/7. Une carte seule sur sa ligne prend toute la largeur. */
    const visible = $$(".project", projectsEl);
    visible.forEach((p, i) => {
      p.classList.toggle("is-wide", i % 4 === 0 || i % 4 === 3);
      p.classList.toggle("is-full", i === visible.length - 1 && i % 2 === 0);
    });
  };
  if (projectsEl) {
    const only = projectsEl.dataset.projects;
    const list = PROJECTS.filter((p) => p.listed !== false && (!only || (p.category.includes(only) && p.id !== "dashboard")));
    const cardOf = (p, media) => `<a class="project" href="${esc(p.url)}" data-id="${p.id}" data-view>
        <div class="project-media">${media}</div>
        <div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div></a>`;
    if (projectsEl.matches("[data-show]")) {
      /* Accueil : une vitrine. On choisit un nom, le projet s'affiche en grand. */
      projectsEl.innerHTML = `<div class="show-tabs" role="tablist" aria-label="Sites et applications">${list.map((p) => `<button type="button" role="tab" id="t-${p.id}" aria-controls="show-panel" data-id="${p.id}">${esc(p.title)}</button>`).join("")}</div>
        <div class="show-panel" id="show-panel" role="tabpanel"><div class="show-stage"></div>
          <div class="show-info"><p></p><div class="reel-tools"><button class="btn" type="button" data-show-play></button><a class="btn btn-main" data-show-link>Voir le projet</a></div></div></div>`;
      const stage = $(".show-stage", projectsEl);
      const tabs = $$("[role=tab]", projectsEl);
      const playBtn = $("[data-show-play]", projectsEl);
      let playing = !reduced;
      let seen = false;
      const sync = () => {
        const v = $("video:last-child", stage);
        playBtn.hidden = !v;
        playBtn.textContent = playing ? "Mettre en pause" : "Lire la vidéo";
        if (v) { if (playing && seen) v.play().catch(() => {}); else v.pause(); }
      };
      const pick = (id) => {
        const p = list.find((x) => x.id === id);
        tabs.forEach((t) => { const on = t.dataset.id === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
        $(".show-panel", projectsEl).setAttribute("aria-labelledby", `t-${id}`);
        const old = [...stage.children];
        stage.insertAdjacentHTML("beforeend", p.video ? clip(p.video, p.title) : projectArt(p));
        setTimeout(() => old.forEach((x) => x.remove()), reduced ? 0 : 450);
        $(".show-info p", projectsEl).textContent = p.summary;
        $("[data-show-link]", projectsEl).href = p.url;
        sync();
      };
      tabs.forEach((t, i) => {
        t.addEventListener("click", () => { if (t.getAttribute("aria-selected") !== "true") pick(t.dataset.id); });
        t.addEventListener("keydown", (e) => {
          const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
          if (!move) return;
          e.preventDefault();
          const next = tabs[(i + move + tabs.length) % tabs.length];
          next.focus();
          pick(next.dataset.id);
        });
      });
      playBtn.addEventListener("click", () => { playing = !playing; sync(); });
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(stage);
      pick(list[0].id);
    } else {
      projectsEl.innerHTML = list.map((p) => cardOf(p, projectArt(p))).join("");
      layoutProjects();
    }
  }

  /* Une bande par famille d'images : data-band="logos", "fruits" ou "clothes" (listes dans GALLERY) */
  $$("[data-band]").forEach((el, i) => {
    const kind = el.dataset.band;
    makeReel(el, { speed: i % 2 ? -0.03 : 0.03 })(GALLERY[kind].map((g) => `<a class="post${kind === "logos" ? " is-logo" : ""}" href="project-design.html#${kind}" aria-label="Voir : ${esc(g.title)}" data-view>${g.art.replace('loading="lazy"', "")}</a>`));
  });

  $$("[data-gallery]").forEach((el) => {
    const kind = el.dataset.gallery;
    el.innerHTML = GALLERY[kind].map((g, i) => `<button class="work" type="button" data-kind="${kind}" data-index="${i}" data-view aria-label="Agrandir : ${esc(g.title)}">
      <div class="work-media" ${g.back ? 'style="overflow:visible"' : ""}>${g.back ? `<div class="flip"><div class="flip-in"><div>${g.art}</div><div>${g.back}</div></div></div>` : g.art}</div>
      <span><strong>${esc(g.title)}</strong><small>${esc(g.note)}</small></span></button>`).join("");
  });

  /* 9. Visionneuse : molette, pincement, glisser, clavier ----------------------------------- */
  if ($("[data-gallery]")) {
    const box = makeDialog("lightbox", "Visionneuse", `<div class="lightbox-in">
      <div class="lightbox-bar"><h2></h2><div>
        <button class="icon-btn" type="button" data-zoom="out" aria-label="Réduire">${icon("minus")}</button>
        <button class="icon-btn" type="button" data-zoom="in" aria-label="Agrandir">${icon("plus")}</button>
        <button class="icon-btn" type="button" data-zoom="reset" aria-label="Taille d'origine">${icon("reset")}</button>${closeBtn}</div></div>
      <div class="lightbox-stage"></div>
      <div class="lightbox-nav"><button class="icon-btn" type="button" data-step="-1" aria-label="Précédent">${icon("back")}</button><button class="icon-btn" type="button" data-step="1" aria-label="Suivant">${icon("next")}</button></div></div>`);
    const area = $(".lightbox-in", box);
    const stage = $(".lightbox-stage", box);
    const view = { s: 1, x: 0, y: 0, kind: "logos", i: 0 };
    const draw = () => { stage.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`; };
    /* Zoom centré sur un point de l'écran */
    const zoomAt = (factor, cx = innerWidth / 2, cy = innerHeight / 2) => {
      const s = clamp(view.s * factor, 1, 8);
      const k = s / view.s;
      const ox = cx - innerWidth / 2;
      const oy = cy - innerHeight / 2;
      view.x = s === 1 ? 0 : ox - (ox - view.x) * k;
      view.y = s === 1 ? 0 : oy - (oy - view.y) * k;
      view.s = s;
      draw();
    };
    const show = () => {
      const g = GALLERY[view.kind][view.i];
      $("h2", box).textContent = g.title;
      stage.innerHTML = g.art + (g.back ?? "");
      stage.classList.toggle("is-pair", Boolean(g.back));
      Object.assign(view, { s: 1, x: 0, y: 0 });
      draw();
    };
    const step = (n) => { const len = GALLERY[view.kind].length; view.i = (view.i + n + len) % len; show(); };
    $$(".work").forEach((w) => w.addEventListener("click", () => {
      view.kind = w.dataset.kind;
      view.i = Number(w.dataset.index);
      show();
      openDialog(box);
    }));
    let moved = 0;
    area.addEventListener("click", (e) => {
      const z = e.target.closest("[data-zoom]");
      const s = e.target.closest("[data-step]");
      if (z) { if (z.dataset.zoom === "reset") zoomAt(0); else zoomAt(z.dataset.zoom === "in" ? 1.5 : 1 / 1.5); }
      else if (s) step(Number(s.dataset.step));
      else if (e.target === area && moved < 6) box.close();
    });
    area.addEventListener("dblclick", (e) => { if (stage.contains(e.target)) zoomAt(view.s > 1 ? 0 : 2.5, e.clientX, e.clientY); });
    area.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); }, { passive: false });
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "+" || e.key === "=") zoomAt(1.5);
      if (e.key === "-") zoomAt(1 / 1.5);
    });
    const pts = new Map();
    let gap = 0;
    const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    area.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      stage.classList.add("is-drag");
      if (pts.size === 2) gap = spread();
    });
    addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) {
        const now = spread();
        const [a, b] = [...pts.values()];
        zoomAt(now / gap, (a.x + b.x) / 2, (a.y + b.y) / 2);
        gap = now;
      } else if (view.s > 1) { view.x += dx; view.y += dy; draw(); }
    });
    const drop = (e) => { pts.delete(e.pointerId); if (!pts.size) stage.classList.remove("is-drag"); };
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
  }

  /* 10. Démo dashboard et fiche projet -------------------------------------------------------- */
  const demo = $("[data-demo]");
  if (demo) {
    const DATA = {
      7: { range: "Ventes des 7 derniers jours", sales: 118400, orders: 82, points: [30, 42, 38, 55, 48, 70, 82] },
      30: { range: "Ventes des 30 derniers jours", sales: 482000, orders: 316, points: [22, 35, 30, 48, 44, 58, 52, 66, 60, 88] },
      12: { range: "Ventes des 12 derniers mois", sales: 5264000, orders: 3480, points: [18, 24, 28, 26, 40, 52, 47, 60, 58, 72, 84, 95] }
    };
    const fmt = (n) => Math.round(n).toLocaleString("fr-FR");
    const state = { sales: 0, orders: 1, pts: Array(40).fill(0) };
    /* Même nombre de points pour chaque période : la courbe peut se transformer */
    const resample = (a) => Array.from({ length: 40 }, (_, i) => {
      const t = (i / 39) * (a.length - 1);
      const k = Math.min(Math.floor(t), a.length - 2);
      const f = (1 - Math.cos((t - k) * Math.PI)) / 2;
      return a[k] + (a[k + 1] - a[k]) * f;
    });
    const paint = () => {
      const d = state.pts.map((v, i) => `${i ? "L" : "M"}${((i / 39) * 700).toFixed(1)} ${(250 - v * 2.4).toFixed(1)}`).join("");
      $(".curve", demo).setAttribute("d", d);
      $(".area", demo).setAttribute("d", `${d}L700 260L0 260Z`);
      $("[data-kpi=sales]", demo).textContent = `${fmt(state.sales)} DA`;
      $("[data-kpi=orders]", demo).textContent = fmt(state.orders);
      $("[data-kpi=basket]", demo).textContent = `${fmt(state.sales / Math.max(state.orders, 1))} DA`;
    };
    let run = 0;
    const setPeriod = (key) => {
      const to = DATA[key];
      const target = resample(to.points);
      const from = { sales: state.sales, orders: state.orders, pts: [...state.pts] };
      const id = ++run;
      const start = performance.now();
      $("[data-range]", demo).textContent = to.range;
      $$("[data-period]", demo).forEach((b) => b.setAttribute("aria-pressed", b.dataset.period === key));
      const tick = (now) => {
        if (id !== run) return;
        const t = reduced ? 1 : clamp((now - start) / 700, 0, 1);
        const k = 1 - (1 - t) ** 4;
        state.sales = from.sales + (to.sales - from.sales) * k;
        state.orders = from.orders + (to.orders - from.orders) * k;
        state.pts = target.map((v, i) => from.pts[i] + (v - from.pts[i]) * k);
        paint();
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    $$("[data-period]", demo).forEach((b) => b.addEventListener("click", () => setPeriod(b.dataset.period)));
    setPeriod("30");
  }

  if (document.body.dataset.page === "case") {
    const id = new URLSearchParams(location.search).get("projet");
    const i = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
    const p = PROJECTS[i];
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    document.title = `${p.title}, Adem Hadj`;
    $$("[data-case]").forEach((el) => { el.textContent = p[el.dataset.case] ?? ""; });
    $("[data-case-art]").innerHTML = projectArt(p);
    if (p.external) $("[data-case-link]").innerHTML = `<a class="btn btn-main" data-magnetic href="${esc(p.external.href)}" target="_blank" rel="noopener">${esc(p.external.label)}</a>`;
    $(".case").insertAdjacentHTML("afterend", (p.more ?? []).map((src) => `<img class="case-more" src="${esc(src)}" alt="Autre vue de ${esc(p.title)}" loading="lazy">`).join(""));
    if (p.repo && window.ACTIVITY?.repos[p.repo]) {
      $("[data-case-activity]").hidden = false;
      $("[data-case-activity] [data-activity]").dataset.activity = p.repo;
    }
    const n = $("[data-case-next]");
    n.href = next.url;
    $("strong", n).textContent = next.title;
  }

  /* Carrés d'activité, comme sur GitHub : un carré par jour, puis la part de chaque langage */
  const REPO_NAMES = { "devops-adem-binome": "DevOps et Git Lab", "hisn-maquettes": "HISN", sensorhub: "SensorHub", "manabir-al-iman": "Manabir Al-Iman", "sqli-sec-lab-adem-taher-": "SQLi Sec Lab", "les-zianides": "Les Zianides" };
  const LANG_COLORS = { JavaScript: "#f1e05a", PHP: "#7a86c8", HTML: "#e8623f", CSS: "#9b6bd6", "C++": "#f34b7d", Python: "#4a8fd0" };
  $$("[data-activity]").forEach((box) => {
    const all = window.ACTIVITY?.repos;
    const only = box.dataset.activity;
    if (!all || (!only && document.body.dataset.page === "case")) return;
    const DAY = 864e5;
    const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
    const long = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const plural = (n) => `${n} commit${n > 1 ? "s" : ""}`;
    /* La grille va de la semaine du premier commit à la dernière mise à jour, 14 semaines au moins, un an au plus */
    const monday = (ms) => ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY;
    const end = Date.parse(ACTIVITY.updated);
    const first = Date.parse(Object.values(all).flatMap((r) => Object.keys(r.days)).sort()[0]);
    const from = Math.max(Math.min(monday(first), monday(end) - 13 * 7 * DAY), monday(end) - 52 * 7 * DAY);
    const weeks = Math.round((monday(end) - from) / (7 * DAY)) + 1;
    const names = Object.keys(REPO_NAMES).filter((n) => all[n]);

    const show = (repo) => {
      const picked = repo ? [repo] : Object.keys(all);
      const days = {}, langs = {};
      picked.forEach((n) => {
        Object.entries(all[n].days).forEach(([d, c]) => { (days[d] ??= []).push([n, c]); });
        Object.entries(all[n].languages).forEach(([l, c]) => { langs[l] = (langs[l] ?? 0) + c; });
      });
      const count = (d) => (days[d] ?? []).reduce((s, [, c]) => s + c, 0);
      const worked = Object.keys(days).sort();
      const total = worked.reduce((s, d) => s + count(d), 0);
      const bytes = Object.values(langs).reduce((s, c) => s + c, 0);
      const parts = Object.entries(langs).map(([l, c]) => [l, (c / bytes) * 100]).sort((a, b) => b[1] - a[1]);
      const main = parts.filter(([, v]) => v >= 1);
      const rest = 100 - main.reduce((s, [, v]) => s + v, 0);
      if (rest > 0.05) main.push(["Autres", rest]);
      let months = "", squares = "", month = -1;
      for (let w = 0; w < weeks; w++) {
        const start = new Date(from + w * 7 * DAY);
        if (start.getUTCMonth() !== month && w < weeks - 1) {
          /* Un mois à peine entamé laisse la place au suivant */
          const next = new Date(from + (w + 1) * 7 * DAY).getUTCMonth();
          if (w || next === start.getUTCMonth()) months += `<span style="grid-column:${w + 1}">${start.toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" })}</span>`;
          month = start.getUTCMonth();
        }
        for (let d = 0; d < 7; d++) {
          const day = iso(from + (w * 7 + d) * DAY);
          const n = count(day);
          squares += day > ACTIVITY.updated ? '<i class="off"></i>' : `<i data-day="${day}" data-level="${n ? Math.min(4, Math.ceil(n / 2)) : 0}"></i>`;
        }
      }
      const range = worked.length > 1 ? `du ${long(worked[0])} au ${long(worked.at(-1))}` : `le ${long(worked[0])}`;
      const summary = `${plural(total)} en ${worked.length} jour${worked.length > 1 ? "s" : ""}, ${range}.`;
      $(".act-grid", box).innerHTML = `<div class="act-months" style="--weeks:${weeks}" aria-hidden="true">${months}</div>
        <div class="act-days" aria-hidden="true"><span>lun.</span><span>mer.</span><span>ven.</span></div>
        <div class="act-squares" style="--weeks:${weeks}" role="img" aria-label="${esc(summary)}">${squares}</div>`;
      const note = $(".act-note", box);
      note.textContent = summary;
      const tell = (e) => {
        const day = e.target.dataset.day;
        if (!day) return;
        const where = (days[day] ?? []).map(([n]) => REPO_NAMES[n] ?? "Profil GitHub").join(", ");
        note.textContent = count(day) ? `${long(day)} : ${plural(count(day))}${repo ? "" : `, ${where}`}.` : `${long(day)} : aucun commit.`;
      };
      const grid = $(".act-squares", box);
      grid.addEventListener("pointerover", tell);
      grid.addEventListener("click", tell);
      grid.addEventListener("pointerleave", () => { note.textContent = summary; });
      const pct = (v) => (v < 1 ? "moins de 1 %" : `${Math.round(v)} %`);
      $(".act-langs", box).innerHTML = `<div class="act-bar" aria-hidden="true">${main.map(([l, v]) => `<i style="--v:${v};--c:${LANG_COLORS[l] ?? "var(--muted)"}"></i>`).join("")}</div>
        <ul>${main.map(([l, v]) => `<li><i style="--c:${LANG_COLORS[l] ?? "var(--muted)"}" aria-hidden="true"></i>${esc(l)} <span>${pct(v)}</span></li>`).join("")}</ul>`;
      $$("[data-repo]", box).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.repo === repo)));
    };
    box.className = "activity";
    box.innerHTML = `${only ? "" : `<div class="act-repos" role="group" aria-label="Projet">${["", ...names].map((n) => `<button type="button" data-repo="${n}">${n ? REPO_NAMES[n] : "Tous les projets"}</button>`).join("")}</div>`}
      <div class="act-grid"></div><p class="act-note" role="status"></p><div class="act-langs"></div>
      <p class="act-source">Données de mon GitHub, le ${long(ACTIVITY.updated)}. <a class="link" href="${esc(CONFIG.links.github)}${only ? `/${esc(only)}` : ""}" target="_blank" rel="noopener">Voir sur GitHub</a></p>`;
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-repo]"); if (b) show(b.dataset.repo); });
    show(only);
  });

  /* 11. Accueil --------------------------------------------------------------------------------- */
  /* Vrais chiffres, comptés dans activite.js. Le dépôt du profil n'est pas un projet. */
  const repos = Object.values(window.ACTIVITY?.repos ?? {});
  const STATS = {
    commits: repos.flatMap((r) => Object.values(r.days)).reduce((s, n) => s + n, 0),
    days: new Set(repos.flatMap((r) => Object.keys(r.days))).size,
    projects: Object.keys(REPO_NAMES).filter((n) => window.ACTIVITY?.repos[n]).length
  };
  if (repos.length) $$("[data-count]").forEach((el) => { el.textContent = STATS[el.dataset.count]; });

  /* Effet machine à écrire */
  const typed = $(".typed");
  /* Coupe chaque métier en deux lignes équilibrées : la hauteur du titre ne bouge jamais */
  const twoLines = (s) => {
    const words = s.split(" ");
    const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
    const longest = (c) => Math.max(c[0].length, c[1].length);
    return cuts.length ? cuts.reduce((best, c) => (longest(c) < longest(best) ? c : best)).join("\n") : s;
  };
  /* Titre long : un peu plus petit, pour rester sur deux lignes */
  const sizeTitle = (s) => typed.parentElement.classList.toggle("is-long", s.split("\n").some((l) => l.length > 14));
  async function typewriter() {
    let i = 0;
    for (;;) {
      await wait(2200);
      const from = typed.textContent;
      for (let n = from.length; n >= 0; n--) { typed.textContent = from.slice(0, n); await wait(24); }
      i = (i + 1) % CONFIG.roles.length;
      const word = twoLines(CONFIG.roles[i]);
      sizeTitle(word);
      for (let n = 1; n <= word.length; n++) { typed.textContent = word.slice(0, n); await wait(48 + Math.random() * 40); }
    }
  }
  if (typed) {
    typed.textContent = twoLines(CONFIG.roles[0]);
    sizeTitle(typed.textContent);
    if (!reduced) typewriter();
  }

  /* Buste 3D : une petite scène (fonctions de distance) calculée en direct,
     éclairée puis dessinée avec des caractères. La tête suit le pointeur.
     Le personnage reprend les traits d'Adem : boucles, lunettes, moustache, bouc, tour de cou. */
  const makeBust = (bust) => {
    const canvas = $("canvas", bust);
    const ctx = canvas.getContext("2d");
    const photo = CONFIG.owner.portrait;
    if (photo) bust.prepend(html(`<img src="${esc(photo)}" alt="">`));
    const RAMP = ["·:", ":;", "=+", "<>", "01", "{}", "#%", "&@"];
    const NOISE = "01<>/{}#$%&*+=?";
    let W = 0, H = 0, cols = 0, rows = 0, unit = 1, ox = 0, oy = 0;
    let CW = 10, CH = 13, coarse = 1, slow = 0;
    let ink = "", accent = "", violet = "", danger = "", okay = "", light = false;
    /* Humeur (écran de connexion) : away = dos tourné, peek = regard en coin, wait, no, yes */
    let mood = "", moodAt = 0;
    let yaw = -0.45, pitch = 0, cy = 1, sy = 0, cp = 1, sp = 0;
    let seeds = new Float32Array(0);
    let cells = []; // dernier calcul de chaque case : [matière, lumière, contour, profondeur], ou null si vide
    const glyphs = new Map(); // forme de chaque caractère, en pixels
    let image = null, pixels = null, scale = 1, tick = 0;
    const mouse = { x: -1e4, y: -1e4, tx: -0.35, ty: 0.05, last: -1e4 };

    /* Math.hypot est lent : longueurs calculées à la main */
    const len2 = (x, y) => Math.sqrt(x * x + y * y);
    const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
    const ell = (x, y, z, a, b, c) => {
      const k0 = len3(x / a, y / b, z / c);
      const k1 = len3(x / (a * a), y / (b * b), z / (c * c));
      return k1 ? (k0 * (k0 - 1)) / k1 : -a;
    };
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    let mat = 0; // 0 peau, 1 cheveux, 2 lunettes, 3 vêtement, 4 tour de cou, 5 barbe et sourcils
    const map = (x, y, z) => {
      /* Épaules, cou et col : fixes, sans effet au-dessus du menton */
      let d = 9;
      mat = 3;
      if (y < -0.1) {
        d = smin(ell(x, y + 1.95, z - 0.12, 1.32, 1.2, 0.6), len2(len2(x, z - 0.06) - 0.36, (y + 0.78) * 0.9) - 0.12, 0.18);
        /* Tour de cou, avec des plis */
        const wrap = Math.max(len2(x, z - 0.04) - 0.35 - Math.sin(y * 26 + x * 5) * 0.025, Math.abs(y + 0.62 + x * 0.06) - 0.17) * 0.8;
        if (wrap < d) { d = wrap; mat = 4; }
        if (y < -1) return d;
      }
      /* Loin de la tête, une sphère englobante suffit */
      const far = len3(x, y - 0.35, z) - 0.92;
      if (far > 0.12 && y > -0.1) return far;
      /* Tête : rotation inverse du point autour du cou */
      const hy = y - 0.05;
      const x1 = cy * x - sy * z;
      const z0 = sy * x + cy * z;
      const y1 = cp * hy - sp * z0;
      const z1 = sp * hy + cp * z0;
      const ax = Math.abs(x1);
      let h = smin(ell(x1, y1 - 0.3, z1 - 0.04, 0.47, 0.55, 0.55), ell(x1, y1 + 0.1, z1 + 0.08, 0.35, 0.4, 0.4), 0.22);
      /* Traits du visage : calculés seulement à proximité */
      if (h < 0.25 && z1 < 0.1) {
        h = smin(h, ell(x1, y1 - 0.31, z1 + 0.42, 0.3, 0.06, 0.1), 0.12);
        h = smin(h, ell(x1, y1 - 0.12, z1 + 0.53, 0.065, 0.16, 0.12), 0.09);
        h = smin(h, ell(x1, y1 + 0.13, z1 + 0.42, 0.14, 0.035, 0.07), 0.05);
        h = smin(h, ell(x1, y1 + 0.36, z1 + 0.33, 0.13, 0.1, 0.12), 0.12);
        h = -smin(-h, len3(ax - 0.175, y1 - 0.2, z1 + 0.55) - 0.085, 0.09);
      }
      if (y < 0.1) h = smin(h, Math.max(len2(x, z - 0.1) - 0.24, Math.abs(y + 0.5) - 0.4), 0.12);
      h = smin(h, ell(ax - 0.475, y1 - 0.1, z1 - 0.06, 0.05, 0.11, 0.075), 0.04);
      if (h < d) {
        d = h; mat = 0;
        /* Sourcils, moustache, bouc et côtés courts : peints sur la peau */
        if (h < 0.02 && z1 < 0.45) {
          const brow = z1 < -0.2 && ax > 0.07 && ax < 0.31 && Math.abs(y1 - 0.335 + Math.abs(ax - 0.2) * 0.2) < 0.025;
          const lip = z1 < -0.25 && ax < 0.17 && Math.abs(y1 + 0.066 + ax * 0.22) < 0.036;
          const chin = z1 < -0.2 && y1 < -0.22 && ax < 0.1 && y1 > -0.42;
          const side = ax > 0.36 && z1 > -0.26 && z1 < 0.4 && y1 > 0.22;
          const eye = z1 < -0.2 && len2((ax - 0.2) * 0.7, y1 - 0.175) < 0.03;
          if (brow || lip || chin || eye) mat = 5;
          else if (side) mat = 1;
        }
      }
      if (y > -0.3) {
        /* Cheveux bouclés, volumineux au-dessus et courts sur les côtés */
        let hair = Math.max(ell(x1, y1 - 0.6, z1 - 0.04, 0.57, 0.4, 0.6), -(y1 - 0.4 + (z1 + 0.3) * 0.3));
        if (hair < 0.12) hair = (hair + Math.sin(x1 * 19 + y1 * 5) * Math.sin(y1 * 21 - z1 * 6) * Math.sin(z1 * 18 + x1 * 7 + 1) * 0.085) * 0.6;
        if (hair < d) { d = hair; mat = 1; }
        /* Lunettes rectangulaires : deux verres, le pont et les branches */
        if (z1 < 0.15 && y1 > -0.05 && y1 < 0.4) {
          const qx = Math.abs(ax - 0.205) - 0.095, qy = Math.abs(y1 - 0.17) - 0.06;
          const lens = Math.abs(len2(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 0.05) - 0.014;
          const bridge = Math.max(ax - 0.08, Math.abs(y1 - 0.21) - 0.014);
          const front = Math.max(Math.min(lens, bridge), Math.abs(z1 + 0.58) - 0.03);
          const k = clamp((z1 + 0.56) / 0.56, 0, 1);
          const arm = len3(ax - 0.36 - k * 0.14, y1 - 0.21, z1 + 0.56 - k * 0.56) - 0.018;
          const glasses = Math.min(front, arm);
          if (glasses < d) { d = glasses; mat = 2; }
        }
      }
      return d;
    };

    const readColors = () => {
      const cs = getComputedStyle(root);
      ink = cs.getPropertyValue("--ink"); accent = cs.getPropertyValue("--accent-text"); violet = cs.getPropertyValue("--violet"); danger = cs.getPropertyValue("--danger"); okay = cs.getPropertyValue("--ok");
      light = theme.current === "light";
    };
    const resize = () => {
      W = bust.clientWidth; H = bust.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      const small = W < 520;
      CW = (small ? 5 : 6.6) * coarse; CH = (small ? 6.8 : 8.8) * coarse;
      cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
      unit = Math.min(W / 2.45, H / 2.75);
      ox = W * 0.5; oy = H * 0.07 + 1.02 * unit;
      seeds = Float32Array.from({ length: cols * rows }, Math.random);
      cells = []; glyphs.clear(); scale = dpr;
      image = ctx.createImageData(canvas.width, canvas.height); pixels = new Uint32Array(image.data.buffer);
    };

    /* Les caractères sont écrits directement en pixels : bien plus rapide que des milliers de fillText */
    const pen2 = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const glyph = (ch) => {
      let g = glyphs.get(ch);
      if (!g) {
        const w = Math.ceil(CW * 1.15 * scale), h = Math.ceil(CH * 1.25 * scale);
        pen2.canvas.width = w; pen2.canvas.height = h;
        pen2.font = `700 ${CH * 1.08 * scale}px ui-monospace, Consolas, monospace`;
        pen2.textBaseline = "top"; pen2.fillText(ch, 0, scale);
        const src = pen2.getImageData(0, 0, w, h).data;
        g = { w, h, a: Uint8Array.from({ length: w * h }, (_, i) => Math.min(255, src[i * 4 + 3] * 1.5)) };
        glyphs.set(ch, g);
      }
      return g;
    };
    const rgb = (color) => {
      pen2.fillStyle = color.trim();
      const v = parseInt(pen2.fillStyle.slice(1), 16);
      return ((v & 255) << 16) | (v & 0xff00) | (v >> 16);
    };
    const put = (ch, color, alpha, x, y) => {
      const { w, h, a } = glyph(ch);
      const X = Math.round(x * scale), Y = Math.round(y * scale), cw = image.width, wide = Math.min(w, cw - X), high = Math.min(h, image.height - Y);
      for (let j = 0; j < high; j++) {
        let p = (Y + j) * cw + X, q = j * w;
        for (let i = 0; i < wide; i++, p++, q++) if (a[q] > 24) pixels[p] = ((a[q] * alpha) << 24) | color;
      }
    };
    const start = performance.now();
    const render = (now) => {
      const t = (now - start) / 1000;
      const intro = reduced ? 1 : clamp((t - 0.2) / 1.6, 0, 1);
      cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
      pixels.fill(0); tick++;
      const tint = mood === "no" ? rgb(danger) : mood === "yes" ? rgb(okay) : 0;
      const inkC = tint || rgb(ink), accentC = tint || rgb(accent), violetC = tint || rgb(violet);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = c * CW, py = r * CH;
          const seed = seeds[r * cols + c];
          const near = len2(px - mouse.x, py - mouse.y) < 95;
          if (photo) {
            /* Avec une photo : seule la zone sous le pointeur se chiffre */
            if (!near) continue;
            put(NOISE[(Math.random() * NOISE.length) | 0], accentC, 0.9, px, py);
            continue;
          }
          if (seed > intro) continue;
          const x = (px + CW / 2 - ox) / unit;
          const y = (oy - py - CH / 2) / unit;
          /* Rien à dessiner à côté de la tête : on évite le calcul */
          if (y > 1.16 || (y > -0.45 && (x > 0.82 || x < -0.82))) continue;
          const id = r * cols + c;
          let m, key, rim;
          /* Épaules : une seule fois. Tête : une ligne sur deux à chaque image */
          const old = cells[id];
          const kept = y < -1.02 || (r + tick) % 2 ? old : undefined;
          if (kept === null) continue;
          if (kept) [m, key, rim] = kept;
          else {
            /* On repart de la profondeur précédente, un peu en avant */
            const from = y > -0.45 ? -0.85 : -1.1;
            let z = old ? Math.max(from, old[3] - 0.16) : from, d = 1, hit = false;
            if (old && map(x, y, z) < 0.03) z = from;
            for (let i = 0; i < 26 && z < 0.7; i++) {
              d = map(x, y, z);
              if (d < 0.012) { hit = true; break; }
              z += Math.max(d * 0.9, 0.012);
            }
            if (!hit) { cells[id] = null; continue; }
            const e = 0.015;
            m = mat;
            let nx = map(x + e, y, z) - d, ny = map(x, y + e, z) - d, nz = map(x, y, z + e) - d;
            const n = len3(nx, ny, nz) || 1;
            nx /= n; ny /= n; nz /= n;
            key = Math.max(0, nx * -0.55 + ny * 0.5 - nz * 0.67);
            rim = Math.max(0, nx * 0.92 + ny * 0.25 + nz * 0.2);
            cells[id] = [m, key, rim, z];
          }
          let lum = 0.34 + key * 0.7;
          if (m === 1) lum = 0.02 + key * key * 0.62;
          if (m === 5) lum = 0.02;
          if (m === 2) lum = 1;
          if (m === 4) lum = 0.12 + key * 0.6;
          if (m === 3) lum = 0.08 + key * 0.55;
          const rimmed = m !== 2 && m !== 5 && rim > 0.45 && rim > key * 0.8;
          if (rimmed) lum = Math.max(lum, 0.35 + rim * 0.6);
          lum = clamp(lum, 0, 1);
          const dens = m === 2 ? 1 : light ? clamp(1.05 - lum * 0.85, 0.16, 1) : lum;
          const flick = Math.random() < 0.006;
          const set = RAMP[Math.min(7, (dens * 8) | 0)];
          const ch = near || flick ? NOISE[(Math.random() * NOISE.length) | 0] : set[seed * 7 % 1 > 0.5 ? 1 : 0];
          put(ch, near ? accentC : m === 2 || m === 4 ? violetC : rimmed ? accentC : inkC, near ? 1 : 0.26 + dens * 0.74, px, py);
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    let visible = true, last = 0;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(bust);
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 33 || (!bust.closest("dialog") && $("dialog:is(.studio, .jeu)[open]"))) return;
      last = now;
      const idle = now - mouse.last > 3500;
      const ty = idle ? Math.sin(now / 1900) * 0.45 : mouse.tx;
      const tp = idle ? Math.sin(now / 2600) * 0.06 : mouse.ty;
      const s = (now - moodAt) / 1000;
      if ((mood === "no" && s > 1.1) || (mood === "yes" && s > 1.6)) mood = "";
      const goal = {
        away: [Math.PI + Math.sin(now / 900) * 0.08, 0.05], peek: [2.25 + Math.sin(now / 700) * 0.25, 0.02], wait: [Math.sin(now / 420) * 0.3, 0.16],
        no: [Math.sin(s * 17) * 0.62 * Math.max(0, 1 - s * 0.7), -0.06], yes: [0, Math.sin(s * 13) * 0.26 * Math.max(0, 1 - s * 0.55)]
      }[mood] ?? [ty, tp];
      const speed = mood === "no" || mood === "yes" ? 0.42 : mood ? 0.17 : 0.13;
      yaw += (goal[0] - yaw) * speed;
      pitch += (goal[1] - pitch) * speed;
      const t0 = performance.now();
      render(now);
      /* Machine lente : caractères un peu plus gros, donc moins nombreux */
      slow = performance.now() - t0 > 14 ? slow + 1 : 0;
      if (slow > 12 && coarse < 1.6) { coarse *= 1.2; slow = 0; resize(); }
    };
    addEventListener("pointermove", (e) => {
      const r = bust.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      mouse.tx = clamp((mouse.x / r.width - 0.5) * 1.1, -0.75, 0.75);
      mouse.ty = clamp((0.4 - mouse.y / r.height) * 0.45, -0.25, 0.22);
      mouse.last = performance.now();
    }, { passive: true });
    readColors(); resize();
    if (reduced) { yaw = -0.35; render(start); } else requestAnimationFrame(loop);
    new ResizeObserver(() => { resize(); if (reduced) render(start); }).observe(bust);
    document.addEventListener("themechange", () => { readColors(); if (reduced) render(start); });
    return (name) => {
      mood = name; moodAt = performance.now();
      if (reduced) { yaw = name === "away" ? Math.PI : -0.35; cells = []; render(start); }
    };
  };
  if ($(".hero .bust")) makeBust($(".hero .bust"));

  /* Message chiffré */
  const cipher = $("[data-cipher]");
  if (cipher) {
    const text = cipher.dataset.cipher;
    const GL = "#$%&@!?/<>{}[]=+*01";
    const scramble = (s, clear) => [...s].map((ch, i) => (i < clear || ch === " " ? ch : GL[(Math.random() * GL.length) | 0])).join("");
    cipher.innerHTML = `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${esc(scramble(text, 0))}</span>`;
    const out = cipher.lastElementChild;
    let n = 0, goal = 0, timer = 0;
    const run = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        n += Math.sign(goal - n);
        out.textContent = scramble(text, n);
        if (n === goal) clearInterval(timer);
      }, 22);
    };
    const box = cipher.closest(".cell");
    const reveal = (on) => { goal = on ? text.length : 0; run(); };
    if (reduced) out.textContent = text;
    else if (finePointer) {
      box.addEventListener("pointerenter", () => reveal(true));
      box.addEventListener("pointerleave", () => reveal(false));
    } else new IntersectionObserver(([en]) => en.isIntersecting && reveal(true), { threshold: 0.8 }).observe(box);
  }

  /* Éditeur de code : s'écrit une fois, à l'arrivée à l'écran */
  const codeEl = $("[data-code]");
  if (codeEl) {
    const CODE = [["k", "const"], ["", " projet = {\n  design: "], ["s", '"clair"'], ["", ",\n  code: "], ["s", '"propre"'], ["", ",\n  failles: "], ["f", "0"], ["", "\n};\n\n"], ["k", "async function "], ["f", "livrer"], ["", "(client) {\n  "], ["k", "await "], ["f", "tester"], ["", "(projet);\n  "], ["k", "await "], ["f", "securiser"], ["", "(projet);\n  "], ["k", "return "], ["", "client.sourire;\n}"]];
    const chars = CODE.flatMap(([c, s]) => [...s].map((ch) => [c, ch]));
    const paint = (n) => {
      let out = "", cls = null;
      chars.slice(0, n).forEach(([c, ch]) => {
        if (c !== cls) { out += `${cls === null ? "" : "</span>"}<span class="${c}">`; cls = c; }
        out += esc(ch);
      });
      codeEl.innerHTML = out + (cls === null ? "" : "</span>");
    };
    if (reduced) paint(chars.length);
    else {
      const io = new IntersectionObserver(async ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        for (let n = 1; n < chars.length + 2; n += 2) { paint(n); await wait(22); }
      }, { threshold: 0.35 });
      io.observe(codeEl);
    }
  }

  /* Plume vectorielle : les points se déplacent à la souris ou au doigt */
  const pen = $(".vector");
  if (pen) {
    const P = { a: [90, 188], h1: [128, 110], h2: [150, 14], top: [200, 14], h3: [250, 14], h4: [272, 110], b: [310, 188] };
    const drawPen = () => {
      const s = (k) => P[k].join(" ");
      const arm = (p, h) => `<path class="arm" d="M${s(p)}L${s(h)}"/>`;
      pen.innerHTML = `<path class="shape" fill-rule="evenodd" d="M${s("a")}C${s("h1")} ${s("h2")} ${s("top")}C${s("h3")} ${s("h4")} ${s("b")}L256 188L240 145L160 145L144 188ZM172 112L200 48L228 112Z"/>
        ${arm("a", "h1")}${arm("top", "h2")}${arm("top", "h3")}${arm("b", "h4")}
        ${["a", "top", "b"].map((k) => `<rect x="${P[k][0] - 5}" y="${P[k][1] - 5}" width="10" height="10"/>`).join("")}
        ${["h1", "h2", "h3", "h4"].map((k) => `<circle data-h="${k}" cx="${P[k][0]}" cy="${P[k][1]}" r="8"/>`).join("")}`;
    };
    drawPen();
    let drag = null;
    pen.addEventListener("pointerdown", (e) => { drag = e.target.dataset.h ?? null; if (drag) pen.setPointerCapture(e.pointerId); });
    pen.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pen.getScreenCTM().inverse());
      P[drag] = [clamp(p.x, 0, 400), clamp(p.y, 0, 200)];
      drawPen();
    });
    ["pointerup", "pointercancel"].forEach((ev) => pen.addEventListener(ev, () => { drag = null; }));
  }

  /* Timeline vidéo : la tête de lecture suit le pointeur */
  const tl = $(".timeline");
  if (tl) {
    const head = $(".playhead", tl);
    const out = $("output", tl);
    const clips = $$(".track i", tl);
    const pad = 19;
    const seek = (ratio) => {
      const x = pad + ratio * (tl.clientWidth - pad * 2);
      head.style.transform = `translateX(${x}px)`;
      const frames = Math.round(ratio * 30 * 25);
      out.textContent = [Math.floor(frames / 1500), Math.floor(frames / 25) % 60, frames % 25].map((n) => String(n).padStart(2, "0")).join(":");
      clips.forEach((c) => c.classList.toggle("on", x >= c.offsetLeft && x <= c.offsetLeft + c.offsetWidth));
    };
    seek(0.32);
    tl.addEventListener("pointermove", (e) => seek(clamp((e.clientX - tl.getBoundingClientRect().left - pad) / (tl.clientWidth - pad * 2), 0, 1)));
  }

  /* 12. Animations et curseur ---------------------------------------------------------------------- */
  const split = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word"><span>${esc(w)}</span></span>`).join(" ");
    return $$(".word > span", el);
  };
  if (hasGsap) {
    /* Titres : les mots montent derrière un masque */
    $$("[data-split]").forEach((h) => gsap.from(split(h), { yPercent: 135, duration: 1.1, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }));

    /* Projets : le cadre s'ouvre */
    $$(".projects .project-media").forEach((m) => gsap.from(m, { clipPath: "inset(22% 12% 22% 12% round 20px)", duration: 1.3, ease: "expo.out", clearProps: "clipPath", scrollTrigger: { trigger: m, start: "top 88%" } }));

    /* Compteurs */
    const stats = $(".stats");
    if (stats) {
      if (repos.length) $$("[data-count]", stats).forEach((el) => {
        const o = { v: 0 };
        gsap.to(o, { v: STATS[el.dataset.count], duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: stats, start: "top 75%" }, onStart: () => { el.textContent = 0; }, onUpdate: () => { el.textContent = Math.round(o.v); } });
      });
    }

    /* La courbe du bloc contact s'aplatit pendant le défilement */
    const contact = $(".contact");
    if (contact) gsap.fromTo(contact, { "--curve": 1 }, { "--curve": 0.12, ease: "none", scrollTrigger: { trigger: contact, start: "top bottom", end: "top 15%", scrub: true } });

    /* Grand nom : avance seul, accélère avec le défilement */
    const band = $(".band");
    if (band) {
      let x = 0, dir = -1;
      gsap.ticker.add((_, dt) => {
        if (scrollY > innerHeight * 1.3) return;
        const v = lenis?.velocity ?? 0;
        if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
        x += dir * (dt * 0.055 + Math.abs(v) * 0.9);
        const w = band.firstElementChild.offsetWidth;
        x = ((x % w) - w) % w;
        band.style.transform = `translate3d(${x}px, 0, 0)`;
      });
    }

    /* Ouverture : salutations, rideau, puis arrivée du texte */
    const introEl = $(".intro");
    const heroIn = (delay) => gsap.from(".hero-text > *, .badge", { y: 60, autoAlpha: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", delay, clearProps: "all" });
    if (introEl && root.classList.contains("play-intro")) {
      sessionStorage.adem_intro = "1";
      const words = ["Marhaba", "Bonjour", "Hello", "Hola", "Marhaba"];
      const p = $("p", introEl);
      const seq = gsap.timeline({ onComplete: () => { root.classList.remove("play-intro"); introEl.remove(); lenis?.start(); } });
      lenis?.stop();
      words.forEach((w, i) => seq.call(() => { p.textContent = w; }, null, 0.3 + i * 0.17));
      seq.to(p, { autoAlpha: 0, y: -40, duration: 0.3 }, 1.35).to(introEl, { y: () => -innerHeight * 1.25, duration: 1, ease: "expo.inOut" }, 1.4);
      heroIn(1.95);
    } else if (introEl) { introEl.remove(); heroIn(0.1); }
  } else root.classList.remove("play-intro");

  /* Curseur : un anneau suit le pointeur et épouse les boutons */
  if (finePointer && !reduced) {
    root.classList.add("has-cursor");
    const ring = html('<div class="cursor" aria-hidden="true"><span>Voir</span></div>');
    document.body.append(ring);
    const m = { x: 0, y: 0 };
    const c = { x: 0, y: 0, w: 34, h: 34 };
    let target = null, viewing = false, seen = false;
    addEventListener("pointermove", (e) => {
      m.x = e.clientX; m.y = e.clientY;
      if (!seen) { seen = true; c.x = m.x; c.y = m.y; }
      const mag = e.target.closest?.("[data-magnetic]") ?? null;
      if (target && target !== mag) target.style.translate = "";
      target = mag;
      viewing = Boolean(e.target.closest?.("[data-view]"));
      ring.classList.toggle("is-on", !e.target.closest?.("dialog, input, textarea, select, .chat"));
      ring.classList.toggle("is-view", viewing);
    }, { passive: true });
    root.addEventListener("pointerleave", () => { ring.classList.remove("is-on"); if (target) target.style.translate = ""; target = null; });
    $$("[data-magnetic]").forEach((el) => { el.style.transition = "translate .45s cubic-bezier(.22,1,.36,1), color .35s, background .3s, border-color .35s"; });
    const follow = () => {
      requestAnimationFrame(follow);
      let to = { x: m.x, y: m.y, w: viewing ? 92 : 34, h: viewing ? 92 : 34 };
      if (target?.isConnected) {
        const r = target.getBoundingClientRect();
        const [tx = 0, ty = 0] = target.style.translate.split(" ").map(parseFloat);
        const bx = r.left + r.width / 2 - (tx || 0), by = r.top + r.height / 2 - (ty || 0);
        target.style.translate = `${((m.x - bx) * 0.28).toFixed(1)}px ${((m.y - by) * 0.28).toFixed(1)}px`;
        to = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 12, h: r.height + 12 };
      }
      for (const k in c) c[k] += (to[k] - c[k]) * 0.2;
      ring.style.width = `${c.w}px`;
      ring.style.height = `${c.h}px`;
      ring.style.transform = `translate3d(${c.x - c.w / 2}px, ${c.y - c.h / 2}px, 0)`;
    };
    follow();
  }

  /* 13. Chatbot ------------------------------------------------------------------------------------------ */
  /* Fenêtre façon Terminal de macOS : rouge ferme, jaune réduit, vert agrandit */
  const PROMPT = '<b>visiteur@adem</b> <i>~</i> <span>%</span>';
  /* Accueil façon neofetch : logo à gauche, fiche d'Adem à droite */
  const FETCH = `<div class="fetch"><pre aria-hidden="true">    ▄██▄
   ██▀▀██
  ██    ██
 ██████████
██▀      ▀██
██        ██  ██</pre>
    <dl><div><dt>adem</dt><dd>@assistant</dd></div>
      <div><dt>Métier</dt><dd>Étudiant ingénieur en cybersécurité</dd></div>
      <div><dt>Crée</dt><dd>Sites, applis, logos, vidéos</dd></div>
      <div><dt>Parle</dt><dd>Français, darija, <bdi>الدارجة</bdi></dd></div>
      <div><dt>Statut</dt><dd class="on">Disponible</dd></div></dl>
    <div class="swatch" aria-hidden="true">${"<i></i>".repeat(7)}</div></div>`;
  const chat = html(`<section class="chat" id="chat" role="dialog" aria-label="Assistant d'Adem" data-lenis-prevent>
    <div class="chat-bar"><div class="lights">
      <button type="button" class="l-red" data-chat-close aria-label="Fermer"></button>
      <button type="button" class="l-yellow" data-chat-close aria-label="Réduire"></button>
      <button type="button" class="l-green" data-chat-zoom aria-label="Agrandir ou rétablir la fenêtre"></button></div>
      <h2>${icon("term")}adem, assistant, zsh</h2></div>
    <div class="chat-log"><div class="chat-out" aria-live="polite"></div>
      <form><label for="chat-in">${PROMPT}</label><input id="chat-in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="500" aria-label="Votre question"></form></div>
    <div class="chat-quick" role="group" aria-label="Questions fréquentes">${["services", "projets", "wrili les logos", "jeu", "contact", "clear"].map((q) => `<button type="button">${q}</button>`).join("")}</div></section>`);
  const chatBtn = html(`<button class="chat-toggle" type="button" aria-label="Ouvrir l'assistant d'Adem" aria-expanded="false" aria-controls="chat">${icon("term")}</button>`);
  const jeuBtn = html(`<button class="chat-toggle jeu-toggle" type="button" aria-label="Jouer à Attrapez le code">${icon("pad")}</button>`);
  jeuBtn.addEventListener("click", () => openGame());
  document.body.append(chatBtn, jeuBtn, chat);
  const chatLog = $(".chat-log", chat);
  const chatOut = $(".chat-out", chat);
  const chatForm = $("form", chat);
  const chatIn = $("input", chat);
  const history_ = [];
  const toEnd = () => { chatLog.scrollTop = chatLog.scrollHeight; };
  const print = (text, cls = "") => {
    const line = document.createElement("p");
    line.className = cls;
    line.textContent = text;
    chatOut.append(line);
    toEnd();
    return line;
  };
  /* Rend cliquables emails et adresses, sans jamais interpréter de HTML */
  const linkify = (el) => {
    const parts = el.textContent.split(/(https?:\/\/[^\s),]+|[\w.+-]+@[\w-]+\.[\w.]*\w)/);
    el.replaceChildren(...parts.map((t, i) => {
      if (i % 2 === 0) return t;
      const a = document.createElement("a");
      a.href = t.startsWith("http") ? t : `mailto:${t}`;
      if (t.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
      a.textContent = t;
      return a;
    }));
  };
  /* La réponse s'imprime comme dans un vrai terminal */
  const stream = async (text) => {
    const line = print("", "out");
    if (!reduced) {
      line.setAttribute("aria-hidden", "true");
      const chunk = Math.max(2, Math.ceil(text.length / 70));
      for (let n = chunk; n < text.length; n += chunk) { line.textContent = text.slice(0, n); toEnd(); await wait(18); }
    }
    line.remove();
    const done = print(text, "out");
    linkify(done);
    toEnd();
  };
  /* Réponses intégrées, en français et en darija : voir assistant.js */
  const link = (id) => { const p = PROJECTS.find((x) => x.id === id); return new URL(p.external?.href ?? p.url, location.href).href; };
  const localReply = window.createAssistant({ owner: CONFIG.owner, phone: "+213 675 11 97 43", link });
  const aiReply = async () => {
    const res = await fetch(CONFIG.ai.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history_.slice(-11) }),
      signal: AbortSignal.timeout(25000)
    });
    if (!res.ok) throw new Error(`IA ${res.status}`);
    const { reply } = await res.json();
    if (!reply) throw new Error("Réponse vide");
    return reply;
  };
  /* Photos et boutons dans les réponses : [[logos]], [[sahla]], [[commander:design]], [[services]], [[whatsapp]] */
  const CHAT_GALLERY = { logos: "logos", cartes: "cards", posts: "fruits", vetements: "clothes", packaging: "packaging", menus: "menus" };
  const thumb = (href, art, title) => `<a class="thumb" href="${esc(href)}"><span>${art}</span>${esc(title)}</a>`;
  const projectThumb = (p) => thumb(p.url, p.video ? `<img src="assets/videos/${p.video}.webp" alt="">` : projectArt(p), p.title);
  const attach = (tags) => {
    const photos = [];
    const buttons = [];
    [...new Set(tags)].forEach((tag) => {
      const [name, kind] = tag.split(":");
      const project = PROJECTS.find((p) => p.id === name && p.listed !== false);
      if (Object.hasOwn(CHAT_GALLERY, name)) photos.push(...GALLERY[CHAT_GALLERY[name]].map((g) => thumb(`project-design.html#${CHAT_GALLERY[name]}`, g.art, g.title)));
      else if (name === "sites") photos.push(...PROJECTS.filter((p) => p.listed !== false && p.category.includes("web") && p.id !== "dashboard").map(projectThumb));
      else if (project) photos.push(projectThumb(project));
      else if (name === "commander" && Object.hasOwn(ORDER_FORMS, kind ?? "")) buttons.push(`<button type="button" data-chat-order="${kind}">Commander : ${ORDER_FORMS[kind].title}</button>`);
      else if (name === "whatsapp" && CONFIG.owner.whatsapp) buttons.push(`<a href="${esc(waLink(waHello))}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>`);
      else if (name === "cv") buttons.push('<a href="cv.html">Voir le CV</a>');
      else if (name === "services") buttons.push('<a href="index.html#services" data-chat-close>Voir tous les services</a>');
    });
    if (photos.length) chatOut.insertAdjacentHTML("beforeend", `<div class="thumbs ${photos.length === 1 ? "is-one" : ""}" role="group" aria-label="Photos" tabindex="0">${photos.join("")}</div>`);
    if (buttons.length) chatOut.insertAdjacentHTML("beforeend", `<div class="chat-acts">${buttons.join("")}</div>`);
    toEnd();
  };
  let answering = false;
  const asked = [];
  let askedAt = 0;
  const ask = async (q) => {
    if (answering || !q) return;
    asked.push(q); askedAt = asked.length;
    if (/^(jeu|jouer|game|nal3ab|nel3ab)$/i.test(q)) { setChat(false); return openGame(); }
    if (q.toLowerCase() === "clear") { chatOut.replaceChildren(); return; }
    if (q.toLowerCase() === "exit") { setChat(false); chatBtn.focus(); return; }
    answering = true;
    const cmd = print(q, "cmd");
    cmd.insertAdjacentHTML("afterbegin", `<span class="ps">${PROMPT}</span> `);
    history_.push({ role: "user", content: q });
    chatForm.classList.add("is-busy");
    const spin = print("", "spin");
    const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
    let f = 0;
    const tick = setInterval(() => { spin.textContent = `${frames[f++ % frames.length]} recherche`; }, 80);
    let reply;
    if (CONFIG.ai.endpoint) {
      try { reply = await aiReply(); } catch { reply = localReply(q); } // hors ligne : secours local
    } else { await wait(reduced ? 0 : 450); reply = localReply(q); }
    clearInterval(tick);
    spin.remove();
    history_.push({ role: "assistant", content: reply });
    const tags = [];
    const text = reply.replace(/\[\[([\w:]+)\]\]/g, (_, tag) => { tags.push(tag); return ""; }).trim();
    if (text) await stream(text);
    attach(tags);
    chatForm.classList.remove("is-busy");
    answering = false;
    toEnd();
  };
  const setChat = (open) => {
    chat.classList.toggle("is-open", open);
    chatBtn.setAttribute("aria-expanded", open);
    if (!open) return;
    if (!chatOut.children.length && !asked.length) {
      const d = new Date();
      print(`Dernière connexion : ${d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} ${d.toLocaleTimeString("fr-FR")} sur ttys001`, "dim");
      chatOut.insertAdjacentHTML("beforeend", FETCH);
      print("Marhaba ! Posez votre question en français ou en darija.\nEssayez : ch7al ydir site ?", "out");
    }
    chatIn.focus({ preventScroll: true });
  };
  chatBtn.addEventListener("click", () => setChat(!chat.classList.contains("is-open")));
  chat.addEventListener("click", (e) => {
    const order = e.target.closest("[data-chat-order]");
    if (order) { setChat(false); showOrder(order.dataset.chatOrder); }
    else if (e.target.closest("[data-chat-close]")) { setChat(false); chatBtn.focus(); }
    else if (e.target.closest("[data-chat-zoom]")) { chat.classList.toggle("is-zoomed"); toEnd(); }
    else if (e.target.closest(".chat-log") && !e.target.closest("a, button, .thumbs") && !getSelection().toString()) chatIn.focus({ preventScroll: true });
  });
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (answering) return;
    const q = chatIn.value.trim();
    chatIn.value = "";
    ask(q);
  });
  chatIn.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    askedAt = clamp(askedAt + (e.key === "ArrowUp" ? -1 : 1), 0, asked.length);
    chatIn.value = asked[askedAt] ?? "";
  });
  $(".chat-quick", chat).addEventListener("click", (e) => { if (e.target.matches("button")) ask(e.target.textContent); });

  /* Jeu « Attrapez le code » : le petit personnage court devant Oran, ramasse du code et saute les virus.
     Tout est dessiné en gros pixels dans un canvas. La scène change de service à chaque niveau. */
  const gameBox = makeDialog("jeu", "Attrapez le code", `<div class="jeu-top"><p class="jeu-score" aria-hidden="true"><b>0</b><span></span></p><p class="jeu-vies" aria-hidden="true"></p>${closeBtn}</div>
    <canvas aria-label="Zone de jeu. Espace ou toucher pour sauter."></canvas><div class="jeu-panel" aria-live="polite"></div>`);
  let openGame = () => {};
  {
    const cv = $("canvas", gameBox), x = cv.getContext("2d"), panel = $(".jeu-panel", gameBox), H = 360, FLOOR = 296, PX = 5;
    const WORLDS = [["Site web", "#d9d3ff"], ["Application", "#b9f2d3"], ["Création de portfolio", "#ffd7a6"], ["Design et marque", "#ffc2d1"], ["Montage vidéo", "#ffe58a"], ["Cybersécurité", "#a5f7bd"], ["Services éducatifs", "#bfe0ff"]];
    /* Lettres = couleurs : h cheveux, v lunettes, p peau, t t-shirt, j jambes */
    const BODY = [".hhhh.", "hhhhhh", "hhhhhh", "vvvpvv", ".pppp.", "tttttt", ".tttt."];
    const LEGS = [[".j..j.", ".j..j."], ["j...j.", "....j."], [".j...j", ".j...."]];
    const BUG = ["g.g.g", ".ggg.", "gkgkg", ".ggg.", "g.g.g"];
    const TINT = { h: "#f1f3fa", v: "#b98cff", p: "#ffd9b8", t: "#5653ff", j: "#f1f3fa", g: "#ff6b81", k: "#0b0d12" };
    const GLYPHS = ["{ }", "</>", "01", "#", "=>", "&&"];
    let W = 640, g = null, raf = 0, state = "ready";
    const best = () => Number(store.get(localStorage, "adem_jeu", 0)) || 0;
    const sprite = (rows, px, py, size = PX) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ".") { x.fillStyle = TINT[c]; x.fillRect(Math.round(px + i * size), Math.round(py + j * size), size, size); } }));
    const fit = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * d; cv.height = h * d;
      const k = cv.height / H; W = cv.width / k;
      x.setTransform(k, 0, 0, k, 0, 0);
    };
    const show = (title, text, action) => {
      panel.innerHTML = `<h2>${title}</h2><p>${text}</p><div><button class="btn btn-main" type="button" data-play>${action}</button>${state === "over" ? '<a class="btn" href="index.html#services" data-close>Voir les services</a>' : ""}</div>`;
      panel.hidden = false;
      $("[data-play]", panel).focus({ preventScroll: true });
    };
    const hud = () => {
      $(".jeu-score b", gameBox).textContent = g.score;
      $(".jeu-score span", gameBox).textContent = WORLDS[g.world % WORLDS.length][0];
      $(".jeu-vies", gameBox).innerHTML = "<i></i>".repeat(g.lives);
    };
    const reset = () => { g = { t: 0, run: 0, y: FLOOR, vy: 0, jumps: 0, score: 0, got: 0, lives: 3, safe: 0, world: 0, flash: 0, next: 420, things: [], bits: [] }; hud(); };
    const start = () => { state = "play"; gameBox.dataset.state = state; panel.hidden = true; reset(); };
    const over = () => {
      state = "over"; gameBox.dataset.state = state;
      const old = best(), record = g.score > old;
      if (record) store.set(localStorage, "adem_jeu", g.score);
      show(record && g.score ? "Nouveau record !" : "Partie finie", `Vous avez ${g.score} points.${record ? "" : ` Votre record est de ${old}.`}`, "Rejouer");
    };
    const jump = () => {
      if (state !== "play" || g.jumps > 1) return;
      g.vy = g.jumps ? -560 : -640; g.jumps++;
      spray(100, g.y, "#a5a9ba", 5);
    };
    const spray = (px, py, color, n) => { for (let i = 0; i < n; i++) g.bits.push({ x: px, y: py, vx: (Math.random() - .5) * 260, vy: -Math.random() * 240, life: .5, color }); };
    /* Un obstacle, puis du code en arc au-dessus ou à plat entre deux */
    const spawn = () => {
      const high = g.world > 0 && Math.random() < .28, two = g.world > 1 && !high && Math.random() < .35, px = W + 40;
      g.things.push({ bug: 1, x: px, y: high ? FLOOR - 92 : FLOOR - 30, w: 30, h: 30 });
      if (two) g.things.push({ bug: 1, x: px + 34, y: FLOOR - 30, w: 30, h: 30 });
      const n = 3 + (Math.random() * 3 | 0), arc = !high && Math.random() < .6;
      for (let i = 0; i < n; i++) {
        const k = n > 1 ? i / (n - 1) : 0;
        g.things.push({ x: arc ? px - 70 + k * 170 : px + 150 + i * 46, y: arc ? FLOOR - 95 - Math.sin(k * Math.PI) * 60 : FLOOR - 42, w: 34, h: 24, glyph: GLYPHS[Math.random() * GLYPHS.length | 0] });
      }
      g.next = (arc ? 330 : 440) + Math.random() * 200;
    };
    const update = (dt) => {
      const speed = Math.min(270 + g.world * 24, 460), move = speed * dt;
      g.t += dt; g.run += move; g.next -= move;
      g.safe = Math.max(0, g.safe - dt); g.flash = Math.max(0, g.flash - dt);
      g.vy += 1750 * dt; g.y += g.vy * dt;
      if (g.y >= FLOOR) { g.y = FLOOR; g.vy = 0; g.jumps = 0; }
      if (g.next <= 0) spawn();
      const me = { l: 88, r: 112, t: g.y - 42, b: g.y - 3 };
      g.things = g.things.filter((o) => {
        o.x -= move;
        const pad = o.bug ? 5 : -5;
        if (o.x + pad < me.r && o.x + o.w - pad > me.l && o.y + pad < me.b && o.y + o.h - pad > me.t) {
          if (!o.bug) {
            g.score += 10; g.got++; spray(o.x + 15, o.y + 10, WORLDS[g.world % WORLDS.length][1], 6);
            if (g.got % 15 === 0) { g.world++; g.flash = 1.6; }
            hud(); return false;
          }
          if (!g.safe) { g.lives--; g.safe = 1.4; spray(100, g.y - 20, "#ff6b81", 14); hud(); if (!g.lives) over(); return false; }
        }
        return o.x > -60;
      });
      g.bits = g.bits.filter((b) => { b.life -= dt; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.life > 0; });
    };
    /* Le mont Murdjadjo et le fort de Santa Cruz, puis la mer et les immeubles, en escaliers de pixels */
    const hill = (i) => 70 + Math.sin(i * .11) * 38 + Math.sin(i * .043 + 1) * 30;
    const draw = () => {
      const [name, tone] = WORLDS[g.world % WORLDS.length];
      x.fillStyle = "#0b0d12"; x.fillRect(0, 0, W, H);
      x.fillStyle = tone; x.globalAlpha = .9; x.fillRect(W * .56, 78, 40, 40); x.fillRect(W * .56 - 8, 86, 56, 24); x.fillRect(W * .56 + 8, 70, 24, 56);
      x.globalAlpha = 1; x.fillStyle = "#1c2033";
      const far = g.run * .12, near = g.run * .4;
      for (let i = Math.floor(far / 12); i * 12 - far < W; i++) { const h = Math.round(hill(i) / 6) * 6; x.fillRect(i * 12 - far, FLOOR - 40 - h, 12.5, h); }
      for (let c = 40; c * 12 - far < W; c += 150) if (c * 12 - far > -120) {
        const fx = c * 12 - far, fy = FLOOR - 40 - Math.round(hill(c + 3) / 6) * 6;
        x.fillRect(fx, fy - 24, 84, 48); x.fillRect(fx, fy - 32, 14, 10); x.fillRect(fx + 24, fy - 32, 14, 10); x.fillRect(fx + 48, fy - 32, 14, 10); x.fillRect(fx + 62, fy - 60, 18, 40);
      }
      x.fillStyle = "#272c47"; x.fillRect(0, FLOOR - 40, W, 40);
      for (let i = Math.floor(near / 64); i * 64 - near < W; i++) {
        const r = Math.abs(Math.sin(i * 91.7)), h = 36 + Math.round(r * 9) * 8, bx = i * 64 - near;
        x.fillStyle = "#272c47"; x.fillRect(bx, FLOOR - h, 52, h);
        x.fillStyle = tone; x.globalAlpha = .5;
        for (let k = 0; k * 16 < h - 24; k++) if ((i * 7 + k * 3) % 4) x.fillRect(bx + 10 + ((i + k) % 3) * 13, FLOOR - h + 10 + k * 16, 6, 6);
        x.globalAlpha = 1;
      }
      x.fillStyle = tone; x.fillRect(0, FLOOR, W, 6);
      x.fillStyle = "#171b29"; x.fillRect(0, FLOOR + 6, W, H - FLOOR);
      x.fillStyle = "#2b3049"; for (let i = -(g.run % 48); i < W; i += 48) { x.fillRect(i, FLOOR + 20, 22, 6); x.fillRect(i + 24, FLOOR + 40, 12, 6); }
      g.things.forEach((o) => {
        if (o.bug) return sprite(BUG, o.x, o.y + Math.sin(g.t * 9 + o.x * .02) * 2, 6);
        x.fillStyle = tone; x.font = "700 20px Consolas, monospace"; x.textAlign = "center"; x.fillText(o.glyph, o.x + o.w / 2, o.y + 18 + Math.sin(g.t * 5 + o.x * .03) * 3);
      });
      g.bits.forEach((b) => { x.fillStyle = b.color; x.fillRect(b.x, b.y, 5, 5); });
      if (!g.safe || Math.floor(g.safe * 12) % 2 === 0) {
        const frame = g.y < FLOOR ? 1 : state === "play" ? 1 + Math.floor(g.t * 9) % 2 : 0;
        sprite([...BODY, ...LEGS[frame]], 85, g.y - 45);
      }
      if (g.flash) { x.fillStyle = tone; x.globalAlpha = Math.min(1, g.flash); x.font = `800 ${Math.min(34, W / 13)}px Syne, sans-serif`; x.textAlign = "center"; x.fillText(name, W / 2, 130); x.globalAlpha = 1; }
    };
    let last = 0;
    const loop = (now) => {
      raf = gameBox.open ? requestAnimationFrame(loop) : 0;
      const dt = Math.min((now - last) / 1000, .034); last = now;
      if (state === "play" && !document.hidden) update(dt);
      draw();
    };
    openGame = () => {
      state = "ready"; gameBox.dataset.state = state;
      openDialog(gameBox); fit(); reset();
      show("Attrapez le code", `${finePointer ? "Espace ou un clic pour sauter" : "Touchez l'écran pour sauter"}, deux fois pour aller plus haut. Évitez les virus.`, "Jouer");
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    new ResizeObserver(() => { if (gameBox.open) fit(); }).observe(cv);
    gameBox.addEventListener("click", (e) => { if (e.target.closest("[data-play]")) start(); });
    cv.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
    gameBox.addEventListener("keydown", (e) => {
      if (state !== "play" || e.repeat || ![" ", "ArrowUp", "Enter"].includes(e.key) || e.target.closest("[data-close]")) return;
      e.preventDefault(); jump();
    });
    $$("[data-jeu]").forEach((b) => b.addEventListener("click", () => openGame()));
  }

  /* 14. Terminal, matrix, mascotte -------------------------------------------------------------------------- */
  const term = makeDialog("terminal", "Terminal secret", `<div class="terminal-in"><pre aria-live="polite"></pre>
    <form><label for="term-in">adem@secret:~$</label><input id="term-in" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div>`);
  const termOut = $("pre", term);
  const termIn = $("input", term);
  const HELLO = "Accès autorisé. Bien joué.\nTapez « help » pour la liste des commandes.\n\n";
  const past = [];
  let pastAt = 0;

  let rain = null;
  const setRain = (on) => {
    if (rain) { clearInterval(rain.timer); removeEventListener("resize", rain.fit); rain.el.remove(); rain = null; }
    if (!on || reduced) return;
    const el = html('<canvas class="rain" aria-hidden="true"></canvas>');
    document.body.append(el);
    const g = el.getContext("2d");
    let drops = [];
    const fit = () => { el.width = innerWidth; el.height = innerHeight; drops = Array.from({ length: Math.ceil(innerWidth / 18) }, () => Math.random() * -50); g.font = "16px monospace"; };
    fit();
    addEventListener("resize", fit);
    rain = { el, fit, timer: setInterval(() => {
      g.fillStyle = "rgba(0,0,0,.09)"; g.fillRect(0, 0, el.width, el.height);
      g.fillStyle = "#4dff88";
      drops.forEach((y, i) => {
        g.fillText(String.fromCharCode(0x30a0 + Math.random() * 90), i * 18, y * 18);
        drops[i] = y * 18 > el.height && Math.random() > 0.97 ? 0 : y + 1;
      });
    }, 55) };
  };
  document.addEventListener("themechange", () => setRain(theme.current === "matrix"));

  const COMMANDS = {
    help: () => "help     affiche cette liste\nwhoami   qui est Adem ?\nmatrix   passe le site en vert (retapez pour revenir)\nclear    efface l'écran\nexit     ferme le terminal",
    whoami: () => `${CONFIG.owner.name}\n${CONFIG.roles.join("\n")}\n${CONFIG.owner.email}`,
    matrix: () => {
      const on = theme.current !== "matrix";
      theme.set(on ? "matrix" : theme.saved());
      return on ? "Bienvenue dans la matrice. Tapez « exit » pour voir le site." : "Retour à la réalité.";
    },
    clear: () => { termOut.textContent = ""; return null; },
    exit: () => { term.close(); return null; }
  };
  const openTerminal = () => { termOut.textContent = HELLO; openDialog(term); termIn.value = ""; termIn.focus(); };
  $("form", term).addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = termIn.value.trim();
    termIn.value = "";
    if (!raw) return;
    past.push(raw); pastAt = past.length;
    termOut.append(`adem@secret:~$ ${raw}\n`);
    const cmd = raw.toLowerCase();
    const out = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd]() : `Commande inconnue : ${raw}. Tapez « help ».`;
    if (out) termOut.append(`${out}\n\n`);
    const box = $(".terminal-in", term);
    box.scrollTop = box.scrollHeight;
  });
  termIn.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    pastAt = clamp(pastAt + (e.key === "ArrowUp" ? -1 : 1), 0, past.length);
    termIn.value = past[pastAt] ?? "";
  });
  term.addEventListener("click", (e) => { if (term.contains(e.target) && !getSelection().toString()) termIn.focus(); });

  /* Mot secret tapé au clavier, hors champs de saisie */
  let keys = "";
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("dialog[open]")) return;
      if (menuEl.classList.contains("is-open")) { setMenu(false); burger.focus(); }
      else if (chat.classList.contains("is-open")) { setChat(false); chatBtn.focus(); }
      setAccountMenu(false);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]") || $("dialog[open]")) { keys = ""; return; }
    keys = (keys + e.key.toLowerCase()).slice(-4);
    if (keys === "adem" || keys === "hack") { keys = ""; e.preventDefault(); openTerminal(); }
  });

  /* Mascotte virus : s'échappe quand on l'approche */
  const spikes = Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45} 32 32)"><path d="M32 14V6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="5" r="3.500" fill="currentColor"/></g>`).join("");
  const virus = html(`<div class="virus" aria-hidden="true"><svg viewBox="-2 -2 68 68">${spikes}<circle cx="32" cy="32" r="18" fill="currentColor"/><circle cx="25.500" cy="29" r="4" fill="var(--bg)"/><circle cx="38.500" cy="29" r="4" fill="var(--bg)"/><path d="M25 38q7 7 14 0" fill="none" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/></svg></div>`);
  document.body.append(virus);
  let escapes = 0;
  const place = (x, y) => { virus.style.transform = `translate(${x}px, ${y}px)`; };
  const flee = () => {
    /* Évite la barre du haut et le bouton du chat */
    place(16 + Math.random() * Math.max(innerWidth - 170, 40), 100 + Math.random() * Math.max(innerHeight - 360, 40));
    escapes += 1;
    if (escapes === 5) toast("Ce virus est rapide. Tapez « hack » au clavier pour le traquer.");
  };
  const home = () => place(innerWidth - virus.offsetWidth - 22, innerHeight - virus.offsetHeight - 172);
  home();
  addEventListener("resize", home);
  virus.addEventListener("pointerenter", flee);
})();
