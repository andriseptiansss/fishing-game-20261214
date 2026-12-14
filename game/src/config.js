// Tidebell Pier data: species, baits, zones and day quotas.
// Weights are relative; a species only bites in its zones, with its
// favourite baits multiplying the weight, from its unlock day on.

export const DAY_SECONDS = 150;

export const ZONES = [
  { id: "shallows", name: "Shallows", maxDist: 0.42 },
  { id: "reedbed", name: "Reedbed", maxDist: 0.72 },
  { id: "deep", name: "The Deep", maxDist: 1.01 },
];

export const BAITS = [
  { id: "worm", name: "Worm", key: "1", price: 6, biteSpeed: 1.0, blurb: "steady, honest" },
  { id: "shrimp", name: "Shrimp", key: "2", price: 14, biteSpeed: 1.35, blurb: "quick bites" },
  { id: "lure", name: "Glow Lure", key: "3", price: 26, biteSpeed: 0.8, blurb: "rare hunters" },
];

export const SPECIES = [
  { id: "minnow", name: "Dusk Minnow", emoji: "🐟", zones: ["shallows"], baits: { worm: 3 }, weight: 30, kg: [0.1, 0.4], points: 20, fight: 0.35, color: "#9fd8e8", unlock: 1 },
  { id: "perch", name: "Lantern Perch", emoji: "🐠", zones: ["shallows", "reedbed"], baits: { worm: 2, shrimp: 2 }, weight: 24, kg: [0.4, 1.2], points: 45, fight: 0.5, color: "#f2c14e", unlock: 1 },
  { id: "catfish", name: "Mud Catfish", emoji: "🐡", zones: ["reedbed"], baits: { worm: 3 }, weight: 16, kg: [1.0, 3.5], points: 80, fight: 0.75, color: "#8a7f6a", unlock: 1 },
  { id: "trout", name: "Moon Trout", emoji: "🐟", zones: ["reedbed", "deep"], baits: { shrimp: 3, lure: 2 }, weight: 14, kg: [0.8, 2.6], points: 110, fight: 0.85, color: "#c9b8e8", unlock: 1 },
  { id: "eel", name: "Bell Eel", emoji: "🪱", zones: ["deep"], baits: { shrimp: 2, worm: 1 }, weight: 9, kg: [1.5, 4.5], points: 160, fight: 1.05, color: "#7fd8a4", unlock: 2 },
  { id: "koi", name: "Ember Koi", emoji: "🎏", zones: ["shallows", "reedbed"], baits: { lure: 4 }, weight: 5, kg: [1.2, 3.0], points: 240, fight: 0.95, color: "#ff8a5c", unlock: 2 },
  { id: "sturgeon", name: "Old Sturgeon", emoji: "🦈", zones: ["deep"], baits: { lure: 3, shrimp: 1 }, weight: 4, kg: [6, 14], points: 420, fight: 1.35, color: "#b8c4cc", unlock: 3 },
  { id: "leviathan", name: "Tidebell Leviathan", emoji: "🐋", zones: ["deep"], baits: { lure: 6 }, weight: 1.6, kg: [18, 40], points: 1000, fight: 1.7, color: "#5cc8e8", unlock: 4 },
];

export function quotaForDay(day) {
  return 340 + (day - 1) * 300;
}

export function zoneForDistance(dist) {
  return ZONES.find((z) => dist <= z.maxDist) || ZONES[ZONES.length - 1];
}

export function rodName(level) {
  return ["Bamboo Rod", "Split-Cane Rod", "Carbon Rod", "Tidebell Rod"][Math.min(level - 1, 3)];
}

export function rodPrice(level) {
  return [0, 120, 300, 650][Math.min(level, 3)];
}
