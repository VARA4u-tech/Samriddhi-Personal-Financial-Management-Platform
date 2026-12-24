import { z } from "zod";
import { store } from "./store";

const id = z.string().min(1);
const record = z.object({ id, created_at: z.string() });
const date = z.string().date();
const amount = z.number().finite();
const schemas = {
  transactions: record.extend({
    merchant: z.string(),
    amount,
    transaction_type: z.enum(["income", "expense"]),
    category_id: id.nullable(),
    transaction_date: date,
    notes: z.string().nullable(),
  }),
  budgets: record.extend({
    name: z.string(),
    amount,
    spent: amount,
    period: z.enum(["monthly", "weekly", "yearly"]),
    category_id: id.nullable(),
  }),
  goals: record.extend({
    name: z.string(),
    target_amount: amount,
    current_amount: amount,
    color: z.string(),
    target_date: date.nullable(),
  }),
  recurring: record.extend({
    name: z.string(),
    amount,
    frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
    next_date: date,
    status: z.enum(["active", "paused"]),
  }),
  categories: record.extend({ name: z.string(), icon: z.string(), color: z.string() }),
};

// Read only the original, unprefixed guest collections. Never initialize or reset them here.
export function reviewGuestImport(uid: string, manual = false) {
  const target = store.guestImportTarget(uid, manual);
  if (!target) return null;
  const { current, defaults } = target;
  const source = new Map<string, string | null>();

  function missing<T extends { id: string }>(
    key: keyof typeof current,
    schema: z.ZodType<T>,
    existing: T[],
  ) {
    const raw = localStorage.getItem("samriddhi_" + key);
    source.set("samriddhi_" + key, raw);
    const entries = schema.array().parse(raw === null ? [] : JSON.parse(raw));
    const seen = new Set(existing.map((entry) => entry.id));
    return entries.filter((entry) => {
      if (seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    });
  }

  const transactions = missing("transactions", schemas.transactions, current.transactions);
  const budgets = missing("budgets", schemas.budgets, current.budgets);
  const referenced = new Set([...transactions, ...budgets].map((item) => item.category_id));
  // A deleted default category alone should never trigger an import invitation.
  const categories = missing("categories", schemas.categories, current.categories).filter(
    (item) => referenced.has(item.id) || !defaults.some((seed) => seed.id === item.id),
  );
  const available = new Set([...current.categories, ...categories].map((item) => item.id));
  for (const item of [...transactions, ...budgets]) {
    if (item.category_id && !available.has(item.category_id)) item.category_id = null;
  }
  const additions = {
    transactions,
    budgets,
    goals: missing("goals", schemas.goals, current.goals),
    recurring: missing("recurring", schemas.recurring, current.recurring),
    categories,
  };
  const counts = {
    transactions: transactions.length,
    budgets: budgets.length,
    goals: additions.goals.length,
    recurring: additions.recurring.length,
    categories: categories.length,
  };
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (!total) return null;
  const hasRecords = !!(
    current.transactions.length ||
    current.budgets.length ||
    current.goals.length ||
    current.recurring.length ||
    current.categories.some((item) => !defaults.some((seed) => seed.id === item.id))
  );

  return {
    total,
    counts,
    hasRecords,
    skip: target.skip,
    confirm() {
      for (const [key, raw] of source) {
        if (localStorage.getItem(key) !== raw) throw new Error("Guest records changed");
      }
      target.append(additions);
    },
  };
}
