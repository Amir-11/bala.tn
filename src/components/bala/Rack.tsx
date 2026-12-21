import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Item } from "@/lib/bala";
import { pieces } from "@/lib/format";
import { Hanger, HangerSkeleton } from "./Hanger";

type Drag = { x: number; left: number; moved: boolean };

export function Rack({
  id,
  label,
  items,
  loading,
  mine,
  rackIndex,
}: {
  id: string;
  label: string;
  items: Item[];
  loading: boolean;
  mine: Set<string>;
  rackIndex: number;
}) {
  const scroller = useRef<HTMLUListElement>(null);
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);

  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, items.length, loading]);

  const nudge = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const endDrag = () => {
    const el = scroller.current;
    if (drag.current?.moved && el) {
      el.classList.remove("is-dragging");
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
    }
    drag.current = null;
  };

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[11.5rem] pt-8 sm:scroll-mt-32 sm:pt-10">
      <div className="wrap flex items-end justify-between gap-3 pb-4">
        <h2 id={`${id}-title`} className="min-w-0 text-[1.6rem] leading-none sm:text-3xl">
          {label}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <p className="font-marker text-lg text-primary dark:text-tag" aria-live="polite">
            {loading ? "…" : pieces(items.length)}
          </p>
          <div className="hidden gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => nudge(-1)}
              disabled={edge.start}
              aria-label={`${label} : pièces précédentes`}
              className="btn-press grid size-9 place-items-center rounded-md border-2 border-border bg-card disabled:opacity-35 disabled:shadow-none"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              disabled={edge.end}
              aria-label={`${label} : pièces suivantes`}
              className="btn-press grid size-9 place-items-center rounded-md border-2 border-border bg-card disabled:opacity-35 disabled:shadow-none"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="rack mx-auto max-w-6xl" style={{ "--rack": rackIndex } as React.CSSProperties}>
        <div className="rack-rail" />
        <span className="rack-post left-0 max-xl:hidden" />
        <span className="rack-post right-0 max-xl:hidden" />
        {!loading && items.length === 0 ? (
          <p className="mx-4 mt-12 mb-4 max-w-md rounded-md border-2 border-dashed border-border px-4 py-5 text-muted-foreground sm:mx-5">
            Rien sur ce rack avec ces filtres. Essaie une autre taille ou un autre prix.
          </p>
        ) : (
          <ul
            ref={scroller}
            className="rack-scroll"
            aria-label={label}
            onScroll={measure}
            onPointerDown={(e) => {
              if (e.pointerType !== "mouse" || e.button !== 0) return;
              drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x;
              if (!d.moved && Math.abs(dx) > 6) {
                d.moved = true;
                e.currentTarget.classList.add("is-dragging");
                e.currentTarget.setPointerCapture(e.pointerId);
              }
              if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={(e) => {
              if (justDragged.current) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
          >
            {loading
              ? Array.from({ length: 6 }, (_, i) => <HangerSkeleton key={i} index={i} />)
              : items.map((item, i) => <Hanger key={item.id} item={item} index={i} mine={mine.has(item.id)} eager={rackIndex === 0 && i < 4} />)}
          </ul>
        )}
      </div>
    </section>
  );
}
