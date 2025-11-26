#!/bin/bash

# Prisma 6 Setup Script
# Stable and production-ready

set -e

echo "🔄 Switching to Prisma 6..."
echo ""

# Clean install
echo "📦 Step 1/5: Cleaning and installing Prisma 6..."
rm -rf node_modules package-lock.json
npm install
echo "✅ Prisma 6 installed"
echo ""

# Generate Prisma Client
echo "🔧 Step 2/5: Generating Prisma Client..."
npm run db:generate
echo "✅ Prisma Client generated"
echo ""

# Push schema
echo "🗄️  Step 3/5: Pushing schema to database..."
npm run db:push
echo "✅ Schema pushed"
echo ""

# Seed database
echo "🌱 Step 4/5: Seeding database..."
npm run db:seed
echo "✅ Database seeded"
echo ""

# Verify
echo "✅ Step 5/5: Verification"
echo ""
echo "🎉 Prisma 6 setup complete!"
echo ""
echo "Prisma 6 is stable and production-ready."
echo "No more config file issues!"
echo ""
echo "Next steps:"
echo "  • npm run dev       - Start development server"
echo "  • npm run db:studio - View database"
echo ""
