"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LinearMipmapLinearFilter,
  MathUtils,
  Matrix4,
  Mesh,
  OctahedronGeometry,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  RepeatWrapping,
  ShaderMaterial,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import bubbleFragment from "@/shaders/bubbleFragment.glsl";
import bubbleVertex from "@/shaders/bubbleVertex.glsl";
import causticsFragment from "@/shaders/causticsFragment.glsl";
import driftFragment from "@/shaders/driftFragment.glsl";
import driftVertex from "@/shaders/driftVertex.glsl";
import ruinVertex from "@/shaders/ruinVertex.glsl";
import screenVertex from "@/shaders/screenVertex.glsl";
import seabedVertex from "@/shaders/seabedVertex.glsl";
import shaftsFragment from "@/shaders/shaftsFragment.glsl";
import solidFragment from "@/shaders/solidFragment.glsl";
import { mediumChunk, noiseChunk, skyChunk, stageChunk } from "./chunks";
import { CROSSING, lightingUniforms, mediumUniforms, plunge, stageUniforms, timeUniform } from "./lighting";
import { pixelsPerUnit } from "./ParticleField";
import { FINAL_MARK_Z, Route, SLOPE, floorDrop } from "./route";
import { WAVES, WAVE_DEFINES } from "./waves";

const water = mediumChunk + skyChunk;
const waterUniforms = {
  ...lightingUniforms,
  ...mediumUniforms,
  ...stageUniforms,
  uTime: timeUniform,
  uWaves: { value: WAVES },
};

/** Redraws the shared caustics texture. */
class Caustics {
  private readonly target = new WebGLRenderTarget(256, 256, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    depthBuffer: false,
  });
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: causticsFragment,
      uniforms: { uTime: timeUniform },
    }),
  );

  constructor() {
    this.quad.frustumCulled = false;
  }

  /** Builds the shader ahead of the first dive. */
  prepare(renderer: WebGLRenderer) {
    renderer.setRenderTarget(this.target);
    renderer.compile(this.quad, this.camera);
    renderer.setRenderTarget(null);
  }

  update(renderer: WebGLRenderer) {
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(this.quad, this.camera);
    renderer.setRenderTarget(previous);
    mediumUniforms.uCaustics.value = this.target.texture;
  }

  dispose() {
    mediumUniforms.uCaustics.value = null;
    this.target.dispose();
    this.quad.geometry.dispose();
    this.quad.material.dispose();
  }
}

/** Ground cell (m). The mesh moves in whole cells, so the land stays still. */
const CELL = 2;
const GROUND = { width: 260, depth: 230, ahead: 85 };

function createSeabed() {
  const geometry = new PlaneGeometry(
    GROUND.width, GROUND.depth, GROUND.width / CELL, GROUND.depth / CELL,
  ).rotateX(-Math.PI / 2);
  const material = new ShaderMaterial({
    vertexShader: noiseChunk + seabedVertex,
    fragmentShader: water + stageChunk + solidFragment,
    defines: WAVE_DEFINES,
    uniforms: waterUniforms,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1; // solids first: water behind them needs no shading
  return mesh;
}

/** Whether something standing here would block the view of any scene. */
function createSightlines() {
  // The widest windows look past their structures from furthest aside.
  const views = [1.2, 1.8, 2.4].flatMap((aspect) => new Route(aspect).sightlines());
  return (x: number, z: number, room: number) =>
    views.some(([ax, az, bx, bz]) => {
      const [dx, dz] = [bx - ax, bz - az];
      const t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
      return Math.hypot(x - ax - dx * t, z - az - dz * t) < 6 + room * t;
    });
}

/** Drowned gates the route passes through, and monoliths beside it. */
function createRuins() {
  MathUtils.seededRandom(29);
  const random = () => MathUtils.seededRandom();
  const matrices: Matrix4[] = [];
  const blocked = createSightlines();
  const turn = new Quaternion();
  const place = (x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, lean = 0) => {
    turn.setFromEuler(new Euler(0, yaw, lean));
    matrices.push(new Matrix4().compose(new Vector3(x, y, z), turn.clone(), new Vector3(w, h, d)));
  };
  const ground = (z: number) => -34 + SLOPE * Math.min(z + 175, 0) - floorDrop(z);

  for (let z = -120, i = 0; z > FINAL_MARK_Z + 130; z -= 34 + random() * 16, i++) {
    for (const side of [-1, 1]) {
      if (random() < 0.2) continue;
      const height = 14 + random() ** 2 * 44;
      const x = side * (44 + random() * 26);
      const [w, d, yaw, lean] = [3 + random() * 5, 3 + random() * 5, random() * 0.5 - 0.25, (random() - 0.5) * 0.09];
      if (blocked(x, z, 30)) continue;
      place(x, ground(z) + height / 2 - 3, z, w, height, d, yaw, lean);
    }
    // A gate, wide enough for every path the camera can take.
    const span = 47;
    if (i % 3 === 0 && z < -420 && !blocked(-span, z, 30) && !blocked(span, z, 30)) {
      const base = ground(z);
      place(-span, base + 21, z, 5, 48, 5);
      place(span, base + 21, z, 5, 48, 5);
      place(0, base + 47, z, span * 2 + 14, 4.5, 6);
    }
  }

  const geometry = new BoxGeometry(1, 1, 1);
  geometry.setAttribute(
    "aSeed",
    new InstancedBufferAttribute(Float32Array.from(matrices, () => random()), 1),
  );
  const mesh = new InstancedMesh(
    geometry,
    new ShaderMaterial({
      vertexShader: ruinVertex,
      fragmentShader: water + stageChunk + solidFragment,
      defines: { ...WAVE_DEFINES, RUIN: 1 },
      uniforms: waterUniforms,
    }),
    matrices.length,
  );
  matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;
  return mesh;
}

function createShafts() {
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: water + shaftsFragment,
      defines: WAVE_DEFINES,
      uniforms: waterUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return mesh;
}

const BUBBLES = 260;

function createBubbles() {
  MathUtils.seededRandom(5);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(BUBBLES * 3), 3));
  geometry.setAttribute(
    "aSeed",
    new BufferAttribute(Float32Array.from({ length: BUBBLES * 4 }, () => MathUtils.seededRandom()), 4),
  );
  const mesh = new Points(
    geometry,
    new ShaderMaterial({
      vertexShader: bubbleVertex,
      fragmentShader: bubbleFragment,
      uniforms: {
        uTime: timeUniform,
        uPixelsPerUnit: pixelsPerUnit,
        uBurst: plunge,
        uOrigin: { value: new Vector3() },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return mesh;
}

const FRAGMENTS = 130;

function createDrift() {
  MathUtils.seededRandom(17);
  const values = (n: number) => Float32Array.from({ length: FRAGMENTS * n }, () => MathUtils.seededRandom());
  const geometry = new InstancedBufferGeometry();
  const shape = new OctahedronGeometry(1);
  geometry.setAttribute("position", shape.getAttribute("position"));
  geometry.setAttribute("normal", shape.getAttribute("normal"));
  geometry.setAttribute("aPlace", new InstancedBufferAttribute(values(3), 3));
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(values(4), 4));
  geometry.instanceCount = FRAGMENTS;
  const mesh = new Mesh(
    geometry,
    new ShaderMaterial({
      vertexShader: driftVertex,
      fragmentShader: water + stageChunk + driftFragment,
      defines: WAVE_DEFINES,
      uniforms: waterUniforms,
    }),
  );
  mesh.frustumCulled = false;
  return mesh;
}

/** The world under the surface. Skipped entirely while the camera is in air. */
export function Deep() {
  const group = useRef<Group>(null);
  const caustics = useMemo(() => new Caustics(), []);
  const world = useMemo(
    () => ({
      seabed: createSeabed(),
      ruins: createRuins(),
      shafts: createShafts(),
      bubbles: createBubbles(),
      drift: createDrift(),
    }),
    [],
  );

  useEffect(
    () => () => {
      caustics.dispose();
      for (const { geometry, material } of Object.values(world)) {
        geometry.dispose();
        material.dispose();
      }
      world.ruins.dispose();
    },
    [caustics, world],
  );

  const gl = useThree((state) => state.gl);
  useEffect(() => caustics.prepare(gl), [caustics, gl]);

  useFrame(({ gl, camera }) => {
    if (!group.current) return;
    const depth = mediumUniforms.uDepth.value;
    group.current.visible = depth > -CROSSING;
    if (!group.current.visible) return;

    caustics.update(gl);
    const [seabed, , shafts, bubbles] = group.current.children;
    seabed.position.set(
      Math.round(camera.position.x / CELL) * CELL,
      0,
      Math.round((camera.position.z - GROUND.ahead) / CELL) * CELL,
    );
    shafts.visible = depth < 62;
    bubbles.visible = depth < 14;
    // The burst belongs to wherever the camera last broke the surface.
    if (Math.abs(depth) < CROSSING) {
      const { uOrigin } = ((bubbles as Points).material as ShaderMaterial).uniforms;
      uOrigin.value.set(camera.position.x, 0, camera.position.z - 3.5);
    }
  });

  return (
    <group ref={group} visible={false}>
      <primitive object={world.seabed} />
      <primitive object={world.ruins} />
      <primitive object={world.shafts} />
      <primitive object={world.bubbles} />
      <primitive object={world.drift} />
    </group>
  );
}
