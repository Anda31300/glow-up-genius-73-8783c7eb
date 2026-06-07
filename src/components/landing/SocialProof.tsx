import { Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function SocialProof() {
  const { t } = useLanguage();
  return (
    <section aria-label="Product credibility" className="px-4 py-10 xl:px-12">
      <div className="max-w-[640px] mx-auto">
        <div className="flex flex-col items-center gap-5 px-8 py-10 sm:px-12 rounded-3xl bg-white/80 backdrop-blur-sm border border-border/30 shadow-[0_4px_32px_hsl(0_0%_0%/0.06)] text-center">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-lg sm:text-xl font-heading font-bold tracking-tight">
              {t('socialProof.headline') || 'Built for natural-looking results'}
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[480px]">
              {t('socialProof.body') || 'AI scoring, pro retouch, and privacy-first enhancement in one seamless flow.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground/70">
            <span>{t('socialProof.tag1') || 'Early access'}</span>
            <span aria-hidden="true">·</span>
            <span>{t('socialProof.tag2') || 'Privacy-first'}</span>
            <span aria-hidden="true">·</span>
            <span>{t('socialProof.tag3') || 'No in-app ads'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
