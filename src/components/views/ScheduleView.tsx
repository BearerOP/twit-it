'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar,
  Clock,
  Plus,
  Trash2,
  Settings,
  Zap
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { ScheduleSlot } from '@/types';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = Array.from({ length: 24 }, (_, i) => i);

const defaultSlots: ScheduleSlot[] = [
  { id: '1', dayOfWeek: 0, hour: 9, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.2 },
  { id: '2', dayOfWeek: 0, hour: 17, minute: 30, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.1 },
  { id: '3', dayOfWeek: 1, hour: 9, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.3 },
  { id: '4', dayOfWeek: 1, hour: 12, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.0 },
  { id: '5', dayOfWeek: 2, hour: 9, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.4 },
  { id: '6', dayOfWeek: 2, hour: 15, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.15 },
  { id: '7', dayOfWeek: 3, hour: 9, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.25 },
  { id: '8', dayOfWeek: 4, hour: 9, minute: 0, timezone: 'Asia/Kolkata', isActive: true, engagementMultiplier: 1.1 },
  { id: '9', dayOfWeek: 4, hour: 18, minute: 0, timezone: 'Asia/Kolkata', isActive: false, engagementMultiplier: 0.9 },
];

// Mock scheduled tweets
const scheduledTweets = [
  { id: '1', content: 'Just shipped a new feature...', scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 2) },
  { id: '2', content: 'Thread on AI coding assistants...', scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 5) },
  { id: '3', content: 'Building in public update...', scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 24) },
];

export function ScheduleView() {
  const [slots, setSlots] = useState<ScheduleSlot[]>(defaultSlots);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [dailyTarget, setDailyTarget] = useState(5);

  const toggleSlot = (dayOfWeek: number, hour: number) => {
    const existingSlot = slots.find(
      (s) => s.dayOfWeek === dayOfWeek && s.hour === hour
    );

    if (existingSlot) {
      setSlots(slots.filter((s) => s.id !== existingSlot.id));
    } else {
      const newSlot: ScheduleSlot = {
        id: `${Date.now()}`,
        dayOfWeek,
        hour,
        minute: 0,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        isActive: true,
        engagementMultiplier: 1.0,
      };
      setSlots([...slots, newSlot]);
    }
  };

  const getSlotForCell = (dayOfWeek: number, hour: number) => {
    return slots.find((s) => s.dayOfWeek === dayOfWeek && s.hour === hour);
  };

  const getEngagementColor = (multiplier: number) => {
    if (multiplier >= 1.3) return 'bg-neon/40 border-neon';
    if (multiplier >= 1.1) return 'bg-electric/40 border-electric';
    if (multiplier >= 1.0) return 'bg-amber/40 border-amber';
    return 'bg-slate/40 border-slate';
  };

  return (
    <div className="space-y-6">
      {/* Settings Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-silver">Daily Tweet Target:</span>
            <div className="flex items-center gap-1 p-1 bg-charcoal border border-slate rounded-lg">
              {[3, 5, 7, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setDailyTarget(num)}
                  className={cn(
                    'px-3 py-1 text-sm rounded transition-colors',
                    dailyTarget === num
                      ? 'bg-electric text-void font-medium'
                      : 'text-silver hover:text-ivory'
                  )}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <Badge variant="electric">
            {slots.filter((s) => s.isActive).length} active slots
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            leftIcon={<Settings className="w-4 h-4" />}
          >
            Auto-Optimize
          </Button>
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Add Custom Slot
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Schedule Grid */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-electric" />
                Weekly Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="min-w-[600px]">
                  {/* Header */}
                  <div className="grid grid-cols-8 gap-1 mb-2">
                    <div className="text-xs text-steel text-center py-2">Time</div>
                    {days.map((day, index) => (
                      <div
                        key={day}
                        className={cn(
                          'text-xs text-center py-2 font-medium rounded',
                          index === new Date().getDay() - 1
                            ? 'bg-electric/20 text-electric'
                            : 'text-silver'
                        )}
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Grid */}
                  <div className="space-y-1">
                    {[6, 9, 12, 15, 18, 21].map((hour) => (
                      <div key={hour} className="grid grid-cols-8 gap-1">
                        <div className="text-xs text-steel text-center py-2 font-mono">
                          {hour.toString().padStart(2, '0')}:00
                        </div>
                        {days.map((_, dayIndex) => {
                          const slot = getSlotForCell(dayIndex, hour);
                          return (
                            <motion.button
                              key={`${dayIndex}-${hour}`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => toggleSlot(dayIndex, hour)}
                              className={cn(
                                'h-10 rounded-lg border transition-all duration-200',
                                slot
                                  ? getEngagementColor(slot.engagementMultiplier)
                                  : 'bg-charcoal border-slate/50 hover:border-electric/50'
                              )}
                            >
                              {slot && (
                                <div className="flex items-center justify-center h-full">
                                  <Zap className="w-3.5 h-3.5" />
                                </div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Legend */}
                  <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate/30">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-neon/40 border border-neon" />
                      <span className="text-xs text-silver">High engagement</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-electric/40 border border-electric" />
                      <span className="text-xs text-silver">Good engagement</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-amber/40 border border-amber" />
                      <span className="text-xs text-silver">Average</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Posts */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-violet" />
                Upcoming Posts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {scheduledTweets.map((tweet, index) => (
                <motion.div
                  key={tweet.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 rounded-lg bg-obsidian border border-slate/30 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-ivory line-clamp-2">
                      {tweet.content}
                    </p>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate rounded">
                      <Trash2 className="w-3.5 h-3.5 text-crimson" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="w-3 h-3 text-steel" />
                    <span className="text-xs text-steel">
                      {tweet.scheduledFor.toLocaleString('en-IN', {
                        weekday: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                  </div>
                </motion.div>
              ))}

              {scheduledTweets.length === 0 && (
                <div className="text-center py-8">
                  <Clock className="w-8 h-8 text-steel mx-auto mb-2" />
                  <p className="text-sm text-silver">No scheduled tweets</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Schedule Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-silver">Active Slots</span>
                <span className="text-sm font-medium text-ivory">
                  {slots.filter((s) => s.isActive).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-silver">Tweets/Week</span>
                <span className="text-sm font-medium text-ivory">
                  {slots.filter((s) => s.isActive).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-silver">Peak Day</span>
                <span className="text-sm font-medium text-neon">Wednesday</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-silver">Avg Engagement</span>
                <span className="text-sm font-medium text-electric">+18%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
