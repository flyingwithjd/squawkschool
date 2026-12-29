// Schematics for the short, linked exchanges. Runway views turn the
// whole airport to suit the traffic pattern. Only the en-route view is
// north up. The current leg, traffic and altitude come from the flight.
import {gold,blue,paper,quiet,warn,mint,draw,ring,box,group,pos,label,arrow,track,aircraft,art,runway,many} from "./call-art.js?v=5345620dc9";
import {supplement} from "./foundation-art.js?v=5345620dc9";
import {handoff,replyCode,checkIn} from "./radar-illustrations.js?v=5345620dc9";
import {taxiGraphic} from "./taxi-illustrations.js?v=5345620dc9";

const ft=n=>n.toLocaleString("en-US")+" ft";
const shade="#0a1724";
const tape=(left,right,tone=blue)=>'<rect y="300" width="540" height="60" fill="'+shade+'"/>'+
  draw("M0 300H540","#354860",1.3)+label(21,336,left,paper,18,"start",0)+label(519,336,right,tone,18,"end",0);
const at=(x,y,hdg)=>aircraft(x,y,hdg,.62,blue,false);
const heading=(text,color=gold)=>label(22,40,text,color,21,"start");
const height=n=>label(519,40,ft(n.altFt)+(n.ground?"":" AGL"),paper,18,"end");
const surface=(d,w=16)=>draw(d,"#3b5063",w)+draw(d,"#ddba6f",1.4);
const bars=(x,y)=>group(pos(x,y),draw("M-18 0H18m-36 5H18","#ffd567",2.5)+draw("M-18 11H18m-36 5H18","#ffd567",2.5,"5 4"));

function circuit(scene,call){
  const {airport}=scene,r=airport.activeRunway;
  const {node,nodeId:id,step,traffic}=call,info=step.study;
  const left=airport.id==="KSQA";
  const mirror=body=>left?group("translate(540 0) scale(-1 1)",body):body;
  const X=x=>left?540-x:x;
  const pattern="M96 239Q49 239 49 198V147Q49 104 94 104H410Q470 104 470 155V195Q470 239 428 239H351";
  const down=["close_abeam","early_dw_30","after_orbit","dw_mid","dw_30","dw_ext","dw_30_ext","extend_30","extend_28r"].includes(id);
  const exit=["dep_axis","go_around","upwind_28r","upwind_30","extended_upwind"].includes(id);
  const turnBase=/turning (?:right |left )?base/i.test(call.example)||info.focus==="Turn base";
  const base=/base/.test(id),cross=/cross/.test(id),entry=/45/.test(id);
  const long=/final_(?:3mi|4mi|6mi|2mi|30_2mi)|straight_5mi/.test(id);
  const mid=down&&!/ext/.test(id);
  const center=id==="close_abeam"?334:id==="early_dw_30"?127:mid?226:374;
  const around=/go(?:ing)? around/i.test(call.example);
  const toCross=exit&&/(?:left|right) (?:closed traffic|crosswind)/i.test(call.example)&&!/call my crosswind/i.test(call.example);
  const leave=/leaving|departing the pattern|departure to|bound departure/i.test(call.example);
  const occupied=around&&traffic?.some(t=>/^rwy_/.test(t.nodeId));
  const current=down?[center,104,90]:cross?[49,158,0]:entry?[161,76,135]:base?[470,163,180]:exit?[61,occupied?268:239,270]:[long?482:427,239,270];
  let focus,tip,panel;
  if(down&&leave){
    focus="M172 104H520";tip=[508,104,90];panel="Leaving pattern";
  }else if(down){
    focus=turnBase?"M281 104H413Q470 104 470 153V193":"M110 104H413";
    tip=turnBase?[470,192,180]:[id==="close_abeam"?400:mid?355:315,104,90];
    panel=turnBase?"Turning base":(left?"Left":"Right")+" downwind";
  }else if(cross||toCross){
    focus=leave?"M49 213V67":toCross?"M111 239Q49 239 49 198V147Q49 104 94 104H149":"M49 221V147Q49 104 94 104H149";
    tip=leave?[49,74,0]:[133,104,90];
    panel=leave?"Leaving pattern":(left?"Left":"Right")+" crosswind";
  }else if(entry){
    focus="M105 20L177 92Q189 104 214 104H364";
    tip=[348,104,90];panel="Join the 45°";
  }else if(base){
    focus="M470 122V195Q470 239 428 239H398";
    tip=[408,239,270];panel=(left?"Left":"Right")+" base";
  }else if(exit||around){
    focus=occupied?"M453 239C389 239 377 272 337 272H12":exit?"M158 239H9":"M523 239H12";
    tip=exit?[119,occupied?268:239,270]:[93,239,270];panel=around?"Go around":"Climb out";
  }else{
    focus="M520 239H377";tip=[382,239,270];panel=long?"Long final":"Final";
  }
  // Label the other airplane where it actually is. A plane that has
  // reached parking is intentionally outside this pattern schematic.
  let pointers="";
  const others=(traffic||[]).map(({nodeId:n})=>{
    function target(x,y,hdg,tx,ty,text){
      pointers+=draw("M"+X(x)+" "+(y-22)+"L"+X(tx)+" "+(ty+9),blue,1.6)+label(X(tx),ty,text,blue,16);
      return at(x,y,hdg);
    }
    if(n==="hs_30"||n==="hs_28r")return target(328,188,180,308,148,"Holding");
    if(n==="clear_mid"||n==="clear_f")return target(180,185,0,165,152,"Clear");
    if(n==="dw_30"||n==="dw_mid")return target(322,104,90,249,77,"Downwind");
    if(n==="crosswind"||n==="cross_30")return target(49,176,0,94,120,"Crosswind");
    if(n==="base_30")return target(470,155,180,421,101,"Base");
    if(n==="rwy_30_lu"||n==="rwy_28r_lu")return target(296,239,270,254,149,"On runway");
    if(n==="upwind_28r"||n==="upwind_30")return target(51,239,270,125,155,"Climbing");
    if(n==="rwy_30_mid"||n==="rwy_28r_md")return target(223,239,270,204,149,"Rolling");
    if(n==="short_fin"||n?.startsWith("final"))return target(n==="short_fin"?400:460,239,270,431,178,"Arrival");
    return "";
  }).join("");
  const margin=exit?131:92,strip=exit?235:274;
  const map=runway(r,239,!left,left?X(margin+strip):margin,strip)+mirror(
    surface("M"+(margin+23)+" 239V197Q"+(margin+23)+" 185 "+(margin+35)+" 185H316Q328 185 328 197V239M180 185V239",9)+
    draw(pattern,"#698399",2.2,"7 8")+draw("M367 239H545","#698399",2,"7 8")+
    track(focus,gold,leave&&/request/i.test(call.example),5)+arrow(...tip,gold)+others+aircraft(...current,entry ? .72 : .8));
  const line=entry?label(328,42,info.focus,blue,20):heading(info.focus)+height(node);
  const stage=entry?label(518,141,ft(node.altFt)+" AGL",gold,16,"end"):"";
  if(leave&&/northeast|southeast/.test(call.example))panel=(/request/i.test(call.example)?"Request":"Depart")+(/northeast/i.test(call.example)?" NE":" SE");
  const footer=tape((left?"":"← ")+"RWY "+r+(left?" →":""),panel);
  return art(info.name,node.area+". "+info.focus+". "+ft(node.altFt)+" AGL.",map+pointers+stage+line+footer);
}

function pavement(scene,call){
  const {nodeId:id,node,step,traffic}=call,r=scene.airport.activeRunway;
  const tower=scene.airport.type==="towered"||scene.airport.towerClosed,via=tower?"F":"A2",end=tower?"M":"A4";
  const left=scene.airport.id==="KSQA", X=x=>left?540-x:x;
  const mirror=body=>left?group("translate(540 0) scale(-1 1)",body):body;
  const lineUp=/^rwy_.*_lu$/.test(id);
  const waiting=id.startsWith("hs_"),clear=id.startsWith("clear_");
  const initial=waiting||lineUp;
  const entry=step.replyPath?.[0]==="rwy_30_lu"||step.replyPath?.[0]==="rwy_28r_lu";
  const on=!!node.onRunway||lineUp;
  const roll=/cleared for takeoff|(?:departing|taking) Runway/i.test(call.example);
  const earlier=id==="rwy_30_a3",x=waiting?404:clear?(id==="clear_a3"?290:184):lineUp?328:earlier?290:id==="stop_30"?268:244;
  const airplane=[x,waiting?141:clear?117:239,waiting?180:clear?0:270];
  const focus=step.study.focus;
  const others=(traffic||[]).map(({nodeId:n})=>{
    if(n?.startsWith("final")||n==="short_fin")return at(485,239,270);
    if(n==="hs_30")return at(404,141,180);
    if(n==="back_30")return at(110,239,90);
    if(n==="upwind_30")return at(36,195,270);
    if(n==="rwy_30_mid")return at(245,239,270);
    if(n==="dw_30"||n==="dw_mid")return target(322,104,90,249,77,"Downwind");
    if(n==="crosswind")return target(49,176,0,94,120,"Crosswind");
    if(n==="base_30")return target(470,155,180,421,101,"Base");
    if(n==="rwy_30_lu"||n==="rwy_28r_lu")return at(328,239,270);
    if(n==="clear_mid"||n==="clear_f")return at(184,117,0);
    return "";
  }).join("");
  const exiting=on&&!lineUp;
  const course=entry?"M404 141V208Q404 239 368 239H"+(roll?"113":"323"):
    lineUp&&roll?"M328 239H113":exiting?"M"+x+" 239H205Q184 239 184 218V123":"";
  const hold=waiting&&!entry;
  const trafficCue=others&&waiting&&!entry;
  // Two identical exits can require different actions on the next frequency.
  const handoff=exiting&&call.incoming.find(m=>/\b(?:monitor|contact) ground\b/i.test(m.text));
  const after=handoff?(/monitor ground/i.test(handoff.text)?"Listen on Ground":"Call Ground"):"";
  const top=heading(focus,hold||exiting?warn:gold)+label(518,40,"RWY "+r,paper,18,"end");
  const t=runway(r,239,!left,left?X(437):36,401)+mirror(
    surface("M73 220V103Q73 86 90 86H387Q404 86 404 103V220M184 86V220M290 86V220",18)+
    bars(184,161)+bars(290,161)+bars(404,185)+
    (course?track(course,gold,false,5)+(roll?arrow(118,239,270,gold):exiting?arrow(184,126,0,gold):arrow(329,239,270,gold)):"")+
    (hold?draw("M377 181H431",warn,5):"")+
    others+aircraft(...airplane,.77))+
    box(X(115),129,via,blue,16)+box(X(349),127,end,blue,16)+box(X(73),86,tower?"B":"A",quiet,16)+
    (!tower?box(X(244),127,"A3",quiet,16):"")+
    (trafficCue?label(X(477),187,/^(?:final|short_fin)/.test(traffic[0].nodeId)?"Arrival":"Traffic",blue,16):"");
  const state=hold?"Hold short":clear?"Past the line":lineUp&&!roll?"Hold in position":roll?"Takeoff roll":initial?"Line up only":"Still on runway";
  const status=after?"Once clear":(left?"":"← ")+"RWY "+r+(left?" →":"");
  return art(step.study.name,node.area+". "+state+". "+focus+". "+after,top+t+tape(status,after||state,after?blue:hold||exiting?warn:clear?mint:gold));
}

function available(scene,call,i){
  const r=scene.airport.activeRunway;
  return art("Intersection departure","Runway "+r+". Compare the intersection with full length from Mike. Stopped on Bravo.",
    heading(i?"From Bravo 16":"How much runway?")+label(517,40,"RWY "+r,paper,18,"end")+
    surface("M50 85H467V203M351 85V203M220 85V203",16)+
    bars(351,150)+bars(467,150)+runway(r,205,true,45,439)+
    aircraft(220,85,90,.71)+box(354,117,"B16",blue,16)+box(466,117,"M",quiet,16)+
    draw("M46 247V268M46 258H351M351 247V268",gold,2.5)+arrow(57,258,270,gold,.75)+arrow(341,258,90,gold,.75)+
    label(198,286,i?"3,600 ft":"Distance?",gold,18)+
    tape("On Bravo",i?"Request full length":"Ask Ground",i?warn:blue));
}

function area(scene,call){
  const {node,step}=call,r=scene.airport.activeRunway;
  const name=scene.airport.shortName||scene.airport.name;
  const {x,z}=node,d=Math.hypot(x,z),a=d>1?x/d:.5,b=d>1?z/d:-.86;
  const center=d<=1||call.nodeId==="delta_over";
  const cx=270-(center?0:a*99),cy=164-(center?0:b*91);
  const px=270+(center?0:a*99),py=164+(center?0:b*91);
  const bearing=(Math.atan2(a,-b)*180/Math.PI+360)%360;
  const towards=["inbound_ne","inbound_sw","inbound_10mi","inbound_5mi","straight_5mi","practice_back","outside"].includes(call.nodeId);
  const dir=center?node.hdg:towards?bearing+180:node.hdg;
  const sky=ring(cx,cy,82,"#315069",1.7,"#10233344","7 6")+ring(cx,cy,134,"#2b485c",1.2,"none","7 9")+
    group(pos(cx,cy,parseInt(r)*10-90),draw("M-41 0H41","#0a1421",24)+draw("M-41 0H41","#5b748d",16)+
      draw("M-38 0H38",paper,1.6,"7 6"))+
    (center?group(pos(270,164,dir),track("M0 121V-121",gold)+arrow(0,-110,0,gold)):track("M"+cx+" "+cy+"L"+px+" "+py,blue,true,3))+
    aircraft(px,py,dir,.81)+
    label(509,78,"N",quiet,16)+arrow(509,54,0,paper,.83);
  const local=label(cx,cy+(b<0?-51:55),name,blue,18);
  let detail=call.nodeId==="practice_area"&&call.traffic?.length?at(px+64,py+21,110)+label(415,157,"3,500 ft",blue,16):"";
  // The airport and traffic share a single frame, with north up. The
  // entry and downwind markers move as the reporting pilot progresses.
  const leg=call.traffic?.[0]?.nodeId;
  if(["entry_45","dw_30","upwind_30"].includes(leg)){
    const up=leg==="upwind_30",entry=leg==="entry_45";
    const target=scene.airport.nodes[leg];
    const scale=(up?76:entry?111:86)/Math.hypot(target.x,target.z);
    const tx=cx+scale*target.x,ty=Math.max(57,cy+scale*target.z);
    const side=tx>290||tx<149?1:-1;
    detail+=at(tx,ty,target.hdg)+draw("M"+(tx+side*19)+" "+ty+"h"+side*19,blue,1.6)+
      label(tx+side*44,ty+6,up?"Climb out":entry?"On 45°":"Downwind",blue,16,side>0?"start":"end");
  }
  return art(step.study.name,node.area+". "+ft(node.altFt)+" MSL. "+step.study.focus+". North up.",
    sky+(!center?local:"")+detail+heading(step.study.focus)+
    tape(center?"Over "+name:Math.round(node.distNm||0)+" NM · "+name,ft(node.altFt)+" MSL",gold));
}

function slowCode(){
  const wave=many(38,i=>{
    const x=61+i*11.25,y=(1+Math.sin(.73*i))*14+5+(i%4)*5;
    return draw("M"+x+" "+(154-y)+"v"+y*2,i>23?quiet:gold,5);
  });
  return art("A fast squawk code","Ask Approach to repeat the four digits more slowly.",
    heading("Too fast to copy")+wave+many(4,i=>box(159+i*74,253,"?",gold,30))+
    tape("Squawk code","Ask for slower",blue));
}

export function exchangeGraphic(item,scene,call,i){
  const {step,node,nodeId:id,channel}=call,s=step.evalSpec;
  if(step.progressiveRequest||step.progressiveLeg)return taxiGraphic(item,scene,call,i);
  if(item.captions||item.group>=23||item.id==="resume-altitudes"||item.id==="off-for-atis"){
    const drawing=supplement(item,scene,call,i);
    if(drawing)return drawing;
  }
  if(s.freq==="118.1")return handoff(channel.short==="APP"?"Approach":"Ground",channel.freq,"Tower","118.1");
  if(item.id==="ask-distance"&&i<2)return available(scene,call,i);
  if(item.id==="request-descent")return checkIn(4500,i?3500:2500,true,!i);
  if(item.id==="request-slower")return i?replyCode("4263","Read back the complete code"):slowCode();
  if(item.id==="radar-to-ctaf"&&!i)return replyCode("1200","Next · "+scene.airport.shortName+" CTAF "+scene.airport.freqs.ctaf.freq);
  if(item.id==="ctaf-to-radar"&&i===2)return replyCode("5142","Flight following");
  if(node.ground){
    if((s.taxiways&&step.replyPath?.length&&!node.onRunway)||
       (channel.short==="GND"||id==="runup"||id==="ramp")&&!id.startsWith("hs_"))return taxiGraphic(item,scene,call,i);
    return pavement(scene,call);
  }
  if(channel.short==="APP"||node.distNm>=5.5||id==="transit_over"||id==="inbound_5mi"||id.startsWith("dep_")&&channel.short!=="CTAF")return area(scene,call);
  return circuit(scene,call);
}
