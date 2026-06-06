import { Shield, Lock, Zap, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const faqs = [
  {
    qKey: 'faq.q1', qFallback: 'Is my photo stored after enhancement?',
    aKey: 'faq.a1', aFallback: 'No. Photos are processed in-memory and deleted immediately after enhancement. We never store your originals.',
  },
  {
    qKey: 'faq.q2', qFallback: 'What AI models are used?',
    aKey: 'faq.a2', aFallback: 'We use Gemini for analysis and scoring, and Nano Banana + FLUX for generation — all via secure API calls.',
  },
  {
    qKey: 'faq.q3', qFallback: 'How many free credits do I get?',
    aKey: 'faq.a3', aFallback: '20 free credits on sign-up. Each enhancement uses 5 credits. That\'s 4 free enhancements to try.',
  },
  {
    qKey: 'faq.q4', qFallback: 'Does it work on group photos?',
    aKey: 'faq.a4', aFallback: 'Yes — our AI detects group scenes and applies collective enhancement while preserving individual features.',
  },
];

const trustBadges = [
  { icon: Shield, label: 'GDPR Compliant' },
  { icon: Lock,   label: 'No photo storage' },
  { icon: Zap,    label: 'Under 60s' },
];

const TrustFaqSection = () => {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      aria-labelledby="faq-heading"
      className="px-4 py-12 lg:py-16 max-w-4xl mx-auto pb-24 lg:pb-16"
    >
      <div className="lg:grid lg:grid-cols-2 lg:gap-12">
        {/* FAQ column */}
        <div>
          <h2
            id="faq-heading"
            className="text-2xl lg:text-3xl font-heading font-bold tracking-tight mb-6"
          >
            {t('faq.title') || 'FAQ'}
          </h2>
          <div className="space-y-2">
            {faqs.map(({ qKey, qFallback, aKey, aFallback }, i) => {
              const isOpen = openIndex === i;
              return (
                <div key={i} className="border border-border/50 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium hover:bg-muted/30 transition-colors"
                  >
                    <span>{t(qKey) || qFallback}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3 text-xs text-muted-foreground leading-relaxed border-t border-border/30 pt-3">
                      {t(aKey) || aFallback}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Trust badges column */}
        <div className="mt-10 lg:mt-0 flex flex-col justify-center">
          <h3 className="text-lg font-heading font-semibold mb-4 lg:mb-6">
            {t('trust.title') || 'Your privacy, guaranteed'}
          </h3>
          <div className="space-y-3">
            {trustBadges.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/15"
              >
                <Icon className="w-5 h-5 text-primary shrink-0" />
                <span className="text-sm font-medium">{label}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
            {t('trust.tagline') || 'We comply with GDPR. Your data stays yours. No ads, no resale, no BS.'}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustFaqSection;
