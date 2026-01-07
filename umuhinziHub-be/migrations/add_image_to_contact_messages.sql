-- Migration: Add image_url column to contact_messages table
-- Description: Add support for image attachments in contact messages

ALTER TABLE contact_messages 
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- NOTE: Do NOT create an index on image_url column
-- PostgreSQL has a limit of 8191 bytes for index rows, and base64-encoded images
-- stored in image_url can exceed this limit, causing "index row requires X bytes, maximum size is 8191" errors
-- If you need to query by image_url, consider using a separate table or a hash/index on a smaller identifier

