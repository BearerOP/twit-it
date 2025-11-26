'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  RefreshCw, 
  Filter,
  TrendingUp,
  Clock,
  Zap
} from 'lucide-react';
import { TrendCard } from '@/components/dashboard';
import { Button, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { TechTrend, TechCategory, TrendSource } from '@/types';

// Extended mock data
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
  {
    id: '4',
    topic: 'Solana Mobile Chapter 2',
    description: 'Second generation crypto-native smartphone announced with improved specs and lower price',
    source: 'twitter',
    sourceUrl: 'https://twitter.com',
    trendScore: 79,
    category: 'blockchain',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 150),
    relatedTopics: ['Solana', 'Mobile', 'Web3'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '5',
    topic: 'React 19 RC Features',
    description: 'React 19 Release Candidate brings Actions, useFormStatus, and improved Suspense',
    source: 'hackernews',
    sourceUrl: 'https://news.ycombinator.com',
    trendScore: 91,
    category: 'web-dev',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 180),
    relatedTopics: ['React', 'Frontend', 'JavaScript'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '6',
    topic: 'Kubernetes 1.30 Release',
    description: 'Major Kubernetes update includes improved security defaults and new networking features',
    source: 'github',
    sourceUrl: 'https://github.com',
    trendScore: 74,
    category: 'devops',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 200),
    relatedTopics: ['K8s', 'Cloud Native', 'Infrastructure'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '7',
    topic: 'Apple Vision Pro SDK Updates',
    description: 'New visionOS 2.0 SDK enables hand tracking improvements and enterprise features',
    source: 'producthunt',
    sourceUrl: 'https://producthunt.com',
    trendScore: 76,
    category: 'mobile',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 220),
    relatedTopics: ['Apple', 'VR/AR', 'Spatial Computing'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    id: '8',
    topic: 'OpenAI GPT-5 Rumors',
    description: 'Industry insiders hint at GPT-5 capabilities including improved reasoning and multimodal support',
    source: 'reddit',
    sourceUrl: 'https://reddit.com',
    trendScore: 88,
    category: 'ai-ml',
    fetchedAt: new Date(Date.now() - 1000 * 60 * 240),
    relatedTopics: ['OpenAI', 'LLMs', 'AGI'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
];

const categoryFilters: { value: TechCategory | 'all'; label: string; color: string }[] = [
  { value: 'all', label: 'All', color: 'text-ivory' },
  { value: 'ai-ml', label: 'AI/ML', color: 'text-violet' },
  { value: 'web-dev', label: 'Web Dev', color: 'text-electric' },
  { value: 'mobile', label: 'Mobile', color: 'text-neon' },
  { value: 'blockchain', label: 'Blockchain', color: 'text-amber' },
  { value: 'devops', label: 'DevOps', color: 'text-crimson' },
  { value: 'startup', label: 'Startup', color: 'text-emerald-400' },
];

const sourceFilters: { value: TrendSource | 'all'; label: string }[] = [
  { value: 'all', label: 'All Sources' },
  { value: 'twitter', label: '𝕏 Twitter' },
  { value: 'hackernews', label: 'Hacker News' },
  { value: 'producthunt', label: 'Product Hunt' },
  { value: 'github', label: 'GitHub' },
  { value: 'reddit', label: 'Reddit' },
];

export function TrendsView() {
  const [trends] = useState<TechTrend[]>(mockTrends);
  const [activeCategory, setActiveCategory] = useState<TechCategory | 'all'>('all');
  const [activeSource, setActiveSource] = useState<TrendSource | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'score' | 'time'>('score');

  const filteredTrends = trends
    .filter((trend) => {
      const matchesCategory = activeCategory === 'all' || trend.category === activeCategory;
      const matchesSource = activeSource === 'all' || trend.source === activeSource;
      return matchesCategory && matchesSource;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.trendScore - a.trendScore;
      return new Date(b.fetchedAt).getTime() - new Date(a.fetchedAt).getTime();
    });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const handleGenerateTweet = (trend: TechTrend) => {
    console.log('Generating tweet for trend:', trend.topic);
    // This would trigger the tweet generation flow
  };

  return (
    <div className="space-y-6">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-charcoal border border-slate/50"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-electric/20">
              <TrendingUp className="w-5 h-5 text-electric" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-ivory">{trends.length}</p>
              <p className="text-xs text-silver">Active Trends</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-xl bg-charcoal border border-slate/50"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet/20">
              <Zap className="w-5 h-5 text-violet" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-ivory">
                {trends.filter(t => t.category === 'ai-ml').length}
              </p>
              <p className="text-xs text-silver">AI/ML Trends</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-xl bg-charcoal border border-slate/50"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-neon/20">
              <Clock className="w-5 h-5 text-neon" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-ivory">15m</p>
              <p className="text-xs text-silver">Last Updated</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-charcoal border border-slate/50"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber/20">
              <Filter className="w-5 h-5 text-amber" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-ivory">6</p>
              <p className="text-xs text-silver">Sources Active</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        {/* Category Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {categoryFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveCategory(filter.value)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-lg border transition-all',
                activeCategory === filter.value
                  ? 'bg-charcoal border-electric text-ivory'
                  : 'bg-transparent border-slate text-silver hover:border-silver'
              )}
            >
              <span className={activeCategory === filter.value ? filter.color : ''}>
                {filter.label}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Source Filter */}
          <select
            value={activeSource}
            onChange={(e) => setActiveSource(e.target.value as TrendSource | 'all')}
            className="bg-charcoal border border-slate rounded-lg px-3 py-2 text-sm text-ivory focus:outline-none focus:border-electric"
          >
            {sourceFilters.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>

          {/* Sort Toggle */}
          <div className="flex items-center gap-1 p-1 bg-charcoal border border-slate rounded-lg">
            <button
              onClick={() => setSortBy('score')}
              className={cn(
                'px-3 py-1.5 text-sm rounded-md transition-colors',
                sortBy === 'score'
                  ? 'bg-electric text-void font-medium'
                  : 'text-silver hover:text-ivory'
              )}
            >
              By Score
            </button>
            <button
              onClick={() => setSortBy('time')}
              className={cn(
                'px-3 py-1.5 text-sm rounded-md transition-colors',
                sortBy === 'time'
                  ? 'bg-electric text-void font-medium'
                  : 'text-silver hover:text-ivory'
              )}
            >
              By Time
            </button>
          </div>

          {/* Refresh */}
          <Button
            variant="secondary"
            leftIcon={<RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />}
            onClick={handleRefresh}
            isLoading={isRefreshing}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Trends Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrends.map((trend, index) => (
          <TrendCard
            key={trend.id}
            trend={trend}
            delay={index * 0.05}
            onGenerateTweet={handleGenerateTweet}
          />
        ))}
      </div>

      {filteredTrends.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-charcoal flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-steel" />
          </div>
          <h3 className="text-lg font-medium text-ivory mb-2">No trends found</h3>
          <p className="text-silver mb-6">
            Try adjusting your filters or refresh to get the latest trends
          </p>
          <Button leftIcon={<RefreshCw className="w-4 h-4" />} onClick={handleRefresh}>
            Refresh Trends
          </Button>
        </motion.div>
      )}
    </div>
  );
}
