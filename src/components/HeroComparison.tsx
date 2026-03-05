import { useState, useRef, useEffect, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANDING_EXAMPLES } from "@/lib/constants";

type HeroMode = "studio" | "magic";

/**
 * HeroComparison - v17
 * Compact Card with pointer-based Before/After slider,
 * Studio/Magic toggle, auto-rotation 15s, scanner effect on mount.
 */
export const HeroComparison = () => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<HeroMode>("studio");
  const [pairIndex, setPairIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scannerDoneRef = useRef(false);

  const examples = LANDING_EXAMPLES[mode];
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
        const nextExamples = LANDING_EXAMPLES[mode];
        return (prev + 1) % nextExamples.length;
      });
      setFadeKey(k => k + 1);
      setSliderPos(50);
    }, 15000);
  }, [mode]);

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

  // --- Mode/pair switching ---
  const switchMode = (newMode: HeroMode) => {
    if (newMode === mode) return;
    setMode(newMode);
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
    <div className="w-full max-w-xs mx-auto flex flex-col items-center gap-3">
      {/* Mode toggle pills */}
      <div className="flex bg-muted/50 rounded-full p-1 border border-border/50">
        <button
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
            mode === "studio"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => switchMode("studio")}
        >
          {t('hero.modeStudio')}
        </button>
        <button
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
            mode === "magic"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => switchMode("magic")}
        >
          {t('hero.modeMagic')}
        </button>
      </div>

      {/* Image comparison card */}
      <div
        ref={containerRef}
        className="relative aspect-square max-h-[35vh] w-full rounded-2xl overflow-hidden shadow-elegant border border-border/50 cursor-ew-resize select-none touch-none"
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

      {/* Pagination dots */}
      {examples.length > 1 && (
        <div className="flex justify-center gap-1">
          {examples.map((_, idx) => (
            <button
              key={idx}
              className="flex items-center justify-center min-w-[44px] min-h-[44px]"
              onClick={() => goToPair(idx)}
              aria-label={`Example ${idx + 1}`}
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  pairIndex === idx
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-primary/30 hover:bg-primary/50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
