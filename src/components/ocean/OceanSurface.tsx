"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Raycaster,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Camera,
} from "three";
import waterFragment from "@/shaders/waterFragment.glsl";
import waterVertex from "@/shaders/waterVertex.glsl";
import { mediumChunk, skyChunk, stageChunk, wavesChunk } from "./chunks";
import { SURFACE_VISIBLE_FROM, lightingUniforms, mediumUniforms, stageUniforms, timeUniform } from "./lighting";
import { RIPPLE_REGION, RippleSimulation } from "./RippleSimulation";
import { WAVES, WAVE_DEFINES, intersectWater } from "./waves";

/** Each ring is this much larger than the last. */
const RING_GROWTH = 1.0486;
/** Past this the mesh carries no waves (see waterVertex.glsl): it is flat. */
const WAVES_END = 440;
const SEGMENTS = 256;
const INNER_RADIUS = 0.3;
const FLAT_RINGS = [900, 2000, 4000];
const POINTER_REACH = 70;
/** The ripple patch sits this far ahead of the camera (m). */
const RIPPLE_LEAD = 15;

/**
 * Polar grid whose rings grow exponentially: dense at the viewer's feet,
 * coarse at the horizon, 4 km away. Rings that would only pile up on the
 * horizon line, each shading the same few pixels again, are left out.
 */
function createGeometry() {
  const radii: number[] = [];
  for (let r = INNER_RADIUS; r < WAVES_END; r *= RING_GROWTH) radii.push(r);
  radii.push(...FLAT_RINGS);
  const RINGS = radii.length - 1;

  const positions = new Float32Array((RINGS + 1) * SEGMENTS * 3);
  const indices = new Uint32Array(RINGS * SEGMENTS * 6);
  let p = 0;
  let n = 0;

  for (let ring = 0; ring <= RINGS; ring++) {
    const radius = radii[ring];
    for (let segment = 0; segment < SEGMENTS; segment++) {
      const angle = (segment / SEGMENTS) * Math.PI * 2;
      positions[p++] = Math.cos(angle) * radius;
      positions[p++] = 0;
      positions[p++] = Math.sin(angle) * radius;

      if (ring === RINGS) continue;
      const next = (segment + 1) % SEGMENTS;
      const a = ring * SEGMENTS + segment;
      const b = ring * SEGMENTS + next;
      const c = a + SEGMENTS;
      const d = b + SEGMENTS;
      indices.set([a, b, c, b, d, c], n);
      n += 6;
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
}

function createMaterial(simulation: RippleSimulation) {
  return new ShaderMaterial({
    vertexShader: wavesChunk + waterVertex,
    fragmentShader: mediumChunk + skyChunk + stageChunk + waterFragment,
    side: DoubleSide,
    defines: WAVE_DEFINES,
    uniforms: {
      ...lightingUniforms,
      ...stageUniforms,
      ...mediumUniforms,
      uTime: timeUniform,
      uWaves: { value: WAVES },
      uRipples: simulation.output,
      uRippleTexel: { value: 1 / simulation.resolution },
      uRippleRegion: { value: RIPPLE_REGION },
      uDeepColor: { value: new Color().setRGB(0.0001, 0.0005, 0.0012) },
      uFillColor: { value: new Color().setRGB(0.002, 0.006, 0.012) },
      uScatterColor: { value: new Color().setRGB(0.0002, 0.001, 0.0024) },
    },
  });
}

/** Turns pointer input into ripples. Lives outside React state entirely. */
class PointerRipples {
  private readonly raycaster = new Raycaster();
  private readonly ndc = new Vector2();
  private readonly current = new Vector3();
  private readonly previous = new Vector3();
  private readonly clicks: Vector2[] = [];
  private moved = false;
  private tracking = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly simulation: RippleSimulation,
  ) {}

  connect() {
    // On window, so ripples keep working under future UI layers.
    window.addEventListener("pointermove", this.onMove, { passive: true });
    window.addEventListener("pointerdown", this.onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    return () => {
      window.removeEventListener("pointermove", this.onMove);
      window.removeEventListener("pointerdown", this.onDown);
      document.documentElement.removeEventListener("pointerleave", this.onLeave);
    };
  }

  update(camera: Camera, delta: number) {
    for (const click of this.clicks) {
      if (this.project(click, camera, this.current)) {
        this.simulation.drop(this.current, 0.6, 0.42);
      }
    }
    this.clicks.length = 0;

    if (!this.moved) return;
    this.moved = false;
    if (!this.project(this.ndc, camera, this.current)) {
      this.tracking = false;
      return;
    }
    if (this.tracking) {
      const travel = this.current.distanceTo(this.previous);
      const speed = travel / Math.max(delta, 1 / 240);
      // Near the horizon one pixel spans metres; skip those jumps.
      if (travel < 9) {
        const strength = 0.04 + 0.06 * Math.min(speed / 14, 1);
        this.simulation.stroke(this.previous, this.current, strength);
      }
    }
    this.previous.copy(this.current);
    this.tracking = true;
  }

  private project(ndc: Vector2, camera: Camera, target: Vector3) {
    this.raycaster.setFromCamera(ndc, camera);
    return intersectWater(
      this.raycaster.ray,
      timeUniform.value,
      POINTER_REACH,
      target,
    );
  }

  private toNdc(event: PointerEvent, target: Vector2) {
    const rect = this.canvas.getBoundingClientRect();
    return target.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
  }

  private onMove = (event: PointerEvent) => {
    this.toNdc(event, this.ndc);
    this.moved = true;
  };

  private onDown = (event: PointerEvent) => {
    this.clicks.push(this.toNdc(event, new Vector2()));
    // A new touch starts a new trail rather than joining the last one.
    if (event.pointerType !== "mouse") this.tracking = false;
  };

  private onLeave = () => {
    this.tracking = false;
  };
}

export function OceanSurface({ rippleResolution }: { rippleResolution: number }) {
  const canvas = useThree((state) => state.gl.domElement);
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => createGeometry(), []);
  const simulation = useMemo(
    () => new RippleSimulation(rippleResolution),
    [rippleResolution],
  );
  const material = useMemo(() => createMaterial(simulation), [simulation]);
  const pointer = useMemo(
    () => new PointerRipples(canvas, simulation),
    [canvas, simulation],
  );


  useEffect(() => pointer.connect(), [pointer]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => simulation.dispose(), [simulation]);

  useFrame(({ gl, camera }, delta) => {
    if (!mesh.current) return;
    mesh.current.visible = mediumUniforms.uDepth.value < SURFACE_VISIBLE_FROM;
    if (!mesh.current.visible) return;
    // The sea is endless: its mesh and ripple patch travel with the viewer.
    mesh.current.position.set(camera.position.x, 0, camera.position.z);
    simulation.follow(camera.position.x, camera.position.z - RIPPLE_LEAD);
    // From this deep, ripples can neither be made nor seen.
    if (mediumUniforms.uDepth.value > 12) return;
    pointer.update(camera, delta);
    simulation.update(gl, delta);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />;
}
