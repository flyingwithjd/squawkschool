import {gold,blue,warn,paper,quiet,mint,draw,fill,group,pos,flip,many,label,box,ring,arrow,track,dot,aircraft,art,field,runwayTag,birds} from "./call-art.js?v=15ac8eca3c";

function clouds(){
  const d="M-56 3Q-55 -13 -40 -13Q-45 -34 -22 -33Q-5 -66 18 -34Q43 -36 44 -13Q60 -13 59 3Z";
  return fill(d,"#30465e",'stroke="#627990" stroke-width="2"')+
    draw("M-40 11H10M-10 20H40","#597287",2.3);
}
export const cloud=(x,y,k=1)=>group(pos(x,y,0,k),clouds());
const hills=
  '<rect width="540" height="360" fill="#0d1c2c"/>'+
  fill("M0 158L45 141L86 173L151 128L209 157L273 139L312 169L338 157L404 108L460 146L505 104L540 137V300H0Z","#1d3448")+
  fill("M0 184L81 153L157 210L231 151L289 192L382 166L446 202L502 153L540 183V300H0Z","#243e50")+
  fill("M0 208L99 188L168 228L315 180L399 218L540 190V360H0Z","#152e38")+
  '<rect width="540" height="118" y="242" fill="#0e222d"/>'+
  draw("M0 266h168l30 24h65l81 53h190M50 360l198 -105h46","#324653",6)+
  many(14,i=>group(pos(i*40,240,0,.4+(i*3%7)/10),fill("M-9 0L-2 -25L-5 -23L0 -47L6 -22L3 -24L10 0Z","#244e50")))+
  draw("M0 244H540","#526c71",2);
const elevation=(ft)=>Number(ft).toLocaleString("en-US")+" ft";
export function sidePlane(x,y,angle=0,scale=1){
  return group(pos(x,y,angle,scale),
    '<ellipse cx="56" cy="6" rx="3.8" ry="25" fill="#cfe1ed" opacity=".27"/>'+
    draw("M56 -16V26","#c1dfed",1.3)+
    fill("M-55 -5L-63 -28L-56 -28L-40 -8L-8 -12L-2 -19L20 -18L30 -7L49 -4Q54 -3 53 9L42 13L3 13L-9 7L-56 1Z","#edf2f6",'stroke="#172739" stroke-width="1.2"')+
    fill("M-56 -22L-51 -15L-58 -16L-60 -22ZM-53 -5L-13 0L38 3L45 7L-4 5L-53 -2Z",gold)+
    fill("M-9 -4L-3 -14L5 -14V-5ZM8 -14H18L27 -5H8Z","#284764")+
    fill("M-66 -6L-41 -6L-47 -2H-67ZM-12 -20L32 -20L20 -15H-17Z","#b1c8db")+
    draw("M-12 -19H32M-7 -15L14 9M14 13L8 23M42 12L43 23","#e7f1ff",2.4)+
    ring(8,23,5,"#101e29",3,"#91abba")+ring(43,23,4,"#101e29",2.6,"#91abba")+
    draw("M-69 -21Q-79 -10 -75 4M-80 -27Q-91 -13 -86 7",gold,2.8)+dot(54,6,gold));
}
function strip(rwy){
  return fill("M321 240H522L546 269H294Z","#495c72",'stroke="#899eb5"')+
    many(6,i=>draw("M"+(323+i*4)+" 245l-11 18",paper,1.8))+
    draw("M395 253H520","#cfdeea",2,"13 9")+
    label(368,259,rwy,paper,18,"middle",0);
}
function approach(item,call,i,rwy){
  const mile=({final_6mi:6,final_4mi:4,final_30_2mi:2,final_2mi:2})[call.nodeId]||1;
  const name=mile+" NM final";
  const low=item.id==="practice-approach",cont=item.id==="continue-one"&&i<2;
  const stop=item.id==="stop-go-ctaf",clear=item.id==="continue-one"&&i===2;
  const intent=low?"Low approach":cont?(i?"Await clearance":"Report at 1 NM"):
    stop?"Stop and go":clear?"Cleared to land":"Full stop";
  const height=elevation(call.node.altFt);
  const x=mile>2?104:mile===2?121:152,y=mile>2?81:mile===2?111:148;
  const ahead=cont?"M"+x+" "+y+"L288 198":low?"M"+x+" "+y+"Q368 273 513 133":"M"+x+" "+y+"L360 240H490";
  const goal=cont||low?[286,186]:[360,240];
  return art(name,"On final for Runway "+rwy+" at "+height+" AGL. "+intent+".",
    strip(rwy)+
    draw("M"+x+" "+(y+33)+"V243",gold,1.9,"4 6")+
    draw("M"+(x-7)+" 244h14",gold,3)+
    track(ahead,blue,true,4)+
    (low?arrow(504,141,48):!cont?dot(...goal,blue):dot(288,198,blue))+
    label(x,y-43,name,gold,21)+
    sidePlane(x,y,5,.93)+
    label(x,y+56,height+" AGL",gold,18)+
    box(398,52,intent,blue,18)+
    (cont?draw("M398 71V134L299 192",blue,1.8):
      low?draw("M398 71V167",blue,1.8):draw("M398 71V186L361 229",blue,1.8))+
    draw("M"+x+" 276V308M322 280V308M"+x+" 293H322",quiet,2)+
    label((x+322)/2,329,mile+" NM",paper,19)+label(428,312,"RWY "+rwy,paper,20),hills);
}
export function climb(call,rwy,reason,straight){
  const b=reason==="Birds";
  const name=straight?(reason?"Climbing":"Straight out"):"Going around";
  const ht=elevation(call.node.altFt);
  const d=straight?"M-8 221Q131 222 239 144L470 53":"M-4 174L94 197Q177 215 245 165L476 51";
  const x=straight?271:146,y=straight?128:198;
  return art(name,"Climbing away from Runway "+rwy+". "+reason,
    (straight?group("translate(-278 0)",strip(rwy)):strip(rwy))+
    track(d,straight?gold:blue,true)+arrow(473,54,63,straight?gold:blue)+
    draw("M"+x+" "+(y+13)+"V242",gold,1.8,"3 6")+
    sidePlane(x,y,-12,1.03)+
    label(straight?121:154,55,name,gold,22)+label(straight?121:154,85,ht+" AGL",gold,18)+
    (reason==="Runway occupied"?sidePlane(450,233,0,.51):"")+
    (b?birds(411,220)+label(418,183,"Birds",warn,20):"")+
    (reason&&reason!=="Birds"?box(381,168,reason,blue,17):"")+
    label(straight?149:413,309,"RWY "+rwy,paper,21),hills);
}
function base(call,item,index,rwy){
  const entry=item.id==="base-entry",extended=item.id==="base-extended";
  const outside=entry&&!index;
  const assigned=(entry||item.id==="unable-short")&&index===2;
  const start=outside?54:extended||item.id==="unable-short"?90:151;
  return art(outside?"Join on right base":"Right base","Runway "+rwy+". "+(assigned?"Cleared to land.":outside?"Report when established on base.":"Turning toward final."),
    field(rwy,263,true)+runwayTag(rwy,true,319)+
    draw("M49 91H408Q487 91 487 159V216Q487 263 444 263H363",quiet,2.3,"7 9")+
    (outside?
      track("M487 53V173",gold)+dot(487,173,blue)+label(338,167,"Report here",blue,18)+draw("M413 162L475 173",blue):
      track("M"+(start===90?"367 91H422Q487 91 487 156":"487 120")+"V214"+(entry&&!assigned?"":"Q487 263 440 263H353"),assigned?blue:gold)+arrow(487,212,180,assigned?blue:gold))+
    aircraft(outside?487:start===90?439:487,start===90?94:start,outside?180:start===90?110:180,.87)+
    label(187,55,outside?"Enter right base":start===90?"Turning right base":"Right base",gold,21)+
    box(172,144,assigned?"Cleared to land":entry?(outside?"Entry assigned":"Await clearance"):item.id==="stop-go-ctaf"?"Stop and go":"Full stop",blue,18)+
    (extended?aircraft(468,263,270,.45,quiet,false):""));
}
function numbered(rwy,i){
  return art("Number three","Follow aircraft two. "+(i?"It has turned final and number one is clear.":"Aircraft two is on right base, with number one ahead on final."),
    field(rwy,265,true)+runwayTag(rwy,true,329)+
    track("M42 92H427Q490 92 490 167V204Q490 265 430 265H364",i?blue:quiet,true,3.2)+
    aircraft(235,92,90,.92)+
    label(235,33,i?"3 · You":"You",gold,20)+
    aircraft(i?458:490,i?259:167,i?251:180,.66,blue,false)+
    label(i?438:362,i?209:159,i?"2 · Follow":"Traffic",blue,18)+
    (i?draw("M457 217V232",blue):draw("M419 153L461 167",blue))+
    aircraft(i?139:465,i?225:265,i?0:270,.55,paper,false)+
    label(i?121:287,i?172:327,i?"1 · Clear":"On final",quiet,18)+
    (i?draw("M134 179V206",quiet):draw("M340 310L460 286",quiet)));
}
function circuit(call,item,i,rwy){
  const traffic=item.id==="pilot-around"||item.id==="intersection-ctaf";
  if(traffic){
    const cross=item.id==="intersection-ctaf";
    return art(cross?"Right crosswind":"Right closed traffic","After takeoff or go-around, turn right to remain in the pattern for Runway "+rwy+".",
      field(rwy,246,true)+runwayTag(rwy,true,301)+
      track("M207 246H96Q49 246 49 196V121Q49 78 97 78H486",blue)+
      arrow(201,78,90)+arrow(469,78,90)+
      aircraft(cross?49:83,cross?155:246,cross?0:270,.9)+
      label(258,41,"Right closed traffic",blue,20)+
      label(cross?184:215,cross?152:311,cross?"Crosswind":"Climbing out",gold,19));
  }
  const option=item.id==="option-delay",last=i===2;
  const phase=option?["Cleared for the option","Extra time needed","Full stop"][i]:i?"Extend downwind":"Unable short approach";
  return art("Right downwind",phase+". Runway "+rwy+".",
    field(rwy,257,true)+runwayTag(rwy,true,316)+
    track("M42 95H471",gold)+
    (last?track("M437 95Q487 95 487 148V208Q487 257 444 257H361",blue,true)+arrow(487,187,180):arrow(471,95,90,gold))+
    (!option&&!i?draw("M269 94Q326 94 326 140V208",warn,3,"8 9")+draw("M308 140l36 32m0 -32l-36 32",warn,4):"")+
    aircraft(option&&i?430:230,95,90,.96)+
    label(236,38,"Right downwind",gold,20)+box(option?204:159,171,phase,!option&&!i?warn:blue,17));
}

export function flightGraphic(item,scene,call,i){
  const id=item.id,rwy=scene.airport.activeRunway,node=call.nodeId;
  if(id==="number-three")return numbered(rwy,i);
  if(id==="pilot-around"&&i<2)return climb(call,rwy,i?"Runway heading":"",i===1);
  if(node==="dep_axis"||id==="birds-final")return climb(call,rwy,i===0?"Birds":"",node==="dep_axis");
  if(/^final_/.test(node))return approach(item,call,i,rwy);
  if(id==="base-entry"||node==="extend_30"||node==="base_30"||node==="extend_28r")return base(call,item,i,rwy);
  return circuit(call,item,i,rwy);
}
