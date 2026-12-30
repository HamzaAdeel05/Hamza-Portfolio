"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  FramebufferTexture,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  type Camera,
  type WebGLRenderer,
} from "three";
import lensFragment from "@/shaders/lensFragment.glsl";
import screenVertex from "@/shaders/screenVertex.glsl";
import { mediumChunk, skyChunk } from "./chunks";
import { CROSSING, lensUniforms, lightingUniforms, mediumUniforms, timeUniform } from "./lighting";
import { WAVES, WAVE_DEFINES } from "./waves";

/** Metres of water below which the picture needs no more bending. */
const SETTLED = 12;

/** Bends the finished picture. Costs nothing away from the surface. */
class LensPass {
  private picture?: FramebufferTexture;
  private readonly size = new Vector2();
  private readonly scene = new Scene();
  private readonly material = new ShaderMaterial({
    vertexShader: screenVertex,
    fragmentShader: mediumChunk + skyChunk + lensFragment,
    defines: WAVE_DEFINES,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...mediumUniforms,
      ...lightingUniforms,
      ...lensUniforms,
      uTime: timeUniform,
      uWaves: { value: WAVES },
      uPicture: { value: null },
    },
  });
  private readonly quad = new Mesh(new PlaneGeometry(2, 2), this.material);

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  /** Builds every shader in the scene now, not in the middle of a dive. */
  prepare(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
    void renderer.compileAsync(scene, camera);
    void renderer.compileAsync(this.scene, camera);
  }

  render(renderer: WebGLRenderer, camera: Camera) {
    const depth = mediumUniforms.uDepth.value;
    if ((depth < -CROSSING || depth > SETTLED) && lensUniforms.uWet.value < 0.01) return;

    renderer.getDrawingBufferSize(this.size);
    const { x, y } = this.size;
    if (this.picture?.image.width !== x || this.picture?.image.height !== y) {
      this.picture?.dispose();
      this.picture = new FramebufferTexture(x, y);
      this.material.uniforms.uPicture.value = this.picture;
    }
    renderer.copyFramebufferToTexture(this.picture);
    renderer.autoClear = false;
    renderer.render(this.scene, camera);
    renderer.autoClear = true;
  }

  dispose() {
    this.picture?.dispose();
    this.quad.geometry.dispose();
    this.material.dispose();
  }
}

/** Draws the frame. Priority 1 runs last and replaces the default render. */
export function Lens() {
  const pass = useMemo(() => new LensPass(), []);
  const { gl, scene, camera } = useThree();
  useEffect(() => pass.prepare(gl, scene, camera), [pass, gl, scene, camera]);
  useEffect(() => () => pass.dispose(), [pass]);

  useFrame(({ gl, scene, camera }) => {
    gl.render(scene, camera);
    pass.render(gl, camera);
  }, 1);
  return null;
}
