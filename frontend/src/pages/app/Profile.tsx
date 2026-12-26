import React, { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { PushSettings } from "@/components/PushSettings";
import { GuestImportSettings } from "@/components/GuestImport";
import { store } from "@/lib/store";
import { useProfile } from "@/hooks/useFinanceData";
import { useAuth } from "@/hooks/useAuth";
import { logOut } from "@/lib/firebase";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Save,
  Download,
  AlertTriangle,
  UserX,
  Check,
  MessageSquarePlus,
  Smartphone,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { AVATAR_OPTIONS } from "@/lib/avatars";
import { openFeedbackDialog } from "@/lib/feedback";
import { openInstallGuide, usePwaInstall } from "@/hooks/usePwa";
import { OpenSourceSupportCard } from "@/components/OpenSourceBadge";
import * as XLSX from "xlsx";
import { parseISO, format } from "date-fns";

export default function Profile() {
  const navigate = useNavigate();
  const profile = useProfile();
  const { user } = useAuth();

  async function leaveAccount() {
    try {
      await logOut();
      navigate("/onboarding", { replace: true });
    } catch {
      toast.error("Couldn't sign out. Please try again.");
    }
  }
  const { canInstall, isInstalled, isIosInstallable, promptInstall } = usePwaInstall();

  const [name, setName] = useState(profile.display_name);
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatar || "");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    store.updateProfile({ display_name: name.trim(), avatar: selectedAvatar });
    toast.success("Profile updated successfully!");
    navigate("/dashboard");
  };

  const handleExportData = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Transactions
      const txs = store.getTransactions().map((t) => ({
        Date: format(parseISO(t.transaction_date), "yyyy-MM-dd"),
        Type: t.transaction_type,
        Merchant: t.merchant,
        Category:
          store.getCategories().find((c) => c.id === t.category_id)?.name || "Uncategorized",
        Amount: t.amount,
        Notes: t.notes || "",
      }));
      const wsTxs = XLSX.utils.json_to_sheet(txs);
      XLSX.utils.book_append_sheet(wb, wsTxs, "Transactions");

      // Budgets
      const budgets = store.getBudgets().map((b) => ({
        Name: b.name,
        Amount: b.amount,
        Spent: b.spent,
        Period: b.period,
        Category: store.getCategories().find((c) => c.id === b.category_id)?.name || "None",
      }));
      const wsBudgets = XLSX.utils.json_to_sheet(budgets);
      XLSX.utils.book_append_sheet(wb, wsBudgets, "Budgets");

      // Categories
      const categories = store.getCategories().map((c) => ({
        Name: c.name,
        Icon: c.icon,
      }));
      const wsCategories = XLSX.utils.json_to_sheet(categories);
      XLSX.utils.book_append_sheet(wb, wsCategories, "Categories");

      // Goals
      const goals = store.getSavingsGoals().map((g) => ({
        Name: g.name,
        "Target Amount": g.target_amount,
        "Current Amount": g.current_amount,
        "Target Date": g.target_date ? format(parseISO(g.target_date), "yyyy-MM-dd") : "",
      }));
      const wsGoals = XLSX.utils.json_to_sheet(goals);
      XLSX.utils.book_append_sheet(wb, wsGoals, "Savings Goals");

      // Recurring
      const recurring = store.getRecurringExpenses().map((r) => ({
        Name: r.name,
        Amount: r.amount,
        Frequency: r.frequency,
        "Next Date": r.next_date ? format(parseISO(r.next_date), "yyyy-MM-dd") : "",
        Status: r.status,
      }));
      const wsRecurring = XLSX.utils.json_to_sheet(recurring);
      XLSX.utils.book_append_sheet(wb, wsRecurring, "Recurring");

      XLSX.writeFile(wb, `Samriddhi_Data_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
      toast.success("Data exported successfully!");
    } catch (error) {
      toast.error("Failed to export data.");
      console.error(error);
    }
  };

  const handleResetFinancialData = () => {
    if (
      confirm(
        "Reset financial data?\n\nThis will permanently remove your locally stored expense and income records. Your profile name will remain unchanged.",
      )
    ) {
      store.resetFinancialData();
      toast.success("Financial data reset successfully.");
      navigate("/dashboard");
    }
  };

  const handleResetProfile = () => {
    if (
      confirm(
        "Reset this browser's display name and avatar? Your financial records and any Firebase account will remain.",
      )
    ) {
      store.resetProfile();
      toast.success("Profile reset successfully.");
      if (user) void leaveAccount();
      else navigate("/");
    }
  };

  return (
    <AppLayout title="Profile Settings">
      <div className="p-3 sm:p-5 lg:p-10 max-w-4xl mx-auto space-y-8">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-foreground/10 bg-card p-6 sm:p-8">
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="font-display text-xl font-semibold">
              {user ? "Signed in" : "Guest workspace"}
            </h2>
            {user && <p className="break-all text-sm text-flux-orange">{user.email}</p>}
            <p className="mt-2 text-sm text-muted-foreground">
              {user
                ? "Your records stay in this browser. Sign back in here to reopen them."
                : "Sign in to open a separate workspace. You can choose to copy your guest records."}
            </p>
            {user && <GuestImportSettings uid={user.uid} email={user.email} />}
          </div>
          <button
            onClick={() => (user ? void leaveAccount() : navigate("/onboarding"))}
            className="rounded-xl bg-flux-orange px-5 py-3 font-semibold text-black hover:brightness-110"
          >
            {user ? "Sign out" : "Sign in"}
          </button>
        </section>
        {user && <PushSettings uid={user.uid} />}
        {/* Edit Profile Section */}
        <section className="bg-card border border-foreground/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl font-display font-semibold mb-6">Edit My Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-muted-foreground ml-1">
                Display Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-background border border-foreground/10 rounded-2xl px-5 py-4 text-foreground font-medium text-lg focus:outline-none focus:ring-2 focus:ring-flux-orange/20 transition-all"
                required
              />
            </div>
            <div className="space-y-3 pt-4">
              <label className="text-sm font-medium text-muted-foreground ml-1">Avatar</label>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {AVATAR_OPTIONS.map((avatar, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-300 bg-white ${
                      selectedAvatar === avatar
                        ? "border-flux-orange scale-105 shadow-xl"
                        : "border-transparent hover:border-foreground/20 hover:scale-105"
                    }`}
                  >
                    <img
                      src={avatar}
                      alt={`Avatar ${idx}`}
                      className="w-full h-full object-cover"
                    />
                    {selectedAvatar === avatar && (
                      <div className="absolute bottom-1 right-1 bg-flux-orange text-white rounded-full p-0.5">
                        <Check size={12} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={
                (!name.trim() || name === profile.display_name) && selectedAvatar === profile.avatar
              }
              type="submit"
              className="w-full rounded-2xl bg-foreground text-background font-semibold text-lg py-4 px-6 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-foreground/90 mt-4"
            >
              <Save size={20} /> Save Changes
            </motion.button>
          </form>
        </section>

        {/* Install App (PWA) Section */}
        <section className="bg-card border border-foreground/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl font-display font-semibold mb-2">Install as App (PWA)</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            Install Samriddhi on your phone or desktop for fast home-screen launch and full offline
            access. All your financial records stay locally in your browser.
          </p>

          {isInstalled ? (
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-flux-green/15 border border-flux-green/30 px-5 py-3.5 text-sm font-semibold text-flux-green">
              <CheckCircle2 size={18} />
              Samriddhi is installed on this device
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                {canInstall && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={async () => {
                      const outcome = await promptInstall();
                      if (outcome === "accepted") {
                        toast.success("Samriddhi installed!");
                      } else if (outcome === "unavailable") {
                        openInstallGuide();
                      }
                    }}
                    className="rounded-2xl bg-flux-orange text-[#0f0e0d] font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-flux-orange/90 cursor-pointer"
                  >
                    <Smartphone size={20} /> Install Samriddhi App
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={openInstallGuide}
                  className={
                    canInstall
                      ? "rounded-2xl border border-foreground/15 bg-white/[0.04] text-foreground font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-white/[0.08] cursor-pointer"
                      : "rounded-2xl bg-flux-orange text-[#0f0e0d] font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-flux-orange/90 cursor-pointer"
                  }
                >
                  <HelpCircle size={20} />
                  {canInstall ? "View Install Guide" : "How to Install App"}
                </motion.button>
              </div>
              {isIosInstallable && !canInstall && (
                <p className="text-xs text-muted-foreground">
                  In Safari, tap <span className="text-white font-medium">Share</span> then choose{" "}
                  <span className="text-white font-medium">Add to Home Screen</span>.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Data Export Section */}
        <section className="bg-card border border-foreground/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl font-display font-semibold mb-2">Export Data</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            Your data stays on your device. Export a personal backup whenever you need it. The
            export contains all your transactions, budgets, categories, and savings goals in an
            Excel spreadsheet.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportData}
            className="rounded-2xl bg-flux-lime/10 border border-flux-lime/20 text-flux-lime font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-flux-lime/20"
          >
            <Download size={20} /> Download My Data
          </motion.button>
        </section>

        {/* Feedback Section */}
        <section className="bg-card border border-foreground/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl font-display font-semibold mb-2">Share Feedback</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            Spotted a bug or have an idea to make Samriddhi better? Send feedback via a pre-filled
            GitHub Issue or email without exposing any of your financial data.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openFeedbackDialog}
            className="rounded-2xl bg-flux-orange/15 border border-flux-orange/30 text-flux-orange font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-flux-orange/25 cursor-pointer"
          >
            <MessageSquarePlus size={20} /> Send Feedback
          </motion.button>
        </section>

        {/* Open Source Support Section */}
        <OpenSourceSupportCard />

        {/* Danger Zone */}
        <section className="bg-destructive/5 border border-destructive/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl font-display font-semibold mb-2 text-destructive">Danger Zone</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            These actions are irreversible. Please proceed with caution.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleResetFinancialData}
              className="flex-1 rounded-2xl bg-destructive text-destructive-foreground font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all shadow-sm hover:bg-destructive/90"
            >
              <AlertTriangle size={20} /> Reset Financial Data
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleResetProfile}
              className="flex-1 rounded-2xl bg-background border border-destructive text-destructive font-semibold py-4 px-6 flex items-center justify-center gap-2 transition-all hover:bg-destructive/10"
            >
              <UserX size={20} /> Reset Profile
            </motion.button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
