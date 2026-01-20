# Firebase Cloud Messaging (FCM) Setup Instructions

## Overview
This guide will help you set up Firebase Cloud Messaging for push notifications in the Sisira Driving Training School system.

## Prerequisites
1. Google account
2. Firebase project created
3. Access to Firebase Console

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select existing project
3. Enter project name: "Sisira Driving Training School"
4. Follow setup wizard and create project

## Step 2: Add Web App to Firebase

1. In Firebase Console, click the **Web icon** (`</>`)
2. Register app with nickname: "Sisira DTS Web"
3. Copy the Firebase configuration object (you'll need these values)

## Step 3: Enable Cloud Messaging & Get VAPID Key

1. In Firebase Console → **Project Settings** → **Cloud Messaging** tab
2. Under "Web configuration" → **Web Push certificates**
3. Click **Generate key pair** to create VAPID keys
4. Copy the **VAPID key** (public key)

## Step 4: Get Service Account JSON (for FCM v1 API - Recommended)

1. Firebase Console → **Project Settings** → **Service Accounts**
2. Click **Generate new private key**
3. Download the JSON file and save it securely (e.g., `storage/firebase-credentials.json`)
4. **IMPORTANT**: Never commit this file to version control!

## Step 5: Configure Environment Variables

Add the following to your `.env` file:

```env
# Firebase Configuration (from Step 2)
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789012
FIREBASE_APP_ID=1:123456789012:web:abcdef123456
FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Firebase VAPID Key (from Step 3)
FIREBASE_VAPID_KEY=your_vapid_public_key_here

# Firebase Service Account (from Step 4)
FIREBASE_CREDENTIALS_JSON=storage/firebase-credentials.json

# Legacy FCM Server Key (optional, if not using v1 API)
FCM_SERVER_KEY=your_legacy_server_key_here
```

## Step 6: Run Migration

```bash
php artisan migrate
```

This creates the `fcm_tokens` table in your MySQL database.

## Step 7: Test FCM Integration

1. Log in to the application
2. You should see a notification permission prompt
3. Click "Enable Notifications"
4. Allow notification permissions in browser
5. The FCM token will be automatically saved to the database

## Step 8: Verify Token Storage

Check if tokens are being saved:

```bash
php artisan tinker
>>> \App\Models\FcmToken::all();
```

## Step 9: Test Push Notifications

1. As Super Admin, create a notification via dashboard
2. Check if push notification appears on your device
3. Verify in Laravel logs: `storage/logs/laravel.log`

## Troubleshooting

### Issue: "VAPID key not configured"
**Solution**: Ensure `FIREBASE_VAPID_KEY` is set in `.env` and run `php artisan config:clear`

### Issue: "Firebase configuration is missing"
**Solution**: Verify all `FIREBASE_*` environment variables are set correctly

### Issue: "Failed to get access token"
**Solution**: 
- Ensure service account JSON file path is correct
- Check file permissions (readable by web server)
- Verify JSON file is valid

### Issue: Notifications not appearing
**Solution**:
- Check browser console for errors
- Verify service worker is registered (DevTools → Application → Service Workers)
- Check notification permissions are granted
- Verify FCM tokens exist in database

### Issue: Service worker not registering
**Solution**:
- Ensure HTTPS is enabled (required for service workers)
- Check `public/firebase-messaging-sw.js` exists and is accessible
- Clear browser cache and reload

## API Endpoints

### Get Firebase Config
`GET /api/firebase/config` - Returns Firebase configuration for frontend

### Get VAPID Key
`GET /api/firebase/vapid-key` - Returns VAPID public key

### Save FCM Token
`POST /api/fcm/token` - Save device token (requires authentication)
```json
{
  "device_token": "fcm_token_here",
  "device_type": "web",
  "device_info": "optional device info"
}
```

### Delete FCM Token
`DELETE /api/fcm/token` - Remove device token
```json
{
  "device_token": "fcm_token_here"
}
```

## Notification Triggers

The system automatically sends FCM push notifications when:

1. **Admin Notifications**: When Super Admin creates a notification via dashboard
2. **Vehicle Document Expirations**: 7, 3, and 1 day before expiry (to Super Admin & Branch Manager)
3. **Exam/Trial Reminders**: 2 days before scheduled exam/trial (to students)

## Scheduled Tasks

The system runs scheduled notifications daily at 8:00 AM (Asia/Colombo timezone). Ensure Laravel scheduler is running:

```bash
# For testing
php artisan schedule:work

# For production (add to cron)
* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```

## Security Notes

- **Never commit** `.env` file or service account JSON
- Keep VAPID key and service account credentials secure
- Use environment-specific keys for staging/production
- Regularly rotate credentials for security

## Next Steps

1. Test notification delivery
2. Monitor notification delivery rates in Firebase Console
3. Set up notification analytics (optional)
4. Configure notification sounds/icons for better UX

For more information, visit [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging).

