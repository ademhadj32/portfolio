# Portfolio Adem Hadj

Site statique : HTML, CSS, JavaScript, sans étape de build.

## Lancer le site

```powershell
python -m http.server 5510
```

Puis ouvrir http://localhost:5510. Pour le mettre en ligne : GitHub Pages, Netlify ou Cloudflare Pages (en https, nécessaire pour les comptes).

## À personnaliser dans `config.js`

| Quoi | Où |
|---|---|
| Chiffres de l'accueil : calculés tout seuls depuis `activite.js` | rien à modifier |
| URL exacte de ton profil LinkedIn | `links.linkedin` |
| Ta photo (sinon, buste 3D) | `owner.portrait` |
| Textes et images des projets | `PROJECTS` |

Les créations sont dans le tableau `GALLERY` de `script.js` (packaging, logos, cartes, posts Fruit's Kingdom, posts vêtements, menus), et leurs images dans `assets/design/`. Pour en ajouter une : déposez l'image, puis copiez une ligne `pic("fichier", largeur, hauteur, "description")`.

## Emails : codes OTP, commandes, contact

Le script `outils/emails.gs` tourne dans ton compte Google et envoie depuis ton Gmail (100 destinataires par jour au maximum).

1. Connecté à ademhadj40@gmail.com, ouvre https://script.google.com et crée un projet.
2. Remplace tout le contenu par celui de `outils/emails.gs`, puis enregistre.
3. Choisis la fonction `tester`, clique sur Exécuter et accepte l'autorisation. Tu reçois un email de test.
4. Déployer, Nouveau déploiement, Application Web. Exécuter en tant que : Moi. Qui a accès : Tout le monde.
5. Copie l'adresse qui finit par `/exec` dans `mail.endpoint` de `config.js`, puis publie le site.

Après une modification du script : Déployer, Gérer les déploiements, Modifier, Nouvelle version. L'adresse ne change pas.

Un code est demandé à l'inscription et à chaque connexion. Il est créé et vérifié par ce script, avec 5 essais et 10 minutes. Si `mail.endpoint` est vide, aucun code ne part et le site propose WhatsApp à la place.

## Clé IA du chatbot

Une clé placée dans le site serait volée. Elle va donc dans un petit proxy :

1. Sur Cloudflare, crée un Worker et colle `worker/chat-proxy.js`.
2. Dans Settings > Variables, ajoute `ANTHROPIC_API_KEY` (type Secret, clé créée sur https://platform.claude.com) et `ALLOWED_ORIGIN` (l'adresse exacte de ton site, sans `/` final).
3. Mets l'URL du Worker dans `ai.endpoint` de `config.js`.
4. Fixe une limite de dépenses côté Anthropic et une règle de rate limiting côté Cloudflare.

`MODEL` est optionnel. Par défaut `claude-opus-5-6` ; `claude-haiku-5-5` coûte beaucoup moins cher. Sans proxy ou hors ligne, le chatbot utilise les réponses de `assistant.js` : il comprend le français et la darija, mais seulement sur les sujets prévus. Avec le proxy, il répond à toutes les questions.

`ALLOWED_ORIGIN` accepte plusieurs adresses séparées par une virgule, par exemple ton site et `http://localhost:5510` pour tester.

## Espace admin

Page `admin/` (non reliée au site, non indexée). Elle montre les commandes, les visites, les clients et les messages, et propose un prix.
Elle ne contient aucun secret : le script Google vérifie le mot de passe, puis un code envoyé sur ton Gmail, avant d'envoyer la moindre donnée.

- **Première connexion** : le mot de passe que tu écris devient le tien une fois le code validé.
- **Mot de passe oublié** : dans l'éditeur Google, lance la fonction `oublierMotDePasse`, puis recommence une première connexion.
- **Données** : gardées dans les propriétés du script (200 commandes, 600 clients, 100 messages, 90 jours de visites). Les visites sont comptées sans adresse IP ni cookie.
- **Prix** : `admin/prix.js` calcule avec des heures estimées et ton tarif horaire. Corrige le tableau `HEURES` avec ton expérience.

## Limite importante : les comptes

Le code reçu par email est vérifié par le script Google. Le mot de passe du client, lui, reste sur son appareil, sous forme d'empreinte (PBKDF2 salé) : un compte créé sur un téléphone n'existe pas sur un ordinateur. Pour des comptes partagés entre appareils, il faut un vrai serveur (Supabase ou Firebase, par exemple).

## Boutique de démonstration

`boutique/` est un site autonome (Front de Mer). Produits, prix et couleurs : tableaux `PRODUCTS` et `COLORS` de `boutique/app.js`.

## Fonctions cachées

Taper `hack` ou `adem` au clavier ouvre le terminal : `help`, `whoami`, `matrix`, `clear`, `exit`.

## CV

La page est `cv.html`, la photo `assets/adem.webp`. Le PDF `assets/cv-adem-hadj.pdf` est fabriqué à partir de `outils/cv-pdf.html` : ouvre ce fichier dans Chrome, puis Imprimer, Enregistrer au format PDF, sans en-têtes. Sur la page, le clic droit et l'impression sont bloqués, mais un visiteur peut enregistrer le PDF.

## Carrés d'activité

Les carrés viennent de tes vrais commits publics. Pour les mettre à jour : `node outils/activite.mjs`, qui réécrit `activite.js`. Pour les afficher sur la page d'un projet, ajoute `repo: "nom-du-depot"` à ce projet dans `config.js`.
