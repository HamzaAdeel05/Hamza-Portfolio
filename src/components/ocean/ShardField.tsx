"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Mesh, Vector4 } from "three";
import { TRACKS, journey, scenesOf, type TrackId } from "@/lib/journey";
import { EXHIBITS } from "./exhibits";
import { getLayout } from "./formations";
import { formationOf, stage, type Route } from "./route";
import { Shards } from "./shards";

/** The main structures: whatever the journey is passing between. */
function follow(shards: Shards, route: Route, delta: number) {
  const { track } = stage;
  shards.load(formationOf(track, stage.from), formationOf(track, stage.to));
  const { uniforms } = shards.material;
  const origin = (index: number, target: Vector4) =>
    target.set(...route.station(track, index), formationOf(track, index) === "mark" ? 1 : route.scale);
  origin(stage.from, uniforms.uFromOrigin.value);
  origin(stage.to, uniforms.uToOrigin.value);
  uniforms.uMorph.value = stage.morph;
  uniforms.uLoose.value = stage.loose;
  uniforms.uFromParam.value = uniforms.uToParam.value = stage.param;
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

export function ShardField({ count, route }: { count: number; route: Route }) {
  const mesh = useRef<Mesh>(null);
  const shards = useMemo(() => new Shards(count), [count]);

  useEffect(() => () => shards.dispose(), [shards]);

  // Works out the formations while the page is quiet, one at a time, so that
  // arriving at a scene never has to wait for its structure.
  useEffect(() => {
    if (!("requestIdleCallback" in window)) return;
    // This page first; the projects' once there is nothing else to prepare.
    const wanted = [...new Set([
      ...[journey.track, ...(Object.keys(TRACKS) as TrackId[])].flatMap((track) =>
        scenesOf(track).map((_, index) => formationOf(track, index))),
      ...EXHIBITS.map(({ formation }) => formation),
    ])];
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
    if (mesh.current.visible) follow(shards, route, delta);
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
