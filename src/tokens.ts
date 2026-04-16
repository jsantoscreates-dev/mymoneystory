/**
 * Design tokens derived from the Figma frame (node 72:24, "App-Gastos").
 * These mirror the @theme values and :root variables in index.css.
 *
 * Spacing & layout: strict scale + semantic roles (see index.css :root).
 * Before new UI: classify surface (container | overlay | control | list item | nav)
 * and use the matching semantic token — do not reuse one padding for every component.
 */

export const colors = {
  /** App background #F5F5F5 */
  surface: '#f5f5f5',
  /** Card / modal / elevated surface #FFFFFF */
  card: '#ffffff',
  /** Primary text #1A1A1A */
  primary: '#1a1a1a',
  secondary: '#737373',
  tabActive: '#ebebeb',
  badgeDangerBg: '#f1baba',
  badgeDangerText: '#982020',
  catFitness: '#ff7a00',
  catFood: '#19c85b',
  catLeisure: '#d97af5',
  catTransport: '#4a86f0',
  barTrack: '#f5f5f5',
  dotFilled: '#1a1a1a',
  dotEmpty: '#dcdcdc',
  dotHighlight: '#737373',
} as const;

/** Base spacing scale (px). Prefer semantic aliases in CSS for padding roles. */
export const spacing = {
  micro: 4,
  tight: 8,
  small: 12,
  standard: 16,
  large: 24,
  section: 32,
  sectionLg: 48,
  sectionXl: 80,
} as const;

/** Common inline-style compositions aligned with --pad-button-* / modal rhythm */
export const layout = {
  /** Gap between modal header and main stack (section-level, not 24px) */
  modalHeaderBodyGap: spacing.section,
  /** Vertical stack inside modal form / footer wrapper */
  modalStackGap: spacing.large,
  /** Primary & secondary CTA padding (matches --pad-button-*) */
  buttonPaddingX: spacing.section,
  buttonPaddingY: spacing.standard,
} as const;

export const categoryColors: Record<string, string> = {
  Fitness: colors.catFitness,
  Food: colors.catFood,
  Leisure: colors.catLeisure,
  Transportation: colors.catTransport,
};

/**
 * Interaction state colors — tweak these to adjust hover/active/disabled
 * across all interactive elements without touching component code.
 *
 * Mapped to CSS custom properties in index.css via --state-* tokens.
 */
export const states = {
  btnPrimaryHover: '#2e2e2e',
  btnPrimaryActive: '#111111',
  btnDisabledBg: '#a3a3a3',
  btnDisabledText: '#d4d4d4',
  tabInactiveHoverBg: '#e0e0e0',
  tabInactiveHoverText: '#444444',
  focusRing: '#4a86f0',
  categoryTrackHover: '#ededed',
  pressedOpacity: 0.96,
} as const;

export const input = {
  bg: '#ffffff',
  border: '#ebebeb',
  borderHover: '#bdbdbd',
  borderFocus: '#1a1a1a',
  text: '#1a1a1a',
  placeholder: 'rgba(26, 26, 26, 0.5)',
  caret: '#1a1a1a',
  errorBorder: '#d32f2f',
  disabledBg: '#f5f5f5',
  disabledBorder: '#e0e0e0',
  disabledOpacity: 0.5,
} as const;

/**
 * Mandatory design-system chrome for ALL portaled floating overlays
 * (month dropdown, category menu, calendar, any future menu — not cards/modals).
 * Must match `.floating-overlay-panel` in `index.css` exactly.
 */
export const FLOATING_OVERLAY_STYLE = {
  background: '#ffffff',
  border: '1px solid #ebebeb',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
} as const;

/** Apply together with layout classes: `dd-panel`, `catdd-panel`, or `dp-panel`. */
export const FLOATING_OVERLAY_PANEL_CLASS = 'floating-overlay-panel' as const;
