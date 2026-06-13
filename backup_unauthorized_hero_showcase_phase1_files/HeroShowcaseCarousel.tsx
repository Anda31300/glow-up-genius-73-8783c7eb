import { useState, useEffect, useRef } from 'react';
import { SHOWCASE_MOCK } from '@/lib/heroShowcaseData';
import ShowcaseCard from './showcase/ShowcaseCard';

const INTERVAL_MS = 7000;
const TRANSITION_MS = 450;

const HeroShowcaseCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOut, setIsOut] = useState(false);
  const reducedMotion = useRef(
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const goTo = (next: number) => {
    if (reducedMotion.current) {
      setActiveIndex(next);
      return;
    }
    setIsOut(true);
    setTimeout(() => {
      setActiveIndex(next);
      setIsOut(false);
    }, TRANSITION_MS);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      goTo((activeIndex + 1) % SHOWCASE_MOCK.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  return (
    <div className="relative w-full flex flex-col gap-3">
      {/* Card with fade + subtle slide-and-rotate transition */}
      <div
        style={
          reducedMotion.current
            ? {}
            : {
                transition: `opacity ${TRANSITION_MS}ms ease, transform ${TRANSITION_MS}ms ease`,
                opacity: isOut ? 0 : 1,
                transform: isOut
                  ? 'translateX(14px) rotate(1.2deg) scale(0.975)'
                  : 'translateX(0) rotate(0deg) scale(1)',
              }
        }
      >
        <ShowcaseCard example={SHOWCASE_MOCK[activeIndex]} />
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center items-center gap-1.5">
        {SHOWCASE_MOCK.map((_, i) => (
          <button
            key={i}
            onClick={() => { if (i !== activeIndex) goTo(i); }}
            aria-label={`Afficher l'exemple ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === activeIndex
                ? 'w-5 h-1.5 bg-primary'
                : 'w-1.5 h-1.5 bg-foreground/20 hover:bg-foreground/35'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroShowcaseCarousel;
