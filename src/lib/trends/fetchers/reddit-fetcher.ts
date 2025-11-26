import axios from 'axios'
import { BaseTrendFetcher } from '../types'
import type { RawTrend } from '../types'
import { TechCategory } from '@/types'

const REDDIT_API = 'https://www.reddit.com'

// Tech-focused subreddits to monitor
const TECH_SUBREDDITS = [
  'programming',
  'webdev',
  'javascript',
  'MachineLearning',
  'artificial',
  'technology',
  'coding',
  'reactjs',
  'rust',
  'golang',
]

interface RedditPost {
  data: {
    title: string
    selftext: string
    url: string
    permalink: string
    subreddit: string
    author: string
    score: number
    num_comments: number
    created_utc: number
  }
}

export class RedditFetcher extends BaseTrendFetcher {
  constructor() {
    super('REDDIT')
  }

  async fetchTrends(): Promise<RawTrend[]> {
    try {
      const allTrends: RawTrend[] = []

      // Fetch from multiple subreddits in parallel
      const fetchPromises = TECH_SUBREDDITS.slice(0, 5).map((subreddit) =>
        this.fetchSubreddit(subreddit)
      )

      const results = await Promise.allSettled(fetchPromises)

      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          allTrends.push(...result.value)
        }
      })

      // Sort by score and return top posts
      return allTrends.sort((a, b) => (b.metrics.score || 0) - (a.metrics.score || 0)).slice(0, 30)
    } catch (error: any) {
      console.error('Reddit fetch error:', error.message)
      throw new Error(`Failed to fetch Reddit trends: ${error.message}`)
    }
  }

  private async fetchSubreddit(subreddit: string): Promise<RawTrend[]> {
    try {
      const response = await axios.get<{
        data: {
          children: RedditPost[]
        }
      }>(`${REDDIT_API}/r/${subreddit}/hot.json`, {
        params: {
          limit: 10,
        },
        headers: {
          'User-Agent':
            'TweetForge/1.0 (Tech trend aggregator for educational purposes)',
        },
        timeout: 10000,
      })

      const posts = response.data.data.children

      // Transform to RawTrend format
      const trends = posts
        .filter((post) => post.data.score > 100) // Only popular posts
        .map((post) => this.transformPost(post))
        .filter((trend): trend is RawTrend => trend !== null)

      return trends
    } catch (error: any) {
      console.error(`Error fetching r/${subreddit}:`, error.message)
      return []
    }
  }

  private transformPost(post: RedditPost): RawTrend | null {
    try {
      const { data } = post
      const category = this.categorizePost(data.subreddit, data.title)

      return {
        topic: data.title,
        description:
          data.selftext.substring(0, 200) ||
          `Trending in r/${data.subreddit}`,
        source: 'REDDIT',
        sourceUrl: `https://reddit.com${data.permalink}`,
        category,
        relatedTopics: [data.subreddit],
        metrics: {
          score: data.score,
          comments: data.num_comments,
          timestamp: new Date(data.created_utc * 1000),
        },
      }
    } catch (error) {
      console.error('Error transforming Reddit post:', error)
      return null
    }
  }

  private categorizePost(subreddit: string, title: string): TechCategory {
    const text = `${subreddit} ${title}`.toLowerCase()

    if (
      subreddit.toLowerCase().includes('machinelearning') ||
      subreddit.toLowerCase().includes('artificial') ||
      text.includes('ai') ||
      text.includes('ml') ||
      text.includes('gpt')
    ) {
      return 'AI_ML'
    }

    if (
      text.includes('crypto') ||
      text.includes('blockchain') ||
      text.includes('web3')
    ) {
      return 'BLOCKCHAIN'
    }

    if (
      text.includes('mobile') ||
      text.includes('ios') ||
      text.includes('android')
    ) {
      return 'MOBILE'
    }

    if (
      text.includes('security') ||
      text.includes('vulnerability') ||
      text.includes('hack')
    ) {
      return 'SECURITY'
    }

    if (
      text.includes('devops') ||
      text.includes('kubernetes') ||
      text.includes('docker')
    ) {
      return 'DEVOPS'
    }

    if (
      subreddit.toLowerCase().includes('webdev') ||
      subreddit.toLowerCase().includes('javascript') ||
      subreddit.toLowerCase().includes('reactjs') ||
      text.includes('frontend') ||
      text.includes('backend')
    ) {
      return 'WEB_DEV'
    }

    if (
      text.includes('startup') ||
      text.includes('business') ||
      text.includes('funding')
    ) {
      return 'STARTUP'
    }

    return 'GENERAL'
  }
}
