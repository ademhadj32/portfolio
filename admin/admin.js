/* Espace admin. Rien de secret ici : le script Google vérifie le mot de passe, le code et la session
   avant d'envoyer la moindre donnée. Tout texte venu d'un visiteur passe par esc(). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app"), P = window.PRIX, da = P.da;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const jour = (ms) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const quand = (ms) => {
    const m = Math.round((Date.now() - ms) / 60000);
    return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.floor(m / 60)} h` : jour(ms);
  };
  const ETATS = { nouvelle: "Nouvelle", devis: "Devis envoyé", acceptee: "Acceptée", terminee: "Terminée", refusee: "Refusée" };
  const PAGES = { accueil: "Accueil", cv: "CV", design: "Design", web: "Projets web", projet: "Fiche projet", boutique: "Boutique" };
  const SOURCES = { direct: "Lien direct", instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", linkedin: "LinkedIn", github: "GitHub", google: "Google", autre: "Autre site" };
  const ERREURS = {
    motdepasse: "Mot de passe incorrect.", bloque: "Trop d'essais. Attends 15 minutes.", attente: "Un code vient de partir. Attends 40 secondes.",
    limite: "Trop de codes demandés aujourd'hui.", code: "Code incorrect.", expire: "Ce code n'est plus valable. Recommence.", absent: "Cette commande n'existe plus.", action: "Le script Google n'est pas à jour."
  };
  const etat = { vue: "commandes", choix: null, filtre: "toutes", data: null, tarif: Number(localStorage.adem_tarif) || 1200, prix: null, fil: [] };
  let pass = "";

  async function appel(action, data = {}) {
    const res = await fetch(window.CONFIG.mail.endpoint, { method: "POST", body: JSON.stringify({ action, session: sessionStorage.adem_admin_session, ...data }), signal: AbortSignal.timeout(30000) });
    const out = await res.json();
    if (out.ok) return out;
    if (out.error === "session") { sessionStorage.removeItem("adem_admin_session"); entree("Ta session est finie. Reconnecte-toi."); }
    throw Object.assign(new Error("admin"), { raison: out.error });
  }
  const motif = (e) => ERREURS[e.raison] ?? "Le service ne répond pas. Vérifie ta connexion et réessaie.";
  /* Le mot de passe ne quitte pas la page : seule son empreinte part au script */
  async function empreinte(texte) {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(texte), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-512", salt: new TextEncoder().encode("adem-portfolio-admin"), iterations: 310000 }, k, 256);
    return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function info(texte) {
    const t = $("#tip"); t.textContent = texte; t.hidden = false;
    clearTimeout(info.t); info.t = setTimeout(() => { t.hidden = true; }, 3200);
  }

  /* Connexion ------------------------------------------------------------------ */
  function entree(texte = "") {
    pass = "";
    app.innerHTML = `<section class="porte"><p class="marque">Adem.</p><h1>Ton espace admin</h1>
      <form data-form="pass"><div class="field"><label for="a-mail">Email</label><input id="a-mail" type="email" autocomplete="username" value="${esc(window.CONFIG.owner.email)}" readonly></div>
      <div class="field"><label for="a-pass">Mot de passe</label><input id="a-pass" name="pass" type="password" autocomplete="current-password" required minlength="10" autofocus></div>
      <p class="hint">Première fois ? Le mot de passe que tu écris ici devient le tien, après le code reçu sur ton Gmail. 10 caractères minimum.</p>
      <p class="form-msg is-error" role="alert">${esc(texte)}</p><button class="btn btn-main">Recevoir mon code</button></form></section>`;
    $("[autofocus]").focus();
  }
  function entreeCode(premiere) {
    app.innerHTML = `<section class="porte"><p class="marque">Adem.</p><h1>Regarde ton Gmail</h1>
      <p>${premiere ? "Écris le code pour créer ton accès avec ce mot de passe." : "Écris le code à 6 chiffres que je viens d'envoyer."}</p>
      <form data-form="code" class="otp"><div class="field"><label for="a-code">Code à 6 chiffres</label><input id="a-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus></div>
      <p class="form-msg is-error" role="alert"></p><button class="btn btn-main">Entrer</button></form><p><button class="link" type="button" data-retour>Revenir au mot de passe</button></p></section>`;
    $("[autofocus]").focus();
  }

  /* Cadre et chiffres ------------------------------------------------------------ */
  const VUES = { commandes: "Commandes", prix: "Conseiller prix", visites: "Visites", clients: "Clients", messages: "Messages" };
  async function charger() {
    if (!etat.data) app.innerHTML = '<section class="porte"><p class="marque">Adem.</p><p>Chargement de tes données</p></section>';
    etat.data = await appel("adminData");
    localStorage.adem_admin = "1"; // tes propres visites ne sont plus comptées
    cadre();
  }
  const jours = (n) => {
    const fin = new Date(`${etat.data.day}T12:00`), par = Object.fromEntries(etat.data.v.map((v) => [v.id.slice(2), v]));
    return Array.from({ length: n }, (_, i) => { const d = new Date(fin); d.setDate(d.getDate() - n + 1 + i); return { d, ...(par[d.toLocaleDateString("en-CA")] ?? { n: 0, u: 0, m: 0, p: {}, s: {} }) }; });
  };
  const somme = (l, f) => l.reduce((a, x) => a + f(x), 0);
  function cadre() {
    const { o, u } = etat.data, neuf = o.filter((x) => x.s === "nouvelle").length;
    const gagne = somme(o.filter((x) => ["acceptee", "terminee"].includes(x.s)), (x) => x.p);
    app.innerHTML = `<header class="tete"><p class="marque">Adem.</p>
      <nav aria-label="Rubriques">${Object.entries(VUES).map(([k, t]) => `<button type="button" data-vue="${k}"${k === etat.vue ? ' aria-current="page"' : ""}>${t}${k === "commandes" && neuf ? `<b>${neuf}</b>` : ""}</button>`).join("")}</nav>
      <div class="outils"><button class="link" type="button" data-actualiser>Actualiser</button><button class="link" type="button" data-sortir>Quitter</button></div></header>
      <dl class="bilan"><div><dt>À traiter</dt><dd>${neuf}</dd></div><div><dt>Visiteurs aujourd'hui</dt><dd>${jours(1)[0].u}</dd></div>
        <div><dt>Clients inscrits</dt><dd>${u.length}</dd></div><div><dt>Commandes acceptées</dt><dd>${da(gagne)}</dd></div></dl>
      <section class="vue" id="vue" tabindex="-1"></section>`;
    DESSIN[etat.vue]($("#vue"));
  }
  const vide = (t) => `<p class="vide">${t}</p>`;

  /* Conseil de prix pour une demande ------------------------------------------------ */
  const passes = (type, sauf) => etat.data.o.filter((x) => x.id !== sauf && x.p > 0 && ["acceptee", "terminee"].includes(x.s) && P.depuis(x).type === type).map((x) => x.p);
  const carte = (q, sauf) => {
    const r = P.calculer(q, etat.tarif, passes(q.type, sauf));
    return { r, html: `<div class="conseil"><p class="gros">${da(r.conseil)}</p><p class="sous">Prix conseillé pour ${esc(q.type)}</p>
      <div class="regle" aria-hidden="true"><i style="left:${r.haut > r.bas ? Math.round((r.conseil - r.bas) / (r.haut - r.bas) * 100) : 50}%"></i></div>
      <p class="bornes"><span>Minimum ${da(r.bas)}</span><span>Maximum ${da(r.haut)}</span></p>
      <ul>${r.pourquoi.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p>Temps prévu : ${P.heures(...r.h)}. Demande ${da(r.acompte)} d'acompte avant de commencer.</p>
      ${r.marche ? `<p>Prix publiés en Algérie : ${r.marche[0]} <a href="${r.marche[2]}" target="_blank" rel="noopener noreferrer">${r.marche[1]}</a></p>` : "<p>Je n'ai pas trouvé de prix algérien fiable pour ce travail. Ce prix vient seulement des heures.</p>"}</div>` };
  };
  const reponse = (o, prix) => `Bonjour ${o.n},\n\nMerci pour votre commande ${o.r}. Je vous propose ${da(prix)} pour ce travail.\nJe commence dès réception de l'acompte de ${da(Math.round(prix * .4 / 100) * 100)}.\n\nCela vous convient ?\nAdem Hadj`;

  /* Rubriques -------------------------------------------------------------------- */
  const DESSIN = {
    commandes(el) {
      const liste = etat.data.o.filter((o) => etat.filtre === "toutes" || o.s === etat.filtre);
      const o = etat.data.o.find((x) => x.id === etat.choix);
      el.innerHTML = `<div class="filtres" role="group" aria-label="Filtrer">${[["toutes", "Toutes"], ...Object.entries(ETATS)].map(([k, t]) => `<button type="button" data-filtre="${k}" aria-pressed="${k === etat.filtre}">${t}</button>`).join("")}</div>
        <div class="deux${o ? " ouvert" : ""}"><div class="liste">${liste.map((x) => `<button type="button" class="ligne" data-commande="${esc(x.id)}" aria-pressed="${x.id === etat.choix}">
          <span><strong>${esc(x.t)}</strong><small>${esc(x.n)}, ${quand(x.d)}</small></span><span class="etat" data-e="${esc(x.s)}">${ETATS[x.s] ?? ""}${x.p ? `<small>${da(x.p)}</small>` : ""}</span></button>`).join("")
          || vide(etat.data.o.length ? "Aucune commande dans ce filtre." : "Aucune commande pour le moment. Les prochaines arriveront ici et dans ton Gmail.")}</div>
        <div class="fiche">${o ? fiche(o) : vide("Choisis une commande pour voir les détails et le prix conseillé.")}</div></div>`;
    },
    prix(el) {
      el.innerHTML = `<div class="conseiller"><div class="fil" aria-live="polite">${etat.fil.map((m) => `<div class="${m.moi ? "moi" : "lui"}">${m.html}</div>`).join("")
        || `<div class="lui"><p>Décris la demande du client, en français ou en darija. Je calcule un prix avec tes heures et ton tarif.</p></div>`}</div>
        <div class="exemples">${["Boutique en ligne avec paiement en 2 semaines", "5 posts Instagram", "PFE, 1 mois", ...(etat.prix ? ["Le client trouve ça cher", "C'est urgent"] : [])].map((x) => `<button type="button" data-exemple="${esc(x)}">${x}</button>`).join("")}</div>
        <form data-form="chat"><label class="sr" for="a-q">Ta question</label><input id="a-q" name="q" maxlength="400" autocomplete="off" required placeholder="Exemple : site pour un hanout, f simana"><button class="btn btn-main">Calculer</button></form>
        <form data-form="tarif" class="tarif"><label for="a-t">Ton tarif de l'heure, en DA</label><input id="a-t" name="tarif" type="number" min="200" max="20000" step="50" value="${etat.tarif}" required><button class="btn">Changer</button></form>
        <p class="hint">C'est un calcul, pas une IA en ligne : rien n'est envoyé ailleurs. Les heures sont des estimations, à ajuster avec ton expérience.</p></div>`;
      const fil = $(".fil", el); fil.scrollTop = fil.scrollHeight;
    },
    visites(el) {
      const mois = jours(30), max = Math.max(4, ...mois.map((x) => x.u)), total = somme(mois, (x) => x.u);
      const cumul = (champ, noms) => Object.entries(noms).map(([k, t]) => [t, somme(mois, (x) => x[champ][k] ?? 0)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      const barres = (l) => { const m = Math.max(1, ...l.map((x) => x[1])); return l.length ? `<ul class="rangs">${l.map(([t, n]) => `<li><span>${t}</span><i><b style="width:${n / m * 100}%"></b></i><span>${n}</span></li>`).join("")}</ul>` : vide("Pas encore de visite."); };
      const court = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
      el.innerHTML = `<h2>${total} visiteur${total > 1 ? "s" : ""} en 30 jours</h2>
        <div class="courbe" role="img" aria-label="Visiteurs par jour sur 30 jours, ${total} au total">${mois.map((x) => `<button type="button" tabindex="-1" data-bulle="${court(x.d)} : ${x.u} visiteur${x.u > 1 ? "s" : ""}, ${x.n} page${x.n > 1 ? "s" : ""}"><i style="height:${x.u / max * 100}%"></i></button>`).join("")}</div>
        <p class="bornes"><span>${court(mois[0].d)}</span><span class="bulle" aria-live="polite">Touche une barre pour voir le jour</span><span>${court(mois[29].d)}</span></p>
        <div class="trois"><div><h3>D'où ils viennent</h3>${barres(cumul("s", SOURCES))}</div><div><h3>Pages ouvertes</h3>${barres(cumul("p", PAGES))}</div>
        <div><h3>Appareil</h3>${barres([["Téléphone", somme(mois, (x) => x.m)], ["Ordinateur", total - somme(mois, (x) => x.m)]].filter((x) => x[1]))}</div></div>
        <details><summary>Voir les chiffres jour par jour</summary><table><thead><tr><th>Jour</th><th>Visiteurs</th><th>Pages</th></tr></thead><tbody>${[...mois].reverse().map((x) => `<tr><td>${court(x.d)}</td><td>${x.u}</td><td>${x.n}</td></tr>`).join("")}</tbody></table></details>
        <p class="hint">Un visiteur est compté une fois par jour et par appareil. Tes visites depuis cet appareil ne comptent pas.</p>`;
    },
    clients(el) {
      const l = [...etat.data.u].sort((a, b) => b.l - a.l);
      el.innerHTML = l.length ? `<div class="defile"><table><thead><tr><th>Client</th><th>Inscrit</th><th>Dernier passage</th><th>Visites</th><th>Commandes</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${l.map((u) => `<tr><td><strong>${esc(u.n)}</strong><small>${esc(u.e)}</small></td>
        <td>${jour(u.c)}</td><td>${quand(u.l)}</td><td>${u.k}</td><td>${etat.data.o.filter((o) => o.e === u.e).length}</td><td><button class="link" type="button" data-effacer="${esc(u.id)}">Effacer</button></td></tr>`).join("")}</tbody></table></div>`
        : vide("Aucun client pour le moment. Les comptes créés avant aujourd'hui apparaîtront à leur prochaine connexion.");
    },
    messages(el) {
      el.innerHTML = etat.data.c.map((m) => `<article class="mot"><h3>${esc(m.t)}</h3><p class="hint">${esc(m.e)}, ${quand(m.d)}</p><p class="brut">${esc(m.m)}</p>
        <p class="actions"><a class="btn" href="mailto:${encodeURIComponent(m.e)}?subject=${encodeURIComponent(`Re: ${m.t}`)}">Répondre</a><button class="link" type="button" data-effacer="${esc(m.id)}">Effacer</button></p></article>`).join("") || vide("Aucun message pour le moment.");
    }
  };
  function fiche(o) {
    const q = P.depuis(o), c = q.kind ? carte(q, o.id) : null, prix = o.p || c?.r.conseil || 0;
    return `<button class="link retour" type="button" data-fermer>Toutes les commandes</button><h2>${esc(o.t)}</h2><p class="hint">${esc(o.r)}, reçue ${quand(o.d)}</p>
      <p><strong>${esc(o.n)}</strong><br>${esc(o.e)}${o.v ? "" : "<br>Email non vérifié"}</p><p class="brut">${esc(o.m)}</p>${c?.html ?? ""}
      <form data-form="commande" data-id="${esc(o.id)}"><div class="paire"><div class="field"><label for="a-p">Ton prix, en DA</label><input id="a-p" name="price" type="number" min="0" max="100000000" step="100" value="${prix}"></div>
      <div class="field"><label for="a-s">État</label><select id="a-s" name="status">${Object.entries(ETATS).map(([k, t]) => `<option value="${k}"${k === o.s ? " selected" : ""}>${t}</option>`).join("")}</select></div></div>
      <div class="field"><label for="a-n">Note pour toi</label><textarea id="a-n" name="note" maxlength="500">${esc(o.x)}</textarea></div>
      <p class="actions"><button class="btn btn-main">Enregistrer</button><button class="btn" type="button" data-copier>Copier la réponse</button><button class="btn" type="button" data-ecrire>Répondre par email</button><button class="link" type="button" data-effacer="${esc(o.id)}">Effacer</button></p></form>`;
  }

  /* Conversation du conseiller : une phrase complète ou modifie la demande en cours ---------- */
  function discuter(texte) {
    const t = P.simple(texte), lu = P.lire(texte), neuf = lu.type && lu.type !== etat.prix?.type;
    etat.fil.push({ moi: true, html: `<p>${esc(texte)}</p>` });
    let html;
    if (/cher|ghali|rkhis|baisse|na9es|nakes|remise/.test(t) && etat.prix && !neuf) {
      const { r } = carte(etat.prix);
      html = `<p>Ne descends pas sous ${da(r.bas)} : à ce prix, tu es déjà au minimum d'heures.</p><p>Propose plutôt de faire moins (moins de pages, moins de versions, plus de délai) ou de payer en deux fois. Tu peux dire : « Je peux vous le faire à ${da(r.bas)} si on garde seulement l'essentiel. »</p>`;
    } else if (/combien de temps|9adeh|duree|ch7al.*wa9t/.test(t) && etat.prix && !neuf) html = `<p>Compte ${P.heures(...carte(etat.prix).r.h)} de travail.</p>`;
    else if (lu.type || (etat.prix && Object.keys(lu).length)) { etat.prix = neuf ? lu : { ...etat.prix, ...lu }; html = carte(etat.prix).html; }
    else html = "<p>Je n'ai pas compris le travail demandé. Écris par exemple « site vitrine », « logo », « reel », « application », « audit » ou « PFE ».</p>";
    etat.fil.push({ html });
    DESSIN.prix($("#vue"));
    $("#a-q").focus();
  }

  /* Actions ---------------------------------------------------------------------- */
  const FORMES = {
    async pass(d, msg) {
      pass = await empreinte(d.pass);
      entreeCode((await appel("adminStart", { pass })).first);
    },
    async code(d) {
      sessionStorage.adem_admin_session = (await appel("adminCheck", { pass, code: d.code })).session;
      pass = "";
      await charger();
    },
    async commande(d, msg, form) {
      const o = etat.data.o.find((x) => x.id === form.dataset.id);
      await appel("adminOrder", { id: o.id, status: d.status, price: Number(d.price) || 0, note: d.note });
      Object.assign(o, { s: d.status, p: Number(d.price) || 0, x: d.note });
      cadre(); info("Commande enregistrée.");
    },
    async chat(d) { discuter(d.q.trim()); },
    async tarif(d) {
      etat.tarif = Number(d.tarif); localStorage.adem_tarif = etat.tarif;
      if (etat.prix) etat.fil.push({ html: carte(etat.prix).html });
      DESSIN.prix($("#vue")); info(`Tarif changé : ${da(etat.tarif)} de l'heure.`);
    }
  };
  app.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target, bouton = $("button:not([type=button])", form), msg = $(".form-msg", form);
    bouton.disabled = true;
    if (msg) msg.textContent = "";
    try { await FORMES[form.dataset.form](Object.fromEntries(new FormData(form)), msg, form); }
    catch (err) { if (msg?.isConnected) msg.textContent = motif(err); else if (err.raison !== "session") info(motif(err)); }
    bouton.disabled = false;
  });
  app.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset, o = etat.data?.o.find((x) => x.id === etat.choix);
    if (d.vue) { etat.vue = d.vue; cadre(); }
    if (d.filtre) { etat.filtre = d.filtre; cadre(); }
    if (d.commande) { etat.choix = d.commande; cadre(); if (matchMedia("(max-width: 900px)").matches) $("#vue").scrollIntoView(); }
    if ("fermer" in d) { etat.choix = null; cadre(); }
    if (d.exemple) discuter(d.exemple);
    if (d.bulle) $(".bulle").textContent = d.bulle;
    if ("retour" in d) entree();
    if ("copier" in d) navigator.clipboard.writeText(reponse(o, Number($("#a-p").value))).then(() => info("Réponse copiée."), () => info("La copie est bloquée par le navigateur."));
    if ("ecrire" in d) location.href = `mailto:${encodeURIComponent(o.e)}?subject=${encodeURIComponent(`Votre commande ${o.r}`)}&body=${encodeURIComponent(reponse(o, Number($("#a-p").value)))}`;
    try {
      if ("actualiser" in d) { await charger(); info("Données à jour."); }
      if ("sortir" in d) { await appel("adminOut").catch(() => {}); sessionStorage.removeItem("adem_admin_session"); etat.data = null; etat.fil = []; etat.prix = null; entree(); }
      if (d.effacer && confirm("Effacer définitivement cette ligne ? Les emails déjà reçus restent dans ton Gmail.")) {
        await appel("adminDelete", { id: d.effacer });
        for (const k of ["o", "u", "c"]) etat.data[k] = etat.data[k].filter((x) => x.id !== d.effacer);
        if (etat.choix === d.effacer) etat.choix = null;
        cadre(); info("Effacé.");
      }
    } catch (err) { if (err.raison !== "session") info(motif(err)); }
  });
  app.addEventListener("pointerover", (e) => { const b = e.target.closest("[data-bulle]"); if (b) $(".bulle").textContent = b.dataset.bulle; });

  if (sessionStorage.adem_admin_session) charger().catch((e) => { if (e.raison !== "session") entree(motif(e)); });
  else entree();
})();
