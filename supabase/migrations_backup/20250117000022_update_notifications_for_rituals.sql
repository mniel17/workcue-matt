-- Update notifications table to support ritual attachments
-- Remove message field and add ritual_id field

-- First, add the ritual_id column
ALTER TABLE notifications 
ADD COLUMN ritual_id UUID REFERENCES rituals(id) ON DELETE CASCADE;

-- Update existing notifications to remove message field (we'll keep it for now for backward compatibility)
-- But we'll make it nullable since new notifications won't use it
ALTER TABLE notifications 
ALTER COLUMN message DROP NOT NULL;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_ritual_id ON notifications(ritual_id);

-- Add comment to document the change
COMMENT ON COLUMN notifications.ritual_id IS 'Optional ritual to start when notification is clicked';
COMMENT ON COLUMN notifications.message IS 'Deprecated: Use ritual_id instead for ritual-based notifications';
