'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Filter, 
  Search,
  Grid,
  List,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { TweetCard } from '@/components/dashboard';
import { Button, Badge, Textarea, Card, CardContent } from '@/components/ui';
import { cn, generateId, getTweetLength } from '@/lib/utils';
import type { Tweet, TweetStatus, TweetTone } from '@/types';

// Mock data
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
  {
    id: '4',
    content: 'Building in public update:\n\nWeek 3 of my SaaS journey 📊\n\n✅ MVP shipped\n✅ First 10 users onboarded\n✅ $0 → $127 MRR\n\nThe hardest part? Not the code—it\'s showing up every single day.\n\nWhat\'s your biggest challenge building in public?',
    generatedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
    status: 'posted',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    topic: 'startup',
    tone: 'thought-leader',
    engagementScore: 92,
    hashtags: ['#BuildInPublic', '#SaaS', '#IndieHacker'],
  },
  {
    id: '5',
    content: 'Docker tip that saved me hours:\n\nUse multi-stage builds to reduce image size by 80%+\n\n```dockerfile\nFROM node:20 AS builder\nRUN npm ci && npm run build\n\nFROM node:20-slim\nCOPY --from=builder /app/dist ./dist\n```\n\nSmaller images = faster deployments 🚀',
    generatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    status: 'draft',
    topic: 'devops',
    tone: 'educational',
    engagementScore: 68,
    hashtags: ['#Docker', '#DevOps', '#WebDev'],
  },
];

const statusFilters: { value: TweetStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'approved', label: 'Approved' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'posted', label: 'Posted' },
];

const toneOptions: { value: TweetTone; label: string }[] = [
  { value: 'informative', label: '📚 Informative' },
  { value: 'witty', label: '😄 Witty' },
  { value: 'thought-leader', label: '🎯 Thought Leader' },
  { value: 'controversial', label: '🔥 Controversial' },
  { value: 'educational', label: '🎓 Educational' },
];

export function TweetsView() {
  const [tweets, setTweets] = useState<Tweet[]>(mockTweets);
  const [activeFilter, setActiveFilter] = useState<TweetStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showComposer, setShowComposer] = useState(false);
  const [newTweetContent, setNewTweetContent] = useState('');
  const [selectedTone, setSelectedTone] = useState<TweetTone>('informative');
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTweets = tweets.filter((tweet) => {
    const matchesFilter = activeFilter === 'all' || tweet.status === activeFilter;
    const matchesSearch = tweet.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleApprove = (id: string) => {
    setTweets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'approved' as TweetStatus } : t))
    );
  };

  const handleDelete = (id: string) => {
    setTweets((prev) => prev.filter((t) => t.id !== id));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const newTweet: Tweet = {
      id: generateId(),
      content: `🔥 Just shipped a new feature!\n\nKey improvements:\n• 40% faster load times\n• New dark mode\n• Better mobile UX\n\nBuilding in public means shipping even when it's scary. What did you ship this week?`,
      generatedAt: new Date(),
      status: 'draft',
      topic: 'startup',
      tone: selectedTone,
      engagementScore: Math.floor(Math.random() * 30) + 70,
      hashtags: ['#BuildInPublic', '#ShipIt'],
    };
    
    setTweets((prev) => [newTweet, ...prev]);
    setIsGenerating(false);
    setShowComposer(false);
    setNewTweetContent('');
  };

  const handleAddManualTweet = () => {
    if (!newTweetContent.trim()) return;
    
    const newTweet: Tweet = {
      id: generateId(),
      content: newTweetContent,
      generatedAt: new Date(),
      status: 'draft',
      topic: 'general',
      tone: selectedTone,
      engagementScore: Math.floor(Math.random() * 30) + 60,
      hashtags: [],
    };
    
    setTweets((prev) => [newTweet, ...prev]);
    setNewTweetContent('');
    setShowComposer(false);
  };

  const charCount = getTweetLength(newTweetContent);

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel" />
            <input
              type="text"
              placeholder="Search tweets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 bg-charcoal border border-slate rounded-lg pl-10 pr-4 py-2 text-sm text-ivory placeholder:text-steel focus:outline-none focus:border-electric transition-colors"
            />
          </div>
          
          {/* Filter */}
          <div className="flex items-center gap-1 p-1 bg-charcoal border border-slate rounded-lg">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-md transition-colors',
                  activeFilter === filter.value
                    ? 'bg-electric text-void font-medium'
                    : 'text-silver hover:text-ivory'
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center gap-1 p-1 bg-charcoal border border-slate rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'list' ? 'bg-slate text-ivory' : 'text-silver hover:text-ivory'
              )}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'grid' ? 'bg-slate text-ivory' : 'text-silver hover:text-ivory'
              )}
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="secondary"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={handleGenerate}
            isLoading={isGenerating}
          >
            Generate Batch
          </Button>
          
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setShowComposer(true)}
          >
            New Tweet
          </Button>
        </div>
      </div>

      {/* Tweet Composer Modal */}
      <AnimatePresence>
        {showComposer && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <Card variant="elevated" className="border-electric/30">
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-semibold text-ivory">Compose Tweet</h3>
                  <button
                    onClick={() => setShowComposer(false)}
                    className="text-silver hover:text-ivory"
                  >
                    ✕
                  </button>
                </div>

                <Textarea
                  placeholder="What's happening in tech? Write your tweet or let AI generate one..."
                  value={newTweetContent}
                  onChange={(e) => setNewTweetContent(e.target.value)}
                  charCount={charCount}
                  maxChars={280}
                  rows={4}
                />

                {/* Tone Selection */}
                <div className="space-y-2">
                  <label className="text-sm text-silver">Tone</label>
                  <div className="flex flex-wrap gap-2">
                    {toneOptions.map((tone) => (
                      <button
                        key={tone.value}
                        onClick={() => setSelectedTone(tone.value)}
                        className={cn(
                          'px-3 py-1.5 text-sm rounded-lg border transition-all',
                          selectedTone === tone.value
                            ? 'bg-electric/20 border-electric text-electric'
                            : 'bg-charcoal border-slate text-silver hover:border-silver'
                        )}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowComposer(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon={<Sparkles className="w-4 h-4" />}
                    onClick={handleGenerate}
                    isLoading={isGenerating}
                  >
                    AI Generate
                  </Button>
                  <Button
                    onClick={handleAddManualTweet}
                    disabled={!newTweetContent.trim() || charCount > 280}
                  >
                    Add to Queue
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tweets List/Grid */}
      <div className={cn(
        viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 gap-4' 
          : 'space-y-4'
      )}>
        <AnimatePresence mode="popLayout">
          {filteredTweets.map((tweet, index) => (
            <TweetCard
              key={tweet.id}
              tweet={tweet}
              delay={index * 0.05}
              onApprove={handleApprove}
              onDelete={handleDelete}
              onSchedule={() => console.log('Schedule:', tweet.id)}
              onRegenerate={() => console.log('Regenerate:', tweet.id)}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredTweets.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-charcoal flex items-center justify-center">
            <Filter className="w-8 h-8 text-steel" />
          </div>
          <h3 className="text-lg font-medium text-ivory mb-2">No tweets found</h3>
          <p className="text-silver mb-6">
            {searchQuery 
              ? 'Try adjusting your search query' 
              : 'Generate some tweets or change your filter'}
          </p>
          <Button leftIcon={<Sparkles className="w-4 h-4" />} onClick={handleGenerate}>
            Generate Tweets
          </Button>
        </motion.div>
      )}
    </div>
  );
}
