// Small training exhibits. Labels are deliberately repeated in the
// selectable evidence text, including units and the time of observations.
import { ink, dim, gold, blue, green, red, bg, line, path, group, dot, box, many, label, arrow, plane } from "./plot.js?v=dacae2cad9";
import { aircraft, onRamp, overhead, tailView, steel, edge, metal, shadow, pine, mast, hangar, halo, ridges, compass, bracket } from "./drafting.js?v=dacae2cad9";
import { layer, cumulus, strip, drop, snow } from "./weather-art.js?v=dacae2cad9";
import { nightTaxi } from "./airport-art.js?v=dacae2cad9";
import { attitude, modesDisplay, nightWindow, plumbing, screw } from "./instrument-art.js?v=dacae2cad9";
import { mapBackground, lake, town, river, road, hills, runwayIcon } from "./map-ink.js?v=dacae2cad9";

export const exhibit=(body,h=140)=>`<svg viewBox="0 0 360 ${h}" aria-hidden="true" focusable="false">${body}</svg>`;
function seat(x,y,pair,color) {
  const person=(dx,v,f)=>dot(x+dx,y+v,4,f,shadow,.75)+path(`M${x+dx-5} ${y+v+13}v-6q6-6 10 0v6Z`,shadow,.6,f);
  return (pair?person(6,-2,steel):"")+person(0,1,color);
}
function suitcase(x,y,z=1) {
  return group(path("M-6 -8V-13H6V-8",gold,1.6)+box(-14,-8,28,20,"#45361f",gold,3)+
    path("M-9 -7V11M9 -7V11M-13 0H14M-2 -2H2V2H-2Z",gold,.95),x,y,0,z);
}
function balance(rear=325,bags=70) {
  const bag=bags?suitcase(199,67,.69):box(188,59,21,17,"#101825",steel,3);
  return line(13,100,344,100,edge,1)+
    line(102,12,102,101,steel,1,"4 4")+label(93,20,"Datum",dim,"end",13)+
    aircraft(184,54,301,0,false)+seat(136,54,true,blue)+seat(168,54,rear>200,gold)+bag+
    path("M134 73L105 112H28",blue,.95)+label(55,128,"Front",blue,"middle",14)+
    path("M168 73V111",gold,1.3)+label(167,128,"Rear",gold,"middle",14)+
    path("M200 77L222 112H319",bags?gold:steel,1)+label(275,128,bags?"Bags":"No bags",bags?gold:dim,"middle",14);
}
function obstacle(avail) {
  return ridges(107,50)+hangar(36,103,.9)+hangar(64,103,1.1)+
    many(6,i=>pine(298+10*i,106,1.94+(i%4)*.14,steel,"#142737"))+
    line(14,106,350,106,edge,1.1)+box(27,104,267,4,steel,"none",0)+
    many(11,i=>dot(33+i*25,104,1.6,i?ink:green))+
    path("M35 102H129Q148 102 169 94L319 42",gold,1.6)+
    aircraft(202,70,98,13)+path("M27 115v8m0 -4H294m0 -4v8",metal,1)+
    label(161,136,avail.toLocaleString("en-US")+" ft available",ink,"middle",13)+
    label(309,31,"50 ft",gold)+arrow(311,36,311,53,gold,1.5,5);
}
function bases(low=16) {
  const y=86-low*2;
  return strip(122)+layer(1,y,358,24)+line(115,y+3,115,98,blue,1.6)+
    path(`M110 ${y+8}l5 -5 5 5M110 94l5 5 5 -5`,blue,1.4)+
    label(123,(y+108)/2,"BKN0"+low,ink,"start")+hangar(242,122,.8)+
    line(4,134,355,134,steel,1,"6 3");
}

function record(tag) {
  return compass(122,70,93)+overhead(118,69,176,-24)+
     path("M126 66L195 34H215",gold,1.2)+dot(126,66,2.4,gold)+
     label(227,40,tag,gold,"start",18)+
     line(226,56,332,56,edge)+label(227,77,"W & B",metal,"start",16)+
     label(227,101,"RECORD",dim,"start",14)+bracket(210,12,136,110,8,steel);
}
function fuelFace(x,y,v,tag) {
  const g=dot(0,0,46,"#0b121f",steel,1.2)+dot(0,0,42,"#101c2c",edge,.8)+
    many(17,i=>group(line(0,-39,0,i%4?-35:-31,i%4?steel:metal,1),0,0,i*15-120))+
    label(-23,23,"E",dim,"middle",11)+label(24,23,"F",dim,"middle",11)+
    label(0,-12,tag,metal,"middle",12)+label(0,25,"FUEL",steel,"middle",10)+
    group(path("M0 -36L2 -4 0 7 -2 -4Z",gold,1,gold),0,0,-120+240*v)+dot(0,0,3.5,shadow,steel);
  return group(g,x,y);
}
function tanks(initial=28) {
  return box(10,12,340,116,"#152436",steel,9)+
    many(4,i=>screw(i%2?342:18,i<2?19:121,2.5))+
    fuelFace(79,69,initial/40,"L")+fuelFace(281,69,initial/40,"R")+
    box(137,32,86,74,shadow,steel,5)+label(180,51,"USABLE",dim,"middle",12)+
    label(180,77,initial.toFixed(1),gold,"middle",23)+label(180,97,"US GAL",dim,"middle",12);
}
function stopwatch(mins) {
  const d=dot(0,0,52,"#20334b",metal,1.35)+dot(0,0,49,"#0a1522",edge,1)+
    many(60,i=>group(line(0,-46,0,-(i%5?43:38),i%5?steel:ink,1.25),0,0,i*6))+
    label(0,-27,"60",ink,"middle",12)+label(-29,4,"45",ink,"middle",12)+
    label(0,33,"30",ink,"middle",12)+label(29,4,"15",ink,"middle",12)+
    box(-9,-63,18,9,edge,metal,1)+path("M-6 -53H6M24 -45L28 -52 38 -46 33 -40",metal,1,steel)+
    group(line(0,-43,0,8,gold,1.5)+dot(0,0,3,shadow,metal),0,0,mins*6);
  return group(mapBackground(4),0,-25)+line(36,95,210,54,gold,2,"5 4")+
    runwayIcon(36,95,28)+plane(155,66,77)+group(d,279,74);
}
function high(pass=7200,kind="high") {
  const scene=ridges(128,65)+
    path("M5 126L53 113 90 102 110 94 154 99 168 94 204 88 246 48 260 58 284 55 310 46 342 33 358 42V128H6Z",steel,1,"#203550")+
    path("M148 127L214 95 246 48 231 87 246 78 258 98 279 95 310 46 289 98 316 67 342 33 353 80 338 71 320 112 335 116L346 127Z",edge,.95,"#192e48")+
    path("M215 78L246 48 260 58 284 55 310 46 342 33 358 42 342 39 335 50 331 47 321 55 312 52 292 63 279 62 253 68 245 59 225 75Z",metal,.8,"#7391a9")+
    path("M0 113L14 108 57 120 95 115 134 120 161 117 230 122 276 105 302 116 352 89 360 95V140H0Z",edge,1,"#112036")+
    many(53,i=>pine((i*29.2+i*i)%362,126+(i*13)%18,.3+.081*((i*13)%11),i%3?edge:steel))+
    line(272,56,272,87,metal,1.4)+label(272,102,pass.toLocaleString("en-US")+" ft",ink);
  return scene+(kind==="cloud"?cumulus(247,69,1.18)+cumulus(315,61,1.3):
    kind==="sink"?many(3,i=>arrow(232+i*30,10,232+i*30,36+(i%2)*7,red,1.6)):
    many(3,i=>path(`M${20+i*17} 90q-5 -5 0 -10t0 -10`,gold,1.2)))+
    aircraft(114,46,118,kind==="high"?11:0);
}

function entrance(on=true) {
  const lights=[69,77,82,88,96,108,123,140];
  return group(nightTaxi(9,false)+lights.map((y,n)=>{
    const x=179-y*.046,c="#ff463b",size=5+.145*(y-69);
    return dot(x,y,size*.24,shadow,edge,.4)+(on?halo(x,y,size,c)+halo(x,y,size*.76,c):"");
  }).join(""),0,-14);
}
function radio(freq=121.7) {
  const knob=(x,y)=>group(dot(0,0,20,"#142234",steel,1.3)+
    many(16,i=>group(line(0,-19,0,-16,metal,1.2),0,0,i*22.5))+
    dot(0,0,13,shadow,metal,1.35)+line(5,-5,9,-9,gold,2.4),x,y);
  return box(9,14,342,110,"#17283b",steel,7)+
    many(4,i=>screw(i%2?342:18,i<2?23:115,2.6))+
    box(78,26,202,86,"#08131c",edge,5)+
    line(84,55,274,55,edge)+label(92,45,"COM 1",dim,"start",14)+
    label(266,45,"RX",green,"end",14)+halo(235,40,12,green)+
    label(178,94,Number(freq).toFixed(3),green,"middle",34)+
    knob(45,67)+knob(315,67)+label(45,105,"VOL",dim,"middle",12)+label(315,105,"TUNE",dim,"middle",12);
}
function taxiPlan(position) {
  const t="#ffd05b";
  const ways="M43 160H172V14H294M86 160V14H172M172 57H294";
  const parked={
    hold:[172,133,0], north:[172,59,0], Delta:[245,14,90], Echo:[245,57,90]
  }[position]||[47,162,90];
  return box(7,7,346,186,"#0e1b29",edge,6)+
    path(ways,"#465567",13)+path(ways,"#142b43",11)+path(ways,t,1.2)+
    box(12,82,333,22,"#344251",metal,1)+box(282,4,24,192,"#344251",metal,1)+
    line(43,93,279,93,ink,1,"9 6")+line(294,30,294,172,ink,1,"9 6")+
    label(27,98,"9",ink)+label(327,98,"27",ink)+label(294,21,"18",ink)+label(294,191,"36",ink)+
    (position?path("M78 119L93 134M78 134L93 119",red,3):"")+
    box(21,141,40,39,"#23384a",steel,3)+hangar(26,152,.84)+
    many(2,k=>many(4,i=>line(78+k*86,110+2*i,94+k*86,110+2*i,gold,1,i<2?"3 2":"")))+
    many(2,k=>many(4,i=>line(78+k*86,71+2*i,94+k*86,71+2*i,gold,1,i<2?"":"3 2")))+
    many(2,k=>many(4,i=>line(261+2*i,6+43*k,261+2*i,22+43*k,gold,1,i<2?"":"3 2")))+
    [["A",73,54],["B",155,52],["C",116,178],["D",202,31],["E",232,44]].map(([v,x,y])=>
       box(x-10,y-9,20,18,shadow,gold,2)+label(x,y+5,v,t,"middle",14)).join("")+
    plane(...parked,.65)+
    label(42,193,"RAMP",dim,"middle",12)+label(228,175,"N",dim,"middle",13)+arrow(228,158,228,127,metal,1.2,6);
}
function gauge(side) {
  return box(12,10,336,118,"#132238",edge,7)+
    fuelFace(92,69,side==="Left"?0:.75,"L")+fuelFace(268,69,side==="Right"?0:.75,"R")+
    line(171,28,171,109,edge)+line(189,28,189,109,edge)+
    screw(180,38)+screw(180,99);
}
function handFly(deg) {
  return compass(92,71,65,10,true)+plane(92,71,deg,1.52)+
    label(181,80,String(deg).padStart(3,"0")+"°",gold,"middle",19)+
    attitude(271,71,0,62);
}

// The indications are the first clue. Show the plumbing separately, with
// both pressure sources intact until the student has made a diagnosis.
function altitudePanel(alt) {
  const readout=(x,name)=>box(x,26,99,88,"#081421",edge,4)+
    label(x+50,48,name,dim,"middle",13)+label(x+50,80,fmtAltitude,ink,"middle",24)+
    label(x+50,102,"ft",dim,"middle",13);
  const fmtAltitude=alt.toLocaleString("en-US");
  return box(8,10,344,120,"#172837",steel,8)+
    many(4,i=>screw(i%2?343:17,i<2?19:121,2.5))+
    readout(22,"PRIMARY")+readout(128,"STANDBY")+
    dot(286,70,47,bg,steel)+many(21,i=>group(line(0,-43,0,i%5?-39:-34,metal,1.4),286,70,-220+i*13))+
    label(286,57,"VSI",dim,"middle",14)+label(286,93,"ft/min",dim,"middle",12)+
    label(260,74,"0",ink,"middle",12)+line(265,70,293,70,gold,2)+dot(286,70,3,gold);
}
function pressureLines() {
  const unit=(x,name)=>box(x,94,76,36,"#101f31",steel,4)+label(x+38,117,name,ink,"middle",14);
  return label(18,27,"STATIC",blue,"start",15)+label(341,27,"PITOT",gold,"end",15)+
    path("M49 35V58H303V94M49 58V94M136 58V94M223 58V94",blue,2)+
    many(3,i=>dot(49+i*87,58,3,blue))+
    path("M319 35V94",gold,2)+
    unit(11,"ALT 1")+unit(98,"ALT 2")+unit(185,"VSI")+unit(272,"ASI");
}

// Looking north across a divided highway. The two silos and the rail
// crossing make a distinctive group of landmarks even without a map pin.
function crossing() {
  const water="M175 -5C177 16 161 13 161 34S192 56 158 80Q115 118 160 144";
  const truss=(x,y,w,h)=>group(
    path(`M0 5H${w}V9H0Z`,steel,.9,"#182433")+
    many(4,i=>line(w*(i+.5)/4,9,w*(i+.5)/4,h+1,steel,2))+
    path(`M0 4L${w/5} ${-h}H${w*4/5}L${w} 4Z`,metal,1.55,"#283c4c")+
    many(3,i=>path(`M${w*(i+1)/5} ${-h}v${h+4}l${w/5} -${h+4}`,metal,.9))+
    line(w*.8,-h,w*.8,4,metal,.95),x,y);
  const silo=(x,y,z)=>group(
    path("M0 0Q5 3 11 0V-14H0Z",metal,.85,"#4b627e")+
    path("M2 -13V0M8 -13V0M4 -13V0",steel,.82)+
    path("M0 -14L5 -19 11 -14Q5 -11 0 -14Z",ink,.9,steel)+
    path("M11 -12H14V-2H11M11 -9H14M11 -6H14",dim,.8),x,y,0,z);
  const rows="M-9 1L44 19 53 43 128 45 115 8M1 83L90 94 110 135M221 3L245 42 360 19M238 121L297 74 361 99M276 26L279 51M334 81L288 138M10 53L87 8M2 116L76 101";
  return box(0,0,360,140,"#142739","none",0)+
    path("M0 0L49 7 28 40 0 43M203 7L288 0 245 47 218 49ZM223 112L286 79 340 114 326 140 240 140Z","#41535b",1,"#213b42")+
    path(rows,edge,1.2)+many(15,i=>line(250+3*i,41-.6*i,282+3*i,7-.3*i,edge,.9))+
    many(17,i=>line(19+3*i,109-i*.4,51+3*i,141-i*.4,edge,.8))+
    river(water,47)+path("M176 1Q173 21 160 28M145 58L157 63M149 99Q128 115 147 126M162 103L153 115",steel,.9)+
    hangar(68,36,.87)+silo(101,34,.94)+silo(114,36,1.2)+
    many(48,i=>pine(i%2?244+((i*47)%116):5+((i*43)%97),i>25?90+((i*23)%33):23+((i*13)%36),.28+.032*(i%5),i%3?steel:edge))+
    road("M-5 65L71 64 111 57 230 57 315 74 367 74",4.3)+
    road("M-5 73L71 72 111 65 230 65 314 82 367 82",4.3)+
    path("M130 68L211 68 229 83 151 83Z","none",0,"#06111f69")+
    truss(124,58,92,12)+
    path("M-2 145L101 108H180L287 132 361 119",steel,2)+
    many(8,i=>line(193+9*i,108+i*2,192+9*i,114+i*2,steel,.95))+
    truss(99,104,77,8);
}
function gpsPair(west,off) {
  const screen=(x,tablet)=>{
    const X=79+(west?1:-1)*(19+off*5);
    const land=hills(119,35,.31,22)+town(36,30,.35)+
      river("M76 9Q66 32 78 49T56 88",6)+
      road("M10 60L47 51H112L146 60",3)+
      line(65,47,93,47,ink,1.35)+line(65,55,93,55,ink,1.35)+
      line(20,51,140,51,"#d986ce",1.4)+plane(X,51,west?270:90,.8);
    return group(box(0,0,158,100,tablet?shadow:"#142235",steel,tablet?12:5)+
      box(7,7,144,86,"#0e1c2f",edge,4)+land+
      box(13,11,54,18,bg,steel,3)+label(40,24,tablet?"TABLET":"PANEL",ink,"middle",12)+
      (tablet?line(57,96,100,96,dim,1.75):many(4,i=>screw(i%2?153:5,i>1?95:5,1.6))),x,57);
  };
  return box(123,7,114,28,shadow,gold,4)+label(180,26,"GPS 1",gold)+
    path("M180 35V46H91V57M180 46H269V57",gold,1.5)+dot(180,46,3.3,gold)+
    screen(12,false)+screen(190,true);
}
function boundary(west=false,rim=14,released=false) {
  // Track-up schematic with a common distance scale on the direct leg.
  const s=9,x=38,bravo=x+6*s,c=x+(rim+5)*s;
  const field=hills(317,30,.7,-20)+town(90,14,.84,12)+lake(270,120,.9)+
    road("M-4 61L78 23 90 -2M36 125H171L225 109 330 121")+river("M163 -4Q174 26 151 52T173 117L166 141",3)+
    box(bravo,6,350-bravo,128,"#449bff20","#6fb0ed",.5)+
    label(bravo+11,25,"B",blue,"start",17)+
    line(bravo+36,20,bravo+65,20,blue,1.1)+
    label(bravo+50,18,"100",blue,"middle",12)+label(bravo+50,33,"20",blue,"middle",12)+
    (released?"":dot(c,71,s*5,"#fc6b471b",red,1.8)+
    many(30,i=>group(line(0,-44,-3,-39,red+"80",1),c,71,12*i))+
    label(c,62,"TFR",red,"middle",16)+dot(c,71,3,red)+
    label(c,93,"5 NM",red,"middle",13))+
    line(x,71,337,71,gold,1.7,"6 3")+plane(x,71,90,.84)+
    line(x,89,32,125,blue,1.5,"5 3")+
    label(35,42,"Gate",ink)+label(320,56,west?"W":"E",metal)+
    path(`M${x} 118v8m0 -4H${bravo}m0 -4v8`,ink,1.2)+
    box(x+6,113,42,18,bg)+label(x+27,127,"6 NM",ink,"middle",13);
  return field;
}



function echo(x,y,a,z) {
  const d="M-43 -8L-35 -12 -36 -18 -27 -16 -21 -24 -15 -22 -4 -36 6 -29 10 -31 17 -19 27 -21 33 -17 35 -11 46 -5 41 6 35 6 36 11 31 16 27 18 22 26 16 23 12 31 0 26 -6 28 -20 21 -19 13 -31 15 -32 9 -42 4Z";
  return group(["#2d726b","#60aa75","#e5be56","#de804a","#e84d54","#972244"].map((c,i)=>
    group(path(d,c,.9,c),0,-1,i*8,1-.153*i)).join(""),x,y,a,z);
}
function echoes(gap=28,issued="") {
  return box(4,5,352,160,"#111f2b",steel,7)+
    town(35,88,.64,6)+lake(287,101,1.4,31)+hills(76,46,.6,23)+
    river("M248 6Q291 22 259 49T292 96Q329 139 318 162",2)+
    road("M18 136L36 88 89 67 98 6M30 30L165 66 283 26 344 16")+
    many(2,i=>dot(86,87,36+32*i,"none",edge,.8))+
    echo(218,51-gap*.34,12,.91)+echo(203,122+gap*.43,-12,.87)+
    echo(268,132,23,.85)+echo(161,32,18,.61)+
    line(82,86,334,86,ink,1.4,"5 4")+plane(75,86,90,.86)+runwayIcon(332,86,40)+
    box(10,11,105,23,shadow,steel,3)+label(62,27,"RADAR "+issued,ink,"middle",13)+
    box(17,128,104,28,shadow,edge,4)+many(5,i=>box(25+i*18,136,17,10,["#2d726b","#60aa75","#e5be56","#de804a","#e84d54"][i],"none",.4))+
    path(`M239 ${86-gap*.55}h6m-3 0v${gap*1.1}m-3 0h6`,ink,1.2)+
    box(179,75,57,22,shadow,gold,3)+label(207,91,gap+" NM",gold,"middle",13);
}
function anvil() {
  const gray="#819cbd";
  return ridges(134,33)+
    many(55,i=>{
      const y=68+(i*13)%42,x=115+(i*31)%215;
      return line(x,y,x-10,y+20,edge+(i%2?"5a":"9f"),1.3);
    })+
    path("M116 73Q115 59 138 56L105 38Q69 34 57 15Q70 10 92 15L124 13 160 18Q179 -2 197 14L227 16 262 14 280 12 315 16Q338 13 358 20Q340 34 304 36L280 55Q320 69 305 79Z",metal,1.25,"#3a516e")+
    path("M63 20Q98 32 121 27T173 31L204 25 263 31 296 27 346 25 295 37 258 57H157L127 36Z",steel,1,"#2a405b")+
    path("M95 20H143M141 22H203M260 20H302M308 23H338M121 31L167 43M203 26L191 39M280 29L265 42",gray,.95)+
    cumulus(181,78,1.61,true)+cumulus(276,80,1.34,true)+
    cumulus(113,85,.93,true)+cumulus(229,84,1.13,true)+
    path("M196 84L177 101H189L173 125 206 96H191L202 84",gold,1.15,"#e6b259")+
    many(42,i=>pine((i*59)%360,132+(i*11)%9,.27+.035*(i%10),i%3?edge:steel))+
    aircraft(58,86,99,3,false);
}
function gateProfile(elevation) {
  const sea=153, field=sea-elevation*.1, gate=field-50;
  const measure=(a,b,txt,c)=>line(239,a,239,b,c,1.6)+
    path(`M234 ${a+6}l5 -6 5 6M234 ${b-6}l5 6 5 -6`,c,1.4)+
    label(251,(a+b)/2+5,txt,c,"start",15);
  return box(0,0,360,180,"#081420","none",0)+
    many(38,i=>dot((i*133)%222+4,4+(i*47)%67,.32+i%4*.14,steel))+
    ridges(field+13,37)+
    path(`M0 ${field+11}H112L152 ${field}H360V180H0Z`,edge,1,"#142537")+
    many(14,i=>line((i*63)%94,field+14+i%5*2,(i*63)%94+13,field+14+i%5*2,steel+"80",1))+
    hangar(180,field,.83)+aircraft(69,gate,92)+
    line(152,field,344,field,ink,1.5)+many(8,i=>halo(153+i*10,field-2,5,i?ink:green))+
    line(117,gate,344,gate,gold,1.3,"5 4")+label(151,gate-7,"Gate",gold,"middle",14)+
    line(0,sea,360,sea,blue,1.3,"6 4")+label(16,sea+18,"Mean sea level",blue,"start",14)+
    label(189,field+19,"Field",ink,"middle",14)+
    measure(gate,field,"500 ft",gold)+measure(field,sea,elevation+" ft",blue);
}
function papi(n=2) {
  const horizon=58;
  const lamp=(x,y,r,c)=>halo(x,y,r,c)+dot(x,y,.16*r,c);
  const row=many(11,i=>{
    const f=(i/10)**1.86,y=horizon+1+46*f,x=12+55*f;
    const c=i===0?"#ff5e52":i>7?"#fff6dd":"#fffef7";
    return lamp(193-x,y,4.5+5*f,c)+lamp(193+x,y,4.5+5*f,c);
  });
  const approach=many(4,i=>{
    const x=70+i*12,c=i<4-n?"#fffaff":"#ff423d";
    return box(x-4,89,8,4,"#293346",steel,.45)+halo(x,89,16,c)+lamp(x,89,13,c);
  });
  return box(0,0,360,140,"#071222","none",0)+
    many(55,i=>dot((i*133)%354+4,3+(i*47)%45,.3+.16*(i%4),i%3?steel:dim))+
    ridges(64,24)+box(0,58,360,82,"#0a1423","none",0)+
    many(96,i=>{const x=(i*103)%359,y=55+(i*89+i*i)%12;
      return x>145&&x<231?"":halo(x,y,2+(i%5),"#ffbd68");})+
    mast(311,65,.74)+hangar(265,69,.49)+hangar(281,70,.71)+
    path("M-1 86L46 104 101 101 126 111 221 116 294 102 361 90V140H0Z",edge,.85,"#0e1e31")+
    many(58,i=>{const x=(i*109)%356,y=116+(i*41)%26;return line(x,y,x+3+i%12,y,"#47638869",.7);})+
    path("M181 59L205 59 260 105H126Z",edge,1,"#16202d")+
    many(6,i=>line(193,62+i*i*1.31,193,63+i*i*1.31+i*.66,metal,.85+i*.21))+
    many(14,i=>line(144+i*7.55,98,148+i*6.97,94,dim,2.8))+
    row+many(13,i=>lamp(126+i*134/12,105,8.7,"#5cffad"))+approach+
    many(4,i=>line(70+12*i,122+i*2,72+i*12,122+i*2,i<4-n?"#fffaff38":"#fb736c38",1.2));
}
function ice() {
  const glaze="M60 110Q24 101 35 73L33 68 42 66 43 58 52 60 60 52 69 54 75 49 79 51 96 44 121 43 153 44 115 46 87 57 64 67Q43 78 52 94L74 106 91 111 61 110";
  const foil="M39 86C39 48 124 33 229 59L336 91Q266 87 173 100C95 110 39 116 39 86Z";
  return many(26,i=>drop(9+(i*93)%343,10+(i*39)%111,.56+.08*(i%6),i%4?steel:blue))+
    path(foil,metal,1.45,"#1c344d")+
    path("M45 84Q120 65 195 78L335 91M90 55V106M150 48V102M229 59V94M262 69L259 92",steel,.86)+
    [110,180,206].map((x,i)=>`<ellipse cx="${x}" cy="${76+i}" rx="${10-i*2}" ry="${19-i*3}" fill="${shadow}" stroke="${steel}"/>`).join("")+
    many(15,i=>dot(76+12*i,72+Math.sin(i*.2)*-3+i*.55,.9,steel))+
    path(glaze,blue,1.55,"#7bbcdcaa")+
    path("M44 87L56 66 78 58 104 47M48 98L62 104 68 102M50 68L70 57M76 57L86 50",ink,1.1)+
    path("M75 54L98 22H163",blue,1.2)+dot(75,54,2.2,ink)+
    box(165,10,112,24,shadow,steel,4)+label(221,27,"Leading edge",ink,"middle",13)+
    line(43,123,335,123,edge,1,"4 4");
}
function clearing() {
  return strip(128)+halo(280,32,43,gold)+dot(280,32,11,"#ffcf73")+
     many(8,i=>group(line(0,-15,0,-23,gold,1.2),280,32,i*45))+
     cumulus(38,57,.84)+cumulus(120,36,.74)+cumulus(238,62,.65)+cumulus(326,52,.56)+
     onRamp(202,128,131,true,true);
}
// The height scale starts at the field. Keep the drop symbols and the
// explanation of phase changes for the review after the decision.
function temperatures(elev,cap,shelf) {
  const level=ft=>164-(ft-elev)*.034;
  const top=level(shelf),bottom=level(cap);
  const band=(y,h,warm,reading)=>box(94,y,257,h,warm?"#382d21":"#112b41",edge,1)+
    label(332,y+h/2+6,reading,warm?gold:blue,"end",18);
  const tick=ft=>line(78,level(ft),351,level(ft),steel,1.2,"5 3")+
    label(70,level(ft)+5,ft.toLocaleString("en-US"),ink,"end",14);
  return label(70,25,"ft MSL",dim,"end",14)+
    band(6,top-6,false,"−6°C")+band(top,bottom-top,true,"+3°C")+band(bottom,164-bottom,false,"−2°C")+
    layer(106,28,133,19)+many(5,i=>snow(120+i*25,43+i%2*6,.8))+
    label(116,(top+bottom)/2+5,"Warm layer",gold,"start",15)+
    hangar(140,164,.88)+pine(113,164,.91)+aircraft(215,151,75,0,false)+
    tick(shelf)+tick(cap)+tick(elev)+label(70,146,"Field",dim,"end",13);
}
function melting() {
  return box(5,5,350,56,"#12273a",edge,3)+box(5,62,350,51,"#382d21","#926638",3)+
    box(5,114,350,60,"#112b41",edge,3)+
    layer(6,34,209,27)+
    many(7,i=>snow(25+i*27,44+i%2*10,.9+i%3*.16))+
    many(6,i=>drop(31+i*32,77+12*(i%2),1.3,gold))+
    many(9,i=>drop(15+i*20,126+(i%2)*10,1.1,blue))+
    pine(24,166,1.12)+pine(54,166,1.42)+hangar(78,166,.86)+line(6,166,205,166,steel,1.2)+
    aircraft(156,154,82,0,false)+
    arrow(210,36,210,146,metal,1.2,6)+
    label(335,26,"−6°C",blue,"end",18)+label(335,46,"Snow",ink,"end",13)+
    label(335,84,"+3°C",gold,"end",18)+label(335,102,"Rain",ink,"end",13)+
    label(335,139,"−2°C",blue,"end",18)+label(335,159,"Liquid drops",ink,"end",13);
}


const diagrams={echoes,anvil,papi,gateProfile,ice,temperatures,melting,clearing,shore:()=>nightWindow(0,11),crossing,gpsPair,boundary,altitudePanel,pressureLines,staticLine:plumbing,entrance,radio,taxiPlan,gauge,handFly,annunciator:modesDisplay,balance,obstacle,bases,record,high,pass:high,tanks,stopwatch};
export function picture(spec) {
  if(!spec)return "";
  const [name,...values]=spec;
  return exhibit(diagrams[name](...values),({shore:205,gateProfile:180,melting:180,temperatures:180,echoes:170,gpsPair:166,staticLine:200,entrance:170,taxiPlan:200,annunciator:200})[name]);
}
export function cover(id) {
  if(id==="panel") return picture(["altitudePanel",3500]);
  if(id==="modes") return exhibit(group(modesDisplay(240,260,false,true),52,0,0,.71));
  if(id==="lights") return exhibit(group(entrance(),0,-27));
  if(id==="records") return picture(["record","N731SQ"]);
  return picture([{night:"papi",weather:"anvil",forecast:"ice",bridge:"crossing",airspace:"boundary",capstone:"radio",payload:"balance",headwind:"tanks",ridge:"high"}[id]]);
}
