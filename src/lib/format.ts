// Pure helpers: money, countdowns, phone rules and filters. No browser APIs here.

export type PriceBand = "all" | "low" | "mid" | "brand";
export type SizeFilter = "all" | "S" | "M" | "L" | "XL";

export const PRICE_BANDS: { id: PriceBand; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "low", label: "jusqu'à 10 DT" },
  { id: "mid", label: "11 à 20 DT" },
  { id: "brand", label: "marques 21 DT+" },
];

export const SIZES: { id: SizeFilter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "S", label: "S" },
  { id: "M", label: "M" },
  { id: "L", label: "L" },
  { id: "XL", label: "XL" },
];

export function matchesPrice(price: number, band: PriceBand): boolean {
  if (band === "low") return price <= 10;
  if (band === "mid") return price >= 11 && price <= 20;
  if (band === "brand") return price >= 21;
  return true;
}

export function matchesSize(size: string, filter: SizeFilter): boolean {
  return filter === "all" || size.toUpperCase() === filter;
}

export const dt = (n: number) => `${n} DT`;

/** mm:ss for a hold, never negative. */
export function formatHold(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** "2j 5h 12min" for the next drop; switches to seconds in the last hour. */
export function formatDrop(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (d > 0) return `${d}j ${h}h ${m}min`;
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min ${String(s).padStart(2, "0")}s`;
}

/** "vendredi 18:00", always in Tunis time. */
export function formatDropDay(iso: string): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Africa/Tunis" }).format(date);
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Tunis",
  }).format(date);
  return `${day} ${time}`;
}

/** Returns the 8 national digits, or null. Accepts spaces, dots, +216, 00216 and 216. */
export function normalizePhone(input: string): string | null {
  let v = input.replace(/[^0-9+]/g, "");
  v = v.replace(/^(\+216|00216)/, "");
  if (v.length === 11 && v.startsWith("216")) v = v.slice(3);
  return /^[2-9][0-9]{7}$/.test(v) ? v : null;
}

export type CheckoutForm = { name: string; phone: string; address: string; city: string };
export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

export function validateCheckout(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (form.name.trim().length < 2) errors.name = "Écris ton nom et ton prénom pour le livreur.";
  if (!normalizePhone(form.phone)) errors.phone = "Numéro invalide, ex: 22 123 456";
  if (form.address.trim().length < 5) errors.address = "Écris ton adresse : rue, numéro, immeuble.";
  if (form.city.trim().length < 2) errors.city = "Écris ta ville.";
  return errors;
}

export function firstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : "";
}

export const pieces = (n: number) => `${n} ${n > 1 ? "pièces" : "pièce"}`;

/** Spoken label for a hanger: "Levi's trucker denim, taille M, 35 dinars". */
export function hangerLabel(name: string, size: string, price: number): string {
  return `${name}, taille ${size}, ${price} dinars`;
}

// ---------- admin sign-in ----------

export const MIN_PASSWORD = 8;

export type LoginErrors = { email?: string; password?: string };

/** `choosing` is true when the person picks a password (new account, reset); signing in only needs one typed. */
export function validateLogin(email: string, password: string | null, choosing: boolean): LoginErrors {
  const errors: LoginErrors = {};
  const mail = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) || mail.length > 254) errors.email = "Écris un email valide, par exemple nom@gmail.com.";
  if (password !== null) {
    if (password.length === 0) errors.password = "Écris ton mot de passe.";
    else if (choosing && password.length < MIN_PASSWORD) errors.password = `Au moins ${MIN_PASSWORD} caractères.`;
    else if (password.length > 72) errors.password = "72 caractères au maximum.";
  }
  return errors;
}
