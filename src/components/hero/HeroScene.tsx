"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "@/lib/theme";
import { heroState } from "@/lib/heroState";
import { NODES, NODE_RADIUS, QUILL, SHAFT, STEMS, STEM_WIDTH, VANE, type Vec2 } from "@/lib/markGeometry";

const NIGHT_INKS = { star: new THREE.Color("#f4efe2"), feather: new THREE.Color("#4f86e0"), dust: new THREE.Color("#8d90c4") };
// On the light theme the same sky is drawn in ink on paper: no additive light, dark stars.
const LIGHT_INKS = { star: new THREE.Color("#13162e"), feather: new THREE.Color("#2f62b8"), dust: new THREE.Color("#9a94b4") };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Small deterministic random so the sky is the same on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ sky */

const starVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (24.0 / -mv.z);
    vColor = aColor;
    vAlpha = 0.55 + 0.45 * sin(uTime * (0.6 + fract(aPhase) * 1.4) + aPhase * 6.2831);
  }
`;
const starFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

function StarField({ count = 1800, light }: { count?: number; light: boolean }) {
  const ink = light ? LIGHT_INKS : NIGHT_INKS;
  const ref = useRef<THREE.Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const r = rng(42);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 30;
      pos[i * 3 + 1] = (r() - 0.5) * 20;
      pos[i * 3 + 2] = -14 + r() * 15;
      const pick = r();
      const c = pick > 0.93 ? ink.feather : pick > 0.6 ? ink.star : ink.dust;
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = r() > 0.97 ? 3 + r() * 2.5 : 0.8 + r() * 1.6;
      phase[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [count, ink, light]);

  useFrame((state, delta) => {
    const p = ref.current!;
    const u = (p.material as THREE.ShaderMaterial).uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = dpr;
    p.rotation.y += delta * 0.006;
    p.rotation.z += delta * 0.002;
    // Scrolling flies the camera forward through the sky.
    p.position.z = THREE.MathUtils.damp(p.position.z, heroState.scroll * 5, 6, delta);
    p.position.x = THREE.MathUtils.damp(p.position.x, -heroState.pointerX * 0.25, 2, delta);
    p.position.y = THREE.MathUtils.damp(p.position.y, -heroState.pointerY * 0.15, 2, delta);
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ mark */

const shapeFrom = (pts: Vec2[]) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));

function Mark({ light }: { light: boolean }) {
  const ink = light ? LIGHT_INKS : NIGHT_INKS;
  const group = useRef<THREE.Group>(null);
  const feather = useRef<THREE.Group>(null);
  const nodes = useRef<(THREE.Group | null)[]>([]);
  const stems = useRef<(THREE.Mesh | null)[]>([]);
  // Materials are changed every frame, so reach them through the meshes' refs.
  const vane = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);
  const shaft = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);
  const { size, viewport } = useThree();

  const glow = useMemo(() => glowTexture(), []);
  const vaneGeo = useMemo(() => shapeFrom(VANE), []);
  const shaftGeo = useMemo(() => shapeFrom(SHAFT), []);
  const vaneMat = useMemo(() => new THREE.MeshBasicMaterial({ color: ink.feather, transparent: true, opacity: 0, depthWrite: false }), [ink]);
  const shaftMat = useMemo(() => new THREE.MeshBasicMaterial({ color: ink.star, transparent: true, opacity: 0 }), [ink]);

  // Where each of the six stars starts before it flies into place.
  const starts = useMemo(() => {
    const r = rng(7);
    return NODES.map(() => new THREE.Vector3((r() - 0.5) * 12, (r() - 0.5) * 8, -2 - r() * 6));
  }, []);

  // Stem geometry: origin at the top point, extending down its full length.
  const stemData = useMemo(
    () =>
      STEMS.map(([a, b]) => {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const geo = new THREE.PlaneGeometry(STEM_WIDTH, len);
        geo.translate(0, -len / 2, 0);
        return { geo, top: a, angle: Math.atan2(b[0] - a[0], -(b[1] - a[1])) };
      }),
    [],
  );

  // Bounding box of the finished mark, in mark units.
  const bounds = useMemo(() => {
    const pts: Vec2[] = [...VANE, ...SHAFT, ...NODES.map(([x, y]) => [x, y + NODE_RADIUS] as Vec2), ...NODES.map(([x, y]) => [x, y - NODE_RADIUS] as Vec2)];
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), cx: (Math.max(...xs) + Math.min(...xs)) / 2, cy: (Math.max(...ys) + Math.min(...ys)) / 2 };
  }, []);

  const portrait = size.width / size.height < 0.9;

  // Portrait: fit the mark into the free band above the copy (measured in the DOM).
  const homeFor = () => {
    if (!portrait) return { x: viewport.width * 0.2, y: 0.15, s: 1 };
    const top = viewport.height / 2 - heroState.bandTop * viewport.height;
    const bottom = viewport.height / 2 - heroState.bandBottom * viewport.height;
    const s = Math.max(0.3, Math.min(0.85, ((top - bottom) * 0.92) / bounds.h, (viewport.width * 0.8) / bounds.w));
    return { x: -bounds.cx * s, y: (top + bottom) / 2 - bounds.cy * s, s };
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = group.current!;
    const sc = heroState.scroll;
    const home = homeFor();

    g.position.set(home.x, home.y + Math.sin(t * 0.5) * 0.05 + sc * 2.2, sc * 1.5);
    g.scale.setScalar(home.s * (1 - sc * 0.15));
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, heroState.pointerX * 0.22, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -heroState.pointerY * 0.14 + sc * 0.35, 3, delta);

    // Six stars fly in, one after another.
    NODES.forEach(([x, y], i) => {
      const n = nodes.current[i];
      if (!n) return;
      const k = easeOut(clamp01(heroState.assemble * 1.5 - i * 0.1));
      n.position.lerpVectors(starts[i], new THREE.Vector3(x, y, 0.03), k);
      const halo = n.children[1] as THREE.Sprite;
      halo.scale.setScalar(1.1 + (1 - k) * 1.4 + Math.sin(t * 1.6 + i) * 0.06);
      (halo.material as THREE.SpriteMaterial).opacity = 0.18 + (1 - k) * 0.4;
    });

    // Stems grow from the top points.
    stems.current.forEach((m) => {
      if (m) m.scale.y = Math.max(0.0001, easeOut(clamp01(heroState.stems)));
    });

    // The feather sweeps in from the lower left; its shaft becomes the crossbar.
    const f = heroState.feather;
    const fg = feather.current!;
    fg.position.set((1 - f) * -5, (1 - f) * -3.2 + Math.sin(t * 0.7) * 0.012 * f, (1 - f) * 1.5);
    fg.rotation.z = (1 - f) * 0.55 + Math.sin(t * 0.6) * 0.006 * f;
    vane.current!.material.opacity = (light ? 0.4 : 0.62) * clamp01(f * 1.6);
    shaft.current!.material.opacity = clamp01(f * 2 - 0.2); // shared with the quill
  });

  return (
    <group ref={group}>
      <group ref={feather}>
        <mesh ref={vane} geometry={vaneGeo} material={vaneMat} renderOrder={1} />
        <mesh ref={shaft} geometry={shaftGeo} material={shaftMat} position-z={0.01} renderOrder={2} />
        <mesh material={shaftMat} position={[QUILL.center[0], QUILL.center[1], 0.01]} renderOrder={2}>
          <circleGeometry args={[QUILL.radius, 24]} />
        </mesh>
      </group>
      {stemData.map((s, i) => (
        <mesh
          key={i}
          ref={(m) => {
            stems.current[i] = m;
          }}
          geometry={s.geo}
          position={[s.top[0], s.top[1], 0.02]}
          rotation-z={s.angle}
          renderOrder={3}
        >
          <meshBasicMaterial color={ink.star} />
        </mesh>
      ))}
      {NODES.map((_, i) => (
        <group
          key={i}
          ref={(n) => {
            nodes.current[i] = n;
          }}
        >
          <mesh renderOrder={4}>
            <circleGeometry args={[NODE_RADIUS, 40]} />
            <meshBasicMaterial color={ink.star} />
          </mesh>
          {/* The glow is light, so it only exists at night. */}
          <sprite renderOrder={0} visible={!light}>
            <spriteMaterial map={glow} color={ink.star} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      ))}
    </group>
  );
}

export default function HeroScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const light = useTheme() === "light";
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onReady()}
      aria-hidden
    >
      <StarField key={`sky-${light}`} light={light} />
      <Mark key={`mark-${light}`} light={light} />
    </Canvas>
  );
}
