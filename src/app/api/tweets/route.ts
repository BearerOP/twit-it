import { NextRequest, NextResponse } from 'next/server'
import { generateTweet, generateTweetBatch } from '@/lib/services/tweet-generator'
import { getTweetRepository } from '@/lib/db/repositories'
import { TweetStatus, TweetTone } from '@prisma/client'

// TODO: Replace with actual user authentication
const DEMO_USER_ID = 'demo-user' // This should come from auth session

// Helper to convert string to enum
function normalizeTone(tone: string): TweetTone {
  const toneMap: Record<string, TweetTone> = {
    informative: 'INFORMATIVE',
    witty: 'WITTY',
    'thought-leader': 'THOUGHT_LEADER',
    controversial: 'CONTROVERSIAL',
    educational: 'EDUCATIONAL',
  }
  return toneMap[tone.toLowerCase()] || 'INFORMATIVE'
}

function normalizeStatus(status: string): TweetStatus {
  const statusMap: Record<string, TweetStatus> = {
    draft: 'DRAFT',
    approved: 'APPROVED',
    scheduled: 'SCHEDULED',
    posted: 'POSTED',
    failed: 'FAILED',
  }
  return statusMap[status.toLowerCase()] || 'DRAFT'
}

// GET /api/tweets - List tweets
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const tweetRepo = getTweetRepository()

    const tweets = await tweetRepo.findByUserId(DEMO_USER_ID, {
      status: status ? normalizeStatus(status) : undefined,
      limit,
      offset,
    })

    return NextResponse.json({
      success: true,
      data: tweets,
      meta: {
        total: tweets.length,
        limit,
        offset,
      },
    })
  } catch (error) {
    console.error('Error fetching tweets:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tweets',
      },
      { status: 500 }
    )
  }
}

// POST /api/tweets - Create/Generate tweet
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      action = 'generate',
      content,
      tone = 'informative',
      topic,
      trendId,
      includeHashtags = true,
      maxHashtags = 3,
      count = 1,
    } = body

    const tweetRepo = getTweetRepository()

    if (action === 'generate') {
      // Generate new tweets using AI
      if (count > 1) {
        const generatedTweets = await generateTweetBatch(count, {
          tone: tone as any,
          topic,
          includeHashtags,
          maxHashtags,
        })

        // Save all tweets to database
        const savedTweets = []
        for (const tweet of generatedTweets) {
          const saved = await tweetRepo.createTweet({
            content: tweet.content,
            tone: normalizeTone(tweet.tone),
            topic: tweet.topic,
            hashtags: tweet.hashtags,
            engagementScore: tweet.engagementScore,
            userId: DEMO_USER_ID,
            sourceUrl: tweet.sourceUrl,
            sourceTrendId: trendId,
          })
          savedTweets.push(saved)
        }

        return NextResponse.json({
          success: true,
          data: savedTweets,
          message: `Generated and saved ${savedTweets.length} tweets`,
        })
      }

      // Generate single tweet
      const generatedTweet = await generateTweet({
        tone: tone as any,
        topic,
        includeHashtags,
        maxHashtags,
      })

      // Save to database
      const savedTweet = await tweetRepo.createTweet({
        content: generatedTweet.content,
        tone: normalizeTone(generatedTweet.tone),
        topic: generatedTweet.topic,
        hashtags: generatedTweet.hashtags,
        engagementScore: generatedTweet.engagementScore,
        userId: DEMO_USER_ID,
        sourceUrl: generatedTweet.sourceUrl,
        sourceTrendId: trendId,
      })

      return NextResponse.json({
        success: true,
        data: savedTweet,
        message: 'Tweet generated and saved successfully',
      })
    }

    if (action === 'create') {
      // Create manual tweet
      if (!content) {
        return NextResponse.json(
          { success: false, error: 'Content is required' },
          { status: 400 }
        )
      }

      const newTweet = await tweetRepo.createTweet({
        content,
        tone: normalizeTone(tone),
        topic: topic || 'general',
        hashtags: [],
        engagementScore: 0,
        userId: DEMO_USER_ID,
      })

      return NextResponse.json({
        success: true,
        data: newTweet,
        message: 'Tweet created successfully',
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error in tweets API:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}

// PATCH /api/tweets - Update tweet
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, content, scheduledFor, ...otherUpdates } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Tweet ID is required' },
        { status: 400 }
      )
    }

    const tweetRepo = getTweetRepository()

    const updateData: any = {}
    if (content) updateData.content = content
    if (status) updateData.status = normalizeStatus(status)
    if (scheduledFor) updateData.scheduledFor = new Date(scheduledFor)

    const updatedTweet = await tweetRepo.update(id, updateData)

    return NextResponse.json({
      success: true,
      data: updatedTweet,
      message: 'Tweet updated successfully',
    })
  } catch (error) {
    console.error('Error updating tweet:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}

// DELETE /api/tweets - Delete tweet
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Tweet ID is required' },
        { status: 400 }
      )
    }

    const tweetRepo = getTweetRepository()
    await tweetRepo.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Tweet deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting tweet:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
