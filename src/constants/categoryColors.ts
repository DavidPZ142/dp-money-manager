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

// Brighter, high-contrast counterparts for dark mode surfaces.
export const CATEGORY_COLORS_DARK: string[] = [
  '#2dd4bf',
  '#60a5fa',
  '#fbbf24',
  '#f87171',
  '#a78bfa',
  '#4ade80',
  '#f472b6',
  '#22d3ee',
  '#facc15',
  '#818cf8',
  '#fb923c',
  '#a3e635',
  '#c084fc',
  '#5eead4',
  '#fb7185',
  '#38bdf8',
  '#f59e0b',
  '#93c5fd',
  '#34d399',
  '#fda4af',
  '#e879f9',
  '#7dd3fc',
  '#fde047',
  '#c4b5fd',
  '#6ee7b7',
  '#fdba74',
  '#60a5fa',
  '#f0abfc',
  '#bef264',
  '#fda4af'
]

/**
 * Returns the color assigned to a category position.
 *
 * The first 30 positions use the curated palette (light or dark variant). Extra
 * categories (more than 30 with spending in a month) get a deterministic HSL
 * color generated with the golden angle, so colors do not repeat immediately.
 */
export function getCategoryColor(index: number, isDark = false) {
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0
  const palette = isDark ? CATEGORY_COLORS_DARK : CATEGORY_COLORS

  if (safeIndex < palette.length) {
    return palette[safeIndex]
  }

  const hue = Math.round((safeIndex * 137.508) % 360)
  const lightness = isDark
    ? 64 + ((safeIndex * 5) % 10)
    : 38 + ((safeIndex * 7) % 12)

  return `hsl(${hue}, ${isDark ? 72 : 62}%, ${lightness}%)`
}
