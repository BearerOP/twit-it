'use client';

import { motion } from 'motion/react';
import { 
  Copy, 
  Edit3, 
  Trash2, 
  Calendar, 
  Check, 
  RefreshCw,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { useState } from 'react';
import { Button, StatusBadge, CategoryBadge } from '@/components/ui';
import { cn, formatRelativeTime, getTweetLength } from '@/lib/utils';
import type { Tweet } from '@/types';

interface TweetCardProps {
  tweet: Tweet;
  onApprove?: (id: string) => void;
  onDelete?: (id: string) => void;
  onSchedule?: (id: string) => void;
  onRegenerate?: (id: string) => void;
  onEdit?: (id: string) => void;
  delay?: number;
}

export function TweetCard({
  tweet,
  onApprove,
  onDelete,
  onSchedule,
  onRegenerate,
  onEdit,
  delay = 0,
}: TweetCardProps) {
  const [copied, setCopied] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const charCount = getTweetLength(tweet.content);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tweet.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group relative bg-charcoal border border-slate/50 rounded-xl overflow-hidden hover:border-electric/30 transition-all duration-300"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate/30">
        <div className="flex items-center gap-2">
          <StatusBadge status={tweet.status} />
          <CategoryBadge category={tweet.topic} />
        </div>
        
        <div className="flex items-center gap-2 text-xs text-steel">
          <span>{formatRelativeTime(tweet.generatedAt)}</span>
          
          {/* Actions Menu */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: showActions ? 1 : 0 }}
            className="flex items-center gap-1"
          >
            <button
              onClick={() => onEdit?.(tweet.id)}
              className="p-1.5 rounded-md hover:bg-slate transition-colors"
              title="Edit"
            >
              <Edit3 className="w-3.5 h-3.5 text-silver hover:text-ivory" />
            </button>
            <button
              onClick={() => onDelete?.(tweet.id)}
              className="p-1.5 rounded-md hover:bg-slate transition-colors"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5 text-silver hover:text-crimson" />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4">
        <p className="text-ivory leading-relaxed whitespace-pre-wrap">
          {tweet.content}
        </p>
        
        {/* Hashtags */}
        {tweet.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tweet.hashtags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-electric hover:text-electric-dim cursor-pointer"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3 bg-obsidian/50 border-t border-slate/30">
        {/* Character count */}
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'text-xs font-mono',
              charCount > 280
                ? 'text-crimson'
                : charCount > 250
                ? 'text-amber'
                : 'text-silver'
            )}
          >
            {charCount}/280
          </span>
          
          {/* Engagement score indicator */}
          <div className="flex items-center gap-1.5">
            <div className="w-16 h-1.5 bg-slate rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${tweet.engagementScore}%` }}
                transition={{ duration: 0.8, delay: delay + 0.2 }}
                className={cn(
                  'h-full rounded-full',
                  tweet.engagementScore > 70
                    ? 'bg-neon'
                    : tweet.engagementScore > 40
                    ? 'bg-amber'
                    : 'bg-crimson'
                )}
              />
            </div>
            <span className="text-xs text-steel">{tweet.engagementScore}%</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCopy}
            leftIcon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          
          {tweet.status === 'draft' && (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onRegenerate?.(tweet.id)}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Regenerate
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onSchedule?.(tweet.id)}
                leftIcon={<Calendar className="w-3.5 h-3.5" />}
              >
                Schedule
              </Button>
              <Button
                size="sm"
                onClick={() => onApprove?.(tweet.id)}
                leftIcon={<Check className="w-3.5 h-3.5" />}
              >
                Approve
              </Button>
            </>
          )}
          
          {tweet.status === 'posted' && tweet.sourceUrl && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => window.open(tweet.sourceUrl, '_blank')}
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              View
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
