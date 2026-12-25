export type DishId = "salmon" | "tuna" | "dragon" | "tempura" | "midnight" | "tokyo";

export type Dish = {
  id: DishId;
  name: [string, string];
  numeral: string;
  /** deep, main, light: the dish palette from the brief */
  c: [string, string, string];
  line: string;
  ingredients: string[];
  /** Sprite numbers for the 12 floating slots, biggest shapes first (see SLOTS). */
  sprites: number[];
};

export const DISHES: Dish[] = [
  { id: "salmon", name: ["Salmon", "Sensation"], numeral: "一", c: ["#C84C32", "#FF9671", "#FFE2CE"],
    line: "Five cuts of marbled salmon, draped over warm rice and finished with sesame.",
    ingredients: ["Salmon", "Rice", "Sesame", "Scallion"], sprites: [2, 1, 4, 7, 3, 8, 6, 9, 7, 8, 4, 1] },
  { id: "tuna", name: ["Crimson", "Tuna"], numeral: "二", c: ["#480C19", "#A5223D", "#F0A4AE"],
    line: "Lean tuna two ways, with fresh wasabi and a rose of pickled ginger.",
    ingredients: ["Tuna", "Wasabi", "Ginger", "Soy"], sprites: [3, 1, 5, 4, 2, 6, 8, 7, 7, 2, 9, 5] },
  { id: "dragon", name: ["Emerald", "Dragon"], numeral: "三", c: ["#183D27", "#72994D", "#D9E9B8"],
    line: "Avocado laid like scales over cucumber, nori and seasoned rice.",
    ingredients: ["Avocado", "Cucumber", "Nori", "Rice", "Sesame"], sprites: [1, 3, 4, 2, 8, 7, 9, 5, 4, 6, 2, 1] },
  { id: "tempura", name: ["Golden", "Tempura"], numeral: "四", c: ["#99501D", "#E9A43C", "#FFE5AD"],
    line: "Shrimp fried in a coat of panko, striped with spicy mayonnaise.",
    ingredients: ["Shrimp", "Panko", "Scallion", "Mayonnaise"], sprites: [2, 1, 5, 3, 4, 9, 6, 8, 5, 4, 1, 7] },
  { id: "midnight", name: ["Midnight", "Maki"], numeral: "五", c: ["#121212", "#38343C", "#A69AAF"],
    line: "Black rice and nori around a bright heart of salmon and avocado.",
    ingredients: ["Black rice", "Nori", "Salmon", "Avocado", "Black sesame"], sprites: [3, 4, 9, 5, 1, 8, 6, 7, 4, 2, 3, 1] },
  { id: "tokyo", name: ["Tokyo", "Signature"], numeral: "六", c: ["#721D22", "#C5A46D", "#F5E9D5"],
    line: "The chef’s own plate: three fish, sweet shrimp, ginger and edible flowers.",
    ingredients: ["Sashimi", "Shrimp", "Ginger", "Edible flowers"], sprites: [8, 5, 4, 7, 2, 9, 3, 1, 9, 8, 6, 7] },
];

/** x, y in % of the stage; w in vmin; layer 0 = behind the name, 1 = middle, 2 = nearest the lens. */
export type Slot = { x: number; y: number; w: number; layer: 0 | 1 | 2; r: number; speed: number };
const SLOTS: Slot[] = [
  { x: 1, y: 22, w: 27, layer: 2, r: -24, speed: 0.5 },
  { x: 99, y: 60, w: 25, layer: 2, r: 30, speed: 0.6 },
  { x: 13, y: 43, w: 11, layer: 1, r: 12, speed: 0.9 },
  { x: 88, y: 24, w: 12, layer: 1, r: -18, speed: 0.8 },
  { x: 30, y: 60, w: 9, layer: 1, r: 40, speed: 1.1 },
  { x: 71, y: 62, w: 8, layer: 1, r: -30, speed: 1.2 },
  { x: 24, y: 19, w: 8, layer: 0, r: 8, speed: 1.3 },
  { x: 66, y: 20, w: 7, layer: 0, r: 60, speed: 1.4 },
  { x: 41, y: 15, w: 5, layer: 0, r: -40, speed: 1.6 },
  { x: 79, y: 44, w: 6, layer: 0, r: 22, speed: 1.5 },
  { x: 33, y: 93, w: 8, layer: 1, r: -12, speed: 1.0 },
  { x: 69, y: 95, w: 9, layer: 1, r: 26, speed: 0.95 },
];

/** Every dish gets the same depth structure but its own arrangement. */
export function slotsFor(k: number): Slot[] {
  const j = (n: number) => { const v = Math.sin((k + 1) * 37.7 + n * 12.9) * 43758.5; return v - Math.floor(v) - 0.5; };
  const r2 = (v: number) => Math.round(v * 100) / 100; // identical text on server and client
  return SLOTS.map((s, n) => ({
    ...s,
    x: r2((k % 2 ? 100 - s.x : s.x) + (s.layer === 2 ? 0 : j(n) * 7)),
    y: r2(s.y + j(n + 20) * 7),
    w: r2(s.w * (1 + j(n + 40) * 0.3)),
    r: s.r + j(n + 60) * 60,
  }));
}
export const wrap = (n: number) => ((n % DISHES.length) + DISHES.length) % DISHES.length;
