/**
 * V40.0 — Onboarding checklist logic tests
 * Tests the conditional step logic without DB (pure logic simulation).
 */
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

// ─── Types (mirrors the DB JSONB structure) ───────────────────────────────────

interface OnboardingSteps {
  first_enhancement: boolean;
  pro_retouch_tried: boolean;
  saved_after_pro_retouch: boolean;
  magic_transform_tried: boolean;
  saved_after_magic_transform: boolean;
}

interface OnboardingData {
  v: number;
  steps: OnboardingSteps;
  credits_awarded: boolean;
  completed_at: string | null;
}

const DEFAULT: OnboardingData = {
  v: 1,
  steps: {
    first_enhancement: false,
    pro_retouch_tried: false,
    saved_after_pro_retouch: false,
    magic_transform_tried: false,
    saved_after_magic_transform: false,
  },
  credits_awarded: false,
  completed_at: null,
};

// ─── Simulated RPC logic (mirrors SQL) ───────────────────────────────────────

function completeStep(data: OnboardingData, stepId: keyof OnboardingSteps): OnboardingData {
  if (data.steps[stepId]) return data; // idempotent
  return { ...data, steps: { ...data.steps, [stepId]: true } };
}

function allStepsDone(steps: OnboardingSteps): boolean {
  return (
    steps.first_enhancement &&
    steps.pro_retouch_tried &&
    steps.saved_after_pro_retouch &&
    steps.magic_transform_tried &&
    steps.saved_after_magic_transform
  );
}

function awardCredits(
  data: OnboardingData,
  subscriptionStatus: string | null = null,
): { data: OnboardingData; awarded: boolean; reason?: string } {
  const PAID_STATUSES = new Set(["essential", "elite", "basic", "standard", "pro", "ultra"]);
  if (!subscriptionStatus || !PAID_STATUSES.has(subscriptionStatus)) {
    return { data, awarded: false, reason: "freemium_not_eligible" };
  }
  if (data.credits_awarded) return { data, awarded: false, reason: "already_awarded" };
  if (!allStepsDone(data.steps)) return { data, awarded: false, reason: "steps_incomplete" };
  return {
    data: { ...data, credits_awarded: true, completed_at: new Date().toISOString() },
    awarded: true,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

Deno.test("step 1: first_enhancement completes on any enhancement", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  assertEquals(d.steps.first_enhancement, true);
});

Deno.test("pro_retouch_tried: only when renderMode=faithful", () => {
  let d = { ...DEFAULT };
  const renderMode = "faithful";
  if (renderMode === "faithful") d = completeStep(d, "pro_retouch_tried");
  assertEquals(d.steps.pro_retouch_tried, true);
  assertEquals(d.steps.magic_transform_tried, false);
});

Deno.test("magic_transform_tried: only when renderMode=creative", () => {
  let d = { ...DEFAULT };
  const renderMode = "creative";
  if (renderMode === "creative") d = completeStep(d, "magic_transform_tried");
  assertEquals(d.steps.magic_transform_tried, true);
  assertEquals(d.steps.pro_retouch_tried, false);
});

Deno.test("step 3: saved_after_pro_retouch only if pro_retouch_tried", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  // Try to save WITHOUT pro_retouch_tried → should NOT set step 3
  const canSaveStep3 = d.steps.pro_retouch_tried;
  assertEquals(canSaveStep3, false);

  // Now do pro_retouch first
  d = completeStep(d, "pro_retouch_tried");
  // Now save → step 3 valid
  if (d.steps.pro_retouch_tried) d = completeStep(d, "saved_after_pro_retouch");
  assertEquals(d.steps.saved_after_pro_retouch, true);
});

Deno.test("step 5: saved_after_magic_transform only if magic_transform_tried", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  // Try step 5 WITHOUT magic_transform_tried → should NOT set
  const canSaveStep5 = d.steps.magic_transform_tried;
  assertEquals(canSaveStep5, false);

  d = completeStep(d, "magic_transform_tried");
  if (d.steps.magic_transform_tried) d = completeStep(d, "saved_after_magic_transform");
  assertEquals(d.steps.saved_after_magic_transform, true);
});

Deno.test("user cannot skip Magic Transform and complete 5/5", () => {
  let d = { ...DEFAULT };
  // Pro Retouch path only
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  if (d.steps.pro_retouch_tried) d = completeStep(d, "saved_after_pro_retouch");
  // Try to set step 5 without magic_transform_tried
  if (d.steps.magic_transform_tried) d = completeStep(d, "saved_after_magic_transform");
  assertEquals(allStepsDone(d.steps), false);
  assertEquals(d.steps.saved_after_magic_transform, false);
});

Deno.test("award: 20 credits only when all 5 steps done", () => {
  let d = { ...DEFAULT };
  const { awarded: early } = awardCredits(d, "pro");
  assertEquals(early, false);

  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { data: final, awarded } = awardCredits(d, "pro");
  assertEquals(awarded, true);
  assertEquals(final.credits_awarded, true);
});

Deno.test("award: idempotent — second call returns awarded=false", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { data: after1, awarded: first } = awardCredits(d, "pro");
  const { awarded: second } = awardCredits(after1, "pro");
  assertEquals(first, true);
  assertEquals(second, false);
});

Deno.test("completeStep: idempotent — calling same step twice changes nothing", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  const after1 = { ...d };
  d = completeStep(d, "first_enhancement"); // second call
  assertEquals(JSON.stringify(d), JSON.stringify(after1));
});

Deno.test("happy path: Pro Retouch → save → Magic Transform → save", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  if (d.steps.pro_retouch_tried) d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  if (d.steps.magic_transform_tried) d = completeStep(d, "saved_after_magic_transform");

  assertEquals(allStepsDone(d.steps), true);
  const { awarded } = awardCredits(d, "pro");
  assertEquals(awarded, true);
});

Deno.test("award: freemium user rejected with freemium_not_eligible", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { awarded, reason } = awardCredits(d, "freemium");
  assertEquals(awarded, false);
  assertEquals(reason, "freemium_not_eligible");
});

Deno.test("award: inactive user rejected with freemium_not_eligible", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { awarded, reason } = awardCredits(d, "inactive");
  assertEquals(awarded, false);
  assertEquals(reason, "freemium_not_eligible");
});

Deno.test("award: paid user (pro) with all steps done receives +20", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { data: final, awarded } = awardCredits(d, "pro");
  assertEquals(awarded, true);
  assertEquals(final.credits_awarded, true);
});

Deno.test("award: production paid user (elite) with all steps done receives +20", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { data: final, awarded } = awardCredits(d, "elite");
  assertEquals(awarded, true);
  assertEquals(final.credits_awarded, true);
});

Deno.test("award: production paid user (essential) with all steps done receives +20", () => {
  let d = { ...DEFAULT };
  d = completeStep(d, "first_enhancement");
  d = completeStep(d, "pro_retouch_tried");
  d = completeStep(d, "saved_after_pro_retouch");
  d = completeStep(d, "magic_transform_tried");
  d = completeStep(d, "saved_after_magic_transform");

  const { data: final, awarded } = awardCredits(d, "essential");
  assertEquals(awarded, true);
  assertEquals(final.credits_awarded, true);
});
