import { Camera, Heart, Briefcase, Share2, Wand2, Users } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const CASES = [
  { icon: Camera,    titleKey: 'useCases.portrait',   descKey: 'useCases.portraitDesc',   titleFb: 'Portrait',       descFb: 'Natural enhancement that keeps you recognizable' },
  { icon: Heart,     titleKey: 'useCases.dating',     descKey: 'useCases.datingDesc',     titleFb: 'Dating Profile', descFb: 'Look your best — authentically' },
  { icon: Briefcase, titleKey: 'useCases.linkedin',   descKey: 'useCases.linkedinDesc',   titleFb: 'LinkedIn & Pro', descFb: 'Professional presence, zero effort' },
  { icon: Share2,    titleKey: 'useCases.social',     descKey: 'useCases.socialDesc',     titleFb: 'Social Media',   descFb: 'Stunning edits in under 60 seconds' },
  { icon: Wand2,     titleKey: 'useCases.creative',   descKey: 'useCases.creativeDesc',   titleFb: 'Creative',       descFb: 'Bold transformations with AI freedom' },
  { icon: Users,     titleKey: 'useCases.character',  descKey: 'useCases.characterDesc',  titleFb: 'Character Mode', descFb: 'Consistent identity across all your images' },
];

// 6 use-case cards — mobile: 2-col grid, desktop: 3-col grid. Max-width 1400px.
export function UseCasesSection() {
  const { t } = useLanguage();
  return (
    <section className="px-4 py-10 lg:py-14 max-w-5xl mx-auto lg:px-8">
      <h2 className="text-xl lg:text-2xl font-heading font-bold tracking-tight mb-6 lg:mb-8 text-center lg:text-left">
        {t('useCases.title') || 'Works for everyone'}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-5">
        {CASES.map(({ icon: Icon, titleKey, descKey, titleFb, descFb }) => (
          <div
            key={titleKey}
            className="flex flex-col gap-2 p-4 lg:p-5 rounded-xl bg-muted/30 border border-border/40 hover:bg-muted/50 hover:border-primary/20 transition-colors duration-200"
          >
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-semibold">{t(titleKey) || titleFb}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t(descKey) || descFb}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
