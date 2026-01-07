# Email Notifications Setup Guide

## Overview
The UmuhinziHub system now supports email notifications for both users and administrators.

## Features

### 1. User Email Notifications
Users receive email notifications when:
- They receive a new in-app notification
- Their account is approved/denied by admin
- They need to verify their email
- Password reset is requested

### 2. Admin Email Notifications
Administrators receive email notifications for:
- **New user registrations** - When a farmer signs up
- **User activities** - When farmers add/update/delete crops
- **User logins** - When farmers log into the system
- **Weather alerts** - Automatic weather monitoring with alerts for:
  - Heavy rainfall (>10mm/hour)
  - High temperatures (>35°C) - Heat stress risk
  - Low temperatures (<10°C) - Frost risk
  - Strong winds (>15 m/s) - Crop damage risk
  - Thunderstorms - Safety precautions needed

## Email Configuration

### Backend (.env file)
Add these environment variables to `umuhinziHub-be/.env`:

```env
# Email Service Configuration
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-password

# OpenWeather API (for weather alerts)
OPENWEATHER_API_KEY=your-openweather-api-key

# Frontend URL for email links
FRONTEND_URL=http://localhost:8080
```

### Getting Gmail App Password
1. Go to your Google Account settings
2. Enable 2-Factor Authentication
3. Go to Security → App Passwords
4. Generate a new app password for "Mail"
5. Copy the 16-character password to `EMAIL_PASS`

### Getting OpenWeather API Key
1. Sign up at https://openweathermap.org/
2. Go to API keys section
3. Generate a new API key
4. Copy the key to `OPENWEATHER_API_KEY`
5. Wait 10-15 minutes for the key to activate

## Weather Notification System

### How It Works
- Checks weather every **6 hours** automatically
- Monitors weather for Kigali, Rwanda (configurable)
- Sends email alerts to all admin users
- Creates in-app notifications for admins

### Weather Alert Triggers
1. **Heavy Rain**: More than 10mm in 1 hour
2. **High Temperature**: Above 35°C
3. **Low Temperature**: Below 10°C  
4. **Strong Wind**: Wind speed above 15 m/s
5. **Thunderstorm**: Any thunderstorm detected

### Customizing Weather Checks
Edit `umuhinziHub-be/src/services/weatherNotificationService.ts`:

```typescript
// Change location
checkWeatherAndNotify('Musanze,RW'); // Different city

// Change check frequency (current: 6 hours)
const INTERVAL = 3 * 60 * 60 * 1000; // 3 hours

// Adjust alert thresholds
if (weather.rain?.['1h'] && weather.rain['1h'] > 5) { // Lower threshold
  alerts.push(`Heavy rainfall: ${weather.rain['1h']}mm`);
}
```

## Email Templates

### User Notification Email
```html
Subject: UmuhinziHub: [Notification Title]

UmuhinziHub Notification
[Message content]

Login to your dashboard for more details.
[Button: Go to Dashboard]
```

### Admin Weather Alert Email
```html
Subject: UmuhinziHub Admin: Weather Alert

Weather Alert for Kigali,RW

• Heavy rainfall detected: 15mm in the last hour
• Strong wind alert: 18 m/s - Risk of crop damage

Current Conditions:
• Weather: moderate rain
• Temperature: 22°C
• Humidity: 85%
• Wind Speed: 18 m/s

Please inform farmers to take necessary precautions.
[Button: Go to Admin Dashboard]
```

## Testing Email Notifications

### Test User Notification
```bash
# Create a test notification for a user
curl -X POST http://localhost:3000/api/notifications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Test Notification",
    "message": "This is a test email notification",
    "user_id": "USER_ID_HERE"
  }'
```

### Test Weather Alert
Manually trigger a weather check:

1. Open `umuhinziHub-be/src/services/weatherNotificationService.ts`
2. Import and call in your test route:
```typescript
import { checkWeatherAndNotify } from './services/weatherNotificationService';

// In a test route
app.get('/api/test/weather-alert', async (req, res) => {
  await checkWeatherAndNotify('Kigali,RW');
  res.json({ message: 'Weather check triggered' });
});
```

## Troubleshooting

### Emails Not Sending
1. **Check .env file**: Ensure `EMAIL_USER` and `EMAIL_PASS` are correct
2. **Gmail Security**: Make sure you're using an App Password, not your regular password
3. **Backend Logs**: Check console for email errors
4. **Firewall**: Ensure port 587 (SMTP) is not blocked

### Weather Alerts Not Working
1. **API Key**: Verify `OPENWEATHER_API_KEY` is set and active
2. **Internet**: Ensure server has internet access
3. **Location Format**: Use format "City,CountryCode" (e.g., "Kigali,RW")
4. **Check Logs**: Look for weather service errors in console

### Email Delivery Delays
- Gmail may delay emails by a few minutes
- Check spam/junk folders
- Verify recipient email addresses are correct

## Email Notification Flow

### User Flow
```
User Action → Create Notification → Save to Database → Send Email → User Receives Email
```

### Admin Weather Alert Flow
```
Scheduled Check (Every 6h) → Fetch Weather Data → Analyze Conditions → 
If Alert Triggered → Create Admin Notification → Send Email to All Admins
```

## Security Best Practices

1. **Never commit .env file** to git
2. **Use App Passwords** not regular Gmail passwords
3. **Rotate API keys** periodically
4. **Monitor email quota** - Gmail has daily sending limits
5. **Use environment variables** for all sensitive data

## Production Deployment

### Email Service Recommendations
For production, consider using:
- **SendGrid** - Free tier: 100 emails/day
- **Mailgun** - Free tier: 5,000 emails/month
- **AWS SES** - Very low cost, high volume

### Weather Service Scaling
- OpenWeather free tier: 1,000 calls/day
- For multiple locations, consider upgrading API plan
- Cache weather data to reduce API calls

## Support

For issues or questions:
1. Check backend logs: `npm run dev` output
2. Verify .env configuration
3. Test with a simple email first
4. Check email service status (Gmail, OpenWeather)

## Next Steps

1. ✅ Configure .env with email credentials
2. ✅ Get OpenWeather API key
3. ✅ Start backend server
4. ✅ Test user notification email
5. ✅ Wait for automatic weather check (or trigger manually)
6. ✅ Verify admin receives weather alerts
