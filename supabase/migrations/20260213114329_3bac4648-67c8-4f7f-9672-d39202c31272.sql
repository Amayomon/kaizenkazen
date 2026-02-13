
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
