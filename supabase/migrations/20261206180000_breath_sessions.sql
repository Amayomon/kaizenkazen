-- Dechová cvičení: jeden řádek na dokončené (nebo ukončené) cvičení.
CREATE TABLE IF NOT EXISTS public.breath_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  date DATE NOT NULL,
  technique TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS breath_sessions_user_date_idx ON public.breath_sessions (user_id, date);

ALTER TABLE public.breath_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own breath sessions" ON public.breath_sessions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own breath sessions" ON public.breath_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own breath sessions" ON public.breath_sessions
  FOR DELETE USING (auth.uid() = user_id);
