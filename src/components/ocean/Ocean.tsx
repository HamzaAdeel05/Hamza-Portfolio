"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { useWebGL } from "@/lib/webgl";

// three.js only ever loads in the browser, in its own chunk.
const OceanScene = dynamic(() => import("./OceanScene"), { ssr: false });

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
  const canRender = useWebGL(false);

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
