import { describe, it, expect } from 'vitest';

import { getPageBackground } from './background';

describe('getPageBackground', () => {
  it('should fix both the overlay and the background so they match the early paint', () => {
    const value = getPageBackground('ocean', '');
    expect(value.match(/ fixed/g)).toHaveLength(2);
  });

  it('should layer the chosen solid color under the overlay', () => {
    expect(getPageBackground('solid', '#223344')).toMatch(/, #223344 fixed$/);
  });

  it.each(['', 'red', '#12', 'not-a-color', '#ggg'])(
    'should fall back to the default solid color for invalid value %j',
    (invalid) => {
      const value = getPageBackground('solid', invalid);
      expect(value).toMatch(/, #1a1a2e fixed$/);
      expect(value.startsWith('linear-gradient')).toBe(true);
    },
  );
});
