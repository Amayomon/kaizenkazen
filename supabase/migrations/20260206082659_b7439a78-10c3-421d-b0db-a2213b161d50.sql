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