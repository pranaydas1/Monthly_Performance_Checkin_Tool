# Monthly Team Performance Review & Check-In

A simple tool for monthly performance check-ins. A manager scores team members every month, and each employee can see their own scores and feedback in a timeline. It also uses AI to make the feedback clearer and easier to understand.

**Live link:** https://monthly-performance-checkin-tool-evqlpw9a5-pranaydas1s-projects.vercel.app/

## Try it

Use these demo logins. The password is the same for everyone.

| Role | Username | Password |
|---|---|---|
| Manager | `manager` | `pass123` |
| Employee | `aarav` | `pass123` |

There are 20 employees. Each username is the employee's first name in lowercase (diya, rohan, sneha and so on).

## What it does

**Manager**
- Picks an employee and a month
- Scores Output Quality, Attendance and Teamwork from 1 to 5
- Writes a comment and saves the review
- Sees who has not been reviewed yet this month
- Can click "Check my feedback with AI" before saving

**Employee**
- Sees all past reviews in a timeline, newest first
- Can click "Summarise my progress" for a short plain-English summary

## Built with

- Next.js (React)
- Supabase (database)
- Groq API, `openai/gpt-oss-120b` model (free AI)
- Vercel (hosting)

## Project structure

- `app/page.js` : the screens (login, manager, employee)
- `app/api/ai/route.js` : server code that talks to the AI
- `lib/users.js` : the hardcoded users
- `lib/supabase.js` : connects to the database
- `supabase.sql` : creates the `reviews` table (one row per employee per month)

## Run it on your computer

1. Install Node.js and run `npm install` in the project folder.
2. Create a free Supabase project, open the SQL Editor, and run `supabase.sql`. Then run this so the app can read and write:
   ```sql
   grant usage on schema public to anon, authenticated;
   grant select, insert, update on table public.reviews to anon, authenticated;
   grant usage, select on all sequences in schema public to anon, authenticated;
   ```
3. Get a free API key from console.groq.com.
4. Copy `.env.local.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your project url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your supabase publishable key
   GROQ_API_KEY=your groq key
   ```
5. Run `npm run dev` and open http://localhost:3000

## Short note: why I used AI this way, and what I would improve

**Why I used AI this way**

I added AI in two places where it helps with understanding text, not as decoration.

1. **Feedback checker for managers.** It reads the scores and the comment together. If they do not match (for example "great work" with all 1s), it says so. It also points out when a comment is too vague and suggests a clearer version. This improves the feedback before it is saved.
2. **Progress summary for employees.** It takes the last 3 reviews and writes a short summary with one next step. Numbers alone do not tell a person what to do next.

I did not use AI for "who has not been reviewed this month". That is a simple database check, and it is faster and more reliable without AI. The AI key stays on the server, so it is never exposed in the browser.

**What I would improve with more time**

- Add real login with Supabase Auth and row-level security, so employees can only see their own reviews. Right now the passwords are hardcoded and the database rules are open.
- Fix the feedback checker so it does not invent details (like "missed several days") when it rewrites a comment. It should leave blanks for the manager to fill in.
- Save AI summaries so they are not generated on every click, and handle AI errors and limits better.
- Add charts for score trends.
- Let managers ask questions in plain English, like "who has not been reviewed this month?", using safe read-only queries.
- Add tests.

## Known limits

- This is a prototype. Hardcoded users and open database rules are not safe for real data.
- The AI only looks at the 3 most recent reviews.
