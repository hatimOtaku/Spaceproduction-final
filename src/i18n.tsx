import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Languages: French (default), English, Arabic.                       */
/* The English text is the key; DICT holds its [French, Arabic].       */
/* Text missing from DICT falls back to English (warned in dev).       */
/* **double asterisks** in a string mark highlighted words (<Rich>).   */
/* ------------------------------------------------------------------ */

export type Lang = "fr" | "en" | "ar";
export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "ar", label: "العربية", short: "AR" },
];
export const DEFAULT_LANG: Lang = "fr";
const STORAGE_KEY = "sp-lang";

const DICT: Record<string, [fr: string, ar: string]> = {
  /* ---- page meta ---- */
  "SpaceProduction™ — Production Studio": ["SpaceProduction™ — Studio de production", "SpaceProduction™ — استوديو إنتاج"],

  /* ---- navigation / header / dock ---- */
  Work: ["Projets", "أعمالنا"],
  Reels: ["Reels", "ريلز"],
  Services: ["Services", "خدماتنا"],
  About: ["À propos", "من نحن"],
  Contact: ["Contact", "تواصل"],
  "Book a call": ["Réserver", "احجز مكالمة"],
  "Let’s roll": ["C’est parti", "هيا بنا"],
  Language: ["Langue", "اللغة"],
  MENU: ["MENU", "القائمة"],
  "GET IN TOUCH": ["CONTACT", "تواصل معنا"],
  Play: ["Jouer", "العب"],
  "Open menu": ["Ouvrir le menu", "فتح القائمة"],
  "Close menu": ["Fermer le menu", "إغلاق القائمة"],

  /* ---- hero ---- */
  "Two cinema cameras with lit lenses facing each other": ["Deux caméras de cinéma aux objectifs éclairés, face à face", "كاميرتا سينما بعدستين مضاءتين متقابلتين"],
  "(01) — SERVICES": ["(01) — SERVICES", "(01) — الخدمات"],
  "Video Production": ["Production vidéo", "إنتاج الفيديو"],
  "Short-form": ["Format court", "المحتوى القصير"],
  "Post & Colour": ["Post-prod & étalonnage", "ما بعد الإنتاج والتلوين"],
  "Motion & Titles": ["Motion design & titres", "الموشن والعناوين"],
  "(PRODUCTION STUDIO — REEL 2026)": ["(STUDIO DE PRODUCTION — BOBINE 2026)", "(استوديو إنتاج — ريل 2026)"],
  "Contact us": ["Contactez-nous", "تواصل معنا"],
  "Chat on WhatsApp": ["Discuter sur WhatsApp", "تحدث عبر واتساب"],
  "**Cinematic production** for brands and creators — from **concept and shoot** to **edit and colour**, made so it feels like **film.**": [
    "**Production cinématographique** pour marques et créateurs — du **concept au tournage**, jusqu’au **montage et à l’étalonnage**, pour un rendu digne du **cinéma.**",
    "**إنتاج سينمائي** للعلامات التجارية وصنّاع المحتوى — من **الفكرة والتصوير** إلى **المونتاج والتلوين**، بإحساس **سينمائي حقيقي.**",
  ],

  /* ---- edited for ---- */
  "(02) — EDITED FOR": ["(02) — POUR QUI", "(02) — لمن نعمل"],
  "The studio brands call when it": ["Le studio que les marques appellent quand", "الاستوديو الذي تلجأ إليه العلامات التجارية"],
  "has to feel like film, not content": ["il faut du cinéma, pas du contenu", "حين يجب أن يكون سينما، لا مجرد محتوى"],
  "CLIENTS — 2021–2026": ["CLIENTS — 2021–2026", "العملاء — 2021–2026"],
  "Projects Delivered": ["Projets livrés", "مشروع منجز"],
  "Views Generated": ["Vues générées", "مشاهدة"],
  "Years Producing": ["Ans de production", "سنوات من الإنتاج"],
  "Avg Turnaround": ["Délai moyen", "متوسط التسليم"],

  /* ---- selected work ---- */
  "SELECTED WORK": ["PROJETS SÉLECTIONNÉS", "أعمال مختارة"],
  "Rooftop Fashion Film": ["Film mode sur les toits", "فيلم أزياء على السطح"],
  Fashion: ["Mode", "أزياء"],
  "Modern Architecture Film": ["Film d’architecture moderne", "فيلم عمارة حديثة"],
  "Aerial / Drone": ["Aérien / Drone", "تصوير جوي / درون"],
  "Portrait Series": ["Série portrait", "سلسلة بورتريه"],
  "Brand Film": ["Film de marque", "فيلم علامة تجارية"],

  /* ---- reels ---- */
  "(03) — SHORT-FORM REELS": ["(03) — REELS FORMAT COURT", "(03) — ريلز قصيرة"],
  Short: ["Format", "قصير"],
  Form: ["Court", "محتوى"],
  Friends: ["Amis", "الأصدقاء"],
  "Autumn drop — shot cold, graded warm.": ["Collection d’automne — tournée à froid, étalonnée chaud.", "مجموعة الخريف — صُوّرت باردة ولُوّنت دافئة."],
  "Every step in macro, paced to linger.": ["Chaque étape en macro, rythmée pour captiver.", "كل خطوة بلقطات ماكرو، بإيقاع يأسر العين."],
  "Under real starlight, no relight.": ["Sous un vrai ciel étoilé, sans retouche lumière.", "تحت ضوء النجوم الحقيقي، دون إعادة إضاءة."],

  /* ---- services ---- */
  "(04) — SERVICES": ["(04) — SERVICES", "(04) — الخدمات"],
  Production: ["Production", "الإنتاج"],
  "Commercials, brand films and documentaries — concept, crew, shoot and edit, handled end to end.": [
    "Publicités, films de marque et documentaires — concept, équipe, tournage et montage, gérés de A à Z.",
    "إعلانات وأفلام للعلامات التجارية ووثائقيات — من الفكرة والطاقم إلى التصوير والمونتاج، ننجزها من البداية إلى النهاية.",
  ],
  "Reels, TikToks and Shorts built to stop the scroll. Hook in the first second, shot and cut for the feed.": [
    "Reels, TikToks et Shorts conçus pour arrêter le scroll. Accroche dès la première seconde, tournés et montés pour le fil.",
    "ريلز وتيك توك وشورتس مصممة لإيقاف التمرير. جذب من الثانية الأولى، وتصوير ومونتاج مخصّصان للمنصّات.",
  ],
  "Editing, colour grading and sound — footage finished to feel like film, with a look that carries the whole piece.": [
    "Montage, étalonnage et son — des images finalisées comme au cinéma, avec un look qui porte toute l’œuvre.",
    "مونتاج وتصحيح ألوان وصوت — لقطات بلمسة سينمائية، بهوية بصرية تحمل العمل كله.",
  ],
  "Titles, logo animation and motion graphics that move with the edit — clean systems that scale across a full campaign.": [
    "Titres, animation de logo et motion design qui suivent le montage — des systèmes nets qui s’adaptent à toute une campagne.",
    "عناوين وتحريك شعارات وموشن جرافيك تتحرك مع المونتاج — أنظمة نظيفة تمتد عبر حملة كاملة.",
  ],

  /* ---- about ---- */
  "(05) — ABOUT": ["(05) — À PROPOS", "(05) — من نحن"],
  "Every frame handled": ["Chaque image maîtrisée", "كل لقطة نتولاها"],
  "by one studio": ["par un seul studio", "في استوديو واحد"],
  Direction: ["Réalisation", "الإخراج"],
  Camera: ["Caméra", "التصوير"],
  Edit: ["Montage", "المونتاج"],
  Colour: ["Étalonnage", "التلوين"],
  Sound: ["Son", "الصوت"],
  Catering: ["Traiteur", "الضيافة"],
  SpaceProduction: ["SpaceProduction", "SpaceProduction"],
  "Still SpaceProduction": ["Toujours SpaceProduction", "SpaceProduction أيضاً"],
  "Same name on every credit. That's just how we work.": ["Le même nom à chaque générique. C’est notre façon de travailler.", "الاسم نفسه في كل شارة. هكذا نعمل."],
  "From concept to final grade, one team carries the whole production.": [
    "Du concept à l’étalonnage final, une seule équipe porte toute la production.",
    "من الفكرة حتى التلوين النهائي، فريق واحد يحمل الإنتاج كله.",
  ],
  "Behind the scenes at SpaceProduction": ["Coulisses de SpaceProduction", "كواليس SpaceProduction"],

  /* ---- rates ---- */
  "(06) — RATES": ["(06) — TARIFS", "(06) — الأسعار"],
  "Clear rates up front": ["Des tarifs clairs dès le départ", "أسعار واضحة من البداية"],
  "no surprises later": ["sans surprise ensuite", "بلا مفاجآت لاحقاً"],
  "RATE CARD — 2026": ["GRILLE TARIFAIRE — 2026", "قائمة الأسعار — 2026"],
  "USD · EX VAT": ["USD · HT", "دولار · دون ضريبة"],
  BOOK: ["RÉSERVER", "احجز"],
  "One Project": ["Un projet", "مشروع واحد"],
  "A single film, from shoot to final grade. Commercials, brand films, documentaries.": [
    "Un seul film, du tournage à l’étalonnage final. Publicités, films de marque, documentaires.",
    "فيلم واحد، من التصوير حتى التلوين النهائي. إعلانات، أفلام علامات تجارية، وثائقيات.",
  ],
  "RUNTIME 00:00:30 — 00:30:00": ["DURÉE 00:00:30 — 00:30:00", "المدة 00:00:30 — 00:30:00"],
  FROM: ["À PARTIR DE", "ابتداءً من"],
  Retainer: ["Abonnement", "اشتراك شهري"],
  "A monthly content slate. Shoot days plus cut-downs, priority turnaround.": [
    "Un programme de contenu mensuel. Jours de tournage et déclinaisons, livraison prioritaire.",
    "خطة محتوى شهرية. أيام تصوير ونسخ قصيرة، مع أولوية في التسليم.",
  ],
  "SLATE — 4–8 VIDEOS / MONTH": ["PROGRAMME — 4–8 VIDÉOS / MOIS", "الخطة — 4–8 فيديوهات شهرياً"],
  "FROM — MONTHLY": ["À PARTIR DE — MENSUEL", "ابتداءً من — شهرياً"],
  "Day Rate": ["Tarif journée", "سعر اليوم"],
  "Crew and camera on set, or a day in the edit suite. Shoots, grading, finishing.": [
    "Équipe et caméra sur le plateau, ou une journée en salle de montage. Tournages, étalonnage, finitions.",
    "طاقم وكاميرا في موقع التصوير، أو يوم في غرفة المونتاج. تصوير، تلوين، لمسات نهائية.",
  ],
  "SESSION — UP TO 10 HRS": ["SESSION — JUSQU’À 10 H", "الجلسة — حتى 10 ساعات"],
  "PER DAY": ["PAR JOUR", "لليوم"],

  /* ---- reviews ---- */
  "(07) — CLIENT REVIEWS": ["(07) — AVIS CLIENTS", "(07) — آراء العملاء"],
  "They deliver one cut, not options.": ["Ils livrent un montage, pas des options.", "يسلّمون نسخة واحدة، لا خيارات."],
  "Ten episodes in, it’s still the right one. Unbelievable.": ["Dix épisodes plus tard, c’est toujours le bon. Incroyable.", "بعد عشر حلقات، ما زالت هي الصحيحة. مذهل."],
  "Retention beat our previous": ["La rétention a dépassé notre précédent record", "تفوّق معدل المشاهدة على سابقه"],
  "by nineteen per cent. We stopped testing other studios.": ["de dix-neuf pour cent. Nous avons arrêté de tester d’autres studios.", "بتسعة عشر بالمئة. توقفنا عن تجربة استوديوهات أخرى."],
  "The grade alone was worth it.": ["L’étalonnage à lui seul valait le coup.", "التلوين وحده كان يستحق."],
  "Nobody believes the footage came from our cameras.": ["Personne ne croit que ces images viennent de nos caméras.", "لا أحد يصدّق أن هذه اللقطات من كاميراتنا."],
  "Showrunner — Skyline": ["Showrunner — Skyline", "منتجة تنفيذية — Skyline"],
  "Head of Brand — Horizon": ["Responsable de marque — Horizon", "مدير العلامة — Horizon"],
  "Director — Nocturne": ["Réalisatrice — Nocturne", "مخرجة — Nocturne"],
  "Previous review": ["Avis précédent", "الرأي السابق"],
  "Next review": ["Avis suivant", "الرأي التالي"],

  /* ---- booking ---- */
  "(08) — BOOKING": ["(08) — RÉSERVATION", "(08) — الحجز"],
  "END OF REEL — 00:08:00:00": ["FIN DE BOBINE — 00:08:00:00", "نهاية الشريط — 00:08:00:00"],
  "Let’s make something": ["Créons quelque chose", "لنصنع شيئاً"],
  "people actually finish": ["que l’on regarde jusqu’au bout", "يشاهده الناس حتى النهاية"],
  "SLOTS FOR JUL:": ["CRÉNEAUX EN JUILLET :", "المواعيد المتاحة في يوليو:"],
  "2 LEFT": ["2 RESTANTS", "بقي 2"],
  Name: ["Nom", "الاسم"],
  "Your name": ["Votre nom", "اسمك"],
  Email: ["E-mail", "البريد الإلكتروني"],
  "you@company.com (optional)": ["vous@entreprise.com (facultatif)", "you@company.com (اختياري)"],
  Project: ["Projet", "المشروع"],
  "Video production": ["Production vidéo", "إنتاج فيديو"],
  "Short-form content": ["Contenu format court", "محتوى قصير"],
  "Post & colour": ["Post-prod & étalonnage", "ما بعد الإنتاج والتلوين"],
  "Motion & titles": ["Motion design & titres", "موشن وعناوين"],
  "Something else": ["Autre chose", "شيء آخر"],
  "The brief": ["Le brief", "الموجز"],
  "Footage, references, deadline — and the one metric that matters.": [
    "Images, références, délai — et l’indicateur qui compte vraiment.",
    "اللقطات، المراجع، الموعد النهائي — والمؤشر الأهم بالنسبة لك.",
  ],
  "Send the brief": ["Envoyer le brief", "أرسل الموجز"],
  "or WhatsApp:": ["ou WhatsApp :", "أو واتساب:"],
  "Reply Time": ["Temps de réponse", "وقت الرد"],
  "Revision Rounds": ["Séries de retouches", "جولات التعديل"],
  "On-time Delivery": ["Livraison à temps", "التسليم في الموعد"],
  "First Cut": ["Premier montage", "النسخة الأولى"],

  /* ---- footer ---- */
  "(00) — STUDIO": ["(00) — STUDIO", "(00) — الاستوديو"],
  "A **film-grade** production studio shooting and finishing commercials, reels and brand films for **creatives and brands.**": [
    "Un studio de production **de qualité cinéma** qui tourne et finalise publicités, reels et films de marque pour **créateurs et marques.**",
    "استوديو إنتاج **بجودة سينمائية** يصوّر وينجز الإعلانات والريلز وأفلام العلامات التجارية **للمبدعين والعلامات التجارية.**",
  ],
  "(01) — NAVIGATION": ["(01) — NAVIGATION", "(01) — التنقل"],
  "(02) — VISIT US": ["(02) — NOUS TROUVER", "(02) — زورونا"],
  Morocco: ["Maroc", "المغرب"],
  "Mon–Fri: 09:00 – 18:00": ["Lun–Ven : 09:00 – 18:00", "الاثنين–الجمعة: 09:00 – 18:00"],
  "Sat: 10:00 – 16:00": ["Sam : 10:00 – 16:00", "السبت: 10:00 – 16:00"],
  "Privacy Policy": ["Confidentialité", "سياسة الخصوصية"],
  "Terms of Service": ["Conditions d’utilisation", "شروط الخدمة"],
  "Back To Top": ["Haut de page", "العودة للأعلى"],

  /* ---- contact popup ---- */
  Close: ["Fermer", "إغلاق"],
  "(01) — CONTACT": ["(01) — CONTACT", "(01) — تواصل"],
  "Tell us about": ["Parlez-nous de", "أخبرنا عن"],
  "your project": ["votre projet", "مشروعك"],
  "Fill this in and we'll open WhatsApp with your message ready to send.": [
    "Remplissez ce formulaire et nous ouvrirons WhatsApp avec votre message prêt à envoyer.",
    "املأ النموذج وسنفتح واتساب ورسالتك جاهزة للإرسال.",
  ],
  "Name *": ["Nom *", "الاسم *"],
  "Please add your name.": ["Merci d’indiquer votre nom.", "يرجى إدخال اسمك."],
  "Brand / company": ["Marque / entreprise", "العلامة / الشركة"],
  Optional: ["Facultatif", "اختياري"],
  Deadline: ["Échéance", "الموعد النهائي"],
  "e.g. end of March": ["ex. fin mars", "مثلاً: نهاية مارس"],
  "What do you need?": ["De quoi avez-vous besoin ?", "ما الذي تحتاجه؟"],
  "Short-form Content": ["Contenu format court", "محتوى قصير"],
  Budget: ["Budget", "الميزانية"],
  "Under $1,000": ["Moins de 1 000 $", "أقل من 1,000$"],
  "$1,000 – $3,000": ["1 000 $ – 3 000 $", "1,000$ – 3,000$"],
  "$3,000 – $7,000": ["3 000 $ – 7 000 $", "3,000$ – 7,000$"],
  "$7,000+": ["7 000 $ et plus", "+7,000$"],
  "Not sure yet": ["Pas encore sûr", "لست متأكداً بعد"],
  "Project details *": ["Détails du projet *", "تفاصيل المشروع *"],
  "What are we making? Length, platform, footage you have, references…": [
    "Que réalisons-nous ? Durée, plateforme, images existantes, références…",
    "ماذا سنصنع؟ المدة، المنصة، اللقطات المتوفرة، المراجع…",
  ],
  "Please tell us a little about the project.": ["Dites-nous-en un peu plus sur le projet.", "أخبرنا قليلاً عن المشروع."],
  "Send on WhatsApp": ["Envoyer sur WhatsApp", "أرسل عبر واتساب"],

  /* ---- WhatsApp message ---- */
  "Hello SpaceProduction 👋": ["Bonjour SpaceProduction 👋", "مرحباً SpaceProduction 👋"],
  "I'd like to talk about a project.": ["J’aimerais parler d’un projet.", "أود التحدث عن مشروع."],
  "👤 Name:": ["👤 Nom :", "👤 الاسم:"],
  "🏷️ Brand / company:": ["🏷️ Marque / entreprise :", "🏷️ العلامة / الشركة:"],
  "✉️ Email:": ["✉️ E-mail :", "✉️ البريد الإلكتروني:"],
  "🎬 Services:": ["🎬 Services :", "🎬 الخدمات:"],
  "💰 Budget:": ["💰 Budget :", "💰 الميزانية:"],
  "📅 Deadline:": ["📅 Échéance :", "📅 الموعد النهائي:"],
  "📝 Project details:": ["📝 Détails du projet :", "📝 تفاصيل المشروع:"],
  "— Sent from the SpaceProduction website": ["— Envoyé depuis le site SpaceProduction", "— أُرسلت من موقع SpaceProduction"],
};

/** Translate English source text into `lang` (no React needed, e.g. for the WhatsApp message). */
export function tr(lang: Lang, en: string): string {
  if (lang === "en") return en;
  const hit = DICT[en];
  if (!hit) {
    if (import.meta.env.DEV) console.warn(`[i18n] missing translation: "${en}"`);
    return en;
  }
  return lang === "fr" ? hit[0] : hit[1];
}

const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: DEFAULT_LANG, setLang: () => {} });

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "en" || saved === "ar") return saved;
  } catch {
    /* storage unavailable: use the default */
  }
  return DEFAULT_LANG;
}

const ARABIC_FONT_URL = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    document.title = tr(lang, "SpaceProduction™ — Production Studio");
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    // The Arabic font is only fetched once someone picks Arabic.
    if (lang === "ar" && !document.getElementById("font-ar")) {
      const link = Object.assign(document.createElement("link"), { id: "font-ar", rel: "stylesheet", href: ARABIC_FONT_URL });
      document.head.appendChild(link);
    }
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang() {
  return useContext(LangCtx);
}

/** Returns t(englishText) for the current language. */
export function useT() {
  const { lang } = useLang();
  return (en: string) => tr(lang, en);
}

/** Renders a translated string, turning **marked** words into highlighted (cream) text. */
export function Rich({ text, className = "font-normal text-cream" }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <b key={i} className={className}>{part.slice(2, -2)}</b>
        ) : (
          part
        ),
      )}
    </>
  );
}
