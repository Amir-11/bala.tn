import { useEffect, useRef } from "react";

/** Drives a native <dialog>: showModal() gives the focus trap, Escape and the top layer for free. */
export function useDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);
  return ref;
}
