import { Upload, Sparkles, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const steps = [
  {
    icon: Upload,
    titleKey: 'howItWorks.step1Title',
    titleFallback: 'Upload Your Photo',
    descKey: 'howItWorks.step1Desc',
    descFallback: 'Drop any portrait photo — selfie, professional shot, or casual pic.',
    step: '01',
  },
  {
    icon: Sparkles,
    titleKey: 'howItWorks.step2Title',
    titleFallback: 'AI Analyzes & Scores',
    descKey: 'howItWorks.step2Desc',
    descFallback: 'Our quantum AI scores 16 criteria — lighting, skin, composition and more.',
    step: '02',
  },
  {
    icon: Download,
    titleKey: 'howItWorks.step3Title',
    titleFallback: 'Download Enhanced',
    descKey: 'howItWorks.step3Desc',
    descFallback: 'Get 4 AI-enhanced variants with before/after scores. Keep the best.',
    step: '03',
  },
];

const HowItWorksSection = () => {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="px-4 py-12 lg:py-16 max-w-5xl mx-auto"
    >
      <div className="text-center lg:text-left mb-8 lg:mb-12">
        <h2
          id="how-it-works-heading"
          className="text-2xl lg:text-3xl font-heading font-bold tracking-tight mb-2"
        >
          {t('howItWorks.title') || 'How It Works'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('howItWorks.subtitle') || '3 steps. Results in minutes.'}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {steps.map(({ icon: Icon, titleKey, titleFallback, descKey, descFallback, step }, i) => (
          <div
            key={step}
            className="flex lg:flex-col items-start lg:items-start lg:text-left gap-4 lg:gap-3 flex-1"
          >
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <span className="absolute -top-2 -right-2 text-[10px] font-bold text-primary/60 bg-background border border-primary/20 rounded-full w-5 h-5 flex items-center justify-center">
                {i + 1}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-1">{t(titleKey) || titleFallback}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t(descKey) || descFallback}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorksSection;
