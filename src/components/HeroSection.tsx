import { ArrowRight, Sparkles, Wand2, Star, Zap, Leaf } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import HeroShowcaseCarousel from "@/components/HeroShowcaseCarousel";
import { useHaptic } from "@/hooks/useHaptic";
import { useAuth } from "@/hooks/useAuth";

const STAGGER = "animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]";

const BENEFITS = [
  { key: 'hero.benefit1', fb: '4 pro retouch options', Icon: Wand2 },
  { key: 'hero.benefit2', fb: '16-point scoring', Icon: Star },
  { key: 'hero.benefit3', fb: 'Fast results', Icon: Zap },
  { key: 'hero.benefit4', fb: 'Natural-looking edits', Icon: Leaf },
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
        'flex flex-col gap-0 sm:gap-4 items-center',
        'overflow-x-hidden px-4 pt-0 sm:pt-6 pb-0 sm:pb-8',
        'min-h-[calc(100dvh-64px)] safe-area-bottom',
        'lg:min-h-0 lg:flex-1 lg:grid lg:grid-cols-[48fr_52fr] lg:items-start lg:content-center',
        'lg:gap-x-12 min-[1440px]:gap-x-16 min-[1800px]:gap-x-20',
        'lg:pl-20 min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)] lg:pr-14 min-[1440px]:pr-[clamp(3.5rem,4vw,7rem)] lg:pt-[clamp(1.75rem,5dvh,3.5rem)] min-[1440px]:pt-[clamp(1.5rem,4dvh,3rem)] lg:pb-[clamp(1rem,3dvh,2.5rem)]',
        'lg:max-w-[1440px] lg:mx-auto lg:w-full',
      ].join(' ')}
    >
      {/* Blobs mobile */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-2xl animate-float lg:hidden" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/15 rounded-full blur-2xl animate-float lg:hidden" style={{ animationDelay: '1s' }} />

      <div className="h-1 shrink-0 md:hidden" aria-hidden="true" />

      <div className="contents lg:flex lg:flex-col lg:gap-[clamp(0.875rem,2dvh,1.5rem)] min-[1440px]:gap-[clamp(0.875rem,2.5dvh,2rem)] lg:col-start-1 lg:row-start-1">

        {/* ── A: Badge + H1 + Subtitle ── */}
        <div
          className={`order-1 relative z-10 flex flex-col items-center gap-0 sm:gap-5 w-full text-center
            lg:items-start lg:text-left lg:gap-[clamp(0.875rem,2dvh,1.5rem)] ${STAGGER}`}
          style={{ animationDelay: '0ms' }}
        >
          <div className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-white border border-black/[0.08] rounded-full shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-[13px] font-semibold text-foreground">10K+ Enhanced Photos</span>
          </div>

          <h1 className="font-sans font-bold leading-[1.05] tracking-[-0.03em] px-2 lg:px-0 text-foreground text-[clamp(1.5rem,_4.5vh,_3.75rem)] lg:text-[clamp(2.25rem,_4.2vw,_4.5rem)]">
            <span className="block">{t('hero.title') || 'Your photos,'}</span>
            <span className="block font-bold">
              <span className="text-primary" style={{ fontWeight: 800 }}>
                {t('hero.titleAccent') || 'but better.'}
              </span>
            </span>
          </h1>

          <p className="text-sm lg:text-[16px] text-muted-foreground leading-relaxed px-3 lg:px-0 lg:max-w-[420px] line-clamp-2 sm:line-clamp-none">
            {t('hero.subtitle')}
          </p>
        </div>

        {/* ── B: CTAs + Benefits ── */}
        <div
          className={`order-3 relative z-10 flex flex-col items-center gap-3 w-full
            mt-[14px] lg:mt-0 lg:items-start ${STAGGER}`}
          style={{ animationDelay: '360ms' }}
        >
          <ul className="hidden lg:flex items-start gap-4 w-full lg:gap-5">
            {BENEFITS.map(({ key, fb, Icon }) => (
              <li key={key} className="flex items-start gap-1.5 flex-1 min-w-0 text-[11px] lg:text-[12px] font-medium text-foreground/75 leading-snug">
                <span className="shrink-0 w-7 h-7 bg-white rounded-full flex items-center justify-center mt-px shadow-sm">
                  <Icon className="w-3.5 h-3.5 text-primary" strokeWidth={2.5} />
                </span>
                <span>{t(key) || fb}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col lg:flex-row items-center gap-2 lg:gap-3 w-full lg:w-auto lg:mt-3">
            <button
              className="cta-enhanced w-full md:w-auto lg:px-8 lg:py-2.5 flex items-center justify-center gap-2 group translate-y-[1px]"
              onClick={() => { haptic.medium(); navigate(user ? '/upload' : '/auth'); }}
            >
              {t('hero.startButton') || 'Enhance Your Photo'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-smooth" />
            </button>
            <Link
              to="/how-it-works"
              className="hidden md:inline-flex items-center gap-2 lg:px-8 lg:py-2.5 px-5 py-3 rounded-full border border-foreground/55 bg-white/30 text-sm lg:text-base font-semibold text-foreground hover:bg-white/55 transition-all whitespace-nowrap"
            >
              {t('nav.howItWorks') || 'How It Works'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Card: HeroComparison ──
          Mobile order-2 + coral frame on 3 sides.
          Desktop col-2 — no frame. */}
      <div
        className={`order-2 relative z-10 w-full lg:col-start-2 lg:row-start-1 lg:mt-0 lg:pl-14 mt-[10px] ${STAGGER}`}
        style={{ animationDelay: '200ms' }}
      >
        <div className="lg:overflow-visible lg:rounded-none">
          <HeroShowcaseCarousel />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
