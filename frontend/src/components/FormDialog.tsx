import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function FormDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-md rounded-2xl bg-[#111] border-white/10 p-6"
      >
        <DialogTitle className="pr-9 font-display text-lg">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}
