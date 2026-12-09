import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useSettingsStore } from '@/shared/store/settings-store';
import { useSettingsHydrated } from './use-settings-hydrated';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useSettingsHydrated', () => {
  it('should return the current hydration status', async () => {
    await useSettingsStore.persist.rehydrate();

    const { result } = renderHook(() => useSettingsHydrated());

    expect(result.current).toBe(true);
  });

  it('should return false while the store has not hydrated', () => {
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(false);

    const { result } = renderHook(() => useSettingsHydrated());

    expect(result.current).toBe(false);
  });

  it('should update when hydration finishes', async () => {
    let hydrated = false;
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockImplementation(() => hydrated);
    const { result } = renderHook(() => useSettingsHydrated());
    expect(result.current).toBe(false);

    hydrated = true;
    await act(() => useSettingsStore.persist.rehydrate());

    expect(result.current).toBe(true);
  });

  it('should unsubscribe from hydration events on unmount', () => {
    const unsubscribe = vi.fn();
    vi.spyOn(useSettingsStore.persist, 'onFinishHydration').mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => useSettingsHydrated());
    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});

describe('useSettingsHydrated on hydration failure', () => {
  it('should report hydrated with default state when storage cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(false);
    const { result } = renderHook(() => useSettingsHydrated());
    expect(result.current).toBe(false);

    const storage = useSettingsStore.persist.getOptions().storage!;
    vi.spyOn(storage, 'getItem').mockImplementation(() => {
      throw new Error('corrupt');
    });
    await act(() => useSettingsStore.persist.rehydrate());

    expect(result.current).toBe(true);
    expect(useSettingsStore.getState().backgroundId).toBe('sunrise');
  });
});
