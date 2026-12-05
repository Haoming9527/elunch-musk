import type { GroceryCategory } from "@elunch/shared";
import * as THREE from "three";

const MISSING_TINT = new THREE.Color("#94a3b8");

function clayMat(
  color: THREE.ColorRepresentation,
  overrides: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.05,
    ...overrides,
  });
  mat.userData.baseColor = mat.color.clone();
  return mat;
}

function addMesh(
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

/**
 * Shifts all direct children vertically so the group's bounding box sits flush on y = 0.
 */
function groundAtZero(group: THREE.Group): THREE.Group {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (!box.isEmpty() && Number.isFinite(box.min.y)) {
    const offset = -box.min.y;
    for (const child of group.children) {
      child.position.y += offset;
    }
    group.updateMatrixWorld(true);
  }
  return group;
}

function buildLeafyGreens(): THREE.Group {
  const g = new THREE.Group();
  const basketMat = clayMat("#c89b6c", { roughness: 0.72 });
  const rimMat = clayMat("#b08152", { roughness: 0.72 });
  const leafDark = clayMat("#2e7d32");
  const leafMid = clayMat("#43a047");
  const leafLight = clayMat("#66bb6a");

  // Mini woven basket
  addMesh(g, new THREE.CylinderGeometry(0.16, 0.125, 0.14, 12), basketMat, [0, 0.07, 0]);
  addMesh(g, new THREE.TorusGeometry(0.16, 0.016, 8, 16), rimMat, [0, 0.14, 0], [Math.PI / 2, 0, 0]);

  // Layered leaves fanning up out of the basket
  const leafConfigs: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    mat: THREE.MeshStandardMaterial;
  }> = [
    { pos: [0, 0.21, 0], rot: [0.15, 0, 0.05], scale: [1.1, 1.35, 0.35], mat: leafDark },
    { pos: [-0.075, 0.19, 0.04], rot: [0.3, 0.4, 0.45], scale: [0.95, 1.2, 0.32], mat: leafMid },
    { pos: [0.08, 0.19, 0.03], rot: [0.25, -0.5, -0.45], scale: [0.95, 1.2, 0.32], mat: leafMid },
    { pos: [-0.05, 0.2, -0.06], rot: [-0.35, -0.3, 0.35], scale: [0.9, 1.15, 0.3], mat: leafLight },
    { pos: [0.055, 0.21, -0.055], rot: [-0.3, 0.35, -0.35], scale: [0.9, 1.15, 0.3], mat: leafDark },
    { pos: [0, 0.18, 0.08], rot: [0.55, 0, 0], scale: [0.85, 1.0, 0.3], mat: leafLight },
  ];

  const leafGeo = new THREE.SphereGeometry(0.085, 8, 6);
  for (const cfg of leafConfigs) {
    addMesh(g, leafGeo.clone(), cfg.mat, cfg.pos, cfg.rot, cfg.scale);
  }
  leafGeo.dispose();

  return groundAtZero(g);
}

function buildScallions(): THREE.Group {
  const g = new THREE.Group();
  const bulbMat = clayMat("#f5f0e1");
  const stalkLight = clayMat("#66bb6a");
  const stalkDark = clayMat("#2e7d32");
  const tieMat = clayMat("#d97706");

  const offsets: Array<[number, number, number, number]> = [
    [-0.045, -0.02, 0.08, 0.04],
    [0.0, 0.03, -0.03, 0.07],
    [0.045, -0.015, -0.09, -0.05],
    [-0.015, -0.045, 0.05, -0.08],
    [0.025, 0.015, -0.04, 0.03],
  ];

  for (const [ox, oz, rx, rz] of offsets) {
    const stalk = new THREE.Group();
    stalk.position.set(ox, 0, oz);
    stalk.rotation.set(rx, 0, rz);

    // White bulb base
    addMesh(stalk, new THREE.SphereGeometry(0.028, 8, 6), bulbMat, [0, 0.028, 0], undefined, [1, 1.35, 1]);
    // Pale lower stem
    addMesh(stalk, new THREE.CylinderGeometry(0.017, 0.022, 0.1, 8), bulbMat, [0, 0.09, 0]);
    // Mid green stalk
    addMesh(stalk, new THREE.CylinderGeometry(0.014, 0.017, 0.13, 8), stalkLight, [0, 0.20, 0]);
    // Deep green upper tip
    addMesh(stalk, new THREE.ConeGeometry(0.014, 0.13, 8), stalkDark, [0, 0.33, 0]);

    g.add(stalk);
  }

  // Warm elastic tie band around bundle
  addMesh(g, new THREE.TorusGeometry(0.068, 0.012, 8, 16), tieMat, [0, 0.15, 0], [Math.PI / 2, 0, 0]);

  return groundAtZero(g);
}

function buildTomatoes(): THREE.Group {
  const g = new THREE.Group();
  const trayMat = clayMat("#d6b588", { roughness: 0.7 });
  const redMat = clayMat("#e53935", { roughness: 0.28, metalness: 0.06 });
  const deepRedMat = clayMat("#c62828", { roughness: 0.3, metalness: 0.06 });
  const stemMat = clayMat("#388e3c");

  // Shallow punnet base
  addMesh(g, new THREE.CylinderGeometry(0.175, 0.145, 0.075, 10), trayMat, [0, 0.038, 0]);

  const tomatoes: Array<[number, number, number, number, THREE.MeshStandardMaterial]> = [
    [-0.075, 0.105, 0.04, 0.062, redMat],
    [0.075, 0.105, 0.035, 0.06, deepRedMat],
    [0.0, 0.105, -0.075, 0.062, redMat],
    [-0.05, 0.175, -0.01, 0.058, deepRedMat],
    [0.055, 0.175, -0.015, 0.056, redMat],
    [0.0, 0.22, 0.03, 0.054, redMat],
  ];

  for (const [x, y, z, r, mat] of tomatoes) {
    addMesh(g, new THREE.SphereGeometry(r, 12, 10), mat, [x, y, z], undefined, [1.05, 0.92, 1.05]);
    // Tiny green calyx stem
    addMesh(g, new THREE.ConeGeometry(r * 0.38, r * 0.45, 5), stemMat, [x, y + r * 0.85, z], [Math.PI, 0, 0]);
  }

  return groundAtZero(g);
}

function buildGarlic(): THREE.Group {
  const g = new THREE.Group();
  const ivoryMat = clayMat("#f5efe0", { roughness: 0.48 });
  const paperyMat = clayMat("#e4d7c3", { roughness: 0.62 });
  const rootMat = clayMat("#b59f84", { roughness: 0.78 });

  // Root pad
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.095, 0.025, 10), rootMat, [0, 0.012, 0]);

  // Ring of 7 segmented cloves
  const cloveCount = 7;
  for (let i = 0; i < cloveCount; i += 1) {
    const angle = (i / cloveCount) * Math.PI * 2;
    const radius = 0.072;
    addMesh(
      g,
      new THREE.SphereGeometry(0.078, 10, 8),
      i % 2 === 0 ? ivoryMat : paperyMat,
      [Math.cos(angle) * radius, 0.105, Math.sin(angle) * radius],
      [Math.sin(angle) * 0.18, 0, -Math.cos(angle) * 0.18],
      [0.85, 1.25, 0.85],
    );
  }

  // Tapered papery neck stem
  addMesh(g, new THREE.ConeGeometry(0.055, 0.15, 8), paperyMat, [0, 0.24, 0]);

  return groundAtZero(g);
}

function buildGinger(): THREE.Group {
  const g = new THREE.Group();
  const skinMat = clayMat("#d4a86a", { roughness: 0.68 });
  const cutMat = clayMat("#f3df9b", { roughness: 0.5 });

  // Main rhizome body
  addMesh(g, new THREE.CapsuleGeometry(0.068, 0.14, 6, 10), skinMat, [0, 0.085, 0], [0.1, 0.2, Math.PI / 2 - 0.15]);
  // Secondary knobs branching organically
  addMesh(g, new THREE.CapsuleGeometry(0.052, 0.09, 6, 10), skinMat, [-0.085, 0.145, 0.035], [0.35, 0.4, 0.55]);
  addMesh(g, new THREE.CapsuleGeometry(0.048, 0.085, 6, 10), skinMat, [0.09, 0.14, -0.025], [-0.25, -0.3, -0.55]);
  addMesh(g, new THREE.CapsuleGeometry(0.042, 0.065, 6, 10), skinMat, [0.015, 0.165, 0.055], [0.65, 0.1, 0.15]);

  // Fresh pale-yellow cut tip accent
  addMesh(g, new THREE.CylinderGeometry(0.036, 0.036, 0.014, 10), cutMat, [0.135, 0.18, -0.042], [0.25, 0, -0.55]);

  return groundAtZero(g);
}

function buildCitrus(isLime: boolean): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = clayMat(isLime ? "#65a30d" : "#facc15", { roughness: 0.42 });
  const tipMat = clayMat(isLime ? "#4d7c0f" : "#eab308", { roughness: 0.5 });
  const leafMat = clayMat("#2e7d32");

  // Main ellipsoid citrus
  addMesh(g, new THREE.SphereGeometry(0.115, 14, 12), bodyMat, [0, 0.115, 0], [0, 0.25, 0.12], [1.32, 0.96, 0.96]);
  // Two characteristic citrus tips
  addMesh(g, new THREE.ConeGeometry(0.036, 0.05, 8), tipMat, [0.155, 0.132, -0.035], [0, 0.25, -Math.PI / 2 + 0.12]);
  addMesh(g, new THREE.ConeGeometry(0.036, 0.05, 8), tipMat, [-0.155, 0.098, 0.035], [0, 0.25, Math.PI / 2 + 0.12]);
  // Cute leaf perched on top
  addMesh(g, new THREE.SphereGeometry(0.055, 8, 6), leafMat, [0.06, 0.225, 0.02], [0.2, 0.3, -0.5], [1.2, 0.28, 0.65]);

  return groundAtZero(g);
}

function buildEggs(): THREE.Group {
  const g = new THREE.Group();
  const cartonMat = clayMat("#d6c2a5", { roughness: 0.78 });
  const cartonDark = clayMat("#bfa786", { roughness: 0.78 });
  const eggCream = clayMat("#f8efe2", { roughness: 0.38 });
  const eggBrown = clayMat("#e6c9a8", { roughness: 0.4 });

  // Molded pulp carton base
  addMesh(g, new THREE.BoxGeometry(0.34, 0.095, 0.23), cartonMat, [0, 0.048, 0]);
  // Raised center divider
  addMesh(g, new THREE.BoxGeometry(0.32, 0.04, 0.03), cartonDark, [0, 0.105, 0]);

  // 6 eggs peeking out (3 x 2)
  const xs = [-0.105, 0, 0.105];
  const zs = [-0.058, 0.058];
  let idx = 0;
  for (const x of xs) {
    for (const z of zs) {
      addMesh(
        g,
        new THREE.SphereGeometry(0.045, 10, 8),
        idx % 2 === 0 ? eggCream : eggBrown,
        [x, 0.128, z],
        undefined,
        [0.92, 1.25, 0.92],
      );
      idx += 1;
    }
  }

  return groundAtZero(g);
}

function buildChicken(): THREE.Group {
  const g = new THREE.Group();
  const trayMat = clayMat("#e2e8f0", { roughness: 0.45 });
  const meatMat = clayMat("#f0b5a1", { roughness: 0.42 });
  const meatLight = clayMat("#f7c8b8", { roughness: 0.44 });
  const rimHighlight = clayMat("#f8fafc", { roughness: 0.2, metalness: 0.08 });
  const labelMat = clayMat("#fef3c7", { roughness: 0.55 });

  // Butcher foam tray
  addMesh(g, new THREE.BoxGeometry(0.36, 0.048, 0.26), trayMat, [0, 0.024, 0]);
  // Crisp white wrap-rim highlights along edges (opaque-safe for stock toggle)
  addMesh(g, new THREE.BoxGeometry(0.37, 0.012, 0.016), rimHighlight, [0, 0.052, 0.125]);
  addMesh(g, new THREE.BoxGeometry(0.37, 0.012, 0.016), rimHighlight, [0, 0.052, -0.125]);

  // Two plump chicken breast fillets side by side
  addMesh(g, new THREE.SphereGeometry(0.088, 12, 10), meatMat, [-0.072, 0.082, 0.01], [0, 0.18, 0], [1.1, 0.55, 1.35]);
  addMesh(g, new THREE.SphereGeometry(0.082, 12, 10), meatLight, [0.078, 0.08, -0.01], [0, -0.15, 0], [1.05, 0.52, 1.3]);

  // Small corner price/butcher sticker
  addMesh(g, new THREE.BoxGeometry(0.085, 0.008, 0.055), labelMat, [0.115, 0.054, 0.082]);

  return groundAtZero(g);
}

function buildSalmon(): THREE.Group {
  const g = new THREE.Group();
  const trayMat = clayMat("#334155", { roughness: 0.5 });
  const coralMat = clayMat("#fb7185", { roughness: 0.42 });
  const stripeMat = clayMat("#ffe4e6", { roughness: 0.48 });
  const skinMat = clayMat("#64748b", { roughness: 0.6 });

  // Slate fish tray
  addMesh(g, new THREE.BoxGeometry(0.38, 0.036, 0.23), trayMat, [0, 0.018, 0]);
  // Skin underside
  addMesh(g, new THREE.BoxGeometry(0.31, 0.014, 0.15), skinMat, [0, 0.043, 0]);
  // Coral salmon fillet
  addMesh(g, new THREE.BoxGeometry(0.30, 0.072, 0.145), coralMat, [0, 0.086, 0]);

  // Pale cream marbling stripes across the fillet
  for (let i = -2; i <= 2; i += 1) {
    addMesh(
      g,
      new THREE.BoxGeometry(0.014, 0.075, 0.148),
      stripeMat,
      [i * 0.056, 0.087, 0],
      [0, 0.28, 0],
    );
  }

  return groundAtZero(g);
}

function buildShrimp(): THREE.Group {
  const g = new THREE.Group();
  const dishMat = clayMat("#f1ebe1", { roughness: 0.52 });
  const shrimpMat = clayMat("#fb8a72", { roughness: 0.38 });
  const tailMat = clayMat("#ea580c", { roughness: 0.42 });

  // Small ceramic dish
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.135, 0.065, 16), dishMat, [0, 0.033, 0]);

  // 4 curved coral shrimp arranged radially
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + 0.35;
    const shrimp = new THREE.Group();
    shrimp.position.set(Math.cos(angle) * 0.055, 0.088, Math.sin(angle) * 0.055);
    shrimp.rotation.set(Math.PI / 2 - 0.15, angle, 0.2);

    addMesh(shrimp, new THREE.TorusGeometry(0.052, 0.022, 8, 12, Math.PI * 1.25), shrimpMat);
    addMesh(shrimp, new THREE.ConeGeometry(0.02, 0.038, 6), tailMat, [-0.048, -0.028, 0], [0, 0, 2.3]);
    g.add(shrimp);
  }

  return groundAtZero(g);
}

function buildTofu(): THREE.Group {
  const g = new THREE.Group();
  const trayMat = clayMat("#cbd5e1", { roughness: 0.5 });
  const tofuMat = clayMat("#faf5e8", { roughness: 0.48 });
  const tofuWarm = clayMat("#f3ead6", { roughness: 0.5 });

  // Neat tray
  addMesh(g, new THREE.BoxGeometry(0.32, 0.036, 0.26), trayMat, [0, 0.018, 0]);

  // Stacked creamy white tofu cubes (2x2 base + 2 on top)
  const positions: Array<[number, number, number, THREE.MeshStandardMaterial]> = [
    [-0.065, 0.082, -0.05, tofuMat],
    [0.065, 0.082, -0.05, tofuWarm],
    [-0.065, 0.082, 0.055, tofuWarm],
    [0.065, 0.082, 0.055, tofuMat],
    [-0.03, 0.172, 0.0, tofuMat],
    [0.065, 0.172, -0.01, tofuWarm],
  ];

  for (const [x, y, z, mat] of positions) {
    addMesh(g, new THREE.BoxGeometry(0.095, 0.085, 0.085), mat, [x, y, z]);
  }

  return groundAtZero(g);
}

function buildTinCan(): THREE.Group {
  const g = new THREE.Group();
  const metalMat = clayMat("#cbd5e1", { roughness: 0.35, metalness: 0.35 });
  const labelMat = clayMat("#e07a5f", { roughness: 0.58 });
  const stripeMat = clayMat("#f8f1e5", { roughness: 0.55 });

  // Tin can body
  addMesh(g, new THREE.CylinderGeometry(0.115, 0.115, 0.31, 18), metalMat, [0, 0.155, 0]);
  // Warm terracotta label band
  addMesh(g, new THREE.CylinderGeometry(0.118, 0.118, 0.22, 18), labelMat, [0, 0.155, 0]);
  // Cream accent stripe
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.07, 18), stripeMat, [0, 0.17, 0]);
  // Top & bottom rolled rims
  addMesh(g, new THREE.TorusGeometry(0.116, 0.01, 8, 18), metalMat, [0, 0.31, 0], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.TorusGeometry(0.116, 0.01, 8, 18), metalMat, [0, 0.008, 0], [Math.PI / 2, 0, 0]);

  return groundAtZero(g);
}

function buildButter(): THREE.Group {
  const g = new THREE.Group();
  const dishMat = clayMat("#f1f5f9", { roughness: 0.38 });
  const butterMat = clayMat("#fde047", { roughness: 0.45 });
  const sliceMat = clayMat("#fef08a", { roughness: 0.45 });

  // Ceramic butter dish
  addMesh(g, new THREE.BoxGeometry(0.35, 0.032, 0.22), dishMat, [0, 0.016, 0]);
  // Main butter block
  addMesh(g, new THREE.BoxGeometry(0.22, 0.105, 0.12), butterMat, [-0.025, 0.085, 0]);
  // A cut pat leaning slightly at the end
  addMesh(g, new THREE.BoxGeometry(0.032, 0.10, 0.118), sliceMat, [0.115, 0.08, 0], [0, 0, -0.22]);

  return groundAtZero(g);
}

function buildCheese(): THREE.Group {
  const g = new THREE.Group();
  const boardMat = clayMat("#c89b6c", { roughness: 0.72 });
  const cheeseMat = clayMat("#faf7ee", { roughness: 0.58 });
  const crumbMat = clayMat("#f1ecdc", { roughness: 0.62 });

  // Small wooden board
  addMesh(g, new THREE.CylinderGeometry(0.175, 0.175, 0.028, 16), boardMat, [0, 0.014, 0]);

  // Wedge prism (3-sided cylinder)
  addMesh(
    g,
    new THREE.CylinderGeometry(0.13, 0.13, 0.135, 3),
    cheeseMat,
    [-0.015, 0.095, 0],
    [0, 0.4, 0],
    [1.15, 1, 0.95],
  );
  // Couple crumbly feta cubes beside it
  addMesh(g, new THREE.BoxGeometry(0.05, 0.048, 0.05), crumbMat, [0.095, 0.052, 0.045], [0, 0.3, 0]);
  addMesh(g, new THREE.BoxGeometry(0.042, 0.04, 0.042), crumbMat, [0.08, 0.048, -0.055], [0, -0.4, 0]);

  return groundAtZero(g);
}

function buildJar(isPeanut: boolean): THREE.Group {
  const g = new THREE.Group();
  const jarMat = clayMat(isPeanut ? "#b4713a" : "#d97706", { roughness: 0.34, metalness: 0.08 });
  const lidMat = clayMat(isPeanut ? "#dc2626" : "#f59e0b", { roughness: 0.45 });
  const labelMat = clayMat("#fef9ef", { roughness: 0.6 });

  // Plump glass jar body
  addMesh(g, new THREE.CylinderGeometry(0.115, 0.11, 0.25, 16), jarMat, [0, 0.125, 0]);
  // Shoulder taper
  addMesh(g, new THREE.CylinderGeometry(0.088, 0.115, 0.045, 16), jarMat, [0, 0.27, 0]);
  // Lid
  addMesh(g, new THREE.CylinderGeometry(0.095, 0.095, 0.05, 16), lidMat, [0, 0.315, 0]);
  // Cream label band
  addMesh(g, new THREE.CylinderGeometry(0.119, 0.117, 0.12, 16), labelMat, [0, 0.13, 0]);

  return groundAtZero(g);
}

function buildBottle(nameLower: string): THREE.Group {
  const g = new THREE.Group();
  const isSoy = nameLower.includes("soy") || nameLower.includes("tamari");
  const isOlive = nameLower.includes("olive");

  const bodyColor = isSoy ? "#2d1b14" : isOlive ? "#65a30d" : "#b45309";
  const capColor = isSoy ? "#dc2626" : isOlive ? "#ca8a04" : "#78350f";

  const bottleMat = clayMat(bodyColor, { roughness: 0.28, metalness: 0.08 });
  const capMat = clayMat(capColor, { roughness: 0.45 });
  const labelMat = clayMat("#fef3c7", { roughness: 0.6 });

  // Tall slender bottle body
  addMesh(g, new THREE.CylinderGeometry(0.078, 0.082, 0.24, 14), bottleMat, [0, 0.12, 0]);
  // Shoulder
  addMesh(g, new THREE.CylinderGeometry(0.036, 0.078, 0.07, 14), bottleMat, [0, 0.275, 0]);
  // Neck
  addMesh(g, new THREE.CylinderGeometry(0.032, 0.036, 0.07, 12), bottleMat, [0, 0.34, 0]);
  // Cap
  addMesh(g, new THREE.CylinderGeometry(0.038, 0.038, 0.042, 12), capMat, [0, 0.39, 0]);
  // Front label band
  addMesh(g, new THREE.CylinderGeometry(0.082, 0.084, 0.11, 14), labelMat, [0, 0.125, 0]);

  return groundAtZero(g);
}

function buildSpiceJar(): THREE.Group {
  const g = new THREE.Group();
  const chiliMat = clayMat("#b91c1c", { roughness: 0.48 });
  const capMat = clayMat("#e2e8f0", { roughness: 0.35, metalness: 0.35 });
  const labelMat = clayMat("#fef2f2", { roughness: 0.58 });
  const dotMat = clayMat("#334155", { roughness: 0.6 });

  // Cylindrical spice jar
  addMesh(g, new THREE.CylinderGeometry(0.088, 0.088, 0.25, 14), chiliMat, [0, 0.125, 0]);
  // Label
  addMesh(g, new THREE.CylinderGeometry(0.091, 0.091, 0.10, 14), labelMat, [0, 0.125, 0]);
  // Perforated shaker cap
  addMesh(g, new THREE.CylinderGeometry(0.082, 0.086, 0.06, 14), capMat, [0, 0.28, 0]);
  // Shaker holes on top
  const holeOffsets: Array<[number, number]> = [
    [0, 0],
    [0.032, 0],
    [-0.032, 0],
    [0, 0.032],
    [0, -0.032],
  ];
  for (const [hx, hz] of holeOffsets) {
    addMesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6), dotMat, [hx, 0.312, hz]);
  }

  return groundAtZero(g);
}

function buildRiceBag(): THREE.Group {
  const g = new THREE.Group();
  const bagMat = clayMat("#f5f0e4", { roughness: 0.68 });
  const bandMat = clayMat("#d97706", { roughness: 0.55 });
  const sealMat = clayMat("#e7dcc8", { roughness: 0.72 });

  // Plump rounded grain pouch
  addMesh(g, new THREE.SphereGeometry(0.145, 12, 10), bagMat, [0, 0.135, 0], undefined, [1.05, 1.15, 0.72]);
  // Warm belly band
  addMesh(g, new THREE.BoxGeometry(0.28, 0.075, 0.195), bandMat, [0, 0.135, 0]);
  // Folded top seal
  addMesh(g, new THREE.BoxGeometry(0.22, 0.055, 0.042), sealMat, [0, 0.305, 0]);

  return groundAtZero(g);
}

function buildNoodles(): THREE.Group {
  const g = new THREE.Group();
  const boxMat = clayMat("#c88a55", { roughness: 0.68 });
  const labelMat = clayMat("#fef3c7", { roughness: 0.6 });
  const noodleMat = clayMat("#f4c452", { roughness: 0.48 });

  // Upright kraft noodle box/sleeve
  addMesh(g, new THREE.BoxGeometry(0.20, 0.27, 0.115), boxMat, [0, 0.135, 0]);
  // Front label patch
  addMesh(g, new THREE.BoxGeometry(0.15, 0.11, 0.12), labelMat, [0, 0.14, 0]);

  // Golden noodle bundle peeking out the top
  const xs = [-0.06, -0.03, 0, 0.03, 0.06];
  const zs = [-0.025, 0.025];
  for (const x of xs) {
    for (const z of zs) {
      addMesh(
        g,
        new THREE.CylinderGeometry(0.011, 0.011, 0.14, 6),
        noodleMat,
        [x, 0.32, z],
        [z * 1.4, 0, -x * 0.8],
      );
    }
  }

  return groundAtZero(g);
}

function buildCategoryFallback(category: GroceryCategory): THREE.Group {
  const g = new THREE.Group();

  if (category === "Produce") {
    const crateMat = clayMat("#c89b6c", { roughness: 0.72 });
    const greenMat = clayMat("#4caf50");
    const orangeMat = clayMat("#fb923c");
    addMesh(g, new THREE.BoxGeometry(0.32, 0.14, 0.24), crateMat, [0, 0.07, 0]);
    addMesh(g, new THREE.SphereGeometry(0.07, 10, 8), greenMat, [-0.065, 0.165, 0.01]);
    addMesh(g, new THREE.SphereGeometry(0.065, 10, 8), orangeMat, [0.065, 0.16, -0.01]);
    return groundAtZero(g);
  }

  if (category === "Protein") {
    const paperMat = clayMat("#f5ebe0", { roughness: 0.7 });
    const twineMat = clayMat("#b45309", { roughness: 0.65 });
    addMesh(g, new THREE.BoxGeometry(0.32, 0.14, 0.22), paperMat, [0, 0.07, 0]);
    addMesh(g, new THREE.BoxGeometry(0.33, 0.148, 0.018), twineMat, [0, 0.07, 0]);
    addMesh(g, new THREE.BoxGeometry(0.018, 0.148, 0.23), twineMat, [0, 0.07, 0]);
    return groundAtZero(g);
  }

  if (category === "Dairy") {
    const cartonMat = clayMat("#f8fafc", { roughness: 0.45 });
    const accentMat = clayMat("#38bdf8", { roughness: 0.5 });
    addMesh(g, new THREE.BoxGeometry(0.18, 0.24, 0.18), cartonMat, [0, 0.12, 0]);
    addMesh(g, new THREE.BoxGeometry(0.184, 0.07, 0.184), accentMat, [0, 0.13, 0]);
    addMesh(g, new THREE.ConeGeometry(0.125, 0.09, 4), cartonMat, [0, 0.285, 0], [0, Math.PI / 4, 0]);
    return groundAtZero(g);
  }

  // Pantry default: terracotta storage jar with wooden lid
  const jarMat = clayMat("#e07a5f", { roughness: 0.62 });
  const lidMat = clayMat("#a47148", { roughness: 0.7 });
  addMesh(g, new THREE.CylinderGeometry(0.115, 0.105, 0.25, 14), jarMat, [0, 0.125, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.122, 0.122, 0.045, 14), lidMat, [0, 0.27, 0]);
  addMesh(g, new THREE.SphereGeometry(0.028, 8, 6), lidMat, [0, 0.305, 0]);
  return groundAtZero(g);
}

/**
 * Creates a miniature procedural 3D kitchen ingredient grounded cleanly at y = 0.
 * Approximate footprint: 0.32–0.42 world units.
 */
export function createIngredientMesh(
  name: string,
  category: GroceryCategory,
): THREE.Group {
  const n = name.trim().toLowerCase();

  if (n.includes("spinach") || n.includes("bok choy") || n.includes("lettuce") || n.includes("kale") || n.includes("arugula")) {
    return buildLeafyGreens();
  }
  if (n.includes("scallion") || n.includes("spring onion") || n.includes("chive")) {
    return buildScallions();
  }
  if (n.includes("tomato")) {
    return buildTomatoes();
  }
  if (n.includes("garlic")) {
    return buildGarlic();
  }
  if (n.includes("ginger")) {
    return buildGinger();
  }
  if (n.includes("lime")) {
    return buildCitrus(true);
  }
  if (n.includes("lemon")) {
    return buildCitrus(false);
  }
  if (n.includes("egg")) {
    return buildEggs();
  }
  if (n.includes("chicken") || n.includes("turkey") || n.includes("poultry")) {
    return buildChicken();
  }
  if (n.includes("salmon") || n.includes("fish") || n.includes("trout") || n.includes("cod") || n.includes("tuna")) {
    return buildSalmon();
  }
  if (n.includes("shrimp") || n.includes("prawn")) {
    return buildShrimp();
  }
  if (n.includes("tofu") || n.includes("tempeh")) {
    return buildTofu();
  }
  if (n.includes("chickpea") || n.includes("bean") || n.includes("lentil")) {
    return buildTinCan();
  }
  // Check peanut/honey BEFORE butter so "peanut butter" becomes a jar, not a butter block.
  if (n.includes("peanut") || n.includes("tahini") || n.includes("almond butter")) {
    return buildJar(true);
  }
  if (n.includes("honey") || n.includes("maple") || n.includes("jam")) {
    return buildJar(false);
  }
  if (n.includes("butter")) {
    return buildButter();
  }
  if (n.includes("feta") || n.includes("cheese") || n.includes("parmesan") || n.includes("mozzarella")) {
    return buildCheese();
  }
  if (n.includes("soy sauce") || n.includes("tamari") || n.includes("oil") || n.includes("vinegar")) {
    return buildBottle(n);
  }
  if (n.includes("chili") || n.includes("pepper") || n.includes("paprika") || n.includes("spice")) {
    return buildSpiceJar();
  }
  // Check noodles/pasta BEFORE rice so "rice noodles" renders as noodles.
  if (n.includes("spaghetti") || n.includes("noodle") || n.includes("pasta") || n.includes("ramen") || n.includes("udon")) {
    return buildNoodles();
  }
  if (n.includes("rice") || n.includes("quinoa") || n.includes("oat")) {
    return buildRiceBag();
  }

  return buildCategoryFallback(category);
}

/**
 * Toggles an ingredient group between solid owned ("Have") and translucent ghost ("Buy / Missing").
 */
export function applyStockState(group: THREE.Group, isOwned: boolean): void {
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];

    for (const mat of materials) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;

      if (!(mat.userData.baseColor instanceof THREE.Color)) {
        mat.userData.baseColor = mat.color.clone();
      }
      const baseColor = mat.userData.baseColor as THREE.Color;

      if (isOwned) {
        mat.color.copy(baseColor);
        mat.opacity = 1;
        mat.transparent = false;
        mat.depthWrite = true;
      } else {
        mat.color.copy(baseColor).lerp(MISSING_TINT, 0.8);
        mat.transparent = true;
        mat.opacity = 0.35;
        mat.depthWrite = false;
      }
      mat.needsUpdate = true;
    }
  });
}

/**
 * Recursively disposes geometries and materials (plus any attached textures) under `root`.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Line ||
      obj instanceof THREE.Points
    ) {
      obj.geometry?.dispose();
      const materials = Array.isArray(obj.material)
        ? obj.material
        : obj.material
          ? [obj.material]
          : [];

      for (const mat of materials) {
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
