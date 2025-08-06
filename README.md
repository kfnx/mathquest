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

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL with Docker
docker-compose up -d

# The database will be available at:
# Host: localhost
# Port: 5432
# Database: mathquest
# Username: postgres
# Password: password
```

#### Option B: Local PostgreSQL

Create a PostgreSQL database named `mathquest` and update the connection string in `lib/db.ts` if needed.

### 3. Environment Setup

Create a `.env.local` file:

```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/mathquest"
```

### 4. Database Migration and Seeding

```bash
# Generate and run migrations
npm run db:generate
npm run db:push

# Seed the database with lessons and problems
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## API Endpoints

### GET /api/lessons

Returns all lessons with progress status for the demo user.

### GET /api/lessons/:id

Returns a specific lesson with problems (without correct answers).

### POST /api/lessons/:id/submit

Submit answers for a lesson. Requires:

- `attempt_id`: Unique identifier for idempotency
- `answers`: Array of answer objects

### GET /api/profile

Returns user statistics including XP, streak, and progress.

## Database Schema

The app uses the following main tables:

- **users**: User accounts (demo user with ID `00000000-0000-0000-0000-000000000001`)
- **lessons**: Math lessons with titles and descriptions
- **problems**: Individual math problems within lessons
- **problem_options**: Multiple choice options for problems
- **user_progress**: Tracks lesson completion progress
- **submissions**: Stores answer submissions for idempotency
- **user_stats**: XP, streak, and overall progress statistics

## XP Scoring System

- **Basic Arithmetic**: 10 XP per correct answer
- **Multiplication Mastery**: 15 XP per correct answer
- **Division Basics**: 20 XP per correct answer

## Streak Logic

- Streak increments when user completes ≥1 problem on a different UTC day than their last activity
- Streak resets if a day is missed
- Streak doesn't increment for multiple submissions on the same day

## Idempotency

All answer submissions are idempotent using `attempt_id`. Resubmitting the same attempt returns identical results without double-granting XP.

## Demo User

The app uses a single demo user with ID `00000000-0000-0000-0000-000000000001`. No authentication is required, but the schema is designed to be multi-user ready.

## Available Lessons

1. **Basic Arithmetic** - Addition and subtraction problems
2. **Multiplication Mastery** - Times tables practice
3. **Division Basics** - Simple division problems

Each lesson contains 4 problems with a mix of multiple choice and input questions.

## Mobile Responsiveness

The app is designed to work perfectly on mobile devices (390px width minimum) with:

- Touch-friendly buttons and inputs
- Readable text sizes
- Proper spacing and layout
- No horizontal overflow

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

### Testing

The app includes acceptance tests for:

- Streak transitions on new UTC days
- Idempotent scoring (no double XP on refresh)
- Invalid problem ID handling
- Lesson progress updates
- Mobile responsiveness

## Deployment

The app can be deployed to Vercel with the following environment variables:

```bash
DATABASE_URL="your-postgresql-connection-string"
```

## License

MIT License
