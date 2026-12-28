/* Emails et espace admin du portfolio : codes OTP, commandes, messages, comptes et visites.
   À coller dans https://script.google.com avec le compte qui reçoit les commandes,
   puis Déployer > Nouveau déploiement > Application Web
     Exécuter en tant que : Moi          Qui a accès : Tout le monde
   L'adresse obtenue (elle finit par /exec) va dans config.js, champ mail.endpoint.
   Après une modification : Déployer > Gérer les déploiements > Modifier > Nouvelle version (l'adresse ne change pas).
   Les données restent dans les propriétés de ce script, lisibles seulement par toi et par admin.html après connexion.
   Aucune clé ici : le script utilise ton Gmail, limité par Google à 100 destinataires par jour. */

var OWNER = "ademhadj40@gmail.com";
var DAILY = { otp: 45, order: 20, contact: 25, admin: 10 }; // plafonds par jour, sous la limite de Google
var KEEP = { o: 200, u: 600, c: 100, v: 90 }; // commandes, comptes, messages, jours de visites gardés
var PAGES = ["accueil", "cv", "design", "web", "projet", "boutique"];
var SOURCES = ["direct", "instagram", "facebook", "whatsapp", "linkedin", "github", "google", "autre"];
var STATUS = ["nouvelle", "devis", "acceptee", "terminee", "refusee"];

function doPost(e) {
  var out;
  try {
    var d = JSON.parse(e.postData.contents);
    var action = Object.prototype.hasOwnProperty.call(ACTIONS, d.action) ? ACTIONS[d.action] : null;
    out = action ? action(d) : { ok: false, error: "action" };
  } catch (err) {
    console.error(err);
    out = { ok: false, error: "serveur" };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput("Service d'emails du portfolio : en marche.");
}

var ACTIONS = {
  /* Crée un code, garde seulement son empreinte pendant 10 minutes, l'envoie par email */
  otp: function (d) {
    var email = cleanEmail(d.email), name = line(d.name, 80);
    if (!email || !name) return { ok: false, error: "champs" };
    return locked(function () {
      var cache = CacheService.getScriptCache(), key = sha(email);
      if (cache.get("wait" + key)) return { ok: false, error: "attente" };
      var asked = Number(cache.get("asked" + key) || 0);
      if (asked >= 5) return { ok: false, error: "limite" };
      if (!allow("otp")) return { ok: false, error: "limite" };
      var code = makeCode();
      MailApp.sendEmail({
        to: email, name: "Adem Hadj", subject: "Votre code : " + code,
        body: "Marhaba " + name + ",\n\nVotre code est " + code + ". Il expire dans 10 minutes.\n\nSi vous n'avez rien demandé, ignorez cet email.\n\nAdem Hadj"
      });
      cache.put("otp" + key, JSON.stringify({ hash: sign(email + code), tries: 0, end: Date.now() + 600000, name: name }), 600);
      cache.put("wait" + key, "1", 40);
      cache.put("asked" + key, String(asked + 1), 3600);
      return { ok: true };
    });
  },

  /* Cinq essais au plus. Si le code est bon, renvoie une preuve que l'email est vérifié */
  check: function (d) {
    var email = cleanEmail(d.email), code = String(d.code || "");
    if (!email || !/^\d{6}$/.test(code)) return { ok: false, error: "code" };
    return locked(function () {
      var cache = CacheService.getScriptCache(), key = "otp" + sha(email);
      var saved = JSON.parse(cache.get(key) || "null");
      if (!saved || Date.now() > saved.end) return { ok: false, error: "expire" };
      if (saved.tries >= 5) return { ok: false, error: "essais" };
      if (saved.hash !== sign(email + code)) {
        saved.tries++;
        cache.put(key, JSON.stringify(saved), Math.max(1, Math.ceil((saved.end - Date.now()) / 1000)));
        return { ok: false, error: "code" };
      }
      cache.remove(key);
      cache.remove("wait" + sha(email));
      record(function () { saveUser(email, saved.name); });
      return { ok: true, token: sign("compte:" + email) };
    });
  },

  /* Commande : email à Adem, puis confirmation au client si son email est vérifié */
  order: function (d) {
    var email = cleanEmail(d.email), name = line(d.name, 80), subject = line(d.subject, 120), text = block(d.message, 5000);
    if (!email || !name || !subject || !text) return { ok: false, error: "champs" };
    return locked(function () {
      if (!allow("order")) return { ok: false, error: "limite" };
      var verified = d.token === sign("compte:" + email);
      MailApp.sendEmail({
        to: OWNER, replyTo: email, name: "Portfolio, commande", subject: subject,
        body: "Client : " + name + " (" + email + ")\nEmail vérifié : " + (verified ? "oui" : "non") + "\n\n" + text + "\n\nRépondez à cet email pour écrire au client."
      });
      record(function () {
        put("o", { r: line(d.ref, 12), k: line(d.kind, 12), t: line(d.title, 60) || subject, e: email, n: name, v: verified, m: text.slice(0, 2000), s: "nouvelle", p: 0, x: "" });
      });
      var copy = false;
      if (verified) {
        try {
          MailApp.sendEmail({ to: email, name: "Adem Hadj", replyTo: OWNER, subject: subject,
            body: "Marhaba " + name + ",\n\nVotre commande est bien reçue.\n\n" + text + "\n\nJe reviens vers vous rapidement.\nAdem Hadj" });
          copy = true;
        } catch (err) { console.error(err); }
      }
      return { ok: true, copy: copy };
    });
  },

  /* Formulaire de contact : seulement vers Adem */
  contact: function (d) {
    var email = cleanEmail(d.email), subject = line(d.subject, 160), text = block(d.message, 5000);
    if (!email || !subject || !text) return { ok: false, error: "champs" };
    return locked(function () {
      if (!allow("contact")) return { ok: false, error: "limite" };
      MailApp.sendEmail({ to: OWNER, replyTo: email, name: "Portfolio, contact", subject: subject, body: text });
      record(function () { put("c", { e: email, t: subject, m: text.slice(0, 1500) }); });
      return { ok: true };
    });
  },

  /* Compte une visite : page, provenance, téléphone ou ordinateur. Ni adresse IP ni cookie.
     Pour un client connecté, note aussi la date de sa dernière visite. */
  visit: function (d) {
    var cache = CacheService.getScriptCache(), n = Number(cache.get("visits") || 0);
    if (n >= 1500) return { ok: false, error: "limite" };
    if (PAGES.indexOf(d.page) < 0) return { ok: false, error: "champs" };
    return locked(function () {
      cache.put("visits", String(n + 1), 21600);
      var p = PropertiesService.getScriptProperties(), key = "v:" + today(), known = p.getProperty(key);
      var v = JSON.parse(known || '{"n":0,"u":0,"m":0,"p":{},"s":{}}');
      v.n++;
      v.p[d.page] = (v.p[d.page] || 0) + 1;
      if (d.first === true) {
        var from = SOURCES.indexOf(d.from) < 0 ? "autre" : d.from;
        v.u++;
        v.s[from] = (v.s[from] || 0) + 1;
        if (d.mobile === true) v.m++;
      }
      p.setProperty(key, JSON.stringify(v));
      if (!known) trim("v");
      var email = cleanEmail(d.email);
      if (email && d.token === sign("compte:" + email)) saveUser(email, "", true);
      return { ok: true };
    });
  },

  /* Espace admin, étape 1 : mot de passe, puis code envoyé à OWNER seulement.
     Le tout premier mot de passe est adopté à l'étape 2, une fois le code du Gmail validé. */
  adminStart: function (d) {
    var pass = String(d.pass || "");
    if (!/^[0-9a-f]{64}$/.test(pass)) return { ok: false, error: "champs" };
    return locked(function () {
      var cache = CacheService.getScriptCache(), saved = PropertiesService.getScriptProperties().getProperty("adminPass");
      var bad = Number(cache.get("adminBad") || 0);
      if (bad >= 8) return { ok: false, error: "bloque" };
      if (saved && saved !== sign("admin:" + pass)) {
        cache.put("adminBad", String(bad + 1), 900);
        return { ok: false, error: "motdepasse" };
      }
      if (cache.get("adminWait")) return { ok: false, error: "attente" };
      if (!allow("admin")) return { ok: false, error: "limite" };
      var code = makeCode();
      MailApp.sendEmail({ to: OWNER, name: "Portfolio, admin", subject: "Code admin : " + code,
        body: "Code de connexion à ton espace admin : " + code + "\nIl expire dans 10 minutes.\n\nSi ce n'est pas toi, ne donne ce code à personne." });
      cache.put("adminOtp", JSON.stringify({ hash: sign("admin:" + pass + code), tries: 0 }), 600);
      cache.put("adminWait", "1", 40);
      return { ok: true, first: !saved };
    });
  },

  /* Étape 2 : le code n'est valable qu'avec le mot de passe tapé à l'étape 1. Session de 6 heures */
  adminCheck: function (d) {
    var pass = String(d.pass || ""), code = String(d.code || "");
    if (!/^[0-9a-f]{64}$/.test(pass) || !/^\d{6}$/.test(code)) return { ok: false, error: "code" };
    return locked(function () {
      var cache = CacheService.getScriptCache(), otp = JSON.parse(cache.get("adminOtp") || "null");
      if (!otp) return { ok: false, error: "expire" };
      if (otp.hash !== sign("admin:" + pass + code)) {
        otp.tries++;
        if (otp.tries >= 5) cache.remove("adminOtp"); else cache.put("adminOtp", JSON.stringify(otp), 600);
        return { ok: false, error: otp.tries >= 5 ? "expire" : "code" };
      }
      cache.remove("adminOtp");
      cache.remove("adminWait");
      var p = PropertiesService.getScriptProperties();
      if (!p.getProperty("adminPass")) p.setProperty("adminPass", sign("admin:" + pass));
      var session = sha(Utilities.getUuid() + Utilities.getUuid());
      cache.put("adm" + sha(session), "1", 21600);
      return { ok: true, session: session };
    });
  },

  adminData: function (d) {
    if (!isAdmin(d)) return { ok: false, error: "session" };
    var all = PropertiesService.getScriptProperties().getProperties(), out = { ok: true, day: today(), o: [], u: [], c: [], v: [] };
    Object.keys(all).sort().reverse().forEach(function (key) {
      var kind = key.slice(0, 2);
      if (!/^[oucv]:$/.test(kind)) return;
      var item = JSON.parse(all[key]);
      item.id = key;
      out[kind.charAt(0)].push(item);
    });
    return out;
  },

  /* État, prix et note d'une commande */
  adminOrder: function (d) {
    if (!isAdmin(d)) return { ok: false, error: "session" };
    var id = String(d.id || ""), price = Math.round(Number(d.price) || 0);
    if (!/^o:/.test(id) || STATUS.indexOf(d.status) < 0 || price < 0 || price > 1e8) return { ok: false, error: "champs" };
    return locked(function () {
      var p = PropertiesService.getScriptProperties(), saved = p.getProperty(id);
      if (!saved) return { ok: false, error: "absent" };
      var item = JSON.parse(saved);
      item.s = d.status;
      item.p = price;
      item.x = block(d.note, 500);
      p.setProperty(id, JSON.stringify(item));
      return { ok: true };
    });
  },

  adminDelete: function (d) {
    if (!isAdmin(d)) return { ok: false, error: "session" };
    var id = String(d.id || "");
    if (!/^[ouc]:/.test(id)) return { ok: false, error: "champs" };
    PropertiesService.getScriptProperties().deleteProperty(id);
    return { ok: true };
  },

  adminOut: function (d) {
    if (isAdmin(d)) CacheService.getScriptCache().remove("adm" + sha(d.session));
    return { ok: true };
  }
};

/* Mot de passe admin perdu : lance cette fonction dans l'éditeur, puis choisis-en un nouveau sur admin.html */
function oublierMotDePasse() {
  PropertiesService.getScriptProperties().deleteProperty("adminPass");
}

function isAdmin(d) {
  return /^[0-9a-f]{64}$/.test(String(d.session || "")) && CacheService.getScriptCache().get("adm" + sha(d.session)) === "1";
}
function today() { return Utilities.formatDate(new Date(), "Africa/Algiers", "yyyy-MM-dd"); }
/* Une panne d'enregistrement ne doit jamais bloquer un email */
function record(work) { try { work(); } catch (err) { console.error(err); } }
function put(kind, item) {
  item.d = Date.now();
  PropertiesService.getScriptProperties().setProperty(kind + ":" + item.d + "-" + sha(Utilities.getUuid()).slice(0, 6), JSON.stringify(item));
  trim(kind);
}
function saveUser(email, name, visit) {
  var p = PropertiesService.getScriptProperties(), key = "u:" + sha(email).slice(0, 20), saved = p.getProperty(key);
  var u = JSON.parse(saved || "null") || { e: email, n: name, c: Date.now(), k: 0 };
  if (name) u.n = name;
  if (visit) u.k++;
  u.l = Date.now();
  p.setProperty(key, JSON.stringify(u));
  if (!saved) trim("u");
}
/* Google limite la place à 500 Ko : on retire les plus anciens au-delà de KEEP */
function trim(kind) {
  var p = PropertiesService.getScriptProperties(), all = p.getProperties();
  var keys = Object.keys(all).filter(function (k) { return k.indexOf(kind + ":") === 0; });
  if (keys.length <= KEEP[kind]) return;
  if (kind === "u") keys.sort(function (a, b) { return JSON.parse(all[a]).l - JSON.parse(all[b]).l; }); else keys.sort();
  keys.slice(0, keys.length - KEEP[kind]).forEach(function (k) { p.deleteProperty(k); });
}

/* Lance cette fonction une fois dans l'éditeur : Google demande l'autorisation, puis tu reçois un email de test */
function tester() {
  MailApp.sendEmail(OWNER, "Test du portfolio", "Tout marche : les commandes arriveront ici.");
}

function cleanEmail(v) {
  v = String(v || "").trim().toLowerCase();
  return v.length <= 120 && /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v) ? v : "";
}
function line(v, max) { return String(v || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max); }
function block(v, max) { return String(v || "").trim().slice(0, max); }
function hex(bytes) { return bytes.map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join(""); }
function sha(s) { return hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)); }
function sign(s) { return hex(Utilities.computeHmacSha256Signature(s, secret())); }
function secret() {
  var p = PropertiesService.getScriptProperties(), s = p.getProperty("secret");
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty("secret", s); }
  return s;
}
function makeCode() {
  return ("00000" + (parseInt(sha(Utilities.getUuid() + Utilities.getUuid()).slice(0, 12), 16) % 1000000)).slice(-6);
}
function allow(kind) {
  var p = PropertiesService.getScriptProperties();
  var day = Utilities.formatDate(new Date(), "Africa/Algiers", "yyyy-MM-dd");
  var saved = JSON.parse(p.getProperty("quota") || "{}");
  if (saved.day !== day) saved = { day: day };
  if ((saved[kind] || 0) >= DAILY[kind]) return false;
  saved[kind] = (saved[kind] || 0) + 1;
  p.setProperty("quota", JSON.stringify(saved));
  return true;
}
function locked(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return work(); } finally { lock.releaseLock(); }
}
