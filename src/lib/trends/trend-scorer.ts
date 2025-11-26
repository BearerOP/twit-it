import type { RawTrend } from './types'
import { TechCategory, TrendSource } from '@/types'

// Source quality weights (how much we trust each source)
const SOURCE_WEIGHTS: Record<TrendSource, number> = {
  HACKERNEWS: 20,
  GITHUB: 18,
  PRODUCTHUNT: 15,
  REDDIT: 12,
  TWITTER: 10, // Not implemented yet
  TECHCRUNCH: 15,
  twitter: 0,
  hackernews: 0,
  producthunt: 0,
  github: 0,
  techcrunch: 0,
  reddit: 0
}

// Category relevance weights (how relevant to tech audience)
const CATEGORY_WEIGHTS: Record<TechCategory, number> = {
  AI_ML: 10,
  WEB_DEV: 8,
  MOBILE: 7,
  DEVOPS: 7,
  SECURITY: 8,
  BLOCKCHAIN: 6,
  STARTUP: 5,
  GENERAL: 4,
  'ai-ml': 0,
  'web-dev': 0,
  mobile: 0,
  blockchain: 0,
  devops: 0,
  security: 0,
  startup: 0,
  general: 0
}

/**
 * Calculate a comprehensive trend score (0-100)
 */
export function calculateTrendScore(trend: RawTrend): number {
  const recencyScore = calculateRecencyScore(trend.metrics.timestamp)
  const engagementScore = calculateEngagementScore(trend)
  const sourceScore = SOURCE_WEIGHTS[trend.source] || 10
  const categoryScore = CATEGORY_WEIGHTS[trend.category] || 5

  // Weighted combination
  const totalScore =
    recencyScore * 0.3 + // 30% weight on recency
    engagementScore * 0.4 + // 40% weight on engagement
    sourceScore * 0.2 + // 20% weight on source quality
    categoryScore * 0.1 // 10% weight on category relevance

  return Math.min(Math.round(totalScore), 100)
}

/**
 * Calculate recency score (0-30)
 * More recent trends score higher
 */
function calculateRecencyScore(timestamp: Date): number {
  const now = Date.now()
  const ageInHours = (now - timestamp.getTime()) / (1000 * 60 * 60)

  // Decay function: 30 points for content <1h old, decays to 0 at 7 days
  if (ageInHours < 1) return 30
  if (ageInHours < 6) return 28
  if (ageInHours < 12) return 25
  if (ageInHours < 24) return 20
  if (ageInHours < 48) return 15
  if (ageInHours < 72) return 10
  if (ageInHours < 168) return 5 // 7 days
  return 0
}

/**
 * Calculate engagement score (0-40)
 * Based on likes, comments, stars, etc.
 */
function calculateEngagementScore(trend: RawTrend): number {
  const { score = 0, comments = 0 } = trend.metrics

  // Normalize based on source
  let normalizedScore = 0

  switch (trend.source) {
    case 'HACKERNEWS':
      // HN: 100+ points is trending, 500+ is viral
      normalizedScore = Math.min(score / 500, 1) * 30
      normalizedScore += Math.min(comments / 100, 1) * 10
      break

    case 'GITHUB':
      // GitHub: 100+ stars is popular, 1000+ is viral
      normalizedScore = Math.min(score / 1000, 1) * 40
      break

    case 'PRODUCTHUNT':
      // PH: 200+ upvotes is trending, 1000+ is viral
      normalizedScore = Math.min(score / 1000, 1) * 30
      normalizedScore += Math.min(comments / 50, 1) * 10
      break

    case 'REDDIT':
      // Reddit: 500+ upvotes is popular, 5000+ is viral
      normalizedScore = Math.min(score / 5000, 1) * 30
      normalizedScore += Math.min(comments / 200, 1) * 10
      break

    default:
      normalizedScore = Math.min(score / 100, 1) * 40
  }

  return Math.round(normalizedScore)
}

/**
 * Calculate string similarity (0-1) using Jaccard similarity
 * Used for deduplication
 */
export function calculateStringSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.toLowerCase().split(/\s+/))
  const words2 = new Set(str2.toLowerCase().split(/\s+/))

  const intersection = new Set([...words1].filter((x) => words2.has(x)))
  const union = new Set([...words1, ...words2])

  return intersection.size / union.size
}

/**
 * Check if two trends are duplicates
 */
export function areTrendsDuplicate(
  trend1: RawTrend,
  trend2: RawTrend,
  threshold: number = 0.6
): boolean {
  // Same URL = definitely duplicate
  if (trend1.sourceUrl === trend2.sourceUrl) {
    return true
  }

  // Check topic similarity
  const topicSimilarity = calculateStringSimilarity(
    trend1.topic,
    trend2.topic
  )

  if (topicSimilarity > threshold) {
    return true
  }

  // Check if related topics overlap significantly
  const relatedTopics1 = new Set(
    trend1.relatedTopics.map((t) => t.toLowerCase())
  )
  const relatedTopics2 = new Set(
    trend2.relatedTopics.map((t) => t.toLowerCase())
  )

  const intersection = new Set(
    [...relatedTopics1].filter((x) => relatedTopics2.has(x))
  )

  // If >60% of topics match, consider duplicate
  if (
    intersection.size > 0 &&
    intersection.size / Math.min(relatedTopics1.size, relatedTopics2.size) >
      0.6
  ) {
    return true
  }

  return false
}
