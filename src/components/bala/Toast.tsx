import { Check, Info, TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { useBala } from "@/lib/store";

/**
 * Toasts sit in a manual popover so they land in the top layer, above an open
 * sheet or bag. Re-showing the popover moves it back on top of the newest dialog.
 */
export function Toasts() {
  const toasts = useBala((s) => s.toasts);
  const ref = useRef<HTMLDivElement>(null);
  const last = toasts.at(-1)?.id ?? 0;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.showPopover !== "function") return;
    try {
      if (el.matches(":popover-open")) el.hidePopover();
      if (last > 0) el.showPopover();
    } catch {
      // Without popover support the list still renders in place.
    }
  }, [last]);

  return (
    <div ref={ref} popover="manual" className="toasts" role="status" aria-live="polite">
      <ul className="flex flex-col items-center gap-2">
        {toasts.map((t) => {
          const Icon = t.tone === "ok" ? Check : t.tone === "error" ? TriangleAlert : Info;
          return (
            <li
              key={t.id}
              className={`toast flex max-w-full items-center gap-2 rounded-md border-[3px] border-ink px-4 py-2.5 font-semibold shadow-hard ${
                t.tone === "ok"
                  ? "bg-tag text-tag-foreground"
                  : t.tone === "error"
                    ? "bg-card text-card-foreground"
                    : "bg-card text-card-foreground"
              }`}
            >
              <Icon className={`size-5 shrink-0 ${t.tone === "error" ? "text-destructive" : ""}`} aria-hidden="true" />
              <span>{t.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
