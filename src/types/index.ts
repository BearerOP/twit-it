// Tweet types
export interface Tweet {
  id: string;
  content: string;
  generatedAt: Date;
  scheduledFor?: Date;
  postedAt?: Date;
  status: TweetStatus;
  topic: string;
  tone: TweetTone;
  engagementScore: number;
  hashtags: string[];
  sourceUrl?: string;
  threadId?: string;
  threadPosition?: number;
}

export type TweetStatus = 'draft' | 'approved' | 'scheduled' | 'posted' | 'failed';

export type TweetTone = 'informative' | 'witty' | 'thought-leader' | 'controversial' | 'educational';

// Trend types
export interface TechTrend {
  id: string;
  topic: string;
  description: string;
  source: TrendSource;
  sourceUrl: string;
  trendScore: number;
  category: TechCategory;
  fetchedAt: Date;
  relatedTopics: string[];
  expiresAt: Date;
}

export type TrendSource = 
  | 'twitter' 
  | 'hackernews' 
  | 'producthunt' 
  | 'github' 
  | 'techcrunch' 
  | 'reddit'
  |'TWITTER'
  | 'HACKERNEWS'
  | 'PRODUCTHUNT'
  | 'GITHUB'
  | 'TECHCRUNCH'
  | 'REDDIT';

export type TechCategory = 
  | 'ai-ml'
  | 'web-dev'
  | 'mobile'
  | 'blockchain'
  | 'devops'
  | 'security'
  | 'startup'
  | 'general'
  | 'AI_ML'
  | 'WEB_DEV'
  | 'MOBILE'
  | 'BLOCKCHAIN'
  | 'DEVOPS'
  | 'SECURITY'
  | 'STARTUP'
  | 'GENERAL';

// Schedule types
export interface ScheduleSlot {
  id: string;
  dayOfWeek: number;
  hour: number;
  minute: number;
  timezone: string;
  isActive: boolean;
  engagementMultiplier: number;
}

export interface PostingSchedule {
  id: string;
  name: string;
  slots: ScheduleSlot[];
  tweetsPerDay: number;
  isDefault: boolean;
}

// Analytics types
export interface TweetAnalytics {
  tweetId: string;
  impressions: number;
  engagements: number;
  likes: number;
  retweets: number;
  replies: number;
  profileClicks: number;
  linkClicks: number;
  fetchedAt: Date;
}

export interface DashboardStats {
  totalTweetsGenerated: number;
  totalTweetsPosted: number;
  tweetsScheduled: number;
  avgEngagementRate: number;
  topPerformingTweet?: Tweet;
  trendsAnalyzedToday: number;
}

// User settings
export interface UserSettings {
  twitterHandle: string;
  timezone: string;
  preferredTones: TweetTone[];
  excludedTopics: string[];
  includeHashtags: boolean;
  maxHashtags: number;
  autoApprove: boolean;
  dailyTweetTarget: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

// Research types
export interface ResearchResult {
  id: string;
  trends: TechTrend[];
  generatedTweets: Tweet[];
  researchedAt: Date;
  sources: TrendSource[];
}
