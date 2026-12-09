import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/react';

import { DashboardBackground } from './DashboardBackground';
import { useSettingsStore } from '@/shared/store/settings-store';
import { getBackgroundStyle } from '@/shared/utils/background';

function background(container: HTMLElement): HTMLElement {
  return container.querySelector('[data-app-background]') as HTMLElement;
}

function normalized(value: string): string {
  const el = document.createElement('div');
  el.style.background = value;
  return el.style.background;
}

describe('DashboardBackground', () => {
  const initialState = useSettingsStore.getState();

  beforeEach(() => {
    useSettingsStore.setState(initialState, true);
  });

  afterEach(() => {
    useSettingsStore.setState(initialState, true);
    vi.restoreAllMocks();
  });

  it('should stay transparent until settings have hydrated', () => {
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(false);
    const { container } = render(<DashboardBackground>content</DashboardBackground>);
    expect(background(container).style.background).toBe('');
  });

  it('should paint the saved background once settings have hydrated', () => {
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(true);
    useSettingsStore.setState({ backgroundId: 'ocean' });
    const { container } = render(<DashboardBackground>content</DashboardBackground>);
    expect(background(container).style.background).toContain(normalized(getBackgroundStyle('ocean', '')));
  });

  it('should paint the dimming overlay in the background itself', () => {
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(true);
    useSettingsStore.setState({ backgroundId: 'ocean' });
    const { container } = render(<DashboardBackground>content</DashboardBackground>);
    expect(background(container).style.background).toContain('rgba(0, 0, 0, 0.32)');
  });
});
