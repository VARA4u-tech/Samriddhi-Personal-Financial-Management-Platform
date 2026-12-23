# Testing web push in Samriddhi

## Firebase project

1. In the [Firebase console](https://console.firebase.google.com/), open the project matching the web app. Enable the Google or Email/Password sign-in provider. Add your deployment hostname and `localhost` to Authentication → Settings → Authorized domains for testing.
2. Create the default Firestore database in production mode if it does not exist. In Firestore Database → Rules, publish [firestore.rules](./firestore.rules) for a new database. If you have other rules, **merge only the devices match block** into the existing documents block. Remove any overlapping rule granting broader access to these documents. The app needs no client reads of device tokens.
3. Under Project settings → Cloud Messaging → Web Push certificates, use the public key of the key pair for this project. Check that the FCM Registration API is enabled. See [Firebase's web setup guide](https://firebase.google.com/docs/cloud-messaging/web/get-started).
4. Set the Firebase web app variables in the frontend build environment, including `VITE_FIREBASE_MESSAGING_SENDER_ID` and `VITE_FIREBASE_VAPID_KEY`. Use the public VAPID key only. Rebuild after changing these values. Never bundle Firebase Admin credentials.

## One-device test

Run these commands in `frontend` and visit the localhost URL printed by Vite. Use HTTPS on a real phone. The project disables the service worker in `npm run dev`.

```powershell
npm run build
npm run preview
```

1. Sign in. On iPhone or iPad, first add Samriddhi to the Home Screen and open it there. Accept the app update prompt if present.
2. In Profile Settings, choose **Enable notifications** and allow browser notifications. Check that a document appears under `users/{uid}/devices/{deviceId}`. Only a registration token and server timestamp should be stored.
3. Choose **Copy test token**. Keep this token private. In Firebase Console → Messaging, create a notification campaign and enter generic placeholder text. Optionally add custom data with key `kind` and value `test`.
4. Background the app. Choose **Send test message**, paste the token and select **Test**. There is no need to publish the campaign. Confirm there is one notification. Tap it and check the destination.
5. Turn notifications off while online. Confirm that the device document disappears. Signing out also attempts to revoke the subscription. If delivery reports an invalid or unregistered token, the sender should remove the stale document.

## Delivery behavior

The existing Workbox worker displays one system notification for both foreground and background pushes. It ignores remote titles, bodies and URLs. Use a generic payload with a custom `kind` field. Never put amounts, names or other private details in a message.

| Custom kind | Destination |
| --- | --- |
| test | Profile Settings |
| recurring | Recurring expenses |
| budget | Budgets |
| savings | Savings goals |
| Missing or unknown | Dashboard |

This uses Firebase's token-based Console test flow. The installed SDK marks the token API deprecated. Migrate the sender and client together when switching to installation IDs. No reminder schedule or financial records are uploaded. Automatic reminders require a separate trusted sender and opt-in scheduling.
