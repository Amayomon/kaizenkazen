-- ===== 20260124083218_d4521f80-94eb-4c47-bbe4-b7e25027f4da.sql
-- Create habits table
CREATE TABLE public.habits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '✅',
  is_active BOOLEAN NOT NULL DEFAULT true,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create habit_logs table (tracks daily completions)
CREATE TABLE public.habit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  completed_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(habit_id, completed_date)
);

-- Create daily_goals table
CREATE TABLE public.daily_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create daily_goal_logs table (tracks daily completions)
CREATE TABLE public.daily_goal_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  daily_goal_id UUID NOT NULL REFERENCES public.daily_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  completed_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(daily_goal_id, completed_date)
);

-- Create weekly_goals table
CREATE TABLE public.weekly_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  week_start DATE NOT NULL, -- Always a Monday
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_goal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_goals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for habits
CREATE POLICY "Users can view their own habits" ON public.habits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own habits" ON public.habits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own habits" ON public.habits
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habits" ON public.habits
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for habit_logs
CREATE POLICY "Users can view their own habit logs" ON public.habit_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own habit logs" ON public.habit_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habit logs" ON public.habit_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for daily_goals
CREATE POLICY "Users can view their own daily goals" ON public.daily_goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own daily goals" ON public.daily_goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own daily goals" ON public.daily_goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own daily goals" ON public.daily_goals
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for daily_goal_logs
CREATE POLICY "Users can view their own daily goal logs" ON public.daily_goal_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own daily goal logs" ON public.daily_goal_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own daily goal logs" ON public.daily_goal_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for weekly_goals
CREATE POLICY "Users can view their own weekly goals" ON public.weekly_goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own weekly goals" ON public.weekly_goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weekly goals" ON public.weekly_goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weekly goals" ON public.weekly_goals
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_daily_goals_updated_at
  BEFORE UPDATE ON public.daily_goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_weekly_goals_updated_at
  BEFORE UPDATE ON public.weekly_goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260125074141_ce0f66be-c80a-4398-b68d-1d2ff80936ba.sql
-- Create billing period enum type
CREATE TYPE public.billing_period AS ENUM ('monthly', 'yearly', 'weekly', 'one_time', 'custom');

-- Create subscription status enum type
CREATE TYPE public.subscription_status AS ENUM ('active', 'canceled', 'paused');

-- Create subscriptions table
CREATE TABLE public.subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  provider TEXT,
  cost NUMERIC,
  currency TEXT DEFAULT 'CZK',
  billing_period billing_period NOT NULL DEFAULT 'monthly',
  renewal_date DATE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  status subscription_status NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own subscriptions"
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions"
  ON public.subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions"
  ON public.subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscriptions"
  ON public.subscriptions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create index on user_id and renewal_date for performance
CREATE INDEX idx_subscriptions_user_renewal ON public.subscriptions(user_id, renewal_date);
-- ===== 20260126070238_0ece7506-0923-4083-afc1-41675636b4ad.sql
-- Add a table to track the primary habit for each day per user
CREATE TABLE public.primary_habit_daily (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Enable RLS
ALTER TABLE public.primary_habit_daily ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own primary habits"
ON public.primary_habit_daily
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can set their own primary habit"
ON public.primary_habit_daily
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own primary habit"
ON public.primary_habit_daily
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own primary habit"
ON public.primary_habit_daily
FOR DELETE
USING (auth.uid() = user_id);
-- ===== 20260127074906_6d09ad45-5c43-4cd2-a959-4052d88fe8f1.sql
-- Create daily_intentions table
CREATE TABLE public.daily_intentions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  intention TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Enable RLS
ALTER TABLE public.daily_intentions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own intentions"
ON public.daily_intentions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own intentions"
ON public.daily_intentions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own intentions"
ON public.daily_intentions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own intentions"
ON public.daily_intentions FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_daily_intentions_updated_at
BEFORE UPDATE ON public.daily_intentions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260127140555_c45b6458-8614-453d-ad78-6b11ed650e90.sql
-- Create weekly_reviews table for storing reflection data
CREATE TABLE public.weekly_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  week_start DATE NOT NULL,
  what_worked TEXT,
  what_didnt_work TEXT,
  what_to_change TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_start)
);

-- Enable Row Level Security
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own weekly reviews" 
ON public.weekly_reviews 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own weekly reviews" 
ON public.weekly_reviews 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weekly reviews" 
ON public.weekly_reviews 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weekly reviews" 
ON public.weekly_reviews 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_weekly_reviews_updated_at
BEFORE UPDATE ON public.weekly_reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260127141811_8e5246ee-248c-492b-91b5-445836d758bf.sql
-- Create annual_compass table for storing long-term guiding statements
CREATE TABLE public.annual_compass (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
  compass_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, year)
);

-- Enable Row Level Security
ALTER TABLE public.annual_compass ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own compass"
ON public.annual_compass
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own compass"
ON public.annual_compass
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own compass"
ON public.annual_compass
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own compass"
ON public.annual_compass
FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_annual_compass_updated_at
BEFORE UPDATE ON public.annual_compass
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260127142638_896a4570-fb39-4d26-8ff2-2919acaef92a.sql
-- Create enum for optional tags
CREATE TYPE public.stoa_tag AS ENUM ('thought', 'quote', 'question');

-- Create STOA entries table
CREATE TABLE public.stoa_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  tag stoa_tag NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.stoa_entries ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own entries"
ON public.stoa_entries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own entries"
ON public.stoa_entries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own entries"
ON public.stoa_entries
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own entries"
ON public.stoa_entries
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_stoa_entries_updated_at
BEFORE UPDATE ON public.stoa_entries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260128071437_c57619e8-22ac-4c62-8180-d1955680336f.sql
-- Add date column to daily_goals to make goals date-specific
ALTER TABLE public.daily_goals ADD COLUMN date date NOT NULL DEFAULT CURRENT_DATE;

-- Create index for efficient date-based queries
CREATE INDEX idx_daily_goals_user_date ON public.daily_goals(user_id, date);

-- Drop the position column default since each day starts fresh
-- Position will be set explicitly when creating goals
-- ===== 20260206082659_b7439a78-10c3-421d-b0db-a2213b161d50.sql
-- Create primary focus table (single most important task per day)
CREATE TABLE public.primary_focus (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  task_text TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Enable RLS
ALTER TABLE public.primary_focus ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own primary focus"
ON public.primary_focus FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own primary focus"
ON public.primary_focus FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own primary focus"
ON public.primary_focus FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own primary focus"
ON public.primary_focus FOR DELETE
USING (auth.uid() = user_id);

-- Index for quick lookups
CREATE INDEX idx_primary_focus_user_date ON public.primary_focus(user_id, date);

-- Trigger for updated_at
CREATE TRIGGER update_primary_focus_updated_at
BEFORE UPDATE ON public.primary_focus
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- ===== 20260207075148_dca122dd-4c92-41a8-a8cc-899b8b593d1b.sql

-- Create focus_sessions table to save completed focus sessions
CREATE TABLE public.focus_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  task_text TEXT NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  planned_duration_seconds INTEGER NOT NULL DEFAULT 2700,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own focus sessions"
ON public.focus_sessions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own focus sessions"
ON public.focus_sessions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own focus sessions"
ON public.focus_sessions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own focus sessions"
ON public.focus_sessions FOR DELETE
USING (auth.uid() = user_id);

-- ===== 20260213114329_3bac4648-67c8-4f7f-9672-d39202c31272.sql

CREATE TABLE public.monthly_focus (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  year INT NOT NULL DEFAULT EXTRACT(YEAR FROM now()),
  month INT NOT NULL DEFAULT EXTRACT(MONTH FROM now()),
  focus_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, year, month)
);

ALTER TABLE public.monthly_focus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own monthly focus"
  ON public.monthly_focus FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own monthly focus"
  ON public.monthly_focus FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own monthly focus"
  ON public.monthly_focus FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own monthly focus"
  ON public.monthly_focus FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_monthly_focus_updated_at
  BEFORE UPDATE ON public.monthly_focus
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ===== 20260216084425_9760ca20-2c9e-4c4d-b1aa-5f0b254871a9.sql

-- Add rollover_count to track consecutive weekly rollovers
ALTER TABLE public.weekly_goals
ADD COLUMN rollover_count integer NOT NULL DEFAULT 0;

-- Add is_cancelled flag for archived/cancelled commitments
ALTER TABLE public.weekly_goals
ADD COLUMN is_cancelled boolean NOT NULL DEFAULT false;

-- ===== 20260219120440_3b2bfe1a-7195-4830-a84b-4301c68175a3.sql

-- Routines
CREATE TABLE public.body_routines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.body_routines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own routines" ON public.body_routines FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own routines" ON public.body_routines FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own routines" ON public.body_routines FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own routines" ON public.body_routines FOR DELETE USING (auth.uid() = user_id);

-- Exercises (simple text items per routine)
CREATE TABLE public.body_exercises (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  routine_id UUID NOT NULL REFERENCES public.body_routines(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.body_exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own exercises" ON public.body_exercises FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own exercises" ON public.body_exercises FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own exercises" ON public.body_exercises FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own exercises" ON public.body_exercises FOR DELETE USING (auth.uid() = user_id);

-- Timestamp trigger for routines
CREATE TRIGGER update_body_routines_updated_at
  BEFORE UPDATE ON public.body_routines
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ===== 20260226095319_361ba6b3-1ee1-4ac6-83ea-de0960a4a3ff.sql
ALTER TABLE public.stoa_entries ADD COLUMN author text DEFAULT NULL;
-- ===== 20260411141203_381b3d96-ba16-4821-b2e3-fd3fbe56599b.sql

CREATE TABLE public.body_milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  achieved_at DATE NOT NULL DEFAULT CURRENT_DATE,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.body_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own milestones" ON public.body_milestones FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own milestones" ON public.body_milestones FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own milestones" ON public.body_milestones FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own milestones" ON public.body_milestones FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_body_milestones_updated_at
  BEFORE UPDATE ON public.body_milestones
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ===== 20260520095618_78bcb4ba-b4f3-49e8-87e0-20b6da6cca47.sql
ALTER TABLE public.weekly_reviews ADD COLUMN IF NOT EXISTS outside_view text;
-- ===== 20260520104231_9be3cf9b-51e0-4338-8d11-3f5dcd09b90f.sql
ALTER TABLE public.body_milestones ADD COLUMN IF NOT EXISTS major boolean NOT NULL DEFAULT true;
