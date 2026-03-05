import { ArrowRight, Sparkles, Zap, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import Logo from "@/components/Logo";
import { HeroComparison } from "@/components/HeroComparison";
import ExamplesSection from "./ExamplesSection";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [showExamples, setShowExamples] = useState(false);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);
  
  return (
    <section className="relative flex flex-col items-center px-4 pt-6 pb-24 min-h-[calc(100dvh-72px)] safe-area-bottom">
      {/* Animated circles - Reduced blur for better performance */}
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

        {/* v16.3: Before/After comparison slider */}
        <HeroComparison />

        <p className="hero-subtitle text-muted-foreground max-w-2xl mx-auto px-2 leading-relaxed" style={{ fontSize: 'clamp(0.875rem, 1.8vh, 1.125rem)' }}>
          {t('hero.subtitle')}
        </p>

        {/* v16.3: Social proof counter */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Users className="w-3.5 h-3.5" />
          <span>{t('hero.socialProof')}</span>
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center w-full sm:w-auto" style={{ gap: 'clamp(0.5rem, 1.2vh, 0.875rem)' }}>
          <Button
            size="lg"
            className="gradient-hero text-white font-semibold btn-glow hover:scale-105 transition-smooth group w-full sm:w-auto"
            style={{ padding: 'clamp(0.625rem, 1.5vh, 1rem) clamp(1.25rem, 2.5vh, 1.75rem)', fontSize: 'clamp(0.875rem, 1.6vh, 1rem)' }}
            onClick={() => navigate("/upload")}
          >
            {t('hero.startButton')}
            <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="border-2 font-semibold w-full sm:w-auto"
            style={{ padding: 'clamp(0.625rem, 1.5vh, 1rem) clamp(1.25rem, 2.5vh, 1.75rem)', fontSize: 'clamp(0.875rem, 1.6vh, 1rem)' }}
            onClick={() => setShowExamples(true)}
          >
            {t('hero.examplesButton')}
          </Button>
        </div>

        {/* Features - Interactive Carousel (Mobile) */}
        <div className="w-full max-w-full overflow-hidden hero-carousel-wrapper">
          <Carousel
            setApi={setApi}
            opts={{
              align: "center",
              loop: true,
            }}
            className="w-full max-w-full"
          >
            <CarouselContent className="-ml-1">
              {[
                {
                  icon: Sparkles,
                  title: t('hero.features.analysis.title'),
                  description: t('hero.features.analysis.description')
                },
                {
                  icon: Zap,
                  title: t('hero.features.magic.title'),
                  description: t('hero.features.magic.description')
                },
                {
                  icon: TrendingUp,
                  title: t('hero.features.progress.title'),
                  description: t('hero.features.progress.description')
                }
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <CarouselItem key={index} className="pl-1 basis-[78%] sm:basis-[80%]">
                    <div
                      className="relative overflow-hidden rounded-xl glass-card transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between"
                      style={{
                        minHeight: 'clamp(8rem, 16vh, 10rem)',
                        maxHeight: 'clamp(8rem, 16vh, 10rem)',
                        padding: 'clamp(0.75rem, 1.5vh, 1rem)'
                      }}
                    >
                      <div className="relative flex flex-col items-center justify-between h-full" style={{ gap: 'clamp(0.375rem, 1vh, 0.75rem)' }}>
                        <div
                          className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center border border-primary/20 flex-shrink-0"
                          style={{
                            width: 'clamp(2.25rem, 5vh, 2.75rem)',
                            height: 'clamp(2.25rem, 5vh, 2.75rem)'
                          }}
                        >
                          <Icon className="text-primary" style={{ width: 'clamp(1.125rem, 2.5vh, 1.375rem)', height: 'clamp(1.125rem, 2.5vh, 1.375rem)' }} />
                        </div>

                        <div className="flex flex-col items-center flex-grow justify-center" style={{ gap: 'clamp(0.25rem, 0.5vh, 0.375rem)' }}>
                          <h3 className="font-bold text-foreground text-center" style={{ fontSize: 'clamp(0.875rem, 1.6vh, 1rem)' }}>{feature.title}</h3>
                          <p className="text-muted-foreground leading-snug text-center" style={{ fontSize: 'clamp(0.75rem, 1.3vh, 0.875rem)' }}>{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
          </Carousel>

          {/* v15.4 V4.3: Pagination Dots — 44px min touch target (WCAG) */}
          <div className="flex justify-center gap-1" style={{ marginTop: 'clamp(0.375rem, 1vh, 0.75rem)' }}>
            {[0, 1, 2].map((index) => (
              <button
                key={index}
                className="flex items-center justify-center min-w-[44px] min-h-[44px]"
                onClick={() => api?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
              >
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${
                  current === index
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-primary/30 hover:bg-primary/50"
                }`} />
              </button>
            ))}
          </div>
        </div>

        {/* Process Steps - Hidden on mobile, visible on desktop */}
        <div className="hidden md:flex items-center justify-center gap-2 flex-wrap">
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap text-sm">1. {t('hero.steps.upload')}</span>
          <ArrowRight className="w-3 h-3 text-muted-foreground" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap text-sm">2. {t('hero.steps.analyze')}</span>
          <ArrowRight className="w-3 h-3 text-muted-foreground" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap text-sm">3. {t('hero.steps.variants')}</span>
          <ArrowRight className="w-3 h-3 text-muted-foreground" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap text-sm">4. {t('hero.steps.iteration')}</span>
          <ArrowRight className="w-3 h-3 text-muted-foreground" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap text-sm">5. {t('hero.steps.validation')}</span>
        </div>

        {/* Features grid - Hidden on mobile, visible on desktop */}
        <div className="hidden md:grid grid-cols-3 gap-4">
          {[
            {
              icon: Sparkles,
              title: t('hero.features.analysis.title'),
              description: t('hero.features.analysis.description')
            },
            {
              icon: Zap,
              title: t('hero.features.magic.title'),
              description: t('hero.features.magic.description')
            },
            {
              icon: TrendingUp,
              title: t('hero.features.progress.title'),
              description: t('hero.features.progress.description')
            }
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="p-5 rounded-2xl glass-card transition-smooth hover:scale-105 hover:shadow-glow"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-4 mx-auto border border-primary/20">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2 text-center">{feature.title}</h3>
                <p className="text-sm text-muted-foreground text-center leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <ExamplesSection open={showExamples} onOpenChange={setShowExamples} />
    </section>
  );
};

export default HeroSection;
