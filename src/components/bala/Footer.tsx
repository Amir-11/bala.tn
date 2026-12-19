export function Footer() {
  return (
    <footer className="mt-10 border-t-[3px] border-border bg-card" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <p className="wrap py-6 text-sm leading-relaxed text-muted-foreground">
        <span className="font-display text-base font-extrabold text-foreground">bala</span> · Toutes les pièces sont de
        seconde main : elles ont déjà vécu, et l'état de chacune est écrit sur sa fiche, sans maquillage.
      </p>
    </footer>
  );
}
