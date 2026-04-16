import { memo, useEffect, useState, useRef } from "react";

const DOT_COUNT = 24;
const ANIMATION_DURATION_MS = 30000; // 30s estimated refinement time
const DOT_TRANSITION_INTERVAL = ANIMATION_DURATION_MS / DOT_COUNT;

/**
 * v25.1: RefinementLoader — Premium loading indicator for refinement
 * 24 dots in a circle, coral → black sequential clockwise animation with zoom pulse.
 * Central counter: x / 100 incrementing during refinement.
 */
const RefinementLoader = memo(({ isActive, onComplete }: { isActive: boolean; onComplete?: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [activeDot, setActiveDot] = useState(-1);
  const [completing, setCompleting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dotIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  const wasActiveRef = useRef(false);

  // Keep onComplete ref stable to avoid effect re-registration
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  // Main animation loop
  useEffect(() => {
    if (isActive) {
      wasActiveRef.current = true;
      startTimeRef.current = Date.now();

      // Progress counter: 0 → 95 over ~30s (logarithmic curve for realism)
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const raw = Math.min(95, Math.floor((Math.log(1 + elapsed / 1000) / Math.log(31)) * 100));
        setProgress(raw);
      }, 300);

      // Dot animation: sequential clockwise
      dotIntervalRef.current = setInterval(() => {
        setActiveDot(prev => {
          const next = prev + 1;
          return next >= DOT_COUNT ? 0 : next;
        });
      }, DOT_TRANSITION_INTERVAL);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (dotIntervalRef.current) clearInterval(dotIntervalRef.current);
      };
    }

    // isActive went false — if we were active, trigger completion sequence
    if (wasActiveRef.current) {
      wasActiveRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (dotIntervalRef.current) clearInterval(dotIntervalRef.current);

      // Snap to 100, then fade out
      setProgress(100);
      setCompleting(true);
      const timeout = setTimeout(() => {
        setProgress(0);
        setActiveDot(-1);
        setCompleting(false);
        onCompleteRef.current?.();
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [isActive]);

  if (!isActive && progress === 0 && !completing) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-[2px] rounded-lg">
      <div className="relative w-24 h-24">
        {/* 24 dots in a circle */}
        {Array.from({ length: DOT_COUNT }).map((_, i) => {
          const angle = (i / DOT_COUNT) * 2 * Math.PI - Math.PI / 2; // Start from top
          const x = 50 + 42 * Math.cos(angle);
          const y = 50 + 42 * Math.sin(angle);
          const isActivated = activeDot >= 0 && (
            activeDot >= i ||
            (activeDot < 3 && i > DOT_COUNT - 3) // Wrap-around visual continuity
          );
          const isCurrent = i === activeDot;

          return (
            <div
              key={i}
              className="absolute rounded-full transition-all"
              style={{
                width: isCurrent ? '7px' : '5px',
                height: isCurrent ? '7px' : '5px',
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%) scale(${isCurrent ? 1.3 : 1})`,
                backgroundColor: isActivated ? '#111111' : 'hsl(5, 100%, 69%)', // black or coral
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isCurrent ? '0 0 6px rgba(0,0,0,0.3)' : 'none',
              }}
            />
          );
        })}

        {/* Central counter */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-white font-bold text-lg tabular-nums leading-none">
            {progress}
          </span>
          <span className="text-white/60 text-[9px] font-medium leading-none mt-0.5">
            / 100
          </span>
        </div>
      </div>
    </div>
  );
});

RefinementLoader.displayName = 'RefinementLoader';

export default RefinementLoader;
