import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useStatePersistence } from '../useStatePersistence';

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('useStatePersistence', () => {
  const mockSetters = {
    setIterationCount: vi.fn(),
    setEnhancedImages: vi.fn(),
    setVariantScores: vi.fn(),
    setSelectedImage: vi.fn(),
    setCurrentScore: vi.fn(),
    setActiveTab: vi.fn(),
  };

  const baseParams = {
    historyId: 'test-history-123',
    iterationCount: 0,
    enhancedImages: [],
    variantScores: new Map(),
    selectedImage: null,
    currentScore: 7.0,
    activeTab: 'overview',
    ...mockSetters,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('does NOT save when iterationCount = 0', () => {
    vi.useFakeTimers();
    renderHook(() => useStatePersistence(baseParams));

    vi.advanceTimersByTime(2000);
    expect(localStorage.setItem).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('saves after debounce when iterationCount > 0', async () => {
    vi.useFakeTimers();

    renderHook(() =>
      useStatePersistence({ ...baseParams, iterationCount: 2 })
    );

    vi.advanceTimersByTime(1100); // > 1s debounce
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'enhancement_state_test-history-123',
      expect.any(String)
    );

    vi.useRealTimers();
  });

  it('restores from localStorage on mount if < 30min', () => {
    const savedState = {
      historyId: 'test-history-123',
      iterationCount: 3,
      enhancedImages: [{ url: 'test.jpg' }],
      variantScores: [[0, { score: 8 }]],
      selectedImage: 'test.jpg',
      currentScore: 8.5,
      activeTab: 'variants',
      timestamp: Date.now() - 5 * 60 * 1000, // 5 min ago
    };

    localStorage.setItem(
      'enhancement_state_test-history-123',
      JSON.stringify(savedState)
    );

    // Clear the mock calls from setItem above
    vi.mocked(localStorage.setItem).mockClear();

    renderHook(() => useStatePersistence(baseParams));

    expect(mockSetters.setIterationCount).toHaveBeenCalledWith(3);
    expect(mockSetters.setEnhancedImages).toHaveBeenCalledWith([{ url: 'test.jpg' }]);
    expect(mockSetters.setCurrentScore).toHaveBeenCalledWith(8.5);
    expect(mockSetters.setActiveTab).toHaveBeenCalledWith('variants');
  });

  it('does NOT restore if expired (> 30min)', () => {
    const savedState = {
      historyId: 'test-history-123',
      iterationCount: 3,
      enhancedImages: [],
      variantScores: [],
      selectedImage: null,
      currentScore: 8.0,
      activeTab: 'overview',
      timestamp: Date.now() - 31 * 60 * 1000, // 31 min ago
    };

    localStorage.setItem(
      'enhancement_state_test-history-123',
      JSON.stringify(savedState)
    );

    renderHook(() => useStatePersistence(baseParams));

    expect(mockSetters.setIterationCount).not.toHaveBeenCalled();
  });
});
