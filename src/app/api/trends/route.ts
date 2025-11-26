import { NextRequest, NextResponse } from 'next/server'
import { fetchTrends } from '@/lib/services/trend-fetcher'
import { getTrendRepository } from '@/lib/db/repositories'
import { TrendSource, TechCategory } from '@prisma/client'

// Helper to normalize source names
function normalizeSource(source: string): TrendSource | undefined {
  const sourceMap: Record<string, TrendSource> = {
    twitter: 'TWITTER',
    hackernews: 'HACKERNEWS',
    producthunt: 'PRODUCTHUNT',
    github: 'GITHUB',
    techcrunch: 'TECHCRUNCH',
    reddit: 'REDDIT',
  }
  return sourceMap[source.toLowerCase()]
}

// Helper to normalize category names
function normalizeCategory(category: string): TechCategory | undefined {
  const categoryMap: Record<string, TechCategory> = {
    'ai-ml': 'AI_ML',
    'web-dev': 'WEB_DEV',
    mobile: 'MOBILE',
    blockchain: 'BLOCKCHAIN',
    devops: 'DEVOPS',
    security: 'SECURITY',
    startup: 'STARTUP',
    general: 'GENERAL',
  }
  return categoryMap[category.toLowerCase()]
}

// GET /api/trends - Get trends from database
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sourceParam = searchParams.get('source')
    const categoryParam = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '20')
    const minScore = parseFloat(searchParams.get('minScore') || '0')

    const trendRepo = getTrendRepository()

    // Build filters
    const filters: any = {}
    if (sourceParam) {
      const normalized = normalizeSource(sourceParam)
      if (normalized) filters.source = normalized
    }
    if (categoryParam) {
      const normalized = normalizeCategory(categoryParam)
      if (normalized) filters.category = normalized
    }
    if (minScore > 0) filters.minScore = minScore

    const trends = await trendRepo.findWithFilters(filters)
    const limitedTrends = trends.slice(0, limit)

    return NextResponse.json({
      success: true,
      data: limitedTrends,
      count: limitedTrends.length,
      timestamp: new Date(),
    })
  } catch (error) {
    console.error('Trends fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch trends',
        timestamp: new Date(),
      },
      { status: 500 }
    )
  }
}

// POST /api/trends - Fetch fresh trends and save to database
export async function POST() {
  try {
    console.log('Fetching fresh trends from external sources...')

    // Fetch trends from external sources
    const fetchedTrends = await fetchTrends({ limit: 50 })

    console.log(`Fetched ${fetchedTrends.length} trends`)

    // Save trends to database
    const trendRepo = getTrendRepository()

    const trendsToSave = fetchedTrends.map((trend) => ({
      topic: trend.topic,
      description: trend.description,
      source: trend.source as TrendSource,
      sourceUrl: trend.sourceUrl,
      trendScore: trend.trendScore,
      category: trend.category as TechCategory,
      relatedTopics: trend.relatedTopics,
      expiresAt: trend.expiresAt,
    }))

    const savedCount = await trendRepo.bulkCreateTrends(trendsToSave)

    console.log(`Saved ${savedCount} new trends to database`)

    // Return active trends from database
    const activeTrends = await trendRepo.findActive({ limit: 50 })

    return NextResponse.json({
      success: true,
      data: activeTrends,
      count: activeTrends.length,
      message: `Fetched ${fetchedTrends.length} trends, saved ${savedCount} new ones`,
      timestamp: new Date(),
    })
  } catch (error) {
    console.error('Trends refresh error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to refresh trends',
        timestamp: new Date(),
      },
      { status: 500 }
    )
  }
}

// DELETE /api/trends - Clean up expired trends
export async function DELETE() {
  try {
    const trendRepo = getTrendRepository()
    const deletedCount = await trendRepo.deleteExpired()

    return NextResponse.json({
      success: true,
      message: `Deleted ${deletedCount} expired trends`,
      deletedCount,
    })
  } catch (error) {
    console.error('Error deleting expired trends:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete trends',
      },
      { status: 500 }
    )
  }
}
