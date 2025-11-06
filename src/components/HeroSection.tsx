import { ArrowRight, Sparkles, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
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
    <section className="relative flex flex-col items-center justify-center px-4 h-[calc(100dvh-73px)] max-h-[calc(100dvh-73px)] overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 gradient-hero opacity-10" />

      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center w-full overflow-x-hidden" style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(0.5rem, 2vh, 1.5rem)' }}>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>

        <h1 className="font-bold leading-tight px-2" style={{ fontSize: 'clamp(1.5rem, 4.5vh, 3.75rem)' }}>
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>

        <p className="text-muted-foreground max-w-2xl mx-auto px-2 leading-relaxed" style={{ fontSize: 'clamp(0.875rem, 2vh, 1.125rem)' }}>
          {t('hero.subtitle')}
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center items-center w-full sm:w-auto" style={{ gap: 'clamp(0.5rem, 1.5vh, 1rem)' }}>
          <Button
            size="lg"
            className="gradient-hero text-white font-semibold shadow-elegant hover:shadow-coral transition-smooth group w-full sm:w-auto"
            style={{ padding: 'clamp(0.75rem, 2vh, 1.5rem) clamp(1.25rem, 3vh, 2rem)', fontSize: 'clamp(0.875rem, 1.8vh, 1.125rem)' }}
            onClick={() => navigate("/upload")}
          >
            {t('hero.startButton')}
            <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="border-2 font-semibold w-full sm:w-auto"
            style={{ padding: 'clamp(0.75rem, 2vh, 1.5rem) clamp(1.25rem, 3vh, 2rem)', fontSize: 'clamp(0.875rem, 1.8vh, 1.125rem)' }}
            onClick={() => setShowExamples(true)}
          >
            {t('hero.examplesButton')}
          </Button>
        </div>

        {/* Features - Interactive Carousel (Mobile) */}
        <div className="md:hidden w-full max-w-full overflow-hidden">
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
                      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] flex flex-col justify-between"
                      style={{
                        minHeight: 'clamp(9rem, 20vh, 12rem)',
                        maxHeight: 'clamp(9rem, 20vh, 12rem)',
                        padding: 'clamp(0.75rem, 2vh, 1.25rem)'
                      }}
                    >
                      {/* Decorative gradient orb */}
                      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />

                      <div className="relative flex flex-col items-center justify-between h-full" style={{ gap: 'clamp(0.5rem, 1.5vh, 1rem)' }}>
                        <div
                          className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center backdrop-blur-sm border border-primary/20 flex-shrink-0"
                          style={{
                            width: 'clamp(2.5rem, 6vh, 3rem)',
                            height: 'clamp(2.5rem, 6vh, 3rem)'
                          }}
                        >
                          <Icon className="text-primary" style={{ width: 'clamp(1.25rem, 3vh, 1.5rem)', height: 'clamp(1.25rem, 3vh, 1.5rem)' }} />
                        </div>

                        <div className="flex flex-col items-center flex-grow justify-center" style={{ gap: 'clamp(0.25rem, 0.75vh, 0.5rem)' }}>
                          <h3 className="font-bold text-foreground text-center" style={{ fontSize: 'clamp(0.875rem, 2vh, 1rem)' }}>{feature.title}</h3>
                          <p className="text-muted-foreground leading-relaxed text-center" style={{ fontSize: 'clamp(0.75rem, 1.5vh, 0.875rem)' }}>{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
          </Carousel>

          {/* Pagination Dots */}
          <div className="flex justify-center gap-2" style={{ marginTop: 'clamp(0.5rem, 1.5vh, 1rem)' }}>
            {[0, 1, 2].map((index) => (
              <button
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  current === index
                    ? "w-8 bg-primary"
                    : "w-2 bg-primary/30 hover:bg-primary/50"
                }`}
                onClick={() => api?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Process Steps - Hidden on mobile */}
        <div className="hidden md:flex items-center justify-center gap-2 text-xs text-muted-foreground mt-6 flex-wrap">
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap">1. {t('hero.steps.upload')}</span>
          <ArrowRight className="w-3 h-3" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap">2. {t('hero.steps.analyze')}</span>
          <ArrowRight className="w-3 h-3" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap">3. {t('hero.steps.variants')}</span>
          <ArrowRight className="w-3 h-3" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap">4. {t('hero.steps.iteration')}</span>
          <ArrowRight className="w-3 h-3" />
          <span className="bg-primary/10 px-2 py-1 rounded whitespace-nowrap">5. {t('hero.steps.validation')}</span>
        </div>

        {/* Features grid - Hidden on mobile */}
        <div className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-3 pt-4">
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
                className="p-4 rounded-2xl gradient-card shadow-elegant transition-smooth hover:shadow-coral hover:scale-105"
              >
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-3 mx-auto">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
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
