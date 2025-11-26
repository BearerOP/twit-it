import type { TweetTone, TechTrend } from '@/types'
import { getAIOrchestrator } from '../ai/ai-orchestrator'
import type { GeneratedTweet as AIGeneratedTweet } from '../ai/types'

interface GenerateTweetOptions {
  trend?: TechTrend
  topic?: string
  tone: TweetTone
  includeHashtags: boolean
  maxHashtags: number
}

export interface GeneratedTweet {
  content: string
  hashtags: string[]
  engagementScore: number
  provider?: string // Which AI provider generated this
}

/**
 * Generate a single tweet using AI (with fallback)
 */
export async function generateTweet(
  options: GenerateTweetOptions
): Promise<GeneratedTweet> {
  const { trend, topic, tone, includeHashtags, maxHashtags } = options

  try {
    // Get AI orchestrator instance
    const orchestrator = getAIOrchestrator()

    // Generate tweet with AI
    const result = await orchestrator.generateTweet({
      topic,
      tone,
      trend,
      includeHashtags,
      maxHashtags,
    })

    return {
      content: result.content,
      hashtags: result.hashtags,
      engagementScore: result.engagementPrediction,
      provider: result.provider,
    }
  } catch (error: any) {
    console.error('AI generation failed:', error)

    // Fallback to mock generation if AI fails completely
    console.warn('Falling back to mock generation')
    return generateMockTweet(options)
  }
}

/**
 * Generate multiple tweets in batch
 */
export async function generateTweetBatch(
  options: GenerateTweetOptions,
  count: number = 5
): Promise<GeneratedTweet[]> {
  const { trend, topic, tone, includeHashtags, maxHashtags } = options

  try {
    // Get AI orchestrator instance
    const orchestrator = getAIOrchestrator()

    // Generate batch with AI
    const results = await orchestrator.generateBatch({
      topic,
      tone,
      count,
      includeHashtags,
      maxHashtags,
      trends: trend ? [trend] : undefined,
    })

    return results.map((result) => ({
      content: result.content,
      hashtags: result.hashtags,
      engagementScore: result.engagementPrediction,
      provider: result.provider,
    }))
  } catch (error: any) {
    console.error('AI batch generation failed:', error)

    // Fallback to generating tweets one by one
    console.warn('Falling back to sequential generation')
    const tweets: GeneratedTweet[] = []

    for (let i = 0; i < count; i++) {
      const tweet = await generateTweet(options)
      tweets.push(tweet)
    }

    return tweets
  }
}

/**
 * Refine/regenerate a tweet based on feedback
 */
export async function refineTweet(
  originalContent: string,
  feedback: string,
  tone: TweetTone
): Promise<GeneratedTweet> {
  try {
    const orchestrator = getAIOrchestrator()

    // For now, just regenerate with the same parameters
    // In the future, we could implement a refinement-specific prompt
    const result = await orchestrator.generateTweet({
      topic: `${originalContent.substring(0, 50)}... (refine based on: ${feedback})`,
      tone,
      includeHashtags: true,
      maxHashtags: 3,
    })

    return {
      content: result.content,
      hashtags: result.hashtags,
      engagementScore: result.engagementPrediction,
      provider: result.provider,
    }
  } catch (error) {
    console.error('AI refinement failed:', error)

    // Fallback to mock generation
    return generateMockTweet({
      topic: 'technology',
      tone,
      includeHashtags: true,
      maxHashtags: 3,
    })
  }
}

/**
 * Check if AI providers are healthy
 */
export async function checkAIHealth(): Promise<{
  healthy: boolean
  providers: Array<{ provider: string; healthy: boolean }>
}> {
  try {
    const orchestrator = getAIOrchestrator()
    const providers = await orchestrator.checkHealth()

    return {
      healthy: providers.some((p) => p.healthy),
      providers,
    }
  } catch (error) {
    return {
      healthy: false,
      providers: [],
    }
  }
}

// ============================================================================
// FALLBACK: Mock Generation (when AI providers are unavailable)
// ============================================================================

function generateMockTweet(options: GenerateTweetOptions): GeneratedTweet {
  const { trend, topic, tone, includeHashtags, maxHashtags } = options

  const topicText = trend?.topic || topic || 'technology'

  // Simulated tweets based on tone
  const tweetTemplates: Record<TweetTone, string[]> = {
    informative: [
      `🚀 Breaking: ${topicText} is revolutionizing the industry.\n\nKey insights:\n• Faster development cycles\n• Better performance\n• Improved DX\n\nHere's what you need to know 🧵`,
      `📊 Data shows ${topicText} adoption up 340% this year.\n\nWhy? It solves real problems:\n• Reduces complexity\n• Improves scalability\n• Cuts costs\n\nThe numbers don't lie.`,
    ],
    witty: [
      `${topicText}? More like ${topicText.split(' ')[0]}-mazing! 🎯\n\nOkay, that was bad. But seriously, this changes everything.\n\nYour move, competitors.`,
      `Me: I'll just quickly check out ${topicText}\n\n*3 hours later*\n\nMe: I've rewritten my entire stack 😅`,
    ],
    'thought-leader': [
      `Hot take: If you're not paying attention to ${topicText}, you're already behind.\n\nThe future isn't coming—it's here.\n\nAdapt or get disrupted.`,
      `Everyone's talking about ${topicText}.\n\nBut here's what they're missing:\n\nThe real opportunity isn't the tech itself—it's how you apply it.\n\nStop following. Start leading.`,
    ],
    controversial: [
      `Unpopular opinion: ${topicText} is overhyped.\n\nBut that doesn't mean it's not valuable.\n\nThe hype cycle is real. The fundamentals are too.\n\nDon't confuse the two.`,
      `${topicText} won't replace developers.\n\nBut developers who use ${topicText.split(' ')[0]} will replace those who don't.\n\nFight me. 👀`,
    ],
    educational: [
      `How to get started with ${topicText} in 5 minutes:\n\n1. Install dependencies\n2. Set up your config\n3. Run the dev server\n4. Build something\n5. Ship it\n\nNo excuses. Start today.`,
      `${topicText} tip that saved me hours:\n\nDon't overcomplicate it.\n\nStart simple. Iterate fast. Learn by doing.\n\nThe best developers aren't the smartest—they're the most persistent.`,
    ],
  }

  const templates = tweetTemplates[tone]
  const content = templates[Math.floor(Math.random() * templates.length)]

  // Generate hashtags based on topic
  const potentialHashtags = [
    `#${topicText.replace(/\s+/g, '')}`,
    '#TechTwitter',
    '#WebDev',
    '#JavaScript',
    '#AI',
    '#BuildInPublic',
    '#DevLife',
    '#Coding',
    '#SoftwareEngineering',
  ]

  const hashtags = includeHashtags
    ? potentialHashtags.slice(0, maxHashtags)
    : []

  // Calculate engagement score
  const engagementScore = calculateEngagementScore(
    content,
    tone,
    trend?.trendScore
  )

  return {
    content,
    hashtags,
    engagementScore,
    provider: 'mock',
  }
}

// Calculate predicted engagement score
function calculateEngagementScore(
  content: string,
  tone: TweetTone,
  trendScore?: number
): number {
  let score = 50 // Base score

  // Length factor (280 chars is optimal, too short or too long reduces score)
  const length = content.length
  if (length >= 200 && length <= 260) score += 15
  else if (length >= 100 && length < 200) score += 10
  else if (length < 100) score += 5

  // Emoji factor
  const emojiCount = (content.match(/[\u{1F600}-\u{1F64F}]/gu) || []).length
  if (emojiCount >= 1 && emojiCount <= 3) score += 10

  // Line breaks (improve readability)
  const lineBreaks = (content.match(/\n/g) || []).length
  if (lineBreaks >= 2 && lineBreaks <= 5) score += 8

  // Tone bonus
  const toneMultipliers: Record<TweetTone, number> = {
    witty: 1.15,
    'thought-leader': 1.1,
    controversial: 1.2,
    informative: 1.05,
    educational: 1.0,
  }
  score *= toneMultipliers[tone]

  // Trend relevance bonus
  if (trendScore) {
    score += (trendScore / 100) * 15
  }

  // Cap at 100
  return Math.min(Math.round(score), 100)
}
