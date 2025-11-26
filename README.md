# TweetForge 🔥

AI-powered Twitter growth platform for tech content creators. Generate engaging tweets, schedule at optimal times, and grow your audience on autopilot.

![TweetForge Dashboard](docs/dashboard-preview.png)

## Features

- 🤖 **AI Tweet Generation** - Generate engaging tech tweets with multiple tones (informative, witty, thought-leader, etc.)
- 📊 **Trend Analysis** - Aggregate trending topics from Twitter, Hacker News, Product Hunt, GitHub, and more
- 📅 **Smart Scheduling** - Schedule tweets at optimal times based on engagement data
- 📈 **Analytics Dashboard** - Track your growth and engagement metrics
- 🔄 **Auto-posting** - Automatically post approved tweets at scheduled times
- 🎨 **Modern UI** - Beautiful dark theme with smooth animations

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **Animations**: Motion (Framer Motion)
- **State Management**: Zustand
- **Database**: PostgreSQL with Prisma ORM
- **AI Integration**: OpenAI/Anthropic APIs
- **Scheduling**: Upstash QStash / BullMQ

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- Twitter Developer Account (for API access)
- OpenAI or Anthropic API key (for AI generation)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/tweetforge.git
   cd tweetforge
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   - `DATABASE_URL` - PostgreSQL connection string
   - `TWITTER_API_KEY` - Your Twitter API key
   - `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` - For AI generation

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
tweetforge/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Main dashboard
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   ├── layout/            # Layout components
│   │   ├── dashboard/         # Dashboard-specific components
│   │   └── views/             # View components for each section
│   ├── lib/
│   │   ├── services/          # Business logic services
│   │   └── utils.ts           # Utility functions
│   ├── store/                 # Zustand store
│   └── types/                 # TypeScript type definitions
├── prisma/
│   └── schema.prisma          # Database schema
└── public/                    # Static assets
```

## API Routes

### Tweet Generation
```
POST /api/generate
```
Generate AI-powered tweets based on topics or trends.

**Request Body:**
```json
{
  "topic": "React 19",
  "tone": "informative",
  "count": 5,
  "includeHashtags": true,
  "maxHashtags": 3
}
```

### Trends
```
GET /api/trends
GET /api/trends?source=hackernews
GET /api/trends?category=ai-ml
GET /api/trends?q=react
```
Fetch trending tech topics from various sources.

## Customization

### Adding New Trend Sources

1. Create a new fetcher function in `src/lib/services/trend-fetcher.ts`
2. Add the source to the `TrendSource` type in `src/types/index.ts`
3. Include it in the `fetchAllTrends` function

### Customizing Tweet Tones

Edit the `tonePrompts` in `src/lib/services/tweet-generator.ts` to adjust the AI prompts for each tone.

## Mobile App

This project is designed to be easily portable to React Native. The architecture uses:

- Zustand for state management (works in React Native)
- Shared TypeScript types
- API-first backend design

To create the mobile app:
1. Create a new React Native project in `apps/mobile`
2. Reuse the store, types, and API services
3. Build native UI components

## Deployment

### Vercel (Recommended)

```bash
vercel deploy
```

### Docker

```bash
docker build -t tweetforge .
docker run -p 3000:3000 tweetforge
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `TWITTER_API_KEY` | Twitter API v2 key | Yes (for posting) |
| `TWITTER_API_SECRET` | Twitter API secret | Yes (for posting) |
| `OPENAI_API_KEY` | OpenAI API key | Optional |
| `ANTHROPIC_API_KEY` | Anthropic API key | Optional |
| `REDIS_URL` | Redis connection string | Optional |
| `NEXTAUTH_SECRET` | NextAuth.js secret | Yes |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Motion](https://motion.dev/) - Animation library
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [Prisma](https://www.prisma.io/) - Database ORM

---

Built with ❤️ for the tech Twitter community
