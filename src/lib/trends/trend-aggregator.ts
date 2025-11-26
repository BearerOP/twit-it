import {
  HackerNewsFetcher,
  ProductHuntFetcher,
  GitHubFetcher,
  RedditFetcher,
} from './fetchers'
import type {
  BaseTrendFetcher,
  RawTrend,
  TrendFilters,
  TrendFetcherResult,
} from './types'
import {
  calculateTrendScore,
  areTrendsDuplicate,
} from './trend-scorer'
import { TechTrend, TrendSource } from '@/types'

export class TrendAggregator {
  private fetchers: BaseTrendFetcher[]

  constructor() {
    this.fetchers = [
      new HackerNewsFetcher(),
      new GitHubFetcher(),
      new RedditFetcher(),
      new ProductHuntFetcher(),
    ]
  }

  /**
   * Fetch trends from all sources in parallel
   */
  async fetchAllTrends(filters?: TrendFilters): Promise<TechTrend[]> {
    console.log('Fetching trends from all sources...')

    // Fetch from all sources in parallel
    const results = await Promise.allSettled(
      this.fetchers.map(async (fetcher): Promise<TrendFetcherResult> => {
        try {
          const trends = await fetcher.fetchTrends()
          return {
            trends,
            source: fetcher.getSource(),
            fetchedAt: new Date(),
          }
        } catch (error: any) {
          console.error(
            `Failed to fetch from ${fetcher.getSource()}:`,
            error.message
          )
          return {
            trends: [],
            source: fetcher.getSource(),
            fetchedAt: new Date(),
            error: error.message,
          }
        }
      })
    )

    // Collect all trends
    const allTrends: RawTrend[] = []

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const { trends, source, error } = result.value

        if (error) {
          console.warn(`Source ${source} failed: ${error}`)
        } else {
          console.log(`✓ Fetched ${trends.length} trends from ${source}`)
          allTrends.push(...trends)
        }
      } else {
        console.error('Fetch promise rejected:', result.reason)
      }
    })

    console.log(`Total trends fetched: ${allTrends.length}`)

    // Deduplicate and score
    const processedTrends = this.deduplicateAndScore(allTrends)

    // Apply filters
    const filteredTrends = this.applyFilters(processedTrends, filters)

    console.log(
      `After deduplication and filtering: ${filteredTrends.length} trends`
    )

    return filteredTrends
  }

  /**
   * Fetch from specific sources only
   */
  async fetchFromSources(
    sources: TrendSource[],
    filters?: TrendFilters
  ): Promise<TechTrend[]> {
    const selectedFetchers = this.fetchers.filter((f) =>
      sources.includes(f.getSource())
    )

    const results = await Promise.allSettled(
      selectedFetchers.map((fetcher) => fetcher.fetchTrends())
    )

    const allTrends: RawTrend[] = []

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allTrends.push(...result.value)
      } else {
        console.error(
          `Failed to fetch from ${selectedFetchers[index].getSource()}:`,
          result.reason
        )
      }
    })

    const processedTrends = this.deduplicateAndScore(allTrends)
    return this.applyFilters(processedTrends, filters)
  }

  /**
   * Check health of all trend sources
   */
  async checkHealth(): Promise<
    Array<{ source: TrendSource; healthy: boolean }>
  > {
    const results = await Promise.all(
      this.fetchers.map(async (fetcher) => ({
        source: fetcher.getSource(),
        healthy: await fetcher.checkHealth(),
      }))
    )

    return results
  }

  /**
   * Deduplicate similar trends and calculate scores
   */
  private deduplicateAndScore(trends: RawTrend[]): TechTrend[] {
    const uniqueTrends: TechTrend[] = []
    const seenUrls = new Set<string>()

    // Sort by engagement score first
    const sortedTrends = [...trends].sort(
      (a, b) => (b.metrics.score || 0) - (a.metrics.score || 0)
    )

    for (const trend of sortedTrends) {
      // Skip if we've seen this URL
      if (seenUrls.has(trend.sourceUrl)) {
        continue
      }

      // Check if it's too similar to existing trends
      const isDuplicate = uniqueTrends.some((existing) => {
        const rawExisting: RawTrend = {
          topic: existing.topic,
          description: existing.description,
          source: existing.source,
          sourceUrl: existing.sourceUrl,
          category: existing.category,
          relatedTopics: existing.relatedTopics,
          metrics: {
            score: existing.trendScore,
            timestamp: existing.fetchedAt,
          },
        }
        return areTrendsDuplicate(trend, rawExisting)
      })

      if (isDuplicate) {
        continue
      }

      // Calculate trend score
      const trendScore = calculateTrendScore(trend)

      // Add to unique trends
      uniqueTrends.push({
        id: this.generateId(trend),
        topic: trend.topic,
        description: trend.description,
        source: trend.source,
        sourceUrl: trend.sourceUrl,
        trendScore,
        category: trend.category,
        relatedTopics: trend.relatedTopics,
        fetchedAt: trend.metrics.timestamp,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h expiry
      })

      seenUrls.add(trend.sourceUrl)
    }

    return uniqueTrends
  }

  /**
   * Apply filters to trends
   */
  private applyFilters(
    trends: TechTrend[],
    filters?: TrendFilters
  ): TechTrend[] {
    if (!filters) return trends

    let filtered = trends

    // Filter by sources
    if (filters.sources && filters.sources.length > 0) {
      filtered = filtered.filter((t) => filters.sources!.includes(t.source))
    }

    // Filter by categories
    if (filters.categories && filters.categories.length > 0) {
      filtered = filtered.filter((t) =>
        filters.categories!.includes(t.category)
      )
    }

    // Filter by minimum score
    if (filters.minScore !== undefined) {
      filtered = filtered.filter((t) => t.trendScore >= filters.minScore!)
    }

    // Sort by trend score (descending)
    filtered.sort((a, b) => b.trendScore - a.trendScore)

    // Apply limit
    if (filters.limit) {
      filtered = filtered.slice(0, filters.limit)
    }

    return filtered
  }

  /**
   * Generate a unique ID for a trend
   */
  private generateId(trend: RawTrend): string {
    // Use source + URL hash for consistent IDs
    const urlHash = Buffer.from(trend.sourceUrl).toString('base64url')
    return `${trend.source.toLowerCase()}-${urlHash.substring(0, 16)}`
  }
}

// Singleton instance
let aggregatorInstance: TrendAggregator | null = null

/**
 * Get the TrendAggregator singleton instance
 */
export function getTrendAggregator(): TrendAggregator {
  if (!aggregatorInstance) {
    aggregatorInstance = new TrendAggregator()
  }
  return aggregatorInstance
}
