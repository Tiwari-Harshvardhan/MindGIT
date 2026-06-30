# MindGit Documentation

## Overview

MindGit is a version control system for human knowledge work. It captures your work across AI platforms, extracts decisions and insights, and helps you resume context instantly.

## Features

- **Chat Capture**: Automatically captures conversations from ChatGPT, Claude, and more
- **Decision Ledger**: Tracks every decision made with reasons and alternatives
- **Daily Snapshots**: Generates 20s, 2m, and 10m summaries of your work
- **Momentum Recovery**: Remembers what you were about to do
- **Project Detection**: Automatically detects which project you're working on

## Architecture
Extension → Backend → Database
↓ ↓ ↓
Capture Extract Store


## Tech Stack

- **Extension**: TypeScript, Vite, Chrome Extension API
- **Backend**: Node.js, Express, Prisma, PostgreSQL
- **Dashboard**: React, TypeScript, Tailwind CSS
- **AI**: DeepSeek via OpenRouter (free tier)
- **Database**: Supabase PostgreSQL (free tier)
- **Hosting**: Render (backend), Vercel (frontend)

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- PostgreSQL (or Supabase account)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mindgit.git
cd mindgit

# Install dependencies
pnpm install

# Set up environment variables
cp packages/backend/.env.example packages/backend/.env
# Fill in your API keys

# Set up database
cd packages/backend
npx prisma db push
npx prisma db seed

# Start development servers
pnpm dev