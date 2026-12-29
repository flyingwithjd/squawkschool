// The same controls appear in the checklist and in emergency practice.
// Each drawing fits a 420 × 220 window. The gold cue follows the selected
// control. In particular a vent and a push-pull knob are separate actions.
import { yokeMark } from "./yoke.js?v=0df2eb1fd4";
import {path,box,line,dot,label,group,many,ink,dim,muted,blue,red,bg,gold,arrow} from "./plot.js?v=0df2eb1fd4";
import {aircraft,metal,steel,shadow,edge} from "./drafting.js?v=0df2eb1fd4";

const face="#1e3046", shade="#142235", amber="#574124";
const tag=(x,y,t,c=ink,size=18)=>label(x,y,t,c,"middle",size);
const screw=(x,y)=>dot(x,y,4,shade,steel)+line(x-2,y+2,x+2,y-2,steel,1.4);
const plate=(x,y,w,h)=>box(x,y,w,h,face,edge,9)+
  line(x+9,y+2,x+w-9,y+2,"#4b6580",1)+
  [x+12,x+w-12].map(u=>screw(u,y+12)+screw(u,y+h-12)).join("");

// The rod enters the top of the pilot's control shaft and collar. The
// warning flag hangs over the ignition, left of the yoke (172S POH 7).
export function controlLock(installed){
  const ring=(cx,cy,r)=>`<ellipse cx="${cx}" cy="${cy}" rx="${r*.84}" ry="${r}" fill="${shade}" stroke="${steel}" stroke-width="1.6"/>`;
  return plate(10,15,395,153)+
    // Ignition and master switches behind the flag.
    dot(74,103,39,shadow,steel,1.6)+dot(74,103,27,shade,edge)+
    dot(74,103,16,bg,metal,2)+path("M67 110L81 96",metal,4)+
    many(5,i=>group(line(0,-29,0,-36,metal,2.4),74,103,i*52-104))+
    tag(74,53,"IGNITION",metal,15)+
    box(128,89,49,52,bg,steel,3)+
    many(2,i=>box(132+i*21,92,19,46,"#973f3e",shadow,3)+box(132+i*21,111,19,27,"#6a2830",red,2))+
    tag(152,81,"MASTER",metal,14)+
    // Offset the rim so the shaft is visible behind it.
    ring(237,75,45)+
    path("M225 47L317 125L283 161L217 99Q202 77 225 47Z",steel,2,"#304c64")+
    path("M239 42L321 112Q331 122 322 132L304 149L220 78Q214 61 239 42Z",metal,1.6,"#3c5671")+
    path("M229 65L306 130M224 81L296 141",steel,2)+
    path("M258 48Q210 39 214 79Q215 110 251 110",steel,2)+
    path("M261 57C231 46 217 87 237 101",metal,1.5)+
    dot(246,57,5,shadow,metal,1.6)+
    (installed?path("M246 64V30Q246 22 236 22H66V41",shadow,10)+
      path("M246 64V30Q246 22 236 22H66V41",gold,6)+
      line(70,20,235,20,ink,1)+
      path("M18 36H120L116 151L67 145L22 151Z",red,1.4,"#842f32")+
      path("M23 44H114M26 139L68 134L110 139",red,1.1)+
      tag(69,76,"REMOVE",ink,18)+tag(69,99,"BEFORE",ink,18)+tag(69,122,"FLIGHT",ink,18)+
      dot(67,42,4,bg,metal,2):
      dot(246,57,11,"none",gold,2)+line(225,21,239,46,gold,1.5))+
    // Pilot's control wheel in the foreground.
    group(path("M-27 0L-65 -6L-73 -12L-69 -49L-86 -53L-93 -7L-78 11L-21 26L0 37L21 26L78 11L93 -7L86 -53L69 -49L73 -12L65 -6L27 0Z",metal,2,shade)+
      path("M-77 -46L-83 -10L-71 4L-24 17M77 -46L83 -10L71 4L24 17",steel,1.5)+
      path("M-26 -12H26L23 26L0 37L-23 26Z",metal,2,bg)+
      yokeMark(0,9,38),302,144)+
    tag(113,202,installed?"Flag over ignition":"Lock removed",installed?gold:metal,17);
}

export function fuelSelector(pos="Both") {
  const a=pos==="Right"?90:pos==="Left"?-90:0;
  return plate(32,8,356,204)+box(49,81,322,73,bg,edge,8)+
    dot(210,117,81,shade,steel,1.2)+dot(210,117,72,shadow,edge,2)+
    many(3,i=>group(path("M-11 -69L0 -59L11 -69",steel,1.6)+line(0,-78,0,-67,steel,2),210,117,(i-1)*90))+
    tag(210,30,"BOTH",a===0?gold:dim)+tag(88,123,"LEFT",a===-90?gold:dim)+tag(332,123,"RIGHT",a===90?gold:dim)+
    group(path("M-16 47V-14L0 -59L16 -14V47L12 54H-12Z",gold,1.8,amber)+
      path("M-13 44V-13L0 -50 13 -13V44",metal,1.2,"#26374a")+
      path("M0 -51L7 -28H-7Z",gold,1,gold)+line(0,-28,0,-18,gold,2)+
      many(5,i=>line(-9,20+5*i,9,20+5*i,steel,1.5))+
      dot(0,0,15,bg,metal)+dot(0,0,9,face,steel)+screw(0,0),210,117,a);
}

// Oblique view with a visible sleeve. Pulling out exposes the shaft.
// Keep the control face and its travel on the same axis in all views.
function knob(x,y,z,travel,c=metal,fill=shade){
  const X=42+travel;
  const ellipse=(u,r,f,s,w=1.2)=>`<ellipse cx="${u}" cy="0" rx="${.7*r}" ry="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  return group(ellipse(0,30,bg,edge)+ellipse(1,22,face,steel)+
    path(`M4 -7H${X}V7H4Q-6 0 4 -7Z`,steel,1.2,"#7392a9")+
    line(3,-3,X,-3,ink,2)+line(3,4,X,4,edge,2)+
    ellipse(9,14,shadow,steel)+ellipse(12,14,face,metal)+
    path(`M${X} -29h-19a20 29 0 0 0 0 58h19Z`,c,1.5,fill)+
    many(6,i=>line(X-32-Math.sin((i+1)*Math.PI/7)*6,-20+i*8,X-8,-20+i*8,c+"95",1.3))+
    ellipse(X,29,bg,c,1.8)+ellipse(X,25,fill,c)+
    ellipse(X+1,10,shade,steel)+ellipse(X+3,8,face,c)+line(X+4,-6,X+6,-3,ink,1.6),x,y,0,z);
}
export function fuelShutoff(out) {
  return plate(19,10,146,200)+box(46,18,93,184,bg,edge,10)+
    tag(92,53,"FUEL",metal)+tag(92,174,"SHUTOFF",metal)+
    knob(129,106,1.54,out?66:0,"#ffb197","#8e3936")+
    tag(305,41,out?"Pulled out":"Pushed in",gold,20)+
    (out?arrow(268,54,342,54,gold,2.4,10):arrow(342,54,268,54,gold,2.4,10))+
    box(259,165,92,35,shadow,gold,6)+tag(305,189,out?"OFF":"ON",gold,20);
}

function ventState(state) {
  const open=state===true||state==="needed", bypass=state==="except";
  return {open,bypass,c:bypass?steel:open?blue:gold,
    label:bypass?"Separate":state==="needed"?"As needed":open?"Open":"Closed"};
}
export function ventFace(state) {
  const {open,bypass,c}=ventState(state);
  return path("M-65 0L-55 -39L-31 -53H31L55 -39L65 0V55H-65Z",edge,1.3,shade)+
    dot(0,0,48,bg,edge,2)+dot(0,0,40,face,metal,1.5)+
    path("M-37 -29Q-11 -54 20 -41M39 24Q15 52 -17 42",steel,1.8)+
    dot(0,4,31,shadow,c,1.6)+dot(0,4,24,bg,steel)+
    (!open?dot(0,4,23,face,steel):"")+
    path("M-18 4H18M0 -14V22",steel,1.6)+dot(0,4,7,steel,c,1.2)+
    (open?many(3,i=>arrow(-15+i*15,18,-24+i*24,49,blue,2,6)):
      bypass?"":line(-28,30,27,-24,gold,3.8))+
    screw(-53,39)+screw(53,39);
}
function eyeVent(state,alone) {
  const {label,c}=ventState(state);
  return group(ventFace(state),alone?210:88,102,0,alone?1.16:1)+tag(alone?210:88,28,"Cabin vents",metal)+
    tag(alone?210:88,197,label,c,18);
}

export function ventilation(vent,heat,air) {
  const single=vent==null;
  const ventArt=single?"":eyeVent(vent,heat==null);
  if(heat==null)return ventArt;
  const control=(state,y,t)=>{
    const out=state===true, mid=state==="adjust";
    const c=mid?blue:gold;
    const X=single?106:214;
    return group(knob(0,0,1,out?55:mid?25:0)+
      tag(17,-35,t,metal,17)+
      (mid?arrow(140,6,159,6,c,1.8,6)+arrow(140,6,121,6,c,1.8,6):
        out?arrow(126,6,159,6,c,2,7):arrow(159,6,126,6,c,2,7))+
      tag(142,-9,mid?"Set":out?"Out":"In",c),X,y,0,single?1.12:1);
  };
  return ventArt+plate(single?47:157,4,single?326:252,210)+
    line(single?55:171,109,single?361:392,109,edge)+
    control(heat,67,"CABIN HT")+control(air,167,"CABIN AIR");
}


export function toeBrakes(pressed,rightOnly=false,{sinkingLeft=false,cue=true}={}) {
  // The toe section pivots away, leaving the heel of each pedal in place.
  const pedal=(x,right)=>{
    const active=right||!rightOnly, down=active&&pressed;
    const soft=down&&!right&&sinkingLeft;
    const tone=active?gold:steel, y=soft?66:down?48:38, ratio=soft?.62:down?.88:1;
    return path(`M${x-35} 138l-14 47h98l-14 -47Z`,edge,1.4,shade)+
      group(path("M-26 30L-35 84M26 30L35 84M-46 77H46",steel,3)+
        path("M-47 0L-38 57Q-36 66 -28 66H28Q36 66 38 57L47 0Z",metal,1.6,shade)+
        path("M-35 9L-29 54H29L35 9Z",steel,1.3,bg)+
        many(4,i=>line(-28+i,17+i*10,28-i,17+i*10,steel,2))+
        box(-51,-7,102,14,face,metal,5)+line(-44,0,44,0,steel,2)+screw(-44,0)+screw(44,0),x,99)+
      group(path("M-49 42L-45 1L-40 -4H40L45 1L49 42L44 50H-44Z",tone,1.9,down?amber:shade)+
        path("M-49 41H49M-39 3H39M-43 36L-40 9M43 36L40 9",tone,1.2)+
        many(8,i=>line(-34+9.7*i,8,-35+10*i,35,tone,2.8)),x,y,0,ratio)+
      (active&&cue?arrow(x,7,x,y-9,gold,2.6,10):"")+
      tag(x,207,right?"RIGHT":"LEFT",active?ink:steel);
  };
  return plate(29,5,362,210)+path("M40 175H380M210 14V204",edge)+pedal(126,false)+pedal(294,true);
}

const tracks=(x,y,n,c=steel)=>group(
  box(0,0,n*12+19,12,shade,c,3)+many(n,i=>dot(12+i*12,6,2,bg,c)),x,y);

export function seatBack(up) {
  // The seat pivots at the bottom of the backrest. Show its former angle
  // against the same seat pan so that a recline can't read as a sliding seat.
  const cover=path("M-21 -6L-28 -91Q-29 -108 -18 -113L4 -116Q15 -115 15 -103L13 -66L20 -19Q21 -6 15 0Z",metal,1.7,face)+
    path("M-11 -5L-18 -97Q-19 -108 -12 -112M-21 -77L14 -79M-18 -37L15 -39",steel,1.3)+
    path("M-14 -114V-122H-7V-115",metal,1.3,steel)+
    path("M-30 -125L-33 -142Q-32 -149 -26 -150H2Q9 -150 10 -142L13 -130Q12 -122 4 -122H-24Z",metal,1.5,face)+
    line(-24,-126,-26,-145,steel,1.3);
  return tracks(67,195,22)+
    path("M152 171L167 194H182L176 172M285 171L271 194H255L262 171",steel,2,shade)+
    path("M127 135L271 129Q304 124 310 141L313 155Q314 171 295 172H137Q122 172 121 160Z",metal,1.7,face)+
    path("M135 140L273 134Q293 132 293 143V170M242 133Q252 135 251 169M145 157H311",steel,1.2)+
    group(line(0,0,-79,-120,steel,1.5,"6 5")+line(0,0,-8,-139,steel,1.5,"5 6")+
      box(-19,-5,38,12,shade,edge,3)+group(cover,0,0,up?-3:-30)+dot(0,0,12,bg,steel)+screw(0,0),132,160)+
    (up?path("M68 49Q77 35 95 34L87 30M95 34L88 40",gold,2.5)+
      path("M149 18H170V125H149",gold,2)+tag(256,77,"Upright",gold,19):
      path("M108 16Q142 6 172 39L172 29M172 39L163 38",gold,2.5));
}

export function restraints(locked,callouts=true) {
  const web=d=>path(d,shadow,14)+path(d,gold,11)+path(d,amber,7);
  return tracks(70,190,22,locked?gold:steel)+
    path("M135 158V190H151V166M267 159V190H283V159",steel,1.5,shade)+
    box(197,23,29,16,shade,steel)+box(169,6,82,28,face,metal,8)+
    path("M123 128L131 58Q135 37 153 37H267Q285 37 289 58L297 128Z",metal,1.5,face)+
    path("M154 130Q173 94 146 43M266 130Q247 94 274 43M129 79Q208 94 290 79M126 106Q211 118 294 106",edge,1.8)+
    path("M115 158L124 129Q129 115 140 119Q214 131 282 119Q296 115 299 128L307 160Q308 174 286 175H133Q110 174 115 158Z",metal,1.5,face)+
    path("M118 148Q213 164 304 148M149 124L140 152V174M269 124L278 152V174",steel,1.4)+
    box(73,9,49,15,shade,steel,5)+screw(82,16)+
    (locked?
      web("M104 21Q167 59 255 130L124 136")+
      path("M253 130L295 139",gold,8)+dot(139,196,4,gold)+dot(281,196,4,gold):
      web("M104 21Q88 86 116 131")+web("M120 131L153 136")+line(287,131,300,131,gold,7))+
    group(box(-16,-11,32,22,shade,metal,4)+box(-9,-6,18,12,"#943e32",red,2),locked?255:284,131,locked?10:-8)+
    (locked&&callouts?path("M166 62L258 20H296M171 134L101 160H37",steel,1.2)+
      dot(166,62,3,gold,bg)+dot(171,134,3,gold,bg)+tag(348,26,"Shoulder",gold,17)+tag(68,152,"Lap",gold,17):"");
}


// The door, baggage hatch and opening portion of the window are traced in
// the same 1260 × 420 coordinates as the side drawing, never a generic box.
export function cabinAccess(which,marked=true,callouts=true) {
  const bag=which==="bag", glass=which==="windows"||which==="view";
  const exit=which==="exit"||which==="evac";
  const d=bag?"M573 224Q574 219 580 220L633 225Q638 226 638 231L634 273Q634 279 629 279L575 283Q569 283 569 278Z":
    glass?"M377 151L466 157Q472 158 472 164V208Q472 214 464 213L362 206Z":
    "M342 281L377 151L478 157V283Q478 294 466 294H355Q342 294 342 281Z";
  const c=marked?gold:metal, Y=89;
  const X=bag?616:glass?414:449, y=glass?208:bag?257:234;
  const x1=210+(X-630)*.32, y1=Y+(y-210)*.32;
  const title=bag?"Baggage door":which==="view"?"Left window":glass?"Cabin window":
    exit?"Cabin exit":"Cabin latch";
  return aircraft(210,Y,403.2,0,false)+
    group(path(d,c,4,c+"22"),8.4,Y-67.2,0,.32)+
    (callouts?path(`M${x1} ${y1}L${x1+36} 160H310`,c,1.6)+
    dot(x1,y1,5,bg,c,2)+dot(x1,y1,2,c)+
    box(128,170,180,34,bg,edge,6)+tag(218,193,title,c,18):"");
}

export function extinguisher(callouts=true) {
  const body="#60292e";
  return path("M154 206Q185 211 239 207L258 202H144Z",bg,1,bg)+
    path("M195 66V47H217V65Q245 72 245 98V191Q245 205 233 205H175Q164 205 164 195V98Q164 73 195 66Z",red,1.7,body)+
    path("M170 173V95Q170 78 191 72M241 182H168M235 100V177",red+"90",1.8)+
    path("M176 200V101Q176 79 196 78M172 190H237","#bb6359",3)+
    box(178,99,55,67,shade,metal,3)+
    path("M204 108C218 121 207 122 215 127L217 121Q228 140 211 145Q216 137 207 129Q197 135 202 145C179 138 202 119 200 119L202 127Q208 122 204 108Z",red,1.1,"#923f39")+
    line(187,154,223,154,steel,2)+line(187,159,215,159,steel,1)+
    path("M174 48Q127 43 124 79L116 137",bg,11)+path("M174 48Q127 43 124 79L116 137",steel,5)+
    path("M105 159L114 95L132 98L128 164Z",metal,1.6,shade)+line(111,156,119,101,steel,2)+
    path("M166 42H216V59H166Z M186 42L212 16L291 24L292 32L224 30L213 43L289 59L285 65L212 56L204 68H190V52H186Z",metal,1.6,face)+
    dot(198,49,15,shadow,steel,2)+dot(198,49,11,bg,metal)+
    path("M192 43Q198 38 204 43",blue,2)+line(198,50,199,42,ink,1.7)+
    line(176,33,226,33,gold,3)+dot(169,33,10,"none",gold,2.4)+
    (callouts?path("M225 33L250 73H306L313 80M180 134L155 181H102",gold,1.4)+
    tag(339,86,"Pin",gold)+tag(67,187,"Label",gold):"");
}


export function windshield(phase) {
  const open=phase>=2;
  // The windshield outlets are sliding slots. Adjust cabin air after
  // choosing maximum heat and opening the outlets.
  const outlet=group(box(-57,-6,114,12,bg,steel,4)+
    many(6,i=>line(-47+i*19,-6,-47+i*19,6,edge,1.7))+
    box(open?-55:-32,-5,open?25:64,10,open?amber:face,open?gold:steel,2)+
    (open?many(3,i=>group(path("M0 -11Q-6 -19 0 -25Q7 -34 0 -44M-3 -36L0 -44L8 -39",gold,1.8),-19+i*28,0)):""),210,66);
  return path("M23 82L70 9H353L397 82Z",edge,1.5,face)+
    path("M49 76L81 14H339L371 77M31 79L390 79",steel,1)+
    outlet+tag(102,69,"Defrost",open?gold:metal,16)+
    plate(21,96,378,115)+line(210,102,210,205,edge,1.4)+
    tag(116,122,"CABIN HT",metal,17)+tag(305,122,"CABIN AIR",metal,17)+
    knob(65,165,1.1,phase?55:0)+knob(253,165,1.1,phase===3?27:0)+
    (phase?arrow(96,147,145,147,gold,1.7,6):"")+
    (phase===3?arrow(358,164,343,164,gold,1.6,6)+arrow(358,164,373,164,gold,1.6,6):"");
}
