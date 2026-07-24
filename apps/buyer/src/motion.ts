import { AccessibilityInfo } from 'react-native';
import { useEffect, useState } from 'react';

/**
 * Motion tokens shared by the buyer app.
 *
 * Motion must communicate hierarchy or confirm an action. Keep routine feedback
 * short, reserve longer sequences for meaningful state changes, and never make
 * a user wait for decorative movement before they can continue.
 */
export const motion = {
  duration: {
    instant: 0,
    press: 120,
    fast: 180,
    standard: 240,
    emphasized: 360,
    loadingPulse: 600,
    ambientCycle: 1500,
    carouselInterval: 4800,
    carouselLoopReset: 700,
    carouselResumeDelay: 8000,
  },
  spring: {
    press: { damping: 18, stiffness: 420, mass: 0.7 },
    settle: { damping: 16, stiffness: 180, mass: 0.9 },
    expressive: { damping: 10, stiffness: 140, mass: 0.9 },
  },
  scale: {
    buttonPressed: 0.97,
    cardPressed: 0.98,
  },
} as const;

/** Mirrors the operating-system reduced-motion preference for RN Animated,
 * autoplay and other behavior that Reanimated cannot skip on its own. */
export function useReducedMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReducedMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}
