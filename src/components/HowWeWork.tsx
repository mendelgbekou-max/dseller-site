import React, { ReactNode } from "react";
import { Check, X, Video, Globe, Clock, UsersRound } from "lucide-react";
import { howWeWork } from "../content/facts";

/**
 * Section « Comment on travaille ensemble » : les deux parcours, pour qui / pas pour qui,
 * et le travail à distance. Tout le texte vient de src/content/facts.ts (howWeWork).
 */
const remoteIcons = [Video, Globe, Clock, UsersRound];

export const HowWeWork: React.FC<{ Reveal: React.FC<{ children: ReactNode; delay?: number }> }> = ({ Reveal }) => (
  <section id="methode" className="py-20 sm:py-32 bg-zinc-900/30 relative overflow-hidden">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="text-center mb-12 sm:mb-16 px-2">
          <p className="text-orange-400 font-bold uppercase tracking-widest text-xs sm:text-sm mb-4">Ma façon de travailler</p>
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Comment on <span className="text-gradient">travaille ensemble</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">{howWeWork.intro}</p>
        </div>
      </Reveal>

      {/* Les deux parcours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-24">
        {howWeWork.paths.map((path, i) => (
          <Reveal key={path.title} delay={0.1 * i}>
            <div className="h-full p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10">
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">{path.title}</h3>
              <ol className="space-y-5">
                {path.steps.map((step, n) => (
                  <li key={n} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="shrink-0 w-8 h-8 rounded-full bg-orange-500 text-black font-black flex items-center justify-center text-sm"
                    >
                      {n + 1}
                    </span>
                    <p className="text-gray-300 leading-relaxed pt-1">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Pour qui / pas pour qui */}
      <Reveal>
        <h3 className="text-2xl sm:text-4xl font-bold text-white text-center mb-10">
          Est-ce qu'on est faits pour <span className="text-gradient">travailler ensemble ?</span>
        </h3>
      </Reveal>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-24">
        <Reveal>
          <div className="h-full p-6 sm:p-8 rounded-3xl bg-orange-500/5 border border-orange-500/30">
            <h4 className="text-lg sm:text-xl font-bold text-white mb-5">C'est pour toi si…</h4>
            <ul className="space-y-4">
              {howWeWork.forWho.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-gray-200 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="h-full p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10">
            <h4 className="text-lg sm:text-xl font-bold text-white mb-5">Ce n'est pas pour toi si…</h4>
            <ul className="space-y-4">
              {howWeWork.notForWho.map((item) => (
                <li key={item} className="flex gap-3">
                  <X className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-gray-300 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-gray-400 mt-6 italic">
              Si on ne matche pas, je te le dis tranquillement dès le premier échange. Ça nous fait gagner du temps à tous les deux.
            </p>
          </div>
        </Reveal>
      </div>

      {/* À distance */}
      <Reveal>
        <h3 className="text-2xl sm:text-4xl font-bold text-white text-center mb-10">
          Travailler avec moi <span className="text-gradient">à distance</span>
        </h3>
      </Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {howWeWork.remote.map((r, i) => {
          const Icon = remoteIcons[i % remoteIcons.length];
          return (
            <Reveal key={r.title} delay={0.05 * i}>
              <div className="h-full p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/10">
                <Icon className="w-6 h-6 text-orange-400 mb-3" aria-hidden="true" />
                <p className="text-white font-bold mb-2">{r.title}</p>
                <p className="text-sm text-gray-400 leading-relaxed">{r.text}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);
