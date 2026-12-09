# Crystal People (Lite)

A small tool for monthly performance check-ins. A manager scores employees every month, and employees can see their own scores and feedback in a timeline. I built it for the Crystal Group hiring assignment.

**Live link:** https://monthly-performance-checkin-tool-evqlpw9a5-pranaydas1s-projects.vercel.app/

## Try it

Use these demo logins (the password is the same for everyone):

| Role | Username | Password |
|---|---|---|
| Manager | `manager` | `pass123` |
| Employee | `aarav` | `pass123` |

There are 20 employees in total. Each username is the employee's first name in lowercase (diya, rohan, sneha and so on).

## What it does

**Manager**
- Picks an employee and a month
- Gives a score from 1 to 5 for Output Quality, Attendance and Teamwork
- Writes a comment and saves the review
- Sees a list of people who have not been reviewed yet this month
- Can click "Check my feedback with AI" before saving

**Employee**
- Sees all their past reviews in a timeline, newest first
- Can click "Summarise my progress" to get a short plain-English summary

## How I used AI

I added AI in two places, and only where it actually helps.

1. **Feedback checker (manager).** It reads the scores and the comment together. If the comment does not match the scores, for example "great work" with all 1s, it says so. It also points out when a comment is too vague and suggests a better version.
2. **Progress summary (employee).** It takes the last 3 reviews and writes a short summary with one next step. Numbers alone do not tell a person what to do next.

I did not use AI for "who has not been reviewed this month". That is a simple database check, and it is more reliable without AI.

The AI key stays on the server (in `app/api/ai/route.js`), so it is never visible in the browser.

## Tech used

- Next.js (React)
- Supabase (database)
- Groq API with the `openai/gpt-oss-120b` model (free AI)
- Vercel (hosting)

## Project structure

- `app/page.js` : the whole screen UI (login, manager, employee)
- `app/api/ai/route.js` : the server code that talks to the AI
- `lib/users.js` : the hardcoded users
- `lib/supabase.js` : connects to the database
- `supabase.sql` : creates the `reviews` table

## Run it on your own computer

1. Install Node.js.
2. Run `npm install` in the project folder.
3. Create a Supabase project, open the SQL Editor and run `supabase.sql`. Then run this too, so the app is allowed to read and write:
   ```sql
   grant usage on schema public to anon, authenticated;
   grant select, insert, update on table public.reviews to anon, authenticated;
   grant usage, select on all sequences in schema public to anon, authenticated;
   ```
4. Get a free key from console.groq.com.
5. Copy `.env.local.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your project url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your supabase publishable key
   GROQ_API_KEY=your groq key
   ```
6. Run `npm run dev` and open http://localhost:3000

## Why I built it this way

I kept the app small on purpose. There is one database table with one row per employee per month, and a second review for the same month updates the first instead of adding a duplicate. I spent the extra time on making the AI parts useful rather than adding more screens.

## What I would improve with more time

- Real login with Supabase Auth, and row-level security so employees can only see their own reviews. Right now the passwords are hardcoded and anyone with the database key can read all reviews.
- The feedback checker sometimes invents details (like "missed several days") when it rewrites a comment. I would change the prompt so it leaves blanks for the manager to fill in instead.
- Save the AI summaries so they are not generated again on every click, and handle AI errors and rate limits better.
- Add charts for the score trends.
- Let managers ask HR questions in plain English, like "who has not been reviewed this month?", using safe read-only queries.
- Add tests.

## Known limits

- This is a prototype. Hardcoded users and open database rules are not safe for real company data.
- The AI only looks at the 3 most recent reviews.
