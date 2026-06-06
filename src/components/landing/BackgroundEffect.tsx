import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const WAND_B64 = 'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgdmlld0JveD0iMCAwIDI4IDI4Ij48cGF0aCBkPSJNMyAyNUwxMSAxN00xNCAyTDE2IDhMMjIgMTBMMTYgMTJMMTQgMThMMTIgMTJMNiAxMEwxMiA4WiIgZmlsbD0iI0U4NzlBMCIvPjxjaXJjbGUgY3g9IjIyIiBjeT0iNCIgcj0iMS41IiBmaWxsPSIjRTg3OUEwIiBvcGFjaXR5PSIwLjYiLz48Y2lyY2xlIGN4PSIyNSIgY3k9IjgiIHI9IjEiIGZpbGw9IiNFODc5QTAiIG9wYWNpdHk9IjAuNCIvPjwvc3ZnPg==';

const INJECTED_CSS = `
body.gug-wand { cursor: url("data:image/svg+xml;base64,${WAND_B64}") 3 25, auto; }
@keyframes gug-float {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-7px); }
}
`;

// Score pairs sorted ascending by before score (lowest before = highest gain)
const ALL_SCORE_PAIRS = [
  { before: '4.8/10', after: '7.8/10' },
  { before: '5.2/10', after: '7.5/10' },
  { before: '5.5/10', after: '7.4/10' },
  { before: '5.9/10', after: '7.3/10' },
];

// Before bubble positions — safe zone: far left edge, lower half
const BEFORE_BASE = [
  { bx: 0.03, by: 0.55 },
  { bx: 0.04, by: 0.68 },
  { bx: 0.02, by: 0.80 },
  { bx: 0.05, by: 0.53 },
];

// After bubble positions — right zone
const AFTER_BASE = [
  { lx: 0.80, ly: 0.32 },
  { lx: 0.86, ly: 0.55 },
  { lx: 0.81, ly: 0.72 },
  { lx: 0.88, ly: 0.44 },
];

const DELTA_POS_LABELS = ['+3.0', '+2.3', '+1.9', '+1.4'];
const DELTA_NEG_LABELS = ['-1.4', '-1.9', '-2.3', '-3.0'];
const FLOAT_DELAYS    = [0, -2, -1.2, -3.5];
const FLOAT_DURATIONS = [5, 6.5, 4.8, 7];

const REPEL_RADIUS   = 150;
const REPEL_STRENGTH = 0.28;
const SPRING_K       = 0.038;
const DAMPING        = 0.84;
const MAX_SPEED      = 6;

const BUBBLE_BASE: CSSProperties = {
  position: 'absolute',
  fontSize: '10px',
  fontFamily: 'ui-monospace, monospace',
  fontWeight: 600,
  letterSpacing: '0.06em',
  pointerEvents: 'none',
  userSelect: 'none',
  whiteSpace: 'nowrap',
  padding: '3px 8px',
  borderRadius: '20px',
  backdropFilter: 'blur(10px) saturate(1.3)',
};

const BEFORE_EXTRA: CSSProperties = {
  background: 'rgba(28,28,32,0.16)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
  color: 'hsl(var(--foreground))',
};

const AFTER_EXTRA: CSSProperties = {
  background: 'hsl(340 72% 62% / 0.22)',
  border: '1px solid hsl(340 72% 62% / 0.35)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
  color: 'hsl(340 72% 42%)',
  opacity: 0,
};

export function BackgroundEffect() {
  // B9: dynamic N — 1-4 active pairs, stable per session
  const [activeN] = useState(() => Math.floor(Math.random() * 4) + 1);

  const bgRef      = useRef<HTMLDivElement>(null);
  const warmRef    = useRef<HTMLDivElement>(null);  // field-level warmth overlay
  const beforeEls  = useRef<(HTMLDivElement | null)[]>([]);
  const afterEls   = useRef<(HTMLDivElement | null)[]>([]);
  const deltaRef   = useRef<HTMLDivElement>(null);

  const phys = useRef(
    BEFORE_BASE.map(c => ({ bx: c.bx, by: c.by, x: 0, y: 0, vx: 0, vy: 0, ready: false }))
  );
  const size       = useRef({ w: 0, h: 0 });
  const cursor     = useRef({ x: -999, y: -999 });
  const rafId      = useRef(0);
  const idleTimer  = useRef<ReturnType<typeof setTimeout>>();
  const prevCx     = useRef(0.5);
  const lastDelta  = useRef(0);
  const deltaCount = useRef(0);

  useEffect(() => {
    const s = document.createElement('style');
    s.textContent = INJECTED_CSS;
    document.head.appendChild(s);
    return () => { document.head.removeChild(s); };
  }, []);

  useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;

    const isPointerFine   = window.matchMedia('(pointer: fine)').matches;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateSize = () => {
      const r = bg.getBoundingClientRect();
      size.current = { w: r.width, h: r.height };
      phys.current.forEach((b, i) => {
        if (i < activeN && !b.ready && r.width > 0) {
          b.x = b.bx * r.width;
          b.y = b.by * r.height;
          b.ready = true;
        }
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(bg);

    if (!isPointerFine || isReducedMotion) {
      return () => { ro.disconnect(); };
    }

    // Physics takes over from CSS float
    beforeEls.current.forEach(el => { if (el) el.style.animationName = 'none'; });

    const physLoop = () => {
      const { w, h } = size.current;
      if (w === 0) { rafId.current = requestAnimationFrame(physLoop); return; }
      const { x: cx, y: cy } = cursor.current;

      phys.current.forEach((b, i) => {
        if (i >= activeN || !b.ready) return;
        const bx = b.bx * w, by = b.by * h;
        const dx = b.x - cx, dy = b.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < REPEL_RADIUS) {
          const f = REPEL_STRENGTH * (1 - dist / REPEL_RADIUS);
          b.vx += (dx / dist) * f;
          b.vy += (dy / dist) * f;
        }
        b.vx += (bx - b.x) * SPRING_K;
        b.vy += (by - b.y) * SPRING_K;
        b.vx *= DAMPING;
        b.vy *= DAMPING;
        const spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (spd > MAX_SPEED) { b.vx = (b.vx / spd) * MAX_SPEED; b.vy = (b.vy / spd) * MAX_SPEED; }
        b.x += b.vx;
        b.y += b.vy;
        const el = beforeEls.current[i];
        if (el) el.style.transform = `translate(${b.x - bx}px, ${b.y - by}px)`;
      });

      rafId.current = requestAnimationFrame(physLoop);
    };
    rafId.current = requestAnimationFrame(physLoop);

    // B8: glassmorphism rounded-rect delta bubbles; B11: cap = activeN
    const spawnDelta = (positive: boolean) => {
      if (!deltaRef.current || deltaCount.current >= activeN) return;
      deltaCount.current++;
      const vals = positive ? DELTA_POS_LABELS : DELTA_NEG_LABELS;
      const label = vals[deltaCount.current % vals.length];
      const jitter = (deltaCount.current % 3 - 1) * 16;
      const el = document.createElement('div');
      el.textContent = label;
      Object.assign(el.style, {
        position: 'absolute',
        left: `calc(50% + ${jitter}px)`,
        top: '42%',
        fontSize: '10px',
        fontFamily: 'ui-monospace, monospace',
        fontWeight: '700',
        letterSpacing: '0.05em',
        color: positive ? 'hsl(142 71% 42%)' : 'hsl(0 72% 51%)',
        background: positive ? 'rgba(22,163,74,0.10)' : 'rgba(220,38,38,0.10)',
        border: `1px solid ${positive ? 'rgba(22,163,74,0.25)' : 'rgba(220,38,38,0.25)'}`,
        borderRadius: '8px',
        padding: '2px 7px',
        backdropFilter: 'blur(8px)',
        opacity: '0.9',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        transform: 'translateY(0px)',
        transition: 'transform 0.88s ease-out, opacity 0.88s ease-out',
        willChange: 'transform, opacity',
      });
      deltaRef.current.appendChild(el);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.transform = 'translateY(54px)';
        el.style.opacity = '0';
      }));
      el.addEventListener('transitionend', () => {
        el.remove();
        deltaCount.current = Math.max(0, deltaCount.current - 1);
      }, { once: true });
    };

    const onMove = (e: MouseEvent) => {
      const rect = bg.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const cx   = relX / rect.width;

      cursor.current = { x: relX, y: relY };

      // B5: Field-level warmth — whole right zone brightens, no tracked object
      if (warmRef.current) warmRef.current.style.opacity = String(Math.min(0.65, cx * 0.65));

      // After bubbles — fade in proportional to cx (right half)
      const aOpacity = Math.min(0.62, Math.max(0, (cx - 0.45) * 2.2) * 0.62);
      afterEls.current.forEach((el, i) => { if (el && i < activeN) el.style.opacity = String(aOpacity); });

      // B12: wand cursor — image-relative, only right half of hero card
      const heroCard = document.querySelector<HTMLElement>('[data-hero-card]');
      const inHeroRight = heroCard
        ? (() => {
            const hr = heroCard.getBoundingClientRect();
            return (
              e.clientX >= hr.left + hr.width / 2 &&
              e.clientX <= hr.right &&
              e.clientY >= hr.top &&
              e.clientY <= hr.bottom
            );
          })()
        : false;
      document.body.classList.toggle('gug-wand', inHeroRight);

      // Delta crossing detection (bg-relative cx)
      const now = Date.now();
      if (now - lastDelta.current > 350 && deltaCount.current < activeN) {
        if (prevCx.current < 0.5 && cx >= 0.5)       { spawnDelta(true);  lastDelta.current = now; }
        else if (prevCx.current > 0.5 && cx <= 0.5)  { spawnDelta(false); lastDelta.current = now; }
      }
      prevCx.current = cx;

      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        cancelAnimationFrame(rafId.current);
        rafId.current = 0;
      }, 2000);
      if (!rafId.current) rafId.current = requestAnimationFrame(physLoop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.body.classList.remove('gug-wand');
      cancelAnimationFrame(rafId.current);
      clearTimeout(idleTimer.current);
      ro.disconnect();
    };
  }, [activeN]);

  const activePairs = ALL_SCORE_PAIRS.slice(0, activeN);

  return (
    <div
      ref={bgRef}
      aria-hidden="true"
      role="presentation"
      className="absolute inset-0 pointer-events-none z-0 hidden lg:block overflow-hidden"
    >
      {/* B3/B4: SVG wave layer — 3 organic bezier paths, SMIL shape animation */}
      <svg
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full"
        style={{ height: '40%' }}
        aria-hidden="true"
      >
        {/* Wave 1 — coral, 22s */}
        <path fill="hsl(340 72% 62% / 0.07)">
          <animate
            attributeName="d"
            dur="22s"
            repeatCount="indefinite"
            values="M0,80 C240,45 480,105 720,65 C960,25 1200,90 1440,70 L1440,140 L0,140 Z;M0,70 C240,95 480,45 720,85 C960,105 1200,50 1440,80 L1440,140 L0,140 Z;M0,80 C240,45 480,105 720,65 C960,25 1200,90 1440,70 L1440,140 L0,140 Z"
          />
        </path>
        {/* Wave 2 — warm cream, 28s */}
        <path fill="hsl(30 45% 78% / 0.05)">
          <animate
            attributeName="d"
            dur="28s"
            repeatCount="indefinite"
            values="M0,95 C320,65 640,115 960,82 C1120,68 1300,105 1440,88 L1440,140 L0,140 Z;M0,82 C320,108 640,68 960,98 C1120,115 1300,72 1440,95 L1440,140 L0,140 Z;M0,95 C320,65 640,115 960,82 C1120,68 1300,105 1440,88 L1440,140 L0,140 Z"
          />
        </path>
        {/* Wave 3 — soft coral, foremost, 18s */}
        <path fill="hsl(340 60% 72% / 0.055)">
          <animate
            attributeName="d"
            dur="18s"
            repeatCount="indefinite"
            values="M0,105 C360,75 720,125 1080,95 C1260,80 1380,110 1440,102 L1440,140 L0,140 Z;M0,95 C360,115 720,80 1080,108 C1260,120 1380,88 1440,98 L1440,140 L0,140 Z;M0,105 C360,75 720,125 1080,95 C1260,80 1380,110 1440,102 L1440,140 L0,140 Z"
          />
        </path>
      </svg>

      {/* B5: Field-level cursor warmth — whole right zone, not a tracked object */}
      <div
        ref={warmRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 68% 60% at 76% 42%, hsl(340 72% 62% / 0.12) 0%, transparent 65%)',
          opacity: 0,
          transition: 'opacity 0.8s ease-out',
        }}
      />

      {/* B6/B7/B9/B10: Before score bubbles — glassmorphism, physics-controlled */}
      {activePairs.map((pair, i) => (
        <div
          key={`before-${i}`}
          ref={el => { beforeEls.current[i] = el; }}
          style={{
            ...BUBBLE_BASE,
            ...BEFORE_EXTRA,
            left: `${BEFORE_BASE[i].bx * 100}%`,
            top:  `${BEFORE_BASE[i].by * 100}%`,
            opacity: 0.72,
            animationName: 'gug-float',
            animationDuration: `${FLOAT_DURATIONS[i]}s`,
            animationDelay: `${FLOAT_DELAYS[i]}s`,
            animationTimingFunction: 'ease-in-out',
            animationIterationCount: 'infinite',
          }}
        >
          {pair.before}
        </div>
      ))}

      {/* B7/B9/B10: After score bubbles — glassmorphism coral, opacity via onMove */}
      {activePairs.map((pair, i) => (
        <div
          key={`after-${i}`}
          ref={el => { afterEls.current[i] = el; }}
          style={{
            ...BUBBLE_BASE,
            ...AFTER_EXTRA,
            left: `${AFTER_BASE[i].lx * 100}%`,
            top:  `${AFTER_BASE[i].ly * 100}%`,
          }}
        >
          {pair.after}
        </div>
      ))}

      {/* B8/B11: Delta bubbles — imperatively populated on crossing, cap = activeN */}
      <div ref={deltaRef} className="absolute inset-0 pointer-events-none" />

      {/* Ambient text — ghost labels in the hero light */}
      <div
        className="absolute select-none font-heading pointer-events-none"
        style={{
          left: '5%', top: '38%',
          opacity: 0.055,
          fontSize: 'clamp(1.2rem, 2.4vw, 2.4rem)',
          color: 'hsl(var(--foreground))',
          letterSpacing: '0.14em',
          filter: 'blur(1.5px)',
          fontWeight: 700,
          userSelect: 'none',
        }}
      >
        Before
      </div>
      <div
        className="absolute select-none font-heading pointer-events-none"
        style={{
          right: '5%', top: '38%',
          opacity: 0.05,
          fontSize: 'clamp(1.2rem, 2.4vw, 2.4rem)',
          color: 'hsl(340 78% 66%)',
          letterSpacing: '0.14em',
          filter: 'blur(0.8px)',
          fontWeight: 700,
          userSelect: 'none',
        }}
      >
        After
      </div>
    </div>
  );
}
