import { Tweet, TweetStatus, TweetTone, Prisma } from '@prisma/client'
import { BaseRepository } from './base-repository'

export interface CreateTweetData {
  content: string
  tone: TweetTone
  topic: string
  hashtags: string[]
  engagementScore: number
  userId: string
  status?: TweetStatus
  scheduledFor?: Date
  sourceUrl?: string
  sourceTrendId?: string
  threadId?: string
  threadPosition?: number
}

export interface UpdateTweetData {
  content?: string
  status?: TweetStatus
  scheduledFor?: Date
  postedAt?: Date
  twitterTweetId?: string
}

export interface TweetFilters {
  userId?: string
  status?: TweetStatus
  tone?: TweetTone
  scheduledAfter?: Date
  scheduledBefore?: Date
  search?: string
}

/**
 * Tweet Repository
 * Handles all database operations for tweets
 */
export class TweetRepository extends BaseRepository<Tweet> {
  protected getModel() {
    return this.db.tweet
  }

  /**
   * Create a new tweet
   */
  async createTweet(data: CreateTweetData): Promise<Tweet> {
    return await this.create({
      content: data.content,
      tone: data.tone,
      topic: data.topic,
      hashtags: data.hashtags,
      engagementScore: data.engagementScore,
      status: data.status || 'DRAFT',
      scheduledFor: data.scheduledFor,
      sourceUrl: data.sourceUrl,
      sourceTrendId: data.sourceTrendId,
      threadId: data.threadId,
      threadPosition: data.threadPosition,
      userId: data.userId,
    })
  }

  /**
   * Find tweets by user ID
   */
  async findByUserId(
    userId: string,
    options?: {
      status?: TweetStatus
      limit?: number
      offset?: number
    }
  ): Promise<Tweet[]> {
    return await this.findAll({
      where: {
        userId,
        ...(options?.status && { status: options.status }),
      },
      orderBy: { createdAt: 'desc' },
      take: options?.limit,
      skip: options?.offset,
    })
  }

  /**
   * Find tweets by status
   */
  async findByStatus(
    status: TweetStatus,
    options?: { limit?: number; offset?: number }
  ): Promise<Tweet[]> {
    return await this.findAll({
      where: { status },
      orderBy: { createdAt: 'desc' },
      take: options?.limit,
      skip: options?.offset,
    })
  }

  /**
   * Find scheduled tweets that are ready to post
   */
  async findReadyToPost(): Promise<Tweet[]> {
    return await this.findAll({
      where: {
        status: 'SCHEDULED',
        scheduledFor: {
          lte: new Date(),
        },
      },
      orderBy: { scheduledFor: 'asc' },
    })
  }

  /**
   * Find tweets with filters
   */
  async findWithFilters(filters: TweetFilters): Promise<Tweet[]> {
    const where: Prisma.TweetWhereInput = {}

    if (filters.userId) where.userId = filters.userId
    if (filters.status) where.status = filters.status
    if (filters.tone) where.tone = filters.tone

    if (filters.scheduledAfter || filters.scheduledBefore) {
      where.scheduledFor = {}
      if (filters.scheduledAfter) {
        where.scheduledFor.gte = filters.scheduledAfter
      }
      if (filters.scheduledBefore) {
        where.scheduledFor.lte = filters.scheduledBefore
      }
    }

    if (filters.search) {
      where.OR = [
        { content: { contains: filters.search, mode: 'insensitive' } },
        { topic: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    return await this.findAll({
      where,
      orderBy: { createdAt: 'desc' },
    })
  }

  /**
   * Update tweet status
   */
  async updateStatus(
    id: string,
    status: TweetStatus,
    additionalData?: { postedAt?: Date; twitterTweetId?: string }
  ): Promise<Tweet> {
    return await this.update(id, {
      status,
      ...additionalData,
    })
  }

  /**
   * Schedule a tweet
   */
  async scheduleTweet(id: string, scheduledFor: Date): Promise<Tweet> {
    return await this.update(id, {
      status: 'SCHEDULED',
      scheduledFor,
    })
  }

  /**
   * Mark tweet as posted
   */
  async markAsPosted(id: string, twitterTweetId: string): Promise<Tweet> {
    return await this.updateStatus(id, 'POSTED', {
      postedAt: new Date(),
      twitterTweetId,
    })
  }

  /**
   * Mark tweet as failed
   */
  async markAsFailed(id: string): Promise<Tweet> {
    return await this.updateStatus(id, 'FAILED')
  }

  /**
   * Get tweets with analytics
   */
  async findWithAnalytics(userId: string): Promise<any[]> {
    return await this.db.tweet.findMany({
      where: { userId },
      include: {
        analytics: true,
        sourceTrend: true,
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  /**
   * Get tweet statistics for a user
   */
  async getStats(userId: string): Promise<{
    total: number
    byStatus: Record<TweetStatus, number>
    avgEngagementScore: number
  }> {
    const tweets = await this.findByUserId(userId)

    const byStatus = tweets.reduce(
      (acc, tweet) => {
        acc[tweet.status] = (acc[tweet.status] || 0) + 1
        return acc
      },
      {} as Record<TweetStatus, number>
    )

    const avgEngagementScore =
      tweets.reduce((sum, tweet) => sum + tweet.engagementScore, 0) /
        tweets.length || 0

    return {
      total: tweets.length,
      byStatus,
      avgEngagementScore,
    }
  }

  /**
   * Delete old draft tweets
   */
  async deleteOldDrafts(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)

    const result = await this.db.tweet.deleteMany({
      where: {
        status: 'DRAFT',
        createdAt: {
          lt: cutoffDate,
        },
      },
    })

    return result.count
  }
}

// Singleton instance
let tweetRepositoryInstance: TweetRepository | null = null

export function getTweetRepository(): TweetRepository {
  if (!tweetRepositoryInstance) {
    tweetRepositoryInstance = new TweetRepository()
  }
  return tweetRepositoryInstance
}
