// The N°47 catalogue. It seeds the database and doubles as the in-browser demo
// stock when no backend is configured.
import d1 from "@/assets/pieces/d1.webp.asset.json";
import d2 from "@/assets/pieces/d2.webp.asset.json";
import j1 from "@/assets/pieces/j1.webp.asset.json";
import j2 from "@/assets/pieces/j2.webp.asset.json";
import j3 from "@/assets/pieces/j3.webp.asset.json";
import j4 from "@/assets/pieces/j4.webp.asset.json";
import j5 from "@/assets/pieces/j5.webp.asset.json";
import j6 from "@/assets/pieces/j6.webp.asset.json";
import p1 from "@/assets/pieces/p1.webp.asset.json";
import p2 from "@/assets/pieces/p2.webp.asset.json";
import p3 from "@/assets/pieces/p3.webp.asset.json";
import p4 from "@/assets/pieces/p4.webp.asset.json";
import p5 from "@/assets/pieces/p5.webp.asset.json";
import p6 from "@/assets/pieces/p6.webp.asset.json";
import t1 from "@/assets/pieces/t1.webp.asset.json";
import t2 from "@/assets/pieces/t2.webp.asset.json";
import t3 from "@/assets/pieces/t3.webp.asset.json";
import t4 from "@/assets/pieces/t4.webp.asset.json";
import t5 from "@/assets/pieces/t5.webp.asset.json";
import t6 from "@/assets/pieces/t6.webp.asset.json";
import t7 from "@/assets/pieces/t7.webp.asset.json";
import type { Category, Item } from "./bala";

type Row = [
  name: string,
  category: Category,
  size: string,
  price: number,
  brand: string | null,
  condition: string,
  measurements: Record<string, number>,
  color: string,
  photo: string | null,
];

const top = (epaules: number, poitrine: number, longueur: number, manches: number) => ({
  epaules,
  poitrine,
  longueur,
  manches,
});
const bottom = (taille: number, hanches: number, entrejambe: number, longueur: number) => ({
  taille,
  hanches,
  entrejambe,
  longueur,
});
const dress = (poitrine: number, taille: number, longueur: number) => ({
  poitrine,
  taille,
  longueur,
});

const ROWS: Row[] = [
  ["Levi's trucker denim", "jacket", "M", 35, "Levi's", "Très bon état, délavage naturel", top(46, 54, 63, 62), "#5B82B5", j1.url],
  ["Veste en cuir marron", "jacket", "L", 45, null, "Bon état, cuir patiné, doublure intacte", top(49, 58, 66, 63), "#6B4226", j2.url],
  ["Coupe-vent années 90", "jacket", "L", 28, "Adidas", "Très bon état, zip qui glisse bien", top(54, 62, 68, 64), "#1AA6A0", j3.url],
  ["Manteau laine camel", "jacket", "M", 38, null, "Bon état, une petite bouloche au poignet", top(45, 53, 98, 61), "#B98A56", j4.url],
  ["Veste velours moutarde", "jacket", "S", 18, null, "Très bon état", top(42, 49, 60, 59), "#D4A91C", j5.url],
  ["Bomber kaki", "jacket", "M", 20, null, "Bon état, bord-côte un peu détendu", top(47, 56, 64, 62), "#5C6340", j6.url],
  ["Doudoune sans manches rouge", "jacket", "XL", 15, null, "État correct, un accroc recousu dans le dos", top(50, 62, 70, 0), "#C8362B", null],

  ["Levi's 501 bleu délavé", "jeans", "M", 30, "Levi's", "Très bon état", bottom(40, 51, 78, 104), "#8FB4D9", p1.url],
  ["Jean noir droit", "jeans", "L", 14, null, "Bon état, noir un peu passé", bottom(43, 54, 80, 106), "#3A3C40", p2.url],
  ["Pantalon cargo kaki", "jeans", "L", 16, null, "Bon état, toutes les poches ferment", bottom(44, 55, 79, 105), "#6F7A4B", p3.url],
  ["Wrangler bleu brut", "jeans", "XL", 25, "Wrangler", "Comme neuf, à peine porté", bottom(46, 57, 82, 108), "#27324D", p4.url],
  ["Pantalon velours bordeaux", "jeans", "S", 12, null, "Très bon état", bottom(37, 48, 76, 101), "#6E1F2B", p5.url],
  ["Jean mom taille haute", "jeans", "S", 15, null, "Bon état, ourlet légèrement usé", bottom(35, 49, 72, 99), "#A9C6E2", p6.url],
  ["Chino beige", "jeans", "M", 9, null, "État correct, petite tache près de la poche", bottom(41, 52, 77, 103), "#C9B38A", null],

  ["T-shirt gris chiné vintage", "tee", "M", 12, "Nike", "Bon état, coton bien lavé", top(47, 52, 70, 21), "#9FA1A3", t1.url],
  ["Chemise flanelle à carreaux", "tee", "L", 10, null, "Très bon état, bien chaude", top(48, 57, 76, 64), "#C22A2A", t2.url],
  ["Chemise hawaïenne", "tee", "XL", 14, null, "Très bon état, couleurs vives", top(51, 61, 77, 26), "#1D8A84", t3.url],
  ["Marinière manches longues", "tee", "S", 7, null, "Bon état", top(41, 47, 62, 58), "#2B3A67", t4.url],
  ["Polo piqué vert bouteille", "tee", "M", 24, "Lacoste", "Très bon état, col bien tenu", top(45, 52, 69, 22), "#1F5A3A", t5.url],
  ["Chemise en jean à pressions", "tee", "M", 13, null, "Bon état, toutes les pressions tiennent", top(46, 54, 74, 63), "#6C97C7", t6.url],
  ["Maillot de foot rétro", "tee", "L", 20, null, "Bon état, années 90", top(50, 57, 73, 24), "#D92B2B", t7.url],
  ["T-shirt blanc basique", "tee", "L", 5, null, "État correct, col un peu détendu", top(49, 55, 72, 22), "#ECE9E1", null],

  ["Robe fleurie années 70", "dress", "M", 18, null, "Très bon état, tous les boutons d'origine", dress(46, 38, 112), "#B8672A", d1.url],
  ["Robe en jean boutonnée", "dress", "S", 16, null, "Bon état", dress(43, 37, 98), "#5D88BD", d2.url],
  ["Robe noire à pois", "dress", "M", 12, null, "Bon état, fermeture éclair neuve", dress(45, 36, 101), "#25262B", null],
  ["Robe longue bohème", "dress", "L", 22, null, "Très bon état, broderie intacte", dress(49, 43, 132), "#B4532E", null],
  ["Robe chemise rayée", "dress", "XL", 10, null, "Bon état, ceinture incluse", dress(54, 48, 104), "#7FA3D1", null],
  ["Robe pull maille verte", "dress", "S", 8, null, "État correct, maille légèrement bouloché", dress(42, 38, 92), "#3F7A56", null],
];

export const DEMO_ITEMS: Item[] = ROWS.map((r, i) => ({
  id: `10000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
  name: r[0],
  category: r[1],
  size: r[2],
  price: r[3],
  brand: r[4],
  condition: r[5],
  measurements: r[6],
  color: r[7],
  photos: r[8] ? [r[8]] : [],
  status: "available",
  hold_expires_at: null,
  position: i,
}));
