// The home and radio illustrations only rotate, trace and hide lines.
// Bake the lesson meshes once so entry pages can skip the full 3D library.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import * as T from "../vendor/three/build/three.module.js";
import {buildPlane} from "../js/viz/c172-model.js";
import {buildDisplayPlane} from "../js/viz/display-fleet.js";
import {GOLD} from "../js/viz/wire-palette.js";
import {centers} from "../js/viz/airframe-centers.js";
import {traceTimes} from "../js/views/airframe-trace.js";
import {fleet} from "../js/views/hero172.js";

// Only silhouette candidates need their two adjacent face normals. Store
// each direction as two signed shorts using octahedral encoding.
function outlineNormals(wire, start) {
  const {position,flankA,flankB}=wire.attributes;
  const packed=new Int16Array((position.count-start)*2);
  let at=0;
  for(let i=start;i<position.count;i+=2){
    for(const face of [flankA,flankB]){
      const x=face.getX(i),y=face.getY(i),z=face.getZ(i);
      const d=Math.abs(x)+Math.abs(y)+Math.abs(z);
      const u=x/d,v=y/d;
      packed[at++]=Math.round(32767*(z<0?(1-Math.abs(v))*(u<0?-1:1):u));
      packed[at++]=Math.round(32767*(z<0?(1-Math.abs(u))*(v<0?-1:1):v));
    }
  }
  return packed;
}

// Positions in 1/1024 ft. Each wire endpoint references the same position
// pool as the depth mesh and carries a two-bit ink and an eight-bit time.
export function serialize(id) {
  const skyhawk = id === "c172";
  const root = skyhawk ? buildPlane(T,{exteriorOnly:true,freeze:true,accent:GOLD}).root : buildDisplayPlane(T,id,GOLD);
  const skin = root.getObjectByProperty("isMesh", true).geometry;
  const wire = root.getObjectByProperty("isLineSegments", true).geometry;
  const colors = [], coords = [], pool = new Map(), rgb = new T.Color();
  function point(position, i) {
    const xyz = centers[id].map((v,k) => Math.round((position.array[i*3+k]-v)*1024));
    const key = xyz.join(",");
    if (!pool.has(key)) {
      if (xyz.some(n => !Number.isFinite(n) || n < -32768 || n > 32767)) throw Error("Invalid point on "+id);
      pool.set(key, pool.size);
      coords.push(...xyz);
    }
    return pool.get(key);
  }
  const faces = Uint16Array.from(skin.index.array, i => point(skin.attributes.position, i));
  const skinCount = pool.size;
  const {position, color} = wire.attributes;
  const lines = new Uint16Array(position.count);
  for (let i=0; i<position.count; i++) {
    const ink = rgb.fromBufferAttribute(color,i).getHex();
    if (!colors.includes(ink)) colors.push(ink);
    lines[i] = point(position,i) | colors.indexOf(ink)<<14;
  }
  if (pool.size>16384 || colors.length!==4) throw Error("Fleet format exceeded for "+id);
  const times = Uint8Array.from(traceTimes(wire), t => Math.round(Math.min(1,Math.max(0,t))*255));
  const regular = wire.groups[0].count;
  const header = new Uint16Array([pool.size,skinCount,faces.length,lines.length,regular]);
  const inks = colors.flatMap(c => [c>>16, c>>8&255, c&255]);
  return Buffer.concat([header,new Uint8Array(inks),new Int16Array(coords),faces,lines,times,outlineNormals(wire,regular)].map(a=>Buffer.from(a.buffer)));
}
export function writeFleet(){
  const dir=new URL("../assets/fleet/",import.meta.url);
  mkdirSync(dir,{recursive:true});
  for(const id of fleet){
    const file=new URL(id+".bin",dir), data=serialize(id);
    if(!existsSync(file)||!readFileSync(file).equals(data)) writeFileSync(file,data);
  }
}
if (fileURLToPath(import.meta.url)===process.argv[1]) writeFleet();
