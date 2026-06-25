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
    <div className="hidden lg:flex items-center justify-center pt-0 pb-6 lg:pl-20 lg:pr-14 min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)] min-[1440px]:pr-[clamp(3.5rem,4vw,7rem)]">
      <div
        className="flex items-stretch w-full max-w-[1400px] bg-white rounded-2xl overflow-hidden"
        style={{
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.04)',
        }}
      >
        {ITEMS.map(({ icon: Icon, key, fallback }, i) => (
          <div
            key={key}
            className={`flex flex-1 items-center justify-center gap-2 px-3 py-3.5 text-[12.5px] text-muted-foreground ${
              i < ITEMS.length - 1 ? 'border-r border-black/[0.06]' : ''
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
