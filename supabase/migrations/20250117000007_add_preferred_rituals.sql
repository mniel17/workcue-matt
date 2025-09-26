-- Add preferred ritual fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN preferred_enter_ritual_id uuid REFERENCES public.rituals(id) ON DELETE SET NULL,
ADD COLUMN preferred_exit_ritual_id uuid REFERENCES public.rituals(id) ON DELETE SET NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_preferred_enter_ritual ON public.profiles(preferred_enter_ritual_id);
CREATE INDEX IF NOT EXISTS idx_profiles_preferred_exit_ritual ON public.profiles(preferred_exit_ritual_id);

-- Add RLS policies for preferred ritual updates
CREATE POLICY "Users can update their own preferred rituals" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create function to set preferred ritual
CREATE OR REPLACE FUNCTION public.set_preferred_ritual(
  ritual_kind text,
  ritual_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate ritual_kind
  IF ritual_kind NOT IN ('enter', 'exit') THEN
    RAISE EXCEPTION 'Invalid ritual kind. Must be "enter" or "exit"';
  END IF;
  
  -- Validate that the ritual exists and belongs to the user or is default
  IF NOT EXISTS (
    SELECT 1 FROM public.rituals 
    WHERE id = ritual_id 
    AND (owner_id = auth.uid() OR is_default = true)
  ) THEN
    RAISE EXCEPTION 'Ritual not found or access denied';
  END IF;
  
  -- Update the appropriate preferred ritual field
  IF ritual_kind = 'enter' THEN
    UPDATE public.profiles 
    SET preferred_enter_ritual_id = ritual_id,
        updated_at = now()
    WHERE id = auth.uid();
  ELSE
    UPDATE public.profiles 
    SET preferred_exit_ritual_id = ritual_id,
        updated_at = now()
    WHERE id = auth.uid();
  END IF;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.set_preferred_ritual(text, uuid) TO authenticated;
