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
 * Organized by category → mode → best pairs (identity-verified).
 *
 * Images live in public/assets/examples/{category}/{mode}/
 */
export const LANDING_EXAMPLES: Record<HeroCategory, Record<HeroMode, LandingExample[]>> = {
  selfie: {
    studio: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-1.png", scoreBefore: 5.5, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-1.png", scoreBefore: 5.5, scoreAfter: 9.5 },
    ],
  },
  couple: {
    studio: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 8.8 },
    ],
    magic: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-1.png", scoreBefore: 5.0, scoreAfter: 9.4 },
    ],
  },
  products: {
    studio: [
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-1.jpg", scoreBefore: 4.5, scoreAfter: 9.0 },
    ],
    magic: [
      { before: "/assets/examples/products/before.jpg", after: "/assets/examples/products/studio/after-1.jpg", scoreBefore: 4.5, scoreAfter: 9.0 },
    ],
  },
  landscape: {
    studio: [
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/studio/after-1.jpg", scoreBefore: 4.0, scoreAfter: 9.3 },
    ],
    magic: [
      { before: "/assets/examples/nature/before.jpg", after: "/assets/examples/nature/studio/after-1.jpg", scoreBefore: 4.0, scoreAfter: 9.3 },
    ],
  },
  pets: {
    studio: [
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 9.0 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-2.png", scoreBefore: 5.0, scoreAfter: 8.8 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-3.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.3 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-3.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-4.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
  },
};
