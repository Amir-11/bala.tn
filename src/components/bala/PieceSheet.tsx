import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Item } from "@/lib/bala";
import { dt } from "@/lib/format";
import { useBala } from "@/lib/store";
import { GarmentImage, Silhouette } from "./Silhouette";
import { useDialog } from "./useDialog";

const MEASURE_LABELS: Record<string, string> = {
  epaules: "Épaules",
  poitrine: "Poitrine",
  taille: "Taille",
  hanches: "Hanches",
  manches: "Manches",
  entrejambe: "Entrejambe",
  longueur: "Longueur",
};
const MEASURE_ORDER = Object.keys(MEASURE_LABELS);

function measuresOf(item: Item) {
  return Object.entries(item.measurements)
    .sort(([a], [b]) => MEASURE_ORDER.indexOf(a) - MEASURE_ORDER.indexOf(b))
    .map(([key, cm]) => ({ label: MEASURE_LABELS[key] ?? key, cm }));
}

function Carousel({ item }: { item: Item }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const measures = measuresOf(item);
  const photos = item.photos.length > 0 ? item.photos : [undefined];
  const count = photos.length + (measures.length > 0 ? 1 : 0);

  useEffect(() => {
    setIndex(0);
    track.current?.scrollTo({ left: 0, behavior: "auto" });
  }, [item.id]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(count - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative border-b-[3px] border-border bg-background md:border-r-[3px] md:border-b-0">
      <div
        ref={track}
        className="carousel h-[min(46dvh,24rem)] md:h-full"
        tabIndex={0}
        role="group"
        aria-roledescription="carrousel"
        aria-label={`Photos de ${item.name}`}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        {photos.map((photo, i) => (
          <div key={photo ?? "dessin"} className="h-full p-6 pb-9 sm:p-8 sm:pb-10">
            <GarmentImage
              category={item.category}
              color={item.color}
              photo={photo}
              alt={`${item.name}, photo ${i + 1}`}
              eager
              className="block h-full w-full object-contain drop-shadow-[5px_5px_0_var(--shadow-ink)]"
            />
          </div>
        ))}
        {measures.length > 0 && (
          <div className="grid h-full grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] items-center gap-4 p-6 pb-9 sm:p-8 sm:pb-10">
            <Silhouette category={item.category} color={item.color} outline className="max-h-full w-full" />
            <div>
              <p className="font-display text-lg font-extrabold">Mesures à plat</p>
              <ul className="mt-2 space-y-1 font-marker text-[1.05rem]">
                {measures.map((m) => (
                  <li key={m.label} className="flex justify-between gap-3 border-b-2 border-dotted border-border/50">
                    <span>{m.label}</span>
                    <span className="tabular-nums">{m.cm} cm</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Photo précédente"
            className="absolute top-1/2 left-2 grid size-10 -translate-y-1/2 place-items-center rounded-md border-2 border-border bg-card disabled:opacity-0"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === count - 1}
            aria-label="Photo suivante"
            className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-md border-2 border-border bg-card disabled:opacity-0"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                className={`size-2.5 rounded-full border-2 border-border ${i === index ? "bg-foreground" : "bg-transparent"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function PieceSheet() {
  const sheetId = useBala((s) => s.sheetId);
  const live = useBala((s) => (s.sheetId ? s.items.find((i) => i.id === s.sheetId) : undefined));
  const mine = useBala((s) => (s.sheetId ? s.bag.some((l) => l.item_id === s.sheetId) : false));
  const pending = useBala((s) => s.pendingId !== null);
  const holdMinutes = useBala((s) => s.settings.holdMinutes);
  const close = useBala((s) => s.closeSheet);
  const addToBag = useBala((s) => s.addToBag);
  const openBag = useBala((s) => s.openBag);

  // Keep the last piece on screen while the sheet slides away.
  const lastItem = useRef<Item | undefined>(undefined);
  if (live) lastItem.current = live;
  const item = live ?? lastItem.current;

  const ref = useDialog(sheetId !== null && live !== undefined);
  const taken = item?.status === "held" && !mine;

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="piece-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {item && (
        <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] md:overflow-hidden">
          <Carousel item={item} />
          <div className="flex min-h-0 flex-col md:overflow-y-auto">
            <div className="flex-1 p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {item.brand && <p className="text-sm font-bold tracking-wide text-primary uppercase dark:text-tag">{item.brand}</p>}
                  <h2 id="piece-title" className="text-[1.75rem] leading-[1.05] text-balance sm:text-4xl">
                    {item.name}
                  </h2>
                </div>
                <span className="price-tag mt-1 shrink-0 rotate-6 text-[1.7rem]">{dt(item.price)}</span>
              </div>

              <dl className="mt-6 divide-y-2 divide-border/25 border-y-2 border-border/25 text-[0.97rem]">
                <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
                  <dt className="font-bold">Taille</dt>
                  <dd>{item.size}</dd>
                </div>
                <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
                  <dt className="font-bold">État</dt>
                  <dd>{item.condition}</dd>
                </div>
                <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
                  <dt className="font-bold">Mesures à plat</dt>
                  <dd>
                    {measuresOf(item).length > 0
                      ? measuresOf(item)
                          .map((m) => `${m.label.toLowerCase()} ${m.cm} cm`)
                          .join(" · ")
                      : "Pas encore mesurée. On te les donne au téléphone."}
                  </dd>
                </div>
                <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
                  <dt className="font-bold">Stock</dt>
                  <dd>1 pièce, pas de réassort</dd>
                </div>
              </dl>
            </div>

            <div
              className="sticky bottom-0 border-t-[3px] border-border bg-card p-4 sm:px-7"
              style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
            >
              {taken ? (
                <p role="status" className="rounded-md border-2 border-dashed border-border px-4 py-3 font-semibold">
                  Quelqu'un l'a déjà dans son sac. Repasse dans {holdMinutes} minutes.
                </p>
              ) : mine ? (
                <button type="button" onClick={openBag} className="btn-press h-14 w-full rounded-md border-[3px] border-ink bg-tag font-display text-xl font-extrabold text-tag-foreground">
                  Déjà dans ton sac, voir mon sac
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-cta w-full"
                  disabled={pending}
                  aria-busy={pending}
                  onClick={() => void addToBag(item.id)}
                >
                  Mettre dans mon sac
                </button>
              )}
              <p className="mt-2.5 text-center text-sm text-muted-foreground">
                Gardée {holdMinutes} min pour toi. Tu paies en cash à la livraison.
              </p>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={close}
        aria-label="Fermer la fiche"
        className="absolute top-3 right-3 grid size-10 place-items-center rounded-md border-2 border-border bg-card md:right-auto md:left-3"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </dialog>
  );
}
