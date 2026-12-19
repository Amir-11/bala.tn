import { X } from "lucide-react";
import { dt, formatHold, pieces } from "@/lib/format";
import { useBala } from "@/lib/store";
import { Checkout } from "./Checkout";
import { GarmentImage } from "./Silhouette";
import { useDialog } from "./useDialog";

function Lines() {
  const bag = useBala((s) => s.bag);
  const now = useBala((s) => s.now);
  const remove = useBala((s) => s.removeFromBag);

  return (
    <ul className="divide-y-2 divide-border/25">
      {bag.map((line) => {
        const left = Date.parse(line.expires_at) - now;
        const urgent = left < 120_000;
        return (
          <li key={line.item_id} className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto] gap-3 py-3.5">
            <div className="grid h-[4.75rem] place-items-center rounded-sm border-2 border-border bg-background p-1">
              <GarmentImage
                category={line.category}
                color={line.color}
                photo={line.photos[0]}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="leading-tight font-bold">{line.name}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">Taille {line.size}</p>
              <p className={`mt-1 text-sm font-semibold ${urgent ? "text-destructive" : ""}`}>
                Gardée encore{" "}
                <span className="font-marker text-base tabular-nums" role="timer">
                  {formatHold(left)}
                </span>
              </p>
            </div>
            <div className="flex flex-col items-end justify-between">
              <span className="price-tag rotate-3 text-base">{dt(line.price)}</span>
              <button
                type="button"
                onClick={() => void remove(line.item_id)}
                aria-label={`Retirer ${line.name}`}
                className="-mr-1 rounded-sm px-1 py-1 text-sm font-semibold underline underline-offset-4"
              >
                Retirer
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BagDrawer() {
  const open = useBala((s) => s.bagOpen);
  const count = useBala((s) => s.bag.length);
  const subtotal = useBala((s) => s.bag.reduce((sum, l) => sum + l.price, 0));
  const fee = useBala((s) => s.settings.deliveryFee);
  const order = useBala((s) => s.order);
  const close = useBala((s) => s.closeBag);
  const resetOrder = useBala((s) => s.resetOrder);
  const ref = useDialog(open);

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="bag-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b-[3px] border-border bg-tag px-4 py-3 text-tag-foreground sm:px-5">
        <h2 id="bag-title" className="text-2xl">
          Mon sac{count > 0 && !order ? ` (${count})` : ""}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Fermer le sac"
          className="grid size-10 place-items-center rounded-md border-2 border-ink bg-tag"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-5"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        {order ? (
          <div className="py-8" role="status">
            <p className="price-tag -rotate-3 text-lg">Commande N°{order.number}</p>
            <h3 className="mt-5 text-[2rem] leading-[1.05] text-balance">Commande reçue, {order.name}.</h3>
            <p className="mt-3 text-lg leading-relaxed">
              On t'appelle pour confirmer la livraison. Tu paies en cash au livreur.
            </p>
            <p className="mt-4 flex items-baseline justify-between border-y-2 border-border/25 py-3 font-bold">
              <span>Total à payer à la livraison</span>
              <span className="font-marker text-2xl">{dt(order.total)}</span>
            </p>
            <button
              type="button"
              onClick={resetOrder}
              className="btn-press mt-6 h-14 w-full rounded-md border-[3px] border-border bg-card font-display text-xl font-extrabold"
            >
              Retour à la bala
            </button>
          </div>
        ) : count === 0 ? (
          <div className="py-12">
            <p className="text-xl leading-snug font-bold text-balance">Ton sac est vide. Choisis une pièce sur les rails.</p>
            <button
              type="button"
              onClick={close}
              className="btn-press mt-6 h-12 rounded-md border-[3px] border-border bg-card px-5 font-display text-lg font-extrabold"
            >
              Retour à la bala
            </button>
          </div>
        ) : (
          <>
            <Lines />
            <dl className="border-y-2 border-border/25 py-3 text-[0.97rem]">
              <div className="flex justify-between py-1">
                <dt>{pieces(count)}</dt>
                <dd className="tabular-nums">{dt(subtotal)}</dd>
              </div>
              <div className="flex justify-between py-1">
                <dt>Livraison</dt>
                <dd className="tabular-nums">{dt(fee)}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-2 font-bold">
                <dt>Total à payer à la livraison</dt>
                <dd className="font-marker text-2xl tabular-nums">{dt(subtotal + fee)}</dd>
              </div>
            </dl>
            <div className="pt-5">
              <Checkout />
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
