import { Banknote, Scissors, Timer, Truck } from "lucide-react";
import { useRef } from "react";
import { useBala } from "@/lib/store";
import { Bale } from "./Bale";

export function Hero() {
  const opened = useBala((s) => s.baleOpened);
  const openBale = useBala((s) => s.openBale);
  const startDrop = useBala((s) => s.startDrop);
  const settings = useBala((s) => s.settings);
  const number = useBala((s) => s.currentBale?.number ?? 47);
  const timer = useRef<number | null>(null);

  const goToRacks = (smooth: boolean) =>
    document.getElementById("racks")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });

  const cut = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (opened) {
      goToRacks(!calm);
      return;
    }
    openBale();
    if (calm) {
      goToRacks(false);
      return;
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      startDrop();
      goToRacks(true);
    }, 780);
  };

  return (
    <section id="top" className="wrap grid gap-x-12 gap-y-8 pt-8 pb-12 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-16">
      <div className="lg:col-start-1 lg:row-start-1">
        <h1 className="text-[clamp(2.5rem,10.5vw,4.75rem)] leading-[0.95] text-balance">
          Fouille la bala.{" "}
          <span className="relative whitespace-nowrap">
            <span className="absolute inset-x-[-0.08em] bottom-[0.06em] -z-10 h-[0.42em] -rotate-1 bg-tag" aria-hidden="true" />
            Chaque pièce
          </span>{" "}
          existe une seule fois.
        </h1>
        <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
          Une bala arrive, on coupe la ficelle, et c'est le premier qui fouille qui trouve. Pas de stock, pas de
          réassort : si tu la vois, elle est pour toi. Yallah.
        </p>
      </div>

      <div className="px-3 pt-10 pb-2 sm:px-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-4">
        <Bale open={opened} number={number} />
      </div>

      <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
        <button type="button" onClick={cut} className="btn-cta w-full sm:w-auto">
          {!opened && <Scissors className="size-6 shrink-0 -rotate-90" aria-hidden="true" />}
          {opened ? "Bala ouverte, fouille !" : "Couper la ficelle"}
        </button>
        <ul className="mt-7 grid gap-2.5 text-[0.95rem] text-muted-foreground sm:grid-cols-3 sm:gap-4">
          <li className="flex items-start gap-2">
            <Truck className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
            <span>Livraison {settings.deliveryFee} DT partout en Tunisie</span>
          </li>
          <li className="flex items-start gap-2">
            <Banknote className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
            <span>Paiement cash à la livraison</span>
          </li>
          <li className="flex items-start gap-2">
            <Timer className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
            <span>Pièce gardée {settings.holdMinutes} min dans ton sac</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
