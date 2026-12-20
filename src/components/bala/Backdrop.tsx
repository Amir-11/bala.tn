import type { CSSProperties, ReactNode } from "react";

// The stall behind the page: a woven-tarp pattern that drifts slowly, and a few market doodles
// (price tags, hangers, sticker bursts) that bob in place around the bale. Decoration only.

function Tag({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 80 110" className="size-full overflow-visible">
      <path d="M40 2 C 30 -14, 62 -22, 58 -40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 5" />
      <path d="M14 30 L40 6 L66 30 V102 a4 4 0 0 1 -4 4 H18 a4 4 0 0 1 -4 -4 Z" fill="var(--tag)" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="40" cy="26" r="5" fill="var(--background)" stroke="currentColor" strokeWidth="3" />
      <text x="40" y="74" textAnchor="middle" fontSize="26" fill="var(--tag-foreground)" className="font-marker">
        {label}
      </text>
      <text x="40" y="95" textAnchor="middle" fontSize="15" fill="var(--tag-foreground)" className="font-marker">
        DT
      </text>
    </svg>
  );
}

function HangerDoodle() {
  return (
    <svg viewBox="0 0 120 80" className="size-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 30 V22 a10 10 0 1 0 -10 -10" />
      <path d="M60 30 L112 62 a5 5 0 0 1 -3 9 H11 a5 5 0 0 1 -3 -9 Z" />
    </svg>
  );
}

function Burst() {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 === 0 ? 48 : 36;
    const a = (i * Math.PI) / 12;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="size-full overflow-visible">
      <polygon points={points} fill="var(--tarp)" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

function Squiggle() {
  return (
    <svg viewBox="0 0 140 40" className="size-full overflow-visible" fill="none" stroke="var(--tarp)" strokeWidth="4" strokeLinecap="round">
      <path d="M4 22 q 16 -22 33 0 t 33 0 t 33 0 t 33 0" />
    </svg>
  );
}

type Spot = { key: string; className: string; turn: number; time: number; delay: number; art: ReactNode };

const SPOTS: Spot[] = [
  { key: "tag-5", className: "top-[7.5rem] left-[1.5%] w-16 max-[1439px]:hidden", turn: -14, time: 7, delay: 0, art: <Tag label="5" /> },
  { key: "hanger-l", className: "top-[25rem] left-[2.5%] w-24 opacity-40 max-[1439px]:hidden", turn: 10, time: 9, delay: -3, art: <HangerDoodle /> },
  { key: "burst-l", className: "top-[36rem] left-[5%] w-14 max-[1439px]:hidden", turn: 0, time: 8, delay: -5, art: <Burst /> },
  { key: "squiggle-t", className: "top-[7.75rem] left-[47%] w-28 opacity-70 max-lg:hidden", turn: -4, time: 10, delay: -2, art: <Squiggle /> },
  { key: "hanger-r", className: "top-[7.25rem] right-[-1.5rem] w-20 opacity-40 sm:right-[2%] sm:w-24 lg:top-[7.75rem]", turn: -12, time: 8, delay: -1, art: <HangerDoodle /> },
  { key: "tag-10", className: "top-[30rem] right-[2%] w-14 max-[1439px]:hidden", turn: 12, time: 7.5, delay: -4, art: <Tag label="10" /> },
  { key: "burst-r", className: "top-[15rem] right-[1.5%] w-12 max-[1439px]:hidden", turn: 0, time: 9.5, delay: -6, art: <Burst /> },
  { key: "squiggle-b", className: "top-[42rem] right-[12%] w-28 opacity-70 max-lg:hidden", turn: 6, time: 11, delay: -7, art: <Squiggle /> },
];

export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="backdrop-weave" />
      <div className="absolute inset-x-0 top-0 -z-20 h-[48rem] overflow-hidden text-foreground">
        {SPOTS.map((s) => (
          <div
            key={s.key}
            className={`backdrop-doodle absolute ${s.className}`}
            style={{ "--turn": `${s.turn}deg`, animationDuration: `${s.time}s`, animationDelay: `${s.delay}s` } as CSSProperties}
          >
            {s.art}
          </div>
        ))}
      </div>
    </div>
  );
}
