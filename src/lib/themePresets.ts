/**
 * Style Engine v2.0 — Pillar Presets
 *
 * Each of the 8 signature themes defines values for 5 pillars.
 * Custom themes mix & match presets from different themes.
 * Values mirror the CSS custom properties defined in index.css.
 */

export type PillarPresetId = 'neon' | 'golden' | 'arctic' | 'sakura' | 'slate' | 'forest' | 'ocean' | 'espresso';

/** Generic theme-level labels (used for Color Base selector) */
export const PILLAR_PRESET_LABELS: Record<PillarPresetId, { en: string; fr: string }> = {
  neon: { en: 'Neon Genesis', fr: 'Neon Genesis' },
  golden: { en: 'Golden Hour', fr: 'Heure Dorée' },
  arctic: { en: 'Arctic Aurora', fr: 'Aurore Arctique' },
  sakura: { en: 'Sakura Bloom', fr: 'Sakura' },
  slate: { en: 'Clean Slate', fr: 'Ardoise' },
  forest: { en: 'Forest Calm', fr: 'Forêt' },
  ocean: { en: 'Ocean Breeze', fr: 'Océan' },
  espresso: { en: 'Espresso', fr: 'Espresso' },
};

/** Per-pillar descriptive labels — each pillar has unique names for each preset */
export const PILLAR_SLOT_LABELS: Record<string, Record<PillarPresetId, { en: string; fr: string }>> = {
  p1: { // ADN Visuel — Textures & Effects
    neon:     { en: 'Glassmorphism',  fr: 'Glassmorphisme' },
    golden:   { en: 'Film Grain',     fr: 'Grain Film' },
    arctic:   { en: 'Frost Glass',    fr: 'Verre Givré' },
    sakura:   { en: 'Soft Dots',      fr: 'Points Doux' },
    slate:    { en: 'Line Grid',      fr: 'Grille Lignes' },
    forest:   { en: 'Organic Grain',  fr: 'Grain Organique' },
    ocean:    { en: 'Aqua Dots',      fr: 'Points Aqua' },
    espresso: { en: 'Vintage Grain',  fr: 'Grain Vintage' },
  },
  p2: { // Structure — Radius, Padding, Gaps
    neon:     { en: 'Rounded Tech',   fr: 'Arrondi Tech' },
    golden:   { en: 'Classic',        fr: 'Classique' },
    arctic:   { en: 'Clean Medium',   fr: 'Médium Net' },
    sakura:   { en: 'Extra Round',    fr: 'Extra Arrondi' },
    slate:    { en: 'Sharp Edge',     fr: 'Bords Vifs' },
    forest:   { en: 'Soft Natural',   fr: 'Naturel Doux' },
    ocean:    { en: 'Balanced',       fr: 'Équilibré' },
    espresso: { en: 'Retro Square',   fr: 'Rétro Carré' },
  },
  p3: { // Typography — Fonts & Weights
    neon:     { en: 'Tech Mono',      fr: 'Tech Mono' },
    golden:   { en: 'Serif Luxe',     fr: 'Serif Luxe' },
    arctic:   { en: 'Clean Sans',     fr: 'Sans Pur' },
    sakura:   { en: 'Elegant Serif',  fr: 'Serif Élégant' },
    slate:    { en: 'Bold Minimal',   fr: 'Minimal Gras' },
    forest:   { en: 'Warm Sans',      fr: 'Sans Chaleureux' },
    ocean:    { en: 'Mixed Sans',     fr: 'Sans Mixte' },
    espresso: { en: 'Vintage Serif',  fr: 'Serif Vintage' },
  },
  p4: { // Kinetics — Speed & Easing
    neon:     { en: 'Spring Pop',     fr: 'Rebond Vif' },
    golden:   { en: 'Slow Elegant',   fr: 'Lent Élégant' },
    arctic:   { en: 'Smooth Glide',   fr: 'Glissé Doux' },
    sakura:   { en: 'Gentle Float',   fr: 'Flottement' },
    slate:    { en: 'Instant Snap',   fr: 'Snap Instant' },
    forest:   { en: 'Organic Ease',   fr: 'Aisé Naturel' },
    ocean:    { en: 'Wave Flow',      fr: 'Flux Vague' },
    espresso: { en: 'Warm Fade',      fr: 'Fondu Chaud' },
  },
  p5: { // Photo Reveal — Frames & Filters
    neon:     { en: 'Neon Glow',      fr: 'Lueur Néon' },
    golden:   { en: 'Sepia Frame',    fr: 'Cadre Sépia' },
    arctic:   { en: 'Ice Shadow',     fr: 'Ombre Glacée' },
    sakura:   { en: 'Bloom Soft',     fr: 'Bloom Doux' },
    slate:    { en: 'Raw Border',     fr: 'Bordure Brute' },
    forest:   { en: 'Earth Frame',    fr: 'Cadre Terreux' },
    ocean:    { en: 'Deep Fade',      fr: 'Fondu Profond' },
    espresso: { en: 'Vintage Frame',  fr: 'Cadre Vintage' },
  },
};

export const PRESET_IDS: PillarPresetId[] = ['neon', 'golden', 'arctic', 'sakura', 'slate', 'forest', 'ocean', 'espresso'];

export interface PillarValues {
  [key: string]: string;
}

// ── PILIER 1: ADN Visuel (Textures & Effets) ──
export const P1_PRESETS: Record<PillarPresetId, PillarValues> = {
  neon: { '--texture-bg': 'none', '--texture-opacity': '0', '--effect-glass': 'blur(16px) saturate(1.5)' },
  golden: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.5'/%3E%3C/svg%3E\")", '--texture-opacity': '0.15', '--effect-glass': 'blur(8px) saturate(1.2)' },
  arctic: { '--texture-bg': 'none', '--texture-opacity': '0', '--effect-glass': 'blur(20px) saturate(1.1)' },
  sakura: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='%23d6338440'/%3E%3C/svg%3E\")", '--texture-opacity': '0.08', '--effect-glass': 'blur(12px) saturate(1.3)' },
  slate: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 20h40' stroke='%2337415120' fill='none' stroke-width='0.5'/%3E%3C/svg%3E\")", '--texture-opacity': '0.06', '--effect-glass': 'none' },
  forest: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.4'/%3E%3C/svg%3E\")", '--texture-opacity': '0.12', '--effect-glass': 'blur(6px)' },
  ocean: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='4' cy='4' r='1.5' fill='%231E40AF15'/%3E%3C/svg%3E\")", '--texture-opacity': '0.05', '--effect-glass': 'blur(10px) saturate(1.2)' },
  espresso: { '--texture-bg': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.6'/%3E%3C/svg%3E\")", '--texture-opacity': '0.20', '--effect-glass': 'blur(4px)' },
};

// ── PILIER 2: Structure & Toucher ──
export const P2_PRESETS: Record<PillarPresetId, PillarValues> = {
  neon: { '--struct-radius': '12px', '--struct-radius-lg': '20px', '--struct-padding': '20px', '--struct-gap': '16px', '--struct-border-width': '1px' },
  golden: { '--struct-radius': '8px', '--struct-radius-lg': '14px', '--struct-padding': '24px', '--struct-gap': '20px', '--struct-border-width': '1px' },
  arctic: { '--struct-radius': '10px', '--struct-radius-lg': '16px', '--struct-padding': '20px', '--struct-gap': '16px', '--struct-border-width': '0px' },
  sakura: { '--struct-radius': '18px', '--struct-radius-lg': '28px', '--struct-padding': '20px', '--struct-gap': '14px', '--struct-border-width': '0px' },
  slate: { '--struct-radius': '2px', '--struct-radius-lg': '4px', '--struct-padding': '16px', '--struct-gap': '12px', '--struct-border-width': '2px' },
  forest: { '--struct-radius': '12px', '--struct-radius-lg': '18px', '--struct-padding': '20px', '--struct-gap': '16px', '--struct-border-width': '1px' },
  ocean: { '--struct-radius': '10px', '--struct-radius-lg': '16px', '--struct-padding': '20px', '--struct-gap': '16px', '--struct-border-width': '1px' },
  espresso: { '--struct-radius': '4px', '--struct-radius-lg': '8px', '--struct-padding': '24px', '--struct-gap': '20px', '--struct-border-width': '2px' },
};

// ── PILIER 3: Voix & Typo ──
export const P3_PRESETS: Record<PillarPresetId, PillarValues> = {
  neon: { '--font-heading': "'Space Grotesk', sans-serif", '--font-body': "'Space Grotesk', sans-serif", '--font-weight-heading': '700', '--font-weight-body': '400', '--font-tracking': '-0.02em', '--font-line-height': '1.5' },
  golden: { '--font-heading': "'Playfair Display', serif", '--font-body': "'Poppins', sans-serif", '--font-weight-heading': '600', '--font-weight-body': '400', '--font-tracking': '0.01em', '--font-line-height': '1.6' },
  arctic: { '--font-heading': "'Inter', sans-serif", '--font-body': "'Inter', sans-serif", '--font-weight-heading': '600', '--font-weight-body': '400', '--font-tracking': '0', '--font-line-height': '1.5' },
  sakura: { '--font-heading': "'Playfair Display', serif", '--font-body': "'Poppins', sans-serif", '--font-weight-heading': '500', '--font-weight-body': '400', '--font-tracking': '0.02em', '--font-line-height': '1.7' },
  slate: { '--font-heading': "'Inter', sans-serif", '--font-body': "'Inter', sans-serif", '--font-weight-heading': '700', '--font-weight-body': '500', '--font-tracking': '0.04em', '--font-line-height': '1.4' },
  forest: { '--font-heading': "'Poppins', sans-serif", '--font-body': "'Poppins', sans-serif", '--font-weight-heading': '600', '--font-weight-body': '400', '--font-tracking': '0', '--font-line-height': '1.6' },
  ocean: { '--font-heading': "'Inter', sans-serif", '--font-body': "'Poppins', sans-serif", '--font-weight-heading': '600', '--font-weight-body': '400', '--font-tracking': '0', '--font-line-height': '1.5' },
  espresso: { '--font-heading': "'Playfair Display', serif", '--font-body': "'Poppins', sans-serif", '--font-weight-heading': '600', '--font-weight-body': '400', '--font-tracking': '0.01em', '--font-line-height': '1.6' },
};

// ── PILIER 4: Cinétique ──
export const P4_PRESETS: Record<PillarPresetId, PillarValues> = {
  neon: { '--motion-speed': '150ms', '--motion-speed-slow': '400ms', '--motion-ease': 'cubic-bezier(0.34, 1.56, 0.64, 1)', '--motion-enter': 'scale' },
  golden: { '--motion-speed': '450ms', '--motion-speed-slow': '800ms', '--motion-ease': 'ease-out', '--motion-enter': 'fade' },
  arctic: { '--motion-speed': '250ms', '--motion-speed-slow': '500ms', '--motion-ease': 'ease-in-out', '--motion-enter': 'slide' },
  sakura: { '--motion-speed': '400ms', '--motion-speed-slow': '700ms', '--motion-ease': 'cubic-bezier(0.25, 0.1, 0.25, 1)', '--motion-enter': 'fade' },
  slate: { '--motion-speed': '100ms', '--motion-speed-slow': '200ms', '--motion-ease': 'linear', '--motion-enter': 'none' },
  forest: { '--motion-speed': '350ms', '--motion-speed-slow': '600ms', '--motion-ease': 'ease-out', '--motion-enter': 'slide' },
  ocean: { '--motion-speed': '350ms', '--motion-speed-slow': '650ms', '--motion-ease': 'ease-in-out', '--motion-enter': 'fade' },
  espresso: { '--motion-speed': '400ms', '--motion-speed-slow': '700ms', '--motion-ease': 'ease-out', '--motion-enter': 'fade' },
};

// ── PILIER 5: Révélation Photo ──
export const P5_PRESETS: Record<PillarPresetId, PillarValues> = {
  neon: { '--photo-radius': '12px', '--photo-border': '2px solid hsl(var(--primary) / 0.6)', '--photo-shadow': '0 0 30px hsl(var(--primary) / 0.4)', '--photo-filter': 'none', '--photo-overlay': 'linear-gradient(transparent 70%, hsl(260 100% 10% / 0.3))' },
  golden: { '--photo-radius': '6px', '--photo-border': '3px solid hsl(38 80% 55% / 0.4)', '--photo-shadow': '0 8px 24px rgba(0,0,0,0.2)', '--photo-filter': 'sepia(0.1) saturate(1.1)', '--photo-overlay': 'none' },
  arctic: { '--photo-radius': '10px', '--photo-border': 'none', '--photo-shadow': '0 12px 32px rgba(14,165,233,0.15)', '--photo-filter': 'brightness(1.02)', '--photo-overlay': 'none' },
  sakura: { '--photo-radius': '16px', '--photo-border': 'none', '--photo-shadow': '0 10px 28px rgba(214,51,132,0.12)', '--photo-filter': 'saturate(1.05)', '--photo-overlay': 'linear-gradient(transparent 80%, hsl(330 80% 90% / 0.15))' },
  slate: { '--photo-radius': '0px', '--photo-border': '2px solid hsl(var(--border))', '--photo-shadow': 'none', '--photo-filter': 'grayscale(0.05)', '--photo-overlay': 'none' },
  forest: { '--photo-radius': '10px', '--photo-border': '1px solid hsl(var(--border) / 0.3)', '--photo-shadow': '0 6px 18px rgba(0,0,0,0.1)', '--photo-filter': 'saturate(1.08)', '--photo-overlay': 'none' },
  ocean: { '--photo-radius': '10px', '--photo-border': 'none', '--photo-shadow': '0 8px 24px rgba(30,64,175,0.15)', '--photo-filter': 'none', '--photo-overlay': 'linear-gradient(transparent 75%, hsl(210 80% 20% / 0.15))' },
  espresso: { '--photo-radius': '4px', '--photo-border': '3px solid hsl(25 60% 30% / 0.3)', '--photo-shadow': '0 6px 16px rgba(0,0,0,0.15)', '--photo-filter': 'sepia(0.15)', '--photo-overlay': 'none' },
};

/** Pillar info for UI */
export const PILLAR_INFO = [
  { key: 'p1', label: 'ADN Visuel', labelFr: 'ADN Visuel', icon: '🎨', description: 'Textures & Effets', presets: P1_PRESETS },
  { key: 'p2', label: 'Structure', labelFr: 'Structure & Toucher', icon: '🏗️', description: 'Radius, Padding, Gaps', presets: P2_PRESETS },
  { key: 'p3', label: 'Typography', labelFr: 'Voix & Typo', icon: '🔤', description: 'Fonts & Weights', presets: P3_PRESETS },
  { key: 'p4', label: 'Kinetics', labelFr: 'Cinétique', icon: '⚡', description: 'Speed & Easing', presets: P4_PRESETS },
  { key: 'p5', label: 'Photo Reveal', labelFr: 'Révélation Photo', icon: '📸', description: 'Frames & Filters', presets: P5_PRESETS },
] as const;

/** A custom theme definition = 1 preset per pillar + color base */
export interface CustomThemeDef {
  id: string;
  name: string;
  colorBase: PillarPresetId;
  p1: PillarPresetId;
  p2: PillarPresetId;
  p3: PillarPresetId;
  p4: PillarPresetId;
  p5: PillarPresetId;
  isEnabled: boolean;
  isPremium: boolean;
  isDefault: boolean;
}

/** Apply a custom theme's pillar overrides to the document */
export function applyCustomPillarOverrides(def: CustomThemeDef): void {
  const root = document.documentElement;
  const all = {
    ...P1_PRESETS[def.p1],
    ...P2_PRESETS[def.p2],
    ...P3_PRESETS[def.p3],
    ...P4_PRESETS[def.p4],
    ...P5_PRESETS[def.p5],
  };
  for (const [prop, value] of Object.entries(all)) {
    root.style.setProperty(prop, value);
  }
}

/** Clear all pillar overrides (when switching back to a standard theme) */
export function clearPillarOverrides(): void {
  const root = document.documentElement;
  const allProps = [
    ...Object.keys(P1_PRESETS.neon),
    ...Object.keys(P2_PRESETS.neon),
    ...Object.keys(P3_PRESETS.neon),
    ...Object.keys(P4_PRESETS.neon),
    ...Object.keys(P5_PRESETS.neon),
  ];
  for (const prop of allProps) {
    root.style.removeProperty(prop);
  }
}

/** 8 Signature Models — pre-assembled premium combinations */
export const SIGNATURE_MODELS: CustomThemeDef[] = [
  // 4 Modern
  { id: 'sig-cyber-luxe', name: 'Cyber Luxe', colorBase: 'neon', p1: 'neon', p2: 'neon', p3: 'neon', p4: 'neon', p5: 'neon', isEnabled: true, isPremium: true, isDefault: false },
  { id: 'sig-tokyo-drift', name: 'Tokyo Drift', colorBase: 'sakura', p1: 'sakura', p2: 'neon', p3: 'sakura', p4: 'neon', p5: 'sakura', isEnabled: true, isPremium: true, isDefault: false },
  { id: 'sig-frost-blade', name: 'Frost Blade', colorBase: 'arctic', p1: 'arctic', p2: 'slate', p3: 'arctic', p4: 'arctic', p5: 'arctic', isEnabled: true, isPremium: true, isDefault: false },
  { id: 'sig-sunset-editorial', name: 'Sunset Editorial', colorBase: 'golden', p1: 'golden', p2: 'golden', p3: 'golden', p4: 'golden', p5: 'golden', isEnabled: true, isPremium: true, isDefault: false },
  // 4 Simple
  { id: 'sig-mono-pro', name: 'Mono Pro', colorBase: 'slate', p1: 'slate', p2: 'slate', p3: 'slate', p4: 'slate', p5: 'slate', isEnabled: true, isPremium: false, isDefault: false },
  { id: 'sig-earth-tone', name: 'Earth Tone', colorBase: 'forest', p1: 'forest', p2: 'forest', p3: 'forest', p4: 'forest', p5: 'forest', isEnabled: true, isPremium: false, isDefault: false },
  { id: 'sig-deep-blue', name: 'Deep Blue', colorBase: 'ocean', p1: 'ocean', p2: 'ocean', p3: 'ocean', p4: 'ocean', p5: 'ocean', isEnabled: true, isPremium: false, isDefault: false },
  { id: 'sig-cafe-noir', name: 'Café Noir', colorBase: 'espresso', p1: 'espresso', p2: 'espresso', p3: 'espresso', p4: 'espresso', p5: 'espresso', isEnabled: true, isPremium: false, isDefault: false },
];
