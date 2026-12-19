// All data access for the shop lives here: reads, the four shop actions and the live channel.
// Nothing here writes to a table directly. The admin's writes live in ./bala-admin.ts.
import { supabase } from "@/integrations/supabase/client";
import { DEMO_ITEMS } from "./demo-items";
import type { CheckoutForm } from "./format";

export type Category = "jacket" | "jeans" | "tee" | "dress";
export type ItemStatus = "available" | "held" | "sold";

export type Item = {
  id: string;
  name: string;
  category: Category;
  size: string;
  price: number;
  brand: string | null;
  condition: string;
  measurements: Record<string, number>;
  color: string;
  photos: string[];
  status: ItemStatus;
  hold_expires_at: string | null;
  position: number;
};

export type BagLine = {
  item_id: string;
  name: string;
  brand: string | null;
  category: Category;
  size: string;
  price: number;
  color: string;
  photos: string[];
  expires_at: string;
};

export type Settings = { deliveryFee: number; holdMinutes: number; maxBag: number };
export type Bale = { number: number; label: string; drop_at: string };
export type OrderResult = { order_id: string; order_number: number; total: number };
export type ItemEvent = { type: "upsert"; item: Item } | { type: "remove"; id: string };

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "jacket", label: "Vestes & manteaux" },
  { id: "jeans", label: "Jeans & pantalons" },
  { id: "tee", label: "T-shirts & chemises" },
  { id: "dress", label: "Robes" },
];

export const DEFAULT_SETTINGS: Settings = { deliveryFee: 7, holdMinutes: 15, maxBag: 8 };

export const isConfigured = Boolean(
  import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
);

export type BalaErrorCode =
  | "unavailable"
  | "bag_full"
  | "invalid_phone"
  | "too_many_orders"
  | "empty_bag"
  | "invalid_name"
  | "invalid_address"
  | "invalid_city"
  | "network";

export class BalaError extends Error {
  code: BalaErrorCode;
  constructor(code: BalaErrorCode) {
    super(code);
    this.code = code;
  }
}

const KNOWN: BalaErrorCode[] = [
  "unavailable",
  "bag_full",
  "invalid_phone",
  "too_many_orders",
  "empty_bag",
  "invalid_name",
  "invalid_address",
  "invalid_city",
];

function toBalaError(error: unknown): BalaError {
  if (error instanceof BalaError) return error;
  const message =
    typeof error === "object" && error !== null && "message" in error ? String(error.message) : "";
  const code = KNOWN.find((k) => message.includes(k));
  return new BalaError(code ?? "network");
}

/** Every error says what happened and what to do next. */
export function errorMessage(code: BalaErrorCode): string {
  switch (code) {
    case "unavailable":
      return "Quelqu'un a pris cette pièce avant toi";
    case "bag_full":
      return "Ton sac est plein (8 pièces max)";
    case "invalid_phone":
      return "Numéro invalide, ex: 22 123 456";
    case "too_many_orders":
      return "Trop de commandes avec ce numéro, réessaie plus tard";
    case "empty_bag":
      return "Tes pièces sont reparties sur le rack. Remets-les dans ton sac puis commande.";
    case "invalid_name":
      return "Écris ton nom et ton prénom pour le livreur.";
    case "invalid_address":
      return "Écris ton adresse : rue, numéro, immeuble.";
    case "invalid_city":
      return "Écris ta ville.";
    default:
      return "Pas de connexion. Vérifie ton réseau et réessaie.";
  }
}

// ---------- anonymous shopper ----------

let memorySession: string | null = null;

function uuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (Number(c) ^ ((Math.random() * 16) >> (Number(c) / 4))).toString(16),
  );
}

export function getSessionId(): string {
  if (memorySession) return memorySession;
  try {
    const stored = window.localStorage.getItem("bala-session");
    if (stored && /^[0-9a-f-]{36}$/i.test(stored)) {
      memorySession = stored;
      return stored;
    }
  } catch {
    // Private mode or blocked storage: the bag lives for this visit only.
  }
  const fresh = uuid();
  memorySession = fresh;
  try {
    window.localStorage.setItem("bala-session", fresh);
  } catch {
    // Same as above.
  }
  return fresh;
}

// ---------- demo stock (only without a backend) ----------

const demo = {
  items: DEMO_ITEMS.map((i) => ({ ...i })),
  holds: new Map<string, { session: string; expires: number }>(),
  listeners: new Set<(e: ItemEvent) => void>(),
};

function demoEmit(item: Item) {
  demo.listeners.forEach((l) => l({ type: "upsert", item: { ...item } }));
}

// ---------- reads ----------

export type ItemRow = Omit<Item, "category" | "status" | "measurements"> & {
  category: string;
  status: string;
  measurements: unknown;
};

export function toItem(row: ItemRow): Item {
  const measurements: Record<string, number> = {};
  if (row.measurements && typeof row.measurements === "object") {
    for (const [k, v] of Object.entries(row.measurements as Record<string, unknown>)) {
      if (typeof v === "number" && v > 0) measurements[k] = v;
    }
  }
  return {
    ...row,
    category: row.category as Category,
    status: row.status as ItemStatus,
    measurements,
  };
}

export const ITEM_COLUMNS =
  "id, name, category, size, price, brand, condition, measurements, color, photos, status, hold_expires_at, position";

export async function fetchItems(): Promise<Item[]> {
  if (!isConfigured) return demo.items.filter((i) => i.status !== "sold").map((i) => ({ ...i }));
  const { data, error } = await supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .in("status", ["available", "held"])
    .order("position")
    .order("id");
  if (error) throw toBalaError(error);
  return (data ?? []).map((r) => toItem(r as ItemRow));
}

export async function fetchSettings(): Promise<Settings> {
  if (!isConfigured) return DEFAULT_SETTINGS;
  const { data, error } = await supabase.from("settings").select("key, value");
  if (error) throw toBalaError(error);
  const map = new Map((data ?? []).map((r) => [r.key, Number(r.value)]));
  return {
    deliveryFee: map.get("delivery_fee") ?? DEFAULT_SETTINGS.deliveryFee,
    holdMinutes: map.get("hold_minutes") ?? DEFAULT_SETTINGS.holdMinutes,
    maxBag: map.get("max_bag") ?? DEFAULT_SETTINGS.maxBag,
  };
}

export async function fetchBales(): Promise<{ current: Bale | null; next: Bale | null }> {
  if (!isConfigured) {
    const next = new Date();
    next.setUTCHours(17, 0, 0, 0);
    do next.setUTCDate(next.getUTCDate() + 1);
    while (next.getUTCDay() !== 5);
    return {
      current: { number: 47, label: "BALA N°47", drop_at: new Date(0).toISOString() },
      next: { number: 48, label: "BALA N°48", drop_at: next.toISOString() },
    };
  }
  const now = new Date().toISOString();
  const [next, current] = await Promise.all([
    supabase.from("bales").select("number, label, drop_at").gt("drop_at", now).order("drop_at").limit(1),
    supabase
      .from("bales")
      .select("number, label, drop_at")
      .lte("drop_at", now)
      .order("drop_at", { ascending: false })
      .limit(1),
  ]);
  if (next.error) throw toBalaError(next.error);
  return { current: current.data?.[0] ?? null, next: next.data?.[0] ?? null };
}

// ---------- the four shop actions ----------

/** Puts a piece on hold for this shopper. Resolves with the hold's expiry. */
export async function holdItem(itemId: string, holdMinutes: number, maxBag: number): Promise<string> {
  const session = getSessionId();
  if (!isConfigured) {
    const now = Date.now();
    const item = demo.items.find((i) => i.id === itemId);
    const hold = demo.holds.get(itemId);
    if (!item || item.status === "sold") throw new BalaError("unavailable");
    if (hold && hold.expires > now) {
      if (hold.session === session) return new Date(hold.expires).toISOString();
      throw new BalaError("unavailable");
    }
    const mine = [...demo.holds.values()].filter((h) => h.session === session && h.expires > now);
    if (mine.length >= maxBag) throw new BalaError("bag_full");
    const expires = now + holdMinutes * 60_000;
    demo.holds.set(itemId, { session, expires });
    item.status = "held";
    item.hold_expires_at = new Date(expires).toISOString();
    demoEmit(item);
    return item.hold_expires_at;
  }
  const { data, error } = await supabase.rpc("hold_item", { p_item: itemId, p_session: session });
  if (error || !data) throw toBalaError(error ?? new BalaError("unavailable"));
  return data;
}

export async function releaseItem(itemId: string): Promise<void> {
  const session = getSessionId();
  if (!isConfigured) {
    const hold = demo.holds.get(itemId);
    const item = demo.items.find((i) => i.id === itemId);
    if (hold?.session === session && item) {
      demo.holds.delete(itemId);
      if (item.status === "held") {
        item.status = "available";
        item.hold_expires_at = null;
        demoEmit(item);
      }
    }
    return;
  }
  const { error } = await supabase.rpc("release_item", { p_item: itemId, p_session: session });
  if (error) throw toBalaError(error);
}

export async function getBag(): Promise<BagLine[]> {
  const session = getSessionId();
  if (!isConfigured) {
    const now = Date.now();
    return demo.items.flatMap((i) => {
      const h = demo.holds.get(i.id);
      if (!h || h.session !== session || h.expires <= now) return [];
      return [{ ...i, item_id: i.id, expires_at: new Date(h.expires).toISOString() }];
    });
  }
  const { data, error } = await supabase.rpc("get_bag", { p_session: session });
  if (error) throw toBalaError(error);
  return (data ?? []).map((r) => ({ ...r, category: r.category as Category }));
}

export async function placeOrder(form: CheckoutForm, deliveryFee: number): Promise<OrderResult> {
  const session = getSessionId();
  if (!isConfigured) {
    const lines = await getBag();
    if (lines.length === 0) throw new BalaError("empty_bag");
    for (const line of lines) {
      const item = demo.items.find((i) => i.id === line.item_id);
      demo.holds.delete(line.item_id);
      if (item) {
        item.status = "sold";
        demo.listeners.forEach((l) => l({ type: "remove", id: item.id }));
      }
    }
    return {
      order_id: uuid(),
      order_number: 1001,
      total: lines.reduce((sum, l) => sum + l.price, 0) + deliveryFee,
    };
  }
  const { data, error } = await supabase.rpc("place_order", {
    p_session: session,
    p_name: form.name,
    p_phone: form.phone,
    p_address: form.address,
    p_city: form.city,
  });
  if (error || !data) throw toBalaError(error ?? new BalaError("network"));
  return data as OrderResult;
}

// ---------- sign-in changes (admin only; shoppers stay anonymous) ----------

export type AuthChange = "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED";

/** Calls back only when who is signed in changes, never on token refreshes. */
export function onAuthChange(onChange: (event: AuthChange) => void): () => void {
  if (!isConfigured) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") onChange(event);
  });
  return () => data.subscription.unsubscribe();
}

// ---------- live rack ----------

/** Calls back for every change to a piece, and once more after a reconnect so the rack can resync. */
export function subscribeItems(onEvent: (e: ItemEvent) => void, onReconnect: () => void): () => void {
  if (!isConfigured) {
    demo.listeners.add(onEvent);
    return () => demo.listeners.delete(onEvent);
  }
  let joined = false;
  const channel = supabase
    .channel(`items-${Math.random().toString(36).slice(2)}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "items" }, (p) =>
      onEvent({ type: "upsert", item: toItem(p.new as ItemRow) }),
    )
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "items" }, (p) =>
      onEvent({ type: "upsert", item: toItem(p.new as ItemRow) }),
    )
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "items" }, (p) => {
      const id = (p.old as { id?: string })["id"];
      if (id) onEvent({ type: "remove", id });
    })
    .subscribe((status) => {
      if (status !== "SUBSCRIBED") return;
      if (joined) onReconnect();
      joined = true;
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
