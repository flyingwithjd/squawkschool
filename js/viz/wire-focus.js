// Quiet Wire. Depth masks keep the visible strokes distinct from the far side.
// Gold confirms a part. Ivory previews a part or holds an unconfirmed answer.
import * as T from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { ivoryParts } from "./part-preview.js?v=ca0d48736e";
import { reduced } from "../core/util.js?v=ca0d48736e";

import { GOLD, IVORY, NAVY } from "./wire-palette.js?v=ca0d48736e";
const surface = new T.Color(0x101721);
const navy = new T.Color(NAVY);
const ease = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// Mutate only model colors, never opacity or depth. This also preserves
// occlusion in the software renderer, which uses these same attributes.
function surfaceColors(model, parts) {
  const saved = new Set();
  for (const mesh of model.meshes) {
    const group = parts.get(mesh.userData.part);
    const mat = mesh.material;
    if (!group || !mat.color || mat.colorWrite === false) continue;
    const attr = mat.vertexColors && mesh.geometry.attributes.color;
    if (attr) {
      if (saved.has(attr)) continue;
      saved.add(attr);
      const source = attr.array.slice();
      group.faces.push((dim, lit) => {
        const a = 1 - dim - lit, r = surface.r*dim + navy.r*lit;
        const g = surface.g*dim + navy.g*lit, b = surface.b*dim + navy.b*lit;
        const out = attr.array;
        for (let i=0; i<source.length; i+=attr.itemSize) {
          out[i] = source[i]*a + r;
          out[i+1] = source[i+1]*a + g;
          out[i+2] = source[i+2]*a + b;
        }
        attr.needsUpdate = true;
      });
    } else {
      // Face materials are shared by unrelated components in the source model.
      if (!group.materials.has(mat)) {
        const copy = mat.clone();
        group.materials.set(mat,copy);
        group.faces.push((dim,lit) => copy.color.copy(mat.color)
          .lerp(surface,dim/(1-lit)).lerp(navy,lit));
      }
      mesh.material = group.materials.get(mat);
    }
  }
}

export function wireFocus(model, ink, inkLines, resolution, kick) {
  const parts = new Map(Object.entries(model.parts).map(([key,part])=>[key,{
    key,part,color:GOLD,tentative:false,faces:[],materials:new Map(),from:0,to:0,level:0,last:-1,lastDim:-1
  }]));
  const quiet=!!ink.focus;
  // A thin airframe has no filled surfaces to keep the silhouette readable.
  const attenuation = quiet || model.colorSection ? .24 : .755;
  let baseOpacity = ink.opacity, ready = quiet, dirty = false;
  let start = 0, duration = 0, dim = 0, from = 0, to = 0;
  let selected = new Set(), hovering = new Set(), paintedHover = hovering, ivory = hovering;
  function lines(group) {
    // Allocate one clean stroke only for parts that are actually shown.
    const mat = new LineMaterial({
      color:GOLD, linewidth:quiet ? 1.95 : 1.45, resolution, transparent:true, depthWrite:false
    });
    group.wire = mat;
    group.part.subs.forEach(({obj,segs})=>{
      if (!segs.length) return;
      const path = new LineSegments2(new LineSegmentsGeometry().setPositions(segs),mat);
      path.renderOrder = 2;
      obj.add(path);
    });
  }
  function select(names, ms=1450, {tentative=false}={}) {
    const next = new Set([].concat(names||[]).filter(n=>parts.has(n)));
    // Pointerup clears hover just before the click handler selects a
    // part. Start from what was actually on screen in the last frame.
    // A click holds the wire at full strength. A correct answer can
    // change only the color (all three gear choices point at the wheels).
    const confirming = next.size > 0 && [...next].every(k=>paintedHover.has(k));
    if (!confirming && ![...parts.values()].some(p=>
      p.to!==Number(next.has(p.key)) || (p.to && p.tentative!==tentative))) return;
    selected = next;
    ivory = ivoryParts(selected, hovering);
    let moving=false;
    for (const p of parts.values()) {
      p.to = Number(next.has(p.key));
      // Keep the old hue while receding. A missed part must never flash gold.
      if (p.to) p.tentative=tentative;
      p.from = confirming ? p.last : p.level;
      if(p.from!==p.to)moving=true;
    }
    from = confirming ? 1 : dim;
    to = Number(!!next.size);
    start = performance.now();
    duration = reduced() || (!moving && from===to) ? 0 : quiet ? Math.min(ms,200) : confirming ? Math.min(240,ms) : ms;
    dirty = true;
    kick();
  }
  function hover(names) {
    hovering = new Set(names.filter(name=>parts.has(name)));
    ivory = ivoryParts(selected, hovering);
    dirty = true;
    kick();
  }
  function update(now) {
    if (!dirty) return false;
    if (!ready) {
      if (!model.colorSection) surfaceColors(model,parts);
      ready=true;
    }
    const t = duration ? (now-start)/duration : 1;
    dim = from+(to-from)*ease(t/.88);
    paintedHover = hovering;
    const fade = hovering.size ? 1 : dim;
    ink.opacity = baseOpacity * (1-attenuation*fade);
    const amount = ease(t/.7);
    for (const p of parts.values()) {
      p.level = p.from + (p.to-p.from)*amount;
      const preview = hovering.has(p.key);
      // While comparing guesses, show one ivory target at a time.
      const lit = preview ? 1 : (p.tentative && hovering.size ? 0 : p.level);
      const muted = fade*(1-lit);
      if (lit!==p.last || muted!==p.lastDim) {
        for (const set of p.faces) set(muted*.93,lit*.996);
        p.last = lit;
        p.lastDim = muted;
      }
      // Hold the last hue through fade-out. Clicking a gold detail must
      // not flash its ivory neighbors back to gold as they recede.
      if (p.to || preview) p.color = p.tentative || ivory.has(p.key) ? IVORY : GOLD;
      if(quiet)ink.focus(p.key,lit,p.color);
      if (lit>.001 && !p.wire) lines(p);
      if (!p.wire) continue;
      p.wire.visible = lit>.001 && (!inkLines[p.key]?.length || inkLines[p.key].some(l=>l.visible));
      p.wire.color.setHex(p.color);
      p.wire.opacity = lit;
    }
    dirty = t<.88;
    return dirty;
  }
  return {
    select, hover, update,
    resize() { for (const p of parts.values()) p.wire?.resolution.copy(resolution); },
    opacity(value) { baseOpacity=value; ink.opacity=value*(1-attenuation*(paintedHover.size?1:dim)); },
    materials(set) { for(const p of parts.values()) for(const m of p.materials.keys()) set.add(m); }
  };
}
