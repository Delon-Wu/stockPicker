/**
 * Format PE value for display.
 * - null/undefined → "--"
 * - negative → "亏损"
 * - >= 1000 → ">1000"
 */
export function formatPE(value: number | null | undefined): string {
  if (value == null) return '--'
  if (value < 0) return '亏损'
  if (value >= 1000) return '>1000'
  return value.toFixed(1)
}

/**
 * Format price for display.
 */
export function formatPrice(value: number | null | undefined): string {
  if (value == null) return '--'
  return value.toFixed(2)
}

/**
 * Format percent change with sign.
 */
export function formatChange(value: number | null | undefined): string {
  if (value == null) return '--'
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

/**
 * Format percentile value.
 */
export function formatPercentile(value: number | null | undefined): string {
  if (value == null) return '--'
  return `${value}%`
}
