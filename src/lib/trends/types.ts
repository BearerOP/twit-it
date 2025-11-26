import { TrendSource, TechCategory } from '@/types'

export interface RawTrend {
  topic: string
  description: string
  source: TrendSource
  sourceUrl: string
  category: TechCategory
  relatedTopics: string[]
  metrics: {
    score?: number // HN points, PH upvotes, GitHub stars, etc.
    comments?: number
    timestamp: Date
  }
}

export interface TrendFetcherResult {
  trends: RawTrend[]
  source: TrendSource
  fetchedAt: Date
  error?: string
}

export interface TrendFilters {
  sources?: TrendSource[]
  categories?: TechCategory[]
  minScore?: number
  limit?: number
}

export abstract class BaseTrendFetcher {
  protected source: TrendSource

  constructor(source: TrendSource) {
    this.source = source
  }

  /**
   * Fetch trends from the source
   */
  abstract fetchTrends(): Promise<RawTrend[]>

  /**
   * Get the source name
   */
  getSource(): TrendSource {
    return this.source
  }

  /**
   * Check if the fetcher is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      const trends = await this.fetchTrends()
      return trends.length > 0
    } catch {
      return false
    }
  }
}
