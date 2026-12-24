import { useState } from "react";
import { ArrowDownToLine, FolderInput, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { reviewGuestImport } from "@/lib/guestImport";

type Review = NonNullable<ReturnType<typeof reviewGuestImport>>;
const labels = {
  transactions: "Transactions",
  budgets: "Budgets",
  goals: "Savings goals",
  recurring: "Recurring expenses",
  categories: "Categories",
};

export function GuestImportChoice({
  review,
  email,
  onFinish,
  manual = false,
}: {
  review: Review;
  email: string | null;
  onFinish: () => void;
  manual?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const title = "Bring your guest data with you?";
  const description = (
    <>
      Copy your guest records from this browser into the local workspace for{" "}
      <strong className="break-all font-medium text-white">{email || "this account"}</strong>.
    </>
  );

  function confirm() {
    try {
      review.confirm();
    } catch {
      setFailed(true);
      return;
    }
    toast.success(`Imported ${review.total} guest ${review.total === 1 ? "record" : "records"}.`);
    onFinish();
  }

  function skip() {
    if (!manual) {
      try {
        review.skip();
      } catch {
        toast.error("Couldn’t save your choice. You may be asked again.");
      }
    }
    onFinish();
  }

  return (
    <div className="space-y-5 text-white">
      <div className="flex items-center gap-2 text-sm font-medium text-flux-orange">
        <FolderInput size={18} aria-hidden="true" /> Guest workspace
      </div>
      <div className="space-y-2">
        {manual ? (
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
        ) : (
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        )}
        {manual ? (
          <DialogDescription className="leading-relaxed text-white/75">
            {description}
          </DialogDescription>
        ) : (
          <p className="text-sm leading-relaxed text-white/75">{description}</p>
        )}
      </div>
      <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 px-4">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) =>
          review.counts[key] > 0 ? (
            <div key={key} className="flex justify-between gap-3 py-2.5 text-sm">
              <dt className="text-white/80">{labels[key]}</dt>
              <dd className="font-semibold tabular-nums">{review.counts[key]}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <p className="flex gap-2 text-sm leading-relaxed text-white/75">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
        Only import your own records. Originals stay in Guest, and existing account records stay
        unchanged.
      </p>
      {failed && (
        <p role="alert" className="text-sm text-red-300">
          Couldn’t finish the import. Your guest records are safe. Check browser storage and reload
          before trying again.
        </p>
      )}
      <div className="grid gap-2">
        <button
          type="button"
          onClick={confirm}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-flux-orange px-4 font-semibold text-black hover:brightness-110"
        >
          <ArrowDownToLine size={18} aria-hidden="true" /> Import My Data
        </button>
        <button
          type="button"
          onClick={skip}
          className="min-h-11 rounded-xl text-sm font-medium text-white/80 hover:bg-white/5 hover:text-white"
        >
          {manual ? "Cancel" : review.hasRecords ? "Keep Separate" : "Start Fresh"}
        </button>
        {!manual && (
          <p className="text-center text-xs text-white/65">
            You can also import later in Profile Settings.
          </p>
        )}
      </div>
    </div>
  );
}

export function GuestImportSettings({ uid, email }: { uid: string; email: string | null }) {
  const [review, setReview] = useState<Review | null>(null);

  function checkGuestData() {
    try {
      const available = reviewGuestImport(uid, true);
      if (!available) toast.info("No new guest records to import in this browser.");
      setReview(available);
    } catch {
      toast.error("Couldn’t read the guest records. No changes were made.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={checkGuestData}
        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-flux-orange hover:underline"
      >
        <FolderInput size={16} aria-hidden="true" /> Import guest data
      </button>
      {review && (
        <Dialog open onOpenChange={(open) => !open && setReview(null)}>
          <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border-white/10 bg-[#141312] sm:rounded-3xl">
            <GuestImportChoice
              review={review}
              email={email}
              manual
              onFinish={() => setReview(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
