import { TweetTone, TechTrend } from '@/types'

export interface TweetGenerationParams {
  topic?: string
  tone: TweetTone
  trend?: TechTrend
  includeHashtags?: boolean
  maxHashtags?: number
  context?: string
}

export interface GeneratedTweet {
  content: string
  hashtags: string[]
  reasoning: string
  engagementPrediction: number // 0-100
}

export interface BatchGenerationParams extends TweetGenerationParams {
  count: number
  trends?: TechTrend[]
}

export interface RateLimitInfo {
  requestsRemaining: number
  resetAt: Date
  limit: number
}

export interface AIProviderConfig {
  apiKey: string
  model?: string
  maxRetries?: number
  timeout?: number
}

export class RateLimitError extends Error {
  constructor(message: string, public resetAt?: Date) {
    super(message)
    this.name = 'RateLimitError'
  }
}

export class APIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public provider?: string
  ) {
    super(message)
    this.name = 'APIError'
  }
}
