# MathQuest - Interactive Math Learning App

A Duolingo-style math learning app for teenagers built with Next.js, TypeScript, and PostgreSQL.

Live demo: https://mathquest.kafin.dev

## Quick Start

### Prerequisites

- Node.js 18+
- Docker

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
# Username: user
# Password: password
```

### 3. Environment Setup

Create a `.env.local` file:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/mathquest"
```

### 4. Database Migration and Seeding

```bash
# Generate schema (on new changes)
npm run db:generate
# Run migration, create tables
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

# Submission Answers

- Time spent and what you cut/didn't build:
  - Kindly check the github commits for time spent
  - I didnt build:
    - proper frontend error handling (just realized this after i finished with things)
    - layered code architechture on the backend. (spend too much time on frontend and setup)
    - API unit test (I tested things manually, forgot about this)
- Your approach to designing engaging post-lesson progress reveals (how would you keep teens motivated?)
  - it should have better micro-interaction and add immersive sounds. add social leaderboard for competitive people.
- How you'd handle 1000+ students using this simultaneously (2-3 sentences)
  - use completely different, more performant backend, add caching.
- Product review section: 2-3 things that work well for teens + 2-3 specific improvements
  - basically what duolingo did, world class animation, immersive sound, performant app, social shares.