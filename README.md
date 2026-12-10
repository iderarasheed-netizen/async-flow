# AsyncFlow — Distributed Team Task & Timezone Tracker

**Live Demo:** [https://vercel.app](https://vercel.app)

AsyncFlow is a full-stack Kanban task management platform designed for remote teams working across multiple time zones. Built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase PostgreSQL.

## Key Features
- **1-Click Recruiter Demo Mode:** Instant access to a pre-populated workspace without registration friction.
- **Dual Timezone Deadlines:** Automatically renders deadlines in both the user's local timezone and UTC with overdue highlighting.
- **Threaded Async Updates:** Per-task discussion threads backed by relational PostgreSQL tables for asynchronous handoffs.
- **Real-Time Search & Priority Filtering:** Instant client-side filtering by keyword and priority level (`High`, `Medium`, `Low`) plus inline task editing.
- **Database Security:** Enforced via PostgreSQL Row Level Security (RLS) policies and server-side cookie authentication (`@supabase/ssr`).
- **DevOps Ready:** Multi-stage production `Dockerfile` and automated GitHub Actions CI pipeline (`lint` + `tsc`).

## Tech Stack
- **Frontend & Server Actions:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, SSR Auth)
- **Deployment & CI/CD:** Vercel, Docker, GitHub Actions

## Local Setup
1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com
   cd async-flow
   npm install
   ```
2. Add your Supabase keys to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
