import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createCookingRig } from "./cookingRig";
import { createFracturedScenePlate } from "./fractureMesh";

export interface FrameTelemetry {
  progress: number;
  isMobile: boolean;
  dealScreen: { x: number; y: number; visible: boolean };
  pantryScreen: { x: number; y: number; visible: boolean };
  broccoliScreen: { x: number; y: number; visible: boolean };
}

interface LandingCanvasProps {
  theme?: "light" | "dark";
  targetProgressRef: React.MutableRefObject<number>;
  resetProgressRef?: React.MutableRefObject<number>;
  onFrame?: (telemetry: FrameTelemetry) => void;
  onReady?: () => void;
  onUnavailable?: () => void;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function LandingCanvas({
  theme = "light",
  targetProgressRef,
  resetProgressRef,
  onFrame,
  onReady,
  onUnavailable,
}: LandingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const onFrameRef = useRef(onFrame);
  const onReadyRef = useRef(onReady);
  const onUnavailableRef = useRef(onUnavailable);
  onFrameRef.current = onFrame;
  onReadyRef.current = onReady;
  onUnavailableRef.current = onUnavailable;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Renderer setup
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      onUnavailableRef.current?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const themeBackground = () => themeRef.current === "light" ? "#ede6d8" : "#0a1118";
    renderer.setClearColor(new THREE.Color(themeBackground()), 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeBackground(), 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );

    // Warm food lighting + electric teal & amber kitchen accents
    const ambient = new THREE.AmbientLight("#1e293b", 1.15);
    scene.add(ambient);
    const skyFill = new THREE.HemisphereLight("#e6f4ff", "#755334", 1.0);
    scene.add(skyFill);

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

    // Four matched scene plates, each with a separately authored daylight version.
    const loader = new THREE.TextureLoader();
    let readyCount = 0;
    const markTexLoaded = () => {
      readyCount += 1;
      if (readyCount === 8) {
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
    const tex1Light = loadPlateTex("/landing/scene1-groceries-light.png");
    const tex2Light = loadPlateTex("/landing/scene2-sear-light.png");
    const tex3Light = loadPlateTex("/landing/scene3-reveal-light.png");
    const seasoningTexture = loadPlateTex("/landing/scene-season.png");
    const seasoningTextureLight = loadPlateTex("/landing/scene-season-light.png");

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

    // Seasoning interlude: the Salt Bae-inspired flourish, after the one-pan close-up.
    const seasoningPlate = createFracturedScenePlate(seasoningTexture, {
      width: 9.6, height: 5.4, cols: 14, rows: 9, accentMix: 0.65,
    });
    seasoningPlate.mesh.position.set(0, 0, -24);
    scene.add(seasoningPlate.mesh);

    // Final reveal: Chef Elon holding a lunchbox, with three portions on the counter.
    const plate3 = createFracturedScenePlate(tex3, {
      width: 9.4,
      height: 5.29,
      cols: 12,
      rows: 8,
      accentMix: 0.5,
    });
    plate3.mesh.position.set(0, 0, -37.0);
    scene.add(plate3.mesh);

    // 3D DNA Helix + Skillet + Spark Burst + Volumetric Steam
    const cookingRig = createCookingRig();
    scene.add(cookingRig.group);

    // 3D glowing ring markers in Scene 1 on chicken deal & pantry rice
    const makeAnchorRing = (hex: string) => {
      const g = new THREE.Group();
      const rGeo = new THREE.RingGeometry(0.085, 0.098, 48);
      const rMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex),
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dGeo = new THREE.CircleGeometry(0.022, 24);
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
    const broccoliWorldPos = new THREE.Vector3(0.72, -0.70, 0.18);

    const dealMarker = makeAnchorRing("#14f1d9");
    dealMarker.group.position.copy(dealWorldPos);

    const pantryMarker = makeAnchorRing("#f59e0b");
    pantryMarker.group.position.copy(pantryWorldPos);
    const broccoliMarker = makeAnchorRing("#b4e68d");
    broccoliMarker.group.position.copy(broccoliWorldPos);

    // Responsive sizing & portrait FOV compensation
    let isMobile = window.innerWidth < 768;
    let viewportFov = camera.fov;
    const updateViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      isMobile = w < 768;
      const aspect = w / Math.max(h, 1);
      // Widen FOV smoothly on tall portrait screens so Chef Elon & counter stay framed
      camera.fov = aspect < 1 ? THREE.MathUtils.clamp(52 / Math.max(aspect, 0.52), 54, 76) : 45;
      viewportFov = camera.fov;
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
    let resetVersion = resetProgressRef?.current;
    const clock = new THREE.Clock();
    let rafId = 0;
    let renderedTheme: "light" | "dark" | undefined;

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
      if (resetVersion !== resetProgressRef?.current) {
        resetVersion = resetProgressRef?.current;
        smoothedProgress = targetProgressRef.current;
        pointer.x = pointer.y = pointer.targetX = pointer.targetY = 0;
      }
      if (renderedTheme !== themeRef.current) {
        renderedTheme = themeRef.current;
        renderer.setClearColor(themeBackground(), 1);
        scene.fog?.color.set(themeBackground());
        gridMat.opacity = renderedTheme === "light" ? 0 : 0.12;
        ambient.intensity = renderedTheme === "light" ? 1.7 : 1.4;
        skyFill.intensity = renderedTheme === "light" ? 1.6 : 0.8;
        warmKey.color.set(renderedTheme === "light" ? "#fff1db" : "#ffd0a0");
        warmKey.intensity = renderedTheme === "light" ? 3.0 : 2.8;
        tealRim.intensity = renderedTheme === "light" ? 2.8 : 4.5;
        amberRim.intensity = renderedTheme === "light" ? 3.0 : 4.5;
        plate1.setDaylight(renderedTheme === "light");
        plate2.setDaylight(renderedTheme === "light");
        plate3.setDaylight(renderedTheme === "light");
        seasoningPlate.setDaylight(renderedTheme === "light");
        plate1.setTexture(renderedTheme === "light" ? tex1Light : tex1);
        plate2.setTexture(renderedTheme === "light" ? tex2Light : tex2);
        plate3.setTexture(renderedTheme === "light" ? tex3Light : tex3);
        seasoningPlate.setTexture(renderedTheme === "light" ? seasoningTextureLight : seasoningTexture);
      }

      // Damped inertial scroll scrub (faster response on mobile, silky cinema weight on desktop)
      const damping = isMobile ? 11.5 : 7.5;
      smoothedProgress = THREE.MathUtils.lerp(
        smoothedProgress,
        targetProgressRef.current,
        1 - Math.exp(-damping * dt)
      );
      const p = THREE.MathUtils.clamp(smoothedProgress, 0, 1);
      const composedFov = isMobile
        ? THREE.MathUtils.lerp(viewportFov, 88, smoothstep(0.91, 0.99, p))
        : viewportFov;
      if (Math.abs(camera.fov - composedFov) > 0.01) {
        camera.fov = composedFov;
        camera.updateProjectionMatrix();
      }

      pointer.x = THREE.MathUtils.lerp(pointer.x, pointer.targetX, 0.06);
      pointer.y = THREE.MathUtils.lerp(pointer.y, pointer.targetY, 0.06);

      // -----------------------------------------------------------------------
      // Continuous four-scene camera choreography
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
      } else if (p < 0.66) {
        // BEAT 2B: Carried by spark burst into sizzling pan close-up (Plate 2 at z = -15.5)
        const t = smoothstep(0.53, 0.66, p);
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
      } else if (p < 0.84) {
        // Fly through the pan plate, settle on the seasoning pose, then gently push in.
        const travel = smoothstep(0.66, 0.735, p);
        const pushIn = smoothstep(0.735, 0.84, p);
        const searZ = isMobile ? -10.3 : -11.05;
        const seasoningZ = isMobile ? -17.3 : -17.0;
        camPos.set(0, THREE.MathUtils.lerp(-0.12, 0, travel), THREE.MathUtils.lerp(searZ, seasoningZ, travel) - pushIn * 0.3);
        camLook.set(0, THREE.MathUtils.lerp(-0.15, -0.08, travel), THREE.MathUtils.lerp(-15.5, -24, travel));
      } else {
        // Travel from the finishing flourish through the steam, then reveal the lunchboxes.
        const travel = smoothstep(0.84, 0.92, p);
        const pullBack = smoothstep(0.92, 0.995, p);
        const seasoningZ = isMobile ? -17.6 : -17.3;
        const closeZ = isMobile ? -33.1 : -33.4;
        const endZ = isMobile ? -30.2 : -30.45;
        camPos.set(
          0,
          THREE.MathUtils.lerp(0, -0.35, travel) + 0.31 * pullBack,
          THREE.MathUtils.lerp(seasoningZ, closeZ, travel) + (endZ - closeZ) * pullBack
        );
        camLook.set(
          0,
          THREE.MathUtils.lerp(-0.08, -0.42, travel) + 0.34 * pullBack,
          THREE.MathUtils.lerp(-24, -37.0, travel)
        );
      }

      // Reserve space for the intro above the subject, and the final card below it.
      const mobileFraming = isMobile
        ? (window.innerHeight < 700 ? 2.7 : 1.65) * (1 - smoothstep(0.04, 0.18, p)) - 2.3 * smoothstep(0.91, 0.99, p)
        : 0;

      // Apply subtle pointer parallax to camera
      camera.position.set(
        camPos.x + pointer.x * 0.16,
        camPos.y + pointer.y * 0.11 + mobileFraming,
        camPos.z
      );
      camera.lookAt(camLook.x + pointer.x * 0.06, camLook.y + pointer.y * 0.05 + mobileFraming, camLook.z);

      // -----------------------------------------------------------------------
      // Update Fractured 3D Scene Plates
      // -----------------------------------------------------------------------
      // Plate 1: intact 0..0.24, shatters 0.24..0.37
      const frac1 = smoothstep(0.24, 0.37, p);
      const op1 = 1 - smoothstep(0.34, 0.39, p);
      plate1.setProgress(frac1, op1, elapsed, pointer.x, pointer.y);

      // Pan close-up breaks apart into the seasoning interlude.
      const frac2 = smoothstep(0.65, 0.735, p);
      const op2 = smoothstep(0.495, 0.545, p) * (1 - smoothstep(0.72, 0.76, p));
      plate2.setProgress(frac2, op2, elapsed, pointer.x, pointer.y);

      const seasoningOpacity = smoothstep(0.69, 0.745, p) * (1 - smoothstep(0.89, 0.92, p));
      seasoningPlate.setProgress(smoothstep(0.83, 0.90, p), seasoningOpacity, elapsed, pointer.x, pointer.y);

      // Final plate emerges through the steam, and stays still while the CTA is read.
      const op3 = smoothstep(0.87, 0.94, p);
      plate3.setProgress(0, op3, elapsed, pointer.x, pointer.y);

      // Scene 1 world-anchored 3D markers (chicken deal + pantry rice)
      const s1HudVis = smoothstep(0.05, 0.11, p) * (1 - smoothstep(0.22, 0.26, p));
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.4);
      dealMarker.setOpacity(s1HudVis, pulse);
      pantryMarker.setOpacity(s1HudVis, 1 - pulse);
      broccoliMarker.setOpacity(s1HudVis, pulse * 0.7);

      // Update 3D DNA Helix, Skillet, Sparks & Steam
      cookingRig.update(p, elapsed);

      renderer.render(scene, camera);

      // Emit telemetry for zero-rerender HUD positioning
      onFrameRef.current?.({
        progress: p,
        isMobile,
        dealScreen: projectToScreen(dealWorldPos),
        pantryScreen: projectToScreen(pantryWorldPos),
        broccoliScreen: projectToScreen(broccoliWorldPos),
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
      seasoningPlate.dispose();
      tex1.dispose();
      tex2.dispose();
      tex3.dispose();
      tex1Light.dispose();
      tex2Light.dispose();
      tex3Light.dispose();
      seasoningTexture.dispose();
      seasoningTextureLight.dispose();
      dealMarker.dispose();
      pantryMarker.dispose();
      broccoliMarker.dispose();
      cookingRig.dispose();
      gridHelper.geometry.dispose();
      (gridHelper.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [targetProgressRef, resetProgressRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-dvh w-screen overflow-hidden"
      style={{ background: theme === "light" ? "#ede6d8" : "#0a1118" }}
      aria-hidden="true"
    />
  );
}
