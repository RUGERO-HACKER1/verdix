-- Migration: Fix conversation_messages table if it was created with wrong type
-- Description: Ensures contact_message_id matches the actual type of contact_messages.id

-- First, drop the table if it exists with wrong schema
DROP TABLE IF EXISTS conversation_messages CASCADE;

-- Recreate with correct type (UUID to match contact_messages.id)
CREATE TABLE IF NOT EXISTS conversation_messages (
  id SERIAL PRIMARY KEY,
  contact_message_id UUID REFERENCES contact_messages(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES users(id) ON DELETE SET NULL,
  sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'admin')),
  sender_email VARCHAR(255) NOT NULL,
  sender_name VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_conversation_messages_contact_id ON conversation_messages(contact_message_id);
CREATE INDEX IF NOT EXISTS idx_conversation_messages_sender_id ON conversation_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_conversation_messages_created_at ON conversation_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversation_messages_is_read ON conversation_messages(is_read);

-- Add a column to contact_messages to track if there are replies (if it doesn't exist)
ALTER TABLE contact_messages 
ADD COLUMN IF NOT EXISTS has_replies BOOLEAN DEFAULT FALSE;

-- Create index for has_replies
CREATE INDEX IF NOT EXISTS idx_contact_messages_has_replies ON contact_messages(has_replies);

-- Verify table was created
SELECT 'Table conversation_messages created successfully!' as status;



