import { ClaudeProvider, OpenAIProvider, BaseAIProvider } from './providers'
import {
  TweetGenerationParams,
  GeneratedTweet,
  BatchGenerationParams,
  RateLimitError,
  APIError,
} from './types'

interface OrchestratorConfig {
  claudeApiKey?: string
  openaiApiKey?: string
  preferredProvider?: 'claude' | 'openai'
  fallbackEnabled?: boolean
}

export class AIOrchestrator {
  private providers: BaseAIProvider[]
  private fallbackEnabled: boolean
  private currentProviderIndex: number = 0

  constructor(config: OrchestratorConfig) {
    const {
      claudeApiKey = process.env.ANTHROPIC_API_KEY,
      openaiApiKey = process.env.OPENAI_API_KEY,
      preferredProvider = 'claude',
      fallbackEnabled = true,
    } = config

    this.fallbackEnabled = fallbackEnabled
    this.providers = []

    // Initialize providers based on preference
    if (preferredProvider === 'claude') {
      if (claudeApiKey) {
        this.providers.push(
          new ClaudeProvider({
            apiKey: claudeApiKey,
            maxRetries: 2,
          })
        )
      }
      if (openaiApiKey) {
        this.providers.push(
          new OpenAIProvider({
            apiKey: openaiApiKey,
            maxRetries: 2,
          })
        )
      }
    } else {
      if (openaiApiKey) {
        this.providers.push(
          new OpenAIProvider({
            apiKey: openaiApiKey,
            maxRetries: 2,
          })
        )
      }
      if (claudeApiKey) {
        this.providers.push(
          new ClaudeProvider({
            apiKey: claudeApiKey,
            maxRetries: 2,
          })
        )
      }
    }

    if (this.providers.length === 0) {
      throw new Error(
        'No AI providers configured. Please provide at least one API key.'
      )
    }

    console.log(
      `AIOrchestrator initialized with ${this.providers.length} provider(s): ${this.providers.map((p) => p.getName()).join(', ')}`
    )
  }

  /**
   * Generate a single tweet with automatic fallback
   */
  async generateTweet(
    params: TweetGenerationParams
  ): Promise<GeneratedTweet & { provider: string }> {
    const errors: Error[] = []

    for (let i = 0; i < this.providers.length; i++) {
      const provider = this.providers[i]

      try {
        console.log(`Attempting tweet generation with ${provider.getName()}...`)

        const tweet = await provider.generateTweet(params)

        console.log(
          `✓ Tweet generated successfully with ${provider.getName()}`
        )

        return {
          ...tweet,
          provider: provider.getName(),
        }
      } catch (error) {
        console.error(`✗ ${provider.getName()} failed:`, error)
        errors.push(error as Error)

        // If rate limited and fallback is enabled, try next provider
        if (error instanceof RateLimitError && this.fallbackEnabled) {
          console.log(`Rate limited, trying fallback provider...`)
          continue
        }

        // If not rate limited or no fallback, rethrow
        if (!this.fallbackEnabled || i === this.providers.length - 1) {
          throw error
        }

        // For other errors, try fallback if available
        console.log(
          `${provider.getName()} failed, trying fallback provider...`
        )
      }
    }

    // If we get here, all providers failed
    throw new APIError(
      `All AI providers failed. Errors: ${errors.map((e) => e.message).join('; ')}`
    )
  }

  /**
   * Generate multiple tweets in a batch with automatic fallback
   */
  async generateBatch(
    params: BatchGenerationParams
  ): Promise<Array<GeneratedTweet & { provider: string }>> {
    const errors: Error[] = []

    for (let i = 0; i < this.providers.length; i++) {
      const provider = this.providers[i]

      try {
        console.log(
          `Attempting batch generation (${params.count} tweets) with ${provider.getName()}...`
        )

        const tweets = await provider.generateBatch(params)

        console.log(
          `✓ Generated ${tweets.length} tweets successfully with ${provider.getName()}`
        )

        return tweets.map((tweet) => ({
          ...tweet,
          provider: provider.getName(),
        }))
      } catch (error) {
        console.error(`✗ ${provider.getName()} batch failed:`, error)
        errors.push(error as Error)

        // Try fallback if available
        if (!this.fallbackEnabled || i === this.providers.length - 1) {
          throw error
        }

        console.log(`Trying fallback provider for batch generation...`)
      }
    }

    throw new APIError(
      `All AI providers failed for batch generation. Errors: ${errors.map((e) => e.message).join('; ')}`
    )
  }

  /**
   * Check health of all providers
   */
  async checkHealth(): Promise<
    Array<{ provider: string; healthy: boolean }>
  > {
    const results = await Promise.all(
      this.providers.map(async (provider) => ({
        provider: provider.getName(),
        healthy: await provider.checkHealth(),
      }))
    )

    return results
  }

  /**
   * Get the currently active provider
   */
  getActiveProvider(): BaseAIProvider | null {
    return this.providers[this.currentProviderIndex] || null
  }

  /**
   * Get all available providers
   */
  getProviders(): BaseAIProvider[] {
    return this.providers
  }

  /**
   * Manually switch to a specific provider
   */
  switchProvider(providerName: 'claude' | 'openai'): boolean {
    const index = this.providers.findIndex(
      (p) => p.getName().toLowerCase() === providerName.toLowerCase()
    )

    if (index !== -1) {
      this.currentProviderIndex = index
      console.log(`Switched to ${providerName} provider`)
      return true
    }

    console.warn(`Provider ${providerName} not available`)
    return false
  }
}

// Singleton instance (lazy initialization)
let orchestratorInstance: AIOrchestrator | null = null

/**
 * Get the AIOrchestrator singleton instance
 */
export function getAIOrchestrator(config?: OrchestratorConfig): AIOrchestrator {
  if (!orchestratorInstance) {
    orchestratorInstance = new AIOrchestrator(config || {})
  }
  return orchestratorInstance
}

/**
 * Reset the orchestrator instance (useful for testing)
 */
export function resetAIOrchestrator(): void {
  orchestratorInstance = null
}
