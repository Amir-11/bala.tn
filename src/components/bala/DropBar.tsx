import { formatDrop, formatDropDay } from "@/lib/format";
import { useBala } from "@/lib/store";

export function DropBar() {
  const next = useBala((s) => s.nextBale);
  const current = useBala((s) => s.currentBale);
  const loaded = useBala((s) => s.balesLoaded);
  const now = useBala((s) => s.now);

  let text: React.ReactNode;
  if (!loaded || now === 0) {
    text = <span className="opacity-70">Prochaine bala : on regarde le calendrier</span>;
  } else if (next) {
    text = (
      <>
        Prochaine bala : <strong className="font-bold">{formatDropDay(next.drop_at)}</strong>, dans{" "}
        <span className="font-marker text-[1.05em] tabular-nums">{formatDrop(Date.parse(next.drop_at) - now)}</span>
      </>
    );
  } else {
    text = <>Bala N°{current?.number ?? 47} est ouverte. Fouille tant qu'il en reste.</>;
  }

  return (
    <div className="border-b-[3px] border-ink bg-tag text-tag-foreground" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <p className="wrap py-2 text-center text-sm leading-snug sm:text-[0.95rem]" role="timer" aria-live="off">
        {text}
      </p>
    </div>
  );
}
