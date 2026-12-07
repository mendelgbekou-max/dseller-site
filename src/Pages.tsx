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

/** « Tu te reconnais ? » : le visiteur se diagnostique lui-même, puis tire sa propre conclusion. */
const SelfCheck = ({ title, questions, conclusion }: { title: string; questions: string[]; conclusion: ReactNode }) => (
  <Section>
    <H2>{title}</H2>
    <ul className="max-w-3xl mx-auto space-y-3 mb-8">
      {questions.map((q) => (
        <li key={q} className="p-5 rounded-2xl bg-white/5 border border-white/10 text-lg text-gray-100 leading-relaxed">
          {q}
        </li>
      ))}
    </ul>
    <p className="max-w-3xl mx-auto text-lg text-gray-200 leading-relaxed text-center">{conclusion}</p>
  </Section>
);

const FaqBlock = ({ questions }: { questions: string[] }) => {
  const items = questions
    .map((q) => faq.find((f) => f.question === q))
    .filter(Boolean) as { question: string; answer: string }[];
  if (!items.length) return null;
  return (
    <Section id="faq-page">
      <H2>Les questions qu'on me pose le plus</H2>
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
        Ils sont <span className="text-gradient">passés par là</span>
      </H2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shown.map((c) => (
          <article key={c.name} className="p-6 rounded-3xl bg-white/5 border border-white/10">
            <p className="text-xs uppercase tracking-widest text-orange-400 font-bold mb-2">{c.sector}</p>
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
          Voir tous les projets <ArrowRight className="w-4 h-4" aria-hidden="true" />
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

      <SelfCheck
        title="Tu te reconnais ?"
        questions={[
          "Tu publies régulièrement… et ton téléphone ne sonne pas plus pour autant.",
          "On te dit « j'adore ce que tu fais », mais personne n'achète.",
          "Tu changes de stratégie tous les mois, parce que rien ne semble vraiment marcher.",
        ]}
        conclusion={
          <>
            Si tu as hoché la tête au moins une fois, ton talent n'est pas en cause. C'est la façon dont on te perçoit. Et ça,
            ça se corrige.
          </>
        }
      />

      <Section tinted>
        <H2>Ce que tu reçois</H2>
        <IncludesList offer={offer} />
      </Section>

      <Section id="deroule">
        <H2>Comment ça se passe</H2>
        <Steps steps={howWeWork.paths[0].steps} />
      </Section>

      <Section tinted>
        <div className="max-w-3xl mx-auto p-8 rounded-3xl bg-zinc-900 border border-orange-500/40">
          <p className="text-orange-300 font-black tracking-widest text-sm mb-3">{offer.highlightTitle}</p>
          <p className="text-gray-100 text-lg leading-relaxed">{offer.highlightText}</p>
        </div>
        <p className="max-w-3xl mx-auto text-center text-lg text-gray-200 leading-relaxed mt-10">
          Fais le calcul. Combien d'heures as-tu passées à publier le mois dernier ? Combien de clients ça t'a rapporté ? Si
          la réponse te gêne un peu, 90 minutes pour comprendre pourquoi, ce n'est pas cher payé.
        </p>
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
        title="Alors, on regarde ça ensemble ?"
        text="90 minutes. Tu repars avec ton diagnostic et ton plan pour les 90 prochains jours. Et si l'audit ne t'a rien apporté, tu me le dis dans les 24 h et je te rembourse. Le seul vrai risque, c'est de continuer comme maintenant."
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

      <SelfCheck
        title="Avant d'aller plus loin, une question"
        questions={[
          "Dans 3 mois, tu veux en être où ? Combien de clients, quel type de clients, à quel prix ?",
          "Et qu'est-ce qui t'empêche d'y être déjà aujourd'hui ?",
        ]}
        conclusion={
          <>
            Garde tes réponses en tête. Ce sont les deux premières questions que je te poserai à l'appel. Si tu les as déjà,
            tu as fait la moitié du chemin.
          </>
        }
      />

      <Section tinted>
        <H2>Ce que comprend l'accompagnement</H2>
        <IncludesList offer={offer} />
        {offer.footnote && <p className="text-center text-sm text-gray-400 mt-8 italic">{offer.footnote}</p>}
      </Section>

      <Section>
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
        title="5 places par mois. Pas une de plus."
        text="Tu envoies ta candidature, je te réponds sous 24 h, et on s'appelle. Gratuitement. Si à la fin de l'appel tu n'es pas convaincu, tu n'as rien perdu. Si c'est moi qui ne le suis pas, je te le dirai aussi. Pas encore prêt pour 3 mois ? Commence par l'audit."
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
            Je la peaufine encore. Ouverture prévue en février ou mars 2027, à {offer.priceLabel}. Laisse ton e-mail et tu
            seras parmi les premiers au courant.
          </p>
          <WaitlistForm offerName={offer.name} />
        </div>
      </PageHero>

      <Section>
        <H2>Ce que tu y trouveras</H2>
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
        title="Février, c'est loin ?"
        text="Tu n'es pas obligé d'attendre. L'audit te donne ton plan dès cette semaine. Et si tu rejoins la formation ou le consulting dans les 7 jours, tes 150 € sont déduits."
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
            Les chiffres, <span className="text-gradient">et les gens derrière</span>
          </>
        }
        subtitle="Je pourrais te dire que je suis bon. Je préfère te montrer. Des projets réels, des chiffres arrondis vers le bas, et à chaque fois ce que j'ai fait moi. Les noms des clients ? Sur demande, et avec leur accord."
      />
      <CaseStudies Reveal={Reveal} showHeader={false} />

      <Section tinted>
        <H2>
          Et eux, ils en <span className="text-gradient">disent quoi ?</span>
        </H2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {shownTestimonials.map((t) => (
            <TestimonialCard key={t.name} {...t} />
          ))}
        </div>
      </Section>

      <FinalCta
        title="Et toi, tu commences par où ?"
        text="Tu veux d'abord y voir clair ? L'audit. Tu veux quelqu'un à tes côtés pendant 3 mois ? Le consulting. Les deux mènent au même endroit. C'est toi qui choisis le chemin."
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
    title: "Le fils de deux instituteurs",
    text: [
      "Mon père et ma mère sont instituteurs. Chez nous, on ne manquait de rien d'essentiel, mais il n'y avait pas de luxe non plus.",
      "Une image ne m'a jamais quitté : mon père qui sort de l'école à 17 h, enfourche sa moto et file au champ cultiver du maïs et du piment. Pour que le mois tienne. C'est là que j'ai compris pourquoi on entreprend. Pas pour frimer. Pour ne plus voir les siens s'épuiser.",
    ],
  },
  {
    title: "Pas d'argent pour les formations",
    text: [
      "À 16 ans, sur Facebook, je voyais des jeunes de mon âge poser devant des voitures, à Dubaï, avec des formations à prix d'or. Moi, j'avais 100 francs d'argent de poche par jour.",
      "Alors j'ai appris tout seul, avec des vidéos gratuites. Sans le savoir, c'était le meilleur cadeau qu'on pouvait me faire : quand tu n'as pas de recette toute faite, tu es obligé de comprendre.",
    ],
  },
  {
    title: "Le jour où j'ai promis trop",
    text: [
      "2021. Je mange dans un bar et j'entends le gérant se plaindre : pas assez de clients. Je lui propose de gérer sa page et je lui promets des milliers d'abonnés en un mois.",
      "Un mois plus tard, pas de milliers d'abonnés. Contrat rompu, et une belle leçon. Depuis, je ne promets plus jamais d'abonnés. Je promets un travail sérieux, des choix que je t'explique, et des résultats qu'on peut mesurer.",
    ],
  },
  {
    title: "Du journal de la fac à la stratégie",
    text: [
      "À l'université, je me forme au journalisme. J'entre au journal étudiant comme simple secrétaire. Un an plus tard, j'en suis le directeur de publication, et la page passe de moins de 1 000 à environ 3 000 abonnés.",
      "Avant de partir, j'ai formé ceux qui allaient me remplacer. Parce qu'un bon travail doit tenir même quand tu n'es plus là.",
    ],
  },
  {
    title: "Prof un jour, prof toujours",
    text: [
      "Diplômé en 2024, j'enseigne dans un lycée technique agricole. J'ai fini par quitter l'enseignement pour le marketing. Mais je n'ai jamais arrêté d'enseigner : en trois mois, une centaine de personnes sont passées par mes formations.",
      "C'est pour ça que je travaille comme je travaille. Je ne te fais pas la leçon. Je regarde où tu en es, je t'explique, et on avance ensemble.",
    ],
  },
  {
    title: "Sur le terrain",
    text: [
      "Depuis, on m'a confié des projets très différents. Un événement étudiant qui n'avait vendu aucun pass et qui a fini avec plus de 300 personnes dans la salle. Une maison d'édition dont la page endormie a dépassé les 13 000 abonnés. Festi Food, un événement que j'ai cofondé, avec plus de 600 personnes dès la première édition, sans un franc de pub.",
      "Aujourd'hui, j'accompagne entre autres un centre de formation professionnelle. Avec l'équipe que j'ai formée, les inscriptions sont passées de 294 à 885 d'une rentrée à l'autre. Le mérite leur revient. Moi, j'ai juste montré le chemin.",
    ],
  },
  {
    title: "Pourquoi « The Dream Seller » ?",
    text: [
      "Sur les réseaux, on appelle « vendeurs de rêve » ceux qui louent un appartement à Dubaï le temps d'une photo et vendent des formations creuses. À cause d'eux, les gens honnêtes ont du mal à se faire confiance.",
      "Alors j'ai pris le nom. Exprès. Parce qu'on peut vendre un rêve sans mentir à personne, à condition de livrer. Chaque beau projet cache un trésor. Mon travail, c'est que les bonnes personnes le voient enfin.",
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
        subtitle="Social media marketeur, vendeur de rêve et, paraît-il, le génie de son domaine. Enfin, ce n'est pas moi qui le dis. Voici d'où je viens, et pourquoi je travaille comme ça."
      >
        <div className="relative mx-auto -mb-16 sm:-mb-20 mt-4 w-fit">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[10%] -translate-x-1/2 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-orange-500/35 blur-[90px]"
          />
          <img
            src={person.portraitFull}
            alt={`${person.displayName} en costume, consultant social media marketing & acquisition`}
            width={580}
            height={900}
            className="relative h-[420px] sm:h-[560px] w-auto mx-auto"
            style={{
              maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
            }}
          />
        </div>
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
        title="Et toi, c'est quoi ton rêve ?"
        text="Si tu as lu jusqu'ici, c'est peut-être que tu as un projet qui mérite d'être vu. On peut commencer par 90 minutes pour comprendre ce qui le cache encore."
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
