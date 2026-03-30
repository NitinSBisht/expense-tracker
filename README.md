# Rubico Tech - Full Stack Developer Task: AI-Powered Expense Tracker

## Overview
This is a production-quality Full Stack Application featuring a genuine AI integration

It allows users to track their expenses securely via JWT authentication, while leveraging **Google Gemini AI (gemini-2.5-flash)** to instantly categorize, tag, and generate analytical notes on every transaction dynamically.

## Quick Start Setup (Under 5 Minutes)

### 1. Database & Backend Startup
1. Ensure you have **Node.js (v18+)** and a **MySQL server** running locally.
2. Navigate to the `backend/` directory:
   ```bash
   cd backend
   npm install
   ```
3. Copy the `.env.example` to `.env` and configure your database target and an active Google Gemini API Key:
   ```bash
   cp .env.example .env
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```
   *Note: The system automatically migrates and syncs the database schema on startup via Sequelize sync! No manual migration scripts are required.*

### 2. Frontend Startup
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   npm install
   ```
2. Copy the `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Start the Next.js App Router server:
   ```bash
   npm run dev
   ```
4. Open your browser to `http://localhost:3000` to interact with the application.

---

## Technical Stack
- **Backend Setup**: Node.js, Express, TypeScript, Sequelize ORM (MySQL), Passport.js (JWT)
- **Frontend Setup**: Next.js 15 (App Router with SSR/CSR separation), TypeScript, React, Tailwind CSS V4, Recharts, Lucide Icons
- **AI integration**: `@google/generative-ai` SDK (`gemini-2.5-flash` natively enforcing strictly typed JSON schemas)

## Key Technical Implementations
* **Dynamic Query Engine:** Built a universal `dynamicQueryService` in the backend resolving pagination, sorting, offset limits, and nested JSON array searching universally across API endpoints.
* **Debounced State URLs:** Frontend filters (`ExpenseFilters.tsx`) leverage 600ms debouncing and native URL `<Link>` parsing rather than heavy React component States, maximizing SSR caching and Next.js routing performance.
* **Universal CSV Export:** Natively supports high-performance raw file streaming for database exports directly via the core API routes bypassing standard JSON mapping logic.

For more details on trade-offs and AI considerations, please refer to the `NOTES.md` file.
