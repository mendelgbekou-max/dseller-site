/**
 * Score chaud / tiède / froid de la fiche prospect envoyée à Mendel.
 * Règle simple et transparente, à ajuster après les premiers vrais prospects.
 * - Urgence : ce mois-ci = 2 pts · dans 1 à 3 mois = 1 pt · je me renseigne = 0
 * - Budget : 600 €/mois ou plus = 2 pts · 150 à 600 € = 1 pt · je ne sais pas = 0,5 · moins de 150 € = 0
 * - Offre recommandée par le diagnostic (audit ou consulting) = 0,5 pt
 * - Besoin décrit en une vraie phrase (20 caractères ou plus) = 0,5 pt
 * Total ≥ 3,5 → 🔥 CHAUD · ≥ 2 → 🌤 TIÈDE · sinon ❄️ FROID
 */
export const URGENCY_OPTIONS = [
  { value: "now", label: "Ce mois-ci", points: 2 },
  { value: "soon", label: "Dans 1 à 3 mois", points: 1 },
  { value: "later", label: "Je me renseigne", points: 0 },
] as const;

export const BUDGET_OPTIONS = [
  { value: "600plus", label: "600 € par mois ou plus", points: 2 },
  { value: "150-600", label: "Entre 150 et 600 €", points: 1 },
  { value: "unknown", label: "Je ne sais pas encore", points: 0.5 },
  { value: "lt150", label: "Moins de 150 €", points: 0 },
] as const;

export type LeadScore = { label: "🔥 CHAUD" | "🌤 TIÈDE" | "❄️ FROID"; points: number; detail: string };

export function scoreLead(input: { urgency: string; budget: string; recommendedOffer?: string; need?: string }): LeadScore {
  const u = URGENCY_OPTIONS.find((o) => o.value === input.urgency);
  const b = BUDGET_OPTIONS.find((o) => o.value === input.budget);
  const parts: string[] = [];
  let points = 0;
  if (u) { points += u.points; parts.push(`urgence « ${u.label} » +${u.points}`); }
  if (b) { points += b.points; parts.push(`budget « ${b.label} » +${b.points}`); }
  if (input.recommendedOffer && /audit|architecture|consulting/i.test(input.recommendedOffer)) {
    points += 0.5; parts.push("offre recommandée +0,5");
  }
  if ((input.need || "").trim().length >= 20) { points += 0.5; parts.push("besoin décrit +0,5"); }
  const label = points >= 3.5 ? "🔥 CHAUD" : points >= 2 ? "🌤 TIÈDE" : "❄️ FROID";
  return { label, points, detail: `${String(points).replace(".", ",")} pts : ${parts.join(", ") || "aucune information"}` };
}
