// Shared plan-view geometry in world coordinates. The training airports use
// orthogonal intersections, rotated together with the runway selection.
export const LEAD_RADIUS=12, TAXI_RADIUS=8;

// A through lane stays straight past the bay. Only an aircraft stopping
// for checks follows its painted lead-in and lead-out, tangent at both ends.
export function bayLane(node,exit,next) {
  const {depth,reach}=node.bay;
  const h=node.hdg*Math.PI/180,dx=Math.sin(h),dz=-Math.cos(h);
  const lane=[];
  // A return to parking goes the other way along the parallel taxiway.
  // Turn within the open pad, then join the centerline facing the ramp.
  if(exit&&next&&(next.x-node.x)*dx+(next.z-node.z)*dz<0){
    for(let i=1;i<=24;i++){
      const arc=i*Math.PI/24,along=depth*.5*Math.sin(arc),across=depth*.5*(1-Math.cos(arc));
      lane.push({x:node.x+dx*along-dz*across,z:node.z+dz*along+dx*across,y:0,ground:true});
    }
    return lane;
  }
  for(let i=0;i<=20;i++){
    const t=(exit?i:20-i)/20;
    const along=(exit?1:-1)*(3+(reach-3)*t);
    const across=depth*t*t*(3-2*t);
    lane.push({x:node.x+dx*along-dz*across,z:node.z+dz*along+dx*across,y:0,ground:true});
  }
  return lane;
}
const EPS=.06; // airport coordinates are rounded to hundredths
function strip([x,z,endX,endZ],width,runway=false) {
  const length=Math.hypot(endX-x,endZ-z);
  const dx=(endX-x)/length,dz=(endZ-z)/length;
  return {x,z,dx,dz,length,width,runway,gaps:[[],[]],centers:[],
    at:(t,offset=0)=>[x+dx*t+dz*offset,z+dz*t-dx*offset]};
}
// A centerline extension isn't pavement. Use the finite strip for
// traffic approaching another runway bank or moving around an end.
export function onStrip(s,x,z,margin=0){
  const along=(x-s.x)*s.dx+(z-s.z)*s.dz;
  return along>=-margin && along<=s.length+margin &&
    Math.abs((x-s.x)*s.dz-(z-s.z)*s.dx)<=s.width/2+margin;
}

function ranges(s,cuts) {
  const result=[];
  let start=0;
  for(const [from,to] of cuts.sort((a,b)=>a[0]-b[0])) {
    if(from-start>EPS)result.push([start,from]);
    start=Math.max(start,to);
  }
  if(s.length-start>EPS)result.push([start,s.length]);
  return result;
}
const arms=(s,t)=>[-1,1].filter(sign=>(sign<0?t:s.length-t)>s.width/2);
const side=(s,other,direction)=>(s.dz*other.dx-s.dx*other.dz)*direction>0?1:0;

// Intersect finite pavement strips, not their infinite centerlines. The
// runways here are perpendicular, rounded slightly after airport rotation.
// AC 150/5340-1M §2.2 gives precedence to the better approach, then the
// more frequently used runway (the main bank is listed first).
function intersections(runways,definitions){
  const rank={visual:1,nonprecision:2,precision:3};
  for(const r of runways)r.crossings=[];
  for(const [i,a] of runways.entries())for(let j=i+1;j<runways.length;j++){
    const b=runways[j];
    const cross=a.dx*b.dz-a.dz*b.dx;
    if(Math.abs(cross)<.999)continue;
    const x=b.x-a.x,z=b.z-a.z;
    const ta=(x*b.dz-z*b.dx)/cross,tb=(x*a.dz-z*a.dx)/cross;
    if(ta<0||ta>a.length||tb<0||tb>b.length)continue;
    const first=rank[definitions[i].approach]>=rank[definitions[j].approach];
    a.crossings.push({start:ta-b.width/2,end:ta+b.width/2,priority:first});
    b.crossings.push({start:tb-a.width/2,end:tb+a.width/2,priority:!first});
  }
}

// The main strip owns the asphalt texture in each intersection. Secondary
// pavement ends at its boundary and the paint stops a little farther back.
export function runwaySections(strip,clearance=0){
  return ranges(strip,strip.crossings.filter(c=>!c.priority)
    .map(c=>[c.start-clearance,c.end+clearance]));
}

// Permanent LAHSO point on the first crosswind strip (normally 13L),
// before the first intersection with the Center runway. At 4,275 ft this
// clears the Hotel fillets and falls between runway centerline fixtures.
function landAndHoldShort(airport,runways){
  if(airport.id!=="KSQI")return;
  const i=airport.runways.findIndex(r=>r.axis===90&&r.ends[0].endsWith("L"));
  const center=airport.runways.find(r=>r.ends[0].endsWith("C"));
  if(i<0||!center)return;
  const strip=runways[i],station=4275;
  // Both signs face the landing threshold. As seen by an arrival the
  // Center runway's high-coordinate end is on the left (AC 150/5340-18H §1.5.5).
  const angle=Math.atan2(-strip.dx,-strip.dz);
  const text=center.ends[1]+"-"+center.ends[0];
  const signs=[-1,1].map(side=>{
    const [x,z]=strip.at(station*strip.length/airport.runways[i].footLength,side*(strip.width/2+8));
    return {x,z,angle,type:"hold",text};
  });
  strip.lahso={station,active:airport.lahso===true,signs};
}

export function pavement(airport) {
  const taxi=airport.taxiways.flatMap(t=>t.segments.map(seg=>strip(seg,t.width)));
  const runways=airport.runways.map(r=>strip([r.x1,r.z1,r.x2,r.z2],r.width,true));
  intersections(runways,airport.runways);
  landAndHoldShort(airport,runways);
  const paint=[],corners=[],bayLights=[],lines=[...taxi,...runways];
  // A route can change names at an intersection and still continue
  // straight. Preserve its through centerline between the turn fillets.
  const continues=(s,t)=>{
    const [x,z]=s.at(t);
    return taxi.some(other=>{
      if(other===s||Math.abs(s.dx*other.dx+s.dz*other.dz)<.999)return false;
      if(Math.abs((x-other.x)*other.dz-(z-other.z)*other.dx)>EPS)return false;
      return onStrip(other,...s.at(t+(t<s.length/2?-1:1)));
    });
  };
  for(const [i,a] of taxi.entries())for(const b of lines.slice(i+1)){
    if(Math.abs(a.dx*b.dx+a.dz*b.dz)>.001)continue;
    const ta=(b.x-a.x)*a.dx+(b.z-a.z)*a.dz;
    const tb=(a.x-b.x)*b.dx+(a.z-b.z)*b.dz;
    if(ta< -EPS||ta>a.length+EPS||tb< -EPS||tb>b.length+EPS)continue;
    const [x,z]=a.at(ta);
    const across=arms(a,ta),along=arms(b,tb);
    const offset=b.runway?1.25:0;
    const radius=b.runway?LEAD_RADIUS:TAXI_RADIUS;
    // A through route keeps its straight centerline. A terminating route
    // branches only toward the available pavement, never off the threshold.
    if(across.length===1&&!continues(a,ta))a.centers.push([ta-radius-offset,ta+radius+offset]);
    if(!b.runway&&along.length===1&&!continues(b,tb))b.centers.push([tb-radius,tb+radius]);
    for(const u of along) a.gaps[side(a,b,u)].push([ta-b.width/2-5,ta+b.width/2+5]);
    for(const v of across) b.gaps[side(b,a,v)].push([tb-a.width/2-5,tb+a.width/2+5]);
    for(const v of across)for(const u of along) {
      const pt=(d,e)=>[x+a.dx*v*d+b.dx*u*e,z+a.dz*v*d+b.dz*u*e];
      const arc=(r,d,e)=>Array.from({length:13},(_,j)=>{
        const angle=j*Math.PI/24;
        return pt(d+r*(1-Math.sin(angle)),e+r*(1-Math.cos(angle)));
      });
      const h=b.width/2,w=a.width/2;
      corners.push([pt(h,w),...arc(5,h,w)]);
      // Stop the taxiway edges at the runway shoulder. Keep a real crossing
      // open but omit turns toward the last few feet of a runway.
      const shoulder=arc(5.45,h-.45,w-.45);
      paint.push({kind:"edge",path:b.runway?shoulder.slice(0,-4):shoulder});
      if(b.runway && (u===1?b.length-tb:tb)<30)continue;
      const path=arc(radius,offset,0);
      if(b.runway)path.push(pt(offset,radius+3));
      paint.push({kind:b.runway?"lead":"turn",path});
    }
  }
  const pad=airport.aprons.find(a=>a.id==="runup"),stop=airport.nodes.runup;
  if(pad && stop?.bay){
    const lane=[...bayLane(stop,false),stop,...bayLane(stop,true)];
    paint.push({kind:"center",path:lane.map(p=>[p.x,p.z])});
    // Open only the edge facing the apron, including its edge lights.
    for(const s of taxi){
      const t=(pad.x-s.x)*s.dx+(pad.z-s.z)*s.dz;
      const offset=(pad.x-s.x)*s.dz-(pad.z-s.z)*s.dx;
      if(t<pad.w/2 || t>s.length-pad.w/2 || Math.abs(offset)>pad.h/2)continue;
      const sign=Math.sign(offset),half=pad.w/2;
      s.gaps[sign>0?1:0].push([t-half,t+half]);
      const edge=s.width/2-.45,outer=Math.abs(offset)+pad.h/2-.45;
      const at=(along,out)=>s.at(t+along,sign*out);
      // Wrap the edge stripe and lights around the outside of the bay.
      const end=side=>{
        const path=[at(side*half,edge)];
        for(let i=0;i<=8;i++){
          const a=i*Math.PI/16;
          path.push(at(side*(half-6.45+6*Math.cos(a)),outer-6+6*Math.sin(a)));
        }
        return path;
      };
      paint.push({kind:"edge",path:[...end(-1),...end(1).reverse()]});
      for(const u of [-.72,0,.72])bayLights.push(at(half*u,outer+1.7));
    }
  }
  for(const s of taxi) {
    for(const [a,b] of ranges(s,s.centers))paint.push({kind:"center",path:[s.at(a),s.at(b)]});
    for(const [index,sign] of [-1,1].entries()) {
      for(const [a,b] of ranges(s,s.gaps[index])){
        const d=sign*(s.width/2-.45);
        paint.push({kind:"edge",path:[s.at(a,d),s.at(b,d)]});
      }
    }
  }
  const blocked=(s,t,sign)=>s.crossings?.some(c=>t>=c.start-1&&t<=c.end+1)||
    s.gaps[sign===1?1:0].some(([a,b])=>t>=a-1&&t<=b+1);
  return {paint,corners,runways,taxi,blocked,bayLights};
}
