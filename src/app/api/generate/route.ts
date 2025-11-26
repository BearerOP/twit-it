import { NextRequest, NextResponse } from 'next/server';
import { generateTweet, generateTweetBatch } from '@/lib/services/tweet-generator';
import type { TweetTone } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      topic, 
      tone = 'informative' as TweetTone, 
      count = 1,
      includeHashtags = true,
      maxHashtags = 3,
      trend,
    } = body;

    if (count > 1) {
      // Generate batch
      const tweets = await generateTweetBatch(count, {
        topic,
        tone,
        includeHashtags,
        maxHashtags,
      });
      
      return NextResponse.json({
        success: true,
        data: tweets,
        timestamp: new Date(),
      });
    }

    // Generate single tweet
    const tweet = await generateTweet({
      topic,
      trend,
      tone,
      includeHashtags,
      maxHashtags,
    });

    return NextResponse.json({
      success: true,
      data: tweet,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Tweet generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate tweet',
        timestamp: new Date(),
      },
      { status: 500 }
    );
  }
}
