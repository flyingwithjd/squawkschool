// Small situation sketches, built from the same orthographic 172S renders
// as the lessons. All numbers and cues are repeated in the accessible text.
// Schematic only. No distances or clearance limits are derived from the art.
import { sampleCup } from "./sample-cup.js?v=c7741bf882";
import { bracket, halo, hangar } from "./drafting.js?v=c7741bf882";
import { instruments } from "./case-instruments.js?v=c7741bf882";
import { esc, h } from "../core/util.js?v=c7741bf882";

const top = new URL("../../assets/skyhawk-overhead.png", import.meta.url).href;
const side = new URL("../../assets/skyhawk-small.png", import.meta.url).href;
const gold = "#ffb346", pale = "#ffe19a", ice = "#c1d6eb", white = "#eff5fc";
const line = "#476079", faint = "#253a51", dark = "#0b1420", red = "#ff907c", mint = "#87dfbb";
const N = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join("");
const group = (x, y, angle, art) => `<g transform="translate(${x} ${y}) rotate(${angle})">${art}</g>`;
const rect = (x, y, w, ht, fill, stroke = "none", r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const dot = (x, y, r, fill, stroke = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const path = (d, stroke = line, w = 1.3, fill = "none", dash = "") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" stroke-dasharray="${dash || "none"}"/>`;
const text = (x, y, v, color = ice, size = 15, anchor = "middle") =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}">${esc(v)}</text>`;
function plane(x,y,w=80,angle=0,profile=false,right=false) {
  const height = w * (profile ? 1/3 : .7);
  const view = `<image href="${profile ? side : top}" x="${-w/2}" y="${-height/2}" width="${w}" height="${height}"/>`;
  return group(x,y,angle,right ? `<g transform="scale(-1 1)">${view}</g>` : view);
}
const arrow = (x, y, a, len, c = gold) => group(x,y,a,
  path(`M0 0H${len}m-9 -6 9 6-9 6`,c,2.6));
const ground = pos => path(`M-8 ${pos}H368`,line,1.4) +
  N(24,i=>path(`M${i*16} ${pos+1}l-10 8`,faint,1.3));

// A small dispatch strip keeps times, readings and limits side by side.
// It deliberately omits the calculation the student needs to make.
function strip(title, a, b) {
  const col = (x,[label,value],c) => text(x,96,value,c,value.length<=8?26:19)+text(x,127,label,ice,14);
  return text(180,32,title,pale,15)+path("M18 50H342 M180 66V133",line,1)+col(91,a,white)+col(269,b,gold);
}
function timeline(left,right,first,last) {
  return path("M44 76H317",ice,1.6)+N(17,i=>path(`M${45+16.8*i} 77v${i%4?6:12}`,line))+
    dot(45,76,6,gold)+dot(315,76,6,dark,gold)+dot(315,76,2.5,pale)+
    text(20,48,left,white,21,"start")+text(340,48,right,gold,21,"end")+
    text(20,120,first,ice,15,"start")+text(340,120,last,ice,15,"end");
}
function taxiway(d) {
  return path(d,"#334963",26)+path(d,"#192a40",24)+path(d,"#e9c45c",1.8);
}
function runway(x, y, width, angle=0) {
  return group(x,y,angle,rect(0,-15,width,30,"#243347","#8295ab",1)+
    path(`M25 0H${width-12}`,white,1.5,"none","10 8")+
    N(6,i=>path(`M5 ${i*4-10}h12`,"#dbeafa",1.6))+
    N(Math.floor(width/17),i=>dot(i*17+7,-15,1.45,white)+dot(i*17+7,15,1.45,white)));
}
function arrival(id,second) {
  const waiting=id==="hold";
  return taxiway("M181 161V53")+runway(141,53,234)+
    path("M-4 53H135",gold,1.6,"none","6 5")+
    path("M169 91H193 M169 87H193",pale,1.6)+path("M169 83H193 M169 79H193",pale,1.5,"none","3 3")+
    (second && waiting?bracket(40,34,48,38,8,gold)+text(64,61,"?",gold,24):plane(64,53,56,90))+plane(181,waiting?122:54,64)+
    text(12,111,waiting ? (second?"3 MI REPORT":"1 MI FINAL") : "SHORT FINAL",gold,15,"start")+
    text(222,waiting?128:102,waiting?"YOU":"OCCUPIED",white,15,"start");
}
function taxi(second) {
  return taxiway("M-10 113H203Q232 113 232 87V34")+runway(124,-12,190,90)+runway(196,34,182)+
    path("M93 102v22 M89 102v22",pale,1.6)+path("M97 102v22 M101 102v22",pale,1.4,"none","3 3")+
    rect(33,63,74,23,"#a23c34","#e7a99b",2)+text(70,80,"18–36",white,16)+
    text(93,28,"18",ice,16)+text(258,82,"RWY 9",white,16,"start")+
    rect(159,126,24,23,dark,gold,2)+text(171,143,"B",gold,17)+
    plane(second?58:39,113,54,90);
}
function jet(x,y) {
  const wing="M6 0L-20 -46L-26 -46L-12 -3Z";
  const half=path(wing,pale,1.3,"#885622")+
    path("M-28 0L-39 -16H-45L-40 0",pale,1.1,"#744721")+
    rect(-7,-21,13,6,"#543918",pale,2)+path("M-21 -43L-7 -3",gold,.8);
  return group(x,y,0,half+`<g transform="scale(1 -1)">${half}</g>`+
    path("M-44 0 Q-32 -5 -19 -5 H23 Q37 -5 42 0 Q37 5 23 5 H-19 Q-32 5 -44 0Z",pale,1.4,"#765228")+
    path("M-37 0H-23M29 -4L33 0 29 4M21 0H-13",pale,1,"none","3 1"));
}
function wake(second) {
  const x=second?260:168;
  return runway(86,78,258)+path("M0 78H80",ice,1,"none","5 6")+
    N(2,i=>path(`M${x-22} ${i?120:36}q-27 ${i?13:-13} -56 0t-57 0t-57 0`,gold,1.5,"none","6 3"))+
    jet(x,78)+path(`M${x} 27V133`,pale,1.6,"none","3 4")+
    text(18,21,"JET TOUCHDOWN",gold,15,"start")+
    path(`M${x} 120V131M${x} 126H344M344 120V131`,ice,1.2)+
    text((x+344)/2,148,"REMAINING",white,14)+
    text(16,145,"WIND",ice,14,"start")+path("M17 86L58 100L50 88M58 100L43 103",ice,2);
}
function wind(from,label,taxi=false) {
  const x=taxi?176:171;
  return (taxi?taxiway(`M${x} -4V164`):runway(x,-8,176,90))+
    (taxi?N(7,i=>dot(x-13,10+23*i,1.5,"#57b5ff")+dot(x+13,10+23*i,1.5,"#57b5ff")):"")+
    plane(x,79,110)+
    N(3,i=>group(x,79,from,0===i?arrow(0,-75,90,32):path(`M${i===1?-10:10} -76v19`,pale)))+
    text(from>180?342:14,32,taxi?"Wind from":"Wind",ice,15,from>180?"end":"start")+
    text(from>180?342:14,59,taxi?label:label+" kt",gold,16,from>180?"end":"start");
}
function route(label,leg,value,next) {
  return path("M26 84H338",line,2)+path("M26 84H130",gold,2.2)+
    dot(26,84,6,dark,pale)+dot(338,84,6,dark,ice)+
    plane(130,84,62,90)+text(78,31,label,ice,16)+text(234,31,leg,ice,16)+
    text(78,137,value,gold,18)+text(234,137,next,white,18);
}
function approach(id, second) {
  const onBase = id==="base";
  const night = id==="hole";
  if (onBase) {
    if(second)return path("M116 0V156",line,1,"none","5 5")+
      path("M32 140H116Q189 140 212 60",gold,1.7,"none","6 4")+
      plane(211,67,123,-16)+path("M227 19Q180 7 144 37M145 23L144 37L158 36",gold,2.2)+
      text(13,23,"Debrief",ice,15,"start")+text(15,85,"Inside",gold,15,"start")+text(15,105,"rudder",gold,15,"start");
    return runway(176,47,77,-90)+path("M176 49V163",ice,1.5,"none","5 5")+
      path("M4 119H180Q224 119 245 90",gold,2.4)+plane(246,89,103,37)+
      arrow(32,52,0,74)+text(18,32,"Tailwind",gold,15,"start")+
      text(20,145,"Base",ice,16,"start")+text(343,145,"Past centerline",pale,15,"end");
  }
  // Side view looking toward the threshold on the left.
  const low = night && second;
  const y=low?98:id==="stab"?30:id==="dist"?43:65;
  return (night ? N(6,i=>path(`M120 ${130+i*5}l252 ${i*1.5}`,faint,1)) : ground(124))+
    rect(-4,116,117,8,"#40526c",line,1)+N(7,i=>dot(i*16+9,115,1.7,white))+
    (night && !second ? "" : path("M88 114L358 35",ice,1.4,"none","5 6"))+
    plane(247,y,111,id==="stab"?-8:0,true)+
    (low?N(4,i=>dot(40+i*16,91,5.5,red)):text(14,28,night?"DARK WATER":id==="stab"?"300 FT":id==="dist"?"FAST · HIGH":"FINAL",gold,15,"start"));
}
function climbWarning(briefing) {
  const sky = path("M0 117L37 100L63 105L80 95L119 108L184 83L228 110L289 93L324 108L360 85V145H0Z","#334e6a",1,"#102336")+
    ground(134)+rect(-3,128,132,5,"#526982")+N(8,i=>dot(i*16,128,1.5,white));
  if(briefing)return sky+text(14,26,"NEXT DEPARTURE",pale,15,"start")+
    path("M82 125Q146 118 239 79L326 44",ice,1.5,"none","5 4")+
    plane(81,104,109,0,true,true)+plane(251,66,116,-11,true,true);
  return sky+text(13,25,"TAKEOFF POWER",ice,15,"start")+
    text(346,25,"HORN + BUFFET",red,15,"end")+
    path("M0 127Q92 102 174 80",ice,1.6,"none","6 5")+
    plane(181,70,153,-19,true,true)+
    path("M262 37q6 6 3 14M268 32q10 11 6 21M275 27q13 13 9 28",red,2)+
    path("M131 55l-4 -6 5 -5 -3 -6M159 115l-3 -5 4 -5 -4 -5",gold,2);
}
function profile(id,second) {
  const landing = id==="bounce";
  const trees = id==="short" || (id==="grass"&&second) || id==="da";
  const high = id==="da";
  const grass = id==="grass";
  const heading=landing?"BOUNCE":grass?"DRY GRASS":high?"HIGH FIELD":"SHORT FIELD";
  const readout=landing?(second?"SLIGHT":"SEVERE"):grass?"2,200 FT":high?"30 °C":"TREES";
  return ground(130)+path("M-2 128H276",grass?mint:ice,3)+
    (grass ? N(26,i=>path(`M${i*11} 126l-4 -6m4 6 1 -6`,"#7ab694",1)):"")+
    (trees?N(3,i=>group(289+25*i,129,0,path(`M-12 -5L0 -${45+i*12}L12 -5ZM0 -5V0`,"#82a7b2",1,"#163244"))):"")+
    text(12,25,heading,ice,15,"start")+text(348,25,readout,gold,15,"end")+
    (landing?path(`M350 67Q246 92 220 115Q198 ${second?102:70} 156 ${second?109:78}`,gold,1.5,"none","6 4"):"")+
    plane(146,landing?(second?105:74):109,118,landing?3:0,true,!landing);
}
function tower(x,y,k=1){
  return group(x,y,0,`<g transform="scale(${k})">`+
    path("M-8 0 -6 -30H6L8 0Z M-13 -31 -16 -42H16L13 -31Z",ice,1,"#1b3449")+
    path("M-10 -31 -12 -42M-5 -42 -4 -31M4 -31 5 -42M12 -42 10 -31M-15 -44L0 -49 15 -44M-2 -49V-56",ice,1.3)+
    path("M1 -28H5L6 0H1Z M-12 -35H12",line,1,line)+halo(-2,-56,10,red)+"</g>");
}
function bravoSolo(){
  const x=88,y=80;
  return dot(x,y,60,"#183350","#79bdff")+dot(x,y,43,dark,"#79bdff")+
    dot(x,y,21,"#183350","#79bdff")+group(x,y,-42,rect(-4,-16,8,32,ice))+
    path("M5 132L148 34",gold,1.8,"none","5 5")+plane(32,114,44,55)+
    rect(174,14,171,128,"#152940",line,6)+path("M185 49H334M185 80H334M185 111H334",line)+
    text(259,37,"SOLO · BRAVO",gold,16)+text(188,70,"Area",white,16,"start")+
    text(188,101,"Training",white,16,"start")+text(188,132,"Date",white,16,"start")+
    N(3,i=>text(318,70+31*i,"?",pale,17));
}
function altitudeBand(id,second) {
  const bravo=id==="classb", blue="#89c8ff";
  if(bravo&&second)return bravoSolo();
  const field=ground(136)+hangar(220,135,.8)+hangar(249,135,1)+tower(317,135,.85);
  const words=bravo?"Remain clear of Bravo":second?"N172SP · stand by":"Aircraft calling · stand by";
  const airspace=bravo?
    path("M52 40H368V136H289V78H52Z",blue,1.6,"#1a3656")+
    text(96,65,"BRAVO",blue,16)+
    path("M116 104L226 50",gold,1.9,"none","5 4")+path("M214 48L228 49 221 62",gold,1.9)+
    dot(169,78,4,gold,dark)+text(218,97,"Planned climb",gold,15):
    path("M171 41H370V136H171Z",blue,1.7,"#142c45","6 4")+
    text(227,67,"CLASS D",blue,16)+
    path("M116 99H163",gold,1.8,"none","6 4")+
    N(3,i=>path(`M${291-i*7} ${74-i*3}q-9 ${13+i*3} 0 ${23+i*6}`,gold,1.4));
  return airspace+field+plane(64,bravo?104:99,94,0,true,true)+
    rect(10,4,340,30,dark,line,5)+text(180,25,words,pale,16);
}
function routeRestriction(second){
  const route=path("M12 112H351",gold,1.8,"none","6 4");
  return N(6,i=>path(`M0 ${20+25*i}H360M${75*i} 0V155`,faint,1))+
    path("M18 -10Q107 54 174 39T271 64T366 108","#224564",10)+
    path("M120 155L249 63 316 52M245 159 262 97 249 63",line,2.5)+
    dot(292,56,18,dark,ice)+group(292,56,35,rect(-3,-12,6,24,white))+
    text(292,24,"Airport",ice)+
    dot(138,61,44,"#47242fbb",red)+text(138,66,"TFR",red,17)+
    (second?dot(208,102,46,"#47242fd4",red)+text(210,88,"1600Z",red,16):
      text(13,27,"Shared",ice,15,"start")+text(13,47,"map",ice,15,"start"))+
    route+plane(49,112,59,90)+
    (second?dot(208,112,4,gold)+text(208,136,"1610Z",pale,16):
      text(206,140,"Proposed route",gold));
}
function ridge() {
  const land="M0 130L48 110 84 79 113 70 134 47 169 77 194 114 267 131 302 112 360 123V166H0Z";
  return path(land,line,1.5,"#192d40") + N(4,i=>path(`M-18 ${140+i*11}L70 ${115+i*9} 134 ${63+i*17} 201 ${130+i*10} 285 ${142+i*4} 368 ${130+i*7}`,line,1))+
    N(3,i=>path(`M99 ${34-8*i} C165 ${4-7*i},188 ${80-9*i},246 ${54-7*i} S330 ${23-i*8},362 ${39-i*8}`,"#507392",1.3))+
    path("M247 37 Q293 5 344 29Q302 48 247 37Z",ice,1.3,"#466179")+
    path("M211 93q12-20 25-11q15-22 31-5q15-8 24 8q-32 6-80 8",ice,1,"#3e556b")+
    text(41,28,"30 KT",gold,16)+arrow(13,44,0,56);
}
function cloud(x,y,k=1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">`+
    path("M-53 13C-62 -7-43 -20-29 -15C-27 -44 15 -46 21 -21Q42 -24 45 -8Q62 -6 57 13Z",ice,1.6,"#2b455e")+
    path("M-28 -15Q-19 -14-15 -7M21 -21Q14 -21 10 -17",line)+"</g>";
}
function weather(id) {
  if(id==="wave") return ridge();
  const front=id==="front",low=id==="micro";
  if(front||low) {
    const caption = low ? "GAIN +15 KT":"2 PM";
    return ground(130) + N(7,i=>path(`M${208+i*16} 66l-18 ${30+(i*17)%30}`,"#6590b5",1.7))+
      cloud(291,41,1.3)+cloud(222,54,1.05)+plane(75,92,100,0,true,true)+
      text(14,32,caption,gold,17,"start")+
      (low?arrow(165,91,180,35):path("M151 11L119 130","#78b8ff",2.4)+
        N(3,i=>path(`M${147-i*10} ${30+i*36}l-6 22 20-5Z`,"#78b8ff",1.5,"#4987cb")));
  }
  const black=id==="nightwx";
  return (black?N(20,i=>dot(25+(i*103)%300,80+(i*47)%60,i%2?.8:1.5,i%3?line:ice)):"")+
    plane(78,68,107,2,true,true)+
    N(10,i=>path(`M${i*9+123} ${43+i*9}q40 -12 102 0t166 -3`,"#90aec9",1+i*.24))+
    text(15,29,black?"NIGHT":"HAZE",gold,16,"start");
}
function lightSignal(id,second) {
  const groundMode=id==="gun",c=groundMode && !second?mint: red;
  const flash=groundMode;
  return (groundMode?(second?runway(-12,106,214):taxiway("M-3 106H134Q153 106 153 128V160")):
    path("M8 114L96 114Q113 114 130 104",ice,1,"none","5 5"))+
    plane(74,106,83,90)+
    path("M249 139l5-56h42l5 56M235 48h80l-8 31h-64Z",ice,1.5,"#192b3f")+
    path("M245 46L275 35 305 46M267 38V15",ice,1.6)+
    path("M243 84H307 M241 79H309 M238 141H310",line,2.4)+
    path("M255 49l4 22M295 49l-4 22",line)+
    dot(275,62,16,"#060c14",ice)+dot(275,62,10,c)+
    (flash ? N(3,i=>path(`M225 ${62+(i-1)*8}l-15 ${(i-1)*6}`,c,2.1)) : "")+
    text(13,25,groundMode?"ON GROUND":"IN FLIGHT",ice,14,"start")+
    text(13,50,groundMode?(second?"FLASHING RED":"FLASHING GREEN"):"STEADY RED",c,16,"start");
}
function radios(first, second) {
  return text(15,28,first,ice,15,"start") + text(345,28,"VHF",gold,15,"end")+
    N(63,i=>{const ht=(second.includes("OUT")?1.4:Math.abs(Math.sin(i*.23)*Math.sin(i*.78))*20+2);
      return path(`M${16+i*5.3} ${71-ht}v${ht*2}`,i<32?gold:ice,2.4);})+
    text(180,133,second,white,second.length>20?16:21);
}
function taf(second) {
  if (!second) return text(180,24,"TEMPO 1417/1419",pale,18)+
    text(180,48,"3SM BR OVC015",white,18)+
    path("M26 82H334",line,1.7)+rect(103,74,154,16,"#61411e",gold,2)+
    N(5,i=>path(`M${26+77*i} 77v12`,ice,1.5)+text(26+77*i,112,(16+i)+"Z",i===2?gold:ice,16))+
    path("M180 58V93 M174 67l6 8 6-8",gold,2)+text(180,138,"ETA",pale,15);
  const land="M0 135L42 128L60 130L112 124L135 127L167 119L207 114L223 104L247 102L279 83L302 86L337 67L360 75V156H0Z";
  const deck="M100 0V19Q114 34 136 29Q147 37 177 32Q191 45 213 41Q225 52 237 49Q253 58 274 57Q289 70 309 65Q319 77 337 70Q351 79 360 79V0Z";
  return path(land,"#709f94",1.5,"#1c3d41")+
    path("M0 146L70 137L112 143L172 129L229 123L281 98L305 98L350 82L363 87","#355b57",2)+
    path(deck,ice,1.5,"#2b455e")+path("M161 19Q196 29 220 25Q236 37 250 34Q268 46 286 43Q306 54 334 54",line,2)+
    plane(115,83,110,0,true,true)+path("M174 80H257",gold,2,"none","5 5")+
    text(16,31,"CLEAR",mint,16,"start")+text(341,25,"LOWERING",pale,16,"end");
}

// On the ground the second time. Local weather has changed, the line
// beyond the field is intentionally unconfirmed.
function stormCase(second) {
  if(second){
    const ramp=path("M0 117H360V157H0Z",line,1.3,"#172637")+
      N(8,i=>path(`M${i*52} 115l-19 41`,faint))+
      path("M0 147H360 M0 143H360",gold,1.25);
    return N(10,i=>dot(17+i*32,39+(i*21)%42,i%2?.9:1.2,i%3?line:ice))+
      path("M0 96L36 74L62 82L82 80L108 91L146 82L177 86L219 77L250 85L278 80L318 89L360 78V117H0Z",line,1.5,"#15263a")+
      path("M0 110H360",line,2)+N(13,i=>dot(i*31+3,109,1.7,i%3?ice:gold))+
      rect(242,69,93,47,"#223950","#67809b")+path("M232 70L291 50L345 70Z",ice,1.3,"#2b455e")+
      rect(254,81,69,35,dark,line)+N(5,i=>rect(257+i*13,73,9,4,pale))+
      ramp+plane(117,108,168,0,true,true)+
      text(16,27,"2 HRS LATER",gold,16,"start")+text(344,27,"RAIN ENDED",white,16,"end");
  }
  const cell=(x,y,a,scale)=>group(x,y,a,`<g transform="scale(${scale})">`+
    path("M-32 -26L-15 -32L-3 -27L18 -35L33 -8L24 7L26 30L0 35L-12 27L-30 28L-31 12L-26 -6Z","#4eb888",1.2,"#185f52")+
    path("M-19 -20L-4 -16L11 -22L17 -2L9 15L4 26L-15 21L-22 3Z","#efb653",1.4,"#ab652e")+
    path("M-11 -7L1 -14L9 2L2 13L-11 16L-16 5Z","#ff8e78",1.4,"#b4414b")+"</g>");
  return path("M185 0Q140 76 195 156M266 0Q230 83 275 156M0 79H360",line,1,"none","4 4")+
    path("M15 137Q62 103 115 119T231 132T360 144","#244c65",2)+
    cell(202,-9,-18,.9)+cell(222,36,-19,1.04)+cell(245,111,28,.8)+cell(270,156,-10,.99)+
    dot(33,79,10,dark,ice)+path("M27 84L39 74",white,3)+
    plane(105,79,71,90)+path("M139 79H343",pale,1.8,"none","5 4")+
    text(14,27,"DATALINK",gold,16,"start")+text(14,139,"LINE ~40 MI",white,16,"start");
}

function valleyFog(filled){
  const ridge=path("M0 55L43 77L57 71L103 99L137 90L168 98L185 92L226 101L261 85L270 86L315 69L348 75L360 70V156H0Z",line,1,"#233749")+
    path("M0 77L47 101L66 101L86 115L124 120L144 112L183 114L231 119L272 101L319 96L360 71V156H0Z","#47696c",1,"#152a32")+
    path("M117 156Q105 124 173 125T217 109 M110 156Q98 121 175 123T217 109","#43768f",1.4)+
    N(56,i=>dot(99+(i*41)%186,114+((i*i*3+19*i)%17),i%4?1:1.3,i%5?"#be894d":pale))+
    group(166,141,-10,path("M0 0H110",line,6)+N(13,i=>dot(i*9,-2,1.2,white)+dot(i*9,2,1.2,white)));
  const mist=N(9,i=>`<g opacity="${.25+i*.063}">`+
    path(`M${48+i*3} ${103+i*5}Q99 ${93+i*5} 169 ${108+i*5}T360 ${81+i*6}v6 Q300 ${117+i*5} 190 ${114+i*5}T46 ${110+i*5}Z`,"none",0,"#86a2ba")+"</g>");
  return N(18,i=>dot(21+(i*129)%327,33+(i*11)%25,i%3?.85:1.5,i%3?line:ice))+
    dot(320,31,13,pale)+dot(314,27,13,"#101c29")+
    ridge+(filled?mist:"")+plane(92,64,102,1,true,true)+
    (filled?text(16,26,"FOG FORMING",gold,16,"start")+text(338,67,"ALTERNATE CLEAR",mint,15,"end"):
      text(16,26,"AFTER SUNSET",pale,16,"start")+text(342,67,"2 °C SPREAD",gold,16,"end"));
}

function leg(id, second,unit) {
  if (id==="night45") {
    const fuel=second?60:120;
    return rect(12,12,336,131,dark,line,9)+text(27,36,"NIGHT VFR",ice,15,"start")+
      text(331,36,second?"New target":"First leg",gold,15,"end")+
      N(2,i=>{
        const end=i?fuel:90,c=i?gold:ice,y=68+48*i;
        return text(27,y,i?(second?"TARGET LEFT":"USABLE"):"TRIP",white,14,"start")+
          text(331,y,end+" min",c,16,"end")+
          rect(27,y+9,304,7,faint,"none",3)+rect(27,y+9,end/120*304,7,c,"none",3);
      })+path("M128 44H231",line,1)+plane(187,35,65,0,true,true);
  }
  if (id==="fuel" && unit==="gl14") return route("32 NM","64 NM","24 MIN",second?"20 MIN LEFT":"TIME ?");
  if (id==="gps"||id==="lost")
    return path("M4 58L87 65L119 0M74 166L121 106L207 100L288 -2M184 165L231 146L366 150",line,1.4)+
      path("M-4 129C55 162 107 17 222 71S309 105 365 19","#527598",4)+
      path("M44 104L291 59",gold,1.7,"none","6 5")+dot(44,104,6,dark,pale)+
      text(16,38,id==="gps"?"TABLET OFF":"POSITION ?",white,16,"start")+plane(205,74,78,80)+
      text(16,140,id==="gps"?"6 MIN AGO":second?"LOW FUEL":"LAST FIX",pale,15,"start");
  return "";
}
function fieldCheck(id,second) {
  if(id==="circle") {
    if (second) return path("M89 133V43L108 31M50 135H172",ice,2)+
      path("M108 20L274 40V57L108 79Z",ice,1.4,"#da802b")+
      path("M141 24L144 74L174 70L171 28ZM204 32L206 66L231 62L230 35Z",white,1,white)+
      text(229,121,"FULL EXTENSION",ice,15);
    // Viewed from above, the base legs are on the north side. The
    // eastern arm points north for a right base onto westbound 27.
    return N(12,i=>group(95,78,i*30,path("M-7 -38H7",ice,5)))+
      path("M46 78H16V56",ice,5)+path("M144 78H174V56",gold,5)+
      text(193,58,"RUNWAY 27",ice,15,"start")+text(193,96,"RIGHT TRAFFIC",gold,18,"start");
  }
  if(id==="wake2" && second) return taxiway("M0 120H360")+
    dot(231,54,39,"#264057",ice)+dot(231,54,34,"none",line)+
    group(231,54,-20,path("M0 -36V36M-36 0H36",pale,3)+dot(0,0,5,gold))+
    plane(71,120,60,90)+text(20,42,"LOW HOVER",white,16,"start");
  if(id==="wake2")return taxiway("M111 166V49")+runway(70,49,306)+
    path("M99 82H123 M99 86H123",pale,1.5)+path("M99 78H123M99 74H123",pale,1.4,"none","3 3")+
    plane(111,118,60)+jet(274,52)+text(186,132,"ROTATION ?",gold,16,"start");
  if(id==="inop") {
    const fault=(x,y)=>dot(x,y,12,"#221f2b8a",gold)+
      group(x,y,0,path("M-6 -6l12 12m0-12-12 12",red,2.3));
    return bracket(7,9,199,135,10)+plane(105,80,203)+
      (second?fault(26,61)+fault(184,61):fault(62,56))+
      text(221,50,"Day VFR",ice,16,"start")+text(221,82,second?"Strobes":"Landing",white,18,"start")+
      text(221,111,second?"Inoperative":"Light out",gold,17,"start");
  }
  return "";
}
function requiredPapers(second) {
  const page=(x,name,missing)=>{
    const outer="M-42 -51H21L41 -30V45H-42Z";
    const lines=path("M21 -51V-30H41M-33 -39H9M-33 -34H3M-33 -17H31M-33 -11H31M-33 -5H31M-33 1H31M-33 26H12M-33 33H31",line);
    return group(x,62,0,
      path(outer,missing?gold:ice,1.2,missing?"#49322030":"#1e334b",missing?"5 4":"")+
      (missing?text(0,9,"?",gold,26):lines+path("M-29 19Q-21 -3 -24 20Q-14 4 -14 16T-7 11Q-3 20 5 16",pale))+
      dot(44,28,12,dark,missing?red:mint)+path(missing?"M39 23l10 10m-10 0 10-10":"M37 29l5 4 8-10",missing?red:mint,2))+
      text(x,133,name,missing?gold:white,16);
  };
  return page(89,second?"Registration":"Airworthiness",false)+
    page(270,second?"Limitations":"Registration",true);
}
function fuelSample(second) {
  return group(-43,6,0,`<g transform="scale(.94)">${sampleCup(second,second,false)}</g>`)+
    text(216,37,"Fuel receipt",ice,15,"start")+text(216,62,"Topped off",white,19,"start")+
    (second?path("M107 124L166 92H199",gold,1.6)+dot(107,124,3,gold):"")+
    text(216,98,second?"Water layer":"First sample",gold,17,"start")+
    text(216,121,second?"At the bottom":"Still to take",ice,15,"start");
}
function passengerRide(late){
  const c=late?ice:gold;
  return rect(12,10,336,93,late?"#0d1b30":"#193048",line,9)+
    (late?N(31,i=>dot(23+i*41%294,17+i*23%51,.7,ice))+dot(51,37,15,white)+dot(56,33,15,"#0d1b30"):
      halo(58,43,52)+dot(58,43,12,pale))+
    path("M13 73L39 58 57 66 114 47 147 61 201 46 250 67 295 45 347 68V95H13Z",line,.8,"#243950")+
    path("M13 84L65 69 156 77 204 61 248 77 290 65 347 88V98H13Z",faint,1,"#17283c")+
    path("M15 94H345",line,1.3)+N(22,i=>halo(23+15*i,94,late?5:2,pale))+
    plane(179,50,161,-5,true,true)+
    text(19,129,late?"Sunset 19:30":"4 months off",ice,16,"start")+
    arrow(158,123,0,45,c)+text(342,129,late?"Flight 21:30":"Day flight",gold,17,"end");
}
function rideOffer(publicOffer) {
  const c=publicOffer?gold:ice;
  return rect(16,12,328,132,"#142337",line,9)+
    text(32,38,publicOffer?"PUBLIC POST":"FRIEND’S OFFER",c,15,"start")+
    path("M28 50H330",line,1.1)+
    (publicOffer?
      dot(80,96,34,dark,line)+
      path("M47 95H113M80 62C57 79 57 113 80 130C103 113 103 79 80 62M53 77Q80 85 107 77M53 114Q80 106 107 114",ice,1.1)+
      plane(88,88,46,44)+text(135,86,"Pick your route",white,17,"start")+text(135,115,"Split my costs",gold,17,"start"):
      plane(91,93,117,0,true,true)+path("M159 61V132",line)+
      text(171,80,"Rental",ice,15,"start")+text(328,80,"$300",white,17,"end")+
      text(171,105,"Landing",ice,15,"start")+text(328,105,"$20",white,17,"end")+
      text(171,130,"You pay",ice,15,"start")+text(328,130,"$0",gold,17,"end"));
}
function logbookEntry(second){
  return N(2,j=>group(j?182:14,15,0,
    rect(0,7,164,123,dark,line,6)+rect(3,0,159,122,"#17283c",line,5)+
    path("M10 31H153M10 67H153M10 84H153M10 101H153",line,1)+
    text(81,23,j?"OTHER RECORD":"REVIEW",ice,14)+
    text(81,56,j?(second?"8 months ago":"None found"):"25 months ago",j?gold:white,16)+
    (j&&!second?"":j?text(80,98,"?",gold,22):path("M14 97Q46 73 42 93T59 88Q68 96 86 92T137 87M34 109L119 95",ice,1.2))))+
    N(5,j=>path(`M174 ${35+j*20}q6 -6 13 0`,ice,2));
}
function studentSolo(second) {
  if(second)return rect(22,13,316,130,dark,line,6)+rect(26,8,306,126,"#16283c",line,6)+
    path("M44 10V132M50 43H322M50 83H322M50 114H322",line,1)+
    N(7,k=>path(`M20 ${19+17*k}h14`,ice,2))+
    text(58,32,"SOLO ENDORSEMENT",ice,15,"start")+
    text(59,69,"Last entry",white,17,"start")+text(315,69,"95 days ago",gold,18,"end")+
    plane(100,105,83,0,true,true)+path("M178 112Q224 80 209 105T231 98Q236 109 258 103T294 102M201 119L259 108",ice,1.4);
  return plane(110,73,185,0,false)+
    path("M113 50L166 24H208M103 50L169 98H208",line,1.6)+
    dot(116,55,6,gold,dark)+dot(104,55,6,mint,dark)+
    text(219,29,"Friend",gold,17,"start")+text(219,50,"Traffic scan",ice,14,"start")+
    text(219,103,"Student",mint,17,"start")+text(219,124,"Flying solo?",ice,14,"start");
}
function soloWeather(second) {
  return rect(0,0,360,99,"#142b43")+
    path("M0 69L57 37 96 64 182 42 236 59 296 28 360 64V98H0Z",line,1,"#293f57")+
    hangar(18,88,1.45)+hangar(60,88,1.05)+
    path("M0 90H360",ice,1)+N(12,i=>halo(9+i*30,91,4,pale))+
    (second?`<defs><linearGradient id="solo-weather-haze"><stop stop-color="#c4d4de" stop-opacity="0"/><stop offset="1" stop-color="#c4d4de" stop-opacity=".83"/></linearGradient></defs>`+rect(0,0,360,98,"url(#solo-weather-haze)"):rect(0,0,360,98,"#bbcdd74d"))+
    plane(145,second?40:67,128,0,true,true)+
    rect(8,6,84,27,dark,line,4)+text(50,25,second?"8 SM":"4 SM",gold,16)+
    (second?rect(234,53,115,32,dark,line,4)+text(291,74,"Dropping",pale,16):"")+
    text(13,133,second?"At departure":"Reported",ice,15,"start")+
    text(346,133,"Limit 5 SM",gold,17,"end");
}
function facts(id,second) {
  const a={
    eng: ["POWER LOSS",["HEIGHT AGL","3,000 ft"], ["AIRPORT","15 mi"]],
    fire: ["IN FLIGHT",["HEIGHT","4,500 ft"], ["PANEL",second?"Isolated":"Smoke"]],
    press: second ? ["PREFLIGHT",["LIGHT","Inop"],["MEL","None"]]:["WEATHER",["NOW","At limits"],["LATER","Worse"]],
    med: ["FITNESS",["MEDICATION",second?"Checked":"Taken"],["SYMPTOMS","Congested"]],
    over:["WEIGHT AND BALANCE",["WEIGHT",second?"In range":"+120 lb"],["CG","Unchecked"]],
    static:second?["ALTERNATE STATIC",["SOURCE","Cabin"],["PRESSURE","Lower"]]:["CLIMB",["ALTIMETER","Frozen"],["VSI","Zero"]],
    attitude:["DECISION POINT",["AHEAD","Worse"],["BEHIND","Clear"]],
    pave:["RISK CHECK",["PILOT","Tired"],["AIRPLANE","Defect"]],
  }[id];
  return a ? strip(...a) : "";
}
export function sketch(unit,id,step) {
  const next=step>0;
  switch(id) {
    case "hold": case "rwy": return arrival(id,next);
    case "taxi": return taxi(next);
    case "wake": return wake(next);
    case "circle": case "inop": case "wake2": return fieldCheck(id,next);
    case "taxiw": return next?wind(45,"RIGHT FRONT",true):wind(225,"LEFT REAR",true);
    case "xw": return next?wind(0,"10 G 20"):wind(60,"15 G 25");
    case "base": case "dist": case "hole": case "stab": return approach(id,next);
    case "short": case "grass": case "da": case "bounce": return profile(id,next);
    case "classb": case "classd": return altitudeBand(id,next);
    case "tfr": return routeRestriction(next);
    case "fog":return valleyFog(next);
    case "storm":return stormCase(next);
    case "wave": case "front": case "nightwx": case "micro": case "imc": return weather(id);
    case "gun": return lightSignal(id,next);
    case "nordo": return next?lightSignal(id,next):radios("10 MI · VFR","TRANSMIT + RECEIVE OUT");
    case "dark":return radios("NIGHT","PANEL + RADIO OUT");
    case "say":return radios("TOWER · 831FW",next?"HOLD SHORT · 18":"… RUNWAY …");
    case "taf":return taf(next);
    case "gps": case "lost": case "night45": return leg(id,next,unit);
    case "docs":return requiredPapers(next);
    case "fuel": return unit==="gl14"?leg(id,next,unit):fuelSample(next);
    case "horn": return climbWarning(next);
    case "alt":case "pitot":case "turb":case "mag":case "carb":
    case "accel":case "wingdrop":case "fix":case "vac":case "spinrec":
      return instruments(id,next);
    case "tired":return strip("FITNESS",["SLEEP","5 hours"],["SHIFT","12 hours"]);
    case "alc":return timeline("10 PM","8 AM","LAST DRINK","FLIGHT");
    case "dive":return strip("POST-DIVE",["SURFACED","8 AM"],["ALTITUDE","6,500 ft"]);
    case "eltx":return next?
      rect(13,13,334,130,dark,line,8)+rect(29,47,127,64,faint,line,5)+
      rect(41,56,102,30,dark,line,2)+text(92,77,"1200",pale,20)+
      N(4,j=>dot(52+j*18,98,5,dark,ice))+dot(133,98,8,dark,ice)+
      text(244,52,"Transponder",ice,16)+text(244,81,"Last test",white,16)+text(244,107,"25 months ago",gold,17):
      rect(13,13,334,130,dark,line,8)+
      group(57,43,-9,rect(0,0,77,83,"#604129",pale,6)+path("M11 0V-6H65V0M60 -6V-15",ice,2)+
        rect(10,12,57,33,dark,pale,4)+text(39,35,"ELT",gold,18)+path("M10 57H67M10 65H47",gold))+
      text(239,54,"Battery date",ice,16)+text(239,83,"Last month",gold,18)+text(239,111,"No exception",white,15);
    case "pax":return studentSolo(next);
    case "vis":return soloWeather(next);
    case "cur":return passengerRide(next);
    case "rev":return logbookEntry(next);
    case "share":return rideOffer(next);
    default:return facts(id,next);
  }
}

export function sceneArt(unit,id,step) {
  const art=sketch(unit,id,step);
  if(!art)return null;
  const wrap=h("div",{class:"sc-art","aria-hidden":"true"});
  wrap.innerHTML=`<svg viewBox="0 0 360 156" focusable="false">${art}</svg>`;
  return wrap;
}
