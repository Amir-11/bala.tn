import { ArrowUp } from "lucide-react";

export function Footer() {
  return (
    <footer
      className="border-t-[3px] border-border bg-card"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="wrap grid gap-6 py-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:py-10">
        <div>
          <p className="flex items-baseline gap-1">
            <span className="font-display text-5xl leading-none font-extrabold tracking-tight">
              bala
            </span>
            <span className="size-3 rounded-full bg-cta" aria-hidden="true" />
          </p>
          <p className="mt-3 max-w-[36rem] leading-relaxed text-muted-foreground">
            Toutes les pièces sont de seconde main : elles ont déjà vécu, et l&apos;état de
            chacune est écrit sur sa fiche, sans maquillage.
          </p>
          <p className="mt-3 font-marker text-lg text-primary dark:text-tag">
            Nouvelle bala chaque vendredi à 18h.
          </p>
          <nav
            aria-label="Mentions légales"
            className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"
          >
            <a href="/confidentialite" className="underline underline-offset-4 hover:text-foreground">
              Confidentialité
            </a>
            <a href="/cookies" className="underline underline-offset-4 hover:text-foreground">
              Cookies
            </a>
            <a href="/conditions" className="underline underline-offset-4 hover:text-foreground">
              Conditions
            </a>
          </nav>
          <p className="mt-3 text-xs text-muted-foreground">
            © 2027 Devved By Amir @upgradrrr
          </p>
        </div>
        <a
          href="#top"
          className="btn-press flex h-11 w-fit items-center gap-2 rounded-md border-2 border-border bg-background px-3.5 font-bold"
        >
          <ArrowUp className="size-5 shrink-0" aria-hidden="true" />
          Retour en haut
        </a>
      </div>
    </footer>
  );
}
