import {gold,blue,warn,paper,quiet,mint,draw,fill,group,pos,flip,many,label,box,ring,arrow,track,dot,aircraft,art,field,runwayTag,birds} from "./call-art.js?v=12b6b359d5";

function clouds(){
  const d="M-56 3Q-55 -13 -40 -13Q-45 -34 -22 -33Q-5 -66 18 -34Q43 -36 44 -13Q60 -13 59 3Z";
  return fill(d,"#30465e",'stroke="#627990" stroke-width="2"')+
    draw("M-40 11H10M-10 20H40","#597287",2.3);
}
export const cloud=(x,y,k=1)=>group(pos(x,y,0,k),clouds());
// Side profiles need a continuous ground reference all the way to the
// threshold. Distant ridges contrast with the nearer tree line and runway.
const hills=
  '<defs><linearGradient id="call-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0b1928"/><stop offset=".6" stop-color="#203e53"/><stop offset="1" stop-color="#395569"/></linearGradient></defs>'+
  '<rect width="540" height="244" fill="url(#call-sky)"/>'+
  many(4,i=>draw(`M0 ${63+i*43}H540`,"#a3d9f014",1,"3 8"))+
  fill("M0 178L48 154 70 161 119 141 174 169 235 147 301 164 333 146 349 151 419 99 453 121 465 117 523 154 540 154V242H0Z","#2c465b")+
  fill("M349 151L419 99L398 124L414 128L387 136L375 151L392 152L350 185L297 166Z","#223a51")+
  fill("M0 195Q47 192 80 176L100 181L130 176L208 192L249 178L285 194L342 174L366 181L433 164L452 176L540 153V242H0Z","#1c3646")+
  fill("M0 214Q80 183 172 218Q216 225 325 206T540 206V246H0Z","#122d39")+
  many(46,i=>group(pos(3+i*12,242,0,.33+((i*7+3)%17)*.026),
    fill("M-11 0L-4 -13L-9 -12L-3 -24L-6 -22L0 -41L7 -21L4 -23L11 -11L5 -13L13 0Z",i%2?"#25464a":"#203e43")))+
  '<rect width="540" height="118" y="242" fill="#102532"/>'+
  draw("M0 280H540M0 349H540","#213b46",2)+
  draw("M0 243H540","#668386",2);
const elevation=(ft)=>Number(ft).toLocaleString("en-US")+" ft";
export function sidePlane(x,y,angle=0,scale=1,own=true){
  const stripe=own?gold:blue;
  const fuselage="M-57 -6L-64 -27L-55 -27L-40 -9L-10 -13L-4 -19L18 -19L30 -8L46 -6Q54 -5 54 5L52 10L40 13H2L-12 7L-55 0Z";
  return group(pos(x,y,angle,scale),
    '<ellipse cx="57" cy="4" rx="3.4" ry="25" fill="#cce8fc" opacity=".33"/>'+
    draw("M57 -18V26","#ddf4ff",1.3)+
    fill(fuselage,"url(#call-wing)",'stroke="#0d202f" stroke-width="1.9"')+
    fill("M-60 -24H-55L-46 -12H-56ZM-53 -6L-8 -3L13 1L50 0V4H12L-10 0L-54 -4Z",stripe)+
    fill("M-11 -5L-4 -15H4V-5ZM7 -15H17L26 -6H7Z","#173750")+
    draw("M-7 -6L-2 -13H2M10 -13H16L21 -8","#79a5bd",1.2)+
    fill("M-68 -6L-41 -6L-47 -2H-69ZM-13 -20L32 -20L22 -15H-16Z","#a5bdd2",'stroke="#395267" stroke-width="1.2"')+
    draw("M-12 -20H32M-7 -15L13 10M14 11L7 23M42 11L43 23","#dfedfa",2.6)+
    draw("M39 -3H49M45 8H51","#173750",1.6)+
    ring(7,23,4.3,"#091622",3,"#8da8bf")+ring(43,23,3.6,"#091622",2.8,"#8da8bf")+
    ring(56,4,3.3,"#112233",1.2,stripe)+
    (own?draw("M-73 -20Q-82 -6 -77 6M-84 -26Q-95 -9 -88 10",gold,2.6):""));
}
function strip(rwy){
  return fill("M322 241H540V270H298Z","#465c70",'stroke="#9aaebe" stroke-width="1.2"')+
    draw("M324 244H540M304 267H540","#c9d9e8",1.3)+
    many(6,i=>draw("M"+(326+i*4)+" 248l-11 15",paper,1.8))+
    draw("M407 255H535","#e6f0f6",2.3,"17 11")+
    label(371,262,rwy,paper,18,"middle",0);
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
  const ahead=cont?"M"+x+" "+y+"L288 198":low?"M"+x+" "+y+"Q368 273 513 133":"M"+x+" "+y+"L402 240H490";
  const goal=[402,240];
  return art(name,"On final for Runway "+rwy+" at "+height+" AGL. "+intent+".",
    strip(rwy)+
    draw("M"+x+" "+(y+31)+"V243",gold,2,"3 6")+
    draw("M"+(x-7)+" 244h14",gold,3)+
    track(ahead,blue,true,4)+
    (low?arrow(504,141,48):!cont?dot(...goal,blue):dot(288,198,blue))+
    label(x,y-43,name,gold,21)+
    sidePlane(x,y,5,.93)+
    label(x,y+57,height+" AGL",gold,18)+
    box(398,52,intent,blue,18)+
    (cont?draw("M398 71V134L299 192",blue,1.8):
      low?draw("M398 71V167",blue,1.8):draw("M398 71V226",blue,1.8))+
    draw("M"+x+" 276V308M322 280V308M"+x+" 293H322",quiet,2)+
    label((x+322)/2,329,mile+" NM",paper,19)+label(428,314,"RWY "+rwy,paper,20),hills);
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
    draw("M"+(x-7)+" 244h14",gold,3)+sidePlane(x,y,-12,1.03)+
    label(straight?121:154,55,name,gold,22)+label(straight?121:154,85,ht+" AGL",gold,18)+
    (reason==="Runway occupied"?sidePlane(452,237,0,.51,false):"")+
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
    track("M42 92H432Q496 92 496 165V206Q496 265 454 265H453",i?blue:quiet,true,3.2)+
    aircraft(235,92,90,.92)+
    label(235,33,i?"3 · You":"You",gold,20)+
    aircraft(i?482:496,i?253:167,i?237:180,.66,blue,false)+
    label(i?424:362,i?203:159,i?"2 · Follow":"Traffic",blue,18)+
    (i?draw("M454 211L474 227",blue):draw("M419 153L461 167",blue))+
    aircraft(i?139:482,i?225:265,i?0:270,.55,paper,false)+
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
      aircraft(cross?49:54,cross?155:246,cross?0:270,.83)+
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
