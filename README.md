# MathQuest - Interactive Math Learning App

A Duolingo-style math learning app for teenagers built with Next.js, TypeScript, and PostgreSQL.

## Features

- 📚 **Interactive Math Lessons**: Complete lessons with multiple choice and input problems
- 🏆 **XP & Streak System**: Earn XP for correct answers and maintain learning streaks
- 📊 **Progress Tracking**: Visual progress indicators and detailed statistics
- 🎯 **Idempotent Submissions**: Safe answer submission with duplicate protection
- 📱 **Mobile-First Design**: Responsive design that works great on mobile devices
- 🎨 **Modern UI**: Beautiful, engaging interface with smooth animations

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS with custom gradients and animations

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Docker (optional, for local PostgreSQL)

### 1. Clone and Install

```bash
git clone <repository-url>
cd mathquest
npm install
```

### 2. Database Setup

#### Using Docker (Recommended)

```bash
# Start PostgreSQL with Docker
docker-compose up db -d

# The database will be available at:
# Host: localhost
# Port: 5432
# Database: mathquest
# Username: postgres
# Password: password
```

### 3. Environment Setup

Create a `.env.local` file:

```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/mathquest"
```

### 4. Database Migration and Seeding

```bash
# Generate and run migrations
npm run db:generate
npm run db:migrate

# Seed the database with lessons and problems
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## API Endpoints

Go to http://localhost:3000/api/docs for scalar API documentation

## Development

### Database Commands

```bash
# Generate migrations from schema changes
npm run db:generate

# Push schema changes to database
npm run db:push

# Open Drizzle Studio
npm run db:studio

# Seed database
npm run db:seed
```
