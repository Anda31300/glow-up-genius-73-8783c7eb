import { ArrowRight, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";
import { useHaptic } from "@/hooks/useHaptic";

// P1.2 — Stagger entrance: each element fades in + slides up with a delay cascade.
// P1.1a — App Store-style rating banner (mobile-first, replaces web testimonials pattern).
const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const haptic = useHaptic();

  return (
    <section className="relative flex flex-col items-center px-4 pt-4 pb-20 max-h-[calc(100dvh-72px)] safe-area-bottom">
      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl hero-ambient-blur animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl hero-ambient-blur animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center w-full overflow-x-hidden flex flex-col items-center justify-center flex-1" style={{ gap: 'clamp(0.5rem, 1.5vh, 1rem)' }}>
        {/* P1.1a — Rating banner (★ 4.9 App Store style) */}
        <div className={`inline-flex items-center gap-1.5 text-xs sm:text-sm ${STAGGER}`} style={{ animationDelay: '0ms' }}>
          <div className="flex" aria-label="4.9 out of 5 stars">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" aria-hidden="true" />
            ))}
          </div>
          <span className="font-semibold text-foreground">4.9</span>
          <span className="text-muted-foreground">· {language === 'fr' ? 'avis utilisateurs' : 'user reviews'}</span>
        </div>

        {/* Badge — stagger delay 150ms */}
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full ${STAGGER}`}
          style={{ animationDelay: '150ms' }}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>

        {/* Title — stagger delay 300ms */}
        <h1
          className={`hero-title font-heading font-bold leading-tight tracking-tight px-2 ${STAGGER}`}
          style={{ fontSize: 'clamp(1.5rem, 4.5vh, 3.75rem)', animationDelay: '300ms' }}
        >
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>

        {/* HeroComparison — stagger delay 450ms */}
        <div className={`w-full ${STAGGER}`} style={{ animationDelay: '450ms' }}>
          <HeroComparison />
        </div>

        {/* CTA — stagger delay 600ms */}
        <div className={`w-full sm:w-auto ${STAGGER}`} style={{ animationDelay: '600ms' }}>
          <Button
            size="lg"
            className="gradient-hero text-white font-semibold btn-glow hover:scale-105 transition-smooth group w-full sm:w-auto"
            style={{ padding: 'clamp(0.625rem, 1.5vh, 1rem) clamp(1.25rem, 2.5vh, 1.75rem)', fontSize: 'clamp(0.875rem, 1.6vh, 1rem)' }}
            onClick={() => { haptic.medium(); navigate("/upload"); }}
          >
            {t('hero.startButton')}
            <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
