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