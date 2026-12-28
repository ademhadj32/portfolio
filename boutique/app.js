/* Front de Mer : catalogue, couleurs en direct, panier et commande (démonstration) */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const da = (n) => `${n.toLocaleString("fr-FR")} DA`;

  /* Couleur du tissu et teinte du fond associé */
  const COLORS = {
    port: ["Bleu port", "#1f4e79", "#c3d9e6"],
    brique: ["Brique", "#b8432c", "#f0cdbf"],
    sable: ["Sable", "#d9bf94", "#f3ead8"],
    ecume: ["Écume", "#f3f4f0", "#b7cdd6"],
    pin: ["Pin", "#2d5541", "#cbdccb"],
    nuit: ["Nuit", "#20262e", "#ccd3da"]
  };

  /* Vêtements : dessin technique ombré. La classe c prend la couleur choisie. */
  const stitch = (d) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".38" stroke-width="1.6" stroke-dasharray="5 3.500"/>`;
  const seam = (d, w = 2) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".34" stroke-width="${w}" stroke-linecap="round"/>`;
  const fold = (d, o = 0.2) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${o}" stroke-width="13" stroke-linecap="round" filter="url(#soft)"/>`;
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="13" stroke-linecap="round" filter="url(#soft)"/>`;
  const body = (d) => `<path class="c" d="${d}" filter="url(#cloth)"/><path d="${d}" fill="url(#light)"/>`;
  const SHAPES = {
    tee: (x = "") => `${body("M146 62Q200 98 254 62L316 88Q344 104 382 196L322 222L302 184L306 424Q200 440 94 424L98 184L78 222L18 196Q56 104 84 88Z")}${x}
      ${fold("M120 210Q150 300 128 400")}${fold("M284 220Q262 320 278 402")}${shine("M190 190Q178 300 196 390")}
      <path class="c" d="M146 62Q200 98 254 62L262 68Q200 116 138 68Z"/><path d="M146 62Q200 98 254 62L262 68Q200 116 138 68Z" fill="#000" opacity=".14"/>
      ${seam("M98 184L104 118M302 184L296 118")}${stitch("M95 412Q200 428 305 412M27 186L82 211M373 186L318 211")}`,
    hoodie: () => `${body("M138 88L84 110Q54 126 42 200L20 372Q44 388 72 380L98 236L96 418Q200 434 304 418L302 236L328 380Q356 388 380 372L358 200Q346 126 316 110L262 88Z")}
      ${fold("M116 170Q142 260 122 372", 0.26)}${fold("M286 170Q262 270 280 372", 0.26)}${shine("M58 220L46 340")}${fold("M340 210L352 340")}
      <path class="c" d="M96 408Q200 424 304 408L304 440Q200 456 96 440Z"/><path d="M96 408Q200 424 304 408L304 440Q200 456 96 440Z" fill="#000" opacity=".16"/>
      <path class="c" d="M128 104Q124 26 200 18Q276 26 272 104Q242 140 200 160Q158 140 128 104Z"/><path d="M128 104Q124 26 200 18Q276 26 272 104Q242 140 200 160Q158 140 128 104Z" fill="url(#light)"/>
      <path d="M154 98Q152 48 200 42Q248 48 246 98Q226 124 200 138Q174 124 154 98Z" fill="#000" opacity=".5"/>
      ${seam("M200 138V160")}<path d="M184 146Q178 190 186 226M216 146Q224 184 214 216" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>
      <path class="c" d="M138 296H262L286 384H114Z"/><path d="M138 296H262L286 384H114Z" fill="#000" opacity=".08"/>${seam("M138 296H262L286 384H114Z")}${stitch("M144 302L122 378M256 302L278 378")}`,
    shirt: () => `${body("M150 60L88 84Q60 98 50 168L26 366L66 376L100 214L96 428Q148 446 200 430Q252 446 304 428L300 214L334 376L374 366L350 168Q340 98 312 84L250 60Z")}
      ${fold("M124 190Q146 300 126 410")}${fold("M280 190Q258 300 276 410")}${shine("M170 200V390")}
      ${seam("M192 104V432M210 104V432")}${[128, 184, 240, 296, 352, 404].map((y) => `<circle cx="201" cy="${y}" r="4.500" fill="#fff" stroke="#000" stroke-opacity=".5"/>`).join("")}
      <path class="c" d="M150 60L200 104L164 134L134 74Z"/><path class="c" d="M250 60L200 104L236 134L266 74Z"/><path d="M150 60L200 104L164 134L134 74Z" fill="#fff" opacity=".14"/><path d="M250 60L200 104L236 134L266 74Z" fill="#000" opacity=".12"/>
      ${seam("M150 60L200 104L164 134L134 74ZM250 60L200 104L236 134L266 74Z")}${seam("M234 178H284V234L259 248L234 234Z")}${stitch("M238 183H280M34 346L70 355M366 346L330 355")}`,
    jacket: () => `${body("M148 74L92 94Q58 110 46 190L30 372L74 380L100 232L96 404H304L300 232L326 380L370 372L354 190Q342 110 308 94L252 74Q200 96 148 74Z")}
      ${fold("M124 180Q148 280 128 390", 0.3)}${fold("M278 180Q254 280 272 390", 0.3)}${shine("M64 210L52 340")}${shine("M168 160V380")}
      ${["M96 400H304V436H96Z", "M29 366L75 374L71 404L26 396Z", "M371 366L325 374L329 404L374 396Z", "M148 74Q200 96 252 74L246 50Q200 70 154 50Z"].map((d) => `<path class="c" d="${d}"/><path d="${d}" fill="#000" opacity=".28"/>`).join("")}
      ${Array.from({ length: 25 }, (_, i) => seam(`M${102 + i * 8} 404V432`, 1.2)).join("")}
      <path d="M200 66V436" stroke="#e8e8e8" stroke-width="7"/><path d="M200 66V436" stroke="#444" stroke-width="7" stroke-dasharray="2 3"/><rect x="195" y="98" width="10" height="24" rx="3" fill="#ddd" stroke="#555"/>
      ${seam("M132 268L156 342M268 268L244 342", 5)}${stitch("M126 270L150 344M274 270L250 344")}`,
    pants: () => `${body("M118 40H282L308 440Q272 452 226 444L202 180L174 444Q128 452 92 440Z")}
      ${fold("M140 160Q120 280 126 420")}${fold("M258 160Q282 290 270 420")}${shine("M160 120L148 400")}${fold("M200 120L202 190", 0.3)}
      <path class="c" d="M118 40H282L284 68H116Z"/><path d="M118 40H282L284 68H116Z" fill="#000" opacity=".16"/>
      ${seam("M116 68H284M200 68V178M120 78Q152 90 146 136L112 142M280 78Q248 90 254 136L288 142")}${stitch("M208 70V128Q206 146 201 152M94 428Q132 440 175 432M306 428Q270 440 225 432")}<circle cx="200" cy="54" r="6" fill="#e6d6a8" stroke="#000" stroke-opacity=".5"/>
      ${[140, 252].map((x) => `<rect class="c" x="${x}" y="34" width="9" height="38"/><rect x="${x}" y="34" width="9" height="38" fill="#000" opacity=".3"/>`).join("")}`,
    shorts: () => `${body("M102 90H298L336 344Q282 362 222 348L201 228L178 348Q118 362 64 344Z")}
      ${fold("M134 180Q112 260 116 330")}${fold("M268 180Q290 260 284 330")}${shine("M158 150L142 310")}
      <path class="c" d="M102 90H298L302 122H98Z"/><path d="M102 90H298L302 122H98Z" fill="#000" opacity=".2"/>
      ${Array.from({ length: 23 }, (_, i) => seam(`M${108 + i * 8.4} 94V118`, 1.2)).join("")}${seam("M200 122V228M106 134Q134 160 124 206M294 134Q266 160 276 206")}
      <path d="M190 116Q180 160 188 186M210 116Q222 154 212 178" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${stitch("M67 330Q120 346 176 334M333 330Q280 346 224 334")}`,
    cap: () => `${body("M74 262Q74 128 200 120Q326 128 326 262Q200 226 74 262Z")}<path class="c" d="M74 262Q200 226 326 262Q374 296 366 332Q200 262 34 332Q26 296 74 262Z"/><path d="M74 262Q200 226 326 262Q374 296 366 332Q200 262 34 332Q26 296 74 262Z" fill="#000" opacity=".24"/>
      ${seam("M200 120V240M200 120Q128 150 122 248M200 120Q272 150 278 248")}${stitch("M46 318Q200 250 354 318M58 304Q200 238 342 304")}<ellipse class="c" cx="200" cy="120" rx="13" ry="7"/><path d="M176 204q12-14 24 0t24 0" fill="none" stroke="#ffc52e" stroke-width="7" stroke-linecap="round"/>`,
    tote: () => `<path d="M142 176Q136 40 200 40Q264 40 258 176" fill="none" class="strap" stroke="#000" stroke-opacity=".55" stroke-width="13"/>${body("M84 168H316L330 436Q200 448 70 436Z")}
      ${fold("M112 220Q134 320 108 420")}${fold("M292 220Q268 320 294 420")}${stitch("M86 182H314M134 168V204H152V168M248 168V204H266V168")}
      <path d="M130 296q17.500-20 35 0t35 0 35 0 35 0M130 328q17.500-20 35 0t35 0 35 0 35 0" fill="none" stroke="#ffc52e" stroke-width="9" stroke-linecap="round"/>`
  };
  const stripes = [138, 172, 206, 240, 274, 308, 342, 376].map((y) => `<path d="M101 ${y}Q200 ${y + 14} 299 ${y}" fill="none" stroke="#1f4e79" stroke-width="13"/>`).join("");
  const wave = '<path d="M160 196q10-13 20 0t20 0 20 0 20 0" fill="none" stroke="#ffc52e" stroke-width="7" stroke-linecap="round"/>';
  const draw = (p, color) => `<svg class="garment" viewBox="0 0 400 480" style="--c:${COLORS[color][1]}" role="img" aria-label="${p.name}, ${COLORS[color][0]}">${SHAPES[p.shape](p.extra)}</svg>`;

  const S = ["S", "M", "L", "XL"];
  const PRODUCTS = [
    { id: "large", name: "Sweat Large", cat: "haut", shape: "hoodie", price: 7900, colors: ["brique", "port", "sable", "pin", "nuit", "ecume"], sizes: S, out: ["XL"], text: "Molleton de coton brossé, capuche doublée, poche avant. Coupe ample : prenez votre taille habituelle." },
    { id: "jetee", name: "T-shirt Jetée", cat: "haut", shape: "tee", extra: wave, price: 2900, colors: ["ecume", "port", "brique", "nuit"], sizes: S, out: [], text: "Jersey épais et vague brodée sur la poitrine. Il garde sa forme lavage après lavage." },
    { id: "marin", name: "Marinière Canastel", cat: "haut", shape: "tee", extra: stripes, price: 3400, colors: ["ecume", "sable"], sizes: S, out: ["S"], text: "Rayures larges et col rond bordé. À porter seule ou sous une veste." },
    { id: "quai", name: "Pantalon Quai", cat: "bas", shape: "pants", price: 5900, colors: ["sable", "nuit", "pin", "port"], sizes: ["38", "40", "42", "44"], out: ["44"], text: "Toile de coton solide, jambe droite, deux poches profondes." },
    { id: "vent", name: "Blouson Vent d'Ouest", cat: "haut", shape: "jacket", price: 11900, colors: ["pin", "nuit", "brique"], sizes: S, out: [], text: "Coupe-vent doublé, bords côtelés, zip métal. Pour les soirs où la mer se lève." },
    { id: "terrasse", name: "Chemise Terrasse", cat: "haut", shape: "shirt", price: 4900, colors: ["ecume", "port", "sable"], sizes: S, out: [], text: "Popeline légère, col souple, poche plaquée. Se porte ouverte ou boutonnée." },
    { id: "andalouses", name: "Short Andalouses", cat: "bas", shape: "shorts", price: 3600, colors: ["port", "brique", "sable"], sizes: S, out: [], text: "Molleton léger, taille élastique, cordon réglable." },
    { id: "phare", name: "Casquette Phare", cat: "accessoire", shape: "cap", price: 1900, colors: ["port", "nuit", "brique", "pin"], sizes: ["Unique"], out: [], text: "Six panneaux, visière courbée, réglage à l'arrière." },
    { id: "marche", name: "Sac Marché", cat: "accessoire", shape: "tote", price: 1500, colors: ["sable", "ecume", "port"], sizes: ["Unique"], out: [], text: "Toile épaisse et anses longues. Il porte sans broncher les courses du samedi." }
  ];
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* Panier, relu et vérifié depuis localStorage */
  let cart = [];
  try {
    cart = JSON.parse(localStorage.fdm_cart ?? "[]").filter((l) => byId(l.id)?.colors.includes(l.color) && byId(l.id).sizes.includes(l.size) && l.qty > 0 && l.qty < 100);
  } catch { cart = []; }
  const bag = $(".bag");
  const save = () => {
    try { localStorage.fdm_cart = JSON.stringify(cart); } catch { /* stockage bloqué */ }
    $("[data-count]").textContent = cart.reduce((n, l) => n + l.qty, 0);
  };
  let toastTimer;
  const toast = (t) => {
    const el = $(".toast");
    el.textContent = t;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), 2800);
  };
  const add = (id, color, size) => {
    const same = cart.find((l) => l.id === id && l.color === color && l.size === size);
    if (same) same.qty = Math.min(99, same.qty + 1); else cart.push({ id, color, size, qty: 1 });
    save();
    bag.classList.remove("bump"); void bag.offsetWidth; bag.classList.add("bump");
  };
  const swatches = (p, current) => p.colors.map((c) => `<button type="button" style="--c:${COLORS[c][1]}" data-color="${c}" aria-label="${COLORS[c][0]}" aria-pressed="${c === current}"></button>`).join("");
  const press = (group, btn) => $$("button", group).forEach((b) => b.setAttribute("aria-pressed", b === btn));
  /* Change la couleur sans redessiner : la transition se voit */
  const recolor = (scope, p, color, tintEl) => {
    const svg = $("svg", scope);
    svg.style.setProperty("--c", COLORS[color][1]);
    svg.setAttribute("aria-label", `${p.name}, ${COLORS[color][0]}`);
    tintEl.style.setProperty("--tint", COLORS[color][2]);
  };

  /* Accueil */
  const star = PRODUCTS[0];
  const hero = $(".hero");
  let heroColor = star.colors[0];
  $("[data-hero-art]").innerHTML = draw(star, heroColor);
  $("[data-hero-price]").textContent = `${star.name}, ${da(star.price)}`;
  const heroSw = $("[data-hero-colors]");
  heroSw.innerHTML = swatches(star, heroColor);
  hero.style.setProperty("--tint", COLORS[heroColor][2]);
  heroSw.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    heroColor = b.dataset.color;
    press(heroSw, b);
    recolor(hero, star, heroColor, hero);
  });
  $("[data-hero-open]").addEventListener("click", () => openProduct(star.id, heroColor));

  /* Catalogue */
  const CATS = { "": "Tout", haut: "Hauts", bas: "Bas", accessoire: "Accessoires" };
  const state = { cat: "", sort: "", q: "" };
  const picked = {};
  const tabs = $(".tabs");
  const grid = $(".grid");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const render = () => {
    tabs.innerHTML = Object.entries(CATS).map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="${k === state.cat}">${v}</button>`).join("");
    let list = PRODUCTS.filter((p) => (!state.cat || p.cat === state.cat) && norm(`${p.name} ${p.text}`).includes(norm(state.q)));
    if (state.sort) list = [...list].sort((a, b) => (state.sort === "up" ? a.price - b.price : b.price - a.price));
    grid.innerHTML = list.map((p, i) => {
      const c = picked[p.id] ?? p.colors[0];
      return `<article class="card ${i === 0 && list.length > 4 ? "big" : ""}" data-id="${p.id}">
        <button class="pic" type="button" data-open style="--tint:${COLORS[c][2]}">${draw(p, c)}</button>
        <div><div class="card-info"><span>${p.name}<small>${p.sizes.length > 1 ? `Du ${p.sizes[0]} au ${p.sizes.at(-1)}` : "Taille unique"}</small></span><span>${da(p.price)}</span></div>
        <div class="dots" style="margin-top:.6rem">${swatches(p, c)}</div></div></article>`;
    }).join("") || '<p class="none">Aucun vêtement ne correspond. Essayez un autre mot ou un autre rayon.</p>';
  };
  render();
  tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { state.cat = b.dataset.cat; render(); $(`[data-cat="${state.cat}"]`, tabs).focus(); } });
  $("[data-sort]").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("[data-search]").addEventListener("input", (e) => { state.q = e.target.value.trim(); render(); });
  $$("[data-go]").forEach((a) => a.addEventListener("click", () => { state.cat = a.dataset.go; render(); }));
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const p = byId(card.dataset.id);
    const sw = e.target.closest("[data-color]");
    if (sw) {
      picked[p.id] = sw.dataset.color;
      press(sw.parentElement, sw);
      recolor(card, p, sw.dataset.color, $(".pic", card));
    } else if (e.target.closest("[data-open]")) openProduct(p.id, picked[p.id] ?? p.colors[0]);
  });

  /* Fiche produit */
  const sheet = $("#product");
  let current = null;
  function openProduct(id, color) {
    const p = byId(id);
    current = { p, color, size: p.sizes.length === 1 ? p.sizes[0] : null };
    sheet.innerHTML = `<div class="sheet-in"><div class="pic" style="--tint:${COLORS[color][2]}">${draw(p, color)}</div>
      <div class="sheet-text"><div class="head"><h2>${p.name}</h2><button class="x" type="button" data-close aria-label="Fermer">×</button></div>
      <p class="price">${da(p.price)}</p><p>${p.text}</p>
      <div><p class="label">Couleur : <span data-cname>${COLORS[color][0]}</span></p><div class="swatches" style="margin-top:.7rem">${swatches(p, color)}</div></div>
      <div><p class="label">Taille</p><div class="sizes">${p.sizes.map((s) => `<button type="button" data-size="${s}" aria-pressed="${s === current.size}" ${p.out.includes(s) ? 'disabled title="Épuisé"' : ""}>${s}</button>`).join("")}</div></div>
      <p class="err" role="alert"></p><button class="btn" type="button" data-add>Ajouter au panier</button></div></div>`;
    sheet.showModal();
  }
  sheet.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-color]");
    const sz = e.target.closest("[data-size]");
    if (sw) {
      current.color = sw.dataset.color;
      press(sw.parentElement, sw);
      recolor(sheet, current.p, current.color, $(".pic", sheet));
      $("[data-cname]", sheet).textContent = COLORS[current.color][0];
    }
    if (sz) { current.size = sz.dataset.size; press(sz.parentElement, sz); $(".err", sheet).textContent = ""; }
    if (e.target.closest("[data-add]")) {
      if (!current.size) { $(".err", sheet).textContent = "Choisissez une taille."; return; }
      add(current.p.id, current.color, current.size);
      sheet.close();
      openCart();
    }
  });

  /* Panier et commande */
  const drawer = $("#cart");
  const FREE = 12000;
  const totals = () => {
    const sub = cart.reduce((n, l) => n + byId(l.id).price * l.qty, 0);
    const ship = !sub || sub >= FREE ? 0 : 600;
    return { sub, ship, total: sub + ship };
  };
  const cartHead = (t) => `<div class="head"><h2>${t}</h2><button class="x" type="button" data-close aria-label="Fermer">×</button></div>`;
  const sumHtml = (t) => `<div><span>Livraison</span><span>${t.ship ? da(t.ship) : "Offerte"}</span></div><div class="total"><span>Total</span><span>${da(t.total)}</span></div>`;
  const drawCart = () => {
    const t = totals();
    drawer.innerHTML = `<div class="drawer-in">${cartHead("Panier")}${cart.length
      ? `<ul class="lines">${cart.map((l, i) => { const p = byId(l.id); return `<li><div class="pic" style="--tint:${COLORS[l.color][2]}">${draw(p, l.color)}</div>
          <div><strong>${p.name}</strong><br>${COLORS[l.color][0]}, ${l.size}<div class="qty"><button type="button" data-step="-1" data-i="${i}" aria-label="Retirer un ${p.name}">−</button><span>${l.qty}</span><button type="button" data-step="1" data-i="${i}" aria-label="Ajouter un ${p.name}">+</button></div></div><span>${da(p.price * l.qty)}</span></li>`; }).join("")}</ul>
        <div class="sum"><p>${t.ship ? `Plus que ${da(FREE - t.sub)} pour la livraison offerte.` : "Livraison offerte."}</p><div class="ship"><i style="width:${Math.min(100, (t.sub / FREE) * 100)}%"></i></div>${sumHtml(t)}<button class="btn" type="button" data-checkout>Commander</button></div>`
      : '<p>Votre panier est vide. Les nouveautés vous attendent dans la collection.</p><button class="btn" type="button" data-close>Voir la collection</button>'}</div>`;
  };
  function openCart() { drawCart(); if (!drawer.open) drawer.showModal(); }
  $("[data-cart]").addEventListener("click", openCart);
  drawer.addEventListener("click", (e) => {
    const q = e.target.closest("[data-step]");
    if (q) {
      const line = cart[Number(q.dataset.i)];
      line.qty = Math.min(99, line.qty + Number(q.dataset.step));
      if (line.qty < 1) cart.splice(Number(q.dataset.i), 1);
      save(); drawCart();
      ($(`[data-step="${q.dataset.step}"][data-i="${q.dataset.i}"]`, drawer) ?? $("[data-close]", drawer)).focus();
    }
    if (e.target.closest("[data-checkout]")) {
      drawer.innerHTML = `<form class="drawer-in">${cartHead("Livraison")}<div class="checkout">
        <label>Nom complet<input name="name" autocomplete="name" required maxlength="80"></label>
        <label>Téléphone<input name="tel" type="tel" autocomplete="tel" required pattern="[0-9+ ]{9,16}" title="9 à 16 chiffres"></label>
        <label>Wilaya<input name="wilaya" autocomplete="address-level1" required maxlength="40"></label>
        <label>Adresse<input name="address" autocomplete="street-address" required maxlength="160"></label>
        <p>Paiement à la livraison. Cette boutique est une démonstration : rien n'est envoyé ni enregistré.</p></div>
        <div class="sum">${sumHtml(totals())}<button class="btn">Confirmer la commande</button></div></form>`;
      $("input", drawer).focus();
    }
  });
  drawer.addEventListener("submit", (e) => {
    e.preventDefault();
    const first = new FormData(e.target).get("name").trim().split(" ")[0];
    cart = []; save();
    drawer.innerHTML = `<div class="drawer-in">${cartHead("Merci")}<p data-thanks></p><button class="btn" type="button" data-close>Continuer mes achats</button></div>`;
    $("[data-thanks]", drawer).textContent = `Marhaba ${first}, votre commande de démonstration est confirmée. Dans une vraie boutique, vous recevriez maintenant un appel.`;
    toast("Commande confirmée (démonstration)");
  });

  /* Fermeture : croix ou clic à l'extérieur. Échap est géré par <dialog>. */
  [sheet, drawer].forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
  save();
})();
