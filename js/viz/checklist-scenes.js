// Exterior and emergency detail views. A selection changes the picture,
// including an unhelpful selection. No animation or sound is required.
import {toeBrakes} from "./cockpit-details.js?v=c2f8d58401";
import {box,dot,path,line,group,many,label,arrow,ink,gold,blue,cloud} from "./plot.js?v=c2f8d58401";
import {aircraft,onRamp,overhead,bracket,steel,metal,shadow,edge,ice,hangar} from "./drafting.js?v=c2f8d58401";
import {wingRib,edgeSkin} from "./wing-rib.js?v=c2f8d58401";

const face="#1b2d44", amber="#654623", orange="#ff956c";
const tag=(x,y,t,c=metal,size=14)=>label(x,y,t,c,"middle",size);
const bolt=(x,y,r=3)=>dot(x,y,r,shadow,metal,1.2)+line(x-r*.5,y+r*.4,x+r*.5,y-r*.4,steel,1);
const foam=(y,c=steel)=>path(`M5 ${y}q11-5 22 0t22 0t22 0t22 0t22 0t22 0t22 0t22 0t22 0t22 0t22 0t22 0`,c,1.4);

// Light wind across large swells in this example. The arrows show where
// the air is moving. The crests are lines on a plan view, not wave profiles.
function swell(value){
  const across=value==="Into wind";
  return tag(65,22,"Light wind",blue)+tag(210,22,"Swell crests",metal)+
    path("M208 28L227 45",metal,1.2)+dot(227,45,2.5,metal)+
    many(5,i=>{
      const y=44+i*19;
      return path(`M8 ${y}q32-4 64 0t68 0t64 0t66 0`,i%2?steel:metal,1.6)+
        line(76,y+5,122,y+4,edge)+line(182,y+5,250,y+4,edge);
    })+many(2,i=>arrow(42+i*18,32,42+i*18,76,blue,2.4,8))+
    (value?(across?arrow(146,129,146,29,gold,2.4,9):arrow(80,81,258,81,gold,2.4,9))+
      overhead(146,81,87,across?0:90)+tag(140,149,across?"Across crests":"Along crests",gold,15):"");
}
function waterContact(seen){
  const y=seen?78:56;
  const cushion=path("M229 71Q211 50 218 28Q224 12 241 19Q255 23 253 45L249 59V71",metal,1.6,face)+
    path("M222 31L215 46H222L225 54M241 50L246 41",steel,1.3)+
    path("M203 32Q206 25 214 32L226 63L213 69L200 42Z",gold,1.6,amber)+
    path("M205 38L216 63M210 34L222 62",gold,1);
  return many(4,i=>foam(108+i*13,i?edge:blue))+
    (seen?line(12,78,202,78,steel,1.1,"5 4"):arrow(77,19,24,40,gold,2,8))+
    aircraft(113,y,198,0,false).repeat(2)+
    (seen>1?cushion+tag(230,90,"Coat",gold):tag(172,25,seen?"Level attitude":"Descent",gold));
}
function vest(value){
  const clear=value==="Clear of airplane", inside=value==="Inside cabin";
  const vestArt=group(
    dot(0,-24,12,face,metal,1.5)+
    path("M-23 33L-28 5Q-29 -11 0 -11Q29 -11 28 5L23 33Z",steel,1.4,face)+
    [-1,1].map(s=>`<g transform="scale(${s} 1)">`+
      path(value?"M10 -14Q38 -19 34 17Q35 31 12 28Q5 27 4 20L3 2Z":"M10 -14L17 -12 12 26H5V2Z",gold,2,amber)+
      (value?path("M15 -10Q30 -13 29 6M8 13L10 22",gold,1.4):"")+"</g>").join("")+
    box(-21,28,42,6,shadow,steel,1)+box(-5,27,10,8,face,metal,1),clear?213:76,76);
  return path("M10 117V28Q10 10 32 10H131L143 20V42M143 105V117H10",metal,2,"#192b4170")+
    path("M16 110V30Q16 16 37 16H128L136 24V42M136 105V110H16",steel)+
    box(132,36,15,9,face,metal,1)+box(132,102,15,9,face,metal,1)+
    tag(73,33,"Cabin",metal)+tag(215,30,"Outside",blue)+
    many(3,i=>line(155,106+6*i,265-i*7,106+6*i,edge,1.5))+
    (clear||inside?"":arrow(112,74,179,74,blue,1.8,9))+
    (clear?arrow(77,74,161,74,blue,2,9):inside?path("M129 59l22 28m-22 0 22-28",orange,4):"")+
    vestArt+tag(140,146,clear?"Inflated outside":inside?"Exit at risk":"Vest deflated",inside?orange:gold,15);
}
export const water=(id,value,seen)=>id==="swell"?swell(value):id==="vest"?vest(value):waterContact(seen);

export function iceEdge(){
  const deposit=path("M148 62L116 57 101 60 94 57 81 61 76 58 62 65 57 64 50 69 43 82 45 90 38 96 35 108 41 114 42 125 53 128 57 135 82 142 95 147 105 144 119 149 144 145Q60 141 60 111C60 86 99 64 148 62Z",ink,1.3,ice)+
    many(16,i=>dot(44+(i*7)%11+(i%7)*2,85+(i*29)%37,1.1+i%2,steel))+
    path("M65 78L76 63 97 65 81 70ZM62 129L84 137 89 143 73 137Z","none",0,"#86accd")+
    `<path d="${edgeSkin}" stroke="${gold}" stroke-width="2.3" fill="none" stroke-dasharray="5 5"/>`;
  return group(wingRib+deposit,-17,-7,0,.84)+tag(105,23,"Ice",ink,15)+
    path("M43 51L61 18H84",metal,1.3)+dot(43,51,3,shadow,steel)+
    line(65,139,95,139,gold,2,"5 5")+tag(168,144,"Clean contour",metal);
}

// Ailerons rotate on a hinge. The flap follows its roller track. A trim
// tab is a small hinged section of the elevator's trailing edge.
function wing(which,moved,bad){
  const ail=which==="aileron",flap=which==="flap";
  const y=ail&&moved?bad?104:93:flap&&moved?128:112;
  const a=flap&&moved?8:0;
  const wingSkin=path("M18 42L206 14 262 39 41 78Z",metal,1.6,face)+
    many(8,i=>path(`M${29+i*24} ${40-i*3.5}l${23+i*4} ${36-i*.95}`,edge,1.1))+
    path("M27 56L229 24M36 69L247 32",steel,1.1)+
    many(13,i=>dot(49+i*16,72-i*2.8,1,steel));
  const skin=path(`M41 ${81+a}L262 ${42+a}V${y-39}L57 ${y}Z`,gold,1.6,"#40321f")+
    many(9,i=>path(`M${57+i*22} ${79+a-i*3.88}L${71+i*21} ${y-3-i*4}`,"#a67b39",1.1));
  const hardware=many(flap?2:3,i=>{
    const x=flap?76+i*146:63+i*87,b=76-(x-41)*39/221;
    return group(flap?path(`M-7 -6H7L14 ${12+a}H-1Z`,steel,1.3,face)+
      path(`M1 -1L7 ${10+a}`,shadow,4)+bolt(6,6+a,3):
      box(-10,-4,20,9,face,metal,2)+line(-12,1,12,1,metal,2)+line(-2,-3,-2,5,steel),x,b,-10);
  });
  return wingSkin+skin+hardware+
    (ail&&moved?arrow(35,110,35,bad?101:89,gold,1.8,6):"")+(which==="tab"?path("M118 88L205 72 208 84 121 101Z",blue,1.8,"#24527b")+
    line(119,90,205,74,ink,1.4,"5 3")+path("M164 93L183 132H206",blue,1.4)+tag(230,137,"TAB",blue):"");
}
function fitting(ail,bad){
  const c=bad?orange:metal;
  const bracket=path("M-28 -22L13 -24 28 19 -19 25Z",metal,1.6,"#304962")+
    path("M-21 -19L-13 -18 -10 -13M-17 18L21 13",steel)+
    path("M-15 -6Q8 -14 13 10",shadow,12)+path("M-15 -6Q8 -14 13 10",steel,1.4)+
    dot(5,-3,10,face,metal,1.6)+bolt(5,-3,4)+
    (bad?path("M-14 22l7-9 -5-1 7-7",orange,2.8):bolt(-8,14));
  const hinge=box(-28,-22,35,43,face,steel,3)+line(-14,-20,-14,21,steel)+
    box(-31,-6,61,12,"#455975",metal,1)+line(-29,-3,29,-3,ink)+
    box(-25,-10,13,20,face,metal,2)+box(-9,-10,17,20,face,metal,2)+
    dot(20,0,3,shadow,c,1.6)+(bad?"":path("M19 10V-13Q23-21 26-15Q25-11 21-13V9L26 13M19 9L15 15",gold,2.1));
  return dot(0,0,40,shadow,c,2)+(ail?hinge:bracket);
}
export function surface(which,seen,read,bad,extend,extended){
  if(which==="tab")return wing(which,false,false);
  if(extend)return group(wing(which,seen===2,false),0,-6)+
    (seen?tag(140,148,seen===1?"Area clear":"Extended",gold):"");
  const ail=which==="aileron";
  const t=ail?"Hinge pin":"Track & roller";
  const x=ail?147:222,y=ail?57:47;
  return group(wing(which,ail?read:extended,bad),-7,-2,0,.91)+
    (read?path(`M${x*.91-7} ${y*.91-2}L197 88`,gold,1.4)+
      dot(x*.91-7,y*.91-2,7,shadow,gold,1.6)+group(fitting(ail,bad),225,112)+tag(89,143,t,metal,15):"");
}
export function tail(read,bad){
  const delta=read?(bad?6:23):0;
  return path("M17 111L69 74H199L262 111 143 124Z",metal,1.6,face)+
    path("M37 99L241 99M70 101L88 74M102 101L107 74M211 103L184 74M176 101L166 74",steel)+
    path(`M34 101H243L262 ${read?103:115}L140 ${read?112:126}L17 ${read?103:115}Z`,gold,1.4,amber)+
    path("M114 110L142 13 155 12V111L133 118Z",metal,1.5,face)+
    path("M120 88H150M126 68H150M132 48H150M138 28H150",edge)+
    path(`M155 16L${163+delta} 25V109L155 115Z`,gold,1.7,"#4c371b")+
    many(3,i=>bolt(155,32+32*i,2.7))+
    (bad?dot(155,64,10,"none",orange,2)+path("M164 59L200 31H213",orange,1.7)+tag(237,35,"Play",orange):
      read?path("M172 15Q190 17 201 35m-8-3 8 3 1-9",gold,1.8):"");
}
export function tieDown(secure,seen,checked){
  const tied=secure?seen>0:!checked;
  if(secure&&checked){
    // Four example lines in plan view. Keep them attached after the report.
    return overhead(140,80,176).repeat(2)+
      [[140,39,99,19],[106,65,28,43],[174,65,252,43],[140,128,184,145]].map(([a,b,x,y])=>
        dot(x,y,5,shadow,metal,1.5)+line(a,b,x,y,gold,2.2)+dot(a,b,3,gold)).join("")+
      tag(194,24,"Nose",metal)+tag(79,140,"Tail",metal)+tag(234,88,"Wings",metal);
  }
  const rope=path("M138 57C148 34 117 34 130 66L170 136Q175 147 180 135L173 121M143 73l-15 8m18-3-15 8m18-3-15 8m23 14-21-49",gold,3.1);
  return path("M22 18H258M39 24H241M114 24V37Q116 58 136 58T158 37V24M125 24V39Q127 48 136 48T147 39V24",metal,2)+
    many(6,i=>bolt(42+37*i,15,1.7))+
    path("M28 144H252M155 143a18 18 0 0 1 36 0M162 143a11 11 0 0 1 22 0",steel,2)+
    (tied?rope:"")+tag(61,111,tied?"Tied":"Clear",tied?gold:metal,15);
}

function field(id){
  const site=id==="field";
  const lines=path("M5 47L115 40 159 79 61 151 5 139ZM123 38L171 4H266V97L172 77ZM172 88L264 109V154H125L77 149Z",edge,1,"#152f33")+
    path("M5 107L146 4M13 115L157 7M96 4L220 153M86 4L213 154",steel,1.3)+
    many(9,i=>line(171+i*10,11,180+i*10,66+2*i,edge,.8))+
    many(5,i=>line(8,56+i*13,30+i*13,54+i*6,edge,.9))+
    path("M175 88L264 109V152L195 127Z",edge,1.2,"#123346")+
    path("M183 92L192 89 225 93 245 92M236 131H260",steel);
  if(site)return lines+many(3,i=>group(path("M-6 0L0 -29L6 0M-8 -21H8M-5 -12H5M-4 -21L5 0M4 -21L-5 0",metal,1.2),33+i*106,94+i*18))+
      path("M25 73Q82 100 131 91Q190 122 237 109",gold,1.6)+
      aircraft(134,32,94)+tag(144,138,"Wires",gold,15);
  return lines+bracket(163,11,101,58,13,gold)+overhead(124,120,94,18);
}
function wingFire(){
  return overhead(135,84,221).repeat(2)+
    path("M192 66Q199 82 222 83L210 74Q231 89 253 113Q228 104 216 99L227 107Q194 95 192 66Z",orange,1.8,"#8c4023")+
    path("M196 75Q217 87 226 96Q200 88 196 75Z",gold,1.4,"#efa448")+
    arrow(158,20,195,58,blue,2.2,9)+arrow(198,17,242,61,blue,2.2,9)+
    tag(86,26,"Airflow",blue,15)+tag(77,133,"Cabin",metal)+path("M104 126L129 90",metal);
}
function baggage(){
  return path("M35 125H249M25 136H258",edge,1.5)+
    box(48,49,105,74,face,metal,9)+box(130,65,98,58,"#263e55",metal,8)+
    path("M83 49V38H116V49M166 65V54H192V65M53 72H126M131 81H227",steel,1.6)+
    path("M46 124L91 33H157L237 124M45 122L207 63 229 123M90 34L204 122",gold,3)+
    [45,91,204,236].map(x=>bolt(x,124,4)).join("");
}
export function airplane(id,flow){
  if(id==="heavy")return baggage();
  if(id==="slip")return wingFire();
  if(["ahead","outcome","field","forced"].includes(id))return field(id);
  if(id==="exit")return many(5,i=>cloud(205+i%2*37,55+i*22,1.4,face,steel))+
    tag(218,21,"Icing",ice,15)+
    path("M171 101Q126 155 79 116T74 46",gold,2.5)+arrow(74,46,94,36,gold,2.5,8)+overhead(131,126,84,255);
  if(id==="steer")return path("M80 160V110Q80 22 174 22H280M179 160V121H280",edge,2)+
    path("M129 160V124Q129 72 179 72H280",gold,2)+overhead(143,87,132,42).repeat(2)+
    path("M84 90Q73 52 122 32M200 125Q228 101 205 91",blue,2);
  if(["final","pre"].includes(id))return line(8,121,271,121,steel)+onRamp(140,120,260,false)+bracket(10,23,260,116,16,gold);
  if(id==="level")return line(6,116,274,116,metal,2)+line(8,77,272,77,gold,1.5,"5 6")+
    aircraft(140,77,252,0,false).repeat(2)+tag(140,143,"Level attitude",gold);
  const departing=id==="brief";
  return box(111,3,58,154,"#21364c",steel,1)+line(140,20,140,135,metal,2,"14 12")+
    many(8,i=>dot(108,10+i*20,1.7,ink)+dot(172,10+i*20,1.7,ink))+
    path("M169 36H280V61H169M169 114H280V88H169",edge,1.5,"#172638")+
    line(170,49,270,49,gold,1.5)+line(170,101,270,101,gold,1.5)+
    hangar(45,42,.95)+hangar(42,77,1.2)+
    (departing?arrow(140,55,140,12,gold,2,9):"")+
    overhead(140,departing?112:122,91)+
    (flow==="flatmain"||flow==="flatnose"?group(path("M-8 -8l16 16m-16 0 16-16",orange,3),flow==="flatmain"?125:140,flow==="flatmain"?126:103):"");
}

export function taxiIn(seen){
  const route="M57 61Q57 116 111 116H178Q218 116 218 76";
  return path(route,edge,44)+path(route,face,41)+
    box(166,47,104,35,face,edge)+hangar(193,46,1.4)+hangar(239,46,1.6)+
    tag(217,71,"Ramp",metal)+
    (seen?path(route,gold,2.3)+arrow(218,92,218,78,gold,2,8):path(route,steel,1.1))+
    overhead(57,44,106,180).repeat(2)+
    (seen>1?tag(139,153,"Instructions confirmed",gold):"");
}

export function braking(id,pressed,bad,seen){
  const check=id==="brake"||id==="test",release=id==="release";
  const pedal=toeBrakes(pressed,id==="control",{sinkingLeft:id==="brake"&&bad,cue:!release||pressed});
  if(!release&&(!check||!pressed))return group(pedal,0,6.67,0,2/3);
  if(id==="test")return box(29,6,222,123,face,edge,4)+
    line(55,7,55,128,steel)+line(225,7,225,128,steel)+line(140,126,140,13,gold,1.6)+
    (bad?path("M140 125Q140 79 180 41",metal,2)+overhead(172,48,90,38):
      overhead(140,48,90))+tag(140,149,bad?"Pulls right":"Straight",gold,15);
  const msg=release?(pressed?(seen?"Path clear":"Holding"):"Released"):bad?"Left pedal sinks":"Even resistance";
  return group(pedal,3,-2,0,.65)+tag(140,155,msg,gold,15)+
    (bad?arrow(36,28,36,93,orange,2.5,9):"");
}
