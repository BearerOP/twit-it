'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User,
  Bell,
  Palette,
  Shield,
  Zap,
  Twitter,
  Key,
  Globe,
  Save
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useTweetForgeStore } from '@/store';
import type { TweetTone } from '@/types';

const toneOptions: { value: TweetTone; label: string; description: string }[] = [
  { value: 'informative', label: 'Informative', description: 'Educational and fact-based content' },
  { value: 'witty', label: 'Witty', description: 'Clever and humorous takes' },
  { value: 'thought-leader', label: 'Thought Leader', description: 'Opinionated and insightful' },
  { value: 'controversial', label: 'Controversial', description: 'Bold takes that spark discussion' },
  { value: 'educational', label: 'Educational', description: 'How-tos and tutorials' },
];

const timezones = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function SettingsView() {
  const { settings, updateSettings } = useTweetForgeStore();
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'api' | 'notifications'>('profile');

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  const toggleTone = (tone: TweetTone) => {
    const currentTones = settings.preferredTones;
    if (currentTones.includes(tone)) {
      updateSettings({ preferredTones: currentTones.filter((t) => t !== tone) });
    } else {
      updateSettings({ preferredTones: [...currentTones, tone] });
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-charcoal border border-slate rounded-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                activeTab === tab.id
                  ? 'bg-electric text-void'
                  : 'text-silver hover:text-ivory hover:bg-slate'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Twitter className="w-5 h-5 text-twitter" />
                Twitter Connection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-obsidian border border-slate/30">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-twitter/20 flex items-center justify-center">
                    <Twitter className="w-6 h-6 text-twitter" />
                  </div>
                  <div>
                    <p className="font-medium text-ivory">Not Connected</p>
                    <p className="text-sm text-silver">Connect to enable auto-posting</p>
                  </div>
                </div>
                <Button leftIcon={<Twitter className="w-4 h-4" />}>
                  Connect Twitter
                </Button>
              </div>

              <Input
                label="Twitter Handle"
                placeholder="@yourusername"
                value={settings.twitterHandle}
                onChange={(e) => updateSettings({ twitterHandle: e.target.value })}
                leftIcon={<span className="text-silver">@</span>}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-electric" />
                Timezone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={settings.timezone}
                onChange={(e) => updateSettings({ timezone: e.target.value })}
                className="w-full bg-charcoal border border-slate rounded-lg px-4 py-2.5 text-ivory focus:outline-none focus:border-electric"
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <p className="text-xs text-silver mt-2">
                All scheduled times will be shown in this timezone
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Preferences */}
      {activeTab === 'preferences' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber" />
                Content Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Daily Target */}
              <div>
                <label className="block text-sm font-medium text-pearl mb-3">
                  Daily Tweet Target
                </label>
                <div className="flex items-center gap-2">
                  {[3, 5, 7, 10].map((num) => (
                    <button
                      key={num}
                      onClick={() => updateSettings({ dailyTweetTarget: num })}
                      className={cn(
                        'px-6 py-2.5 rounded-lg border text-sm font-medium transition-all',
                        settings.dailyTweetTarget === num
                          ? 'bg-electric text-void border-electric'
                          : 'bg-charcoal border-slate text-silver hover:border-silver'
                      )}
                    >
                      {num} tweets
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Tones */}
              <div>
                <label className="block text-sm font-medium text-pearl mb-3">
                  Preferred Tweet Tones
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {toneOptions.map((tone) => (
                    <button
                      key={tone.value}
                      onClick={() => toggleTone(tone.value)}
                      className={cn(
                        'p-4 rounded-lg border text-left transition-all',
                        settings.preferredTones.includes(tone.value)
                          ? 'bg-electric/10 border-electric'
                          : 'bg-charcoal border-slate hover:border-silver'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-ivory">{tone.label}</span>
                        {settings.preferredTones.includes(tone.value) && (
                          <Badge variant="electric" size="sm">Active</Badge>
                        )}
                      </div>
                      <p className="text-xs text-silver">{tone.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Hashtags */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-obsidian border border-slate/30">
                <div>
                  <p className="font-medium text-ivory">Include Hashtags</p>
                  <p className="text-sm text-silver">Add relevant hashtags to generated tweets</p>
                </div>
                <button
                  onClick={() => updateSettings({ includeHashtags: !settings.includeHashtags })}
                  className={cn(
                    'relative w-12 h-6 rounded-full transition-colors',
                    settings.includeHashtags ? 'bg-electric' : 'bg-slate'
                  )}
                >
                  <motion.div
                    animate={{ x: settings.includeHashtags ? 24 : 2 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white"
                  />
                </button>
              </div>

              {settings.includeHashtags && (
                <div>
                  <label className="block text-sm font-medium text-pearl mb-2">
                    Max Hashtags per Tweet
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={() => updateSettings({ maxHashtags: num })}
                        className={cn(
                          'w-10 h-10 rounded-lg border text-sm font-medium transition-all',
                          settings.maxHashtags === num
                            ? 'bg-electric text-void border-electric'
                            : 'bg-charcoal border-slate text-silver hover:border-silver'
                        )}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Auto Approve */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-obsidian border border-slate/30">
                <div>
                  <p className="font-medium text-ivory">Auto-Approve Tweets</p>
                  <p className="text-sm text-silver">Automatically approve AI-generated tweets</p>
                </div>
                <button
                  onClick={() => updateSettings({ autoApprove: !settings.autoApprove })}
                  className={cn(
                    'relative w-12 h-6 rounded-full transition-colors',
                    settings.autoApprove ? 'bg-electric' : 'bg-slate'
                  )}
                >
                  <motion.div
                    animate={{ x: settings.autoApprove ? 24 : 2 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white"
                  />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* API Keys */}
      {activeTab === 'api' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber" />
                API Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-amber/10 border border-amber/30">
                <p className="text-sm text-amber">
                  <strong>Note:</strong> API keys are required for full functionality including 
                  trend fetching and auto-posting. Store them securely.
                </p>
              </div>

              <Input
                label="Twitter API Key"
                placeholder="Enter your Twitter API key"
                type="password"
                helperText="Required for posting tweets"
              />

              <Input
                label="Twitter API Secret"
                placeholder="Enter your Twitter API secret"
                type="password"
              />

              <Input
                label="OpenAI API Key (Optional)"
                placeholder="Enter your OpenAI API key"
                type="password"
                helperText="For AI-powered tweet generation"
              />

              <Input
                label="Anthropic API Key (Optional)"
                placeholder="Enter your Anthropic API key"
                type="password"
                helperText="Alternative AI provider"
              />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Notifications */}
      {activeTab === 'notifications' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-violet" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { id: 'tweet_posted', label: 'Tweet Posted', description: 'When a scheduled tweet is posted' },
                { id: 'new_trends', label: 'New Trends', description: 'When new trending topics are found' },
                { id: 'engagement', label: 'Engagement Alerts', description: 'When tweets get high engagement' },
                { id: 'weekly_report', label: 'Weekly Report', description: 'Summary of your weekly performance' },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-obsidian border border-slate/30"
                >
                  <div>
                    <p className="font-medium text-ivory">{item.label}</p>
                    <p className="text-sm text-silver">{item.description}</p>
                  </div>
                  <button
                    className="relative w-12 h-6 rounded-full bg-electric transition-colors"
                  >
                    <motion.div
                      animate={{ x: 24 }}
                      className="absolute top-1 w-4 h-4 rounded-full bg-white"
                    />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          leftIcon={<Save className="w-4 h-4" />}
          onClick={handleSave}
          isLoading={isSaving}
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}
