# Crystal People (Lite)

Next.js + Supabase + Groq (free AI). Manager scores employees monthly; employees see a timeline and an AI trend summary.

## Run it (15 minutes)
1. Install Node.js (nodejs.org), then in this folder: `npm install`
2. Supabase: supabase.com → New project → SQL Editor → paste `supabase.sql` → Run.
   Then Project Settings → API → copy **Project URL** and **anon public key**.
3. Groq: console.groq.com → API Keys → create a free key.
4. Copy `.env.local.example` to `.env.local` and fill in the 3 values.
5. `npm run dev` → open http://localhost:3000
6. Log in as `manager` / `pass123`, or `aarav` / `pass123`.

## Deploy
Push to GitHub → vercel.com → Import repo → add the same 3 env variables → Deploy.

## How it works (read this, you will be asked)

**Folder map**
- `lib/users.js`: the hardcoded users (1 manager + 20 employees). "Login" = find a matching user in this array and keep them in React state.
- `lib/supabase.js`: creates one Supabase client from your URL and key. Everything that talks to the database uses it.
- `supabase.sql`: the `reviews` table: one row per employee per month. `unique (employee_id, month)` stops duplicates.
- `app/page.js`: the whole UI: `Login`, `Manager`, `Employee`, and `Home` which decides which to show.
- `app/api/ai/route.js`: a **server-side** function that calls Groq. The browser calls `/api/ai`, never Groq directly, so your key stays secret.
- `app/globals.css`: styling. `layout.js`: wraps every page.

**React ideas used**
- `useState`: remembers values (the logged-in user, form fields). Changing state re-renders the screen.
- `useEffect`: runs code when a component appears or a value changes (here: load reviews from Supabase).
- Components: `Login`, `Manager`, `Employee` are just functions that return HTML-like JSX.
- `'use client'` at the top of page.js means it runs in the browser (needed for state and clicks).

**Supabase calls**
- Save: `supabase.from('reviews').upsert({...})`. "Upsert" = insert, or update if that employee+month exists.
- Read: `supabase.from('reviews').select('*').eq('employee_id', id).order('month')`.

**The AI features (why they exist)**
1. *Trend summary (employee):* last 3 reviews go to the AI, which returns plain-English progress plus one next step. Scores alone are numbers; this turns them into something actionable.
2. *Feedback checker (manager):* before saving, the AI flags if the comment contradicts the scores (e.g. "great work" with a score of 1) or is vague, and offers a more specific rewrite. This improves data quality at the moment it's created.
3. *Not reviewed this month:* a plain database query, deliberately **not** AI. Don't use AI where a simple query is more reliable.

## Your note for submission (edit in your own words)
> I used AI where judgement over text helps: a feedback checker that catches comments contradicting scores and pushes managers toward specific feedback, and a trend summary that turns three months of numbers into a next step for the employee. I kept the key on the server via an API route and used plain SQL for "who isn't reviewed", since AI isn't needed there. With more time I would add real authentication with row-level security (right now anyone can read all reviews), cache summaries so the AI isn't called on every click, add charts, handle AI rate limits and failures gracefully, add tests, and let a manager ask HR questions in plain English via safe, read-only queries.

## Known limits (be honest about these)
- Passwords are hardcoded and the database policies are open. Fine for a prototype, not for production.
- Only the 3 most recent reviews are sent to the AI.
