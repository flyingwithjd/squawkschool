import {circuitGraphic} from "./circuit-plate.js?v=90d7710226";
import {thresholdPicture,lineupGraphic,exitPicture,holdingMark} from "./runway-plate.js?v=90d7710226";
// Schematics for the short, linked exchanges. Runway views turn the
// whole airport to suit the traffic pattern. Only the en-route view is
// north up. The current leg, traffic and altitude come from the flight.
import {gold,blue,paper,quiet,warn,mint,draw,ring,box,group,pos,label,arrow,track,aircraft,art,runway,many} from "./call-art.js?v=90d7710226";
import {supplement} from "./foundation-art.js?v=90d7710226";
import {handoff,replyCode,checkIn} from "./radar-illustrations.js?v=90d7710226";
import {taxiGraphic} from "./taxi-illustrations.js?v=90d7710226";

const ft=n=>n.toLocaleString("en-US")+" ft";
const shade="#0a1724";
const tape=(left,right,tone=blue)=>'<rect y="300" width="540" height="60" fill="'+shade+'"/>'+
  draw("M0 300H540","#354860",1.3)+label(21,336,left,paper,18,"start",0)+label(519,336,right,tone,18,"end",0);
const at=(x,y,hdg)=>aircraft(x,y,hdg,.62,blue,false);
const heading=(text,color=gold)=>label(22,40,text,color,21,"start");
const height=n=>label(519,40,ft(n.altFt)+(n.ground?"":" AGL"),paper,18,"end");
const surface=(d,w=16)=>draw(d,"#3b5063",w)+draw(d,"#ddba6f",1.4);
const bars=(x,y)=>holdingMark(x,y+7,22);

function pavement(scene,call){
  if(["hs_28r","hs_30"].includes(call.nodeId))return thresholdPicture(scene,call);
  return exitPicture(scene,call);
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
  const cx=270-(center?0:a*99),cy=168-(center?0:b*80);
  const px=270+(center?0:a*99),py=168+(center?0:b*80);
  const bearing=(Math.atan2(a,-b)*180/Math.PI+360)%360;
  const towards=["inbound_ne","inbound_sw","inbound_10mi","inbound_5mi","straight_5mi","practice_back","outside"].includes(call.nodeId);
  const dir=center?node.hdg:towards?bearing+180:node.hdg;
  const sky=ring(cx,cy,82,"#315069",1.7,"#10233344","7 6")+ring(cx,cy,134,"#2b485c",1.2,"none","7 9")+
    group(pos(cx,cy,parseInt(r)*10-90),draw("M-41 0H41","#0a1421",24)+draw("M-41 0H41","#5b748d",16)+
      draw("M-38 0H38",paper,1.6,"7 6"))+
    (center?group(pos(270,164,dir),track("M0 121V-121",gold)+arrow(0,-110,0,gold)):track("M"+cx+" "+cy+"L"+px+" "+py,blue,true,3))+
    aircraft(px,py,dir,.81)+
    label(509,78,"N",quiet,16)+arrow(509,54,0,paper,.83);
  const local=label(cx-(call.nodeId==="outer_45"?58:0),cy+(call.traffic?.[0]?.nodeId==="upwind_30"?47:b<0?-51:55),name,blue,18);
  let detail=call.nodeId==="practice_area"&&call.traffic?.length?at(px+64,py+21,110)+label(412,175,"3,500 ft",blue,16):"";
  // The airport and traffic share a single frame, with north up. The
  // entry and downwind markers move as the reporting pilot progresses.
  const leg=call.traffic?.[0]?.nodeId;
  if(["entry_45","dw_30","upwind_30"].includes(leg)){
    const up=leg==="upwind_30",entry=leg==="entry_45";
    const target=scene.airport.nodes[leg];
    const scale=(up?76:entry?111:86)/Math.hypot(target.x,target.z);
    const tx=cx+scale*target.x,ty=Math.max(57,cy+scale*target.z);
    const side=up&&tx>150?-1:tx>290||tx<149?1:-1;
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
  const lineup=lineupGraphic(item,scene,call,i);
  if(lineup)return lineup;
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
  return circuitGraphic(scene,call);
}
