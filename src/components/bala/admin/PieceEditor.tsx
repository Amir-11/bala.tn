import { ImagePlus, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, type Category, type Item, type ItemStatus } from "@/lib/bala";
import { adminCode, adminErrorMessage, deletePhotoFiles, updatePiece, uploadPhoto } from "@/lib/bala-admin";
import { MEASURES, piecePatch, toPieceForm, validatePiece, type PieceErrors, type PieceForm } from "@/lib/piece-form";
import { useBala } from "@/lib/store";
import { useDialog } from "../useDialog";

const INPUT = "mt-1 block w-full rounded-sm border-2 bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70";
const SIZES = ["S", "M", "L", "XL"];

function Chips<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={`min-h-11 rounded-md border-2 border-border px-3 font-bold ${
              value === o.id ? "bg-foreground text-background" : "bg-background text-foreground"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ErrorText({ id, text }: { id: string; text: string | undefined }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1 text-sm font-semibold text-destructive">
      {text}
    </p>
  );
}

export function PieceEditor({
  item,
  onClose,
  onSaved,
}: {
  item: Item | undefined;
  onClose: () => void;
  onSaved: (item: Item) => void;
}) {
  // Keep the last piece on screen while the panel slides away.
  const last = useRef<Item | undefined>(undefined);
  if (item) last.current = item;
  const shownItem = item ?? last.current;
  // A fresh form every time the panel opens, so a second edit starts from what was just saved.
  const opens = useRef(0);
  const wasOpen = useRef(false);
  if (item && !wasOpen.current) opens.current += 1;
  wasOpen.current = item !== undefined;
  const ref = useDialog(item !== undefined);
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {shownItem && <EditorForm key={`${shownItem.id}-${opens.current}`} item={shownItem} titleId={titleId} onClose={onClose} onSaved={onSaved} />}
    </dialog>
  );
}

function EditorForm({
  item,
  titleId,
  onClose,
  onSaved,
}: {
  item: Item;
  titleId: string;
  onClose: () => void;
  onSaved: (item: Item) => void;
}) {
  const uid = useId();
  const toast = useBala((s) => s.toast);
  // The piece as it was when the panel opened: the form is compared to this on save.
  const [original, setOriginal] = useState(item);
  const [form, setForm] = useState<PieceForm>(() => toPieceForm(item));
  const [errors, setErrors] = useState<PieceErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const uploaded = useRef<string[]>([]);

  // Someone took or released the piece while the panel is open: follow it, unless the admin already chose.
  useEffect(() => {
    if (item.status === original.status) return;
    setForm((f) => (f.status === original.status ? { ...f, status: item.status } : f));
    setOriginal((o) => ({ ...o, status: item.status, hold_expires_at: item.hold_expires_at }));
  }, [item.status, item.hold_expires_at, original.status]);

  const set = <K extends keyof PieceForm>(key: K, value: PieceForm[K]) => setForm((f) => ({ ...f, [key]: value }));
  const sizes = SIZES.includes(form.size.toUpperCase()) ? SIZES : [...SIZES, form.size];
  const extraMeasures = Object.keys(form.measurements).filter((k) => !MEASURES.some((m) => m.key === k));

  const addPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setFormError(null);
    for (const file of Array.from(files)) {
      setUploading((n) => n + 1);
      try {
        const url = await uploadPhoto(item.id, file);
        uploaded.current.push(url);
        setForm((f) => ({ ...f, photos: [...f.photos, url] }));
      } catch (e) {
        setFormError(adminErrorMessage(adminCode(e)));
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const cancel = () => {
    // Photos added then abandoned are not kept.
    void deletePhotoFiles(uploaded.current).catch(() => undefined);
    onClose();
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const result = validatePiece(form);
    setErrors(result.errors);
    if (!result.values) {
      const first = (["name", "size", "price", "condition", "color", "measurements"] as const).find((k) => result.errors[k]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const patch = piecePatch(original, result.values);
    if (Object.keys(patch).length === 0) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      const saved = await updatePiece(item.id, patch);
      const dropped = original.photos.concat(uploaded.current).filter((p) => !saved.photos.includes(p));
      void deletePhotoFiles(dropped).catch(() => undefined);
      uploaded.current = [];
      onSaved(saved);
      toast("Pièce enregistrée", "ok");
      onClose();
    } catch (err) {
      setFormError(adminErrorMessage(adminCode(err)));
    } finally {
      setSaving(false);
    }
  };

  const border = (bad: boolean) => (bad ? "border-destructive" : "border-border");
  const availability: { id: ItemStatus; label: string }[] = [
    { id: "available", label: "En vente" },
    ...(original.status === "held" ? [{ id: "held" as const, label: "Dans un sac" }] : []),
    { id: "sold", label: "Vendue" },
  ];

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-border px-4 py-3">
        <h2 id={titleId} className="min-w-0 truncate text-xl">
          Modifier la pièce
        </h2>
        <button
          type="button"
          onClick={cancel}
          aria-label="Fermer sans enregistrer"
          className="grid size-11 shrink-0 place-items-center rounded-md border-2 border-border bg-background"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <section aria-label="Photos">
          <p className="text-sm font-bold">Photos</p>
          <p className="text-sm text-muted-foreground">La première est celle qu'on voit sur le rack.</p>
          <ul className="mt-2 grid grid-cols-3 gap-2">
            {form.photos.map((photo, i) => (
              <li key={photo} className="min-w-0">
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm border-2 border-border bg-background">
                  <img src={photo} alt={`Photo ${i + 1}`} className="absolute inset-1 size-[calc(100%-0.5rem)] object-contain" />
                </div>
                <div className="mt-1 space-y-1 text-sm font-semibold">
                  {i === 0 ? (
                    <p className="px-1 py-1 text-muted-foreground">Principale</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => set("photos", [photo, ...form.photos.filter((p) => p !== photo)])}
                      className="block w-full rounded-sm border-2 border-border bg-background px-1 py-1"
                    >
                      En premier
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => set("photos", form.photos.filter((p) => p !== photo))}
                    aria-label={`Retirer la photo ${i + 1}`}
                    className="block w-full rounded-sm border-2 border-border bg-background px-1 py-1"
                  >
                    Retirer
                  </button>
                </div>
              </li>
            ))}
            <li>
              <label className="grid aspect-[3/4] cursor-pointer place-items-center rounded-sm border-2 border-dashed border-border bg-background p-2 text-center text-sm font-bold focus-within:ring-3 focus-within:ring-ring">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  disabled={uploading > 0}
                  onChange={(e) => {
                    void addPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
                <span>
                  <ImagePlus className="mx-auto mb-1 size-6" aria-hidden="true" />
                  {uploading > 0 ? "Envoi en cours…" : "Ajouter des photos"}
                </span>
              </label>
            </li>
          </ul>
          {form.photos.length === 0 && (
            <p className="mt-2 text-sm text-muted-foreground">Sans photo, la boutique affiche un dessin de la pièce dans sa couleur.</p>
          )}
        </section>

        <div>
          <label htmlFor={`${uid}-name`} className="block text-sm font-bold">
            Nom
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            className={`${INPUT} ${border(Boolean(errors.name))}`}
          />
          <ErrorText id={`${uid}-name-error`} text={errors.name} />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-3">
          <div>
            <label htmlFor={`${uid}-brand`} className="block text-sm font-bold">
              Marque
            </label>
            <input
              id={`${uid}-brand`}
              type="text"
              value={form.brand}
              onChange={(e) => set("brand", e.target.value)}
              placeholder="Sans marque"
              className={`${INPUT} border-border`}
            />
          </div>
          <div>
            <label htmlFor={`${uid}-price`} className="block text-sm font-bold">
              Prix (DT)
            </label>
            <input
              id={`${uid}-price`}
              type="text"
              inputMode="numeric"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? `${uid}-price-error` : undefined}
              className={`${INPUT} ${border(Boolean(errors.price))}`}
            />
          </div>
          <div className="col-span-2 -mt-2">
            <ErrorText id={`${uid}-price-error`} text={errors.price} />
          </div>
        </div>

        <div>
          <Chips legend="Disponibilité" value={form.status} options={availability} onChange={(s) => set("status", s)} />
          {original.status === "held" && (
            <p className="mt-1 text-sm text-muted-foreground">
              Un client l'a dans son sac en ce moment. La passer « En vente » ou « Vendue » la retire de son sac.
            </p>
          )}
        </div>

        <Chips<Category> legend="Rack" value={form.category} options={CATEGORIES} onChange={(c) => set("category", c)} />

        <div id={`${uid}-size`} tabIndex={-1}>
          <Chips legend="Taille" value={form.size.toUpperCase()} options={sizes.map((s) => ({ id: s, label: s }))} onChange={(s) => set("size", s)} />
          <ErrorText id={`${uid}-size-error`} text={errors.size} />
        </div>

        <div>
          <label htmlFor={`${uid}-condition`} className="block text-sm font-bold">
            État
          </label>
          <input
            id={`${uid}-condition`}
            type="text"
            value={form.condition}
            onChange={(e) => set("condition", e.target.value)}
            aria-invalid={Boolean(errors.condition)}
            aria-describedby={errors.condition ? `${uid}-condition-error` : undefined}
            className={`${INPUT} ${border(Boolean(errors.condition))}`}
          />
          <ErrorText id={`${uid}-condition-error`} text={errors.condition} />
        </div>

        <fieldset>
          <legend className="text-sm font-bold">Mesures à plat (cm)</legend>
          <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
            {[...MEASURES, ...extraMeasures.map((key) => ({ key, label: key }))].map((m, i) => {
              const id = i === 0 ? `${uid}-measurements` : `${uid}-m-${m.key}`;
              return (
              <div key={m.key}>
                <label htmlFor={id} className="block text-sm text-muted-foreground">
                  {m.label}
                </label>
                <input
                  id={id}
                  type="text"
                  inputMode="decimal"
                  value={form.measurements[m.key] ?? ""}
                  onChange={(e) => set("measurements", { ...form.measurements, [m.key]: e.target.value })}
                  className={`${INPUT} mt-0 border-border`}
                />
              </div>
              );
            })}
          </div>
          <ErrorText id={`${uid}-measurements-error`} text={errors.measurements} />
        </fieldset>

        <div>
          <label htmlFor={`${uid}-color`} className="block text-sm font-bold">
            Couleur du dessin
          </label>
          <p className="text-sm text-muted-foreground">Utilisée quand la pièce n'a pas de photo.</p>
          <input
            id={`${uid}-color`}
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(form.color) ? form.color : "#8a8f98"}
            onChange={(e) => set("color", e.target.value)}
            className="mt-1 block h-11 w-20 rounded-sm border-2 border-border bg-background p-1"
          />
          <ErrorText id={`${uid}-color-error`} text={errors.color} />
        </div>
      </div>

      <div className="space-y-3 border-t-[3px] border-border px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {formError && (
          <p role="alert" className="rounded-md border-2 border-destructive bg-background px-3 py-2.5 font-semibold text-destructive">
            {formError}
          </p>
        )}
        <button type="submit" className="btn-cta w-full" disabled={saving || uploading > 0} aria-busy={saving}>
          Enregistrer
        </button>
      </div>
    </form>
  );
}
