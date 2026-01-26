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