import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, CheckCircle, Globe, User, Landmark, Loader2, Mail, Phone, AlertCircle, MessageSquare } from "lucide-react";
import { logger } from "../lib/logger";
import { trackEvent } from "../lib/analytics";

export function QuoteForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [link, setLink] = useState("");
  const [problem, setProblem] = useState("");
  const [budget, setBudget] = useState("");
  const [botField, setBotField] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !link.trim() || !problem.trim()) {
      setErrorMessage("Veuillez remplir tous les champs obligatoires (*).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage("Veuillez renseigner une adresse e-mail valide.");
      return;
    }

    if (problem.trim().length < 20) {
      setErrorMessage("Merci de décrire ton problème ou tes besoins en au moins 20 caractères.");
      return;
    }

    // Validate phone number format if provided
    if (phone.trim()) {
      const phoneClean = phone.replace(/[\s\-\(\)\.]/g, "");
      const phoneRegex = /^\+?[0-9]{6,15}$/;
      if (!phoneRegex.test(phoneClean)) {
        setErrorMessage("Veuillez renseigner un numéro de téléphone valide (ex: +229 56 97 89 32 ou 06 12 34 56 78).");
        return;
      }
    }

    // Spam honeypot detection
    if (botField) {
      console.warn("Honeypot triggered, submission aborted");
      setIsSuccess(true);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    
    try {
      const encode = (data: { [key: string]: string }) => {
        return Object.keys(data)
          .map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
          .join("&");
      };

      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode({
          "form-name": "quote-request",
          "bot-field": botField,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          link: link.trim(),
          problem: problem.trim(),
          budget: budget || "Non spécifié",
        }),
      });

      if (!response.ok) {
        throw new Error(`Échec de la soumission du formulaire (code ${response.status})`);
      }

      trackEvent("form_submit", { budget: budget || "Non spécifié" });
      setIsSuccess(true);
    } catch (error: any) {
      logger.captureException(error, undefined, { name, email, phone, link, problem, budget });
      setErrorMessage("Oups, ta demande n'a pas pu partir. Réessaie dans un instant ou réserve directement un appel.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-900/40 backdrop-blur-sm rounded-3xl border border-white/5 p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden group hover:border-orange-500/20 transition-all duration-500 h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-amber-500/10 transition-all duration-500"></div>
      
      <AnimatePresence mode="wait">
        {!isSuccess ? (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleSubmit}
            className="flex flex-col h-full justify-between gap-6"
          >
            {/* Hidden honeypot & form-name fields for Netlify Forms */}
            <input 
              type="text" 
              name="bot-field" 
              aria-hidden="true"
              className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
              tabIndex={-1} 
              autoComplete="off" 
              value={botField} 
              onChange={(e) => setBotField(e.target.value)} 
            />
            <input type="hidden" name="form-name" value="quote-request" />

            <div>
              <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <Landmark className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-2xl font-bold text-white text-center mb-2">Obtenir une proposition sur-mesure</h3>
              <p className="text-gray-400 text-sm leading-relaxed text-center mb-8 max-w-sm mx-auto">
                Pas disponible pour un appel ? Remplis ces informations et reçois une réponse personnalisée sous 24 h.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Field 1: Name */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    id="quote-name"
                    name="name"
                    type="text"
                    required
                    aria-label="Ton prénom ou nom"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Ton prénom / nom"
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-4 pl-12 pr-4 text-sm text-white placeholder-gray-400 outline-none transition-all duration-300"
                  />
                </div>

                {/* Field 1.5: Email */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="quote-email"
                    name="email"
                    type="email"
                    required
                    aria-label="Ton adresse e-mail"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Ton adresse e-mail (requis)"
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-4 pl-12 pr-4 text-sm text-white placeholder-gray-400 outline-none transition-all duration-300"
                  />
                </div>

                {/* Field 1.6: Phone */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    id="quote-phone"
                    name="phone"
                    type="tel"
                    aria-label="Ton numéro de téléphone (optionnel)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ton numéro de téléphone (optionnel)"
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-4 pl-12 pr-4 text-sm text-white placeholder-gray-400 outline-none transition-all duration-300"
                  />
                </div>

                {/* Field 2: Link */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Globe className="w-4 h-4" />
                  </span>
                  <input
                    id="quote-link"
                    name="link"
                    type="text"
                    required
                    aria-label="Ton compte LinkedIn, Instagram ou site web"
                    value={link}
                    onChange={(e) => {
                      setLink(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Ton compte LinkedIn, Instagram ou site"
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-4 pl-12 pr-4 text-sm text-white placeholder-gray-400 outline-none transition-all duration-300"
                  />
                </div>

                {/* Field 2.5: Problem (textarea, obligatoire, min 20 caractères) */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute top-4 left-4 text-gray-400 pointer-events-none">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <textarea
                    id="quote-problem"
                    name="problem"
                    required
                    minLength={20}
                    rows={3}
                    aria-label="Décris ton problème, tes objectifs ou ta situation actuelle"
                    value={problem}
                    onChange={(e) => {
                      setProblem(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Décris ton problème, tes objectifs ou ta situation actuelle (min. 20 caractères) *"
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white placeholder-gray-400 outline-none transition-all duration-300 resize-none"
                  />
                </div>

                {/* Field 3: Budget Dropdown (optionnel) */}
                <div className="relative">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 pointer-events-none">
                    <Landmark className="w-4 h-4" />
                  </span>
                  <select
                    id="quote-budget"
                    name="budget"
                    aria-label="Budget estimé pour ce projet (optionnel)"
                    value={budget}
                    onChange={(e) => {
                      setBudget(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full bg-zinc-950/80 border border-white/5 focus:border-orange-500/50 rounded-2xl py-4 pl-12 pr-4 text-sm text-gray-400 focus:text-white placeholder-gray-400 outline-none transition-all duration-300 appearance-none cursor-pointer"
                  >
                    <option value="">Budget estimé pour ce projet (optionnel)</option>
                    <option value="Audit / Consulting ponctuel (150 €)">Audit / Consulting ponctuel (150 €)</option>
                    <option value="Consulting Premium 1:1 (à partir de 600 €/mois)">Consulting Premium 1:1 (à partir de 600 €/mois)</option>
                    <option value="Formation The Dream Seller™ (350 €)">Formation The Dream Seller™ (350 €)</option>
                    <option value="Je ne sais pas encore / À définir">Je ne sais pas encore / À définir</option>
                  </select>
                  <span aria-hidden="true" className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 pointer-events-none">
                    ▼
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full mt-6">
              <motion.button
                id="submit-quote-btn"
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-full bg-white text-black font-extrabold text-sm hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Analyse en cours...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Recevoir ma proposition sur-mesure
                  </>
                )}
              </motion.button>
              <p className="mt-4 text-gray-400 text-center text-xs">Tes informations servent uniquement à répondre à ta demande.</p>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className="flex flex-col items-center justify-center text-center py-12 px-4 h-full my-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-6"
            >
              <CheckCircle className="w-10 h-10 text-orange-500" />
            </motion.div>
            
            <h4 className="text-2xl font-extrabold text-white mb-3">Demande reçue !</h4>
            <p className="text-gray-300 text-sm leading-relaxed mb-6 max-w-sm">
              Merci <span className="text-orange-400 font-bold">{name}</span>. J'ai bien reçu ta demande et le contexte de ton projet. Je te réponds sous 24 h à <span className="text-white font-medium">{email}</span> avec une proposition adaptée.
            </p>
            
            <motion.button
              id="reset-quote-btn"
              onClick={() => {
                setName("");
                setEmail("");
                setPhone("");
                setLink("");
                setProblem("");
                setBudget("");
                setIsSuccess(false);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-xs text-orange-500 hover:text-orange-400 underline font-mono tracking-wider cursor-pointer"
            >
              Envoyer une autre demande
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
