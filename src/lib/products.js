// Grade-level config. Each grade has pastel theming + a set of designs.
export const GACHA_GRADES = [
  {
    grade: 1, name: "아크릴 액자", short: "ACRYLIC",
    weight: 3, rewardCount: 1,
    tint: "#F6C9E6", deep: "#C24E97", icon: "frame",
    designs: [{ id: "g1-a", label: "아크릴 액자", stock: 3, initialStock: 3 }],
  },
  {
    grade: 2, name: "슬로건", short: "SLOGAN",
    weight: 5, rewardCount: 1,
    tint: "#C9B6F2", deep: "#7A53C9", icon: "slogan",
    designs: [{ id: "g2-a", label: "슬로건", stock: 5, initialStock: 5 }],
  },
  {
    grade: 3, name: "컵", short: "CUP",
    weight: 7, rewardCount: 1,
    tint: "#A7CBF5", deep: "#3F73C4", icon: "cup",
    designs: [{ id: "g3-a", label: "유리컵", stock: 7, initialStock: 7 }],
  },
  {
    grade: 4, name: "키링", short: "KEYRING",
    weight: 10, rewardCount: 1,
    tint: "#B6E3D4", deep: "#3C9C84", icon: "keyring",
    designs: [{ id: "g4-a", label: "아크릴 키링", stock: 10, initialStock: 10 }],
  },
  {
    grade: 5, name: "띠부씰", short: "STICKER",
    weight: 20, rewardCount: 2, randomGift: true,
    tint: "#FBE0A6", deep: "#C99A2E", icon: "sticker",
    designs: Array.from({ length: 5 }, (_, i) => ({
      id: "g5-" + (i + 1),
      label: "띠부씰 " + String.fromCharCode(65 + i),
      stock: 20, initialStock: 20,
    })),
  },
  {
    grade: 6, name: "트레카", short: "PHOTOCARD",
    weight: 100, rewardCount: 2, randomGift: true,
    tint: "#D7CDF0", deep: "#6B5BA8", icon: "card",
    designs: Array.from({ length: 15 }, (_, i) => ({
      id: "g6-" + (i + 1),
      label: "트레카 No." + (i + 1),
      stock: 100, initialStock: 100,
    })),
  },
];

export function freshGrades() {
  return GACHA_GRADES.map((g) => ({
    ...g,
    designs: g.designs.map((d) => ({ ...d })),
  }));
}

export function pickGrade(grades) {
  const pool = grades.filter((g) => g.designs.some((d) => d.stock > 0));
  if (pool.length === 0) return null;
  const total = pool.reduce((s, g) => s + g.weight, 0);
  let r = Math.random() * total;
  for (const g of pool) {
    r -= g.weight;
    if (r <= 0) return g;
  }
  return pool[pool.length - 1];
}

export function drawOne(grades) {
  const g = pickGrade(grades);
  if (!g) return null;
  const available = g.designs.filter((d) => d.stock > 0);
  const take = Math.min(g.rewardCount, available.length);
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  const chosen = shuffled.slice(0, take);
  chosen.forEach((d) => { d.stock -= 1; });
  return {
    grade: g.grade,
    gradeName: g.name,
    tint: g.tint,
    deep: g.deep,
    icon: g.icon,
    randomGift: !!g.randomGift,
    designs: chosen.map((d) => ({ id: d.id, label: g.randomGift ? g.name : d.label })),
  };
}

export function drawMany(grades, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = drawOne(grades);
    if (r) out.push(r);
  }
  return out;
}

export function totalStock(grades) {
  return grades.reduce((s, g) => s + g.designs.reduce((a, d) => a + d.stock, 0), 0);
}

export const INITIAL_TOTAL = freshGrades().reduce(
  (s, g) => s + g.designs.reduce((a, d) => a + d.stock, 0), 0
);

export const CAP_PALETTES = {
  dreamy: [["#fff","#D8C6F4"],["#fff","#C5DDF9"],["#E9DEFA","#C3A9ED"],["#E2EEFC","#A6C8F3"],["#fff","#F6C9E6"],["#fff","#BEE6D8"]],
  purpleblue: [["#fff","#C3A9ED"],["#E9DEFA","#B79BEE"],["#fff","#A6C8F3"],["#C5DDF9","#8FB8F2"],["#fff","#D8C6F4"]],
  candy: [["#fff","#F6C9E6"],["#fff","#FBE7B2"],["#fff","#BEE6D8"],["#fff","#C5DDF9"],["#fff","#D8C6F4"],["#fff","#F9C0DD"]],
};
