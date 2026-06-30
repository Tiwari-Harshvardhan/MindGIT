#!/bin/bash

# MindGit Database Migration Script

set -e

echo "🗄️ MindGit Database Migration"
echo "============================="
echo ""

cd packages/backend

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️ .env file not found!"
    echo "Please create one from .env.example"
    exit 1
fi

# Run migrations
echo "📦 Running migrations..."
npx prisma migrate deploy

# Generate client
echo "🔧 Generating Prisma client..."
npx prisma generate

echo ""
echo "✅ Migration complete!"

# Ask about seeding
read -p "🌱 Do you want to seed the database? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    npx prisma db seed
    echo "✅ Seeding complete!"
fi

cd ../..