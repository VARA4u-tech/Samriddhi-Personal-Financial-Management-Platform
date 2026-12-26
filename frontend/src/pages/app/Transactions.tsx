import { FormField as Field } from "@/components/FormField";
import { FormDialog as Modal } from "@/components/FormDialog";
import { ModalActions } from "@/components/ModalActions";
import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Search,
  Trash2,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import { useForm } from "react-hook-form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { parseISO, format } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTransactions, useCategories, useProfile, store } from "@/hooks/useFinanceData";

const txSchema = z.object({
  merchant: z.string().min(1, "Required"),
  amount: z.coerce.number().positive("Must be positive"),
  transaction_type: z.enum(["income", "expense"]),
  category_id: z.string().optional(),
  transaction_date: z.string().min(1, "Required"),
  notes: z.string().optional(),
});
type TxForm = z.infer<typeof txSchema>;

export default function TransactionsPage() {
  const transactions = useTransactions();
  const categories = useCategories();
  const profile = useProfile();
  const currency = profile.currency;
  const location = useLocation();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const selectedTransactionId = new URLSearchParams(location.search).get("transaction");

  const fmt = (n: number) =>
    `${currency}${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        const matchSearch =
          t.merchant.toLowerCase().includes(search.toLowerCase()) ||
          (t.notes ?? "").toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter === "all" || t.transaction_type === typeFilter;
        return matchSearch && matchType;
      }),
    [transactions, search, typeFilter],
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(txSchema),
    defaultValues: {
      transaction_type: "expense",
      transaction_date: format(new Date(), "yyyy-MM-dd"),
    },
  });
  const selectedType = watch("transaction_type");
  const selectedDate = watch("transaction_date");

  const openAdd = React.useCallback(() => {
    setEditingId(null);
    reset({
      merchant: "",
      notes: "",
      category_id: "",
      transaction_type: "expense",
      transaction_date: format(new Date(), "yyyy-MM-dd"),
    });
    setShowModal(true);
  }, [reset]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("add") === "1") {
      openAdd();
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate, openAdd]);

  useEffect(() => {
    if (!selectedTransactionId) return;
    setSearch("");
    setTypeFilter("all");
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById(`transaction-${selectedTransactionId}`);
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedTransactionId, location.key]);

  const onSubmit = (data: TxForm) => {
    const values = {
      merchant: data.merchant,
      amount: data.amount,
      transaction_type: data.transaction_type,
      category_id: data.category_id || null,
      transaction_date: data.transaction_date,
      notes: data.notes || null,
    };
    if (editingId) store.updateTransaction(editingId, values);
    else store.addTransaction(values);
    toast.success(editingId ? "Transaction updated" : "Transaction added!");
    reset({ transaction_type: "expense", transaction_date: format(new Date(), "yyyy-MM-dd") });
    setShowModal(false);
  };

  const handleDelete = (id: string, merchant: string, amount: number) => {
    if (
      !window.confirm(
        `Delete the ${fmt(amount)} transaction for ${merchant}? This cannot be undone.`,
      )
    )
      return;
    store.deleteTransaction(id);
    toast.success("Transaction deleted");
  };

  return (
    <AppLayout title="Transactions">
      <div className="p-3 sm:p-5 lg:p-8 max-w-5xl mx-auto space-y-5 pb-16">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <div className="relative min-w-0 sm:min-w-44 sm:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input
              type="search"
              aria-label="Search transactions by merchant or notes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions…"
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-flux-orange placeholder:text-muted-foreground"
            />
          </div>
          <div
            role="group"
            aria-label="Transaction type"
            className="flex flex-wrap gap-1.5 w-full sm:w-auto"
          >
            {(["all", "income", "expense"] as const).map((f) => (
              <button
                key={f}
                aria-pressed={typeFilter === f}
                onClick={() => setTypeFilter(f)}
                className={`min-h-11 flex-1 sm:flex-none px-2 sm:px-3 py-2 rounded-xl text-sm font-medium transition-all capitalize whitespace-nowrap ${
                  typeFilter === f
                    ? f === "income"
                      ? "bg-flux-green/20 text-flux-green border border-flux-green/30"
                      : f === "expense"
                        ? "bg-flux-pink/20 text-flux-pink border border-flux-pink/30"
                        : "bg-white/[0.1] text-white border border-white/[0.15]"
                    : "text-muted-foreground hover:text-white hover:bg-white/[0.05] border border-transparent"
                }`}
              >
                {f === "all" ? (
                  <>
                    <Filter size={14} className="inline mr-1" />
                    All
                  </>
                ) : (
                  f
                )}
              </button>
            ))}
          </div>
          <button
            onClick={openAdd}
            className="flex min-h-11 items-center justify-center gap-2 bg-flux-orange text-black font-semibold text-sm px-4 py-2 rounded-xl hover:bg-flux-orange/90 transition-colors flex-shrink-0"
          >
            <Plus size={16} /> Add
          </button>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] overflow-hidden">
          <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_7rem_minmax(6rem,25%)_2.75rem] gap-4 px-4 py-3 border-b border-white/[0.06] text-xs text-muted-foreground uppercase tracking-wider">
            <span>Merchant</span>
            <span>Date</span>
            <span>Amount</span>
            <span></span>
          </div>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center gap-4">
              <div className="size-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
                <Search className="size-8 text-white/20" />
              </div>
              <div>
                <p className="text-white font-medium text-lg">
                  {search || typeFilter !== "all"
                    ? "No matching transactions"
                    : "No transactions yet"}
                </p>
                <p className="text-muted-foreground text-sm mt-1 max-w-sm">
                  {search || typeFilter !== "all"
                    ? "Try adjusting your search or filters."
                    : "Start tracking your finances by adding your first transaction."}
                </p>
              </div>
              {search || typeFilter !== "all" ? (
                <button
                  onClick={() => {
                    setSearch("");
                    setTypeFilter("all");
                  }}
                  className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flux-orange"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  onClick={openAdd}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-flux-orange to-flux-pink text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Plus size={16} /> Add Transaction
                </button>
              )}
            </div>
          ) : (
            filtered.map((t, i) => (
              <motion.div
                key={t.id}
                id={`transaction-${t.id}`}
                tabIndex={-1}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className={`grid grid-cols-[minmax(0,1fr)_2.75rem] min-[400px]:grid-cols-[minmax(0,1fr)_fit-content(42%)_2.75rem] sm:grid-cols-[minmax(0,1fr)_7rem_minmax(6rem,25%)_2.75rem] items-center gap-x-2 gap-y-1 sm:gap-x-4 px-3 sm:px-4 py-3.5 border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors group last:border-0 ${selectedTransactionId === t.id ? "bg-flux-orange/10 ring-1 ring-inset ring-flux-orange/40" : ""}`}
              >
                <div className="flex flex-1 items-center gap-3 min-w-0">
                  <div
                    className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${t.transaction_type === "income" ? "bg-flux-green/15" : "bg-flux-pink/15"}`}
                  >
                    {t.transaction_type === "income" ? (
                      <ArrowDownRight size={14} className="text-flux-green" />
                    ) : (
                      <ArrowUpRight size={14} className="text-flux-pink" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{t.merchant}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      <span className="sm:hidden">
                        {format(parseISO(t.transaction_date), "MMM d")}
                      </span>
                      {t.notes && <span className="sm:hidden"> • </span>}
                      {t.notes && <span>{t.notes}</span>}
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline text-xs text-muted-foreground whitespace-nowrap">
                  {format(parseISO(t.transaction_date), "MMM d, yyyy")}
                </span>
                <span
                  className={`text-sm font-semibold max-[400px]:pl-11 max-[400px]:col-start-1 ${t.transaction_type === "income" ? "text-flux-green" : "text-flux-pink"}`}
                >
                  {t.transaction_type === "income" ? "+" : "-"}
                  {fmt(t.amount)}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Actions for ${t.merchant}, ${fmt(t.amount)}`}
                      className="max-[400px]:col-start-2 max-[400px]:row-start-1 max-[400px]:row-span-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-flux-orange"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="min-h-11"
                      onSelect={() => {
                        setEditingId(t.id);
                        reset({ ...t, notes: t.notes ?? "", category_id: t.category_id ?? "" });
                        setShowModal(true);
                      }}
                    >
                      <Pencil size={16} /> Edit transaction
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="min-h-11 text-flux-pink"
                      onSelect={() => handleDelete(t.id, t.merchant, t.amount)}
                    >
                      <Trash2 size={16} /> Delete transaction
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <Modal
            onClose={() => {
              setShowModal(false);
              reset();
            }}
            title={editingId ? "Edit Transaction" : "Add Transaction"}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex gap-2">
                {(["expense", "income"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setValue("transaction_type", t, { shouldDirty: true })}
                    aria-pressed={selectedType === t}
                    className={`flex-1 rounded-xl border py-2.5 text-sm font-medium capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flux-orange/60 ${
                      selectedType === t
                        ? t === "expense"
                          ? "border-flux-pink/40 bg-flux-pink/15 text-flux-pink shadow-[inset_0_0_0_1px_rgba(255,51,161,0.12)]"
                          : "border-flux-green/40 bg-flux-green/15 text-flux-green shadow-[inset_0_0_0_1px_rgba(0,200,120,0.12)]"
                        : "border-white/10 text-white/45 hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Field label="Merchant / Description" error={errors.merchant?.message}>
                <input
                  {...register("merchant")}
                  placeholder="e.g. Swiggy, Salary"
                  className="form-input"
                />
              </Field>
              <Field label="Amount" error={errors.amount?.message}>
                <input
                  {...register("amount")}
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="form-input"
                />
              </Field>
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-3">
                <Field label="Date" error={errors.transaction_date?.message}>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="Transaction date"
                        className="form-input flex items-center justify-between text-left"
                      >
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} className="text-flux-orange" />
                          {selectedDate
                            ? format(new Date(`${selectedDate}T00:00:00`), "MMM d, yyyy")
                            : "Choose date"}
                        </span>
                        <ChevronDown size={15} className="text-white/40" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto border-white/10 bg-[#151515] p-1 sm:p-2 text-white"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={selectedDate ? new Date(`${selectedDate}T00:00:00`) : undefined}
                        onSelect={(date) =>
                          date &&
                          setValue("transaction_date", format(date, "yyyy-MM-dd"), {
                            shouldDirty: true,
                          })
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </Field>
                <Field label="Category">
                  <select {...register("category_id")} className="form-input appearance-none">
                    <option value="">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Notes (optional)">
                <input {...register("notes")} placeholder="Optional…" className="form-input" />
              </Field>
              <ModalActions
                onCancel={() => {
                  setShowModal(false);
                  reset();
                }}
                label={editingId ? "Save changes" : "Add Transaction"}
              />
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
