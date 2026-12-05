import type { Ingredient, Recipe } from "@elunch/shared";
import * as THREE from "three";

export type DishLayerMacro = "C" | "F" | "P";

export type DishLayerKind = "base" | "protein" | "greens" | "sauce" | "garnish";

export interface DishLayerSpec {
  id: string;
  label: string;
  kind: DishLayerKind;
  macro: DishLayerMacro;
  ingredients: string[];
  baseY: number;
  explodedY: number;
  accentColor: string;
}

interface LayerBucketMeta {
  kind: DishLayerKind;
  label: string;
  macro: DishLayerMacro;
  accentColor: string;
}

const LAYER_ORDER: readonly LayerBucketMeta[] = [
  { kind: "base", label: "Base", macro: "C", accentColor: "#38bdf8" },
  { kind: "protein", label: "Protein", macro: "P", accentColor: "#34d399" },
  { kind: "greens", label: "Greens & Veg", macro: "C", accentColor: "#4ade80" },
  { kind: "sauce", label: "Sauce & Oil", macro: "F", accentColor: "#fbbf24" },
  { kind: "garnish", label: "Garnish & Finish", macro: "F", accentColor: "#a3e635" },
];

const BASE_Y_SLOTS = [0.18, 0.34, 0.48, 0.60, 0.72] as const;
const EXPLODED_Y_SLOTS = [0.25, 0.95, 1.65, 2.35, 3.05] as const;

const BASE_KEYWORDS = [
  "rice",
  "noodle",
  "pasta",
  "spaghetti",
  "linguine",
  "penne",
  "ramen",
  "udon",
  "soba",
  "oat",
  "bread",
  "toast",
  "tortilla",
  "wrap",
  "potato",
  "quinoa",
  "couscous",
  "farro",
  "barley",
  "grain",
];

const PROTEIN_KEYWORDS = [
  "chicken",
  "salmon",
  "shrimp",
  "prawn",
  "tofu",
  "tempeh",
  "egg",
  "chickpea",
  "feta",
  "beef",
  "pork",
  "steak",
  "turkey",
  "tuna",
  "cod",
  "trout",
  "fish",
  "scallop",
  "edamame",
  "lentil",
  "bean",
  "cheese",
  "paneer",
  "halloumi",
];

const GARNISH_KEYWORDS = [
  "scallion",
  "spring onion",
  "chive",
  "lemon",
  "lime",
  "chili flake",
  "chilli flake",
  "red pepper flake",
  "chili",
  "herb",
  "cilantro",
  "coriander",
  "parsley",
  "basil",
  "mint",
  "dill",
  "sesame seed",
  "furikake",
  "seaweed",
  "nori",
  "crispy shallot",
];

const SAUCE_KEYWORDS = [
  "soy sauce",
  "tamari",
  "sesame oil",
  "olive oil",
  "avocado oil",
  "oil",
  "butter",
  "peanut butter",
  "tahini",
  "honey",
  "maple",
  "ginger",
  "garlic",
  "vinegar",
  "miso",
  "sriracha",
  "sauce",
  "glaze",
  "dressing",
  "mayo",
  "broth",
  "stock",
  "coconut milk",
  "cream",
  "curry paste",
  "gochujang",
  "oyster",
  "hoisin",
  "teriyaki",
];

const GREENS_KEYWORDS = [
  "spinach",
  "tomato",
  "broccoli",
  "carrot",
  "bell pepper",
  "pepper",
  "mushroom",
  "onion",
  "bok choy",
  "kale",
  "arugula",
  "lettuce",
  "cabbage",
  "zucchini",
  "cucumber",
  "asparagus",
  "pea",
  "green bean",
  "corn",
  "avocado",
  "eggplant",
  "cauliflower",
  "celery",
  "radish",
  "sprout",
];

function hasKeyword(text: string, keywords: readonly string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function classifyIngredient(ing: Ingredient): DishLayerKind {
  const name = ing.name.trim().toLowerCase();

  // Specific multi-word or high-priority matches first
  if (hasKeyword(name, BASE_KEYWORDS)) {
    return "base";
  }
  // Peanut butter / almond butter belong in sauce, not protein/dairy
  if (name.includes("peanut butter") || name.includes("almond butter") || name.includes("sesame oil")) {
    return "sauce";
  }
  if (hasKeyword(name, GARNISH_KEYWORDS)) {
    return "garnish";
  }
  if (hasKeyword(name, SAUCE_KEYWORDS)) {
    return "sauce";
  }
  if (hasKeyword(name, PROTEIN_KEYWORDS)) {
    return "protein";
  }
  if (hasKeyword(name, GREENS_KEYWORDS)) {
    return "greens";
  }

  // Category fallbacks for unexpected AI-generated ingredients
  switch (ing.category) {
    case "Protein":
      return "protein";
    case "Produce":
      return "greens";
    case "Dairy":
      return "protein";
    case "Pantry":
    default:
      return "sauce";
  }
}

/**
 * Dynamically decomposes any Recipe (curated or AI-generated) into 3 to 5 ordered
 * culinary layers from bottom to top with stacked (`baseY`) and exploded (`explodedY`) heights.
 */
export function buildRecipeLayers(recipe: Recipe): DishLayerSpec[] {
  const buckets: Record<DishLayerKind, string[]> = {
    base: [],
    protein: [],
    greens: [],
    sauce: [],
    garnish: [],
  };

  for (const ing of recipe.ingredients) {
    const kind = classifyIngredient(ing);
    const label = ing.name.trim();
    if (label && !buckets[kind].includes(label)) {
      buckets[kind].push(label);
    }
  }

  const populated = LAYER_ORDER.filter((meta) => buckets[meta.kind].length > 0).map(
    (meta) => ({
      meta,
      ingredients: buckets[meta.kind],
    }),
  );

  // Guarantee at least 3 layers for very minimal AI recipes (Foundation / Main / Finish)
  if (populated.length < 3) {
    const fallbackKinds: Array<{ kind: DishLayerKind; label: string; placeholder: string }> = [
      { kind: "base", label: "Foundation", placeholder: "warm base" },
      { kind: "protein", label: "Main", placeholder: "main protein" },
      { kind: "garnish", label: "Finish", placeholder: "seasoning & finish" },
    ];

    for (const fb of fallbackKinds) {
      if (populated.length >= 3) break;
      const alreadyPresent = populated.some((entry) => entry.meta.kind === fb.kind);
      if (!alreadyPresent) {
        const meta = LAYER_ORDER.find((m) => m.kind === fb.kind)!;
        populated.push({
          meta: { ...meta, label: fb.label },
          ingredients: [fb.placeholder],
        });
      }
    }

    // Re-sort according to canonical bottom-to-top order
    const orderIndex = (kind: DishLayerKind) =>
      LAYER_ORDER.findIndex((m) => m.kind === kind);
    populated.sort((a, b) => orderIndex(a.meta.kind) - orderIndex(b.meta.kind));
  }

  return populated.map((entry, idx) => ({
    id: `${recipe.id}-${entry.meta.kind}`,
    label: entry.meta.label,
    kind: entry.meta.kind,
    macro: entry.meta.macro,
    ingredients: entry.ingredients,
    baseY: BASE_Y_SLOTS[Math.min(idx, BASE_Y_SLOTS.length - 1)]!,
    explodedY: EXPLODED_Y_SLOTS[Math.min(idx, EXPLODED_Y_SLOTS.length - 1)]!,
    accentColor: entry.meta.accentColor,
  }));
}

function layerMat(
  color: THREE.ColorRepresentation,
  overrides: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.05,
    ...overrides,
  });
}

function addPart(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos?: [number, number, number],
  rot?: [number, number, number],
  scale?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildBaseLayerMesh(joined: string): THREE.Group {
  const g = new THREE.Group();
  const isNoodles =
    joined.includes("noodle") ||
    joined.includes("spaghetti") ||
    joined.includes("pasta") ||
    joined.includes("ramen") ||
    joined.includes("udon");

  if (isNoodles) {
    const isRiceNoodle = joined.includes("rice noodle");
    const mainMat = layerMat(isRiceNoodle ? "#f7f3e8" : "#f4c95d", { roughness: 0.45 });
    const accentMat = layerMat(isRiceNoodle ? "#ece5d3" : "#e5b546", { roughness: 0.48 });

    // Coiled noodle nest made of overlapping intertwined torus rings
    const rings: Array<[number, number, number, number, number, number]> = [
      [0.44, 0.068, 0.07, 0.08, 0.12, 0],
      [0.34, 0.062, 0.11, -0.1, 0.08, 0.5],
      [0.22, 0.058, 0.135, 0.14, -0.06, 1.1],
      [0.48, 0.052, 0.055, -0.08, -0.1, 2.0],
    ];
    for (let i = 0; i < rings.length; i += 1) {
      const [r, tube, y, rx, rz, ry] = rings[i]!;
      addPart(
        g,
        new THREE.TorusGeometry(r, tube, 10, 24),
        i % 2 === 0 ? mainMat : accentMat,
        [0, y, 0],
        [Math.PI / 2 + rx, ry, rz],
      );
    }
    return g;
  }

  // Mounded ivory rice bed
  const moundMat = layerMat("#f7f2e7", { roughness: 0.65 });
  const grainMat = layerMat("#fffdf7", { roughness: 0.52 });

  addPart(g, new THREE.SphereGeometry(0.64, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), moundMat, [0, 0.0, 0], undefined, [1, 0.34, 1]);

  // Tactile rice grains dotting the top surface
  const grainGeo = new THREE.SphereGeometry(0.036, 6, 5);
  for (let i = 0; i < 24; i += 1) {
    const ring = i < 8 ? 0.18 : i < 16 ? 0.36 : 0.5;
    const angle = (i * 2.39996) % (Math.PI * 2);
    const x = Math.cos(angle) * ring;
    const z = Math.sin(angle) * ring;
    const y = Math.max(0.06, 0.21 - ring * ring * 0.42);
    addPart(
      g,
      grainGeo.clone(),
      grainMat,
      [x, y, z],
      [0.2, angle, 0.15],
      [1.7, 0.72, 0.85],
    );
  }
  grainGeo.dispose();

  return g;
}

function buildProteinLayerMesh(joined: string): THREE.Group {
  const g = new THREE.Group();

  if (joined.includes("salmon") || joined.includes("fish") || joined.includes("trout") || joined.includes("cod")) {
    const filletMat = layerMat("#fb7185", { roughness: 0.42 });
    const searMat = layerMat("#c2410c", { roughness: 0.55 });
    const stripeMat = layerMat("#ffe4e6", { roughness: 0.48 });

    // Seared coral fillet slab
    addPart(g, new THREE.BoxGeometry(0.76, 0.035, 0.42), searMat, [0, 0.02, 0], [0, 0.12, 0]);
    addPart(g, new THREE.BoxGeometry(0.74, 0.15, 0.40), filletMat, [0, 0.11, 0], [0, 0.12, 0]);
    for (let i = -2; i <= 2; i += 1) {
      addPart(g, new THREE.BoxGeometry(0.024, 0.156, 0.406), stripeMat, [i * 0.135, 0.112, 0], [0, 0.38, 0]);
    }
    return g;
  }

  if (joined.includes("shrimp") || joined.includes("prawn")) {
    const shrimpMat = layerMat("#fb8a72", { roughness: 0.36 });
    const tailMat = layerMat("#ea580c", { roughness: 0.42 });
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2 + 0.2;
      const piece = new THREE.Group();
      piece.position.set(Math.cos(angle) * 0.30, 0.09, Math.sin(angle) * 0.30);
      piece.rotation.set(Math.PI / 2 - 0.18, angle + 0.6, 0.1);
      addPart(piece, new THREE.TorusGeometry(0.115, 0.048, 8, 14, Math.PI * 1.25), shrimpMat);
      addPart(piece, new THREE.ConeGeometry(0.044, 0.08, 6), tailMat, [-0.105, -0.06, 0], [0, 0, 2.3]);
      g.add(piece);
    }
    return g;
  }

  if (joined.includes("tofu") || joined.includes("tempeh")) {
    const tofuMat = layerMat("#f6ead2", { roughness: 0.5 });
    const crustMat = layerMat("#d4944c", { roughness: 0.58 });
    const coords: Array<[number, number, number, number]> = [
      [-0.24, 0.09, -0.14, 0.2],
      [0.02, 0.09, -0.22, -0.35],
      [0.26, 0.09, -0.06, 0.4],
      [-0.18, 0.09, 0.18, -0.25],
      [0.14, 0.09, 0.2, 0.15],
      [-0.02, 0.17, 0.02, 0.5],
    ];
    for (const [x, y, z, ry] of coords) {
      addPart(g, new THREE.BoxGeometry(0.18, 0.14, 0.18), tofuMat, [x, y, z], [0, ry, 0]);
      addPart(g, new THREE.BoxGeometry(0.184, 0.032, 0.184), crustMat, [x, y + 0.06, z], [0, ry, 0]);
    }
    return g;
  }

  if (joined.includes("chickpea") || joined.includes("bean") || joined.includes("lentil")) {
    const peaMat = layerMat("#e0a96d", { roughness: 0.52 });
    const roastedMat = layerMat("#c88647", { roughness: 0.56 });
    const geo = new THREE.SphereGeometry(0.082, 10, 8);
    for (let i = 0; i < 14; i += 1) {
      const r = i < 5 ? 0.15 : 0.36;
      const angle = (i * 2.39996) % (Math.PI * 2);
      const y = i < 5 ? 0.13 : 0.08;
      addPart(
        g,
        geo.clone(),
        i % 3 === 0 ? roastedMat : peaMat,
        [Math.cos(angle) * r, y, Math.sin(angle) * r],
        [0, angle, 0],
        [1.1, 0.92, 1.0],
      );
    }
    geo.dispose();
    return g;
  }

  if (joined.includes("egg")) {
    const eggMat = layerMat("#facc15", { roughness: 0.42 });
    const fetaMat = layerMat("#faf7ee", { roughness: 0.58 });
    // Folded golden omelette half-moon
    addPart(
      g,
      new THREE.CylinderGeometry(0.56, 0.54, 0.13, 18, 1, false, 0, Math.PI),
      eggMat,
      [0, 0.085, 0.12],
      [0.06, 0, 0],
    );
    if (joined.includes("feta") || joined.includes("cheese")) {
      const crumbs: Array<[number, number, number]> = [
        [-0.22, 0.17, -0.05],
        [0.04, 0.18, -0.14],
        [0.24, 0.17, -0.02],
        [-0.06, 0.18, 0.04],
      ];
      for (const pos of crumbs) {
        addPart(g, new THREE.BoxGeometry(0.085, 0.065, 0.085), fetaMat, pos, [0.1, 0.4, -0.1]);
      }
    }
    return g;
  }

  // Default: seared sliced chicken / protein strips with golden grill marks
  const meatMat = layerMat("#e5b586", { roughness: 0.48 });
  const grillMat = layerMat("#9a5827", { roughness: 0.62 });
  for (let i = -2; i <= 2; i += 1) {
    const z = i * 0.135;
    const width = 0.62 - Math.abs(i) * 0.07;
    addPart(g, new THREE.CapsuleGeometry(0.062, Math.max(0.24, width - 0.12), 6, 10), meatMat, [0, 0.085, z], [0, 0.14, Math.PI / 2]);
    addPart(g, new THREE.BoxGeometry(0.04, 0.02, 0.095), grillMat, [-0.09, 0.145, z], [0, 0.35, 0]);
    addPart(g, new THREE.BoxGeometry(0.04, 0.02, 0.095), grillMat, [0.09, 0.145, z], [0, 0.35, 0]);
  }
  return g;
}

function buildGreensLayerMesh(joined: string): THREE.Group {
  const g = new THREE.Group();
  const leafDark = layerMat("#2e7d32", { roughness: 0.5 });
  const leafMid = layerMat("#43a047", { roughness: 0.5 });
  const leafLight = layerMat("#66bb6a", { roughness: 0.48 });

  // Radial spinach / leafy green fronds
  const leafGeo = new THREE.SphereGeometry(0.16, 10, 8);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const r = 0.28 + (i % 2) * 0.08;
    const mat = i % 3 === 0 ? leafDark : i % 3 === 1 ? leafMid : leafLight;
    addPart(
      g,
      leafGeo.clone(),
      mat,
      [Math.cos(angle) * r, 0.06 + (i % 2) * 0.03, Math.sin(angle) * r],
      [0.25, -angle, 0.15],
      [1.25, 0.22, 0.85],
    );
  }
  leafGeo.dispose();

  // Glossy cherry tomatoes (always featured if tomatoes mentioned, or a few bright red accents)
  const hasTomato = joined.includes("tomato");
  const tomatoMat = layerMat("#e53935", { roughness: 0.26, metalness: 0.06 });
  const tomatoCoords: Array<[number, number, number]> = hasTomato
    ? [
        [-0.24, 0.11, 0.16],
        [0.22, 0.11, -0.18],
        [0.06, 0.12, 0.24],
        [-0.18, 0.11, -0.22],
        [0.26, 0.1, 0.10],
      ]
    : [
        [-0.16, 0.10, 0.14],
        [0.18, 0.10, -0.12],
      ];

  for (const pos of tomatoCoords) {
    addPart(g, new THREE.SphereGeometry(0.082, 12, 10), tomatoMat, pos, undefined, [1.05, 0.9, 1.05]);
  }

  return g;
}

function buildSauceLayerMesh(joined: string): THREE.Group {
  const g = new THREE.Group();

  const isSoy = joined.includes("soy") || joined.includes("teriyaki") || joined.includes("tamari");
  const isPeanut = joined.includes("peanut") || joined.includes("tahini");

  const glazeColor = isPeanut ? "#c87d32" : isSoy ? "#5c2d16" : "#f59e0b";
  const glazeMat = layerMat(glazeColor, {
    roughness: 0.16,
    metalness: 0.08,
    transparent: true,
    opacity: 0.82,
  });

  // Spiral glaze swirl built from a smooth CatmullRomCurve3
  const curvePoints: THREE.Vector3[] = [];
  const turns = 2.25;
  const steps = 36;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const radius = 0.08 + t * 0.44;
    const y = 0.055 + Math.sin(t * Math.PI * 3) * 0.015;
    curvePoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  addPart(g, new THREE.TubeGeometry(curve, 48, 0.028, 8, false), glazeMat);

  // Glossy suspended sauce droplets
  const dropletPositions: Array<[number, number, number, number]> = [
    [-0.36, 0.09, 0.22, 0.042],
    [0.34, 0.1, -0.24, 0.038],
    [0.18, 0.11, 0.34, 0.036],
    [-0.26, 0.08, -0.30, 0.034],
    [0.02, 0.12, -0.06, 0.045],
  ];
  for (const [x, y, z, r] of dropletPositions) {
    addPart(g, new THREE.SphereGeometry(r, 10, 8), glazeMat, [x, y, z], undefined, [1.1, 0.72, 1.1]);
  }

  return g;
}

function buildGarnishLayerMesh(joined: string): THREE.Group {
  const g = new THREE.Group();
  const scallionMat = layerMat("#4ade80", { roughness: 0.42 });
  const chiliMat = layerMat("#dc2626", { roughness: 0.5 });
  const sesameMat = layerMat("#fef3c7", { roughness: 0.55 });

  // Floating sliced green scallion rings (hollow cylinders)
  const ringGeo = new THREE.TorusGeometry(0.052, 0.014, 6, 12);
  const ringPositions: Array<[number, number, number, number, number]> = [
    [-0.26, 0.06, -0.14, 0.3, 0.2],
    [0.24, 0.08, -0.18, -0.25, 0.4],
    [0.02, 0.09, 0.24, 0.18, -0.3],
    [-0.20, 0.07, 0.22, -0.2, -0.15],
    [0.28, 0.06, 0.14, 0.35, 0.1],
    [-0.04, 0.10, -0.04, -0.12, 0.25],
  ];
  for (const [x, y, z, rx, rz] of ringPositions) {
    addPart(g, ringGeo.clone(), scallionMat, [x, y, z], [Math.PI / 2 + rx, 0, rz]);
  }
  ringGeo.dispose();

  // Bright citrus wedge if lemon/lime is present
  if (joined.includes("lemon") || joined.includes("lime")) {
    const isLime = joined.includes("lime") && !joined.includes("lemon");
    const rindMat = layerMat(isLime ? "#65a30d" : "#facc15", { roughness: 0.4 });
    const pulpMat = layerMat(isLime ? "#d9f99d" : "#fef08a", { roughness: 0.32 });

    const wedge = new THREE.Group();
    wedge.position.set(0.18, 0.09, 0.06);
    wedge.rotation.set(0.35, 0.5, -0.25);
    addPart(wedge, new THREE.CylinderGeometry(0.18, 0.18, 0.065, 14, 1, false, 0, Math.PI), rindMat);
    addPart(wedge, new THREE.CylinderGeometry(0.155, 0.155, 0.07, 14, 1, false, 0.06, Math.PI - 0.12), pulpMat);
    g.add(wedge);
  }

  // Chili flecks & sesame seeds scattered in a light crown
  const fleckPositions: Array<[number, number, number, boolean]> = [
    [-0.12, 0.08, 0.08, true],
    [0.12, 0.09, -0.08, true],
    [-0.32, 0.06, 0.04, true],
    [0.08, 0.07, 0.34, false],
    [-0.14, 0.09, -0.28, false],
    [0.32, 0.07, -0.04, false],
    [0.0, 0.11, 0.06, false],
  ];
  for (const [x, y, z, isChili] of fleckPositions) {
    addPart(
      g,
      isChili
        ? new THREE.BoxGeometry(0.032, 0.012, 0.024)
        : new THREE.SphereGeometry(0.018, 6, 5),
      isChili ? chiliMat : sesameMat,
      [x, y, z],
      [0.2, x * 4, 0.3],
      isChili ? [1, 1, 1] : [1.4, 0.6, 0.8],
    );
  }

  return g;
}

/**
 * Builds a stylized low-poly 3D mesh for a single culinary dish layer.
 * Centered at (0, 0, 0) horizontally with local bottom near y = 0.
 */
export function createDishLayerMesh(layer: DishLayerSpec): THREE.Group {
  const joined = layer.ingredients.join(" ").toLowerCase();

  let group: THREE.Group;
  switch (layer.kind) {
    case "base":
      group = buildBaseLayerMesh(joined);
      break;
    case "protein":
      group = buildProteinLayerMesh(joined);
      break;
    case "greens":
      group = buildGreensLayerMesh(joined);
      break;
    case "sauce":
      group = buildSauceLayerMesh(joined);
      break;
    case "garnish":
      group = buildGarnishLayerMesh(joined);
      break;
  }

  group.name = `dish-layer-${layer.kind}`;
  return group;
}

/**
 * Builds a sleek warm-matte stoneware ceramic bowl resting cleanly at y = 0.
 * Inner cavity floor sits around y = 0.12; rim radius is ~0.92 at y = 0.52.
 */
export function createCeramicBowlMesh(): THREE.Group {
  const g = new THREE.Group();
  g.name = "ceramic-bowl";

  // Lathe profile: center bottom -> foot ring -> curved outer wall -> rounded rim -> smooth inner wall -> center cavity floor
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.44, 0.02),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.52, 0.0),
    new THREE.Vector2(0.55, 0.06),
    new THREE.Vector2(0.70, 0.17),
    new THREE.Vector2(0.84, 0.34),
    new THREE.Vector2(0.92, 0.50),
    new THREE.Vector2(0.90, 0.535),
    new THREE.Vector2(0.85, 0.53),
    new THREE.Vector2(0.78, 0.36),
    new THREE.Vector2(0.64, 0.20),
    new THREE.Vector2(0.44, 0.13),
    new THREE.Vector2(0.0, 0.12),
  ];

  const bowlGeo = new THREE.LatheGeometry(profile, 36);
  bowlGeo.computeVertexNormals();

  const stonewareMat = layerMat("#e7dfd3", {
    roughness: 0.72,
    metalness: 0.04,
  });
  addPart(g, bowlGeo, stonewareMat);

  // Subtle unglazed terracotta accent band around the foot ring
  const footRingMat = layerMat("#b88a68", {
    roughness: 0.85,
    metalness: 0.02,
  });
  addPart(
    g,
    new THREE.TorusGeometry(0.515, 0.016, 8, 36),
    footRingMat,
    [0, 0.028, 0],
    [Math.PI / 2, 0, 0],
  );

  return g;
}
