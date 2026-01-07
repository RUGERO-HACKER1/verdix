-- Simple migration: Create conversation_messages table
-- This version tries UUID first, falls back to INTEGER if needed

-- Drop table if exists (in case of wrong schema)
DROP TABLE IF EXISTS conversation_messages CASCADE;

-- Try to create with UUID (most common case)
-- If this fails, you may need to use the INTEGER version
CREATE TABLE conversation_messages (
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

-- Add indexes
CREATE INDEX idx_conversation_messages_contact_id ON conversation_messages(contact_message_id);
CREATE INDEX idx_conversation_messages_sender_id ON conversation_messages(sender_id);
CREATE INDEX idx_conversation_messages_created_at ON conversation_messages(created_at DESC);
CREATE INDEX idx_conversation_messages_is_read ON conversation_messages(is_read);

-- Add has_replies column to contact_messages if it doesn't exist
ALTER TABLE contact_messages 
ADD COLUMN IF NOT EXISTS has_replies BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_contact_messages_has_replies ON contact_messages(has_replies);

SELECT 'Table conversation_messages created successfully with UUID foreign key!' as status;



