'use client';

import { Bell, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui';
import { useTweetForgeStore } from '@/store';

const viewTitles: Record<string, { title: string; description: string }> = {
  dashboard: {
    title: 'Dashboard',
    description: 'Overview of your Twitter growth',
  },
  tweets: {
    title: 'Tweet Queue',
    description: 'Manage your generated and scheduled tweets',
  },
  trends: {
    title: 'Tech Trends',
    description: 'Latest trending topics in tech',
  },
  schedule: {
    title: 'Posting Schedule',
    description: 'Configure your optimal posting times',
  },
  settings: {
    title: 'Settings',
    description: 'Configure your preferences',
  },
};

export function Header() {
  const { activeView, sidebarOpen } = useTweetForgeStore();
  const viewInfo = viewTitles[activeView];

  return (
    <header
      className="h-16 border-b border-slate/50 bg-obsidian/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40"
      style={{ marginLeft: sidebarOpen ? 240 : 72 }}
    >
      <div>
        <h1 className="text-xl font-display font-semibold text-ivory">
          {viewInfo.title}
        </h1>
        <p className="text-sm text-silver">{viewInfo.description}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel" />
          <input
            type="text"
            placeholder="Search..."
            className="w-64 bg-charcoal border border-slate rounded-lg pl-10 pr-4 py-2 text-sm text-ivory placeholder:text-steel focus:outline-none focus:border-electric transition-colors"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-charcoal transition-colors">
          <Bell className="w-5 h-5 text-silver" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-electric rounded-full" />
        </button>

        {/* Quick Action */}
        <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
          Generate Tweets
        </Button>
      </div>
    </header>
  );
}
