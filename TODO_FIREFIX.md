# Firebase Initialization Fix - TODO

## Issue
Error: `No Firebase App '[DEFAULT]' has been created - call firebase.initializeApp()`

## Root Cause
1. **Missing `google-services.json`** file in `android/app/`
2. Firebase not initialized before using messaging API
3. Notification service tries to get FCM token before Firebase is ready

## Plan

### Step 1: Add google-services.json (CRITICAL - REQUIRED)
- [ ] Download from Firebase Console: https://console.firebase.google.com/
- [ ] Select your project → Project Settings → Your apps → Android app
- [ ] Download `google-services.json`
- [ ] Place at: `android/app/google-services.json`

### Step 2: Fix notification-service.ts ✅ COMPLETED
- [x] Added Firebase initialization check
- [x] Initialize Firebase before using messaging API
- [x] Added proper error handling

### Step 3: Fix utils/notifee.ts ✅ COMPLETED
- [x] Add Firebase initialization check

### Step 4: Build and Test (After adding google-services.json)
- [ ] Run `npx expo prebuild --platform android`
- [ ] Run `expo run:android`
- [ ] Verify Firebase initializes correctly
- [ ] Test FCM token retrieval

## Files to Modify
1. ✅ `services/notification-service.ts` - Added Firebase init check
2. ⏳ `utils/notifee.ts` - Pending update
3. ⏳ `android/app/google-services.json` - User needs to add this

## 🔴 CRITICAL: google-services.json Required
Without this file, Firebase cannot auto-initialize and will throw:
`No Firebase App '[DEFAULT]' has been created`

The file must contain your Firebase project configuration including:
- `project_id`
- `client` (with client_id, client_secret, etc.)
- `api_key`

## Status: Waiting for google-services.json

## Next Steps
After adding `google-services.json`:
```bash
cd /Users/dev/Desktop/My\ Workspace/NotifeeApp
npx expo prebuild --platform android
expo run:android
```


