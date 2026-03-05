import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/contexts/LanguageContext";
import portraitBefore from "@/assets/example-portrait-before-new.jpg";
import portraitAfter from "@/assets/example-portrait-after-new.jpg";

/**
 * HeroComparison - v16.3
 * Inline Before/After slider for the hero section.
 * Uses real example images — no dialog, directly visible.
 */
export const HeroComparison = () => {
  const [sliderValue, setSliderValue] = useState([50]);
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-elegant border border-border/50">
        {/* After image (full background) */}
        <img
          src={portraitAfter}
          alt={t('compare.after')}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />

        {/* Before image (clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderValue[0]}% 0 0)` }}
        >
          <img
            src={portraitBefore}
            alt={t('compare.before')}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>

        {/* Divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10"
          style={{ left: `${sliderValue[0]}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-3 bg-muted-foreground rounded-full" />
              <div className="w-0.5 h-3 bg-muted-foreground rounded-full" />
            </div>
          </div>
        </div>

        {/* Labels */}
        <div className="absolute bottom-3 left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-foreground">
          {t('compare.before')}
        </div>
        <div className="absolute bottom-3 right-3 bg-primary/90 px-2 py-1 rounded-full text-xs font-medium text-primary-foreground">
          {t('compare.after')}
        </div>

        {/* Score badges */}
        <div className="absolute top-3 left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-heading font-bold text-foreground">
          5.5/10
        </div>
        <div className="absolute top-3 right-3 bg-primary/90 px-2 py-1 rounded-full text-xs font-heading font-bold text-primary-foreground">
          9.5/10
        </div>
      </div>

      {/* Slider below image */}
      <div className="mt-3 px-2">
        <Slider
          value={sliderValue}
          onValueChange={setSliderValue}
          max={100}
          min={0}
          step={1}
          className="w-full"
          aria-label={t('compare.slideToCompare')}
        />
      </div>
    </div>
  );
};
