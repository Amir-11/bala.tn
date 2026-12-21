import { CATEGORIES } from "@/lib/bala";
import { pieces } from "@/lib/format";
import { useBala } from "@/lib/store";
import { Silhouette } from "./Silhouette";

/** Four shortcuts, one per rail, with what is still hanging on each. */
export function RailNav() {
  const items = useBala((s) => s.items);
  const loaded = useBala((s) => s.loaded);

  return (
    <nav aria-label="Les rails" className="wrap pb-8 sm:pb-10">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <a
              href={`#rack-${c.id}`}
              className="rail-tile grid h-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-md border-[3px] border-border bg-card p-2.5 text-card-foreground shadow-hard sm:p-3"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-sm border-2 border-ink bg-tag sm:size-14">
                <Silhouette category={c.id} color="var(--card)" className="h-8 w-8 sm:h-10 sm:w-10" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[0.95rem] leading-tight font-extrabold text-balance sm:text-lg">
                  {c.label}
                </span>
                <span className="font-marker text-sm text-primary dark:text-tag">
                  {loaded ? pieces(items.filter((i) => i.category === c.id).length) : "…"}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
