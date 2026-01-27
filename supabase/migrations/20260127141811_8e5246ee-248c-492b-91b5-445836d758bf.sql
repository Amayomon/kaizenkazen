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