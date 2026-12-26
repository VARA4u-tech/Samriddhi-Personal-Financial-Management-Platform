import { FormField as Field } from "@/components/FormField";
import { FormDialog as Modal } from "@/components/FormDialog";
import { ModalActions } from "@/components/ModalActions";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, RefreshCw, Pause, Play } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { useRecurringExpenses, useProfile, store } from "@/hooks/useFinanceData";
import type { RecurringExpense } from "@/lib/store";

const reSchema = z.object({
  name: z.string().min(1, "Required"),
  amount: z.coerce.number().positive("Must be positive"),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
  next_date: z.string().min(1, "Required"),
  status: z.enum(["active", "paused"]),
});
type REForm = z.infer<typeof reSchema>;

const PAYMENTS_PER_YEAR: Record<RecurringExpense["frequency"], number> = {
  daily: 365,
  weekly: 52,
  monthly: 12,
  yearly: 1,
};

const FREQ_COLORS: Record<string, string> = {
  daily: "#d1ff26",
  weekly: "#38bdf8",
  monthly: "#ff7b00",
  yearly: "#9b5de5",
};

export default function RecurringPage() {
  const expenses = useRecurringExpenses();
  const profile = useProfile();
  const currency = profile.currency;
  const fmt = (n: number) =>
    `${currency}${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<RecurringExpense | null>(null);

  const annualEstimate = expenses
    .filter((e) => e.status === "active")
    .reduce((sum, e) => sum + e.amount * PAYMENTS_PER_YEAR[e.frequency], 0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reSchema),
    defaultValues: {
      frequency: "monthly",
      status: "active",
      next_date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const openAdd = () => {
    setEditing(null);
    reset({ frequency: "monthly", status: "active", next_date: format(new Date(), "yyyy-MM-dd") });
    setShowModal(true);
  };
  const openEdit = (e: RecurringExpense) => {
    setEditing(e);
    reset({
      name: e.name,
      amount: e.amount,
      frequency: e.frequency,
      next_date: e.next_date,
      status: e.status,
    });
    setShowModal(true);
  };

  const onSubmit = (data: REForm) => {
    if (editing) {
      store.updateRecurringExpense(editing.id, data);
      toast.success("Updated!");
    } else {
      store.addRecurringExpense(data);
      toast.success("Added!");
    }
    setShowModal(false);
    reset();
  };

  const toggleStatus = (e: RecurringExpense) => {
    store.updateRecurringExpense(e.id, { status: e.status === "active" ? "paused" : "active" });
    toast.success(e.status === "active" ? "Paused" : "Resumed");
  };

  return (
    <AppLayout title="Recurring Expenses">
      <div className="p-3 sm:p-5 lg:p-8 max-w-4xl mx-auto pb-16 space-y-5">
        <div className="rounded-2xl bg-gradient-to-br from-flux-orange/15 to-flux-violet/10 border border-flux-orange/20 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Estimated monthly average
            </p>
            <p className="font-display text-3xl font-bold">{fmt(annualEstimate / 12)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Based on active recurring expenses.
            </p>
          </div>
          <RefreshCw size={32} className="text-flux-orange/40" />
        </div>

        <div className="flex flex-wrap gap-2 items-center justify-between">
          <p className="text-sm text-white/40">
            {expenses.length} subscription{expenses.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={openAdd}
            className="flex min-h-11 items-center gap-2 bg-flux-orange text-black font-semibold text-sm px-4 py-2 rounded-xl hover:bg-flux-orange/90 transition-colors"
          >
            <Plus size={16} /> Add Recurring
          </button>
        </div>

        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="text-4xl">🔄</div>
            <p className="text-white/30 text-sm">No recurring expenses yet</p>
            <button
              onClick={openAdd}
              className="min-h-11 text-sm text-flux-orange hover:underline flex items-center gap-1"
            >
              <Plus size={14} /> Add subscription
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.05]">
            {expenses.map((e, i) => {
              const freqColor = FREQ_COLORS[e.frequency] ?? "#fff";
              const paused = e.status === "paused";
              return (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-4 py-4 group hover:bg-white/[0.03] transition-colors ${paused ? "opacity-50" : ""}`}
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4 flex-1">
                    <div
                      className="size-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${freqColor}18` }}
                    >
                      <RefreshCw size={18} style={{ color: freqColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{e.name}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-md capitalize"
                          style={{ background: `${freqColor}18`, color: freqColor }}
                        >
                          {e.frequency}
                        </span>
                        <span className="text-xs text-white/40 truncate">
                          Next: {format(parseISO(e.next_date), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <div className="max-w-[46%] text-right shrink-0">
                      <p className="font-semibold text-sm">{fmt(e.amount)}</p>
                      <p className="text-xs text-white/40">/{e.frequency}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`${paused ? "Resume" : "Pause"} recurring expense ${e.name}`}
                      onClick={() => toggleStatus(e)}
                      className="size-11 focus-visible:outline-2 focus-visible:outline-flux-orange rounded-lg bg-white/[0.07] hover:bg-white/[0.14] flex items-center justify-center text-white/70 hover:text-white transition-all"
                    >
                      {paused ? <Play size={16} /> : <Pause size={16} />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit recurring expense ${e.name}`}
                      onClick={() => openEdit(e)}
                      className="size-11 focus-visible:outline-2 focus-visible:outline-flux-orange rounded-lg bg-white/[0.07] hover:bg-white/[0.14] flex items-center justify-center text-white/70 hover:text-white transition-all"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete recurring expense ${e.name}`}
                      onClick={() => {
                        store.deleteRecurringExpense(e.id);
                        toast.success("Deleted");
                      }}
                      className="size-11 focus-visible:outline-2 focus-visible:outline-flux-orange rounded-lg bg-flux-pink/10 hover:bg-flux-pink/20 flex items-center justify-center text-flux-pink hover:text-flux-pink transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <Modal
            onClose={() => {
              setShowModal(false);
              reset();
            }}
            title={editing ? "Edit Recurring" : "Add Recurring Expense"}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Name" error={errors.name?.message}>
                <input
                  {...register("name")}
                  placeholder="e.g. Netflix, Rent"
                  className="form-input"
                />
              </Field>
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-3">
                <Field label="Amount" error={errors.amount?.message}>
                  <input
                    {...register("amount")}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="form-input"
                  />
                </Field>
                <Field label="Frequency">
                  <select {...register("frequency")} className="form-input">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-3">
                <Field label="Next Date" error={errors.next_date?.message}>
                  <input {...register("next_date")} type="date" className="form-input" />
                </Field>
                <Field label="Status">
                  <select {...register("status")} className="form-input">
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </Field>
              </div>
              <ModalActions
                onCancel={() => {
                  setShowModal(false);
                  reset();
                }}
                label={editing ? "Update" : "Add"}
              />
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
