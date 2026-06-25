# AI Welfare Assistant — Retro Support Terminal v1.0.8

This is a full-stack, conversational AI welfare assistant designed to help students resolve routine questions using a grounded knowledge base, ask clarifying questions when information is vague, and safely escalate sensitive or high-risk cases to support staff.

## Technology Stack
- **Frontend:** React, Next.js (App Router), Lucide Icons, and **Vanilla CSS** styled with a **Retro-Futurism / Cyberpunk theme** (CRT scanline filter, screen flicker, neon glow typography, and a moving linear-gradient background grid).
- **Backend:** Node.js, Next.js API routes, and **Groq Cloud API** (`llama-3.3-70b-versatile`) with structured JSON response parsing.
- **Database & Auth:** **Cloud Supabase** (PostgreSQL) for persistence and Supabase Auth for securing the Staff Dashboard.

---

## Setup & Local Execution

### 1. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in the configuration variables in `.env.local`:
- `GROQ_API_KEY`: Get a free API key from [Groq Console](https://console.groq.com).
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` & `SUPABASE_SERVICE_ROLE_KEY`: Created when setting up a Supabase project.

> [!NOTE]
> **Demo Resilience (API Key Fallback):**
> If you run the application without setting up Supabase or Groq API keys, the application will automatically enter **Local Demo Mode**. It will bypass database calls using an in-memory database and run mock triage classification on the test scenarios, allowing you to click and evaluate the entire UI flow with zero setup.

### 2. Configure Database Schema
If using cloud Supabase, execute the SQL definitions in [schema.sql](./schema.sql) using the Supabase SQL Editor. This sets up the conversations and messages tables, indexes, and automatic triggers.

### 3. Run Dev Server
Install dependencies and run the development compiler:
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.
- **Student Portal:** `http://localhost:3000`
- **Staff Login:** `http://localhost:3000/login`
- **Staff Dashboard:** `http://localhost:3000/dashboard`

### 4. Running Integration Tests
To test the AI triage classification, start the dev server, and in another terminal run:
```bash
node test-triage.js
```
This tests scenario prompts (e.g. self-harm risk, visa inquiries, vague inputs, and prompt injection) against the API to verify they correctly flag safeguarding, categorize, and choose safe dispositions.

---

## Technical Answers (Assessment Questions)

### Q1: Scalability
> *If this served 50 organisations and 10,000 conversations a day, what in your design would you change?*

1. **Multi-Tenancy Partitioning:** Introduce an `organization_id` column across all tables. Set up PostgreSQL Row Level Security (RLS) or partition tables by tenant ID to isolate data.
2. **Asynchronous Message Queueing:** Integrate a message broker (e.g., RabbitMQ or Redis-backed BullMQ) to queue and ingest messages. This prevents server timeouts during spikes and helps handle third-party LLM rate-limiting gracefully.
3. **Vector Database & Semantic Search (RAG):** Instead of injecting the entire knowledge base into the system prompt, store articles as vector embeddings in a database (like `pgvector` in Supabase) and dynamically query only the top 2-3 matching context snippets.
4. **Caching Layer:** Cache static response routes, library URLs, and common IT support queries using Redis to avoid repeated database or LLM invocations for identical requests.

### Q2: Privacy and Safety
> *This is real students’ personal and welfare data. What would you do differently for privacy and safety in a production version?*

1. **PII Masking & Scrubbing:** Run a regex-based or lightweight model filter on the server-side to scrub Personal Identifiable Information (such as phone numbers, student IDs, and postal addresses) from the text *before* passing it to external LLM APIs (like Groq or OpenAI).
2. **Encryption At Rest & In Transit:** Encrypt sensitive fields (student name, email, chat content) in PostgreSQL using pg-sodium or database-level AES-256 encryption.
3. **Strict RBAC & Audit Trails:** Implement granular Role-Based Access Control (RBAC) so only authorized welfare officers can read student chats. Log all dashboard views and status changes in an audit table for security reviews.
4. **Data Retention Policies:** Enact database triggers or cron jobs to prune/anonymize conversation logs after 30 or 90 days, retaining only high-level classification stats.

### Q3: Non-Technical Explanation
> *In two or three sentences a non-technical colleague would understand, explain how your assistant decides what to answer itself and what to escalate.*

"The assistant acts like an automated receptionist that listens to what a student needs. If the request is simple—like finding past exam papers or resetting a password—it answers directly using our official handbook. However, if the student mentions a safety risk, an immigration issue, or a complex financial situation, the assistant immediately forwards the conversation to our human support team to ensure the student gets proper care."
# AI-Welfare-Assistant
