import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createCookingRig } from "./cookingRig";
import { createFracturedScenePlate } from "./fractureMesh";

export interface FrameTelemetry {
  progress: number;
  isMobile: boolean;
  dealScreen: { x: number; y: number; visible: boolean };
  pantryScreen: { x: number; y: number; visible: boolean };
}

interface LandingCanvasProps {
  targetProgressRef: React.MutableRefObject<number>;
  onFrame?: (telemetry: FrameTelemetry) => void;
  onReady?: () => void;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function LandingCanvas({
  targetProgressRef,
  onFrame,
  onReady,
}: LandingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onFrameRef = useRef(onFrame);
  const onReadyRef = useRef(onReady);
  onFrameRef.current = onFrame;
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(new THREE.Color("#05080f"), 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#05080f", 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );

    // Warm food lighting + electric teal & amber kitchen accents
    const ambient = new THREE.AmbientLight("#1e293b", 1.15);
    scene.add(ambient);

    const warmKey = new THREE.DirectionalLight("#ffb35c", 2.6);
    warmKey.position.set(2.5, 5.5, 6.0);
    scene.add(warmKey);

    const tealRim = new THREE.PointLight("#14f1d9", 5.5, 28, 1.4);
    tealRim.position.set(-4.5, 2.0, -9.0);
    scene.add(tealRim);

    const amberRim = new THREE.PointLight("#ff8a1f", 6.0, 28, 1.4);
    amberRim.position.set(4.2, -1.2, -12.0);
    scene.add(amberRim);

    // Subtle 3D dark kitchen architectural grid lines along floor/ceiling corridor
    const gridHelper = new THREE.GridHelper(44, 44, "#0d9488", "#0f172a");
    gridHelper.position.set(0, -2.95, -14);
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    scene.add(gridHelper);

    // Load the 3 consistent Chef Elon & food plates
    const loader = new THREE.TextureLoader();
    let readyCount = 0;
    const markTexLoaded = () => {
      readyCount += 1;
      if (readyCount === 3) {
        onReadyRef.current?.();
      }
    };

    const loadPlateTex = (url: string) => {
      const tex = loader.load(url, markTexLoaded, undefined, markTexLoaded);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      return tex;
    };

    const tex1 = loadPlateTex("/landing/scene1-groceries.png");
    const tex2 = loadPlateTex("/landing/scene2-sear.png");
    const tex3 = loadPlateTex("/landing/scene3-reveal.png");

    // Plate 1: Groceries (z = 0)
    const plate1 = createFracturedScenePlate(tex1, {
      width: 9.2,
      height: 5.18,
      cols: 14,
      rows: 9,
      accentMix: 0.28, // electric-teal forward cracks
    });
    plate1.mesh.position.set(0, 0, 0);
    scene.add(plate1.mesh);

    // Plate 2: Sizzling Pan Close-up (z = -15.5)
    const plate2 = createFracturedScenePlate(tex2, {
      width: 9.6,
      height: 5.4,
      cols: 15,
      rows: 9,
      accentMix: 0.78, // fiery amber forward cracks
    });
    plate2.mesh.position.set(0, -0.1, -15.5);
    scene.add(plate2.mesh);

    // Plate 3: The Reveal — Chef Elon holding lunchbox + 3 portions on counter (z = -28)
    const plate3 = createFracturedScenePlate(tex3, {
      width: 9.4,
      height: 5.29,
      cols: 12,
      rows: 8,
      accentMix: 0.5,
    });
    plate3.mesh.position.set(0, 0, -28.0);
    scene.add(plate3.mesh);

    // 3D DNA Helix + Skillet + Spark Burst + Volumetric Steam
    const cookingRig = createCookingRig();
    scene.add(cookingRig.group);

    // 3D glowing ring markers in Scene 1 on chicken deal & pantry rice
    const makeAnchorRing = (hex: string) => {
      const g = new THREE.Group();
      const rGeo = new THREE.RingGeometry(0.11, 0.155, 32);
      const rMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex),
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dGeo = new THREE.CircleGeometry(0.055, 20);
      const dMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ffffff"),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      g.add(new THREE.Mesh(rGeo, rMat), new THREE.Mesh(dGeo, dMat));
      scene.add(g);
      return {
        group: g,
        setOpacity(o: number, pulse: number) {
          rMat.opacity = o * 0.85;
          dMat.opacity = o;
          g.scale.setScalar(1 + pulse * 0.18);
          g.visible = o > 0.01;
        },
        dispose() {
          rGeo.dispose();
          rMat.dispose();
          dGeo.dispose();
          dMat.dispose();
        },
      };
    };

    // World-space anchor beside the chicken fillets on the cutting board (Scene 1)
    const dealWorldPos = new THREE.Vector3(-0.92, -1.48, 0.16);
    // World-space anchor beside the glass rice jar in the pantry (Scene 1)
    const pantryWorldPos = new THREE.Vector3(-2.62, -0.46, 0.12);

    const dealMarker = makeAnchorRing("#14f1d9");
    dealMarker.group.position.copy(dealWorldPos);

    const pantryMarker = makeAnchorRing("#f59e0b");
    pantryMarker.group.position.copy(pantryWorldPos);

    // Responsive sizing & portrait FOV compensation
    let isMobile = window.innerWidth < 768;
    const updateViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      isMobile = w < 768;
      const aspect = w / Math.max(h, 1);
      // Widen FOV smoothly on tall portrait screens so Chef Elon & counter stay framed
      camera.fov = aspect < 1 ? THREE.MathUtils.clamp(52 / Math.max(aspect, 0.52), 54, 76) : 45;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);

    // Subtle pointer parallax on desktop
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Continuous camera spline & lookAt spline across all 3 scenes
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    let smoothedProgress = targetProgressRef.current;
    const clock = new THREE.Clock();
    let rafId = 0;

    const projectToScreen = (world: THREE.Vector3) => {
      projVec.copy(world).project(camera);
      const x = (projVec.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
      const visible = projVec.z > 0 && projVec.z < 1;
      return { x, y, visible };
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Damped inertial scroll scrub (faster response on mobile, silky cinema weight on desktop)
      const damping = isMobile ? 11.5 : 7.5;
      smoothedProgress = THREE.MathUtils.lerp(
        smoothedProgress,
        targetProgressRef.current,
        1 - Math.exp(-damping * dt)
      );
      const p = THREE.MathUtils.clamp(smoothedProgress, 0, 1);

      pointer.x = THREE.MathUtils.lerp(pointer.x, pointer.targetX, 0.06);
      pointer.y = THREE.MathUtils.lerp(pointer.y, pointer.targetY, 0.06);

      // -----------------------------------------------------------------------
      // Continuous 3-Scene Camera Choreography
      // -----------------------------------------------------------------------
      if (p < 0.26) {
        // BEAT 1: Push in from kitchen overview toward Chef Elon, chicken & broccoli on counter
        const t = smoothstep(0.0, 0.26, p);
        const startZ = isMobile ? 6.8 : 6.15;
        const endZ = isMobile ? 4.85 : 4.15;
        camPos.set(
          THREE.MathUtils.lerp(0.0, -0.22, t),
          THREE.MathUtils.lerp(0.12, -0.34, t),
          THREE.MathUtils.lerp(startZ, endZ, t)
        );
        camLook.set(
          THREE.MathUtils.lerp(0.0, -0.28, t),
          THREE.MathUtils.lerp(-0.05, -0.58, t),
          0
        );
      } else if (p < 0.53) {
        // BEAT 2A: Fly through shattering Plate 1, follow twisting DNA helix down toward skillet
        const t = smoothstep(0.26, 0.53, p);
        const curveX = Math.sin(t * Math.PI) * (isMobile ? 0.35 : 0.75);
        camPos.set(
          THREE.MathUtils.lerp(-0.22, 0.0, t) + curveX,
          THREE.MathUtils.lerp(-0.34, 0.38, Math.sin(t * Math.PI * 0.85)),
          THREE.MathUtils.lerp(isMobile ? 4.85 : 4.15, -9.85, t)
        );
        camLook.set(
          THREE.MathUtils.lerp(-0.28, 0.0, t),
          THREE.MathUtils.lerp(-0.58, -0.82, t),
          THREE.MathUtils.lerp(0, -13.2, t)
        );
      } else if (p < 0.70) {
        // BEAT 2B: Carried by spark burst into sizzling pan close-up (Plate 2 at z = -15.5)
        const t = smoothstep(0.53, 0.70, p);
        // Sharp kinetic impact shake right as ingredients hit pan (p ~ 0.53..0.57)
        const impact = Math.exp(-Math.pow((p - 0.535) / 0.022, 2));
        const shakeX = Math.sin(elapsed * 46) * 0.065 * impact;
        const shakeY = Math.cos(elapsed * 53) * 0.055 * impact;

        const closeZ = isMobile ? -9.6 : -10.35;
        const settleZ = isMobile ? -10.3 : -11.05;
        camPos.set(
          shakeX,
          THREE.MathUtils.lerp(0.05, -0.12, t) + shakeY,
          THREE.MathUtils.lerp(closeZ, settleZ, t)
        );
        camLook.set(0, -0.15, -15.5);
      } else {
        // BEAT 3: Break through Plate 2 & clearing steam -> PULL BACK to Chef Elon holding lunchbox!
        const t = smoothstep(0.70, 0.90, p);
        const startPullZ = isMobile ? -24.1 : -24.4; // Close on the steaming lunchbox first
        const endPullZ = isMobile ? -21.2 : -22.05;  // Pull back to full hero pose + 3 boxes on counter
        camPos.set(
          0,
          THREE.MathUtils.lerp(-0.35, -0.04, t),
          THREE.MathUtils.lerp(startPullZ, endPullZ, t)
        );
        camLook.set(
          0,
          THREE.MathUtils.lerp(-0.42, -0.08, t),
          -28.0
        );
      }

      // Apply subtle pointer parallax to camera
      camera.position.set(
        camPos.x + pointer.x * 0.16,
        camPos.y + pointer.y * 0.11,
        camPos.z
      );
      camera.lookAt(camLook.x + pointer.x * 0.06, camLook.y + pointer.y * 0.05, camLook.z);

      // -----------------------------------------------------------------------
      // Update Fractured 3D Scene Plates
      // -----------------------------------------------------------------------
      // Plate 1: intact 0..0.24, shatters 0.24..0.37
      const frac1 = smoothstep(0.24, 0.37, p);
      const op1 = 1 - smoothstep(0.34, 0.39, p);
      plate1.setProgress(frac1, op1, elapsed, pointer.x, pointer.y);

      // Plate 2: fades in right inside the spark burst (0.495..0.54), shatters 0.66..0.78
      const frac2 = smoothstep(0.66, 0.78, p);
      const op2 = smoothstep(0.495, 0.545, p) * (1 - smoothstep(0.75, 0.80, p));
      plate2.setProgress(frac2, op2, elapsed, pointer.x, pointer.y);

      // Plate 3: emerges behind clearing steam (0.71..0.80) and stays rock-solid at 1.0
      const op3 = smoothstep(0.71, 0.81, p);
      plate3.setProgress(0, op3, elapsed, pointer.x, pointer.y);

      // Scene 1 world-anchored 3D markers (chicken deal + pantry rice)
      const s1HudVis = smoothstep(0.05, 0.11, p) * (1 - smoothstep(0.22, 0.26, p));
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.4);
      dealMarker.setOpacity(s1HudVis, pulse);
      pantryMarker.setOpacity(s1HudVis, 1 - pulse);

      // Update 3D DNA Helix, Skillet, Sparks & Steam
      cookingRig.update(p, elapsed);

      renderer.render(scene, camera);

      // Emit telemetry for zero-rerender HUD positioning
      onFrameRef.current?.({
        progress: p,
        isMobile,
        dealScreen: projectToScreen(dealWorldPos),
        pantryScreen: projectToScreen(pantryWorldPos),
      });
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("pointermove", onPointerMove);
      plate1.dispose();
      plate2.dispose();
      plate3.dispose();
      tex1.dispose();
      tex2.dispose();
      tex3.dispose();
      dealMarker.dispose();
      pantryMarker.dispose();
      cookingRig.dispose();
      gridHelper.geometry.dispose();
      (gridHelper.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [targetProgressRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-dvh w-screen overflow-hidden bg-[#05080f]"
      aria-hidden="true"
    />
  );
}
