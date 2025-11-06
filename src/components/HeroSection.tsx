import { ArrowRight, Sparkles, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import ExamplesSection from "./ExamplesSection";

const HeroSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [showExamples, setShowExamples] = useState(false);
  
  return (
    <section className="relative flex flex-col items-center justify-center px-4 py-8 sm:py-12 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 gradient-hero opacity-10" />

      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-4 sm:space-y-6 md:space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/10 border border-primary/20 rounded-full">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
          <span className="text-xs sm:text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight px-2">
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-2">
          {t('hero.subtitle')}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center pt-2 sm:pt-4">
          <Button
            size="lg"
            className="gradient-hero text-white font-semibold px-6 py-5 sm:px-8 sm:py-6 text-base sm:text-lg shadow-elegant hover:shadow-coral transition-smooth group w-full sm:w-auto"
            onClick={() => navigate("/upload")}
          >
            {t('hero.startButton')}
            <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="border-2 font-semibold px-6 py-5 sm:px-8 sm:py-6 text-base sm:text-lg w-full sm:w-auto"
            onClick={() => setShowExamples(true)}
          >
            {t('hero.examplesButton')}
          </Button>
        </div>

        {/* Features - Mobile compact version */}
        <div className="md:hidden mt-8 w-full max-w-md mx-auto space-y-3">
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
                className="flex items-start gap-3 p-3.5 rounded-xl bg-primary/5 border border-primary/10 transition-smooth hover:bg-primary/8"
              >
                <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm mb-1 text-foreground">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </div>
            );
          })}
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
