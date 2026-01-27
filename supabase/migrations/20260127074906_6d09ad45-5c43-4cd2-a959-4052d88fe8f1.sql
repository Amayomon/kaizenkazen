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