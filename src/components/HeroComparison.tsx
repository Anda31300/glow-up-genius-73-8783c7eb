import { useState, useRef, useEffect, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANDING_EXAMPLES, HERO_CATEGORIES } from "@/lib/constants";
import type { HeroCategory, HeroMode } from "@/lib/constants";
import { Camera, Users, Sparkles, Wand2 } from "lucide-react";

const categoryIcons: Record<HeroCategory, React.ComponentType<{ className?: string }>> = {
  selfie: Camera,
  couple: Users,
};

/**
 * HeroComparison - v18
 * Compact Card with category selector, mode toggle, pointer-based slider,
 * auto-rotation 15s, scanner effect on mount.
 */
export const HeroComparison = () => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<HeroCategory>("selfie");
  const [mode, setMode] = useState<HeroMode>("studio");
  const [pairIndex, setPairIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scannerDoneRef = useRef(false);

  const rawExamples = LANDING_EXAMPLES[category][mode];
  const fallbackExamples = LANDING_EXAMPLES[category][mode === "studio" ? "magic" : "studio"];
  const examples = rawExamples.length > 0 ? rawExamples : fallbackExamples;
  const current = examples[pairIndex] || examples[0];

  // --- Scanner effect on first mount ---
  useEffect(() => {
    if (scannerDoneRef.current) return;
    scannerDoneRef.current = true;

    let animId: number;
    let startTime: number;
    const duration = 1200;
    const keyframes = [50, 15, 85, 50];

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const totalSegments = keyframes.length - 1;
      const segment = Math.min(Math.floor(progress * totalSegments), totalSegments - 1);
      const segProgress = (progress * totalSegments) - segment;
      const from = keyframes[segment];
      const to = keyframes[segment + 1];
      setSliderPos(from + (to - from) * segProgress);
      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    const timer = setTimeout(() => {
      animId = requestAnimationFrame(animate);
    }, 500);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animId);
    };
  }, []);

  // --- Auto-rotation every 15s ---
  const resetAutoTimer = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    autoTimerRef.current = setInterval(() => {
      setPairIndex(prev => {
        const list = LANDING_EXAMPLES[category][mode];
        return (prev + 1) % list.length;
      });
      setFadeKey(k => k + 1);
      setSliderPos(50);
    }, 15000);
  }, [category, mode]);

  useEffect(() => {
    resetAutoTimer();
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [resetAutoTimer]);

  // --- Pointer-based slider ---
  const updateSlider = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(5, Math.min(95, x)));
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updateSlider(e.clientX);
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
  }, [updateSlider]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  }, [isDragging, updateSlider]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    resetAutoTimer();
  }, [resetAutoTimer]);

  // --- Category / Mode / Pair switching ---
  const switchCategory = (cat: HeroCategory) => {
    if (cat === category) return;
    setCategory(cat);
    setPairIndex(0);
    setSliderPos(50);
    setFadeKey(k => k + 1);
    resetAutoTimer();
  };

  const switchMode = (m: HeroMode) => {
    if (m === mode) return;
    setMode(m);
    setPairIndex(0);
    setSliderPos(50);
    setFadeKey(k => k + 1);
    resetAutoTimer();
  };

  const goToPair = (idx: number) => {
    if (idx === pairIndex) return;
    setPairIndex(idx);
    setSliderPos(50);
    setFadeKey(k => k + 1);
    resetAutoTimer();
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center gap-0 lg:max-w-none lg:w-full">
      {/* Unified segmented control bar — flex-1 buttons fill the full width */}
      <div className="flex items-center order-1 lg:order-2 w-full">
        <div className="flex items-center w-full px-1.5 py-1.5 bg-muted/35 rounded-b-2xl border-t border-border/15 lg:rounded-none lg:rounded-b-2xl">
          {HERO_CATEGORIES.map(cat => {
            const Icon = categoryIcons[cat];
            const isActive = category === cat;
            return (
              <button
                key={cat}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => switchCategory(cat)}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t(`category.categories.${cat}`)}</span>
              </button>
            );
          })}
          <div className="w-px h-5 bg-border/40 mx-1 shrink-0" />
          <button
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
              mode === "studio"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => switchMode("studio")}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Pro Retouch</span>
          </button>
          <button
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
              mode === "magic"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => switchMode("magic")}
          >
            <Wand2 className="w-3.5 h-3.5 shrink-0" />
            <span>Magic Transform</span>
          </button>
        </div>
      </div>

      {/* Image comparison card */}
      <div
        ref={containerRef}
        className="relative w-full h-[200px] sm:h-[260px] lg:h-[clamp(320px,_42vh,_460px)] rounded-2xl overflow-hidden shadow-elegant border border-border/50 cursor-ew-resize select-none touch-none order-3 lg:order-1"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        role="slider"
        aria-label={t('compare.slideToCompare')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(sliderPos)}
      >
        {/* After image (full background) */}
        <img
          key={`after-${fadeKey}`}
          src={current.after}
          alt={t('compare.after')}
          className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-400"
          loading="eager"
          draggable={false}
        />

        {/* Before image (clipped by slider) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          <img
            key={`before-${fadeKey}`}
            src={current.before}
            alt={t('compare.before')}
            className="w-full h-full object-cover animate-in fade-in duration-400"
            loading="eager"
            draggable={false}
          />
        </div>

        {/* Slider divider line + handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-3 bg-muted-foreground rounded-full" />
              <div className="w-0.5 h-3 bg-muted-foreground rounded-full" />
            </div>
          </div>
        </div>

        {/* Score badges */}
        <div className="absolute top-3 left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-heading font-bold text-foreground pointer-events-none">
          {current.scoreBefore}/10
        </div>
        <div className="absolute top-3 right-3 bg-primary/90 px-2 py-1 rounded-full text-xs font-heading font-bold text-primary-foreground pointer-events-none">
          {current.scoreAfter}/10
        </div>

        {/* Labels */}
        <div className="absolute bottom-3 left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-foreground pointer-events-none">
          {t('compare.before')}
        </div>
        <div className="absolute bottom-3 right-3 bg-primary/90 px-2 py-1 rounded-full text-xs font-medium text-primary-foreground pointer-events-none">
          {t('compare.after')}
        </div>
      </div>

      {/* Numbered pagination buttons with bars */}
      {examples.length > 1 && (
        <div className="flex justify-center gap-2">
          {examples.map((_, idx) => (
            <button
              key={idx}
              className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
              onClick={() => goToPair(idx)}
              aria-label={`Example ${idx + 1}`}
            >
              <span
                className={`text-[10px] font-bold transition-all duration-300 ${
                  pairIndex === idx
                    ? "text-primary"
                    : "text-muted-foreground/50"
                }`}
              >
                {idx + 1}
              </span>
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  pairIndex === idx
                    ? "w-6 bg-primary"
                    : "w-3 bg-primary/30 hover:bg-primary/50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
