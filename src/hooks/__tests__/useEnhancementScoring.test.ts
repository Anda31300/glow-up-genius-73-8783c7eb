import { renderHook, act } from '@testing-library/react';
import { useEnhancementScoring } from '../useEnhancementScoring';

describe('useEnhancementScoring', () => {
  const defaultParams = {
    originalScore: 7.5,
    originalTheme: 6.0,
    originalTechnical: 8.0,
    originalAesthetic: 7.0,
    originalPreservation: 9.0,
  };

  it('initializes with provided scores', () => {
    const { result } = renderHook(() => useEnhancementScoring(defaultParams));
    expect(result.current.currentScore).toBe(7.5);
    expect(result.current.currentTheme).toBe(6.0);
    expect(result.current.currentTechnical).toBe(8.0);
    expect(result.current.currentAesthetic).toBe(7.0);
    expect(result.current.currentPreservation).toBe(9.0);
  });

  it('scoreHistory starts with 1 entry at iteration 0', () => {
    const { result } = renderHook(() => useEnhancementScoring(defaultParams));
    expect(result.current.scoreHistory).toHaveLength(1);
    expect(result.current.scoreHistory[0].iteration).toBe(0);
    expect(result.current.scoreHistory[0].final).toBe(7.5);
    expect(result.current.scoreHistory[0].theme).toBe(6.0);
  });

  it('variantScores starts as empty Map', () => {
    const { result } = renderHook(() => useEnhancementScoring(defaultParams));
    expect(result.current.variantScores).toBeInstanceOf(Map);
    expect(result.current.variantScores.size).toBe(0);
  });

  it('setters update state correctly', () => {
    const { result } = renderHook(() => useEnhancementScoring(defaultParams));
    act(() => result.current.setCurrentScore(9.0));
    expect(result.current.currentScore).toBe(9.0);

    act(() => result.current.setCurrentTheme(8.5));
    expect(result.current.currentTheme).toBe(8.5);
  });

  it('previous scores initialize as null', () => {
    const { result } = renderHook(() => useEnhancementScoring(defaultParams));
    expect(result.current.previousTheme).toBeNull();
    expect(result.current.previousTechnical).toBeNull();
    expect(result.current.previousAesthetic).toBeNull();
    expect(result.current.previousPreservation).toBeNull();
  });

  it('fallback: missing sub-scores use originalScore', () => {
    const { result } = renderHook(() =>
      useEnhancementScoring({ originalScore: 6.5 })
    );
    expect(result.current.scoreHistory[0].theme).toBe(6.5);
    expect(result.current.scoreHistory[0].technical).toBe(6.5);
    expect(result.current.scoreHistory[0].aesthetic).toBe(6.5);
    expect(result.current.scoreHistory[0].preservation).toBe(6.5);
  });
});
