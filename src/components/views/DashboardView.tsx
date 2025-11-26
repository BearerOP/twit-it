'use client';

import { motion } from 'motion/react';
import { 
  Zap, 
  TrendingUp, 
  Calendar, 
  BarChart3, 
  Sparkles,
  ArrowRight,
  MessageSquare,
  Eye
} from 'lucide-react';
import { StatsCard, TweetCard, TrendCard } from '@/components/dashboard';
import { Button, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useTweetForgeStore } from '@/store';
import type { Tweet, TechTrend } from '@/types';

// Mock data for demonstration
const mockTweets: Tweet[] = [
  {
    id: '1',
    content: '🚀 Just discovered that Next.js 16 supports React Server Components by default!\n\nThis changes everything for:\n• SSR performance\n• Bundle sizes\n• Developer experience\n\nThe future of web dev is looking bright. What are you building with it?',
    generatedAt: new Date(Date.now() - 1000 * 60 * 30),
    status: 'draft',
    topic: 'web-dev',
    tone: 'informative',
    engagementScore: 78,
    hashtags: ['#NextJS', '#WebDev', '#React'],
  },
  {
    id: '2',
    content: 'Hot take: AI code assistants aren\'t replacing developers—they\'re making 10x engineers into 100x engineers.\n\nThe real skill now? Knowing what questions to ask. 🧠',
    generatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    status: 'approved',
    topic: 'ai-ml',
    tone: 'thought-leader',
    engagementScore: 85,
    hashtags: ['#AI', '#DevLife'],
  },
  {
    id: '3',
    content: 'Solana just hit 65,000 TPS in production. For context, Visa handles about 1,700 TPS on average.\n\nWeb3 infrastructure is quietly becoming enterprise-ready. 📈',
    generatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    status: 'scheduled',
    scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 3),
    topic: 'blockchain',
    tone: 'informative',
    engagementScore: 72,
    hashtags: ['#Solana', '#Blockchain', '#Web3'],
  },
];

const mockTrends: TechTrend[] = [
  {
    id: '1',
    topic: 'Claude 4.5 Opus Release',
    description: 'Anthropic releases their most capable model yet with improved reasoning and 200K context window',
    source: 'hackernews',
    sourceUrl: 'https://news.ycombinator.com',
    trendScore: 94,
    category: 'ai-ml',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 45),
    relatedTopics: ['LLMs', 'Anthropic', 'AI Safety'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '2',
    topic: 'Bun 2.0 Performance Benchmarks',
    description: 'New benchmarks show Bun 2.0 outperforming Node.js by 4x in common workloads',
    source: 'twitter',
    sourceUrl: 'https://twitter.com',
    trendScore: 87,
    category: 'web-dev',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 90),
    relatedTopics: ['JavaScript', 'Runtime', 'Performance'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    topic: 'GitHub Copilot Workspace',
    description: 'GitHub announces AI-powered collaborative coding environment with real-time suggestions',
    source: 'producthunt',
    sourceUrl: 'https://producthunt.com',
    trendScore: 82,
    category: 'startup',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 120),
    relatedTopics: ['GitHub', 'AI Coding', 'Developer Tools'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
];

export function DashboardView() {
  const { stats, setActiveView } = useTweetForgeStore();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-electric/10 via-violet/10 to-crimson/10 border border-electric/20 p-8"
      >
        {/* Background effects */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-electric/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl font-display font-bold text-ivory"
            >
              Welcome to TweetForge
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-silver mt-2 max-w-lg"
            >
              Your AI-powered command center for Twitter growth. Generate engaging tech content, 
              schedule at optimal times, and watch your audience grow.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 mt-6"
            >
              <Button leftIcon={<Sparkles className="w-4 h-4" />}>
                Generate Today&apos;s Tweets
              </Button>
              <Button variant="secondary" leftIcon={<TrendingUp className="w-4 h-4" />}>
                View Trends
              </Button>
            </motion.div>
          </div>
          
          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="hidden lg:flex items-center gap-4"
          >
            <div className="text-center px-6 py-3 rounded-xl bg-void/50 border border-slate/30">
              <p className="text-3xl font-display font-bold text-electric">12</p>
              <p className="text-xs text-silver">Drafts Ready</p>
            </div>
            <div className="text-center px-6 py-3 rounded-xl bg-void/50 border border-slate/30">
              <p className="text-3xl font-display font-bold text-neon">5</p>
              <p className="text-xs text-silver">Scheduled</p>
            </div>
            <div className="text-center px-6 py-3 rounded-xl bg-void/50 border border-slate/30">
              <p className="text-3xl font-display font-bold text-violet">89%</p>
              <p className="text-xs text-silver">Engagement</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Tweets Generated"
          value={247}
          change={{ value: 12, type: 'increase' }}
          icon={MessageSquare}
          color="electric"
          delay={0.1}
        />
        <StatsCard
          title="Tweets Posted"
          value={89}
          change={{ value: 8, type: 'increase' }}
          icon={Zap}
          color="neon"
          delay={0.2}
        />
        <StatsCard
          title="Avg Engagement"
          value="4.2%"
          change={{ value: 23, type: 'increase' }}
          icon={BarChart3}
          color="violet"
          delay={0.3}
        />
        <StatsCard
          title="Profile Views"
          value="12.4K"
          change={{ value: 5, type: 'decrease' }}
          icon={Eye}
          color="amber"
          delay={0.4}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tweet Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-display font-semibold text-ivory">
              Tweet Queue
            </h3>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setActiveView('tweets')}
            >
              View All
            </Button>
          </div>
          
          <div className="space-y-4">
            {mockTweets.map((tweet, index) => (
              <TweetCard
                key={tweet.id}
                tweet={tweet}
                delay={0.1 * index}
                onApprove={() => console.log('Approve:', tweet.id)}
                onDelete={() => console.log('Delete:', tweet.id)}
                onSchedule={() => console.log('Schedule:', tweet.id)}
                onRegenerate={() => console.log('Regenerate:', tweet.id)}
              />
            ))}
          </div>
        </div>

        {/* Trending Topics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-display font-semibold text-ivory">
              Trending in Tech
            </h3>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setActiveView('trends')}
            >
              View All
            </Button>
          </div>
          
          <div className="space-y-3">
            {mockTrends.map((trend, index) => (
              <TrendCard
                key={trend.id}
                trend={trend}
                delay={0.1 * index}
                onGenerateTweet={() => console.log('Generate from trend:', trend.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Optimal Posting Times */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-electric" />
            Optimal Posting Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dayIndex) => (
              <div key={day} className="space-y-1">
                <p className="text-xs text-silver text-center font-medium">{day}</p>
                <div className="space-y-0.5">
                  {[9, 12, 15, 18].map((hour) => {
                    const isOptimal = (dayIndex < 5 && (hour === 9 || hour === 12));
                    return (
                      <motion.div
                        key={hour}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: dayIndex * 0.05 + hour * 0.01 }}
                        className={`h-6 rounded text-xs flex items-center justify-center ${
                          isOptimal
                            ? 'bg-electric/30 text-electric border border-electric/50'
                            : 'bg-slate/30 text-steel'
                        }`}
                      >
                        {hour}:00
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-silver mt-4 text-center">
            Highlighted times show peak engagement windows based on your audience
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
