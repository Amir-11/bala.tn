import { describe, expect, it } from "vitest";
import type { Item } from "@/lib/bala";
import { piecePatch, toPieceForm, validatePiece } from "@/lib/piece-form";

const piece: Item = {
  id: "10000000-0000-4000-8000-000000000001",
  name: "Levi's trucker denim",
  category: "jacket",
  size: "M",
  price: 35,
  brand: "Levi's",
  condition: "Très bon état",
  measurements: { epaules: 46, poitrine: 54 },
  color: "#5B82B5",
  photos: ["/a.webp", "/b.webp"],
  status: "available",
  hold_expires_at: null,
  position: 1,
};

describe("admin piece form", () => {
  it("saves nothing when nothing was changed", () => {
    const { values } = validatePiece(toPieceForm(piece));
    expect(values).not.toBeNull();
    expect(piecePatch(piece, values!)).toEqual({});
  });

  it("sends only the new price when the price changes", () => {
    const { values } = validatePiece({ ...toPieceForm(piece), price: " 28 " });
    expect(piecePatch(piece, values!)).toEqual({ price: 28 });
  });

  it("refuses a price that is not a whole number of dinars above zero", () => {
    for (const price of ["", "0", "12.5", "-3", "abc", "10000"]) {
      const { values, errors } = validatePiece({ ...toPieceForm(piece), price });
      expect(values).toBeNull();
      expect(errors.price).toBeDefined();
    }
  });

  it("requires a name and a condition", () => {
    const { errors } = validatePiece({ ...toPieceForm(piece), name: " ", condition: "" });
    expect(errors.name).toBeDefined();
    expect(errors.condition).toBeDefined();
  });

  it("leaves a shopper's hold alone when only details change", () => {
    const held: Item = { ...piece, status: "held", hold_expires_at: "2026-12-19T23:00:00Z" };
    const { values } = validatePiece({ ...toPieceForm(held), name: "Levi's trucker" });
    expect(piecePatch(held, values!)).toEqual({ name: "Levi's trucker" });
  });

  it("sends availability when the admin marks the piece sold", () => {
    const { values } = validatePiece({ ...toPieceForm(piece), status: "sold" });
    expect(piecePatch(piece, values!)).toEqual({ status: "sold" });
  });

  it("drops empty measurements, accepts a comma, and refuses nonsense", () => {
    const form = toPieceForm(piece);
    const ok = validatePiece({ ...form, measurements: { ...form.measurements, epaules: "", manches: "62,5" } });
    expect(ok.values?.measurements).toEqual({ poitrine: 54, manches: 62.5 });
    const bad = validatePiece({ ...form, measurements: { ...form.measurements, poitrine: "large" } });
    expect(bad.values).toBeNull();
    expect(bad.errors.measurements).toBeDefined();
  });

  it("keeps the photo order the admin chose and an empty brand as no brand", () => {
    const { values } = validatePiece({ ...toPieceForm(piece), brand: "  ", photos: ["/b.webp", "/a.webp"] });
    expect(piecePatch(piece, values!)).toEqual({ brand: null, photos: ["/b.webp", "/a.webp"] });
  });
});
