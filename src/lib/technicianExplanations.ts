// Dynamic Directive UI Explanation (2026-07-02) — frontend-only.
// Derives a short, premium, user-facing explanation per technician slot from
// result.quantum_scores. Pure display layer: NO generation impact, NO backend
// call, NO prompt change, NO internal jargon (no criterion keys, no severity
// labels). Copy pattern mirrors TECHNICIAN_LABELS (technicianSlots.ts).

import type { Language } from '@/lib/translations';
import type { TechnicianSlug, TechnicianSelectionSlug } from '@/lib/technicianSlots';

export type WeaknessFamily = 'lighting' | 'color' | 'clarity' | 'texture' | 'presence' | 'background';

// Sub-score key → user-facing weakness family. Keys not listed are ignored
// (defensive: backend keys are snake_case and may evolve).
const SUBKEY_TO_FAMILY: Record<string, WeaknessFamily> = {
  lighting_match: 'lighting',
  exposure: 'lighting',
  color_harmony: 'color',
  skin_tone: 'color',
  white_balance: 'color',
  sharpness: 'clarity',
  resolution: 'clarity',
  skin_texture: 'texture',
  denoise: 'texture',
  visual_pop: 'presence',
  osteological: 'presence',
  feature_fidelity: 'presence',
  depth_bokeh: 'presence',
  background_logic: 'background',
  composition: 'background',
};

// Which families each technician school addresses best (ordered by relevance).
const TECHNICIAN_FAMILY_AFFINITY: Record<TechnicianSlug, WeaknessFamily[]> = {
  sculptor:     ['presence', 'lighting'],
  colorist:     ['color'],
  optician:     ['clarity', 'presence'],
  restorer:     ['texture', 'clarity'],
  eclairagiste: ['lighting', 'background'],
};

// Scores at or below this value read as "could be improved" to the user.
// (Aligned with the refinement ceiling band — never shown as a number.)
const IMPROVABLE_THRESHOLD = 8.5;

interface ExplanationCopy {
  issues: Record<WeaknessFamily, string>;
  actions: Record<TechnicianSlug, string>;
  auto: string;
  excellent: string; // {tech} placeholder
  generic: string;   // {tech} placeholder — quantum scores unavailable
}

const COPY: Record<Language, ExplanationCopy> = {
  en: {
    issues: {
      lighting:   'Lighting feels slightly uneven',
      color:      'Skin tone and colors lack a little harmony',
      clarity:    'Some important details are a touch soft',
      texture:    'The image shows slight noise or softness',
      presence:   'The face could use a little more presence',
      background: 'The background slightly distracts from the subject',
    },
    actions: {
      sculptor:     'will restore facial presence and refine natural volume.',
      colorist:     'will balance tones for a cleaner, more coherent mood.',
      optician:     'will improve local clarity while protecting facial identity.',
      restorer:     'will clean the image while preserving natural texture.',
      eclairagiste: 'will rebalance exposure and guide the eye with more natural light.',
    },
    auto: 'Auto will choose the most relevant retouching approach based on the analysis.',
    excellent: 'The image is already strong. {tech} will refine its signature while preserving a natural result.',
    generic: 'Analysis detected areas that can be refined. {tech} will focus on improving clarity, balance, and natural quality.',
  },
  fr: {
    issues: {
      lighting:   'La lumière est légèrement inégale',
      color:      "Le teint et les couleurs manquent un peu d'harmonie",
      clarity:    'Certains détails importants sont un peu doux',
      texture:    "L'image présente un léger bruit ou un léger flou",
      presence:   'Le visage pourrait gagner en présence',
      background: "L'arrière-plan détourne légèrement l'attention",
    },
    actions: {
      sculptor:     'restaurera la présence du visage et affinera le volume naturel.',
      colorist:     'équilibrera les tons pour une ambiance plus propre et cohérente.',
      optician:     "améliorera la clarté locale tout en protégeant l'identité du visage.",
      restorer:     "nettoiera l'image en préservant la texture naturelle.",
      eclairagiste: "rééquilibrera l'exposition et guidera le regard avec une lumière plus naturelle.",
    },
    auto: "Auto choisira l'approche de retouche la plus pertinente selon l'analyse.",
    excellent: "L'image est déjà solide. {tech} affinera sa signature en préservant un résultat naturel.",
    generic: "L'analyse a détecté des zones qui peuvent être affinées. {tech} se concentrera sur la clarté, l'équilibre et la qualité naturelle.",
  },
  es: {
    issues: {
      lighting:   'La iluminación es ligeramente desigual',
      color:      'El tono de piel y los colores carecen de un poco de armonía',
      clarity:    'Algunos detalles importantes están un poco suaves',
      texture:    'La imagen muestra un ligero ruido o suavidad',
      presence:   'El rostro podría ganar algo más de presencia',
      background: 'El fondo distrae ligeramente del sujeto',
    },
    actions: {
      sculptor:     'restaurará la presencia facial y refinará el volumen natural.',
      colorist:     'equilibrará los tonos para un ambiente más limpio y coherente.',
      optician:     'mejorará la claridad local protegiendo la identidad facial.',
      restorer:     'limpiará la imagen preservando la textura natural.',
      eclairagiste: 'reequilibrará la exposición y guiará la mirada con una luz más natural.',
    },
    auto: 'Auto elegirá el enfoque de retoque más relevante según el análisis.',
    excellent: 'La imagen ya es sólida. {tech} refinará su firma preservando un resultado natural.',
    generic: 'El análisis detectó áreas que pueden refinarse. {tech} se centrará en mejorar la claridad, el equilibrio y la calidad natural.',
  },
  de: {
    issues: {
      lighting:   'Die Beleuchtung wirkt leicht ungleichmäßig',
      color:      'Hautton und Farben könnten etwas harmonischer sein',
      clarity:    'Einige wichtige Details sind etwas weich',
      texture:    'Das Bild zeigt leichtes Rauschen oder Unschärfe',
      presence:   'Das Gesicht könnte etwas mehr Präsenz vertragen',
      background: 'Der Hintergrund lenkt leicht vom Motiv ab',
    },
    actions: {
      sculptor:     'stellt die Gesichtspräsenz wieder her und verfeinert das natürliche Volumen.',
      colorist:     'gleicht die Töne für eine sauberere, stimmigere Wirkung aus.',
      optician:     'verbessert die lokale Klarheit und schützt dabei die Gesichtsidentität.',
      restorer:     'bereinigt das Bild und bewahrt die natürliche Textur.',
      eclairagiste: 'balanciert die Belichtung neu und lenkt den Blick mit natürlicherem Licht.',
    },
    auto: 'Auto wählt anhand der Analyse den passendsten Retusche-Ansatz.',
    excellent: 'Das Bild ist bereits stark. {tech} verfeinert seine Signatur und bewahrt ein natürliches Ergebnis.',
    generic: 'Die Analyse hat Bereiche erkannt, die verfeinert werden können. {tech} konzentriert sich auf Klarheit, Balance und natürliche Qualität.',
  },
  it: {
    issues: {
      lighting:   "L'illuminazione è leggermente irregolare",
      color:      "L'incarnato e i colori mancano di un po' di armonia",
      clarity:    'Alcuni dettagli importanti sono un po’ morbidi',
      texture:    "L'immagine mostra un leggero rumore o una leggera morbidezza",
      presence:   'Il viso potrebbe guadagnare presenza',
      background: 'Lo sfondo distrae leggermente dal soggetto',
    },
    actions: {
      sculptor:     'ripristinerà la presenza del viso e affinerà il volume naturale.',
      colorist:     "bilancerà i toni per un'atmosfera più pulita e coerente.",
      optician:     "migliorerà la nitidezza locale proteggendo l'identità del viso.",
      restorer:     "pulirà l'immagine preservando la texture naturale.",
      eclairagiste: "riequilibrerà l'esposizione e guiderà lo sguardo con una luce più naturale.",
    },
    auto: "Auto sceglierà l'approccio di ritocco più adatto in base all'analisi.",
    excellent: "L'immagine è già solida. {tech} affinerà la sua firma preservando un risultato naturale.",
    generic: "L'analisi ha rilevato aree che possono essere rifinite. {tech} si concentrerà su chiarezza, equilibrio e qualità naturale.",
  },
  pt: {
    issues: {
      lighting:   'A iluminação está ligeiramente desigual',
      color:      'O tom de pele e as cores carecem de um pouco de harmonia',
      clarity:    'Alguns detalhes importantes estão um pouco suaves',
      texture:    'A imagem mostra um leve ruído ou suavidade',
      presence:   'O rosto poderia ganhar mais presença',
      background: 'O fundo distrai ligeiramente do sujeito',
    },
    actions: {
      sculptor:     'restaurará a presença facial e refinará o volume natural.',
      colorist:     'equilibrará os tons para um ambiente mais limpo e coerente.',
      optician:     'melhorará a clareza local protegendo a identidade facial.',
      restorer:     'limpará a imagem preservando a textura natural.',
      eclairagiste: 'reequilibrará a exposição e guiará o olhar com uma luz mais natural.',
    },
    auto: 'Auto escolherá a abordagem de retoque mais relevante com base na análise.',
    excellent: 'A imagem já é sólida. {tech} refinará a sua assinatura preservando um resultado natural.',
    generic: 'A análise detetou áreas que podem ser refinadas. {tech} irá focar-se em melhorar a clareza, o equilíbrio e a qualidade natural.',
  },
};

// Safe walk of quantum scores (shape: {identity|theme|aesthetics|technical: {sub_scores: {k: n}}}).
// Hotfix (2026-07-02): also counts RECOGNIZED scores so callers can distinguish
// "no recognized keys parsed" (neutral fallback) from "all recognized scores are
// excellent" (excellence line). Null-safe by default.
function extractScoreSummary(quantumScores: unknown): { recognizedCount: number; weakFamilies: WeaknessFamily[] } {
  if (!quantumScores || typeof quantumScores !== 'object') return { recognizedCount: 0, weakFamilies: [] };
  const qs = quantumScores as Record<string, { sub_scores?: Record<string, unknown> } | undefined>;
  let recognizedCount = 0;
  const weak: Array<{ family: WeaknessFamily; value: number }> = [];
  for (const catKey of ['identity', 'theme', 'aesthetics', 'technical']) {
    const subScores = qs[catKey]?.sub_scores;
    if (!subScores || typeof subScores !== 'object') continue;
    for (const [subKey, raw] of Object.entries(subScores)) {
      const value = Number(raw);
      if (!Number.isFinite(value) || value <= 0) continue;
      const family = SUBKEY_TO_FAMILY[subKey];
      if (!family) continue;
      recognizedCount++;
      if (value <= IMPROVABLE_THRESHOLD) weak.push({ family, value });
    }
  }
  weak.sort((a, b) => a.value - b.value);
  const seen = new Set<WeaknessFamily>();
  const weakFamilies: WeaknessFamily[] = [];
  for (const w of weak) {
    if (!seen.has(w.family)) { seen.add(w.family); weakFamilies.push(w.family); }
  }
  return { recognizedCount, weakFamilies };
}

/**
 * Short user-facing explanation for one technician slot.
 * Hotfix (2026-07-02) — 4 explicit cases, "already strong" only on real evidence:
 * - auto slot → generic auto line (never pretends to know the resolved technician — B3 invariant)
 * - Case A: quantum_scores missing/null/empty → neutral fallback (NEVER "already strong")
 * - Case B: quantum_scores present but ZERO recognized score keys parsed → neutral fallback
 * - Case C: recognized scores exist AND all are above the excellence threshold → excellence line
 * - Case D: at least one recognized weak score → "Detected issue → {technician name} {action}"
 */
export function getTechnicianExplanation(
  quantumScores: unknown,
  technician: TechnicianSelectionSlug,
  language: Language,
  technicianName: string,
): string {
  const copy = COPY[language] ?? COPY.en;

  if (technician === 'auto') return copy.auto;

  const { recognizedCount, weakFamilies } = extractScoreSummary(quantumScores);

  // Cases A + B: nothing usable was parsed — neutral fallback, never excellence.
  if (recognizedCount === 0) return copy.generic.replace('{tech}', technicianName);

  // Case C: real recognized scores, all above the excellence threshold.
  if (weakFamilies.length === 0) return copy.excellent.replace('{tech}', technicianName);

  // Case D: technician-specific directive on the most relevant weak family.
  const affinity = TECHNICIAN_FAMILY_AFFINITY[technician] ?? [];
  const family = weakFamilies.find(f => affinity.includes(f)) ?? weakFamilies[0];
  return `${copy.issues[family]} → ${technicianName} ${copy.actions[technician]}`;
}
