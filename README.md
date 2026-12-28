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

## EmailJS (OTP, bienvenue, commandes, contact)

1. Crée un compte sur https://www.emailjs.com et ajoute un service email (Gmail). Note le **Service ID**.
2. Crée deux modèles. Dans les deux, mets `{{to_email}}` dans le champ **To Email**.
   - **OTP** : sujet `Votre code Adem.`, contenu `Marhaba {{to_name}}, votre code est {{otp_code}}. Il expire dans 10 minutes.`
   - **Message** : sujet `{{subject}}`, contenu `{{message}}`, champ **Reply To** `{{reply_to}}`. Il sert à la bienvenue, aux commandes et au contact.
3. Dans Account, copie la **Public Key**. Ne copie jamais la Private Key.
4. Remplis les quatre champs `emailjs` de `config.js`.
5. Si ton offre le permet, limite les domaines autorisés dans les réglages de sécurité EmailJS : la clé publique est visible dans le site.

Tant que ces champs sont vides, le site est en **mode démo** : le code OTP s'affiche à l'écran, et les formulaires proposent un email prérempli.

## Clé IA du chatbot

Une clé placée dans le site serait volée. Elle va donc dans un petit proxy :

1. Sur Cloudflare, crée un Worker et colle `worker/chat-proxy.js`.
2. Dans Settings > Variables, ajoute `ANTHROPIC_API_KEY` (type Secret, clé créée sur https://platform.claude.com) et `ALLOWED_ORIGIN` (l'adresse exacte de ton site, sans `/` final).
3. Mets l'URL du Worker dans `ai.endpoint` de `config.js`.
4. Fixe une limite de dépenses côté Anthropic et une règle de rate limiting côté Cloudflare.

`MODEL` est optionnel. Par défaut `claude-opus-5-6` ; `claude-haiku-5-5` coûte beaucoup moins cher. Sans proxy ou hors ligne, le chatbot utilise les réponses de `assistant.js` : il comprend le français et la darija, mais seulement sur les sujets prévus. Avec le proxy, il répond à toutes les questions.

`ALLOWED_ORIGIN` accepte plusieurs adresses séparées par une virgule, par exemple ton site et `http://localhost:5510` pour tester.

## Limite importante : les comptes

Les comptes sont une démonstration côté navigateur. Le mot de passe est haché (PBKDF2 salé) et jamais stocké en clair, mais tout reste sur l'appareil du visiteur : un compte créé sur un téléphone n'existe pas sur un ordinateur, et une personne technique peut contourner l'écran de connexion. Pour de vrais comptes clients, il faut un serveur (Supabase ou Firebase, par exemple).

## Boutique de démonstration

`boutique/` est un site autonome (Front de Mer). Produits, prix et couleurs : tableaux `PRODUCTS` et `COLORS` de `boutique/app.js`.

## Fonctions cachées

Taper `hack` ou `adem` au clavier ouvre le terminal : `help`, `whoami`, `matrix`, `clear`, `exit`.

## CV

La page est `cv.html`, la photo `assets/adem.webp`. Le PDF `assets/cv-adem-hadj.pdf` est fabriqué à partir de `outils/cv-pdf.html` : ouvre ce fichier dans Chrome, puis Imprimer, Enregistrer au format PDF, sans en-têtes. Sur la page, le clic droit et l'impression sont bloqués, mais un visiteur peut enregistrer le PDF.

## Carrés d'activité

Les carrés viennent de tes vrais commits publics. Pour les mettre à jour : `node outils/activite.mjs`, qui réécrit `activite.js`. Pour les afficher sur la page d'un projet, ajoute `repo: "nom-du-depot"` à ce projet dans `config.js`.
