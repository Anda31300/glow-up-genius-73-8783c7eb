import { memo, useEffect, useState, useRef } from "react";

const DOT_COUNT = 24;
const ANIMATION_DURATION_MS = 30000; // 30s estimated refinement time
const DOT_TRANSITION_INTERVAL = ANIMATION_DURATION_MS / DOT_COUNT;

/**
 * v25.1: RefinementLoader — Minimal inline loading indicator for refinement.
 * 24 dots in a circle, coral → black sequential clockwise animation with zoom pulse.
 * Central counter: x / 100. Non-blocking: renders inline, no overlay.
 * V29: optional "Surgical mode active" banner (Creative→Faithful switch transparency).
 */
const RefinementLoader = memo(({ isActive, onComplete, surgicalBannerLabel }: { isActive: boolean; onComplete?: () => void; surgicalBannerLabel?: string }) => {
  const [progress, setProgress] = useState(0);
  const [activeDot, setActiveDot] = useState(-1);
  const [completing, setCompleting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dotIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  const wasActiveRef = useRef(false);

  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    if (isActive) {
      wasActiveRef.current = true;
      startTimeRef.current = Date.now();

      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const raw = Math.min(95, Math.floor((Math.log(1 + elapsed / 1000) / Math.log(31)) * 100));
        setProgress(raw);
      }, 300);

      dotIntervalRef.current = setInterval(() => {
        setActiveDot(prev => (prev + 1) >= DOT_COUNT ? 0 : prev + 1);
      }, DOT_TRANSITION_INTERVAL);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (dotIntervalRef.current) clearInterval(dotIntervalRef.current);
      };
    }

    if (wasActiveRef.current) {
      wasActiveRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (dotIntervalRef.current) clearInterval(dotIntervalRef.current);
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
    <div className="flex flex-col items-center justify-center py-3 gap-2">
      {surgicalBannerLabel && isActive && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
          <span className="text-[10px] leading-none">🔬</span>
          <span className="text-[10px] leading-none font-medium text-primary">{surgicalBannerLabel}</span>
        </div>
      )}
      <div className="relative" style={{ width: 64, height: 64 }}>
        {Array.from({ length: DOT_COUNT }).map((_, i) => {
          const angle = (i / DOT_COUNT) * 2 * Math.PI - Math.PI / 2;
          const x = 50 + 42 * Math.cos(angle);
          const y = 50 + 42 * Math.sin(angle);
          const isActivated = activeDot >= 0 && (
            activeDot >= i || (activeDot < 3 && i > DOT_COUNT - 3)
          );
          const isCurrent = i === activeDot;

          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: isCurrent ? '6px' : '4px',
                height: isCurrent ? '6px' : '4px',
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%) scale(${isCurrent ? 1.3 : 1})`,
                backgroundColor: isActivated ? '#111111' : 'hsl(347, 96%, 60%)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isCurrent ? '0 0 4px rgba(0,0,0,0.2)' : 'none',
              }}
            />
          );
        })}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-foreground font-bold text-sm tabular-nums leading-none">
            {progress}
          </span>
          <span className="text-muted-foreground text-[8px] font-medium leading-none mt-0.5">
            / 100
          </span>
        </div>
      </div>
    </div>
  );
});

RefinementLoader.displayName = 'RefinementLoader';

export default RefinementLoader;
