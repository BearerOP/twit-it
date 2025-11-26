import type { TechTrend, TrendSource, TechCategory } from '@/types'
import { getTrendAggregator } from '../trends/trend-aggregator'
import type { TrendFilters } from '../trends/types'

interface FetchTrendsOptions {
  sources?: TrendSource[]
  categories?: TechCategory[]
  limit?: number
  minScore?: number
}

/**
 * Fetch trends from various sources using the TrendAggregator
 */
export async function fetchTrends(
  options: FetchTrendsOptions = {}
): Promise<TechTrend[]> {
  const { sources, categories, limit = 20, minScore } = options

  try {
    const aggregator = getTrendAggregator()

    const filters: TrendFilters = {
      sources,
      categories,
      limit,
      minScore,
    }

    // Fetch from specific sources or all sources
    const trends = sources
      ? await aggregator.fetchFromSources(sources, filters)
      : await aggregator.fetchAllTrends(filters)

    console.log(`✓ Fetched ${trends.length} trends`)
    return trends
  } catch (error: any) {
    console.error('Failed to fetch trends:', error)

    // Fallback to mock data if real fetch fails
    console.warn('Falling back to mock trend data')
    return getMockTrends(options)
  }
}

/**
 * Fetch from a specific source only
 */
export async function fetchFromSource(
  source: TrendSource
): Promise<TechTrend[]> {
  return fetchTrends({ sources: [source] })
}

/**
 * Check health of all trend sources
 */
export async function checkTrendSourcesHealth(): Promise<
  Array<{ source: TrendSource; healthy: boolean }>
> {
  try {
    const aggregator = getTrendAggregator()
    return await aggregator.checkHealth()
  } catch (error) {
    console.error('Failed to check trend source health:', error)
    return []
  }
}

// ============================================================================
// FALLBACK: Mock Trend Data (when trend fetchers fail)
// ============================================================================

function getMockTrends(options: FetchTrendsOptions): TechTrend[] {
  const {
    sources = [
      'TWITTER',
      'HACKERNEWS',
      'PRODUCTHUNT',
      'GITHUB',
      'REDDIT',
      'TECHCRUNCH',
    ],
    categories,
    limit = 20,
  } = options

  const mockTrendData: TechTrend[] = [
    {
      id: 'mock-1',
      topic: 'Next.js 16 Server Actions',
      description:
        'New server actions API simplifies data mutations and form handling',
      source: 'HACKERNEWS',
      sourceUrl: 'https://news.ycombinator.com/item?id=12345',
      trendScore: 92,
      category: 'WEB_DEV',
      relatedTopics: ['React', 'Server Components', 'Full Stack'],
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      id: 'mock-2',
      topic: 'Claude 4.5 Opus Released',
      description:
        'Anthropic launches their most capable model with enhanced reasoning',
      source: 'TWITTER',
      sourceUrl: 'https://twitter.com/anthropic/status/12345',
      trendScore: 96,
      category: 'AI_ML',
      relatedTopics: ['LLM', 'AI Safety', 'Anthropic'],
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      id: 'mock-3',
      topic: 'Bun 2.0 Benchmarks',
      description:
        'New JavaScript runtime shows 4x performance improvement over Node.js',
      source: 'GITHUB',
      sourceUrl: 'https://github.com/oven-sh/bun/releases/tag/v2.0',
      trendScore: 88,
      category: 'WEB_DEV',
      relatedTopics: ['JavaScript', 'Runtime', 'Performance'],
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      id: 'mock-4',
      topic: 'Solana Mobile Chapter 2',
      description:
        'Second generation crypto smartphone announced with improved specs',
      source: 'PRODUCTHUNT',
      sourceUrl: 'https://producthunt.com/posts/solana-mobile-chapter-2',
      trendScore: 79,
      category: 'BLOCKCHAIN',
      relatedTopics: ['Solana', 'Web3', 'Mobile'],
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      id: 'mock-5',
      topic: 'GPT-5 Rumors',
      description:
        'Industry insiders hint at capabilities including real-time reasoning',
      source: 'REDDIT',
      sourceUrl: 'https://reddit.com/r/MachineLearning/comments/xyz',
      trendScore: 85,
      category: 'AI_ML',
      relatedTopics: ['OpenAI', 'AGI', 'LLM'],
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  ]

  return mockTrendData
    .filter((trend) => sources.includes(trend.source))
    .filter((trend) => !categories || categories.includes(trend.category))
    .sort((a, b) => b.trendScore - a.trendScore)
    .slice(0, limit)
}
