import Anthropic from '@anthropic-ai/sdk'
import pRetry from 'p-retry'
import { BaseAIProvider } from './base-provider'
import {
  TweetGenerationParams,
  GeneratedTweet,
  BatchGenerationParams,
  RateLimitInfo,
  RateLimitError,
  APIError,
  AIProviderConfig,
} from '../types'
import { SYSTEM_PROMPTS, buildTweetPrompt, buildBatchPrompt } from '../prompt-templates'

export class ClaudeProvider extends BaseAIProvider {
  private client: Anthropic
  private model: string

  constructor(config: AIProviderConfig) {
    super(config)
    this.client = new Anthropic({
      apiKey: config.apiKey,
      timeout: config.timeout || 30000,
      maxRetries: 0, // We handle retries with p-retry
    })
    this.model = config.model || 'claude-3-5-sonnet-20241022'
  }

  getName(): string {
    return 'Claude'
  }

  async generateTweet(params: TweetGenerationParams): Promise<GeneratedTweet> {
    const {
      topic,
      tone,
      trend,
      includeHashtags = true,
      maxHashtags = 3,
      context,
    } = params

    const trendData = trend
      ? `Topic: ${trend.topic}
Description: ${trend.description}
Source: ${trend.source}
Trend Score: ${trend.trendScore}
Category: ${trend.category}`
      : undefined

    const userPrompt = buildTweetPrompt({
      topic: topic || trend?.topic || 'general tech',
      tone,
      trendData,
      includeHashtags,
      maxHashtags,
    })

    try {
      const response = await pRetry(
        async () => {
          const message = await this.client.messages.create({
            model: this.model,
            max_tokens: 1024,
            system: SYSTEM_PROMPTS[tone],
            messages: [
              {
                role: 'user',
                content: userPrompt,
              },
            ],
          })

          const content = message.content[0]
          if (content.type !== 'text') {
            throw new Error('Unexpected response type from Claude')
          }

          return content.text
        },
        {
          retries: this.config.maxRetries || 3,
          onFailedAttempt: (error) => {
            console.warn(
                `Claude attempt ${error.attemptNumber} failed: ${error?.error?.message}`
            )

            // Check for rate limits
            if (error?.error?.message?.includes('rate_limit')) {
              throw new RateLimitError('Claude rate limit exceeded')
            }

            // Don't retry on authentication errors
            if (
              error?.error?.message?.includes('authentication') ||
              error?.error?.message?.includes('api_key')
            ) {
              throw error
            }
          },
        }
      )

      const parsed = this.parseJSONResponse<GeneratedTweet>(response)
      const sanitized = this.sanitizeTweet(parsed)

      if (!this.validateTweet(sanitized)) {
        throw new Error('Generated tweet failed validation')
      }

      return sanitized
    } catch (error: any) {
      if (error instanceof RateLimitError) {
        throw error
      }

      throw new APIError(
        `Claude API error: ${error.message}`,
        error.status,
        'Claude'
      )
    }
  }

  async generateBatch(
    params: BatchGenerationParams
  ): Promise<GeneratedTweet[]> {
    const {
      tone,
      count,
      trends,
      includeHashtags = true,
      maxHashtags = 3,
    } = params

    // Get topics from trends or use general topics
    const topics =
      trends?.slice(0, count).map((t) => t.topic) ||
      Array(count).fill('general tech topic')

    const userPrompt = buildBatchPrompt({
      topics,
      tone,
      includeHashtags,
      maxHashtags,
    })

    try {
      const response = await pRetry(
        async () => {
          const message = await this.client.messages.create({
            model: this.model,
            max_tokens: 2048,
            system: SYSTEM_PROMPTS[tone],
            messages: [
              {
                role: 'user',
                content: userPrompt,
              },
            ],
          })

          const content = message.content[0]
          if (content.type !== 'text') {
            throw new Error('Unexpected response type from Claude')
          }

          return content.text
        },
        {
          retries: this.config.maxRetries || 3,
          onFailedAttempt: (error) => {
            if (error?.error?.message?.includes('rate_limit')) {
              throw new RateLimitError('Claude rate limit exceeded')
            }
          },
        }
      )

      const parsed = this.parseJSONResponse<GeneratedTweet[]>(response)

      // Validate and sanitize all tweets
      const sanitized = parsed
        .map((tweet) => this.sanitizeTweet(tweet))
        .filter((tweet) => this.validateTweet(tweet))

      if (sanitized.length === 0) {
        throw new Error('No valid tweets generated')
      }

      return sanitized
    } catch (error: any) {
      if (error instanceof RateLimitError) {
        throw error
      }

      throw new APIError(
        `Claude API error: ${error?.error?.message}`,
        error.status,
        'Claude'
      )
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: 10,
        messages: [
          {
            role: 'user',
            content: 'ping',
          },
        ],
      })

      return message.content.length > 0
    } catch (error) {
      console.error('Claude health check failed:', error)
      return false
    }
  }

  async getRateLimits(): Promise<RateLimitInfo> {
    // Anthropic doesn't provide rate limit headers in the same way as OpenAI
    // Default tier 1 limits: 50 requests/min, 40,000 tokens/min
    return {
      requestsRemaining: 50, // Conservative estimate
      resetAt: new Date(Date.now() + 60 * 1000), // Reset in 1 minute
      limit: 50,
    }
  }
}
