# Phase 2: Database Setup - Complete Guide (Prisma 6)

## Overview

Phase 2 implements persistent storage with PostgreSQL and Prisma 6 (stable) using a clean repository pattern. All tweets and trends are now stored in the database instead of being ephemeral.

## Quick Setup

```bash
bash setup-prisma6.sh
```

Or manually:

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

---

## What Was Built

### 1. Database Layer

#### Prisma Client Singleton
- **File**: [src/lib/db/prisma.ts](src/lib/db/prisma.ts)
- Prevents multiple instances in development (hot reload issue)
- Includes health check function
- Proper logging in development mode
- **Prisma 6** - Stable and production-ready

#### Repository Pattern
- **Base Repository**: [src/lib/db/repositories/base-repository.ts](src/lib/db/repositories/base-repository.ts)
  - Abstract base class with common CRUD operations
  - `findById()`, `findAll()`, `create()`, `update()`, `delete()`, `count()`, `exists()`

- **Tweet Repository**: [src/lib/db/repositories/tweet-repository.ts](src/lib/db/repositories/tweet-repository.ts)
  - `createTweet()` - Save generated tweets
  - `findByUserId()` - Get user's tweets with filters
  - `findByStatus()` - Filter by DRAFT, APPROVED, SCHEDULED, etc.
  - `findReadyToPost()` - Get scheduled tweets ready to publish
  - `updateStatus()`, `scheduleTweet()`, `markAsPosted()`, `markAsFailed()`
  - `getStats()` - Tweet statistics per user
  - `deleteOldDrafts()` - Cleanup utility

- **Trend Repository**: [src/lib/db/repositories/trend-repository.ts](src/lib/db/repositories/trend-repository.ts)
  - `createTrend()` - Save individual trend
  - `bulkCreateTrends()` - Upsert multiple trends (avoids duplicates)
  - `findActive()` - Get non-expired trends
  - `findBySource()`, `findByCategory()` - Filtered queries
  - `findTopTrends()` - Highest scoring trends
  - `search()` - Keyword search in topics/descriptions
  - `deleteExpired()` - Cleanup old trends
  - `getStats()` - Trend analytics

### 2. Database Seed File

- **File**: [prisma/seed.ts](prisma/seed.ts)
- Creates demo user with email: `demo@tweetforge.com`
- Sets up user settings and posting schedule
- Creates 5 sample trends across different categories
- Generates 3 sample tweets (DRAFT, APPROVED, SCHEDULED)
- Idempotent - can run multiple times safely

### 3. Updated API Routes

#### `/api/tweets` - [src/app/api/tweets/route.ts](src/app/api/tweets/route.ts)
- **GET**: Fetch tweets from database with status/limit filters
- **POST**:
  - Generate tweets with AI → Save to database
  - Support batch generation
  - Link tweets to source trends
- **PATCH**: Update tweet content, status, schedule time
- **DELETE**: Remove tweets from database

#### `/api/trends` - [src/app/api/trends/route.ts](src/app/api/trends/route.ts)
- **GET**: Fetch trends from database with filters
- **POST**: Fetch fresh trends from external APIs → Save to database
- **DELETE**: Clean up expired trends

### 4. Package Configuration

**[package.json](package.json)**
```json
{
  "dependencies": {
    "@prisma/client": "^6.0.1",
    "prisma": "^6.0.1"
  },
  "scripts": {
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio",
    "db:reset": "prisma migrate reset"
  }
}
```

---

## Setup Instructions

### Step 1: Set Up PostgreSQL

You have three options:

#### Option A: Neon (Recommended - Already Configured!)
Your `.env.local` already has:
```bash
DATABASE_URL="postgresql://neondb_owner:...@ep-orange-fog-adalv7rt-pooler.c-2.us-east-1.aws.neon.tech/tweet-forge?sslmode=require"
```

#### Option B: Local PostgreSQL
```bash
brew install postgresql@16
brew services start postgresql@16
createdb tweetforge

# Update .env.local
DATABASE_URL="postgresql://YOUR_USERNAME@localhost:5432/tweetforge"
```

#### Option C: Docker
```bash
docker run --name tweetforge-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=tweetforge \
  -p 5432:5432 -d postgres:16

# Update .env.local
DATABASE_URL="postgresql://postgres:password@localhost:5432/tweetforge"
```

### Step 2: Run Setup

```bash
bash setup-prisma6.sh
```

This will:
1. Install dependencies (Prisma 6)
2. Generate Prisma Client
3. Push schema to database
4. Seed with demo data

### Step 3: Verify

```bash
npm run db:studio
```

Opens Prisma Studio at `http://localhost:5555` to browse your data.

---

## Testing the Database Integration

### Test 1: Fetch Tweets

```bash
curl http://localhost:3000/api/tweets
```

### Test 2: Generate & Save Tweet

```bash
curl -X POST http://localhost:3000/api/tweets \
  -H "Content-Type: application/json" \
  -d '{
    "action": "generate",
    "topic": "Next.js",
    "tone": "informative",
    "includeHashtags": true
  }'
```

### Test 3: Fetch Trends

```bash
curl http://localhost:3000/api/trends
```

### Test 4: Refresh Trends

```bash
curl -X POST http://localhost:3000/api/trends
```

---

## Database Commands

```bash
npm run db:generate   # Generate Prisma Client
npm run db:push       # Push schema changes (no migrations)
npm run db:migrate    # Create migration (recommended for production)
npm run db:seed       # Seed database
npm run db:studio     # Visual database browser
npm run db:reset      # Reset database (drops all data!)
```

---

## Configuration Files

### Schema: `prisma/schema.prisma`

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

Simple, stable Prisma 6 configuration!

### Client: `src/lib/db/prisma.ts`

```typescript
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient({
  log: ['query', 'error', 'warn']
})
```

No adapters, no config files - just works!

---

## Why Prisma 6?

✅ **Stable** - Production-tested for years
✅ **Simple** - No complex adapter setup
✅ **Fast** - Lighter than Prisma 7
✅ **Reliable** - No breaking changes
✅ **Works with Neon** - Perfect compatibility

---

## Troubleshooting

### Error: "Can't reach database server"

Check your `DATABASE_URL` in `.env.local` and verify the database is running.

### Error: "Table does not exist"

Run:
```bash
npm run db:push
```

### Seed fails with "user already exists"

That's normal! It means data is already there. To reset:
```bash
npm run db:reset
```

---

## Files Created in Phase 2

```
src/lib/db/
├── prisma.ts                          # Prisma 6 client singleton
├── index.ts                           # Exports
└── repositories/
    ├── base-repository.ts             # Abstract base class
    ├── tweet-repository.ts            # Tweet CRUD operations
    ├── trend-repository.ts            # Trend CRUD operations
    └── index.ts                       # Repository exports

prisma/
├── schema.prisma                      # Prisma 6 schema
└── seed.ts                            # Database seed script

src/app/api/
├── tweets/route.ts                    # Updated to use DB
└── trends/route.ts                    # Updated to use DB

Scripts:
└── setup-prisma6.sh                   # Automated setup
```

---

## Phase 2 Complete! ✅

You now have:
- ✅ **Prisma 6** - Stable and production-ready
- ✅ **PostgreSQL** on Neon
- ✅ **Repository Pattern** for clean code
- ✅ **Tweet & Trend Repositories**
- ✅ **Database Seeding** with demo data
- ✅ **API Routes** using database

**Next: Phase 3 - Browser Automation** 🚀
- Playwright for Twitter posting
- Cookie-based authentication (no Twitter API)
- Tweet scheduling worker
- Session management
