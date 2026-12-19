// Pure rules for the admin's piece form: what a valid piece is, and which fields really changed.
import type { Category, Item, ItemStatus } from "./bala";

export const MEASURES = [
  { key: "epaules", label: "Épaules" },
  { key: "poitrine", label: "Poitrine" },
  { key: "taille", label: "Taille" },
  { key: "hanches", label: "Hanches" },
  { key: "manches", label: "Manches" },
  { key: "entrejambe", label: "Entrejambe" },
  { key: "longueur", label: "Longueur" },
] as const;

export type PieceForm = {
  name: string;
  brand: string;
  category: Category;
  size: string;
  price: string;
  condition: string;
  color: string;
  status: ItemStatus;
  measurements: Record<string, string>;
  photos: string[];
};

export type PieceValues = {
  name: string;
  brand: string | null;
  category: Category;
  size: string;
  price: number;
  condition: string;
  color: string;
  status: ItemStatus;
  measurements: Record<string, number>;
  photos: string[];
};

export type PieceField = "name" | "size" | "price" | "condition" | "color" | "measurements";
export type PieceErrors = Partial<Record<PieceField, string>>;

export function toPieceForm(item: Item): PieceForm {
  const measurements: Record<string, string> = {};
  for (const m of MEASURES) measurements[m.key] = "";
  for (const [key, cm] of Object.entries(item.measurements)) measurements[key] = String(cm);
  return {
    name: item.name,
    brand: item.brand ?? "",
    category: item.category,
    size: item.size,
    price: String(item.price),
    condition: item.condition,
    color: item.color,
    status: item.status,
    measurements,
    photos: [...item.photos],
  };
}

/** Every error says what is wrong and what to write instead. */
export function validatePiece(form: PieceForm): { values: PieceValues | null; errors: PieceErrors } {
  const errors: PieceErrors = {};
  const name = form.name.trim();
  const brand = form.brand.trim();
  const size = form.size.trim().toUpperCase();
  const condition = form.condition.trim();
  const priceText = form.price.trim();
  const price = Number(priceText);

  if (name.length < 2 || name.length > 80) errors.name = "Écris le nom de la pièce (2 à 80 caractères).";
  if (size.length < 1 || size.length > 6) errors.size = "Choisis une taille.";
  if (!/^\d+$/.test(priceText) || price < 1 || price > 9999) {
    errors.price = "Écris un prix entier en DT, ex: 25.";
  }
  if (condition.length < 2 || condition.length > 160) {
    errors.condition = "Décris l'état en quelques mots, ex: Très bon état.";
  }
  if (!/^#[0-9a-f]{6}$/i.test(form.color)) errors.color = "Choisis une couleur.";

  const measurements: Record<string, number> = {};
  for (const [key, raw] of Object.entries(form.measurements)) {
    const text = raw.trim().replace(",", ".");
    if (text === "") continue;
    const cm = Number(text);
    if (!Number.isFinite(cm) || cm <= 0 || cm > 300) {
      errors.measurements = "Les mesures sont en cm, ex: 54. Laisse vide si tu ne l'as pas.";
      continue;
    }
    measurements[key] = Math.round(cm * 10) / 10;
  }

  if (Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      name,
      brand: brand === "" ? null : brand,
      category: form.category,
      size,
      price,
      condition,
      color: form.color.toLowerCase(),
      status: form.status,
      measurements,
      photos: form.photos,
    },
    errors,
  };
}

const sameMeasures = (a: Record<string, number>, b: Record<string, number>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
};

/**
 * Only what the admin changed. Availability is sent only when it was changed by hand,
 * so saving a price never takes a piece out of a shopper's bag.
 */
export function piecePatch(original: Item, values: PieceValues): Partial<PieceValues> {
  const patch: Partial<PieceValues> = {};
  if (values.name !== original.name) patch.name = values.name;
  if (values.brand !== original.brand) patch.brand = values.brand;
  if (values.category !== original.category) patch.category = values.category;
  if (values.size !== original.size) patch.size = values.size;
  if (values.price !== original.price) patch.price = values.price;
  if (values.condition !== original.condition) patch.condition = values.condition;
  if (values.color !== original.color.toLowerCase()) patch.color = values.color;
  if (values.status !== original.status) patch.status = values.status;
  if (!sameMeasures(values.measurements, original.measurements)) patch.measurements = values.measurements;
  if (values.photos.length !== original.photos.length || values.photos.some((p, i) => p !== original.photos[i])) {
    patch.photos = values.photos;
  }
  return patch;
}
