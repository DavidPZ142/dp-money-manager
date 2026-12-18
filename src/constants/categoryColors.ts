// Categorical palette used by the spending breakdown. The order is stable so
// each expense category keeps the same color across months and accounts.
export const CATEGORY_COLORS: string[] = [
  '#0f766e',
  '#2563eb',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#16a34a',
  '#db2777',
  '#0891b2',
  '#ca8a04',
  '#4f46e5',
  '#ea580c',
  '#65a30d',
  '#9333ea',
  '#0d9488',
  '#e11d48',
  '#0284c7',
  '#b45309',
  '#4338ca',
  '#15803d',
  '#be123c',
  '#a21caf',
  '#0369a1',
  '#a16207',
  '#6d28d9',
  '#047857',
  '#c2410c',
  '#1d4ed8',
  '#86198f',
  '#3f6212',
  '#9f1239'
]

/**
 * Returns the color assigned to a category position.
 *
 * The first 30 positions use the curated palette. Extra categories (more than
 * 30 with spending in a month) get a deterministic HSL color generated with the
 * golden angle, so colors do not repeat immediately.
 */
export function getCategoryColor(index: number) {
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0

  if (safeIndex < CATEGORY_COLORS.length) {
    return CATEGORY_COLORS[safeIndex]
  }

  const hue = Math.round((safeIndex * 137.508) % 360)
  const lightness = 38 + ((safeIndex * 7) % 12)

  return `hsl(${hue}, 62%, ${lightness}%)`
}
