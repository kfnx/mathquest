#!/bin/bash
set -e

echo "🚀 Initializing database..."

# Wait for database to be ready
until pg_isready -h db -p 5432 -U user; do
  echo "⏳ Waiting for database to be ready..."
  sleep 2
done

echo "📊 Database is ready, pushing schema..."

# Push database schema
npm run db:push

echo "🌱 Seeding database..."

# Seed database with initial data
npm run db:seed

echo "✅ Database initialization complete!"