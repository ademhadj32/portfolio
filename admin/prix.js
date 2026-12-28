/* Conseiller prix : un calcul (heures x tarif horaire), pas un modèle d'IA en ligne.
   HEURES : [minimum, maximum] pour chaque type de travail. Ce sont des estimations, à corriger ici avec l'expérience. */
window.PRIX = (() => {
  "use strict";
  const HEURES = {
    site: { "Site vitrine": [22, 38], "Boutique en ligne": [40, 75], "Dashboard / SaaS": [70, 130], "Blog": [22, 36], "Refonte d'un site": [18, 36] },
    app: { "Application mobile": [90, 180], "Application web": [70, 150], "Logiciel de bureau": [50, 110], "API et base de données": [30, 70] },
    portfolio: { "Minimaliste": [14, 24], "Cyberpunk / Tech": [22, 36], "Professionnel": [16, 28] },
    design: { "Logo": [5, 10], "Carte de visite": [1.5, 3], "Posts Instagram": [1, 1.5], "Menu ou affiche": [3, 6], "Étiquette et packaging": [5, 10], "Maquette UI/UX": [16, 32] },
    video: { "Reel ou TikTok": [3, 6], "Publicité": [8, 16], "Motion design": [12, 24], "Film de présentation": [14, 28], "Étalonnage": [3, 6] },
    cyber: { "Audit de site": [10, 20], "Sécurisation d'un site": [8, 20], "Conseil et formation": [3, 6] },
    etudes: { "TP": [2, 4], "Résumé de cours": [2, 4], "Cours / Explication": [1.5, 2], "Mini-projet": [6, 12], "Projet": [12, 24], "Projet de fin d'études (PFE)": [30, 60], "Présentation / Exposé": [3, 5], "Rapport / Mémoire": [10, 22], "Logiciel": [15, 35], "Autre travail": [3, 6] }
  };
  /* Prix publiés en Algérie, relevés le 28 décembre 2026. Rien de fiable trouvé pour le design, la vidéo et les études */
  const MARCHE = {
    "Site vitrine": ["Freelance : 20 000 à 50 000 DA. Agence locale : 75 000 à 180 000 DA.", "Hostynet", "https://hostynet.fr/en/dz.php"],
    "Boutique en ligne": ["Agence : à partir de 250 000 DA pour une boutique complète.", "Algérie360", "https://www.algerie360.com/comment-creer-un-site-web-pas-cher-en-algerie/"]
  };
  const NOMS = { site: "Site web", app: "Application", portfolio: "Portfolio", design: "Design", video: "Vidéo", cyber: "Cybersécurité", etudes: "Études" };

  /* Français, darija en lettres latines et arabe. Du plus précis au plus large */
  const MOTS = [
    ["etudes", "Projet de fin d'études (PFE)", /\bpfe\b|fin d.?etude|تخرج/], ["etudes", "Mini-projet", /mini.?proj/],
    ["etudes", "Rapport / Mémoire", /memoire|rapport|مذكرة/], ["etudes", "Présentation / Exposé", /expose|powerpoint|\bppt\b|بحث/],
    ["etudes", "Résumé de cours", /resume/], ["etudes", "TP", /\btps?\b/],
    ["cyber", "Audit de site", /audit|pentest|faille/], ["cyber", "Sécurisation d'un site", /securis|pirat|hack/],
    ["portfolio", "Professionnel", /portfolio/],
    ["app", "Application mobile", /appli|\bapp\b|android|iphone|تطبيق/], ["app", "Logiciel de bureau", /logiciel/], ["app", "API et base de données", /\bapi\b/],
    ["design", "Logo", /logo|شعار/], ["design", "Carte de visite", /carte/], ["design", "Menu ou affiche", /menu|affiche|flyer/],
    ["design", "Étiquette et packaging", /etiquette|packag|emballage/], ["design", "Posts Instagram", /\bposts?\b|story|stories/], ["design", "Maquette UI/UX", /maquette|figma|ui.?ux/],
    ["video", "Motion design", /motion|animation/], ["video", "Publicité", /\bpub\b|publicite/], ["video", "Reel ou TikTok", /reel|tiktok|montage|vid|فيديو/],
    ["site", "Boutique en ligne", /boutique|e.?commerce|hanout|\bvente\b|متجر/], ["site", "Dashboard / SaaS", /dashboard|saas|tableau de bord/],
    ["site", "Blog", /\bblog/], ["site", "Refonte d'un site", /refonte|refaire/], ["site", "Site vitrine", /\bsite|vitrine|mawqi3|موقع/]
  ];
  const simple = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const JOURS = { nhar: 1, jour: 1, simana: 7, semaine: 7, chhar: 30, chhr: 30, mois: 30 };

  /* Phrase libre -> réponses de commande. Ne renvoie que ce qui est compris */
  function lire(texte) {
    const t = simple(texte), out = {};
    const hit = MOTS.find(([, , re]) => re.test(t));
    if (hit) [out.kind, out.type] = hit;
    const delai = t.match(/\b(?:(\d+|une?|wahed)\s*)?(jours?|nhar|semaines?|simana|mois|chhar|chhr)\b/);
    if (delai) out.jours = (Number(delai[1]) || 1) * JOURS[delai[2].replace(/(jour|semaine)s$/, "$1")];
    else if (/urgent|vite|zreb|ghodwa|demain/.test(t)) out.jours = 2;
    const posts = t.match(/(\d+)\s*(posts?|cartes?|logos?|reels?|videos?|affiches?|tps?)\b/);
    if (posts) out.nombre = Math.min(100, Number(posts[1]));
    if (/bilingue|deux langues|2 langues|arabe|3arbia/.test(t)) out.bilingue = true;
    if (/paiement|payer en ligne|\bcib\b|edahabia|dahabia/.test(t)) out.paiement = true;
    if (/compte|connexion|login|espace client/.test(t)) out.comptes = true;
    if (/etudiant|talib|9ari/.test(t)) out.etudiant = true;
    return out;
  }

  /* Texte d'une commande reçue -> mêmes réponses */
  function depuis(commande) {
    const ligne = (nom) => (commande.m.match(new RegExp(`^${nom} : (.*)$`, "m")) ?? [])[1] ?? "";
    const kind = HEURES[commande.k] ? commande.k : "";
    const type = Object.keys(HEURES[kind] ?? {}).find((x) => [ligne("Type de \\S+"), ligne("Type d'application"), ligne("Style souhaité")].includes(x));
    const jours = ligne("Pour quand").match(/dans (\d+) jour/);
    return {
      ...lire(ligne("Détails") || ligne("Contenu")), ...(kind && { kind, type: type ?? Object.keys(HEURES[kind])[0] }),
      jours: jours ? Number(jours[1]) : /aujourd'hui/.test(ligne("Pour quand")) ? 0 : undefined,
      duree: ligne("Durée"), images: ligne("Avez-vous déjà les images"), annee: ligne("Année d'étude")
    };
  }

  const arrondi = (n) => (n < 5000 ? Math.round(n / 100) * 100 : n < 50000 ? Math.round(n / 500) * 500 : Math.round(n / 1000) * 1000);
  const da = (n) => `${Math.round(n).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} DA`;

  /* passes : prix déjà acceptés par des clients pour le même type */
  function calculer(q, tarif, passes = []) {
    let [min, max] = HEURES[q.kind][q.type];
    const pourquoi = [];
    const fois = (k, texte) => { min *= k; max *= k; pourquoi.push(texte); };
    const plus = (h, texte) => { min += h; max += h; pourquoi.push(texte); };
    if (q.nombre > 1) fois(q.nombre, `${q.nombre} pièces à faire`);
    if (q.kind === "video" && q.duree) {
      const k = { "Moins de 30 s": .8, "1 à 3 min": 1.5, "Plus de 3 min": 2.2 }[q.duree];
      if (k) fois(k, `Durée : ${q.duree.toLowerCase()}`);
      if (q.images === "Non") fois(1.3, "Images à trouver ou à créer : 30 % de temps en plus");
    }
    if (q.kind === "etudes" && /Doctorat|Résidanat/.test(q.annee)) fois(1.4, "Niveau doctorat : 40 % de temps en plus");
    else if (q.kind === "etudes" && /Master/.test(q.annee)) fois(1.2, "Niveau master : 20 % de temps en plus");
    if (["site", "app", "portfolio"].includes(q.kind)) {
      if (q.paiement) plus(10, "Paiement en ligne : 10 h en plus");
      if (q.comptes) plus(8, "Comptes clients : 8 h en plus");
      if (q.bilingue) fois(1.2, "Deuxième langue : 20 % de temps en plus");
    }
    pourquoi.unshift(`${q.type} : ${heures(...HEURES[q.kind][q.type])} de travail, à ${da(tarif)} de l'heure`);
    let k = 1;
    if (q.jours !== undefined && q.jours <= 3) { k *= 1.3; pourquoi.push("Très urgent : 30 % en plus"); }
    else if (q.jours !== undefined && q.jours <= 7) { k *= 1.1; pourquoi.push("Délai court : 10 % en plus"); }
    if (q.etudiant ?? q.kind === "etudes") { k *= .8; pourquoi.push("Prix étudiant : 20 % en moins"); }
    let conseil = ((min + max) / 2) * tarif * k;
    const prix = [...passes].sort((a, b) => a - b), milieu = prix[Math.floor(prix.length / 2)];
    if (prix.length >= 3) { conseil = (conseil + milieu) / 2; pourquoi.push(`Tes ${prix.length} prix déjà acceptés : ${da(milieu)} au milieu`); }
    const bas = arrondi(Math.min(min * tarif * k, conseil)), haut = arrondi(Math.max(max * tarif * k, conseil));
    return { bas, conseil: arrondi(conseil), haut, h: [min, max], acompte: arrondi(conseil * .4), pourquoi, marche: MARCHE[q.type] };
  }
  const nombre = (n) => String(Math.round(n * 2) / 2).replace(".", ",");
  function heures(a, b) { return `${nombre(a)} à ${nombre(b)} h`; }

  return { HEURES, NOMS, lire, depuis, calculer, heures, da, simple };
})();
