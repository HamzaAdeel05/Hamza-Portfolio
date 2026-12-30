"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BackSide,
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  ShaderMaterial,
} from "three";
import mistFragment from "@/shaders/mistFragment.glsl";
import mistVertex from "@/shaders/mistVertex.glsl";
import skyFragment from "@/shaders/skyFragment.glsl";
import skyVertex from "@/shaders/skyVertex.glsl";
import { mediumChunk, skyChunk } from "./chunks";
import { lightingUniforms, mediumUniforms, timeUniform } from "./lighting";
import { stage } from "./route";
import { WAVES, WAVE_DEFINES } from "./waves";

const MIST_BANKS = [
  { radius: 320, height: 34, opacity: 0.85, seed: 3.1 },
  { radius: 120, height: 9, opacity: 0.4, seed: 41.7 },
];

function createSky() {
  return {
    geometry: new BoxGeometry(2, 2, 2),
    material: new ShaderMaterial({
      vertexShader: skyVertex,
      fragmentShader: mediumChunk + skyChunk + skyFragment,
      defines: WAVE_DEFINES,
      side: BackSide,
      depthWrite: false,
      uniforms: {
        ...lightingUniforms,
        ...mediumUniforms,
        uTime: timeUniform,
        uWaves: { value: WAVES },
      },
    }),
  };
}

function createMistBank({ radius, height, opacity, seed }: (typeof MIST_BANKS)[number]) {
  return {
    geometry: new CylinderGeometry(radius, radius, height, 96, 1, true),
    material: new ShaderMaterial({
      vertexShader: mistVertex,
      fragmentShader: skyChunk + mistFragment,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...lightingUniforms,
        uTime: timeUniform,
        uSeed: { value: seed },
        uOpacity: { value: opacity },
      },
    }),
    // Sunk so the densest part of the bank sits on the horizon line.
    y: height * 0.28,
  };
}

/** Night sky plus two banks of drifting mist that soften the horizon. */
export function Atmosphere() {
  const banks = useRef<Group>(null);
  const sky = useMemo(() => createSky(), []);
  const mist = useMemo(() => MIST_BANKS.map(createMistBank), []);

  useEffect(
    () => () => {
      for (const { geometry, material } of [sky, ...mist]) {
        geometry.dispose();
        material.dispose();
      }
    },
    [sky, mist],
  );

  useFrame(({ camera }) => {
    if (!banks.current) return;
    // At night the mist is invisible, so don't pay for drawing it.
    banks.current.visible = stage.dawn > 0.02 && mediumUniforms.uDepth.value < 0;
    banks.current.position.z = camera.position.z;
  });

  return (
    <>
      <mesh {...sky} frustumCulled={false} renderOrder={1} />
      <group ref={banks} visible={false}>
        {mist.map(({ geometry, material, y }, i) => (
          <mesh
            key={MIST_BANKS[i].seed}
            geometry={geometry}
            material={material}
            position-y={y}
            renderOrder={2 + i}
          />
        ))}
      </group>
    </>
  );
}
