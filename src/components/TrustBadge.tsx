import { Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * TrustBadge — Pre-launch honest social proof.
 * No fictitious ratings (DGCCRF Art. L121-1 compliance).
 * Replace with real review count once app is live and reviews are collected.
 */
const TrustBadge = () => {
  const { language } = useLanguage();
  const isFr = language === "fr";

  return (
    <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
      <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
      <span>
        {isFr ? "Sois parmi les premiers" : "Be among the first"}
      </span>
    </div>
  );
};

export default TrustBadge;
