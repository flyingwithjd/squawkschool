// Build the minified Three.js subset that lesson diagrams import.
// The full build stays in vendor/three for Radio Trainer and Node tests.
//   npm install --prefix /tmp/qa esbuild
//   NODE_PATH=/tmp/qa/node_modules node tools/build-three.mjs
// Run again after a lesson diagram starts using a new Three.js export.
// `node tools/build-three.mjs --check` needs no esbuild.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = "vendor/three/build/three.course.min.js";
const SOURCE = path.join(ROOT, "vendor/three/build/three.module.js");
const ADDONS = {
  LineSegments2: "lines/LineSegments2", LineSegmentsGeometry: "lines/LineSegmentsGeometry",
  LineMaterial: "lines/LineMaterial", OrbitControls: "controls/OrbitControls"
};
// Common extras, so a small diagram edit rarely needs a rebuild.
const SPARE = `AmbientLight Box3 BoxGeometry BufferAttribute BufferGeometry CanvasTexture CatmullRomCurve3 CircleGeometry
  Clock Color ConeGeometry CylinderGeometry DirectionalLight DoubleSide EdgesGeometry Euler Float32BufferAttribute Group
  HemisphereLight Line LineBasicMaterial LineDashedMaterial LineLoop LineSegments MathUtils Matrix4 Mesh MeshBasicMaterial
  MeshLambertMaterial MeshStandardMaterial Object3D OrthographicCamera PlaneGeometry Points PointsMaterial Quaternion
  Raycaster RingGeometry Scene Shape ShapeGeometry SphereGeometry Sprite SpriteMaterial TorusGeometry TubeGeometry
  Vector2 Vector3 Vector4`.split(/\s+/);

export async function neededExports() {
  const three = await import(SOURCE);
  const names = new Set();
  const dir = path.join(ROOT, "js/viz");
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".js")) continue;
    const text = fs.readFileSync(path.join(dir, file), "utf8");
    for (const [, list] of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*three[^"']*["']/g))
      for (const item of list.split(",")) { const n = item.trim().split(/\s+/)[0]; if (n in three) names.add(n); }
    for (const [, n] of text.matchAll(/\b(?:T|THREE|Three|three)\.([A-Z]\w*)/g)) if (n in three) names.add(n);
  }
  return names;
}

if (process.argv.includes("--check")) {
  const built = await import(path.join(ROOT, OUT));
  const missing = [...await neededExports(), ...Object.keys(ADDONS)].filter(n => !(n in built));
  if (missing.length) { console.error("Rebuild " + OUT + " for: " + missing.join(", ")); process.exit(1); }
  console.log("Three.js subset covers every lesson diagram.");
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const esbuild = createRequire(import.meta.url)("esbuild");
  const names = [...new Set([...await neededExports(), ...SPARE])].sort();
  const contents = `export {${names.join(",")}} from "three";\n` +
    Object.entries(ADDONS).map(([n, f]) => `export {${n}} from "./vendor/three/addons/${f}.js";`).join("\n");
  await esbuild.build({
    stdin: { contents, resolveDir: ROOT }, bundle: true, minify: true, format: "esm", target: "es2020",
    alias: { three: SOURCE }, legalComments: "none", outfile: path.join(ROOT, OUT),
    banner: { js: "/*! three.js r181 (c) 2010-2025 three.js authors, MIT. Lesson subset built by tools/build-three.mjs */" }
  });
  console.log(OUT, fs.statSync(path.join(ROOT, OUT)).size, "bytes,", names.length, "exports");
}
