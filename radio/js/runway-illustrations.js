import {gold,blue,warn,paper,quiet,mint,draw,fill,group,pos,many,label,box,ring,arrow,track,dot,aircraft,art,runway,runwayTag,birds,reciprocal} from "./call-art.js?v=15ac8eca3c";

function atLine(x,y){
  return group(pos(x,y),draw("M-17 0H17M-17 5H17","#fdd56b",2.25)+
    draw("M-17 10H17M-17 15H17","#fdd56b",2.25,"6 5"));
}
const taxiways="M61 203V100Q61 82 79 82H444Q462 82 462 100V204M216 83V204M344 83V204M170 82V43";
function strip(number,tower=false,arrival=false){
  return draw(taxiways,"#304458",29)+draw(taxiways,"#dbb963",1.8)+
    fill("M63 16H215V62H63Z","#374c5c")+
    many(4,i=>group(pos(68+i*23,19),fill("M0 0H20V34H0Z","#688198")+fill("M0 19H20V34H0Z","#4a6074")))+
    atLine(216,153)+atLine(344,153)+atLine(462,153)+
    (arrival?runway(number,209,true,152,356):runway(number,209,true,32,476))+
    runwayTag(number,true,269,121)+box(404,114,tower?"M":"A4",gold,16);
}
function hold(item,call,i,scene){
  const {id}=item,rwy=scene.airport.activeRunway;
  const tower=scene.airport.type==="towered",ready=call.nodeId==="rwy_28r_lu";
  const take=/cleared for takeoff|departing Runway|taking Runway/i.test(call.spoken);
  const active=ready||call.nodeId==="back_ready",lineup=id==="lineup-check";
  const birdsHere=(id==="birds-hold"&&i===1)||(id==="wildlife-tower"&&i<2);
  const truck=id==="delayed-ready"&&i===1;
  const arrival=id==="opposite-final"&&!i;
  const opposite=reciprocal(rwy);
  const pattern=id==="taxi-back-ctaf",heading=id==="tower-departure-vector";
  const clearance=take?(tower?"Cleared for takeoff":pattern?"Stay in pattern":"Straight out"):
    lineup?(ready?"Verify clearance":"Line up and wait"):birdsHere||truck||arrival?"Hold short":"Ready at Mike";
  return art(clearance,"Runway "+rwy+(active?". On the runway.":". At the hold line.")+
    (arrival?" Opposite traffic on final for Runway "+opposite+".":birdsHere?" Birds on the runway.":truck?" Vehicle on runway.":""),
    strip(rwy,tower,arrival)+
    (!active&&(take||lineup)?track("M462 116V176Q462 209 430 209H394",blue):"")+
    (take?track("M394 209H97"+(heading?"Q47 209 47 151V38":"H27"),blue)+
      arrow(heading?47:39,heading?40:209,heading?0:270,blue)+
      (heading?box(304,39,"Right to 360°",blue):""):
      lineup&&!ready?dot(394,209,blue)+label(274,154,"Stop on centerline",blue,18):"")+
    (birdsHere?birds(193,202)+label(184,144,"Birds",warn,19):"")+
    (truck?fill("M163 199H201L212 207V218H163Z",gold)+draw("M195 201V216",quiet)+
      ring(173,219,5,paper,2,"#112138")+ring(202,219,5,paper,2,"#112138")+label(188,155,"Inspection",warn,18):"")+
    (arrival?aircraft(53,209,90,.75,paper,false)+draw("M86 209H144",warn,3,"7 7")+arrow(139,209,90,warn)+
      label(156,136,"2 NM final · RWY "+opposite,warn,18):"")+
    (active?aircraft(388,209,270,.9):aircraft(462,111,180,.83))+
    (!active&&!take&&(!lineup||ready)?draw("M434 152H490",warn,5)+label(452,43,"Holding",warn,19):"")+
    box(270,312,clearance,take?blue:lineup||truck||arrival||birdsHere?warn:gold,20));
}
// The northbound plan is an answer to a question, not a heading or
// turnout instruction. Draw only the path Tower has actually cleared.
export function intersectionDeparture(scene,call,i){
  const rwy=scene.airport.activeRunway;
  const pavement="M41 69H488M85 69V206M185 69V206M350 69V206M466 69V206";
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
  return art(i?"Cleared for takeoff":"Holding short","Runway "+rwy+" at Bravo Sixteen. "+
    (i?"Depart on the runway. Northbound is your plan.":"Hold at B16 until Tower clears you."),
    draw(pavement,"#32495c",28)+draw(pavement,"#f7c569",1.8)+
    atLine(85,148)+atLine(185,148)+atLine(350,148)+atLine(466,148)+
    runway(rwy,210,true,33,474)+
    label(132,41,"Taxiway Bravo",quiet,16)+label(348,37,"Bravo 16",gold,19)+
    box(292,123,"B16",gold,18)+box(419,156,rwy+"–"+reciprocal(rwy),warn,16)+
    (i?track("M350 111V178Q350 210 316 210H101",blue)+arrow(101,210,270,blue):
      draw("M326 148H374",warn,5)+draw("M148 138H245L322 148",warn,1.7)+label(176,118,"Hold short",warn,18))+
    aircraft(350,105,180,.89)+
    label(131,265,"← RWY "+rwy,paper,20)+
    label(349,265,i?"Cleared for takeoff":"At the hold line",i?blue:gold,18)+
    box(270,317,i?"Plan · Northbound":"Ready for departure",i?blue:gold,20));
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
  if(away||back)path=track("M"+x+" "+y+"V82H433Q462 82 462 111V143",blue)+arrow(373,82,90)+dot(462,142);
  if(reverse)path=track("M344 110V184Q344 209 372 209H460",blue)+arrow(457,209,90)+
    draw("M365 67l32 30m0 -30l-32 30",warn,4)+label(381,41,"Closed",warn,18);
  if(intersection||stopped)path=track(intersection?"M344 117V182Q344 209 305 209H27":"M270 209H27",blue)+arrow(30,209,270);
  if(occupied)path=draw("M225 166L315 251M315 166L225 251",warn,4)+
    label(271,132,"Midfield",warn,19);
  return art(name,plan+". Runway "+rwy+".",
    strip(rwy)+path+
    (back||clear?box(278,117,"A2",gold,16):intersection||reverse?box(284,116,"A3",gold,16):"")+
    aircraft(x,y,direction,.82)+
    label(146,301,name,occupied?warn:gold,19)+label(371,330,plan,occupied?warn:blue,19));
}
function rollout(i,rwy){
  const exits="M144 224V64M301 224V64M80 64H469";
  return art(i?"Exit at Foxtrot":"Request Foxtrot","Landing Runway "+rwy+". Charlie is too close for a safe exit."+
    (i?" Tower has cleared a right turn at Foxtrot.":" Request the next exit."),
    draw(exits,"#40566a",31)+draw(exits,"#edbc65",2)+
    atLine(301,157)+atLine(144,157)+runway(rwy,224,true,30,480)+
    label(301,39,"Charlie",i?quiet:warn,20)+label(144,39,"Foxtrot",i?gold:blue,20)+
    box(252,94,"C",gold,17)+box(93,94,"F",gold,17)+
    track("M410 224H190Q144 224 144 180V102",i?gold:blue,!i)+arrow(144,101,0,i?gold:blue)+
    (i?"":draw("M280 121l42 43m0 -43l-42 43",warn,5))+
    aircraft(406,224,270,.95)+runwayTag(rwy,true,296)+
    label(162,296,i?"Exit right":"Next exit?",i?gold:blue,20)+
    (i?label(163,329,"Ground 121.7",blue,18):""));
}
export function runwayGraphic(item,scene,call,i){
  const rwy=scene.airport.activeRunway;
  if(item.id==="exit-unable")return rollout(i,rwy);
  if(["hs_30","hs_28r","rwy_28r_lu","back_ready"].includes(call.nodeId))return hold(item,call,i,scene);
  return taxi(item.id,i,rwy);
}
