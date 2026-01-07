# Email Verification & Notifications System - Setup Guide

## Overview
This system adds:
1. **Email Verification** for new user registrations
2. **Email Notifications** to admins for all user actions
3. **Email Notifications** to users for account approvals/denials
4. **Real-time notification tracking** with badge counts in the admin sidebar

---

## Backend Setup

### 1. Run Database Migration
```bash
cd umuhinziHub-be
psql -U postgres -d umuhinzihub -f migrations/add_email_verification.sql
```

This creates:
- `email_verified` column in `users` table
- `email_verifications` table for verification tokens
- `email_notifications` table for tracking sent emails

### 2. Configure Environment Variables
Add these to your `.env` file in `umuhinziHub-be`:

```env
# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password

# Frontend URL for email links
FRONTEND_URL=http://localhost:8080
```

**Note:** For Gmail, you need to:
1. Enable 2-factor authentication
2. Generate an "App Password" (not your regular password)
3. Use that app password in `EMAIL_PASS`

### 3. Backend Files Created/Modified

#### New Files:
- `src/services/emailService.ts` - Email sending functions
- `src/controllers/emailController.ts` - Email verification controllers
- `migrations/add_email_verification.sql` - Database schema

#### Modified Files:
- `src/controllers/authController.ts` - Sends verification email on registration
- `src/controllers/adminUserController.ts` - Sends approval/denial emails
- `src/routes/adminUserRoutes.ts` - Added notification creation endpoint

---

## Frontend Setup

### 1. Frontend Files Modified

#### New Files:
- `src/context/NotificationContext.tsx` - Tracks notification count globally

#### Modified Files:
- `src/App.tsx` - Added NotificationProvider
- `src/admin/components/sidebar.tsx` - Shows notification badge (single, not duplicate)
- `src/admin/components/Notification.tsx` - Auto-refreshes every 30 seconds
- `src/pages/AddCrop.tsx` - Sends notifications on crop add/update/delete

### 2. Install Required Packages
```bash
cd umuhinziHub-fe
npm install
```

---

## Features Implemented

### ✅ 1. Single Notification Badge
- Shows count badge on Bell icon in sidebar
- Only one badge displays (fixed duplicate badge issue)
- Updates in real-time every 30 seconds

### ✅ 2. User Action Notifications
Admins receive notifications (in-app + email) when farmers:
- Register a new account
- Add a crop
- Update a crop
- Delete a crop
- Update their profile

### ✅ 3. Email Verification System
- New users receive verification email upon registration
- Email contains clickable verification link
- Users must verify email before full account access
- Verification tokens expire after 24 hours

### ✅ 4. Email Notifications

#### To Admins:
- **User Registration**: "New user [name] ([email]) has registered"
- **Crop Actions**: "User [name] added/updated/deleted [crop name]"
- **All notifications**: Sent to all admin email addresses

#### To Users:
- **Email Verification**: Link to verify email address
- **Account Approved**: Confirmation that they can now login
- **Account Denied**: Notification with reason (if provided)

---

## How It Works

### User Registration Flow:
```
1. User signs up
   ↓
2. System creates user with status='pending'
   ↓
3. Verification email sent to user
   ↓
4. Notification email sent to all admins
   ↓
5. In-app notification created for admins
   ↓
6. Admin approves/denies user
   ↓
7. Approval/denial email sent to user
```

### Crop Action Flow:
```
1. Farmer adds/updates/deletes crop
   ↓
2. Action saved to database
   ↓
3. Notification sent to admin (in-app)
   ↓
4. Email sent to all admins
   ↓
5. Notification badge updates in real-time
```

---

## Testing

### 1. Test Email Verification
1. Register a new user at `/signup`
2. Check the email inbox for verification email
3. Click the verification link
4. User should be verified

### 2. Test Admin Notifications
1. Login as admin
2. Check sidebar for notification badge
3. User registers → admin should receive:
   - In-app notification
   - Email notification
4. Farmer adds crop → admin should receive:
   - In-app notification
   - Email notification

### 3. Test Approval Emails
1. Admin approves a pending user
2. User receives approval email
3. Admin denies a user (with reason)
4. User receives denial email with reason

---

## API Endpoints

### Email Verification
- `POST /api/email/send-verification` - Resend verification email
- `POST /api/email/verify` - Verify email with token
- `GET /api/email/check-verification` - Check if email is verified

### Admin Notifications
- `GET /api/admin/notifications` - Get all admin notifications
- `POST /api/admin/notifications` - Create new admin notification
- `PATCH /api/admin/notifications/:id/read` - Mark as read

---

## Troubleshooting

### Emails not sending
1. Check `EMAIL_USER` and `EMAIL_PASS` in `.env`
2. Make sure you're using Gmail App Password, not regular password
3. Check backend console for email errors
4. Verify Gmail allows "Less secure app access" (or use App Password)

### Notifications not showing
1. Ensure backend migration has been run
2. Check browser console for errors
3. Verify admin user is logged in
4. Check that notification creation endpoint is working

### Badge not updating
1. Refresh the page
2. Wait 30 seconds for auto-refresh
3. Check NotificationContext is properly wrapped in App.tsx
4. Verify user role is 'admin'

---

## Email Templates

All emails use professional HTML templates with:
- UmuhinziHub branding (green #0FA958)
- Responsive design
- Clear call-to-action buttons
- Support information

You can customize email templates in:
`umuhinziHub-be/src/services/emailService.ts`

---

## Security Notes

1. **Email tokens** expire after 24 hours
2. **Verification tokens** are unique and one-time use
3. **Email passwords** should never be committed to git
4. **Use environment variables** for all sensitive data
5. **Gmail App Passwords** are more secure than regular passwords

---

## Next Steps

Optional enhancements:
1. Add SMS notifications
2. Add push notifications
3. Add notification preferences (user can choose which notifications to receive)
4. Add notification categories and filtering
5. Add email templates in multiple languages (English/Kinyarwanda)

---

## Support

If you encounter issues:
1. Check backend logs: `cd umuhinziHub-be && npm run dev`
2. Check frontend console in browser
3. Verify database migration completed successfully
4. Ensure all environment variables are set correctly
