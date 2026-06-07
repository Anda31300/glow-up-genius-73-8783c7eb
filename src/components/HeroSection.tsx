import { ArrowRight, Sparkles, Cpu, BarChart3, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroComparison } from "@/components/HeroComparison";
import { useHaptic } from "@/hooks/useHaptic";
import { BackgroundEffect } from "@/components/landing/BackgroundEffect";
import { useAuth } from "@/hooks/useAuth";

const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const BENEFITS = [
  { key: 'hero.benefit1', fb: '4 Expert AI retouching agents', Icon: Cpu },
  { key: 'hero.benefit2', fb: '16-point scoring', Icon: BarChart3 },
  { key: 'hero.benefit3', fb: 'Fast results', Icon: Zap },
];

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const haptic = useHaptic();
  const { user } = useAuth();

  return (
    <section
      className={[
        'relative w-full',
        // Mobile
        'flex flex-col justify-center gap-4 items-center',
        'overflow-x-hidden px-4 pt-6 pb-24',
        'min-h-[calc(100dvh-64px)] safe-area-bottom',
        // Desktop: top-aligned grid
        'lg:min-h-0 lg:grid lg:grid-cols-[45fr_55fr]',
        'lg:gap-x-12 lg:gap-y-7',
        'lg:px-14 lg:pt-10 lg:pb-8',
        'lg:max-w-[1440px] lg:mx-auto lg:w-full',
      ].join(' ')}
    >
      <BackgroundEffect />

      {/* Ambient blobs — mobile only */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl animate-float lg:hidden" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl animate-float lg:hidden" style={{ animationDelay: '1s' }} />

      {/* Left col — badge + title + subtitle */}
      <div
        className={`relative z-10 flex flex-col items-center gap-5 lg:gap-3 w-full text-center
          lg:col-start-1 lg:row-start-1 lg:items-start lg:text-left lg:max-w-none lg:mx-0 ${STAGGER}`}
        style={{ animationDelay: '0ms' }}
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
          <Sparkles className="w-3 h-3 text-primary" />
          <span className="text-[12px] font-medium text-primary">{t('hero.badge') || 'AI Enhancement Engine'}</span>
        </div>

        {/* H1 — large, dominant */}
        <h1
          className="font-sans font-bold leading-[1.06] tracking-[-0.02em] px-2 lg:px-0 text-foreground lg:mt-4"
          style={{ fontSize: 'clamp(1.9rem, 3.0vw, 3.6rem)' }}
        >
          <span className="block">{t('hero.title') || 'Transform Any Photo'}</span>
          <span className="block">
            <span>{t('hero.titleIntro') || 'Into Its'}{' '}</span>
            <span className="text-primary">{t('hero.titleAccent') || 'Best Version'}</span>
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm lg:text-[15px] text-muted-foreground leading-relaxed px-3 lg:px-0 lg:max-w-[400px] lg:mt-1">
          {t('hero.subtitle')}
        </p>
      </div>

      {/* Right col — comparison card (spans both rows on desktop) */}
      <div
        className={`relative z-10 w-full
          lg:col-start-2 lg:row-start-1 lg:row-end-3
          lg:flex lg:items-center lg:justify-center ${STAGGER}`}
        style={{ animationDelay: '260ms' }}
      >
        <div className="w-full lg:mt-2 lg:rounded-3xl lg:bg-white/70 lg:backdrop-blur-sm lg:border lg:border-white/60 lg:shadow-[0_8px_40px_hsl(0_0%_0%/0.10)] lg:p-2">
          <HeroComparison />
        </div>
      </div>

      {/* Left col row 2 — CTA + benefits */}
      <div
        className={`relative z-10 flex flex-col items-center gap-3 w-full
          lg:col-start-1 lg:row-start-2 lg:items-start lg:max-w-none lg:-mt-3 ${STAGGER}`}
        style={{ animationDelay: '360ms' }}
      >
        {/* Primary CTA — coral pill */}
        <button
          className="cta-enhanced w-full sm:w-auto lg:px-7 lg:py-3.5 flex items-center justify-center gap-2 group"
          onClick={() => { haptic.medium(); navigate(user ? '/upload' : '/auth'); }}
        >
          {t('hero.startButton') || 'Enhance Your Photo'}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-smooth" />
        </button>

        {/* Benefits — single row */}
        <ul className="flex items-center flex-wrap justify-center gap-x-3 gap-y-1.5 lg:flex-nowrap lg:justify-start">
          {BENEFITS.map(({ key, fb, Icon }) => (
            <li key={key} className="flex items-center gap-1.5 text-[12px] lg:text-[13.5px] text-foreground/80 whitespace-nowrap">
              <Icon className="w-3 h-3 text-primary shrink-0" strokeWidth={2.5} />
              {t(key) || fb}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HeroSection;
