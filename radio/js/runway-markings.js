import {runwaySections} from "./pavement.js?v=4479f7a4b6";

// FAA AC 150/5340-1M, Appendix A, Figures A-1 through A-3 and A-6.
// Outlines use the FAA's foot grid, measured down from the glyph's top.
// The tips of 6 and 9 extend three feet outside the common 60-foot box.
const rect=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h];
const six=[0,10,15,-3,15,4,5,13,5,22,20,22,20,60,0,60];
const glyphs={
  0:[20,rect(0,0,20,60),rect(5,11,10,38)],
  1:[7,[0,2,2,0,7,0,7,60,2,60,2,10,0,10]],
  single:[20,[5,2,7,0,12,0,12,50,20,50,20,60,0,60,0,50,7,50,7,10,5,10]],
  2:[20,[0,0,20,0,20,21,5,43,5,50,20,50,20,60,0,60,0,42,15,20,15,10,5,10,5,16,0,16]],
  3:[20,[0,0,20,0,20,17,12,24,20,31,20,60,0,60,0,50,15,50,15,34,3,24,15,14,15,10,0,10]],
  4:[25,[9,0,15,0,6,36,14,36,14,18,19,18,19,36,25,36,25,46,19,46,19,60,14,60,14,46,0,46,0,36]],
  5:[20,[0,0,20,0,20,10,5,10,5,20,20,20,20,60,0,60,0,50,15,50,15,30,0,30]],
  6:[20,six,rect(5,32,10,18)],
  7:[23,[0,0,23,0,8,60,2,60,15,10,0,10]],
  8:[20,[0,0,20,0,20,21,16,25,20,29,20,60,0,60,0,29,4,25,0,21],rect(5,10,10,11),rect(5,31,10,19)],
  9:[20,six.map((v,i)=>(i%2?60:20)-v),rect(5,10,10,18)],
  L:[20,[0,0,5,0,5,50,20,50,20,60,0,60]],
  R:[20,[0,0,20,0,20,35,15,35,20,60,14,60,9,35,5,35,5,60,0,60],rect(5,10,10,15)],
  C:[20,[0,0,20,0,20,14,15,14,15,10,5,10,5,50,15,50,15,46,20,46,20,60,0,60]],
};

export function designator(label){
  const [,number,side]=String(label).match(/^0?(3[0-6]|[12][0-9]|[1-9])([LCR]?)$/);
  const digits=number==="1"?[glyphs.single]:[...number].map(d=>glyphs[d]);
  const gap=number==="11"?27:15;
  const width=digits.reduce((sum,g)=>sum+g[0],(digits.length-1)*gap);
  let x=-width/2;
  // The letter is closest to the arriving pilot. Positive y points up the runway.
  const glyph=(spec,x,y)=>spec.slice(1).map(path=>path.map((p,i)=>i%2?y+60-p:x+p));
  const shapes=digits.map(g=>{
    const contours=glyph(g,x,side?80:0);
    x+=g[0]+gap;
    return contours;
  });
  if(side)shapes.push(glyph(glyphs[side],-10,0));
  return {shapes,width,height:side?140:60};
}

export function runwayPlan(rwy){
  const precision=rwy.approach==="precision",visual=rwy.approach==="visual";
  const width=rwy.footWidth, length=rwy.footLength;
  const stripes=visual?0:({60:4,75:6,100:8,150:12,200:16})[width];
  // Keep the 900-foot zone on either side of the midpoint clear of TDZ paint.
  const touchdown=precision?[[520,3],[1520,2],[2020,2],[2520,1],[3020,1]]
    .filter(([start])=>start+75<=length/2-900):[];
  return {width,length,visual,precision,stripes,touchdown,centerWidth:precision?3:visual?1:1.5,
    aim:length>=4200,designationStart:visual?20:210};
}

// Keep full-size stripes near both thresholds. Absorb any odd length
// symmetrically at the midpoint, respecting 80-foot stripes and 40-foot gaps.
export function centerline(length,start){
  const span=length-2*start, count=Math.ceil((span+80)/200);
  const deficit=count*200-80-span;
  const dashes=[];
  let pos=start;
  for(let i=0;i<count;i++){
    const center=Math.abs(i-(count-1)/2);
    const stripe=120-(center<1.5?deficit/5:0);
    const gap=80-(Math.abs(i+1-count/2)<1.5?deficit/5:0);
    dashes.push([pos,stripe]);
    pos+=stripe+gap;
  }
  return dashes;
}

// Runway coordinates in feet, from the first threshold. At a dual
// intersection remove a conflicting TDZ pair as a unit, but trim only
// the crossing portions of longitudinal markings (AC 150/5340-1M A-5).
export function* runwayPaint(rwy,profile,strip){
  const {width,length,precision,stripes,designationStart}=profile;
  const scale=length/strip.length;
  const spans=runwaySections(strip,10/scale).map(([a,b])=>[a*scale,b*scale]);
  // Interrupt the white markings, including the side stripes, for
  // the full-width yellow LAHSO marking and its contrasting border.
  if(strip.lahso){
    const t=strip.lahso.station;
    const i=spans.findIndex(([a,b])=>a<t&&b>t+7);
    if(i>=0)spans.splice(i,1,[spans[i][0],t-1],[t+8,spans[i][1]]);
  }
  for(const end of [0,1]){
    const start=(t,size)=>end?length-t-size:t;
    for(const side of [-1,1]){
      for(let i=0;i<stripes/2;i++)yield [side*(1.5+2*i)*5.75,start(20,150),5.75,150];
      if(profile.aim)yield [side*width*.34,start(1020,150),width*.2,150];
      for(const [station,count] of profile.touchdown){
        const t=start(station,75);
        if(!spans.some(([lo,hi])=>t>=lo&&t+75<=hi))continue;
        for(let i=0;i<count;i++)yield [side*(39+i*11),t,6,75];
      }
    }
  }
  const first=designationStart+designator(rwy.ends[0]).height+40;
  const dashes=centerline(length,first);
  for(const [lo,hi] of spans){
    for(const [t,l] of dashes){
      const a=Math.max(lo,t),b=Math.min(hi,t+l);
      if(b>a)yield [0,a,profile.centerWidth,b-a];
    }
    // Runway side stripes stay continuous at taxiways (§2.8).
    if(precision)for(const side of [-1,1])yield [side*(width/2-1.5),lo,3,hi-lo];
  }
}

// AC 150/5340-1M §3.2.4 and A-13, Pattern A. Two solid lines face
// the arrival, the next two are dashed with a dash on the centerline.
export function* lahsoPaint(width,station){
  for(const t of [station,station+2])yield [0,t,width,1];
  const count=Math.floor((width-3)/12);
  for(const t of [station+4,station+6]){
    for(let i=-count;i<=count;i++)yield [i*6,t,3,1];
  }
}

// AC 150/5340-1M §4.2.3.2.1. An ordinary entry at a runway end
// stops at its edge. The taxi curve for aircraft animation is unchanged.
export function* taxiPaint({paint,runways}){
  for(const mark of paint){
    if(mark.kind!=="lead"&&!(mark.kind==="center"&&mark.path.length===2)){
      yield mark;
      continue;
    }
    const [x,z]=mark.path[0];
    if(mark.kind==="lead"){
      const run=runways.find(r=>{
        const along=(x-r.x)*r.dx+(z-r.z)*r.dz;
        const right=(x-r.x)*-r.dz+(z-r.z)*r.dx;
        return along>0&&along<r.length&&Math.min(along,r.length-along)<30&&Math.abs(right)<r.width/2+4;
      });
      if(!run){yield mark;continue}
      const t=(x-run.x)*run.dx+(z-run.z)*run.dz;
      const offset=(x-run.x)*run.dz-(z-run.z)*run.dx;
      if(Math.abs(offset)>run.width/2+.01)yield {kind:"center",path:[[x,z],run.at(t,Math.sign(offset)*run.width/2)]};
      continue;
    }
    // A straight lane may pass multiple thresholds. Clip each actual
    // encounter and keep the centerline through the pavement between.
    const [x2,z2]=mark.path[1];
    const cuts=[];
    for(const r of runways){
      const across=(x2-x)*r.dz-(z2-z)*r.dx;
      if(Math.abs(across)<.01)continue;
      const from=(x-r.x)*r.dz-(z-r.z)*r.dx;
      const t=-from/across;
      if(t<-.001||t>1.001)continue;
      const along=(x-r.x+t*(x2-x))*r.dx+(z-r.z+t*(z2-z))*r.dz;
      if(along<0||along>r.length||Math.min(along,r.length-along)>=30)continue;
      const half=r.width/(2*Math.abs(across));
      cuts.push([t-half,t+half]);
    }
    if(!cuts.length){yield mark;continue}
    const point=t=>[x+(x2-x)*t,z+(z2-z)*t];
    let start=0;
    for(const [a,b] of cuts.sort((a,b)=>a[0]-b[0])){
      if(a>start+.0001)yield {kind:"center",path:[point(start),point(a)]};
      start=Math.max(start,b);
    }
    if(start<.9999)yield {kind:"center",path:[point(start),[x2,z2]]};
  }
}
