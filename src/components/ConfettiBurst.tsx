import { useEffect, useState } from "react";

/**
 * ConfettiBurst — Lib-free celebration burst (3-5 particules).
 *
 * Cohérent palette CyberGlow Pro : Blue Neon (--primary) + Rose Neon (--accent).
 * Respecte `prefers-reduced-motion` (no-op si reduced).
 * Auto-cleanup après 800ms (durée animation).
 *
 * Usage :
 *   {scoreFinal > 8.5 && <ConfettiBurst trigger={confettiKey} />}
 *
 * Le `trigger` (number/string) doit changer pour relancer le burst (typiquement à chaque
 * nouvelle variant top scoring > 8.5).
 */

export interface ConfettiBurstProps {
  /** Change ce prop pour déclencher un nouveau burst. */
  trigger: number | string;
  /** Nombre de particules (défaut 5, max 8). */
  count?: number;
  /** Durée totale du burst en ms (défaut 800). */
  durationMs?: number;
}

interface Particle {
  id: number;
  left: number;     // -50 à 50 (% relatif au centre)
  delay: number;    // 0-150ms échelonné
  rotate: number;   // -180 à 180 deg
  travelY: number;  // -120 à -200 px (montée)
  driftX: number;   // -40 à 40 px (déviation latérale)
  scale: number;    // 0.7 - 1.2
  hue: "primary" | "accent";
}

const prefersReducedMotion = (): boolean => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const generateParticles = (count: number): Particle[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i,
    left: (Math.random() - 0.5) * 100,
    delay: Math.random() * 150,
    rotate: (Math.random() - 0.5) * 360,
    travelY: -120 - Math.random() * 80,
    driftX: (Math.random() - 0.5) * 80,
    scale: 0.7 + Math.random() * 0.5,
    hue: i % 2 === 0 ? "primary" : "accent",
  }));

const ConfettiBurst = ({ trigger, count = 5, durationMs = 800 }: ConfettiBurstProps) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const safeCount = Math.min(Math.max(3, count), 8);
    setParticles(generateParticles(safeCount));
    setActive(true);

    const timeout = setTimeout(() => {
      setActive(false);
      setParticles([]);
    }, durationMs + 200);

    return () => clearTimeout(timeout);
  }, [trigger, count, durationMs]);

  if (!active || particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
      style={{ contain: "layout paint" }}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className={`absolute top-1/2 left-1/2 w-2 h-2 rounded-sm ${
            p.hue === "primary" ? "bg-primary" : "bg-accent"
          }`}
          style={{
            transform: `translate(${p.left}%, -50%)`,
            opacity: 0.6,
            animation: `confetti-burst ${durationMs}ms ${p.delay}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
            // Utilise CSS vars pour passer les params à l'animation
            "--travel-y": `${p.travelY}px`,
            "--drift-x": `${p.driftX}px`,
            "--rotate": `${p.rotate}deg`,
            "--scale": p.scale,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
};

export default ConfettiBurst;
