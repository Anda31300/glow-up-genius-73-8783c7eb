export interface LandingExample {
  before: string;
  after: string;
  scoreBefore: number;
  scoreAfter: number;
}

export type HeroCategory = "selfie" | "couple" | "fashion" | "pets";
export type HeroMode = "studio" | "magic";

export const HERO_CATEGORIES: HeroCategory[] = ["selfie", "couple", "fashion", "pets"];

/**
 * LANDING_EXAMPLES — Dynamic data structure for hero showcase.
 * Organized by category → mode → best 3 pairs.
 *
 * Images live in public/assets/examples/{category}/{mode}/
 * After generation + review, replace placeholder paths with real ones.
 * Scores will be updated after scoring each generated image.
 */
export const LANDING_EXAMPLES: Record<HeroCategory, Record<HeroMode, LandingExample[]>> = {
  selfie: {
    studio: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-1.png", scoreBefore: 5.5, scoreAfter: 9.2 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-2.png", scoreBefore: 5.5, scoreAfter: 9.0 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/studio/after-3.png", scoreBefore: 5.5, scoreAfter: 9.4 },
    ],
    magic: [
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-1.png", scoreBefore: 5.5, scoreAfter: 9.5 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-2.png", scoreBefore: 5.5, scoreAfter: 9.3 },
      { before: "/assets/examples/selfie/before.jpg", after: "/assets/examples/selfie/magic/after-3.png", scoreBefore: 5.5, scoreAfter: 9.1 },
    ],
  },
  couple: {
    studio: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 8.8 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-2.png", scoreBefore: 5.0, scoreAfter: 9.0 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/studio/after-3.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-1.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.2 },
      { before: "/assets/examples/couple/before.jpg", after: "/assets/examples/couple/magic/after-3.png", scoreBefore: 5.0, scoreAfter: 9.0 },
    ],
  },
  fashion: {
    studio: [
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/studio/after-1.png", scoreBefore: 4.5, scoreAfter: 8.9 },
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/studio/after-2.png", scoreBefore: 4.5, scoreAfter: 9.1 },
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/studio/after-3.png", scoreBefore: 4.5, scoreAfter: 9.3 },
    ],
    magic: [
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/magic/after-1.png", scoreBefore: 4.5, scoreAfter: 9.5 },
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/magic/after-2.png", scoreBefore: 4.5, scoreAfter: 9.3 },
      { before: "/assets/examples/fashion/before.jpg", after: "/assets/examples/fashion/magic/after-3.png", scoreBefore: 4.5, scoreAfter: 9.1 },
    ],
  },
  pets: {
    studio: [
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-1.png", scoreBefore: 5.0, scoreAfter: 9.0 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-2.png", scoreBefore: 5.0, scoreAfter: 8.8 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/studio/after-3.png", scoreBefore: 5.0, scoreAfter: 9.2 },
    ],
    magic: [
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-1.png", scoreBefore: 5.0, scoreAfter: 9.4 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-2.png", scoreBefore: 5.0, scoreAfter: 9.2 },
      { before: "/assets/examples/pets/before.jpg", after: "/assets/examples/pets/magic/after-3.png", scoreBefore: 5.0, scoreAfter: 9.0 },
    ],
  },
};
