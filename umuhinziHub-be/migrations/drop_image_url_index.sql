-- Migration: Drop index on image_url column
-- Description: Remove the index on image_url because it causes errors when storing large base64 images
-- PostgreSQL has a limit of 8191 bytes for index rows, and base64-encoded images exceed this limit

-- Drop the index if it exists
DROP INDEX IF EXISTS idx_contact_messages_image_url;








