import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";

import PageTransition from "./components/PageTransition";
import { PwaManager } from "./components/PwaManager";
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const DashboardPage = lazy(() => import("./pages/app/Dashboard"));
const TransactionsPage = lazy(() => import("./pages/app/Transactions"));
const BudgetsPage = lazy(() => import("./pages/app/Budgets"));
const CategoriesPage = lazy(() => import("./pages/app/Categories"));
const RecurringPage = lazy(() => import("./pages/app/RecurringExpenses"));
const SavingsGoalsPage = lazy(() => import("./pages/app/SavingsGoals"));
const ReportsPage = lazy(() => import("./pages/app/Reports"));
const ProfilePage = lazy(() => import("./pages/app/Profile"));

export default function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <PwaManager />
      <Toaster
        position="top-right"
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
              className="flex min-h-screen items-center justify-center bg-background text-sm text-foreground/70"
            >
              Loading page…
            </div>
          }
        >
          <Routes location={location} key={location.pathname}>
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

            {/* App — no auth required */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dashboard/transactions" element={<TransactionsPage />} />
            <Route path="/dashboard/budgets" element={<BudgetsPage />} />
            <Route path="/dashboard/categories" element={<CategoriesPage />} />
            <Route path="/dashboard/recurring" element={<RecurringPage />} />
            <Route path="/dashboard/savings" element={<SavingsGoalsPage />} />
            <Route path="/dashboard/reports" element={<ReportsPage />} />
            <Route path="/dashboard/profile" element={<ProfilePage />} />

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
