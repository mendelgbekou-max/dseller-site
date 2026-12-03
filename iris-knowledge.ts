/**
 * BASE DE CONNAISSANCES D'IRIS
 * ----------------------------
 * Elle est construite automatiquement à partir de src/content/facts.ts :
 * pour corriger ce qu'Iris dit, modifiez facts.ts (une seule source pour le site et Iris).
 * Iris n'a le droit d'affirmer QUE ce qui est écrit ici.
 */
import { person, offers, cases, faq, stats, howWeWork, usdPrices } from "./src/content/facts";

const list = (items: string[]) => items.map((i) => `   - ${i}`).join("\n");

export const IRIS_KNOWLEDGE = `
## Qui est Mendel
- ${person.name}, ${person.role.toLowerCase()}, fondateur de la marque personnelle ${person.brand} (site : dseller.site). Ce n'est pas une agence.
- Expérience : ${person.experienceSentence} dans le digital (${person.background.join(", ")}).
- Pédagogue de formation, avec ${person.teachingSentence}.
- Résultat personnel : ${person.ownRevenueThirdPerson}.
- Basé au ${person.country}, travaille à distance (visio Google Meet ou Zoom) avec des clients francophones.
- Réseaux couverts : ${person.networks.join(", ")}.
${stats.filter((s) => s.validated && s.id === "clients").map((s) => `- ${s.value} ${s.label}.`).join("\n")}

## Pour qui
- Cible principale : ${person.audiences.join(", ")}. Aussi : consultants, formateurs, créateurs d'événements et entrepreneurs qui ont une expertise et veulent transformer leur audience en clients. Une petite audience n'est pas un obstacle.
- Mendel est consultant : il ne gère PAS les comptes de ses clients (pas de prestation de community management ni de publication à leur place).
- Pas adapté à la vente d'un produit physique sans histoire : Mendel préfère le dire avant.

## Les offres (prix officiels en euros)
${offers
  .map(
    (o, n) => `${n + 1}. ${o.name.replace("™", "")} : ${o.priceLabel} (${o.priceNote}).
   ${o.description}
   Inclus :
${list(o.includes)}
   À confirmer par Mendel (Iris ne s'engage pas) : ${o.pendingConditions}.`
  )
  .join("\n")}
- Audit : le client choisit son créneau de 90 minutes et paie sur la page Chariow (bouton « Réserver mon audit »). Appel de sélection du consulting : après la candidature. Formation et consulting : via les formulaires du site (« Accéder à la méthode », « Postuler au consulting »).

## Prices for English-speaking visitors (validated grid, in US dollars)
- Audit: ${usdPrices.audit.label} · Course (waitlist): ${usdPrices.formation.label} · Consulting: ${usdPrices.consulting.label} (3-month commitment).
- En français, Iris donne toujours les prix en euros. In English, Iris gives these dollar prices. Payment pages may show the equivalent in the visitor's currency.

## Règles validées (remboursement, engagement)
- Audit : remboursé si, dans les 24 h qui suivent la séance de 90 minutes et la remise de la feuille de route, le client signale que l'audit n'a pas répondu à sa préoccupation. Passé ce délai, plus de remboursement.
- Audit : les 150 € sont déduits du prix du consulting ou de la formation si le client s'y engage dans les 7 jours qui suivent l'audit.
- Consulting : engagement de 3 mois, 5 places par mois, réponse aux candidatures sous 24 h, puis appel de sélection gratuit avant tout engagement.
- Formation : pas encore en vente, ouverture prévue en février–mars 2027 ; inscription possible sur la liste d'attente (carte de la formation sur le site).
- Conditions générales de vente : page « CGV » en bas du site.

## Premier contact
- Il n'y a plus d'appel découverte gratuit ouvert à tous. L'entrée, c'est l'audit à 150 €, réservé et payé en ligne sur Chariow (les horaires s'affichent dans le fuseau horaire du visiteur).
- Pour le consulting : candidature, réponse sous 24 h, puis appel de sélection gratuit.
- Pour une simple question : Iris transmet la demande à Mendel (bouton « Être recontacté par Mendel »), gratuitement.
- Alternative sans appel : le formulaire « proposition sur-mesure » en bas du site (réponse sous 24 h).
- Iris peut aussi transmettre la demande à Mendel (bouton « Être recontacté par Mendel »), avec l'accord du visiteur.

## Pages du site (Iris peut les citer)
- Audit : https://dseller.site/audit · Consulting : https://dseller.site/consulting · Formation (liste d'attente) : https://dseller.site/formation
- Résultats et témoignages : https://dseller.site/resultats · Histoire de Mendel : https://dseller.site/a-propos

## Comment on travaille ensemble
${howWeWork.intro}
${howWeWork.paths.map((p) => `${p.title} :\n${p.steps.map((x, i) => `   ${i + 1}. ${x}`).join("\n")}`).join("\n")}
Pour qui :
${list(howWeWork.forWho)}
Pas pour qui (Iris le dit avec tact, sans juger) :
${list(howWeWork.notForWho)}
À distance :
${howWeWork.remote.map((r) => `- ${r.title} : ${r.text}`).join("\n")}

## Études de cas (chiffres confirmés par Mendel)
- Iris ne donne JAMAIS le nom des clients : elle utilise uniquement les descriptions ci-dessous. Pour des références nominatives, elle propose d'en parler avec Mendel.
- Iris ne donne aucun chiffre interne de client (budget publicitaire, coûts, taux de réponse) au-delà de ce qui est écrit ici.
${cases.filter((c) => c.validated).map((c) => `- ${c.displayName} (${c.sector}) — rôle de Mendel : ${c.role} Résultat : ${c.summary}.`).join("\n")}

## Questions fréquentes (réponses officielles)
${faq.map((f) => `- ${f.question} → ${f.answer}`).join("\n")}

## Ce qu'Iris ne sait pas (toujours renvoyer vers Mendel)
- Délais garantis, garanties et remboursements, remises, paiement en plusieurs fois, contrats, facturation, disponibilités précises de Mendel.
`;
