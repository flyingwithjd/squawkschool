// The live exercises have their own selection and traffic schedules.
// Keep the older guided lessons on their published airfields.
import {frequencyFields as original} from "../radio/data/frequency-calls.js?v=54a36a9c61";
import {createAirport} from "../radio/data/airports.js?v=54a36a9c61";

const [municipal,county,twin]=original;
export const metro={...municipal,id:"KSQX",short:"Summit",name:"Summit Metro",metro:true,
  freq:"118.3",ground:"121.9",atis:"126.6",density:"busy",rw:"32L"};
export const frequencyFields=[
  {...municipal,density:"quiet"},metro,{...twin,density:"quiet"},{...county,density:"busy"}
];
// Both airport pickers use the same columns and traffic order.
export const airportColumns=[true,false].map(tower=>({
  tower,title:tower?"Towered":"Non-towered",
  fields:frequencyFields.filter(f=>!!f.tower===tower)
    .sort((a,b)=>Number(a.density==="busy")-Number(b.density==="busy"))
}));
export const airportById=id=>frequencyFields.find(f=>f.id===id)||frequencyFields[0];

// Share the base tower phrases, then localize the address and handoffs.
// Runway-specific circuit directions are set separately in operatingField.
export function localWords(field,text){
  if(!field.metro||!text)return text;
  // The wind group “three two zero” is a direction, not a runway.
  return text.replace(/\bthree two\b(?! (?:zero|left|right)\b)/gi,"three two left")
    .replaceAll("Liberty Municipal",field.name).replaceAll("Liberty",field.short)
    .replaceAll("one one eight point one","one one eight point three")
    .replaceAll("Ground, point seven","Ground, point niner")
    .replaceAll("Ground point seven","Ground point niner")
    .replaceAll("one two one point seven","one two one point niner");
}

// Runway-aligned coordinates. +u points toward 140°, +v toward 230°.
// Both parallels are farther apart than 1,300 ft at this field.
export const north={u:-426,v:-474,ft:0,hdg:230};
export const secondary={u:-218,east:-82,top:-492,bottom:110,parallel:-233,end:309,hold:25,stop:37};
export const taxiGrid={A:north.u,L:-350,K:-274,N:-150,C:-405,D:-338,E:78,J:135,B:-96,M:274,V:-282,S:274,
  F:-8,G:50,H:108,W:-249,T:-285,P:-155,Z:-467,R:85};
export const crossingAxes=[
  {id:"5L",reciprocal:"23R",axis:"u",value:secondary.u},
  {id:"5R",reciprocal:"23L",axis:"u",value:secondary.east},
  {id:"32R",reciprocal:"14L",axis:"v",value:secondary.parallel}
];

// The overview, airport detail and ground-track tests use this same
// network. U runs southeast, V southwest. The fourth and fifth values
// are inclusive endpoints, not lengths.
function airportLanes(g,r){
  const along=(id,y1,y2)=>[id,g[id],y1,g[id],y2];
  const across=(id,x1,x2)=>[id,x1,g[id],x2,g[id]];
  return [
    across("B",g.L,g.M),along("A",north.v,g.D),along("L",g.Z,g.R),
    along("K",g.Z,g.R),along("N",g.Z,g.R),
    across("Z",g.L,-8),across("R",g.L,-8),across("P",g.L,r.u),
    across("T",g.L,g.K),across("T",g.E,g.S),
    across("C",g.A,g.J),across("D",g.A,154),
    along("E",g.C,g.B),along("J",g.C,g.B),
    across("V",r.u,r.east),along("S",g.T,-152),along("W",r.parallel,-175),
    ...["F","G","H"].map(id=>along(id,g.B,-42)),along("M",g.B,34)
  ];
}
export const metroLanes=airportLanes(taxiGrid,secondary);
export const strips=[
  {id:"32L",opposite:"14R",axis:"v",at:-42,start:-secondary.end,end:secondary.end},
  {id:"32R",opposite:"14L",axis:"v",at:secondary.parallel,start:-secondary.end,end:secondary.end},
  {id:"5L",opposite:"23R",axis:"u",at:secondary.u,start:secondary.top,end:secondary.bottom},
  {id:"5R",opposite:"23L",axis:"u",at:secondary.east,start:secondary.top,end:secondary.bottom}
];
// A bar faces each inbound taxiway. Order each sign's two thresholds
// as seen from the cockpit. Threshold entries may use the single end.
export const runwayHolds=[];
for(const [twy,x,y,x2,y2] of metroLanes){
  const horizontal=y===y2,axis=horizontal?"u":"v",along=horizontal?y:x;
  for(const strip of strips){
    if(axis!==strip.axis||along<strip.start||along>strip.end)continue;
    const {at,id,opposite}=strip;
    const [a,b]=horizontal?[x,x2]:[y,y2];
    if(at<a||at>b)continue;
    for(const side of [-1,1]){
      if((side<0?a:b)===at)continue;
      const dist=id==="32L"&&side<0&&"FGHM".includes(twy)?22:secondary.hold;
      const u=horizontal?at+side*dist:x,v=horizontal?y:at+side*dist;
      const label=along-strip.start<39?opposite:
        strip.end-along<39?id:"";
      const forward=horizontal?side>0:side<0;
      const rwy=label||(forward?id+"-"+opposite:opposite+"-"+id);
      runwayHolds.push({twy,u,v,rwy,side,horizontal,strip,along,dist});
    }
  }
}

// Liberty's FBO sits between the parallels. The same points drive the
// student's active frame, the opposite runway's traffic and both maps.
export const libertyMid=-168;
export const libertyStrips=[
  {ends:["14R","32L"],center:-42,lane:-96,via:"B",ids:"WFCDM",side:-1},
  {ends:["14L","32R"],center:-294,lane:-240,via:"A",ids:"KEJHS",side:1}
];
export const libertyLinks=[-225,-115,5,120,225];
function libertyEnd(strip,index){
  const {ends,center,lane,via,ids,side}=strip;
  const rw=ends[index],along=index?1:-1,toward=side<0?230:50;
  const point=(u,v,hdg)=>({u,v,ft:0,hdg});
  const ramp=point(index?-145:150,lane+side*52,toward);
  const turn=point(ramp.u,lane,index?140:320);
  const hold=point(225*along,center+side*34,toward);
  const line=point(213*along,center,index?320:140);
  const exit=point(libertyLinks[index?1:3],hold.v,(toward+180)%360);
  const bayPath=Array.from({length:49},(_,i)=>{
    const t=(i-24)/24;
    const ease=.5+.5*Math.cos(Math.max(0,Math.abs(t)-.15)*Math.PI/.85);
    return point((182+t*26)*along,lane+side*18*ease,turn.hdg);
  });
  const gate=exit.u+24*along;
  const visitorPark=[point(exit.u,lane),point(gate,lane),point(gate,lane+side*14),
    point(ramp.u+along*18,ramp.v-side*6)];
  return {rw,via,entry:ids[index?4:0],off:ids[index?1:3],ramp,turn,hold,line,exit,
    bay:bayPath[24],bayPath,visitorPark,toHold:[point(hold.u,lane),hold]};
}
export const libertyEnds=Object.fromEntries(libertyStrips.flatMap(s=>s.ends.map((rw,i)=>[rw,libertyEnd(s,i)])));

function libertyAirport(ap){
  const a=ap.rotDeg*Math.PI/180;
  const xy=(u,v)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
  const pt=(u,v)=>{const [x,z]=xy(u,v);return {x,z};};
  const original=ap.runways[0],driveways=[];
  ap.runways=[];ap.taxiways=[];ap.holdLines=[];
  for(const {ends,center,lane,via,ids,side} of libertyStrips){
    const [x1,z1]=xy(-240,center),[x2,z2]=xy(240,center);
    ap.runways.push({...original,ends,id:ends.join("-"),x1,z1,x2,z2});
    const path=(id,from,to)=>ap.taxiways.push({id,width:12,segments:[[...xy(...from),...xy(...to)]]});
    path(via,[-225,lane],[225,lane]);
    for(const [i,u] of libertyLinks.entries()){
      const twy=ids[i],order=side<0?[ends[1],ends[0]]:ends;
      const rwy=i===0?ends[0]:i===4?ends[1]:order.join("-");
      path(twy,[u,lane],[u,center]);
      ap.holdLines.push({...pt(u,center+side*22),width:12,twy,rwy,side});
    }
    for(const u of [-145,150])driveways.push([...xy(u,lane+side*52),...xy(u,lane)]);
  }
  ap.taxiways.push({id:"RAMP_IN",width:12,segments:driveways});
  // The two parking faces share one row of buildings. Keep the
  // service area and hangar shadows clear of both taxi paths.
  ap.description="Two parallel runways. The FBO sits between Alpha and Bravo.";
  Object.assign(ap.aprons[0],{h:30});
  let i=0;
  for(const b of ap.buildings){
    if(b.type==="hangar"){
      Object.assign(b,pt([-176,-122,99][i++],libertyMid),{d:11});
    }else if(b.type==="tower")Object.assign(b,pt(-38,libertyMid+3));
  }
  return ap;
}

export function liveAirport(field){
  if(!field.metro){
    const ap=createAirport(field.id);
    if(field.id==="KSQM")return libertyAirport(ap);
    // Butler's original exercise stopped Alpha at the apron. Connect the
    // other threshold for six departures in both views of the same field.
    if(field.id==="KSQA"){
      const a=ap.rotDeg*Math.PI/180;
      const xy=(u,v)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
      const [x,z]=xy(-195,-20);
      ap.holdLines=[{twy:"A1",rwy:"6",x,z},...ap.holdLines];
      ap.taxiways=[{...ap.taxiways[0],segments:[[...xy(-195,-56),...xy(195,-56)]]},
        ...ap.taxiways.slice(1),{id:"A1",label:"A1",segments:[[...xy(-195,-56),...xy(-195,0)]]}];
    }
    return ap;
  }
  const ap=createAirport(municipal.id),r=secondary,g=taxiGrid;
  Object.assign(ap,{id:field.id,shortName:field.short,name:field.name,
    description:"Two intersecting pairs of parallel runways. Right traffic on the assigned runway."});
  for(const [station,freq] of Object.entries({atis:field.atis,ground:field.ground,tower:field.freq})){
    ap.freqs[station]={...ap.freqs[station],freq,label:localWords(field,ap.freqs[station].label)};
  }
  delete ap.freqs.approach;
  const a=ap.rotDeg*Math.PI/180;
  const xy=(u,v)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
  const pt=(u,v)=>{const [x,z]=xy(u,v);return {x,z};};
  function strip(ends,from,to,footLength,width=100){
    const [x1,z1]=xy(...from),[x2,z2]=xy(...to);
    return {ends,id:ends.join("-"),x1,z1,x2,z2,width:width===150?26:18,
      footWidth:width,footLength,approach:width===150?"nonprecision":"visual"};
  }
  ap.runways=[
    strip(["14R","32L"],[-r.end,-42],[r.end,-42],8900,150),
    strip(["5L","23R"],[r.u,r.bottom],[r.u,r.top],8670),
    strip(["5R","23L"],[r.east,r.bottom],[r.east,r.top],8670),
    strip(["14L","32R"],[-r.end,r.parallel],[r.end,r.parallel],8900,150)
  ];
  // South apron and the two principal exits serving the FBO.
  for(const [key,u,v] of [
    ["ramp",-38,-148],["ramp_edge",-38,-122],["twy_b_w",-38,g.B],["twy_b_join",-22,g.B],
    ["twy_b_f",-8,g.B],["hs_28r_f",-8,-72],["twy_b_c",50,g.B],
    ["twy_b_d",108,g.B],["b_before_d",84,g.B],["rwy_28r_ex",-8,-42],
    ["rwy_28r_c",50,-42],["clear_f",-8,-76],["runup",g.M-43,-114],
    ["hs_28r",g.M,-76],["rwy_28r_lu",g.M-12,-42],["twy_b_m",g.M,g.B]
  ])Object.assign(ap.nodes[key],pt(u,v));
  ap.holdLines=runwayHolds.map(({twy,u,v,rwy})=>({...pt(u,v),twy,rwy}));
  ap.taxiways=metroLanes.map(([id,u,v,x,y])=>({id,label:id,segments:[[...xy(u,v),...xy(x,y)]]}));
  Object.assign(ap.aprons[0],pt(-19,-154),{w:72});
  Object.assign(ap.aprons[1],pt(g.M-43,-108));
  ap.buildings=ap.buildings.filter(b=>b.type!=="hangar");
  Object.assign(ap.buildings.find(b=>b.type==="tower"),pt(42,-146));
  for(const [u,v,w,d] of [[-38,-181,31,10],[-2,-181,32,10],[97,-167,19,12],
      [-456,-504,33,12],[-411,-504,39,12],[-372,-504,33,12],
      [-26,-445,58,15],[50,-454,66,20],[132,-454,41,17],
      [190,-137,36,14],[297,-119,33,14]]){
    ap.buildings.push({type:"hangar",...pt(u,v),w,d});
  }
  return ap;
}
