import medium from "@/shaders/medium.glsl";
import noise from "@/shaders/noise.glsl";
import noiseLookup from "@/shaders/noiseLookup.glsl";
import sky from "@/shaders/sky.glsl";
import stage from "@/shaders/stageLight.glsl";
import waves from "@/shaders/waves.glsl";

/** Shader building blocks, in the order they depend on each other. */
export const noiseChunk = noise;
export const skyChunk = noiseLookup + sky;
export const stageChunk = stage;
export const wavesChunk = waves;
export const mediumChunk = waves + medium;
