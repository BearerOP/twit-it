import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

// Class name utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Format date for display
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  if (isToday(d)) {
    return `Today at ${format(d, 'h:mm a')}`;
  }
  if (isYesterday(d)) {
    return `Yesterday at ${format(d, 'h:mm a')}`;
  }
  return format(d, 'MMM d, yyyy h:mm a');
}

// Format relative time
export function formatRelativeTime(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

// Truncate text
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

// Calculate tweet character count (Twitter counts some chars differently)
export function getTweetLength(text: string): number {
  // URLs count as 23 characters
  const urlRegex = /https?:\/\/[^\s]+/g;
  const urls = text.match(urlRegex) || [];
  let length = text.length;
  
  urls.forEach((url) => {
    length = length - url.length + 23;
  });
  
  return length;
}

// Check if tweet is valid length
export function isValidTweetLength(text: string): boolean {
  return getTweetLength(text) <= 280;
}

// Extract hashtags from text
export function extractHashtags(text: string): string[] {
  const hashtagRegex = /#\w+/g;
  return text.match(hashtagRegex) || [];
}

// Calculate engagement score (mock calculation)
export function calculateEngagementScore(
  impressions: number,
  engagements: number
): number {
  if (impressions === 0) return 0;
  return Math.round((engagements / impressions) * 100 * 10) / 10;
}

// Get optimal posting times (placeholder - would be replaced with actual algorithm)
export function getOptimalPostingTimes(timezone: string): { hour: number; day: number; score: number }[] {
  // Based on general Twitter engagement patterns
  return [
    { hour: 9, day: 1, score: 0.85 },  // Monday 9 AM
    { hour: 12, day: 1, score: 0.82 }, // Monday 12 PM
    { hour: 9, day: 2, score: 0.88 },  // Tuesday 9 AM
    { hour: 15, day: 2, score: 0.84 }, // Tuesday 3 PM
    { hour: 9, day: 3, score: 0.90 },  // Wednesday 9 AM
    { hour: 12, day: 3, score: 0.87 }, // Wednesday 12 PM
    { hour: 9, day: 4, score: 0.86 },  // Thursday 9 AM
    { hour: 14, day: 4, score: 0.83 }, // Thursday 2 PM
    { hour: 9, day: 5, score: 0.80 },  // Friday 9 AM
  ];
}

// Format number with K/M suffix
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

// Sleep utility
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Color for trend category
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'ai-ml': 'text-violet',
    'web-dev': 'text-electric',
    'mobile': 'text-neon',
    'blockchain': 'text-amber',
    'devops': 'text-crimson',
    'security': 'text-red-500',
    'startup': 'text-emerald-400',
    'general': 'text-silver',
  };
  return colors[category] || 'text-silver';
}

// Get status badge color
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-steel text-silver',
    approved: 'bg-neon/20 text-neon',
    scheduled: 'bg-electric/20 text-electric',
    posted: 'bg-violet/20 text-violet',
    failed: 'bg-crimson/20 text-crimson',
  };
  return colors[status] || 'bg-steel text-silver';
}
