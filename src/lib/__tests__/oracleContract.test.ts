/**
 * Phase 7 — PILIER 6 [INTEGRITY]
 * Tests for the Oracle JSON response contract.
 * Validates that Oracle responses match the expected schema (3 options A/B/C).
 */

interface OracleOverride {
  key: string;
  value: number;
  scope: { category: string | null; subcategory: string | null; derivative: string | null };
}

interface OracleOptionA {
  label: string;
  description: string;
  overrides: OracleOverride[];
  expectedImpact: string;
}

interface OracleOptionB {
  label: string;
  description: string;
  file: string;
  diffSuggestion: string;
  expectedImpact: string;
}

interface OracleOptionC {
  label: string;
  type: 'regression_test' | 'guardrail';
  description: string;
  expectedImpact: string;
}

interface OracleResponse {
  analysis: string;
  optionA: OracleOptionA;
  optionB: OracleOptionB;
  optionC: OracleOptionC;
}

function validateOracleResponse(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const obj = data as Record<string, unknown>;

  if (!obj || typeof obj !== 'object') {
    return { valid: false, errors: ['Response is not an object'] };
  }

  // analysis
  if (typeof obj.analysis !== 'string' || obj.analysis.length === 0) {
    errors.push('Missing or empty analysis');
  }

  // optionA
  const a = obj.optionA as Record<string, unknown> | undefined;
  if (!a || typeof a !== 'object') {
    errors.push('Missing optionA');
  } else {
    if (typeof a.label !== 'string') errors.push('optionA.label must be string');
    if (typeof a.description !== 'string') errors.push('optionA.description must be string');
    if (!Array.isArray(a.overrides)) errors.push('optionA.overrides must be array');
    else {
      for (let i = 0; i < a.overrides.length; i++) {
        const ov = a.overrides[i] as Record<string, unknown>;
        if (typeof ov.key !== 'string') errors.push(`optionA.overrides[${i}].key must be string`);
        if (typeof ov.value !== 'number') errors.push(`optionA.overrides[${i}].value must be number`);
        if (!ov.scope || typeof ov.scope !== 'object') errors.push(`optionA.overrides[${i}].scope must be object`);
      }
    }
    if (typeof a.expectedImpact !== 'string') errors.push('optionA.expectedImpact must be string');
  }

  // optionB
  const b = obj.optionB as Record<string, unknown> | undefined;
  if (!b || typeof b !== 'object') {
    errors.push('Missing optionB');
  } else {
    if (typeof b.label !== 'string') errors.push('optionB.label must be string');
    if (typeof b.description !== 'string') errors.push('optionB.description must be string');
    if (typeof b.file !== 'string') errors.push('optionB.file must be string');
    if (typeof b.diffSuggestion !== 'string') errors.push('optionB.diffSuggestion must be string');
    if (typeof b.expectedImpact !== 'string') errors.push('optionB.expectedImpact must be string');
  }

  // optionC
  const c = obj.optionC as Record<string, unknown> | undefined;
  if (!c || typeof c !== 'object') {
    errors.push('Missing optionC');
  } else {
    if (typeof c.label !== 'string') errors.push('optionC.label must be string');
    if (c.type !== 'regression_test' && c.type !== 'guardrail') {
      errors.push('optionC.type must be regression_test or guardrail');
    }
    if (typeof c.description !== 'string') errors.push('optionC.description must be string');
    if (typeof c.expectedImpact !== 'string') errors.push('optionC.expectedImpact must be string');
  }

  return { valid: errors.length === 0, errors };
}

describe('Oracle contract — valid response', () => {
  const validResponse: OracleResponse = {
    analysis: 'Blur is too aggressive on portrait headshots, causing loss of facial detail.',
    optionA: {
      label: 'Hotfix DB',
      description: 'Reduce BLUR_BOOST_AMOUNT for portrait category',
      overrides: [
        { key: 'BLUR_BOOST_AMOUNT', value: 0.08, scope: { category: 'portrait', subcategory: null, derivative: null } },
      ],
      expectedImpact: 'Facial detail preserved, slight reduction in smoothing effect',
    },
    optionB: {
      label: 'Commit GitHub',
      description: 'Add blur cap per subcategory in enhance-image',
      file: 'supabase/functions/enhance-image/index.ts',
      diffSuggestion: 'Add subcategory-aware blur cap: if headshot, cap at 0.50 instead of 0.70',
      expectedImpact: 'Targeted fix for headshots without affecting other categories',
    },
    optionC: {
      label: 'Test / Garde-fou',
      type: 'regression_test',
      description: 'Add test verifying BLUR_BOOST_AMOUNT never exceeds 0.50 for headshot subcategory',
      expectedImpact: 'Prevents future regression on blur intensity for portraits',
    },
  };

  it('validates a complete valid response', () => {
    const { valid, errors } = validateOracleResponse(validResponse);
    expect(valid).toBe(true);
    expect(errors).toEqual([]);
  });

  it('validates optionA has overrides with required fields', () => {
    const { valid } = validateOracleResponse(validResponse);
    expect(valid).toBe(true);
    expect(validResponse.optionA.overrides[0].key).toBe('BLUR_BOOST_AMOUNT');
    expect(typeof validResponse.optionA.overrides[0].value).toBe('number');
    expect(validResponse.optionA.overrides[0].scope).toBeDefined();
  });

  it('validates optionB has file path and diff suggestion', () => {
    expect(validResponse.optionB.file).toContain('.ts');
    expect(validResponse.optionB.diffSuggestion.length).toBeGreaterThan(0);
  });

  it('validates optionC type is regression_test or guardrail', () => {
    expect(['regression_test', 'guardrail']).toContain(validResponse.optionC.type);
  });
});

describe('Oracle contract — invalid responses', () => {
  it('rejects null', () => {
    const { valid, errors } = validateOracleResponse(null);
    expect(valid).toBe(false);
    expect(errors).toContain('Response is not an object');
  });

  it('rejects empty object', () => {
    const { valid, errors } = validateOracleResponse({});
    expect(valid).toBe(false);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects missing optionA', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionB: { label: 'x', description: 'x', file: 'x', diffSuggestion: 'x', expectedImpact: 'x' },
      optionC: { label: 'x', type: 'guardrail', description: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors).toContain('Missing optionA');
  });

  it('rejects missing optionB', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionA: { label: 'x', description: 'x', overrides: [], expectedImpact: 'x' },
      optionC: { label: 'x', type: 'guardrail', description: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors).toContain('Missing optionB');
  });

  it('rejects missing optionC', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionA: { label: 'x', description: 'x', overrides: [], expectedImpact: 'x' },
      optionB: { label: 'x', description: 'x', file: 'x', diffSuggestion: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors).toContain('Missing optionC');
  });

  it('rejects invalid optionA override (missing key)', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionA: { label: 'x', description: 'x', overrides: [{ value: 0.5, scope: {} }], expectedImpact: 'x' },
      optionB: { label: 'x', description: 'x', file: 'x', diffSuggestion: 'x', expectedImpact: 'x' },
      optionC: { label: 'x', type: 'guardrail', description: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors.some(e => e.includes('overrides[0].key'))).toBe(true);
  });

  it('rejects invalid optionC type', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionA: { label: 'x', description: 'x', overrides: [], expectedImpact: 'x' },
      optionB: { label: 'x', description: 'x', file: 'x', diffSuggestion: 'x', expectedImpact: 'x' },
      optionC: { label: 'x', type: 'invalid_type', description: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors.some(e => e.includes('optionC.type'))).toBe(true);
  });

  it('rejects optionA.overrides that is not an array', () => {
    const { valid, errors } = validateOracleResponse({
      analysis: 'test',
      optionA: { label: 'x', description: 'x', overrides: 'not_array', expectedImpact: 'x' },
      optionB: { label: 'x', description: 'x', file: 'x', diffSuggestion: 'x', expectedImpact: 'x' },
      optionC: { label: 'x', type: 'guardrail', description: 'x', expectedImpact: 'x' },
    });
    expect(valid).toBe(false);
    expect(errors.some(e => e.includes('overrides must be array'))).toBe(true);
  });
});

describe('Oracle contract — JSON parsing robustness', () => {
  it('handles markdown fence stripping', () => {
    const raw = '```json\n{"analysis":"test","optionA":{}}\n```';
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    expect(parsed.analysis).toBe('test');
  });

  it('handles clean JSON without fences', () => {
    const raw = '{"analysis":"test"}';
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    expect(parsed.analysis).toBe('test');
  });

  it('handles JSON with trailing newlines', () => {
    const raw = '{"analysis":"test"}\n\n';
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    expect(parsed.analysis).toBe('test');
  });
});
