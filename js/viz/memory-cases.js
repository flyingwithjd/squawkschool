// Evidence for a lesson's opening question. The individual reminders in
// memory-scenes explain the answer later, once a student opens an item.
// Schematic situations, not operating charts.
import { s } from "../core/util.js?v=c2f8d58401";
import { ink,gold,blue,green,red,bg,dim,line,path,box,dot,group,label,many,grid,arrow,cloud } from "./plot.js?v=c2f8d58401";
import { metal,steel,edge,shadow,ridges,pine,hangar,mast,halo,overhead,onRamp,aircraft,tailView,bearing } from "./drafting.js?v=c2f8d58401";
import { prop } from "./memory-flight.js?v=c2f8d58401";
import { clock,sock,avionics } from "./memory-decisions.js?v=c2f8d58401";
import { paintNumber } from "./number-paint.js?v=c2f8d58401";
import { layer,valleyStrip } from "./weather-art.js?v=c2f8d58401";
import { profile } from "./pilot-profile.js?v=c2f8d58401";
import { road,roadView,hills,river,town,runwayIcon } from "./map-ink.js?v=c2f8d58401";

const slate="#182c42",field="#163138";
const txt=(x,y,t,c=ink,sz=17)=>label(x,y,t,c,"middle",sz);
const screw=(x,y)=>dot(x,y,2.7,shadow,steel,.9)+line(x-1.5,y+1.2,x+1.5,y-1.2,dim,.9);
const plate=(x,y,w,h)=>box(x,y,w,h,slate,edge,6)+
  [y+7,y+h-7].map(v=>screw(x+7,v)+screw(x+w-7,v)).join("");
const split=()=>line(180,13,180,137,edge,1,"3 4");
const pavement=(y,h)=>box(0,y,360,h,"#172436","none",0)+line(0,y,360,y,edge);
const cowling=(x,y,z=1,covers=false)=>group(
  path("M-39 -40Q0 -55 39 -40L63 -21Q75 -6 61 22L38 41Q0 54 -38 41L-61 22Q-75 -6 -63 -21Z",metal,1.3,slate)+
  path("M-61 19Q0 48 61 19M-41 -35Q0 -49 41 -35M-6 35H6",edge,1.4)+
  [-1,1].map(side=>`<g transform="scale(${side} 1)">`+
    path("M19 -19L54 -18Q63 -13 57 2L45 11 24 8Z",steel,1.5,shadow)+
    (covers?path("M18 -20L55 -19Q64 -13 58 3L45 13 22 10Z",gold,1.2,"#71482a")+
      box(28,-12,24,10,shadow,dim,1)+line(31,-9,48,-9,ink)+line(31,-5,43,-5,ink)+
      screw(27,5)+screw(52,3):many(4,i=>line(26+i*7,-15,26+i*7,5,edge)))+"</g>").join("")+
  path("M-12 18H12L8 27H-8Z",steel,.9,shadow)+prop(0,0,24,1.56),x,y,0,z);

function ignition(){
  return cowling(80,74,.94)+split()+
    group(dot(0,0,27,slate,edge)+dot(0,0,20,shadow,metal)+dot(0,0,14,edge,steel)+
      group(box(-3,-11,6,22,bg,metal,1),0,0,-40)+
      path("M-14 -16L-21 -25",gold,2.4),233,55)+
    group(path("M-8 -11Q-30 -8 -22 10L-9 13 0 5H25L28 0 21 -5 16 -1 12 -4 9 -2 3 -6H-3Z",steel,1.25,"#38516b")+
      dot(-15,0,4,bg,metal),307,58,26)+txt(211,21,"OFF",gold)+
    box(200,105,42,24,shadow,dim)+box(242,112,4,10,dim)+line(205,109,205,125,red,3)+
    txt(294,123,"Flat",red);
}
function trim(){
  return plate(14,12,143,126)+box(38,19,39,111,shadow,steel,10)+
    many(18,i=>line(43,25+i*5.8,72,25+i*5.8,edge,2.7))+
    box(91,25,11,100,bg,edge,2)+box(91,65,11,17,green,"none",1)+
    line(103,74,113,74,green,1.5)+txt(132,80,"T/O",green,15)+
    path("M87 105L109 99V111Z",gold,1,gold)+split()+
    txt(270,32,"Before takeoff",dim)+txt(270,70,"Trim",ink,23)+
    path("M211 91H333",edge)+txt(270,116,"At the mark?",gold);
}
function paperwork(){
  return box(11,29,148,82,"#1b3849",steel,6)+path("M12 50H158M12 84H158",edge)+
    group(path("M-17 -6L0 -3 17 -6 11 1H-11Z",metal,1.2,steel)+dot(0,0,6,slate,metal)+dot(0,0,2.8,gold),36,67)+
    [66,53,74].map((w,j)=>line(61,58+9*j,61+w,58+9*j,steel,1.8)).join("")+
    txt(85,45,"STUDENT PILOT",ink,15)+txt(85,103,"Certificate",blue,16)+
    split()+box(198,16,151,118,"#102239",edge)+box(194,12,151,118,slate,steel)+
    many(6,i=>line(188,25+i*18,200,25+i*18,metal,2.2))+
    txt(271,38,"Solo signoff",ink)+line(208,48,334,48,steel)+
    path("M219 85C244 30 248 55 225 73L215 76Q238 65 235 77C261 53 230 93 276 68L299 67L291 74L327 71",metal,1.3)+
    line(209,89,333,89,steel)+txt(271,114,"94 days ago",gold);
}
function limit(){
  return ridges(89,31)+pavement(89,61)+
    many(4,i=>box(0,23+i*16,360,66-i*16,"#8eadc00b","none",0))+
    hangar(10,89,1.19)+hangar(60,89,.77)+onRamp(92,123,122,true,true)+
    txt(90,22,"Visibility",dim)+txt(90,56,"4 SM",ink,23)+
    box(192,15,157,121,shadow,metal,6)+many(6,i=>line(187,29+i*18,200,29+i*18,metal,2.2))+
    txt(272,43,"Logbook",ink)+line(208,53,335,53,steel)+txt(272,81,"Solo limit",dim)+txt(272,112,"5 SM min",gold,21);
}
function covers(){
  // 172S NAV III, Supplement 4, S4-4. The sketch summarizes the example
  // limits, and shows both cover plates attached to the nose cap.
  return cowling(77,65,.8,true)+txt(78,141,"Covers fitted",gold,16)+
    box(161,9,189,67,shadow,steel)+screw(169,17)+screw(342,68)+
    txt(255,30,"Outside air",dim,16)+txt(255,63,"26°F",ink,23)+
    path("M115 62L146 102H170",gold,1.3)+dot(115,62,2.8,gold)+
    box(161,83,189,64,"#352b1f",gold)+
    txt(255,103,"Remove above",ink)+txt(255,135,"20°F",gold,21);
}
function instruction(){
  return ridges(77,27)+pavement(77,73)+
    hangar(0,77,.95)+hangar(331,77,.91)+
    onRamp(94,99,115)+onRamp(266,99,115,false)+split()+
    txt(90,28,"Paid CFI",metal)+txt(270,28,"Paid CFI",metal)+
    txt(90,129,"School plane",gold)+txt(270,129,"Your plane",blue);
}
function gear(){
  const joint=(x,y,k)=>group(box(-10,-7,20,18,slate,steel)+dot(0,2,5,shadow,metal)+dot(0,2,2.1,gold)+
    group(path("M-4 1H4L7 41H0Z",steel,1.25,slate)+line(0,2,4,38,metal,1.8)+
      box(2,36,17,6,slate,steel)+box(12,26,12,28,shadow,dim,5)+line(16,29,16,51,edge,1),0,2,k),x,y);
  return split()+txt(90,28,"Fixed",ink)+txt(270,28,"Retractable",ink)+
    group(tailView(0,0,0,.495),90,81)+
    path("M205 47Q270 40 341 50L325 60H210Z",metal,1,"#24415d")+
    path("M259 48L314 48L318 59H262Z",edge,1,shadow)+
    `<g opacity=".42">${joint(230,59,0)}</g>`+
    path("M249 116Q274 110 281 90",gold,1.4)+
    path("M276 92L282 85L285 94Z",gold,1,gold)+joint(230,59,-47);
}
function shortened(){
  return txt(85,27,"Published",ink)+txt(271,27,"3,000 ft",metal)+
    box(16,41,328,54,slate,steel,0)+
    many(14,i=>line(25+i*22.8,68,38+i*22.8,68,metal,2))+
    many(5,i=>line(22,48+10*i,34,48+10*i,ink,4))+
    box(262,41,82,54,"#422723",red,0)+many(4,i=>path(`M${266+i*18} 50l18 -9M${266+i*18} 95l18 -9`,red,1.4))+txt(303,74,"Closed",red,16)+
    path("M16 104V116M16 110H262M262 104V116",gold,1.6)+
    path("M262 104V116M262 110H344M344 104V116",red,1.6)+
    txt(139,139,"Available?",gold)+txt(303,139,"750 ft",red,16);
}

function glide(){
  const point=(x,c)=>dot(x,119,4,c,bg,1.4)+line(x,121,x,130,c,1.5);
  return ridges(119,25)+pavement(119,31)+
    many(8,i=>pine(6+i*16,119,.75+i%4*.18))+
    path("M243 119H360V127H225Z",steel,1,field)+many(9,i=>line(249+i*12,120,237+i*12,126,edge,.9))+
    line(72,52,313,119,blue,1.6,"6 4")+line(72,52,218,119,gold,1.9,"5 3")+
    aircraft(68,43,111,-4).repeat(2)+
    arrow(333,51,223,51,gold,2.2,8)+txt(281,39,"Headwind",gold)+
    txt(56,84,"Same IAS",metal)+point(313,blue)+txt(307,145,"Still air",blue,16)+
    point(218,gold)+txt(197,145,"In wind",gold,16);
}
function beforeLanding(){
  return ridges(114,39)+pavement(114,36)+
    hangar(1,114,.93)+onRamp(94,118,117)+
    txt(92,27,"172S",metal,18)+txt(92,143,"Fixed gear",gold)+
    box(189,9,156,127,shadow,edge)+box(195,15,156,127,slate,steel)+
    box(251,9,42,13,edge,metal,3)+
    txt(272,47,"GUMPS",ink,20)+line(208,56,337,56,edge)+
    txt(272,84,"Undercarriage",blue,15)+
    txt(272,115,"Propeller",metal,16);
}
const correction=(offset,n,heading)=>group(
  plate(8,33,163,108)+txt(90,23,"Trainer "+n,ink)+
  line(12,84,167,84,steel)+line(87,38,87,137,steel)+
  txt(48,68,"FOR",dim)+txt(129,68,"090",ink,21)+
  txt(48,116,"STEER",dim,16)+txt(129,116,heading,gold,21),offset,0);
const cards=()=>correction(0,"A","087")+correction(180,"B","094");

function reception(){
  const ridge="M0 133L37 122 63 128 92 120 126 125 177 85 206 52 224 64 253 94 306 113 360 117V150H0Z";
  return ridges(150,70)+line(95,85,304,61,dim,1.5,"4 4")+path(ridge,steel,1.2,"#172f3e")+
    path("M147 136L206 52 216 76 246 130M206 52L198 109 189 117 171 148",edge,1.1)+
    mast(307,114,1.8)+
    path("M291 53Q280 61 291 70M283 45Q266 61 283 77",blue,1.6)+
    cloud(62,22,2.8)+cloud(150,22,1.8)+
    aircraft(68,77,96).repeat(2)+
    txt(282,25,"Low cloud",dim)+line(230,20,190,23,dim,1)+
    arrow(79,60,79,45,gold,1.8,5)+txt(95,55,"?",gold,18)+
    txt(73,142,"No fix",gold);
}
function positionLights(){
  const torch=box(-18,-9,57,18,slate,steel,3)+
    path("M-16 -9L-27 -14H-38V14H-27L-16 9Z",metal,1.3,"#2e4760")+
    line(-37,-12,-37,12,gold,3)+many(7,i=>line(5+i*4,-8,5+i*4,8,edge,1.4))+
    box(-12,-12,13,4,steel,metal,1);
  return many(31,i=>dot((i*125.7)%360,(i*73.1)%150,.74,steel))+
    split()+overhead(91,74,182).repeat(2)+
    halo(166,53,31,green)+halo(91,127,19,ink)+dot(16,53,8,"none",gold,1.4)+
    path("M17 45L32 28H77",gold,1.25)+txt(54,22,"Dark",gold,16)+
    box(201,75,124,60,slate,steel,2)+
    many(3,i=>line(227+i*32,76,227+i*32,134,edge,1.2))+
    river("M202 108Q224 127 239 117T271 94Q291 81 323 111",3)+
    runwayIcon(231,93,38,dim)+runwayIcon(300,114,0,dim)+
    path("M267 42L285 61 270 130 205 84Z","none",0,"#ffdc813c")+
    group(torch,303,26,-37)+halo(273,49,20,gold);
}
function airQuality(){
  // Flow paths indicate the sources. The gases themselves are invisible.
  const stream=(x,y,d)=>many(3,i=>path(`M${x+i*13} ${y}q${d*10} -11 0 -19t0 -20`,i===1?gold:steel,1.6));
  return split()+txt(90,25,"Heater",ink)+txt(270,25,"Dry ice",ink)+
    box(26,56,120,65,slate,metal,17)+box(30,60,112,57,shadow,edge,13)+
    path("M8 66H34M138 66H161",steel,14)+path("M8 66H161",slate,11)+
    path("M8 95H76M76 95H146Q159 95 159 109V131",metal,16)+
    path("M8 95H146Q159 95 159 109V131","#4a2c26",13)+
    box(42,77,88,32,"#633c30",metal,9)+
    many(4,i=>line(48+6*i,80,48+6*i,106,"#b97952",1.3))+
    path("M82 77L89 83 79 88 90 97",red,2.2)+
    arrow(10,66,49,66,blue,1.7,5)+arrow(112,66,167,66,gold,1.8,5)+
    many(5,i=>dot(85+i*4,86-5*i,1.5,red))+
    txt(78,141,"Crack",gold,15)+path("M86 126V100",gold,1.2)+dot(86,99,2.1,gold)+
    path("M205 88L230 74H332L312 88Z",metal,1.1,"#1c334b")+
    many(4,i=>box(227+19*i,74+i%2*4,17,14,"#3d6a87",metal,2))+
    path("M312 88L332 74V113L312 128Z",steel,1.3,"#112233")+
    box(205,88,107,40,slate,metal,2)+line(207,95,311,95,steel)+box(248,92,20,10,shadow,steel,1)+
    stream(244,76,1);
}

function deadline(){
  return ridges(106,44)+pavement(106,44)+sock(108,108,.9)+
    profile(40,81,.84,{headset:true})+
    path("M94 13H343Q350 13 350 19V56Q350 62 343 62H122L90 81 98 62H94Q88 62 88 56V19Q88 13 94 13Z",steel,1.2,slate)+
    txt(220,44,"We promised to be there.",ink,16)+
    clock(308,109,1,3,50)+txt(206,124,"Due at 4",gold);
}
function detour(){
  return hills(202,0,1.13,14)+hills(290,15,1.2,-18)+
    river("M120 -1Q167 10 156 42T191 83Q200 117 248 158")+
    road("M-10 103Q70 132 164 120T262 104L362 111",2)+town(201,112,.55,15)+
    line(27,99,291,39,dim,1.5,"6 4")+runwayIcon(291,39,33,metal)+
    path("M29 99L111 77Q131 73 153 87L296 111",gold,2)+
    overhead(128,78,58,105)+runwayIcon(297,111,54,gold)+
    txt(229,30,"Ridge",metal)+txt(257,140,"14 min more",gold)+
    txt(68,29,"Divert",ink);
}
function newRoute(){
  const gps=avionics(
    path("M-42 -20H21V20H-42Z",edge)+
    txt(-13,-8,"Direct",metal,10)+box(-38,-1,53,16,"#3c3124",gold,2)+
    txt(-12,11,"_ _ _ _",gold,10),99,85,1.64);
  return ridges(104,47)+box(0,104,360,46,field,"none",0)+
    many(13,i=>pine(190+i*14,103,.3+i%4*.16))+
    valleyStrip(287,105,144,false,64)+hangar(211,112,1.25)+sock(328,117,.65)+
    aircraft(246,51,77,0,false).repeat(2)+
    gps+txt(96,18,"Route change",ink,16)+txt(269,22,"Clear skies",blue,16);
}
function options(closed){
  const land=river("M170 -3C224 34 126 85 108 157",5)+hills(23,130,.61,37)+
    town(103,81,.5,-15)+road("M0 93L89 70Q126 65 187 100T300 92L360 102")+
    hills(320,65,.62,20);
  const x=closed?202:292;
  return land+
    line(85,68,x,50,metal,1.6,"5 4")+
    line(85,68,248,112,blue,1.6,"5 4")+
    overhead(75,70,54,92)+
    (closed?cloud(318,40,1.1)+cloud(330,62,1.1):cloud(268,51,1.29)+cloud(322,52,1.28))+
    runwayIcon(x,50,70,closed?red:metal,12)+
    (closed?path("M191 39L213 61M191 61L213 39",red,2.4):"")+
    box(x-57,3,114,25,bg)+txt(x,22,closed?"Closed":"Low cloud",closed?red:ink)+
    runwayIcon(248,112,15,blue,12)+txt(247,143,closed?"Open":"Alternate",blue)+
    (closed?txt(69,25,"Nearer",gold)+path("M103 21L158 43",gold,1.1):txt(221,68,"Home",gold)+line(247,63,275,55,gold));
}
function scud(){
  // Let terrain and towers disappear into the ceiling before the road.
  // Trees, linework and dashed paint scale together as distance increases.
  return ridges(86,77)+box(0,86,360,64,field,"none",0)+roadView(86,150,172,-55,5,79)+
    path("M0 66L28 58 77 76 109 75 150 88L0 109ZM360 72L305 59 241 74 190 90 360 117Z",edge,1,"#19313c")+
    many(17,i=>pine(46+i*6.6,99-i*.66,.95-i*.037))+
    many(17,i=>pine(208+i*8.8,91+i*1.7,.43+i*.054))+
    mast(220,100,1.38)+mast(292,125,3.07)+
    path("M236 80L292 34 346 95",steel,.94)+
    layer(-12,48,386,119)+
    path("M0 43H360V55Q280 38 225 55T68 50L0 61Z","none",0,"#899eaf25")+
    halo(220,58.6,12,red)+txt(91,27,"Low ceiling",ink);
}
function passenger(){
  return ridges(83,38)+box(0,83,360,67,field,"none",0)+valleyStrip(154,84,157,false,96)+
    hangar(193,93,1.13)+hangar(232,94,.7)+many(8,i=>pine(266+i*13,94+i*4,.75+i*.14))+
    aircraft(288,63,72,-2,false).repeat(2)+
    path("M5 0L39 0 111 150H82Z",edge,1,slate)+
    profile(47,104,.68,{headset:true})+
    line(83,81,251,66,gold,1.45,"4 5")+dot(251,66,2.7,gold)+
    txt(266,30,"Traffic",gold)+path("M265 34L279 49",gold,1);
}
function workload(){
  return plate(9,9,151,132)+dot(84,75,61,shadow,metal,1.4)+dot(84,75,55,"#234260",edge)+
    path("M33 55H135A55 55 0 1 1 33 55Z",edge,1,"#674432")+
    line(33,55,135,55,ink,1.7)+
    many(4,i=>line(75-(i%2)*8,65+i*10,93+(i%2)*8,65+i*10,ink,1.3))+
    path("M36 76H64L66 82 M132 76H104L102 82",shadow,6)+
    path("M36 76H64L66 82 M132 76H104L102 82",gold,3)+dot(84,76,4,gold,bg,1.6)+
    avionics(txt(-11,-8,"COM 1",dim,11)+txt(-11,8,"118.700",ink,11)+
      path("M-38 16H16",edge)+txt(-11,25,"RX",green,9),263,76,1.55)+
    txt(263,143,"Tower calling",gold,15);
}
function shortNight(){
  return many(23,i=>dot(7+(i*59)%120,(13+i*41)%139,.84,steel))+
    dot(34,32,16,metal)+dot(42,26,15,bg)+
    profile(60,83,.81,{tied:true})+
    clock(147,58,1.09,5,30)+txt(147,124,"3 h sleep",gold,16)+
    box(209,13,141,122,slate,steel)+txt(280,41,"Briefing",ink)+
    many(16,i=>line(227+i*7,75-(4*i)%11,227+i*7,79+(i*7)%9,i<5?gold:steel,2.5))+
    path("M288 103L272 113 288 123ZM272 103L256 113 272 123Z",gold,1,gold);
}
function inactive(){
  return ridges(98,28)+pavement(98,52)+
    sock(29,101,1.27)+`<ellipse cx="98" cy="128" rx="44" ry="3.5" fill="#080d16"/>`+tailView(98,110,0,.48)+
    txt(89,24,"9 kt across",ink)+
    box(186,14,166,118,shadow,metal)+many(6,i=>line(180,26+i*18,193,26+i*18,metal,2.1))+
    txt(270,43,"My limit 11 kt",gold,16)+line(202,56,341,56,edge)+
    txt(270,84,"Last flight",dim,16)+txt(270,111,"2 months ago",ink,17);
}
function runways(){
  const strip=(x,y,w,h)=>box(x,y,w,h,slate,steel,.8);
  return strip(13,61,235,28)+strip(165,9,28,132)+
    path("M165 61H193V89H165Z","none",0,slate)+
    line(49,75,215,75,metal,1.4,"9 6")+line(179,37,179,112,metal,1.4,"7 6")+
    paintNumber("9",21,75,90,.31,ink)+paintNumber("27",240,75,-90,.31,ink)+
    paintNumber("36",179,136,0,.31,ink)+paintNumber("18",179,14,180,.31,ink)+
    txt(77,45,"3,600 ft",blue,17)+txt(264,126,"2,000 ft",gold,17)+
    line(211,120,195,120,gold,1.2)+
    arrow(288,41,288,90,gold,2.65,9)+txt(288,26,"13 kt",gold);
}

const cases={
  "gl16/pave":[deadline,"A passenger says they promised to arrive by four. It is already ten to four."],
  "gl16/three":[detour,"The airplane is turning away from the ridge. The diversion adds 14 minutes."],
  "gl16/p5":[newRoute,"The new destination is in the clear. The pilot has an empty GPS entry field and crossing traffic outside."],
  "gl16/decide":[()=>options(false),"Low clouds cover the home airport. An alternate is in the clear."],
  "gl16/pit":[scud,"The road remains visible. A distant obstruction light is below the cloud base. A closer tower reaches into it."],
  "gl16/sa":[passenger,"The passenger sees another airplane crossing from the right on final."],
  "gl16/work":[workload,"The artificial horizon is above the airplane symbol as a call comes in on COM 1."],
  "ad1/fit":[shortNight,"After three hours of sleep you are rewinding the same part of the weather briefing."],
  "ad1/pave":[inactive,"The crosswind is 9 knots. Your usual personal limit is 11 knots. Your last flight was two months ago."],
  "ad2/p3":[runways,"Wind is from the north at 13 knots. Runway 9 is 3,600 feet long. Runway 36 is 2,000 feet."],
  "ad2/dec":[()=>options(true),"Cloud blocks the route home. The nearer airport is closed and a more distant runway is open."],
  "em1/fly":[glide,"At the same indicated airspeed the headwind path hits the ground short of the field. The still-air path reaches it."],
  "fl8/stab":[beforeLanding,"A fixed-gear 172S beside the undercarriage and propeller prompts in GUMPS."],
  "gl14/wind":[cards,"The two deviation cards show STEER 087 and STEER 094 for the same 090-degree magnetic heading."],
  "gl14/lost":[reception,"A ridge lies between the airplane and a radio site. There’s a low cloud layer above the airplane."],
  "gl15/equip":[positionLights,"A working flashlight illuminates a chart. The left wingtip light is dark. The right and tail lights are lit."],
  "gl17/types":[airQuality,"A crack near the cabin heat path and dry ice in a cooler are two sources of invisible gas. Lines represent the gas moving."],
  "gl1/handprop":[ignition,"The propeller is still. The ignition is OFF, the key is out and the battery is flat."],
  "gl1/runup":[trim,"The trim pointer is outside the green takeoff band."],
  "rg1/elig":[paperwork,"Your student pilot certificate and a solo endorsement signed 94 days ago."],
  "rg1/lim":[limit,"Visibility is four statute miles. The instructor wrote a minimum of five in your logbook."],
  "rg2/docs":[covers,"The inlet covers on this 172S are installed. The air outside is 26 degrees Fahrenheit. The placard calls for removal above 20."],
  "rg2/insp":[instruction,"Two paid lessons. The school supplies the first airplane and the instructor. The student owns the other airplane."],
  "rg3/eq":[gear,"Fixed gear stays exposed. Retractable gear can fold into the wing."],
  "rg3/pre":[shortened,"A notice closes the last 750 feet of the home runway. Its published length is 3,000 feet."]
};

export function openingScene(key){
  if(!Object.hasOwn(cases,key))return;
  const [draw,alt]=cases[key];
  const picture=s("svg",{class:"mn-case",role:"img","aria-label":alt,viewBox:"0 0 360 150"});
  picture.innerHTML=box(0,0,360,150,bg)+`<g opacity=".46">${grid(0,0,360,150,18,8)}</g>`+draw();
  return picture;
}
