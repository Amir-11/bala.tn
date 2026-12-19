import { useId, useState } from "react";
import { errorMessage } from "@/lib/bala";
import { validateCheckout, type CheckoutErrors, type CheckoutForm } from "@/lib/format";
import { useBala } from "@/lib/store";

const EMPTY: CheckoutForm = { name: "", phone: "", address: "", city: "" };

function Field({
  label,
  hint,
  error,
  children,
  id,
}: {
  label: string;
  hint?: string;
  error: string | undefined;
  id: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined; className: string }) => React.ReactNode;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
        className: `mt-1 block w-full rounded-sm border-2 bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70 ${
          error ? "border-destructive" : "border-border"
        }`,
      })}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Checkout() {
  const uid = useId();
  const checkout = useBala((s) => s.checkout);
  const ordering = useBala((s) => s.ordering);
  const [form, setForm] = useState<CheckoutForm>(EMPTY);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutForm, boolean>>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const set = (key: keyof CheckoutForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...form, [key]: e.target.value };
    setForm(next);
    if (touched[key]) setErrors(validateCheckout(next));
  };
  const blur = (key: keyof CheckoutForm) => () => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((prev) => {
      const all = validateCheckout(form);
      const next = { ...prev };
      if (all[key]) next[key] = all[key];
      else delete next[key];
      return next;
    });
  };
  const shown = (key: keyof CheckoutForm) => (touched[key] ? errors[key] : undefined);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const all = validateCheckout(form);
    setErrors(all);
    setTouched({ name: true, phone: true, address: true, city: true });
    const first = (["name", "phone", "address", "city"] as const).find((k) => all[k]);
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const code = await checkout(form);
    if (!code) return;
    if (code === "invalid_phone") {
      setErrors((p) => ({ ...p, phone: errorMessage(code) }));
      document.getElementById(`${uid}-phone`)?.focus();
    } else if (code === "invalid_name") setErrors((p) => ({ ...p, name: errorMessage(code) }));
    else if (code === "invalid_address") setErrors((p) => ({ ...p, address: errorMessage(code) }));
    else if (code === "invalid_city") setErrors((p) => ({ ...p, city: errorMessage(code) }));
    else setFormError(errorMessage(code));
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Livraison">
      <h3 className="text-xl">Où on te livre ?</h3>
      <Field id={`${uid}-name`} label="Nom et prénom" error={shown("name")}>
        {(p) => <input {...p} type="text" autoComplete="name" value={form.name} onChange={set("name")} onBlur={blur("name")} />}
      </Field>
      <Field id={`${uid}-phone`} label="Téléphone" hint="8 chiffres. Le +216 est accepté." error={shown("phone")}>
        {(p) => (
          <input
            {...p}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="22 123 456"
            value={form.phone}
            onChange={set("phone")}
            onBlur={blur("phone")}
          />
        )}
      </Field>
      <Field id={`${uid}-address`} label="Adresse" error={shown("address")}>
        {(p) => (
          <input
            {...p}
            type="text"
            autoComplete="street-address"
            placeholder="Rue, numéro, immeuble"
            value={form.address}
            onChange={set("address")}
            onBlur={blur("address")}
          />
        )}
      </Field>
      <Field id={`${uid}-city`} label="Ville" error={shown("city")}>
        {(p) => (
          <input
            {...p}
            type="text"
            autoComplete="address-level2"
            placeholder="Tunis, Sfax, Sousse…"
            value={form.city}
            onChange={set("city")}
            onBlur={blur("city")}
          />
        )}
      </Field>

      {formError && (
        <p role="alert" className="rounded-md border-2 border-destructive bg-background px-3 py-2.5 font-semibold text-destructive">
          {formError}
        </p>
      )}

      <button type="submit" className="btn-cta w-full" disabled={ordering} aria-busy={ordering}>
        Commander
      </button>
    </form>
  );
}
