"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  MathUtils,
  Mesh,
  ShaderMaterial,
  Vector3,
  Vector4,
} from "three";
import shardFragment from "@/shaders/shardFragment.glsl";
import shardVertex from "@/shaders/shardVertex.glsl";
import { mediumChunk } from "./chunks";
import { TRACKS, journey, scenesOf, type TrackId } from "@/lib/journey";
import { LANTERNS, getLayout } from "./formations";
import { mediumUniforms, timeUniform } from "./lighting";
import { formationOf, stage, type Route } from "./route";
import { WAVES, WAVE_DEFINES } from "./waves";

/** One instanced mesh that rebuilds itself into every formation. */
class Shards {
  readonly geometry = new InstancedBufferGeometry();
  readonly material = new ShaderMaterial({
    vertexShader: shardVertex,
    fragmentShader: mediumChunk + shardFragment,
    defines: WAVE_DEFINES,
    uniforms: {
      ...mediumUniforms,
      uTime: timeUniform,
      uWaves: { value: WAVES },
      uFromOrigin: { value: new Vector4(0, 0, 0, 1) },
      uToOrigin: { value: new Vector4(0, 0, 0, 1) },
      uMorph: { value: 1 },
      uFromMotion: { value: 0 },
      uToMotion: { value: 0 },
      uLoose: { value: 0 },
      uParam: { value: 0 },
      uFocus: { value: -1 },
      uKindle: { value: 0 },
      uLanterns: { value: LANTERNS.map((place) => new Vector3(...place)) },
      // How far each light has unfolded into its project's shape.
      uLit: { value: new Float32Array(LANTERNS.length) },
      uPresence: { value: 0 },
    },
  });
  private pair = "";

  constructor(private readonly count: number) {
    const box = new BoxGeometry(1, 1, 1);
    this.geometry.setIndex(box.getIndex());
    this.geometry.setAttribute("position", box.getAttribute("position"));
    this.geometry.setAttribute("normal", box.getAttribute("normal"));
    this.geometry.instanceCount = count;

    const { place, size, spin } = getLayout("mark", count);
    const add = (name: string, array: Float32Array, itemSize: number) =>
      this.geometry.setAttribute(name, new InstancedBufferAttribute(array.slice(), itemSize));
    for (const side of ["aFrom", "aTo"]) {
      add(`${side}Place`, place, 4);
      add(`${side}Size`, size, 4);
      add(`${side}Spin`, spin, 4);
    }
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) seeds[i * 3] = (i * 0.618034) % 1;
    add("aSeed", seeds, 3);
  }

  private array(name: string) {
    const attribute = this.geometry.getAttribute(name);
    attribute.needsUpdate = true;
    return attribute.array as Float32Array;
  }

  /** Loads the two structures the shards are travelling between. */
  private load(track: TrackId, from: number, to: number) {
    const pair = `${track}:${from}:${to}`;
    if (pair === this.pair) return;
    this.pair = pair;
    const seeds = this.array("aSeed");
    const { uniforms } = this.material;
    for (const [side, index, motion, slot] of [
      ["aFrom", from, uniforms.uFromMotion, 1],
      ["aTo", to, uniforms.uToMotion, 2],
    ] as const) {
      const layout = getLayout(formationOf(track, index), this.count);
      this.array(`${side}Place`).set(layout.place);
      this.array(`${side}Size`).set(layout.size);
      this.array(`${side}Spin`).set(layout.spin);
      for (let i = 0; i < this.count; i++) seeds[i * 3 + slot] = layout.flow[i];
      motion.value = layout.motion;
    }
  }

  update(route: Route, delta: number) {
    const { track } = stage;
    this.load(track, stage.from, stage.to);
    const { uniforms } = this.material;
    const origin = (index: number, target: Vector4) =>
      target.set(...route.station(track, index), formationOf(track, index) === "mark" ? 1 : route.scale);
    origin(stage.from, uniforms.uFromOrigin.value);
    origin(stage.to, uniforms.uToOrigin.value);
    uniforms.uMorph.value = stage.morph;
    uniforms.uLoose.value = stage.loose;
    uniforms.uParam.value = stage.param;
    uniforms.uFocus.value = journey.focus;
    uniforms.uPresence.value = stage.shards;
    uniforms.uKindle.value = stage.kindle;
    const lit = uniforms.uLit.value as Float32Array;
    for (let i = 0; i < lit.length; i++) {
      const target = stage.kindle > 0.98 && i === journey.chosen ? 1 : 0;
      lit[i] = Math.abs(target - lit[i]) < 0.002 ? target : MathUtils.damp(lit[i], target, 5, Math.min(delta, 0.1));
      if (lit[i] !== target) journey.moving = true;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

export function ShardField({ count, route }: { count: number; route: Route }) {
  const mesh = useRef<Mesh>(null);
  const shards = useMemo(() => new Shards(count), [count]);

  useEffect(() => () => shards.dispose(), [shards]);

  // Works out the formations while the page is quiet, one at a time, so that
  // arriving at a scene never has to wait for its structure.
  useEffect(() => {
    if (!("requestIdleCallback" in window)) return;
    // This page first; the projects' once there is nothing else to prepare.
    const wanted = [...new Set([journey.track, ...(Object.keys(TRACKS) as TrackId[])].flatMap((track) =>
      scenesOf(track).map((_, index) => formationOf(track, index))))];
    let index = 0;
    const next = () => {
      getLayout(wanted[index], count);
      if (++index < wanted.length) request = window.requestIdleCallback(next);
    };
    let request = window.requestIdleCallback(next);
    return () => window.cancelIdleCallback(request);
  }, [count]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.visible = stage.shards > 0.005;
    if (mesh.current.visible) shards.update(route, delta);
  });

  return (
    <mesh
      ref={mesh}
      geometry={shards.geometry}
      material={shards.material}
      frustumCulled={false}
    />
  );
}
