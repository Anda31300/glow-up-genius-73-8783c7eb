import portraitBefore from "@/assets/example-portrait-before-new.jpg";
import portraitAfter from "@/assets/example-portrait-after-new.jpg";
import productBefore from "@/assets/example-product-before-new.jpg";
import productAfter from "@/assets/example-product-after-new.jpg";
import landscapeBefore from "@/assets/example-landscape-before-new.jpg";
import landscapeAfter from "@/assets/example-landscape-after-new.jpg";

export interface LandingExample {
  before: string;
  after: string;
  scoreBefore: number;
  scoreAfter: number;
}

export const LANDING_EXAMPLES: {
  studio: LandingExample[];
  magic: LandingExample[];
} = {
  studio: [
    { before: portraitBefore, after: portraitAfter, scoreBefore: 5.5, scoreAfter: 9.5 },
    { before: productBefore, after: productAfter, scoreBefore: 4.5, scoreAfter: 9.0 },
  ],
  magic: [
    { before: landscapeBefore, after: landscapeAfter, scoreBefore: 5.0, scoreAfter: 9.5 },
    { before: portraitBefore, after: portraitAfter, scoreBefore: 5.5, scoreAfter: 9.5 },
  ],
};
