import {gold,blue,warn,quiet,mint,paper,draw,fill,group,pos,label,box,arrow,ring,track,aircraft,art,field,many} from "./call-art.js?v=9c1dee524a";
import {sidePlane,cloud} from "./flight-illustrations.js?v=9c1dee524a";

const dark='<rect width="540" height="360" fill="#0a1521"/><rect width="540" height="360" fill="url(#call-grid)"/>';
const radar=dark+ring(270,180,167,"#284052",1.5)+ring(270,180,112,"#284052",1.5)+ring(270,180,57,"#284052",1.5)+
  draw("M55 180H485M270 29V331","#33465a",1.5,"6 6")+
  many(36,i=>group(pos(270,180,i*10),draw("M0 -167v"+(i%3?6:14),"#475f75",1.8)));
const north=label(498,75,"N",quiet,18)+arrow(498,33,0,paper,.85)+draw("M498 42V51",paper,2);
const panel=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="11" stroke="#435974" stroke-width="1.5" fill="#162638"/>'+
  '<rect x="'+(x+9)+'" y="'+(y+9)+'" width="'+(w-18)+'" height="'+(h-18)+'" rx="5" fill="#07131e"/>';
// One front panel, deliberately schematic. The handoff is shown before
// the swap, with the destination already dialed into standby.
const rounded=(x,y,w,h,rx,face,edge,z=1.35)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${face}" stroke="${edge}" stroke-width="${z}"/>`;
const caption=(x,y,text,tone=paper,size=18,anchor="middle")=>label(x,y,text,tone,size,anchor,0);
function unit(body){
  const screw=(x,y)=>ring(x,y,4.5,"#08111a",1.5,"#384e61")+draw(`M${x-1.6} ${y+2}l3.2 -4`,"#081522",1.5);
  return rounded(16,76,508,189,17,"#070f19","#04101c",2)+
    rounded(16,72,508,186,16,"#202f3e","#4a6277",2)+
    rounded(35,92,470,107,7,"#081521","#44566b")+
    draw("M45 94H496","#02070d",3)+
    screw(27,84)+screw(513,84)+screw(27,245)+screw(513,245)+body;
}
function knob(x,y,size=1){
  return group(pos(x,y,0,size),ring(0,2,22,"#0b121b",1.7,"#0c1825")+
    ring(0,0,20,"#637589",1.7,"#203447")+
    many(24,i=>group(pos(0,0,i*15),draw("M0 -16v2.6","#8fa4b4",1.4)))+
    ring(0,0,12,"#060d14",1.4,"#112030")+draw("M5 -8l-2 4","#d1e1ea",2.5));
}
function pushKey(x,y,w,title,highlight){
  return rounded(x-w/2,y-15,w,31,6,"#0c1925",highlight?gold:"#435769",1.8)+
    caption(x,y+6,title,highlight?gold:quiet,16);
}
export function handoff(station,from,to,number,monitor=false){
  const action=monitor?"Monitor ":"Contact ";
  const top=action+to;
  const hint=monitor?"Switch and listen":"Read back, switch, then call";
  const side=(x,freq,where,tone,mode)=>
    caption(x,127,mode+" · "+where,tone,16)+
    caption(x,178,String(freq),tone,String(freq).length>6?36:42);
  const arrows=draw("M256 137h28l-7 -7m7 7-7 7M284 157h-28l7 7m-7 -7 7-7",gold,2.5);
  return art("Frequency change",station+" "+from+" to "+to+" "+number+". "+hint+".",
    caption(270,46,top,paper,25)+
    unit(side(141,from,station,quiet,"ACT")+side(397,number,to,gold,"STBY")+arrows+
      caption(64,233,"COM",paper,17,"start")+knob(136,227,.86)+
      rounded(231,210,78,35,6,"#081825","#536c7e",1.7)+
      group("translate(67.5 117) scale(.75)",arrows)+
      caption(413,233,"TUNE",quiet,16)+knob(474,227,1.1))+
    caption(270,319,hint,monitor?gold:blue,21),dark);
}
export function replyCode(code,info){
  const ident=/\bIDENT\b/.test(info),vfr=String(code)==="1200";
  return art("Squawk "+code,info,
    caption(270,46,vfr?"Squawk VFR":"Transponder",paper,25)+
    unit(caption(60,126,"MODE",quiet,15,"start")+
      caption(59,171,"ALT",mint,29,"start")+
      draw("M145 111V180","#304556",1.5)+
      many(4,i=>rounded(173+i*79,106,67,80,5,"#111f2c","#1a3043",1.5)+
        caption(206+i*79,167,code[i],gold,55))+
      caption(75,234,"XPDR",paper,16)+pushKey(167,227,78,"IDENT",ident)+
      pushKey(255,227,70,"VFR",vfr)+knob(377,227,.86)+knob(459,227,1.04))+
    caption(270,317,info,blue,Math.min(21,Math.floor(473/(.61*info.length)))),dark);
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
    // At this scale the strip represents the whole field. Individual
    // threshold numbers would render at less than four pixels tall.
    group(pos(x,y,bravo?130:190),
      draw("M-40 -4V-15H40V-4M-11 -4V-15","#62788d",4.5)+
      draw("M-50 0H50","#243649",15)+draw("M-49 0H49","#849eb7",10)+
      draw("M-45 0H45","#ecf4ff",1.8,"6 6"))+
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
    caption(22,46,heading,paper,21,"start")+
    many(38,j=>{
      const silent=missing&&j>=13&&j<=23;
      const amp=silent?1+Math.sin(j*1.7)**2:4+13*Math.sin(j*2.3)**2+Math.sin(j*.43)*3;
      const x=327+j*5;
      return draw("M"+x+" "+(38-amp)+"v"+amp*2,silent?warn:missing?blue:mint,silent?2:2.7);
    })+
    panel(22,78,496,195)+
    label(51,139,field,quiet,20,"start")+label(362,141,value,gold,34)+
    draw("M51 162H489","#31475e",1.5)+
    label(51,220,detail,quiet,20,"start")+slots+
    box(270,316,reply,missing?warn:mint,19),dark);
}
