import { renderHook, act } from '@testing-library/react';
import { useEnhancementUI } from '../useEnhancementUI';

describe('useEnhancementUI', () => {
  it('all dialogs are closed by default', () => {
    const { result } = renderHook(() => useEnhancementUI());
    expect(result.current.showModeDialog).toBe(false);
    expect(result.current.showSuccessDialog).toBe(false);
    expect(result.current.showRegressionDialog).toBe(false);
  });

  it('activeTab defaults to "overview"', () => {
    const { result } = renderHook(() => useEnhancementUI());
    expect(result.current.activeTab).toBe('overview');
  });

  it('successDialogData defaults to null', () => {
    const { result } = renderHook(() => useEnhancementUI());
    expect(result.current.successDialogData).toBeNull();
  });

  it('generationMessage defaults to empty string', () => {
    const { result } = renderHook(() => useEnhancementUI());
    expect(result.current.generationMessage).toBe('');
  });

  it('autoModeInfo defaults to null, autoModeSelected to false', () => {
    const { result } = renderHook(() => useEnhancementUI());
    expect(result.current.autoModeInfo).toBeNull();
    expect(result.current.autoModeSelected).toBe(false);
  });

  it('setters update state', () => {
    const { result } = renderHook(() => useEnhancementUI());

    act(() => result.current.setShowModeDialog(true));
    expect(result.current.showModeDialog).toBe(true);

    act(() => result.current.setActiveTab('variants'));
    expect(result.current.activeTab).toBe('variants');

    act(() => result.current.setGenerationMessage('Processing...'));
    expect(result.current.generationMessage).toBe('Processing...');
  });
});
