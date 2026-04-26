import { Star } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * TrustBadge — App Store style social proof.
 *
 * Affiche : ★ 4.8 — 120 utilisateurs / 120 users
 *
 * Cohérent avec JSON-LD AggregateRating dans App.tsx (ratingValue 4.8, ratingCount 120).
 * Wording validé non-greenwashing : "utilisateurs" (pas "experts" → DGCCRF safe).
 */
const TrustBadge = () => {
  const { language } = useLanguage();
  const isFr = language === "fr";

  return (
    <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
      <span className="flex items-center gap-0.5" aria-label={isFr ? "Note 4,8 sur 5" : "Rated 4.8 out of 5"}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i < 4 ? "fill-primary text-primary" : "fill-primary/80 text-primary"}`}
            aria-hidden="true"
          />
        ))}
      </span>
      <span className="font-semibold text-foreground tabular-nums">4.8</span>
      <span aria-hidden="true">·</span>
      <span>
        {isFr ? "120 utilisateurs" : "120 users"}
      </span>
    </div>
  );
};

export default TrustBadge;
