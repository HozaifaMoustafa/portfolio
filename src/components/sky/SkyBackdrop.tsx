"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "@/lib/theme";
import { skyPointer } from "./skyPointer";

/*
 * The 3D layer behind the night sky of work: a deep star field that drifts and follows the pointer.
 * It is depth only. The project stars, lines and labels live in the SVG/DOM map on top, so the map works
 * without WebGL, without motion and with a keyboard. Loaded lazily by WorkSky, only on devices with a GPU.
 */

const NIGHT_INKS = { star: new THREE.Color("#f4efe2"), feather: new THREE.Color("#4f86e0"), dust: new THREE.Color("#8d90c4") };
// On the light theme the map is a pale morning sky (--sky in globals.css) with white stars, so no additive light.
const LIGHT_INKS = { star: new THREE.Color("#ffffff"), feather: new THREE.Color("#6f9bea"), dust: new THREE.Color("#ffffff") };

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const vertex = /* glsl */ `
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
    gl_PointSize = aSize * uPixelRatio * (20.0 / -mv.z);
    vColor = aColor;
    vAlpha = 0.45 + 0.4 * sin(uTime * (0.5 + fract(aPhase) * 1.2) + aPhase * 6.2831);
  }
`;
const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;

function Field({ count = 900, light }: { count?: number; light: boolean }) {
  const ink = light ? LIGHT_INKS : NIGHT_INKS;
  const ref = useRef<THREE.Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const r = rng(365);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(r() - 0.5) * 34, (r() - 0.5) * 16, -18 + r() * 16], i * 3);
      const pick = r();
      const c = pick > 0.95 ? ink.feather : pick > 0.65 ? ink.star : ink.dust;
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = r() > 0.97 ? 2.6 + r() * 2 : 0.7 + r() * 1.3;
      phase[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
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
    p.rotation.z += delta * 0.003;
    p.position.x = THREE.MathUtils.damp(p.position.x, -skyPointer.x * 0.6, 2, delta);
    p.position.y = THREE.MathUtils.damp(p.position.y, skyPointer.y * 0.35, 2, delta);
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

export default function SkyBackdrop({ active }: { active: boolean }) {
  const light = useTheme() === "light";
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <Field key={String(light)} light={light} />
    </Canvas>
  );
}
