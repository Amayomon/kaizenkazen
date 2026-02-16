
-- Add rollover_count to track consecutive weekly rollovers
ALTER TABLE public.weekly_goals
ADD COLUMN rollover_count integer NOT NULL DEFAULT 0;

-- Add is_cancelled flag for archived/cancelled commitments
ALTER TABLE public.weekly_goals
ADD COLUMN is_cancelled boolean NOT NULL DEFAULT false;
