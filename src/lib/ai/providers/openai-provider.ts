import OpenAI from 'openai'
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

export class OpenAIProvider extends BaseAIProvider {
  private client: OpenAI
  private model: string

  constructor(config: AIProviderConfig) {
    super(config)
    this.client = new OpenAI({
      apiKey: config.apiKey,
      timeout: config.timeout || 30000,
      maxRetries: 0, // We handle retries with p-retry
    })
    this.model = config.model || 'gpt-4-turbo'
  }

  getName(): string {
    return 'OpenAI'
  }

  async generateTweet(params: TweetGenerationParams): Promise<GeneratedTweet> {
    const {
      topic,
      tone,
      trend,
      includeHashtags = true,
      maxHashtags = 3,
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
          const completion = await this.client.chat.completions.create({
            model: this.model,
            max_tokens: 1024,
            temperature: 0.8,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content: SYSTEM_PROMPTS[tone],
              },
              {
                role: 'user',
                content: userPrompt,
              },
            ],
          })

          return completion.choices[0].message.content || ''
        },
        {
          retries: this.config.maxRetries || 3,
          onFailedAttempt: (error: any) => {
            console.warn(
              `OpenAI attempt ${error.attemptNumber} failed: ${error.message}`
            )

            // Check for rate limits
            if (error.status === 429) {
              throw new RateLimitError('OpenAI rate limit exceeded')
            }

            // Don't retry on authentication errors
            if (error.status === 401 || error.status === 403) {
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
        `OpenAI API error: ${error.message}`,
        error.status,
        'OpenAI'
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
          const completion = await this.client.chat.completions.create({
            model: this.model,
            max_tokens: 2048,
            temperature: 0.8,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content: SYSTEM_PROMPTS[tone],
              },
              {
                role: 'user',
                content: userPrompt + '\n\nReturn a JSON object with a "tweets" array.',
              },
            ],
          })

          return completion.choices[0].message.content || ''
        },
        {
          retries: this.config.maxRetries || 3,
          onFailedAttempt: (error: any) => {
            if (error.status === 429) {
              throw new RateLimitError('OpenAI rate limit exceeded')
            }
          },
        }
      )

      const parsed = this.parseJSONResponse<{ tweets: GeneratedTweet[] }>(response)
      const tweets = parsed.tweets || parsed

      // Validate and sanitize all tweets
      const sanitized = (Array.isArray(tweets) ? tweets : [tweets])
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
        `OpenAI API error: ${error.message}`,
        error.status,
        'OpenAI'
      )
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 5,
        messages: [
          {
            role: 'user',
            content: 'ping',
          },
        ],
      })

      return completion.choices.length > 0
    } catch (error) {
      console.error('OpenAI health check failed:', error)
      return false
    }
  }

  async getRateLimits(): Promise<RateLimitInfo> {
    // OpenAI provides rate limit info in response headers
    // For tier 1: 10,000 TPM, 500 RPM
    return {
      requestsRemaining: 500, // Conservative estimate
      resetAt: new Date(Date.now() + 60 * 1000), // Reset in 1 minute
      limit: 500,
    }
  }
}
