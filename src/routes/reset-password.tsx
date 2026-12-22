import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";
import { adminCode, adminErrorMessage, hasSession, setNewPassword } from "@/lib/bala-admin";
import { MIN_PASSWORD, validateLogin } from "@/lib/format";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe · bala" },
      { name: "description", content: "Choisis un nouveau mot de passe pour l'espace admin de la bala." },
      { property: "og:title", content: "Nouveau mot de passe · bala" },
      { property: "og:description", content: "Choisis un nouveau mot de passe pour l'espace admin de la bala." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPassword,
});

const INPUT = "mt-1 block w-full rounded-sm border-2 bg-background px-3 py-2.5 text-base text-foreground";

function ResetPassword() {
  const navigate = useNavigate();
  const uid = useId();
  // "checking" until the link in the address has been read; the page is only usable when it opened a session.
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void hasSession()
      .then((signedIn) => {
        if (alive) setState(signedIn ? "ready" : "invalid");
      })
      .catch(() => {
        if (alive) setState("invalid");
      });
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateLogin("ok@bala.tn", password, true).password;
    setFieldError(found);
    if (found) return;
    setError(null);
    setBusy(true);
    try {
      await setNewPassword(password);
      await navigate({ to: "/admin", replace: true });
    } catch (e) {
      setError(adminErrorMessage(adminCode(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm rounded-md border-[3px] border-border bg-card p-6 shadow-hard">
        <p className="flex items-baseline gap-1">
          <span className="font-display text-[2.1rem] leading-none font-extrabold tracking-tight">bala</span>
          <span className="size-2.5 rounded-full bg-cta" aria-hidden="true" />
        </p>
        <h1 className="mt-5 text-2xl">Nouveau mot de passe</h1>

        {state === "checking" && <p className="mt-2 text-muted-foreground">Vérification du lien…</p>}

        {state === "invalid" && (
          <>
            <p role="alert" className="mt-2 text-muted-foreground">
              Ce lien n'est plus valable ou a déjà servi. Redemande un email depuis la page de connexion.
            </p>
            <Link
              to="/auth"
              className="btn-press mt-5 inline-flex min-h-11 items-center rounded-md border-2 border-border bg-tag px-4 font-bold text-tag-foreground"
            >
              Retour à la connexion
            </Link>
          </>
        )}

        {state === "ready" && (
          <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 space-y-4" aria-label="Nouveau mot de passe">
            <div>
              <label htmlFor={`${uid}-password`} className="block text-sm font-bold">
                Mot de passe
              </label>
              <input
                id={`${uid}-password`}
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? `${uid}-password-error` : `${uid}-password-hint`}
                className={`${INPUT} ${fieldError ? "border-destructive" : "border-border"}`}
              />
              {fieldError ? (
                <p id={`${uid}-password-error`} className="mt-1 text-sm font-semibold text-destructive">
                  {fieldError}
                </p>
              ) : (
                <p id={`${uid}-password-hint`} className="mt-1 text-sm text-muted-foreground">
                  Au moins {MIN_PASSWORD} caractères.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-press min-h-12 w-full rounded-md border-2 border-border bg-tag px-4 font-bold text-tag-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              Enregistrer et entrer
            </button>
            {error && (
              <p role="alert" className="rounded-md border-2 border-destructive bg-background px-3 py-2.5 font-semibold text-destructive">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
