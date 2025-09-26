-- Make duration_seconds required for all rituals
-- First, update any existing rituals that don't have a duration to 60 seconds
UPDATE public.rituals 
SET duration_seconds = 60 
WHERE duration_seconds IS NULL;

-- Now make the column NOT NULL
ALTER TABLE public.rituals 
ALTER COLUMN duration_seconds SET NOT NULL;

-- Update the check constraint to ensure duration is always positive
ALTER TABLE public.rituals 
DROP CONSTRAINT IF EXISTS rituals_duration_seconds_check;

ALTER TABLE public.rituals 
ADD CONSTRAINT rituals_duration_seconds_check 
CHECK (duration_seconds > 0);
