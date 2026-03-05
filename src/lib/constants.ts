export interface LandingExample {
  before: string;
  after: string;
  scoreBefore: number;
  scoreAfter: number;
}

export type HeroCategory = "selfie" | "couple" | "products" | "nature" | "pets";
export type HeroMode = "studio" | "magic";

export const HERO_CATEGORIES: HeroCategory[] = ["selfie", "couple", "products", "nature", "pets"];

/**
 * LANDING_EXAMPLES — Dynamic data structure for hero showcase.
 * Organized by category → mode → best 3 pairs (identity-verified).
 *
 * Images live in public/assets/examples/{category}/{mode}/
 *
 * Status per category:
 * - selfie: studio 1/3 (need 2 more, watermarks), magic 3/3 ✓
 * - couple: studio 3/3 ✓, magic 3/3 ✓
 * - products: studio 1/3 (need 2 more), magic 2/3 (need 1 more)
 * - nature: studio 0/3 (artifacts), magic 0/3 (503) — using old creative as placeholder
 * - pets: studio 0/3 (subtle) — fallback to magic, magic 3/3 ✓ (old images)
 *
 * Run `npx tsx scripts/retry_failed.ts` when Supabase function is back to fill gaps.
 */
export const LANDING_EXAMPLES: Record<HeroCategory, Record<HeroMode, LandingExample[]>> = {
  selfie: {
    studio: [
      // 1/3 — after-2,3 had watermarks, pending retry
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-1.png", scoreBefore: 5.5, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-1.png", scoreBefore: 5.5, scoreAfter: 9.5 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-2.png", scoreBefore: 5.5, scoreAfter: 9.3 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-3.png", scoreBefore: 5.5, scoreAfter: 9.0 },
    ],
  },
  couple: {
    studio: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 9.0 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-2.png", scoreBefore: 5.0, scoreAfter: 8.8 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-3.png", scoreBefore: 5.0, scoreAfter: 8.5 },
    ],
    magic: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-1.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.2 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-3.png", scoreBefore: 5.0, scoreAfter: 9.0 },
    ],
  },
  products: {
    studio: [
      // 1/3 — pipeline returned 0 variants on 4/5 calls, pending retry
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-1.png", scoreBefore: 4.5, scoreAfter: 8.5 },
    ],
    magic: [
      // 2/3 — after-1 was too faithful, using after-2 (autumn) + after-3 (wood table)
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/magic/after-2.png", scoreBefore: 4.5, scoreAfter: 9.3 },
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/magic/after-3.png", scoreBefore: 4.5, scoreAfter: 8.8 },
    ],
  },
  nature: {
    studio: [],
    magic: [
      // Placeholder: old creative result (sunset). All new gens failed (artifacts/503).
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/studio/after-1.jpg", scoreBefore: 4.0, scoreAfter: 9.3 },
    ],
  },
  pets: {
    studio: [],
    magic: [
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.3 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-3.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-4.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
  },
};
