import axios from 'axios'
import { BaseTrendFetcher } from '../types'
import type { RawTrend } from '../types'
import { TechCategory } from '@/types'

const GITHUB_API = 'https://api.github.com'

interface GitHubRepo {
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  language: string | null
  topics: string[]
  created_at: string
  updated_at: string
}

export class GitHubFetcher extends BaseTrendFetcher {
  private apiToken?: string

  constructor() {
    super('GITHUB')
    this.apiToken = process.env.GITHUB_API_TOKEN
  }

  async fetchTrends(): Promise<RawTrend[]> {
    try {
      // Fetch trending repositories (created recently with high stars)
      const today = new Date()
      const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      const dateFilter = lastWeek.toISOString().split('T')[0]

      const response = await axios.get<{
        items: GitHubRepo[]
      }>(`${GITHUB_API}/search/repositories`, {
        params: {
          q: `created:>${dateFilter} stars:>50`,
          sort: 'stars',
          order: 'desc',
          per_page: 30,
        },
        headers: {
          Accept: 'application/vnd.github.v3+json',
          ...(this.apiToken && { Authorization: `Bearer ${this.apiToken}` }),
        },
        timeout: 10000,
      })

      const repos = response.data.items

      // Transform to RawTrend format
      const trends: RawTrend[] = repos
        .map((repo) => this.transformRepo(repo))
        .filter((trend): trend is RawTrend => trend !== null)

      return trends
    } catch (error: any) {
      console.error('GitHub fetch error:', error.message)

      // Handle rate limiting gracefully
      if (error.response?.status === 403) {
        console.warn(
          'GitHub rate limit exceeded. Consider adding GITHUB_API_TOKEN.'
        )
        return []
      }

      throw new Error(`Failed to fetch GitHub trends: ${error.message}`)
    }
  }

  private transformRepo(repo: GitHubRepo): RawTrend | null {
    try {
      const category = this.categorizeRepo(
        repo.language,
        repo.description,
        repo.topics
      )

      return {
        topic: repo.full_name,
        description:
          repo.description || `A ${repo.language || 'software'} project`,
        source: 'GITHUB',
        sourceUrl: repo.html_url,
        category,
        relatedTopics: [
          repo.language,
          ...repo.topics.slice(0, 4),
        ].filter(Boolean) as string[],
        metrics: {
          score: repo.stargazers_count,
          timestamp: new Date(repo.created_at),
        },
      }
    } catch (error) {
      console.error('Error transforming GitHub repo:', error)
      return null
    }
  }

  private categorizeRepo(
    language: string | null,
    description: string | null,
    topics: string[]
  ): TechCategory {
    const text =
      `${language} ${description} ${topics.join(' ')}`.toLowerCase()

    if (
      text.includes('ai') ||
      text.includes('ml') ||
      text.includes('machine-learning') ||
      text.includes('deep-learning') ||
      text.includes('neural') ||
      text.includes('llm')
    ) {
      return 'AI_ML'
    }

    if (
      text.includes('blockchain') ||
      text.includes('crypto') ||
      text.includes('web3') ||
      text.includes('ethereum') ||
      text.includes('solidity')
    ) {
      return 'BLOCKCHAIN'
    }

    if (
      text.includes('mobile') ||
      text.includes('ios') ||
      text.includes('android') ||
      text.includes('react-native') ||
      text.includes('flutter') ||
      text.includes('swift') ||
      language === 'Swift' ||
      language === 'Kotlin'
    ) {
      return 'MOBILE'
    }

    if (
      text.includes('security') ||
      text.includes('vulnerability') ||
      text.includes('pentest') ||
      text.includes('exploit')
    ) {
      return 'SECURITY'
    }

    if (
      text.includes('devops') ||
      text.includes('kubernetes') ||
      text.includes('docker') ||
      text.includes('ci/cd') ||
      text.includes('terraform')
    ) {
      return 'DEVOPS'
    }

    if (
      text.includes('web') ||
      text.includes('frontend') ||
      text.includes('backend') ||
      text.includes('fullstack') ||
      language === 'JavaScript' ||
      language === 'TypeScript' ||
      language === 'HTML' ||
      language === 'CSS'
    ) {
      return 'WEB_DEV'
    }

    return 'GENERAL'
  }
}
