import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { adminCode, adminErrorMessage, hasSession, signIn } from "@/lib/bala-admin";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Connexion admin · bala" },
      { name: "description", content: "Connexion réservée à l'équipe de la bala." },
      { property: "og:title", content: "Connexion admin · bala" },
      { property: "og:description", content: "Connexion réservée à l'équipe de la bala." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Auth,
});

const PROVIDER_BUTTON =
  "flex h-12 w-full items-center justify-center gap-2.5 rounded-md px-3 text-sm leading-5 font-medium disabled:cursor-not-allowed disabled:opacity-60";

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" className="size-[18px] shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function Auth() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or just back from the provider): go straight to the admin page.
  useEffect(() => {
    let alive = true;
    void hasSession().then((signedIn) => {
      if (alive && signedIn) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      alive = false;
    };
  }, [navigate]);

  const start = async (provider: "google" | "lovable") => {
    setError(null);
    setBusy(true);
    try {
      const ready = await signIn(provider);
      if (ready) await navigate({ to: "/admin", replace: true });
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
        <h1 className="mt-5 text-2xl">Connexion admin</h1>
        <p className="mt-1 text-muted-foreground">Réservé à l'équipe de la bala, pour gérer les pièces.</p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void start("google")}
            className={`${PROVIDER_BUTTON} border border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3]`}
          >
            <GoogleLogo />
            Continuer avec Google
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void start("lovable")}
            className={`${PROVIDER_BUTTON} border border-border bg-background text-foreground`}
          >
            <LovableMark className="size-[18px] shrink-0" />
            Continuer avec Lovable
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-md border-2 border-destructive bg-background px-3 py-2.5 font-semibold text-destructive">
            {error}
          </p>
        )}

        <p className="mt-6 text-sm">
          <Link to="/" className="font-semibold underline underline-offset-4">
            Retour à la bala
          </Link>
        </p>
      </div>
    </main>
  );
}
