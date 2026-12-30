"use client";

import { useState } from "react";

const block = "rounded-[2px] bg-ice/25";

/** One layout, any width: drag to watch it reorganise. */
export function ResponsiveDemo() {
  const [width, setWidth] = useState(100);
  const device = width < 52 ? "Phone" : width < 80 ? "Tablet" : "Desktop";

  return (
    <div className="max-w-[34rem]">
      <div className="@container overflow-hidden border border-white/20 bg-background/80 p-3" style={{ width: `${width}%` }} aria-hidden>
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-8 bg-white" />
          <div className="hidden gap-2 @xs:flex">
            {[0, 1, 2].map((i) => <div key={i} className="h-1.5 w-7 bg-mist/60" />)}
          </div>
          <div className="h-1.5 w-4 bg-mist/60 @xs:hidden" />
        </div>
        <div className="mt-4 grid gap-3 @md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-2 self-center">
            <div className="h-3.5 w-11/12 bg-white" />
            <div className="h-3.5 w-7/12 bg-white" />
            <div className="h-1.5 w-10/12 bg-mist/50" />
            <div className="h-1.5 w-8/12 bg-mist/50" />
          </div>
          <div className={`h-20 ${block}`} />
        </div>
        <div className="mt-3 grid gap-2 @xs:grid-cols-2 @md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`h-8 @md:h-12 ${block}`} />)}
        </div>
      </div>
      <label className="mt-5 flex items-center gap-5 text-sm text-mist">
        <span className="shrink-0">Resize the screen</span>
        <input type="range" min={34} max={100} value={width} aria-valuetext={device} onChange={(event) => setWidth(Number(event.target.value))} className="range" />
        <span className="w-16 shrink-0 text-right text-white">{device}</span>
      </label>
    </div>
  );
}
