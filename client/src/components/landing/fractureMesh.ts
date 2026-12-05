import * as THREE from "three";

export interface FracturedPlateHandle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  setProgress: (fracture: number, opacity: number, time: number, hoverParallaxX: number, hoverParallaxY: number) => void;
  setDaylight: (enabled: boolean) => void;
  setTexture: (texture: THREE.Texture) => void;
  dispose: () => void;
}

/**
 * Builds a seamless 3D tessellated scene plate inspired by Guillaume Colombel's
 * fracture/break-apart WebGL transitions.
 *
 * When `uFracture == 0`, all perturbed triangles form a completely seamless,
 * subtly curved 3D cinema plate with dark vignetted borders that melt into the
 * #05080f kitchen environment.
 * As `uFracture` increases (0 -> 1), electric-teal & warm-amber crack seams
 * ignite along shard boundaries via barycentric coordinates before all ~192
 * shards burst apart in 3D depth with Rodrigues rotation.
 */
export function createFracturedScenePlate(
  texture: THREE.Texture,
  options: {
    width?: number;
    height?: number;
    cols?: number;
    rows?: number;
    accentMix?: number; // 0 = teal-dominant cracks, 1 = amber-dominant cracks
  } = {}
): FracturedPlateHandle {
  const width = options.width ?? 8.8;
  const height = options.height ?? 4.95;
  const cols = options.cols ?? 14;
  const rows = options.rows ?? 9;
  const accentMix = options.accentMix ?? 0.35;

  // Deterministic pseudo-random so SSR/re-mounts look identical
  let rngState = 1337;
  const rand = () => {
    rngState = (rngState * 16807) % 2147483647;
    return (rngState - 1) / 2147483646;
  };

  // Generate perturbed grid points (interior vertices jittered for organic Voronoi/shard look)
  const grid: Array<{ x: number; y: number; u: number; v: number }> = [];
  const cellW = width / cols;
  const cellH = height / rows;

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const onEdgeX = c === 0 || c === cols;
      const onEdgeY = r === 0 || r === rows;
      const jx = onEdgeX ? 0 : (rand() - 0.5) * cellW * 0.68;
      const jy = onEdgeY ? 0 : (rand() - 0.5) * cellH * 0.68;

      const x = -width * 0.5 + c * cellW + jx;
      const y = -height * 0.5 + r * cellH + jy;
      const u = (x + width * 0.5) / width;
      const v = (y + height * 0.5) / height;
      grid.push({ x, y, u, v });
    }
  }

  const shardCount = cols * rows * 2;
  const vertCount = shardCount * 3;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const centers = new Float32Array(vertCount * 3);
  const axes = new Float32Array(vertCount * 3);
  const barys = new Float32Array(vertCount * 3);
  const seeds = new Float32Array(vertCount * 2);

  let vi = 0;
  const pushTriangle = (
    p0: { x: number; y: number; u: number; v: number },
    p1: { x: number; y: number; u: number; v: number },
    p2: { x: number; y: number; u: number; v: number }
  ) => {
    const cx = (p0.x + p1.x + p2.x) / 3;
    const cy = (p0.y + p1.y + p2.y) / 3;
    // Subtle concave cinema dish depth when intact
    const zCurve = (x: number, y: number) =>
      -0.14 * ((x / (width * 0.5)) ** 2 * 0.7 + (y / (height * 0.5)) ** 2 * 0.5);
    const cz = zCurve(cx, cy);

    // Random unit rotation axis
    let ax = rand() * 2 - 1;
    let ay = rand() * 2 - 1;
    let az = rand() * 2 - 1;
    const alen = Math.hypot(ax, ay, az) || 1;
    ax /= alen;
    ay /= alen;
    az /= alen;

    const s0 = rand();
    const s1 = rand();

    const tri = [p0, p1, p2];
    const baryCoords = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];

    for (let k = 0; k < 3; k++) {
      const pt = tri[k]!;
      const bc = baryCoords[k]!;
      const pz = zCurve(pt.x, pt.y);

      positions[vi * 3 + 0] = pt.x;
      positions[vi * 3 + 1] = pt.y;
      positions[vi * 3 + 2] = pz;

      uvs[vi * 2 + 0] = pt.u;
      uvs[vi * 2 + 1] = pt.v;

      centers[vi * 3 + 0] = cx;
      centers[vi * 3 + 1] = cy;
      centers[vi * 3 + 2] = cz;

      axes[vi * 3 + 0] = ax;
      axes[vi * 3 + 1] = ay;
      axes[vi * 3 + 2] = az;

      barys[vi * 3 + 0] = bc[0]!;
      barys[vi * 3 + 1] = bc[1]!;
      barys[vi * 3 + 2] = bc[2]!;

      seeds[vi * 2 + 0] = s0;
      seeds[vi * 2 + 1] = s1;
      vi++;
    }
  };

  const idx = (r: number, c: number) => r * (cols + 1) + c;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = grid[idx(r, c)]!;
      const b = grid[idx(r, c + 1)]!;
      const d = grid[idx(r + 1, c)]!;
      const e = grid[idx(r + 1, c + 1)]!;
      if ((r + c) % 2 === 0) {
        pushTriangle(a, b, e);
        pushTriangle(a, e, d);
      } else {
        pushTriangle(a, b, d);
        pushTriangle(b, e, d);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute("aCenter", new THREE.BufferAttribute(centers, 3));
  geometry.setAttribute("aAxis", new THREE.BufferAttribute(axes, 3));
  geometry.setAttribute("aBary", new THREE.BufferAttribute(barys, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 2));
  geometry.computeVertexNormals();

  const material = new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uFracture: { value: 0 },
      uOpacity: { value: 1 },
      uTime: { value: 0 },
      uDaylight: { value: 1 },
      uAccentMix: { value: accentMix },
      uParallax: { value: new THREE.Vector2(0, 0) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aCenter;
      attribute vec3 aAxis;
      attribute vec3 aBary;
      attribute vec2 aSeed;

      uniform float uFracture;
      uniform float uTime;
      uniform vec2 uParallax;

      varying vec2 vUv;
      varying vec3 vBary;
      varying float vLocalFrac;
      varying float vSeed;
      varying vec3 vNormalView;

      vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
        float c = cos(angle);
        float s = sin(angle);
        return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
      }

      void main() {
        vUv = uv;
        vBary = aBary;
        vSeed = aSeed.x;

        // Center-outward fracture cascade
        float radial = length(aCenter.xy * vec2(0.22, 0.34));
        float delay = clamp(radial * 0.22 + aSeed.x * 0.14, 0.0, 0.38);
        float f = clamp((uFracture - delay * 0.65) / (1.0 - delay * 0.45), 0.0, 1.0);
        // Smooth explosive curve
        float burst = pow(f, 1.45);
        vLocalFrac = f;

        vec3 localPos = position - aCenter;

        // Shrink shards very slightly once separated so light shines between gaps
        float scale = mix(1.0, 0.86, smoothstep(0.05, 0.65, f));
        localPos *= scale;

        // 3D tumble rotation
        float angle = burst * (3.4 + aSeed.y * 4.8);
        localPos = rotateAxis(localPos, aAxis, angle);
        vec3 rotNormal = rotateAxis(normal, aAxis, angle);
        vNormalView = normalize(normalMatrix * rotNormal);

        // Radial + forward (+Z toward camera) burst trajectory
        vec2 outDir = length(aCenter.xy) > 0.001 ? normalize(aCenter.xy) : vec2(0.0, 1.0);
        vec3 offset = vec3(
          outDir.x * burst * (3.2 + aSeed.x * 3.4) + (aSeed.y - 0.5) * burst * 1.6,
          outDir.y * burst * (2.5 + aSeed.y * 2.8) - burst * burst * 1.35,
          burst * (4.6 + aSeed.x * 5.2)
        );

        // Subtle breathing & pointer parallax when intact
        vec3 intactShift = vec3(
          uParallax.x * 0.18 * (1.0 - f),
          uParallax.y * 0.12 * (1.0 - f) + sin(uTime * 1.3 + position.x * 0.6) * 0.015 * (1.0 - f),
          0.0
        );

        vec3 finalPos = aCenter + localPos + offset + intactShift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uFracture;
      uniform float uOpacity;
      uniform float uAccentMix;
      uniform float uDaylight;

      varying vec2 vUv;
      varying vec3 vBary;
      varying float vLocalFrac;
      varying float vSeed;
      varying vec3 vNormalView;

      void main() {
        vec4 tex = texture2D(uMap, vUv);

        // A narrow daylight edge avoids the milky halo of fading a dark photo into white.
        vec2 centered = (vUv - 0.5) * 2.0;
        float edgeX = 1.0 - smoothstep(mix(0.82, 0.965, uDaylight), 1.005, abs(centered.x));
        float edgeY = 1.0 - smoothstep(mix(0.80, 0.95, uDaylight), 1.005, abs(centered.y));
        float plateMask = edgeX * edgeY;

        // Barycentric distance to shard edge for glowing fracture seams
        float minBary = min(min(vBary.x, vBary.y), vBary.z);
        float crackWindow = smoothstep(0.005, 0.12, uFracture) * (1.0 - smoothstep(0.65, 1.0, vLocalFrac));
        float seam = (1.0 - smoothstep(0.0, 0.055, minBary)) * crackWindow;

        vec3 teal = vec3(0.08, 0.95, 0.85);
        vec3 amber = vec3(1.0, 0.58, 0.14);
        vec3 seamColor = mix(teal, amber, clamp(uAccentMix + (vSeed - 0.5) * 0.45, 0.0, 1.0));

        // Specular shard glint as pieces rotate in 3D
        float spec = pow(max(0.0, abs(vNormalView.z)), 5.0) * smoothstep(0.05, 0.45, vLocalFrac) * 0.35;

        // Photographic exposure curves lift midtones without laying grey over the blacks.
        // Warm directional key light keeps skin and food luminous in either theme.
        float luminance = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
        // Limit shadow gain and neutralise deep-shadow chroma to avoid revealing colour noise.
        vec3 cleanColor = mix(vec3(luminance), tex.rgb, mix(0.45, 1.0, smoothstep(0.005, 0.09, luminance)));
        float nightGain = min(pow(max(luminance, 0.0001), 0.86) / max(luminance, 0.0001), 2.0);
        vec3 night = cleanColor * nightGain * vec3(1.10, 1.07, 1.035);
        // Daylight is a dedicated image edit, so display its authored lighting faithfully.
        vec3 daylight = tex.rgb;
        vec3 color = mix(night, daylight, uDaylight);
        color += seamColor * seam * 1.65;
        color += mix(amber, teal, 0.35) * spec;

        // Fade shards out smoothly at end of burst
        float shardFade = 1.0 - smoothstep(0.68, 0.99, vLocalFrac);
        float alpha = plateMask * shardFade * uOpacity;

        // Keep glowing seams visible even near dark vignetted edges during fracture
        alpha = max(alpha, seam * 0.85 * shardFade * uOpacity);

        if (alpha < 0.008) discard;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);

  return {
    mesh,
    setDaylight(enabled) {
      material.uniforms.uDaylight!.value = enabled ? 1 : 0;
    },
    setTexture(nextTexture) {
      material.uniforms.uMap!.value = nextTexture;
    },
    setProgress(fracture, opacity, time, hoverParallaxX, hoverParallaxY) {
      material.uniforms.uFracture!.value = THREE.MathUtils.clamp(fracture, 0, 1);
      material.uniforms.uOpacity!.value = THREE.MathUtils.clamp(opacity, 0, 1);
      material.uniforms.uTime!.value = time;
      (material.uniforms.uParallax!.value as THREE.Vector2).set(hoverParallaxX, hoverParallaxY);
      mesh.visible = opacity > 0.005 && fracture < 0.995;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
