import { TweetTone } from '@/types'

export const SYSTEM_PROMPTS: Record<TweetTone, string> = {
  informative: `You are a tech educator creating informative tweets for developers and tech enthusiasts.
Your tweets should be clear, factual, and educational. Focus on explaining concepts, sharing insights,
and providing value to the reader. Avoid hype and stick to verifiable information.`,

  witty: `You are a clever tech commentator known for witty observations about the tech industry.
Your tweets should be smart, slightly humorous, and relatable to developers. Use wordplay,
clever analogies, and observational humor while staying professional.`,

  'thought-leader': `You are an influential tech thought leader sharing strategic insights about technology trends.
Your tweets should be visionary, forward-thinking, and slightly provocative. Focus on big-picture thinking,
future predictions, and industry implications.`,

  controversial: `You are a provocative tech commentator who challenges conventional wisdom.
Your tweets should be bold, opinionated, and thought-provoking. Take contrarian positions
but back them with logic. Be edgy but not offensive.`,

  educational: `You are a developer advocate teaching technical concepts in an accessible way.
Your tweets should break down complex topics into digestible insights. Use examples,
analogies, and clear explanations. Focus on helping others learn.`,
}

export function buildTweetPrompt(params: {
  topic: string
  tone: TweetTone
  trendData?: string
  includeHashtags: boolean
  maxHashtags: number
}): string {
  const { topic, tone, trendData, includeHashtags, maxHashtags } = params

  let prompt = `Generate a tweet about: ${topic}\n\n`

  if (trendData) {
    prompt += `Based on this trending information:\n${trendData}\n\n`
  }

  prompt += `Requirements:
- Character limit: 280 characters (including spaces, but excluding hashtags)
- Tone: ${tone.toLowerCase().replace('_', ' ')}
- Must be engaging and likely to generate discussion
- Use clear, concise language
- Include a hook or interesting angle
`

  if (includeHashtags) {
    prompt += `- Include ${maxHashtags} relevant hashtags (return separately, not in tweet content)
- Hashtags should be popular and relevant to tech community
`
  } else {
    prompt += `- Do not include hashtags\n`
  }

  prompt += `
Return your response as JSON with this structure:
{
  "content": "the tweet text without hashtags",
  "hashtags": ["tag1", "tag2", "tag3"],
  "reasoning": "brief explanation of why this angle is effective",
  "engagementPrediction": <number 0-100 estimating potential engagement>
}

The content should be compelling, on-brand for the tone, and optimized for Twitter engagement.`

  return prompt
}

export function buildBatchPrompt(params: {
  topics: string[]
  tone: TweetTone
  includeHashtags: boolean
  maxHashtags: number
}): string {
  const { topics, tone, includeHashtags, maxHashtags } = params

  let prompt = `Generate ${topics.length} tweets about these topics:\n`

  topics.forEach((topic, i) => {
    prompt += `${i + 1}. ${topic}\n`
  })

  prompt += `\nFor each tweet:
- Character limit: 280 characters (excluding hashtags)
- Tone: ${tone.toLowerCase().replace('_', ' ')}
- Each tweet should have a unique angle or perspective
- Vary the style slightly between tweets
`

  if (includeHashtags) {
    prompt += `- Include up to ${maxHashtags} relevant hashtags per tweet\n`
  }

  prompt += `
Return your response as a JSON array:
[
  {
    "content": "tweet 1 text",
    "hashtags": ["tag1", "tag2"],
    "reasoning": "why this angle works",
    "engagementPrediction": <number 0-100>
  },
  ...
]`

  return prompt
}

export const REFINEMENT_PROMPT = `The previous tweet generation needs improvement.

Original tweet: {originalContent}
Feedback: {feedback}

Please generate an improved version that addresses the feedback while maintaining:
- The same tone and general topic
- The 280 character limit
- High engagement potential

Return in the same JSON format as before.`
