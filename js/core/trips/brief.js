// Authoring helpers. The student can use the packet without a network.
// External references are optional and appear only with the explanation.
const faa="https://www.faa.gov/";
const books=faa+"regulations_policies/handbooks_manuals/aviation";
const chapters=[null,
  "chapter-1-introduction-flying",
  "chapter-2-aeronautical-decision-making",
  "chapter-3-aircraft-construction",
  "chapter-4-principles-flight",
  "chapter-5-aerodynamics-flight",
  "chapter-6-flight-controls",
  "chapter-7-aircraft-systems",
  "chapter-8-flight-instruments",
  "chapter-9-flight-manuals-and-other-documents",
  "chapter-10-weight-and-balance",
  "chapter-11-aircraft-performance",
  "chapter-12-weather-theory",
  "chapter-13-aviation-weather-services",
  "chapter-14-airport-operations",
  "chapter-15-airspace",
  "chapter-16-navigation",
  "chapter-17-aeromedical-factors"
];
export function reference(key) {
  if(typeof key==="number")return ["PHAK · Chapter "+key,faa+"regulationspolicies/handbooksmanuals/aviation/phak/"+chapters[key]];
  if(key==="weather")return ["FAA Aviation Weather Handbook",faa+"regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28-aviation-weather-handbook"];
  if(key==="afh")return ["FAA Airplane Flying Handbook",books+"/airplane_handbook"];
  if(key==="brief")return ["FAA · Preflight briefing",faa+"regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/1036892"];
  if(key.includes("."))return ["14 CFR § "+key,"https://www.law.cornell.edu/cfr/text/14/"+key];
  const [ch,section]=key.split("-");
  return ["AIM "+key,faa+`air_traffic/publications/atpubs/aim_html/chap${ch}_section_${section}.html`];
}

export const fmt=n=>n.toLocaleString("en-US",{maximumFractionDigits:2});
export const feet=n=>fmt(n)+" ft";
export const lb=n=>fmt(n)+" lb";
export const gal=n=>fmt(n)+" gal";
export const pad=n=>String(n).padStart(2,"0");
export const zulu=t=>pad(Math.floor(t/60)%24)+pad(t%60)+"Z";
export const angle=n=>String((n+360)%360||360).padStart(3,"0")+"°";
export const sheet=(tab,title,rows=[],text="",picture=null,columns=null)=>({tab,title,rows,text,picture,columns});
export const yes=(text,why,branch)=>({text,why,ok:true,branch});
export const no=(text,why)=>({text,why,ok:false});
export const calc=(answer,unit,why,tolerance=0)=>({answer,unit,why,tolerance});

// Fixed labels are short enough to be read next to the airplane on a phone.
// Route legs and diversion distances are in nautical miles. The map projects
// these actual distances, including when the next visit changes the course.
const fields=[
  ["Alder","Mill","Cedar","Birch"],
  ["Pine","Lake","Dover","Vale"],
  ["Mason","Bend","Delta","Oak"],
  ["Elm","Fork","Haven","Reed"],
  ["Maple","Park","Dune","Cove"],
  ["Aspen","Dam","Flint","Bay"]
];
export const chartTilt = n => [-9,8,3,-6,-4,10][n];
export const courseOf = r => r.layout%2 ? 270-chartTilt(r.layout) : 90+chartTilt(r.layout);
export function chart(seed,first,second,alternate,opts={}) {
  const layout=seed%6;
  const [home,gate,dest,alt]=opts.labels||fields[layout];
  return {layout,home,gate,dest,alt,first,second,alternate,...opts};
}
export function legs(r,speed,extra="") {
  return sheet("Nav log","Route distances",[
    [r.home+" → "+r.gate,r.first+" NM"],
    [r.gate+" → "+r.dest,r.second+" NM"],
    [r.gate+" → "+r.alt,r.alternate+" NM"],
    ...(speed?[["Planned groundspeed",speed+" kt"]]:[])
  ],extra);
}
export const at=(position,time,phase,fuel)=>({position,time,phase,fuel});
export function step(key,ability,title,story,ask,response,evidence,where,lesson,ref,practice) {
  const detail=Array.isArray(response)?{options:response}:response;
  return {key,ability,title,story,ask,...detail,evidence,where,lesson,ref,practice};
}
export function trip(route,steps,outcome,lesson,end,tail="N731SQ") {
  return {route,steps,outcome,lesson,end,tail};
}
