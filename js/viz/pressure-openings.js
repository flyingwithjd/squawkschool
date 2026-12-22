// A low, forward-quarter view makes both openings visible. Their size
// is exaggerated for inspection. The instrument lesson and the airplane
// checklist share these views, including the location of each opening.
import {path,line,box,group,dot,many,label} from "./plot.js?v=d1044e3f4b";
import {steel,edge,metal,shadow} from "./drafting.js?v=d1044e3f4b";

const blue="#17283b",slate="#314b65",light="#6e8eae",gold="#ffd066",warn="#ff966c";
const part=(d,fill=slate,stroke=metal,w=1.2)=>path(d,stroke,w,fill);
const wash=(d,fill)=>path(d,"none",0,fill);
const oval=(x,y,rx,ry,f,c="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const rivets=(x,y,n,dx,dy,r=1.42)=>many(n,i=>dot(x+i*dx,y+i*dy,r,light,metal,.54));
const wing=()=>part("M17 10L235 4Q253 5 261 14L268 25L198 43L65 41Z",blue,steel)+
  wash("M20 11L235 5Q250 5 259 14L263 19Q245 9 232 9Z",slate)+
  path("M41 19L233 14M57 30L234 24M65 12L99 41M120 11L134 41M216 8L224 35",edge,1)+
  rivets(64,22,11,15,-.44,1.1)+rivets(128,14,3,4,10,1)+
  oval(180,36,41,5,"#0d1828")+
  part("M148 35Q175 30 203 34L206 41Q177 52 144 42Z",slate)+
  oval(175,41,30.5,5.9,blue,steel)+
  part("M154 42Q175 38 196 42L195 51Q177 57 155 51Z",slate)+
  path("M157 46Q175 51 194 46M159 49Q174 53 191 49",light)+
  dot(150,41,1.7,light,metal,.9)+dot(200,41,1.7,light,metal,.9);
function sleeve(){
  const thread="#ffc799";
  return part("M67 105Q65 120 76 133L96 155L119 143Q110 123 95 118L90 104Z","#8b3f32",thread)+
    wash("M68 106H91L95 118Q101 120 105 124L75 130Q67 119 68 106Z","#582d2d")+
    path("M73 123Q85 117 93 120M80 135L96 151 113 142M88 135L96 144",warn,.87)+
    part("M37 75Q65 70 110 72L131 71L142 75Q149 94 144 109L114 113L58 115L38 113Q24 97 37 75Z","#593628",gold,1.56)+
    wash("M38 77L127 73L142 77L141 83L36 84Z","#915b36")+
    wash("M36 104L142 100L143 107L58 114L38 112Z","#382a25")+
    path("M40 78Q34 98 43 110M128 73L130 110M133 73L135 110M139 78L143 85M66 114L58 105",warn,.9)+
    label(84,99,"COVER",gold,"middle",14)+
    path("M32 60H84M32 60l8-6m-8 6 8 6",gold,2);
}
export function pitot(covered,blocked,heat){
  const tint=heat?gold:metal;
  const tube=part("M158 42Q174 45 192 42V81Q193 102 170 104L64 110Q56 110 45 103V87L64 80L147 75Q158 74 158 62Z",heat?"#794821":slate,tint,1.65)+
    wash("M162 43L169 44V63Q170 81 148 82L62 87L46 91V87L64 81L148 76Q162 74 162 61Z",heat?"#e6a758":light)+
    wash("M183 44L191 43V81Q192 101 170 103L64 109L46 102V99L64 102L157 97Q185 95 183 73Z",heat?"#52351f":"#152a3f")+
    path("M46 95L64 93 149 88Q177 87 177 63V45M160 57Q177 62 191 57M64 81Q52 94 65 109M71 81Q60 93 72 109",heat?warn:steel,1.1)+
    path("M80 83L146 79",tint,1.15)+
    oval(45,95,5.7,8.45,blue,tint,1.7)+oval(44.5,95,3.65,6,shadow,gold,1.1)+
    oval(112,104,6.2,3.5,shadow,blocked?warn:gold,1.4)+
    (blocked?part("M107 104L109 101 113 102 116 101 118 105 115 108 111 107 109 108Z","#bc6441",warn,1):"");
  return wing()+tube+(covered?sleeve():
    path("M39 102L26 121V128M111 111L144 132H176",gold,1.34)+
    label(45,145,"INLET",gold,"middle",13.5)+label(208,137,"DRAIN",blocked?warn:gold,"middle",13.5))+
    (heat?many(3,i=>path(`M${83+i*19} 73q-8-7 0-14t0-10`,gold,1.96)):"");
}

function tape(){
  return part("M48 68L213 56L223 60L225 88L55 103L51 99L52 93L48 89L50 81L47 76Z","#dfb77467","#ffd29d",1.12)+
    wash("M62 68L80 67L104 98L87 99ZM85 66L90 66L114 97L109 98ZM180 59L187 59L211 89L204 90Z","#fff1c747")+
    path("M50 72L109 69L152 65M137 87L206 81M53 95L78 91L66 96M205 86L218 85","#f9ddab",.83)+
    part("M204 57L219 50L230 62L223 69Z","#976349","#ffd29d",1.05)+
    path("M210 56L222 64","#fae5bb",1.2);
}
function plate(){
  return part("M9 25L271 9V138L9 152Z",blue,edge)+
    wash("M10 127L270 113V137L10 151Z","#101d2d")+
    path("M10 52L270 39M10 127L270 113M73 22L67 148M233 12L227 140",steel,.93)+
    rivets(21,44,15,17,-.86,1.15)+rivets(20,135,15,17,-.93,1.15)+
    rivets(64,60,5,-.62,14,1.09)+rivets(239,50,5,-.62,14,1.09)+
    dot(141,84,54,shadow)+dot(140,80,52,slate,steel,1.15)+
    path("M91 64A52 52 0 0 1 158 31M182 110Q173 123 157 129",metal,1.28)+
    many(8,i=>{
      const a=(i+.5)*Math.PI/4;
      return group(dot(0,0,3.45,blue,steel,1)+dot(0,0,2.38,light)+line(-1.7,0,1.7,0,shadow,1.1),140+43.6*Math.cos(a),80+43.6*Math.sin(a),i*45+7);
    });
}
export function fitting(partName,fault,checked){
  if(partName==="port")return plate()+dot(140,80,34,"#23394f",edge,.86)+
    path("M109 73A32 32 0 0 1 154 51",light,1.09)+dot(140,80,13,blue,steel,1.55)+
    dot(140,80,9.5,light,metal,1)+dot(140,80,5.7,shadow,metal,1)+
    (fault?tape():"");
  // Filler cap. The handle changes from raised to seated.
  return plate()+dot(140,80,36,shadow,metal,1.6)+dot(140,79,32,slate,checked?metal:gold,1.4)+
    path("M116 67Q130 46 154 55M130 103Q156 108 163 91",steel,1.3)+
    box(111,70,58,20,shadow,steel,4)+
    (checked?box(114,73,52,14,slate,gold,2)+line(119,77,160,77,light,1.38):
      part("M114 79L153 50L163 61L124 88Z",slate,gold,1.3)+path("M122 76L153 54M132 79L159 60",light,1.25))+
    dot(121,80,4.24,blue,metal,1.15)+line(119,79,123,81,metal,1);
}
