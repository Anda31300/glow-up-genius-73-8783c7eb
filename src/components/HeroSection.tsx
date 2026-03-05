import { ArrowRight, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <section className="relative flex flex-col items-center px-4 pt-6 pb-24 min-h-[calc(100dvh-72px)] safe-area-bottom">
      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl hero-ambient-blur animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl hero-ambient-blur animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center w-full overflow-x-hidden flex flex-col justify-between flex-1">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full mx-auto">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>

        <h1 className="hero-title font-heading font-bold leading-tight tracking-tight px-2" style={{ fontSize: 'clamp(1.75rem, 5vh, 3.75rem)' }}>
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>

        {/* Compact Card Before/After */}
        <HeroComparison />

        <p className="hero-subtitle text-muted-foreground max-w-2xl mx-auto px-2 leading-relaxed" style={{ fontSize: 'clamp(0.875rem, 1.8vh, 1.125rem)' }}>
          {t('hero.subtitle')}
        </p>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Users className="w-3.5 h-3.5" />
          <span>{t('hero.socialProof')}</span>
        </div>

        {/* Single CTA */}
        <div className="flex justify-center w-full">
          <Button
            size="lg"
            className="gradient-hero text-white font-semibold btn-glow hover:scale-105 transition-smooth group w-full sm:w-auto"
            style={{ padding: 'clamp(0.625rem, 1.5vh, 1rem) clamp(1.25rem, 2.5vh, 1.75rem)', fontSize: 'clamp(0.875rem, 1.6vh, 1rem)' }}
            onClick={() => navigate("/upload")}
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
