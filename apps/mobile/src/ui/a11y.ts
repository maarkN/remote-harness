/**
 * Spread on an element that only decorates (a bullet, a dot, a glyph next to words that already say
 * it) so screen readers skip it — also inside a grouped element, whose label React Native builds
 * from its children minus the hidden ones (#647).
 */
export const decorative = {
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const
