import * as THREE from "three";

export interface CookingRigHandle {
  group: THREE.Group;
  update: (scrollProgress: number, time: number) => void;
  dispose: () => void;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Builds the 3D Scene 2 & transition centerpiece:
 *  - Two 3D ingredient streams (chicken medallions + broccoli florets) twisting
 *    in a DNA double helix with electric-teal & warm-amber energy ribbons/rungs
 *  - A hot 3D cast-iron skillet over a glowing induction burner ring
 *  - A 520-particle GPU spark explosion + shockwave ring when the streams collide
 *  - Volumetric shader steam clouds that billow up and part to reveal Scene 3
 *  - Subtle ambient floating kitchen embers/motes across all 3 scenes
 */
export function createCookingRig(): CookingRigHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // ---------------------------------------------------------------------------
  // 1. Ambient Kitchen Floating Motes (tie all 3 scenes into one continuous space)
  // ---------------------------------------------------------------------------
  const moteCount = 220;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3 + 0] = (Math.random() - 0.5) * 14;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    motePos[i * 3 + 2] = 4 - Math.random() * 46;
    moteSeed[i] = Math.random();
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(moteSeed, 1));
  const moteMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime;
      varying float vSeed;
      varying float vAlpha;
      void main() {
        vSeed = aSeed;
        vec3 p = position;
        p.y += sin(uTime * (0.4 + aSeed * 0.6) + aSeed * 12.0) * 0.28;
        p.x += cos(uTime * 0.35 + aSeed * 9.0) * 0.22;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = -mv.z;
        vAlpha = (1.0 - smoothstep(4.0, 26.0, dist)) * smoothstep(0.6, 2.5, dist) * 0.55;
        gl_PointSize = clamp((18.0 + aSeed * 22.0) / max(dist, 1.0), 1.5, 9.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vSeed;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float soft = pow(max(0.0, 1.0 - d), 2.4);
        vec3 teal = vec3(0.08, 0.95, 0.85);
        vec3 amber = vec3(1.0, 0.62, 0.18);
        vec3 col = mix(amber, teal, step(0.62, vSeed));
        gl_FragColor = vec4(col, soft * vAlpha);
      }
    `,
  });
  disposables.push(moteGeo, moteMat);
  group.add(new THREE.Points(moteGeo, moteMat));

  // ---------------------------------------------------------------------------
  // 2. 3D DNA Double Helix of Ingredients (Chicken Stream + Broccoli Stream)
  // ---------------------------------------------------------------------------
  const helixGroup = new THREE.Group();
  group.add(helixGroup);

  const pairCount = 26;
  const zStart = -2.4;
  const zEnd = -12.35; // Converges right above skillet at z = -12.8

  // Shared geometries & materials for appetising 3D chicken & broccoli
  const chickenGeo = new THREE.DodecahedronGeometry(0.16, 2);
  chickenGeo.scale(1.35, 0.72, 0.95);

  const floretCrownGeo = new THREE.IcosahedronGeometry(0.14, 2);
  const floretLobeGeo = new THREE.SphereGeometry(0.09, 16, 12);
  const floretStalkGeo = new THREE.CylinderGeometry(0.045, 0.065, 0.18, 8);

  const riceGrainGeo = new THREE.CapsuleGeometry(0.028, 0.075, 4, 8);
  const rungGeo = new THREE.CylinderGeometry(0.004, 0.004, 1, 6);
  rungGeo.rotateZ(Math.PI * 0.5);

  const broccoliCrownMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#1ea34a"),
    roughness: 0.8,
    metalness: 0.05,
    emissive: new THREE.Color("#072e18"),
    emissiveIntensity: 0.35,
  });
  const broccoliStalkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#65a30d"),
    roughness: 0.45,
    metalness: 0.04,
  });
  const riceMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#fffbeb"),
    roughness: 0.3,
    metalness: 0.05,
    emissive: new THREE.Color("#fde68a"),
    emissiveIntensity: 0.2,
  });

  disposables.push(
    chickenGeo,
    floretCrownGeo,
    floretLobeGeo,
    floretStalkGeo,
    riceGrainGeo,
    rungGeo,
    broccoliCrownMat,
    broccoliStalkMat,
    riceMat
  );

  interface HelixNode {
    t: number;
    chickenMesh: THREE.Mesh;
    broccoliCluster: THREE.Group;
    riceMesh: THREE.Mesh;
    rungMesh: THREE.Mesh;
    baseRotA: THREE.Euler;
    baseRotB: THREE.Euler;
  }

  const helixNodes: HelixNode[] = [];

  for (let i = 0; i < pairCount; i++) {
    const t = i / (pairCount - 1); // 0 near Scene 1 -> 1 at collision above skillet

    // Chicken color transitions from fresh fillet pink-gold to caramelized sear near pan
    const rawCol = new THREE.Color("#f4b69c");
    const searCol = new THREE.Color("#e58e26");
    const cMat = new THREE.MeshStandardMaterial({
      color: rawCol.clone().lerp(searCol, smoothstep(0.45, 1.0, t)),
      roughness: 0.66,
      metalness: 0.02,
      emissive: new THREE.Color("#5c2406"),
      emissiveIntensity: 0.18 + t * 0.25,
    });
    disposables.push(cMat);

    const chickenMesh = new THREE.Mesh(chickenGeo, cMat);
    const sA = 0.85 + (i % 3) * 0.14;
    chickenMesh.scale.setScalar(sA);

    // Sculpted multi-lobe broccoli floret
    const broccoliCluster = new THREE.Group();
    const crown = new THREE.Mesh(floretCrownGeo, broccoliCrownMat);
    crown.position.y = 0.06;
    broccoliCluster.add(crown);

    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2;
      const lobe = new THREE.Mesh(floretLobeGeo, broccoliCrownMat);
      lobe.position.set(Math.cos(ang) * 0.09, 0.09, Math.sin(ang) * 0.09);
      broccoliCluster.add(lobe);
    }
    const stalk = new THREE.Mesh(floretStalkGeo, broccoliStalkMat);
    stalk.position.y = -0.07;
    broccoliCluster.add(stalk);
    broccoliCluster.scale.setScalar(0.88 + ((i + 1) % 3) * 0.12);

    // Companion rice / garlic pearl trailing the helix
    const riceMesh = new THREE.Mesh(riceGrainGeo, riceMat);

    // Glowing DNA base-pair rung connecting chicken & broccoli strands
    const rungMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? new THREE.Color("#14f1d9") : new THREE.Color("#ff9e2c"),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(rungMat);
    const rungMesh = new THREE.Mesh(rungGeo, rungMat);

    helixGroup.add(chickenMesh, broccoliCluster, riceMesh, rungMesh);

    helixNodes.push({
      t,
      chickenMesh,
      broccoliCluster,
      riceMesh,
      rungMesh,
      baseRotA: new THREE.Euler(i * 0.7, i * 1.1, i * 0.4),
      baseRotB: new THREE.Euler(i * 0.5, i * 0.9, i * 0.6),
    });
  }

  // Glowing Ribbon Strands (Strand A = Amber, Strand B = Electric Teal)
  const makeStrandLine = (hex: string) => {
    const pts = new Float32Array(pairCount * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(hex),
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(geo, mat);
    const line = new THREE.Line(geo, mat);
    helixGroup.add(line);
    return { line, geo, mat };
  };
  const strandLineA = makeStrandLine("#ff9e2c");
  const strandLineB = makeStrandLine("#14f1d9");

  // ---------------------------------------------------------------------------
  // 3. Hot 3D Cast-Iron Skillet + Induction Halo (at z = -12.9, y = -1.35)
  // ---------------------------------------------------------------------------
  const skilletGroup = new THREE.Group();
  skilletGroup.position.set(0, -1.42, -12.85);
  skilletGroup.rotation.x = 0.22;
  group.add(skilletGroup);

  const panBodyGeo = new THREE.CylinderGeometry(1.55, 1.28, 0.36, 40, 1, false);
  const panMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#12161f"),
    roughness: 0.58,
    metalness: 0.78,
  });
  const panBody = new THREE.Mesh(panBodyGeo, panMat);
  skilletGroup.add(panBody);

  // Glowing hot oil surface inside pan
  const oilGeo = new THREE.CircleGeometry(1.32, 36);
  oilGeo.rotateX(-Math.PI * 0.5);
  const oilMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#291507"),
    roughness: 0.14,
    metalness: 0.35,
    emissive: new THREE.Color("#ff6a00"),
    emissiveIntensity: 0.55,
  });
  const oilSurface = new THREE.Mesh(oilGeo, oilMat);
  oilSurface.position.y = 0.185;
  skilletGroup.add(oilSurface);

  // Cast-iron handle
  const handleGeo = new THREE.BoxGeometry(1.25, 0.11, 0.24);
  const handleMesh = new THREE.Mesh(handleGeo, panMat);
  handleMesh.position.set(1.95, 0.12, -0.35);
  handleMesh.rotation.y = 0.22;
  handleMesh.rotation.z = 0.08;
  skilletGroup.add(handleMesh);

  // Electric-teal induction burner ring underneath skillet
  const burnerGeo = new THREE.RingGeometry(1.38, 1.62, 48);
  burnerGeo.rotateX(-Math.PI * 0.5);
  const burnerMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#14f1d9"),
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const burnerRing = new THREE.Mesh(burnerGeo, burnerMat);
  burnerRing.position.y = -0.19;
  skilletGroup.add(burnerRing);

  disposables.push(panBodyGeo, panMat, oilGeo, oilMat, handleGeo, burnerGeo, burnerMat);

  // ---------------------------------------------------------------------------
  // 4. Collision Shockwave + 520-Particle GPU Spark Explosion
  // ---------------------------------------------------------------------------
  const collisionOrigin = new THREE.Vector3(0, -0.78, -12.65);

  const shockGeo = new THREE.RingGeometry(0.18, 0.195, 64);
  const shockMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#ffb03a"),
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shockRing = new THREE.Mesh(shockGeo, shockMat);
  shockRing.position.copy(collisionOrigin);
  shockRing.rotation.x = -0.55;
  group.add(shockRing);
  disposables.push(shockGeo, shockMat);

  const sparkCount = 520;
  const sparkOrigins = new Float32Array(sparkCount * 3);
  const sparkVel = new Float32Array(sparkCount * 3);
  const sparkMeta = new Float32Array(sparkCount * 2); // [size, colorMix]

  for (let i = 0; i < sparkCount; i++) {
    sparkOrigins[i * 3 + 0] = collisionOrigin.x + (Math.random() - 0.5) * 0.25;
    sparkOrigins[i * 3 + 1] = collisionOrigin.y + (Math.random() - 0.5) * 0.18;
    sparkOrigins[i * 3 + 2] = collisionOrigin.z + (Math.random() - 0.5) * 0.25;

    // Explosive hemisphere + camera-ward fountain
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1.6 + Math.pow(Math.random(), 0.55) * 6.8;

    sparkVel[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * speed * 1.25;
    sparkVel[i * 3 + 1] = Math.abs(Math.cos(phi)) * speed * 1.15 + 0.6;
    sparkVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed + 2.1; // bias toward camera

    sparkMeta[i * 2 + 0] = 0.6 + Math.random() * 1.6;
    sparkMeta[i * 2 + 1] = Math.random();
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkOrigins, 3));
  sparkGeo.setAttribute("aVel", new THREE.BufferAttribute(sparkVel, 3));
  sparkGeo.setAttribute("aMeta", new THREE.BufferAttribute(sparkMeta, 2));

  const sparkMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uBurst: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aVel;
      attribute vec2 aMeta;
      uniform float uBurst;
      varying float vMix;
      varying float vLife;

      void main() {
        vMix = aMeta.y;
        float t = uBurst;
        // Fast explosive pop with gravity arc
        float easeT = pow(t, 0.72);
        vec3 p = position + aVel * easeT;
        p.y -= 3.2 * easeT * easeT;

        vLife = 1.0 - smoothstep(0.45, 1.0, t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = max(-mv.z, 0.6);
        gl_PointSize = clamp((58.0 * aMeta.x * (0.35 + vLife * 0.85)) / dist, 2.0, 34.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vMix;
      varying float vLife;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv) * 2.0;
        if (d > 1.0) discard;

        float core = pow(max(0.0, 1.0 - d), 3.2);
        float halo = pow(max(0.0, 1.0 - d), 1.4) * 0.55;

        vec3 hotWhite = vec3(1.0, 0.97, 0.88);
        vec3 amber = vec3(1.0, 0.52, 0.08);
        vec3 teal = vec3(0.08, 0.96, 0.86);

        vec3 outer = vMix > 0.82 ? teal : amber;
        vec3 col = mix(outer, hotWhite, core);
        float alpha = (core + halo) * vLife * uOpacity;
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparkPoints);
  disposables.push(sparkGeo, sparkMat);

  // Dynamic collision flash light
  const flashLight = new THREE.PointLight("#ff8a1f", 0, 18, 1.6);
  flashLight.position.copy(collisionOrigin).add(new THREE.Vector3(0, 0.5, 1.2));
  group.add(flashLight);

  // ---------------------------------------------------------------------------
  // 5. Volumetric 3D Steam Reveal Clouds (between Scene 2 sear & Scene 3 reveal)
  // ---------------------------------------------------------------------------
  const steamGroup = new THREE.Group();
  group.add(steamGroup);

  const steamPlaneGeo = new THREE.PlaneGeometry(4.6, 4.6);
  disposables.push(steamPlaneGeo);

  interface SteamPuff {
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    baseX: number;
    baseY: number;
    baseZ: number;
    side: number;
    seed: number;
  }
  const steamPuffs: SteamPuff[] = [];

  for (let i = 0; i < 20; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const seed = (i * 0.37) % 1;
    const sMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSeed: { value: i * 1.73 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOpacity;
        uniform float uSeed;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.04;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float radial = 1.0 - smoothstep(0.15, 0.98, length(centered));
          float n = fbm(vUv * 3.4 + vec2(uSeed, -uTime * 0.22));
          float wisp = smoothstep(0.28, 0.82, n) * radial;

          // Warm-lit culinary steam with subtle teal rim tint
          vec3 warmSteam = vec3(0.86, 0.89, 0.93);
          vec3 amberTint = vec3(1.0, 0.82, 0.64);
          vec3 col = mix(warmSteam, amberTint, 0.28);

          float alpha = wisp * uOpacity;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    disposables.push(sMat);
    const mesh = new THREE.Mesh(steamPlaneGeo, sMat);
    const baseX = (seed - 0.5) * 3.8 + side * 0.45;
    const baseY = -1.2 + (i / 20) * 2.6;
    const baseZ = -27.2 - (i / 20) * 6.8;
    mesh.position.set(baseX, baseY, baseZ);
    steamGroup.add(mesh);
    steamPuffs.push({ mesh, baseX, baseY, baseZ, side, seed });
  }

  return {
    group,
    update(p, time) {
      moteMat.uniforms.uTime!.value = time;

      // --- Helix visibility & twist (active p: 0.25 -> 0.56) ---
      const helixVis = smoothstep(0.24, 0.33, p) * (1 - smoothstep(0.50, 0.56, p));
      helixGroup.visible = helixVis > 0.01;

      if (helixGroup.visible) {
        const scrollSpin = p * 22.0 + time * 1.15;
        const posArrA = strandLineA.geo.attributes.position!.array as Float32Array;
        const posArrB = strandLineB.geo.attributes.position!.array as Float32Array;

        // Collapse factor pulls all nodes toward collision point right at p ~ 0.48..0.54
        const collapse = smoothstep(0.46, 0.535, p);

        for (let i = 0; i < helixNodes.length; i++) {
          const node = helixNodes[i]!;
          const t = node.t;
          const z = THREE.MathUtils.lerp(zStart, zEnd, t);
          // Funnel radius narrows cleanly into the pan collision point
          const funnel = Math.pow(1 - t, 0.62);
          const radius = (1.55 * funnel + 0.05) * (1 - collapse * 0.92);
          const theta = t * Math.PI * 5.2 - scrollSpin;
          const centerY = THREE.MathUtils.lerp(0.65, -0.78, t * t);

          const ax = Math.cos(theta) * radius;
          const ay = centerY + Math.sin(theta) * radius * 0.68;
          const az = THREE.MathUtils.lerp(z, collisionOrigin.z, collapse * 0.85);

          const bx = Math.cos(theta + Math.PI) * radius;
          const by = centerY + Math.sin(theta + Math.PI) * radius * 0.68;
          const bz = az;

          node.chickenMesh.position.set(ax, ay, az);
          node.chickenMesh.rotation.set(
            node.baseRotA.x + time * 1.2,
            node.baseRotA.y + scrollSpin * 0.35,
            node.baseRotA.z
          );

          node.broccoliCluster.position.set(bx, by, bz);
          node.broccoliCluster.rotation.set(
            node.baseRotB.x + time * 0.9,
            node.baseRotB.y - scrollSpin * 0.35,
            node.baseRotB.z
          );

          // Rice pearl orbits halfway with phase offset
          const rx = Math.cos(theta + 1.57) * (radius * 1.18);
          const ry = centerY + Math.sin(theta + 1.57) * (radius * 0.82);
          node.riceMesh.position.set(rx, ry, az + 0.12);
          node.riceMesh.rotation.set(time * 1.8 + i, time * 1.1, i);

          // Connect A and B with DNA rung
          node.rungMesh.position.set((ax + bx) * 0.5, (ay + by) * 0.5, az);
          const dx = bx - ax;
          const dy = by - ay;
          const distAB = Math.hypot(dx, dy);
          node.rungMesh.scale.set(Math.max(distAB, 0.001), 1, 1);
          node.rungMesh.rotation.z = Math.atan2(dy, dx);
          (node.rungMesh.material as THREE.MeshBasicMaterial).opacity = 0.20 * helixVis;

          const scaleFade = helixVis * (1 - collapse * 0.45);
          node.chickenMesh.scale.setScalar((0.85 + (i % 3) * 0.14) * scaleFade);
          node.broccoliCluster.scale.setScalar((0.88 + ((i + 1) % 3) * 0.12) * scaleFade);
          node.riceMesh.scale.setScalar(scaleFade);

          posArrA[i * 3 + 0] = ax;
          posArrA[i * 3 + 1] = ay;
          posArrA[i * 3 + 2] = az;

          posArrB[i * 3 + 0] = bx;
          posArrB[i * 3 + 1] = by;
          posArrB[i * 3 + 2] = bz;
        }

        strandLineA.geo.attributes.position!.needsUpdate = true;
        strandLineB.geo.attributes.position!.needsUpdate = true;
        strandLineA.mat.opacity = 0.65 * helixVis;
        strandLineB.mat.opacity = 0.65 * helixVis;
      }

      // --- 3D Skillet visibility (active during helix approach -> fades as close-up plate fills view) ---
      const skilletVis = smoothstep(0.28, 0.38, p) * (1 - smoothstep(0.53, 0.59, p));
      skilletGroup.visible = skilletVis > 0.01;
      if (skilletGroup.visible) {
        skilletGroup.scale.setScalar(0.75 + 0.35 * smoothstep(0.30, 0.52, p));
        burnerMat.opacity = (0.55 + 0.35 * Math.sin(time * 5.0)) * skilletVis;
        oilMat.emissiveIntensity = (0.45 + 0.85 * smoothstep(0.42, 0.54, p)) * skilletVis;
      }

      // --- Collision Spark Burst (peaks sharply at p: 0.485 -> 0.62) ---
      const burstProgress = THREE.MathUtils.clamp((p - 0.48) / 0.15, 0, 1);
      const burstVis = smoothstep(0.475, 0.50, p) * (1 - smoothstep(0.58, 0.64, p));
      sparkPoints.visible = burstVis > 0.01;
      sparkMat.uniforms.uBurst!.value = burstProgress;
      sparkMat.uniforms.uOpacity!.value = burstVis;

      // Expanding shockwave ring
      shockRing.visible = burstVis > 0.01;
      if (shockRing.visible) {
        const sScale = 0.6 + burstProgress * 9.5;
        shockRing.scale.setScalar(sScale);
        shockMat.opacity = (1 - burstProgress) * burstVis * (1 - smoothstep(0.53, 0.58, p)) * 0.65;
      }

      // Flash point light
      flashLight.intensity = Math.sin(burstProgress * Math.PI) * burstVis * 26;

      // Steam carries the seasoning flourish into the final lunchbox reveal.
      const steamBuild = smoothstep(0.82, 0.90, p);
      const steamClear = smoothstep(0.90, 0.97, p);
      const steamOpacity = steamBuild * (1 - steamClear) * 0.52;
      steamGroup.visible = steamOpacity > 0.005;

      if (steamGroup.visible) {
        for (const puff of steamPuffs) {
          puff.mesh.material.uniforms.uTime!.value = time;
          puff.mesh.material.uniforms.uOpacity!.value = steamOpacity;
          // Part clouds left & right + rise upward as steam clears to reveal Chef Elon!
          puff.mesh.position.x = puff.baseX + puff.side * steamClear * (2.6 + puff.seed * 2.2);
          puff.mesh.position.y = puff.baseY + steamBuild * 0.65 + steamClear * 1.15;
          const sc = 1.0 + steamClear * 0.55;
          puff.mesh.scale.setScalar(sc);
        }
      }
    },
    dispose() {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
