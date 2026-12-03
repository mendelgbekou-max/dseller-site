import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageCircle, 
  X, 
  Send, 
  Sparkles, 
  CalendarCheck, 
  CornerDownRight
} from "lucide-react";
import { trackEvent } from "../lib/analytics";
import { cases } from "../content/facts";
import { scoreLead, URGENCY_OPTIONS, BUDGET_OPTIONS } from "../lib/leadScore";
import { submitNetlifyForm } from "../lib/netlifyForms";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: Date;
  options?: Array<{ label: string; actionId: string }>;
  linkButton?: { label: string; href?: string; onClick?: () => void };
}

interface ChatbotProps {
  openCalendly: () => void;
}

interface OnboardingState {
  step: "idle" | "activity_selection" | "challenges" | "goal_definition" | "matched_result";
  activityType?: string;
  challenge?: string;
  goal?: string;
}

// Études de cas affichées par Iris : les mêmes que la section « Résultats » du site (facts.ts).
const publicCases = cases.filter((c) => c.validated && c.public);
const CASE_SECTORS = [
  { id: "coaching", label: "💎 Coachs et indépendants", sectors: ["Coaching"] },
  { id: "formation", label: "🎓 Centres de formation", sectors: ["Formation"] },
  { id: "event", label: "🎪 Événementiel", sectors: ["Événementiel"] },
  { id: "edition", label: "📚 Édition et médias", sectors: ["Édition", "Média", "Culture"] },
  { id: "tech", label: "🔗 Tech et ONG", sectors: ["Tech"] },
].filter((sec) => publicCases.some((c) => sec.sectors.includes(c.sector)));

export const Chatbot: React.FC<ChatbotProps> = ({ openCalendly }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProactiveBubble, setShowProactiveBubble] = useState(false);

  // Always listen for open-chatbot events (and handle deferred open if mounted after click)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOpenChatbot = () => {
      setIsOpen(true);
      setShowProactiveBubble(false);
      trackEvent("chatbot_open");
      try {
        (window as any).__dreamSellerOpenChatbot = false;
      } catch (_) {}
    };

    try {
      if ((window as any).__dreamSellerOpenChatbot) {
        handleOpenChatbot();
      }
    } catch (_) {}

    try {
      window.addEventListener("open-chatbot", handleOpenChatbot);
      return () => {
        window.removeEventListener("open-chatbot", handleOpenChatbot);
      };
    } catch (_) {}
  }, []);

  useEffect(() => {
    // Only trigger proactive bubble once per session: after 15s or when scrolling to offers
    let hasBeenShown: string | null = null;
    try {
      hasBeenShown = sessionStorage.getItem("iris_proactive_shown");
    } catch (_) {}
    if (hasBeenShown) return;

    const triggerBubble = () => {
      try {
        if (!isOpen && !sessionStorage.getItem("iris_proactive_shown")) {
          setShowProactiveBubble(true);
          sessionStorage.setItem("iris_proactive_shown", "true");
        }
      } catch (_) {}
    };

    const timer = setTimeout(triggerBubble, 15000);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              triggerBubble();
            }
          });
        },
        { threshold: 0.2 }
      );

      const target = document.getElementById("services");
      if (target) {
        observer.observe(target);
      }
    }

    return () => {
      clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [isOpen]);

  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window === "undefined") return []; // pré-rendu : pas de navigateur
    try {
      const saved = localStorage.getItem("dream_seller_messages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }));
        }
      }
    } catch (e) {
      console.warn("Could not load messages from localStorage", e);
    }
    return [];
  });
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  // Passage de relais vers Mendel (fiche prospect envoyée avec l'accord du visiteur)
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [handoffContact, setHandoffContact] = useState("");
  const [handoffNeed, setHandoffNeed] = useState("");
  const [handoffConsent, setHandoffConsent] = useState(false);
  const [handoffUrgency, setHandoffUrgency] = useState("");
  const [handoffBudget, setHandoffBudget] = useState("");
  const [handoffSending, setHandoffSending] = useState(false);
  const [handoffError, setHandoffError] = useState("");
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, []);

  // Lead qualification flow state
  const [onboarding, setOnboarding] = useState<OnboardingState>(() => {
    try {
      const saved = localStorage.getItem("dream_seller_onboarding");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { step: "idle" };
  });

  // Onboarding greeting flow states
  const [visitorName, setVisitorName] = useState(() => {
    try {
      return localStorage.getItem("dream_seller_visitor_name") || "";
    } catch (e) {}
    return "";
  });
  const [visitorProfession, setVisitorProfession] = useState(() => {
    try {
      return localStorage.getItem("dream_seller_visitor_profession") || "";
    } catch (e) {}
    return "";
  });
  const [greetingStep, setGreetingStep] = useState<"ask_name" | "ask_profession" | "ask_interest" | "completed">(() => {
    try {
      const saved = localStorage.getItem("dream_seller_greeting_step");
      if (saved && ["ask_name", "ask_profession", "ask_interest", "completed"].includes(saved)) {
        return saved as any;
      }
    } catch (e) {}
    return "ask_name";
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem("dream_seller_messages", JSON.stringify(messages));
      } else {
        localStorage.removeItem("dream_seller_messages");
      }
    } catch (e) {
      console.warn("Could not save messages to localStorage", e);
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (visitorName) {
        localStorage.setItem("dream_seller_visitor_name", visitorName);
      } else {
        localStorage.removeItem("dream_seller_visitor_name");
      }
    } catch (e) {}
  }, [visitorName]);

  useEffect(() => {
    try {
      if (visitorProfession) {
        localStorage.setItem("dream_seller_visitor_profession", visitorProfession);
      } else {
        localStorage.removeItem("dream_seller_visitor_profession");
      }
    } catch (e) {}
  }, [visitorProfession]);

  useEffect(() => {
    try {
      localStorage.setItem("dream_seller_greeting_step", greetingStep);
    } catch (e) {}
  }, [greetingStep]);

  useEffect(() => {
    try {
      localStorage.setItem("dream_seller_onboarding", JSON.stringify(onboarding));
    } catch (e) {}
  }, [onboarding]);

  // Menu principal d'Iris (réutilisé à plusieurs endroits)
  const MAIN_MENU: NonNullable<Message["options"]> = [
    { label: "⚡ Diagnostic de mon projet (60 s)", actionId: "start_diagnostic" },
    { label: "💼 Découvrir les 3 offres", actionId: "see_offers" },
    { label: "📈 Études de cas", actionId: "see_cases" },
    { label: "❓ Questions fréquentes", actionId: "see_faq" },
    { label: "📅 Réserver mon audit (150 €)", actionId: "book_call" },
    { label: "📨 Être recontacté par Mendel", actionId: "handoff" }
  ];

  // Message d'accueil : Iris se présente clairement comme une assistante virtuelle
  const initialWelcome = () => {
    const welcomeMsg: Message = {
      id: "welcome-1",
      sender: "bot",
      text:
        "Bonjour et bienvenue ! Je suis *Iris*, l'assistante virtuelle de Mendel GBEKOU.\n\n" +
        "Je peux te présenter ses offres, t'aider à choisir la plus adaptée ou te mettre en relation avec lui.\n\n" +
        "Pour commencer, quel est ton prénom ? 👇\n\n" +
        "English speaker? Feel free to write in English.\n\n" +
        "(Tes messages libres sont traités par un service d'IA de Google : évite d'y indiquer des informations sensibles.)",
      timestamp: new Date()
    };
    setMessages([welcomeMsg]);
    setGreetingStep("ask_name");
  };

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem("dream_seller_messages");
      if (!savedMessages || JSON.parse(savedMessages).length === 0) {
        initialWelcome();
      }
    } catch (e) {
      initialWelcome();
    }
  }, []);

  // Défilement automatique vers le dernier message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const addBotMessage = (text: string, options?: Message["options"], linkButton?: Message["linkButton"]) => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    setIsTyping(true);
    // Court délai d'affichage, uniquement pour la lisibilité
    typingTimer.current = setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text,
          timestamp: new Date(),
          options,
          linkButton
        }
      ]);
      if (!isOpen) {
        setHasNewMessages(true);
      }
    }, 500);
  };

  // Efface toute la conversation et les informations du visiteur (droit à l'effacement)
  const resetConversation = () => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    setIsTyping(false);
    setVisitorName("");
    setVisitorProfession("");
    setOnboarding({ step: "idle" });
    setHandoffOpen(false);
    trackEvent("chatbot_reset");
    initialWelcome();
  };

  // Clic sur un bouton : on affiche le choix du visiteur, puis on exécute l'action
  const handleOptionClick = (label: string, actionId: string) => {
    if (greetingStep !== "completed") {
      setGreetingStep("completed");
    }
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: "user", text: label, timestamp: new Date() }
    ]);
    if (actionId.startsWith("onb_")) {
      handleOnboardingStep(actionId);
      return;
    }
    runAction(actionId);
  };

  // Envoi de la fiche prospect à Mendel (Netlify Forms → e-mail), seulement après accord explicite
  const sendHandoff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoffConsent || !handoffContact.trim()) return;
    setHandoffSending(true);
    setHandoffError("");
    const conversation = messages
      .slice(-12)
      .map((m) => `${m.sender === "user" ? "Visiteur" : "Iris"} : ${m.text}`)
      .join("\n")
      .slice(0, 4000);
    const score = scoreLead({ urgency: handoffUrgency, budget: handoffBudget, recommendedOffer: onboarding.goal, need: handoffNeed });
    try {
      await submitNetlifyForm("iris-lead", {
        score: score.label,
        score_detail: score.detail,
        name: visitorName || "",
        contact: handoffContact.trim().slice(0, 120),
        profession: visitorProfession || "",
        need: handoffNeed.trim().slice(0, 1000),
        urgency: URGENCY_OPTIONS.find((o) => o.value === handoffUrgency)?.label || "",
        budget: BUDGET_OPTIONS.find((o) => o.value === handoffBudget)?.label || "",
        recommended_offer: onboarding.goal || "",
        conversation,
        consent: `Oui, donné le ${new Date().toLocaleString("fr-FR")}`,
      });
      trackEvent("chatbot_handoff_sent");
      setHandoffOpen(false);
      setHandoffContact("");
      setHandoffNeed("");
      setHandoffConsent(false);
      setHandoffUrgency("");
      setHandoffBudget("");
      addBotMessage(
        `C'est transmis${visitorName ? `, *${visitorName}*` : ""} ! Mendel a reçu ta demande et te recontactera personnellement, en général sous 24 h.`,
        [{ label: "↩️ Menu principal", actionId: "go_to_menu" }]
      );
    } catch {
      setHandoffError("L'envoi n'a pas fonctionné. Réessaie, ou écris directement à Mendel sur WhatsApp.");
    } finally {
      setHandoffSending(false);
    }
  };

  // Réponses écrites à l'avance (aucune IA) : elles doivent rester fidèles à iris-knowledge.ts
  const runAction = (actionId: string) => {
    switch (actionId) {
      case "start_diagnostic":
        trackEvent("diagnostic_start");
        setOnboarding({ step: "activity_selection" });
        addBotMessage(
          "Avec plaisir ! Trois questions rapides pour t'orienter.\n\nQuelle est ton activité principale ?",
          [
            { label: "💼 Coach, consultant ou formateur", actionId: "onb_activity_coach" },
            { label: "🎪 Organisateur d'événements", actionId: "onb_activity_event" },
            { label: "🚀 Startup, PME ou entreprise", actionId: "onb_activity_startup" },
            { label: "🎨 Créateur ou projet créatif", actionId: "onb_activity_creatif" }
          ]
        );
        break;

      case "see_offers":
        setOnboarding({ step: "idle" });
        addBotMessage(
          "Mendel propose trois formules :\n\n" +
          "1️⃣ *L'Audit Dream Seller : 150 €*\n" +
          "Payé à la réservation : une analyse de ta présence, une session individuelle de 90 minutes et une feuille de route PDF sur 90 jours. Les 150 € sont déduits si tu passes au consulting ou à la formation dans les 7 jours.\n\n" +
          "2️⃣ *La Méthode Dream Seller (formation) : 350 €*\n" +
          "Un programme complet pour avancer en autonomie. Ouverture prévue en février–mars 2027.\n\n" +
          "3️⃣ *L'Architecture du Rêve (consulting 1:1) : dès 600 €/mois*\n" +
          "4 sessions individuelles par mois, engagement de 3 mois, 5 places par mois. Sur candidature, réponse sous 24 h.\n\n" +
          "Laquelle t'intéresse ?",
          [
            { label: "🔍 L'audit (150 €)", actionId: "offer_audit" },
            { label: "🎓 La formation (350 €)", actionId: "offer_formation" },
            { label: "⭐ Le consulting 1:1", actionId: "offer_coaching" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "see_cases":
        setOnboarding({ step: "idle" });
        addBotMessage(
          "Dans quel secteur veux-tu voir un exemple ?",
          [
            ...CASE_SECTORS.map((sec) => ({ label: sec.label, actionId: `case_sector_${sec.id}` })),
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "case_sector_coaching":
      case "case_sector_formation":
      case "case_sector_event":
      case "case_sector_edition":
      case "case_sector_tech": {
        const sec = CASE_SECTORS.find((x) => `case_sector_${x.id}` === actionId);
        const list = sec ? publicCases.filter((c) => sec.sectors.includes(c.sector)) : [];
        addBotMessage(
          list
            .map((c) => `*${c.displayName}*\n• *Rôle de Mendel* : ${c.role}\n• *Avant* : ${c.before}\n• *Après* : ${c.after}`)
            .join("\n\n") + "\n\nLes noms des clients sont communiqués par Mendel, avec leur accord.",
          [
            { label: "⚡ Faire mon diagnostic", actionId: "start_diagnostic" },
            { label: "📋 Un autre secteur", actionId: "see_cases" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;
      }

      case "see_faq":
        setOnboarding({ step: "idle" });
        addBotMessage(
          "Quelle question te fait hésiter ?",
          [
            { label: "❓ Qu'est-ce qui distingue Mendel ?", actionId: "faq_differentiation" },
            { label: "💰 Pourquoi ces tarifs ?", actionId: "faq_prices" },
            { label: "👥 Je n'ai pas une grande audience", actionId: "faq_no_audience" },
            { label: "⏳ En combien de temps ?", actionId: "faq_speed" },
            { label: "🔧 C'est du community management ?", actionId: "faq_just_cm" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "faq_differentiation":
        addBotMessage(
          "Mendel travaille sur la façon dont ton expertise est perçue : ton positionnement, ton message et la manière de raconter ce que tu fais.\n\n" +
          "L'objectif n'est pas d'obtenir des likes, mais que les bonnes personnes aient envie de te contacter.",
          [
            { label: "📈 Voir les études de cas", actionId: "see_cases" },
            { label: "💼 Voir les offres", actionId: "see_offers" }
          ]
        );
        break;

      case "faq_prices":
        addBotMessage(
          "Chaque formule repose sur un travail individuel de Mendel : analyse de ta situation, stratégie et suivi.\n\n" +
          "Pour démarrer sans gros engagement, l'audit à 150 € est la porte d'entrée : la somme est déduite si tu passes à la suite dans les 7 jours.\n\n" +
          "Pour une question de budget ou de modalités de paiement, le mieux est d'en parler directement avec Mendel.",
          [
            { label: "📨 En parler avec Mendel", actionId: "handoff" },
            { label: "↩️ Autres questions", actionId: "see_faq" }
          ]
        );
        break;

      case "faq_no_audience":
        addBotMessage(
          "Pas besoin d'une grande audience pour commencer. Ce qui compte, c'est que les bonnes personnes comprennent vite ce que tu apportes.\n\n" +
          "Par exemple, Mendel a aidé une coach à signer au moins 3 nouvelles clientes en quelques semaines, en retravaillant son message et sa prospection, sans post viral.",
          [
            { label: "⚡ Faire mon diagnostic", actionId: "start_diagnostic" },
            { label: "↩️ Autres questions", actionId: "see_faq" }
          ]
        );
        break;

      case "faq_speed":
        addBotMessage(
          "Je ne peux pas te promettre de délai : cela dépend de ton point de départ, de ton offre et de ta régularité.\n\n" +
          "Mendel pourra te donner une estimation réaliste après avoir vu ta situation, lors de l'audit.",
          [
            { label: "📈 Voir des exemples", actionId: "see_cases" },
            { label: "📨 En parler avec Mendel", actionId: "handoff" }
          ]
        );
        break;

      case "faq_just_cm":
        addBotMessage(
          "Non : Mendel est consultant, il ne gère pas les comptes de ses clients. Il te conseille et te forme pour que ta communication attire des clients, et tu gardes la main sur tes publications.\n\n" +
          "C'est pensé pour les indépendants, les coachs et les centres de formation.",
          [
            { label: "💼 Voir les offres", actionId: "see_offers" },
            { label: "📨 Transmettre ma demande à Mendel", actionId: "handoff" }
          ]
        );
        break;

      case "handoff":
        trackEvent("chatbot_handoff_open");
        setHandoffOpen(true);
        addBotMessage(
          "Avec plaisir. Laisse-moi un moyen de te recontacter (e-mail ou WhatsApp) : je transmets ta demande et le résumé de notre échange à Mendel, uniquement avec ton accord."
        );
        break;

      case "book_call":
        trackEvent("chatbot_book_call");
        addBotMessage(
          "Avec plaisir ! L'audit (150 €), c'est 90 minutes en visio avec Mendel, puis ta feuille de route sur 90 jours.\n\n" +
          "Tu paies en ligne, puis tu choisis ton créneau : les horaires s'affichent dans ton fuseau horaire. Et si tu préfères d'abord poser une question à Mendel, je peux lui transmettre ta demande.",
          [
            { label: "📨 Être recontacté par Mendel", actionId: "handoff" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ],
          {
            label: "📅 Réserver mon audit (150 €)",
            onClick: () => {
              openCalendly();
              setIsOpen(false);
            }
          }
        );
        break;

      case "apply_coaching":
        trackEvent("apply_coaching_click");
        setIsOpen(false);
        window.open("https://tally.so/r/RWGZlQ", "_blank", "noopener,noreferrer");
        break;

      case "open_formation":
        trackEvent("formation_click", { position: "chatbot" });
        setIsOpen(false);
        // La page Formation présente la liste d'attente
        window.location.href = "/formation";
        break;

      case "offer_audit":
        addBotMessage(
          "*L'Audit Dream Seller (150 €)* est la porte d'entrée idéale.\n\n" +
          "Tu reçois une analyse de tes réseaux et de ton positionnement, une session individuelle de 90 minutes avec Mendel et une feuille de route PDF sur 90 jours. Le paiement se fait à la réservation.\n\n" +
          "Si, dans les 24 h qui suivent la séance, tu estimes que l'audit n'a pas répondu à ta préoccupation, il est remboursé. Et si tu passes au consulting ou à la formation dans les 7 jours, les 150 € sont déduits.",
          [
            { label: "📅 Réserver mon audit (150 €)", actionId: "book_call" },
            { label: "💼 Voir les autres offres", actionId: "see_offers" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "offer_coaching":
        addBotMessage(
          "*L'Architecture du Rêve* est un accompagnement individuel à partir de 600 €/mois : 4 sessions par mois avec Mendel pour structurer ton offre, ton image et ta prise de parole.\n\n" +
          "L'engagement est de 3 mois et Mendel ne prend que 5 personnes par mois. L'accès se fait sur candidature : il répond sous 24 h, puis un appel de sélection gratuit permet de vérifier que vous êtes faits pour travailler ensemble avant tout engagement.",
          [
            { label: "📝 Remplir ma candidature", actionId: "apply_coaching" },
            { label: "🎓 Voir la formation", actionId: "offer_formation" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "offer_formation":
        addBotMessage(
          "*La Méthode Dream Seller* (350 €, paiement unique) ouvrira en février–mars 2027.\n\n" +
          "C'est un programme complet écrit dans Notion (marketing à 360° et psycho-marketing), avec une communauté privée et les mises à jour à vie. Tu peux t'inscrire sur le site pour être prévenu à l'ouverture.",
          [
            { label: "🔔 Être prévenu à l'ouverture", actionId: "open_formation" },
            { label: "📅 Poser une question à Mendel", actionId: "book_call" },
            { label: "↩️ Menu principal", actionId: "go_to_menu" }
          ]
        );
        break;

      case "go_to_menu":
        setOnboarding({ step: "idle" });
        addBotMessage("Que veux-tu faire ?", MAIN_MENU);
        break;

      default:
        break;
    }
  };

  // Diagnostic en 3 questions → recommandation d'une offre
  const handleOnboardingStep = (actionId: string) => {
    if (actionId === "onb_activity_coach") {
      setOnboarding({ step: "challenges", activityType: "Coach / Consultant" });
      addBotMessage(
        "Quel est aujourd'hui ton principal frein ?",
        [
          { label: "👥 J'ai du mal à attirer l'attention", actionId: "onb_challenge_attention" },
          { label: "💰 Mon audience ne devient pas cliente", actionId: "onb_challenge_conversion" },
          { label: "💎 Je n'attire pas la bonne cible", actionId: "onb_challenge_target" },
          { label: "↩️ Recommencer", actionId: "start_diagnostic" }
        ]
      );
    } else if (actionId === "onb_activity_event") {
      setOnboarding({ step: "challenges", activityType: "Organisateur d'événements" });
      addBotMessage(
        "Quel est ton principal défi pour ton événement ?",
        [
          { label: "🎟️ Remplir l'événement", actionId: "onb_challenge_soldout" },
          { label: "📢 Manque de visibilité", actionId: "onb_challenge_local_vis" },
          { label: "↩️ Recommencer", actionId: "start_diagnostic" }
        ]
      );
    } else if (actionId === "onb_activity_startup" || actionId === "onb_activity_creatif") {
      const label = actionId === "onb_activity_startup" ? "Startup / PME" : "Créateur";
      setOnboarding({ step: "challenges", activityType: label });
      addBotMessage(
        "Où se situe le principal blocage ?",
        [
          { label: "📈 Pas assez de prospects réguliers", actionId: "onb_challenge_leads" },
          { label: "🤷 Une image pas assez crédible", actionId: "onb_challenge_credibility" },
          { label: "📐 Une stratégie floue", actionId: "onb_challenge_clarity" },
          { label: "↩️ Recommencer", actionId: "start_diagnostic" }
        ]
      );
    } else if (actionId.startsWith("onb_challenge_")) {
      const labels: Record<string, string> = {
        attention: "Manque de visibilité",
        conversion: "Audience qui ne devient pas cliente",
        target: "Contenu qui n'attire pas la bonne cible",
        soldout: "Remplissage de l'événement",
        local_vis: "Manque de visibilité de l'événement",
        leads: "Pas assez de prospects réguliers",
        credibility: "Image pas assez crédible",
        clarity: "Stratégie floue"
      };
      const chalCode = actionId.replace("onb_challenge_", "");
      setOnboarding((prev) => ({
        ...prev,
        step: "goal_definition",
        challenge: labels[chalCode] || "Autre défi"
      }));
      addBotMessage(
        "Merci, c'est un frein très courant.\n\nComment préfères-tu avancer ?",
        [
          { label: "🧭 Un regard expert sur ma situation", actionId: "onb_goal_delegate" },
          { label: "⭐ Un accompagnement suivi, en 1:1", actionId: "onb_goal_coach" },
          { label: "🎓 Apprendre en autonomie", actionId: "onb_goal_learn" }
        ]
      );
    } else if (actionId.startsWith("onb_goal_")) {
      const goalType = actionId.replace("onb_goal_", "");
      let recommendedOffer = "";
      let rationaleText = "";
      let primary: { label: string; actionId: string };
      let packRoute = "";

      if (goalType === "delegate") {
        recommendedOffer = "L'Audit Dream Seller (150 €)";
        rationaleText = "Pour obtenir un regard expert sans engagement long, l'audit est le bon point de départ : une analyse de ta situation et une feuille de route sur 90 jours.";
        primary = { label: "📅 Réserver mon audit (150 €)", actionId: "book_call" };
        packRoute = "offer_audit";
      } else if (goalType === "coach") {
        recommendedOffer = "L'Architecture du Rêve (consulting 1:1)";
        rationaleText = "Pour être accompagné dans la durée, le consulting individuel est le plus adapté : 4 sessions par mois avec Mendel.";
        primary = { label: "📝 Remplir ma candidature", actionId: "apply_coaching" };
        packRoute = "offer_coaching";
      } else {
        recommendedOffer = "La Méthode Dream Seller (formation)";
        rationaleText = "Pour avancer à ton rythme, la formation te donnera les outils pour travailler toi-même ton message et ta conversion. Elle ouvre en février–mars 2027 : en attendant, l'audit peut te donner un premier plan d'action.";
        primary = { label: "🔔 Être prévenu à l'ouverture", actionId: "open_formation" };
        packRoute = "offer_formation";
      }

      setOnboarding((prev) => ({ ...prev, step: "matched_result", goal: recommendedOffer }));

      trackEvent("diagnostic_complete", {
        activity: onboarding.activityType,
        challenge: onboarding.challenge,
        recommendedOffer
      });

      addBotMessage(
        `Voici ma recommandation :\n\n🎯 Profil : *${onboarding.activityType}*\n⚠️ Défi : *${onboarding.challenge}*\n\n👉 *${recommendedOffer}*\n\n${rationaleText}`,
        [
          primary,
          { label: "💼 En savoir plus sur cette offre", actionId: packRoute },
          { label: "↩️ Recommencer le diagnostic", actionId: "start_diagnostic" },
          { label: "↩️ Menu principal", actionId: "go_to_menu" }
        ]
      );
    }
  };

  // Extraction du prénom sans IA (aucune donnée envoyée à Google pour cette étape)
  const extractFirstName = (raw: string) => {
    const cleaned = raw
      .trim()
      .replace(/^(bonjour|bonsoir|salut|hello|hi|hey)[\s,!.]*/i, "")
      .replace(/^(je m['’]appelle|moi c['’]est|mon prénom est|mon prenom est|mon nom est|je suis|c['’]est|my name is|i am|i['’]m|this is)\s+/i, "");
    const word = cleaned.split(/[\s,.!?;:]+/).find(Boolean) || "";
    const safe = word.replace(/[^\p{L}'’-]/gu, "").slice(0, 30);
    return safe ? safe.charAt(0).toUpperCase() + safe.slice(1) : "";
  };

  // Un message qui ressemble à une question n'est pas traité comme un prénom ou un métier
  const looksLikeQuestion = (text: string) =>
    text.includes("?") || text.trim().split(/\s+/).length > 6;

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const userText = inputValue.trim();
    if (!userText) return;

    trackEvent("chatbot_message_sent");
    setInputValue("");

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: "user", text: userText, timestamp: new Date() }
    ]);

    // Étape 1 : prénom
    if (greetingStep === "ask_name" && !looksLikeQuestion(userText)) {
      const name = extractFirstName(userText);
      setVisitorName(name);
      setGreetingStep("ask_profession");
      addBotMessage(
        `${name ? `Enchantée *${name}* !` : "Enchantée !"}\n\nQuelle est ton activité principale ? (ex. : coach, consultante, formateur, centre de formation, entrepreneur…)`
      );
      return;
    }

    // Étape 2 : activité
    if (greetingStep === "ask_profession" && !looksLikeQuestion(userText)) {
      setVisitorProfession(userText.slice(0, 80));
      setGreetingStep("ask_interest");
      addBotMessage(
        `Merci${visitorName ? ` *${visitorName}*` : ""} !\n\nQue veux-tu faire aujourd'hui ?`,
        MAIN_MENU
      );
      return;
    }

    if (greetingStep !== "completed") {
      setGreetingStep("completed");
    }

    // Conversation libre avec Gemini (via notre serveur)
    setIsTyping(true);

    const chatHistory = [...messages, { id: `temp-${Date.now()}`, sender: "user" as const, text: userText, timestamp: new Date() }]
      .slice(-10)
      .map((msg) => ({
        role: msg.sender === "user" ? ("user" as const) : ("model" as const),
        text: msg.text.slice(0, 1500)
      }));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    fetch("/api/chatbot/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: chatHistory, visitorName, visitorProfession }),
      signal: controller.signal
    })
      .then(async (res) => {
        clearTimeout(timeoutId);
        if (!res.ok) {
          let errJson: any = {};
          try {
            errJson = await res.json();
          } catch (_) {}
          const err: any = new Error(errJson.text || errJson.error || `HTTP ${res.status}`);
          err.status = res.status;
          throw err;
        }
        return res.json();
      })
      .then((data) => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: data.text || "Désolée, je n'ai pas pu formuler de réponse.",
            timestamp: new Date(),
            options: data.suggestedOptions || MAIN_MENU.slice(0, 3)
          }
        ]);
        if (!isOpen) setHasNewMessages(true);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        setIsTyping(false);

        if (error?.name === "AbortError") {
          addBotMessage(
            "La connexion est un peu lente et je n'ai pas pu répondre à temps.\n\nTu peux réessayer, utiliser le menu ou demander à être recontacté par Mendel.",
            [
              { label: "📨 Être recontacté par Mendel", actionId: "handoff" },
              { label: "↩️ Menu principal", actionId: "go_to_menu" }
            ]
          );
          return;
        }

        if (error?.status === 429) {
          addBotMessage(error.message, [{ label: "↩️ Menu principal", actionId: "go_to_menu" }]);
          return;
        }

        console.warn("Iris : réponse IA indisponible, réponse de secours utilisée.", error);
        localFallback(userText);
      });
  };

  // Réponse de secours sans IA : on oriente vers les réponses écrites à l'avance
  const localFallback = (textQuery: string) => {
    const q = textQuery.toLowerCase();
    const has = (...words: string[]) => words.some((w) => new RegExp(`(^|[^\\p{L}])${w}`, "u").test(q));

    if (has("délai", "delai", "rapide", "temps", "combien de temps")) return runAction("faq_speed");
    if (has("prix", "tarif", "combien", "coût", "cout", "budget", "cher")) return runAction("see_offers");
    if (has("audit")) return runAction("offer_audit");
    if (has("formation", "méthode", "methode", "cours")) return runAction("offer_formation");
    if (has("consulting", "coaching", "accompagnement")) return runAction("offer_coaching");
    if (has("cas", "exemple", "résultat", "resultat", "client", "témoignage", "temoignage")) return runAction("see_cases");
    if (has("audience", "abonné", "abonne")) return runAction("faq_no_audience");
    if (has("rendez-vous", "rdv", "réserver", "reserver")) return runAction("book_call");
    if (has("appel", "parler", "mendel", "humain", "contact")) return runAction("handoff");

    addBotMessage(
      "Je ne peux pas répondre librement pour le moment.\n\nVoici ce que je peux te proposer :",
      MAIN_MENU
    );
  };

  const handleToggle = () => {
    if (!isOpen) {
      trackEvent("chatbot_open");
    }
    setIsOpen(!isOpen);
    setHasNewMessages(false);
    setShowProactiveBubble(false);
  };

  return (
    <div id="ai_assistant_chatbot" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 font-sans select-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            transition={{ type: "spring", stiffness: 350, damping: 26 }}
            className="fixed bottom-[74px] left-3 right-3 sm:left-auto sm:right-6 w-auto sm:w-[340px] h-[400px] sm:h-[450px] max-h-[75vh] sm:max-h-[70vh] bg-zinc-950/98 backdrop-blur-md rounded-2xl border border-white/15 shadow-2xl flex flex-col overflow-hidden z-50 text-white"
          >
            {/* Elegant Header with Premium branding */}
            <div className="p-2.5 sm:p-3 bg-gradient-to-r from-orange-500/20 via-zinc-900 to-zinc-950 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="relative shrink-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-black font-extrabold shadow-md shadow-orange-500/10">
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black animate-pulse" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-amber-400 border border-zinc-950 rounded-full animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-[11px] sm:text-xs tracking-wide text-white flex items-center gap-1">
                    Iris • Assistante de Mendel <span className="text-[8px] sm:text-[9px] bg-orange-500/20 text-orange-400 font-extrabold px-1.5 py-0.5 rounded-full">Dream Seller</span>
                  </h3>
                  <p className="text-[10px] text-zinc-400">Assistante virtuelle • réponses automatiques</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
              <button
                onClick={resetConversation}
                className="px-2 py-1 rounded-full text-[10px] text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Effacer la conversation"
                aria-label="Effacer la conversation et recommencer"
              >
                Effacer
              </button>
              <button 
                onClick={handleToggle}
                className="p-2 -mr-1 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center justify-center min-w-[36px] min-h-[36px]"
                title="Fermer"
                aria-label="Fermer l'assistant virtuel Iris"
              >
                <X className="w-4 h-4" />
              </button>
              </div>
            </div>

            {/* Conversational timeline with custom scroll styling */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Historique de la conversation avec Iris"
              className="flex-1 overflow-y-auto p-2.5 sm:p-3 space-y-2.5 sm:space-y-3 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent chat-scroll-area"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] sm:max-w-[90%] rounded-2xl p-2.5 sm:p-3 text-xs leading-relaxed whitespace-pre-wrap break-words transition-all shadow-md ${
                      msg.sender === "user"
                        ? "bg-orange-500 text-black font-semibold rounded-tr-none shadow-orange-500/10 text-left"
                        : "bg-zinc-900 border border-white/5 text-zinc-100 rounded-tl-none font-medium text-left"
                    }`}
                  >
                    {/* Multi-tier formatting helper to support bold titles and metatags in bubbles */}
                    {msg.sender === "bot" ? (
                      msg.text.split("\n").map((line, idx) => (
                        <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
                          {line.split("*").map((chunk, itemIdx) => {
                            if (itemIdx % 2 === 1) {
                              return <strong key={itemIdx} className="text-orange-400 font-extrabold">{chunk}</strong>;
                            }
                            return chunk;
                          })}
                        </p>
                      ))
                    ) : (
                      msg.text
                    )}
                  </div>

                  {/* Attachment custom conversion button */}
                  {msg.sender === "bot" && msg.linkButton && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={msg.linkButton.onClick}
                      className="mt-1.5 flex items-center gap-1.5 justify-center py-1.5 px-3 bg-orange-500 text-black font-extrabold text-[11px] rounded-full shadow-lg shadow-orange-500/15 transition-transform hover:bg-orange-400 cursor-pointer"
                    >
                      <CalendarCheck className="w-3 h-3" />
                      {msg.linkButton.label}
                    </motion.button>
                  )}

                  {/* Suggestion Option Chips following rules of layout hierarchy */}
                  {msg.sender === "bot" && msg.options && (
                    <div className="flex flex-col gap-1 mt-1.5 pl-0.5 w-full max-w-[95%]">
                      {msg.options.map((opt, optIdx) => (
                        <motion.button
                          key={optIdx}
                          whileHover={{ scale: 1.01, x: 2, borderColor: "rgba(249, 115, 22, 0.4)", backgroundColor: "rgba(24, 24, 27, 0.9)" }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleOptionClick(opt.label, opt.actionId)}
                          className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 text-orange-400 hover:text-white rounded-xl text-[11px] font-bold transition-all flex items-start gap-1.5 shadow-sm shadow-black/30 cursor-pointer text-left w-full"
                        >
                          <CornerDownRight className="w-3 h-3 text-orange-500/70 shrink-0 mt-0.5" />
                          <span className="break-words whitespace-normal leading-tight">{opt.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  <span className="text-[9px] text-zinc-400 mt-0.5 px-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}

              {/* Elegant dynamic typing sequence */}
              {isTyping && (
                <div className="flex flex-col items-start animate-fade-in">
                  <div className="bg-zinc-900 border border-white/5 text-zinc-100 rounded-2xl rounded-tl-none p-2 shadow-md flex items-center gap-1">
                    <span className="w-1 h-1 bg-orange-500 rounded-full animate-bounce delay-75" />
                    <span className="w-1 h-1 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1 h-1 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              {/* Formulaire de passage de relais vers Mendel */}
              {handoffOpen && !isTyping && (
                <form onSubmit={sendHandoff} className="flex flex-col gap-2 rounded-2xl border border-orange-500/20 bg-zinc-900 p-3 text-xs text-zinc-200">
                  <label htmlFor="handoff-contact" className="font-bold text-zinc-100">Ton e-mail ou numéro WhatsApp</label>
                  <input
                    id="handoff-contact"
                    value={handoffContact}
                    onChange={(e) => setHandoffContact(e.target.value)}
                    required
                    maxLength={120}
                    placeholder="ex. : toi@exemple.com ou +33 6…"
                    className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
                  />
                  <label htmlFor="handoff-need" className="font-bold text-zinc-100">Ton besoin en une phrase (facultatif)</label>
                  <textarea
                    id="handoff-need"
                    value={handoffNeed}
                    onChange={(e) => setHandoffNeed(e.target.value)}
                    maxLength={1000}
                    rows={2}
                    className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <label htmlFor="handoff-urgency" className="font-bold text-zinc-100">Quand veux-tu avancer ?</label>
                  <select id="handoff-urgency" value={handoffUrgency} onChange={(e) => setHandoffUrgency(e.target.value)} className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500">
                    <option value="">Choisir (facultatif)</option>
                    {URGENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <label htmlFor="handoff-budget" className="font-bold text-zinc-100">Ton budget pour te faire accompagner</label>
                  <select id="handoff-budget" value={handoffBudget} onChange={(e) => setHandoffBudget(e.target.value)} className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500">
                    <option value="">Choisir (facultatif)</option>
                    {BUDGET_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <label className="flex items-start gap-2 leading-snug">
                    <input type="checkbox" checked={handoffConsent} onChange={(e) => setHandoffConsent(e.target.checked)} className="mt-0.5 accent-orange-500" required />
                    <span>J'accepte que mon prénom, mon contact et le résumé de cette conversation soient transmis à Mendel pour qu'il me recontacte.</span>
                  </label>
                  {handoffError ? <p className="text-red-300">{handoffError}</p> : null}
                  <div className="flex gap-2">
                    <button type="submit" disabled={handoffSending || !handoffConsent} className="flex-1 rounded-full bg-orange-500 px-3 py-2 font-bold text-black disabled:opacity-50 cursor-pointer">
                      {handoffSending ? "Envoi…" : "📨 Transmettre à Mendel"}
                    </button>
                    <button type="button" onClick={() => setHandoffOpen(false)} className="rounded-full border border-white/10 px-3 py-2 text-zinc-300 cursor-pointer">
                      Annuler
                    </button>
                  </div>
                </form>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Smart input tray */}
            <form 
              onSubmit={handleSendMessage} 
              className="p-1.5 sm:p-2 bg-zinc-900/50 border-t border-white/5 flex gap-1 bg-zinc-950 items-center justify-between"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Écris ton message…"
                maxLength={1000}
                aria-label="Message à envoyer à Iris"
                className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-orange-500/50 transition-colors cursor-text min-h-[34px]"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Envoyer le message"
                className="w-[34px] h-[34px] bg-orange-500 hover:bg-orange-400 text-black rounded-xl transition-colors shrink-0 flex items-center justify-center cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProactiveBubble && !isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 15, x: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            onClick={() => {
              trackEvent("chatbot_open");
              setIsOpen(true);
              setShowProactiveBubble(false);
            }}
            className="absolute bottom-16 sm:bottom-20 right-0 w-[240px] sm:w-[280px] bg-zinc-950/98 backdrop-blur-md border border-orange-500/50 rounded-2xl p-3 shadow-2xl text-left cursor-pointer hover:border-orange-400 transition-colors z-50 text-white flex gap-2.5 items-start"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-500 to-amber-400 shrink-0 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Sparkles className="w-3.5 h-3.5 text-black" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-orange-400 font-bold uppercase tracking-wider mb-0.5">Iris, assistante virtuelle</p>
              <p className="text-xs text-zinc-200 leading-snug">Une question sur les offres ? Je t'aide à trouver celle qui correspond à ton projet. 👇</p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowProactiveBubble(false);
              }}
              className="text-zinc-400 hover:text-white shrink-0 p-0.5"
              title="Ignorer"
              aria-label="Ignorer la proposition d'Iris"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Messenger floating trigger with ping beacon */}
      <motion.button
        onClick={handleToggle}
        aria-label={isOpen ? "Fermer l'assistant conversationnel Iris" : "Ouvrir l'assistant conversationnel Iris"}
        className={`relative w-12 h-12 sm:w-14 sm:h-14 bg-orange-500 rounded-full shadow-2xl flex items-center justify-center text-black font-bold focus:outline-none cursor-pointer z-50`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <span className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-25" />
        <div className="relative">
          <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-black fill-black" />
          {hasNewMessages && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 border border-black rounded-full" />
          )}
        </div>
      </motion.button>
    </div>
  );
};
