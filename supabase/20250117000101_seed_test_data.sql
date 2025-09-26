-- Seed test data from supabase_data (data-only, idempotent)

BEGIN;

-- public.rituals
INSERT INTO public.rituals (
  id,
  owner_id,
  kind,
  title,
  instructions,
  duration_seconds,
  is_default,
  created_at,
  updated_at
) VALUES
  ('9cd7d81d-6b29-40b8-9492-1e19c7323f91', NULL, 'enter', '60-second Breath + Intention', 'Take 2 deep breaths, then say out loud your focus for this shift. Set your intention to be present and caring.', 60, true, '2025-09-23 03:14:41.621+00', '2025-09-23 03:14:41.621+00'),
  ('eb136f40-fd1a-40f5-a90b-396366b01a33', NULL, 'enter', 'Quick Centering', 'Stand tall, roll your shoulders back, take one deep breath. You are ready to care for others.', 30, true, '2025-09-23 03:14:41.621+00', '2025-09-23 03:14:41.621+00'),
  ('bde203ff-7957-49c1-b5fc-0d3fc64fceaa', NULL, 'exit', '90-second Decompress', 'Box breathing: inhale 4 counts, hold 4, exhale 4, hold 4. Repeat 4 times. Drop your shoulders and say "off duty now".', 90, true, '2025-09-23 03:14:41.621+00', '2025-09-23 03:14:41.621+00'),
  ('fca622ea-501b-406e-b8f7-2dceb6edbdab', NULL, 'exit', 'Gratitude Moment', 'Think of one thing that went well today. Take a deep breath and let go of any stress. You did your best.', 45, true, '2025-09-23 03:14:41.621+00', '2025-09-23 03:14:41.621+00')
ON CONFLICT (id) DO NOTHING;

COMMIT;


