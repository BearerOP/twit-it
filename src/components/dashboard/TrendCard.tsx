'use client';

import { motion } from 'motion/react';
import { ExternalLink, Sparkles, TrendingUp } from 'lucide-react';
import { Button, CategoryBadge } from '@/components/ui';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { TechTrend } from '@/types';

interface TrendCardProps {
  trend: TechTrend;
  onGenerateTweet?: (trend: TechTrend) => void;
  delay?: number;
}

const sourceIcons: Record<string, string> = {
  twitter: '𝕏',
  hackernews: 'Y',
  producthunt: 'P',
  github: '',
  techcrunch: 'TC',
  reddit: 'r/',
};

export function TrendCard({ trend, onGenerateTweet, delay = 0 }: TrendCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group relative bg-charcoal border border-slate/50 rounded-xl p-4 hover:border-electric/30 transition-all duration-300"
    >
      {/* Trend Score Indicator */}
      <div className="absolute top-4 right-4">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-r from-electric/20 to-violet/20 border border-electric/30">
          <TrendingUp className="w-3.5 h-3.5 text-electric" />
          <span className="text-xs font-mono text-electric font-semibold">
            {trend.trendScore}
          </span>
        </div>
      </div>

      {/* Source Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-mono text-steel bg-slate/50 px-2 py-0.5 rounded">
          {sourceIcons[trend.source] || trend.source}
        </span>
        <CategoryBadge category={trend.category} />
      </div>

      {/* Title */}
      <h3 className="text-ivory font-medium text-lg leading-tight pr-16 group-hover:text-electric transition-colors">
        {trend.topic}
      </h3>

      {/* Description */}
      <p className="text-silver text-sm mt-2 line-clamp-2">
        {trend.description}
      </p>

      {/* Related Topics */}
      {trend.relatedTopics.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {trend.relatedTopics.slice(0, 3).map((topic) => (
            <span
              key={topic}
              className="text-xs text-steel bg-slate/50 px-2 py-0.5 rounded hover:text-silver cursor-pointer transition-colors"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate/30">
        <span className="text-xs text-steel">
          {formatRelativeTime(trend.fetchedAt)}
        </span>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => window.open(trend.sourceUrl, '_blank')}
            leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
          >
            Source
          </Button>
          <Button
            size="sm"
            onClick={() => onGenerateTweet?.(trend)}
            leftIcon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Generate Tweet
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
