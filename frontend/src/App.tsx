import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, useLocation, useMatch } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";

import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { AuthContext } from "@/hooks/useAuth";
import { switchWorkspace } from "@/lib/store";
import PageTransition from "./components/PageTransition";
import { useVisualViewport } from "./hooks/useVisualViewport";
import { PwaManager } from "./components/PwaManager";
import { ConsentGate, RequireConsent } from "./components/ConsentGate";
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const AppLayout = lazy(() => import("./components/AppLayout"));
const DashboardPage = lazy(() => import("./pages/app/Dashboard"));
const TransactionsPage = lazy(() => import("./pages/app/Transactions"));
const BudgetsPage = lazy(() => import("./pages/app/Budgets"));
const CategoriesPage = lazy(() => import("./pages/app/Categories"));
const RecurringPage = lazy(() => import("./pages/app/RecurringExpenses"));
const SavingsGoalsPage = lazy(() => import("./pages/app/SavingsGoals"));
const ReportsPage = lazy(() => import("./pages/app/Reports"));
const ProfilePage = lazy(() => import("./pages/app/Profile"));

const DASHBOARD_ROUTES = [
  ["/dashboard", DashboardPage],
  ["/dashboard/transactions", TransactionsPage],
  ["/dashboard/budgets", BudgetsPage],
  ["/dashboard/categories", CategoriesPage],
  ["/dashboard/recurring", RecurringPage],
  ["/dashboard/savings", SavingsGoalsPage],
  ["/dashboard/reports", ReportsPage],
  ["/dashboard/profile", ProfilePage],
] as const;

export default function App() {
  useVisualViewport();
  const [user, setUser] = useState<User | null | undefined>(auth ? undefined : null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (current) => {
      switchWorkspace(current?.uid ?? null);
      setUser(current);
    });
  }, []);

  if (user === undefined) {
    return (
      <div role="status" className="grid page-height place-items-center">
        Opening Samriddhi…
      </div>
    );
  }

  return (
    <AuthContext.Provider value={user}>
      <Workspace key={user ? "user:" + user.uid : "guest"} />
    </AuthContext.Provider>
  );
}

function Workspace() {
  const location = useLocation();
  // Dashboard pages share a scroll container and navigation for the entire visit.
  const pageKey = useMatch("/dashboard/*") ? "/dashboard" : location.pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pageKey]);

  return (
    <>
      <PwaManager />
      <ConsentGate />
      <Toaster
        position="top-right"
        offset={{ top: "calc(var(--safe-top) + 24px)", right: "calc(var(--safe-right) + 24px)" }}
        mobileOffset={{
          top: "calc(var(--safe-top) + 16px)",
          left: "calc(var(--safe-left) + 16px)",
          right: "calc(var(--safe-right) + 16px)",
        }}
        toastOptions={{
          style: {
            background: "#111",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#fff",
            borderRadius: "1rem",
            fontFamily: "DM Sans, sans-serif",
          },
        }}
      />
      <AnimatePresence mode="wait">
        <Suspense
          fallback={
            <div
              role="status"
              className="flex page-height items-center justify-center bg-background text-sm text-foreground/70"
            >
              Loading page…
            </div>
          }
        >
          <Routes location={location} key={pageKey}>
            {/* Landing */}
            <Route
              path="/"
              element={
                <PageTransition>
                  <Index />
                </PageTransition>
              }
            />
            <Route
              path="/onboarding"
              element={
                <PageTransition>
                  <Onboarding />
                </PageTransition>
              }
            />

            {/* App — gated behind explicit legal consent */}
            <Route
              element={
                <RequireConsent>
                  <AppLayout />
                </RequireConsent>
              }
            >
              {DASHBOARD_ROUTES.map(([path, PageComponent]) => (
                <Route key={path} path={path} element={<PageComponent />} />
              ))}
            </Route>

            {/* Legal & Support */}
            <Route
              path="/privacy-policy"
              element={
                <PageTransition>
                  <PrivacyPolicy />
                </PageTransition>
              }
            />
            <Route
              path="/terms-and-conditions"
              element={
                <PageTransition>
                  <TermsAndConditions />
                </PageTransition>
              }
            />
            <Route
              path="/help-center"
              element={
                <PageTransition>
                  <HelpCenter />
                </PageTransition>
              }
            />
            <Route
              path="/contact-us"
              element={
                <PageTransition>
                  <ContactUs />
                </PageTransition>
              }
            />

            {/* 404 */}
            <Route
              path="*"
              element={
                <PageTransition>
                  <NotFound />
                </PageTransition>
              }
            />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
}
