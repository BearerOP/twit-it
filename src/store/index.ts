import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Tweet, 
  TechTrend, 
  DashboardStats, 
  UserSettings, 
  TweetTone,
  TweetStatus 
} from '@/types';

interface TweetForgeState {
  // Tweets
  tweets: Tweet[];
  selectedTweetId: string | null;
  
  // Trends
  trends: TechTrend[];
  isLoadingTrends: boolean;
  
  // Stats
  stats: DashboardStats;
  
  // Settings
  settings: UserSettings;
  
  // UI State
  sidebarOpen: boolean;
  activeView: 'dashboard' | 'tweets' | 'trends' | 'schedule' | 'settings';
  
  // Actions - Tweets
  addTweet: (tweet: Tweet) => void;
  updateTweet: (id: string, updates: Partial<Tweet>) => void;
  deleteTweet: (id: string) => void;
  selectTweet: (id: string | null) => void;
  approveTweet: (id: string) => void;
  scheduleTweet: (id: string, scheduledFor: Date) => void;
  
  // Actions - Trends
  setTrends: (trends: TechTrend[]) => void;
  setLoadingTrends: (loading: boolean) => void;
  
  // Actions - Settings
  updateSettings: (settings: Partial<UserSettings>) => void;
  
  // Actions - UI
  toggleSidebar: () => void;
  setActiveView: (view: TweetForgeState['activeView']) => void;
  
  // Actions - Stats
  updateStats: (stats: Partial<DashboardStats>) => void;
}

const defaultSettings: UserSettings = {
  twitterHandle: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  preferredTones: ['informative', 'witty'],
  excludedTopics: [],
  includeHashtags: true,
  maxHashtags: 3,
  autoApprove: false,
  dailyTweetTarget: 5,
};

const defaultStats: DashboardStats = {
  totalTweetsGenerated: 0,
  totalTweetsPosted: 0,
  tweetsScheduled: 0,
  avgEngagementRate: 0,
  trendsAnalyzedToday: 0,
};

export const useTweetForgeStore = create<TweetForgeState>()(
  persist(
    (set, get) => ({
      // Initial State
      tweets: [],
      selectedTweetId: null,
      trends: [],
      isLoadingTrends: false,
      stats: defaultStats,
      settings: defaultSettings,
      sidebarOpen: true,
      activeView: 'dashboard',
      
      // Tweet Actions
      addTweet: (tweet) => set((state) => ({
        tweets: [tweet, ...state.tweets],
        stats: {
          ...state.stats,
          totalTweetsGenerated: state.stats.totalTweetsGenerated + 1,
        }
      })),
      
      updateTweet: (id, updates) => set((state) => ({
        tweets: state.tweets.map((t) => 
          t.id === id ? { ...t, ...updates } : t
        ),
      })),
      
      deleteTweet: (id) => set((state) => ({
        tweets: state.tweets.filter((t) => t.id !== id),
        selectedTweetId: state.selectedTweetId === id ? null : state.selectedTweetId,
      })),
      
      selectTweet: (id) => set({ selectedTweetId: id }),
      
      approveTweet: (id) => set((state) => ({
        tweets: state.tweets.map((t) => 
          t.id === id ? { ...t, status: 'approved' as TweetStatus } : t
        ),
      })),
      
      scheduleTweet: (id, scheduledFor) => set((state) => ({
        tweets: state.tweets.map((t) => 
          t.id === id 
            ? { ...t, status: 'scheduled' as TweetStatus, scheduledFor } 
            : t
        ),
        stats: {
          ...state.stats,
          tweetsScheduled: state.stats.tweetsScheduled + 1,
        }
      })),
      
      // Trend Actions
      setTrends: (trends) => set({ trends }),
      setLoadingTrends: (loading) => set({ isLoadingTrends: loading }),
      
      // Settings Actions
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates },
      })),
      
      // UI Actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setActiveView: (view) => set({ activeView: view }),
      
      // Stats Actions
      updateStats: (updates) => set((state) => ({
        stats: { ...state.stats, ...updates },
      })),
    }),
    {
      name: 'tweetforge-storage',
      partialize: (state) => ({
        tweets: state.tweets,
        settings: state.settings,
        stats: state.stats,
      }),
    }
  )
);

// Selectors
export const selectDraftTweets = (state: TweetForgeState) => 
  state.tweets.filter((t) => t.status === 'draft');

export const selectApprovedTweets = (state: TweetForgeState) => 
  state.tweets.filter((t) => t.status === 'approved');

export const selectScheduledTweets = (state: TweetForgeState) => 
  state.tweets.filter((t) => t.status === 'scheduled');

export const selectPostedTweets = (state: TweetForgeState) => 
  state.tweets.filter((t) => t.status === 'posted');

export const selectTweetById = (id: string) => (state: TweetForgeState) =>
  state.tweets.find((t) => t.id === id);
