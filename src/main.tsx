import { createRoot, hydrateRoot } from "react-dom/client";
// Polices hébergées sur le site (plus d'appel à Google Fonts : affichage plus rapide, aucune donnée envoyée à Google)
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./index.css";
import { Root } from "./Root.tsx";
import { logger } from "./lib/logger";
import { initAnalyticsFromStoredConsent } from "./lib/analytics";

// Démarre la capture des erreurs globales
logger;

// Google Analytics ne se charge que si le visiteur a déjà accepté la mesure d'audience
initAnalyticsFromStoredConsent();

const container = document.getElementById("root")!;
const tree = <Root path={window.location.pathname} />;

// En production, la page arrive déjà remplie (pré-rendu) : React « reprend la main » sans tout redessiner.
// En développement, la page est vide : React la construit.
if (container.hasChildNodes()) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
