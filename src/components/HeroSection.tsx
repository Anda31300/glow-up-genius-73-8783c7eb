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
    <section className="relative min-h-[55vh] flex flex-col items-center justify-center px-4 py-6 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 gradient-hero opacity-10" />
      
      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
      
      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">{t('hero.badge')}</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
          {t('hero.title')} <span className="text-primary">{t('hero.titleHighlight')}</span>
          <br />
          {t('hero.titleLine2')}
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('hero.subtitle')}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Button 
            size="lg"
            className="gradient-hero text-white font-semibold px-8 py-6 text-lg shadow-elegant hover:shadow-coral transition-smooth group"
            onClick={() => navigate("/upload")}
          >
            {t('hero.startButton')}
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>
          
          <Button 
            size="lg"
            variant="outline"
            className="border-2 font-semibold px-8 py-6 text-lg"
            onClick={() => setShowExamples(true)}
          >
            {t('hero.examplesButton')}
          </Button>
        </div>
        
        {/* Process Steps - Minimalist */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-6 flex-wrap">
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
        
        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4">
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
