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
 * Status per category (2026-03-05):
 * - selfie: studio 1/3, magic 1/3 — need regen with subCat "Full Body" for magic
 * - couple: studio 1/3, magic 2/3 — need regen
 * - products: studio 3/3 ✓, magic 3/3 ✓
 * - nature: studio 1/3 (after-2,3 watermarked), magic 3/3 ✓
 * - pets: studio 0/3 (too subtle, fallback to magic), magic 3/3 ✓
 *
 * Run `npx tsx scripts/retry_failed.ts` when credits available to fill gaps.
 */
export const LANDING_EXAMPLES: Record<HeroCategory, Record<HeroMode, LandingExample[]>> = {
  selfie: {
    studio: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-1.png", scoreBefore: 5.5, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-1.png", scoreBefore: 5.5, scoreAfter: 9.3 },
    ],
  },
  couple: {
    studio: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 9.0 },
    ],
    magic: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-1.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
  },
  products: {
    studio: [
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-1.png", scoreBefore: 4.5, scoreAfter: 8.5 },
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-2.png", scoreBefore: 4.5, scoreAfter: 8.8 },
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-3.png", scoreBefore: 4.5, scoreAfter: 8.7 },
    ],
    magic: [
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/magic/after-1.png", scoreBefore: 4.5, scoreAfter: 8.6 },
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/magic/after-2.png", scoreBefore: 4.5, scoreAfter: 9.3 },
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/magic/after-3.png", scoreBefore: 4.5, scoreAfter: 8.8 },
    ],
  },
  nature: {
    studio: [
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/studio/after-1.png", scoreBefore: 4.0, scoreAfter: 8.5 },
    ],
    magic: [
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/magic/after-1.png", scoreBefore: 4.0, scoreAfter: 9.3 },
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/magic/after-int-1.png", scoreBefore: 4.0, scoreAfter: 9.5 },
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/magic/after-3.png", scoreBefore: 4.0, scoreAfter: 8.8 },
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
