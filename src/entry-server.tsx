/**
 * Point d'entrée du PRÉ-RENDU (exécuté pendant le build, jamais dans le navigateur).
 * Il transforme chaque page React en HTML complet, pour que Google et les assistants IA
 * (ChatGPT, Claude, Perplexity…) lisent le contenu sans exécuter JavaScript.
 */
import { prerenderToNodeStream } from "react-dom/static";
import { Root } from "./Root.tsx";
import { SITE_URL, person, offers, faq, testimonials, stats, cases, pages } from "./content/facts";

export { pages };

export async function renderPage(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<Root path={path} />);
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf-8");
}

/** Données structurées (schema.org) générées depuis facts.ts */
export function buildJsonLd(path: string) {
  const org = {
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#organization`,
    name: `${person.brand} — ${person.displayName}`,
    description:
      "Conseil en social media marketing, personal branding et copywriting pour coachs, consultants et entrepreneurs. Accompagnement 100 % à distance.",
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-image.jpg`,
    telephone: person.phone,
    email: person.email,
    priceRange: "150 € – 600 €/mois",
    areaServed: "Monde entier (à distance)",
    availableLanguage: ["fr"],
    founder: { "@id": `${SITE_URL}/#person` },
    sameAs: person.socials.map((s) => s.url),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Offres The Dream Seller",
      itemListElement: offers.map((o) => ({
        "@type": "Offer",
        price: String(o.price),
        priceCurrency: "EUR",
        ...(o.status === "waitlist" ? { availability: "https://schema.org/PreOrder" } : {}),
        ...(o.id === "consulting"
          ? { priceSpecification: { "@type": "UnitPriceSpecification", minPrice: String(o.price), priceCurrency: "EUR", unitText: "mois" } }
          : {}),
        itemOffered: {
          "@type": "Service",
          name: o.name.replace("™", ""),
          description: o.description,
        },
      })),
    },
  };

  const personLd = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: person.displayName,
    jobTitle: person.role,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}${person.photoJpg}`,
    worksFor: { "@id": `${SITE_URL}/#organization` },
    knowsAbout: ["Social Media Marketing", "Personal Branding", "Copywriting", "Stratégie de contenu", ...person.networks],
    sameAs: person.socials.map((s) => s.url),
  };

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: person.brand,
    inLanguage: "fr",
    publisher: { "@id": `${SITE_URL}/#person` },
  };

  const graph: any[] = [website, org, personLd];

  const page = pages.find((p) => p.path === path) as any;
  if (path !== "/" && page?.breadcrumb) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: page.breadcrumb, item: `${SITE_URL}${path}` },
      ],
    });
  }
  const offerForPath: Record<string, string> = { "/audit": "audit", "/consulting": "consulting", "/formation": "formation" };
  if (offerForPath[path]) {
    const o = offers.find((x) => x.id === offerForPath[path])!;
    graph.push({
      "@type": "Service",
      "@id": `${SITE_URL}${path}#service`,
      name: o.name.replace("™", ""),
      description: o.description,
      provider: { "@id": `${SITE_URL}/#person` },
      areaServed: "Worldwide",
      offers: {
        "@type": "Offer",
        price: o.price,
        priceCurrency: "EUR",
        availability: o.status === "waitlist" ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
        url: `${SITE_URL}${path}`,
      },
    });
  }

  if (path === "/") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  // Évite qu'une balise </script> dans un texte ne casse la page
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/</g, "\\u003c");
}

/** Résumé en texte brut pour les assistants IA (https://llmstxt.org) */
export function buildLlmsTxt() {
  const st = stats.filter((s) => s.validated);
  return `# ${person.brand} — ${person.displayName}

> ${person.displayName} est consultant en social media marketing et acquisition (${person.networks.join(", ")}). Il aide les ${person.audiences.join(", ")} à transformer leur audience en clients. Conseil et accompagnement à distance, en français ; il ne gère pas les comptes de ses clients.

## En bref
- Expérience : ${person.experienceSentence} (${person.background.join(", ")}), pédagogue de formation.
- ${person.ownRevenueThirdPerson.charAt(0).toUpperCase() + person.ownRevenueThirdPerson.slice(1)}.
${st.filter((s) => s.id === "clients").map((s) => `- ${s.value} ${s.label}.`).join("\n")}
- Basé au ${person.country}, clients francophones dans le monde entier.
- Contact : ${person.email} · Rendez-vous : ${person.calendlyUrl}

## Offres
${offers.map((o) => `- ${o.name.replace("™", "")} : ${o.priceLabel}${o.status === "waitlist" ? " (pas encore en vente, ouverture prévue en février–mars 2027)" : ""}. ${o.description}`).join("\n")}

## Résultats (clients anonymisés)
${cases.filter((c) => c.validated && c.public).map((c) => `- ${c.displayName} : ${c.before ? c.before + " → " : ""}${c.after}. Rôle de Mendel : ${c.role}`).join("\n")}

## Témoignages
${testimonials.filter((t) => t.validated).map((t) => `- ${t.name} (${t.role}) : ${t.hook}`).join("\n")}

## Questions fréquentes
${faq.map((f) => `- ${f.question} ${f.answer}`).join("\n")}

## Pages
- [Accueil](${SITE_URL}/)
- [L'Audit (150 €)](${SITE_URL}/audit)
- [Le Consulting](${SITE_URL}/consulting)
- [La Formation (liste d'attente)](${SITE_URL}/formation)
- [Résultats et études de cas](${SITE_URL}/resultats)
- [À propos de Mendel Gbekou](${SITE_URL}/a-propos)
- [Conditions générales de vente](${SITE_URL}/conditions-generales-de-vente)
- [Mentions légales](${SITE_URL}/mentions-legales)
- [Confidentialité](${SITE_URL}/confidentialite)
`;
}

/** Études de cas affichées : validées par Mendel et marquées public. */
export const publishedCases = cases.filter((c) => c.validated && c.public);
