import { describe, it, expect, afterEach, vi } from 'vitest';
import { render } from '@testing-library/react';

import { DashboardBackground } from './DashboardBackground';
import { useSettingsStore } from '@/shared/store/settings-store';

function background(container: HTMLElement): HTMLElement {
  return container.querySelector('[data-app-background]') as HTMLElement;
}

describe('DashboardBackground', () => {
  afterEach(() => {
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
    expect(background(container).style.background).toContain('rgb(11, 29, 38)');
  });

  it('should paint the dimming overlay in the background itself', () => {
    vi.spyOn(useSettingsStore.persist, 'hasHydrated').mockReturnValue(true);
    useSettingsStore.setState({ backgroundId: 'ocean' });
    const { container } = render(<DashboardBackground>content</DashboardBackground>);
    expect(background(container).style.background).toContain('rgba(0, 0, 0, 0.32)');
  });
});
