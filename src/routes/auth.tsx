import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";
import {
  adminCode,
  adminErrorMessage,
  hasSession,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "@/lib/bala-admin";
import { MIN_PASSWORD, validateLogin, type LoginErrors } from "@/lib/format";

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

type Mode = "signin" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; submit: string }> = {
  signin: { title: "Connexion admin", submit: "Se connecter" },
  signup: { title: "Créer un compte", submit: "Créer mon compte" },
  forgot: { title: "Mot de passe oublié", submit: "Recevoir le lien" },
};

const INPUT = "mt-1 block w-full rounded-sm border-2 bg-background px-3 py-2.5 text-base text-foreground";
const TEXT_LINK = "font-semibold underline underline-offset-4 disabled:opacity-60";

function Auth() {
  const navigate = useNavigate();
  const uid = useId();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const switchTo = (next: Mode) => {
    setMode(next);
    setPassword("");
    setFieldErrors({});
    setError(null);
    setNotice(null);
  };

  const run = async (work: () => Promise<void>) => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await work();
    } catch (e) {
      setError(adminErrorMessage(adminCode(e)));
    } finally {
      setBusy(false);
    }
  };

  const google = () =>
    run(async () => {
      if (await signInWithGoogle()) await navigate({ to: "/admin", replace: true });
    });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateLogin(email, mode === "forgot" ? null : password, mode === "signup");
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    void run(async () => {
      if (mode === "signin") {
        await signInWithEmail(email, password);
        await navigate({ to: "/admin", replace: true });
        return;
      }
      if (mode === "forgot") {
        await sendPasswordReset(email);
        setNotice("Si un compte existe pour cet email, un lien vient de partir. Ouvre-le pour choisir ton mot de passe.");
        return;
      }
      const result = await signUpWithEmail(email, password);
      if (result === "signed_in") await navigate({ to: "/admin", replace: true });
      else if (result === "check_email") {
        setPassword("");
        setNotice("Presque fini : ouvre le lien de confirmation envoyé à ton email, puis reviens te connecter.");
      } else {
        setMode("forgot");
        setPassword("");
        setNotice("Cet email a déjà un compte (par exemple via Google). Demande un lien ci-dessous pour lui choisir un mot de passe.");
      }
    });
  };

  const copy = COPY[mode];

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm rounded-md border-[3px] border-border bg-card p-6 shadow-hard">
        <p className="flex items-baseline gap-1">
          <span className="font-display text-[2.1rem] leading-none font-extrabold tracking-tight">bala</span>
          <span className="size-2.5 rounded-full bg-cta" aria-hidden="true" />
        </p>
        <h1 className="mt-5 text-2xl">{copy.title}</h1>
        <p className="mt-1 text-muted-foreground">
          {mode === "forgot"
            ? "Écris ton email : tu reçois un lien pour choisir un mot de passe."
            : "Réservé à l'équipe de la bala, pour gérer les pièces."}
        </p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4" aria-label={copy.title}>
          <div>
            <label htmlFor={`${uid}-email`} className="block text-sm font-bold">
              Email
            </label>
            <input
              id={`${uid}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? `${uid}-email-error` : undefined}
              className={`${INPUT} ${fieldErrors.email ? "border-destructive" : "border-border"}`}
            />
            {fieldErrors.email && (
              <p id={`${uid}-email-error`} className="mt-1 text-sm font-semibold text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {mode !== "forgot" && (
            <div>
              <label htmlFor={`${uid}-password`} className="block text-sm font-bold">
                Mot de passe
              </label>
              <input
                id={`${uid}-password`}
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? `${uid}-password-error` : mode === "signup" ? `${uid}-password-hint` : undefined}
                className={`${INPUT} ${fieldErrors.password ? "border-destructive" : "border-border"}`}
              />
              {fieldErrors.password ? (
                <p id={`${uid}-password-error`} className="mt-1 text-sm font-semibold text-destructive">
                  {fieldErrors.password}
                </p>
              ) : mode === "signup" ? (
                <p id={`${uid}-password-hint`} className="mt-1 text-sm text-muted-foreground">
                  Au moins {MIN_PASSWORD} caractères.
                </p>
              ) : null}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-press min-h-12 w-full rounded-md border-2 border-border bg-tag px-4 font-bold text-tag-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {copy.submit}
          </button>
        </form>

        {notice && (
          <p role="status" className="mt-4 rounded-md border-2 border-border bg-background px-3 py-2.5 font-semibold">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-md border-2 border-destructive bg-background px-3 py-2.5 font-semibold text-destructive">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {mode === "signin" ? (
            <>
              <button type="button" disabled={busy} onClick={() => switchTo("forgot")} className={TEXT_LINK}>
                Mot de passe oublié
              </button>
              <button type="button" disabled={busy} onClick={() => switchTo("signup")} className={TEXT_LINK}>
                Créer un compte
              </button>
            </>
          ) : (
            <button type="button" disabled={busy} onClick={() => switchTo("signin")} className={TEXT_LINK}>
              J'ai déjà un mot de passe
            </button>
          )}
        </div>

        <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground" aria-hidden="true">
          <span className="h-0.5 flex-1 bg-border/30" />
          ou
          <span className="h-0.5 flex-1 bg-border/30" />
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void google()}
          className={`${PROVIDER_BUTTON} border border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3]`}
        >
          <GoogleLogo />
          Continuer avec Google
        </button>

        <p className="mt-6 text-sm">
          <Link to="/" className="font-semibold underline underline-offset-4">
            Retour à la bala
          </Link>
        </p>
      </div>
    </main>
  );
}
