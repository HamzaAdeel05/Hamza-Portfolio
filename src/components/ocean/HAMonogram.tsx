"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Mesh, ShaderMaterial } from "three";
import monogramFragment from "@/shaders/monogramFragment.glsl";
import monogramVertex from "@/shaders/monogramVertex.glsl";
import { SURFACE_VISIBLE_FROM, entrance, mediumUniforms, timeUniform } from "./lighting";
import {
  MONOGRAM_HEIGHT,
  MONOGRAM_SCALE,
  createMonogramGeometry,
  monogramPower,
} from "./monogram";
import { stage } from "./route";

function createMaterial() {
  return new ShaderMaterial({
    vertexShader: monogramVertex,
    fragmentShader: monogramFragment,
    uniforms: { uMonogramPower: monogramPower },
  });
}

/** The HA identity: it opens the journey, and returns to close it. */
export function HAMonogram({ calm }: { calm: boolean }) {
  const mesh = useRef<Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const lean = useRef({ x: 0, y: 0 });
  const geometry = useMemo(() => createMonogramGeometry(), []);
  const material = useMemo(() => createMaterial(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    if (calm) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [calm]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const t = timeUniform.value;
    const power = entrance.mark * stage.mark;
    monogramPower.value = power;
    mesh.current.visible =
      power > 0.005 && mediumUniforms.uDepth.value < SURFACE_VISIBLE_FROM;

    // Heavy damping: it answers the cursor like something with mass.
    lean.current.x = MathUtils.damp(lean.current.x, pointer.current.x, 1.6, delta);
    lean.current.y = MathUtils.damp(lean.current.y, pointer.current.y, 1.6, delta);

    mesh.current.position.set(
      lean.current.x * 0.25,
      MONOGRAM_HEIGHT - (1 - power) * 0.9 + Math.sin(t * 0.55) * 0.22 + Math.sin(t * 0.31 + 1.7) * 0.08,
      stage.markZ,
    );
    mesh.current.rotation.set(
      Math.sin(t * 0.27 + 0.8) * 0.02 + lean.current.y * 0.06,
      -0.3 + Math.sin(t * 0.2) * 0.17 + lean.current.x * 0.14,
      0,
    );
  });

  return <mesh ref={mesh} geometry={geometry} material={material} scale={MONOGRAM_SCALE} />;
}
