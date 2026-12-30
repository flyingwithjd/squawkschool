import { liveAirport, libertyMid, runwayHolds } from "./fields.js?v=352907c997";

// Oblique strip charts. Project the same runway, ramp and taxiway coordinates
// as the moving map, then letter the ends in screen space to keep them legible.
const charts = {
  KSQM: {
    matrix: [.754,.016,-.039,.394,263,151], end: 264,
    boundary: "M-292 -316Q-292 -334 -274 -334H255Q290 -334 290 -304V-25Q290 7 260 7H-259Q-292 7 -292 -24Z",
    water: "M405 -12C424 16 495 5 509 44S478 90 558 127",
    roads: "M-4 62L78 20L170 -9M3 187L45 152L120 152L145 166L290 184M222 -10L356 22L503 24L559 65M413 23L444 53L560 75",
    town: [[-12,27,-22,10],[353,-9,10,11],[42,148,4,8]],
    hills: [495,162,13]
  },
  KSQX: {
    matrix: [.508,.033,-.195,.163,252,121],
    boundary: "M-492 -515Q-492 -533 -476 -533H153L347 -326V35Q347 66 314 72H29L14 145H-379L-492 -68Z",
    water: "M-16 80Q30 83 64 132T254 208M439 -33C413 43 490 12 533 77L577 126", shore: 65,
    roads: "M-5 47L105 -9M-10 26L172 -14M340 -8L467 64L558 88M412 184L492 106L551 127M464 4L451 55M27 98L92 48L107 -3M222 175L278 145L419 160",
    town: [[-8,21,-14,13],[390,9,28,9],[481,132,17,10],[247,147,6,10]],
    hills: [420,-48,8]
  },
  KSQT: {
    matrix: [.90,.167,-.115,.46,270,108], end: 213,
    boundary: "M-230 -42L-201 -99H-146L-135 -168H-31L12 -108L168 -99L222 -66V37H74L57 81H-2L-30 37H-219Z",
    water: "M150 195C97 169 106 202 34 139S5 113 -37 146M436 -41C452 32 472 3 499 32S545 47 581 -31", shore: 53,
    roads: "M-7 11L21 44L20 99L234 146L381 180M97 116L103 183M252 -15L286 24L395 38L472 94L551 98M352 33L372 -15",
    town: [[274,-1,9,8],[124,132,12,8]],
    hills: [368,32,0]
  },
  KSQA: {
    matrix: [.905,-.15,.104,.57,270,105], end: 213,
    boundary: "M-229 -49L-190 -99H-132L-117 -172H-61L-7 -131L22 -95H191L223 -41V35H131L114 76H65L49 40H-223Z",
    water: "M-8 32C31 97 77 14 171 -9M413 188C462 110 503 146 552 112",
    roads: "M-10 101L18 122L155 9L284 -10M-10 147L75 210M167 182L302 134L421 116L551 84M379 124L387 182M457 111L449 177M54 88L24 54L-7 47",
    town: [[295,146,-10,11],[484,37,-14,6]],
    hills: [79,10,-9]
  }
};

const path = (d, color, width=0, extra="") => `<path d="${d}" ${width ? `fill="none" stroke="${color}" stroke-width="${width}"` : `fill="${color}"`}${extra}/>`;
const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join("");
const box = (x,y,w,h) => `M${x} ${y}h${w}v${h}h-${w}Z`;
const group = (transform,body) => `<g transform="${transform}">${body}</g>`;

function surroundings({water,shore,roads,town,hills}){
  const [x,y,angle] = hills;
  const contours = repeat(10,i => `M${-91+i*4} ${12+i*4}q14 -40 53 -39t69 -26t82 -13`);
  const streets = town.map(([tx,ty,rotation,n]) => {
    const roofs = repeat(4,j=>repeat(n,i=>box(i*10+(j%2)*2,j*7,4+(i+j)%4,4)));
    return group(`translate(${tx} ${ty}) rotate(${rotation})`, path(roofs,"#233844"));
  }).join("");
  return path("M0 0H540V168H0Z","#112330") +
    group(`translate(${x} ${y}) rotate(${angle})`,path(contours,"#26434b",.85)) +
    streets + path(water,"#1a3948",shore||14) + path(roads,"#2b414c",2.2);
}

function runway(length, width, stripes, aim, metro){
  const half=width/2;
  const pitch=(width-4)/(stripes+.6);
  const keys = repeat(stripes,i=>{
    const y=-half+2+pitch*(i+.2+(i<stripes/2 ? 0 : .6));
    return box(5,y,Math.round(length*.032),pitch*.6);
  });
  const bar = box(1,-half+1,metro?2.5:1.7,width-2);
  const mark = metro?5:4;
  const marks = aim ? box(aim,-half+1, length*.03,mark)+box(aim,half-1-mark,length*.03,mark) : "";
  const end = path(bar+keys+marks,"#ecf4f8");
  const line = `M0 ${-half+1}h${length}M0 ${half-1}h${length}`;
  const lights = path(`M7 ${-half-1}h${length-14}M7 ${half+1}h${length-14}`,"#c5e2ff",2.3,
    ' stroke-linecap="round" stroke-dasharray=".1 22"');
  return path(box(0,-half,length,width),"#526a81") + path(line,"#cedeeb",metro?2:1.5) +
    path(`M${length*.064} 0h${length*.872}`,"#f8fcff",metro?4:2.6,` stroke-dasharray="${metro?17:13} 9"`) +
    end + group(`translate(${length} 0) rotate(180)`,end) + (metro?"":lights);
}

// Both Liberty FBO faces use the same scale. Mirror pavement only,
// keeping the signs and the buildings between the aprons upright.
const bothFaces=art=>art+group(`translate(0 ${2*libertyMid}) scale(1 -1)`,art);
function facilities(ap,at,metro,municipal){
  let pads="", roofs="", ridges="", symbols="", bays="";
  for(const apron of ap.aprons){
    const [x,y]=at(apron);
    pads+=box(x-apron.w/2,y-apron.h/2,apron.w,apron.h);
    if(apron===ap.aprons[0]){
      bays=repeat(Math.floor(apron.w/12),i=>`M${x-apron.w/2+i*12+2} ${y-4}v-10h8v10`);
    }
    if(!metro && apron===ap.aprons[1])pads+=box(-x-apron.w/2,y-apron.h/2,apron.w,apron.h);
  }
  const hangar=(x,y,w,h)=>{
    roofs+=box(x,y,w,h);
    ridges+=box(x,y,w,h/2);
  };
  if(metro){
    pads+="M-475 -491h138v35h-138ZM-57 -439h217v23H-57ZM154 -377h115v76H154Z"+
      "M234 -169h80v28h-80ZM-316 -164h24v18h-24ZM-179 -316h20v19h-20ZM-141 -316h20v19h-20ZM248 24h53v19h-53ZM-295 16h38v18h-38Z";
    hangar(166,-396,80,17);
    hangar(193,-308,71,13);
    hangar(211,-313,27,10);
  }
  for(const b of ap.buildings){
    const [x,y]=at(b);
    if(b.type==="hangar")hangar(x-b.w/2,y-b.d/2,b.w,b.d);
    if(b.type==="tower")symbols+=group(`translate(${x} ${y})`,
      path("M-4 0L9 8L15 5L4 0Z","#102932")+
      path("M-4 0V-14H4V0Z","#778fa1")+path("M-8 -16L-4 -22H4L8 -16L4 -11H-4Z","#95cee7")+
      path("M-6 -17H6L3 -21H-3Z","#405463")+path("M-1 -21V-27","#b1c8d8",1.6)+path("M-1 -27V-30","#ff946c",2.7));
    if(b.type==="windsock")symbols+=group(`translate(${x} ${y})`,
      '<circle r="10" fill="#1d333b" stroke="#9db9b4" stroke-width="1.4" stroke-dasharray="5 3"/>'+
      path("M0 0V-10","#aec1ca",1.5)+path("M0 -12L14 -9V-6H0Z","#ffa658")+path("M5 -11L8 -10V-6H5Z","#fff3c9"));
  }
  const ramps=path(pads,"#425968")+path(bays,"#87a0ad",metro?2:1.15);
  return (municipal?bothFaces(ramps):ramps)+
    group("translate(3 5)",path(roofs,"#102833"))+
    path(roofs,"#607989")+path(ridges,"#829aaa")+symbols;
}

function taxiways(ap,at,metro,municipal){
  let pavement="", paint="", holds="", lights="", aprons="";
  for(const t of ap.taxiways){
    for(const [x,z,x2,z2] of t.segments){
      const [u,v]=at({x,z}), [end,base]=at({x:x2,z:z2});
      pavement+=`M${u} ${v}L${end} ${base}`;
      if(!metro && u===end && t.id!=="RAMP_IN"){
        for(const side of [-1,1]){
          if(Math.abs(u+side*10)>(municipal?225:195))continue;
          const depth=base>v?12:-12;
          paint+=`M${u} ${v+depth}q0 ${-depth} ${side*12} ${-depth}`;
        }
      }
      if(u!==end && (t.id==="A"||t.id==="B"||t.id==="T")){
        const count=Math.floor((end-u)/24);
        lights+=repeat(count,i=>`M${u+i*24} ${v-8}h.1M${u+i*24} ${v+8}h.1`);
      }
    }
  }
  if(metro){
    pavement+="M-38 -148V-96M78 -424V-405M135 -424V-405M154 -338H255";
    paint+="M205 -96c13 0 13 -18 26 -18s13 18 26 18";
    for(const {u,v,horizontal} of runwayHolds)holds+=horizontal?`M${u} ${v-6}v12`:`M${u-6} ${v}h12`;
  }else{
    const gates=municipal?"M-91 -96V-105Q-91 -110 -96 -115L-127 -142M96 -96V-105Q96 -110 101 -115L132 -142":
      "M-11 -56V-64Q-11 -70 -19 -76L-57 -106M61 -56V-64Q61 -70 50 -73L-93 -106";
    const [x]=at(ap.aprons[1]);
    let bays="";
    for(const side of [-1,1])bays+=`M${side*x-26} ${municipal?-96:-56}c13 0 13 -17 26 -17s13 17 26 17`;
    if(municipal)aprons=bothFaces(path(gates+bays,"#405668",15)+path(gates+bays,"#efc067",2));
    else {pavement+=gates;paint+=bays;}
    for(const hold of ap.holdLines){
      const [u,v]=at(hold);
      holds+=`M${u-6} ${v}h12m-12 ${hold.side===1?4:-4}h12`;
    }
  }
  return '<g stroke-linecap="round" stroke-linejoin="round">'+
    path(pavement,"#405668",metro?14:15)+aprons+path(pavement+paint,"#efc067",metro?3.2:2)+
    path(lights,"#70ceff",metro?4:3)+"</g>"+path(holds,"#ffdb83",metro?3:2.3);
}

export function airportDiagram(field){
  const chart=charts[field.id], ap=liveAirport(field);
  const angle=ap.rotDeg*Math.PI/180, c=Math.cos(angle), s=Math.sin(angle);
  const at=({x,z})=>[Math.round(c*x+s*z),Math.round(c*z-s*x)];
  const [a,b,h,k,tx,ty]=chart.matrix, {metro}=field, municipal=field.id==="KSQM";
  let ground=path(chart.boundary,"#1c3d3e") + path(chart.boundary,"#304e50",2);
  if(!metro){
    const x=municipal?-228:-196, y=municipal?-84:-46;
    const band=path(`M${x} ${y}h${-2*x}v23H${x}Z`,"#244449");
    const mow=repeat(municipal?32:28,i=>`M${x+i*14} ${y}l9 23`);
    const grass=band+path(mow,"#224043",7);
    ground+=municipal?bothFaces(grass):grass;
  }
  if(municipal)ground+=bothFaces(path(box(124,-165,57,29),"#425968")+
    path("M158 -152v-9h8v9m4 0v-9h8v9","#87a0ad",1.15));
  ground+=facilities(ap,at,metro,municipal)+taxiways(ap,at,metro,municipal);
  let labels="";
  // At Summit the 14/32 pair carries uninterrupted paint through the intersections.
  const strips=ap.runways.map(r=>{
    const start=at({x:r.x1,z:r.z1}), end=at({x:r.x2,z:r.z2});
    if(!metro){start[0]=-chart.end;end[0]=chart.end;}
    return {start,end,strip:r,cross:start[0]===end[0]};
  }).sort((a,b)=>Number(b.cross)-Number(a.cross));
  for(const {start:[x,y],end:[ex,ey],strip,cross} of strips){
    const width=metro?(cross?28:44):municipal?31:29;
    const length=cross?y-ey:ex-x;
    const stripes=strip.approach==="visual"?0:strip.footWidth>=150?12:8;
    const aimingPoint=stripes?Math.round(1000*length/strip.footLength):0;
    ground+=group(`translate(${x} ${y}) rotate(${cross?-90:0})`,
      runway(length,width,stripes,aimingPoint,metro));
    for(const [i,name] of strip.ends.entries()){
      const u=i?ex:x, v=i?ey:y, side=i?1:-1;
      const dx=cross?side*18:metro?(i?13:-42):side*16;
      const dy=cross?-side*17:side*(b*14);
      const anchor=cross?"middle":i?"start":"end";
      const center=`translate(${Math.round(a*u+h*v+tx+dx)} ${Math.round(b*u+k*v+ty+dy)})`;
      labels+=group(center,`<text y="6" text-anchor="${anchor}" data-end="${name}">${name}</text>`);
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 168" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'+
    surroundings(chart)+group(`matrix(${chart.matrix.join(" ")})`,ground)+
    `<g fill="#e2eff8" stroke="#112330" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-family="ui-monospace, monospace" font-size="${metro?18:20}" font-weight="700">${labels}</g></svg>`;
}
