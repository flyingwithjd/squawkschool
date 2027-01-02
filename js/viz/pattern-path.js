// Teaching geometry shared by both directions of traffic. One unit is 20 ft.
// This is a schematic. Turn radii, speed, climb and descent are illustrative.
// See AC 90-66C 11.3–11.8 & App A and AFH Ch 8, opposite-side entries.
export const RWL = 220, OFF = 142, XX = RWL + 190, BX = -OFF, PA = 50;

// In this view +x follows the runway and +z points to the pilot's right.
// A reported wind is a bearing FROM. The arrow points downwind.
export function patternWind(runway,wind,side){
  const angle=(wind-10*runway)*Math.PI/180;
  const c=Math.cos(angle),s=Math.sin(angle),z=side<0?52:-97;
  const point=(along,across=0)=>[RWL/2+along*c-across*s,0,z+along*s+across*c];
  const length=RWL*.12,tip=point(-length);
  return [[point(length),tip],[tip,point(9-length,-5)],[tip,point(9-length,5)]];
}

const R = 37, middle = RWL / 2;
const landing = [[-27, PA, OFF, "dw"], [BX, 34, OFF, "base"], [BX, 18, 0, "final"]];
const join = [[middle, PA, OFF, "dw"], ...landing, [40, 0, 0, "roll"], [150, 0, 0, "roll"]];
const departure = [[40, 0, 0, "roll"], [95, 0, 0, "dep"]];
const circuit = [...departure, [XX, 42, 0, "xw"], [XX, PA, OFF-74, "xw"], [XX, PA, OFF, "dw"], ...landing];

// AFH 8, Fig 8-3A. Cross level, angle away from the downwind, descend
// about two miles outside the pattern, then turn at pattern height and
// curve onto the 45. Mirror the flight path once for right traffic.
// Headings here are measured from straight out (+z) toward +x.
const MILE = 5280/20, lean = 20*Math.PI/180, apex = 170*Math.PI/180, onto = 1.25*Math.PI;
const bend = OFF+90, returnRadius = 105, leadIn = 260;
const outbound = out => [middle+(out+OFF-bend)*Math.tan(lean), OFF+out];
const sweep = ([x,z],a,b,r) => [x+r*(Math.cos(a)-Math.cos(b)), z+r*(Math.sin(b)-Math.sin(a))];
const level = outbound(2.25*MILE), far = outbound(2.25*MILE+45);
const back = sweep(far,lean,apex,returnRadius);
// The wider second half of the turn ends exactly on the 45° line.
const [ux,uz] = sweep([0,0],apex,onto,1);
const easeRadius = ((back[1]-OFF)-(back[0]-middle))/(ux-uz);
const teardrop = (() => {
  const arc = (from,a,b,r,n) => Array.from({length:n}, (_,i) => {
    const [x,z] = sweep(from,a,a+(b-a)*i/n,r);
    return [x,PA,z,"turn"];
  });
  const [dx,dz] = outbound(1.7*MILE), [jx,jz] = sweep(back,apex,onto,easeRadius);
  // Ease from the crossing onto the outbound heading.
  const start = [middle,bend-leadIn*Math.tan(lean/2)];
  const ease = Array.from({length:7}, (_,i) => {
    const [x,z] = sweep(start,0,lean*i/6,leadIn);
    return [x,PA+25,z,"cross"];
  });
  const outer = [[middle,PA+25,-107,"cross"],...ease,
    [dx,PA+25,dz,"descend"],[level[0],PA,level[1],"descend"],
    ...arc(far,lean,apex,returnRadius,27),...arc(back,apex,onto,easeRadius,12),[jx,PA,jz,"join"]];
  return { pts:[...outer,...join], entry:[0,outer.length], drops:[0,8,9,23,37,outer.length-1,outer.length] };
})();
export const outerLimit = Math.max(...teardrop.pts.map(p => p[2]));
export const PATHS = {
  circuit: { loop:true, pts:circuit },
  e45: { pts:[[middle+120, PA, OFF+120, "join"], ...join], entry:[0,1] },
  high: teardrop,
  mid: { pts:[[middle, PA, -116, "join"], ...join], entry:[0,1] },
  out: { pts:[...departure, [XX-54, PA, 0, "dep"], [XX, PA, 0, "dep"], [XX+114, PA+6, 114, "dep"]], entry:[3,4] },
  si: { pts:[[-242, 28, 0, "final"], [40, 0, 0, "roll"], [150, 0, 0, "roll"]], entry:[0,1] },
};

const along = (a,b,t) => a.map((v,i) => v + (b[i]-v)*t);
const lengthXZ = (a,b) => Math.hypot(a[0]-b[0], a[2]-b[2]);
const bearing = (a,b) => Math.atan2(b[2]-a[2], b[0]-a[0]);
const radians = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const degrees = 180/Math.PI;

// Trim neighboring straight legs equally. A rational quadratic with the
// half-angle weight connects the tangents on a circle. On a straight leg
// the same construction eases a change of climb or descent gradient.
function tangent(a,b,c) {
  const turn = Math.abs(radians(bearing(b,c) - bearing(a,b)));
  const before = lengthXZ(a,b), after = lengthXZ(b,c);
  // Short successive bends form the large circular return outside the pattern.
  const trim = Math.min(before/2, after/2, turn < .15 ? 27 : R*Math.tan(turn/2));
  const start = along(b,a,trim/before);
  const end = along(b,c,trim/after);
  const w = Math.cos(turn/2);
  function arc(t) {
    const i = (1-t)**2, j = 2*w*t*(1-t), k = t*t;
    return start.map((v,d) => v===b[d] && v===end[d] ? v : (i*v+j*b[d]+k*end[d]) / (i+j+k));
  }
  return { start, end, arc, trim };
}

// Store distance along the actual 3D curve. Equal increments of the
// interpolation parameter would otherwise change speed in a corner.
export function build(def, side) {
  const {pts, loop=false} = def;
  const n = pts.length;
  const points = pts.map(([x,y,z]) => [x,y,z*side]);
  const bends = points.map((p,i) => !loop && (i===0 || i===n-1)
    ? { start:p, end:p }
    : tangent(points[(i-1+n)%n],p,points[(i+1)%n]));
  const S = [];
  let len = 0;
  const add = (p,tag) => {
    const prior = S.at(-1);
    if (prior) {
      const chord = Math.hypot(...p.map((v,i) => v-prior.p[i]));
      if (chord<1e-7) return;
      len += chord;
    }
    S.push({p,tag,s:len});
  };
  for (let i=0; i<(loop?n:n-1); i++) {
    const j=(i+1)%n, a=bends[i].end, b=bends[j];
    const straight=Math.ceil(lengthXZ(a,b.start)/1.4);
    for (let k=0; k<straight; k++) add(along(a,b.start,k/straight),pts[i][3]);
    if (b.arc) {
      const samples=Math.ceil(2*b.trim/1.4);
      for (let k=0; k<samples; k++) add(b.arc(k/samples),pts[j][3]);
    }
  }
  add(bends[loop?0:n-1].end,pts[loop?0:n-1][3]);

  const near = i => S[Math.max(0,Math.min(S.length-1,i))];
  S.forEach((p,i) => {
    const a=near(i-2).p, b=near(i+2).p;
    p.yaw = bearing(a,b)*degrees;
    p.pitch = Math.atan2(b[1]-a[1],lengthXZ(a,b))*degrees;
  });
  // Coordinated turn at a representative 65 kt (about 110 ft/s). The
  // demonstration clock is faster than the airplane. Bank depends on the
  // curve, not playback speed. Average over the roll-in/out distance.
  const speedFactor = 110**2 / (32.174*20);
  S.forEach((p,i) => {
    const a=near(i-9), b=near(i+9);
    const curvature = radians((b.yaw-a.yaw)/degrees)/(b.s-a.s);
    p.bank = Math.max(-30,Math.min(30,Math.atan(speedFactor*curvature)*degrees));
  });
  return {S,len,loop};
}
