// Shared trainer symbols. Keep silhouettes recognizable at map scale. At
// larger scales show the cabin and control surfaces in a second line weight.
import { s } from "../core/util.js?v=d1044e3f4b";
import { FAINT2, defUrl } from "./base.js?v=d1044e3f4b";
function outline(parent,{stroke=FAINT2,w=2,fill="#182a3e"}){
  const g=s("g",{fill,stroke,"stroke-width":w,"stroke-linejoin":"round","stroke-linecap":"round"},parent);
  const path=(d,attrs={})=>s("path",{d,"data-ink":stroke,...attrs},g);
  const seam=(d)=>path(d,{fill:"none","stroke-width":w*.7,opacity:.8});
  return {g,path,seam,w};
}
// Nose left. Origin near the CG. The tires touch the baseline at y=96.
export function sidePlane(parent,opts={}){
  const {g,path,seam,w}=outline(parent,opts);
  if(opts.prop!==false&&w<18)path("M-294 -65 V77",{fill:"none"});
  path("M-303 2 Q-297 -7 -280 -7 L-271 -21 Q-262 -28 -155 -31 L-94 -65 H28 L110 -35 L190 -20 L221 -23 L268 -111 H302 L315 -11 L319 0 L272 5 L-29 34 Q-124 41 -211 31 L-268 20 L-279 9 Z");
  path("M-59 35 L-29 83 M-230 30 V82",{fill:"none"});
  for(const [x,r] of [[-230,11],[-28,14]])s("circle",{cx:x,cy:96-r,r,"data-ink":opts.stroke||FAINT2},g);
  if(w<16){
    path("M-139 -30 L-92 -58 H-86 V-30 Z M-75 -58 H-16 V-30 H-75 Z M-5 -58 H22 L51 -30 H-5 Z M41 -52 L100 -30 H63 Z",{fill:"#091421","stroke-width":w*.78});
    path("M-122 -66 Q-119 -83 -83 -80 L45 -68 V-62 Z M203 -13 L326 -13 L320 -6 H207 Z");
    seam("M-284 -5 V8 M-205 -28 L-201 32 M-83 -26 V34 M-10 -26 V32 M-259 -3 Q-180 6 -67 5 L225 -10 M-95 -60 L-40 30 M283 -111 L280 -14 M246 -70 H290");
  }else path("M-122 -62 H37 M211 -9 H322",{fill:"none"});
  return g;
}
// Looking forward, slight dihedral and a visible tailplane.
export function rearPlane(parent,opts={}){
  const {g,path,seam}=outline(parent,opts);
  path("M-450 -79 L-49 -64 H49 L450 -79 L445 -66 L46 -47 H-46 L-445 -66 Z");
  path("M-197 -54 L-39 23 L-84 82 M197 -54 L39 23 L84 82",{fill:"none"});
  for(const x of [-86,86])s("rect",{x:x-8,y:74,width:16,height:26,rx:6},g);
  path("M-39 -49 H39 Q61 7 34 29 Q0 46 -34 29 Q-61 7 -39 -49 Z");
  path("M-35 -42 H35 L40 -14 H-40 Z",{fill:"#091421"});
  path("M-143 -12 L-8 -10 L-5 -146 H5 L8 -10 L143 -12 L136 -2 L9 1 Q0 15 -9 1 L-136 -2 Z");
  seam("M0 -139 V1 M-245 -70 V-58 M245 -70 V-58");
  return g;
}
// Nose up, 900 units tip to tip. Small symbols use a single contour.
export function topPlane(parent,opts={}){
  const {g,path,seam,w}=outline(parent,opts);
  const wing="M-48 -131 L-226 -131 L-437 -120 Q-450 -119 -450 -105 L-447 -7 L-42 -7";
  const tail="L-142 240 L-140 298 L-12 298";
  if(w>24){
    path("M-48 -131 Q-48 -245 -30 -277 L0 -303 L30 -277 Q48 -245 48 -131 L437 -120 L450 -111 L447 -7 L42 -7 L15 213 L142 240 L140 298 H-140 L-142 240 L-15 213 L-42 -7 L-447 -7 L-450 -111 L-437 -120 Z");
    return g;
  }
  path("M0 -301 L-14 -280 Q-39 -278 -43 -246 Q-56 -125 -40 9 L-13 214 "+tail+" L0 311 L12 298 L140 298 L142 240 L13 214 L40 9 Q56 -125 43 -246 Q39 -278 14 -280 Z");
  path(wing+" H42 L447 -7 L450 -105 Q450 -119 437 -120 L226 -131 H48 Z");
  if(w<=14){
    path("M-42 -135 L-38 -171 Q0 -189 38 -171 L42 -135 Z M-39 0 H39 L30 39 H-30 Z",{fill:"#091421","stroke-width":w*.7});
    seam("M-77 -282 H77 M-43 -217 H43 M-48 -131 V-7 M48 -131 V-7 M-447 -37 H-48 M447 -37 H48 M-235 -37 V-7 M235 -37 V-7 M-140 273 H140 M0 169 V301");
    if(w<=7)seam("M-380 -120 V-37 M380 -120 V-37 M-235 -129 V-37 M235 -129 V-37 M-139 -129 V-37 M139 -129 V-37 M-30 73 H30 M-24 121 H24");
  }
  return g;
}
// Text helper
export function T(parent, x, y, str, { anchor = "start", size = 18, op = 0.6, fill = "#F2F1EC", sans = false, weight, upper = true } = {}) {
  const t = s("text", { x, y, "text-anchor": anchor, fill, opacity: op, "font-size": size, "font-family": sans ? "Inter" : "IBM Plex Mono", "letter-spacing": sans ? 0 : size * 0.14, ...(weight ? { "font-weight": weight } : {}) }, parent);
  t.textContent = sans || !upper ? str : String(str).toUpperCase(); return t;
}
// Arrow (line with marker). accent=true uses accent + glow.
export function arrow(parent, x1, y1, x2, y2, { accent = false, w = 4 } = {}) {
  return s("line", { x1, y1, x2, y2, stroke: accent ? "#ffad42" : "rgba(242,241,236,.55)", "stroke-width": w, "stroke-linecap": "round", "marker-end": defUrl(parent,accent?"ah":"ahw"), ...(accent ? { filter: defUrl(parent,"gw") } : {}) }, parent);
}
export function setArrow(a, x1, y1, x2, y2) { a.setAttribute("x1", x1); a.setAttribute("y1", y1); a.setAttribute("x2", x2); a.setAttribute("y2", y2); }
export function accentize(a, on) { a.setAttribute("stroke", on ? "#ffad42" : "rgba(242,241,236,.55)"); a.setAttribute("marker-end", defUrl(a,on?"ah":"ahw")); on ? a.setAttribute("filter", defUrl(a,"gw")) : a.removeAttribute("filter"); }
