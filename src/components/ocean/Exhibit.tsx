"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Mesh } from "three";
import { journey } from "@/lib/journey";
import { EXHIBITS } from "./exhibits";
import { OVERVIEW, stage, type Route } from "./route";
import { Shards } from "./shards";

/** Seconds for one project's object to become the next. */
const CHANGE = 1.15;
const { damp, smoothstep } = MathUtils;

type State = { from: number; to: number; change: number; clock: number; left: number; x: number; y: number };

function show(shards: Shards, current: State, pointer: { x: number; y: number }, { here, calm, route, step }: {
  /** How much of it is there, as the camera comes and goes: 0 to 1. */
  here: number;
  calm: boolean;
  route: Route;
  step: number;
}) {
  // Finish becoming one thing before becoming the next, but don't dawdle.
  const wanted = journey.chosen;
  if (current.to < 0) {
    Object.assign(current, { from: wanted, to: wanted, change: 1, clock: 0 });
  } else if (current.change === 1 && wanted !== current.to) {
    Object.assign(current, { from: current.to, to: wanted, change: 0, left: current.clock, clock: 0 });
  }
  const hurry = wanted === current.to ? 1 : 2.6;
  current.change = calm ? 1 : Math.min(1, current.change + (step * hurry) / CHANGE);
  if (current.change < 1 || here < 1 || current.clock < 4) journey.moving = true;
  // Its own life begins as it arrives.
  if (current.change > 0.55) current.clock += step;

  const [a, b] = [EXHIBITS[current.from], EXHIBITS[current.to]];
  shards.load(a.formation, b.formation);
  const room = route.room(stage.position);
  const { uniforms } = shards.material;
  const scaleOf = ({ size: [w, h] }: typeof a) => Math.min(room.width / w, room.height / h, 1.15);
  uniforms.uFromOrigin.value.set(...room.centre, scaleOf(a));
  uniforms.uToOrigin.value.set(...room.centre, scaleOf(b));
  const eased = smoothstep(current.change, 0, 1);
  uniforms.uMorph.value = eased;
  uniforms.uLoose.value = calm ? 0 : 1 - here;
  uniforms.uPresence.value = smoothstep(here, 0, 0.5);
  uniforms.uFromParam.value = a.live(calm ? 9 : current.left);
  uniforms.uToParam.value = b.live(calm ? 9 : current.clock);

  const sway = calm ? 0 : Math.sin(performance.now() * 0.00042) * 0.16;
  current.x = damp(current.x, pointer.x * 0.75, 3, step);
  current.y = damp(current.y, pointer.y * 0.4, 3, step);
  uniforms.uTurn.value.set(
    MathUtils.lerp(a.turn[0], b.turn[0], eased) + current.x + sway,
    MathUtils.lerp(a.turn[1], b.turn[1], eased) + current.y,
  );
}

/**
 * The chosen project of the overview, as an object in the water. Point at
 * another and the same shards rebuild into that. It leans towards the pointer.
 */
export function Exhibit({ count, calm, route }: { count: number; calm: boolean; route: Route }) {
  const mesh = useRef<Mesh>(null);
  const shards = useMemo(() => new Shards(count), [count]);
  const state = useRef<State>({ from: -1, to: -1, change: 1, clock: 0, left: 0, x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => () => shards.dispose(), [shards]);

  useEffect(() => {
    if (calm) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = event.clientX / window.innerWidth - 0.5;
      pointer.current.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [calm]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const at = stage.position - OVERVIEW;
    const here = stage.track === "home" ? smoothstep(at, 0, 0.3) * (1 - smoothstep(at, 0.8, 1.05)) : 0;
    mesh.current.visible = here > 0.01;
    if (mesh.current.visible) show(shards, state.current, pointer.current, { here, calm, route, step: Math.min(delta, 0.1) });
    else state.current.to = -1;
  });

  return <mesh ref={mesh} geometry={shards.geometry} material={shards.material} frustumCulled={false} />;
}
