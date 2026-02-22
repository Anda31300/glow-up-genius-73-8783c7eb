import { sanitizeAiText, formatSummary } from '../utils';

describe('sanitizeAiText', () => {
  it('returns empty string for null/undefined', () => {
    expect(sanitizeAiText(null as unknown as string)).toBe('');
    expect(sanitizeAiText(undefined as unknown as string)).toBe('');
    expect(sanitizeAiText('')).toBe('');
  });

  it('removes markdown code fences', () => {
    expect(sanitizeAiText('```json\n{"key": "value"}\n```')).toBe('{"key": "value"}');
  });

  it('removes soft hyphens', () => {
    expect(sanitizeAiText('beau\u00ADtiful')).toBe('beautiful');
  });

  it('removes zero-width characters', () => {
    expect(sanitizeAiText('hello\u200Bworld')).toBe('helloworld');
    expect(sanitizeAiText('hello\u200Cworld')).toBe('helloworld');
    expect(sanitizeAiText('hello\u200Dworld')).toBe('helloworld');
    expect(sanitizeAiText('hello\uFEFFworld')).toBe('helloworld');
  });

  it('preserves normal text', () => {
    expect(sanitizeAiText('Hello world')).toBe('Hello world');
  });

  it('handles text with accented characters', () => {
    expect(sanitizeAiText('Amélioration esthétique')).toBe('Amélioration esthétique');
  });
});

describe('formatSummary', () => {
  it('returns empty for null/undefined', () => {
    const result = formatSummary(null as unknown as string);
    expect(result.points).toEqual([]);
    expect(result.explanation).toBe('');
  });

  it('parses numbered list', () => {
    const input = '1. First point\n2. Second point\n3. Third point';
    const result = formatSummary(input);
    expect(result.points.length).toBeGreaterThanOrEqual(1);
  });

  it('returns empty points for bullet list (only numbered lists supported)', () => {
    const input = '- First point\n- Second point\n- Third point';
    const result = formatSummary(input);
    // formatSummary only parses numbered lists (1. 2. 3.), not bullet lists
    expect(result.points).toEqual([]);
  });

  it('returns empty points and explanation for single paragraph', () => {
    const input = 'This is a simple explanation without any list format.';
    const result = formatSummary(input);
    // Single paragraph without numbered list returns empty points
    expect(result.points).toEqual([]);
    expect(result.explanation).toBe('');
  });
});
