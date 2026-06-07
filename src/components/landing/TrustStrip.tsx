import { Globe, Zap, Sparkles, Lock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ITEMS = [
  { icon: Globe,    key: 'trust.strip.item2', fallback: 'GDPR compliant' },
  { icon: Zap,      key: 'trust.strip.item3', fallback: 'Fast results' },
  { icon: Sparkles, key: 'trust.strip.item4', fallback: 'Natural-looking edits' },
  { icon: Lock,     key: 'trust.strip.item5', fallback: 'Secure processing' },
];

export function TrustStrip() {
  const { t } = useLanguage();
  return (
    <div className="hidden lg:flex items-center justify-center py-2 px-4 xl:px-8">
      <div className="flex items-stretch w-full max-w-[1440px] bg-white/40 backdrop-blur-sm rounded-2xl border border-white/30 shadow-none overflow-hidden">
        {ITEMS.map(({ icon: Icon, key, fallback }, i) => (
          <div
            key={key}
            className={`flex flex-1 items-center justify-center gap-2 px-3 py-3.5 text-[12.5px] text-muted-foreground relative ${
              i < ITEMS.length - 1 ? 'border-r border-white/35' : ''
            }`}
          >
            <Icon className="w-4 h-4 text-primary shrink-0" />
            <span className="whitespace-nowrap font-medium">{t(key) || fallback}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
