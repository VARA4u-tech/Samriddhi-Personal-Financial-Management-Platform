<p align="center">
  <img src="frontend/public/pwa-192x192.png" width="88" height="88" alt="Samriddhi logo" />
</p>

<h1 align="center">Samriddhi</h1>

<p align="center"><em>Prosperity &amp; Abundance</em></p>

<p align="center">
  A personal finance app for recording expenses, planning budgets and tracking savings offline.
</p>

<p align="center">
  <a href="https://samriddhi-personal-financial-manage.vercel.app/"><strong>Live demo</strong></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <a href="https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform/actions/workflows/node.js.yml"><img alt="Frontend CI" src="https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform/actions/workflows/node.js.yml/badge.svg?branch=main" /></a>
  <a href="LICENSE"><img alt="License GPL v3" src="https://img.shields.io/badge/license-GPL%20v3-7c3aed" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087ea4?logo=react&amp;logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&amp;logoColor=white" />
  <img alt="Installable PWA" src="https://img.shields.io/badge/PWA-installable-e76f00" />
</p>

**Your financial records stay in the browser where you enter them.** Samriddhi works without a bank connection or an account. You can start as a guest, record a purchase offline and see how it changes your monthly spending. Optional Firebase sign-in gives you a separate workspace in the same browser.

## Screenshots

For an interactive tour, open the [live demo](https://samriddhi-personal-financial-manage.vercel.app/) and choose **Preview**. Switch between **Overview**, **Budgets & Goals** and **Reports & Backup** to explore sample data.

<!--
Add screenshots to docs/screenshots/ using the filenames below.
Move each image line outside this comment when its file is ready.
Use sample data and crop out email addresses, device tokens and personal details.

![Samriddhi landing page](docs/screenshots/landing.png)
![Sign-in and guest options](docs/screenshots/onboarding.png)
![Dashboard with monthly totals and cash flow](docs/screenshots/dashboard.png)
![Transactions and category filters](docs/screenshots/transactions.png)
![Budget limits and spending progress](docs/screenshots/budgets.png)
![Savings goals and contributions](docs/screenshots/savings-goals.png)
![Reports showing income, expenses and savings trends](docs/screenshots/reports.png)
![Mobile dashboard in the installed app](docs/screenshots/mobile.png)
-->

## What you can do

| Area | Features |
| --- | --- |
| Dashboard | Review current balances, recent activity and six months of cash flow. |
| Transactions | Add, edit and filter income and expenses. Press `Ctrl+K` or `⌘K` to search across transactions. |
| Planning | Set weekly, monthly or yearly budgets, organize custom categories and track recurring bills. |
| Savings | Set targets, record contributions and follow progress toward each goal. |
| Reports | Compare 12 months of income and expenses, see spending by category and review top merchants. |
| Export | Download a five-sheet Excel workbook from **Profile Settings → Download My Data**. |
| Offline access | Install the app on a supported phone or desktop, then reopen your workspace offline. |
| Notifications | Read in-app transaction updates or opt in to web push on a supported device. |

## Quick start

We recommend **Node.js 24.12+** with npm to match the Firebase packages in the [lockfile](frontend/package-lock.json). The guest workspace runs without Firebase credentials or a database server.

```bash
git clone https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform.git
cd Samriddhi-Personal-Financial-Management-Platform/frontend
npm install
npm run dev
```

Open [localhost:8080](http://localhost:8080) or the URL printed by Vite. Choose **Get Started → Continue as guest**, pick a name and avatar, then add a sample transaction. Refresh the page to see the saved record.

### Try offline mode

Run the following commands from `frontend/`. The development server disables the service worker, so use the production preview for offline and push testing.

```bash
npm run build
npm run preview
```

Open [localhost:4173](http://localhost:4173) online, set up a guest workspace and wait for **Ready for offline use**. Disconnect, reload the dashboard and add an entry. Reconnect to use sign-in and push registration. When **Update available** appears, choose **Reload** to activate the new version.

> **Different addresses have separate storage.** The development server, local preview and deployed site each have their own records and notification permissions.

## Workspaces and privacy

- **Guest mode** saves entries in this browser’s `localStorage`. Signing in opens a separate local workspace for that account. Signing out leaves its records on this device.
- **Guest import** offers a choice after sign-in. **Import My Data** copies new records and preserves the originals. **Start Fresh** or **Keep Separate** skips the copy. You can import later from **Profile Settings → Import guest data**. Edits stay in the workspace where you make them.
- **Web push** requires sign-in and permission. Firestore stores the device token and update time under `users/{uid}/devices/{deviceId}`. Financial entries stay local. You can turn off notifications in Profile Settings.
- **Shared devices** need separate browser profiles for privacy. Anyone with access to browser storage may be able to read the records. Keep passwords, PINs and payment card details out of entries.

> [!IMPORTANT]
> **Export each workspace before clearing site data or changing devices.** Sign-in does not sync financial records across browsers. Clearing site data can permanently remove them. Private browsing sessions may discard them when closed.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React views] <--> Store[LocalStore]
    Store <--> Data[(localStorage)]
    Store --> Export[Excel workbook]
    SW[Workbox service worker] <--> Cache[(App files)]
    SW --> Alerts[Device notifications]
  end
  subgraph OptionalFirebase [Optional Firebase services]
    Auth[Authentication]
    Devices[(Firestore device registrations)]
    FCM[Cloud Messaging]
  end
  UI -->|Sign-in| Auth
  UI -->|Opt-in registration| Devices
  FCM -->|Web push| SW
```

React 19 and TypeScript power the interface. Vite builds the app, Tailwind CSS and Radix UI provide the styling and controls, and Recharts renders the reports. React Hook Form and Zod handle form validation. SheetJS generates the Excel export in the browser.

| Start here | Responsibility |
| --- | --- |
| [App routes](frontend/src/App.tsx) | Lazy-loaded pages, consent checks and account changes |
| [Local store](frontend/src/lib/store.ts) · [React hooks](frontend/src/hooks/useFinanceData.ts) | Workspace storage and UI subscriptions |
| [Guest import](frontend/src/lib/guestImport.ts) | Validate guest records, preserve category links and skip existing IDs |
| [Firebase](frontend/src/lib/firebase.ts) · [Push registration](frontend/src/lib/push.ts) | Optional authentication and device registration |
| [PWA configuration](frontend/vite.config.ts) · [Push handler](frontend/public/push-handler.js) | Offline cache, notification text and click destinations |

## Optional Firebase setup

<details>
<summary><strong>Enable sign-in and web push for your own deployment</strong></summary>

Register a web app in your own Firebase project. Create `frontend/.env` using the variable names below. Fill in the first four values for sign-in and the last two for web push.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_VAPID_KEY=
```

1. Enable Google and Email/Password in Firebase Authentication. Check that `localhost` and your deployment hostname appear under **Authorized domains**. See the [Google sign-in guide](https://firebase.google.com/docs/auth/web/google-signin).
2. For push, create a Cloud Firestore database. Review [`firestore.rules`](frontend/firestore.rules) and publish the device rules in your project. Merge them with any existing rules you need to keep. See [Firestore security rules](https://firebase.google.com/docs/firestore/security/get-started).
3. In **Project settings → Cloud Messaging → Web Push certificates**, generate or select a key pair. Use the **public** VAPID key and the messaging sender ID in the two push variables. See [FCM for web](https://firebase.google.com/docs/cloud-messaging/web/get-started).
4. Restart the dev server or rebuild the preview after changing environment variables.

[Vite bundles `VITE_` values into browser code](https://vite.dev/guide/env-and-mode). Keep private keys, service account credentials and real device tokens out of these variables, commits and screenshots.

### Send a test notification

1. Open the production preview at `http://localhost:4173`, sign in and select **Profile Settings → Enable notifications**. Allow the browser prompt.
2. Choose **Copy test token**. This control is available on the `localhost` production preview only.
3. In Firebase Messaging, compose a notification. Under **Custom data**, add the key `kind` with the lowercase value `campaign`. See the [sample payload](frontend/examples/fcm-campaign.json) and [Firebase message types](https://firebase.google.com/docs/cloud-messaging/customize-messages/set-message-type).
4. Put the app in the background. Select **Send test message**, enter the token and choose **Test**.

Only `campaign` displays the sender’s title and body. Keep campaign text suitable for a public lock screen. The worker uses fixed messages for `budget`, `recurring` and `savings`, and a generic message for missing or unknown types. This repository includes the receiving code. Automatic scheduled reminders require a separate sender.

</details>

## Deployment

For Vercel, set the project root to `frontend`, use the Vite preset, run `npm run build` and serve `dist`. [`vercel.json`](frontend/vercel.json) handles client-side routes and service worker cache headers. Configure any Firebase web variables in the target environment before building. Use HTTPS for the deployed app.

## Contributing

[Open an issue](https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform/issues) for a bug or feature idea. Include the browser, steps to reproduce and expected behavior. Use fictional financial data in reports and screenshots.

For a code change, fork the repository, create a branch and run these checks from `frontend/` before opening a pull request.

```bash
npm run lint
npx tsc --noEmit
npx vitest run
npm run build
```

The [test suite](frontend/src/lib/__tests__) covers workspace isolation, guest imports, onboarding, push permissions, notification privacy and install prompts. The [Frontend CI workflow](.github/workflows/node.js.yml) runs on pushes and pull requests to `main`.

## License

Samriddhi is licensed under the [GNU General Public License v3.0](LICENSE).

Samriddhi is a personal record-keeping tool. It does not provide financial, investment, tax, legal or accounting advice.
