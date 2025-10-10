-- Simplify notifications table to match what the application actually needs
-- Remove problematic columns and use the proper schema

-- Drop the problematic columns
ALTER TABLE public.notifications 
DROP COLUMN IF EXISTS message,
DROP COLUMN IF EXISTS scheduled_for,
DROP COLUMN IF EXISTS sent_at;

-- Add the columns the application actually needs
ALTER TABLE public.notifications 
ADD COLUMN IF NOT EXISTS hour INT CHECK (hour BETWEEN 0 AND 23),
ADD COLUMN IF NOT EXISTS minute INT CHECK (minute BETWEEN 0 AND 59),
ADD COLUMN IF NOT EXISTS days_of_week INT[] DEFAULT '{1,2,3,4,5}',
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS ritual_id UUID REFERENCES public.rituals(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS user_timezone TEXT DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_hour_minute ON public.notifications(hour, minute);
CREATE INDEX IF NOT EXISTS idx_notifications_days_of_week ON public.notifications USING GIN(days_of_week);
CREATE INDEX IF NOT EXISTS idx_notifications_is_active ON public.notifications(is_active);

-- Add update trigger for updated_at
DROP TRIGGER IF EXISTS update_notifications_updated_at ON public.notifications;
CREATE TRIGGER update_notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

