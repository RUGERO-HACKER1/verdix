# Check if image_url column exists

Run this SQL query in your database to check if the column exists:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'contact_messages' AND column_name = 'image_url';
```

If it returns no rows, the column doesn't exist and you need to run the migration.

## To run the migration:

```bash
cd be/umuhinziHub-be
node scripts/run-add-image-migration.js
```

Or manually run the SQL:

```sql
ALTER TABLE contact_messages 
ADD COLUMN IF NOT EXISTS image_url TEXT;
```








