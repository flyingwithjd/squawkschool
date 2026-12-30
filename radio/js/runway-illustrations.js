import {pathReplay} from "./call-motion.js?v=434d751079";
import {runwayPlate,lineupGraphic,holdingMark,exitPicture} from "./runway-plate.js?v=434d751079";
import {gold,blue,warn,paper,quiet,mint,draw,fill,group,pos,many,label,box,ring,arrow,track,dot,aircraft,art,runway,runwayTag,birds,reciprocal} from "./call-art.js?v=434d751079";

function hold(item,call,i,scene){
  const lined=lineupGraphic(item,scene,call,i);
  if(lined)return lined;
  const rw=scene.airport.activeRunway,tower=scene.airport.type==="towered";
  const code=tower?"M":"A4";
  const take=/cleared for takeoff|departing Runway|taking Runway/i.test(call.spoken);
  if(take)return runwayPlate({rw,code,state:"rolling",title:tower?"Cleared for takeoff":"Departing",
    bottom:item.id==="tower-departure-vector"?"Right turn to 360°":tower?"Takeoff roll":item.id==="taxi-back-ctaf"?"Stay in pattern":"Straight out"});
  const hazard=item.id==="birds-hold"||item.id==="wildlife-tower"&&i<2?"birds":
    item.id==="delayed-ready"&&i===1?"truck":item.id==="opposite-final"?"opposite":null;
  return runwayPlate({rw,code,state:"hold",hazard,
    title:hazard?"Hold short":"Ready at Mike",detail:hazard==="birds"?"Birds on the runway":hazard==="truck"?"Runway inspection":
      hazard==="opposite"?"2 NM final · RWY "+reciprocal(rw):"Behind the solid lines",bottom:hazard?(tower?"Wait for clearance":"Wait for traffic"):"Holding short"});
}

// The northbound plan is an answer to a question, not a heading or
// turnout instruction. Draw only the path Tower has actually cleared.
export function intersectionDeparture(scene,call,i){
  const rwy=scene.airport.activeRunway;
  if(i===2){
    const code=Array.from("1200",(digit,k)=>{
      const x=226+k*56;
      return '<rect x="'+x+'" y="226" width="49" height="64" rx="6" fill="#081722" stroke="#344854"/>'+
        label(x+24,274,digit,mint,45,"middle",0);
    }).join("");
    return art("Climbing out","Squawk VFR when able. Set 1200 with altitude reporting and stay on Tower.",
      runway(rwy,109,true,279,243)+track("M524 109H34",gold)+arrow(42,109,270,gold)+
      aircraft(150,109,270,1.03)+label(139,42,"Climbing · "+call.node.altFt+" ft",gold,18)+
      label(401,54,"Runway "+rwy,quiet,18)+
      '<rect x="56" y="183" width="428" height="126" rx="13" fill="#142632" stroke="#40536a" stroke-width="2"/>'+
      label(85,215,"TRANSPONDER",paper,15,"start",0)+
      box(125,258,"ALT",mint,23)+code+
      label(270,340,"Stay on Tower "+call.channel.freq,blue,17));
  }
  return runwayPlate({rw:rwy,state:i?"rolling":"hold",intersection:true,code:"B16",
    title:i?"Cleared for takeoff":"Holding short",detail:i?"At Bravo 16":"Runway "+rwy+" at Bravo 16",
    bottom:i?"Plan · Northbound":"Ready for departure"});
}

function strip(rwy){
  const route="M61 199V102Q61 82 82 82H441Q462 82 462 103V198M216 82V199M344 82V199M170 82V43";
  return draw(route,"#192f3e",37)+draw(route,"#394e61",31)+draw(route,"#e5ba5a",2)+
    fill("M78 13H213V62H78Z","#354b5a")+
    many(3,i=>group(pos(83+i*24,18),fill("M0 0H20V34H0Z","#688198")+fill("M0 19H20V34H0Z","#4a6074")))+
    [61,216,344,462].map(x=>holdingMark(x,161,31)).join("")+
    runway(rwy,209,true,32,476)+runwayTag(rwy,true,263,121)+box(413,114,"A4",gold,16);
}

function taxi(id,i,rwy){
  const clear=id==="long-final",back=id==="taxi-back-ctaf",away=id==="birds-hold";
  const reverse=id==="backtaxi-full",intersection=id==="intersection-ctaf";
  const occupied=id==="runway-alert",stopped=id==="stop-go-ctaf";
  const x=away?170:back||clear?216:reverse||intersection?344:270;
  const y=away?45:back||clear?114:reverse||intersection?109:209;
  const direction=back||clear?0:reverse||intersection||away?180:270;
  const name=away?"FBO ramp":back||clear?"Clear · Alfa Two":reverse||intersection?"Alfa Three":occupied?"Unable to exit":"Depart again";
  const plan=back?"Taxi back":away?"To Runway "+rwy:reverse?"Back-taxi":intersection||stopped?"Right closed traffic":occupied?"Runway occupied":"Runway clear";
  let path="";
  if(away||back){
    const line=away?"M170 45V64Q170 82 188 82H434Q462 82 462 110V140":
      "M216 114V104Q216 82 238 82H434Q462 82 462 110V140";
    path=track(line,blue)+arrow(375,82,90)+dot(462,140)+pathReplay(line,{kind:"taxi"});
  }
  if(reverse)path=track("M344 110V184Q344 209 372 209H460",blue)+arrow(457,209,90)+
    draw("M365 67l32 30m0 -30l-32 30",warn,4)+label(381,41,"Closed",warn,18);
  if(intersection||stopped)path=track(intersection?"M344 117V182Q344 209 305 209H27":"M270 209H27",blue)+arrow(30,209,270);
  if(occupied)path=ring(270,209,40,warn,2.4,"none","6 6")+
    draw("M270 144V161",warn,2.1)+label(270,131,"Midfield",warn,19);
  return art(name,plan+". Runway "+rwy+".",
    strip(rwy)+path+((reverse||intersection)?holdingMark(344,161,31):"")+
    (back||clear?box(278,117,"A2",gold,16):intersection||reverse?box(284,116,"A3",gold,16):"")+
    aircraft(x,y,direction,.82)+
    label(146,301,name,occupied?warn:gold,19)+label(371,330,plan,occupied?warn:blue,19));
}
function rollout(i,rwy){
  const exits="M144 224V64M301 224V64M80 64H469";
  return art(i?"Exit at Foxtrot":"Request Foxtrot","Landing Runway "+rwy+". Charlie is too close for a safe exit."+
    (i?" Tower has cleared a right turn at Foxtrot.":" Request the next exit."),
    draw(exits,"#40566a",31)+draw(exits,"#edbc65",2)+
    holdingMark(301,157,31)+holdingMark(144,157,31)+runway(rwy,224,true,30,480)+
    label(301,39,"Charlie",i?quiet:warn,20)+label(144,39,"Foxtrot",i?gold:blue,20)+
    box(252,94,"C",gold,17)+box(93,94,"F",gold,17)+
    track("M410 224H190Q144 224 144 180V102",i?gold:blue,!i)+arrow(144,101,0,i?gold:blue)+
    holdingMark(144,157,31)+
    (i?"":box(390,116,"Too close",warn,17)+draw("M331 116H317",warn,2))+
    aircraft(406,224,270,.95)+runwayTag(rwy,true,296)+
    label(162,296,i?"Exit right":"Next exit?",i?gold:blue,20)+
    (i?label(163,329,"Ground 121.7",blue,18):""));
}
export function runwayGraphic(item,scene,call,i){
  const rwy=scene.airport.activeRunway;
  if(item.id==="exit-unable")return rollout(i,rwy);
  if(call.nodeId==="clear_mid" && item.id==="long-final")return exitPicture(scene,call);
  if(["hs_30","hs_28r","rwy_28r_lu","back_ready"].includes(call.nodeId))return hold(item,call,i,scene);
  return taxi(item.id,i,rwy);
}
