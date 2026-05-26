import type { PeDataRow } from '../db/repository/pe_data.repo.js'
import type { PercentileData, PEStats, PercentileDistributionBucket } from '@compute-pe/shared'

/**
 * Calculate the percentile rank of the current PE value within historical PE data.
 * Percentile = (number of data points with PE < currentPE) / total data points * 100
 */
export function calculatePercentile(
  currentPE: number,
  peHistory: PeDataRow[],
): PercentileData {
  const peValues = peHistory
    .map((p) => p.pe_ttm)
    .filter((v): v is number => v !== null && v > 0)
    .sort((a, b) => a - b)

  if (peValues.length === 0 || currentPE <= 0) {
    return { p1yr: null, p3yr: null, p5yr: null }
  }

  const now = new Date()

  function percentileForYears(years: number): number | null {
    const cutoff = new Date(now)
    cutoff.setFullYear(cutoff.getFullYear() - years)
    const cutoffStr = cutoff.toISOString().slice(0, 10)

    const subset = peHistory
      .filter((p) => p.trade_date >= cutoffStr)
      .map((p) => p.pe_ttm)
      .filter((v): v is number => v !== null && v > 0)
      .sort((a, b) => a - b)

    if (subset.length === 0) return null

    const countBelow = subset.filter((v) => v < currentPE).length
    return Math.round((countBelow / subset.length) * 1000) / 10
  }

  return {
    p1yr: percentileForYears(1),
    p3yr: percentileForYears(3),
    p5yr: percentileForYears(5),
  }
}

/**
 * Calculate statistical summary of PE data.
 */
export function calculatePEStats(peHistory: PeDataRow[]): PEStats {
  const peValues = peHistory
    .map((p) => p.pe_ttm)
    .filter((v): v is number => v !== null && v > 0)

  if (peValues.length === 0) {
    return { min: null, max: null, avg: null, median: null, stdDev: null }
  }

  const sorted = [...peValues].sort((a, b) => a - b)
  const n = sorted.length
  const sum = sorted.reduce((a, b) => a + b, 0)
  const mean = sum / n
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)]

  const variance = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n

  return {
    min: sorted[0],
    max: sorted[n - 1],
    avg: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    stdDev: Math.round(Math.sqrt(variance) * 100) / 100,
  }
}

/**
 * Build distribution buckets for histogram display.
 * Uses Freedman-Diaconis or simple sqrt rule for bin count.
 */
export function buildDistributionBuckets(
  peHistory: PeDataRow[],
  currentPE: number | null,
): { buckets: PercentileDistributionBucket[]; binWidth: number; totalTradingDays: number } {
  const peValues = peHistory
    .map((p) => p.pe_ttm)
    .filter((v): v is number => v !== null && v > 0)

  if (peValues.length === 0) {
    return { buckets: [], binWidth: 0, totalTradingDays: 0 }
  }

  const sorted = [...peValues].sort((a, b) => a - b)
  const min = sorted[0]
  const max = sorted[sorted.length - 1]
  const range = max - min

  // Simple sqrt rule for number of bins
  const numBins = Math.max(5, Math.min(30, Math.ceil(Math.sqrt(sorted.length))))
  const binWidth = range / numBins

  const buckets: PercentileDistributionBucket[] = []

  for (let i = 0; i < numBins; i++) {
    const rangeMin = Math.round((min + i * binWidth) * 100) / 100
    const rangeMax = Math.round((min + (i + 1) * binWidth) * 100) / 100
    const count = sorted.filter(
      (v) => v >= rangeMin && (i === numBins - 1 ? v <= rangeMax : v < rangeMax),
    ).length

    buckets.push({
      rangeLabel: `${Math.round(rangeMin)}-${Math.round(rangeMax)}`,
      rangeMin,
      rangeMax,
      count,
    })
  }

  return { buckets, binWidth: Math.round(binWidth * 100) / 100, totalTradingDays: sorted.length }
}
