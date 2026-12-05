import type { Recipe } from "@elunch/shared";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RecipeImage } from "../../components/Macros";
import {
  buildRecipeLayers,
  createCeramicBowlMesh,
  createDishLayerMesh,
  type DishLayerMacro,
  type DishLayerSpec,
} from "../../lib/three/dishLayers";
import { disposeObject3D } from "../../lib/three/kitchenMeshes";
import {
  isWebGLSupported,
  prefersReducedMotion,
} from "../../lib/three/webglCheck";

interface MacroBadgeStyle {
  badge: string;
  label: string;
  dot: string;
}

const DEFAULT_MACRO_STYLE: MacroBadgeStyle = {
  badge: "border-emerald-400/50 bg-emerald-500/20 text-emerald-200",
  label: "Protein",
  dot: "#34d399",
};

const MACRO_BADGE_STYLES: Record<DishLayerMacro, MacroBadgeStyle> = {
  C: {
    badge: "border-sky-400/50 bg-sky-500/20 text-sky-200",
    label: "Carbs",
    dot: "#38bdf8",
  },
  F: {
    badge: "border-amber-400/50 bg-amber-500/20 text-amber-200",
    label: "Fats",
    dot: "#fbbf24",
  },
  P: DEFAULT_MACRO_STYLE,
};

function getMacroStyle(macro: DishLayerMacro): MacroBadgeStyle {
  return MACRO_BADGE_STYLES[macro] ?? DEFAULT_MACRO_STYLE;
}

interface LayerEntry {
  spec: DishLayerSpec;
  group: THREE.Group;
  side: "left" | "right";
}

interface ProjectedItem {
  index: number;
  anchorX: number;
  anchorY: number;
  badgeY: number;
  visible: boolean;
}

function resolveVerticalCollisions(
  items: ProjectedItem[],
  minGap: number,
  minY: number,
  maxY: number,
) {
  if (items.length === 0) return;
  items.sort((a, b) => a.badgeY - b.badgeY);

  // Forward pass: push overlapping badges downward
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item) continue;
    if (i === 0) {
      item.badgeY = Math.max(minY, item.badgeY);
    } else {
      const prev = items[i - 1];
      if (prev && item.badgeY - prev.badgeY < minGap) {
        item.badgeY = prev.badgeY + minGap;
      }
    }
  }

  // Backward pass: clamp bottom and push upward if needed
  const last = items[items.length - 1];
  if (last && last.badgeY > maxY) {
    last.badgeY = maxY;
    for (let i = items.length - 2; i >= 0; i -= 1) {
      const next = items[i + 1];
      const curr = items[i];
      if (next && curr && next.badgeY - curr.badgeY < minGap) {
        curr.badgeY = Math.max(minY, next.badgeY - minGap);
      }
    }
  }
}

function DishFallback2D({
  recipe,
  layers,
  className,
}: {
  recipe: Recipe;
  layers: DishLayerSpec[];
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-800 bg-slate-950/90 ${className ?? ""}`}
    >
      <div className="relative">
        <RecipeImage
          recipe={recipe}
          className="h-44 w-full object-cover opacity-90"
        />
        <span className="absolute right-2.5 top-2.5 rounded-full border border-white/20 bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
          2D Layer View
        </span>
      </div>
      <div className="space-y-1.5 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Dish Layers
        </p>
        <ul className="space-y-1.5">
          {layers.map((layer: DishLayerSpec) => {
            const macroStyle = getMacroStyle(layer.macro);
            return (
              <li
                key={layer.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-slate-100">
                    {layer.label}
                  </span>
                  {layer.ingredients.length > 0 ? (
                    <span className="ml-1.5 truncate text-slate-400">
                      {layer.ingredients.slice(0, 3).join(", ")}
                    </span>
                  ) : null}
                </div>
                <span
                  title={macroStyle.label}
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold leading-none ${macroStyle.badge}`}
                >
                  {layer.macro}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function ExplodableDish3D({
  recipe,
  className,
}: {
  recipe: Recipe;
  className?: string;
}) {
  const layers = useMemo(() => buildRecipeLayers(recipe), [recipe]);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() =>
    isWebGLSupported(),
  );
  const [sliderPct, setSliderPct] = useState<number>(0);
  const [isExplodedTarget, setIsExplodedTarget] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);

  const targetExplosionRef = useRef<number>(0);
  const currentExplosionRef = useRef<number>(0);
  const isScrubbingRef = useRef<boolean>(false);
  const isUserOrbitingRef = useRef<boolean>(false);
  const lastReportedPctRef = useRef<number>(0);

  const dishRootRef = useRef<THREE.Group | null>(null);
  const layerEntriesRef = useRef<LayerEntry[]>([]);
  const maxExplodedYRef = useRef<number>(1.8);

  // Sync Three.js scene lifecycle
  useEffect(() => {
    if (!webglAvailable) return;
    const host = canvasHostRef.current;
    const viewport = viewportRef.current;
    if (!host || !viewport) return;

    const reducedMotion = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglAvailable(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 2.75, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 3.0;
    controls.maxDistance = 8.5;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(0, 0.55, 0);
    controls.update();

    const handleControlStart = () => {
      isUserOrbitingRef.current = true;
    };
    const handleControlEnd = () => {
      isUserOrbitingRef.current = false;
    };
    controls.addEventListener("start", handleControlStart);
    controls.addEventListener("end", handleControlEnd);

    // Warm studio culinary lighting
    const hemiLight = new THREE.HemisphereLight(0xfff6e8, 0x26211d, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.65);
    keyLight.position.set(4.5, 7.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x86efac, 0.65);
    rimLight.position.set(-5.0, 4.0, -4.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xfde68a, 0.45);
    fillLight.position.set(0, -1.5, 4.5);
    scene.add(fillLight);

    // Subtle tabletop shadow disc
    const shadowGeo = new THREE.CircleGeometry(1.55, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.34;
    scene.add(shadowDisc);

    const dishRoot = new THREE.Group();
    scene.add(dishRoot);
    dishRootRef.current = dishRoot;

    // ResizeObserver for responsive container sizing
    let viewWidth = width;
    let viewHeight = height;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.round(entry.contentRect.width), 1);
      const nextH = Math.max(Math.round(entry.contentRect.height), 1);
      if (nextW === viewWidth && nextH === viewHeight) return;
      viewWidth = nextW;
      viewHeight = nextH;
      camera.aspect = viewWidth / viewHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(viewWidth, viewHeight, false);
    });
    resizeObserver.observe(viewport);

    // Animation loop
    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;
    const anchorVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      elapsed += dt;

      // Smoothly interpolate explosion factor
      const target = targetExplosionRef.current;
      let progress = currentExplosionRef.current;
      if (reducedMotion || isScrubbingRef.current) {
        progress = target;
      } else {
        const speed = 1 - Math.exp(-7.5 * dt);
        progress += (target - progress) * speed;
        if (Math.abs(target - progress) < 0.0015) {
          progress = target;
        }
      }
      currentExplosionRef.current = progress;

      // Keep slider UI in sync during 1-tap animation without excessive renders
      if (!isScrubbingRef.current) {
        const roundedPct = Math.round(progress * 100);
        if (roundedPct !== lastReportedPctRef.current) {
          lastReportedPctRef.current = roundedPct;
          setSliderPct(roundedPct);
        }
      }

      // Gentle turntable rotation when idle
      if (!reducedMotion && !isUserOrbitingRef.current && dishRootRef.current) {
        dishRootRef.current.rotation.y += dt * 0.26;
      }

      // Smoothly adjust OrbitControls target Y so exploded stack stays framed
      const targetCenterY = THREE.MathUtils.lerp(
        0.48,
        Math.max(0.85, maxExplodedYRef.current * 0.48),
        progress,
      );
      controls.target.y += (targetCenterY - controls.target.y) * Math.min(1, dt * 8);
      controls.update();

      // Interpolate each dish layer's vertical position + subtle floating bob
      const entries = layerEntriesRef.current;
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        if (!entry) continue;
        const { spec, group } = entry;
        const baseY = THREE.MathUtils.lerp(spec.baseY, spec.explodedY, progress);
        const bob =
          !reducedMotion && progress > 0.05
            ? Math.sin(elapsed * 1.9 + i * 1.15) * 0.032 * progress
            : 0;
        group.position.y = baseY + bob;
      }

      scene.updateMatrixWorld(true);
      renderer.render(scene, camera);

      // Project layer anchors to 2D container coordinates for callout badges
      const showLabels = progress > 0.2;
      const labelAlpha = showLabels
        ? Math.min(1, (progress - 0.2) / 0.22)
        : 0;

      const leftItems: ProjectedItem[] = [];
      const rightItems: ProjectedItem[] = [];

      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        if (!entry) continue;
        const { group, side } = entry;
        anchorVec.set(0, 0.05, 0);
        group.localToWorld(anchorVec);
        anchorVec.project(camera);

        const inFront = anchorVec.z >= -1 && anchorVec.z <= 1;
        const px = (anchorVec.x * 0.5 + 0.5) * viewWidth;
        const py = (-anchorVec.y * 0.5 + 0.5) * viewHeight;

        const item: ProjectedItem = {
          index: i,
          anchorX: px,
          anchorY: py,
          badgeY: py,
          visible: showLabels && inFront,
        };
        if (side === "left") {
          leftItems.push(item);
        } else {
          rightItems.push(item);
        }
      }

      const minGap = 40;
      const minY = 26;
      const maxY = Math.max(minY + 10, viewHeight - 28);
      resolveVerticalCollisions(leftItems, minGap, minY, maxY);
      resolveVerticalCollisions(rightItems, minGap, minY, maxY);

      const allProjected = [...leftItems, ...rightItems];
      const badgeEdgeInset = Math.min(124, Math.max(88, viewWidth * 0.34));

      for (const item of allProjected) {
        const badgeEl = badgeRefs.current[item.index];
        const lineEl = lineRefs.current[item.index];
        const dotEl = dotRefs.current[item.index];
        const entry = entries[item.index];
        if (!entry) continue;

        if (!item.visible) {
          if (badgeEl) badgeEl.style.opacity = "0";
          if (lineEl) lineEl.style.opacity = "0";
          if (dotEl) dotEl.style.opacity = "0";
          continue;
        }

        const isLeft = entry.side === "left";
        if (badgeEl) {
          badgeEl.style.opacity = labelAlpha.toFixed(3);
          badgeEl.style.transform = `translate3d(0, ${Math.round(item.badgeY)}px, 0) translateY(-50%)`;
        }

        const lineEndX = isLeft
          ? badgeEdgeInset
          : Math.max(badgeEdgeInset, viewWidth - badgeEdgeInset);

        if (lineEl) {
          lineEl.setAttribute("x1", item.anchorX.toFixed(1));
          lineEl.setAttribute("y1", item.anchorY.toFixed(1));
          lineEl.setAttribute("x2", lineEndX.toFixed(1));
          lineEl.setAttribute("y2", item.badgeY.toFixed(1));
          lineEl.style.opacity = (labelAlpha * 0.7).toFixed(3);
        }

        if (dotEl) {
          dotEl.setAttribute("cx", item.anchorX.toFixed(1));
          dotEl.setAttribute("cy", item.anchorY.toFixed(1));
          dotEl.style.opacity = labelAlpha.toFixed(3);
        }
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", handleControlStart);
      controls.removeEventListener("end", handleControlEnd);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      dishRootRef.current = null;
      layerEntriesRef.current = [];
    };
  }, [webglAvailable]);

  // Populate or rebuild the bowl & dish layers whenever the recipe changes
  useEffect(() => {
    const dishRoot = dishRootRef.current;
    if (!webglAvailable || !dishRoot) return;

    // Dispose previous recipe meshes
    while (dishRoot.children.length > 0) {
      const child = dishRoot.children[0];
      if (!child) break;
      dishRoot.remove(child);
      disposeObject3D(child);
    }

    const bowl = createCeramicBowlMesh();
    dishRoot.add(bowl);

    const nextEntries: LayerEntry[] = layers.map(
      (spec: DishLayerSpec, idx: number) => {
        const group = createDishLayerMesh(spec);
        const progress = currentExplosionRef.current;
        group.position.y = THREE.MathUtils.lerp(
          spec.baseY,
          spec.explodedY,
          progress,
        );
        dishRoot.add(group);
        return {
          spec,
          group,
          side: idx % 2 === 0 ? "left" : "right",
        };
      },
    );

    layerEntriesRef.current = nextEntries;
    maxExplodedYRef.current = layers.reduce(
      (maxY: number, spec: DishLayerSpec) => Math.max(maxY, spec.explodedY),
      1.6,
    );
  }, [layers, webglAvailable]);

  if (!webglAvailable) {
    return (
      <DishFallback2D recipe={recipe} layers={layers} className={className} />
    );
  }

  const handleToggleExplode = () => {
    const nextExploded = !isExplodedTarget;
    setIsExplodedTarget(nextExploded);
    isScrubbingRef.current = false;
    targetExplosionRef.current = nextExploded ? 1 : 0;
  };

  const handleSliderChange = (value: number) => {
    const clamped = Math.max(0, Math.min(100, value));
    isScrubbingRef.current = true;
    setSliderPct(clamped);
    lastReportedPctRef.current = clamped;
    targetExplosionRef.current = clamped / 100;
    setIsExplodedTarget(clamped >= 50);
  };

  const handleSliderRelease = () => {
    isScrubbingRef.current = false;
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950 ${className ?? ""}`}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      {/* 3D Viewport + Floating Callouts */}
      <div
        ref={viewportRef}
        className="relative h-64 w-full select-none overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(47,133,90,0.16)_0%,_rgba(28,25,23,0.92)_62%,_rgba(18,17,16,1)_100%)] sm:h-72"
      >
        <div
          ref={canvasHostRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D layers of ${recipe.title}`}
        />

        {/* SVG Leader Lines + Anchor Dots */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {layers.map((layer: DishLayerSpec, idx: number) => {
            const macroStyle = getMacroStyle(layer.macro);
            return (
              <g key={layer.id}>
                <line
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  stroke={macroStyle.dot}
                  strokeWidth="1.25"
                  strokeDasharray="2.5 2.5"
                  style={{ opacity: 0, transition: "opacity 120ms ease" }}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  r="3"
                  fill={macroStyle.dot}
                  stroke="#121110"
                  strokeWidth="1"
                  style={{ opacity: 0, transition: "opacity 120ms ease" }}
                />
              </g>
            );
          })}
        </svg>

        {/* Alternating Left / Right Floating Layer Badges */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {layers.map((layer: DishLayerSpec, idx: number) => {
            const isLeft = idx % 2 === 0;
            const macroStyle = getMacroStyle(layer.macro);
            const ingredientSummary =
              layer.ingredients.slice(0, 2).join(", ") || layer.kind;

            return (
              <div
                key={layer.id}
                ref={(el) => {
                  badgeRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
                className={`absolute top-0 max-w-[126px] rounded-lg border border-white/15 bg-black/75 px-2 py-1 shadow-lg backdrop-blur-md transition-opacity duration-150 ${
                  isLeft ? "left-2" : "right-2"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {layer.label}
                  </span>
                  <span
                    title={macroStyle.label}
                    className={`shrink-0 rounded border px-1 py-0.5 text-[9px] font-bold leading-none ${macroStyle.badge}`}
                  >
                    {layer.macro}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] leading-tight text-slate-300">
                  {ingredientSummary}
                </p>
              </div>
            );
          })}
        </div>

        {/* Subtle Orbit Hint */}
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 text-[10px] font-medium text-slate-300 backdrop-blur-sm">
          Drag to orbit • {layers.length} layers
        </span>
      </div>

      {/* Interactive Controls Bar: 1-Tap Explode + 0-100% Scrub Slider */}
      <div className="flex items-center gap-2.5 border-t border-slate-800/90 bg-slate-900/95 px-3 py-2">
        <button
          type="button"
          onClick={handleToggleExplode}
          className={
            isExplodedTarget
              ? "shrink-0 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
              : "shrink-0 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-400"
          }
        >
          {isExplodedTarget ? "Assemble" : "Explode Layers"}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            type="range"
            min={0}
            max={100}
            value={sliderPct}
            aria-label="Layer explosion percentage"
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            onPointerUp={handleSliderRelease}
            onMouseUp={handleSliderRelease}
            onTouchEnd={handleSliderRelease}
            className="h-1.5 w-full cursor-pointer accent-emerald-400"
          />
          <span className="w-8 shrink-0 text-right text-[11px] font-semibold text-slate-300 tabular-nums">
            {sliderPct}%
          </span>
        </div>
      </div>
    </div>
  );
}
