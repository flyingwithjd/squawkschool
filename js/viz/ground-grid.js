import { Float32BufferAttribute, GridHelper } from "../../vendor/three/build/three.course.min.js?v=c2f8d58401";

// Keep the original spacing and centre lines. The fade belongs to the
// grid itself, so turning the camera never dims the airplane or its cues.
export function groundGrid(size, divisions, color, opacity, centerColor = color) {
  const grid = new GridHelper(size, divisions, centerColor, color);
  const { geometry, material } = grid;
  const { position: ends, color: ink } = geometry.attributes;
  const vertices = [], colors = [], indices = [];
  // Each GridHelper line starts and ends on the perimeter. Sample along
  // it once so both renderers can interpolate opacity in one draw call.
  const steps = 24;
  for (let i = 0; i < ends.count; i += 2) {
    const x0 = ends.getX(i), z0 = ends.getZ(i);
    const dx = ends.getX(i + 1) - x0, dz = ends.getZ(i + 1) - z0;
    for (let j = 0; j <= steps; j++) {
      const x = x0 + dx * j / steps, z = z0 + dz * j / steps;
      const radius = 2 * Math.hypot(x, z) / size;
      const t = Math.max(0, Math.min(1, (1 - radius) / .72));
      const alpha = t * t * (3 - 2 * t);
      const k = vertices.length / 3;
      if (j && (alpha || colors[colors.length - 1])) indices.push(k - 1, k);
      vertices.push(x, 0, z);
      colors.push(ink.getX(i), ink.getY(i), ink.getZ(i), alpha);
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  material.transparent = true;
  material.depthWrite = false;
  material.opacity = opacity;
  return grid;
}
