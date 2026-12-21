import { Banknote, Scissors, Timer, Truck } from "lucide-react";
import { useRef } from "react";
import { pieces } from "@/lib/format";
import { useBala } from "@/lib/store";
import { Bale } from "./Bale";

export function Hero() {
  const opened = useBala((s) => s.baleOpened);
  const openBale = useBala((s) => s.openBale);
  const startDrop = useBala((s) => s.startDrop);
  const settings = useBala((s) => s.settings);
  const number = useBala((s) => s.currentBale?.number ?? 47);
  const left = useBala((s) => (s.loaded ? s.items.filter((i) => i.status === "available").length : null));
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

  const facts = [
    { Icon: Truck, title: `Livraison ${settings.deliveryFee} DT`, text: "partout en Tunisie" },
    { Icon: Banknote, title: "Cash à la livraison", text: "tu paies au livreur" },
    { Icon: Timer, title: `Gardée ${settings.holdMinutes} min`, text: "dès qu'elle est dans ton sac" },
  ];

  return (
    <section
      id="top"
      className="wrap grid gap-x-12 gap-y-6 pt-7 pb-10 sm:gap-y-8 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-14"
    >
      <div className="lg:col-start-1 lg:row-start-1">
        <p className="mb-4 inline-block -rotate-2 rounded-sm border-2 border-ink bg-tarp px-2.5 py-1 font-marker text-sm text-primary-foreground shadow-hard-sm sm:text-base">
          Nouvelle bala chaque vendredi, 18h
        </p>
        <h1 className="text-[clamp(2.5rem,10.5vw,4.75rem)] leading-[0.95] text-balance">
          Fouille la bala.{" "}
          <span className="relative whitespace-nowrap">
            <span className="absolute inset-x-[-0.08em] bottom-[0.06em] -z-10 h-[0.42em] -rotate-1 bg-tag" aria-hidden="true" />
            Chaque pièce
          </span>{" "}
          existe une seule fois.
        </h1>
        <p className="mt-4 max-w-[34rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
          Une bala arrive, on coupe la ficelle, et c'est le premier qui fouille qui trouve. Pas de stock, pas de
          réassort : si tu la vois, elle est pour toi. Yallah.
        </p>
      </div>

      <div className="px-3 pt-6 pb-1 sm:px-8 sm:pt-10 sm:pb-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-4">
        {/* Tapping the bale cuts it too; keyboard and screen readers use the button below. */}
        <div onClick={cut} className="mx-auto cursor-pointer max-sm:max-w-[17.5rem]">
          <Bale open={opened} number={number} />
        </div>
      </div>

      <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={cut} className="btn-cta w-full sm:w-auto">
            {!opened && <Scissors className="size-6 shrink-0 -rotate-90" aria-hidden="true" />}
            {opened ? "Bala ouverte, fouille !" : "Couper la ficelle"}
          </button>
          {left !== null && (
            <p className="flex items-center gap-2.5 font-semibold max-sm:mx-auto">
              <span className="live-dot" aria-hidden="true" />
              {pieces(left)} encore sur les rails
            </p>
          )}
        </div>
        <ul className="mt-6 grid gap-2.5 sm:mt-7 sm:grid-cols-3">
          {facts.map(({ Icon, title, text }) => (
            <li
              key={title}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-md border-2 border-border bg-card p-2.5 text-card-foreground shadow-hard-sm"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-tag text-tag-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-sm leading-tight">
                <span className="block font-bold">{title}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
