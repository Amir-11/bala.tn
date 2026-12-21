import { X } from "lucide-react";
import { useMemo } from "react";
import { PRICE_BANDS, SIZES, matchesPrice, matchesSize, pieces } from "@/lib/format";
import { useBala } from "@/lib/store";

function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={`Filtrer par ${label.toLowerCase()}`} className="flex items-center gap-2">
      <span className="shrink-0 font-display text-sm font-extrabold">{label}</span>
      <div className="flex gap-1.5">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.id)}
              className={`h-9 shrink-0 rounded-full border-2 border-border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                on ? "bg-foreground text-background" : "bg-card text-card-foreground hover:bg-tag hover:text-tag-foreground"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FilterBar() {
  const items = useBala((s) => s.items);
  const loaded = useBala((s) => s.loaded);
  const price = useBala((s) => s.price);
  const size = useBala((s) => s.size);
  const setPrice = useBala((s) => s.setPrice);
  const setSize = useBala((s) => s.setSize);

  const filtered = price !== "all" || size !== "all";
  const found = useMemo(
    () => items.filter((i) => matchesPrice(i.price, price) && matchesSize(i.size, size)).length,
    [items, price, size],
  );
  const reset = () => {
    setPrice("all");
    setSize("all");
  };

  return (
    <div className="sticky top-[calc(4rem+3px)] z-20 border-b-[3px] border-border bg-background">
      <div className="wrap no-scrollbar flex items-center gap-x-6 gap-y-2 overflow-x-auto py-2.5 max-sm:flex-col max-sm:items-start max-sm:overflow-visible">
        <div className="no-scrollbar max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4">
          <Chips label="Prix" options={PRICE_BANDS} value={price} onChange={setPrice} />
        </div>
        <div className="no-scrollbar flex items-center gap-2 max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4">
          <Chips label="Taille" options={SIZES} value={size} onChange={setSize} />
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-border px-3 text-sm font-semibold whitespace-nowrap sm:hidden"
            >
              <X className="size-4 shrink-0" aria-hidden="true" />
              Effacer
            </button>
          )}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-3 max-sm:hidden">
          {loaded && (
            <p className="font-marker text-base whitespace-nowrap text-primary dark:text-tag" aria-live="polite">
              {pieces(found)}
              {filtered ? (found > 1 ? " trouvées" : " trouvée") : " sur les rails"}
            </p>
          )}
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-border px-3 text-sm font-semibold whitespace-nowrap hover:bg-card"
            >
              <X className="size-4 shrink-0" aria-hidden="true" />
              Effacer les filtres
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
