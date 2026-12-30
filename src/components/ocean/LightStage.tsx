"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import {
  AdditiveBlending,
  Group,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  WebGLRenderTarget,
  type Object3D,
  type WebGLRenderer,
} from "three";
import glowFragment from "@/shaders/glowFragment.glsl";
import glowVertex from "@/shaders/glowVertex.glsl";
import { mediumChunk, skyChunk, stageChunk } from "./chunks";
import { HAMonogram } from "./HAMonogram";
import { ShardField } from "./ShardField";
import { SURFACE_VISIBLE_FROM, entrance, lightingUniforms, mediumUniforms, stageUniforms, timeUniform } from "./lighting";
import { stage, type Route } from "./route";
import { WAVES, WAVE_DEFINES } from "./waves";

/** Half the area (m) that is reflected, and its resolution. */
const HALF_WIDTH = 24;
const HALF_HEIGHT = 12;
const MAP_HEIGHT = 512; // STAGE_MAP_HEIGHT in stageLight.glsl

/** Photographs the stage from the front, for the water and haze to use. */
class StagePortrait {
  private readonly target = new WebGLRenderTarget(MAP_HEIGHT * 2, MAP_HEIGHT, {
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  private readonly camera = new OrthographicCamera(
    -HALF_WIDTH, HALF_WIDTH, HALF_HEIGHT, -HALF_HEIGHT, 0.1, 220,
  );

  /** Builds the shaders for scenes to come. The canvas needs its own set. */
  prepare(renderer: WebGLRenderer, subject: Object3D) {
    renderer.setRenderTarget(this.target);
    renderer.compile(subject, this.camera);
    renderer.setRenderTarget(null);
  }

  /** Spread widens the picture for structures larger than the area above. */
  capture(renderer: WebGLRenderer, subject: Object3D, x: number, y: number, z: number, spread: number) {
    if (this.camera.zoom !== 1 / spread) {
      this.camera.zoom = 1 / spread;
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.set(x, y, z + 45);
    const previousTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(subject, this.camera);
    renderer.setRenderTarget(previousTarget);

    stageUniforms.uStageMap.value = this.target.texture;
    stageUniforms.uStagePosition.value.set(x, y, z);
    stageUniforms.uStageHalf.value.set(HALF_WIDTH * spread, HALF_HEIGHT * spread);
  }

  dispose() {
    stageUniforms.uStageHalf.value.set(0, 0);
    stageUniforms.uStageMap.value = null;
    this.target.dispose();
  }
}

function createGlowMaterial() {
  return new ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: mediumChunk + skyChunk + stageChunk + glowFragment,
    defines: WAVE_DEFINES,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      ...lightingUniforms,
      ...stageUniforms,
      ...mediumUniforms,
      uTime: timeUniform,
      uWaves: { value: WAVES },
    },
  });
}

/** Everything luminous: the HA mark, the shards it breaks into, their haze. */
export function LightStage({ calm, shardCount, route }: {
  calm: boolean;
  shardCount: number;
  route: Route;
}) {
  const subject = useRef<Group>(null);
  const glow = useRef<Mesh>(null);
  const portrait = useMemo(() => new StagePortrait(), []);
  const glowGeometry = useMemo(() => new PlaneGeometry(104, 60), []);
  const glowMaterial = useMemo(() => createGlowMaterial(), []);

  useEffect(() => () => portrait.dispose(), [portrait]);
  useEffect(() => () => glowGeometry.dispose(), [glowGeometry]);
  useEffect(() => () => glowMaterial.dispose(), [glowMaterial]);

  // Darkness, then the atmosphere, then the mark, then its reflection.
  useEffect(() => {
    const pace = calm ? 0.25 : 1;
    const opening = gsap
      .timeline({ defaults: { ease: "power2.inOut" } })
      .fromTo(entrance, { haze: 0 }, { haze: 1, duration: 2.6 * pace }, 0.1)
      .fromTo(entrance, { mark: 0 }, { mark: 1, duration: 2.2 * pace }, 0.7 * pace)
      .fromTo(entrance, { reflection: 0 }, { reflection: 1, duration: 2 * pace }, 1.5 * pace);
    return () => {
      opening.kill();
    };
  }, [calm]);

  const gl = useThree((state) => state.gl);
  useEffect(() => {
    if (subject.current) portrait.prepare(gl, subject.current);
  }, [gl, portrait]);

  // Children register first, so the stage is posed before it is captured.
  useFrame(({ gl }) => {
    if (!subject.current || !glow.current) return;
    const [x, y, z] = stage.light;
    glow.current.visible = y < 0 || mediumUniforms.uDepth.value < SURFACE_VISIBLE_FROM;
    glow.current.position.set(x, y, z - 2 + stage.scattered * 2);
    stageUniforms.uHazePower.value = entrance.haze * stage.haze * stage.presence;
    stageUniforms.uReflectionPower.value = entrance.reflection * stage.presence;
    // Between scenes there may be nothing to photograph.
    if (stage.presence > 0.001) portrait.capture(gl, subject.current, x, y, z, 1 + stage.scattered * 0.35);
    else stageUniforms.uStagePosition.value.set(x, y, z);
  });

  return (
    <>
      <group ref={subject} renderOrder={-1}>
        <HAMonogram calm={calm} />
        <ShardField count={shardCount} route={route} />
      </group>
      <mesh ref={glow} geometry={glowGeometry} material={glowMaterial} renderOrder={4} />
    </>
  );
}
