import axios from 'axios'
import { BaseTrendFetcher } from '../types'
import type { RawTrend } from '../types'
import { TechCategory } from '@/types'

const HN_ALGOLIA_API = 'https://hn.algolia.com/api/v1'
const HN_API = 'https://hacker-news.firebaseio.com/v0'

interface HNStory {
  objectID: string
  title: string
  url?: string
  author: string
  points: number
  num_comments: number
  created_at_i: number
}

export class HackerNewsFetcher extends BaseTrendFetcher {
  constructor() {
    super('HACKERNEWS')
  }

  async fetchTrends(): Promise<RawTrend[]> {
    try {
      // Fetch recent stories with high engagement
      const response = await axios.get<{ hits: HNStory[] }>(
        `${HN_ALGOLIA_API}/search_by_date`,
        {
          params: {
            tags: 'story',
            numericFilters: 'points>50,created_at_i>1704067200', // Stories with >50 points
            hitsPerPage: 30,
          },
          timeout: 10000,
        }
      )

      const stories = response.data.hits

      // Transform to RawTrend format
      const trends: RawTrend[] = stories
        .filter((story) => story.url) // Only stories with URLs
        .map((story) => this.transformStory(story))
        .filter((trend): trend is RawTrend => trend !== null)

      return trends
    } catch (error: any) {
      console.error('HackerNews fetch error:', error.message)
      throw new Error(`Failed to fetch HackerNews trends: ${error.message}`)
    }
  }

  private transformStory(story: HNStory): RawTrend | null {
    try {
      const category = this.categorizeStory(story.title)

      return {
        topic: story.title,
        description: `Posted by ${story.author}. ${story.points} points, ${story.num_comments} comments.`,
        source: 'HACKERNEWS',
        sourceUrl: story.url || `https://news.ycombinator.com/item?id=${story.objectID}`,
        category,
        relatedTopics: this.extractKeywords(story.title),
        metrics: {
          score: story.points,
          comments: story.num_comments,
          timestamp: new Date(story.created_at_i * 1000),
        },
      }
    } catch (error) {
      console.error('Error transforming HN story:', error)
      return null
    }
  }

  private categorizeStory(title: string): TechCategory {
    const titleLower = title.toLowerCase()

    if (
      titleLower.includes('ai') ||
      titleLower.includes('ml') ||
      titleLower.includes('machine learning') ||
      titleLower.includes('gpt') ||
      titleLower.includes('llm')
    ) {
      return 'AI_ML'
    }

    if (
      titleLower.includes('blockchain') ||
      titleLower.includes('crypto') ||
      titleLower.includes('web3')
    ) {
      return 'BLOCKCHAIN'
    }

    if (
      titleLower.includes('security') ||
      titleLower.includes('vulnerability') ||
      titleLower.includes('hack')
    ) {
      return 'SECURITY'
    }

    if (
      titleLower.includes('devops') ||
      titleLower.includes('kubernetes') ||
      titleLower.includes('docker')
    ) {
      return 'DEVOPS'
    }

    if (
      titleLower.includes('mobile') ||
      titleLower.includes('ios') ||
      titleLower.includes('android') ||
      titleLower.includes('react native')
    ) {
      return 'MOBILE'
    }

    if (
      titleLower.includes('startup') ||
      titleLower.includes('funding') ||
      titleLower.includes('vc')
    ) {
      return 'STARTUP'
    }

    if (
      titleLower.includes('web') ||
      titleLower.includes('javascript') ||
      titleLower.includes('react') ||
      titleLower.includes('frontend')
    ) {
      return 'WEB_DEV'
    }

    return 'GENERAL'
  }

  private extractKeywords(title: string): string[] {
    // Extract potential hashtag topics
    const keywords: string[] = []

    const techTerms = [
      'ai',
      'ml',
      'react',
      'vue',
      'angular',
      'node',
      'python',
      'rust',
      'go',
      'typescript',
      'javascript',
      'docker',
      'kubernetes',
      'aws',
      'azure',
      'gcp',
      'blockchain',
      'web3',
      'nextjs',
      'vercel',
    ]

    const titleLower = title.toLowerCase()
    techTerms.forEach((term) => {
      if (titleLower.includes(term)) {
        keywords.push(term)
      }
    })

    return keywords.slice(0, 5) // Max 5 keywords
  }
}
