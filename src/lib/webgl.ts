import { useSyncExternalStore } from "react";

let support: boolean | undefined;

function supportsWebGL() {
  if (support === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    support = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return support;
}

const subscribe = () => () => {};

/** Whether the 3D scene can be drawn. The server cannot know: it is told what to assume. */
export const useWebGL = (assumed: boolean) => useSyncExternalStore(subscribe, supportsWebGL, () => assumed);
