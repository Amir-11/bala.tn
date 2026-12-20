import { Link } from "@tanstack/react-router";
import { ImagePlus, LogOut, Search, Store } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, subscribeItems, type Item, type ItemEvent, type ItemStatus } from "@/lib/bala";
import { fetchAllItems } from "@/lib/bala-admin";
import { dt } from "@/lib/format";
import { GarmentImage } from "../Silhouette";
import { Toasts } from "../Toast";
import { PieceEditor } from "./PieceEditor";

type Filter = "all" | ItemStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "available", label: "En vente" },
  { id: "held", label: "Dans un sac" },
  { id: "sold", label: "Vendues" },
];

const byPosition = (a: Item, b: Item) => a.position - b.position || a.id.localeCompare(b.id);

export function StatusBadge({ status }: { status: ItemStatus }) {
  const look =
    status === "available"
      ? "bg-tag text-tag-foreground"
      : status === "held"
        ? "bg-card text-card-foreground"
        : "bg-foreground text-background";
  const label = status === "available" ? "En vente" : status === "held" ? "Dans un sac" : "Vendue";
  return (
    <span className={`inline-block rounded-sm border-2 border-border px-2 py-0.5 text-xs font-bold whitespace-nowrap ${look}`}>
      {label}
    </span>
  );
}

export function AdminPage({ email, onSignOut }: { email: string | null; onSignOut: () => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchAllItems()
        .then((rows) => {
          if (!alive) return;
          setItems(rows.sort(byPosition));
          setFailed(false);
        })
        .catch(() => {
          if (alive) setFailed(true);
        });
    void load();
    const onEvent = (e: ItemEvent) =>
      setItems((prev) => {
        if (!prev) return prev;
        if (e.type === "remove") return prev.filter((i) => i.id !== e.id);
        return prev.some((i) => i.id === e.item.id)
          ? prev.map((i) => (i.id === e.item.id ? e.item : i))
          : [...prev, e.item].sort(byPosition);
      });
    const unsubscribe = subscribeItems(onEvent, () => void load());
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        (filter === "all" || i.status === filter) &&
        (q === "" || i.name.toLowerCase().includes(q) || (i.brand ?? "").toLowerCase().includes(q)),
    );
  }, [items, query, filter]);

  const editing = editingId ? (items ?? []).find((i) => i.id === editingId) : undefined;
  const count = (f: Filter) => (items ?? []).filter((i) => f === "all" || i.status === f).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b-[3px] border-border bg-background">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="font-display text-[2.1rem] leading-none font-extrabold tracking-tight">bala</span>
            <span className="rounded-sm border-2 border-ink bg-tag px-1.5 text-sm font-bold text-tag-foreground">admin</span>
          </p>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/"
              className="btn-press flex h-11 items-center gap-2 rounded-md border-2 border-border bg-card px-3 font-bold"
            >
              <Store className="size-5 shrink-0" aria-hidden="true" />
              <span className="max-sm:sr-only">Voir la boutique</span>
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="btn-press flex h-11 items-center gap-2 rounded-md border-2 border-border bg-card px-3 font-bold"
            >
              <LogOut className="size-5 shrink-0" aria-hidden="true" />
              <span className="max-sm:sr-only">Se déconnecter</span>
            </button>
          </div>
        </div>
      </header>

      <main className="wrap py-6">
        <h1 className="text-3xl">Les pièces</h1>
        <p className="mt-1 text-muted-foreground">
          Change un prix, une photo ou la disponibilité : la boutique se met à jour tout de suite.
          {email ? <span className="break-all"> Connecté : {email}.</span> : null}
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-center">
          <label className="relative block">
            <span className="sr-only">Chercher une pièce</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nom ou marque"
              className="block h-11 w-full rounded-sm border-2 border-border bg-card pr-3 pl-10 text-base placeholder:text-muted-foreground/70"
            />
          </label>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Disponibilité">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`h-11 shrink-0 rounded-md border-2 border-border px-3 font-bold whitespace-nowrap ${
                  filter === f.id ? "bg-foreground text-background" : "bg-card text-card-foreground"
                }`}
              >
                {f.label} <span className="tabular-nums opacity-70">{count(f.id)}</span>
              </button>
            ))}
          </div>
        </div>

        {failed && items === null ? (
          <p role="alert" className="mt-6 rounded-md border-2 border-destructive bg-card px-4 py-3 font-semibold text-destructive">
            Les pièces n'ont pas chargé. Vérifie ton réseau et recharge la page.
          </p>
        ) : items === null ? (
          <ul className="mt-6 space-y-3" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((n) => (
              <li key={n} className="h-[5.5rem] rounded-md border-2 border-border/30 bg-card/60" />
            ))}
          </ul>
        ) : shown.length === 0 ? (
          <p className="mt-6 rounded-md border-2 border-dashed border-border px-4 py-6 text-center font-semibold">
            Aucune pièce ne correspond. Efface la recherche ou choisis « Toutes ».
          </p>
        ) : (
          <ul className="mt-6 space-y-3">
            {shown.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setEditingId(item.id)}
                  aria-label={`Modifier ${item.name}`}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md border-2 border-border bg-card p-2.5 text-left text-card-foreground shadow-hard-sm"
                >
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-sm border-2 border-border bg-background">
                    {item.photos[0] ? (
                      <GarmentImage category={item.category} color={item.color} photo={item.photos[0]} className="size-13 object-contain" />
                    ) : (
                      <ImagePlus className="size-6 text-muted-foreground" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{item.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {[item.brand, CATEGORIES.find((c) => c.id === item.category)?.label, `Taille ${item.size}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span className="mt-1 block">
                      <StatusBadge status={item.status} />
                    </span>
                  </span>
                  <span className="font-marker shrink-0 pr-1 text-xl whitespace-nowrap">{dt(item.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      <PieceEditor
        item={editing}
        onClose={() => setEditingId(null)}
        onSaved={(saved) => setItems((prev) => (prev ? prev.map((i) => (i.id === saved.id ? saved : i)) : prev))}
      />
      <Toasts />
    </div>
  );
}
