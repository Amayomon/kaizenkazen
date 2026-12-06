-- Vlastní časy fází dne (Ráno · Den · Večer), minuty od půlnoci. Jeden řádek na uživatele.
CREATE TABLE IF NOT EXISTS public.day_phase_settings (
  user_id UUID NOT NULL PRIMARY KEY,
  morning_start SMALLINT NOT NULL DEFAULT 300,
  day_start SMALLINT NOT NULL DEFAULT 600,
  evening_start SMALLINT NOT NULL DEFAULT 1200,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT day_phase_order CHECK (
    morning_start >= 0 AND morning_start < day_start
    AND day_start < evening_start AND evening_start < 1440
  )
);

ALTER TABLE public.day_phase_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own phase settings" ON public.day_phase_settings
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own phase settings" ON public.day_phase_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own phase settings" ON public.day_phase_settings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_day_phase_settings_updated_at
  BEFORE UPDATE ON public.day_phase_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
