/* ==========================================================================
   config.js : LE fichier à modifier. Coordonnées, chiffres, clés, projets.
   Ne mets jamais de clé secrète ici : ce fichier est lisible par les visiteurs.
   ========================================================================== */
window.CONFIG = {
  owner: {
    name: "Adem Hadj",
    email: "ademhadj40@gmail.com",
    phone: "+213675119743",
    /* Numéro WhatsApp : indicatif du pays, sans + ni espace. Vide = les boutons WhatsApp disparaissent. */
    whatsapp: "213675119743",
    /* Chemin de ta photo, ex. "assets/adem.jpg". Vide = buste 3D en caractères. */
    portrait: ""
  },

  links: {
    instagram: "https://www.instagram.com/adem__hdj/",
    facebook: "https://www.facebook.com/ademhadj40",
    github: "https://github.com/ademhadj32",
    linkedin: "https://www.linkedin.com/in/adem-hadj-abderrahmane-7755b4320/"
  },

  roles: [
    "Étudiant ingénieur en cybersécurité",
    "Développeur Web & App",
    "Designer UI/UX",
    "Monteur Vidéo"
  ],

  /* Emails (codes OTP, commandes, contact) : adresse du script Google outils/emails.gs,
     voir README.md. Vide = aucun code ne part : le site propose WhatsApp à la place. */
  mail: { endpoint: "https://script.google.com/macros/s/AKfycbwzRZ6RVz0sqwT5saN1W_uYBCefjlkNhZRKCQfLI8Mu0yHCc0RDn4TJpIkWlePWMrxi/exec" },

  /* Chatbot : URL du proxy (dossier worker/) qui garde ta clé IA secrète.
     Vide = réponses locales intégrées. */
  ai: { endpoint: "" }
};

/* Commandes éducatives : établissements, filières et années proposés aux étudiants.
   Pour ajouter un choix, ajoute une ligne entre guillemets. « Autre » reste toujours possible. */
window.ETUDES = {
  /* Boutons directs ; tous les autres établissements sont dans la liste */
  proches: ["USTO-MB", "Oran 1", "Oran 2", "ENP Oran"],
  ecoles: {
    "Ouest": ["Université de Tlemcen", "Université de Sidi Bel Abbès", "Université de Mostaganem", "Université de Mascara", "Université de Tiaret", "Université de Saïda", "Université de Chlef", "Aïn Témouchent (Belhadj Bouchaib)", "Relizane (Ahmed Zabana)", "Université de Tissemsilt", "Centre universitaire de Maghnia", "Centre universitaire de Naâma", "Centre universitaire d'El Bayadh"],
    "Centre": ["USTHB (Bab Ezzouar)", "Université Alger 1", "Université Alger 2", "Université Alger 3", "Université Blida 1", "Université Blida 2", "Université de Boumerdès", "Université de Tizi Ouzou", "Université de Bouira", "Université de Médéa", "Université de Khemis Miliana", "Université de Djelfa", "Centre universitaire de Tipaza"],
    "Est": ["Université Constantine 1", "Université Constantine 2", "Université Constantine 3", "Université Émir Abdelkader (Constantine)", "Université d'Annaba", "Université Sétif 1", "Université Sétif 2", "Université Batna 1", "Université Batna 2", "Université de Béjaïa", "Université de Jijel", "Université de Skikda", "Université de Guelma", "Université de Tébessa", "Université de Souk Ahras", "Université d'El Tarf", "Université d'Oum El Bouaghi", "Université de Khenchela", "Université de Bordj Bou Arreridj", "Université de M'Sila", "Université de Mila", "Centre universitaire de Barika"],
    "Sud": ["Université de Biskra", "Université de Ouargla", "Université d'El Oued", "Université de Ghardaïa", "Université de Laghouat", "Université de Béchar", "Université d'Adrar", "Université de Tamanrasset", "Centre universitaire d'Aflou", "Centre universitaire d'Illizi", "Centre universitaire de Tindouf"],
    "Écoles supérieures": ["ESI Alger (informatique)", "ESI Sidi Bel Abbès (informatique)", "ENP Alger (polytechnique)", "ENP Constantine (polytechnique)", "ENST Alger (technologie)", "ENSTP (travaux publics)", "ENSH Blida (hydraulique)", "ENSMM Annaba (mines et métallurgie)", "ESTI Annaba (technologies industrielles)", "ESG2E Oran (génie électrique et énergétique)", "ESSA Alger (sciences appliquées)", "ESSA Tlemcen (sciences appliquées)", "EPAU Alger (architecture)", "ENSIA (intelligence artificielle)", "ENSB Constantine (biotechnologie)", "ESSB Oran (sciences biologiques)", "ENSA Alger (agronomie)", "ESA Mostaganem (agronomie)", "ESSAIA (agroalimentaire)", "ENSV Alger (vétérinaire)", "ENSSMAL (sciences de la mer)", "École des forêts de Khenchela", "ESC Koléa (commerce)", "EHEC Koléa (commerce)", "ENSM Koléa (management)", "ENSSEA Koléa (statistique et économie)", "ESGEN Koléa (économie numérique)", "ESE Oran (économie)", "ESM Tlemcen (management)", "ESSG Annaba (gestion)", "ESCF Constantine (comptabilité et finances)", "ENSSP (sciences politiques)", "ENSJSI (journalisme)", "INTTIC Oran (télécommunications)", "INPTIC Alger (télécommunications)", "IHFR Oran (météorologie)"],
    "Écoles normales supérieures": ["ENS Oran", "ENS Mostaganem", "ENS Kouba", "ENS Bouzaréah", "ENS Constantine", "ENS Sétif", "ENSET Skikda", "ENS Bou Saâda", "ENS Laghouat", "ENS Ouargla", "ENS Béchar"],
    "À distance": ["UFC (formation continue)"]
  },
  /* Départements de l'USTO-MB, d'après univ-usto.dz */
  usto: {
    "Tronc commun": ["Sciences et technologies (ST)", "Mathématiques et informatique (MI)", "Sciences de la matière (SM)", "Sciences de la nature et de la vie (SNV)"],
    "Mathématiques et informatique": ["Informatique", "Mathématiques"],
    "Génie électrique": ["Électronique", "Électrotechnique", "Automatique"],
    "Génie mécanique": ["Génie mécanique", "Génie maritime", "Mines et métallurgie"],
    "Architecture et génie civil": ["Architecture", "Génie civil", "Génie de l'eau"],
    "Chimie": ["Chimie physique", "Chimie des matériaux", "Génie chimique"],
    "Physique": ["Génie physique", "Technologie des matériaux", "Physique énergétique"],
    "Sciences de la nature et de la vie": ["Biotechnologie", "Génétique moléculaire appliquée", "Vivant et environnement"],
    "Instituts": ["Sciences et techniques appliquées (ISTA)", "Éducation physique et sportive (IEPS)"]
  },
  /* Domaines nationaux du ministère, pour tous les autres établissements */
  filieres: {
    "Mathématiques et informatique (MI)": ["Tronc commun MI", "Informatique", "Mathématiques", "Intelligence artificielle", "Cybersécurité"],
    "Sciences et technologies (ST)": ["Tronc commun ST", "Génie civil", "Génie mécanique", "Électrotechnique", "Électronique", "Automatique", "Télécommunications", "Électromécanique", "Génie des procédés", "Génie industriel", "Génie biomédical", "Génie maritime", "Hydraulique", "Travaux publics", "Énergies renouvelables", "Hydrocarbures", "Génie minier", "Métallurgie", "Aéronautique", "Hygiène et sécurité industrielle"],
    "Sciences de la matière (SM)": ["Tronc commun SM", "Physique", "Chimie"],
    "Nature et vie (SNV)": ["Tronc commun SNV", "Sciences biologiques", "Biotechnologies", "Sciences agronomiques", "Sciences alimentaires", "Écologie et environnement", "Hydrobiologie"],
    "Terre et univers (STU)": ["Géologie", "Géophysique", "Géographie et aménagement"],
    "Santé": ["Médecine", "Pharmacie", "Médecine dentaire", "Sciences vétérinaires"],
    "Économie et gestion (SEGC)": ["Tronc commun SEGC", "Sciences économiques", "Sciences commerciales", "Sciences de gestion", "Finance et comptabilité"],
    "Droit et sciences politiques": ["Droit", "Sciences politiques"],
    "Langues": ["Langue française", "Langue anglaise", "Langue espagnole", "Langue allemande", "Langue et littérature arabes", "Langue et culture amazighes", "Traduction"],
    "Sciences humaines et sociales": ["Psychologie", "Sociologie", "Philosophie", "Histoire", "Information et communication", "Bibliothéconomie", "Sciences de l'éducation", "Orthophonie", "Sciences islamiques"],
    "Architecture et urbanisme": ["Architecture", "Urbanisme"],
    "Arts et sport": ["Arts", "Sciences du sport (STAPS)"]
  },
  annees: {
    "Licence": ["L1", "L2", "L3"],
    "Master": ["M1", "M2"],
    "Ingénieur": ["Ing1", "Ing2", "Ing3", "Ing4", "Ing5"],
    "Prépa": ["1re année", "2e année"],
    "Santé": ["1re année", "2e année", "3e année", "4e année", "5e année", "6e année", "7e année", "Résidanat"],
    "ENS": ["1re année", "2e année", "3e année", "4e année", "5e année"],
    "Doctorat": ["1re année", "2e année", "3e année", "4e année et plus"]
  }
};

/* Projets affichés sur l'accueil et dans portfolio-standard.html?projet=<id>.
   category : "web" | "design" | "video" (plusieurs possibles, séparées par un espace)
   image    : optionnel, remplace l'illustration intégrée ("assets/mon-projet.jpg")
   video    : optionnel, nom d'une vidéo de assets/videos (nom.webm et nom.webp) pour l'accueil
   listed   : optionnel, false retire le projet de la liste (sa fiche reste accessible)
   more     : optionnel, autres captures affichées dans la fiche */
window.PROJECTS = [
  {
    id: "residence",
    repo: "les-zianides", // dépôt GitHub : affiche les carrés d'activité sur la page du projet
    video: "zianides",
    title: "Résidence Les Zianides",
    category: "web",
    summary: "On choisit un étage sur la façade, et on entre dans l'appartement.",
    url: "portfolio-standard.html?projet=residence",
    image: "assets/projets/zianides-1.webp",
    more: ["assets/projets/zianides-2.webp"],
    external: { label: "Ouvrir le site", href: "https://ademhadj32.github.io/les-zianides/" },
    role: "Conception, 3D et développement",
    tools: "React, Three.js, Tailwind CSS, Vite",
    context: "Vendre un appartement qui n'existe pas encore demande de le faire visiter. Ce site immobilier premium, à Oran, remplace la brochure par une visite.",
    approach: "La façade sert de menu : chaque étage ouvre sa maquette. La 3D est calculée à l'avance, puis affichée en vidéo et en images à 360°, pour rester légère sur téléphone.",
    result: "Appartements, espaces communs, parking et quartier se parcourent depuis un navigateur. Maquette indépendante : prix, plans et disponibilités sont fictifs, ce n'est pas le site officiel du promoteur."
  },
  {
    id: "boutique",
    video: "boutique",
    title: "Front de Mer",
    category: "web design",
    summary: "Une boutique de vêtements où chaque pièce change de couleur en direct.",
    url: "portfolio-standard.html?projet=boutique",
    image: "assets/projets/boutique-1.webp",
    more: ["assets/projets/boutique-2.webp"],
    external: { label: "Ouvrir la boutique", href: "boutique/index.html" },
    role: "Design et développement",
    tools: "HTML, CSS, JavaScript, SVG",
    context: "Une boutique de mode doit montrer vite la bonne pièce, dans la bonne couleur, et amener à la commande sans détour.",
    approach: "Les vêtements sont dessinés en SVG plutôt que photographiés : un seul dessin suffit pour toutes les couleurs. Filtres, recherche et tri répondent sans recharger la page.",
    result: "Un parcours complet, du catalogue au panier, avec livraison offerte calculée en direct et paiement à la livraison. Marque et commandes sont fictives."
  },
  {
    id: "coran",
    repo: "manabir-al-iman",
    video: "coran",
    title: "Manabir Al-Iman",
    category: "web",
    summary: "Le Coran en arabe et en français, avec chaque mot éclairé pendant la récitation.",
    url: "portfolio-standard.html?projet=coran",
    image: "assets/projets/coran-1.webp",
    more: ["assets/projets/coran-2.webp"],
    external: { label: "Ouvrir le site", href: "https://ademhadj32.github.io/manabir-al-iman/" },
    role: "Conception et développement",
    tools: "HTML, CSS, JavaScript",
    context: "Réunir au même endroit la lecture, l'écoute et les horaires de prière, en arabe comme en français.",
    approach: "Le surlignage suit la voix du récitateur mot à mot. Le mushaf se feuillette comme un livre, et l'accueil montre la course du soleil jusqu'à la prochaine prière.",
    result: "Un site bilingue sans serveur : mushaf, adhkar, hadiths, histoires des prophètes, Hajj et Omra, et les horaires des 69 wilayas."
  },
  {
    id: "safi",
    listed: false,
    title: "Safi",
    category: "design",
    summary: "Logo et étiquettes d'une gamme de yaourts et de lait d'amande.",
    url: "portfolio-standard.html?projet=safi",
    image: "assets/projets/safi.webp",
    role: "Logo et packaging",
    tools: "Canva",
    context: "Une gamme a besoin d'un air de famille : on doit reconnaître la marque, puis le parfum, en un regard dans le rayon.",
    approach: "Une cigogne porte son baluchon sur le i du logo. Les montagnes et le lettrage restent les mêmes, la couleur et le fruit changent avec chaque parfum.",
    result: "Des étiquettes nature, myrtille, fraise et mangue, et une bouteille de lait d'amande."
  },
  {
    id: "fruits-kingdom",
    listed: false,
    title: "Fruit's Kingdom",
    category: "design video",
    summary: "Logo, menus, posts et vidéos d'un coffee shop.",
    url: "portfolio-standard.html?projet=fruits-kingdom",
    image: "assets/projets/fruits-kingdom.webp",
    external: { label: "Voir @fruits_kingdom31 sur Instagram", href: "https://www.instagram.com/fruits_kingdom31/" },
    role: "Design et montage vidéo",
    tools: "Canva, Premiere Pro",
    context: "Le coffee shop avait besoin d'une image qui donne envie, de la carte posée sur la table au fil Instagram.",
    approach: "Une couronne posée sur un cercle de fruits. Ces fruits reviennent partout : en bas des posts, sur la carte de visite et dans les menus.",
    result: "Un ensemble cohérent : logo, carte de visite, menus, annonces d'ouverture et posts de fêtes."
  },
  {
    id: "identite",
    listed: false,
    title: "Cartes, affiches et menus",
    category: "design",
    summary: "Pizzeria Edwak, Inkwave, Trilogy's : une sélection à feuilleter.",
    url: "project-design.html",
    image: "assets/projets/identite.webp",
    role: "Design graphique",
    tools: "Canva",
    context: "Une marque se reconnaît d'abord sur les petits objets : une carte, un menu, une affiche.",
    approach: "Une idée par support, et le produit toujours au premier plan.",
    result: "Des fichiers pour l'impression et pour l'écran."
  },
  {
    id: "sahla",
    title: "Application Sahla",
    category: "web",
    summary: "Une marketplace mobile pour acheter et vendre près de chez soi, dans les 58 wilayas.",
    url: "portfolio-standard.html?projet=sahla",
    role: "Concept produit et identité visuelle",
    tools: "Conception mobile, charte graphique, présentation produit",
    context: "Les boutiques et artisans d'Algérie sont peu visibles en ligne. Publier un produit prend du temps, et les frais de livraison sont souvent mal calculés.",
    approach: "Le client découvre les produits en courtes vidéos, ou sur une carte des vendeurs proches. Le vendeur publie en trois clics : une photo, un prix, c'est en ligne. Le panier calcule les frais selon la wilaya.",
    result: "Un projet d'application complet sur le papier : feed, carte GPS, suivi de commande en direct, messagerie et charte violette. Les écrans montrés ici sont une illustration."
  },
  {
    id: "dashboard",
    video: "dashboard",
    title: "Dashboard e-commerce",
    category: "web",
    summary: "Ventes, commandes et stock réunis sur un seul écran.",
    url: "project-web.html",
    role: "Conception et développement",
    tools: "HTML, CSS, JavaScript, Node",
    context: "Une boutique en ligne a besoin de savoir, en ouvrant une seule page, si la journée est bonne et quoi réapprovisionner.",
    approach: "L'écran part de la question du gérant : combien, quoi, et qu'est-ce qui bloque. Les chiffres du jour sont en haut, la courbe au centre, les ruptures de stock juste à côté.",
    result: "Une interface lisible sur ordinateur comme sur téléphone, avec un changement de période instantané."
  },
  {
    id: "motion",
    title: "Publicité motion design",
    category: "video",
    summary: "Un spot court, animé image par image pour les réseaux.",
    url: "portfolio-standard.html?projet=motion",
    role: "Animation et montage",
    tools: "After Effects, Premiere Pro",
    context: "Sur les réseaux, une publicité a deux secondes pour retenir l'attention, souvent sans le son.",
    approach: "Le message passe par le mouvement. Des formes simples, un rythme net, et le produit visible dès la première seconde.",
    result: "Un format vertical et un format carré, prêts à être diffusés."
  },
  {
    id: "portfolio",
    video: "portfolio",
    title: "Création de portfolio",
    category: "web design",
    summary: "Ce site, codé à la main sans framework.",
    url: "portfolio-standard.html?projet=portfolio",
    role: "Design et développement",
    tools: "HTML, CSS, JavaScript, GSAP",
    context: "Présenter quatre métiers sur un seul site sans que le visiteur se perde.",
    approach: "Un buste calculé en temps réel et dessiné avec des caractères réunit le code, le design et l'image en un seul visuel.",
    result: "Un site rapide, accessible au clavier, en mode sombre et clair. Et un terminal caché."
  }
];
