export function ModalActions({
  onCancel,
  label,
  loading,
}: {
  onCancel: () => void;
  label: string;
  loading?: boolean;
}) {
  return (
    <div className="flex gap-3 pt-1">
      <button
        type="button"
        onClick={onCancel}
        className="min-h-11 flex-1 px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flux-orange rounded-xl border border-white/[0.1] text-sm text-white/75 hover:text-white transition-all"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={loading}
        className="min-h-11 flex-1 px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flux-orange rounded-xl bg-flux-orange text-black font-semibold text-sm hover:bg-flux-orange/90 transition-colors disabled:opacity-50"
      >
        {loading ? "Saving…" : label}
      </button>
    </div>
  );
}
