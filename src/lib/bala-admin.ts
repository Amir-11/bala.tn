// Everything the admin page does with the backend: sign-in, the role check, saving a piece and its photos.
// Saves go through the admin-only rules in the database; the browser is never trusted to say who is admin.
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { ITEM_COLUMNS, toItem, type Item, type ItemRow } from "./bala";
import type { PieceValues } from "./piece-form";

export type AdminUser = { id: string; email: string | null };
export type AdminErrorCode = "forbidden" | "already_ordered" | "photo_type" | "photo_too_big" | "sign_in" | "network";

export class AdminError extends Error {
  code: AdminErrorCode;
  constructor(code: AdminErrorCode) {
    super(code);
    this.code = code;
  }
}

export function adminErrorMessage(code: AdminErrorCode): string {
  switch (code) {
    case "forbidden":
      return "Ce compte ne peut pas modifier les pièces. Connecte-toi avec le compte admin.";
    case "already_ordered":
      return "Cette pièce a déjà été commandée : elle ne peut pas revenir sur le rack.";
    case "photo_type":
      return "Format non accepté. Choisis une photo JPG, PNG ou WebP.";
    case "photo_too_big":
      return "Photo trop lourde (5 Mo max). Choisis-en une plus légère.";
    case "sign_in":
      return "La connexion n'a pas abouti. Réessaie.";
    default:
      return "Pas de connexion. Vérifie ton réseau et réessaie.";
  }
}

export const adminCode = (e: unknown): AdminErrorCode => (e instanceof AdminError ? e.code : "network");

// ---------- who is signed in ----------

export async function getAdminUser(): Promise<AdminUser | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

export async function hasSession(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}

export async function checkAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  return !error && data === true;
}

/** Resolves true when the session is ready here, false when the browser is leaving for the provider. */
export async function signIn(provider: "google" | "lovable"): Promise<boolean> {
  // Google would otherwise silently reuse the last account, so a person who signed in with the wrong one could never switch.
  const result = await lovable.auth.signInWithOAuth(provider, {
    redirect_uri: `${window.location.origin}/auth`,
    ...(provider === "google" ? { extraParams: { prompt: "select_account" } } : {}),
  });
  if (result.error) throw new AdminError("sign_in");
  return !result.redirected;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

// ---------- pieces ----------

export async function fetchAllItems(): Promise<Item[]> {
  const { data, error } = await supabase.from("items").select(ITEM_COLUMNS).order("position").order("id");
  if (error) throw new AdminError("network");
  return (data ?? []).map((r) => toItem(r as ItemRow));
}

export async function updatePiece(id: string, patch: Partial<PieceValues>): Promise<Item> {
  const { data, error } = await supabase.from("items").update(patch).eq("id", id).select(ITEM_COLUMNS).maybeSingle();
  if (error) {
    if (error.message.includes("already_ordered")) throw new AdminError("already_ordered");
    if (error.code === "42501") throw new AdminError("forbidden");
    throw new AdminError("network");
  }
  // No row back means the database refused the change for this account.
  if (!data) throw new AdminError("forbidden");
  return toItem(data as ItemRow);
}

// ---------- photos ----------

const BUCKET = "piece-photos";
/** Uploaded photos are served by the shop itself, so the address never changes. */
export const PHOTO_PREFIX = "/api/public/photos/";
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_SIDE = 1400;

function canvasBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));
}

/** Shrinks a phone photo so the racks stay fast; falls back to the original if the browser cannot. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const webp = await canvasBlob(canvas, "image/webp");
    if (webp && webp.type === "image/webp") return webp;
    // No WebP encoder: keep transparency for PNG cutouts, JPEG for the rest.
    const other = await canvasBlob(canvas, file.type === "image/png" ? "image/png" : "image/jpeg");
    return other && other.size < file.size ? other : file;
  } catch {
    return file;
  }
}

export async function uploadPhoto(itemId: string, file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new AdminError("photo_type");
  const blob = await shrink(file);
  if (blob.size > MAX_BYTES) throw new AdminError("photo_too_big");
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  const path = `${itemId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) {
    const status = "statusCode" in error ? String(error.statusCode) : "";
    throw new AdminError(status === "403" || /row-level security|Unauthorized/i.test(error.message) ? "forbidden" : "network");
  }
  return `${PHOTO_PREFIX}${path}`;
}

/** Removes the files behind uploaded photos. Photos that came with the first catalogue are left alone. */
export async function deletePhotoFiles(urls: string[]): Promise<void> {
  const paths = urls.filter((u) => u.startsWith(PHOTO_PREFIX)).map((u) => u.slice(PHOTO_PREFIX.length));
  if (paths.length === 0) return;
  await supabase.storage.from(BUCKET).remove(paths);
}
