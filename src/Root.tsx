import type React from "react";
import { StrictMode, Suspense } from "react";
import { MotionConfig } from "motion/react";
import App from "./App.tsx";
import { MentionsLegales, Confidentialite, ConditionsGeneralesDeVente } from "./LegalPages.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AuditPage, ConsultingPage, FormationPage, ResultsPage, AboutPage } from "./Pages.tsx";

/** Les pages du site. Le même arbre est utilisé pour le pré-rendu (serveur) et dans le navigateur. */
export const routes: Record<string, () => React.JSX.Element> = {
  "/": App,
  "/audit": AuditPage,
  "/consulting": ConsultingPage,
  "/formation": FormationPage,
  "/resultats": ResultsPage,
  "/a-propos": AboutPage,
  "/mentions-legales": MentionsLegales,
  "/confidentialite": Confidentialite,
  "/conditions-generales-de-vente": ConditionsGeneralesDeVente,
};

export const normalizePath = (pathname: string) => {
  const p = pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "");
  return p === "" ? "/" : p;
};

export function Root({ path }: { path: string }) {
  const Page = routes[normalizePath(path)] ?? App;
  return (
    <StrictMode>
      <ErrorBoundary>
        {/* reducedMotion="user" : si le visiteur a demandé moins d'animations dans son système, on les coupe */}
        <MotionConfig reducedMotion="user">
          <Suspense fallback={null}>
            <Page />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    </StrictMode>
  );
}
