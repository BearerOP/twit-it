import { Trend, TrendSource, TechCategory, Prisma } from '@prisma/client'
import { BaseRepository } from './base-repository'

export interface CreateTrendData {
  topic: string
  description: string
  source: TrendSource
  sourceUrl: string
  trendScore: number
  category: TechCategory
  relatedTopics: string[]
  expiresAt: Date
}

export interface TrendFilters {
  source?: TrendSource
  category?: TechCategory
  minScore?: number
  active?: boolean // Not expired
}

/**
 * Trend Repository
 * Handles all database operations for trends
 */
export class TrendRepository extends BaseRepository<Trend> {
  protected getModel() {
    return this.db.trend
  }

  /**
   * Create a new trend
   */
  async createTrend(data: CreateTrendData): Promise<Trend> {
    return await this.create(data)
  }

  /**
   * Bulk create trends (upsert to avoid duplicates)
   */
  async bulkCreateTrends(trends: CreateTrendData[]): Promise<number> {
    let count = 0

    for (const trend of trends) {
      // Check if similar trend exists (same topic and source)
      const existing = await this.db.trend.findFirst({
        where: {
          topic: trend.topic,
          source: trend.source,
          expiresAt: {
            gt: new Date(), // Not expired
          },
        },
      })

      if (!existing) {
        await this.createTrend(trend)
        count++
      } else {
        // Update trend score if new one is higher
        if (trend.trendScore > existing.trendScore) {
          await this.update(existing.id, {
            trendScore: trend.trendScore,
            description: trend.description,
            expiresAt: trend.expiresAt,
          })
        }
      }
    }

    return count
  }

  /**
   * Find active trends (not expired)
   */
  async findActive(options?: {
    limit?: number
    minScore?: number
  }): Promise<Trend[]> {
    return await this.findAll({
      where: {
        expiresAt: {
          gt: new Date(),
        },
        ...(options?.minScore && {
          trendScore: {
            gte: options.minScore,
          },
        }),
      },
      orderBy: { trendScore: 'desc' },
      take: options?.limit,
    })
  }

  /**
   * Find trends by source
   */
  async findBySource(
    source: TrendSource,
    options?: { limit?: number }
  ): Promise<Trend[]> {
    return await this.findAll({
      where: {
        source,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: { trendScore: 'desc' },
      take: options?.limit,
    })
  }

  /**
   * Find trends by category
   */
  async findByCategory(
    category: TechCategory,
    options?: { limit?: number }
  ): Promise<Trend[]> {
    return await this.findAll({
      where: {
        category,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: { trendScore: 'desc' },
      take: options?.limit,
    })
  }

  /**
   * Find trends with filters
   */
  async findWithFilters(filters: TrendFilters): Promise<Trend[]> {
    const where: Prisma.TrendWhereInput = {}

    if (filters.source) where.source = filters.source
    if (filters.category) where.category = filters.category

    if (filters.minScore) {
      where.trendScore = { gte: filters.minScore }
    }

    if (filters.active !== false) {
      // Default to active only
      where.expiresAt = { gt: new Date() }
    }

    return await this.findAll({
      where,
      orderBy: { trendScore: 'desc' },
    })
  }

  /**
   * Find top trends across all sources
   */
  async findTopTrends(limit: number = 20): Promise<Trend[]> {
    return await this.findAll({
      where: {
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: { trendScore: 'desc' },
      take: limit,
    })
  }

  /**
   * Search trends by keyword
   */
  async search(query: string, limit: number = 20): Promise<Trend[]> {
    return await this.findAll({
      where: {
        expiresAt: {
          gt: new Date(),
        },
        OR: [
          { topic: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { relatedTopics: { has: query } },
        ],
      },
      orderBy: { trendScore: 'desc' },
      take: limit,
    })
  }

  /**
   * Get trending topics grouped by category
   */
  async getTrendingByCategory(): Promise<
    Record<TechCategory, Trend[]>
  > {
    const categories = [
      'AI_ML',
      'WEB_DEV',
      'MOBILE',
      'BLOCKCHAIN',
      'DEVOPS',
      'SECURITY',
      'STARTUP',
      'GENERAL',
    ] as TechCategory[]

    const result: Record<TechCategory, Trend[]> = {} as any

    for (const category of categories) {
      result[category] = await this.findByCategory(category, { limit: 5 })
    }

    return result
  }

  /**
   * Delete expired trends
   */
  async deleteExpired(): Promise<number> {
    const result = await this.db.trend.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    })

    return result.count
  }

  /**
   * Get trend statistics
   */
  async getStats(): Promise<{
    total: number
    active: number
    bySource: Record<TrendSource, number>
    byCategory: Record<TechCategory, number>
    avgScore: number
  }> {
    const allTrends = await this.findAll({})
    const activeTrends = await this.findActive()

    const bySource = allTrends.reduce(
      (acc, trend) => {
        acc[trend.source] = (acc[trend.source] || 0) + 1
        return acc
      },
      {} as Record<TrendSource, number>
    )

    const byCategory = allTrends.reduce(
      (acc, trend) => {
        acc[trend.category] = (acc[trend.category] || 0) + 1
        return acc
      },
      {} as Record<TechCategory, number>
    )

    const avgScore =
      activeTrends.reduce((sum, trend) => sum + trend.trendScore, 0) /
        activeTrends.length || 0

    return {
      total: allTrends.length,
      active: activeTrends.length,
      bySource,
      byCategory,
      avgScore,
    }
  }
}

// Singleton instance
let trendRepositoryInstance: TrendRepository | null = null

export function getTrendRepository(): TrendRepository {
  if (!trendRepositoryInstance) {
    trendRepositoryInstance = new TrendRepository()
  }
  return trendRepositoryInstance
}
