export interface ShowcaseCriterion {
  key: string;
  label: string;
  gainPts: number;
  icon: string;
}

export interface ShowcaseExample {
  id: string;
  beforeImage: string;
  afterImage: string;
  beforeScore: number;
  afterScore: number;
  totalGain: number;
  criteria: ShowcaseCriterion[];
}

export const SHOWCASE_MOCK: ShowcaseExample[] = [
  {
    id: 'case-01',
    beforeImage: '/assets/examples/01_selfies_1_balanced_v1_before.png',
    afterImage:  '/assets/examples/01_selfies_1_balanced_v1_after.png',
    beforeScore: 5.9,
    afterScore:  7.1,
    totalGain:   1.2,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.5, icon: 'Scan'      },
      { key: 'technical_exposure',        label: 'Exposure',        gainPts: 0.3, icon: 'Sun'       },
      { key: 'theme_mood_alignment',      label: 'Mood',            gainPts: 0.2, icon: 'Sparkles'  },
      { key: 'aesthetics_color_harmony',  label: 'Color Harmony',   gainPts: 0.2, icon: 'Palette'   },
    ],
  },
  {
    id: 'case-02',
    beforeImage: '/assets/examples/02_selfies_2_balanced_v0_before.png',
    afterImage:  '/assets/examples/02_selfies_2_balanced_v0_after.png',
    beforeScore: 5.9,
    afterScore:  7.1,
    totalGain:   1.2,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.5, icon: 'Scan'      },
      { key: 'theme_lighting_match',      label: 'Lighting',        gainPts: 0.3, icon: 'Sun'       },
      { key: 'technical_sharpness',       label: 'Sharpness',       gainPts: 0.2, icon: 'Crosshair' },
      { key: 'identity_osteological',     label: 'Bone Structure',  gainPts: 0.2, icon: 'Scan'      },
    ],
  },
  {
    id: 'case-03',
    beforeImage: '/assets/examples/03_Profil_2_balanced_v0_before.png',
    afterImage:  '/assets/examples/03_Profil_2_balanced_v0_after.png',
    beforeScore: 5.8,
    afterScore:  6.9,
    totalGain:   1.1,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.5, icon: 'Scan'      },
      { key: 'theme_lighting_match',      label: 'Lighting',        gainPts: 0.3, icon: 'Sun'       },
      { key: 'theme_outfit_coherence',    label: 'Style',           gainPts: 0.2, icon: 'User'      },
      { key: 'identity_osteological',     label: 'Bone Structure',  gainPts: 0.1, icon: 'Scan'      },
    ],
  },
  {
    id: 'case-04',
    beforeImage: '/assets/examples/04_selfies_3_balanced_v1_before.png',
    afterImage:  '/assets/examples/04_selfies_3_balanced_v1_after.png',
    beforeScore: 5.9,
    afterScore:  7.1,
    totalGain:   1.2,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.5, icon: 'Scan'      },
      { key: 'theme_lighting_match',      label: 'Lighting',        gainPts: 0.3, icon: 'Sun'       },
      { key: 'aesthetics_color_harmony',  label: 'Color Harmony',   gainPts: 0.2, icon: 'Palette'   },
      { key: 'identity_osteological',     label: 'Bone Structure',  gainPts: 0.2, icon: 'Scan'      },
    ],
  },
  {
    id: 'case-05',
    beforeImage: '/assets/examples/05_Profil_4_balanced_v0_before.png',
    afterImage:  '/assets/examples/05_Profil_4_balanced_v0_after.png',
    beforeScore: 5.9,
    afterScore:  6.9,
    totalGain:   1.0,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.4, icon: 'Scan'      },
      { key: 'theme_mood_alignment',      label: 'Mood',            gainPts: 0.3, icon: 'Sparkles'  },
      { key: 'theme_lighting_match',      label: 'Lighting',        gainPts: 0.2, icon: 'Sun'       },
      { key: 'identity_osteological',     label: 'Bone Structure',  gainPts: 0.1, icon: 'Scan'      },
    ],
  },
  {
    id: 'case-06',
    beforeImage: '/assets/examples/06_Profil_5_balanced_v2_before.png',
    afterImage:  '/assets/examples/06_Profil_5_balanced_v2_after.png',
    beforeScore: 5.9,
    afterScore:  6.9,
    totalGain:   1.0,
    criteria: [
      { key: 'identity_feature_fidelity', label: 'Facial Detail',  gainPts: 0.4, icon: 'Scan'      },
      { key: 'theme_outfit_coherence',    label: 'Style',           gainPts: 0.3, icon: 'User'      },
      { key: 'identity_skin_tone',        label: 'Skin Tone',       gainPts: 0.2, icon: 'Palette'   },
      { key: 'identity_osteological',     label: 'Bone Structure',  gainPts: 0.1, icon: 'Scan'      },
    ],
  },
];
