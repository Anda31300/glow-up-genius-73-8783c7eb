import { renderHook, act } from '@testing-library/react';
import { useEnhancementIteration } from '../useEnhancementIteration';

describe('useEnhancementIteration', () => {
  it('initializes with correct defaults', () => {
    const { result } = renderHook(() => useEnhancementIteration(7.0));
    expect(result.current.iterationCount).toBe(0);
    expect(result.current.baselineScore).toBe(7.0);
    expect(result.current.enhancementDone).toBe(false);
    expect(result.current.isBreakthroughMode).toBe(false);
    expect(result.current.plateauCount).toBe(0);
  });

  it('iterationScores starts with originalScore', () => {
    const { result } = renderHook(() => useEnhancementIteration(6.5));
    expect(result.current.iterationScores).toEqual([6.5]);
  });

  // detectPlateau
  describe('detectPlateau', () => {
    it('returns false when < 4 scores', () => {
      const { result } = renderHook(() => useEnhancementIteration(7.0));
      expect(result.current.detectPlateau([7.0, 7.1, 7.2])).toBe(false);
    });

    it('returns true when last 3 scores are stagnant (diff < 0.15)', () => {
      const { result } = renderHook(() => useEnhancementIteration(7.0));
      expect(result.current.detectPlateau([6.0, 7.0, 7.05, 7.1])).toBe(true);
    });

    it('returns false when scores are divergent', () => {
      const { result } = renderHook(() => useEnhancementIteration(7.0));
      expect(result.current.detectPlateau([6.0, 7.0, 7.5, 8.0])).toBe(false);
    });

    it('returns true when last 3 are identical', () => {
      const { result } = renderHook(() => useEnhancementIteration(7.0));
      expect(result.current.detectPlateau([5.0, 7.0, 7.0, 7.0])).toBe(true);
    });
  });

  // getMaxIterations
  describe('getMaxIterations', () => {
    it('always returns 1 (Single Shot)', () => {
      const { result } = renderHook(() => useEnhancementIteration(7.0));
      expect(result.current.getMaxIterations('any')).toBe(1);
      expect(result.current.getMaxIterations('subtle')).toBe(1);
      expect(result.current.getMaxIterations('intense')).toBe(1);
    });
  });

  it('setters work correctly', () => {
    const { result } = renderHook(() => useEnhancementIteration(7.0));
    act(() => result.current.setIterationCount(3));
    expect(result.current.iterationCount).toBe(3);

    act(() => result.current.setEnhancementDone(true));
    expect(result.current.enhancementDone).toBe(true);
  });
});
