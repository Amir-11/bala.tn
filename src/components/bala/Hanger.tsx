import { memo } from "react";
import type { Item } from "@/lib/bala";
import { dt, hangerLabel } from "@/lib/format";
import { useBala } from "@/lib/store";
import { GarmentImage } from "./Silhouette";

export function HangerWire() {
  return (
    <svg className="hanger-wire" viewBox="0 0 120 56" aria-hidden="true" focusable="false">
      <path
        d="M60 35V22A9 9 0 1 0 51 13M60 35 11 52H109Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const Hanger = memo(function Hanger({
  item,
  index,
  mine,
  eager,
}: {
  item: Item;
  index: number;
  mine: boolean;
  eager: boolean;
}) {
  const held = item.status === "held";
  const taken = held && !mine;

  const onClick = () => {
    const s = useBala.getState();
    if (mine) s.openBag();
    else if (taken) s.toast(`Quelqu'un l'a déjà dans son sac. Repasse dans ${s.settings.holdMinutes} minutes.`, "info");
    else s.openSheet(item.id);
  };

  const label = hangerLabel(item.name, item.size, item.price) + (mine ? ", dans ton sac" : taken ? ", dans un sac" : "");

  return (
    <li className="hanger-slot" style={{ "--i": Math.min(index, 10) } as React.CSSProperties}>
      <button
        type="button"
        className={`hanger${held ? " is-held" : ""}${mine ? " is-mine" : ""}`}
        aria-label={label}
        aria-disabled={taken || undefined}
        aria-haspopup={taken ? undefined : "dialog"}
        onClick={onClick}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") e.currentTarget.classList.add("is-swinging");
        }}
        onAnimationEnd={(e) => e.currentTarget.classList.remove("is-swinging")}
      >
        <span className="hanger-swing">
          <HangerWire />
          <span className="hanger-garment" data-cat={item.category}>
            <GarmentImage category={item.category} color={item.color} photo={item.photos[0]} eager={eager} />
          </span>
          <span className="price-tag hanger-tag">{dt(item.price)}</span>
          {held && <span className="hanger-held">{mine ? "dans ton sac" : "dans un sac"}</span>}
        </span>
        <span className="mt-2 block px-1">
          {item.brand && (
            <span className="mb-0.5 block truncate text-[0.68rem] leading-4 font-bold tracking-wider text-primary uppercase dark:text-tag">
              {item.brand}
            </span>
          )}
          <span className="hanger-name line-clamp-2 text-[0.92rem] leading-tight font-semibold text-balance">{item.name}</span>
          <span className="mt-1 inline-block rounded-sm border-2 border-border px-1.5 text-xs leading-5 font-bold">
            {item.size}
          </span>
        </span>
      </button>
    </li>
  );
});

export function HangerSkeleton({ index }: { index: number }) {
  return (
    <li className="hanger-slot hanger-skeleton" style={{ "--i": index } as React.CSSProperties} aria-hidden="true">
      <div className="text-muted-foreground">
        <HangerWire />
      </div>
      <div className="mx-auto -mt-6 h-[9.5rem] w-[78%] rounded-t-[2.2rem] rounded-b-md bg-concrete-deep sm:h-[11.5rem]" />
      <div className="mx-auto mt-3 h-3.5 w-3/4 rounded-sm bg-concrete-deep" />
      <div className="mx-auto mt-2 h-3.5 w-8 rounded-sm bg-concrete-deep" />
    </li>
  );
}
