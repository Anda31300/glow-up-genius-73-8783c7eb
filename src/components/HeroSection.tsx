import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";
import { useHaptic } from "@/hooks/useHaptic";
import TrustBadge from "@/components/TrustBadge";
import LegalFooter from "@/components/legal/LegalFooter";
import { BackgroundEffect } from "@/components/landing/BackgroundEffect";

// P1.2 — Stagger entrance: each element fades in + slides up with a delay cascade.
const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const haptic = useHaptic();

  return (
    <section className="relative flex flex-col justify-between items-center overflow-x-hidden px-4 pt-2 pb-20 min-h-[calc(100dvh-72px)] safe-area-bottom lg:min-h-0 lg:grid lg:grid-cols-2 lg:gap-x-12 lg:gap-y-8 lg:px-8 lg:py-12 lg:pb-12 lg:max-w-[1400px] lg:mx-auto">
      {/* Desktop background — hero-only, absolute-bounded */}
      <BackgroundEffect />
      {/* Ambient circles — mobile/tablet */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl hero-ambient-blur animate-float lg:hidden" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl hero-ambient-blur animate-float lg:hidden" style={{ animationDelay: "1s" }} />

      {/* GROUP 1 — TOP / desktop LEFT col row 1: badge + title + subtitle */}
      <div className="relative z-10 flex flex-col items-center gap-2 w-full max-w-4xl mx-auto text-center lg:col-start-1 lg:row-start-1 lg:items-start lg:text-left lg:max-w-none lg:mx-0 lg:justify-center">
        <div
          className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full ${STAGGER}`}
          style={{ animationDelay: '0ms' }}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>
        <h1
          className={`hero-title font-heading font-bold leading-tight tracking-tight px-2 lg:px-0 ${STAGGER}`}
          style={{ fontSize: 'clamp(1.5rem, 4.5vh, 3.75rem)', animationDelay: '150ms' }}
        >
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>
        <p
          className={`text-sm sm:text-base lg:text-base text-muted-foreground text-center px-4 lg:text-left lg:px-0 lg:max-w-md ${STAGGER}`}
          style={{ animationDelay: '200ms' }}
        >
          {t('hero.subtitle')}
        </p>
        <ul className={`hidden lg:flex items-center gap-5 mt-0.5 ${STAGGER}`} style={{ animationDelay: '240ms' }}>
          {[
            t('hero.benefit1') || '4 AI variants per photo',
            t('hero.benefit2') || '16-criteria scoring',
            t('hero.benefit3') || 'Results in under 60s',
          ].map(b => (
            <li key={b} className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
              <span className="text-primary text-[10px] leading-none">✓</span>
              {b}
            </li>
          ))}
        </ul>
      </div>

      {/* GROUP 2 — MIDDLE / desktop RIGHT col (spans rows 1–2): comparison slider */}
      <div className={`relative z-10 w-full lg:col-start-2 lg:row-start-1 lg:row-end-3 lg:flex lg:items-center lg:justify-center ${STAGGER}`} style={{ animationDelay: '300ms' }}>
        <HeroComparison />
      </div>

      {/* GROUP 3 — BOTTOM / desktop LEFT col row 2: CTA + trust + legal */}
      <div className={`relative z-10 flex flex-col items-center gap-2 w-full max-w-md mx-auto lg:col-start-1 lg:row-start-2 lg:items-start lg:max-w-none lg:mx-0 ${STAGGER}`} style={{ animationDelay: '450ms' }}>
        <button
          className="cta-enhanced w-full lg:w-auto flex items-center justify-center gap-2 group"
          onClick={() => { haptic.medium(); navigate("/upload"); }}
        >
          {t('hero.startButton')}
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-smooth" />
        </button>
        <TrustBadge />
        <div className="opacity-50">
          <LegalFooter />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
