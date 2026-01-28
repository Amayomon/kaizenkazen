-- Add date column to daily_goals to make goals date-specific
ALTER TABLE public.daily_goals ADD COLUMN date date NOT NULL DEFAULT CURRENT_DATE;

-- Create index for efficient date-based queries
CREATE INDEX idx_daily_goals_user_date ON public.daily_goals(user_id, date);

-- Drop the position column default since each day starts fresh
-- Position will be set explicitly when creating goals