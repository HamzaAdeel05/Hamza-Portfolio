import { HA_BARS, HA_BLADES, type Point } from "@/lib/haOutline";

const toPath = (points: Point[]) =>
  `M${points.map(([x, y]) => `${x} ${-y}`).join("L")}Z`;

const path = [...HA_BLADES, ...HA_BARS].map(toPath).join("");

/** The flat version of the 3D identity, for use as a logo. */
export function HAMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-2.15 -2 4.45 3.85" fill="currentColor" aria-hidden className={className}>
      <path d={path} />
    </svg>
  );
}
