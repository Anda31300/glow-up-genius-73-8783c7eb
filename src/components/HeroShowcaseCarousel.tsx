import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SHOWCASE_MOCK, dbRowToShowcaseExample, type HeroShowcaseDbRow, type ShowcaseExample } from '@/lib/heroShowcaseData';
import ShowcaseCard from './showcase/ShowcaseCard';
import { useLanguage } from '@/contexts/LanguageContext';

const INTERVAL_MS = 7000;
const PRESCAN_MS  = 320;  // bar descend, puis le fold démarre
const FOLD_MS     = 900;
const EASE        = 'cubic-bezier(0.42, 0, 0.58, 1)';

type Step = 'idle' | 'pre' | 'folding';

const HeroShowcaseCarousel = ({
  onExampleChange,
}: {
  /** Notifies the parent of the currently displayed example (ScoreDeltaCapsule sync). */
  onExampleChange?: (example: ShowcaseExample) => void;
} = {}) => {
  const { t } = useLanguage();
  const [showIdx,    setShowIdx]    = useState(0);
  const [pendingIdx, setPendingIdx] = useState<number | null>(null);
  const [step,       setStep]       = useState<Step>('idle');
  const [foldActive, setFoldActive] = useState(false);

  const { data: dbExamples } = useQuery<ShowcaseExample[] | null>({
    queryKey: ['hero-showcase-published'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('hero_showcase_examples')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true });
        // DB error or table missing → null signals "use static fallback"
        if (error) return null;
        // Intentionally empty (admin cleared all) → [] signals "show nothing"
        if (!data || data.length === 0) return [];
        return (data as HeroShowcaseDbRow[]).map(dbRowToShowcaseExample);
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // null / undefined = still loading or query error → static curated fallback
  // []  = zero published DB examples (admin cleared, or drafts pending publish)
  //       → ALSO fall back to curated examples: the hero must never lose its
  //       right column because of admin data state (launch safety)
  // [...] = valid published DB examples → shown exclusively (preferred)
  const examples: ShowcaseExample[] = (dbExamples == null || dbExamples.length === 0)
    ? SHOWCASE_MOCK
    : dbExamples;

  const showIdxRef = useRef(0);
  const stepRef    = useRef<Step>('idle');
  const t1Ref      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t2Ref      = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reducedMotion = useRef(
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => { showIdxRef.current = showIdx; }, [showIdx]);
  useEffect(() => { stepRef.current = step; }, [step]);

  const goTo = useCallback((next: number) => {
    if (next === showIdxRef.current || stepRef.current !== 'idle') return;

    if (reducedMotion.current) {
      setShowIdx(next);
      return;
    }

    // Phase 1 : bar descend (step='pre', pas encore de fold plane)
    setPendingIdx(next);
    setStep('pre');

    // Phase 2 : après PRESCAN_MS, le fold démarre
    t1Ref.current = setTimeout(() => {
      setFoldActive(false);
      setStep('folding');
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setFoldActive(true);
        })
      );

      // Phase 3 : fold terminé → bar remonte
      t2Ref.current = setTimeout(() => {
        setShowIdx(next);
        setPendingIdx(null);
        setFoldActive(false);
        setStep('idle');
      }, FOLD_MS);
    }, PRESCAN_MS);
  }, []);

  // Keep the parent in sync with the visible slide (fires once per slide change).
  useEffect(() => {
    const ex = examples[showIdx] ?? examples[0];
    if (ex) onExampleChange?.(ex);
  }, [showIdx, examples, onExampleChange]);

  useEffect(() => {
    if (examples.length < 2) return;
    const timer = setInterval(() => {
      goTo((showIdxRef.current + 1) % examples.length);
    }, INTERVAL_MS);
    return () => {
      clearInterval(timer);
      if (t1Ref.current) clearTimeout(t1Ref.current);
      if (t2Ref.current) clearTimeout(t2Ref.current);
    };
  }, [goTo, examples.length]);

  if (examples.length === 0) return null;

  const isActive  = step === 'folding';           // fold planes + sheets
  const isBarHidden = step !== 'idle';            // bar cachée pendant pre + folding
  const currentEx = examples[showIdx] ?? examples[0];
  const pendingEx = pendingIdx !== null ? (examples[pendingIdx] ?? null) : null;

  // Backing sheets shift during fold
  const sheetTransition = `transform ${FOLD_MS}ms ${EASE}`;
  const sheet1Transform = isActive
    ? 'translateX(18px) translateY(-9px) rotate(2.8deg)'
    : 'translateX(12px) translateY(-6px) rotate(2deg)';
  const sheet2Transform = isActive
    ? 'translateX(30px) translateY(16px) rotate(6deg)'
    : 'translateX(22px) translateY(12px) rotate(5deg)';

  return (
    <div className="lg:-translate-y-2">
    <div className="relative w-full max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px] min-[1440px]:max-w-[380px] min-[1800px]:max-w-[440px] min-[1920px]:max-w-[460px] mx-auto lg:mx-0" data-showcase-carousel>
      {/* Backing sheets — V41 brand-tinted glass (CSS-only, decorative).
          Legacy flat coral #FF6E61 → primary/accent token gradients with
          frosted translucency, thin light edge and inner top highlight:
          tinted glass panes behind the card, not colored plastic. */}

      {/* Sheet 2 — deeper raspberry glass */}
      <div className="absolute inset-0 rounded-2xl" style={{
        zIndex: 0,
        background:  'linear-gradient(115deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.05) 24%, transparent 46%), linear-gradient(160deg, hsl(var(--primary) / 0.22), hsl(var(--accent) / 0.30))',
        backdropFilter: 'blur(8px) saturate(1.2)',
        WebkitBackdropFilter: 'blur(8px) saturate(1.2)',
        border:      '1px solid hsl(var(--primary) / 0.28)',
        boxShadow:   'inset 0 1px 1px rgba(255, 255, 255, 0.35), 0 8px 28px hsl(var(--primary) / 0.14)',
        transform:   sheet2Transform,
        transition:  sheetTransition,
      }} />

      {/* Sheet 1 — pale raspberry glass */}
      <div className="absolute inset-0 rounded-2xl" style={{
        zIndex:     1,
        background: 'linear-gradient(115deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.04) 24%, transparent 46%), linear-gradient(160deg, hsl(var(--primary) / 0.10), hsl(var(--accent) / 0.16))',
        backdropFilter: 'blur(8px) saturate(1.2)',
        WebkitBackdropFilter: 'blur(8px) saturate(1.2)',
        border:     '1px solid hsl(var(--primary) / 0.20)',
        boxShadow:  'inset 0 1px 1px rgba(255, 255, 255, 0.30)',
        transform:  sheet1Transform,
        transition: sheetTransition,
      }} />

      {/* ── Card area ────────────────────────────────────── */}
      <div className="relative z-10" style={{ perspective: '1400px' }}>

        {/* Layer 0: pendant 'pre' on garde currentEx (pas de fold planes), pendant 'folding' pendingEx (couvert) */}
        <ShowcaseCard
          example={step === 'folding' ? (pendingEx ?? currentEx) : currentEx}
          isAnimating={isBarHidden}
        />

        {/* LEFT fold plane */}
        {step === 'folding' && (
          <div style={{
            position: 'absolute', left: 0, top: 0,
            width: '50%', height: '100%',
            transformOrigin: 'right center',
            transform:  foldActive ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: foldActive ? `transform ${FOLD_MS}ms ${EASE}` : 'none',
            transformStyle: 'preserve-3d',
            zIndex: 25,
          }}>
            {/* Recto: moitié gauche de la carte actuelle */}
            <div style={{
              position: 'absolute', inset: 0,
              borderRadius: '16px 0 0 16px',
              overflow: 'hidden',
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            }}>
              {/* wrapper pleine carte: objectFit s'applique sur W×H comme ShowcaseCard */}
              <div style={{ position: 'absolute', top: 0, left: 0, width: '200%', height: '100%' }}>
                <img src={currentEx.beforeImage} alt="" draggable={false}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
              </div>
              <div style={{
                position: 'absolute', right: 0, top: 0, width: '30%', height: '100%',
                background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.22))',
                pointerEvents: 'none',
              }} />
            </div>
            {/* Verso: moitié droite → gauche après flip (effet "la retouche est à l'intérieur") */}
            <div style={{
              position: 'absolute', inset: 0,
              borderRadius: '16px 0 0 16px',
              overflow: 'hidden',
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: '200%', height: '100%' }}>
                <img src={pendingEx ? pendingEx.afterImage : currentEx.afterImage} alt="" draggable={false}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
              </div>
              <div style={{
                position: 'absolute', left: 0, top: 0, width: '30%', height: '100%',
                background: 'linear-gradient(to left, transparent, rgba(0,0,0,0.10))',
                pointerEvents: 'none',
              }} />
            </div>
          </div>
        )}

        {/* RIGHT half: statique */}
        {step === 'folding' && (
          <div style={{
            position: 'absolute', left: '50%', top: 0,
            width: '50%', height: '100%',
            borderRadius: '0 16px 16px 0',
            overflow: 'hidden',
            zIndex: 20,
            pointerEvents: 'none',
          }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: '200%', height: '100%' }}>
              <img src={currentEx.afterImage} alt="" draggable={false}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
            </div>
          </div>
        )}
      </div>
    </div>
    <p className="text-center text-[10px] text-muted-foreground/50 mt-[6px] lg:mt-4 tracking-wide uppercase max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px] min-[1440px]:max-w-[380px] min-[1800px]:max-w-[440px] min-[1920px]:max-w-[460px] mx-auto lg:mx-0">
      {t('hero.examples.disclaimer')}
    </p>
    </div>
  );
};

export default HeroShowcaseCarousel;
