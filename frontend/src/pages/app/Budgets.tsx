import { FormField as Field } from "@/components/FormField";
import { FormDialog as Modal } from "@/components/FormDialog";
import { ModalActions } from "@/components/ModalActions";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, AlertTriangle, Target } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { DashboardItem } from "@/components/DashboardItem";
import { useOutletContext } from "react-router-dom";
import { useBudgets, useCategories, useProfile, store } from "@/hooks/useFinanceData";
import type { Budget } from "@/lib/store";

const budgetSchema = z.object({
  name: z.string().min(1, "Required"),
  amount: z.coerce.number().positive("Must be positive"),
  period: z.enum(["monthly", "weekly", "yearly"]),
  category_id: z.string().optional(),
});
type BudgetForm = z.infer<typeof budgetSchema>;

export default function BudgetsPage() {
  const fullMotion = useOutletContext<boolean>();
  const budgets = useBudgets();
  const categories = useCategories();
  const profile = useProfile();
  const currency = profile.currency;
  const fmt = (n: number) =>
    `${currency}${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: { period: "monthly" },
  });

  const openAdd = () => {
    setEditing(null);
    reset({ period: "monthly" });
    setShowModal(true);
  };
  const openEdit = (b: Budget) => {
    setEditing(b);
    reset({ name: b.name, amount: b.amount, period: b.period, category_id: b.category_id ?? "" });
    setShowModal(true);
  };

  const onSubmit = (data: BudgetForm) => {
    if (editing) {
      store.updateBudget(editing.id, { ...data, category_id: data.category_id || null });
      toast.success("Budget updated!");
    } else {
      store.addBudget({ ...data, spent: 0, category_id: data.category_id || null });
      toast.success("Budget created!");
    }
    setShowModal(false);
    reset();
  };

  const handleDelete = (id: string) => {
    store.deleteBudget(id);
    toast.success("Deleted");
  };

  return (
    <>
      <div className="p-3 sm:p-5 lg:p-8 max-w-5xl mx-auto pb-16">
        <div className="flex flex-wrap gap-2 items-center justify-between mb-6">
          <p className="text-sm text-white/40">
            {budgets.length} budget{budgets.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={openAdd}
            className="flex min-h-11 items-center gap-2 bg-flux-orange text-black font-semibold text-sm px-4 py-2 rounded-xl hover:bg-flux-orange/90 transition-colors"
          >
            <Plus size={16} /> New Budget
          </button>
        </div>

        {budgets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center gap-4">
            <div className="size-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
              <Target className="size-8 text-white/20" />
            </div>
            <div>
              <p className="text-white font-medium text-lg">No budgets set</p>
              <p className="text-white/40 text-sm mt-1 max-w-sm">
                Set your first budget to take control of your spending.
              </p>
            </div>
            <button
              onClick={openAdd}
              className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-flux-orange to-flux-pink text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus size={16} /> Create Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {budgets.map((b, i) => {
              const pct = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0;
              const over = b.spent > b.amount;
              const radius = 36;
              const circumference = 2 * Math.PI * radius;
              const strokeDash = (pct / 100) * circumference;
              return (
                <DashboardItem
                  key={b.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={`rounded-2xl border p-5 relative group ${over ? "bg-flux-pink/[0.06] border-flux-pink/20" : "bg-white/[0.03] border-white/[0.08]"}`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative size-20 flex-shrink-0">
                      <svg className="size-20 -rotate-90" viewBox="0 0 88 88">
                        <circle
                          cx="44"
                          cy="44"
                          r={radius}
                          fill="none"
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="7"
                        />
                        <motion.circle
                          cx="44"
                          cy="44"
                          r={radius}
                          fill="none"
                          stroke={over ? "#ff33a1" : "#d1ff26"}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          initial={fullMotion ? { strokeDashoffset: circumference } : false}
                          animate={{ strokeDashoffset: circumference - strokeDash }}
                          transition={
                            fullMotion
                              ? { duration: 0.9, delay: i * 0.07, ease: "easeOut" }
                              : { duration: 0 }
                          }
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span
                          className={`text-sm font-bold ${over ? "text-flux-pink" : "text-white"}`}
                        >
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold flex items-center gap-2">
                        {b.name}
                        {over && (
                          <AlertTriangle size={14} className="text-flux-pink flex-shrink-0" />
                        )}
                      </p>
                      <p className="text-xs text-white/40 mt-0.5 capitalize">{b.period}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-2 gap-y-1 items-center justify-between text-sm">
                    <span className={over ? "text-flux-pink font-semibold" : "text-white/70"}>
                      {fmt(b.spent)} spent
                    </span>
                    <span className="text-white/40">of {fmt(b.amount)}</span>
                  </div>
                  <div className="mt-3 flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`Edit budget ${b.name}`}
                      onClick={() => openEdit(b)}
                      className="size-11 focus-visible:outline-2 focus-visible:outline-flux-orange rounded-lg bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center text-white/70 hover:text-white transition-all"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete budget ${b.name}`}
                      onClick={() => handleDelete(b.id)}
                      className="size-11 focus-visible:outline-2 focus-visible:outline-flux-orange rounded-lg bg-flux-pink/10 hover:bg-flux-pink/20 flex items-center justify-center text-flux-pink hover:text-flux-pink transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </DashboardItem>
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
            title={editing ? "Edit Budget" : "New Budget"}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Budget Name" error={errors.name?.message}>
                <input {...register("name")} placeholder="e.g. Groceries" className="form-input" />
              </Field>
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-3">
                <Field label="Limit Amount" error={errors.amount?.message}>
                  <input
                    {...register("amount")}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="form-input"
                  />
                </Field>
                <Field label="Period">
                  <select {...register("period")} className="form-input">
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </Field>
              </div>
              <Field label="Category (optional)">
                <select {...register("category_id")} className="form-input">
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <ModalActions
                onCancel={() => {
                  setShowModal(false);
                  reset();
                }}
                label={editing ? "Update" : "Create Budget"}
              />
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
