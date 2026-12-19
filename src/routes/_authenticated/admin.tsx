import { useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AdminPage } from "@/components/bala/admin/AdminPage";
import { checkAdmin, signOut } from "@/lib/bala-admin";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin · bala" },
      { name: "description", content: "Gestion des pièces de la bala : détails, prix, disponibilité et photos." },
      { property: "og:title", content: "Admin · bala" },
      { property: "og:description", content: "Gestion des pièces de la bala." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ context }) => ({ isAdmin: await checkAdmin(context.user.id) }),
  component: Admin,
});

function Admin() {
  const { user, isAdmin } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    await navigate({ to: "/auth", replace: true });
  };

  if (!isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <div className="w-full max-w-md rounded-md border-[3px] border-border bg-card p-6 shadow-hard">
          <h1 className="text-2xl">Ce compte n'est pas admin</h1>
          <p className="mt-2 text-muted-foreground">
            Tu es connecté avec <strong className="break-all text-foreground">{user.email ?? "un compte sans email"}</strong>.
            Déconnecte-toi, puis reconnecte-toi avec le compte admin de la bala.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="btn-press min-h-11 rounded-md border-2 border-border bg-tag px-4 font-bold text-tag-foreground"
            >
              Se déconnecter
            </button>
            <Link
              to="/"
              className="btn-press inline-flex min-h-11 items-center rounded-md border-2 border-border bg-background px-4 font-bold"
            >
              Retour à la bala
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <AdminPage email={user.email} onSignOut={() => void handleSignOut()} />;
}
