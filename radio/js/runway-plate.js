// Detail plates show the *result* of a readback. Holding behind the
// marking, stopped on the runway, and rolling are different pictures.
// See AIM 2-3-5 and 4-3. Runway aligned for readability, not north up.
import {art,draw,fill,group,pos,ring,aircraft,track,arrow,label,many,reciprocal,
  gold,paper,blue,warn,mint,birds} from "./call-art.js?v=352907c997";

import {pathReplay} from "./call-motion.js?v=352907c997";

const asphalt="#364b5e",paint="#ffda62",ivory="#ebf1f7",night="#0b1622";
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const lamp=(x,y,color,r=1.6)=>ring(x,y,r*2.6,"none",0,color+"15")+ring(x,y,r,"none",0,color);
const tag=(x,y,s,c=paper,z=18,anchor="start")=>label(x,y,s,c,z,anchor,0);

// Geometry is oriented for traffic approaching from above. Rotate the
// whole group when approaching from another direction. Paint consists of
// two solid bars, then two rows of *aligned* dashes. No centerline or
// course stroke can bleed through the gaps on a detailed plate.
export function holdingMark(x,y,width=60,angle=0){
  const w=width/2,ds=Math.min(6,Math.max(3,width*.102)),h=ds*.54;
  const n=width>48?5:4,unit=width/(n-.37),gap=unit*.37;
  return group(pos(x,y,angle),rect(-w-1,-ds*2.16,width+2,ds*4.32,"#1a2934")+
    rect(-w,-1.5*ds-h/2,width,h,paint)+rect(-w,-.5*ds-h/2,width,h,paint)+
    many(2,row=>many(n,i=>rect(-w+i*unit,(row+.5)*ds-h/2,unit-gap,h,paint))),
    'data-hold-mark=""');
}
function sign(x,y,code,rwy){
  const loc=code.length*11+14,mandatory=rwy.length*11+14;
  return group(pos(x,y),
    rect(-2,-2,loc+mandatory+6,29,"#06101a",3)+
    rect(0,0,loc,25,paint,1.5)+rect(1.5,1.5,loc-3,22,"#141c22")+
    rect(loc+1,0,mandatory,25,"#b5323e",1)+
    tag(loc*.5,18,code,paint,16,"middle")+tag(loc+1+mandatory*.5,18,rwy,"#fff",16,"middle"));
}
function endPaint(number,end=540){
  const side=number.slice(2);
  return group(pos(end-75,214,-90),
    tag(0,side?18:10,number.slice(0,2),ivory,29,"middle")+
    (side?tag(0,-22,side,ivory,18,"middle"):""))+
    many(6,i=>rect(end-46,183+i*11.65,30,4.9,ivory));
}
function field(number,{intersection=false,code="M",opposite=false,approach=false}={}){
  const center=intersection?342:approach?284:388;
  const lo=center-32,hi=center+32;
  // Fillets, a lead-on line and interrupted runway edge stripe make the
  // turn legible. The threshold and its number sit beyond the intersection.
  const lead=`M${center} -6V170Q${center} 214 ${center-44} 214H${center-63}`;
  const board=intersection?number+"–"+reciprocal(number):number;
  const from=opposite?115:-5,end=approach?409:540;
  return rect(0,0,540,300,"#132830")+
    many(10,j=>draw("M0 "+(12+j*16)+"l294 -44","#19313a",1.15))+
    many(6,j=>draw("M444 "+(9+j*23)+"l119 -20","#1e3540",1))+
    rect(from,162,end-from,104,"#142432")+
    fill(`M${lo} -5V133Q${lo} 171 ${lo-43} 171H${hi+43}Q${hi} 171 ${hi} 133V-5Z`,asphalt)+
    rect(from,171,end-from,86,"#455971")+
    many(Math.ceil((end-from)/56),i=>draw("M"+(from+i*56)+" 172v84","#3a4d60",.9))+
    draw(`M${from} 175H${lo-28}M${hi+26} 175H${end}M${from} 253H${end}`,"#d6e4ed",2.5)+
    many(14,j=>j*39+13<from||j*39+13>end?"":lamp(j*39+13,261,"#cfedff",1.5)+
      (Math.abs(j*39+13-center)>61?lamp(j*39+13,167,"#cfedff",1.5):""))+
    (intersection?draw("M-8 214H543",ivory,3.8,"30 23"):endPaint(number,end)+draw("M"+from+" 214H"+(end-116),ivory,3.8,"30 23"))+
    draw(lead,"#1e2c36",5)+draw(lead,paint,2.4)+
    draw(`M${center-5} -2V94M${center+5} -2V94`,paint,1.5,"11 7")+
    many(4,i=>lamp(lo-3,i*38+19,"#82c5ff")+lamp(hi+3,i*38+19,"#82c5ff"))+
    holdingMark(center,114,64)+sign(hi+10,101,code,board);
}

function vehicle(x,y){
  return group(pos(x,y),
    rect(-24,-14,48,28,"#0e1923",5)+rect(-22,-12,44,24,"#ed993d",4)+
    rect(-18,-10,18,20,"#263d52",2)+rect(-11,-9,9,18,"#5785a4",2)+
    rect(4,-10,14,20,"#ffd384",2)+
    many(3,j=>draw("M"+(6+j*4)+" -8v16","#705643",1.3))+
    draw("M-1 -11V11","#ffefab",3)+lamp(-1,-7,"#ffbc46",3)+lamp(-1,7,"#ffbc46",3));
}

export function ribbon(state,left,right,tone){
  const paused=state==="lined"||state==="verify"||state==="stopped"||state==="hold";
  const symbol=paused?rect(26,309,5,18,tone,1)+rect(36,309,5,18,tone,1):
    draw("M24 318h20m-8-8 8 8-8 8",tone,2.6);
  return rect(0,280,540,80,night)+draw("M0 280H540","#314a60",1.35)+
    symbol+tag(57,325,left,tone,19)+tag(519,325,right,"#b4c8db",17,"end");
}

export function runwayPlate({rw,state,code="M",title,detail,bottom,other,hazard,intersection=false}){
  const lined=["lined","verify","stopped"].includes(state);
  const roll=state==="rolling";
  const hold=!lined&&!roll;
  const approach=other==="final"||other==="both";
  const center=intersection?342:approach?284:388;
  const x=hold?center:roll?185:285,y=hold?52:214;
  const words=state==="lined"?["Line up and wait","Stopped on centerline","Wait for takeoff clearance"]:
    state==="verify"?["Check with Tower","Still on the centerline","Verify takeoff clearance"]:
    state==="stopped"?["Hold position","Stopped on centerline","Wait for instructions"]:
    roll?["Cleared for takeoff","Rolling on the runway","Takeoff roll"]:
    ["Hold short","Behind the solid lines","Wait for clearance"];
  const cue=title||words[0],situation=detail||words[1],status=bottom||words[2];
  const paint=roll?mint:hold?warn:gold;
  const entering=state==="lined";
  const history=entering?draw("M388 6V94M388 135V170Q388 214 344 214H318",gold,4,"5 8"):"";
  let extra="";
  if(approach)extra=aircraft(482,214,270,.93,blue,false)+arrow(433,214,270,blue)+
    tag(477,169,"Final",blue,16,"middle");
  if(other==="lined"||other==="both")extra+=aircraft(167,214,270,.9,blue,false);
  if(other==="back")extra=aircraft(138,214,90,.83,blue,false)+arrow(185,214,90,blue);
  if(other==="depart")extra=aircraft(80,214,270,.84,blue,false)+draw("M119 214h41",blue,2.5,"4 7");
  if(hazard==="truck")extra=vehicle(137,214);
  if(hazard==="birds")extra=birds(146,218);
  if(hazard==="opposite")extra=aircraft(47,214,90,.8,blue,false)+arrow(91,214,90,blue);
  if(hold&&!extra)extra=draw(`M${center-45} 114H${center-94}`,"#dfc16f",1.5)+
    tag(center-104,119,"Hold line",gold,15,"end");
  const visual=field(rw,{intersection,code,approach,opposite:hazard==="opposite"})+
    history+extra+
    (roll?track("M154 214H28",mint,false,4.5)+arrow(30,214,270,mint,1.15):"")+
    group(pos(x,y,hold?180:270,hold?1.01:.92),aircraft(0,0,0,1,gold,true),'data-position="'+state+'"')+
    tag(22,43,cue,paint,Math.min(24,Math.floor((center-78)/(cue.length*.61))))+
    tag(22,75,situation,"#d8e5ed",Math.min(18,Math.floor((center-72)/(situation.length*.61)))).replace("<text ",'<text data-motion-label="" ')+
    (entering?pathReplay("M388 52V170Q388 214 344 214H285",{kind:"lineup",time:4400,scale:.92}):"")+
    ribbon(state,status,"RWY "+rw,paint);
  return art(cue,"Runway "+rw+". "+situation+". "+status+". "+(hold?"The aircraft is entirely behind the two solid yellow lines.":lined?"Stationary on the runway, aligned with the centerline.":"Moving along the runway."),visual,"");
}

// Use the same decision and image in the guide, the replay and the
// exchange library. An instruction to line up is not a takeoff clearance.
export function lineupGraphic(item,scene,call,i){
  const rw=scene.airport.activeRunway;
  if(/\bline up and wait\b/i.test(call.example))return runwayPlate({rw,state:"lined"});
  if(call.nodeId!=="rwy_28r_lu")return null;
  if(/cleared for takeoff/i.test(call.example))return runwayPlate({rw,state:"rolling",
    bottom:/runway heading/i.test(call.example)?"Fly runway heading":undefined});
  if(item.id==="lineup-check")return runwayPlate({rw,state:"verify"});
  return runwayPlate({rw,state:"stopped",bottom:item.id==="takeoff-cancelled"?"Takeoff cancelled":undefined});
}

export function thresholdPicture(scene,call){
  const rw=scene.airport.activeRunway;
  const tower=scene.airport.type==="towered"&&!scene.airport.towerClosed;
  const code=call.nodeId==="hs_30"?"A4":"M";
  const roll=/cleared for takeoff|(?:departing|taking) (?:the )?Runway/i.test(call.example)
    && /^rwy_.*_lu$/.test(call.step.replyPath?.[0]||"");
  const paths=call.traffic.map(t=>t.nodeId);
  const final=paths.some(p=>/^final|^short_fin/.test(p));
  const other=final?paths.includes("rwy_30_mid")?"both":"final":
    paths.some(p=>/^rwy_.*_lu$/.test(p))?"lined":paths.includes("back_30")?"back":null;
  const focus=call.step.study.focus;
  const held=code==="A4"?"At Alpha 4":"At Mike";
  const situation=other==="both"?"Runway occupied":other==="final"?"Traffic on final":
    other==="lined"?"Departure ahead":other==="back"?"Back-taxi ahead":held;
  return runwayPlate({rw,code,state:roll?"rolling":"hold",other,
    title:roll?tower?"Cleared for takeoff":"Departing":focus,
    detail:roll?focus==="Takeoff"?"Rolling on centerline":focus:situation===focus?"Behind the solid lines":situation,
    bottom:roll?"Takeoff roll":focus==="Hold short"?"Remain behind the line":"Hold short"});
}

// The same exit shown before and after crossing. In the "clear" picture,
// the *tail* is beyond both solid lines. Never mark an airplane clear just
// because its nose is no longer over the runway.
export function exitPicture(scene,call,opts={}){
  const rw=scene.airport.activeRunway;
  const tower=scene.airport.type==="towered"||scene.airport.towerClosed;
  const clear=call.nodeId.startsWith("clear_");
  const loc=tower?"F":call.nodeId==="clear_a3"?"A3":"A2";
  const entry=loc==="F"?"Foxtrot":loc==="A3"?"Alpha 3":"Alpha 2";
  const next=call.incoming.find(m=>/\b(?:monitor|contact) ground\b/i.test(m.text));
  const monitor=next&&/monitor ground/i.test(next.text);
  const where=clear?"Clear of runway":call.nodeId==="stop_30"?"Takeoff stopped":"Still on runway";
  const heading=opts.title||where;
  const action=clear?"Tail past the line":tower?"Exit right at "+entry:"Exit at "+entry;
  const focus=opts.status|| (next?monitor?"Listen on Ground":"Call Ground when clear":
    clear?"Clear on "+entry:call.step.study?.focus||"Runway occupied");
  const tone=clear?mint:warn;
  const stopbar=holdingMark(129,122,62);
  const on=clear?aircraft(129,54,0,1.04):aircraft(410,213,270,1.05);
  const route="M412 213H178Q129 213 129 164V54";
  const pavement=rect(0,0,540,280,"#132933")+
    many(10,j=>draw("M236 "+(12+j*16)+"l341 -44","#1a3440",1.1))+
    fill("M98 0V138Q98 171 62 171H196Q160 171 160 138V0Z",asphalt)+
    rect(0,171,540,84,"#455971")+
    draw("M0 175H71M190 175H540M0 251H540","#d6e4ed",2.5)+
    draw("M-22 213H540",ivory,3.5,"29 26")+
    draw("M129 -6V164Q129 213 178 213H204",paint,2.5)+
    many(14,j=>lamp(13+j*39,260,"#d4ecff")+(j!==2&&j!==3&&j!==4?lamp(13+j*39,166,"#d4ecff"):""))+
    many(3,j=>lamp(94,18+42*j,"#8acaef")+lamp(164,18+42*j,"#8acaef"))+
    rect(23,62,48,30,paint,2)+rect(25,64,44,26,night)+tag(47,83,loc,paint,17,"middle")+
    tag(211,45,heading,tone,23).replace("<text ",'<text data-motion-label="" ')+
    tag(211,78,action,paper,18).replace("<text ",'<text data-motion-detail="" ')+
    draw("M173 122H200","#e9c660",1.6)+tag(211,127,"Hold line",gold,16);
  const tail=clear?draw("M129 107V94",mint,2.5):track(route,blue,true,3.2)+arrow(129,52,0,blue);
  return art(heading,"Runway "+rw+". "+action+". "+focus+".",
    pavement+tail+stopbar+on+(clear?pathReplay(route,{kind:"exit",time:5500,scale:1.04}):"")+
    '<g data-exit-status="">'+ribbon(call.nodeId==="stop_30"?"stopped":"released",focus,"RWY "+rw,tone)+'</g>',"");
}
