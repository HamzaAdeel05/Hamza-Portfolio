import {
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RGFormat,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from "three";
import simulationFragment from "@/shaders/rippleSimulation.glsl";

const MAX_DROPS = 4;
const STEP = 1 / 60;
const MAX_STEPS_PER_FRAME = 3;
const WAVE_SPEED = 2.1; // m/s
/** Ripples have fully decayed by then, so the simulation can sleep. */
const SETTLE_TIME = 14;

/** Patch of water covered by the simulation: centre x, centre z, size (m). */
export const RIPPLE_REGION = new Vector3(0, -15, 46);

const passthroughVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** GPU ripple state, ping-ponged between two half-float render targets. */
export class RippleSimulation {
  /** Always points at the latest state; share it with the water material. */
  readonly output: { value: Texture };

  private read: WebGLRenderTarget;
  private write: WebGLRenderTarget;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly pendingDrops: Vector4[] = [];
  private readonly nextCentre = new Vector2(RIPPLE_REGION.x, RIPPLE_REGION.y);
  private accumulator = 0;
  private idleTime = SETTLE_TIME;

  constructor(readonly resolution: number) {
    this.read = this.createTarget();
    this.write = this.createTarget();
    this.output = { value: this.read.texture };

    const cell = RIPPLE_REGION.z / resolution;
    this.quad = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: passthroughVertex,
        fragmentShader: simulationFragment,
        blending: NoBlending,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uState: { value: null },
          uTexel: { value: 1 / resolution },
          uCourant2: { value: ((WAVE_SPEED * STEP) / cell) ** 2 },
          uShift: { value: new Vector2() },
          uRegion: { value: RIPPLE_REGION },
          uStroke: { value: new Vector4() },
          uStrokeStrength: { value: 0 },
          uDrops: {
            // Radius 1, strength 0: an empty slot. (Vector4 defaults to w = 1.)
            value: Array.from(
              { length: MAX_DROPS },
              () => new Vector4(0, 0, 1, 0),
            ),
          },
        },
      }),
    );
    this.quad.frustumCulled = false;
  }

  /** Keeps the patch around the viewer. Ripples stay where they are. */
  follow(x: number, z: number) {
    // Whole cells only, so moving never blurs the state.
    const cell = RIPPLE_REGION.z / this.resolution;
    this.nextCentre.set(Math.round(x / cell) * cell, Math.round(z / cell) * cell);
  }

  /** Drags a small disturbance along the segment from -> to. */
  stroke(from: Vector3, to: Vector3, strength: number) {
    const { uStroke, uStrokeStrength } = this.quad.material.uniforms;
    // Several moves can land between steps: extend the segment, don't drop it.
    if (uStrokeStrength.value === 0) {
      uStroke.value.set(from.x, from.z, to.x, to.z);
    } else {
      uStroke.value.z = to.x;
      uStroke.value.w = to.z;
    }
    uStrokeStrength.value = Math.max(uStrokeStrength.value, strength);
    this.idleTime = 0;
  }

  drop(point: Vector3, radius: number, strength: number) {
    if (this.pendingDrops.length >= MAX_DROPS) this.pendingDrops.shift();
    this.pendingDrops.push(new Vector4(point.x, point.z, radius, strength));
    this.idleTime = 0;
  }

  update(renderer: WebGLRenderer, delta: number) {
    if (this.idleTime >= SETTLE_TIME) {
      RIPPLE_REGION.setX(this.nextCentre.x).setY(this.nextCentre.y);
      return;
    }
    this.idleTime += delta;
    this.accumulator = Math.min(
      this.accumulator + delta,
      STEP * MAX_STEPS_PER_FRAME,
    );
    if (this.accumulator < STEP) return;

    const { uniforms } = this.quad.material;
    uniforms.uShift.value.set(
      (this.nextCentre.x - RIPPLE_REGION.x) / RIPPLE_REGION.z,
      (this.nextCentre.y - RIPPLE_REGION.y) / RIPPLE_REGION.z,
    );
    RIPPLE_REGION.setX(this.nextCentre.x).setY(this.nextCentre.y);

    const drops: Vector4[] = uniforms.uDrops.value;
    drops.forEach((drop, i) => {
      const pending = this.pendingDrops[i];
      if (pending) drop.copy(pending);
    });
    this.pendingDrops.length = 0;

    const previousTarget = renderer.getRenderTarget();
    while (this.accumulator >= STEP) {
      this.accumulator -= STEP;
      uniforms.uState.value = this.read.texture;
      renderer.setRenderTarget(this.write);
      renderer.render(this.quad, this.camera);
      [this.read, this.write] = [this.write, this.read];

      // Input is an impulse: apply it on the first step only.
      uniforms.uStrokeStrength.value = 0;
      uniforms.uShift.value.set(0, 0);
      drops.forEach((drop) => drop.set(0, 0, 1, 0));
    }
    renderer.setRenderTarget(previousTarget);
    this.output.value = this.read.texture;
  }

  dispose() {
    this.read.dispose();
    this.write.dispose();
    this.quad.geometry.dispose();
    this.quad.material.dispose();
  }

  private createTarget() {
    return new WebGLRenderTarget(this.resolution, this.resolution, {
      type: HalfFloatType,
      format: RGFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
  }
}
