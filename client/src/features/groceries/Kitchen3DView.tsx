import type { GroceryItem } from "@elunch/shared";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  applyStockState,
  createIngredientMesh,
  disposeObject3D,
} from "../../lib/three/kitchenMeshes";
import {
  isWebGLSupported,
  prefersReducedMotion,
} from "../../lib/three/webglCheck";

export interface Kitchen3DViewProps {
  items: GroceryItem[];
  ownedKeys: string[];
  onToggleOwned: (key: string) => void;
  onMarkAllHave: () => void;
  onResetAllBuy: () => void;
  onFallbackToList: () => void;
}

type CameraPreset = "fridge" | "pantry" | "both";

interface CameraPresetConfig {
  id: CameraPreset;
  label: string;
  emoji?: string;
  position: [number, number, number];
  target: [number, number, number];
}

const DEFAULT_CAMERA_PRESET: CameraPresetConfig = {
  id: "fridge",
  label: "Fridge",
  emoji: "🧊",
  position: [-1.62, 0.32, 3.85],
  target: [-1.7, 0.06, 0.0],
};

const CAMERA_PRESETS: readonly CameraPresetConfig[] = [
  DEFAULT_CAMERA_PRESET,
  {
    id: "pantry",
    label: "Pantry",
    emoji: "🫙",
    position: [1.62, 0.32, 3.85],
    target: [1.7, 0.06, 0.0],
  },
  {
    id: "both",
    label: "Both",
    position: [0.0, 0.52, 6.45],
    target: [0.0, 0.04, 0.0],
  },
];

interface ItemEntry {
  item: GroceryItem;
  wrapper: THREE.Group;
  meshGroup: THREE.Group;
  baseY: number;
  hoverLift: number;
  popProgress: number;
}

interface HoveredOverlay {
  itemKey: string;
  name: string;
  quantityText: string;
  x: number;
  y: number;
}

const FRIDGE_X = -1.7;
const PANTRY_X = 1.7;
const FRIDGE_SHELF_Y = [0.96, 0.26, -0.44] as const;
const PANTRY_SHELF_Y = [0.88, 0.04, -0.8] as const;

function capitalizeName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function formatQuantity(quantity: number | null, unit: string): string {
  const trimmedUnit = unit.trim();
  if (quantity === null) return trimmedUnit;
  const rounded = Number(quantity.toFixed(2));
  return trimmedUnit ? `${rounded} ${trimmedUnit}` : `${rounded}`;
}

function buildFridgeCabinet(): THREE.Group {
  const fridge = new THREE.Group();
  fridge.position.set(FRIDGE_X, 0, 0);

  const width = 2.1;
  const height = 3.3;
  const depth = 1.15;
  const wall = 0.09;

  const exteriorMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece1,
    roughness: 0.32,
    metalness: 0.14,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.62,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.42,
    roughness: 0.14,
    metalness: 0.1,
  });
  const crisperMat = new THREE.MeshStandardMaterial({
    color: 0xbfdbfe,
    transparent: true,
    opacity: 0.36,
    roughness: 0.2,
    metalness: 0.08,
  });

  // Back wall
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, wall),
    exteriorMat,
  );
  back.position.set(0, 0, -depth / 2 + wall / 2);
  back.receiveShadow = true;
  fridge.add(back);

  const backLiner = new THREE.Mesh(
    new THREE.PlaneGeometry(width - wall * 2, height - wall * 2),
    interiorMat,
  );
  backLiner.position.set(0, 0, -depth / 2 + wall + 0.005);
  backLiner.receiveShadow = true;
  fridge.add(backLiner);

  // Left and right side walls
  const sideGeo = new THREE.BoxGeometry(wall, height, depth);
  const leftWall = new THREE.Mesh(sideGeo, exteriorMat);
  leftWall.position.set(-width / 2 + wall / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  fridge.add(leftWall);

  const rightWall = new THREE.Mesh(sideGeo, exteriorMat);
  rightWall.position.set(width / 2 - wall / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  fridge.add(rightWall);

  // Top & bottom panels
  const horizGeo = new THREE.BoxGeometry(width, wall, depth);
  const topPanel = new THREE.Mesh(horizGeo, exteriorMat);
  topPanel.position.set(0, height / 2 - wall / 2, 0);
  topPanel.castShadow = true;
  fridge.add(topPanel);

  const bottomPanel = new THREE.Mesh(horizGeo, exteriorMat);
  bottomPanel.position.set(0, -height / 2 + wall / 2, 0);
  bottomPanel.receiveShadow = true;
  fridge.add(bottomPanel);

  // Soft overhead interior light bar
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.04, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xeff6ff }),
  );
  lightBar.position.set(0, height / 2 - wall - 0.025, 0.1);
  fridge.add(lightBar);

  // 3 translucent glass shelves with front trim
  const shelfW = width - wall * 2 - 0.04;
  const shelfD = depth - wall - 0.14;
  for (const y of FRIDGE_SHELF_Y) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, 0.042, shelfD),
      glassMat,
    );
    shelf.position.set(0, y - 0.021, 0.03);
    shelf.receiveShadow = true;
    fridge.add(shelf);

    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, 0.048, 0.035),
      trimMat,
    );
    lip.position.set(0, y - 0.021, 0.03 + shelfD / 2);
    fridge.add(lip);
  }

  // Bottom crisper drawer
  const crisper = new THREE.Mesh(
    new THREE.BoxGeometry(shelfW - 0.04, 0.62, shelfD - 0.04),
    crisperMat,
  );
  crisper.position.set(0, -1.2, 0.03);
  fridge.add(crisper);

  const crisperHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.04, 0.05),
    trimMat,
  );
  crisperHandle.position.set(0, -1.02, 0.03 + (shelfD - 0.04) / 2 + 0.025);
  fridge.add(crisperHandle);

  // Hinged open door on the left
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-width / 2, 0, depth / 2);
  doorPivot.rotation.y = -1.98;

  const doorW = width - 0.04;
  const doorH = height - 0.04;
  const doorThick = 0.13;
  const doorBody = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, doorThick),
    exteriorMat,
  );
  doorBody.position.set(doorW / 2, 0, doorThick / 2);
  doorBody.castShadow = true;
  doorPivot.add(doorBody);

  // Exterior stainless handle
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 1.05, 12),
    trimMat,
  );
  handle.position.set(doorW - 0.16, 0.15, doorThick + 0.065);
  doorPivot.add(handle);

  // Interior door bin rails for depth
  for (const binY of [0.65, -0.35]) {
    const bin = new THREE.Mesh(
      new THREE.BoxGeometry(doorW - 0.24, 0.14, 0.16),
      crisperMat,
    );
    bin.position.set(doorW / 2, binY, -0.08);
    doorPivot.add(bin);
  }

  fridge.add(doorPivot);
  return fridge;
}

function buildPantryCabinet(): THREE.Group {
  const pantry = new THREE.Group();
  pantry.position.set(PANTRY_X, 0, 0);

  const width = 2.1;
  const height = 3.3;
  const depth = 1.1;
  const wall = 0.09;

  const oakOuterMat = new THREE.MeshStandardMaterial({
    color: 0xb68550,
    roughness: 0.62,
    metalness: 0.04,
  });
  const oakInnerMat = new THREE.MeshStandardMaterial({
    color: 0xc99c68,
    roughness: 0.68,
    metalness: 0.03,
  });
  const walnutTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7c5330,
    roughness: 0.55,
    metalness: 0.05,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    roughness: 0.28,
    metalness: 0.72,
  });

  // Back panel
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, wall),
    oakInnerMat,
  );
  back.position.set(0, 0, -depth / 2 + wall / 2);
  back.receiveShadow = true;
  pantry.add(back);

  // Side walls
  const sideGeo = new THREE.BoxGeometry(wall, height, depth);
  const leftWall = new THREE.Mesh(sideGeo, oakOuterMat);
  leftWall.position.set(-width / 2 + wall / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  pantry.add(leftWall);

  const rightWall = new THREE.Mesh(sideGeo, oakOuterMat);
  rightWall.position.set(width / 2 - wall / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  pantry.add(rightWall);

  // Top & bottom panels
  const horizGeo = new THREE.BoxGeometry(width, wall, depth);
  const topPanel = new THREE.Mesh(horizGeo, oakOuterMat);
  topPanel.position.set(0, height / 2 - wall / 2, 0);
  topPanel.castShadow = true;
  pantry.add(topPanel);

  const bottomPanel = new THREE.Mesh(horizGeo, oakOuterMat);
  bottomPanel.position.set(0, -height / 2 + wall / 2, 0);
  bottomPanel.receiveShadow = true;
  pantry.add(bottomPanel);

  // Crown molding accent
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 0.07, depth + 0.06),
    walnutTrimMat,
  );
  crown.position.set(0, height / 2 + 0.02, 0.01);
  pantry.add(crown);

  // 3 wooden shelves
  const shelfW = width - wall * 2;
  const shelfD = depth - wall - 0.1;
  for (const y of PANTRY_SHELF_Y) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, 0.06, shelfD),
      oakInnerMat,
    );
    shelf.position.set(0, y - 0.03, 0.02);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    pantry.add(shelf);

    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW, 0.062, 0.025),
      walnutTrimMat,
    );
    edge.position.set(0, y - 0.03, 0.02 + shelfD / 2);
    pantry.add(edge);
  }

  // Hinged open door on the right
  const doorPivot = new THREE.Group();
  doorPivot.position.set(width / 2, 0, depth / 2);
  doorPivot.rotation.y = 1.98;

  const doorW = width - 0.06;
  const doorH = height - 0.08;
  const doorThick = 0.09;
  const doorBody = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, doorThick),
    oakOuterMat,
  );
  doorBody.position.set(-doorW / 2, 0, doorThick / 2);
  doorBody.castShadow = true;
  doorPivot.add(doorBody);

  // Shaker door inset frame
  const inset = new THREE.Mesh(
    new THREE.BoxGeometry(doorW - 0.28, doorH - 0.34, 0.02),
    walnutTrimMat,
  );
  inset.position.set(-doorW / 2, 0, doorThick + 0.005);
  doorPivot.add(inset);

  // Brass door knob
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), brassMat);
  knob.position.set(-doorW + 0.18, -0.05, doorThick + 0.06);
  doorPivot.add(knob);

  pantry.add(doorPivot);
  return pantry;
}

function buildKitchenBackdrop(): THREE.Group {
  const group = new THREE.Group();

  // Warm kitchen countertop / floor surface
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.16, 4.4),
    new THREE.MeshStandardMaterial({
      color: 0x333a47,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  counter.position.set(0, -1.73, 0.35);
  counter.receiveShadow = true;
  group.add(counter);

  // Subtle warm dark wall behind the cabinets
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 5.8),
    new THREE.MeshStandardMaterial({
      color: 0x1e2533,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  backWall.position.set(0, 0.6, -0.78);
  backWall.receiveShadow = true;
  group.add(backWall);

  return group;
}

function normalizeAndGroundMesh(meshGroup: THREE.Group, maxHeight: number): void {
  meshGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(meshGroup);
  if (box.isEmpty()) return;

  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetDim = Math.min(maxHeight, 0.44);
  const scale = Math.min(Math.max(targetDim / maxDim, 0.55), 1.45);

  meshGroup.scale.multiplyScalar(scale);
  meshGroup.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(meshGroup);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  meshGroup.position.x -= center.x;
  meshGroup.position.z -= center.z;
  meshGroup.position.y -= scaledBox.min.y;
}

function layoutCabinetItems(
  zoneItems: GroceryItem[],
  cabinetX: number,
  shelfYs: readonly number[],
  maxItemHeight: number,
  ownedSet: ReadonlySet<string>,
  itemsRoot: THREE.Group,
  entries: Map<string, ItemEntry>,
): void {
  const shelfCount = shelfYs.length;
  if (zoneItems.length === 0) return;

  const buckets: GroceryItem[][] = Array.from({ length: shelfCount }, () => []);
  zoneItems.forEach((item, idx) => {
    const shelfIndex = Math.floor((idx * shelfCount) / zoneItems.length);
    const bucket = buckets[Math.min(shelfIndex, shelfCount - 1)];
    if (bucket) {
      bucket.push(item);
    }
  });

  const usableWidth = 1.56;

  buckets.forEach((shelfItems, shelfIdx) => {
    const shelfY = shelfYs[shelfIdx];
    const count = shelfItems.length;
    if (count === 0 || shelfY === undefined) return;

    shelfItems.forEach((item, slotIdx) => {
      const meshGroup = createIngredientMesh(item.name, item.category);
      normalizeAndGroundMesh(meshGroup, maxItemHeight);
      applyStockState(meshGroup, ownedSet.has(item.key));

      const wrapper = new THREE.Group();
      wrapper.userData.itemKey = item.key;

      // Distribute evenly across shelf width; subtly stagger Z when crowded
      const t = count === 1 ? 0.5 : slotIdx / (count - 1);
      const localX = (t - 0.5) * Math.min(usableWidth, count * 0.42);
      const localZ =
        count > 4 ? (slotIdx % 2 === 0 ? 0.17 : -0.14) : 0.08;

      const baseY = shelfY + 0.005;
      wrapper.position.set(cabinetX + localX, baseY, localZ);
      wrapper.add(meshGroup);
      itemsRoot.add(wrapper);

      entries.set(item.key, {
        item,
        wrapper,
        meshGroup,
        baseY,
        hoverLift: 0,
        popProgress: 0,
      });
    });
  });
}

function findItemKeyFromObject(object: THREE.Object3D | null): string | null {
  let current: THREE.Object3D | null = object;
  while (current) {
    if (typeof current.userData?.itemKey === "string") {
      return current.userData.itemKey;
    }
    current = current.parent;
  }
  return null;
}

export function Kitchen3DView({
  items,
  ownedKeys,
  onToggleOwned,
  onMarkAllHave,
  onResetAllBuy,
  onFallbackToList,
}: Kitchen3DViewProps) {
  const [webglAvailable] = useState<boolean>(() => isWebGLSupported());
  const [webglError, setWebglError] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPreset>("fridge");
  const [hoveredOverlay, setHoveredOverlay] = useState<HoveredOverlay | null>(
    null,
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemsRootRef = useRef<THREE.Group | null>(null);
  const entriesRef = useRef<Map<string, ItemEntry>>(new Map());
  const hoveredKeyRef = useRef<string | null>(null);
  const ownedSetRef = useRef<Set<string>>(new Set(ownedKeys));
  const onToggleOwnedRef = useRef(onToggleOwned);
  onToggleOwnedRef.current = onToggleOwned;

  const cameraTransitionRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLookAt: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...DEFAULT_CAMERA_PRESET.position),
    targetLookAt: new THREE.Vector3(...DEFAULT_CAMERA_PRESET.target),
  });

  const ownedSet = useMemo(() => new Set(ownedKeys), [ownedKeys]);
  ownedSetRef.current = ownedSet;

  const hasAnyToBuy = useMemo(
    () => items.some((item) => !ownedSet.has(item.key)),
    [items, ownedSet],
  );
  const allHave = items.length > 0 && !hasAnyToBuy;

  const fridgeCount = useMemo(
    () => items.filter((item) => item.category !== "Pantry").length,
    [items],
  );
  const pantryCount = items.length - fridgeCount;

  // Trigger camera transition when preset changes
  useEffect(() => {
    const preset =
      CAMERA_PRESETS.find((p) => p.id === activePreset) ?? DEFAULT_CAMERA_PRESET;
    cameraTransitionRef.current = {
      active: true,
      targetPos: new THREE.Vector3(...preset.position),
      targetLookAt: new THREE.Vector3(...preset.target),
    };
  }, [activePreset]);

  // Initialize Three.js scene, cabinets, lighting, controls, raycaster, and animation loop
  useEffect(() => {
    if (!webglAvailable) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const reducedMotion = prefersReducedMotion();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(container.clientWidth, 300);
    const initialHeight = Math.max(container.clientHeight, 320);
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141923);

    const camera = new THREE.PerspectiveCamera(
      42,
      initialWidth / initialHeight,
      0.1,
      50,
    );
    camera.position.set(...DEFAULT_CAMERA_PRESET.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...DEFAULT_CAMERA_PRESET.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = Math.PI * 0.26;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minAzimuthAngle = -Math.PI * 0.28;
    controls.maxAzimuthAngle = Math.PI * 0.28;
    controls.update();

    const handleControlStart = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener("start", handleControlStart);

    // Warm kitchen-counter studio lighting
    const hemiLight = new THREE.HemisphereLight(0xfff7ed, 0x334155, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d9, 1.5);
    keyLight.position.set(3.2, 5.2, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    // Soft cool interior fridge light
    const fridgeLight = new THREE.PointLight(0xdbeafe, 1.75, 5.5, 1.4);
    fridgeLight.position.set(FRIDGE_X, 0.85, 0.12);
    scene.add(fridgeLight);

    // Warm fill light for pantry wood & jars
    const pantryFill = new THREE.PointLight(0xfde68a, 0.9, 5.5, 1.4);
    pantryFill.position.set(PANTRY_X, 0.65, 0.85);
    scene.add(pantryFill);

    // Static kitchen architecture
    scene.add(buildKitchenBackdrop());
    scene.add(buildFridgeCabinet());
    scene.add(buildPantryCabinet());

    // Dynamic items container
    const itemsRoot = new THREE.Group();
    scene.add(itemsRoot);
    itemsRootRef.current = itemsRoot;

    // Raycasting & pointer interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const hitTestAtClient = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const targets = Array.from(entriesRef.current.values()).map(
        (entry) => entry.wrapper,
      );
      if (targets.length === 0) return null;

      const hits = raycaster.intersectObjects(targets, true);
      const firstHit = hits[0];
      if (!firstHit) return null;
      const itemKey = findItemKeyFromObject(firstHit.object);
      if (!itemKey) return null;
      const entry = entriesRef.current.get(itemKey);
      if (!entry) return null;

      return {
        entry,
        localX: clientX - rect.left,
        localY: clientY - rect.top,
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    };

    const updateOverlayFromHit = (
      hit: ReturnType<typeof hitTestAtClient>,
    ): void => {
      if (!hit) {
        hoveredKeyRef.current = null;
        renderer.domElement.style.cursor = "grab";
        setHoveredOverlay(null);
        return;
      }

      const { entry, localX, localY, rectWidth, rectHeight } = hit;
      hoveredKeyRef.current = entry.item.key;
      renderer.domElement.style.cursor = "pointer";

      const clampedX = Math.min(Math.max(localX, 88), rectWidth - 88);
      const clampedY = Math.min(Math.max(localY - 18, 42), rectHeight - 24);

      setHoveredOverlay({
        itemKey: entry.item.key,
        name: capitalizeName(entry.item.name),
        quantityText: formatQuantity(entry.item.quantity, entry.item.unit),
        x: clampedX,
        y: clampedY,
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const hit = hitTestAtClient(e.clientX, e.clientY);
      updateOverlayFromHit(hit);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const start = pointerDownPos;
      pointerDownPos = null;
      if (!start) return;

      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist >= 6) return;

      const hit = hitTestAtClient(e.clientX, e.clientY);
      if (!hit) {
        if (e.pointerType === "touch") {
          setHoveredOverlay(null);
          hoveredKeyRef.current = null;
        }
        return;
      }

      hit.entry.popProgress = reducedMotion ? 0 : 1;
      onToggleOwnedRef.current(hit.entry.item.key);
      updateOverlayFromHit(hit);
    };

    const handlePointerLeave = () => {
      hoveredKeyRef.current = null;
      pointerDownPos = null;
      renderer.domElement.style.cursor = "grab";
      setHoveredOverlay(null);
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);

    // ResizeObserver for responsive container sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width <= 0 || height <= 0) continue;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Smooth camera preset lerp
      const transition = cameraTransitionRef.current;
      if (transition.active) {
        if (reducedMotion) {
          camera.position.copy(transition.targetPos);
          controls.target.copy(transition.targetLookAt);
          transition.active = false;
        } else {
          const alpha = 1 - Math.exp(-7.5 * dt);
          camera.position.lerp(transition.targetPos, alpha);
          controls.target.lerp(transition.targetLookAt, alpha);
          if (
            camera.position.distanceTo(transition.targetPos) < 0.01 &&
            controls.target.distanceTo(transition.targetLookAt) < 0.01
          ) {
            camera.position.copy(transition.targetPos);
            controls.target.copy(transition.targetLookAt);
            transition.active = false;
          }
        }
      }

      // Per-item hover lift + tap spring scale pop
      const hoveredKey = hoveredKeyRef.current;
      for (const [key, entry] of entriesRef.current) {
        const targetLift = hoveredKey === key ? 0.07 : 0;
        if (reducedMotion) {
          entry.hoverLift = targetLift;
        } else {
          entry.hoverLift +=
            (targetLift - entry.hoverLift) * (1 - Math.exp(-14 * dt));
        }
        entry.wrapper.position.y = entry.baseY + entry.hoverLift;

        if (entry.popProgress > 0) {
          entry.popProgress = Math.max(0, entry.popProgress - dt * 4.2);
          const bounce = 1 + Math.sin(entry.popProgress * Math.PI) * 0.22;
          entry.wrapper.scale.setScalar(bounce);
        } else if (entry.wrapper.scale.x !== 1) {
          entry.wrapper.scale.setScalar(1);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", handleControlStart);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
      controls.dispose();
      entriesRef.current.clear();
      itemsRootRef.current = null;
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable]);

  // Populate / rebuild ingredient meshes when items list changes
  useEffect(() => {
    const itemsRoot = itemsRootRef.current;
    if (!itemsRoot) return;

    while (itemsRoot.children.length > 0) {
      const child = itemsRoot.children[0];
      if (!child) break;
      itemsRoot.remove(child);
      disposeObject3D(child);
    }
    entriesRef.current.clear();

    const fridgeItems = items.filter((item) => item.category !== "Pantry");
    const pantryItems = items.filter((item) => item.category === "Pantry");

    layoutCabinetItems(
      fridgeItems,
      FRIDGE_X,
      FRIDGE_SHELF_Y,
      0.42,
      ownedSetRef.current,
      itemsRoot,
      entriesRef.current,
    );
    layoutCabinetItems(
      pantryItems,
      PANTRY_X,
      PANTRY_SHELF_Y,
      0.46,
      ownedSetRef.current,
      itemsRoot,
      entriesRef.current,
    );
  }, [items, webglAvailable, webglError]);

  // Sync Have/Buy visual stock state immediately without rebuilding meshes
  useEffect(() => {
    for (const [key, entry] of entriesRef.current) {
      applyStockState(entry.meshGroup, ownedSet.has(key));
    }
  }, [ownedSet]);

  if (!webglAvailable || webglError) {
    return (
      <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center">
        <p className="text-2xl" aria-hidden="true">
          🧊
        </p>
        <h2 className="mt-2 text-base font-bold text-slate-100">
          3D Kitchen View Unavailable
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Your browser or device does not currently have WebGL enabled. Switch
          back to List Mode to check off your Fridge and Pantry items.
        </p>
        <button
          type="button"
          onClick={onFallbackToList}
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-400"
        >
          Back to List Mode
        </button>
      </section>
    );
  }

  const overlayIsOwned = hoveredOverlay
    ? ownedSet.has(hoveredOverlay.itemKey)
    : false;

  return (
    <section
      aria-label="3D Kitchen Fridge and Pantry"
      className="card-surface overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
    >
      {/* Toolbar: Camera presets + bulk stock helper */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-3 py-2.5">
        <div
          role="group"
          aria-label="Camera view presets"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1"
        >
          {CAMERA_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            const count =
              preset.id === "fridge"
                ? fridgeCount
                : preset.id === "pantry"
                  ? pantryCount
                  : null;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActivePreset(preset.id)}
                className={
                  isActive
                    ? "inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-xs transition"
                    : "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
                }
              >
                {preset.emoji ? (
                  <span aria-hidden="true">{preset.emoji}</span>
                ) : null}
                <span>{preset.label}</span>
                {count !== null ? (
                  <span
                    className={
                      isActive
                        ? "text-[10px] font-semibold text-emerald-100 tabular-nums"
                        : "text-[10px] font-medium text-slate-400 tabular-nums"
                    }
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {items.length > 0 ? (
          allHave ? (
            <button
              type="button"
              onClick={onResetAllBuy}
              className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:border-amber-400/70 hover:bg-amber-400/20"
            >
              Reset All Buy
            </button>
          ) : (
            <button
              type="button"
              onClick={onMarkAllHave}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400/70 hover:bg-emerald-500/25"
            >
              Mark All Have
            </button>
          )
        ) : null}
      </div>

      {/* 3D Canvas Container */}
      <div className="relative h-[360px] w-full select-none bg-[#141923] sm:h-[420px]">
        <div ref={containerRef} className="h-full w-full" />

        {items.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <p className="rounded-xl border border-slate-700/80 bg-slate-950/85 px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur-xs">
              Add ingredients to stock your 3D fridge &amp; pantry.
            </p>
          </div>
        ) : null}

        {/* Floating hover/tap ingredient badge */}
        {hoveredOverlay ? (
          <div
            role="status"
            aria-live="polite"
            style={{
              left: `${hoveredOverlay.x}px`,
              top: `${hoveredOverlay.y}px`,
            }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-full border border-slate-700/90 bg-slate-950/92 px-3 py-1.5 shadow-lg backdrop-blur-xs"
          >
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-xs font-bold text-slate-100">
                {hoveredOverlay.name}
              </span>
              {hoveredOverlay.quantityText ? (
                <span className="text-[11px] font-medium text-slate-300 tabular-nums">
                  {hoveredOverlay.quantityText}
                </span>
              ) : null}
              <span
                className={
                  overlayIsOwned
                    ? "rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300"
                    : "rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300"
                }
              >
                {overlayIsOwned ? "Have" : "Buy"}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Compact legend footer */}
      <div className="border-t border-slate-800 bg-slate-950/70 px-3 py-2 text-center text-[11px] font-medium text-slate-400">
        Solid = Have · Ghost = Buy (tap any item to toggle · drag to tilt)
      </div>
    </section>
  );
}

export default Kitchen3DView;
