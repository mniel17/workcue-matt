-- Add fields to rituals table for transition library
ALTER TABLE public.rituals 
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS role_filter TEXT[] DEFAULT ARRAY['student', 'nurse']::TEXT[],
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS usage_count INT DEFAULT 0;

-- Create favorite_rituals table
CREATE TABLE IF NOT EXISTS public.favorite_rituals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ritual_id UUID NOT NULL REFERENCES public.rituals(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, ritual_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_rituals_category ON public.rituals(category);
CREATE INDEX IF NOT EXISTS idx_rituals_role_filter ON public.rituals USING GIN(role_filter);
CREATE INDEX IF NOT EXISTS idx_rituals_tags ON public.rituals USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_favorite_rituals_user_id ON public.favorite_rituals(user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_rituals_ritual_id ON public.favorite_rituals(ritual_id);

-- Enable RLS on favorite_rituals
ALTER TABLE public.favorite_rituals ENABLE ROW LEVEL SECURITY;

-- RLS policies for favorite_rituals
CREATE POLICY "Users can manage own favorites" ON public.favorite_rituals
  FOR ALL USING (auth.uid() = user_id);

-- Function to increment usage count
CREATE OR REPLACE FUNCTION increment_ritual_usage(ritual_uuid UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.rituals
  SET usage_count = usage_count + 1
  WHERE id = ritual_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to increment usage count when transition is logged
CREATE OR REPLACE FUNCTION log_transition_with_usage()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ritual_id IS NOT NULL THEN
    PERFORM increment_ritual_usage(NEW.ritual_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_transition_logged ON public.transitions;
CREATE TRIGGER on_transition_logged
  AFTER INSERT ON public.transitions
  FOR EACH ROW
  EXECUTE FUNCTION log_transition_with_usage();

