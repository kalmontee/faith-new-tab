import { describe, it, expect, beforeEach } from 'vitest';
import { render, renderHook } from '@testing-library/react';

import { DashboardHeader } from './DashboardHeader';
import { resetEntranceForTests, useEntranceAnimation } from './entrance';

describe('useEntranceAnimation', () => {
  beforeEach(() => {
    resetEntranceForTests();
  });

  it('should animate on the first mount', () => {
    const { result } = renderHook(() => useEntranceAnimation());
    expect(result.current).toBe(true);
  });

  it('should not animate when remounted after the intro has played', () => {
    renderHook(() => useEntranceAnimation()).unmount();
    const { result } = renderHook(() => useEntranceAnimation());
    expect(result.current).toBe(false);
  });

  it('should give siblings in the same commit the same answer', () => {
    const seen: boolean[] = [];
    function Sibling() {
      seen.push(useEntranceAnimation());
      return null;
    }
    render(
      <>
        <Sibling />
        <Sibling />
      </>
    );
    expect(seen).toEqual([true, true]);
  });
});

describe('DashboardHeader entrance', () => {
  beforeEach(() => {
    resetEntranceForTests();
  });

  it('should start hidden on the first mount', () => {
    const { container } = render(<DashboardHeader onSettingsClick={() => {}} />);
    expect(container.querySelector('header')?.style.opacity).toBe('0');
  });

  it('should render fully visible when remounted after the intro played', () => {
    render(<DashboardHeader onSettingsClick={() => {}} />).unmount();
    const { container } = render(<DashboardHeader onSettingsClick={() => {}} />);
    expect(container.querySelector('header')?.style.opacity).not.toBe('0');
  });
});
