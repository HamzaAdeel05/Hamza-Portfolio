"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
  PerspectiveCamera,
  ShaderMaterial,
} from "three";
import particleFragment from "@/shaders/particleFragment.glsl";
import particleVertex from "@/shaders/particleVertex.glsl";
import { mediumUniforms, timeUniform } from "./lighting";

const COUNT = 720;
const underwater = { value: 0 };
/** Drawing-buffer pixels per metre at one metre; shared with the bubbles. */
export const pixelsPerUnit = { value: 1 };

function createGeometry() {
  // Seeded, so the composition is the same on every visit.
  MathUtils.seededRandom(7);
  const random = () => MathUtils.seededRandom();

  const positions = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (random() - 0.5) * 34;
    positions[i * 3 + 1] = 0.9 + random() * random() * 8;
    positions[i * 3 + 2] = 5 - random() * 30;
    for (let j = 0; j < 4; j++) seeds[i * 4 + j] = random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  return geometry;
}

function createMaterial() {
  return new ShaderMaterial({
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: timeUniform,
      uPixelsPerUnit: pixelsPerUnit,
      uUnderwater: underwater,
      uColor: { value: new Color().setRGB(0.62, 0.8, 1) },
    },
  });
}

/** Motes of spray in the air; below the surface, drifting marine snow. */
export function ParticleField() {
  const geometry = useMemo(() => createGeometry(), []);
  const material = useMemo(() => createMaterial(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ gl, camera }) => {
    underwater.value = mediumUniforms.uDepth.value > 0 ? 1 : 0;
    const { fov } = camera as PerspectiveCamera;
    pixelsPerUnit.value =
      gl.domElement.height / (2 * Math.tan(MathUtils.degToRad(fov) / 2));
  });

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={5}
    />
  );
}
