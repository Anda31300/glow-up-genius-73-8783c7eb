import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * TrustBadge — Pre-launch honest social proof.
 * No fictitious ratings (DGCCRF Art. L121-1 compliance).
 * Replace with real review count once app is live and reviews are collected.
 */
const TrustBadge = () => {
  const { t } = useLanguage();

  return (
    <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
      <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
      <span>{t('trust.tagline')}</span>
    </div>
  );
};

export default TrustBadge;
