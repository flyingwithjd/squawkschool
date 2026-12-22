// Schematic inspection details. Render just the selected observation.
// In the flight lesson the ring comes after the student's prediction.
// The walkaround uses exactly the same artwork before and after a decision.
import { box,dot,group,path,line,label,many,grid,bg,ink,blue,dim,gold } from "./plot.js?v=d1044e3f4b";
import { edge,shadow,metal,steel } from "./drafting.js?v=d1044e3f4b";
import { mainWheel } from "./wheel-detail.js?v=d1044e3f4b";
import { sampleCup } from "./sample-cup.js?v=d1044e3f4b";
import { esc } from "../core/util.js?v=d1044e3f4b";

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
// Raised heads and a folded skin joint share the local angle of the panel.
// Keep the upper lip bright and the shadow below it, even on the dents.
const fastener=(x,y,r=2.35,base=light)=>group(
  dot(.4,.6,2.8,shadow)+dot(0,0,2.25,base,rim,.85)+
  path("M-1.9 .1Q-1.4 -2 .6 -1.75",metal,.8),x,y,0,r/2.35);

function rivets(kind){
  const stain=kind==="stain",wave=kind==="wave";
  const trail=(x,length,tilt)=>group(
    cast("M-7 -2Q-7 -7 2 -6L14 -4L35 -2 20 0 32 1 12 1Q-7 8 -7 -2Z","#101d2e75")+
    cast("M-4 -3Q2 -7 8 -4L25 -1L11 0 22 1Q-5 6 -4 -3Z","#09111cd4")+
    path("M0 -2L16 -1M4 .7L10 .5M12 -4l6 1","#080d15",1.1)+
    dot(0,0,4.3,"none","#050e19",1.2),x,-5,tilt,length/25);
  // Distort the reflected light more than the actual line of fasteners.
  const ridge=(x,y,z,a)=>group(
    cast("M-21 -37C-12 -29 -15 -8 1 12Q-6 -35 3 -48Q-6 -32 -21 -37Z","#162a41a6")+
    cast("M-15 -36C-8 -15 -8 -11 1 12Q-4 -22 1 -40Z","#0c203489")+
    cast("M-3 -47Q-8 -36 1 11Q4 -25 15 -44Q-3 -25 -3 -47Z","#a3c7ef5e")+
    path("M-3 -42Q-6 -29 1 9","#b8d8f0b3",1)+
    cast("M0 12Q8 -1 8 -20Q6 6 0 12Z","#d4e6f482"),x,y,a,z);
  const flow=stain?
    cast("M-54 -5Q-41 -8 -34 -6C-24 -13 -14 -3 -8 -9Q-7 -12 7 -8C21 -7 20 -11 29 -6Q45 -3 52 -3Q60 0 49 -1Q45 1 64 1C35 4 26 1 20 5C16 9 19 17 17 19Q18 26 14 26C8 25 10 19 8 13C6 6 5 10 1 7C-6 11 -10 3 -14 8C-22 13 -18 25 -25 23C-31 20 -27 11 -32 6Q-36 2 -51 3Q-73 0 -42 -1Z","#2277bf75")+
    cast("M-44 -3C-23 -1 -20 -8 -11 -4C0 -2 2 -10 11 -6Q20 -4 34 -1Q27 1 15 2C10 6 18 19 13 22Q10 22 8 3C1 5 -8 2 -17 5C-24 7 -21 21 -24 20C-30 18 -25 7 -30 4Q-33 1 -47 1Z","#459cdeab")+
    path("M-52 .3Q-37 -1 -31 2C-26 3 -29 14 -24 18M-19 4Q-9 2 1 3M4 2Q12 2 12 12M13 15q-2 6 2 7M16 1l33 -1M-13 -4L-2 -5",blue,1)+
    many(12,i=>dot(-40+i*6+(i*7)%5,(i*17)%12-4,.46+(i%3)*.24,"#9fd9ff9e")):"";
  const crease=wave?"M-135 -20H-68Q-43 -20 -38 -17C-20 -12 -14 -25 1 -21S23 -13 40 -19Q49 -22 64 -20H140":"M-135 -20H140";
  const profile=wave?"M-135 0H-59C-47 0 -43 2 -37 2Q-23 3 -13 -1Q-2 -3 6 -1Q20 3 33 1Q44 -1 60 0H140":"M-135 0H140";
  const surface=cast("M-138 -51H150V55H-138Z",alloy)+
    cast("M-138 -51H150V0H-138Z","#3f5b76")+
    cast("M-138 -51H150V-32H-138Z","#486684")+
    cast("M-138 36H150V55H-138Z","#1b3148")+
    seam("M-132 31H140M-130 33H140M-78 -51V-1M-71 0V55M86 -51V0M95 0V55")+
    row(-84,-41,4,0,10,1.5)+row(81,-41,4,0,10,1.5)+
    (wave?ridge(-45,-7,.75,-19)+ridge(5,-3,.82,8)+ridge(33,-8,.75,19):"")+
    path(crease,"#90abc8a6",1.9)+path(profile,shadow,4)+
    group(path(profile,rim,1.35),0,-1.7)+
    row(-119,23,15,17.2,0)+row(-119,-35,15,17.2,0,1.1)+
    (kind==="oxide"?trail(-36,16,15)+trail(-18,20,10)+trail(0,24,12)+trail(18,13,9):"")+
    flow+
    many(15,i=>fastener((i-7)*18,-5+(wave?([1,2,0,-2,1,1,0][i-4]||0):0),i%3?2.4:2.5))+
    (stain?path("M-21 -4q2 4 7 3M-4 -6Q-1 -1 6 -3","#74caff",1.7):"");
  return group(surface,126,62,-3.5);
}
function edgeView(kind){
  const dent=kind==="dent",ice=kind==="ice",smooth=kind==="smooth";
  return skin(`M-2 59Q5 35 43 32L101 27${dent?"C108 26 113 30 121 30S135 24 143 23":"L143 23"}L263 13V90L45 100Q2 103 -2 76Z`)+
    cast("M0 58Q8 73 43 70L261 53V90L45 99Q9 103 0 77Z",dark)+
    cast("M15 92Q26 96 48 94L261 81V89L45 99Q26 100 15 92Z","#080f1e")+
    cast(`M2 55Q11 39 45 34L100 29${dent?"C109 28 114 32 122 32S137 26 144 25":"L144 25"}L261 15V40L48 57Q10 60 2 55Z`,"#44617f")+
    cast("M2 54Q11 47 45 45L261 27V33L45 50Q17 52 2 54Z","#6e8da8")+
    (dent?
      cast("M89 33C105 24 109 29 122 30S139 18 152 32C142 34 143 51 123 57C113 59 99 53 95 40Z","#37516c")+
      cast("M103 35C108 34 116 37 121 36C130 36 135 26 144 27Q135 33 133 42Q130 51 117 52Q105 49 103 35Z","#233e5a")+
      cast("M107 36Q122 42 137 31C133 37 135 43 120 45Q109 46 107 36Z","#1b334b")+
      cast("M102 42C114 60 134 55 142 31C142 57 117 66 102 42Z","#86aac6")+
      path("M2 53Q16 43 46 42L94 38C103 38 106 47 114 51M128 50C135 46 137 36 144 34L261 24",metal,2.1)+
      path("M109 53Q125 66 141 42",dim,1.1):
      path("M2 53Q16 43 46 42L261 24",metal,2.1))+
    seam("M76 30Q47 49 71 97M218 18Q197 38 217 92M32 83L262 66M33 85L262 68")+
    many(11,i=>fastener(74+i*18,75-i*1.35,1.6,alloy))+
    (smooth?group(box(-20,-9,40,18,light,metal,3)+box(-15,-5,30,10,shadow,steel,2)+
      seam("M-13 3H13")+screw(-17,0,1.4)+screw(17,0,1.4),123,50,-4):"")+
    (ice?many(66,i=>{
      const x=43+2.57*i,y=36.7-x*.085+1.7*Math.sin(i*2.3),z=.37+(i%7)*.075;
      return group(path("M0 3L1 -4M.5 0L-3 -2M1 0L4 -3",ink,1.4)+
        dot(0,8+i*23%19,1.3,ink)+dot(2,5+i%6,1,blue)+dot(3,i*9%15,.8,metal),x,y,0,z);
    }):"");
}
function baggage(){
  const skinFold=group(
    cast("M-8 11Q15 -19 50 -38C38 -28 15 9 -8 11Z","#1a3048")+
    cast("M-8 11Q3 0 46 -36Q18 -8 12 0Z",light)+
    path("M-7 10Q9 -6 36 -27",rim,1.45)+
    cast("M9 9Q34 -10 65 -13Q37 2 9 9Z",dark)+
    cast("M12 8Q29 -6 65 -13Q33 -4 12 8Z",light)+
    path("M12 8Q27 -2 47 -8",metal,1.2),161,66);
  return skin("M-1 -1H262V97Q140 117 -1 86Z")+
    cast("M0 1Q121 6 261 0V23Q100 37 0 21Z",light)+
    cast("M0 85Q115 100 260 78V96Q140 117 0 86Z",dark)+
    path("M0 65Q135 83 157 74C168 68 167 83 187 72Q207 67 260 61",blue,4)+
    seam("M0 74Q135 92 157 83C167 81 175 90 190 79L260 70M195 0Q209 58 199 102")+
    row(204,5,4,1.4,10,1.2)+
    skin("M49 9H145Q154 9 154 19V77Q154 84 145 84H46Q38 84 38 77V21Q38 9 49 9Z",shadow,metal)+
    box(43,14,106,65,alloy,rim,7)+box(52,18,86,34,dark,edge,8)+
    box(54,20,81,29,shadow,steel,6)+
    cast("M58 46V25H115L87 46Z",dark)+path("M69 44L91 25H96L74 44Z",edge,1,dark)+
    path("M44 71L146 74",blue,4)+path("M44 76L146 79",rim,1.1)+
    box(120,56,21,11,dark,dim,2)+box(122,57,17,5,light,metal,1.6)+
    box(37,24,7,13,light,metal,1)+box(37,60,7,13,light,metal,1)+
    row(160,10,6,0,11,1.3)+row(74,92,8,14,0,1.3)+
    skinFold;
}

// Hinges and tracks are seen from underneath the wing.
function hinge(type){
  const jam=type==="aileron",tab=type==="tab",flap=type==="track";
  const side=cast("M97 0H107L111 33L104 48L97 28Z",steel)+
    seam("M99 18H149M109 22L106 0M136 21V0")+
    fastener(106,11)+fastener(141,11);
  const bore=dot(127,49,10.2,shadow,metal,1.5)+
    dot(127,49,6.9,light,rim,1.3)+dot(126.2,49,5.8,bg)+
    path("M122 44Q126 41 131 44",ink,1);
  return skin("M-1 -1H261V36L0 49Z",alloy)+skin("M0 66L261 53V121H0Z",alloy)+
    cast("M0 1H260V14L0 28Z",light)+
    cast("M0 67L260 54V64L0 76Z",dark)+
    path("M0 49L260 36M1 66L258 54",metal,1.45)+
    path("M1 51L259 38M0 63L258 51",edge,1)+
    seam("M0 43L260 30M0 72L260 59M26 2V33M238 0V24M29 75V119M235 64V120")+
    row(17,39,13,19,-1)+row(21,81,13,19,-1)+
    many(9,i=>group(path("M0 32L3 4Q5 0 7 4L10 32",edge,2)+
      path("M5 4L7 32",steel,1)+path("M3 4L1 32",dark,1.5),42+i*21,91-i))+
    (flap?
      skin("M79 -1H152L161 72Q163 90 150 92H110L91 76Z",light)+
      path("M101 9Q116 48 126 72",rim,21)+path("M101 9Q116 48 126 72",shadow,18)+
      path("M108 7Q122 44 132 69",edge,1.5)+
      fastener(135,11)+fastener(148,79)+
      dot(118,49,9,dark,metal,2)+screw(118,49)+
      path("M94 77L113 75L171 34M82 98L151 54L173 53","#070e17",1.6)+
      path("M78 92L150 52 177 53M150 52L178 34M107 75L107 56 101 50",dark,5)+
      path("M78 92L150 52 177 53M150 52L178 34M107 75L107 56 101 50",amber,2.6)+
      cast("M163 44Q178 25 191 28Q188 40 163 44Z M107 65Q90 61 88 48Q103 50 107 65Z","#a3b57e"):
      skin("M97 0H150V30L140 55 125 65 105 54 97 27Z",light)+
      side+
      skin("M116 91L109 47Q109 34 128 34Q145 34 145 49L139 91Z",alloy)+
      cast("M110 46Q113 30 134 36Q115 37 116 58L123 90H116Z",light)+
      path("M139 53L135 82M116 54L121 83",steel,1.2)+
      box(102,89,49,18,dark,metal,3)+box(103,89,47,13,light,rim,3)+
      screw(110,96)+screw(143,96)+bore+
      (tab?group(skin("M64 -6H6L0 -12H-12L-18 -6V6L-12 12H0L6 6H64",light)+
        dot(-6,0,5,bg,steel,1.4)+seam("M18 -6V6M21 -6V6M24 -6V6M27 -6V6M30 -6V6"),173,30,-18):
        jam?screw(127,49,6)+skin("M77 51L97 46Q105 46 108 53L96 60Q113 79 122 78L105 100Q96 94 92 84Q81 77 76 71Z","#ad4636",amber,1.3)+
          cast("M77 52L88 57 96 84L105 99Q90 84 91 83L76 71Z","#782e2e")+
          cast("M96 61Q101 72 118 79L105 84Z","#d46d53")+
          path("M88 52L96 62 105 61M82 56L88 73 103 87 122 78","#ffc6a0",1.4):
          ""));
}
function strut(){
  return skin("M-1 9L250 -2 262 25 0 46Z")+
    cast("M0 10L249 -2 254 5 0 22Z",light)+
    path("M0 42L260 21",rim,1.1)+
    many(14,i=>fastener(8+18*i,37-i*1.5,1.65)+fastener(10+18*i,22-i*1.3,1.65))+
    cast("M109 37L184 28L169 61L143 67Z",shadow)+
    skin("M102 34L176 27 160 57 139 69 107 52Z",light)+
    skin("M110 54L129 45 145 64 88 123 48 123Z")+
    cast("M129 65L143 64 87 121 67 121Z",light)+
    cast("M53 121L112 55L119 66L58 120Z",edge)+
    path("M76 119L121 71M111 38L127 37",rim,1.4)+
    fastener(119,40,2,edge)+fastener(143,38,2,edge)+
    seam("M118 77L75 121",metal)+dot(126,57,11,shadow,metal)+screw(126,57,6)+
    crack("M134 51l9 -6 6 2 9 -8 4 1 10 -12")+
    seam("M185 12L193 32M80 20L86 39");
}
function tail(locked){
  // Looking from aft of the left side. The far elevator passes behind
  // the swept fin and the near one projects toward us over the tailcone.
  const far=skin("M104 72L208 54Q216 53 222 55L249 61V64L160 87Z",edge)+
    skin("M106 70L210 53Q214 52 221 54L249 61L160 84Z",light)+
    path("M143 76L232 57M163 76L174 80M181 72L192 76M204 67L215 71M224 61L236 65",dark,1)+
    path("M122 68L210 53",metal,1.55);
  const body=skin("M-1 52Q101 62 160 76L161 87Q129 92 -1 94Z",alloy)+
    cast("M0 80L149 87L33 93L0 93Z",dark)+
    cast("M0 53L117 68L95 70L0 65Z",light)+
    path("M0 66L102 76M0 71L86 80",blue,1.35)+
    seam("M41 56Q48 68 43 93M79 62L81 77M0 87L33 89")+
    row(6,59,5,16,1.6,1.05)+row(9,84,4,14,.8,1.05);
  const fin=skin("M49 57L94 53L145 10Q148 8 151 8L164 10L158 81Z")+
    cast("M54 57L96 54L145 10L153 9L103 58L143 65Z",light)+
    cast("M130 65L157 22L158 80L99 68Z",dark)+
    seam("M112 39L161 44M128 25L162 29M102 53L160 60M107 58L151 13")+
    row(155,18,6,-.8,10,1.1)+
    path("M146 11L162 13",rim,2)+
    skin("M167 10L177 11Q181 11 182 16L188 43L187 79Q187 84 177 83L161 81Z",dark)+
    cast("M168 11L178 13L182 24L167 22Z",light)+
    seam("M167 23L182 24M165 36L186 38M165 50L187 53M164 63L186 66M163 75L182 78")+
    path("M162 25L166 26M160 57L164 58M159 74L162 75",metal,2.2)+
    box(153,5,7,4,"#de6858","#ffbb84",1.6);
  const near=skin("M7 102L44 111L177 83L141 78L12 99Z",dark)+
    skin("M8 99L95 68L132 73L35 105L8 102Z",light)+
    skin("M35 106L136 74L175 81L48 109Z")+
    cast("M9 99L96 68L112 71L51 88Z",rim)+
    path("M49 103L69 104M70 96L91 99M91 90L114 94M112 83L136 89M129 78L154 85",edge,1.2)+
    seam("M25 102L119 72M45 87L78 92M68 78L98 83",metal)+
    path("M127 80L148 84L92 97",rim,1.3);
  const tied=skin("M139 90L153 87L154 94L144 98Z",dark)+
    oval(149,97,4,4.2,shadow,metal,1.7)+
    path("M148 98Q155 100 152 104Q146 107 145 101M152 104L184 120",gold,2.65)+
    path("M155 104L153 108M158 106L156 110M161 107L159 111",amber,1.35);
  const lock=group(box(-17,-6,36,13,shadow,amber,2)+
    box(-18,-7,36,10,"#c28338",gold,1.7)+path("M-15 -5H13",ink,1)+
    screw(-11,-2,3.6)+screw(12,-2,3.6)+
    skin("M12 3L21 1Q23 19 35 33L29 32L26 37Q16 24 12 3Z","#bf4339",amber)+
    path("M17 9L22 22","#ffd4ae",1.3),162,44,-6);
  return far+body+fin+(locked?"":tied)+near+(locked?lock:"");
}

// Panels and fittings use light from the upper left.
function seat(){
  // The pin just catches the near lip. Keep the extra width on its
  // right visible so the adjacent round holes give a size comparison.
  const bore=i=>{
    const wear=i===3,w=wear?16:7.7;
    return group(oval(0,0,w,7,shadow,metal,1)+
      path(wear?"M-15 -1Q-8 -10 9 -5Q15 -4 16 1Q12 -3 2 -2Q-8 -3 -15 2Z":
        "M-7 0Q0 -11 7 0Q0 -5 -7 0Z","none",0,dark)+
      path(wear?"M-15 -4Q-4 -10 11 -7M-17 3Q-13 8 -4 8L4 8":"M-7 -3L-4 -5",wear?amber:rim,1.3)+
      (wear?path("M7 6l9 -1M9 7l13 -1M14 2l5 -1",dim,.9):""),19+i*43,71-i*6.8,-9.2);
  };
  return many(13,i=>line(i*25-30,120,i*25+12,0,"#22374d",1))+
    skin("M-3 56L259 16 264 65 -1 109Z")+
    skin("M-2 54L263 12V52L-1 95Z",light)+
    path("M-1 60L261 19M0 88L260 46",rim,2)+
    seam("M0 91L260 49M0 105L260 62")+many(9,i=>fastener(8+i*28,98-i*4.6,1.7))+
    many(6,bore)+
    skin("M124 -1H153V17L150 21H127L124 18Z",light)+
    path("M128 -1V18M132 -1V18",rim,1)+
    skin("M131 22H146V51Q139 56 131 52Z",steel)+
    cast("M132 21H140V53L132 52Z",metal)+path("M134 26V49",ink,1.5)+
    oval(138.5,51,7.5,2.4,light,rim)+
    box(124,17,29,7,alloy,metal,2)+path("M127 19H133",ink,1.2);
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
  // This is a floating card viewed through the front of a bowl. Project
  // the five-degree marks and the larger numerals on the same cylinder.
  const card=many(19,i=>{
    const angle=(i-9)*Math.PI/36;
    const x=130+106*Math.sin(angle),depth=1-Math.cos(angle);
    const y=43+17*depth;
    const name=({3:"3",9:"N",15:"33"})[i];
    return line(x,y,x,y+(name?13:i%2?10:6),ink,name?2.4:1.45)+
      (name?group(label(0,0,name,ink,"middle",20),x,76+12*depth,0,1-depth*.65):"");
  });
  return box(28,4,204,112,dark,metal,17)+box(30,6,200,105,alloy,steel,15)+
    path("M45 6H214Q230 6 230 23M30 24Q30 7 45 6",rim,2)+
    many(4,i=>screw(i%2?218:42,i>1?102:15,4.2))+
    box(43,16,174,88,dark,edge,17)+box(47,20,166,80,shadow,rim,14)+
    cast("M50 47Q130 25 210 47V91Q133 76 50 91Z",dark)+
    cast("M50 47Q130 26 210 47V89Q130 71 50 89Z","#273546")+
    path("M51 47Q130 26 209 47M51 89Q130 71 209 89",steel,1.25)+card+
    cast("M48 35Q48 21 62 21H98Q77 34 88 99H62Q48 99 48 86Z","#cceaff22")+
    cast("M212 33V87Q212 99 200 99H181Q192 41 173 21H198Q212 21 212 33Z","#accbe720")+
    box(48,21,164,78,"#cfefff1e","none",13)+
    path("M130 22V98",shadow,2.1)+path("M130 22V98",gold,1.2)+
    cast("M127 21H133L130 30Z M127 99H133L130 90Z",gold)+
    oval(166,33,19.5,11,shadow,rim,1)+oval(166,32,18.5,10,"#476783",ink,1.15)+
    cast("M149 33Q166 41 183 31Q179 42 165 41Q152 41 149 33Z","#30495d")+
    path("M152 31Q154 26 163 25M175 38L178 36",ink,1.85)+
    dot(167,25,1.2,ink)+path("M52 35Q54 23 65 24H99",rim,1);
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
    cast("M0 78Q67 54 118 43L129 43L58 66Z",light)+
    path("M164 32L197 31M213 31Q245 30 250 43",rim,1.4)+
    cast("M142 33L146 41L152 45L159 29L150 40Z",light)+
    path("M143 33L150 41 157 30",amber,2.1);
}
function spinner(){
  return skin("M-1 92Q72 14 205 14L219 109H-1Z")+
    cast("M-1 102Q88 69 212 63L219 109H-1Z",dark)+
    cast("M34 67Q106 19 204 17L206 33Q162 26 115 40Z",light)+
    path("M10 86Q98 18 182 20",rim,2)+
    path("M1 103Q95 68 215 64",edge,2.4)+path("M72 94L145 79",edge,1.4)+
    skin("M204 10H244L260 110H216Z",light)+seam("M212 11L225 107")+
    screw(188,39,6)+screw(194,87,6)+screw(237,69,5)+
    crack("M182 41l-13 4 -3 -2 -8 7 -6 -2 -20 10");
}
function cowl(plug){
  const blade=skin("M-6 -19Q-11 -52 -3 -104H12Q7 -59 5 -19Z",alloy,rim)+
    cast("M-5 -20Q-10 -48 -2 -103H2L-2 -30Z",steel)+
    path("M3 -82Q-1 -47 0 -26",light,1.25);
  const nose=dot(130,49,29,shadow,metal,1.35)+dot(130,49,27,alloy,edge,1)+
    dot(127.5,46,21.5,light)+dot(124.5,43,15,steel)+
    cast("M105 48A24 24 0 0 1 134 24Q110 35 119 40Z",metal)+
    cast("M105 57Q129 46 156 54Q136 91 111 66Z",dark)+
    path("M105 55Q136 45 156 52M119 69Q135 77 148 64",rim,1);
  const nest=cast("M165 43Q183 51 193 45Q221 47 231 40L225 58Q203 70 170 59Z","#795a3d")+
    many(15,i=>path(`M${167+i*5%21} ${37+i*23%21}Q${190+i*17%18} ${50+i*11%19} ${218+i*7%12} ${35+i*5%23}`,
      ["#895830","#e5ae69","#bb7944","#cd9b62","#705237"][i%5],1+i%3*.55))+
    path("M180 54L192 46L207 34L209 29M192 46L192 34M220 53L209 45L207 42M209 45L206 46M188 58L178 43L169 42","#b67341",2.3)+
    path("M209 57Q182 60 166 38M215 34Q198 56 181 54M190 42L183 37L181 31M189 42L175 40",amber,1.3);
  const cover=box(28,29,69,35,"#883130","#ff9d76",13)+
    box(34,31,57,26,"#b64d40","#ffc6a5",9)+
    path("M41 34H85M36 40L39 39M83 36L87 44","#d97564",1.7)+
    path("M49 46Q57 64 75 46","#612324",5)+
    path("M49 46Q57 60 75 46",ink,3.5)+
    skin("M57 54L68 52Q70 66 76 69L86 94 81 91 77 99L68 74Q59 63 57 54Z","#ba433b",amber)+
    path("M65 56Q65 63 71 68M74 75L80 91","#ea7962",2);
  return skin("M5 62Q9 27 59 18Q135 3 210 20Q250 25 256 62L242 95Q239 109 133 109Q28 109 20 97Z")+
    cast("M7 66Q128 96 254 66L241 95Q233 108 133 108Q32 108 21 97Z",dark)+
    cast("M10 50Q18 22 68 18Q135 6 210 21Q242 27 250 48Q240 24 163 25H80Q19 24 10 50Z",light)+
    seam("M6 66Q118 88 254 66")+row(32,75,4,19,1.7)+row(169,80,4,19,-1.7)+
    many(2,i=>group(box(-3,-3,76,41,light,rim,16)+box(0,0,70,35,shadow,metal,13)+
      path("M2 21V13Q2 2 15 2H53Q69 2 68 15",dark,3)+
      many(8,j=>line(10+j*7,8,10+j*7,28,edge,1.5))+
      path("M8 16H61M8 19H61",edge),28+i*135,29))+
    box(94,83,72,17,shadow,steel,3)+many(10,i=>line(103+i*6,86,103+i*6,97,steel))+
    (plug?cover:nest)+group(blade+group(blade,0,0,180),130,49,23)+nose;
}
function oilCap(){
  const ribs=many(9,i=>{
    const a=(i-4)*.31;
    return line(21*Math.sin(a),-6+7*Math.cos(a),21*Math.sin(a),7+7*Math.cos(a),i<4?"#ffcc84":amber,1.25);
  });
  return skin("M1 31Q91 -3 261 15V108L1 110Z")+
    cast("M0 39Q108 4 261 22V31Q114 16 0 48Z",light)+
    skin("M32 41L196 28 223 87 34 101Z",shadow)+row(49,35,7,22,-2)+
    skin("M32 41L34 101 12 88 13 28Z",light)+
    seam("M30 45L18 36 17 85 30 94ZM35 104L227 90")+
    path("M33 53L34 68M34 77V92",metal,3)+
    path("M59 96Q72 67 97 66M175 86Q163 56 151 49M181 45L201 81",edge,6)+
    path("M56 96Q72 64 96 64M181 43L202 80",steel,1)+
    skin("M98 61H141V85Q120 98 98 87Z")+cast("M99 64H111V91Q106 91 99 87Z",light)+
    oval(119.5,62,21.5,9.5,alloy,metal)+oval(119.5,62,17.5,6.5,shadow,steel)+
    path("M99 70Q120 82 140 70M99 74Q120 86 140 74",rim,1.05)+
    path("M116 65L132 45",metal,4)+
    group(skin("M-22 -6H22V7C22 17 -22 17 -22 7Z","#825128",gold)+
      cast("M-20 -5H-5V13Q-17 13 -20 9Z","#a46729")+
      ribs+oval(0,-6,22,7,"#a16e34",gold,1.25)+
      box(-16,-12,31,7,"#95612f",gold,1.6)+path("M-14 -11H10","#ffe4ad",1.45),131,46,29);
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
  const chalk=cast("M103 37Q118 28 135 30C142 32 143 24 154 28Q163 23 167 25Q177 19 200 19L188 22Q207 18 236 16Q218 23 193 25L210 24Q199 29 182 30Q167 39 130 41Z","#c4d7df7a")+
    cast("M122 37Q127 32 140 33L153 30 150 33Q160 28 172 28Q182 28 197 23Q173 32 157 34L162 35Q145 40 128 39Z","#e8eef4cf")+
    path("M124 37L158 33M161 32L180 28M194 24L214 21",ink,1.3)+
    many(44,i=>dot(128+(i*29%89),31-.15*(i*29%89)+Math.cos(i*7)*5+(i%3),.5+(i%4)*.28,i%2?"#ecf0f2bb":"#c7e1f7ad"));
  const oil=cast("M16 31C23 27 29 31 36 28Q42 27 53 31C60 34 67 30 76 36Q72 40 61 37Q52 37 50 45L48 51L42 47Q40 36 29 36Z","#834625bb")+
    cast("M28 31Q43 30 58 35C43 36 50 55 46 59C41 56 45 46 41 40Q38 35 28 31Z","#ba7329")+
    path("M35 32Q43 33 44 44M47 39Q48 34 55 35M66 34L72 37","#ffda92",1.35)+
    drop(45.8,62,"#cb8038",.95)+
    oval(47,110,41,3,shadow)+
    skin("M22 110Q26 107 35 108Q50 104 67 109C74 111 59 111 55 112C46 114 44 111 29 112Z","#754624",amber,.7)+
    path("M33 109L41 108M51 109H60",gold,1)+oval(77,109,3,1,"#b16a2b");
  return skin("M-1 -4H262V36Q155 70 28 43Z")+
    cast("M-1 11Q136 32 262 1V14Q130 45 0 22Z",light)+
    seam("M3 21Q134 54 259 18M51 33L64 48M235 27L242 41")+
    many(10,i=>fastener(68+i*19,46-((i-3)**2)*.29,1.8))+
    oval(110,41,46,12,dark,rim)+oval(110,41,41,9,shadow)+
    (exhaust?chalk:oil)+
    skin("M79 37Q99 32 130 37Q142 61 178 70L166 103Q95 86 79 37Z",exhaust?"#574b45":light)+
    cast("M80 38Q101 77 171 90L165 102Q96 86 80 38Z",dark)+
    cast("M102 36H117Q133 64 171 75L168 79Q125 70 102 36Z",exhaust?"#927c6c":steel)+
    path("M88 42Q110 78 169 86",exhaust?"#bca188":rim,1.3)+
    path("M93 63Q105 59 128 45",shadow,1.6)+path("M94 65Q109 60 130 47",rim,.95)+
    group(oval(0,0,13.5,17,light,metal,1.35)+oval(0,0,11,15,shadow,rim,1)+
      path("M-10 3Q-9 13 0 14",edge,1.7),172,86,18);
}

// The training evidence is intentionally localized. The marker draws
// attention after the decision without covering a hole, leak or reading.
const clues={
  fuselage: [baggage,180,58,27,"The skin beside the baggage door has diagonal creases."],
  wing: [()=>edgeView("dent"),120,40,23,"A dent interrupts the smooth leading edge."],
  ailerons: [()=>hinge("aileron"),95,68,30,"A strip of cloth is caught in the gap beside a hinge."],
  flaps: [()=>hinge("track"),122,59,25,"A twig crosses the roller track."],
  struts: [strut,153,42,26,"A line runs out from the strut fitting."],
  fuel: [()=>group(sampleCup(true,true,false),18,-4,0,.8),130,97,22,"A pale layer has settled below the blue fuel."],
  empennage: [()=>tail(false),149,100,14,"A line still connects the tail to the ramp."],
  fin: [()=>fairing(true),158,29,19,"A crack in the fin tip continues past a small round hole."],
  hstab: [()=>edgeView("ice"),130,35,28,"Small white crystals roughen the leading edge."],
  rudder: [()=>tail(true),162,43,25,"A clamp bridges the fixed fin and the rudder."],
  elevator: [()=>hinge("pin"),127,49,16,"The hinge has an open hole where a fastener should be."],
  trimtab: [()=>hinge("tab"),146,40,36,"The rod end is hanging beside its attachment."],
  gear: [()=>mainWheel("leak"),80,75,19,"Reddish fluid hangs from a fitting on the inboard side of the wheel."],
  powerplant: [()=>leak(false),45,53,23,"An amber drip hangs from the lower cowling."],
  engine: [oilCap,124,52,30,"The dipstick cap rests at an angle against the rim of the filler neck."],
  propeller: [prop,150,36,16,"A small V-shaped nick interrupts the edge of a propeller blade."],
  cowling: [()=>cowl(true),62,48,32,"A red plug fills one of the two cooling inlets."],
  rail: [seat,148,51,21,"One of the holes under the seat pin is elongated."],
  startup: [displays,199,65,37,"A red X on startup is replaced by a plausible oil temperature reading."],
  compass: [compass,167,34,24,"The wet compass is cloudy with a bubble at the top."],
  repaired: [()=>fairing(false),147,35,16,"A crack ends at a hole, with no visible line beyond."],
  oxide: [()=>rivets("oxide"),116,57,29,"Dark trails surround four rivet heads."],
  stain: [()=>rivets("stain"),139,69,22,"A blue stain follows a line of rivets."],
  vent: [()=>cap(true),83,43,25,"Air rushes into a tank as the filler cap lifts."],
  secured: [()=>cap(false),127,61,30,"The filler cap is seated and latched."],
  cords: [roll=>mainWheel("wear",roll),165,59,17,"Parallel cords show through a worn patch of tire tread."],
  even: [roll=>mainWheel("clear",roll),168,60,17,"The tire grooves are even across the tread."],
  twigs: [()=>cowl(false),198,48,28,"Twigs and dry grass lie behind a cooling inlet."],
  spinner: [spinner,161,50,35,"A fine crack radiates from a spinner screw."],
  oil: [dipstick,148,61,16,"The cold oil level reaches the six quart mark."],
  exhaust: [()=>leak(true),161,32,25,"Chalky white residue trails back beside the exhaust."],
  spar: [()=>rivets("wave"),110,43,33,"Waves in the wing skin interrupt the straight spar line."],
  smooth: [()=>edgeView("smooth"),123,50,24,"The leading edge is smooth and the stall warning opening clear."]
};

export function closeUp(id,roll=false){
  const [draw,x,y,r,alt]=clues[id];
  const body=`<g opacity=".52">${grid(0,0,260,120,13,6)}</g>`+draw(roll)+ring(x,y,r);
  return `<svg viewBox="0 0 260 120" class="inspection-art" role="img" aria-label="${esc(alt)}">${body}</svg>`;
}

export function inspectPart(key,reason){
  const link=key==="gear"?'<a class="flight-link" href="#/teach/gl1/subs/1/wheel">Find the brake in 3D →</a>':"";
  return `<div class="inspection-detail">${closeUp(key)}
    <details><summary><span>Show the risk</span><span>Hide the risk</span></summary>
    <p>${esc(reason)}</p>${link}</details></div>`;
}
