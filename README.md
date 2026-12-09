# Monthly Team Performance Review & Check-In

# Monthly Team Performance Review & Check-In

This is a basic solution which allows a manager to rate employees on a monthly basis. Staff can then view their own ratings and comments in date order. Artificial intelligence is used to enhance the analysis given to members of staff.

Live link: https://monthly-performance-checkin-tool-evqlpw9a5-pranaydas1s-projects.vercel.app/

## Try it

Log in using the following test details. All passwords are identical.

| Role | Username | Password |

|---|---|---|

| Manager | manager | pass123 |

| Employee | aarav | pass123 |

There are 20 staff. Staff usernames are their first name in lower case (diya, rohan, sneha and so on).

## What it does

Manager

Select a member of staff and month

Rate staff for Output Quality, Attendance and Teamwork (out of 5)

Type and save comments

View staff that have not yet been reviewed for this month

Also, optionally press ‘Check my feedback with AI’ prior to saving

Employee

View all previous reviews in date order (with most recent first)

Press ‘Summarise my progress’ to obtain a concise, easily comprehensible analysis of development

## Built with

Next.js (based on React)

Supabase – database

Groq API and ‘openai/gpt-oss-120b’ – free artificial intelligence

Vercel – hosting

## Project structure

Following are the files in our codebase;

,app/page.js: containing pages (login, manager, employee)

,app/api/ai/route.js: server functionality for interaction with AI

,lib/users.js’: containing user details

,’lib/supabase.js’: database interaction

,’supabase.sql’: builds the’reviews’table (one per employee, per month)

## Run it on your computer

1. Install Node.js and navigate to your directory and enternpm install.

2. Sign up for a free Supabase account and then open the SQL Editor. Executesupabase.sql’. Finally add the following SQL so that the application can interact with the database:

,

sql

grantusageonschemapublictoanon, authenticated;

grantselect,insert,updateontablepublic.reviewstoanon, authenticated;

grantusage, selectonall sequencesinschemapublictoanon, authenticated;

3.Retrieve a free API key from console.groq.com.

4.Duplicate.env.local.example’to.env.local’and enter your details into it. Specifically:

,

NEXT_PUBLIC_SUPABASE_URL=your-supabase-url

NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-api-key

GROQ_API_KEY=your-groq-api-key


5.runnpm run devand then view http://localhost:3000

## Short note: why I used AI this way, and what I would improve

Why I used AI this way

I applied AI in 2 areas to enhance my ability to analyse text.

1.Feedback checker for managers.Analyses the ratings and text and identifies areas where the two do not agree e.g. where someone has only given 1s but still received good text. It will also identify highly generic text and suggest more specific alternatives. Thus enhancing the feedback.

2.Progress summary for employees.Analyses the most recent 3 appraisals and produces a summary along with an action point. Numerical data does not provide information regarding required actions.

I did not apply AI to determine which members of staff have not been appraised this month. This is a basic database query and is both quicker and more accurate without AI. Furthermore, the AI key remains on the server and so is never seen in the browser.

What I would improve with more time

-Implement Supabase Auth and row level security so staff can only view reviews for themselves. Currently passwords are hard-coded and database constraints are not in place.

-Change the feedback analysis so it does not add information (such as ‘been off sick for a number of days’) when analysing comments. Spaces should be provided for a manager to complete.

-Cache AI analysis so it is not produced each time it is required. Also improve the handling of AI issues and constraints.

-Include graph functionality to show how scores are changing.

-Enable managers to use day-to-day language (for example ‘show me staff who have not been reviewed this month?’) to define queries that can then be safely executed.

-Incorporate unit tests.

## Limits

-This is a proof of concept. As previously mentioned, using hard-coded accounts and non-existent database constraints is not suitable for genuine data.

-The AI analyses just the most up-to-date 3 reviews.
