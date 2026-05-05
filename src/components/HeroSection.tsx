import React from "react";
import { ArrowRight, Sparkles, Shield, BarChart3, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";
import { useHaptic } from "@/hooks/useHaptic";
import TrustBadge from "@/components/TrustBadge";

// P1.2 — Stagger entrance: each element fades in + slides up with a delay cascade.
const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const haptic = useHaptic();

  return (
    <section className="relative flex flex-col items-center px-4 pt-4 pb-20 min-h-[calc(100dvh-72px)] max-h-[calc(100dvh-72px)] overflow-hidden safe-area-bottom">
      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl hero-ambient-blur animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl hero-ambient-blur animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center w-full overflow-x-hidden flex flex-col items-center justify-center flex-1" style={{ gap: 'clamp(0.75rem, 2vh, 1.5rem)' }}>
        {/* Badge — stagger delay 0ms */}
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full ${STAGGER}`}
          style={{ animationDelay: '0ms' }}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>

        {/* Title — stagger delay 150ms */}
        <h1
          className={`hero-title font-heading font-bold leading-tight tracking-tight px-2 ${STAGGER}`}
          style={{ fontSize: 'clamp(1.5rem, 4.5vh, 3.75rem)', animationDelay: '150ms' }}
        >
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>

        {/* Subtitle — stagger delay 200ms */}
        <p
          className={`text-sm sm:text-base text-muted-foreground text-center px-4 ${STAGGER}`}
          style={{ animationDelay: '200ms' }}
        >
          {t('hero.subtitle')}
        </p>

        {/* HeroComparison — stagger delay 300ms */}
        <div className={`w-full ${STAGGER}`} style={{ animationDelay: '300ms' }}>
          <HeroComparison />
        </div>

        {/* CTA — stagger delay 450ms */}
        <div className={`w-full max-w-md ${STAGGER}`} style={{ animationDelay: '450ms' }}>
          <button
            className="cta-enhanced w-full flex items-center justify-center gap-2 group"
            onClick={() => { haptic.medium(); navigate("/upload"); }}
          >
            {t('hero.startButton')}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-smooth" />
          </button>
        </div>

        {/* TrustBadge — stagger delay 550ms */}
        <div className={`${STAGGER}`} style={{ animationDelay: '550ms' }}>
          <TrustBadge />
        </div>

        {/* Feature Pillars — stagger delay 650ms */}
        <div className={`w-full max-w-md grid grid-cols-3 gap-1.5 ${STAGGER}`} style={{ animationDelay: '650ms' }}>
          {([
            { icon: Shield, key: 'hero.pillars.private' as const },
            { icon: BarChart3, key: 'hero.pillars.quantum' as const },
            { icon: Zap, key: 'hero.pillars.fast' as const },
          ] as { icon: React.ElementType; key: string }[]).map(({ icon: Icon, key }) => (
            <div key={key} className="flex flex-col items-center gap-0.5 rounded-xl bg-muted/40 px-1.5 py-1.5">
              <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="text-[10px] sm:text-xs text-muted-foreground font-medium text-center leading-tight">{t(key)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
