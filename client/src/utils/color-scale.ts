import { PERCENTILE_LOW_THRESHOLD, PERCENTILE_HIGH_THRESHOLD } from '@compute-pe/shared'

/**
 * Get color class for a percentile value.
 * Green = undervalued, Gray = fair, Red = overvalued
 */
export function getPercentileColor(percentile: number | null | undefined): string {
  if (percentile == null) return 'text-gray-500'
  if (percentile < PERCENTILE_LOW_THRESHOLD) return 'text-green-400'
  if (percentile > PERCENTILE_HIGH_THRESHOLD) return 'text-red-400'
  return 'text-gray-300'
}

export function getPercentileBadgeClass(percentile: number | null | undefined): string {
  if (percentile == null) return 'badge-gray'
  if (percentile < PERCENTILE_LOW_THRESHOLD) return 'badge-green'
  if (percentile > PERCENTILE_HIGH_THRESHOLD) return 'badge-red'
  return 'badge-gray'
}

export function getPercentileHex(percentile: number | null | undefined): string {
  if (percentile == null) return '#6b7280'
  if (percentile < PERCENTILE_LOW_THRESHOLD) return '#22c55e'
  if (percentile > PERCENTILE_HIGH_THRESHOLD) return '#ef4444'
  return '#94a3b8'
}

/**
 * Get color for price change.
 */
export function getChangeColor(value: number | null | undefined): string {
  if (value == null) return 'text-gray-400'
  if (value > 0) return 'text-red-400'
  if (value < 0) return 'text-green-400'
  return 'text-gray-400'
}
