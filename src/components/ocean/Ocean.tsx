"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore, type ReactNode } from "react";

// three.js only ever loads in the browser, in its own chunk.
const OceanScene = dynamic(() => import("./OceanScene"), { ssr: false });

let webglSupport: boolean | undefined;

function supportsWebGL() {
  if (webglSupport === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    webglSupport = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webglSupport;
}

const subscribe = () => () => {};

/** If the scene throws, leave the still backdrop in place. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Full-viewport ocean backdrop. The CSS gradient is server-rendered: it shows
 * while the scene loads and stays as the fallback when WebGL is unavailable.
 */
export function Ocean() {
  const canRender = useSyncExternalStore(subscribe, supportsWebGL, () => false);

  return (
    <div aria-hidden className="ocean-backdrop fixed inset-0 overflow-hidden">
      {canRender && (
        <SceneBoundary>
          <OceanScene />
        </SceneBoundary>
      )}
    </div>
  );
}
