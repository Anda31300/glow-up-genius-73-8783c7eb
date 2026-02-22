/**
 * Phase 7 — PILIER 6 [INTEGRITY]
 * Tests for cascade override reader logic:
 * - Global → Category → Subcategory → Derivative
 * - More specific scope wins
 * - Inactive overrides are ignored
 * - Sandbox overrides merge on top
 */

// Replicate the pure logic from supabase/functions/_shared/overrideReader.ts
// so we can test it in vitest without Deno runtime

interface OverrideRow {
  override_key: string;
  override_value: unknown;
  scope_category: string | null;
  scope_subcategory: string | null;
  scope_derivative: string | null;
}

function getSpecificity(row: OverrideRow): number {
  let score = 0;
  if (row.scope_category) score += 1;
  if (row.scope_subcategory) score += 2;
  if (row.scope_derivative) score += 4;
  return score;
}

function applyCascade(rows: OverrideRow[]): Map<string, unknown> {
  const overrides = new Map<string, unknown>();
  const scored = rows.map(row => ({ ...row, specificity: getSpecificity(row) }));
  scored.sort((a, b) => a.specificity - b.specificity);
  for (const row of scored) {
    overrides.set(row.override_key, row.override_value);
  }
  return overrides;
}

function mergeOverrides(
  dbOverrides: Map<string, unknown>,
  sandboxOverrides: Record<string, unknown>
): Map<string, unknown> {
  const merged = new Map(dbOverrides);
  for (const [key, value] of Object.entries(sandboxOverrides)) {
    merged.set(key, value);
  }
  return merged;
}

describe('overrideReader — cascade merge', () => {
  it('returns empty map when no overrides', () => {
    const result = applyCascade([]);
    expect(result.size).toBe(0);
  });

  it('applies global override (all scopes null)', () => {
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.15, scope_category: null, scope_subcategory: null, scope_derivative: null },
    ]);
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.15);
  });

  it('category override beats global', () => {
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.15, scope_category: null, scope_subcategory: null, scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.20, scope_category: 'portrait', scope_subcategory: null, scope_derivative: null },
    ]);
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.20);
  });

  it('subcategory override beats category', () => {
    const result = applyCascade([
      { override_key: 'GROUP_MIN_STRENGTH', override_value: 0.70, scope_category: 'portrait', scope_subcategory: null, scope_derivative: null },
      { override_key: 'GROUP_MIN_STRENGTH', override_value: 0.80, scope_category: 'portrait', scope_subcategory: 'headshot', scope_derivative: null },
    ]);
    expect(result.get('GROUP_MIN_STRENGTH')).toBe(0.80);
  });

  it('derivative override beats subcategory', () => {
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.20, scope_category: 'portrait', scope_subcategory: 'headshot', scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.30, scope_category: 'portrait', scope_subcategory: 'headshot', scope_derivative: 'creative' },
    ]);
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.30);
  });

  it('full cascade: global < category < subcategory < derivative', () => {
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.10, scope_category: null, scope_subcategory: null, scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.15, scope_category: 'portrait', scope_subcategory: null, scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.20, scope_category: 'portrait', scope_subcategory: 'headshot', scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.25, scope_category: 'portrait', scope_subcategory: 'headshot', scope_derivative: 'creative' },
    ]);
    // Most specific (derivative) should win
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.25);
  });

  it('handles multiple keys independently', () => {
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.15, scope_category: null, scope_subcategory: null, scope_derivative: null },
      { override_key: 'GROUP_MIN_STRENGTH', override_value: 0.75, scope_category: 'portrait', scope_subcategory: null, scope_derivative: null },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.22, scope_category: 'portrait', scope_subcategory: null, scope_derivative: null },
    ]);
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.22);
    expect(result.get('GROUP_MIN_STRENGTH')).toBe(0.75);
  });

  it('insertion order does not matter (sorted by specificity)', () => {
    // Insert in reverse order — derivative first, global last
    const result = applyCascade([
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.30, scope_category: 'p', scope_subcategory: 'h', scope_derivative: 'c' },
      { override_key: 'BLUR_BOOST_AMOUNT', override_value: 0.10, scope_category: null, scope_subcategory: null, scope_derivative: null },
    ]);
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.30);
  });
});

describe('overrideReader — specificity scoring', () => {
  it('global = 0', () => {
    expect(getSpecificity({ override_key: 'k', override_value: 1, scope_category: null, scope_subcategory: null, scope_derivative: null })).toBe(0);
  });

  it('category = 1', () => {
    expect(getSpecificity({ override_key: 'k', override_value: 1, scope_category: 'x', scope_subcategory: null, scope_derivative: null })).toBe(1);
  });

  it('category + subcategory = 3', () => {
    expect(getSpecificity({ override_key: 'k', override_value: 1, scope_category: 'x', scope_subcategory: 'y', scope_derivative: null })).toBe(3);
  });

  it('category + subcategory + derivative = 7', () => {
    expect(getSpecificity({ override_key: 'k', override_value: 1, scope_category: 'x', scope_subcategory: 'y', scope_derivative: 'z' })).toBe(7);
  });
});

describe('overrideReader — sandbox merge', () => {
  it('sandbox overrides merge on top of DB overrides', () => {
    const dbOverrides = new Map<string, unknown>([
      ['BLUR_BOOST_AMOUNT', 0.15],
      ['GROUP_MIN_STRENGTH', 0.70],
    ]);
    const sandboxOverrides = { BLUR_BOOST_AMOUNT: 0.25, OUTPAINTING_MIN_STRENGTH: 0.90 };
    const result = mergeOverrides(dbOverrides, sandboxOverrides);

    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.25); // overwritten by sandbox
    expect(result.get('GROUP_MIN_STRENGTH')).toBe(0.70); // kept from DB
    expect(result.get('OUTPAINTING_MIN_STRENGTH')).toBe(0.90); // added by sandbox
  });

  it('empty sandbox does not modify DB overrides', () => {
    const dbOverrides = new Map<string, unknown>([['BLUR_BOOST_AMOUNT', 0.15]]);
    const result = mergeOverrides(dbOverrides, {});
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.15);
    expect(result.size).toBe(1);
  });

  it('sandbox on empty DB creates new overrides', () => {
    const result = mergeOverrides(new Map(), { BLUR_BOOST_AMOUNT: 0.30 });
    expect(result.get('BLUR_BOOST_AMOUNT')).toBe(0.30);
    expect(result.size).toBe(1);
  });
});

describe('overrideReader — fallback pattern', () => {
  it('fallback to hardcoded default when override is absent', () => {
    const overrides = new Map<string, unknown>();
    const BLUR_BOOST = (overrides.get('BLUR_BOOST_AMOUNT') as number) ?? 0.12;
    expect(BLUR_BOOST).toBe(0.12);
  });

  it('override replaces hardcoded default', () => {
    const overrides = new Map<string, unknown>([['BLUR_BOOST_AMOUNT', 0.18]]);
    const BLUR_BOOST = (overrides.get('BLUR_BOOST_AMOUNT') as number) ?? 0.12;
    expect(BLUR_BOOST).toBe(0.18);
  });

  it('all 5 overridable constants fallback correctly', () => {
    const overrides = new Map<string, unknown>();
    expect((overrides.get('BLUR_BOOST_AMOUNT') as number) ?? 0.12).toBe(0.12);
    expect((overrides.get('BLUR_BOOST_MAX_CAP') as number) ?? 0.70).toBe(0.70);
    expect((overrides.get('GROUP_MIN_STRENGTH') as number) ?? 0.65).toBe(0.65);
    expect((overrides.get('OUTPAINTING_MIN_STRENGTH') as number) ?? 0.80).toBe(0.80);
    expect((overrides.get('MASTER_CANVAS_MAX_STRENGTH') as number) ?? 0.42).toBe(0.42);
  });
});
