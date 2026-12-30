// The live exercises have their own selection and traffic schedules.
// Keep the older guided lessons on their published airfields.
import {frequencyFields as original} from "../radio/data/frequency-calls.js?v=bd57d5d5b4";
import {createAirport} from "../radio/data/airports.js?v=bd57d5d5b4";

const [municipal,county,twin]=original;
export const metro={...municipal,id:"KSQX",short:"Summit",name:"Summit Metro",metro:true,
  freq:"118.3",ground:"121.9",atis:"126.6",density:"busy",rw:"32L"};
export const frequencyFields=[
  {...municipal,density:"quiet"},metro,{...twin,density:"quiet"},{...county,density:"busy"}
];
export const airportById=id=>frequencyFields.find(f=>f.id===id)||frequencyFields[0];

// Both towers use a right-hand circuit. Only script the shared phrases
// once. Localize the address AND the abbreviated handoffs before recording.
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
export const taxiGrid={A:north.u,L:-350,K:-290,N:-150,C:-405,D:-338,E:78,J:135,B:-96,M:225,V:-282,S:274};
export const crossingAxes=[
  {id:"5L",reciprocal:"23R",axis:"u",value:secondary.u},
  {id:"5R",reciprocal:"23L",axis:"u",value:secondary.east},
  {id:"32R",reciprocal:"14L",axis:"v",value:secondary.parallel}
];

export function liveAirport(field){
  if(!field.metro)return createAirport(field.id);
  const ap=createAirport(municipal.id),r=secondary,g=taxiGrid;
  Object.assign(ap,{id:field.id,shortName:field.short,name:field.name,
    description:"Two intersecting pairs of parallel runways. Right traffic for Runway 32L."});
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
    strip(["14R","32L"],[-250,-42],[250,-42],7200,150),
    strip(["5L","23R"],[r.u,r.bottom],[r.u,r.top],8670),
    strip(["5R","23L"],[r.east,r.bottom],[r.east,r.top],8670),
    strip(["14L","32R"],[-r.end,r.parallel],[r.end,r.parallel],8900,150)
  ];
  // Arrivals exit at Foxtrot to the FBO. No path to or from this apron
  // ever crosses a runway without the corresponding authorization.
  for(const [key,u,v] of [
    ["ramp",-38,-148],["ramp_edge",-38,-122],["twy_b_w",-38,g.B],["twy_b_join",-22,g.B],
    ["twy_b_f",-8,g.B],["hs_28r_f",-8,-72],["twy_b_c",50,g.B],
    ["twy_b_d",108,g.B],["b_before_d",84,g.B],["rwy_28r_ex",-8,-42],
    ["rwy_28r_c",50,-42],["clear_f",-8,-76]
  ])Object.assign(ap.nodes[key],pt(u,v));
  const apron=[["F",-8],["G",50],["H",108],["M",g.M]];
  ap.holdLines=apron.map(([twy,u])=>({...pt(u,-64),twy,rwy:twy==="M"?"32L":"32L-14R"}));
  const lanes=[
    ["B",-38,g.B,g.M,g.B],...apron.map(([id,u])=>[id,u,g.B,u,-42]),
    ["A",g.A,north.v,g.A,g.D],["L",g.L,r.top+25,g.L,r.bottom-25],
    ["K",g.K,g.C,g.K,g.D],["N",g.N,g.C,g.N,g.D],
    ["C",g.A,g.C,g.J,g.C],["D",g.A,g.D,154,g.D],
    ["E",g.E,g.C,g.E,g.B],["J",g.J,g.C,g.J,g.B],
    ["V",r.u,g.V,r.east,g.V],["S",g.S,-147,g.S,r.parallel]
  ];
  ap.taxiways=lanes.map(([id,u,v,x,y])=>({id,label:id,segments:[[...xy(u,v),...xy(x,y)]]}));
  Object.assign(ap.aprons[0],pt(-19,-154),{w:72});
  ap.buildings=ap.buildings.filter(b=>b.type!=="hangar");
  Object.assign(ap.buildings.find(b=>b.type==="tower"),pt(42,-146));
  for(const [u,v,w,d] of [[-38,-181,31,10],[-2,-181,32,10],[104,-153,24,14],
      [-456,-504,33,12],[-411,-504,39,12],[-372,-504,33,12],
      [-28,-454,64,20],[50,-454,66,20],[132,-454,41,17],
      [242,-127,46,14],[295,-127,46,14]]){
    ap.buildings.push({type:"hangar",...pt(u,v),w,d});
  }
  return ap;
}
