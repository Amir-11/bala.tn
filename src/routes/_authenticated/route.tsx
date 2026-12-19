import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { getAdminUser } from "@/lib/bala-admin";

// Everything under this folder needs a signed-in account. The session lives in the browser,
// so this check runs there only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const user = await getAdminUser();
    if (!user) throw redirect({ to: "/auth" });
    return { user };
  },
  component: () => <Outlet />,
});
