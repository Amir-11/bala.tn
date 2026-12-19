import { create } from "zustand";
import {
  BalaError,
  DEFAULT_SETTINGS,
  errorMessage,
  fetchBales,
  fetchItems,
  fetchSettings,
  getBag,
  holdItem,
  placeOrder,
  releaseItem,
  subscribeItems,
  type Bale,
  type BagLine,
  type BalaErrorCode,
  type Item,
  type ItemEvent,
  type Settings,
} from "./bala";
import { firstName, type CheckoutForm, type PriceBand, type SizeFilter } from "./format";

export type ToastTone = "ok" | "info" | "error";
export type Toast = { id: number; text: string; tone: ToastTone };
export type OrderDone = { number: number; total: number; name: string };

type State = {
  items: Item[];
  loaded: boolean;
  loadFailed: boolean;
  settings: Settings;
  currentBale: Bale | null;
  nextBale: Bale | null;
  balesLoaded: boolean;
  bag: BagLine[];
  price: PriceBand;
  size: SizeFilter;
  sheetId: string | null;
  bagOpen: boolean;
  baleOpened: boolean;
  dropRun: number;
  pendingId: string | null;
  ordering: boolean;
  order: OrderDone | null;
  toasts: Toast[];
  /** Server clock estimate in ms; countdowns read this, never Date.now() directly. */
  now: number;
  clockOffset: number;

  init: () => () => void;
  reload: () => Promise<void>;
  setPrice: (p: PriceBand) => void;
  setSize: (s: SizeFilter) => void;
  openSheet: (id: string) => void;
  closeSheet: () => void;
  openBag: () => void;
  closeBag: () => void;
  openBale: () => void;
  startDrop: () => void;
  addToBag: (id: string) => Promise<boolean>;
  removeFromBag: (id: string) => Promise<void>;
  checkout: (form: CheckoutForm) => Promise<BalaErrorCode | null>;
  resetOrder: () => void;
  toast: (text: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
};

let toastSeq = 0;
let started = false;

const byPosition = (a: Item, b: Item) => a.position - b.position || a.id.localeCompare(b.id);
const codeOf = (e: unknown): BalaErrorCode => (e instanceof BalaError ? e.code : "network");

export const useBala = create<State>((set, get) => {
  const patchItem = (id: string, patch: Partial<Item>) =>
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));

  const onEvent = (e: ItemEvent) => {
    const s = get();
    const gone = e.type === "remove" || e.item.status === "sold";
    const id = e.type === "remove" ? e.id : e.item.id;
    if (gone) {
      if (!s.items.some((i) => i.id === id)) return;
      set({ items: s.items.filter((i) => i.id !== id) });
      if (s.sheetId === id) {
        set({ sheetId: null });
        get().toast(errorMessage("unavailable"), "error");
      }
      return;
    }
    if (e.type !== "upsert") return;
    const exists = s.items.some((i) => i.id === id);
    const items = exists ? s.items.map((i) => (i.id === id ? e.item : i)) : [...s.items, e.item].sort(byPosition);
    set({ items });
  };

  const loadBales = async () => {
    try {
      const { current, next } = await fetchBales();
      set({ currentBale: current, nextBale: next, balesLoaded: true });
    } catch {
      set({ balesLoaded: true });
    }
  };

  const loadBag = async () => {
    try {
      set({ bag: await getBag() });
    } catch {
      // The bag comes back on the next refresh; the racks still work.
    }
  };

  const loadItems = async () => {
    try {
      const items = await fetchItems();
      set({ items: items.sort(byPosition), loaded: true, loadFailed: false });
    } catch {
      set({ loaded: true, loadFailed: get().items.length === 0 });
    }
  };

  const tick = () => {
    const s = get();
    const now = Date.now() + s.clockOffset;
    const expired = s.bag.filter((l) => Date.parse(l.expires_at) <= now);
    if (expired.length > 0) {
      const ids = new Set(expired.map((l) => l.item_id));
      set({
        bag: s.bag.filter((l) => !ids.has(l.item_id)),
        items: s.items.map((i) => (ids.has(i.id) ? { ...i, status: "available", hold_expires_at: null } : i)),
      });
      get().toast(expired.length > 1 ? "Pièces remises sur le rack" : "Pièce remise sur le rack", "info");
      expired.forEach((l) => void releaseItem(l.item_id).catch(() => undefined));
    }
    // A hold nobody renewed is over even if its owner closed the tab.
    const mine = new Set(get().bag.map((l) => l.item_id));
    const stale = get().items.some(
      (i) => i.status === "held" && !mine.has(i.id) && i.hold_expires_at !== null && Date.parse(i.hold_expires_at) <= now,
    );
    if (stale) {
      set((st) => ({
        items: st.items.map((i) =>
          i.status === "held" && !mine.has(i.id) && i.hold_expires_at !== null && Date.parse(i.hold_expires_at) <= now
            ? { ...i, status: "available", hold_expires_at: null }
            : i,
        ),
      }));
    }
    if (s.nextBale && Date.parse(s.nextBale.drop_at) <= now) {
      set({ nextBale: null });
      void loadBales().then(loadItems);
    }
    set({ now });
  };

  return {
    items: [],
    loaded: false,
    loadFailed: false,
    settings: DEFAULT_SETTINGS,
    currentBale: null,
    nextBale: null,
    balesLoaded: false,
    bag: [],
    price: "all",
    size: "all",
    sheetId: null,
    bagOpen: false,
    baleOpened: false,
    dropRun: 0,
    pendingId: null,
    ordering: false,
    order: null,
    toasts: [],
    now: 0,
    clockOffset: 0,

    init: () => {
      if (started) return () => undefined;
      started = true;
      set({ now: Date.now() });
      void fetchSettings()
        .then((settings) => set({ settings }))
        .catch(() => undefined);
      void loadBales();
      void loadItems();
      void loadBag();
      const unsubscribe = subscribeItems(onEvent, () => void loadItems());
      const timer = window.setInterval(tick, 1000);
      const onVisible = () => {
        if (document.visibilityState !== "visible") return;
        tick();
        void loadItems();
        void loadBag();
      };
      document.addEventListener("visibilitychange", onVisible);
      return () => {
        started = false;
        unsubscribe();
        window.clearInterval(timer);
        document.removeEventListener("visibilitychange", onVisible);
      };
    },

    reload: async () => {
      set({ loaded: false, loadFailed: false });
      await loadItems();
    },

    setPrice: (price) => set({ price }),
    setSize: (size) => set({ size }),
    openSheet: (id) => set({ sheetId: id }),
    closeSheet: () => set({ sheetId: null }),
    openBag: () => set({ bagOpen: true, sheetId: null }),
    closeBag: () => set((s) => ({ bagOpen: false, order: s.order ? null : s.order })),
    openBale: () => set({ baleOpened: true }),
    startDrop: () => set((s) => ({ dropRun: s.dropRun + 1 })),

    addToBag: async (id) => {
      const s = get();
      const item = s.items.find((i) => i.id === id);
      if (!item || s.pendingId) return false;
      set({ pendingId: id });
      try {
        const expiresAt = await holdItem(id, s.settings.holdMinutes, s.settings.maxBag);
        const line: BagLine = { ...item, item_id: item.id, expires_at: expiresAt };
        // The hold just started on the server: use it to line our clock up with theirs.
        const clockOffset = Date.parse(expiresAt) - s.settings.holdMinutes * 60_000 - Date.now();
        const fresh = !get().bag.some((l) => l.item_id === id);
        set((st) => ({
          bag: [...st.bag.filter((l) => l.item_id !== id), line],
          ...(fresh && Math.abs(clockOffset) < 86_400_000 ? { clockOffset, now: Date.now() + clockOffset } : {}),
          sheetId: null,
        }));
        patchItem(id, { status: "held", hold_expires_at: expiresAt });
        get().toast("Dans ton sac", "ok");
        return true;
      } catch (e) {
        const code = codeOf(e);
        if (code === "unavailable") {
          patchItem(id, {
            status: "held",
            hold_expires_at: new Date(get().now + get().settings.holdMinutes * 60_000).toISOString(),
          });
          void loadItems();
        }
        get().toast(errorMessage(code), "error");
        return false;
      } finally {
        set({ pendingId: null });
      }
    },

    removeFromBag: async (id) => {
      set((s) => ({ bag: s.bag.filter((l) => l.item_id !== id) }));
      patchItem(id, { status: "available", hold_expires_at: null });
      try {
        await releaseItem(id);
      } catch (e) {
        get().toast(errorMessage(codeOf(e)), "error");
        void loadBag();
        void loadItems();
      }
    },

    checkout: async (form) => {
      const s = get();
      if (s.ordering) return null;
      set({ ordering: true });
      try {
        const result = await placeOrder(form, s.settings.deliveryFee);
        const sold = new Set(get().bag.map((l) => l.item_id));
        set((st) => ({
          order: { number: result.order_number, total: result.total, name: firstName(form.name) },
          bag: [],
          items: st.items.filter((i) => !sold.has(i.id)),
        }));
        return null;
      } catch (e) {
        const code = codeOf(e);
        if (code === "empty_bag") {
          void loadBag();
          void loadItems();
        }
        return code;
      } finally {
        set({ ordering: false });
      }
    },

    resetOrder: () => set({ order: null, bagOpen: false }),

    toast: (text, tone = "info") => {
      const id = ++toastSeq;
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }));
      window.setTimeout(() => get().dismissToast(id), 3600);
    },
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  };
});

/** Earliest hold in the bag, in ms left; null when the bag is empty. */
export function earliestHold(bag: BagLine[], now: number): number | null {
  if (bag.length === 0) return null;
  return Math.min(...bag.map((l) => Date.parse(l.expires_at))) - now;
}
