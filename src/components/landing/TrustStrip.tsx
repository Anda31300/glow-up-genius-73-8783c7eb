import { Shield, Lock, Globe, Server, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ITEMS = [
  { icon: Shield, key: 'trust.strip.item1', fallback: 'Private by design' },
  { icon: Lock,   key: 'trust.strip.item2', fallback: 'No training data' },
  { icon: Globe,  key: 'trust.strip.item3', fallback: 'GDPR compliant' },
  { icon: Server, key: 'trust.strip.item4', fallback: 'TLS 1.3 encrypted' },
  { icon: Zap,    key: 'trust.strip.item5', fallback: 'Under 60 seconds' },
];

// Desktop-only horizontal trust strip — shown at lg+ only.
export function TrustStrip() {
  const { t } = useLanguage();
  return (
    <div className="hidden lg:flex items-center justify-center gap-8 xl:gap-12 py-5 px-8 border-y border-border/40 bg-muted/20 max-w-[1400px] mx-auto w-full">
      {ITEMS.map(({ icon: Icon, key, fallback }) => (
        <div key={key} className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap">
          <Icon className="w-4 h-4 text-primary shrink-0" />
          <span>{t(key) || fallback}</span>
        </div>
      ))}
    </div>
  );
}
