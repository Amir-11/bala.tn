import { Moon, ShoppingBag, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { formatHold } from "@/lib/format";
import { earliestHold, useBala } from "@/lib/store";

function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    try {
      window.localStorage.setItem("bala-theme", next ? "dark" : "light");
    } catch {
      // The choice lasts for this visit only.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      className="btn-press grid size-11 shrink-0 place-items-center rounded-md border-2 border-border bg-card text-card-foreground"
    >
      {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
    </button>
  );
}

export function Header() {
  const bag = useBala((s) => s.bag);
  const now = useBala((s) => s.now);
  const openBag = useBala((s) => s.openBag);
  const left = earliestHold(bag, now);

  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-border bg-background">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex items-baseline gap-1 rounded-sm" aria-label="bala, retour en haut">
          <span className="font-display text-[2.1rem] leading-none font-extrabold tracking-tight">bala</span>
          <span className="size-2.5 rounded-full bg-cta" aria-hidden="true" />
        </a>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={openBag}
            className="btn-press flex h-11 items-center gap-2 rounded-md border-2 border-ink bg-tag px-3 font-bold text-tag-foreground"
          >
            <ShoppingBag key={bag.length} className={`size-5 shrink-0${bag.length > 0 ? " bag-bump" : ""}`} aria-hidden="true" />
            <span className="whitespace-nowrap">
              Mon sac ({bag.length})
              {left !== null && (
                <span className="tabular-nums" aria-label={`première pièce gardée encore ${formatHold(left)}`}>
                  {" · "}
                  {formatHold(left)}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
