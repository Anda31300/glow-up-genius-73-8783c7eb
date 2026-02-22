import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useImageAnalysis } from '../useImageAnalysis';

// Mock supabase client
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: vi.fn() },
    storage: { from: vi.fn() },
    from: vi.fn(),
  },
}));

// Mock sonner
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}));

// Mock pendingQueue
vi.mock('@/lib/pendingQueue', () => ({
  addPendingHistory: vi.fn(() => ({ id: 'pending-123' })),
}));

describe('useImageAnalysis', () => {
  const mockDeps = {
    user: { id: 'user-123' },
    imageData: 'data:image/jpeg;base64,/9j/test',
    renderMode: 'faithful' as const,
    targetAspectRatio: '1:1',
    removalPoints: [],
    language: 'fr',
    backendUp: true,
    credits: 10,
    creditsLoading: false,
    isAdmin: false,
    compressImage: vi.fn(),
    navigate: vi.fn(),
    t: vi.fn((key: string) => key),
    setStep: vi.fn(),
    setOriginalImageUrl: vi.fn(),
    setEnhancementMode: vi.fn(),
    setImageData: vi.fn(),
  };

  it('initializes with result = null', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.result).toBeNull();
  });

  it('initializes with analyzing = false', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.analyzing).toBe(false);
  });

  it('analysisProgress has correct defaults', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.analysisProgress).toEqual({
      elapsedSeconds: 0,
      attempt: 0,
      maxAttempts: 2,
      status: 'analyzing',
    });
  });

  it('adviceCombinations starts empty', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.adviceCombinations).toEqual([]);
  });

  it('suggestedMode starts null', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.suggestedMode).toBeNull();
  });

  it('loadingStrategies starts false', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(result.current.loadingStrategies).toBe(false);
  });

  it('exposes analyzeImage and resetAnalysis functions', () => {
    const { result } = renderHook(() => useImageAnalysis(mockDeps));
    expect(typeof result.current.analyzeImage).toBe('function');
    expect(typeof result.current.resetAnalysis).toBe('function');
  });
});
