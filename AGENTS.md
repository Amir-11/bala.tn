<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Bala project rules

- All backend access goes through `src/lib/bala.ts`; components and the store never import the backend client. Why: one place to keep the "no direct table writes" rule.
- The shop never writes to tables: it reads `items`, `bales`, `settings` and calls the `hold_item`, `release_item`, `get_bag`, `place_order` database functions. Why: holds and orders must be decided by the database, not the browser.
- Shared state lives in the zustand store `src/lib/store.ts`; pure rules (filters, phone format, countdown text) live in `src/lib/format.ts` with tests in `src/test/`. Why: rules stay testable without a browser.
- Delivery fee, hold minutes and bag limit come from the `settings` table, never hard-coded in UI. Why: the owner changes them without a code change.
- Sheet and bag use the native `<dialog>` with `showModal()`; toasts use a manual popover. Why: native focus trap and top-layer stacking.
- Shop components live in `src/components/bala/`; looks are tokens and classes in `src/styles.css`. Why: one design source.
