/**
 * FAITS VALIDÉS — SOURCE UNIQUE
 * =============================
 * Tout ce que le site, Iris, Google et les assistants IA disent de vous vient d'ici :
 *  - le site (accroche, chiffres, offres, témoignages, FAQ, pages légales),
 *  - Iris (sa base de connaissances est construite à partir de ce fichier),
 *  - les données structurées pour Google, le fichier llms.txt et le sitemap.
 *
 * Pour changer un chiffre, un prix ou un témoignage : modifiez-le ICI, une seule fois.
 * Règle : n'écrivez ici que ce que vous pouvez prouver.
 * Les éléments avec `validated: false` ne sont pas affichés sur le site
 * (et Iris les présente comme « à confirmer »).
 */

export const SITE_URL = "https://dseller.site";

export const person = {
  name: "Mendel GBEKOU",
  displayName: "Mendel Gbekou",
  brand: "The Dream Seller",
  role: "Consultant Social Media Marketing & Acquisition",
  // Titre officiel choisi par Mendel le 7 décembre 2026
  roleEn: "Social Media Marketing & Acquisition Consultant",
  // Validé par Mendel le 2 décembre 2026 : consultant uniquement, plus de gestion de comptes
  audiences: ["indépendants", "coachs", "centres de formation"],
  doesAccountManagement: false,
  // Validé par Mendel le 1er décembre 2026 : 6e année d'expérience
  experienceShort: "5+ ans",
  experienceSentence: "plus de cinq ans",
  // Validé par Mendel le 1er décembre 2026
  ownRevenueShort: "+37 000 €",
  ownRevenueSentence: "plus de 37 000 € de chiffre d'affaires générés en ligne pour mon propre compte",
  ownRevenueThirdPerson: "plus de 37 000 € de chiffre d'affaires générés en ligne pour sa propre activité",
  teachingSentence: "plus de deux ans d'expérience dans l'enseignement",
  background: ["journaliste", "community manager", "social media manager", "media buyer"],
  country: "Bénin",
  languages: ["français"],
  networks: ["Instagram", "LinkedIn", "TikTok"],
  email: "mendelgbekou@gmail.com",
  phone: "+22956978932",
  phoneDisplay: "+229 56 97 89 32",
  whatsappUrl: "https://wa.me/22956978932",
  calendlyUrl: "https://calendly.com/mendelgbekou/30min",
  photo: "/images/mendel-gbekou.webp",
  // Portrait officiel (Google, données structurées). La photo de formation (photo) reste sur l'accueil.
  photoJpg: "/images/mendel-gbekou-portrait.jpg",
  portrait: "/images/mendel-gbekou-portrait.webp",
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/mendel-gbekou-95612a36a" },
    { name: "Instagram", url: "https://www.instagram.com/mendel.gsm" },
    { name: "TikTok", url: "https://www.tiktok.com/@mendelgbekou" },
    { name: "Facebook", url: "https://www.facebook.com/share/18852SGk8G/" },
  ],
  whatsappCommunityUrl: "https://chat.whatsapp.com/Dnk3AY123x07p8AlGDjwJQ",
};

/** Chiffres affichés sur le site. validated: false = À CONFIRMER par Mendel (non affiché). */
export const stats = [
  { id: "clients", value: "+50", label: "entrepreneurs accompagnés", validated: true }, // confirmé par Mendel le 2 déc. 2026
  { id: "revenue", value: person.ownRevenueShort, label: "de CA générés pour mon activité", validated: true },
  { id: "experience", value: person.experienceShort, label: "d’expérience", validated: true },
  // Confirmé par Mendel le 2 déc. 2026 : +6 000 (Facebook) + 800 (autre compte) + 600 (LinkedIn)
  { id: "followers", value: "+7 000", label: "abonnés sur les réseaux", validated: true },
]

export type Offer = {
  id: "audit" | "formation" | "consulting";
  name: string;
  badge: string;
  price: number;
  priceLabel: string;
  priceNote: string;
  tagline: string;
  description: string;
  includes: string[];
  forWhom: string;
  /** Encadré mis en avant sur la carte de l'offre. */
  highlightTitle: string;
  highlightText: string;
  /** Petite ligne sous le bouton (facultatif). */
  footnote?: string;
  ctaLabel: string;
  /** "waitlist" = pas encore en vente : le bouton inscrit sur la liste d'attente. */
  status?: "open" | "waitlist";
  /** Conditions encore à confirmer par Mendel : Iris renvoie vers lui. */
  pendingConditions: string;
};

export const offers: Offer[] = [
  {
    id: "audit",
    name: "L'Audit Dream Seller™",
    badge: "OFFRE D’ENTRÉE",
    price: 150,
    priceLabel: "150 €",
    priceNote: "Payé à la réservation · déduit de la formation ou du consulting si tu passes à la suite dans les 7 jours.",
    tagline: "Évite 6 mois d'erreurs stratégiques en 90 minutes.",
    description:
      "Ton contenu est peut-être génial, mais s'il n'est pas compris, il ne vend pas. En 90 minutes d'analyse, je dissèque ta perception et je te livre le plan exact pour passer de l'ombre à l'autorité.",
    includes: [
      "Le Diagnostic Sans Filtre : Analyse complète de tes réseaux et de ton positionnement.",
      "La Feuille de Route 90 Jours : Un document PDF prêt à exécuter, sans jargon inutile.",
      "La Session 1:1 : 90 minutes d'appel pour tout décortiquer ensemble.",
      "Le Plan d'Action : Les angles à corriger en priorité pour arrêter de perdre du temps.",
    ],
    forWhom: "Pour obtenir un regard expert sans engagement long.",
    // Règles validées par Mendel le 2 déc. 2026 (détail dans les CGV)
    highlightTitle: "💡 GARANTIE ZÉRO RISQUE",
    highlightText:
      "Si, dans les 24 h qui suivent la séance et la remise de ta feuille de route, tu estimes que l'audit n'a pas répondu à ta préoccupation, je te rembourse. Et si tu passes à la formation ou au consulting dans les 7 jours, les 150 € sont déduits.",
    ctaLabel: "📅 Réserver mon Audit",
    pendingConditions: "moyens de paiement acceptés et devise de facturation",
  },
  {
    id: "formation",
    name: "La Méthode Dream Seller™",
    badge: "OUVERTURE FÉV.–MARS 2027",
    price: 350,
    priceLabel: "350 €",
    priceNote: "paiement unique — accès à vie · ouverture prévue en février–mars 2027",
    tagline: "La bibliothèque secrète des experts qui ne mendient plus de clients.",
    description:
      "Tu veux appliquer ma stratégie toi-même ? Voici les coulisses de mon cerveau : comment je transforme un contenu banal en machine à désir. Ce n'est pas de la théorie, c'est ma psychologie de l'attention, mise à nu.",
    // Validé par Mendel le 2 déc. 2026 : programme écrit dans Notion, communauté et mises à jour à vie existent
    includes: [
      "Le Programme Complet : marketing à 360° et psycho-marketing, écrit et structuré dans Notion.",
      "La Communauté Privée : Accès à mon cercle d'indépendants pour ne jamais rester seul.",
      "Mises à Jour à Vie : Chaque ajout au programme est inclus, sans rien payer de plus.",
    ],
    forWhom: "Devenir 100% autonome sur ta communication et attirer tes premiers clients sans dépendre d'une agence.",
    highlightTitle: "🔥 RÉSULTAT VISÉ",
    highlightText: "Devenir 100% autonome sur ta communication et attirer tes premiers clients sans dépendre d'une agence.",
    ctaLabel: "🔔 Me prévenir à l'ouverture",
    status: "waitlist",
    pendingConditions: "pas encore en vente : ouverture prévue en février–mars 2027 ; conditions de remboursement annoncées à l'ouverture",
  },
  {
    id: "consulting",
    name: "L'Architecture du Rêve™",
    badge: "PLACES LIMITÉES (5/mois)", // confirmé par Mendel le 2 déc. 2026
    price: 600,
    priceLabel: "À partir de 600 € / mois",
    priceNote: "Engagement 3 mois · réponse à ta candidature sous 24 h", // validé par Mendel le 2 déc. 2026
    tagline: "Je pose les fondations. Tu deviens inoubliable.",
    description:
      "Ne laisse plus jamais l'algorithme décider de ta valeur. Je deviens ton stratège personnel : on structure ton offre, on aligne ton image et on installe ton autorité pour que les clients viennent à toi avec le portefeuille déjà ouvert.",
    includes: [
      "Restructuration Totale : On aligne ton offre et ton image pour qu'ils respirent le premium.",
      "4 séances 1:1 par mois (une par semaine, de 2 à 3 heures) : on corrige tes angles et on valide tes scripts ensemble.",
      "Direction Artistique & Éditoriale : Je dicte la ligne de conduite de ta marque.",
      "Mindset d'Autorité : Préparation stratégique à la prise de parole pour assumer ton expertise.",
      "Le Réseau : Accès à mon cercle privé de visionnaires et d'entrepreneurs.",
    ],
    forWhom:
      "Pour les coachs et indépendants qui ont déjà une expertise, mais qui sont fatigués d'être vus comme 'un créateur de contenu de plus'.",
    highlightTitle: "🏆 POUR QUI ?",
    highlightText:
      "Pour les coachs et indépendants qui ont déjà une expertise, mais qui sont fatigués d'être vus comme 'un créateur de contenu de plus'.",
    footnote: "Appel de sélection gratuit avant tout engagement : si on ne matche pas, on ne commence pas.",
    ctaLabel: "📝 Postuler au Consulting",
    pendingConditions: "modalités de paiement mensuel, détail de la proposition",
  },
];

/**
 * Lien de réservation Chariow de l'audit (150 €) : calendrier 90 min + paiement.
 * Page produit (à partager sur LinkedIn) : https://gsmendsite.mychariow.shop/audit-dseller
 * Si ce lien est vidé, les boutons « Réserver mon audit » ouvrent Calendly.
 */
export const auditCheckoutUrl = "https://gsmendsite.mychariow.shop/audit-dseller/booking";

export const ctaLinks = {
  formation: "https://tally.so/r/ODoljA",
  consulting: "https://tally.so/r/RWGZlQ",
};

export type Testimonial = {
  name: string;
  role: string;
  hook: string; // extrait EXACT du texte du client
  content: string;
  initial: string;
  image?: string;
  validated: boolean; // true seulement si le client existe et a donné son accord écrit
};

export const testimonials: Testimonial[] = [
  {
    name: "Nana GUEHI",
    role: "Coach Formateur",
    hook: "“J’ai enfin l’impression d’avoir une image cohérente avec la valeur que j’apporte réellement.”",
    content:
      // Version retouchée le 2 déc. 2026 — validée par Mendel
      "Avant notre consulting, je postais tous les jours sans résultats : très peu de visibilité, très peu de ventes et énormément de frustration. Avec Mendel, j’ai compris que je créais du contenu pour informer… pas pour provoquer une décision. On a restructuré mon message, mes offres et ma manière de raconter mon expertise. Résultat en un mois : +400 abonnés qualifiés, 17 demandes d’informations et 5 nouvelles ventes de ma formation premium. Mais surtout, j’ai enfin l’impression d’avoir une image cohérente avec la valeur que j’apporte réellement.",
    initial: "NG",
    image: "/images/nana-guehi.webp",
    validated: true,
  },
  {
    name: "Augustin AMOUSSOU",
    role: "Freelance & Manager de FINX CORPORATION",
    hook: "“La différence était violente.”",
    content:
      "Je vais être honnête… Avant de travailler avec toi, nos événements étaient “propres”, mais sans vraie énergie autour. On faisait des affiches, quelques publications et on espérait remplir la salle. Cette fois-ci, on a travaillé la narration, l’attente, la psychologie des participants… et la différence était violente. Les gens parlaient de l’événement avant même le jour J. On a eu des inscriptions qu’on n’avait jamais vues auparavant. Le jour de l’événement, plusieurs participants nous ont dit : “On avait l’impression de ne pas pouvoir manquer ça.” Et honnêtement, ça a changé notre façon de voir la communication événementielle.",
    initial: "AA",
    image: "/images/augustin-amoussou.webp",
    validated: true,
  },
  {
    name: "Dieudonné ZANNOU",
    role: "Responsable Marketing",
    hook: "“Nos prises de rendez-vous ont augmenté.”",
    content:
      "On cherchait quelqu’un capable de nous aider à clarifier notre communication parce qu’on attirait beaucoup de visibilité… mais peu de vrais prospects. Le consulting nous a permis d’identifier exactement où notre message bloquait. Après les ajustements, nos prises de rendez-vous ont augmenté et nos contenus sont devenus beaucoup plus impactants. Très bonne compréhension stratégique.",
    initial: "DZ",
    image: "/images/dieudonne-zannou.webp",
    validated: true,
  },
  {
    name: "Marion SOUZA",
    role: "Graphiste PRO & Manager Branding For All",
    hook: "“Franchement, tu as géré. Félicitations à nous !”",
    // Version retouchée le 2 déc. 2026 — validée par Mendel
    content: "Ah Mendel, t’es ouf ! Je ne sais même pas quoi te dire… Franchement, tu as géré. Félicitations à nous !",
    initial: "MS",
    image: "/images/marion-souza.webp",
    validated: true,
  },
  {
    name: "Mathieu Dubois",
    role: "Organisateur d'Événements",
    hook: "“Plus de 230 inscriptions.”",
    content:
      "Sur notre précédent événement, on avait eu environ 80 participants. Cette fois-ci, après avoir appliqué la stratégie de communication proposée : plus de 230 inscriptions, énorme engagement sur les publications, plusieurs partenaires qui nous ont contactés eux-mêmes. On a surtout remarqué une chose : les gens étaient déjà “chauffés” avant même l’ouverture des portes. L’événement avait déjà une aura avant d’exister physiquement.",
    initial: "MD",
    validated: true, // client réel, confirmé par Mendel le 2 déc. 2026
  },
  {
    name: "Sarah Lemoine",
    role: "Freelance Créative",
    hook: "“Mes prix sont moins discutés.”",
    content:
      "Je ne vais même pas mentir 😭 Je pensais déjà “bien communiquer”. Mais après notre séance, j’ai compris que je montrais seulement ce que je faisais… sans créer de perception forte autour de moi. Depuis qu’on a appliqué les changements : mes posts performent mieux, les gens me prennent plus au sérieux, mes prix sont moins discutés. Ça paraît simple quand tu expliques, mais le déclic est énorme.",
    initial: "SL",
    validated: true, // client réel, confirmé par Mendel le 2 déc. 2026
  },
  {
    name: "Jean-Baptiste Akoto",
    role: "Coach Accompagnateur",
    hook: "“J’ai même récupéré d’anciens prospects qui étaient silencieux depuis longtemps.”",
    content:
      "Tu sais ce qui m’a marqué ? Tu n’as pas essayé de me transformer en quelqu’un d’autre. Tu m’as juste montré comment rendre visible ce qui existait déjà. Avant, j’avais l’impression d’être “bon”, mais invisible. Aujourd’hui, les gens comprennent immédiatement mon positionnement quand ils tombent sur ma page. Et ça change tout. J’ai même récupéré d’anciens prospects qui étaient silencieux depuis longtemps.",
    initial: "JA",
    validated: true, // client réel, confirmé par Mendel le 2 déc. 2026
  },
  {
    name: "Koffi Mensah",
    role: "Consultant d'Entreprise",
    hook: "“On a compris comment faire en sorte que les bonnes personnes nous prennent au sérieux.”",
    content:
      "Honnêtement, au début j’étais sceptique. Je voyais beaucoup de personnes parler de branding et de communication sans réel impact business derrière. Mais là, j’ai apprécié le fait que tout soit lié à la perception, à la confiance et à la conversion. On n’a pas juste “embelli” notre image. On a compris comment faire en sorte que les bonnes personnes nous prennent au sérieux. Et ça, ça vaut énormément aujourd’hui.",
    initial: "KM",
    validated: true, // client réel, confirmé par Mendel le 2 déc. 2026
  },
];

/** Études de cas. validated: false = chiffres à confirmer avec une preuve (capture, lien). */
// Mis à jour le 2 déc. 2026 (15 h) à partir de la « banque d'histoires » de Mendel, y compris les rapports Savoir-Faire.
// validated = Mendel confirme les chiffres. public = affiché sur le site (section « Résultats »), sous le nom displayName.
// Tant qu'un client n'a pas donné son accord pour être cité, displayName reste anonyme.
// Données internes des clients (budgets, taux de réponse, coûts…) : JAMAIS sur le site.
export type CaseStudy = {
  name: string;
  displayName: string;
  sector: string;
  role: string;
  before: string;
  after: string;
  summary: string;
  validated: boolean;
  public: boolean;
};

export const cases: CaseStudy[] = [
  {
    name: "Savoir-Faire (centre de formation professionnelle)",
    displayName: "Un centre de formation professionnelle (8 centres)",
    sector: "Formation",
    role: "Consultant en stratégie marketing et acquisition : formation de toute l'équipe communication, recommandations, puis diagnostic et plan stratégique.",
    before: "294 inscriptions à la rentrée de juillet 2026, après une forte baisse",
    after: "885 inscriptions à la rentrée de septembre, environ 3 fois plus : un travail d'équipe",
    summary: "de 294 inscriptions (rentrée de juillet 2026) à 885 (rentrée de septembre), environ 3 fois plus ; 1 569 inscriptions en septembre et octobre. Travail d'équipe : Mendel a formé l'équipe communication et fait les recommandations",
    validated: true,
    public: true,
  },
  {
    name: "Students Talents Awards (agence de communication)",
    displayName: "Un événement étudiant porté par une agence",
    sector: "Événementiel",
    role: "Refonte de la communication et du programme en un mois.",
    before: "Zéro pass vendu après des mois de communication, événement reporté",
    after: "Salle d'hôtel pleine à Cotonou : plus de 300 participants",
    summary: "zéro pass vendu après des mois de communication ; en un mois de refonte des messages et du programme, plus de 300 participants",
    validated: true,
    public: true,
  },
  {
    name: "Akati",
    displayName: "Une maison d'édition de romance",
    sector: "Édition",
    role: "Stratégie et contenus de la page.",
    before: "Page dormante de moins de 5 000 abonnés",
    after: "Plus de 13 000 abonnés en 2 mois, surtout sans publicité",
    summary: "page dormante de moins de 5 000 abonnés passée à plus de 13 000 en 2 mois, surtout en organique",
    validated: true,
    public: true,
  },
  {
    name: "Festi Food",
    displayName: "Festi Food (événement que j'ai cofondé)",
    sector: "Événementiel",
    role: "Cofondateur, stratégie de communication.",
    before: "Un événement qui n'existait pas, des budgets serrés",
    after: "Plus de 600 participants dès la 1re édition, sans publicité, plus de 20 partenaires",
    summary: "1re édition : plus de 600 participants en un à deux mois de communication, sans publicité, plus de 20 partenaires ; plus de 1 000 participants cumulés sur 3 éditions",
    validated: true,
    public: true,
  },
  {
    name: "Blockchain Bénin",
    displayName: "Une ONG tech",
    sector: "Tech",
    role: "Responsable communication : plan de communication, direction de l'équipe.",
    before: "Un club à lancer et un public à convaincre",
    after: "Un événement international de plus de 1 000 personnes et plus de 7 meetups de plus de 100 participants",
    summary: "événement international de plus de 1 000 personnes et plus de 7 meetups de plus de 100 participants chacun",
    validated: true,
    public: true,
  },
  {
    name: "Nana Guehi — Sublime Amour",
    displayName: "Une coach (offre premium)",
    sector: "Coaching",
    role: "Message, offres et prospection sur ses réseaux et messageries : approche selon le profil, relances quotidiennes, reporting chaque lundi.",
    before: "Une coach qui publiait sans que ses publications se transforment en clientes",
    after: "Au moins 3 nouvelles clientes en quelques semaines, plus de 10 000 € de chiffre d'affaires",
    summary: "message, offres et prospection sur ses réseaux et messageries : au moins 3 nouvelles clientes en quelques semaines, plus de 10 000 € de chiffre d'affaires pour la coach",
    validated: true, // validé par Mendel le 2 déc. 2026 (15 h 30), avec le témoignage de Nana tel quel
    public: true,
  },

  {
    name: "Create or Die",
    displayName: "Create or Die (projet culturel)",
    sector: "Culture",
    role: "Responsable communication et partenariats.",
    before: "Page Facebook à 0",
    after: "Plus de 3 000 abonnés en 2 à 3 semaines",
    summary: "page Facebook de 0 à plus de 3 000 abonnés en 2 à 3 semaines",
    validated: true,
    public: false,
  },
  {
    name: "La Voix des Normaliens",
    displayName: "Un média étudiant",
    sector: "Média",
    role: "Secrétaire puis directeur de publication.",
    before: "Moins de 1 000 abonnés",
    after: "Environ 3 000 abonnés, référence du centre universitaire",
    summary: "de moins de 1 000 à environ 3 000 abonnés, devenu la référence du centre universitaire",
    validated: true,
    public: false,
  },
];

export const faq = [
  {
    question: "C'est quoi un « Vendeur de Rêve » ?",
    answer:
      "C'est quelqu'un qui ne se contente pas de vendre un produit ou un service, mais qui vend une transformation, une vision, un futur désirable. Mon rôle est de t'aider à présenter ton expertise pour qu'elle donne envie à tes clients.",
  },
  {
    question: "Quels réseaux sociaux couvres-tu ?",
    answer:
      "Instagram, LinkedIn et TikTok. Chaque réseau a ses propres codes et nous adaptons la stratégie en conséquence.",
  },
  {
    question: "Comment se passe l’audit ?",
    answer:
      "Tu réserves et tu paies ton audit en ligne (150 €), puis tu choisis ton créneau. On se retrouve 90 minutes en visio : j’analyse tes réseaux et ton positionnement, et je te remets ta feuille de route sur 90 jours. Si l’audit ne répond pas à ta préoccupation, tu as 24 h pour me le dire : je te rembourse.",
  },
  {
    question: "Et si je veux le consulting directement ?",
    answer:
      "Tu remplis la candidature : je te réponds sous 24 h. Si ton projet correspond, on fait un appel de sélection gratuit avant tout engagement. Si on ne matche pas, on ne commence pas.",
  },
  {
    question: "Combien de temps avant de voir des résultats ?",
    answer:
      "Ça dépend de ton point de départ, de ton offre et de ta régularité : je ne promets pas de délai. Je te donne une estimation réaliste après avoir vu ta situation, lors de l'appel ou de l'audit.",
  },
  {
    question: "Est-ce que tu gères mes comptes à ma place ?",
    answer:
      "Non. Je suis consultant, pas prestataire : je t’apprends et je t’accompagne pour que ta communication attire des clients, mais je ne publie pas à ta place. C’est pensé pour les indépendants, les coachs et les centres de formation qui veulent garder la main sur leur image.",
  },
  {
    question: "Est-ce que ça marche pour mon secteur ?",
    answer:
      "J’ai travaillé avec des coachs, des indépendants, des centres de formation, des événements et des startups. Si tu as une expertise et une audience (même petite), oui. Si tu vends un produit physique sans histoire, non : je ne suis pas le bon choix. Je préfère te le dire avant.",
  },
  {
    question: "Combien coûte un accompagnement ?",
    answer:
      "L’audit est à 150 €, le consulting 1:1 démarre à 600 €/mois (engagement 3 mois) et la formation à 350 € ouvrira en février–mars 2027. Si tu hésites, commence par l’audit : les 150 € sont déduits si tu passes à la suite dans les 7 jours.",
  },
  {
    question: "Comment se passe une collaboration à distance ?",
    answer:
      "Tout se fait en ligne : séances en visio (Google Meet ou Zoom) et documents partagés. Les séances se calent sur un créneau qui convient à nos deux fuseaux horaires. Pour l’audit, les créneaux s’affichent dans ton fuseau horaire.",
  },
];

export const legal = {
  editor: {
    name: person.name,
    status: "Consultant indépendant — Bénin",
    // [À COMPLÉTER] numéro IFU ou RCCM si vous en avez un
    registration: "",
  },
  host: {
    name: "Netlify, Inc.",
    address: "101 2nd Street, San Francisco, CA 94105, États-Unis", // source : contrat Netlify (netlify.com/legal)
    url: "https://www.netlify.com",
  },
  lastUpdated: "2 décembre 2026",
};

/** Pages du site (pour le pré-rendu, le sitemap et les balises de titre). */
export const pages = [
  {
    path: "/",
    title: "Mendel Gbekou — Consultant Social Media Marketing & Acquisition | The Dream Seller",
    description:
      "Consultant social media marketing & acquisition pour indépendants, coachs et centres de formation : audit et consulting 1:1 pour transformer ton audience LinkedIn et Instagram en clients. Par Mendel Gbekou.",
    priority: "1.0",
  },
  {
    path: "/audit",
    title: "Audit réseaux sociaux pour coachs et indépendants (150 €) | The Dream Seller",
    description:
      "90 minutes en visio avec Mendel Gbekou pour comprendre pourquoi ton contenu ne vend pas, et une feuille de route 90 jours. 150 €, remboursé si l'audit ne répond pas à ta préoccupation.",
    priority: "0.9",
    breadcrumb: "L'Audit",
  },
  {
    path: "/consulting",
    title: "Consulting social media 1:1 pour coachs et indépendants | The Dream Seller",
    description:
      "Accompagnement 1:1 de 3 mois avec Mendel Gbekou : offre, image, message et prospection. Une séance par semaine, 5 places par mois. À partir de 600 €/mois.",
    priority: "0.9",
    breadcrumb: "Le Consulting",
  },
  {
    path: "/formation",
    title: "La Méthode Dream Seller : formation social media (liste d'attente) | The Dream Seller",
    description:
      "La formation de Mendel Gbekou pour devenir autonome sur ta communication et attirer tes premiers clients. Ouverture prévue en février–mars 2027 : inscris-toi sur la liste d'attente.",
    priority: "0.7",
    breadcrumb: "La Formation",
  },
  {
    path: "/resultats",
    title: "Résultats et études de cas | Mendel Gbekou, The Dream Seller",
    description:
      "Inscriptions multipliées par 3 pour un centre de formation, 300+ participants pour un événement, nouvelles clientes pour une coach : les résultats réels des projets de Mendel Gbekou.",
    priority: "0.8",
    breadcrumb: "Résultats",
  },
  {
    path: "/a-propos",
    title: "À propos de Mendel Gbekou, consultant social media | The Dream Seller",
    description:
      "Fils d'enseignants, journaliste, formateur, puis consultant : le parcours de Mendel Gbekou et pourquoi il a appelé sa marque The Dream Seller.",
    priority: "0.7",
    breadcrumb: "À propos",
  },
  {
    path: "/mentions-legales",
    title: "Mentions légales | The Dream Seller",
    description: "Éditeur, hébergeur et contact du site dseller.site, de Mendel Gbekou.",
    priority: "0.2",
  },
  {
    path: "/conditions-generales-de-vente",
    title: "Conditions générales de vente | The Dream Seller",
    description: "Conditions de l'audit, du consulting et de la formation de Mendel Gbekou (The Dream Seller) : prix, remboursement, engagement.",
    priority: "0.3",
  },
  {
    path: "/confidentialite",
    title: "Politique de confidentialité et cookies | The Dream Seller",
    description: "Quelles données dseller.site et l'assistante Iris collectent, pourquoi, et comment exercer vos droits.",
    priority: "0.2",
  },
];


/**
 * Section « Comment on travaille ensemble » + « Pour qui / pas pour qui » + « À distance ».
 * Rédigé à partir des réponses de Mendel du 2 déc. 2026 (14 h 06). Pas de nom de méthode : c'est voulu.
 */
export const howWeWork = {
  intro:
    "Je n'ai pas donné de nom ronflant à ma méthode. J'ai été formé à l'enseignement, et je travaille comme un pédagogue : d'abord comprendre ta situation, ensuite t'expliquer, puis avancer avec toi, étape par étape.",
  paths: [
    {
      title: "Tu sais déjà ce que tu veux : l'audit",
      steps: [
        "Tu choisis ton créneau de 90 minutes et tu règles l'audit en ligne.",
        "On fait la séance en visio : j'analyse tes réseaux et ton positionnement avec toi.",
        "Tu reçois ta feuille de route 90 jours, prête à exécuter.",
        "Si tu veux aller plus loin dans les 7 jours, les 150 € sont déduits.",
      ],
    },
    {
      title: "Tu veux être accompagné : le consulting",
      steps: [
        "Tu envoies ta candidature. Je te réponds sous 24 h.",
        "Appel de sélection gratuit de 20 à 30 minutes : ton problème, tes ambitions, le temps que tu peux y consacrer chaque semaine. Tu ne paies rien à ce stade.",
        "Si on est d'accord sur l'essentiel, on cale ton programme ensemble. Sinon, je te le dis franchement.",
        "Pendant 3 mois : une séance 1:1 par semaine, de 2 à 3 heures, pour avancer sur ton projet.",
      ],
    },
  ],
  forWho: [
    "Tu es indépendant, coach, consultant ou tu diriges un centre de formation.",
    "Tu connais ton problème et tu veux vraiment le régler.",
    "Tu es prêt à investir ton temps, ton argent et ton énergie, pas seulement l'un des trois.",
    "Tu es honnête avec tes clients et tu veux construire une image qui dure.",
  ],
  notForWho: [
    "Tu veux des résultats en quelques jours, sans effort.",
    "Tu as le budget, mais pas de temps à consacrer au travail chaque semaine.",
    "Tu refuses par principe les leviers dont ton objectif a besoin, comme la publicité ou l'IA.",
    "Tu cherches quelqu'un pour publier à ta place : je suis consultant, pas gestionnaire de comptes.",
    "Ton vrai blocage est la conception de ton produit ou la vente en rendez-vous (closing). Je te le dirai, et je peux t'orienter vers quelqu'un de mieux placé.",
  ],
  remote: [
    { title: "Tout en visio", text: "Les séances se font en visio (Google Meet ou Zoom), où que tu sois dans le monde." },
    { title: "Ton fuseau horaire", text: "Je suis au Bénin (UTC+1). On choisit un créneau qui convient à nos deux fuseaux." },
    { title: "Réponse sous 24 h", text: "Candidature ou question : tu as une réponse sous 24 h." },
    { title: "Peu de places", text: "5 places de consulting par mois, pour garder du temps pour chacun." },
  ],
};

/**
 * Grille de prix en dollars pour les visiteurs anglophones (validée par Mendel le 2 déc. 2026).
 * Grille fixe, arrondie : à revoir seulement si le taux euro/dollar bouge de plus de 10 %.
 */
export const usdPrices = {
  audit: { price: 169, label: "$169" },
  formation: { price: 390, label: "$390" },
  consulting: { price: 690, label: "From $690 / month" },
} as const;
