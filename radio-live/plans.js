// The launcher and the radio share one source of available exercises,
// starting positions and weather. Browsing them needs no live simulator.
import {flightForecasts,arrivalSector,dispatch} from "./runways.js?v=90d7710226";
import {airportById,frequencyFields} from "./fields.js?v=90d7710226";
import {validTail,sanitizeTail,AIRCRAFT_TYPES} from "../radio/js/callsign.js?v=90d7710226";

export {frequencyFields,airportById,validTail,AIRCRAFT_TYPES};
export const directions=["north","northeast","east","southeast","south","southwest","west","northwest","straight"];
export const directionName=d=>d==="straight"?"straight out":d+"bound";
export const seedFromBrowser=()=>Math.floor(Math.random()*0x100000000);
export const missions=[
  {id:"free",label:"Free flight",free:true,start:"ramp",title:"Choose your route on the radio."},
  {id:"taxi",label:"Complex taxi",start:"ramp",title:"Taxi to the assigned runway and hold short.",metro:true},
  {id:"touch",label:"Touch and go",start:"hold",title:"Make one touch-and-go, then land.",plan:"tng",count:1},
  {id:"vectors",label:"Radar departure",start:"hold",away:true,tower:true,radar:true},
  {id:"transit",label:"Airspace transition",start:"inbound",title:"Fly through the Class D and report overhead.",tower:true,through:true},
  {id:"departure",label:"Local departure",start:"hold",away:true},
  {id:"delay",label:"Departure delay",start:"hold",tower:true,away:true},
  {id:"depart-ramp",label:"Taxi and depart",start:"ramp",away:true},
  {id:"pattern",label:"One circuit",start:"ramp",title:"Fly one circuit, then taxi back to the ramp."},
  {id:"taxi-in",metro:true,start:"clear",label:"Taxi in",title:"Taxi from the runway exit to the north ramp."},
  {id:"exit-crossing",metro:true,only:"KSQX",start:"clear",label:"Cross after landing",title:"Cross the parallel runway with Tower and taxi to the north ramp."},
  {id:"arrival",label:"Full stop",start:"arrival",title:"Land and taxi to the FBO."},
  {id:"inbound",label:"Fly in",start:"inbound",title:"Join the pattern and land.",parity:0},
  {id:"straight",label:"Straight-in arrival",start:"inbound",title:"Fly a straight-in approach and land.",tower:true,parity:1},
  {id:"overfly",label:"Teardrop entry",start:"inbound",title:"Overfly midfield, return on the 45° and land.",tower:false,parity:1},
  {id:"midfield",label:"Direct midfield",start:"inbound",title:"Cross midfield at pattern altitude and land.",tower:false},
  {id:"return",label:"Inbound pattern work",start:"inbound",title:"Fly in for a touch-and-go, then land.",plan:"tng",count:1},
  {id:"laps",label:"Two touch-and-gos",start:"ramp",title:"Fly two touch-and-gos, then a full stop.",plan:"tng",count:2},
  {id:"low",label:"Low approach",start:"arrival",title:"Fly a low approach, then return to land.",plan:"low",count:1},
  {id:"stop",label:"Stop and go",start:"arrival",title:"Make a stop-and-go, then a full stop.",plan:"stopgo",count:1,tower:true},
  {id:"option",label:"The option",start:"arrival",title:"Request the option. Decide how to finish.",plan:"option",tower:true},
  {id:"around",label:"Go-around",start:"arrival",title:"Go around on final, then return to land.",around:true}
];
// Keep the exercise IDs and object identities stable across visits to the
// chooser. Only Summit has the north ramp and the multi-runway routes.
const localMissions=missions.map(m=>{
  if(m.id==="taxi")return {...m,metro:false,label:"Taxi to the runway",title:"Taxi from the ramp and hold short of the runway."};
  if(m.id==="taxi-in")return {...m,metro:false,label:"Taxi to parking",title:"Taxi from the runway exit to the ramp."};
  return m;
});
export function available(field){
  const f=airportById(field);
  return (f.metro?missions:localMissions).filter(m=>(!m.only||m.only===field)&&(m.tower===undefined||m.tower===!!f.tower));
}
export function configuration(opts={}){
  const f=airportById(opts.field);
  const mission=available(f.id).find(m=>m.id===opts.mission)||missions[0];
  const pilot=opts.controls==="pilot"&&!!mission.free;
  const start=mission.free&&(["ramp","hold","arrival","inbound"].includes(opts.start)||opts.start==="clear")?opts.start:mission.start;
  const value=String(opts.seed??"");
  let seed=/^\d{1,10}$/.test(value)?Number(value)>>>0:seedFromBrowser();
  // The offered arrival sector is part of the briefing. Vary the rest
  // of the traffic/weather while preserving that side of the field.
  if(mission.parity!=null)seed=((seed&~1)|mission.parity)>>>0;
  const direction=directions.includes(opts.direction)?opts.direction:(f.tower?"north":"straight");
  const tail=validTail(opts.tail)?sanitizeTail(opts.tail):"N172SP";
  const type=AIRCRAFT_TYPES.find(t=>t.id===opts.type)?.id||"Skyhawk";
  const wind=flightForecasts(f.id,mission.id).find(wx=>wx.wind===Number(opts.wind))?.wind;
  return {field:f.id,mission:mission.id,seed,type,tail,direction,start,density:f.density,
    ...opts.cast?{cast:opts.cast}:{},...pilot?{controls:"pilot"}:mission.free&&opts.controls==="auto"?{controls:"auto"}:{},...wind?{wind}:{}};
}

// Preserve shared seeds. When a student asks for fresh conditions,
// avoid an immediate repeat of the last runway. A selected observation
// stays in force and can still use the other equal-heading parallel.
export function newFlight(options,previous){
  const base=airportById(options.field);
  const first=seedFromBrowser();
  for(let i=0;;i++){
    const c=configuration({...options,cast:null,seed:(first+2*i)>>>0});
    if(!previous||previous.id!==base.id||c.wind&&(!previous.parallel||c.mission==="exit-crossing")||i===48)return c;
    const next=dispatch(base,c);
    if(next.rw!==previous.rw&&(c.wind||next.report.wind!==previous.report.wind))return c;
  }
}
export function missionTitle(m,d,f){
  if(m.id==="taxi"&&f?.ops)return "Taxi to Runway "+f.rw+" and hold short.";
  if(m.id==="taxi-in"&&f?.ops)return "Taxi from "+f.exit+" to the "+(f.metro?"north ":f.tower?"FBO ":"")+"ramp.";
  if(m.id==="straight"&&f?.ops)return "Fly in from the "+arrivalSector(f,true,false)+" and land.";
  if(m.id==="arrival"&&f?.metro)return "Land and taxi to the north ramp.";
  if(m.id==="delay")return "Check your place in line and depart "+directionName(d)+".";
  if(m.radar)return "Depart "+directionName(d)+" with flight following.";
  return m.away?(m.start==="ramp"?"Taxi out and depart ":"Depart ")+directionName(d)+".":m.title;
}
