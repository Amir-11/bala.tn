import { PRICE_BANDS, SIZES } from "@/lib/format";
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
  const price = useBala((s) => s.price);
  const size = useBala((s) => s.size);
  const setPrice = useBala((s) => s.setPrice);
  const setSize = useBala((s) => s.setSize);

  return (
    <div className="sticky top-[calc(4rem+3px)] z-20 border-b-[3px] border-border bg-background">
      <div className="wrap no-scrollbar flex items-center gap-x-6 gap-y-2 overflow-x-auto py-2.5 max-sm:flex-col max-sm:items-start max-sm:overflow-visible">
        <div className="no-scrollbar max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4">
          <Chips label="Prix" options={PRICE_BANDS} value={price} onChange={setPrice} />
        </div>
        <div className="no-scrollbar max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4">
          <Chips label="Taille" options={SIZES} value={size} onChange={setSize} />
        </div>
      </div>
    </div>
  );
}
