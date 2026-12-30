"use client";

import type { ReactNode } from "react";
import { setFocus } from "@/lib/journey";

/** Pointing at this lights the matching part of the 3D formation. */
export function FocusItem({ group, className, children }: { group: number; className?: string; children: ReactNode }) {
  return (
    <li className={className} onPointerEnter={() => setFocus(group)} onPointerLeave={() => setFocus(-1)}>
      {children}
    </li>
  );
}
