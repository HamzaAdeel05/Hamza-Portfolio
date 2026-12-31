"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { ambience } from "@/lib/ambience";
import { journey, scenesOf, type TrackId } from "@/lib/journey";
import { LANTERNS } from "./formations";
import { lensUniforms, setDawn, setWater, timeUniform } from "./lighting";
import { OVERVIEW, poseStage, stage, type Route } from "./route";
import { setWaveTime, waveHeight } from "./waves";

/** Beyond this many scenes, travelling would be a blur: cut instead. */
const JUMP = 1.9;
/** Seconds it takes to enter a light, and for a project to assemble. */
const PLUNGE = 0.5;
const INTRO = 2.2;
/** If the page never comes, let go. */
const GIVE_UP = 6000;

const lantern = new Vector3();
const ahead = new Vector3();

/**
 * The only thing that moves the camera. It follows the scroll position along
 * the route with a little inertia, so wheel steps become one glide.
 */
export function SceneDirector({ calm, route }: { calm: boolean; route: Route }) {
  const state = useRef({ position: -1, target: 0, veil: 1, jumping: false, bank: 0, x: 0, track: "" as TrackId | "", intro: 1, plunge: 0 });

  // Registered first, so everything else sees this frame's values.
  useFrame(({ camera, gl }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    // Clamped: returning to a background tab must not make the sea jump.
    const step = Math.min(delta, 0.1);
    timeUniform.value += step * (calm ? 0.35 : 0.8);
    setWaveTime(timeUniform.value);

    const { current } = state;
    // Reduced motion: no flight. Each scene is seen from one still place.
    if (current.track === "") current.track = journey.track;
    // Another page: stay in this one until it is dark.
    const leaving = current.track !== journey.track;
    const target = leaving
      ? current.position
      : calm
        ? restPosition(current.track, Math.floor(journey.position))
        : journey.position;
    const plunging = journey.plunge > 0 && performance.now() - journey.plunge < GIVE_UP;
    current.plunge = plunging ? Math.min(1, current.plunge + step / PLUNGE) : 0;
    const speed = Math.abs(target - current.target);
    current.target = target;
    if (current.position < 0) current.position = target;

    const away = target - current.position;
    if (Math.abs(away) > (calm ? 0.01 : JUMP)) current.jumping = true;
    if (plunging || leaving) {
      current.veil = Math.max(0, current.veil - step / (plunging ? PLUNGE : 0.25));
      if (leaving && current.veil === 0) {
        current.track = journey.track;
        current.position = calm ? restPosition(current.track, Math.floor(journey.position)) : journey.position;
        current.target = current.position;
        current.jumping = false;
        current.intro = current.track === "home" || calm ? 1 : 0;
      }
    } else if (current.jumping) {
      // A menu link far away: dark, move, light. Waits for the page to stop.
      current.veil = Math.max(0, current.veil - step / 0.25);
      if (current.veil === 0 && speed < 0.03) {
        current.position = calm ? target : target - Math.sign(away) * 0.22;
        current.jumping = false;
      }
    } else {
      current.veil = Math.min(1, current.veil + step / 0.6);
      current.position = MathUtils.damp(current.position, target, 4.2, step);
    }
    gl.domElement.style.opacity = current.veil === 1 ? "" : String(current.veil);

    if (!leaving) current.intro = Math.min(1, current.intro + step / INTRO);
    const { track } = current;
    poseStage(route, track, current.position, MathUtils.smoothstep(current.intro, 0, 1));
    const param = journey.params[journey.scene] ?? 0.5;
    stage.param = MathUtils.damp(stage.param, param, 4, step);
    journey.moving =
      current.veil < 1 ||
      current.intro < 1 ||
      plunging ||
      Math.abs(target - current.position) > 0.0004 ||
      Math.abs(param - stage.param) > 0.004 ||
      Math.abs(current.bank) > 0.001 ||
      lensUniforms.uWet.value > 0.01;
    setDawn(stage.dawn);

    const pose: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    route.sample(track, current.position, pose);
    const [x, y, z, pitch, yaw] = pose;

    // A slow drift: a breath above the water, a swell below it.
    const t = calm ? 0 : timeUniform.value;
    const below = MathUtils.smoothstep(-y, 1, 9);
    const drift = 0.15 + below * 0.55;
    camera.position.set(
      x + Math.sin(t * 0.21) * drift,
      y + Math.sin(t * 0.37) * (0.04 + below * 0.3),
      z + Math.sin(t * 0.17) * drift,
    );
    // Leans into sideways flight, like something with weight.
    const sideways = calm || step === 0 ? 0 : (x - current.x) / step;
    current.x = x;
    current.bank = MathUtils.damp(current.bank, MathUtils.clamp(-sideways * 0.0022, -0.07, 0.07), 2.5, step);
    camera.rotation.set(
      pitch + Math.sin(t * 0.29) * (0.003 + below * 0.006),
      yaw + Math.sin(t * 0.13) * (0.005 + below * 0.008),
      current.bank + Math.sin(t * 0.23) * (0.002 + below * 0.006),
      "YXZ",
    );
    if (camera.fov !== route.fov) {
      camera.fov = route.fov;
      camera.updateProjectionMatrix();
    }
    if (track === "home" && Math.abs(current.position - OVERVIEW - 0.5) < 1) {
      const [sx, sy, sz] = route.station("home", OVERVIEW);
      const place = (i: number) => {
        const [lx, ly, lz] = LANTERNS[i];
        return lantern.set(sx + lx * route.scale, sy + ly * route.scale, sz + lz * route.scale);
      };
      if (current.plunge > 0 && !calm) {
        // Into the chosen project, turning to face it.
        const t = current.plunge ** 2;
        ahead.set(...route.room(current.position).centre).sub(camera.position);
        camera.position.addScaledVector(ahead, t * 0.86);
        const yaw = Math.atan2(-ahead.x, -ahead.z);
        const pitch = Math.atan2(ahead.y, Math.hypot(ahead.x, ahead.z));
        camera.rotation.y += (yaw - camera.rotation.y) * Math.min(1, t * 1.6);
        camera.rotation.x += (pitch - camera.rotation.x) * Math.min(1, t * 1.6);
      }
      camera.updateMatrixWorld();
      for (let i = 0; i < LANTERNS.length; i++) {
        place(i).project(camera);
        journey.lights[i * 2] = lantern.x / 2 + 0.5;
        journey.lights[i * 2 + 1] = 0.5 - lantern.y / 2;
      }
    }
    camera.updateMatrixWorld();

    const surface = Math.abs(camera.position.y) < 2
      ? waveHeight(camera.position.x, camera.position.z, timeUniform.value)
      : 0;
    const depth = surface - camera.position.y;
    setWater(depth, stage, step);
    ambience.setDepth(depth);
    journey.depth = depth;
    journey.bank = current.bank;
  });
  return null;
}

/** A representative view of each scene for visitors who prefer less motion. */
function restPosition(track: TrackId, index: number) {
  if (track === "home" && index <= 0) return 0;
  const count = scenesOf(track).length;
  if (index >= count - 1) return track === "home" ? count : count - 0.45;
  return index + 0.55;
}
