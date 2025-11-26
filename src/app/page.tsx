'use client';

import { motion } from 'motion/react';
import { Sidebar, Header } from '@/components/layout';
import { 
  DashboardView, 
  TweetsView, 
  TrendsView, 
  ScheduleView, 
  SettingsView 
} from '@/components/views';
import { useTweetForgeStore } from '@/store';

export default function HomePage() {
  const { activeView, sidebarOpen } = useTweetForgeStore();

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'tweets':
        return <TweetsView />;
      case 'trends':
        return <TrendsView />;
      case 'schedule':
        return <ScheduleView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      
      <div 
        className="transition-all duration-300"
        style={{ marginLeft: sidebarOpen ? 240 : 72 }}
      >
        <Header />
        
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="p-6"
        >
          {renderView()}
        </motion.div>
      </div>
    </div>
  );
}
