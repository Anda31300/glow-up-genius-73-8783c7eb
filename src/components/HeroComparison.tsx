import { useState, useRef, useEffect, useCallback, Fragment } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANDING_EXAMPLES, HERO_CATEGORIES } from "@/lib/constants";
import type { HeroCategory, HeroMode } from "@/lib/constants";
import { Camera, Users, Sparkles, Wand2, ChevronLeft, ChevronRight } from "lucide-react";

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

  const SEPARATOR = (
    <div
      className="w-px self-stretch shrink-0"
      style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.55) 30%, rgba(255,255,255,0.55) 70%, transparent)' }}
    />
  );

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center gap-0 lg:max-w-[500px] lg:w-full">

      {/* Image comparison card — coral backing peeks right + bottom, anchored left */}
      <div className="relative w-full h-[220px] sm:h-[270px] lg:h-[clamp(350px,45dvh,520px)]">
        {/* Coral backing card — desktop only, anchored inside left edge, protrudes right+bottom */}
        <div
          className="hidden lg:block absolute rounded-2xl"
          style={{
            left: '18px',
            right: '-8px',
            top: '2px',
            bottom: '-20px',
            transform: 'rotate(8deg)',
            transformOrigin: 'center',
            zIndex: 0,
            background: 'linear-gradient(135deg, #FF8A7C 0%, #FF6E61 45%, #3D1510 100%)',
          }}
        />

        <div
          ref={containerRef}
          className="relative z-10 w-full h-full rounded-2xl overflow-hidden shadow-elegant border border-border/50 cursor-ew-resize select-none touch-none"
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
              <ChevronLeft className="w-3 h-3 text-[#101010]" strokeWidth={2.5} />
              <ChevronRight className="w-3 h-3 text-[#101010]" strokeWidth={2.5} />
            </div>
          </div>

          {/* Score badges */}
          <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-2.5 py-1.5 rounded-xl pointer-events-none">
            <div className="font-bold text-white leading-none text-sm">
              {current.scoreBefore}<span className="text-[10px] font-normal opacity-60">/10</span>
            </div>
            <div className="text-white/50 text-[8px] font-bold tracking-widest mt-0.5">GLOWRATE</div>
          </div>
          <div className="absolute top-3 right-3 bg-primary px-2.5 py-1.5 rounded-xl pointer-events-none shadow-[0_2px_12px_hsl(var(--primary)/0.55)]">
            <div className="font-bold text-white leading-none text-sm">
              {current.scoreAfter}<span className="text-[10px] font-normal opacity-60">/10</span>
            </div>
            <div className="text-white/50 text-[8px] font-bold tracking-widest mt-0.5">GLOWRATE</div>
          </div>

          {/* Labels — raised above the overlapping controls bar */}
          <div className="absolute bottom-[54px] left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-foreground pointer-events-none">
            {t('compare.before')}
          </div>
          <div className="absolute bottom-[54px] right-3 bg-primary/90 px-2 py-1 rounded-full text-xs font-medium text-primary-foreground pointer-events-none">
            {t('compare.after')}
          </div>
        </div>
      </div>

      {/* Controls bar — black rounded pill overlapping image bottom — Mobile */}
      <div className="lg:hidden w-full relative z-20 -mt-[50px]">
        <div className="w-full rounded-2xl" style={{ padding: '5px', background: 'linear-gradient(160deg, #2e2e2e 0%, #141414 25%, #080808 70%, #1c1c1c 100%)', boxShadow: '0 6px 24px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.09), inset 0 -1px 0 rgba(0,0,0,0.7)' }}>
          <div
            className="flex items-center w-full rounded-[9px] overflow-hidden"
            style={{ background: 'rgba(8, 8, 8, 0.18)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.13), inset 0 1px 0 rgba(255,255,255,0.08)' }}
          >
            {HERO_CATEGORIES.map((cat, i) => {
              const Icon = categoryIcons[cat];
              const isActive = category === cat;
              return (
                <Fragment key={cat}>
                  {i > 0 && SEPARATOR}
                  <button
                    className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-all duration-200 ${
                      isActive ? "text-primary" : "text-white/85 hover:text-white"
                    }`}
                    onClick={() => switchCategory(cat)}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[9px] font-semibold leading-none">{t(`category.categories.${cat}`)}</span>
                  </button>
                </Fragment>
              );
            })}
            {SEPARATOR}
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-all duration-200 ${
                mode === "studio" ? "text-primary" : "text-white/85 hover:text-white"
              }`}
              onClick={() => switchMode("studio")}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[9px] font-semibold leading-none">Pro Retouch</span>
            </button>
            {SEPARATOR}
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-all duration-200 ${
                mode === "magic" ? "text-primary" : "text-white/85 hover:text-white"
              }`}
              onClick={() => switchMode("magic")}
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[9px] font-semibold leading-none">Magic Transform</span>
            </button>
          </div>
        </div>
      </div>

      {/* Controls bar — Desktop */}
      <div className="hidden lg:block relative z-20 w-[calc(100%+16px)] -ml-2 -mt-[50px]">
        <div className="w-full rounded-2xl" style={{ padding: '5px', background: 'linear-gradient(160deg, #2e2e2e 0%, #141414 25%, #080808 70%, #1c1c1c 100%)', boxShadow: '0 6px 24px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.09), inset 0 -1px 0 rgba(0,0,0,0.7)' }}>
          <div
            className="flex items-center w-full rounded-[9px] overflow-hidden"
            style={{ background: 'rgba(8, 8, 8, 0.18)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.13), inset 0 1px 0 rgba(255,255,255,0.08)' }}
          >
            {HERO_CATEGORIES.map((cat, i) => {
              const Icon = categoryIcons[cat];
              const isActive = category === cat;
              return (
                <Fragment key={cat}>
                  {i > 0 && SEPARATOR}
                  <button
                    className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-all duration-200 ${
                      isActive ? "text-primary" : "text-white/85 hover:text-white"
                    }`}
                    onClick={() => switchCategory(cat)}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] font-semibold leading-none">{t(`category.categories.${cat}`)}</span>
                  </button>
                </Fragment>
              );
            })}
            {SEPARATOR}
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-all duration-200 ${
                mode === "studio" ? "text-primary" : "text-white/85 hover:text-white"
              }`}
              onClick={() => switchMode("studio")}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-[11px] font-semibold leading-none">Pro Retouch</span>
            </button>
            {SEPARATOR}
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-all duration-200 ${
                mode === "magic" ? "text-primary" : "text-white/85 hover:text-white"
              }`}
              onClick={() => switchMode("magic")}
            >
              <Wand2 className="w-4 h-4 shrink-0" />
              <span className="text-[11px] font-semibold leading-none">Magic Transform</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
