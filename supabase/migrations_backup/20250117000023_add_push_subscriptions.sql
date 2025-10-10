-- Add push subscription support to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS push_subscription jsonb;

-- Add index for push subscription queries
CREATE INDEX IF NOT EXISTS idx_profiles_push_subscription 
ON public.profiles USING gin (push_subscription);

-- Add comment explaining the push subscription structure
COMMENT ON COLUMN public.profiles.push_subscription IS 'Stores the user''s push notification subscription for sending reminders';
