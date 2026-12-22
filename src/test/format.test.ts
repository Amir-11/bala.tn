import { describe, expect, it } from "vitest";
import { formatDrop, formatHold, matchesPrice, matchesSize, normalizePhone, validateCheckout } from "@/lib/format";

describe("Tunisian phone numbers", () => {
  it("accepts 8 digits, with spaces", () => {
    expect(normalizePhone("22 123 456")).toBe("22123456");
  });
  it("accepts +216, 00216 and 216 prefixes", () => {
    expect(normalizePhone("+216 22 123 456")).toBe("22123456");
    expect(normalizePhone("0021698765432")).toBe("98765432");
    expect(normalizePhone("21655123456")).toBe("55123456");
  });
  it("rejects anything that is not 8 national digits", () => {
    expect(normalizePhone("2212345")).toBeNull();
    expect(normalizePhone("221234567")).toBeNull();
    expect(normalizePhone("02 123 456")).toBeNull();
    expect(normalizePhone("+33 6 12 34 56 78")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
});

describe("price filter", () => {
  it("jusqu'à 10 DT keeps 10 and drops 11", () => {
    expect(matchesPrice(10, "low")).toBe(true);
    expect(matchesPrice(11, "low")).toBe(false);
  });
  it("11 à 20 DT keeps 11 and 20 only", () => {
    expect(matchesPrice(10, "mid")).toBe(false);
    expect(matchesPrice(11, "mid")).toBe(true);
    expect(matchesPrice(20, "mid")).toBe(true);
    expect(matchesPrice(21, "mid")).toBe(false);
  });
  it("marques starts at 21 DT", () => {
    expect(matchesPrice(20, "brand")).toBe(false);
    expect(matchesPrice(21, "brand")).toBe(true);
  });
  it("Tout and Toutes keep everything", () => {
    expect(matchesPrice(999, "all")).toBe(true);
    expect(matchesSize("XL", "all")).toBe(true);
    expect(matchesSize("M", "L")).toBe(false);
  });
});

describe("countdowns", () => {
  it("shows a hold as mm:ss", () => {
    expect(formatHold(14 * 60_000 + 32_000)).toBe("14:32");
    expect(formatHold(900_000)).toBe("15:00");
    expect(formatHold(-5)).toBe("00:00");
  });
  it("shows the next drop as days, hours, minutes", () => {
    expect(formatDrop(((2 * 24 + 5) * 60 + 12) * 60_000)).toBe("2j 5h 12min");
  });
});

describe("checkout form", () => {
  it("asks for every field with a plain message", () => {
    const errors = validateCheckout({ name: "", phone: "123", address: "", city: "" });
    expect(errors.phone).toBe("Numéro invalide, ex: 22 123 456");
    expect(Object.keys(errors).sort()).toEqual(["address", "city", "name", "phone"]);
  });
  it("passes a complete form", () => {
    expect(validateCheckout({ name: "Ahmed Ben Ali", phone: "+216 22 123 456", address: "12 rue de Marseille", city: "Tunis" })).toEqual({});
  });
});

describe("admin sign-in form", () => {
  it("refuses a malformed email and accepts a normal one", async () => {
    const { validateLogin } = await import("@/lib/format");
    expect(validateLogin("pas-un-email", null, false).email).toBeDefined();
    expect(validateLogin("  nom@gmail.com ", null, false)).toEqual({});
  });

  it("asks for 8 characters only when a password is being chosen", async () => {
    const { validateLogin } = await import("@/lib/format");
    expect(validateLogin("nom@gmail.com", "court", true).password).toBeDefined();
    expect(validateLogin("nom@gmail.com", "court", false)).toEqual({});
    expect(validateLogin("nom@gmail.com", "", false).password).toBeDefined();
    expect(validateLogin("nom@gmail.com", "12345678", true)).toEqual({});
  });
});
