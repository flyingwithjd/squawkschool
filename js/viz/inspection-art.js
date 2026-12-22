// Schematic inspection details. Render just the selected observation.
// In the flight lesson the ring comes after the student's prediction.
// The walkaround uses exactly the same artwork before and after a decision.
import { box,dot,group,path,line,label,many,grid,bg,ink,blue,dim,gold } from "./plot.js?v=c7741bf882";
import { edge,shadow,metal,steel } from "./drafting.js?v=c7741bf882";
import { sampleCup } from "./sample-cup.js?v=c7741bf882";
import { esc } from "../core/util.js?v=c7741bf882";

const alloy="#273e56",light="#44617e",dark="#112033",rim="#8ea9c7",amber="#f7b370";
const skin=(d,f=alloy,c=metal,w=1.3)=>path(d,c,w,f);
const cast=(d,c=light)=>path(d,"none",0,c);
const seam=(d,c=steel)=>path(d,c,1);
const oval=(x,y,w,h,f,c="none",t=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" stroke="${c}" stroke-width="${t}" fill="${f}"/>`;
const screw=(x,y,r=4)=>group(dot(0,0,4,light,metal,1)+path("M-2 0h4M0 -2v4",shadow,1.6),x,y,24,r/4);
const row=(x,y,n,dx,dy=0,r=1.7)=>many(n,i=>dot(x+i*dx,y+i*dy,r,steel,metal,.6));
const crack=d=>path(d,shadow,3)+path(d,"#ffcb91",1.25);
const ring=(x,y,r)=>`<g class="inspection-ring">${dot(x,y,r,"none",shadow,4)+dot(x,y,r,"none",gold,2)}</g>`;
const drop=(x,y,c,z=1)=>group(skin("M0 -9C1 -5 5 -2 5 2A5 5 0 0 1 -5 2C-5 -2 -1 -5 0 -9Z",c,"#ffd2ad",.8)+seam("M-3 0q-1 3 2 4",ink),x,y,0,z);
function fairing(through) {
  return skin("M-1 29Q83 10 204 21Q253 25 262 56V100Q138 85 -2 110Z")+
    cast("M0 29Q91 11 204 21Q239 25 248 38Q120 21 0 39Z")+
    seam("M0 74Q139 51 260 71M0 78Q139 55 260 75M17 27L21 71M223 26L232 67")+
    [30,73,116,159,202].map((x,i)=>screw(x,[59,54,52,52,54][i])).join("")+
    row(24,87,6,18,-1)+row(132,82,6,18,.6)+
    crack("M119 50l7 -5 3 1 7 -6 5 1 5 -5")+
    (through?crack("M149 34l6 -2 5 -6 6 1 7 -8"):"")+
    dot(147,35,3.2,shadow,rim,1.1);
}
function rivets(kind){
  const stain=kind==="stain",wave=kind==="wave";
  return skin("M-1 6L262 13V106L-2 111Z",light)+
    cast("M0 72L260 55V106L0 111Z",alloy)+
    seam("M0 72L260 55M0 32L260 23M0 98L260 84M43 7L51 108M212 12L220 107")+
    (wave?cast("M61 8L96 56 116 9 124 10 143 52 172 11 191 11 147 65 124 46 89 68Z",alloy)+
      seam("M61 8Q75 46 89 68Q106 53 116 9M124 10Q128 38 147 65Q153 35 172 11",metal)+
      path("M0 48L62 45Q89 64 112 41Q145 60 179 35L260 31",dim,2):
      row(12,48,13,19,-.8))+
    (stain?cast("M56 59Q104 57 155 54L192 62Q176 68 152 69L145 93 140 71 130 81 125 68 104 69 99 76 94 64Z","#3d80aa")+
      seam("M100 62L104 72M140 60L145 87M146 62L175 61",blue):"")+
    (kind==="oxide"?[88,107,126,145].map((x,i)=>group(
      path("M-5 -1Q1 -7 11 -1L6 4Q-6 6 -5 -1Z",shadow,.8,"#0a121dcd")+
      dot(0,0,5,"none",shadow,1.1),x,58-i*1.15)).join(""):"")+
    row(12,63,13,19,-1.2,2.7)+row(13,85,13,19,-1.15);
}
function edgeView(kind){
  const dent=kind==="dent",ice=kind==="ice",smooth=kind==="smooth";
  return skin(`M1 53Q11 33 48 32L105 28${dent?"q17 17 30 -2":"L135 26"}L254 14V88L44 97Q-5 98 1 53Z`)+
    cast("M1 53Q9 76 58 69L254 55V88L44 97Q-5 98 1 53Z",dark)+
    path(`M3 51Q11 41 48 40L99 36${dent?"q24 22 46 -3":"L145 33"}L254 24`,rim,3.2)+
    seam("M76 30Q47 49 71 95M218 18Q197 38 217 89M33 83L254 69")+
    row(81,75,8,17,-1)+
    (dent?skin("M104 30L115 53 126 55 137 26Q125 45 104 30Z",light,dim,.9)+cast("M106 31L115 53 122 45Z",shadow):"")+
    (smooth?group(box(-20,-9,40,18,alloy,metal,3)+box(-15,-5,30,10,shadow,steel,2),123,50,-4):"")+
    (ice?many(48,i=>{
      const x=47+3.5*i,y=32-x/13+4*Math.sin(i*2.3);
      return group(path("M-4 2L-2 -4 0 -2 2 -5 5 3",ink,.9,"#c7e3f4")+
        dot(0,7+(i*23)%16,1,ink)+dot(3,5+i%5,.85,blue),x,y,0,.5+(i%6)*.085);
    }):"");
}
function baggage(){
  return skin("M-1 -1H262V97Q140 117 -1 86Z")+
    cast("M0 85Q115 100 260 78V96Q140 117 0 86Z",dark)+
    path("M0 65Q135 83 260 61",blue,4)+seam("M0 74Q135 92 260 70")+
    skin("M49 9H145Q154 9 154 19V77Q154 84 145 84H46Q38 84 38 77V21Q38 9 49 9Z",dark,metal)+
    box(43,14,106,65,alloy,rim,7)+box(54,20,81,29,shadow,steel,6)+
    cast("M58 46V25H115L87 46Z",dark)+box(121,56,20,10,dark,dim,2)+
    seam("M124 61h14M186 0V42L196 59 187 71V100")+
    row(160,10,6,0,11)+row(74,92,8,14,0)+
    cast("M155 78L213 14 185 57 222 47 176 78 196 54Z",light)+
    path("M155 78L213 14M173 78L222 47",dim,1.4);
}

// Hinges and tracks are seen from underneath the wing.
function hinge(type){
  const jam=type==="aileron",tab=type==="tab",flap=type==="track";
  return skin("M-1 -1H261V36L0 49Z",alloy)+skin("M0 66L261 53V121H0Z",alloy)+
    seam("M0 43L260 30M0 72L260 59M26 2V33M238 0V24M29 75V119M235 64V120")+
    row(17,39,13,19,-1)+row(21,81,13,19,-1)+
    many(9,i=>path(`M${42+i*21} 119l2 -28h4l2 28`,edge,1.4))+
    (flap?
      skin("M79 -1H152L161 72Q163 90 150 92H110L91 76Z",light)+
      path("M101 9Q116 48 126 72",shadow,18)+
      dot(118,49,9,dark,metal,2)+screw(118,49)+
      path("M78 92L150 52 177 53M150 52L178 34M107 75L107 56 101 50",dark,5)+
      path("M78 92L150 52 177 53M150 52L178 34M107 75L107 56 101 50",amber,2.6)+
      cast("M163 44Q178 25 191 28Q188 40 163 44Z M107 65Q90 61 88 48Q103 50 107 65Z","#a3b57e"):
      skin("M97 0H150V30L140 55 125 65 105 54 97 27Z",light)+
      skin("M116 91L109 47Q109 34 128 34Q145 34 145 49L139 91Z",alloy)+
      box(102,89,49,18,dark,metal,3)+
      screw(110,98)+screw(143,98)+dot(127,49,10,dark,metal,1.3)+
      (tab?group(skin("M64 -6H6L0 -12H-12L-18 -6V6L-12 12H0L6 6H64",light)+
        dot(-6,0,5,bg,steel,1.4)+seam("M18 -6V6M21 -6V6M24 -6V6M27 -6V6M30 -6V6"),173,30,-18):
        jam?screw(127,49,6)+skin("M80 52L108 42 115 52 96 62 122 78 105 100 90 83 76 71Z","#a94233",amber,1.3)+
          path("M88 52L96 62 105 61M82 56L88 73 103 87 122 78","#ffc6a0",1.4):
          dot(127,49,6.4,shadow,steel,1.25)+dot(127,49,3,edge)));
}
function strut(){
  return skin("M-1 9L250 -2 262 25 0 46Z")+
    row(8,37,14,18,-1.5)+row(10,22,14,18,-1.3)+
    skin("M102 34L176 27 160 57 139 69 107 52Z",light)+
    skin("M110 54L129 45 145 64 88 123 48 123Z")+
    cast("M129 65L143 64 87 121 67 121Z",light)+
    seam("M118 77L75 121",metal)+dot(126,57,11,shadow,metal)+screw(126,57,6)+
    crack("M134 51l9 -6 6 2 9 -8 4 1 10 -12")+
    seam("M185 12L193 32M80 20L86 39");
}
function tail(locked){
  return skin("M24 85L94 13Q98 7 106 7H134L144 66 199 76 244 96H29Z")+
    skin("M138 8H147Q152 8 155 18L181 76 149 71Z",dark)+
    seam("M40 83L176 77M92 27H135M82 39H139M71 51H141M62 62H142")+
    row(126,19,5,1.2,9)+
    skin("M77 77L124 54 145 54 141 70 212 80 226 87 163 87 133 82 56 94 30 91Z",light)+
    seam("M48 90L127 68 211 85",dim)+
    (locked?group(box(-21,-5,42,10,"#e4a25f",gold,2)+screw(-15,0)+screw(15,0)+
      skin("M16 3L28 2 42 40 38 36 32 41Z","#c25143",amber),147,44,-9):
      skin("M139 89H159V100H139Z",dark)+dot(149,95,3,shadow,metal)+
      path("M150 97l-2 7q-9 1 -3 -6M149 102L178 121",gold,2.4));
}

function wheel(kind) {
  const leak=kind==="leak",wear=kind==="wear";
  const rimFace=dot(0,0,47,shadow,metal,1.5)+dot(0,0,40,dark,edge,1)+
    dot(0,0,28,alloy,metal,1.4)+dot(0,0,24,light,shadow,1.3)+
    many(8,i=>group(dot(0,-18,2,shadow,metal,.9),0,0,i*45))+
    dot(0,0,12,dark,metal,1.2)+screw(0,0,6);
  const tread=skin("M102 15H138C187 15 187 109 138 109H102Z",shadow)+
    many(3,i=>path(`M${111+9*i} 15c49 0 49 94 0 94`,steel,1.2))+
    `<g transform="translate(102 62) scale(.75 1)">${rimFace}</g>`;
  const leg=skin("M40 -2H69L113 55Q119 71 99 74L84 68Z",alloy)+
    seam("M52 0L100 61M58 0L104 61",steel)+dot(102,62,8,light,metal)+screw(102,62);
  const caliper=skin("M66 42L82 40 92 51V77L86 84H66L60 77V50Z",light)+
    box(62,48,17,33,alloy,metal,4)+screw(84,49,3)+screw(84,76,3)+
    path("M32 0Q58 18 48 46T63 65",shadow,6)+
    path("M32 0Q58 18 48 46T63 65",metal,2)+
    box(56,60,13,10,dark,rim,1)+seam("M59 61V70M63 61V70",dim);
  return oval(121,109,78,6,shadow)+line(13,110,243,110,edge,1.1)+tread+leg+caliper+
    (leak?cast("M56 68L65 69 63 76 65 84 59 91 57 81Z","#ae4f42")+
      drop(60,91,"#e66d56",.9)+oval(60,111,13,2,"#994437",amber,.6):"")+
    (wear?group(skin("M162 54Q174 40 192 44L202 56 198 75 175 80 164 71Z","#7c684f",amber)+
      many(9,i=>line(164+i*3.3,56-i*.9,169+i*3.4,69-i*.9,"#f2d6a8",1.5))+
      many(4,i=>line(167+i,55+i*4,191+i,48+i*4,"#f1c38e",.9)),39,18,0,.66):"");
}

// Panels and fittings use light from the upper left.
function seat(){
  return many(13,i=>line(i*25-30,120,i*25+12,0,"#22374d",1))+
    skin("M-3 56L259 16 264 65 -1 109Z")+
    skin("M-2 54L263 12V52L-1 95Z",light)+
    path("M-1 60L261 19M0 88L260 46",rim,2)+row(8,98,9,28,-4.6)+
    many(6,i=>group(oval(0,0,i===3?16:8,7,shadow,metal,1)+
      path(i===3?"M-13 -4L10 -6M-17 4L-2 8":"M-7 -3L-4 -5",i===3?amber:rim,1.3),19+i*43,71-i*6.8,-8))+
    skin("M136 -1H160V14L155 22 141 21 136 15Z",light)+
    box(141,17,14,28,metal,rim,2)+path("M145 19v23",ink,1.4);
}
function displays(){
  const module=(x,on)=>group(
    box(-53,-38,106,76,"#1d3246",steel,5)+dot(-46,-31,1.9,metal)+dot(46,-31,1.9,metal)+
    box(-40,-30,80,60,shadow,edge,1)+label(0,1,"OIL °F",dim,"middle",12)+
    path("M-30 -9A32 21 0 0 1 30 -9",steel,4)+
    (on?label(0,19,"72",ink,"middle",15)+path("M-30 -9L-30 -23",gold,2):
      path("M-33 -23L33 23M33 -23L-33 23","#ff765b",4))+
    many(4,i=>box(44,-19+10*i,5,6,shadow,steel,1))+
    many(4,i=>box(-49,-19+10*i,5,6,shadow,steel,1)),x,65);
  return module(61,false)+module(199,true)+path("M119 65h21m-6 -6 6 6 -6 6",gold,2)+
    label(61,19,"START",dim,"middle",13)+label(199,19,"READY",dim,"middle",13);
}
function compass(){
  return box(32,5,196,110,alloy,metal,14)+
    box(48,20,164,81,shadow,steel,12)+
    many(4,i=>screw(i%2?218:42,i>1?104:16,4))+
    many(13,i=>line(58+12*i,46,58+12*i,i%3?53:59,dim,1.2))+
    [3,"N",33].map((n,i)=>label(88+i*42,75,n,metal,"middle",17)).join("")+
    path("M130 22V98",gold,1.8)+
    box(50,22,160,77,"#d9f4ff2c","none",11)+
    cast("M54 45Q100 8 207 47V85Q114 53 54 92Z","#d9f4ff30")+
    oval(167,34,19,10,alloy,ink,1.4)+path("M154 32q5 -6 16 -4",ink,2.5);
}
function cap(unseated){
  return skin("M-1 26L262 14V101L-1 111Z")+
    cast("M0 90L261 80V101L0 111Z",dark)+
    row(12,42,13,19,-.9)+seam("M27 26L65 107M183 18L218 102")+
    oval(127,64,62,30,light,steel)+
    oval(127,65,47,23,shadow,metal)+
    many(8,i=>screw(127+55*Math.cos(i*.7854),64+26*Math.sin(i*.7854),2))+
    group(oval(0,0,42,18,shadow,dim,2)+oval(0,-4,42,18,alloy,metal,1.2)+
      path("M-19 -9h38v8h-38z",steel,1,shadow)+box(-16,-10,32,7,light,dim,2),unseated?146:127,unseated?30:65,unseated?-15:0)+
    (unseated?many(3,i=>path(`M${64+12*i} ${23+i*2}q-2 19 21 30l-7 1m7 -1 -2 -8`,blue,1.6)):"");
}
function prop(){
  return skin("M-2 75Q110 33 144 32L150 40 156 30Q207 24 240 32Q261 40 249 64Q204 91 -2 109Z",alloy)+
    cast("M0 86Q122 69 250 50L249 64Q204 91 0 109Z",dark)+
    path("M0 76Q93 44 143 33L150 41 157 30 195 28",metal,2.1)+
    skin("M208 29Q229 28 240 32Q261 40 249 64Q228 76 211 77Z","#957243",gold,1.3)+
    cast("M209 58L252 47 249 64Q229 76 211 77Z","#74512d")+
    path("M143 33L150 41 157 30",amber,2.1);
}
function spinner(){
  return skin("M-1 92Q72 14 205 14L219 109H-1Z")+
    cast("M-1 102Q88 69 212 63L219 109H-1Z",dark)+
    path("M10 86Q98 18 182 20",rim,2)+
    skin("M204 10H244L260 110H216Z",light)+seam("M212 11L225 107")+
    screw(188,39,6)+screw(194,87,6)+screw(237,69,5)+
    crack("M182 41l-13 4 -3 -2 -8 7 -6 -2 -20 10");
}
function cowl(plug){
  return skin("M5 67Q9 27 59 18Q135 3 210 20Q250 25 256 62L240 100Q133 120 21 98Z")+
    cast("M10 71Q128 93 254 71L240 100Q102 121 21 98Z",dark)+
    seam("M8 66Q118 88 255 66")+row(32,74,4,19,2)+row(169,78,4,19,-2)+
    many(2,i=>box(28+i*135,29,70,35,shadow,metal,13)+
      many(7,j=>line(39+i*135+j*8,37,39+i*135+j*8,56,edge,2)))+
    box(94,83,72,17,shadow,steel,3)+many(10,i=>line(103+i*6,86,103+i*6,97,steel))+
    group(box(-6,-77,12,154,light,rim,4)+dot(0,0,28,dark,metal,1.6)+dot(0,0,21,alloy,rim,1)+
      dot(-6,-6,9,light),130,48,18)+
    (plug?box(29,30,68,33,"#9f3e38","#ff9d76",13)+
      box(35,35,56,23,"#bd5044","#ffc6a5",9)+
      path("M49 49q13 17 27 0",ink,3.5)+
      skin("M59 57L68 53 87 92 81 91 77 98Z","#c9503e",amber):
      many(17,i=>line(168+i*11%32,47+i*13%16,198+i*17%29,41+i*5%19,i%2?amber:"#a88253",1.6))+
      path("M195 52L181 36l1 -9m-1 9 -12 -5M201 53l11 -12 10 -3",gold,1.4));
}
function oilCap(){
  return skin("M3 30Q91 -3 261 15V108L1 110Z")+
    skin("M32 41L196 28 223 87 34 101Z",shadow)+row(49,35,7,22,-2)+
    skin("M32 41L34 101 12 88 13 28Z",light)+
    path("M60 99L84 70M174 86L151 49M181 45L201 81",edge,6)+
    box(96,62,40,28,alloy,metal,4)+oval(116,63,20,9,shadow,steel)+
    path("M119 76L158 27",rim,3)+
    group(box(-22,-8,44,17,"#835827",gold,4)+
      many(7,i=>line(-17+i*5,-4,-17+i*5,6,amber,1.2))+
      box(-18,-13,36,7,"#967152",gold,2),155,30,27);
}
function dipstick(){
  return group(oval(0,0,23,15,alloy,gold,2)+oval(0,0,13,7,bg,amber)+
    box(21,-7,29,14,light,metal,1)+box(50,-6,154,12,metal,dim,4)+
    box(118,-6,86,12,"#bd792b",gold,4)+path("M119 3L198 3","#ffdc94",2)+
    many(7,i=>line(76+i*21,-6,76+i*21,i%2?-1:4,shadow,1.6)),30,61)+
    [8,7,6,5,4,3,2].map((n,i)=>label(106+21*i,42,n,n===6?gold:metal,"middle",14)).join("")+
    line(148,48,148,75,gold,1,"3 3")+label(148,96,"6 US qt",gold,"middle",15);
}
function leak(exhaust){
  return skin("M-1 -4H262V36Q167 70 28 43Z")+
    seam("M3 21Q134 54 259 18M51 33L64 48M235 27L242 41")+
    row(70,45,9,20,-.45)+oval(110,41,43,11,shadow,steel)+
    skin("M79 37L130 37Q142 62 180 71L165 102Q95 86 79 37Z",exhaust?"#54483f":light)+
    path("M82 39Q98 81 165 97",dark,5)+oval(171,86,13,17,dark,metal,2)+
    (exhaust?cast("M116 35L149 24 153 29 201 14 247 12 209 24 220 27 152 44Z","#d4e1e6")+
      many(14,i=>dot(130+i*7,38-i*1.3+(i*13)%5,i%2?1:2,ink)):
      cast("M32 23Q78 25 105 46L49 38 36 52 34 42 13 33Z","#976038")+
      path("M43 34L45 58M56 38L53 46",amber,2)+drop(45,63,"#cb8038",.8)+oval(48,109,22,3,"#593b28",amber,1));
}

// The training evidence is intentionally localized. The marker draws
// attention after the decision without covering a hole, leak or reading.
const clues={
  fuselage: [baggage,180,58,27,"The skin beside the baggage door has diagonal creases."],
  wing: [()=>edgeView("dent"),120,40,23,"A dent interrupts the smooth leading edge."],
  ailerons: [()=>hinge("aileron"),95,68,30,"A strip of cloth is caught in the gap beside a hinge."],
  flaps: [()=>hinge("track"),126,65,18,"A twig crosses the roller track."],
  struts: [strut,153,42,21,"A line runs out from the strut fitting."],
  fuel: [()=>group(sampleCup(true,true,false),18,-4,0,.8),130,97,22,"A pale layer has settled below the blue fuel."],
  empennage: [()=>tail(false),149,100,14,"A line still connects the tail to the ramp."],
  fin: [()=>fairing(true),158,29,19,"A crack in the fin tip continues past a small round hole."],
  hstab: [()=>edgeView("ice"),130,35,28,"Small white crystals roughen the leading edge."],
  rudder: [()=>tail(true),148,44,25,"A clamp bridges the fixed fin and the rudder."],
  elevator: [()=>hinge("pin"),127,49,16,"The hinge has an open hole where a fastener should be."],
  trimtab: [()=>hinge("tab"),150,41,29,"The rod end is hanging beside its attachment."],
  gear: [()=>wheel("leak"),60,82,20,"Reddish fluid hangs from a fitting on the inboard side of the wheel."],
  powerplant: [()=>leak(false),45,53,23,"An amber drip hangs from the lower cowling."],
  engine: [oilCap,142,42,33,"The dipstick cap is resting at an angle above the filler neck."],
  propeller: [prop,150,36,16,"A small V-shaped nick interrupts the edge of a propeller blade."],
  cowling: [()=>cowl(true),62,48,32,"A red plug fills one of the two cooling inlets."],
  rail: [seat,148,51,21,"One of the holes under the seat pin is elongated."],
  startup: [displays,199,65,37,"A red X on startup is replaced by a plausible oil temperature reading."],
  compass: [compass,167,34,24,"The wet compass is cloudy with a bubble at the top."],
  repaired: [()=>fairing(false),147,35,16,"A crack ends at a hole, with no visible line beyond."],
  oxide: [()=>rivets("oxide"),126,56,17,"Dark trails surround four rivet heads."],
  stain: [()=>rivets("stain"),139,69,22,"A blue stain follows a line of rivets."],
  vent: [()=>cap(true),83,43,25,"Air rushes into a tank as the filler cap lifts."],
  secured: [()=>cap(false),127,61,30,"The filler cap is seated and latched."],
  cords: [()=>wheel("wear"),160,59,18,"Parallel cords show through a worn patch of tire tread."],
  even: [()=>wheel("clear"),155,60,21,"The tire grooves are even across the tread."],
  twigs: [()=>cowl(false),198,48,28,"Twigs and dry grass lie behind a cooling inlet."],
  spinner: [spinner,157,50,30,"A fine crack radiates from a spinner screw."],
  oil: [dipstick,148,61,16,"The cold oil level reaches the six quart mark."],
  exhaust: [()=>leak(true),161,32,25,"Chalky white residue trails back beside the exhaust."],
  spar: [()=>rivets("wave"),110,43,33,"Waves in the wing skin interrupt the straight spar line."],
  smooth: [()=>edgeView("smooth"),123,50,24,"The leading edge is smooth and the stall warning opening clear."]
};

export function closeUp(id){
  const [draw,x,y,r,alt]=clues[id];
  const body=`<g opacity=".52">${grid(0,0,260,120,13,6)}</g>`+draw()+ring(x,y,r);
  return `<svg viewBox="0 0 260 120" class="inspection-art" role="img" aria-label="${esc(alt)}">${body}</svg>`;
}

export function inspectPart(key,reason){
  return `<div class="inspection-detail">${closeUp(key)}
    <details><summary><span>Show the risk</span><span>Hide the risk</span></summary>
    <p>${esc(reason)}</p></details></div>`;
}
