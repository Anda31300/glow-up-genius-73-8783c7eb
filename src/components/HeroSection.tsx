import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";
import { useHaptic } from "@/hooks/useHaptic";
import TrustBadge from "@/components/TrustBadge";
import LegalFooter from "@/components/legal/LegalFooter";

// P1.2 — Stagger entrance: each element fades in + slides up with a delay cascade.
const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const haptic = useHaptic();

  return (
    <section className="relative flex flex-col justify-between items-center overflow-x-hidden px-4 pt-2 pb-20 min-h-[calc(100dvh-72px)] safe-area-bottom">
      {/* Ambient circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl hero-ambient-blur animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl hero-ambient-blur animate-float" style={{ animationDelay: "1s" }} />

      {/* GROUP 1 — TOP: badge + title + subtitle */}
      <div className="relative z-10 flex flex-col items-center gap-2 w-full max-w-4xl mx-auto text-center">
        <div
          className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full ${STAGGER}`}
          style={{ animationDelay: '0ms' }}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>
        <h1
          className={`hero-title font-heading font-bold leading-tight tracking-tight px-2 ${STAGGER}`}
          style={{ fontSize: 'clamp(1.5rem, 4.5vh, 3.75rem)', animationDelay: '150ms' }}
        >
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>
        <p
          className={`text-sm sm:text-base text-muted-foreground text-center px-4 ${STAGGER}`}
          style={{ animationDelay: '200ms' }}
        >
          {t('hero.subtitle')}
        </p>
      </div>

      {/* GROUP 2 — MIDDLE: comparison slider */}
      <div className={`relative z-10 w-full ${STAGGER}`} style={{ animationDelay: '300ms' }}>
        <HeroComparison />
      </div>

      {/* GROUP 3 — BOTTOM: CTA + trust + legal */}
      <div className={`relative z-10 flex flex-col items-center gap-2 w-full max-w-md mx-auto ${STAGGER}`} style={{ animationDelay: '450ms' }}>
        <button
          className="cta-enhanced w-full flex items-center justify-center gap-2 group"
          onClick={() => { haptic.medium(); navigate("/upload"); }}
        >
          {t('hero.startButton')}
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-smooth" />
        </button>
        <TrustBadge />
        <LegalFooter />
      </div>
    </section>
  );
};

export default HeroSection;
