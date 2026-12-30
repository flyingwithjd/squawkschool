import {pathReplay} from "./call-motion.js?v=6644f9879f";
import {gold,blue,warn,quiet,paper,draw,flip,label,box,arrow,track,aircraft,field,runwayTag,windName,art,dot,ring} from "./call-art.js?v=6644f9879f";

// The airplane is always at the moment of the selected radio call. Do not
// advance it on a timer while the student is reading or listening.
export function entryGraphic(item,scene,call){
  const right=scene.airport.id==="KSQT",rwy=scene.airport.activeRunway;
  const hand=windName(right),X=x=>right?540-x:x;
  const mirror=body=>flip(right,body);
  const a=(x,y,h,c=blue)=>arrow(X(x),y,right?-h:h,c);
  const plane=(x,y,h,scale=1)=>aircraft(X(x),y,right?-h:h,scale);
  const leg=call.nodeId;
  const direct=["direct-midfield","midfield-right"].includes(item.id);
  const over=["teardrop-45","teardrop-right","busy-overhead","twin-overhead"].includes(item.id);
  const touchdown=/touch and go/i.test(call.spoken)?"Touch and go":"Full stop";
  const on45=leg==="entry_45";
  const joined=leg==="dw_30";
  const pavement=direct?192:286;
  const atMidfield=leg==="midfield_over";
  if(["practice_back","far_side"].includes(leg))return inbound(leg==="practice_back",rwy);
  const airfield=field(rwy,pavement,right);
  const desc=hand+" for Runway "+rwy+". ";
  if(joined){
    return art("Midfield "+hand.toLowerCase(),desc+"Level at 1,000 feet beside the center of the runway. "+touchdown+".",
      field(rwy,225,right)+runwayTag(rwy,right,282)+
      mirror(draw("M270 101V205",quiet,1.8,"4 6")+
        track("M505 84H215",gold)+track("M213 84H101Q48 84 48 142V171Q48 225 102 225H179",blue,true))+
      a(365,84,270,gold)+a(141,84,270)+a(48,160,180)+
      label(270,29,"Midfield "+hand.toLowerCase(),gold,20)+
      plane(270,84,270,.97)+label(X(184),138,"1,000 ft",gold,18)+
      (touchdown==="Full stop"?dot(X(183),225,blue):
        mirror(track("M179 225H500",blue,true))+a(486,225,90))+
      mirror(draw("M183 236V255L241 303H299",blue,1.8))+
      box(X(379),303,touchdown,blue,18));
  }
  if(direct){
    return art("Direct midfield entry",desc+"Cross at 1,000 feet AGL, then turn "+(right?"right":"left")+" to join downwind.",
      airfield+runwayTag(rwy,right,236)+
      mirror(draw("M497 83H275",quiet,2.3,"7 9")+
        track("M270 354V123",gold)+track("M270 123Q270 83 230 83H44",blue))+
      a(270,139,0,gold)+a(166,83,270)+a(49,83,270)+
      label(X(156),51,hand,blue,21)+
      plane(270,282,0,1.13)+
      mirror(draw("M316 281h23",gold,2))+
      label(X(427),277,"Direct midfield",gold,20)+
      label(X(427),304,"1,000 ft AGL",gold,18)+
      pathReplay("M270 282V123Q270 83 230 83H76",{flip:right}));
  }
  if(over){
    const high=atMidfield?gold:"#8aa5b9";
    // The outbound leg crosses ABOVE the downwind. Leave a narrow gap
    // in the lower line even when reviewing the dashed, earlier leg.
    const crossing=draw("M270 216V178","#08131f",15)+
      track("M270 361V87",high,!atMidfield,atMidfield?4.8:3)+
      (atMidfield?"":draw("M270 209V188",high,3));
    return art(atMidfield?"Over midfield":"On the 45°",desc+"Cross above at 1,500 feet, fly well beyond the pattern, descend and level at 1,000 feet outside the pattern before turning back to the 45°.",
      airfield+runwayTag(rwy,right,337)+
      pathReplay(atMidfield?"M270 286V72A54 54 0 1 1 362 110L282 190Q271 201 251 201H76":
        "M328 144L282 190Q271 201 251 201H76",{flip:right,time:atMidfield?8400:4250,scale:.76})+
      mirror(draw("M504 201H52",quiet,2,"7 9")+
        track("M270 87V72A54 54 0 1 1 362 110",on45?"#66849a":blue,on45,on45?3:4.6)+
        track("M362 110L282 190Q271 201 251 201H61",on45?gold:blue)+
        (on45?track("M251 201H61",blue):"")+crossing)+
      a(270,146,0,high)+a(371,46,150,on45?quiet:blue)+a(115,201,270)+
      label(X(147),151,hand,blue,18)+label(X(147),177,"1,000 ft AGL",blue,17)+
      label(X(132),53,"Teardrop",on45?quiet:blue,20)+
      label(X(132),80,"Level before turn",on45?quiet:blue,16)+
      mirror(draw("M204 48H236L270 62",on45?quiet:blue,1.7))+
      (atMidfield?
        a(322,150,225)+plane(270,286,0,.98)+label(X(428),151,"45° entry",blue,19)+
        label(X(414),335,"1,500 ft AGL",gold,20)+mirror(draw("M298 313l16 16h18",gold,2)):
        plane(328,144,225,.88)+label(X(449),145,"45° entry",gold,19)+
        label(X(449),171,"1,000 ft",gold,18)+label(X(410),336,"1,500 ft AGL",high,17)));
  }
  const waiting=leg==="approaching_45";
  const traffic=item.id==="defer-entry";
  return art(waiting?"Yield to the Cherokee":"The 45° entry",desc+(waiting?"Remain outside, the Cherokee is ahead.":"At pattern altitude, join downwind at midfield."),
    airfield+runwayTag(rwy,right,335)+
    mirror(draw("M497 201H44",quiet,2,"7 9")+
      track("M448 23L284 187Q270 201 250 201H49",waiting?"#7d92a8":gold,waiting)+
      track("M244 201H49",blue))+
    a(108,201,270)+label(X(147),176,hand,blue,19)+
    (waiting?
      plane(471,48,225,.92)+aircraft(X(326),145,right?-225:225,.63,blue,false)+
      label(X(249),45,"Stay outside",warn,21)+label(X(249),73,"1,200 ft",warn,18)+
      draw("M"+X(300)+" 111L"+X(319)+" 126",blue,1.6)+label(X(246),111,"Cherokee",paper,18):
      plane(353,118,225,.98)+label(X(203),68,"45° entry",gold,21)+label(X(203),96,"1,000 ft AGL",gold,18)+
      pathReplay("M353 118L284 187Q270 201 250 201H76",{flip:right,time:4550})+
      (traffic?aircraft(X(35),256,180,.58,blue,false):"")));
}

function inbound(home,rwy){
  const compass=arrow(495,29,0,quiet,.83)+draw("M495 35V54",quiet)+label(495,76,"N",quiet,16);
  if(home){
    // Bearing and distance to the airport, separate from the intended leg.
    return art("6 NM southeast","North up. At 2,500 feet, planning left downwind for Runway "+rwy+".",
      compass+'<g transform="translate(151 105) rotate(150) scale(.52) translate(-270 -190)">'+field(rwy,190)+'</g>'+
      draw("M152 106L401 280",quiet,2,"3 8")+
      track("M101 216L281 112",blue)+arrow(279,113,60,blue)+
      label(363,97,"Left downwind",blue,18)+label(121,43,"RWY "+rwy,paper,18)+
      aircraft(401,280,305,1.1)+label(211,262,"6 NM southeast",gold,21)+
      label(211,291,"2,500 ft MSL",gold,18));
  }
  return art("8 NM southwest","North up. At 2,500 feet. Traffic is on right downwind. Planning to overfly midfield for Runway "+rwy+".",
    compass+'<g transform="translate(341 146) rotate(210) scale(.50) translate(-270 -190)">'+field(rwy,190)+'</g>'+
    draw("M268 26L453 133",quiet,2.5,"7 8")+aircraft(356,77,120,.65,paper,false)+
    label(156,58,"Downwind traffic",paper,18)+draw("M248 54L323 71",quiet,1.7)+
    track("M119 282L340 146",blue,true)+arrow(219,220,58,blue)+dot(341,146)+
    label(142,141,"Overfly midfield",blue,19)+draw("M238 136L332 146",blue,1.6)+
    label(377,220,"RWY "+rwy,paper,18)+aircraft(119,282,58,1.05)+
    label(338,279,"8 NM southwest",gold,21)+label(338,307,"2,500 ft MSL",gold,18));
}
