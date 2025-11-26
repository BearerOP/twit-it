import type { TweetTone, TechTrend, Tweet } from '@/types'
import { generateId } from '@/lib/utils'
import { generateTweet as generateWithAI } from './ai-generator'

interface GenerateTweetOptions {
  topic?: string
  trend?: TechTrend
  tone: TweetTone
  includeHashtags?: boolean
  maxHashtags?: number
}

/**
 * Generate a single tweet using AI
 * This wraps the AI generation with database-ready Tweet object
 */
export async function generateTweet(options: GenerateTweetOptions): Promise<Tweet> {
  const { trend, tone, includeHashtags = true, maxHashtags = 3 } = options

  // Use AI to generate tweet content
  const aiResult = await generateWithAI({
    topic: options.topic,
    trend,
    tone,
    includeHashtags,
    maxHashtags,
  })

  // Wrap in full Tweet object with database fields
  const tweet: Tweet = {
    id: generateId(),
    content: aiResult.content,
    generatedAt: new Date(),
    status: 'draft',
    topic: trend?.topic || options.topic || 'general',
    tone,
    engagementScore: aiResult.engagementScore,
    hashtags: aiResult.hashtags,
    sourceUrl: trend?.sourceUrl,
  }

  return tweet
}

/**
 * Generate multiple tweets at once
 */
export async function generateTweetBatch(
  count: number,
  options: Omit<GenerateTweetOptions, 'trend'>
): Promise<Tweet[]> {
  const tweets: Tweet[] = []
  const tones: TweetTone[] = ['informative', 'witty', 'thought-leader', 'educational']

  for (let i = 0; i < count; i++) {
    const tone = tones[i % tones.length]
    const tweet = await generateTweet({ ...options, tone })
    tweets.push(tweet)
  }

  return tweets
}

/**
 * Refine existing tweet content
 */
export async function refineTweet(
  content: string,
  instruction: string
): Promise<string> {
  // TODO: Implement refinement with AI
  // For now, return original content
  return content
}
