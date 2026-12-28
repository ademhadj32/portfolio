/* Réponses intégrées du chatbot, sans serveur : français, darija en lettres latines, darija en arabe.
   Elles servent quand ai.endpoint est vide dans config.js, ou quand l'IA ne répond pas.
   k : mots reconnus. Une étoile à la fin accepte toutes les suites (« secur* » reconnaît « sécurité »).
   Chaque réponse existe en trois versions : [français, darija latine, darija arabe].
   Une réponse peut finir par des repères comme [[logos]] ou [[commander:design]] :
   script.js (section 13) les remplace par des photos du site ou par un bouton. */
window.createAssistant = ({ owner, phone, link }) => {
  const contact = `${owner.email}\n${phone}`;

  /* 1. Comprendre ---------------------------------------------------------------------- */
  /* 3, 7, 9, 5 deviennent des lettres ; accents, lettres doublées et voyelles arabes disparaissent */
  const normWord = (w) => {
    if (/[a-z]/.test(w) && !/^[lm][1-3]$/.test(w)) w = w.replace(/3/g, "a").replace(/7/g, "h").replace(/9/g, "q").replace(/5/g, "kh").replace(/8/g, "h");
    return w.replace(/([a-z\u0600-\u06ff])\1+/g, "$1");
  };
  const clean = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ڨ/g, "ق").replace(/['’`]/g, " ")
    .replace(/[^a-z0-9\u0600-\u06ff*]+/g, " ").trim();
  const words = (s) => clean(s).split(" ").filter(Boolean).map(normWord);
  /* Une faute de frappe est pardonnée sur les mots d'au moins six lettres */
  const near = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    let j = 0;
    while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
    return x.length + y.length <= 1 || (x.length === 1 && y.length === 1) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]);
  };
  const compile = (list) => list.split(",").map((k) => {
    const parts = words(k);
    return parts.map((p) => (p.endsWith("*") ? { stem: normWord(p.slice(0, -1)) } : { word: p }));
  });
  const hit = (token, k) => {
    /* « والسيت », « للموقع » : le mot est aussi essayé sans ses petits préfixes */
    const forms = /[\u0600-\u06ff]/.test(token) ? [token, token.replace(/^[وفبل]?(ال|ل)/, ""), token.replace(/^[وفبل]/, "")] : [token];
    return forms.some((t) => t && (k.stem ? t.startsWith(k.stem) || (k.stem.length >= 6 && t.length >= 6 && t[0] === k.stem[0] && near(t.slice(0, k.stem.length), k.stem)) : t === k.word || (k.word.length >= 6 && t.length >= 6 && t[0] === k.word[0] && near(t, k.word))));
  };
  /* Score : une expression de plusieurs mots compte plus qu'un mot seul */
  const score = (tokens, keys) => keys.reduce((sum, parts) => {
    for (let i = 0; i + parts.length <= tokens.length; i++) if (parts.every((p, j) => hit(tokens[i + j], p))) return sum + parts.length * parts.length;
    return sum;
  }, 0);
  const best = (tokens, list) => list.map((x) => { const n = score(tokens, x.keys); return [n && x.project ? n + 2 : n, x]; }).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0])[0] ?? [0, null];

  const DZ = compile("wach,wech,wesh,wsh,rak,raki,rani,chhal,ch7al,chehal,kifach,kifech,kifah,kayen,kayn,ndir,ydir,dir,tdir,dirli,nhab,n7eb,nheb,ngoul,goli,goulli,qoli,bghit,t9der,tqder,yqder,nqder,3lach,3lah,win,win rah,winta,wqtach,wa9tach,kho,khoya,khouya,sahbi,labas,bezaf,bzaf,mli7,mlih,hada,hadi,hna,nta,nti,ntouma,chkoun,chkon,saha,sa7a,sahit,ta3,ta3i,ta3ek,taa,drahem,swam,soma,sawma,yla,ila,machi,makach,makch,kima,ghodwa,dork,dorka,douk,barak,inchallah,hamdoulah,salam,aslama,kech,haja,3andi,3andek,3andkom,andkom,nkhales,tekhdem,khdma,khedma,t3awni,3awni,awni,nakhdem,nchouf,choufli,bark,normal kho,fhemt,tefhem,tahder,darja,darija,dziri,beslama,bslama,slm");
  const languageOf = (q, tokens) => (/[\u0600-\u06ff]/.test(q) ? 2 : score(tokens, DZ) > 0 ? 1 : 0);

  /* 2. Sujets : ce qu'Adem fait ------------------------------------------------------------- */
  const TOPICS = [
    { id: "etudes", name: ["les services éducatifs", "l9raya (TP, PFE, mémoire…)", "القراية"],
      k: "etudiant*,etude*,tp,tps,td,pfe,expose*,universit*,memoire*,educati*,rapport*,resum*,cours,mini projet*,miniprojet*,projet de fin,presentation*,soutenance*,devoir*,exam*,licence,master,l1,l2,l3,m1,m2,l9raya,9raya,qraya,naqra,nqra,ne9ra,fac,jami3a,jam3a,bahth,ba7th,memoir,طالب*,قرايه,نقرا,جامعه,مذكره*,بحث*,تقرير*,تخرج,دروس,ملخص*,مشروع التخرج",
      say: ["Adem accompagne les étudiants, dans toutes les filières, de la L1 au doctorat, partout en Algérie : TP, résumés, cours, mini-projets, PFE, présentations et rapports.", "Adem y3awen les étudiants, f ga3 les filières, men L1 l doctorat, f ga3 l'Algérie : TP, résumés, cours, mini-projets, PFE, présentations w rapports.", "آدم يعاون الطلبة، في كل التخصصات، من L1 حتى الدكتوراه، في كل الجزائر: TP، ملخصات، دروس، مشاريع صغار، PFE، عروض وتقارير."] },
    { id: "portfolio", name: ["un portfolio", "portfolio", "البورتفوليو"], k: "portfolio*,portefolio*,portfoli*,cv en ligne,بورتفوليو,بورتفليو",
      say: ["Adem crée des portfolios en style minimaliste, cyberpunk ou professionnel.", "Adem ydir portfolios b style minimaliste, cyberpunk wela professionnel.", "آدم يصنع بورتفوليو بستيل بسيط، ولا سايبربانك، ولا بروفيسيونال."] },
    { id: "app", name: ["une application", "l'application", "التطبيق"], k: "appli*,app,mobile,android,ios,iphone,flutter,logiciel*,programme,api,base de donnee*,tatbi9,tatbiq,تطبيق*,ابليكاسيون,برنامج*,لوجيسيال",
      say: ["Adem développe des applications mobiles et web, des logiciels de bureau, des API et des bases de données (Flutter, React, Vue, Python, Node).", "Adem ydir applications mobile w web, logiciels, API w bases de données (Flutter, React, Vue, Python, Node).", "آدم يصنع تطبيقات للتيليفون وللويب، برامج للكمبيوتر، API وقواعد بيانات (Flutter, React, Vue, Python, Node)."] },
    { id: "design", name: ["un logo ou un design", "logo wela design", "اللوغو والديزاين"], k: "logo*,design*,figma,carte*,menu*,marque,identite,photoshop,illustrator,affiche*,flyer*,packaging,etiquette*,poste insta*,post insta*,posts,ui,ux,maquette*,lougou,logou,taswira,لوغو*,لوقو*,شعار,ديزاين,تصميم,كارت*,بطاقه,بطاقات,منيو,قائمه,افيش*",
      say: ["Adem dessine des logos, des cartes de visite, des posts Instagram, des menus, des étiquettes et des interfaces. Des exemples sont sur la page « Design et logos ».", "Adem ydir logos, cartes de visite, posts Instagram, menus, étiquettes w interfaces. Kayen exemples f la page « Design et logos ».", "آدم يصمم لوغوهات، كارت فيزيت، بوستات إنستغرام، منيوهات، إيتيكات وواجهات. كاين أمثلة في صفحة « Design et logos »."] },
    { id: "video", name: ["une vidéo", "vidéo", "الفيديو"], k: "video*,montage*,montag,motion,premiere pro,after effects,etalonnage,reel*,tiktok*,vidio,فيديو*,مونتاج",
      say: ["Côté vidéo, Adem fait le montage avec Premiere Pro, le motion design avec After Effects et l'étalonnage : reels, publicités, films de présentation.", "F vidéo, Adem ydir montage b Premiere Pro, motion design b After Effects w étalonnage : reels, publicités, présentations.", "في الفيديو، آدم يدير المونتاج بـ Premiere Pro، الموشن ديزاين بـ After Effects وتصحيح الألوان: ريلز، إشهار، فيديوهات تقديم."] },
    { id: "cyber", name: ["la sécurité d'un site", "la sécurité", "الحماية"], k: "cyber*,secur*,tsecur*,ysecur*,nsecur*,faille*,audit*,pirat*,hack*,vulnerab*,himaya,yhacki,تهكير,هكر*,اختراق,حمايه,سيبراني,امن سيبراني,سيكيريتي",
      say: ["Adem est étudiant ingénieur en cybersécurité. Il audite et sécurise les sites, avec l'accord de leur propriétaire. Petit indice : fermez le chat et tapez « hack » au clavier.", "Adem étudiant ingénieur en cybersécurité. Ydir audit w ysécurisi les sites, b l'accord ta3 moulah. Indice : ghla9 le chat w ekteb « hack » f le clavier.", "آدم طالب مهندس في الأمن السيبراني. يدير أوديت ويحمي المواقع، بموافقة مولاهم. سر صغير: غلق الشات واكتب hack في الكلافيي."] },
    { id: "site", name: ["un site web", "site web", "الموقع"], k: "site*,web,website*,magasin,7anout,hanout,boutique,حانوت,اونلاين,vitrine,ecommerce,e commerce,boutique en ligne,dashboard,blog,html,css,react,vue js,node,python,mawqi3,maw9i3,sit,موقع*,مواقع,سيت,ويب",
      say: ["Adem crée des sites vitrines, des boutiques en ligne, des tableaux de bord et des blogs, pensés pour le téléphone et sécurisés.", "Adem ydir sites vitrines, boutiques en ligne, dashboards w blogs. Yemchiw mli7 f téléphone w sécurisés.", "آدم يصنع مواقع تعريفية، حوانت أونلاين، داشبورد ومدونات. يمشيو مليح في التيليفون ومحميين."] }
  ].map((t) => ({ ...t, keys: compile(t.k) }));

  /* 3. Questions possibles sur un sujet : prix, délai, commande --------------------------------- */
  const ASPECTS = [
    { id: "prix", k: "prix,tarif*,cout*,coute*,combien,budget*,cher,chere,devis,payer,paiement,gratuit*,chhal,ch7al,chehal,sh7al,soma,sawma,swam,b9adach,bqadach,qadach,gadach,drahem,derahem,nkhales,rkhis,ghali,شحال,قداش,بشحال,سومه,سعر,اسعار,ثمن,دراهم,غالي,رخيص,نخلص",
      say: (n) => [`Le prix ${n ? `pour ${n[0]} ` : ""}dépend de votre demande, donc je n'invente pas de chiffre. Décrivez votre besoin dans « Commander un service » et Adem vous répond avec une proposition.`,
        `La soma ${n ? `ta3 ${n[1]} ` : ""}3la 7sab wach t7eb, ma n9derch n3tik chiffre men rasi. Goul wach t7taj f « Commander un service » w Adem yjawbek b une proposition.`,
        `السومة ${n ? `تاع ${n[2]} ` : ""}على حساب واش تحب، ما نقدرش نعطيك رقم من راسي. قول واش تحتاج في « Commander un service » وآدم يجاوبك باقتراح.`] },
    { id: "delai", k: "delai*,combien de temps,temps,duree,urgent*,vite,rapide*,quand,livraison,wa9t,wa9tach,waqtach,weqtach,winta,ch7al men youm,ydir wa9t,ydir waqt,yddi wa9t,ch7al wa9t,chhal waqt,sari3,zerbane,mazroub,وقت,وقتاش,مدة,شحال من يوم,شحال يدير وقت,مزروب,عاجل",
      say: (n) => [`Le délai ${n ? `pour ${n[0]} ` : ""}se décide avec Adem selon votre projet. Il est disponible immédiatement : indiquez votre date dans la commande.`,
        `Le wa9t ${n ? `ta3 ${n[1]} ` : ""}yet7aded m3a Adem 3la 7sab le projet. Rah disponible dork : 7ett la date li t7ebha f la commande.`,
        `الوقت ${n ? `تاع ${n[2]} ` : ""}يتحدد مع آدم على حساب المشروع. راه متوفر دوك: حط التاريخ اللي تحبو في الكوموند.`] },
    { id: "commande", k: "commander,commande*,acheter,je veux,j ai besoin,je voudrais,besoin,ncommandi,nkomandi,kifach nebda,nebda,par ou commencer,comment commencer,je cherche,rani nhawes,nhawes,نبدا,نحوس,nechri,nhab,n7eb,nheb,ne7eb,bghit,lazemni,khasni,ndir,dirli,direli,t9der dir,tqder tdir,peux tu faire,pouvez vous,نحب,حاب,بغيت,لازمني,خاصني,نكومندي,ندير,ديرلي,نشري,تقدر تدير",
      say: (n) => [`${n ? `Pour ${n[0]}` : "Pour commander"}, touchez ce qu'il vous faut dans « Commander un service », créez un compte en une minute, puis décrivez votre besoin.`,
        `${n ? `Bach tcommandi ${n[1]}` : "Bach tcommandi"}, ro7 l « Commander un service », khayer wach t7taj, dir compte f d9i9a w ekteb wach t7eb.`,
        `${n ? `باش تكوموندي ${n[2]}` : "باش تكوموندي"}، روح لـ « Commander un service »، خير واش تحتاج، دير حساب في دقيقة واكتب واش تحب.`] }
  ].map((a) => ({ ...a, keys: compile(a.k) }));

  /* 4. Le reste de la conversation --------------------------------------------------------------- */
  const INTENTS = [
    { project: true, tag: "residence", k: "zianide*,hasnaoui,residence*,immobil*,appartement*,زيانيد*,اقامه,شقه",
      say: () => [`Résidence Les Zianides : une visite immobilière en 3D, étage par étage, à Oran.\n${link("residence")}`, `Résidence Les Zianides : visite immobilière en 3D, étage b étage, f Wahran.\n${link("residence")}`, `إقامة الزيانيين: زيارة عقارية بالـ 3D، طابق بطابق، في وهران.\n${link("residence")}`] },
    { project: true, tag: "sahla", k: "sahla,marketplace,سهله,ساهله,ماركت بلايس",
      say: () => [`Sahla est un projet d'application d'Adem : une marketplace mobile pour l'Algérie. Reels de produits, carte des boutiques proches, publication en 3 clics, suivi de commande sur 58 wilayas et messagerie avec le vendeur.\n${link("sahla")}`, `Sahla projet ta3 application ta3 Adem : marketplace mobile l Dzair. Reels ta3 les produits, carte ta3 les boutiques li 9rab lik, tpublier f 3 clics, suivi ta3 la commande f 58 wilaya w messagerie m3a le vendeur.\n${link("sahla")}`, `سهلة مشروع تطبيق تاع آدم: ماركت بلايس للتيليفون في الجزائر. ريلز تاع المنتجات، خريطة الحوانت القراب، تنشر في 3 كليك، تتبع الكوموند في 58 ولاية ومساجات مع البائع.\n${link("sahla")}`] },
    { project: true, tag: "coran", k: "coran*,quran,qoran,manabir,islam*,priere*,mushaf,salat,قران,منابر,صلاه,مصحف",
      say: () => [`Manabir Al-Iman : le Coran en arabe et en français, chaque mot éclairé pendant la récitation, et les horaires de prière des 69 wilayas.\n${link("coran")}`, `Manabir Al-Iman : le Coran b l3arbiya w le français, kol kelma tedwi m3a la récitation, w wa9t salat ta3 69 wilaya.\n${link("coran")}`, `منابر الإيمان: القرآن بالعربية والفرنسية، كل كلمة تضوي مع التلاوة، وأوقات الصلاة تاع 69 ولاية.\n${link("coran")}`] },
    { project: true, tag: "boutique", k: "front de mer,vetement*,fringue*,hoodie*,7wayej,hwayej,حوايج,لبسه,ملابس",
      say: () => [`Front de Mer : une boutique de vêtements de démonstration, avec couleurs en direct, panier et commande.\n${link("boutique")}`, `Front de Mer : boutique ta3 7wayej (démonstration), les couleurs yetbedlou en direct, b panier w commande.\n${link("boutique")}`, `Front de Mer: حانوت حوايج للتجربة، الألوان تتبدل ديريكت، فيه سلة وكوموند.\n${link("boutique")}`] },
    { tag: "sites", k: "projet*,realisation*,exemple*,travaux,voir ton travail,khdemt*,khdayem,khedmtou,khdemtek,wach khdem,machari3,مشاريع,مشروع,اعمال,خدمتو,واش خدم,امثله",
      say: () => [`Quatre projets à voir tout de suite :\n\nRésidence Les Zianides\n${link("residence")}\n\nFront de Mer\n${link("boutique")}\n\nManabir Al-Iman\n${link("coran")}\n\nSahla\n${link("sahla")}`, `Hadou 4 projets t9der tchoufhom dork :\n\nRésidence Les Zianides\n${link("residence")}\n\nFront de Mer\n${link("boutique")}\n\nManabir Al-Iman\n${link("coran")}\n\nSahla\n${link("sahla")}`, `هادو 4 مشاريع تقدر تشوفهم دوك:\n\nإقامة الزيانيين\n${link("residence")}\n\nFront de Mer\n${link("boutique")}\n\nمنابر الإيمان\n${link("coran")}\n\nسهلة\n${link("sahla")}`] },
    { k: "insta,instagram,facebook,fb,linkedin,github,git,reseau*,انستا*,فايسبوك,فيسبوك,لينكدان",
      say: () => ["Adem est sur Instagram (@adem__hdj), Facebook, LinkedIn et GitHub. Les icônes sont en haut et en bas de l'accueil.", "Adem rah f Instagram (@adem__hdj), Facebook, LinkedIn w GitHub. Les icônes lfou9 w lta7t f l'accueil.", "آدم راه في إنستغرام (@adem__hdj)، فايسبوك، لينكدان وجيتهاب. الأيقونات الفوق والتحت في الصفحة الرئيسية."] },
    { tag: "whatsapp", k: "contact*,email*,mail*,telephone*,appel*,joindre,numero*,nimiro,noumero,whatsapp,n3ayet,n3ayat,nahder m3ah,nahder m3a,nelka*,netwasel,رقم,نومرو,ايميل,نعيط,تيليفون,واتساب,نتواصل,نهدر مع*",
      say: () => [`Voici comment joindre Adem :\n${contact}\nIl y a aussi un formulaire en bas de l'accueil.`, `Hak kifach tehder m3a Adem :\n${contact}\nKayen tani formulaire lta7t f l'accueil.`, `هاك كيفاش تتواصل مع آدم:\n${contact}\nكاين تاني فورميلار التحت في الصفحة الرئيسية.`] },
    { tag: "whatsapp", k: "dispo*,disponib*,libre,embauche*,recrut*,emploi,stage,freelance,teletravail,remote,yekhdem,khdma,khedma,متوفر,يخدم,خدمه,توظيف",
      say: () => [`Adem est disponible immédiatement, en télétravail international. Écrivez-lui :\n${contact}`, `Adem disponible dork, yekhdem en télétravail m3a ay blad. Ekteblou :\n${contact}`, `آدم متوفر دوك، يخدم عن بعد مع أي بلاد. اكتبلو:\n${contact}`] },
    { k: "habite*,ville,pays,ou est,d ou vient,wahran,oran,algerie,dzair,win yeskon,mnin,men win,win rah,win ja,منين,وين يسكن,وهران,الجزائر,وين راه",
      say: () => ["Adem travaille depuis l'Algérie, à distance, avec des clients de partout.", "Adem yekhdem men Dzair, à distance, m3a les clients men ay blassa.", "آدم يخدم من الجزائر، عن بعد، مع الزبائن من أي بلاصة."] },
    { k: "competence*,technologie*,langage*,outil*,stack,sait faire,wach ya3ref,wach yaaref,واش يعرف,مهارات,لغات,واش من لغه,developpeur*,developeur*,developer*,مطور",
      say: () => ["Code : HTML, CSS, JS, React, Vue, Python, Node, Flutter. Design : Figma, Photoshop, Illustrator. Vidéo : Premiere Pro, After Effects. Et son métier de base : la cybersécurité.", "Code : HTML, CSS, JS, React, Vue, Python, Node, Flutter. Design : Figma, Photoshop, Illustrator. Vidéo : Premiere Pro, After Effects. W l'asl ta3ou : la cybersécurité.", "الكود: HTML, CSS, JS, React, Vue, Python, Node, Flutter. الديزاين: Figma, Photoshop, Illustrator. الفيديو: Premiere Pro, After Effects. والأصل تاعو: الأمن السيبراني."] },
    { tag: "services", k: "service*,propose*,aide*,aider,wach tdirou,wach ydir,wach dir,wach tdir,wach t9der dir,wach tqder dir,wach kayen,wach 3andkom,wach andkom,kech haja,خدمات,واش تديرو,واش يدير,واش كاين,واش عندكم,واش تقدر تدير,سرفيس*",
      say: () => ["Adem propose sept services : site web, application, portfolio, design et marque, montage vidéo, cybersécurité et services éducatifs. Lequel vous intéresse ?", "Adem 3andou 7 services : site web, application, portfolio, design w marque, montage vidéo, cybersécurité w services éducatifs. Wach men wa7ed yhemmek ?", "آدم عندو 7 خدمات: موقع ويب، تطبيق، بورتفوليو، ديزاين وماركة، مونتاج فيديو، أمن سيبراني وخدمات القراية. واش من وحدة تهمك؟"] },
    { k: "compte,inscri*,connexion,connecter,mot de passe,code otp,ndir compte,حساب,كونت,كلمه السر",
      say: () => ["Touchez « Connexion » en haut, puis « Créer un compte ». Il faut un nom, un email et un mot de passe, puis un code à 6 chiffres. N'écrivez jamais votre mot de passe ici.", "Berrek 3la « Connexion » lfou9, men be3d « Créer un compte ». Lazem nom, email w mot de passe, w men be3d code ta3 6 chiffres. Ma tektebch le mot de passe hna.", "برك على « Connexion » الفوق، ومن بعد « Créer un compte ». لازم الاسم، الإيميل وكلمة السر، ومن بعد كود تاع 6 أرقام. ما تكتبش كلمة السر هنا."] },
    { k: "comment tu t appelles,t appelles,ton nom,wach smek,smitek,chismek,اسمك,واش اسمك,qui es tu,tu es qui,t es qui,tu es une ia,robot,es tu humain,chatgpt,claude,chkoun nta,chkoun nti,chkon nta,nta chkoun,wach nta,nta robot,شكون نتا,شكون انت,نتا شكون,روبو,انت روبوت",
      say: () => ["Je suis l'assistant du portfolio d'Adem, un programme, pas une personne. Je parle français et darija.", "Ana l'assistant ta3 le portfolio ta3 Adem, programme machi 3bed. Nehder français w darija.", "أنا المساعد تاع البورتفوليو تاع آدم، برنامج ماشي عبد. نهدر الفرنسية والدارجة."] },
    { k: "darija,darja,dziri,arabe,parles tu,tu parles,tahder,tefhem,tatakalam,arabic,fhemt,tehder,langue*,دارجه,بالدارجه,تهدر,تفهم,عربيه,فهمت",
      say: () => ["Oui, je comprends la darija, en lettres latines ou arabes. Essayez : « ch7al ydir site ? »", "Ih, nefhem darija mli7, b les lettres wela b l3arbiya. Goulli wach t7eb ta3ref.", "إيه، نفهم الدارجة مليح، بالعربية ولا بالحروف اللاتينية. قولي واش تحب تعرف."] },
    { tag: "cv", k: "cv,ton cv,son cv,votre cv,le cv,cv adem,cv ta3,voir cv,cv ta3ou,curriculum*,diplome*,formation adem,universite*,usto*,stagiaire*,recrut*,embauche*,سيفي,السيره الذاتيه,ديبلوم,جامعه",
      say: () => ["Adem est étudiant ingénieur en cybersécurité, en 5e année à l'USTO-MB (Oran), diplôme prévu en 2027. Il cherche un stage ou un PFE en cybersécurité.", "Adem étudiant ingénieur en cybersécurité, 5e année f USTO-MB (Wahran), diplôme f 2027 nchallah. Rah y7awes 3la stage wela PFE f la cybersécurité.", "آدم طالب مهندس في الأمن السيبراني، السنة الخامسة في USTO-MB (وهران)، الديبلوم في 2027 إن شاء الله. راه يحوس على ستاج ولا PFE في الأمن السيبراني."] },
    { tag: "cv", k: "qui est,adem,hadj,profil,parcours,chkoun adem,chkoun hada,chkoun houwa,شكون ادم,شكون هو,شكون هذا,ادم",
      say: () => ["Adem Hadj est étudiant ingénieur en cybersécurité, développeur web, logiciel et mobile, designer UI/UX et monteur vidéo.", "Adem Hadj étudiant ingénieur en cybersécurité, développeur web, logiciel w mobile, designer UI/UX w monteur vidéo.", "آدم حاج طالب مهندس في الأمن السيبراني، مطور ويب وبرامج وتطبيقات، مصمم UI/UX ومونتير فيديو."] },
    { k: "blague*,raconte,fais moi rire,nokta,noukta,dahekni,da7ekni,نكته,ضحكني",
      say: () => ["Pourquoi les développeurs confondent Halloween et Noël ? Parce que OCT 31 = DEC 25.", "Wa7ed 9al l développeur : « le site ma yemchich ». 9allou : « 3andi yemchi ». Kima dima.", "واحد قال للديفلوبر: السيت ما يمشيش. قالو: عندي يمشي. كيما ديما."] },
    { k: "ki dayer,ki dayra,kidayer,ki sbaht,cava,comment vas,ca va,comment allez,tu vas bien,labas,labes,wach rak,wech rak,wesh rak,wach raki,rak mli7,ki rak,kirak,kiraki,واش راك,كيراك,كي راك,لاباس,راك مليح,واش راكي",
      say: () => ["Très bien, merci. Et vous, un projet en tête ?", "Hamdoullah, labas. W nta, kech projet f rassek ?", "الحمد لله، لاباس. وانت، كاش مشروع في راسك؟"] },
    { k: "merci*,super,parfait,genial,top,sa7a,saha,sahit,sa7it,ya3tik sa7a,3aychek,barak allah*,barakallah*,chokran,choukran,صحه,صحيت,يعطيك الصحه,شكرا,بارك الله*,عيشك",
      say: () => ["Avec plaisir. Autre chose ?", "Bla mzia kho. Kech haja khra ?", "بلا مزية خويا. كاش حاجة أخرى؟"] },
    { k: "au revoir,bye*,a bientot,bonne nuit,bonne journee,beslama,bslama,besslama,tesbah,بسلامه,مع السلامه,تصبح*",
      say: () => ["À bientôt !", "Beslama, nchallah nchoufek 9rib !", "بسلامة، إن شاء الله نشوفك قريب!"] },
    { k: "bonjour,salut,salam*,slm,marhaba,hello,hey,hi,coucou,bonsoir,cc,bjr,aslama,sbah*,sba7*,msa lkhir,wach,wech,wesh,سلام*,مرحبا,اهلا,صباح*,مساء*,السلام عليكم",
      say: () => ["Marhaba ! Que voulez-vous savoir sur Adem ou ses services ?", "Salam, marhba bik ! Wach t7eb ta3ref 3la Adem wela les services ta3ou ?", "السلام، مرحبا بيك! واش تحب تعرف على آدم ولا الخدمات تاعو؟"] },
    { k: "nul,idiot,bete,stupide,hmar,7mar,kelb,khamej,حمار,كلب,خامج",
      say: () => ["Désolé si ma réponse n'aide pas. Dites-moi ce que vous cherchez, ou écrivez directement à Adem :\n" + contact, "Sma7li ila ma 3awentekch. Goulli wach t7awes, wela ekteb direct l Adem :\n" + contact, "اسمحلي إذا ما عاونتكش. قولي واش تحوس، ولا اكتب ديريكت لآدم:\n" + contact] }
  ].map((x) => ({ ...x, keys: compile(x.k) }));

  /* 5. Petits calculs, heure et date --------------------------------------------------------------- */
  const calc = (q) => {
    const m = q.replace(/[^\s]*[a-zà-ÿ\u0600-\u06ff][^\s]*/gi, (w) => (/^x$/i.test(w) ? "x" : " ")).replace(/,/g, ".").match(/^\D*?(-?\d+(?:\.\d+)?)\s*([+\-*x×/÷])\s*(-?\d+(?:\.\d+)?)\s*[=?]*\s*$/i);
    if (!m) return null;
    const a = Number(m[1]), b = Number(m[3]);
    const op = m[2].toLowerCase();
    const r = op === "+" ? a + b : op === "-" ? a - b : "/÷".includes(op) ? a / b : a * b;
    return Number.isFinite(r) ? `${a} ${"/÷".includes(op) ? "/" : "x×*".includes(op) ? "×" : op} ${b} = ${Number(r.toFixed(6)).toLocaleString("fr-FR")}` : null;
  };
  const CLOCK = compile("quelle heure,l heure,heure est,ch7al rahi sa3a,chhal saa,ch7al sa3a,rahi saa,شحال الساعه,شحال راهي الساعه,كم الساعه");
  const TODAY = compile("quel jour,quelle date,date d aujourd,on est le combien,wach lyoum,wach men nhar,ch7al lyoum,اليوم شحال,واش من نهار,تاريخ اليوم");

  const UNKNOWN = [
    `Je ne connais pas cette réponse. Je sais parler des services, des prix, des délais, des projets et des contacts d'Adem. Pour le reste, écrivez-lui :\n${contact}`,
    `Hadi ma na3refhach. Nejem njawbek 3la les services, la soma, le délai, les projets w kifach tehder m3a Adem. L lba9i, ektebl-ou :\n${contact}`,
    `هادي ما نعرفهاش. نقدر نجاوبك على الخدمات، السومة، الوقت، المشاريع وكيفاش تهدر مع آدم. للباقي، اكتبلو:\n${contact}`
  ];

  /* Photos : le mot employé choisit la galerie */
  const PHOTOS = [
    ["cartes", "carte*,كارت*,بطاقه,بطاقات"], ["posts", "post,posts,poste,postes,insta*,بوست*,بوستات,انستا*"], ["menus", "menu*,affiche*,flyer*,منيو*,قائمه,افيش*"],
    ["packaging", "packaging,etiquette*,emballage*,safi,ايتيكات"], ["vetements", "hoodie*,sweat*,naruto,inkwave"], ["logos", "logo*,lougou,logou,لوغو*,لوقو*,شعار"]
  ].map(([tag, k]) => [tag, compile(k)]);
  const SEE = compile("photo*,image*,montre*,voir,regarder,tswira,taswira,tsawer,tsawar,tsawir,swar,sowar,wrili,werili,werini,warini,choufli,nchouf,nchof,صوره,صور,تصاور,تصويره,وريلي,وريني,نشوف");
  const ASKED = [
    (n) => `Voici ${n ? `des exemples pour ${n[0]}` : "quelques créations d'Adem"}. Touchez une image pour en voir plus.`,
    (n) => `Hak ${n ? `des exemples ta3 ${n[1]}` : "chwiya men l khedma ta3 Adem"}. Berrek 3la taswira bach tchouf kter.`,
    (n) => `هاك ${n ? `أمثلة تاع ${n[2]}` : "شوية من الخدمة تاع آدم"}. برك على التصويرة باش تشوف كتر.`
  ];
  const TOPIC_TAG = { site: "sites", app: "sahla", portfolio: "portfolio", design: "logos" };
  const photosFor = (tokens, t) => {
    const named = PHOTOS.filter(([, keys]) => score(tokens, keys)).slice(0, 2).map(([tag]) => tag);
    const tags = named.length ? named : [TOPIC_TAG[t?.id]].filter(Boolean);
    return tags.map((x) => `[[${x}]]`).join("");
  };
  const orderFor = (t) => (t ? `[[commander:${t.id}]]` : "[[services]]");

  let topic = null; // dernier sujet, pour comprendre « et ça coûte combien ? »
  return (q) => {
    const tokens = words(q);
    const lang = languageOf(q, tokens);
    const sum = calc(q);
    if (sum) return sum;
    const now = new Date();
    if (score(tokens, CLOCK)) return now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    if (score(tokens, TODAY)) return now.toLocaleDateString(lang === 2 ? "ar-DZ" : "fr-FR", { dateStyle: "full" });

    const [topicScore, found] = best(tokens, TOPICS);
    const [aspectScore, aspect] = best(tokens, ASPECTS);
    const [intentScore, intent] = best(tokens, INTENTS);
    if (found) topic = found;

    /* « wrili les logos », « montre-moi des photos » */
    if (score(tokens, SEE) && !(intent?.project) && intent?.tag !== "cv" && !(aspect && aspect.id !== "commande")) {
      const named = photosFor(tokens, found ?? topic);
      return `${ASKED[lang]((found ?? topic)?.name)}\n${named || "[[sites]][[logos]][[posts]]"}${orderFor(found ?? topic)}`;
    }
    /* Prix, délai ou commande : la réponse parle du sujet en cours */
    if (aspect && (aspect.id !== "commande" || found) && aspectScore >= (found ? 1 : intentScore)) return `${aspect.say((found ?? topic)?.name)[lang]}\n${orderFor(found ?? topic)}`;
    if (found && topicScore >= intentScore) return `${found.say[lang]}\n${photosFor(tokens, found)}${orderFor(found)}`;
    if (intent && intentScore >= aspectScore) {
      if (score(tokens, compile("autre,akhor,okhra,اخري"))) topic = null;
      return intent.say()[lang] + (intent.tag ? `\n[[${intent.tag}]]` : "");
    }
    if (found) return `${found.say[lang]}\n${photosFor(tokens, found)}${orderFor(found)}`;
    if (aspect) return `${aspect.say(topic?.name)[lang]}\n${orderFor(topic)}`;
    return UNKNOWN[lang];
  };
};
