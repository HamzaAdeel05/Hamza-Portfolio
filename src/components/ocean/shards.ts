import {
  BoxGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import shardFragment from "@/shaders/shardFragment.glsl";
import shardVertex from "@/shaders/shardVertex.glsl";
import { mediumChunk } from "./chunks";
import { LANTERNS, getLayout, type FormationId } from "./formations";
import { mediumUniforms, timeUniform } from "./lighting";
import { WAVES, WAVE_DEFINES } from "./waves";

/** An instanced mesh that rebuilds itself from any formation into any other. */
export class Shards {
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
      uFromParam: { value: 0 },
      uToParam: { value: 0 },
      uTurn: { value: new Vector2() },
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
  load(from: FormationId, to: FormationId) {
    const pair = `${from}:${to}`;
    if (pair === this.pair) return;
    this.pair = pair;
    const seeds = this.array("aSeed");
    const { uniforms } = this.material;
    for (const [side, formation, motion, slot] of [
      ["aFrom", from, uniforms.uFromMotion, 1],
      ["aTo", to, uniforms.uToMotion, 2],
    ] as const) {
      const layout = getLayout(formation, this.count);
      this.array(`${side}Place`).set(layout.place);
      this.array(`${side}Size`).set(layout.size);
      this.array(`${side}Spin`).set(layout.spin);
      for (let i = 0; i < this.count; i++) seeds[i * 3 + slot] = layout.flow[i];
      motion.value = layout.motion;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
