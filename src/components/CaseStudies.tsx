import React, { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cases } from "../content/facts";

/**
 * Section « Résultats » : uniquement les cas validés ET marqués public dans src/content/facts.ts.
 * Les noms restent anonymes tant que le client n'a pas donné son accord (displayName).
 */
export const CaseStudies: React.FC<{ Reveal: React.FC<{ children: ReactNode; delay?: number }>; showHeader?: boolean }> = ({ Reveal, showHeader = true }) => {
  const shown = cases.filter((c) => c.validated && c.public);
  if (shown.length === 0) return null;
  return (
    <section id="resultats" className="py-20 sm:py-32 bg-transparent relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {showHeader && <Reveal>
          <div className="text-center mb-12 sm:mb-16 px-2">
            <p className="text-orange-400 font-bold uppercase tracking-widest text-xs sm:text-sm mb-4">Preuves</p>
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
              Ce que ça donne, <span className="text-gradient">en vrai</span>
            </h2>
            <p className="text-base sm:text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Je pourrais te dire que je suis bon. Je préfère te montrer. Les chiffres sont arrondis vers le bas, et à chaque fois, je te dis ce que j'ai fait moi, et ce qu'a fait l'équipe.
            </p>
          </div>
        </Reveal>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {shown.map((c, i) => (
            <Reveal key={c.name} delay={0.05 * i}>
              <article className="h-full flex flex-col p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-colors">
                <p className="text-xs uppercase tracking-widest text-orange-400 font-bold mb-2">{c.sector}</p>
                <h3 className="text-lg font-bold text-white mb-4 leading-snug">{c.displayName}</h3>
                {c.before ? (
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-400 leading-relaxed">
                      <span className="text-gray-400 font-semibold">Avant · </span>
                      {c.before}
                    </p>
                    <p className="text-sm text-white leading-relaxed flex gap-2">
                      <ArrowRight className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span><span className="text-orange-400 font-semibold">Après · </span>{c.after}</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-white mb-4">{c.after}</p>
                )}
                <p className="mt-auto text-xs text-gray-400 leading-relaxed border-t border-white/10 pt-4">
                  <span className="text-gray-400 font-semibold">Mon rôle : </span>
                  {c.role}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          Noms des clients communiqués sur demande, avec leur accord.
        </p>
        {showHeader && (
          <p className="text-center mt-6">
            <a href="/resultats" className="text-orange-400 font-bold hover:text-orange-300">
              Voir les résultats en détail et tous les témoignages →
            </a>
          </p>
        )}
      </div>
    </section>
  );
};
