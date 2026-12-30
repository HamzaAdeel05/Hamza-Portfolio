import {
  BufferAttribute,
  BufferGeometry,
  ExtrudeGeometry,
  Shape,
} from "three";
import { HA_BARS, HA_BLADES } from "@/lib/haOutline";

/** Centre height above the water, and size (m per outline unit). */
export const MONOGRAM_HEIGHT = 8.4;
export const MONOGRAM_SCALE = 2.05;

/** 0 = dark, 1 = fully lit. */
export const monogramPower = { value: 0 };

const CHAMFER = 0.045;
const BLADE_DEPTH = 1.3;
/** Bars sit back from the blades, which keeps the relief readable. */
const BAR_DEPTH = 1.0;

/** One geometry, one draw call. aEdge marks the chamfers. */
export function createMonogramGeometry(): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const edges: number[] = [];
  const pieces = [
    ...HA_BLADES.map((outline) => ({ outline, depth: BLADE_DEPTH })),
    ...HA_BARS.map((outline) => ({ outline, depth: BAR_DEPTH })),
  ];

  for (const { outline, depth } of pieces) {
    const shape = new Shape();
    outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
    shape.closePath();

    const solid = new ExtrudeGeometry(shape, {
      depth: depth - CHAMFER * 2,
      bevelThickness: CHAMFER,
      bevelSize: CHAMFER,
      bevelOffset: -CHAMFER,
      bevelSegments: 1,
    });
    solid.translate(0, 0, CHAMFER - depth / 2);

    const position = solid.getAttribute("position");
    const normal = solid.getAttribute("normal");
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      const tilt = Math.abs(normal.getZ(i));
      edges.push(tilt > 0.2 && tilt < 0.95 ? 1 : 0);
    }
    solid.dispose();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geometry.setAttribute("aEdge", new BufferAttribute(new Float32Array(edges), 1));
  return geometry;
}
