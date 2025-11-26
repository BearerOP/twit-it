'use client';

import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  TrendingUp, 
  Calendar, 
  Settings,
  ChevronLeft,
  Zap,
  Twitter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTweetForgeStore } from '@/store';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tweets', label: 'Tweets', icon: MessageSquare },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, activeView, setActiveView } = useTweetForgeStore();

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 240 : 72 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-0 h-screen bg-obsidian border-r border-slate/50 z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate/50">
        <motion.div 
          className="flex items-center gap-3"
          animate={{ opacity: sidebarOpen ? 1 : 0 }}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric to-violet flex items-center justify-center">
            <Zap className="w-5 h-5 text-void" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-display font-bold text-lg text-ivory"
              >
                TweetForge
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
        
        {!sidebarOpen && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric to-violet flex items-center justify-center mx-auto">
            <Zap className="w-5 h-5 text-void" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                    'hover:bg-charcoal group',
                    isActive && 'bg-charcoal border border-electric/30'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-5 h-5 shrink-0 transition-colors',
                      isActive ? 'text-electric' : 'text-silver group-hover:text-ivory'
                    )}
                  />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className={cn(
                          'text-sm font-medium whitespace-nowrap',
                          isActive ? 'text-ivory' : 'text-silver group-hover:text-ivory'
                        )}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 w-1 h-6 bg-electric rounded-r-full"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Twitter Connect */}
      <div className="p-3 border-t border-slate/50">
        <button
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
            'bg-twitter/10 border border-twitter/30 hover:bg-twitter/20 transition-colors'
          )}
        >
          <Twitter className="w-5 h-5 text-twitter shrink-0" />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="text-sm font-medium text-twitter whitespace-nowrap"
              >
                Connect Twitter
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 bg-charcoal border border-slate rounded-full flex items-center justify-center hover:border-electric transition-colors"
      >
        <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }}>
          <ChevronLeft className="w-4 h-4 text-silver" />
        </motion.div>
      </button>
    </motion.aside>
  );
}
