export function BackgroundEffect() {
  return (
    /*
     * Outer div starts 90px ABOVE the viewport (top: -90px).
     * Arc paths at SVG Y≈0-30 are above the viewport top — browser clips them there.
     * The arcs become visible as they cross y=90px of the div = y=0 of the viewport.
     * With bg-white/52 on TopNav, the peach bloom and arcs ARE visible through the nav.
     */
    <div
      data-gug=""
      aria-hidden="true"
      role="presentation"
      style={{
        position: 'fixed',
        top: '-90px',
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
      className="hidden lg:block"
    >
      {/* Warm peach sweep — right 60% of page, from very top */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, transparent 32%, hsl(14 80% 88% / 0.45) 65%, hsl(10 76% 86% / 0.30) 100%)',
      }} />

      {/* Primary coral bloom — top-right, very strong so it shows through nav */}
      <div style={{
        position: 'absolute',
        width: '70%',
        height: '85%',
        top: '0%',
        right: '-5%',
        background: 'radial-gradient(ellipse at 55% 22%, hsl(8 88% 74% / 0.78) 0%, hsl(12 78% 80% / 0.44) 26%, hsl(18 65% 88% / 0.18) 52%, transparent 70%)',
      }} />

      {/* Tight accent at corner */}
      <div style={{
        position: 'absolute',
        width: '38%',
        height: '48%',
        top: '1%',
        right: '3%',
        background: 'radial-gradient(ellipse at 72% 18%, hsl(4 90% 66% / 0.40) 0%, hsl(10 78% 74% / 0.14) 46%, transparent 68%)',
      }} />

      {/* Wave arcs — entry points concentrated in top-right (high X), clearly visible */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 990"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        {/* Arc A — enters viewport top-right ~x=1050, sweeps to bottom-right */}
        <path
          d="M 680 15 C 890 100, 1100 270, 1300 460 S 1450 650, 1480 900"
          stroke="hsl(4 72% 55%)"
          strokeWidth="1.8"
          fill="none"
          opacity="0.32"
        />
        {/* Arc B — parallel, slightly left */}
        <path
          d="M 460 20 C 690 108, 940 290, 1160 490 S 1400 680, 1440 930"
          stroke="hsl(4 72% 55%)"
          strokeWidth="1.4"
          fill="none"
          opacity="0.26"
        />
        {/* Arc C — tight near right edge */}
        <path
          d="M 900 10 C 1060 95, 1210 240, 1420 410"
          stroke="hsl(8 60% 60%)"
          strokeWidth="1.3"
          fill="none"
          opacity="0.26"
        />
        {/* Arc D — wider, starts mid-left */}
        <path
          d="M 200 80 C 480 95, 780 220, 1040 410 S 1300 600, 1360 860"
          stroke="hsl(12 50% 62%)"
          strokeWidth="1.0"
          fill="none"
          opacity="0.18"
        />
        {/* Arc E — near top-right corner */}
        <path
          d="M 1060 5 C 1200 88, 1330 210, 1460 345"
          stroke="hsl(8 60% 60%)"
          strokeWidth="1.2"
          fill="none"
          opacity="0.24"
        />
        {/* Arc F — upper-right cluster */}
        <path
          d="M 780 12 C 960 80, 1120 195, 1330 340"
          stroke="hsl(6 68% 60%)"
          strokeWidth="1.0"
          fill="none"
          opacity="0.20"
        />
      </svg>
    </div>
  );
}
