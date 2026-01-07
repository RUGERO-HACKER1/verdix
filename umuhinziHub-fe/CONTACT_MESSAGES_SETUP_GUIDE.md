# Contact Messages Setup Guide

## Overview
This guide will help you set up the contact messages feature that allows users to send messages from the landing page, which will appear in the admin dashboard.

## Step 1: Create the Database Table

You need to create the `contact_messages` table in your PostgreSQL database.

### Option A: Using pgAdmin or PostgreSQL Client

1. Open your PostgreSQL client (pgAdmin, DBeaver, or psql)
2. Connect to your database
3. Run the SQL script located at: `umuhinziHub-be/CREATE_MESSAGES_TABLE.sql`

### Option B: Using psql Command Line

```bash
# Navigate to the backend directory
cd umuhinziHub-be

# Run the SQL file (replace with your database credentials)
psql -U your_username -d your_database_name -f CREATE_MESSAGES_TABLE.sql
```

### Option C: Copy and Paste SQL

Open your PostgreSQL client and run this SQL:

```sql
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'unread' CHECK (status IN ('read', 'unread')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC);

CREATE OR REPLACE FUNCTION update_contact_messages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_contact_messages_updated_at ON contact_messages;
CREATE TRIGGER trigger_update_contact_messages_updated_at
  BEFORE UPDATE ON contact_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_contact_messages_updated_at();
```

## Step 2: Verify Table Creation

Run this query to verify the table was created:

```sql
SELECT * FROM contact_messages;
```

You should see an empty table with columns: id, name, email, message, status, created_at, updated_at

## Step 3: Test the Backend API

### Start the Backend Server

```bash
cd umuhinziHub-be
npm run dev
```

The server should start without errors at http://localhost:3000

### Test Endpoints (Optional)

You can test the API using a tool like Postman or curl:

**Submit a message (Public - No Auth Required):**
```bash
curl -X POST http://localhost:3000/api/contact-messages/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test message"
  }'
```

**Get all messages (Admin - Requires Auth):**
```bash
curl -X GET http://localhost:3000/api/contact-messages \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Step 4: Start the Frontend

```bash
# In the root directory (umuhinziHub-fe)
npm run dev
```

The frontend should start at http://localhost:8080

## Step 5: Test the Complete Flow

### Test Message Submission (Landing Page)

1. Open http://localhost:8080 in your browser
2. Scroll down to the contact section
3. Fill in the form:
   - Name: Your Name
   - Email: your@email.com
   - Message: Test message
4. Click "Submit Message"
5. You should see a success toast notification

### View Messages in Admin Dashboard

1. Login to admin dashboard at http://localhost:8080/login
2. Use your admin credentials
3. Click on "Messages" in the sidebar (Mail icon)
4. You should see the message you submitted

### Admin Features Available:

- **Filter messages** by All / Unread / Read
- **View full message** by clicking the Eye icon
- **Reply via email** by clicking the "Reply via Email" button
- **Delete messages** by clicking the Trash icon
- **Auto-mark as read** when viewing a message

## Troubleshooting

### Issue: "Failed to load messages"

**Check:**
1. Is the backend server running?
2. Did you create the `contact_messages` table?
3. Check browser console (F12) for detailed error messages
4. Check backend console for any errors

### Issue: Backend won't start

**Check:**
1. Is PostgreSQL running?
2. Are your database credentials correct in `.env`?
3. Check for any TypeScript compilation errors

### Issue: "Not authenticated"

**Solution:**
1. Make sure you're logged in as an admin
2. Check if your token is valid
3. Try logging out and logging back in

### Check Backend Logs

Look at your backend console for detailed error messages. The messages component now logs:
- Token status
- API response
- Any errors with details

### Check Browser Console

Open browser console (F12) and look for:
- "Fetching messages with token..." 
- "Messages response:"
- Any error messages

## Database Schema

```sql
contact_messages
├── id (SERIAL PRIMARY KEY)
├── name (VARCHAR 255)
├── email (VARCHAR 255)
├── message (TEXT)
├── status (VARCHAR 20) - 'read' or 'unread'
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/contact-messages/submit` | No | Submit a new message |
| GET | `/api/contact-messages` | Yes | Get all messages |
| GET | `/api/contact-messages/:id` | Yes | Get message by ID |
| GET | `/api/contact-messages/unread-count` | Yes | Get count of unread messages |
| PATCH | `/api/contact-messages/:id/mark-read` | Yes | Mark message as read |
| DELETE | `/api/contact-messages/:id` | Yes | Delete a message |

## Files Created/Modified

### Backend Files:
- `src/models/contactMessageModel.ts` - Database model
- `src/controllers/contactMessageController.ts` - API controllers
- `src/routes/contactMessageRoutes.ts` - Route definitions
- `src/app.ts` - Added route registration
- `migrations/create_contact_messages_table.sql` - Migration file
- `CREATE_MESSAGES_TABLE.sql` - Standalone SQL script

### Frontend Files:
- `src/services/contactMessageService.ts` - API service
- `src/components/ContactForm.tsx` - Updated form component
- `src/admin/components/messages.tsx` - Admin messages page
- `src/admin/DashboardRoutes.tsx` - Added messages route
- `src/admin/components/sidebar.tsx` - Added Messages link

## Next Steps

Once everything is working:

1. Remove the debug console.log statements from `messages.tsx`
2. Consider adding email notifications when new messages arrive
3. Add pagination if you expect many messages
4. Add search functionality for messages

## Support

If you encounter any issues:
1. Check the browser console (F12)
2. Check the backend console
3. Verify the database table exists
4. Ensure you're logged in as an admin
5. Check that the backend is running on port 3000
