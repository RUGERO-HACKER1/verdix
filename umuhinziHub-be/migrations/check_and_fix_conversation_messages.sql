-- Migration: Check contact_messages.id type and create conversation_messages accordingly
-- Description: This script checks the actual type of contact_messages.id and creates the table correctly

-- First, check if conversation_messages exists and drop it
DROP TABLE IF EXISTS conversation_messages CASCADE;

-- Check the type of contact_messages.id
DO $$
DECLARE
    id_type TEXT;
BEGIN
    -- Get the data type of contact_messages.id
    SELECT data_type INTO id_type
    FROM information_schema.columns
    WHERE table_name = 'contact_messages' AND column_name = 'id';
    
    -- Create conversation_messages with the correct type
    IF id_type = 'uuid' THEN
        EXECUTE '
        CREATE TABLE conversation_messages (
          id SERIAL PRIMARY KEY,
          contact_message_id UUID REFERENCES contact_messages(id) ON DELETE CASCADE,
          sender_id UUID REFERENCES users(id) ON DELETE SET NULL,
          sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN (''user'', ''admin'')),
          sender_email VARCHAR(255) NOT NULL,
          sender_name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )';
        RAISE NOTICE 'Created conversation_messages with UUID foreign key';
    ELSIF id_type = 'integer' OR id_type = 'bigint' THEN
        EXECUTE '
        CREATE TABLE conversation_messages (
          id SERIAL PRIMARY KEY,
          contact_message_id INTEGER REFERENCES contact_messages(id) ON DELETE CASCADE,
          sender_id UUID REFERENCES users(id) ON DELETE SET NULL,
          sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN (''user'', ''admin'')),
          sender_email VARCHAR(255) NOT NULL,
          sender_name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )';
        RAISE NOTICE 'Created conversation_messages with INTEGER foreign key';
    ELSE
        RAISE EXCEPTION 'Unknown contact_messages.id type: %', id_type;
    END IF;
END $$;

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



