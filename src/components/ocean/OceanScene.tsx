"use client";

import { useMemo, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { Atmosphere } from "./Atmosphere";
import { Deep } from "./Deep";
import { Exhibit } from "./Exhibit";
import { FrameDriver } from "./FrameDriver";
import { Lens } from "./Lens";
import { LightStage } from "./LightStage";
import { OceanSurface } from "./OceanSurface";
import { ParticleField } from "./ParticleField";
import { SceneDirector } from "./SceneDirector";
import { Route } from "./route";

/** Everything that shares the route: rebuilt only when the window's shape changes. */
function World({ calm, shardCount, rippleResolution }: {
  calm: boolean;
  shardCount: number;
  rippleResolution: number;
}) {
  const { width, height } = useThree((state) => state.size);
  const aspect = width / Math.max(height, 1);
  const route = useMemo(() => new Route(aspect), [aspect]);

  return (
    <>
      <SceneDirector calm={calm} route={route} />
      <OceanSurface rippleResolution={rippleResolution} />
      <LightStage calm={calm} shardCount={shardCount} route={route} />
      <Exhibit count={shardCount} calm={calm} route={route} />
      <Atmosphere />
      <Deep />
      <ParticleField />
      <Lens />
    </>
  );
}

export default function OceanScene() {
  // Browser-only component (see Ocean.tsx), so window is safe to read here.
  const [settings] = useState(() => ({
    calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    // Phones and tablets get lighter versions of the same systems.
    ...(window.matchMedia("(pointer: coarse)").matches
      ? { rippleResolution: 384, shardCount: 700 }
      : { rippleResolution: 768, shardCount: 1200 }),
  }));
  const [dpr, setDpr] = useState(1);

  return (
    <Canvas
      dpr={dpr}
      frameloop="never" // FrameDriver draws
      onCreated={({ gl }) => {
        // Asking for errors makes the browser wait for each shader.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      }}
      camera={{ fov: 45, near: 0.1, far: 6000, position: [0, 1.5, 0] }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
    >
      <FrameDriver onDensity={setDpr} />
      <World {...settings} />
    </Canvas>
  );
}
