/**
 * Envoi d'un formulaire à Netlify Forms (gratuit et illimité sur les offres Netlify à crédits).
 * Les formulaires doivent être déclarés dans public/__forms.html pour que Netlify les détecte.
 * Pour recevoir un e-mail à chaque envoi : Netlify › Forms › Form notifications › Add notification › Email.
 */
export async function submitNetlifyForm(formName: string, data: Record<string, string>) {
  const body = new URLSearchParams({ "form-name": formName, "bot-field": "", ...data }).toString();
  const response = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new Error(`Envoi du formulaire « ${formName} » impossible (code ${response.status})`);
}
