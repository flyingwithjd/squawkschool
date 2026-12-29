import {gold,blue,warn,quiet,mint,paper,draw,fill,group,pos,label,box,arrow,ring,track,aircraft,art,field,many} from "./call-art.js?v=15ac8eca3c";
import {sidePlane,cloud} from "./flight-illustrations.js?v=15ac8eca3c";

const dark='<rect width="540" height="360" fill="#0a1521"/><rect width="540" height="360" fill="url(#call-grid)"/>';
const radar=dark+ring(270,180,167,"#284052",1.5)+ring(270,180,112,"#284052",1.5)+ring(270,180,57,"#284052",1.5)+
  draw("M55 180H485M270 29V331","#33465a",1.5,"6 6")+
  many(36,i=>group(pos(270,180,i*10),draw("M0 -167v"+(i%3?6:14),"#475f75",1.8)));
const north=label(498,75,"N",quiet,18)+arrow(498,33,0,paper,.85)+draw("M498 42V51",paper,2);
const panel=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="11" stroke="#435974" stroke-width="1.5" fill="#162638"/>'+
  '<rect x="'+(x+9)+'" y="'+(y+9)+'" width="'+(w-18)+'" height="'+(h-18)+'" rx="5" fill="#07131e"/>';
const freq=(name,number,x,tone)=>panel(x-98,113,196,141)+label(x,161,name,tone,18)+label(x,216,number,paper,38);
export function handoff(station,from,to,number,monitor=false){
  return art("Frequency change",station+" "+from+" to "+to+" "+number+(monitor?". Tune and listen for the next call.":". Read back before switching."),
    label(270,58,monitor?"Monitor "+to:"Frequency change",paper,22)+
    freq(station,from,126,quiet)+freq(to,number,414,gold)+
    draw("M233 183H298",gold,4)+arrow(298,183,90,gold)+
    label(126,302,"Current",quiet,19)+label(414,302,monitor?"Tune and listen":"Next",gold,19),dark);
}
export function replyCode(code,info){
  return art("Squawk "+code,info,
    label(270,59,"Transponder",quiet,22)+panel(64,96,412,161)+
    label(119,188,"ALT",mint,20)+
    many(4,i=>label(195+i*69,200,code[i],gold,57))+
    label(270,306,info,blue,19),dark);
}
export function checkIn(current,target,descend=false,request=false,planned=false){
  const from=current.toLocaleString("en-US")+" ft",to=target.toLocaleString("en-US")+" ft";
  const y=descend?104:237,z=descend?237:104;
  return art(request?"Request lower":descend?"Descending":"Climbing",
    "Current altitude "+from+" MSL. "+(request?"Requested":planned?"Planned":"Assigned")+" altitude "+to+" MSL.",
    (descend?cloud(337,120,.8)+cloud(452,117,.93)+cloud(512,98,.7):
      fill("M0 316L122 301L180 310L254 285L377 298L452 269L540 289V360H0Z","#1e3543"))+
    draw("M21 "+z+"H521",blue,2,"6 7")+draw("M21 "+y+"H120",gold,2)+
    track("M131 "+y+"H182Q219 "+y+" 243 "+(descend?131:210)+"L333 "+(descend?217:124)+"Q359 "+z+" 388 "+z+"H511",blue,request,4)+
    arrow(490,z,90)+sidePlane(151,y,request?0:descend?7:-9,.99)+
    label(121,y-49,from,gold,25)+label(121,y+61,descend||planned?"Current":"Passing",gold,18)+
    label(414,z-37,to,blue,25)+label(414,z+49,request?"Requested":planned?"Planned":descend?"Assigned":"Climbing to",blue,18)+
    label(270,336,"Altitude MSL",quiet,17),dark);
}
export function transition(klass,i,altitude){
  const bravo=klass==="B",color=bravo?"#6bb5fc":"#f2a6e9";
  const cleared=i===(bravo?3:1);
  const x=bravo?169:158,y=bravo?210:178;
  const planeX=bravo?358:402,planeY=bravo?92:180;
  const title=cleared?(bravo?"Cleared through":"Proceed west"):(bravo&&!i?"Request only":"Remain outside");
  const note=altitude|| (bravo?(cleared?"Maintain 4,500 ft":"20 NM NE · 4,500 ft"):(cleared?"At or below 2,500 ft":"2,000 ft"));
  const path=bravo?"M358 92L92 258":"M402 180H47";
  return art("Class "+klass+" · "+title,note+". "+(cleared?"Transition authorized.":"Aircraft remains outside."),
    ring(x,y,111,color,2.4,bravo?"#1a3657":"#3a2844")+ring(x,y,69,color,1.35,"none","5 6")+
    group(pos(x,y,bravo?130:190,.29),group("translate(-270 -192)",field(bravo?"22R":"28R")))+
    (cleared?track(path,blue,true)+arrow(bravo?96:59,bravo?256:180,bravo?238:270,blue):
      draw(bravo?"M447 35L358 92L294 132":"M507 180H314",gold,3.5)+
      (bravo?draw("M282 119L303 146",warn,4):draw("M310 162V198",warn,4)))+
    aircraft(planeX,planeY,bravo?238:270,.92)+
    label(x,bravo?149:132,"Class "+klass,color,22)+
    label(119,43,bravo?"Southwest":"Westbound",quiet,18)+north+
    box(395,bravo?208:261,title,cleared?blue:warn,18)+
    label(355,327,note,cleared?blue:gold,20),dark);
}
function vector(weather,i){
  const resumed=i===2,target=weather?"180°":"360°",dir=weather?"Left":"Right";
  const t=weather?1:-1,leg=weather?180:0,turn="M374 180H305Q246 180 246 "+(180+t*59)+"V"+(180+t*136);
  const title=resumed?"Own navigation":i?dir+" · "+target:weather?"Request left":"Request heading";
  const cue=weather?(resumed?"Clear of clouds":"Clouds to the right"):resumed?"Traffic past":"11 o’clock · 6 NM";
  return art(title,cue+". "+(resumed?"Back on course.":i?"Turn "+dir.toLowerCase()+" heading "+target:weather?"Do not accept the turn toward clouds.":"Traffic has not been sighted."),
    north+
    (resumed?
      track("M403 "+(weather?62:305)+"V180Q403 143 342 143H71",gold)+arrow(74,143,270,gold)+
      aircraft(403,180,leg,.89)+label(184,195,"To Butler County",blue,19)+
      (weather?cloud(143,69,.69):aircraft(482,279,90,.47,quiet,false)):
      draw("M523 180H374",gold,3.4)+
      (weather?cloud(181,81,.8)+cloud(267,86,.68)+draw("M303 169Q273 144 268 96",warn,3,"6 7")+
        draw("M247 78l36 36m0 -36l-36 36",warn,4):
        ring(142,297,22,warn,1.8,"none","4 4")+draw("M130 297H199",warn,3)+arrow(196,297,90,warn,.76)+
        draw("M168 284L322 206",quiet,1.6,"5 7"))+
      (weather||i===1?track(turn,i?blue:quiet,!i,4)+arrow(246,180+t*136,leg,i?blue:quiet):"")+
      aircraft(374,180,270,.98))+
    label(weather?385:130,weather?297:45,title,i?blue:gold,19)+
    label(resumed?285:weather?363:134,weather?41:resumed?328:253,cue,resumed?quiet:warn,18),radar);
}
function service(){
  return art("Flight following","Six miles northeast of Liberty Municipal at 2,000 feet. VFR to Butler County.",
    north+
    group(pos(140,227,230,.54),group("translate(-270 -192)",field("32")))+
    draw("M140 227L342 94",gold,2.4,"6 6")+aircraft(342,94,50,1.02)+
    label(256,201,"6 NM NE",gold,19)+label(358,170,"2,000 ft",gold,18)+
    label(136,332,"Liberty Municipal",paper,18)+box(394,263,"To Butler County",blue,18));
}
function onCourse(){
  return art("On course","Departure released you to fly your planned route.",
    north+track("M478 186L83 117",gold)+arrow(86,117,280,gold)+aircraft(354,165,280,1.1)+
    label(184,71,"On course",gold,23)+label(268,278,"Proceed as planned",blue,19),radar);
}
export function radarGraphic(item,scene,call,i){
  const id=item.id;
  if(id==="tower-departure-vector"||id==="departure-check"){
    if(call.channel.short==="TWR")return handoff("Tower",call.channel.freq,"Departure","125.2");
    if(call.nodeId==="dep_west")return onCourse();
    return checkIn(call.node.altFt,id==="departure-check"?4500:3000);
  }
  if(id==="new-service"){
    if(!i)return handoff("Tower",call.channel.freq,"Approach","124.6");
    if(i===1)return service();
    return replyCode("5142","Flight following");
  }
  if(id==="bravo-transition")return i===1?replyCode("4263","Stay outside Class B"):transition("B",i);
  if(id==="charlie-limit")return transition("C",i);
  if(id==="bravo-lower")return checkIn(4500,3500,true,!i);
  return vector(id==="weather-turn",i);
}

// Leave a slot for exactly what the pilot could not copy. The clear
// repeat fills the same slots without moving the rest of the instruction.
export function repeatGraphic(item,call){
  const blocked=item.id==="blocked",code=item.id==="say-again-code";
  const missing=call.incoming.some(m=>m.breakup);
  const heading=missing?"What came through":"Clear repeat";
  const [field,value,detail,parts,lost]=code
    ? ["Departure","125.2","Squawk",["4","2","6","3"],[1,2]]
    : blocked?["Runway",call.incoming[0].text.match(/Runway (\w+)/i)[1],"Instruction",["Hold short"],[0]]
    : ["Runway","28R","Taxi via",["Bravo","Mike"],[0]];
  const reply=missing?(code?"Say again squawk":blocked?"Say again":"Say again taxi instructions"):
    code?"Stay on Ground":blocked?"Remain short":"Route received";
  const heard=parts.map((part,n)=>missing&&lost.includes(n)?"?":part);
  const width=code?55:blocked?230:119;
  const slots=heard.map((part,i)=>{
    const x=362+(i-(parts.length-1)/2)*(width+9);
    const gap=part==="?";
    const tone=gap?warn:!missing&&lost.includes(i)?mint:gold;
    return '<rect x="'+(x-width/2)+'" y="179" width="'+width+'" height="66" rx="7" fill="'+tone+'" fill-opacity=".08" stroke="'+tone+'" stroke-opacity="'+(gap?.95:.33)+'" stroke-width="1.6"'+(gap?' stroke-dasharray="5 5"':'')+'/>'+
      label(x,part.length>1?221:225,part,tone,part.length>1?25:37);
  }).join("");
  const description=field+" "+value+". "+detail+" "+heard.map(v=>v==="?"?"unreadable":v).join(" ")+". "+reply+".";
  return art(heading,description,
    label(270,49,heading,paper,23)+panel(22,78,496,195)+
    label(51,139,field,quiet,20,"start")+label(362,141,value,gold,34)+
    draw("M51 162H489","#31475e",1.5)+
    label(51,220,detail,quiet,20,"start")+slots+
    box(270,316,reply,missing?warn:mint,19),dark);
}
