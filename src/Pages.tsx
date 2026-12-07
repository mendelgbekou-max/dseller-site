import React, { ReactNode } from "react";
import { ArrowRight, Check, X, CalendarCheck, FileText, Bell, Quote } from "lucide-react";
import App, { FAQItem, TestimonialCard, WaitlistForm, type PageCtx } from "./App";
import { CaseStudies } from "./components/CaseStudies";
import {
  offers,
  faq,
  cases,
  ctaLinks,
  howWeWork,
  person,
  stats,
  testimonials,
  type Offer,
} from "./content/facts";

/* ------------------------------------------------------------------ */
/* Blocs communs                                                       */
/* ------------------------------------------------------------------ */

const Section = ({ id, children, tinted = false }: { id?: string; children: ReactNode; tinted?: boolean }) => (
  <section id={id} className={`py-16 sm:py-24 relative ${tinted ? "bg-zinc-900/30" : ""}`}>
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="text-2xl sm:text-4xl font-bold text-white mb-8 text-center">{children}</h2>
);

const Breadcrumb = ({ label }: { label: string }) => (
  <nav aria-label="Fil d'Ariane" className="text-xs text-gray-400 mb-6">
    <a href="/" className="hover:text-white">Accueil</a>
    <span className="mx-2" aria-hidden="true">/</span>
    <span className="text-gray-300">{label}</span>
  </nav>
);

const PageHero = ({
  label,
  kicker,
  title,
  subtitle,
  children,
}: {
  label: string;
  kicker: string;
  title: ReactNode;
  subtitle: string;
  children?: ReactNode;
}) => (
  <header className="relative overflow-hidden pt-32 sm:pt-40 pb-16 sm:pb-20 border-b border-white/10 bg-grid">
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[420px] h-[420px] bg-orange-500/15 blur-[120px] rounded-full" />
    </div>
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <Breadcrumb label={label} />
      <p className="text-orange-400 font-bold uppercase tracking-widest text-xs sm:text-sm mb-4">{kicker}</p>
      <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.05] mb-6">{title}</h1>
      <p className="text-base sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed mb-8">{subtitle}</p>
      {children}
    </div>
  </header>
);

const PrimaryButton = ({
  href,
  onClick,
  children,
  external = false,
}: {
  href?: string;
  onClick?: (e: any) => void;
  children: ReactNode;
  external?: boolean;
}) => {
  const cls =
    "inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-base shadow-lg shadow-orange-500/25 transition-colors cursor-pointer";
  return href ? (
    <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={onClick}>
      {children}
    </a>
  ) : (
    <button type="button" className={cls} onClick={onClick}>
      {children}
    </button>
  );
};

const SecondaryLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white/5 hover:bg-white/10 text-white font-bold text-sm border border-white/10 transition-colors"
  >
    {children}
  </a>
);

const FaqBlock = ({ questions }: { questions: string[] }) => {
  const items = questions
    .map((q) => faq.find((f) => f.question === q))
    .filter(Boolean) as { question: string; answer: string }[];
  if (!items.length) return null;
  return (
    <Section id="faq-page">
      <H2>Questions fréquentes</H2>
      <div className="max-w-3xl mx-auto space-y-4">
        {items.map((f) => (
          <FAQItem key={f.question} question={f.question} answer={f.answer} />
        ))}
      </div>
    </Section>
  );
};

const ProofStrip = ({ names }: { names: string[] }) => {
  const shown = names
    .map((n) => cases.find((c) => c.name === n && c.validated && c.public))
    .filter(Boolean) as typeof cases;
  if (!shown.length) return null;
  return (
    <Section tinted>
      <H2>
        Des résultats, <span className="text-gradient">pas des promesses</span>
      </H2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shown.map((c) => (
          <article key={c.name} className="p-6 rounded-3xl bg-white/5 border border-white/10">
            <p className="text-[11px] uppercase tracking-widest text-orange-400 font-bold mb-2">{c.sector}</p>
            <h3 className="text-base font-bold text-white mb-3">{c.displayName}</h3>
            {c.before && <p className="text-sm text-gray-400 mb-2">Avant · {c.before}</p>}
            <p className="text-sm text-white flex gap-2">
              <ArrowRight className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{c.after}</span>
            </p>
          </article>
        ))}
      </div>
      <p className="text-center mt-8">
        <a href="/resultats" className="text-orange-400 font-bold hover:text-orange-300 inline-flex items-center gap-1">
          Voir tous les résultats <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </p>
    </Section>
  );
};

const QuoteOf = ({ name }: { name: string }) => {
  const t = testimonials.find((x) => x.validated && x.name.toLowerCase().includes(name.toLowerCase()));
  if (!t) return null;
  return (
    <Section>
      <figure className="max-w-3xl mx-auto text-center">
        <Quote className="w-10 h-10 text-orange-500 mx-auto mb-6" aria-hidden="true" />
        <blockquote className="text-lg sm:text-2xl text-white leading-relaxed font-medium">{t.content}</blockquote>
        <figcaption className="mt-6 text-sm text-gray-400">
          <span className="text-white font-bold">{t.name}</span> · {t.role}
        </figcaption>
      </figure>
    </Section>
  );
};

const FinalCta = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <Section tinted>
    <div className="max-w-3xl mx-auto text-center p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-orange-500/10 to-transparent border border-orange-500/20">
      <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">{title}</h2>
      <p className="text-gray-300 mb-8 leading-relaxed">{text}</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">{children}</div>
    </div>
  </Section>
);

const IncludesList = ({ offer }: { offer: Offer }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {offer.includes.map((item) => {
      const [head, ...rest] = item.split(" : ");
      return (
        <div key={item} className="p-5 rounded-2xl bg-white/5 border border-white/10 flex gap-3">
          <Check className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-gray-300 leading-relaxed">
            {rest.length ? (
              <>
                <span className="text-white font-bold">{head}</span> : {rest.join(" : ")}
              </>
            ) : (
              item
            )}
          </p>
        </div>
      );
    })}
  </div>
);

const Steps = ({ steps }: { steps: string[] }) => (
  <ol className="max-w-3xl mx-auto space-y-5">
    {steps.map((step, n) => (
      <li key={n} className="flex gap-4 p-5 rounded-2xl bg-white/5 border border-white/10">
        <span
          aria-hidden="true"
          className="shrink-0 w-9 h-9 rounded-full bg-orange-500 text-black font-black flex items-center justify-center"
        >
          {n + 1}
        </span>
        <p className="text-gray-200 leading-relaxed pt-1.5">{step}</p>
      </li>
    ))}
  </ol>
);

const offerById = (id: string) => offers.find((o) => o.id === id)!;

/* ------------------------------------------------------------------ */
/* /audit                                                              */
/* ------------------------------------------------------------------ */

const AuditContent = ({ bookAudit }: PageCtx) => {
  const offer = offerById("audit");
  return (
    <main>
      <PageHero
        label="L'Audit"
        kicker={`${offer.badge} · ${offer.priceLabel}`}
        title={
          <>
            {offer.name}
            <span className="block text-gradient text-3xl sm:text-5xl mt-3">{offer.tagline}</span>
          </>
        }
        subtitle={offer.description}
      >
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <PrimaryButton onClick={bookAudit}>
            <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Réserver mon audit · {offer.priceLabel}
          </PrimaryButton>
          <SecondaryLink href="#deroule">Comment ça se passe ?</SecondaryLink>
        </div>
        <p className="text-xs text-gray-400 mt-4">{offer.priceNote}</p>
      </PageHero>

      <Section>
        <H2>Ce que tu reçois</H2>
        <IncludesList offer={offer} />
      </Section>

      <Section id="deroule" tinted>
        <H2>Comment ça se passe</H2>
        <Steps steps={howWeWork.paths[0].steps} />
      </Section>

      <Section>
        <div className="max-w-3xl mx-auto p-8 rounded-3xl bg-orange-500/5 border border-orange-500/30">
          <p className="text-orange-400 font-black tracking-widest text-sm mb-3">{offer.highlightTitle}</p>
          <p className="text-gray-200 text-lg leading-relaxed">{offer.highlightText}</p>
        </div>
      </Section>

      <ProofStrip
        names={[
          "Students Talents Awards (agence de communication)",
          "Nana Guehi — Sublime Amour",
          "Akati",
        ]}
      />

      <FaqBlock
        questions={[
          "Comment se passe l’audit ?",
          "Combien coûte un accompagnement ?",
          "Quels réseaux sociaux couvres-tu ?",
          "Comment se passe une collaboration à distance ?",
        ]}
      />

      <FinalCta
        title="90 minutes pour savoir quoi corriger en premier"
        text="Tu repars avec ton diagnostic, ta feuille de route 90 jours et un plan d'action clair. Si l'audit ne répond pas à ta préoccupation, tu es remboursé."
      >
        <PrimaryButton onClick={bookAudit}>
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Réserver mon audit · {offer.priceLabel}
        </PrimaryButton>
      </FinalCta>
    </main>
  );
};

/* ------------------------------------------------------------------ */
/* /consulting                                                         */
/* ------------------------------------------------------------------ */

const ConsultingContent = ({ bookAudit }: PageCtx) => {
  const offer = offerById("consulting");
  return (
    <main>
      <PageHero
        label="Le Consulting"
        kicker={`${offer.badge} · ${offer.priceLabel}`}
        title={
          <>
            {offer.name}
            <span className="block text-gradient text-3xl sm:text-5xl mt-3">{offer.tagline}</span>
          </>
        }
        subtitle={offer.description}
      >
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <PrimaryButton href={ctaLinks.consulting} external>
            <FileText className="w-5 h-5" aria-hidden="true" /> Postuler au consulting
          </PrimaryButton>
          <SecondaryLink href="#pour-qui">Est-ce pour moi ?</SecondaryLink>
        </div>
        <p className="text-xs text-gray-400 mt-4">{offer.priceNote}</p>
      </PageHero>

      <Section>
        <H2>Ce que comprend l'accompagnement</H2>
        <IncludesList offer={offer} />
        {offer.footnote && <p className="text-center text-sm text-gray-400 mt-8 italic">{offer.footnote}</p>}
      </Section>

      <Section tinted>
        <H2>Comment ça se passe</H2>
        <Steps steps={howWeWork.paths[1].steps} />
      </Section>

      <Section id="pour-qui">
        <H2>Est-ce qu'on est faits pour travailler ensemble ?</H2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-orange-500/5 border border-orange-500/30">
            <h3 className="text-lg font-bold text-white mb-5">C'est pour toi si…</h3>
            <ul className="space-y-4">
              {howWeWork.forWho.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-gray-200">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10">
            <h3 className="text-lg font-bold text-white mb-5">Ce n'est pas pour toi si…</h3>
            <ul className="space-y-4">
              {howWeWork.notForWho.map((item) => (
                <li key={item} className="flex gap-3">
                  <X className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-gray-300">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tinted>
        <H2>Travailler avec moi à distance</H2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {howWeWork.remote.map((r) => (
            <div key={r.title} className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-white font-bold mb-1">{r.title}</p>
              <p className="text-sm text-gray-400">{r.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <ProofStrip
        names={[
          "Savoir-Faire (centre de formation professionnelle)",
          "Nana Guehi — Sublime Amour",
          "Students Talents Awards (agence de communication)",
        ]}
      />

      <FaqBlock
        questions={[
          "Et si je veux le consulting directement ?",
          "Combien de temps avant de voir des résultats ?",
          "Est-ce que tu gères mes comptes à ma place ?",
          "Est-ce que ça marche pour mon secteur ?",
          "Comment se passe une collaboration à distance ?",
        ]}
      />

      <FinalCta
        title="5 places par mois"
        text="Envoie ta candidature : je te réponds sous 24 h. L'appel de sélection est gratuit, et si on ne matche pas, on ne commence pas. Tu préfères commencer petit ? L'audit est fait pour ça."
      >
        <PrimaryButton href={ctaLinks.consulting} external>
          <FileText className="w-5 h-5" aria-hidden="true" /> Postuler au consulting
        </PrimaryButton>
        <button
          type="button"
          onClick={bookAudit}
          className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white/5 hover:bg-white/10 text-white font-bold text-sm border border-white/10 cursor-pointer"
        >
          Commencer par l'audit (150 €)
        </button>
      </FinalCta>
    </main>
  );
};

/* ------------------------------------------------------------------ */
/* /formation                                                          */
/* ------------------------------------------------------------------ */

const FormationContent = ({ bookAudit }: PageCtx) => {
  const offer = offerById("formation");
  return (
    <main>
      <PageHero
        label="La Formation"
        kicker={offer.badge}
        title={
          <>
            {offer.name}
            <span className="block text-gradient text-3xl sm:text-5xl mt-3">{offer.tagline}</span>
          </>
        }
        subtitle={offer.description}
      >
        <div className="max-w-md mx-auto p-6 rounded-3xl bg-white/5 border border-white/10 text-left">
          <p className="text-white font-bold mb-1 flex items-center gap-2">
            <Bell className="w-4 h-4 text-orange-400" aria-hidden="true" /> Pas encore ouverte
          </p>
          <p className="text-sm text-gray-400 mb-4">
            Ouverture prévue en février–mars 2027, au prix de {offer.priceLabel}. Laisse ton e-mail : tu seras prévenu en
            premier.
          </p>
          <WaitlistForm offerName={offer.name} />
        </div>
      </PageHero>

      <Section>
        <H2>Ce que contiendra la formation</H2>
        <IncludesList offer={offer} />
      </Section>

      <Section tinted>
        <div className="max-w-3xl mx-auto p-8 rounded-3xl bg-orange-500/5 border border-orange-500/30">
          <p className="text-orange-400 font-black tracking-widest text-sm mb-3">{offer.highlightTitle}</p>
          <p className="text-gray-200 text-lg leading-relaxed">{offer.highlightText}</p>
        </div>
      </Section>

      <FaqBlock
        questions={["C'est quoi un « Vendeur de Rêve » ?", "Combien coûte un accompagnement ?", "Est-ce que ça marche pour mon secteur ?"]}
      />

      <FinalCta
        title="Tu ne veux pas attendre février ?"
        text="L'audit te donne dès maintenant ton diagnostic et ta feuille de route 90 jours. Et si tu prends la formation ou le consulting dans les 7 jours, les 150 € sont déduits."
      >
        <PrimaryButton onClick={bookAudit}>
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Réserver mon audit · 150 €
        </PrimaryButton>
      </FinalCta>
    </main>
  );
};

/* ------------------------------------------------------------------ */
/* /resultats                                                          */
/* ------------------------------------------------------------------ */

const ResultsContent = ({ bookAudit, Reveal }: PageCtx) => {
  const shownTestimonials = testimonials.filter((t) => t.validated);
  return (
    <main>
      <PageHero
        label="Résultats"
        kicker="Preuves"
        title={
          <>
            Ce que mon travail <span className="text-gradient">a produit</span>
          </>
        }
        subtitle="Des projets réels, des chiffres arrondis à la baisse, et à chaque fois ce qui relève de mon rôle. Les noms des clients sont communiqués sur demande, avec leur accord."
      />
      <CaseStudies Reveal={Reveal} showHeader={false} />

      <Section tinted>
        <H2>
          Ce qu'ils en <span className="text-gradient">disent</span>
        </H2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {shownTestimonials.map((t) => (
            <TestimonialCard key={t.name} {...t} />
          ))}
        </div>
      </Section>

      <FinalCta
        title="Et toi, par où commencer ?"
        text="L'audit pour un diagnostic et un plan clair en 90 minutes. Le consulting pour être accompagné pendant 3 mois."
      >
        <PrimaryButton onClick={bookAudit}>
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Réserver mon audit · 150 €
        </PrimaryButton>
        <SecondaryLink href="/consulting">Découvrir le consulting</SecondaryLink>
      </FinalCta>
    </main>
  );
};

/* ------------------------------------------------------------------ */
/* /a-propos                                                           */
/* ------------------------------------------------------------------ */

// Récit tiré de la « Banque d'histoires de Mendel GBEKOU » (projet IRIS). Clients non autorisés : anonymes.
const story: { title: string; text: string[] }[] = [
  {
    title: "D'où je viens",
    text: [
      "Je viens d'une famille d'enseignants. Mon père finissait l'école à 17 h. Un quart d'heure plus tard, il était sur sa moto, en route pour le champ, où il cultivait du maïs et du piment pour faire tenir le budget.",
      "C'est là que j'ai compris une chose : on n'entreprend pas pour le luxe. On entreprend pour ne plus voir les siens s'épuiser.",
    ],
  },
  {
    title: "Apprendre sans argent",
    text: [
      "À 16 ans, sur Facebook, je voyais des jeunes de mon âge afficher des voitures, des voyages à Dubaï, des formations à prix d'or. Je n'avais pas de quoi les payer.",
      "Alors j'ai appris seul, avec des vidéos gratuites. Ça m'a obligé à comprendre au lieu d'imiter. C'est sans doute la meilleure chose qui me soit arrivée.",
    ],
  },
  {
    title: "Mon premier client, mon premier échec",
    text: [
      "En 2021, j'ai promis à un gérant de bar des milliers d'abonnés en un mois. Un mois plus tard, la promesse n'était pas tenue, et le contrat a été rompu.",
      "J'en ai gardé une règle : je ne promets jamais d'abonnés. Je promets un travail sérieux, des choix expliqués et des résultats qu'on peut mesurer.",
    ],
  },
  {
    title: "Du journalisme à la stratégie",
    text: [
      "Pendant mes études, je me suis formé au journalisme. Je suis entré comme secrétaire dans le média étudiant de mon université, et j'en suis devenu le directeur de publication en environ un an. La page est passée de moins de 1 000 à environ 3 000 abonnés, et le média est devenu la référence du campus.",
      "Avant de partir, j'ai formé ceux qui allaient me remplacer. Un travail qui ne tient pas sans soi n'est pas fini.",
    ],
  },
  {
    title: "L'enseignant que je suis resté",
    text: [
      "Diplômé en 2024, j'ai enseigné dans un lycée technique agricole. J'ai fini par quitter l'enseignement pour le marketing, mais je n'ai jamais arrêté d'enseigner : en trois mois, j'ai formé une centaine de personnes au community management, sur trois cohortes.",
      "C'est de là que vient ma façon de travailler : comprendre ta situation, t'expliquer, puis avancer avec toi, étape par étape.",
    ],
  },
  {
    title: "Sur le terrain",
    text: [
      "Depuis, j'ai occupé le rôle de stratège, de responsable communication ou de consultant sur des projets très différents : un événement étudiant passé de zéro pass vendu à plus de 300 participants, une maison d'édition dont la page a dépassé 13 000 abonnés, Festi Food, un événement que j'ai cofondé et qui a réuni plus de 600 personnes dès sa première édition sans publicité, un rassemblement tech de plus de 1 000 personnes.",
      "Aujourd'hui, j'accompagne notamment un centre de formation professionnelle : avec l'équipe communication que j'ai formée, les inscriptions sont passées de 294 à 885 d'une rentrée à l'autre.",
    ],
  },
  {
    title: "Pourquoi « The Dream Seller »",
    text: [
      "Sur les réseaux, on appelle « vendeurs de rêve » ceux qui louent un appartement à Dubaï pour la photo et vendent des formations vides. À cause d'eux, les coachs et consultants honnêtes ont du mal à inspirer confiance.",
      "J'ai choisi ce nom exprès. Je veux lui rendre son sens : on peut vendre un rêve sans tromper personne, à condition de livrer de vrais résultats. Chaque beau projet a un trésor ; mon travail, c'est que les bonnes personnes le voient.",
    ],
  },
];

const AboutContent = ({ bookAudit }: PageCtx) => {
  const statById = (id: string) => stats.find((st) => st.id === id && st.validated);
  const keyStats = ["experience", "clients", "revenue"].map(statById).filter(Boolean) as typeof stats;
  return (
    <main>
      <PageHero
        label="À propos"
        kicker={`${person.displayName} · ${person.role}`}
        title={
          <>
            Je vends des rêves. <span className="text-gradient">Seulement ceux qui existent.</span>
          </>
        }
        subtitle={`Je suis ${person.displayName}, consultant social media marketing & acquisition pour les indépendants, les coachs et les centres de formation. Voici d'où je viens, et pourquoi je travaille comme je travaille.`}
      >
        <img
          src={person.portrait}
          alt={`Portrait de ${person.displayName}`}
          width={160}
          height={160}
          className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover mx-auto border-2 border-orange-500/50 shadow-2xl shadow-orange-500/20"
        />
      </PageHero>

      {keyStats.length > 0 && (
        <Section>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {keyStats.map((st) => (
              <div key={st.id} className="text-center p-5 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-3xl font-bold text-orange-400 whitespace-nowrap">{st.value}</p>
                <p className="text-xs uppercase tracking-widest text-gray-400 mt-1">{st.label}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section>
        <div className="max-w-3xl mx-auto pl-2">
          {story.map((block, i) => (
            <article key={block.title} className="relative pl-8 pb-12 border-l border-white/10 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-orange-500 shadow-[0_0_0_4px_rgba(234,87,29,0.15)]"
              />
              <p className="text-xs text-orange-400 font-bold tracking-widest mb-2">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">{block.title}</h2>
              {block.text.map((para) => (
                <p key={para.slice(0, 20)} className="text-gray-300 leading-relaxed mb-4 last:mb-0">
                  {para}
                </p>
              ))}
            </article>
          ))}
        </div>
      </Section>

      <FinalCta
        title="Ton projet mérite d'être vu"
        text="Commence par l'audit : 90 minutes pour comprendre ce qui bloque, et une feuille de route pour les 90 prochains jours."
      >
        <PrimaryButton onClick={bookAudit}>
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Réserver mon audit · 150 €
        </PrimaryButton>
        <SecondaryLink href="/resultats">Voir les résultats</SecondaryLink>
      </FinalCta>
    </main>
  );
};

/* ------------------------------------------------------------------ */
/* Pages exportées (utilisées par Root.tsx)                            */
/* ------------------------------------------------------------------ */

export const AuditPage = () => <App renderPage={(ctx) => <AuditContent {...ctx} />} />;
export const ConsultingPage = () => <App renderPage={(ctx) => <ConsultingContent {...ctx} />} />;
export const FormationPage = () => <App renderPage={(ctx) => <FormationContent {...ctx} />} />;
export const ResultsPage = () => <App renderPage={(ctx) => <ResultsContent {...ctx} />} />;
export const AboutPage = () => <App renderPage={(ctx) => <AboutContent {...ctx} />} />;
