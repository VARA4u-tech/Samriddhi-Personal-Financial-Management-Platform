<div align="center">
  <img src="./frontend/public/logo.png" alt="Samriddhi Logo" width="120" />
  
  # 🌟 Samriddhi - Personal Finance Notes
  
  **A simple, privacy-focused, installable PWA for manually recording and organizing your personal financial information.**

  [![React](https://img.shields.io/badge/React-19-blue.svg?style=for-the-badge&logo=react)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-6.x-purple.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38B2AC.svg?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![PWA](https://img.shields.io/badge/PWA-Offline_Ready-FF7B00.svg?style=for-the-badge)](#)
  [![Architecture](https://img.shields.io/badge/Architecture-100%25_Local-4CAF50.svg?style=for-the-badge)](#)
</div>

<br/>

> **Samriddhi** (సంవృద్ధి / समृद्धि) meaning prosperity and growth, is a privacy-first personal financial note-taking system and Progressive Web App (PWA). Designed for manual financial organization without bank logins or remote servers — your data stays in your browser and works even offline!

---

## 📌 Project Overview

### 🎯 What This Website Does
This application helps you manually record and review financial information for your own reference, including:
* 💰 Income and financial notes
* 💳 Expenses & recurring subscriptions
* 📊 Monthly, weekly, and yearly budget planning
* 🏷️ Custom categories with icons and color tags
* 🎯 Savings goals with progress tracking
* 📈 Visual reports & multi-sheet Excel (`.xlsx`) data backups

### 💡 What This Website Is Not
This is **not a financial tracking or monitoring service**.
It does not:
* Track your bank accounts or connect to financial institutions
* Automatically collect or sync transactions
* Track your spending outside what you manually record
* Provide financial, investment, tax, legal, or accounting advice

### 🔒 Local Browser Storage & Privacy
Privacy is a core principle of Samriddhi. All financial information you enter is stored locally in your browser using **browser `localStorage`**.

Because data lives locally on your device:
* Clearing your browser's site data will permanently remove your records.
* Switching browsers or devices will not automatically sync your data.
* Private/incognito sessions may discard storage when closed.
* You can download a multi-sheet **`.xlsx` backup** anytime from **Profile Settings**.

**Do not enter highly sensitive information** such as bank passwords, credit/debit card numbers, PINs, authentication codes, or government ID numbers.

---

## 🏗 System Architecture

Samriddhi eliminates backend servers for user data, pairing a client-side `localStorage` state engine with a Workbox Service Worker so the full workspace launches fast and runs offline.

```mermaid
graph TD
    Client[Frontend App - React 19 / Vite] --> Store[LocalStore Engine]
    Store --> LocalStorage[(Browser localStorage)]
    Client --> SW[Workbox Service Worker - sw.js]
    SW --> OfflineCache[(Precached App Shell, Chunks & Fonts)]

    subgraph Frontend Core
    UI[Radix UI + Vaul + Tailwind v4] --> Animations[Framer Motion + GSAP]
    Store --> Charts[Recharts Analytics]
    Store --> Export[SheetJS .xlsx Backup Export]
    end
```

### Module Interactions
* **Frontend (React 19 + Lazy Routes):** Code-split SPA routed with `react-router-dom` and styled in the obsidian-dark Flux theme.
* **State Management (`LocalStore` + `useSyncExternalStore`):** Synchronizes React views instantaneously with `localStorage` (`src/lib/store.ts` and `src/hooks/useFinanceData.ts`).
* **Offline & PWA Layer (`vite-plugin-pwa`):** Precaches all app chunks and assets, runtime-caches Google Fonts and DiceBear avatars, notifies users on app updates, and provides platform-aware install guidance.

---

## ✨ Features Breakdown

### 📊 Overview Dashboard & Reports
* **Dashboard:** Live totals for balance, monthly income, monthly expenses, 6-month Cash Flow area chart, Budget Breakdown pie chart, recent transactions, and savings progress.
* **Reports:** 12-month Income vs. Expenses bar chart, Spending by Category breakdown, Savings Rate trend line, and Top 5 Merchants by spend powered by Recharts.

### 💸 Transactions, Categories & Recurring Expenses
* **Transactions:** Add, search, filter (`All` / `Income` / `Expense`), and remove records with Zod validation and custom date-picker popovers.
* **Categories & Recurring:** Customize categories with Lucide icons and preset colors, and track daily/weekly/monthly/yearly recurring subscriptions with active/paused status.

### 🎯 Budgets, Savings Goals & Data Export
* **Budgets & Goals:** Circular SVG progress trackers for budgets and savings goals with quick contribution flows.
* **Excel Backup:** Export Transactions, Budgets, Categories, Savings Goals, and Recurring Expenses into a single `.xlsx` workbook from **Profile Settings**.

### 📱 Installable PWA & Guided Onboarding
* **Install Anywhere:** Installable on Android, iOS Safari, and Desktop (`standalone` mode) with app shortcuts for **Add Transaction**, **Dashboard**, and **Budgets**.
* **Platform-Aware Install Guide (`InstallGuideDialog`):** Auto-detects the user's browser/OS to offer 1-tap Chromium installation, visual Safari *Share → Add to Home Screen* steps, or Safari copy-link rescue for third-party iOS browsers, backed by a 7-day snoozable mobile/desktop banner and permanent menu triggers.
* **Offline Indicator & Update Prompt:** Displays an offline badge/toast when disconnected and prompts smoothly with a **Reload** action when a new version is ready.

### 🔍 Command Search, Notifications & Feedback
* **Global Command Search (`⌘K` / `Ctrl+K`):** Instant transaction lookup powered by `cmdk`.
* **In-App Feedback (`FeedbackDialog`):** Adaptive desktop dialog / mobile swipeable drawer that builds privacy-safe pre-filled **GitHub Issues**, **`mailto:`** drafts, or clipboard text without exposing any financial records.

---

## 🛠 Tech Stack

### Frontend & State Management
* **Core:** React 19, TypeScript 5, Vite 6
* **State & Storage:** Custom `LocalStore` (`localStorage`) + `useSyncExternalStore`
* **PWA & Offline:** `vite-plugin-pwa` (Workbox)
* **Styling:** Tailwind CSS v4, `clsx`, `tailwind-merge`
* **UI Components:** Radix UI, `vaul` (mobile drawers), `cmdk`, `sonner`
* **Animations:** Framer Motion, GSAP, Lenis
* **Data Visualization & Export:** Recharts, SheetJS (`xlsx`)
* **Forms & Validation:** React Hook Form, Zod

### Deployment & Testing
* **Hosting:** Vercel (SPA rewrites + Service Worker `Cache-Control` headers)
* **Testing & Quality:** Vitest, ESLint 9, Prettier

---

## 📂 Folder Structure

```text
Samriddhi-Personal-Financial-Management-Platform/
├── frontend/                     # Core Frontend Application
│   ├── public/                   # PWA icons (192, 512, maskable, Apple touch) & logos
│   ├── src/
│   │   ├── assets/               # Static images
│   │   ├── components/           # AppLayout, FeedbackDialog, InstallGuideDialog, PwaManager, UI primitives
│   │   ├── hooks/                # useFinanceData, usePwa, use-mobile
│   │   ├── lib/                  # store.ts, feedback.ts, avatars.ts & __tests__/
│   │   ├── pages/                # Landing, Onboarding, HelpCenter, ContactUs, Legal & app/* views
│   │   ├── styles.css            # Tailwind v4 theme tokens & utilities
│   │   ├── vite-env.d.ts         # Vite & vite-plugin-pwa client types
│   │   └── App.tsx               # Lazy routes & global PwaManager / Toaster
│   ├── index.html                # Meta tags, fonts & Apple PWA tags
│   ├── package.json              # Scripts & dependencies
│   ├── vercel.json               # Vercel SPA & SW cache headers
│   └── vite.config.ts            # Vite + VitePWA manifest & Workbox config
└── README.md                     # Project documentation
```

---

## 🚀 Getting Started Locally

```bash
cd frontend
npm install
npm run dev
```

### Useful Scripts (inside `frontend/`)

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server on `http://localhost:8080` |
| `npm run build` | Build production bundle + Workbox `sw.js` & `manifest.webmanifest` |
| `npm run preview` | Serve the production build locally (recommended for testing PWA offline & install) |
| `npm test` | Run Vitest unit tests |
| `npm run lint` | Run ESLint + Prettier checks |

---

## ⚠️ Disclaimer
This tool is provided for personal organization and record-keeping purposes only. It does not provide financial, investment, tax, legal, or accounting advice. Always verify important financial information independently.

---

<div align="center">
  <i>Built with ❤️ for a secure and private approach to financial organization.</i>
</div>
