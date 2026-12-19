import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/bala";
import { matchesPrice, matchesSize } from "@/lib/format";
import { useBala } from "@/lib/store";
import { FilterBar } from "./FilterBar";
import { Rack } from "./Rack";

export function Racks() {
  const items = useBala((s) => s.items);
  const loaded = useBala((s) => s.loaded);
  const failed = useBala((s) => s.loadFailed);
  const reload = useBala((s) => s.reload);
  const price = useBala((s) => s.price);
  const size = useBala((s) => s.size);
  const bag = useBala((s) => s.bag);
  const dropRun = useBala((s) => s.dropRun);
  const [dropping, setDropping] = useState(false);

  useEffect(() => {
    if (dropRun === 0) return;
    setDropping(true);
    const t = window.setTimeout(() => setDropping(false), 2800);
    return () => window.clearTimeout(t);
  }, [dropRun]);

  const mine = useMemo(() => new Set(bag.map((l) => l.item_id)), [bag]);
  const visible = useMemo(
    () => items.filter((i) => matchesPrice(i.price, price) && matchesSize(i.size, size)),
    [items, price, size],
  );

  return (
    <div id="racks" className="scroll-mt-16">
      <FilterBar />
      {failed ? (
        <div className="wrap py-14">
          <div className="max-w-md rounded-md border-[3px] border-border bg-card p-5 shadow-hard">
            <h2 className="text-2xl">Les rails ne chargent pas.</h2>
            <p className="mt-2 text-muted-foreground">Ta connexion a sauté ou notre stand est débordé. Vérifie ton réseau et réessaie.</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="btn-press mt-4 h-11 rounded-md border-2 border-ink bg-tag px-4 font-bold text-tag-foreground"
            >
              Réessayer
            </button>
          </div>
        </div>
      ) : (
        <div className="racks pb-6" data-dropping={dropping}>
          {CATEGORIES.map((c, i) => (
            <Rack
              key={c.id}
              id={`rack-${c.id}`}
              label={c.label}
              items={visible.filter((it) => it.category === c.id)}
              loading={!loaded}
              mine={mine}
              rackIndex={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
