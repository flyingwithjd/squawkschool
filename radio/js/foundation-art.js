// Focused instruments and plan views for first calls, taxi limits and
// radar requests. Every panel uses the same schematic scale as the guide.
import {gold,blue,paper,quiet,warn,mint,draw,fill,ring,box,group,pos,label,arrow,track,aircraft,art,runway,many,flip} from "./call-art.js?v=90d7710226";
import {climb,sidePlane} from "./flight-illustrations.js?v=90d7710226";
import {entryGraphic} from "./entry-illustrations.js?v=90d7710226";
import {handoff,replyCode,checkIn,transition} from "./radar-illustrations.js?v=90d7710226";
import {taxiGraphic} from "./taxi-illustrations.js?v=90d7710226";

const ft=n=>n.toLocaleString("en-US")+" ft";
const header=(text,extra,tone=gold)=>label(23,38,text,tone,21,"start")+label(517,38,extra,paper,18,"end");
const footer=(left,right,tone=blue)=>fill("M0 300H540V360H0Z","#0a1724")+
  draw("M0 300H540","#354860",1.3)+label(22,336,left,paper,18,"start",0)+label(518,336,right,tone,18,"end",0);
const north=arrow(498,83,0,paper,.82)+label(498,116,"N",quiet,16);
const panel=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" stroke="#405367" stroke-width="2" fill="#0c1925"/>';
const apron=(d,width=17)=>draw(d,"#394e61",width)+draw(d,"#e4c472",1.6);
const visitor=(x,y,h)=>aircraft(x,y,h,.63,blue,false);
const direction=n=>["N","NE","E","SE","S","SW","W","NW"][Math.round((n+360)/45)%8];

function atRamp(item,scene,c){
  const check=item.id==="radio-check",student=item.id==="student-pilot";
  const info=scene.weather.atis||scene.weather.info;
  const code=(c.example.match(/with (?:information )?([a-z]+)/i)?.[1]||info||"").toString();
  const location=check?"Radio check":student?"Student pilot":"Ready to taxi";
  return art(location,"Parked at the FBO. "+(check?"Check reception on Ground.":"Confirm ATIS "+code+" before requesting taxi."),
    header(location,"On the ramp")+
    fill("M42 86L202 61L271 211L142 263L67 247Z","#36485c")+
    draw("M34 264L258 157",quiet,2,"5 8")+
    group(pos(113,132,-25),fill("M-47 -26H48V17H-47Z","#688095")+fill("M-47 4H48V17H-47Z","#152737"))+
    label(105,108,"FBO",paper,20)+aircraft(164,186,155,.93)+
    panel(287,87,217,140)+label(396,125,check?"Ground":"ATIS",quiet,19)+
    label(396,181,check?c.channel.freq:code,check?blue:gold,32)+
    footer("FBO ramp",check?"Check reception":"Ask Ground"));
}

function taxiLimit(item,scene,c){
  const fuel=item.id==="give-way",mike=item.id==="yield-mike";
  const taxi=mike?"M":"F",there=mike?"Mike":"Foxtrot";
  const other=fuel?group(pos(315,217,0),'<rect x="-13" y="-26" width="26" height="51" rx="4" fill="#8adcff"/>'+
    fill("M-11 -21H11V-11H-11Z","#203342")+draw("M-9 -5H9V19H-9Z","#426685",2)):
    visitor(315,211,0);
  const name=fuel?"Hold position":"Hold short";
  const who=fuel?"Fuel truck":"Traffic";
  return art(name,"Stopped on Bravo before "+there+". "+who+" ahead.",
    header(name,"On Bravo",warn)+apron("M0 130H532M315 66V289",28)+
    box(77,80,"B",gold,19)+box(364,78,taxi,gold,19)+
    draw("M265 104V157",warn,5)+aircraft(177,130,90,.9)+other+
    draw("M344 211H365",blue,1.5)+label(374,217,who,blue,17,"start")+
    footer("Stay on Bravo",fuel?"Give way":"Before "+there,warn));
}

function crossing(scene,c){
  const r=scene.airport.activeRunway,permit=!!c.step.evalSpec.crossRunway;
  const title=permit?"Cross at Foxtrot":"Hold short";
  return art(title,permit?"Cleared across Runway "+r+" only.":"Stop behind the markings for landing traffic.",
    header(title,"RWY "+r,permit?gold:warn)+
    apron("M53 71H457M219 71V274",19)+runway(r,188,true,45,393)+
    box(84,105,"B",gold,16)+box(160,122,"F",gold,17)+
    draw("M194 131H244M194 136H244",gold,2.5)+draw("M194 141H244M194 146H244",gold,2.5,"4 4")+
    (permit?track("M219 83V268",blue)+arrow(219,267,180,blue):
      draw("M194 127H244",warn,4)+visitor(481,188,270)+label(433,153,"Arrival",blue,18))+
    aircraft(219,87,180,.77)+footer("Foxtrot",permit?"One crossing":"Wait for Ground",permit?blue:warn));
}

function backTaxi(scene){
  const r=scene.airport.activeRunway;
  return art("Back-taxi","Travel opposite the landing direction on Runway "+r+" until Alpha 2. The runway is occupied.",
    header("Back-taxi","RWY "+r,warn)+apron("M39 92H481M300 92V222",18)+runway(r,222,false,53,426)+
    box(347,115,"A2",gold,17)+box(99,121,"A",quiet,17)+
    track("M419 222H321Q300 222 300 202V139",gold)+arrow(300,141,0,gold)+
    aircraft(378,222,270,.82)+label(178,183,"Still on runway",warn,18)+
    footer("Landing →","Back to Alpha 2",gold));
}

function offeredParallel(scene,c){
  const r=scene.airport.activeRunway,l=r.slice(0,-1)+"L";
  return art("Unable to switch","Stay on right base for "+r+". A late switch to "+l+" would make your approach unstable.",
    header("Decline "+l,ft(c.node.altFt)+" AGL",warn)+runway(r,139,true,38,302)+runway(l,247,true,38,302)+
    label(161,99,"Request "+r,blue,18)+label(161,214,"Offered "+l,warn,18)+
    draw("M451 111V205Q451 247 416 247H356",quiet,2.8,"6 8")+
    draw("M426 215L456 245M426 245L456 215",warn,4)+
    track("M451 54V106Q451 139 417 139H354",blue,true)+arrow(355,139,270,blue)+aircraft(451,78,180,.78)+
    footer("On right base","Request "+r));
}
function parallel(scene,c,i){
  const r=scene.airport.activeRunway,other=r.slice(0,-1)+"L";
  const act=i?"Stop before "+r:"Changed to "+other;
  return art(act,i?"Exit right at Foxtrot. Stay short of "+r+".":"On right base for the farther parallel. Confirm the left runway.",
    header(act,i?"On runway":ft(c.node.altFt)+" AGL",i?warn:gold)+
    apron("M137 107V235",16)+runway(r,107,true,44,320)+runway(other,235,true,44,320)+
    label(52,66,r,quiet,16)+label(51,280,other,gold,16)+
    (i?track("M239 235H162Q137 235 137 211V161",gold)+draw("M113 158H161",warn,4)+
      box(89,179,"F",gold,16)+aircraft(239,235,270,.81)+label(190,164,"Hold short",warn,18,"start"):
      track("M459 59V197Q459 235 412 235H375",gold)+arrow(377,235,270,gold)+
      draw("M411 107H379",quiet,2,"5 7")+aircraft(459,114,180,.86))+
    footer(i?"Right at F":"Right base",i?"No crossing":"Land "+other,i?warn:gold));
}

// North-up view of a departure plan. Stop the aircraft at the hold line
// until the script authorizes entry. The dotted line shows only intent.
function depart(item,scene,c,i){
  const {airport}=scene,s=c.step.evalSpec;
  const r=c.nodeId==="hs_28l"?s.runway||s.holdShort||"28L":airport.activeRunway;
  const h=parseInt(r,10)*10;
  const left=/left/i.test(c.example)||airport.id==="KSQA";
  const ctaf=airport.type!=="towered";
  const turn=left?-1:1;
  const angle=item.id==="straight-out"||item.id==="say-course-first"?0:ctaf?45:90;
  const d=(h+turn*angle+360)%360;
  const allowed=ctaf||!!c.step.replyPath?.length||/(?:right turn approved|cleared for takeoff)/i.test(c.example);
  const pending=!allowed||item.id==="say-direction"&&i===1;
  const lead=angle?"M0 -49V-72Q0 -94 "+turn*18+" "+(angle===45?-112:-94)+"l"+(angle===45?turn*32+" -32":turn*70+" 0"):"M0 -49V-145";
  const end=angle===45?[turn*48,-142]:angle===90?[turn*84,-94]:[0,-140];
  const ground=c.node.ground;
  const tx=angle===90&&turn===1&&h>295?280:274;
  const noun=angle===45?(left?"Left":"Right")+" 45°":angle?(left?"Left":"Right")+" turnout":"Straight out";
  const status=ctaf?"Check traffic":!allowed?"Hold short":pending?"State direction":"Approved";
  return art(noun,"Runway "+r+" toward "+direction(d)+". "+status+". North up.",
    header(noun,"RWY "+r)+north+
    group(pos(tx,168,h,.89),
      draw("M0 82V-49","#112333",32)+draw("M0 82V-49","#60748c",24)+draw("M0 82V-49",paper,1.6,"6 5")+
      track("M0 84V-49",gold,!allowed,3.7)+arrow(0,0,0,gold,.85)+
      track(lead,pending?quiet:blue,pending,4)+arrow(...end,turn*angle,pending?quiet:blue)+
      (ground?apron("M65 72H0",13)+draw("M26 59V85",warn,3)+aircraft(61,72,270,.7):aircraft(0,-59,0,.78)))+
    footer(ground?status:ft(c.node.altFt)+" AGL","To the "+direction(d),pending?quiet:blue));
}

function spacingTurn(scene,c){
  const r=scene.airport.activeRunway;
  return art("One left 360 for spacing","One turn outside the pattern, then return to right downwind for "+r+".",
    header("One left 360°",ft(c.node.altFt)+" AGL")+
    runway(r,249,true,72,320)+draw("M0 175H386Q465 175 465 227V250H400",quiet,2.3,"6 9")+
    track("M73 175H223a62 62 0 1 0-.1 0H389",gold)+arrow(282,114,0,gold)+arrow(222,51,270,gold)+
    arrow(373,175,90,gold)+aircraft(155,175,90,.78)+visitor(437,249,270)+
    label(400,135,"Rejoin",blue,18)+footer("RWY "+r,"Right downwind"));
}

function navHeading(item,c,i){
  const climb=item.id==="vector",help=item.id==="heading-help",resume=!climb&&!help&&i===2;
  const current=Math.round(c.node.hdg)||360;
  const assigned=climb?360:help?(i?260:null):i===1?360:null;
  const target=assigned||current;
  const requested=help&&!i;
  const caption=requested?"Ask for a heading":resume?"Own navigation":assigned?"Fly heading":"Present heading";
  const value=assigned?String(assigned).padStart(3,"0")+"°":resume?"Resume":requested?"Help":current+"°";
  const compass=ring(161,164,104,"#497586",2,"#102132")+
    many(36,k=>group(pos(161,164,k*10),draw("M0 -99V"+(k%3?-92:-86),"#849eb3",2)))+
    ["N","E","S","W"].map((t,k)=>label(161+Math.sin(k*Math.PI/2)*71,171-Math.cos(k*Math.PI/2)*71,t,quiet,17)).join("")+
    (assigned?group(pos(161,164,target),track("M0 -30V-99",blue)+arrow(0,-101,0,blue)):"")+
    aircraft(161,164,current,.92);
  return art(caption,caption+" "+value+". "+(climb?"Climb to 3,000 feet.":c.node.area),
    header(caption,ft(c.node.altFt)+" MSL")+
    compass+panel(289,91,219,138)+label(398,133,resume?"Course":requested?"Unsure of position":assigned?"Assigned":"Current",quiet,requested?16:19)+
    label(398,197,value,assigned?blue:gold,resume?28:40)+
    footer("Approach",climb?"Climb to 3,000 ft":help?"Squawk Regional":resume?"Navigate yourself":i?"Right turn":"Westbound"));
}

function delta(item,scene,c,i){
  const transit=item.id.startsWith("delta-");
  const block=item.id==="delta-outside"||item.id==="outside-for-now"&&i===1,bypass=block&&i===2;
  const through=transit&&i&&!block;
  const r=scene.airport.activeRunway;
  const level=item.id==="entry-ksqr"?"C":item.id==="entry-ksqi"?"B":"D";
  const title=through?(i===1?"Transition":"Report midfield"):bypass?"Clear of Class D":i&&level!=="D"||i&&block?"Stay outside":i?"Right downwind":transit?"Ask to cross":"First contact";
  const posX=transit?181:174,posY=transit?127:level==="B"?191:144;
  const {x,z}=c.node;
  const bearing=Math.atan2(x,-z)*180/Math.PI;
  const atCenter=c.nodeId==="delta_over";
  const dist=atCenter?0:bypass?136:transit?171:level==="B"?148:level==="D"?166:202;
  const a=bearing*Math.PI/180;
  const px=atCenter?posX:posX+dist*Math.sin(a),py=atCenter?posY:posY-dist*Math.cos(a);
  const hold=!!i&&(block||!transit&&level!=="D");
  const plan=transit?
    (bypass?track("M37 207Q122 280 196 263T352 198",gold):
      hold?draw("M41 227L79 199",warn,3):track("M46 240L284 41",through?blue:quiet,!through,3.8)):
    draw("M"+(posX+119*Math.sin(a))+" "+(posY-119*Math.cos(a))+"L"+px+" "+py,hold?warn:gold,3,"7 7");
  const dest=through&&atCenter?"Over midfield":bypass?"Outside":Math.round(c.node.distNm||0)+" NM "+direction(bearing);
  const tip=hold?bypass?"Switch approved":"Remain clear":through?"Over midfield":transit?"Request only":i?"Report midfield":level==="B"?"Request entry":"Inbound";
  return art(title,"Class "+level+". "+c.node.area+". "+tip+". North up.",
    ring(posX,posY,97,hold?warn:blue,2.3,"#15304777","8 6")+
    group(pos(posX,posY,parseInt(r)*10-90),draw("M-37 0H37","#4e647a",16)+draw("M-35 0H35",paper,1.8,"6 5"))+
    plan+north+label(385,level==="C"?212:145,"Class "+level,hold?warn:blue,21)+
    label(385,level==="C"?238:171,scene.airport.shortName,quiet,17)+
    aircraft(px,py,c.node.hdg,.76)+
    header(title,ft(c.node.altFt)+" MSL",hold&&!bypass?warn:gold)+
    footer(dest,tip,hold&&!bypass?warn:blue));
}

function radarTraffic(c,i){
  const visible=i===1;
  const x=visible?210:152,y=visible?148:108;
  return art("Traffic advisory",visible?"The traffic is now in sight.":"Traffic eleven o’clock, six miles, eastbound, one thousand feet higher. You don’t see it yet.",
    header(visible?"In sight":"Negative contact",ft(c.node.altFt)+" MSL",visible?mint:warn)+
    ring(267,237,94,"#31546a",1.3,"#102738","5 8")+
    draw("M267 236V75M267 236L"+x+" "+y,quiet,1.8,"5 7")+
    label(267,86,"12",quiet,16)+label(x-45,y-9,"11",blue,17)+
    aircraft(267,236,0,.94)+(visible?visitor(x,y,163):ring(x,y,15,blue,2,"#11283a","4 5"))+
    label(373,132,"Traffic",quiet,17)+label(373,161,"5,500 ft",blue,20)+
    (visible?"":label(373,190,"6 NM",blue,17))+
    footer("Pilot’s view",visible?"Visual contact":"Still looking",visible?mint:warn));
}

function holdingForGap(scene,c){
  const r=scene.airport.activeRunway;
  return art("Wait outside","Yield to the aircraft on right downwind. Stay outside until there is a suitable gap.",
    header("Stay outside",ft(c.node.altFt)+" AGL",warn)+
    runway(r,239,true,76,378)+track("M46 165H473",blue)+arrow(448,165,90,blue)+
    track("M87 53L165 131",gold)+draw("M156 140L174 122",warn,4)+
    aircraft(126,97,135,.75)+visitor(262,165,90)+label(355,123,"Right downwind",blue,18)+
    footer("RWY "+r,"Join behind"));
}

function watchAirplane(scene,c,visible){
  const r=scene.airport.activeRunway,seen=visible==="In sight";
  return art(visible,"On right downwind. "+(seen?"Traffic in sight.":"Visual contact has not been established or has been lost."),
    header(visible,ft(c.node.altFt)+" AGL",seen?mint:warn)+
    runway(r,233,true,41,294)+draw("M31 96H407Q472 96 472 157V177Q472 233 414 233H344",quiet,2,"8 8")+
    track("M64 96H301",gold)+arrow(299,96,90,gold)+aircraft(167,96,90,.88)+
    draw("M202 114L394 220",seen?blue:quiet,1.7,"5 8")+
    (seen?visitor(421,233,270):ring(421,233,26,quiet,2.2,"none","5 6")+label(421,241,"?",quiet,24))+
    label(385,171,seen?"On final":"Reported",seen?blue:quiet,18)+
    footer("RWY "+r,seen?"Traffic in sight":"Keep looking",seen?mint:warn));
}

function deltaDeparture(c){
  // Two different numbers in the same transmission have different jobs.
  return art("Frequency and code","Set 4263 on the transponder. Save the Departure frequency for later.",
    header("Before departure","On Ground")+
    panel(34,86,226,145)+panel(280,86,226,145)+label(147,129,"Departure",quiet,19)+label(393,129,"Transponder",quiet,19)+
    label(147,194,"125.2",blue,38)+label(393,194,"4263",gold,43)+footer("Frequency for later","Code now",gold));
}

function onRadio(scene,c){
  const r=scene.airport.activeRunway.slice(0,-1)+"L";
  return art("Location report",c.node.area+". "+c.step.study.name+".",
    header("On Departure",ft(c.node.altFt)+" MSL")+
    group(pos(309,108,parseInt(r)*10-90),draw("M-87 0H87","#495d72",23)+draw("M-85 0H85",paper,2,"8 7"))+
    label(420,182,"RWY "+r,quiet,18)+north+
    track("M370 116L229 91Q183 84 177 125L154 269",gold)+arrow(154,268,190,gold)+aircraft(163,214,190,.85)+
    footer("Check in","Leaving "+ft(c.node.altFt)));
}

// From the south end of Foxtrot the runway is still ahead of the
// airplane. This is a different holding point from a departure at Mike.
function betweenRunways(scene,c){
  const r=scene.airport.activeRunway,far=r.slice(0,-1)+"L";
  const s=c.step.evalSpec,allowed=!!s.crossRunway,limit=!!s.holdTaxiway;
  const title=allowed?"Cross at Foxtrot":s.verifyAt?"Verify crossing":"Hold short";
  const instruction=limit?"Stop before B":allowed?"Ground when clear":"Do not cross";
  const end=limit?83:70;
  return art(title,c.node.area+". "+instruction+".",
    apron("M49 63H486M222 63V248",17)+runway(r,128,true,39,457)+runway(far,255,true,39,457)+
    box(81,63,"B",gold,16)+box(153,193,"F",gold,17)+
    draw("M196 167H248M196 172H248",gold,2.5)+draw("M196 162H248M196 157H248",gold,2.5,"4 4")+
    (allowed?track("M222 206V"+end,gold)+arrow(222,end,0,gold):draw("M196 174H248",warn,5))+
    (limit?draw("M197 75H247",warn,4):"")+
    aircraft(222,207,0,.73)+label(292,191,allowed?"Cross "+r:"Short of "+r,allowed?gold:warn,20,"start")+
    header(title,"RWY "+r,allowed?gold:warn)+footer("On Foxtrot",instruction,limit||!allowed?warn:blue));
}
function exitAndHold(scene,c){
  const r=scene.airport.activeRunway;
  return art("Right at Foxtrot","Leave "+r+". Get the whole airplane clear, then stop before taxiway Bravo.",
    apron("M52 76H478M167 76V236",20)+runway(r,240,true,34,462)+
    box(73,76,"B",gold,17)+box(97,158,"F",gold,17)+
    draw("M140 166H194M140 172H194",gold,2.7)+draw("M140 178H194M140 184H194",gold,2.7,"5 4")+
    track("M346 240H202Q167 240 167 206V113",gold)+arrow(167,110,0,gold)+
    aircraft(346,240,270,.86)+draw("M138 98H196",warn,5)+label(224,121,"Short of Bravo",warn,20,"start")+
    label(224,176,"Clear the line",quiet,17,"start")+header("Right at Foxtrot","RWY "+r)+
    footer("Exit right","Then stop",warn));
}
function restrictedLanding(scene,c,i){
  const r=scene.airport.activeRunway,other=scene.weather.departureRunway;
  const phase=i?"Go around":"Unable LAHSO";
  const tip=i?"Runway heading":"Request full length";
  return art(phase,"Final for "+r+". Jet departing "+other+". "+tip+".",
    draw("M190 132V310","#06101e",42)+draw("M190 132V310","#45556a",35)+
    draw("M175 115V305M205 115V305","#afbdcd",1.8)+draw("M190 224V300",paper,2,"9 7")+
    many(6,k=>draw("M"+(178+k*4.8)+" 121v12",paper,2.9))+
    label(190,148,r.slice(0,2),paper,16,"middle",0)+label(190,168,r.slice(2),paper,13,"middle",0)+
    runway(other,215,true,32,474)+
    draw("M173 195V235H207V195Z","#45556a",1)+fill("M173 195H207V235H173Z","#45556a")+
    draw("M165 215H215",paper,2,"9 7")+draw("M190 192V239",paper,2,"9 7")+
    (i?track("M190 86V282",gold)+arrow(190,276,180,gold):
      draw("M161 181H219",warn,5)+draw("M220 181L261 159H282",warn,2)+label(293,166,"Hold limit",warn,18,"start"))+
    track("M439 215H288",blue,true,3.7)+arrow(296,215,270,blue)+
    group(pos(403,215,270,.84),fill("M0 -35Q5 -32 5 -16V-8L36 12V18L5 5L3 24L14 32V36L0 33L-14 36V32L-3 24L-5 5L-36 18V12L-5 -8V-16Q-5 -32 0 -35Z",paper,'stroke="#0a1926" stroke-width="2"')+
      draw("M-4 -25H4M-17 -1V6M17 -1V6M0 21V32",blue,3.5))+
    label(408,266,"Jet · "+other,blue,18)+aircraft(190,86,180,.8)+
    label(133,93,r,gold,20,"end")+header(phase,ft(c.node.altFt)+" AGL",i?gold:warn)+footer("Final "+r,tip,i?blue:gold));
}
function departureRadio(c){
  const level=c.node.altFt===3000,request=c.step.study.focus==="Verify frequency";
  if(!level&&!request)return checkIn(c.node.altFt,3000);
  const f=c.channel.freq;
  return art(request?"Call Tower again":"Back on Departure",c.node.area+". "+
    (request?"Departure has not answered on 125.2. Verify with Tower on "+f+".":"Level at 3,000 feet. Report your altitude on "+f+"."),
    header(request?"Verify frequency":"Check in",ft(c.node.altFt)+" MSL")+
    (request?
      panel(28,90,207,143)+panel(303,90,207,143)+label(132,135,"Departure",quiet,18)+label(132,194,"125.2",warn,36)+
      label(407,135,"Tower",paper,18)+label(407,194,f,gold,36)+draw("M248 161H287",gold,3)+arrow(287,161,90,gold)+
      footer("No reply","Back to Tower",gold):
      draw("M38 187H507",blue,2,"9 6")+sidePlane(149,184,0,.9)+
      label(375,150,"3,000 ft",gold,31)+label(375,223,"Level",blue,19)+
      footer("Departure "+f,"Full callsign")));
}
function atisReturn(scene,c,i){
  const back=i===2,letter=scene.weather.atisWord;
  const heading=back?"ATIS copied":i?"Report back":"Ask to leave briefly";
  return art(heading,back?"Call Approach again with information "+letter+".":"Approach on 124.6. ATIS on 127.4. Arrange to return.",
    header(heading,"COM 1")+
    panel(31,88,197,142)+panel(313,88,197,142)+
    label(130,134,"Approach",back?gold:paper,19)+label(130,190,"124.6",back?gold:paper,36)+
    label(410,134,"ATIS",blue,19)+label(410,190,"127.4",blue,36)+
    track("M238 130H297",i===1?gold:quiet,!i,3)+arrow(297,130,90,i===1?gold:quiet)+
    track("M299 186H242",back?gold:blue,!back,3)+arrow(242,186,270,back?gold:blue)+
    footer(back?"On Approach":i?"Copy the letter":"Stay on Approach",back?"With "+letter:i?"Then return":"Request only",back?gold:blue));
}

export function supplement(item,scene,c,i){
  const {id}=item,{nodeId:n,step,channel}=c,s=step.evalSpec;
  if(id==="decline-short-landing")return restrictedLanding(scene,c,i);
  if(id==="cross-after-landing"&&!i)return parallel(scene,c,1);
  if(n==="hs_28r_south")return betweenRunways(scene,c);
  if(id==="hold-on-foxtrot"&&i<2)return i?handoff("Tower",channel.freq,"Ground",s.freq,true):exitAndHold(scene,c);
  if(id==="traffic-acquired"&&i<2)return watchAirplane(scene,c,i?"In sight":"Negative contact");
  if(id==="outside-for-now"&&i<=2)return delta(item,scene,c,i);
  if(id==="say-course-first"&&i===1)return depart(item,scene,c,i);
  if(id==="missed-handoff"||id==="lineup-departure"&&i>1)
    return s.freq?handoff("Tower",channel.freq,"Departure",s.freq):departureRadio(c);
  if(id==="off-for-atis")return atisReturn(scene,c,i);
  if(id==="resume-altitudes")return i?checkIn(c.node.altFt,4500,false,false,true):transition("C",1,"Maintain 3,500 ft");
  if(id==="not-in-sight"&&!i)return watchAirplane(scene,c,"Negative contact");
  if(id==="unable-parallel"&&!i)return offeredParallel(scene,c);
  if(id==="twin-overhead"&&["entry_45","midfield_over"].includes(n)||id==="taking-the-45")return entryGraphic(item,scene,c);
  if(/go(?:ing)? around/i.test(c.example)&&!c.node.ground){
    const reason=id==="around"?"Runway heading":id==="go-pattern"?"Right traffic":id==="unstable"||id==="go-around-plan"?"Unstable":"Runway occupied";
    return climb(c,scene.airport.activeRunway,reason,false);
  }
  if(id==="merge")return holdingForGap(scene,c);
  if(id==="back-taxi"&&!i)return backTaxi(scene);
  if(id==="copy-code")return deltaDeparture(c);
  if(id==="spacing-turn"&&!i)return spacingTurn(scene,c);
  if(id==="parallel-change")return parallel(scene,c,i);
  if(!i&&["searching","lost-traffic","sighted","maintain-visual"].includes(id))
    return watchAirplane(scene,c,id==="searching"?"Negative contact":id==="lost-traffic"?"Lost sight":"In sight");
  if(["give-way","yield-mike","yield-foxtrot"].includes(id))return taxiLimit(item,scene,c);
  if(id==="crossing")return crossing(scene,c);
  if(id==="missed-turn")return taxiGraphic(item,scene,c,i);
  if(n==="ramp"&&channel.short==="GND"&&!step.replyPath?.length)return atRamp(item,scene,c);
  if(n==="outside"&&id.startsWith("entry-")||id.startsWith("delta-"))return delta(item,scene,c,i);
  if(["vector","heading-check","heading-help"].includes(id))return navHeading(item,c,i);
  if(id==="traffic-advisory"||id==="traffic-update")return radarTraffic(c,i);
  if(id==="transfer")return handoff("Tower",channel.freq,"Ground",s.freq);
  if(id==="left-turnout"&&i>=2)return i===2?handoff("Tower",channel.freq,"Departure",s.freq):onRadio(scene,c);
  if(id==="delayed-turnout"&&i)return depart(item,scene,c,i);
  if(c.node.ground&&n.startsWith("hs_")&&(
      ["left-turnout","turnout-request","forty-five-out","right-forty-five","depart"].includes(id)||
      id==="out-after-traffic"&&i===2||id==="say-direction"&&i>0))return depart(item,scene,c,i);
  if(id==="cancel-following"&&i)return replyCode("1200","Frequency change approved");
  if(id==="squawk-ident"&&!i)return replyCode("4127","Corrected code · IDENT");
  if(id==="flight-following"&&i===2)return replyCode("4263","Flight following");
  if(id==="single-call-following"&&i)return replyCode("5142","Flight following");
  return null;
}
