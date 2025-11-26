import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create a demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@tweetforge.com' },
    update: {},
    create: {
      email: 'demo@tweetforge.com',
      name: 'Demo User',
      twitterHandle: '@tweetforge',
      timezone: 'UTC',
    },
  })

  console.log('✓ Created demo user:', user.email)

  // Create user settings
  const settings = await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      preferredTones: ['INFORMATIVE', 'WITTY', 'EDUCATIONAL'],
      excludedTopics: [],
      includeHashtags: true,
      maxHashtags: 3,
      autoApprove: false,
      dailyTweetTarget: 5,
    },
  })

  console.log('✓ Created user settings')

  // Create a default posting schedule
  const schedule = await prisma.schedule.upsert({
    where: { id: 'default-schedule' },
    update: {},
    create: {
      id: 'default-schedule',
      name: 'Default Schedule',
      isDefault: true,
      tweetsPerDay: 5,
      userId: user.id,
    },
  })

  console.log('✓ Created default schedule')

  // Create schedule slots (weekdays at 9am, 1pm, 5pm)
  const slots = [
    { dayOfWeek: 1, hour: 9, minute: 0 }, // Monday 9am
    { dayOfWeek: 1, hour: 13, minute: 0 }, // Monday 1pm
    { dayOfWeek: 1, hour: 17, minute: 0 }, // Monday 5pm
    { dayOfWeek: 3, hour: 9, minute: 0 }, // Wednesday 9am
    { dayOfWeek: 3, hour: 13, minute: 0 }, // Wednesday 1pm
    { dayOfWeek: 5, hour: 9, minute: 0 }, // Friday 9am
    { dayOfWeek: 5, hour: 13, minute: 0 }, // Friday 1pm
  ]

  for (const slot of slots) {
    await prisma.scheduleSlot.upsert({
      where: {
        scheduleId_dayOfWeek_hour_minute: {
          scheduleId: schedule.id,
          dayOfWeek: slot.dayOfWeek,
          hour: slot.hour,
          minute: slot.minute,
        },
      },
      update: {},
      create: {
        scheduleId: schedule.id,
        dayOfWeek: slot.dayOfWeek,
        hour: slot.hour,
        minute: slot.minute,
        isActive: true,
        engagementMultiplier: 1.0,
      },
    })
  }

  console.log('✓ Created schedule slots')

  // Create sample trends
  const now = new Date()
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000) // 24 hours from now

  const trends = [
    {
      topic: 'Next.js 16 Release',
      description: 'Next.js 16 introduces major performance improvements and new features',
      source: 'HACKERNEWS',
      sourceUrl: 'https://news.ycombinator.com',
      trendScore: 92,
      category: 'WEB_DEV',
      relatedTopics: ['React', 'JavaScript', 'Framework'],
      expiresAt,
    },
    {
      topic: 'GPT-5 Rumors',
      description: 'Tech community speculates about OpenAI GPT-5 capabilities',
      source: 'TWITTER',
      sourceUrl: 'https://twitter.com',
      trendScore: 88,
      category: 'AI_ML',
      relatedTopics: ['OpenAI', 'LLM', 'AI'],
      expiresAt,
    },
    {
      topic: 'Rust for Web Assembly',
      description: 'Rust gains popularity for WebAssembly development',
      source: 'GITHUB',
      sourceUrl: 'https://github.com',
      trendScore: 85,
      category: 'WEB_DEV',
      relatedTopics: ['Rust', 'WebAssembly', 'Performance'],
      expiresAt,
    },
    {
      topic: 'Kubernetes Security Update',
      description: 'Critical security patches released for Kubernetes',
      source: 'GITHUB',
      sourceUrl: 'https://github.com',
      trendScore: 78,
      category: 'DEVOPS',
      relatedTopics: ['Kubernetes', 'Security', 'Cloud'],
      expiresAt,
    },
    {
      topic: 'Startup Funding AI Tools',
      description: 'Record funding for AI developer tools startups',
      source: 'PRODUCTHUNT',
      sourceUrl: 'https://producthunt.com',
      trendScore: 82,
      category: 'STARTUP',
      relatedTopics: ['Funding', 'AI', 'DevTools'],
      expiresAt,
    },
  ]

  for (const trend of trends) {
    await prisma.trend.create({ data: trend })
  }

  console.log(`✓ Created ${trends.length} sample trends`)

  // Create sample tweets
  const sampleTweets = [
    {
      content:
        '🚀 Next.js 16 just dropped and the performance improvements are insane!\n\nKey highlights:\n• 40% faster build times\n• Improved streaming\n• Better caching\n\nTime to upgrade your stack.',
      tone: 'INFORMATIVE',
      topic: 'Next.js 16',
      hashtags: ['NextJS', 'WebDev', 'React'],
      engagementScore: 85,
      status: 'DRAFT',
      userId: user.id,
    },
    {
      content:
        'Me: "I\'ll just quickly test this new framework"\n\n*6 hours later*\n\nMe: "I\'ve rewritten my entire app" 😅\n\nEvery. Single. Time.',
      tone: 'WITTY',
      topic: 'Developer Life',
      hashtags: ['DevLife', 'Programming', 'TechTwitter'],
      engagementScore: 90,
      status: 'APPROVED',
      userId: user.id,
    },
    {
      content:
        'Hot take: The best code is the code you don\'t write.\n\nBefore adding a new feature, ask:\n1. Does it solve a real problem?\n2. Can existing code handle it?\n3. Is the complexity worth it?\n\nSimplicity wins.',
      tone: 'THOUGHT_LEADER',
      topic: 'Software Engineering',
      hashtags: ['CodingWisdom', 'SoftwareEngineering', 'Tech'],
      engagementScore: 87,
      status: 'SCHEDULED',
      scheduledFor: new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
      userId: user.id,
    },
  ]

  for (const tweet of sampleTweets) {
    await prisma.tweet.create({ data: tweet as any })
  }

  console.log(`✓ Created ${sampleTweets.length} sample tweets`)

  console.log('✅ Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
