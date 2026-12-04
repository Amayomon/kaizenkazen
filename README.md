# Habit Helper

Build a simple habit & goals tracker web app.
Requirements:

Auth (email magic link or email/password).

Each user can define up to 7 active Habits and up to 3 active Daily Goals.

Each day, user can check off each habit and each daily goal (store completion per date).

Each week, user can set up to 2 Weekly Goals. Weekly goals belong to a specific week (week_start = Monday).

User can view:

Today page: checkboxes for today’s habits + daily goals

Week page: a weekly grid (Mon–Sun) for habits checkoffs + weekly goals section

Progress page: last 30 days completion %, simple charts, and streaks (optional).

Use Supabase integration for database + authentication. Create tables: habits, habit_logs, daily_goals, daily_goal_logs, weekly_goals, (optional) weekly_goal_progress.

Enable RLS: user_id = auth.uid() for all tables.

UI should be clean, fast, mobile-friendly, minimalistic.

Default week starts on Monday, timezone Europe/Prague.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://kaizenkazen.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/573d2829-cedc-4a7c-aa64-87a0a5b9ec97).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
