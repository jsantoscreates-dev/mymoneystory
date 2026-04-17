export type CubicBezier = [number, number, number, number];

/**
 * Shared motion language across the app.
 * Keep everything calm, premium, and consistent.
 */
export const MOTION_EASE_OUT_PREMIUM: CubicBezier = [0.16, 1, 0.3, 1];
export const MOTION_EASE_SOFT: CubicBezier = [0.22, 1, 0.36, 1];
export const MOTION_EASE_GENTLE: CubicBezier = [0.39, 0.575, 0.565, 1];

/**
 * Rolling number easing: fast launch, smooth deceleration.
 * cubic-bezier(0.12, 0.78, 0.22, 1)
 * Starts quickly, then eases elegantly into final value.
 */
export const MOTION_EASE_ROLLING: CubicBezier = [0.12, 0.78, 0.22, 1];

/**
 * Bar fill easing: soft and coordinated.
 * cubic-bezier(0.25, 0.46, 0.45, 0.94) — easeOutQuad
 * Smooth and coherent with the rolling number.
 */
export const MOTION_EASE_BAR: CubicBezier = [0.25, 0.46, 0.45, 0.94];

export const motionDurations = {
  /** Page/tab fade-through transitions */
  page: 0.28,
  /** Hover/focus/press micro interactions */
  micro: 0.18,
  /** Section/row reveals */
  reveal: 0.55,
} as const;

export const overviewMotion = {
  /**
   * Hero rolling number — leads the sequence.
   * Duration: 1.32s (1320ms)
   * Fast launch, smooth deceleration.
   */
  heroNumberDuration: 1.32,

  /**
   * Category bars start at 680ms — while hero is ~52% complete.
   * Earlier overlap creates a more fluid, coordinated feel.
   */
  categoriesStartDelay: 0.68,

  /**
   * Subtle stagger between category rows.
   * Each row starts 85ms after the previous.
   */
  categoryRowStagger: 0.085,

  /**
   * Category bar fill duration.
   * Duration: 980ms — slightly shorter for snappier feel.
   */
  categoryBarDuration: 0.98,

  /**
   * Category amount rolling digits.
   * Starts 120ms after its bar begins.
   */
  categoryAmountDuration: 0.98,
  categoryAmountDelay: 0.12,
} as const;

