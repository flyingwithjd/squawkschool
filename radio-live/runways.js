import {crewFor} from "./contacts.js?v=b64da88581";
// Fixed pavements and simulated observations. A weather draw belongs to
// a flight, including a long listen before joining and any taxi-backs.
// No active instruction can be changed by opening Help or retuning COM.
import {draw} from "./random.js?v=b64da88581";
import {spellString} from "../radio/js/callsign.js?v=b64da88581";

export const taxiName={A:"Alpha",B:"Bravo",C:"Charlie",D:"Delta",E:"Echo",F:"Foxtrot",G:"Golf",
  H:"Hotel",J:"Juliet",K:"Kilo",L:"Lima",M:"Mike",N:"November",P:"Papa",R:"Romeo",S:"Sierra",
  T:"Tango",V:"Victor",W:"Whiskey",Z:"Zulu",A1:"Alpha One",A2:"Alpha Two",A3:"Alpha Three",A4:"Alpha Four"};
// key, entry taxiway, usual exit, exit turn, departure parallel, earlier exit
const end=(rw,entry,off,hand,via,early)=>({rw,entry,off,hand,via,early,heading:parseInt(rw)*10});
export const ends={
  // The two Liberty aprons face out from between the runways. Bravo
  // serves the southwest strip, Alpha serves the northeast strip.
  KSQM:[end("32L","M","F","right","B"),end("32R","S","E","left","A"),
    end("14R","W","D","left","B"),end("14L","K","H","right","A")],
  KSQA:[end("24","A4","A2","right","A"),end("6","A1","A3","left","A")],
  KSQT:[end("30","A4","A2","right","A"),end("12","A1","A3","left","A")],
  KSQX:[
    end("32L","M","F","right","B","G"),end("32R","S","E","right","T","J"),
    end("14R","K","H","left","B","G"),end("14L","K","E","left","T"),
    end("5L","R","P","left","K"),end("5R","R","B","left","N"),
    end("23R","Z","P","right","K"),end("23L","Z","B","right","N")
  ]
};

export function runwayCaption(field){
  const strips=ends[field.id].length/2;
  return strips>1?strips+" runways":"RWY "+ends[field.id].map(e=>e.rw).sort((a,b)=>a-b).join("/");
}

// Finite observations keep ATIS, wind checks and every traffic readback
// recorded by the same cast. Include quartering winds on both sides.
const northwest=[[320,5],[310,7],[330,6]],southeast=[[140,8],[110,11],[160,9]];
const winds={
  KSQM:[...northwest,...southeast],
  KSQX:[...northwest,...southeast,[50,7],[30,10],[80,12],[230,9],[200,8],[250,11]],
  KSQA:[[240,5],[230,7],[250,6],[60,7],[40,10],[90,12]],
  KSQT:[[300,5],[290,7],[310,6],[120,7],[90,9],[140,11]]
};
export const degrees=wind=>String(wind).padStart(3,"0");
const words=number=>spellString(String(number)).toLowerCase();
export const forecasts=id=>winds[id].map(([wind,speed],i)=>({
  wind,speed,info:i%3,word:["Bravo","Foxtrot","Hotel"][i%3],
  report:"wind "+words(degrees(wind))+" at "+words(speed)
}));
export const headingError=(a,b)=>(a-b+540)%360-180;
// JO 7110.65 3-5-1. The wind selects the direction. Equal-heading
// parallels are assigned for traffic, never by a spurious wind advantage.
// At CTAF fields this is local traffic's choice, not a clearance.
export function inUse(id,wind,speed,parallel=0){
  const options=ends[id];
  const alignment=r=>Math.abs(headingError(r.heading,wind));
  if(speed<5)return options[0];
  const best=Math.min(...options.map(alignment));
  const nearest=options.filter(r=>alignment(r)===best);
  return nearest[parallel%nearest.length];
}
export function operatingField(field,ops){
  const {rw,entry,off,heading}=ops;
  const parallel=ends[field.id].find(r=>r!==ops&&r.heading===heading);
  const reports=forecasts(field.id).filter(wx=>inUse(field.id,wx.wind,wx.speed).heading===heading);
  // The west driveway feeds the reciprocal A1 departures. The same
  // turn sequence reaches Whiskey at Liberty and Romeo at Summit.
  const liberty=field.id==="KSQM";
  const rightFromApron=liberty?ops.hand==="left":entry==="A1"||heading===50;
  const side=liberty?(rw.endsWith("L")?"left":"right"):field.side;
  const entryHand=rightFromApron?"left":"right";
  const apronHand=rightFromApron?"right":"left";
  return {...field,baseRw:field.rw,ops,rw,side,parallel,reports,entryHand,apronHand,
    hold:taxiName[entry],exit:taxiName[off],taxiway:taxiName[ops.via]};
}
// Only the Bravo exits have a route directly across the parallel.
// Both the chooser and the dispatcher offer winds for that runway pair.
export function flightForecasts(id,mission){
  const all=forecasts(id);
  return id==="KSQX"&&mission==="exit-crossing"?
    all.filter(r=>inUse(id,r.wind,r.speed,1).off==="B"):all;
}
export function dispatch(field,config){
  const all=flightForecasts(field.id,config.mission);
  const requested=all.find(wx=>wx.wind===Number(config.wind));
  const wx=requested??all[Math.floor(draw(config,"observation")*all.length)];
  const report=field.tower&&config.cast?.info?{...wx,word:config.cast.info}:wx;
  const parallel=field.metro&&config.mission==="exit-crossing"?1:draw(config,"parallel")<.5?0:1;
  const ops=inUse(field.id,report.wind,report.speed,parallel);
  return {...operatingField(field,ops),report,crew:crewFor(field,config.seed),cast:config.cast};
}
export function arrivalSector(field,straight,overhead){
  const dir=parseInt(field.rw)*10+(straight?180:(field.side==="right"?90:-90)+(overhead?180:0));
  return ["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round((dir+360)/45)%8];
}
// Keep the vector within a modest turn of the actual heading flown.
export const initialHeading=(field,h)=>((h+field.ops.heading-320+360)%360)||360;
