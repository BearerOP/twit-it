import {
  TweetGenerationParams,
  GeneratedTweet,
  BatchGenerationParams,
  RateLimitInfo,
  AIProviderConfig,
} from '../types'

export abstract class BaseAIProvider {
  protected config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  /**
   * Generate a single tweet
   */
  abstract generateTweet(
    params: TweetGenerationParams
  ): Promise<GeneratedTweet>

  /**
   * Generate multiple tweets in a batch
   */
  abstract generateBatch(
    params: BatchGenerationParams
  ): Promise<GeneratedTweet[]>

  /**
   * Check if the provider is currently healthy and accessible
   */
  abstract checkHealth(): Promise<boolean>

  /**
   * Get current rate limit information
   */
  abstract getRateLimits(): Promise<RateLimitInfo>

  /**
   * Get the provider name for logging/metrics
   */
  abstract getName(): string

  /**
   * Parse JSON response from AI provider (handles markdown code blocks)
   */
  protected parseJSONResponse<T>(response: string): T {
    try {
      // Try direct JSON parse first
      return JSON.parse(response)
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1])
      }

      // Try to find JSON object in the response
      const objectMatch = response.match(/\{[\s\S]*\}/)
      if (objectMatch) {
        return JSON.parse(objectMatch[0])
      }

      throw new Error('Could not parse JSON from response')
    }
  }

  /**
   * Validate generated tweet meets requirements
   */
  protected validateTweet(tweet: GeneratedTweet): boolean {
    // Check content exists and is within character limit
    if (!tweet.content || tweet.content.length === 0) {
      return false
    }

    if (tweet.content.length > 280) {
      return false
    }

    // Check hashtags are valid
    if (tweet.hashtags && !Array.isArray(tweet.hashtags)) {
      return false
    }

    // Check engagement prediction is in valid range
    if (
      typeof tweet.engagementPrediction !== 'number' ||
      tweet.engagementPrediction < 0 ||
      tweet.engagementPrediction > 100
    ) {
      return false
    }

    return true
  }

  /**
   * Sanitize and trim generated content
   */
  protected sanitizeTweet(tweet: GeneratedTweet): GeneratedTweet {
    return {
      ...tweet,
      content: tweet.content.trim(),
      hashtags: tweet.hashtags.map((tag) =>
        tag.startsWith('#') ? tag : `#${tag}`
      ),
    }
  }
}
