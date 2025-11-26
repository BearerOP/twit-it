import axios from 'axios'
import { BaseTrendFetcher } from '../types'
import type { RawTrend } from '../types'
import { TechCategory } from '@/types'

const PH_API = 'https://api.producthunt.com/v2/api/graphql'

interface PHPost {
  name: string
  tagline: string
  url: string
  votesCount: number
  commentsCount: number
  createdAt: string
  topics: { edges: Array<{ node: { name: string } }> }
}

const POSTS_QUERY = `
  query GetPosts {
    posts(order: VOTES, featured: true) {
      edges {
        node {
          name
          tagline
          url
          votesCount
          commentsCount
          createdAt
          topics(first: 5) {
            edges {
              node {
                name
              }
            }
          }
        }
      }
    }
  }
`

export class ProductHuntFetcher extends BaseTrendFetcher {
  private apiKey: string

  constructor() {
    super('PRODUCTHUNT')
    this.apiKey = process.env.PRODUCTHUNT_API_KEY || ''

    if (!this.apiKey) {
      console.warn(
        'ProductHunt API key not found. Set PRODUCTHUNT_API_KEY environment variable.'
      )
    }
  }

  async fetchTrends(): Promise<RawTrend[]> {
    if (!this.apiKey) {
      console.warn('ProductHunt API key not configured, skipping')
      return []
    }

    try {
      const response = await axios.post<{
        data: {
          posts: {
            edges: Array<{ node: PHPost }>
          }
        }
      }>(
        PH_API,
        {
          query: POSTS_QUERY,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      )

      const posts = response.data.data.posts.edges.map((edge) => edge.node)

      // Transform to RawTrend format
      const trends: RawTrend[] = posts
        .map((post) => this.transformPost(post))
        .filter((trend): trend is RawTrend => trend !== null)

      return trends
    } catch (error: any) {
      console.error('ProductHunt fetch error:', error.message)

      // If it's an auth error, don't throw - just return empty
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.warn('ProductHunt authentication failed')
        return []
      }

      throw new Error(`Failed to fetch ProductHunt trends: ${error.message}`)
    }
  }

  private transformPost(post: PHPost): RawTrend | null {
    try {
      const topics = post.topics.edges.map((edge) => edge.node.name)
      const category = this.categorizePost(post.name, post.tagline, topics)

      return {
        topic: post.name,
        description: post.tagline,
        source: 'PRODUCTHUNT',
        sourceUrl: post.url,
        category,
        relatedTopics: topics.slice(0, 5),
        metrics: {
          score: post.votesCount,
          comments: post.commentsCount,
          timestamp: new Date(post.createdAt),
        },
      }
    } catch (error) {
      console.error('Error transforming PH post:', error)
      return null
    }
  }

  private categorizePost(
    name: string,
    tagline: string,
    topics: string[]
  ): TechCategory {
    const text = `${name} ${tagline} ${topics.join(' ')}`.toLowerCase()

    if (
      text.includes('ai') ||
      text.includes('ml') ||
      text.includes('machine learning') ||
      text.includes('gpt') ||
      text.includes('chatbot')
    ) {
      return 'AI_ML'
    }

    if (
      text.includes('crypto') ||
      text.includes('blockchain') ||
      text.includes('web3') ||
      text.includes('nft')
    ) {
      return 'BLOCKCHAIN'
    }

    if (
      text.includes('mobile') ||
      text.includes('ios') ||
      text.includes('android') ||
      text.includes('app')
    ) {
      return 'MOBILE'
    }

    if (
      text.includes('security') ||
      text.includes('privacy') ||
      text.includes('encryption')
    ) {
      return 'SECURITY'
    }

    if (
      text.includes('devops') ||
      text.includes('deployment') ||
      text.includes('monitoring')
    ) {
      return 'DEVOPS'
    }

    if (
      text.includes('web') ||
      text.includes('frontend') ||
      text.includes('backend') ||
      text.includes('developer')
    ) {
      return 'WEB_DEV'
    }

    if (
      text.includes('startup') ||
      text.includes('business') ||
      text.includes('saas')
    ) {
      return 'STARTUP'
    }

    return 'GENERAL'
  }
}
