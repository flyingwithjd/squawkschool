// Side profiles for comparing pilot category and class ratings. Each
// fits in a 220 × 110 space. Gold picks out the distinguishing feature.
// These are aircraft examples, not conversions to the same airframe.
import { path,line,box,dot,group,many,gold,ink,blue,bg } from "./plot.js?v=0307e35d86";
import { metal,steel,edge,shadow } from "./drafting.js?v=0307e35d86";

const panel="#223952",glass="#102233",amber="#82582d";
const skin=(d,c=panel,l=metal,w=1.3)=>path(d,l,w,c);
const seam=(d,c=steel,w=1)=>path(d,c,w);
const bolt=(x,y,r=1.6)=>dot(x,y,r,shadow,metal,.8);
const oval=(x,y,a,b,c,fill="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const strut=(a,b,x,y,c=metal)=>line(a,b,x,y,shadow,4)+line(a,b,x,y,c,1.8);
const wheel=(x,y,r,c=metal)=>dot(x,y,r,"#090f1a",c,1.2)+dot(x,y,r*.52,panel,steel,.85)+
  dot(x,y,r*.24,c)+seam(`M${x-r*.8} ${y}q0 ${-r*.8} ${r*.8} ${-r*.8}`,steel,.65);
const ground=(y,x=110,w=86)=>oval(x,y,w,3.2,"none",shadow)+line(13,y,209,y,edge,1);
function prop(x,y,r){
  return group(oval(0,0,3.2,22,edge)+skin("M-1 0Q-4 -13 0 -22Q3 -20 1 -3L1 0Q4 13 0 22Q-3 20 -1 3Z",steel,metal,.8)+
    seam("M-1 -19h2M-1 19h2",gold,2)+dot(0,0,2.7,panel,metal,.8),x,y,0,r/22);
}
function trainer(gear) {
  const tail=gear==="tail",water=gear==="sea";
  const plane=skin("M18 48L13 16L24 17L46 44L102 42L118 34H152L168 48L193 50L198 54V62L188 67L168 70H119L92 62L29 54L16 52Z")+
    skin("M26 50L106 48L118 57H195L183 64L130 66Z","#355170","none")+
    seam("M37 45L40 53M111 54L117 65M126 35L126 69M155 37L160 68M168 50L168 66M181 51L181 63M192 51L192 62M24 19L27 46",steel,.86)+
    path("M37 49L109 54L136 61L196 57",blue,1.4)+
    skin("M107 46L120 39H124V50H114Z M129 39H149L154 50H129Z M153 39L165 49H157Z",glass,metal,.95)+
    seam("M133 48L138 40M138 48L142 41",edge,1)+line(149,54,153,54,metal,1.2)+
    skin("M9 48L25 45H49L51 48L35 50H10Z","#304865")+
    skin("M96 33L141 31Q160 31 161 35L158 37H114Z","#415d7b")+
    path("M102 34L134 34",steel,1.1)+
    strut(115,36,140,67)+line(113,33,109,24,steel,1.3)+
    skin("M194 54L201 54L207 57L203 60H195Z",steel)+prop(200,57,22)+
    path("M182 65h6M56 50L82 52",metal,1)+dot(17,15,1.45,"#ff927e");
  if(tail){
    const tailgear=strut(28,54,23,61,gold)+wheel(23,62,3.4,gold)+
      strut(139,69,155,85,gold)+strut(155,85,163,70,gold)+wheel(155,85,6.1,gold);
    return ground(91)+group(group(plane+tailgear,-155,-85),155,85,-10.9);
  }
  if(water) {
    const sea=box(3,93,214,9,"#1b3a4c","none",1)+many(14,i=>line(9+i*14,93+i%5*2,16+i*14,93+i%5*2,steel,.86));
    const gear=strut(109,65,93,83)+strut(111,65,145,83)+strut(168,70,122,83)+
      strut(169,68,174,83)+skin("M48 83L151 82Q188 83 201 76L195 86L167 94H123V91L62 92L48 88Z",amber,gold,1.55)+
      path("M51 86L168 86L194 82M64 84V90M91 83V90M121 83V90M150 83V92",gold,.82);
    return sea+gear+plane;
  }
  const mains=strut(140,68,132,85,gold)+wheel(132,85,6,gold);
  const nose=strut(176,67,176,86,gold)+box(173.5,70,5,8,panel,gold,1)+wheel(176,86,5,gold);
  return ground(91)+plane+mains+nose;
}

function rotor(x,y,r,power) {
  return group(oval(0,0,r,5,edge)+
    skin(`M-${r} -2H-13L0 0L12 -1H${r}V2H15L0 1H-${r}Z`,power?amber:edge,power?gold:metal,1.05)+
    line(-r,0,-r+5,0,ink,2)+line(r-5,0,r,0,ink,2)+
    bolt(0,0,2.7),x,y,-2);
}
function helicopter(){
  return ground(94)+strut(116,72,114,94)+strut(160,73,156,94)+seam("M92 93H174Q182 93 186 86",metal,2.3)+
    skin("M20 45L14 27L21 26L39 44L89 49L112 35H144L154 42Q173 43 185 65Q190 78 168 79H115L90 60L25 50Z")+
    skin("M147 46L148 66H182Q173 48 159 46Z M120 46L143 44V65H120Z M102 50L115 47V61H104Z",glass,metal,1.2)+
    path("M165 49L170 66M134 46L122 61M156 51L151 60",steel,1)+
    seam("M118 46V75H145V44M95 53L52 50M107 64L117 73H177",blue)+
    box(114,32,25,8,panel,metal,3)+many(4,i=>line(118+i*4,34,118+i*4,38,shadow))+
    strut(125,33,125,19,gold)+strut(117,33,122,23,steel)+
    dot(24,46,12,"none",edge,.9)+seam("M14 53L34 39M18 36L30 56",metal,1.45)+bolt(24,46,2)+rotor(125,18,86,true);
}
function gyro(){
  return ground(96,122,69)+strut(116,72,110,90)+wheel(110,91,5)+
    strut(153,72,161,91)+wheel(162,92,3.8)+
    skin("M41 74L34 47L42 45L51 70H102L109 60H166Q174 68 162 76L120 80L61 74L44 83Z")+
    strut(115,68,108,19)+strut(113,68,140,63)+
    skin("M119 62Q126 36 145 44L163 62Z",glass,metal)+
    seam("M149 49L141 60M129 48L125 60M145 69L164 67",blue,1.3)+
    box(94,43,20,17,panel,metal,3)+many(4,i=>line(97,46+i*3,104,46+i*3,steel))+
    line(95,48,87,48,gold,3)+prop(87,48,19)+
    rotor(108,18,92,false);
}
function tilt(){
  return ground(98)+strut(100,68,96,90)+wheel(96,91,6)+strut(159,67,164,92)+wheel(164,93,5)+
    skin("M16 52L10 21H22L42 50L84 43L96 36H149L167 44L189 61Q193 70 170 75L87 73L66 64L17 57Z")+
    skin("M25 54H53L46 58H22Z M147 42L163 46L175 56H150Z",glass,metal)+
    many(5,i=>box(68+14*i,52,8,8,glass,steel,2))+
    path("M28 54L141 65H180M159 46L164 56",blue,1.25)+
    strut(78,42,139,38,metal)+
    skin("M95 23L106 19L118 24L117 56L109 67H100L95 49Z",amber,gold)+
    seam("M96 31H116M96 49H116",gold)+dot(107,41,6,panel,metal)+
    strut(107,22,107,12,gold)+rotor(107,12,85,true);
}
function glider(){
  return skin("M10 54L3 26H14L32 51L127 52Q161 32 201 54Q215 61 195 67L157 67L122 59L14 57Z")+
    skin("M146 52Q177 31 201 55L186 55Z",glass,blue)+
    path("M167 43L164 52M27 55L185 62",blue,1.1)+
    skin("M3 25H29L31 28H5Z",steel)+
    skin("M81 52L149 49Q158 50 151 54L84 56Z",amber,gold)+
    wheel(141,65,3.5)+seam("M10 82Q71 85 100 68M160 80Q189 80 205 67",edge,1.05);
}

function airship() {
  const gondola=skin("M83 73H132L129 87L123 90H90L83 82Z")+
    many(5,i=>box(93+6*i,80,4,4,bg,metal,.55))+line(84,82,75,82,gold,2)+prop(75,82,10);
  return gondola+skin("M29 49L11 16L28 16L69 34V66L32 92L14 91Z")+
    skin("M22 50Q28 23 116 15C174 7 205 25 207 47Q209 81 138 82Q55 80 22 50Z","#304b69")+
    seam("M23 50Q73 21 141 24Q190 24 206 47M23 50Q109 54 206 47M23 50Q128 92 206 47",steel,1.2)+
    seam("M89 20Q59 42 86 73M177 19Q201 43 178 77",edge,1.1)+
    skin("M10 48L57 46L67 51L17 53Z",amber,gold)+
    prop(134,84,10)+strut(122,83,132,83,gold);
}
function balloon(){
  return group(skin("M-9 34C-21 21 -34 7 -34 -5C-34 -46 34 -46 34 -5C34 9 18 26 9 34Z","#5a4432",gold)+
    many(5,i=>{
      const x=i-2;
      return seam(`M${x*4} 34Q${x*21} -9 ${x*6} -31`,gold,1.1);
    })+path("M-29 -18Q0 -10 29 -18L33 -9Q0 0 -33 -9Z",metal,1.1,"#4a708c")+
    path("M-33 -4Q0 7 33 -4L30 5Q0 14 -30 5Z",ink,1,metal)+
    seam("M-9 34L-8 47M9 34L8 47M-5 33L-4 48M5 33L4 48",metal)+
    skin("M-8 46H8L7 55H-7Z",amber,gold)+
    box(-6,37,12,4,panel,metal,1)+line(-5,51,5,51,gold),109,44);
}
function carriage(x,y){
  return group(strut(-15,-8,-21,1)+wheel(-21,2,4.8)+strut(18,-6,22,3)+wheel(22,4,3.4)+
    skin("M-29 -19L-4 -10L30 -8L25 -3H-17Z","#314a60")+
    box(-26,-22,13,11,panel,metal,2)+prop(-29,-17,13)+
    strut(-15,-16,0,-6)+dot(0,-20,4.1,steel,metal)+
    path("M0 -16V-10L7 -13 15 -7",metal,2.7),x,y);
}
function trike(){
  return group(strut(-8,-9,-14,-51)+strut(-9,-32,16,-25)+
    skin("M-89 -44L58 -65L67 -62Q4 -42 -89 -44Z",amber,gold,1.5)+
    seam("M-89 -44L-20 -25L58 -63M-19 -25L16 -25L-4 -51",steel)+carriage(0,0),123,84);
}
function poweredChute(){
  return group(many(9,i=>line(-8,-18,-72+i*16,-64,metal,.9))+
    skin("M-75 -62L-80 -69Q-45 -97 48 -81L72 -71L65 -57Q20 -72 -75 -62Z",amber,gold,1.4)+
    many(8,i=>line(-65+i*16,-75-7*Math.sin(i*.41),-63+i*16,-63-3*Math.sin(i*.41),gold,.85))+
    carriage(0,0),110,99);
}

const drawings={
  nose:()=>trainer("nose"),tail:()=>trainer("tail"),floats:()=>trainer("sea"),
  helicopter,gyro,tilt,glider,balloon,airship,trike,chute:poweredChute
};
export function profile(kind,x,y){
  return group(drawings[kind](),x,y);
}
