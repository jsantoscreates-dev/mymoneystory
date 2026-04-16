export type CubicBezier = [number, number, number, number];

/**
 * Shared motion language across the app.
 * Keep everything calm, premium, and consistent.
 */
export const MOTION_EASE_OUT_PREMIUM: CubicBezier = [0.16, 1, 0.3, 1];
export const MOTION_EASE_SOFT: CubicBezier = [0.22, 1, 0.36, 1];
export const MOTION_EASE_GENTLE: CubicBezier = [0.39, 0.575, 0.565, 1];

export const motionDurations = {
  /** Page/tab fade-through transitions */
  page: 0.28,
  /** Hover/focus/press micro interactions */
  micro: 0.18,
  /** Section/row reveals */
  reveal: 0.55,
} as const;

export const overviewMotion = {
  /** Hero rolling number (primary) */
  heroNumberDuration: 1.5,

  /**
   * Category section overlaps the hero roll.
   * Target: ~25–35% into the 1.25s hero timeline (≈0.35s).
   */
  categoriesStartDelay: 0.42,
  /** Subtle premium stagger between rows */
  categoryRowStagger: 0.096,

  /** Category bar fill (secondary) */
  categoryBarDuration: 1.2,

  /** Category amount rolling digits (secondary, related to hero) */
  categoryAmountDuration: 1.26,
} as const;

