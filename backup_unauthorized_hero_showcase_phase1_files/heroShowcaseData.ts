// TEMPORARY MOCK — Phase 1 only. Replace with Supabase hero_showcase_examples query in Phase 2.
export interface ShowcaseCriterion {
  key: string;
  label: string;
  gainPts: number;
}

export interface ShowcaseExample {
  id: string;
  beforeImage: string;
  afterImage: string;
  beforeScore: number; // 0-100
  afterScore: number;  // 0-100
  criteria: ShowcaseCriterion[];
}

export const SHOWCASE_MOCK: ShowcaseExample[] = [
  {
    id: 'selfie-studio',
    beforeImage: '/assets/examples/selfie/before.jpg',
    afterImage: '/assets/examples/selfie/studio/after-1.png',
    beforeScore: 62,
    afterScore: 84,
    criteria: [
      { key: 'osteological', label: 'Osteological', gainPts: 1.0 },
      { key: 'lighting',     label: 'Lighting Match', gainPts: 1.4 },
      { key: 'visual_pop',   label: 'Visual Pop',     gainPts: 2.0 },
      { key: 'sharpness',    label: 'Sharpness',      gainPts: 1.2 },
    ],
  },
  {
    id: 'couple-studio',
    beforeImage: '/assets/examples/couple/before.jpg',
    afterImage: '/assets/examples/couple/studio/after-1.png',
    beforeScore: 58,
    afterScore: 86,
    criteria: [
      { key: 'color_harmony', label: 'Color Harmony', gainPts: 1.5 },
      { key: 'depth',         label: 'Depth & Bokeh', gainPts: 1.0 },
      { key: 'mood',          label: 'Mood Alignment', gainPts: 1.8 },
      { key: 'exposure',      label: 'Exposure',       gainPts: 1.2 },
    ],
  },
  {
    id: 'selfie-magic',
    beforeImage: '/assets/examples/selfie/before.jpg',
    afterImage: '/assets/examples/selfie/magic/after-1.png',
    beforeScore: 55,
    afterScore: 89,
    criteria: [
      { key: 'composition', label: 'Composition',   gainPts: 1.6 },
      { key: 'color_grade', label: 'Color Grade',   gainPts: 1.8 },
      { key: 'identity',    label: 'Identity Score', gainPts: 0.9 },
      { key: 'sharpness',   label: 'Sharpness',     gainPts: 1.4 },
    ],
  },
];
