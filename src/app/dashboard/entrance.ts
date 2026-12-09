import { useEffect, useState } from 'react';

const EASE = [0.25, 0.1, 0.25, 1] as [number, number, number, number];

export const ENTRANCE = {
  stagger: 0.04,
  footerDelay: 0.3,
};

export const headerTransition = { duration: 0.25, ease: EASE };
export const footerTransition = { delay: ENTRANCE.footerDelay, duration: 0.25, ease: EASE };

export const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * ENTRANCE.stagger, duration: 0.28, ease: EASE },
  }),
};

let hasPlayed = false;

export function resetEntranceForTests(): void {
  hasPlayed = false;
}

// The intro should play once per page load, not every time the Dashboard remounts
// (e.g. returning from Settings, where it would fight the view-transition cross-fade).
// The flag flips in an effect so every sibling in the first commit reads the same value.
export function useEntranceAnimation(): boolean {
  const [shouldAnimate] = useState(() => !hasPlayed);

  useEffect(() => {
    hasPlayed = true;
  }, []);

  return shouldAnimate;
}
