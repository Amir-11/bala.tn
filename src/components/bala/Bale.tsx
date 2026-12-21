import { Scissors } from "lucide-react";

const CLOTHS = [
  { left: "12%", color: "#E63B2E", r: "-9deg", up: "-46%", d: "120ms" },
  { left: "32%", color: "#FFE53B", r: "5deg", up: "-62%", d: "40ms" },
  { left: "50%", color: "#F3F1EC", r: "-3deg", up: "-50%", d: "180ms" },
  { left: "66%", color: "#2FA36B", r: "10deg", up: "-40%", d: "90ms" },
];

/** The bale, drawn in CSS: woven blue tarp, two black straps, a twine and a hand-lettered tag. */
export function Bale({ open, number }: { open: boolean; number: number }) {
  return (
    <div
      className={`bale${open ? " is-open" : ""}`}
      role="img"
      aria-label={open ? `Bala numéro ${number}, ouverte` : `Bala numéro ${number}, encore ficelée`}
    >
      {CLOTHS.map((c) => (
        <span
          key={c.left}
          className="bale-cloth"
          style={{ left: c.left, background: c.color, "--r": c.r, "--up": c.up, "--d": c.d } as React.CSSProperties}
        />
      ))}
      <div className="bale-body">
        <span className="bale-fold bale-fold-a" />
        <span className="bale-fold bale-fold-b" />
        <span className="bale-shine" />
        <span className="bale-eyelet" style={{ left: 12, top: 12 }} />
        <span className="bale-eyelet" style={{ right: 12, top: 12 }} />
        <span className="bale-eyelet" style={{ right: 12, bottom: 12 }} />
      </div>
      <span className="bale-twine bale-twine-l" />
      <span className="bale-twine bale-twine-r" />
      <span className="bale-strap bale-strap-l" />
      <span className="bale-strap bale-strap-r" />
      <svg className="bale-knot" viewBox="0 0 30 22" aria-hidden="true">
        <path
          d="M15 11C8 2 1 4 3 10s9 4 12 1c3 3 10 5 12-1s-5-8-12 1Zm-2 2-5 8m9-8 5 8"
          fill="oklch(0.86 0.07 85)"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <span className="bale-snip" aria-hidden="true">
        <Scissors className="size-5 -rotate-90" />
      </span>
      <div className="bale-label">
        <span className="block text-[clamp(1.5rem,6vw,2.1rem)]">BALA N°{number}</span>
        <span className="mt-1 block text-[clamp(0.95rem,3.6vw,1.2rem)]">arrivage</span>
      </div>
    </div>
  );
}
