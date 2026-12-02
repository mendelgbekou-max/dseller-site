/**
 * Mesure d'audience (Google Analytics 4) avec consentement préalable.
 *
 * - Rien n'est chargé tant que le visiteur n'a pas cliqué « Accepter ».
 * - S'il refuse, aucun script Google Analytics n'est chargé et trackEvent ne fait rien.
 * - Le choix est mémorisé dans le navigateur (clé "cookie_consent_v2").
 *
 * IMPORTANT : vérifiez l'identifiant ci-dessous dans votre compte Google Analytics
 * (Administration > Flux de données > ID de mesure). Vous pouvez aussi le définir
 * dans Netlify avec la variable d'environnement VITE_GA_ID.
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    fbq?: (...args: any[]) => void;
  }
}

const GA_ID: string = (import.meta.env.VITE_GA_ID as string | undefined) || "G-DSLR849201";
const CONSENT_KEY = "cookie_consent_v2";

export type ConsentValue = "accepted" | "refused";

export function getConsent(): ConsentValue | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "refused" ? v : null;
  } catch {
    return null;
  }
}

let analyticsLoaded = false;

export function loadAnalytics() {
  if (analyticsLoaded || typeof window === "undefined" || !GA_ID) return;
  analyticsLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: true });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}

export function setConsent(value: ConsentValue) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
    // Ancienne clé (bandeau « J'ai compris ») : n'était pas un vrai consentement
    localStorage.removeItem("cookie_consent");
  } catch {
    // stockage indisponible : le choix vaut pour cette visite seulement
  }
  if (value === "accepted") {
    loadAnalytics();
  } else if (analyticsLoaded) {
    // Le visiteur retire son accord : on recharge la page pour arrêter la mesure
    window.location.reload();
  }
}

/** À appeler une fois au démarrage : charge GA seulement si l'accord a déjà été donné. */
export function initAnalyticsFromStoredConsent() {
  if (getConsent() === "accepted") loadAnalytics();
}

export function trackEvent(eventName: string, params?: Record<string, any>) {
  try {
    if (typeof window !== "undefined") {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
      }
      if (typeof window.fbq === "function") {
        window.fbq("trackCustom", eventName, params);
      }
    }
  } catch {
    // On ignore les erreurs de mesure : elles ne doivent jamais casser le site
  }
}
