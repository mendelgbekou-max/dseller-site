import React, { ReactNode, useState, useEffect, useRef, useCallback, Suspense, lazy } from "react";
import { motion, AnimatePresence, useScroll, useSpring as useMotionSpring, useMotionValueEvent, useTransform, useMotionValue } from "motion/react";
import { logger, ErrorSeverity } from './lib/logger';
import { trackEvent, getConsent, setConsent } from './lib/analytics';
import { submitNetlifyForm } from './lib/netlifyForms';
import { HowWeWork } from './components/HowWeWork';
import { CaseStudies } from './components/CaseStudies';
import { person, stats, offers, testimonials as testimonialData, faq, ctaLinks, auditCheckoutUrl, type Offer } from './content/facts';

// Où mène « Réserver mon audit » : la page de paiement Chariow, ou Calendly tant que le lien n'est pas renseigné
const auditHref = auditCheckoutUrl || person.calendlyUrl;
// Fond animé : chargé après le contenu principal (il ne s'affiche que sur ordinateur)
const GalaxyBackground = lazy(() => import("./components/GalaxyBackground").then((m) => ({ default: m.GalaxyBackground })));
import { 
  CalendarCheck, 
  UsersRound, 
  Compass, 
  ChartLine, 
  Check,
  ChevronDown,
  Star,
  Zap,
  ArrowRight,
  Menu,
  X,
  User,
  MessageCircle,
  Facebook,
  Linkedin,
  Instagram,
  Shield,
  Lock,
  Target,
  Crown,
  Rocket,
  ArrowLeft,
  Pause,
  Play,
  Sparkles,
  Globe,
  Search,
  GraduationCap,
  FileText
} from "lucide-react";

// Lazy-loaded components for optimal bundle splitting and fast initial LCP
const Chatbot = React.lazy(() => import("./components/Chatbot").then(m => ({ default: m.Chatbot })));
const QuoteForm = React.lazy(() => import("./components/QuoteForm").then(m => ({ default: m.QuoteForm })));
const PopupModal = React.lazy(() => import("react-calendly").then(m => ({ default: m.PopupModal })));

// TODO: migrer vers CDN pour les images hébergées sur Noelshack

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1 .05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
  </svg>
);

const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/share/18852SGk8G/?utm_source=facebook&utm_medium=social&utm_campaign=site", icon: <Facebook className="w-5 h-5" /> },
  { name: "Instagram", href: "https://www.instagram.com/mendel.gsm?utm_source=instagram&utm_medium=social&utm_campaign=site", icon: <Instagram className="w-5 h-5" /> },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/mendel-gbekou-95612a36a?utm_source=linkedin&utm_medium=social&utm_campaign=site", icon: <Linkedin className="w-5 h-5" /> },
  { name: "TikTok", href: "https://www.tiktok.com/@mendelgbekou?utm_source=tiktok&utm_medium=social&utm_campaign=site", icon: <TikTokIcon className="w-5 h-5" /> },
  { name: "WhatsApp", href: "https://chat.whatsapp.com/Dnk3AY123x07p8AlGDjwJQ?utm_source=whatsapp&utm_medium=social&utm_campaign=site", icon: <MessageCircle className="w-5 h-5" /> },
];

const Reveal = ({ children, delay = 0, scale = false }: { children: ReactNode; delay?: number; scale?: boolean }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: scale ? 0.95 : 1 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98], delay }}
  >
    {children}
  </motion.div>
);

const CardReveal = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => {
  const [isReduced, setIsReduced] = useState(false);
  useEffect(() => {
    setIsReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (isReduced) {
    return <div className="h-full">{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 55, filter: "brightness(0.85)" }}
      whileInView={{ 
        opacity: 1, 
        scale: 1, 
        y: 0, 
        filter: "brightness(1)",
        boxShadow: "0 15px 45px -10px rgba(249, 115, 22, 0.15)"
      }}
      viewport={{ once: true, margin: "-85px" }}
      transition={{ 
        type: "spring",
        stiffness: 70,
        damping: 14,
        delay 
      }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
};

const Magnetic = ({ children, strength = 0.5 }: { children: React.ReactNode; strength?: number; key?: React.Key }) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useMotionSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
  const springY = useMotionSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const targetX = (clientX - (left + width / 2)) * strength;
    const targetY = (clientY - (top + height / 2)) * strength;
    x.set(targetX);
    y.set(targetY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY,
      }}
    >
      {children}
    </motion.div>
  );
};

export const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/5 last:border-0 group hover:bg-white/[0.02] transition-colors px-4 rounded-xl">
      <Magnetic strength={0.05}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="w-full py-6 flex items-center justify-between text-left group-hover:text-orange-400 transition-colors cursor-pointer"
        >
          <span className="text-lg font-medium pr-8 break-words">{question}</span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-orange-500' : 'text-gray-400 group-hover:text-orange-400'}`} />
          </motion.div>
        </button>
      </Magnetic>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-gray-400 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = ({ openCalendly }: { openCalendly: (e?: any) => void }) => {
  const { scrollY } = useScroll();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Smooth scroll value for more gradual transitions
  const smoothScrollY = useMotionSpring(scrollY, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const backgroundColor = useTransform(
    smoothScrollY,
    [0, 100],
    ["rgba(9, 9, 11, 0)", "rgba(9, 9, 11, 0.8)"]
  );

  const backdropBlur = useTransform(
    smoothScrollY,
    [0, 100],
    ["blur(0px)", "blur(24px)"]
  );

  const borderBottom = useTransform(
    smoothScrollY,
    [0, 100],
    ["1px solid rgba(255, 255, 255, 0)", "1px solid rgba(255, 255, 255, 0.1)"]
  );

  const paddingY = useTransform(
    smoothScrollY,
    [0, 100],
    ["24px", "12px"]
  );

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isMobileMenuOpen]);

  // Les onglets mènent à leur page ; « Méthode » et « FAQ » restent des sections de l'accueil.
  const navLinks: { name: string; href: string; children?: { name: string; href: string; note: string }[] }[] = [
    {
      name: "Offres",
      href: "/#services",
      children: [
        { name: "L'Audit", href: "/audit", note: "150 € · 90 minutes" },
        { name: "Le Consulting", href: "/consulting", note: "1:1 pendant 3 mois" },
        { name: "La Formation", href: "/formation", note: "Ouverture fév.–mars 2027" },
      ],
    },
    { name: "Méthode", href: "/#methode" },
    { name: "Résultats", href: "/resultats" },
    { name: "À propos", href: "/a-propos" },
    { name: "FAQ", href: "/#faq" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Lien vers une autre page (/audit, /resultats…) : navigation normale.
    if (!href.includes("#")) {
      setIsMobileMenuOpen(false);
      document.body.style.overflow = "auto";
      return;
    }
    e.preventDefault();
    const hash = href.slice(href.indexOf("#"));
    const targetId = hash.slice(1);
    const elem = typeof document !== "undefined" ? document.getElementById(targetId) : null;
    // Section absente de la page actuelle : retour à l'accueil, à la bonne section.
    if (!elem) {
      window.location.href = "/" + hash;
      return;
    }
    href = hash;
    // On ferme d'abord le menu et on rend le défilement à la page (bloqué pendant que le menu est ouvert),
    // puis on défile : sinon, sur mobile, le défilement est annulé et rien ne se passe.
    setIsMobileMenuOpen(false);
    document.body.style.overflow = "auto";
    window.setTimeout(() => {
      const navHeight = 72;
      const top = elem.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      history.replaceState(null, "", href);
    }, 60);
  };

  return (
    <motion.nav 
      style={{ 
        backgroundColor, 
        backdropFilter: backdropBlur,
        WebkitBackdropFilter: backdropBlur,
        borderBottom,
        paddingTop: paddingY,
        paddingBottom: paddingY
      }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <Magnetic strength={0.2}>
          <a 
            href="/"
            aria-label="Accueil — Mendel GBEKOU"
            className="flex items-center gap-2 group relative z-[60]"
          >
            <motion.div 
              whileHover={{ rotate: 12, scale: 1.1 }}
              className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-black shadow-lg shadow-orange-500/20"
            >
              <User className="w-6 h-6" />
            </motion.div>
            <span className="hidden min-[360px]:inline font-display font-bold text-white text-base sm:text-xl tracking-tight truncate max-w-[125px] sm:max-w-none">MENDEL GBEKOU</span>
          </a>
        </Magnetic>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-3 xl:gap-6 ml-6">
          {navLinks.map((link) =>
            link.children ? (
              <div key={link.name} className="relative group/menu">
                <a
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-haspopup="true"
                  className="text-sm font-medium text-gray-400 hover:text-white transition-colors py-2 px-1 whitespace-nowrap inline-flex items-center gap-1"
                >
                  {link.name}
                  <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover/menu:rotate-180" aria-hidden="true" />
                </a>
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible group-focus-within/menu:opacity-100 group-focus-within/menu:visible transition-all">
                  <div className="w-64 rounded-2xl bg-zinc-900  border border-white/10 p-2 shadow-2xl">
                    {link.children.map((c) => (
                      <a key={c.href} href={c.href} className="block rounded-xl px-4 py-3 hover:bg-white/5 transition-colors">
                        <span className="block text-sm font-bold text-white">{c.name}</span>
                        <span className="block text-xs text-gray-400 mt-0.5">{c.note}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
            <Magnetic key={link.name} strength={0.3}>
              <a 
                href={link.href} 
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors relative group py-2 px-1 whitespace-nowrap"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 transition-all group-hover:w-full"></span>
              </a>
            </Magnetic>
            )
          )}
          
          <div className="hidden 2xl:flex items-center gap-3 border-l border-white/10 pl-6">
            {socialLinks.map((social) => (
              <Magnetic key={social.name} strength={0.5}>
                <motion.a
                  whileHover={{ y: -3, color: "#f97316" }}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 transition-colors p-2"
                  title={social.name}
                  aria-label={`Profil ${social.name} de Mendel GBEKOU`}
                >
                  {social.icon}
                </motion.a>
              </Magnetic>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Magnetic strength={0.2}>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  trackEvent('cta_click', { label: 'Réserver mon audit', position: 'navbar' });
                  openCalendly(e);
                }}
                className="hidden xl:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-full text-sm font-bold border border-white/10 transition-all cursor-pointer whitespace-nowrap"
              >
                <CalendarCheck className="w-4 h-4 text-orange-500" />
                Réserver mon audit
              </motion.button>
            </Magnetic>
            <Magnetic strength={0.2}>
              <motion.a 
                whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(249, 115, 22, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                href={person.whatsappUrl} 
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('cta_click', { label: 'Mon WhatsApp', position: 'navbar' });
                }}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-5 py-3 rounded-full text-sm font-bold transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Mon WhatsApp
              </motion.a>
            </Magnetic>
          </div>
        </div>

        {/* Mobile Header Quick Actions with prominent Réserver button */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              trackEvent('cta_click', { label: 'Réserver mon audit', position: 'navbar_mobile_top' });
              openCalendly(e);
            }}
            className="flex items-center gap-1.5 bg-orange-500 text-black px-3.5 py-1.5 rounded-full text-xs font-bold shadow-md shadow-orange-500/20 active:bg-orange-600 transition-colors cursor-pointer"
            aria-label="Réserver mon audit"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Réserver</span>
          </motion.button>

          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            aria-label={isMobileMenuOpen ? "Fermer le menu de navigation mobile" : "Ouvrir le menu de navigation mobile"}
            className="text-white p-2 relative z-[60] bg-white/5 rounded-full backdrop-blur-sm border border-white/10 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown (The "Band") */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full left-0 w-full bg-zinc-950 border-b border-white/10 overflow-hidden lg:hidden z-50"
          >
            <div className="px-6 py-8 flex flex-col gap-6 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain">
              {/* Prominent CTAs at TOP of mobile menu */}
              <div className="flex flex-col gap-3 pb-4 border-b border-white/10">
                <motion.button 
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    trackEvent('cta_click', { label: 'Réserver mon audit', position: 'navbar_mobile' });
                    openCalendly(e);
                  }}
                  className="w-full py-4 rounded-xl bg-orange-500 text-black font-extrabold flex items-center justify-center gap-3 shadow-lg shadow-orange-500/25 cursor-pointer text-base"
                >
                  <CalendarCheck className="w-5 h-5" />
                  Réserver mon audit (150 €)
                </motion.button>
                <motion.a 
                  whileTap={{ scale: 0.98 }}
                  href={person.whatsappUrl} 
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    trackEvent('cta_click', { label: 'Mon WhatsApp', position: 'navbar_mobile' });
                  }}
                  className="w-full py-3.5 rounded-xl bg-white/5 text-white font-bold border border-white/10 flex items-center justify-center gap-3 hover:bg-white/10 text-sm"
                >
                  <MessageCircle className="w-4 h-4 text-orange-500" />
                  Mon WhatsApp direct
                </motion.a>
              </div>

              {navLinks.map((link, i) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  key={link.name}
                >
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="text-xl font-bold text-white hover:text-orange-500 transition-colors flex items-center justify-between group"
                  >
                    {link.name}
                    <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </a>
                  {link.children && (
                    <div className="mt-3 ml-1 pl-4 border-l border-orange-500/40 flex flex-col gap-3">
                      {link.children.map((c) => (
                        <a key={c.href} href={c.href} onClick={(e) => handleNavClick(e, c.href)} className="block">
                          <span className="block text-base font-bold text-gray-200">{c.name}</span>
                          <span className="block text-xs text-gray-400">{c.note}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

const Tilt = ({ children }: { children: ReactNode }) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(
      "ontouchstart" in window || 
      navigator.maxTouchPoints > 0
    );
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useMotionSpring(x);
  const mouseYSpring = useMotionSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={isTouchDevice ? {
        scale: 0.98,
        rotateX: -3,
        rotateY: 3,
        boxShadow: "0 0 25px rgba(249, 115, 22, 0.4)",
        borderColor: "rgba(249, 115, 22, 0.3)",
        transition: { type: "spring", stiffness: 400, damping: 15 }
      } : undefined}
      whileInView={isTouchDevice ? {
        rotateX: [0, -3, 3, 0],
        rotateY: [0, 3, -3, 0],
        transition: {
          duration: 1.6,
          ease: "easeInOut",
          delay: 0.1
        }
      } : undefined}
      viewport={{ once: true, margin: "-50px" }}
      style={{
        rotateY: isTouchDevice ? undefined : rotateY,
        rotateX: isTouchDevice ? undefined : rotateX,
        transformStyle: "preserve-3d",
      }}
      className="relative rounded-2xl"
    >
      {children}
    </motion.div>
  );
};

const AnimatedAvatar = ({ image, name, initial }: { image?: string; name: string; initial: string }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative flex-shrink-0">
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 blur-[5px] -z-10 opacity-50" />
      
      {image && !imageError ? (
        <div className="w-11 h-11 rounded-full border-2 border-orange-500/40 overflow-hidden relative z-10 transition-transform duration-300 hover:scale-105">
          <img 
            src={image} 
            alt={name} 
            width={44}
            height={44}
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
          />
        </div>
      ) : (
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-xs relative z-10 transition-all duration-300 hover:scale-105 flex-shrink-0">
          {initial}
        </div>
      )}
    </div>
  );
};

export const TestimonialCard = ({ name, role, content, initial, image, hook }: { name: string; role: string; content: string; initial: string; image?: string; hook?: string }) => (
  <Tilt>
    <motion.div 
      whileHover={{ 
        y: -10, 
        scale: 1.03, 
        z: 25, 
        boxShadow: "0 25px 40px -10px rgba(249, 115, 22, 0.15)"
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="glass-card p-5 sm:p-6 rounded-2xl mb-6 break-inside-avoid transition-all duration-300 hover:border-orange-500/30 group relative overflow-hidden"
    >
      {hook ? (
        <p className="text-sm font-bold text-orange-400 mb-3 leading-snug">{hook}</p>
      ) : null}
      <p className="text-xs text-gray-300 mb-6 italic leading-relaxed font-sans break-words">"{content}"</p>
      <div className="flex items-center gap-4">
        <AnimatedAvatar image={image} name={name} initial={initial} />
        <div>
          <p className="font-bold text-white text-sm tracking-wide">{name}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5 font-mono">{role}</p>
        </div>
      </div>
    </motion.div>
  </Tilt>
);


// Témoignages : défilement infini en colonnes (CSS, avec pause) ou carrousel
const ScrollingColumn = ({ testimonials, reverse = false, duration = 50 }: { testimonials: any[]; reverse?: boolean; duration?: number }) => (
  <div className="testi-col h-[500px] sm:h-[700px] overflow-hidden relative">
    <div className={`testi-scroll flex flex-col ${reverse ? "testi-up" : "testi-down"}`} style={{ animationDuration: `${duration}s` }}>
      {[...testimonials, ...testimonials].map((t, i) => (
        <div key={`${t.name}-${i}`} aria-hidden={i >= testimonials.length ? true : undefined}>
          <TestimonialCard {...t} />
        </div>
      ))}
    </div>
    <div className="absolute inset-x-0 top-0 h-32 sm:h-48 bg-gradient-to-b from-zinc-950 via-zinc-950/90 to-transparent z-10 pointer-events-none"></div>
    <div className="absolute inset-x-0 bottom-0 h-32 sm:h-48 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent z-10 pointer-events-none"></div>
  </div>
);

const HorizontalCarousel = ({ testimonials }: { testimonials: any[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dx: number) => containerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  return (
    <div className="relative w-full overflow-hidden px-4 sm:px-0">
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto pb-8 pt-4 scrollbar-hide snap-x snap-mandatory"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {testimonials.map((t, i) => (
          <div key={`${t.name}-${i}`} className="w-[300px] sm:w-[380px] flex-shrink-0 snap-center">
            <TestimonialCard {...t} />
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-4 mt-4">
        <button onClick={() => scrollBy(-360)} className="w-12 h-12 rounded-full border border-white/10 bg-zinc-950/40 text-white flex items-center justify-center hover:bg-orange-500 hover:text-black hover:border-orange-500 transition-all cursor-pointer shadow-lg" aria-label="Témoignage précédent">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button onClick={() => scrollBy(360)} className="w-12 h-12 rounded-full border border-white/10 bg-zinc-950/40 text-white flex items-center justify-center hover:bg-orange-500 hover:text-black hover:border-orange-500 transition-all cursor-pointer shadow-lg" aria-label="Témoignage suivant">
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Liste d'attente (offre pas encore en vente) : prénom + e-mail, envoyés à Netlify Forms
export const WaitlistForm = ({ offerName }: { offerName: string }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      await submitNetlifyForm("formation-waitlist", { name: name.trim(), email: email.trim() });
      trackEvent("waitlist_signup", { offer: offerName });
      setState("done");
    } catch {
      setState("error");
    }
  };
  if (state === "done") {
    return (
      <p className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4 text-sm text-gray-200 text-center">
        C’est noté{name ? `, ${name.trim()}` : ""} ! Tu seras parmi les premiers prévenus à l’ouverture.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label className="sr-only" htmlFor="waitlist-name">Ton prénom</label>
      <input id="waitlist-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="Ton prénom" className="w-full rounded-full bg-zinc-900 border border-white/10 px-5 py-3 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:border-orange-500" />
      <label className="sr-only" htmlFor="waitlist-email">Ton e-mail</label>
      <input id="waitlist-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} placeholder="Ton e-mail" className="w-full rounded-full bg-zinc-900 border border-white/10 px-5 py-3 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:border-orange-500" />
      <button type="submit" disabled={state === "sending"} className="w-full py-4 rounded-full bg-white text-black font-extrabold text-xs sm:text-sm md:hover:bg-orange-500 transition-all shadow-lg cursor-pointer disabled:opacity-60">
        {state === "sending" ? "Inscription…" : "🔔 Me prévenir à l'ouverture"}
      </button>
      {state === "error" ? <p className="text-xs text-red-300 text-center">Oups, l’inscription n’a pas pu partir. Réessaie dans un instant.</p> : null}
      <p className="text-xs text-gray-400 text-center">Un seul e-mail à l’ouverture. Pas de spam.</p>
    </form>
  );
};

const offerPresentation: Record<Offer["id"], { icon: ReactNode; highlightIcon: ReactNode; primary: boolean }> = {
  audit: { icon: <Target className="w-6 h-6 text-black" />, highlightIcon: <ChartLine className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />, primary: true },
  formation: { icon: <GraduationCap className="w-6 h-6 text-black" />, highlightIcon: <Sparkles className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />, primary: false },
  consulting: { icon: <Rocket className="w-6 h-6 text-black fill-black" />, highlightIcon: <Crown className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />, primary: true },
};

const OfferCard = ({ offer, openCalendly }: { offer: Offer; openCalendly: (e?: any) => void }) => {
  const look = offerPresentation[offer.id];
  const buttonClass = look.primary
    ? "w-full py-4 rounded-full bg-orange-500 text-black font-extrabold text-xs sm:text-sm md:hover:bg-orange-400 active:bg-orange-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer"
    : "w-full py-4 rounded-full bg-white text-black font-extrabold text-xs sm:text-sm md:hover:bg-orange-500 md:hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer";
  const href = offer.id === "formation" ? ctaLinks.formation : offer.id === "consulting" ? ctaLinks.consulting : auditHref;
  const opensNewTab = offer.id !== "audit" || Boolean(auditCheckoutUrl);

  return (
    <Tilt>
      <motion.div
        whileHover={{ y: -10, scale: 1.02, z: 25, boxShadow: "0 35px 60px -15px rgba(249, 115, 22, 0.12)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-zinc-950/95 backdrop-blur-sm p-8 sm:p-10 rounded-[2rem] border border-white/5 hover:border-orange-500/30 transition-colors h-full flex flex-col group relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/10 transition-colors"></div>

        <div className="flex justify-between items-start mb-6">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center">{look.icon}</div>
          <div className="border border-orange-500/30 text-orange-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {offer.badge}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-3xl font-bold text-white mb-2">{offer.name}</h3>
          <p className="text-orange-500 font-bold text-sm">{offer.tagline}</p>
        </div>

        <p className="text-gray-300 mb-8 text-sm sm:text-base leading-relaxed break-words">{offer.description}</p>

        <div className="border-t border-white/10 my-6"></div>

        <p className="text-xs text-gray-400 font-black tracking-widest uppercase mb-4">CE QUI EST INCLUS :</p>
        <ul className="space-y-4 mb-8">
          {offer.includes.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-300">
              <div className="w-5 h-5 rounded-full bg-orange-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Check className="w-3 h-3 text-orange-500" />
              </div>
              <span className="text-xs sm:text-sm text-gray-300 font-medium break-words">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <div className="bg-orange-950/20 border border-orange-500/10 rounded-2xl p-4 flex items-start gap-4 mb-8">
            {look.highlightIcon}
            <div>
              <p className="text-xs font-black text-orange-500 uppercase tracking-wider mb-0.5">{offer.highlightTitle}</p>
              <p className="text-xs text-gray-300 leading-relaxed font-sans break-words">{offer.highlightText}</p>
            </div>
          </div>

          <div className="text-center mb-6">
            <p className="text-xs text-gray-400 uppercase tracking-widest font-mono mb-1">INVESTISSEMENT</p>
            <p className="text-3xl sm:text-4xl font-black text-orange-400 tracking-tight">{offer.priceLabel}</p>
            <p className="text-xs text-gray-400 mt-1">{offer.priceNote}</p>
          </div>

          {offer.status === "waitlist" ? (
            <WaitlistForm offerName={offer.name} />
          ) : (
          <Magnetic strength={0.1}>
            <motion.a
              href={href}
              target={opensNewTab ? "_blank" : undefined}
              rel={opensNewTab ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                trackEvent("cta_click", { label: offer.ctaLabel, position: `services_${offer.id}` });
                if (offer.id === "audit" && !auditCheckoutUrl) openCalendly(e);
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              className={buttonClass}
            >
              {offer.ctaLabel}
            </motion.a>
          </Magnetic>
          )}

          {offer.footnote ? <p className="text-xs text-gray-400 italic text-center mt-3">{offer.footnote}</p> : null}
          <a
            href={`/${offer.id}`}
            className="mt-4 inline-flex items-center justify-center gap-1 text-sm font-bold text-orange-400 hover:text-orange-300 w-full"
          >
            Tout savoir sur cette offre <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </Tilt>
  );
};

/** Ce que chaque page reçoit de la structure commune (menu, pied de page, Iris…). */
export type PageCtx = { bookAudit: (e?: any) => void; Reveal: typeof Reveal };

export default function App({ renderPage }: { renderPage?: (ctx: PageCtx) => ReactNode } = {}) {
  const { scrollYProgress } = useScroll();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isCalendlyOpen, setIsCalendlyOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"columns" | "carousel">("columns");
  const [isCopied, setIsCopied] = useState(false);
  const [aboutImageError, setAboutImageError] = useState(false);
  // Bandeau cookies : affiché tant que le visiteur n'a ni accepté ni refusé
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  useEffect(() => {
    setShowCookieBanner(getConsent() === null);
  }, []);

  const handleCopyLink = () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText("https://dseller.site/");
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2200);
      }
    } catch (_) {}
  };

  // Elite multi-layered scroll parallax transforms
  const yBadge = useTransform(scrollYProgress, [0, 0.4], [0, -45]);
  const yTitle = useTransform(scrollYProgress, [0, 0.4], [0, 15]);
  const yDesc = useTransform(scrollYProgress, [0, 0.4], [0, 35]);
  const yButtons = useTransform(scrollYProgress, [0, 0.4], [0, 50]);
  const yGlowTop = useTransform(scrollYProgress, [0, 0.2], [0, -100]);
  const yGlowBottom = useTransform(scrollYProgress, [0, 0.2], [0, 100]);

  // Cinematic word-by-word reveal configurations
  const titleWordsLine1 = ["Tu", "as", "un", "rêve."];
  const titleWordsLine2 = ["Je", "t'aide", "à", "le", "vendre."];

  const titleContainerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const wordVariants = {
    hidden: {
      y: "115%",
      opacity: 0,
      rotateZ: 3
    },
    visible: {
      y: "0%",
      opacity: 1,
      rotateZ: 0,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number]
      }
    }
  };

  // « Réserver mon audit » : page de paiement Chariow (nouvel onglet), sinon Calendly en attendant le lien
  const bookAudit = useCallback((e?: any) => {
    if (e && e.preventDefault) e.preventDefault();
    if (auditCheckoutUrl) {
      trackEvent("audit_checkout_open");
      window.open(auditCheckoutUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setIsCalendlyOpen(true);
  }, []);

  const openCalendly = useCallback((e?: any) => {
    try {
      if (e && e.preventDefault) e.preventDefault();
      trackEvent("calendly_open");
      setIsCalendlyOpen(true);
    } catch (error) {
      logger.captureException(error, ErrorSeverity.HIGH, { context: 'openCalendly' });
    }
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setShowBackToTop(latest > 0.1);
  });

  const scaleX = useMotionSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Témoignages : seuls ceux dont "validated" vaut true dans src/content/facts.ts sont affichés.
  const testimonials = testimonialData.filter((t) => t.validated);
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);
  // Répartition des témoignages en 3 colonnes
  const testimonialCols = [0, 1, 2].map((c) => testimonials.filter((_, i) => i % 3 === c));
  const statById = (id: string) => stats.find((st) => st.id === id && st.validated);

  return (
    <div className="min-h-screen selection:bg-orange-500/30 scroll-smooth bg-transparent">
      <div className="film-grain" />
      <Suspense fallback={null}>
        <GalaxyBackground />
      </Suspense>
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-orange-500 origin-left z-[100]"
        style={{ scaleX }}
      />
      <Navbar openCalendly={bookAudit} />

      {renderPage ? renderPage({ bookAudit, Reveal }) : (<>
      {/* HERO SECTION */}
      <header id="home" className="relative overflow-hidden pb-20 pt-32 sm:pt-40 border-b border-white/10 min-h-screen flex items-center justify-center bg-grid">
        {/* Background Gradients */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            style={{ y: yGlowTop }}
            className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-orange-500/20 blur-[120px] rounded-full"
          />
          <motion.div 
            style={{ y: yGlowBottom }}
            className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-amber-500/5 blur-[100px] rounded-full"
          />
        </div>
        
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div>

            <motion.div 
              style={{ y: yBadge }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 font-semibold text-sm mb-8 tracking-wide"
            >
              <Zap className="w-4 h-4 fill-orange-400" />
              <span>Mendel GBEKOU • THE DREAM SELLER</span>
            </motion.div>
            
            <motion.div style={{ y: yTitle }} className="relative overflow-hidden inline-block py-2 mb-8 select-none w-full">
              <h1 className="text-4xl sm:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tighter text-white leading-[0.9] max-w-4xl mx-auto relative z-10">
                <motion.span 
                  variants={titleContainerVariants}
                  initial={false}
                  animate="visible"
                  className="flex flex-wrap justify-center gap-x-2.5 sm:gap-x-4"
                >
                  {titleWordsLine1.map((word, i) => (
                    <React.Fragment key={i}>
                      <span className="inline-block overflow-hidden py-1">
                        <motion.span variants={wordVariants} className="inline-block">
                          {word}
                        </motion.span>
                      </span>{" "}
                    </React.Fragment>
                  ))}
                  <br className="hidden sm:block w-full" />{" "}
                  <span className="inline-block overflow-hidden py-1">
                    <motion.span variants={wordVariants} className="inline-block">
                      <span className="text-gradient">Je t'aide à le vendre.</span>
                    </motion.span>
                  </span>
                </motion.span>
              </h1>
              
              {/* Cinematic light sweep overlay */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  delay: 2.5,
                  duration: 2.2,
                  ease: "easeInOut",
                  repeat: 0
                }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none z-20"
              />
            </motion.div>

            {/* Ligne de preuve sociale avant le paragraphe descriptif */}
            <div className="text-sm text-gray-400 flex flex-wrap items-center justify-center gap-2 mb-4 mt-6">
              {["clients", "revenue", "experience"].map((id, i) => {
                const st = statById(id);
                if (!st) return null;
                return (
                  <React.Fragment key={id}>
                    {i > 0 ? <span aria-hidden="true">•</span> : null}
                    <span><span className="text-orange-500 font-bold">{st.value}</span> {st.label}</span>
                  </React.Fragment>
                );
              })}
            </div>

            <motion.p 
              style={{ y: yDesc }}
              className="text-base sm:text-lg lg:text-xl leading-8 text-gray-300 max-w-2xl mx-auto mb-10 px-4 sm:px-0"
            >
              Consultant social media marketing pour indépendants, coachs et centres de formation qui veulent transformer leur audience en clients.
            </motion.p>
            
            <motion.div 
              style={{ y: yButtons }}
              className="flex flex-col items-center justify-center gap-4 w-full sm:w-auto px-4 sm:px-0"
            >
              <Magnetic strength={0.1}>
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ 
                    scale: 0.95,
                    boxShadow: "0 0 35px rgba(249, 115, 22, 0.9)",
                    backgroundColor: "#ea580c"
                  }}
                  href={auditHref}
                  target={auditCheckoutUrl ? "_blank" : undefined}
                  rel={auditCheckoutUrl ? "noopener noreferrer" : undefined}
                  onClick={(e) => {
                    trackEvent("cta_click", { label: "Réserver mon audit", position: "hero" });
                    bookAudit(e);
                  }}
                  className="w-full sm:w-auto glow-button rounded-full bg-orange-500 px-10 py-5 text-lg font-bold text-black md:hover:bg-orange-400 active:bg-orange-600 transition-all duration-300 flex items-center justify-center shadow-lg shadow-orange-500/20 cursor-pointer"
                >
                  <CalendarCheck className="mr-3 w-6 h-6" /> Réserver mon audit · 150 €
                </motion.a>
              </Magnetic>

              <a 
                href="#quote-form" 
                onClick={(e) => {
                  e.preventDefault();
                  trackEvent("cta_click", { label: "Demande une proposition écrite", position: "hero" });
                  const elem = document.getElementById("quote-form");
                  if (elem) {
                    elem.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="text-sm text-gray-400 underline-offset-4 hover:underline hover:text-orange-400 transition-colors cursor-pointer"
              >
                Pas disponible pour un appel ? Demande une proposition écrite →
              </a>
            </motion.div>
          </div>
        </div>
      </header>

      {/* MAIN SEMANTIC CONTENT */}
      <main id="main-content">

      {/* 3 PORTES D'ENTRÉE */}
      <section className="py-12 relative z-10 -mt-8 sm:-mt-12" aria-labelledby="par-ou-commencer">
        <div className="max-w-5xl mx-auto px-4">
          <h2 id="par-ou-commencer" className="sr-only">Par où commencer ?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Carte 1 — Froid (gratuit) */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 hover:border-orange-500/30 transition-colors min-h-[200px] flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-4 group-hover:scale-105 transition-transform">
                  <Search className="w-5 h-5 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Je veux comprendre</h3>
                <p className="text-sm text-gray-400 mb-6">Diagnostic gratuit en 60 secondes</p>
              </div>
              <button
                onClick={() => {
                  trackEvent("cta_click", { label: "Faire mon diagnostic", position: "3_portes" });
                  try {
                    (window as any).__dreamSellerOpenChatbot = true;
                  } catch (_) {}
                  window.dispatchEvent(new CustomEvent("open-chatbot"));
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent("open-chatbot"));
                  }, 600);
                }}
                className="w-full py-3 px-4 rounded-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider border border-white/10 hover:border-orange-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Faire mon diagnostic <ArrowRight className="w-4 h-4 text-orange-400" />
              </button>
            </div>

            {/* Carte 2 — Tiède (150 €) */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 hover:border-orange-500/30 transition-colors min-h-[200px] flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-4 group-hover:scale-105 transition-transform">
                  <Target className="w-5 h-5 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Je veux essayer</h3>
                <p className="text-sm text-gray-400 mb-6">Audit complet à 150 € — déduit de la suite sous 7 jours</p>
              </div>
              <button
                onClick={(e) => {
                  trackEvent("cta_click", { label: "Réserver mon audit", position: "3_portes" });
                  bookAudit(e);
                }}
                className="w-full py-3 px-4 rounded-full bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-500/20"
              >
                <CalendarCheck className="w-4 h-4" /> Réserver mon audit
              </button>
            </div>

            {/* Carte 3 — Chaud (600 €+/mois) */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 hover:border-orange-500/30 transition-colors min-h-[200px] flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-4 group-hover:scale-105 transition-transform">
                  <Rocket className="w-5 h-5 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Je veux être guidé</h3>
                <p className="text-sm text-gray-400 mb-6">Consulting Premium à partir de 600 €/mois</p>
              </div>
              <a
                href="https://tally.so/r/RWGZlQ"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("cta_click", { label: "Postuler au consulting", position: "3_portes" })}
                className="w-full py-3 px-4 rounded-full bg-orange-500 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 hover:bg-orange-400 transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4" /> Postuler
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CHIFFRES (depuis src/content/facts.ts) */}
      <section className="py-12 sm:py-20 border-b border-white/5 bg-zinc-950/50" aria-label="Chiffres clés">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
            {[
              { id: "followers", icon: <UsersRound className="w-6 h-6 text-orange-500/70" />, color: "text-white" },
              { id: "clients", icon: <Compass className="w-6 h-6 text-orange-500/70" />, color: "text-white" },
              { id: "experience", icon: <Zap className="w-6 h-6 text-amber-500/70" />, color: "text-amber-400" },
              { id: "revenue", icon: <ChartLine className="w-6 h-6 text-orange-500/70" />, color: "text-orange-500" },
            ].map(({ id, icon, color }, i) => {
              const st = statById(id);
              if (!st) return null;
              return (
                <Reveal key={id} delay={0.1 * (i + 1)}>
                  <div className="space-y-1 p-4 rounded-2xl hover:bg-white/5 transition-colors">
                    <div className="flex justify-center mb-2">{icon}</div>
                    <p className={`text-2xl sm:text-3xl font-bold whitespace-nowrap ${color}`}>{st.value}</p>
                    <p className="text-sm text-gray-400 uppercase tracking-widest">{st.label}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION PROBLÈMES */}
      <section id="problems" className="py-24 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-950/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-white sm:text-5xl mb-6 px-4">
                Ton rêve est <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-500">invisible.</span>
              </h2>
              <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto italic px-4">"J'ai une vision incroyable, mais personne ne s'y intéresse..." C'est le drame de l'entrepreneur passionné qui ne sait pas vendre son rêve.</p>
            </div>
          </Reveal>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 px-4 sm:px-0 max-w-4xl mx-auto">
            <Reveal delay={0.1}>
              <Tilt>
                <div className="glass-card p-8 rounded-2xl border-amber-900/30 hover:border-amber-700/50 transition-all duration-500 group h-full">
                  <div className="w-14 h-14 bg-amber-950/40 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-amber-900/30 transition-all duration-300">
                    <div className="relative">
                      <UsersRound className="w-7 h-7 text-amber-500" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-600 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white">L'Expert Invisible</h3>
                  <p className="text-gray-400 leading-relaxed">Tu es une brute dans ton domaine, mais ton audience est un désert. L'algorithme t'enterre parce que tu ne sais pas "vendre" ton génie. Chaque jour qui passe, tes concurrents moins compétents mais plus visibles te volent tes clients. C'est une hémorragie de revenus que tu ne peux plus ignorer.</p>
                </div>
              </Tilt>
            </Reveal>
            <Reveal delay={0.2}>
              <Tilt>
                <div className="glass-card p-8 rounded-2xl border-orange-500/10 hover:border-orange-500/40 transition-all duration-500 group h-full">
                  <div className="w-14 h-14 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all duration-300">
                    <Compass className="w-7 h-7 text-orange-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white">L'Autorité de Façade</h3>
                  <p className="text-gray-400 leading-relaxed">Tu postes, tu as peut-être même des vues, mais ton compte bancaire reste muet. Ton contenu n'inspire pas confiance, il ne crée pas de désir. Tu es perçu comme un simple créateur de contenu, pas comme l'expert incontournable. Sans autorité réelle, tu resteras condamné à mendier des likes au lieu de signer des contrats.</p>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION OFFRES */}
      <section className="py-20 sm:py-32 bg-zinc-900/50 relative overflow-hidden" id="services">
        {/* Decorative elements */}
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-orange-500/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/5 blur-[150px] rounded-full"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal>
            <div className="text-center mb-16 sm:mb-24 px-4">
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight uppercase">
                Voici ce que <span className="text-orange-500">je te</span> <span className="text-amber-500">propose</span>
              </h2>
              <p className="text-base sm:text-lg text-gray-400 max-w-3xl mx-auto font-sans">
                Trois solutions d'élite pour transformer ta présence digitale en levier de conversion. Choisis ton format et passons à l'action.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-7xl mx-auto">
            {offers.map((offer, i) => (
              <CardReveal key={offer.id} delay={0.1 * (i + 1)}>
                <OfferCard offer={offer} openCalendly={openCalendly} />
              </CardReveal>
            ))}
          </div>

          {/* Bottom Features Row */}
          <div className="border-t border-white/5 mt-20 pt-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors duration-300 bg-zinc-950/20">
                <div className="w-12 h-12 rounded-full border-2 border-orange-500/30 flex items-center justify-center flex-shrink-0 bg-orange-500/5">
                  <Shield className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-1">APPROCHE PREMIUM</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">Des stratégies haut niveau adaptées à ta vision.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors duration-300 bg-zinc-950/20">
                <div className="w-12 h-12 rounded-full border-2 border-orange-500/30 flex items-center justify-center flex-shrink-0 bg-orange-500/5">
                  <Lock className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-1">RÉSULTATS MESURABLES</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">Des actions concrètes pour des résultats réels.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors duration-300 bg-zinc-950/20">
                <div className="w-12 h-12 rounded-full border-2 border-orange-500/30 flex items-center justify-center flex-shrink-0 bg-orange-500/5">
                  <User className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-1">ACCOMPAGNEMENT HUMAIN</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">Plus qu'un prestataire, un partenaire dans ta réussite.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors duration-300 bg-zinc-950/20">
                <div className="w-12 h-12 rounded-full border-2 border-orange-500/30 flex items-center justify-center flex-shrink-0 bg-orange-500/5">
                  <Zap className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-1">PLACES LIMITÉES</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">Pour garantir un accompagnement de qualité et sur-mesure.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMMENT ON TRAVAILLE ENSEMBLE */}
      <HowWeWork Reveal={Reveal} />

      {/* RÉSULTATS (études de cas) */}
      <CaseStudies Reveal={Reveal} />

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-20 sm:py-32 bg-transparent relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/5 blur-[120px] rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal>
            <div className="text-center mb-16 sm:mb-24 px-4">
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                Tu ne seras pas le <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">cobaye t'inquiète.</span>
              </h2>
              <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto">Ils m'ont fait confiance avant toi, et voici ce qu'ils disent de ce qu'on a construit ensemble.</p>
            </div>
          </Reveal>

          <div className="flex flex-wrap justify-center items-center gap-3 mb-12">
            <div className="inline-flex rounded-full bg-zinc-900/80 p-1 border border-white/5 shadow-inner">
              {([["columns", "Défilé infini"], ["carousel", "Carrousel panorama"]] as const).map(([mode, label]) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  aria-pressed={viewMode === mode}
                  className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                    viewMode === mode ? "bg-orange-500 text-black shadow-lg shadow-orange-500/25" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {viewMode === "columns" ? (
              <button
                onClick={() => setTestimonialsPaused((p) => !p)}
                aria-pressed={testimonialsPaused}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-xs font-bold uppercase tracking-wider text-gray-300 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
              >
                {testimonialsPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
                {testimonialsPaused ? "Reprendre" : "Pause"}
              </button>
            ) : null}
          </div>

          {viewMode === "columns" ? (
            <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-4 sm:px-0 ${testimonialsPaused ? "testi-paused" : ""}`}>
              <ScrollingColumn testimonials={testimonialCols[0]} duration={45} />
              <div className="hidden sm:block">
                <ScrollingColumn testimonials={testimonialCols[1]} reverse duration={55} />
              </div>
              <div className="hidden md:block">
                <ScrollingColumn testimonials={testimonialCols[2]} duration={50} />
              </div>
            </div>
          ) : (
            <HorizontalCarousel testimonials={testimonials} />
          )}
          
          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-4 py-3 px-8 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex -space-x-3">
                {testimonials.filter((t) => t.image).slice(0, 4).map((t) => ({ url: t.image!, initial: t.initial, name: t.name }))
.map((item, idx) => (
                  <div key={idx} className="w-10 h-10 rounded-full border-2 border-zinc-950 bg-zinc-900 text-orange-400 text-xs font-bold flex items-center justify-center overflow-hidden relative">
                    <span aria-hidden="true">{item.initial}</span>
                    <img 
                      src={item.url} 
                      alt={item.name} 
                      width={40}
                      height={40}
                      referrerPolicy="no-referrer" 
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover absolute inset-0"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-300 font-medium">Ils m’ont fait confiance</p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-20 sm:py-32 bg-transparent relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 sm:gap-20 items-start">
            <div className="md:sticky md:top-32">
              <Reveal>
                <div className="relative group max-w-md mx-auto lg:max-w-none">
                  <div className="absolute -inset-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity duration-500"></div>
                  
                  {/* Image with Blob Mask to simulate background removal */}
                  <div className="relative aspect-square sm:aspect-auto sm:h-[400px] md:h-[500px] lg:h-[600px] w-full overflow-hidden rounded-3xl">
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.6 }}
                      className="w-full h-full"
                      style={{
                        maskImage: 'radial-gradient(circle at 50% 40%, black 60%, transparent 95%)',
                        WebkitMaskImage: 'radial-gradient(circle at 50% 40%, black 60%, transparent 95%)',
                      }}
                    >
                      {!aboutImageError ? (
                        <img 
                          src={person.photo} 
                          alt="Mendel GBEKOU - À propos" 
                          width={500}
                          height={600}
                          className="w-full h-full object-cover object-top grayscale hover:grayscale-0 transition-all duration-700"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          onError={() => setAboutImageError(true)}
                        />
                      ) : (
                        <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center border border-white/10 rounded-3xl p-8">
                          <span className="font-display font-black text-6xl sm:text-7xl text-orange-500 tracking-tighter">MG</span>
                          <span className="text-xs uppercase tracking-widest text-gray-400 mt-2 font-mono">Mendel Gbekou</span>
                        </div>
                      )}
                    </motion.div>
                  </div>

                  {/* Floating Badge */}
                  <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 bg-orange-500 text-black p-4 sm:p-5 rounded-2xl shadow-2xl rotate-3 z-10">
                    <p className="text-2xl sm:text-3xl font-black leading-none">{person.experienceShort}</p>
                    <p className="text-[10px] sm:text-xs font-bold uppercase tracking-tighter">d’expérience</p>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="space-y-8 sm:space-y-10">
            <Reveal delay={0.2}>
              <h2 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
                Qui <span className="text-gradient">suis-je ?</span>
              </h2>
              <p className="text-base sm:text-lg text-gray-300 leading-relaxed border-l-2 border-orange-500/30 pl-6 py-1">
                Social Media Marketeur, Vendeur de rêve et apparemment, le génie de son domaine — enfin, ce n'est pas moi qui le dis.
              </p>
              <div className="space-y-6 text-gray-300">
                <p className="text-base sm:text-lg leading-relaxed">
                  Moi, je suis <span className="text-white font-semibold">Mendel GBEKOU</span>. Depuis plus de cinq ans, je vis et respire le digital. Journaliste, community manager, social media manager, media buyer — j'ai porté plusieurs casquettes, pas parce que je savais pas quoi choisir, mais parce que je voulais tout comprendre. Le contenu, l'audience, la psychologie derrière le scroll, ce qui fait qu'un message vend et un autre disparaît dans le vide.
                </p>

                <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                  <h3 className="text-white font-bold mb-3">Concrètement, un Vendeur de Rêve, c’est quelqu’un qui :</h3>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>→ Transforme une expertise en histoire désirable</li>
                    <li>→ Transforme une audience passive en clients qui achètent</li>
                    <li>→ Transforme un contenu “joli” en contenu qui convertit</li>
                  </ul>
                  <p className="text-orange-400 font-bold mt-3">Ce n’est pas de la magie. C’est de la psychologie + stratégie + exécution.</p>
                </div>
                <p className="text-base sm:text-lg leading-relaxed">
                  Aujourd'hui, cette obsession s'est transformée en quelque chose de concret : plus de <span className="text-orange-400 font-bold">cinq ans d'expérience</span>, plus de <span className="text-amber-400 font-bold">37 000 € de chiffre d'affaires</span> générés en ligne pour mon propre compte, et une conviction profonde que chaque grand rêve mérite d'être vendu correctement.
                </p>
                <p className="text-base sm:text-lg leading-relaxed">
                  Je ne fais pas de la magie et je n'invente rien. J'allie juste la psychologie humaine, la stratégie de croissance et le sens de l'esthétique pour aider ceux qui osent rêver grand à construire une présence digitale qui vend vraiment leur idée.
                </p>
                <p className="text-base sm:text-lg leading-relaxed italic bg-white/5 p-6 rounded-2xl border border-white/10">
                  Et si tu ne le sais pas encore, je suis aussi <span className="text-white font-medium">pédagogue de formation</span> avec plus de deux ans d'expérience dans l'enseignement qui m'ont appris une chose : le savoir-faire et le savoir transmettre, ce n'est pas la même chose. <span className="text-orange-500 font-bold">Moi je fais les deux.</span>
                </p>
                <p className="text-lg sm:text-xl leading-relaxed text-white font-display">
                  Alors si tu as un rêve et que tu cherches quelqu'un pour t'aider à le vendre au monde entier...<br />
                  <span className="text-gradient font-black text-2xl sm:text-3xl">Bienvenue. T'es au bon endroit.</span>
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 sm:gap-6 pt-4">
                <Tilt>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-colors h-full">
                    <p className="text-orange-500 font-bold text-lg sm:text-xl mb-1">Visionnaire</p>
                    <p className="text-[10px] sm:text-xs text-gray-400">Je vois le potentiel là où les autres voient des obstacles.</p>
                  </div>
                </Tilt>
                <Tilt>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-colors h-full">
                    <p className="text-amber-500 font-bold text-lg sm:text-xl mb-1">Stratège</p>
                    <p className="text-[10px] sm:text-xs text-gray-400">Chaque action est calculée pour un retour sur investissement maximal.</p>
                  </div>
                </Tilt>
              </div>

              <div className="pt-6">
                <Magnetic strength={0.1}>
                  <motion.a 
                    whileHover={{ x: 10 }}
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-3 text-white font-bold group"
                  >
                    Travaillons sur ton projet <ArrowRight className="w-5 h-5 text-orange-500 group-hover:translate-x-2 transition-transform" />
                  </motion.a>
                </Magnetic>
                <a href="/a-propos" className="mt-4 block text-sm font-bold text-orange-400 hover:text-orange-300">
                  Lire mon histoire en entier →
                </a>
              </div>
            </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 sm:py-32 bg-zinc-900/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center mb-16 sm:mb-24 px-4">
              <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
                Tu as des questions ? <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">Je te réponds ici.</span>
              </h2>
              <p className="text-lg text-gray-400">Tout ce que tu dois savoir avant de commencer.</p>
            </div>
          </Reveal>

          <div className="space-y-2">
            {faq.map((item, i) => (
              <Reveal key={item.question} delay={0.05 * (i + 1)}>
                <FAQItem question={item.question} answer={item.answer} />
              </Reveal>
            ))
            }
          </div>
        </div>
      </section>

      {/* SECTION CALENDLY INLINE */}
      <section id="calendly" className="py-20 sm:py-32 bg-transparent relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center mb-12 sm:mb-20 px-4">
              <h2 className="text-3xl sm:text-5xl font-black text-white mb-6 uppercase tracking-tight">
                Passe à <span className="text-gradient">l'action</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">Deux options simples et rapides pour qu'on commence à propulser ton rêve.</p>
            </div>
          </Reveal>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-6xl mx-auto">
            {/* Alternative 1: Calendly instant call */}
            <div className="bg-zinc-900/40 backdrop-blur-sm rounded-3xl border border-white/5 p-8 sm:p-12 flex flex-col justify-between items-center text-center relative overflow-hidden group hover:border-orange-500/20 transition-all duration-500 h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/10 transition-all duration-500"></div>
              
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <CalendarCheck className="w-7 h-7 text-orange-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Réserver mon audit (150 €)</h3>
                <p className="text-gray-300 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
                  90 minutes en visio pour analyser tes réseaux et ton positionnement, puis ta feuille de route sur 90 jours. Remboursé si l’audit ne répond pas à ta préoccupation (réclamation sous 24 h).
                </p>
              </div>
              
              <div className="w-full mt-auto">
                <Magnetic strength={0.1}>
                  <motion.a 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ 
                      scale: 0.98,
                      boxShadow: "0 0 35px rgba(249, 115, 22, 0.9)",
                      backgroundColor: "#ea580c"
                    }}
                    href={auditHref}
                    target={auditCheckoutUrl ? "_blank" : undefined}
                    rel={auditCheckoutUrl ? "noopener noreferrer" : undefined}
                    onClick={(e) => {
                      trackEvent("cta_click", { label: "Réserver mon audit", position: "contact_bottom" });
                      bookAudit(e);
                    }}
                    className="inline-flex items-center justify-center glow-button rounded-full bg-orange-500 px-8 py-4 text-base font-bold text-black md:hover:bg-orange-400 active:bg-orange-600 transition-all duration-300 shadow-lg shadow-orange-500/20 w-full cursor-pointer"
                  >
                    Réserver mon audit
                  </motion.a>
                </Magnetic>
                <p className="mt-4 text-gray-400 text-xs">Paiement sécurisé • 90 min en visio • Google Meet/Zoom</p>
              </div>
            </div>

            {/* Alternative 2: Proposition écrite sur-mesure (QuoteForm) */}
            <div id="quote-form" className="h-full">
              <Suspense fallback={null}>
                <QuoteForm />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
      </main>

      </>)}

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/5 bg-transparent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row flex-wrap justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Magnetic strength={0.1}>
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-black">
                  <User className="w-6 h-6" />
                </div>
                <span className="font-display font-bold text-white tracking-tight text-xl">MENDEL GBEKOU</span>
              </div>
            </Magnetic>
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <Magnetic key={social.name} strength={0.2}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-orange-500 hover:text-black transition-all"
                    title={social.name}
                    aria-label={`Profil ${social.name} de Mendel GBEKOU`}
                  >
                    {social.icon}
                  </a>
                </Magnetic>
              ))}
            </div>
          </div>

          <nav aria-label="Pages du site" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
            {[
              ["Audit", "/audit"],
              ["Consulting", "/consulting"],
              ["Formation", "/formation"],
              ["Résultats", "/resultats"],
              ["À propos", "/a-propos"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="text-gray-300 hover:text-white transition-colors">
                {label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
            <a href="/mentions-legales" className="hover:text-white transition-colors text-sm text-gray-400 underline-offset-4 hover:underline">
              Mentions légales
            </a>

            <a href="/conditions-generales-de-vente" className="hover:text-white transition-colors text-sm text-gray-400 underline-offset-4 hover:underline">
              CGV
            </a>

            <a href="/confidentialite" className="hover:text-white transition-colors text-sm text-gray-400 underline-offset-4 hover:underline">
              Confidentialité
            </a>

            <button
              onClick={() => setShowCookieBanner(true)}
              className="hover:text-white transition-colors cursor-pointer text-sm text-gray-400 underline-offset-4 hover:underline"
            >
              Gérer les cookies
            </button>

            <button
              onClick={handleCopyLink}
              aria-label="Copier le lien du site dseller.site"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 border border-white/10 transition-all cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-green-400 font-semibold">Lien copié !</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5 text-orange-400" />
                  <span>Copier le lien</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm text-gray-400" suppressHydrationWarning>© {new Date().getFullYear()} Mendel GBEKOU. Tous droits réservés.</p>
        </div>
      </footer>

      {/* Cookie / Privacy Notice Banner */}
      <AnimatePresence>
        {showCookieBanner && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 bg-zinc-950/95 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-300"
          >
            <div className="flex-1 pr-2 leading-relaxed">
              <span className="font-semibold text-white">Mesure d'audience : </span>
              avec ton accord, ce site utilise Google Analytics pour compter les visites et améliorer les pages. Aucun cookie publicitaire.{" "}
              <a href="/confidentialite" className="underline text-gray-200 hover:text-white">
                En savoir plus
              </a>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => {
                  setConsent("refused");
                  setShowCookieBanner(false);
                }}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Refuser
              </button>
              <button
                onClick={() => {
                  setConsent("accepted");
                  setShowCookieBanner(false);
                }}
                className="px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-400 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Accepter
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to Top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Retour en haut de la page"
            className="fixed bottom-24 right-7 w-12 h-12 bg-orange-500 text-black rounded-full shadow-2xl shadow-orange-500/40 flex items-center justify-center z-50 group cursor-pointer"
          >
            <ArrowRight className="w-6 h-6 -rotate-90 group-hover:-translate-y-1 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Automated Virtual Chatbot Assistant */}
      <Suspense fallback={null}>
        <Chatbot openCalendly={bookAudit} />
      </Suspense>

      {/* Calendly Popup */}
      {isCalendlyOpen && (
        <Suspense fallback={null}>
          <PopupModal
            url={person.calendlyUrl}
            onModalClose={() => setIsCalendlyOpen(false)}
            open={isCalendlyOpen}
            rootElement={document.getElementById("root") || document.body}
          />
        </Suspense>
      )}
    </div>
  );
}
