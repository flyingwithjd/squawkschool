// The prompt and the picture describe the same observation. Diagrams
// deliberately leave the student to decide how to respond.
import {path,line,box,dot,group,many,label,arrow,grid,poly,ink,gold,blue,dim,red,bg} from "./plot.js?v=9342e66129";
import {aircraft,bracket,overhead,tailView,metal,edge,steel,shadow,halo,flip,yoke,ridges,pine} from "./drafting.js?v=9342e66129";
import {attitude,screw} from "./instrument-art.js?v=9342e66129";
import {instruments} from "./case-instruments.js?v=9342e66129";
import {scenes,sample} from "./oil-trend.js?v=9342e66129";

function smoke(x,y,z) {
  return group(path("M2 0C15 -18 -20 -23 -10 -43C-27 -23 3 -20 -5 -3M12 -2C20 -10 10 -16 9 -21C25 -10 16 -4 12 -2",dim,.7,"#a6bed65c")+
    path("M-10 -7Q-6 -13 -13 -21M5 -22Q-4 -29 0 -37",steel,1.2),x,y,0,z);
}
function closeup(i){
  if(!i)return path("M-29 9Q-35 -13 -27 -16H16L35 -3V20H-23Z",metal,1.4,"#20354b")+
    path("M-30 -4L32 6M-21 11L6 15M-36 -3V-30M-36 3V26",steel,2)+
    path("M-36 -6L-30 -3V6L-38 4Q-48 0 -36 -6Z",ink,1,"#172536")+
    many(6,j=>line(14+j*2.6,10,13+j*2.6,15,steel,1))+
    path("M-6 -2Q-13 -12 -4 -18C-6 -12 2 -13 -1 -29Q13 -23 8 -16L15 -20Q19 -9 11 -2Z","#ffc66a",1.1,"#c94a36")+
    path("M0 -3Q-4 -8 2 -10L5 -17Q11 -10 7 -3Z",gold,1,gold);
  if(i===1)return box(-32,-19,65,46,"#162536",metal,4)+screw(-26,-13)+screw(26,20)+
    many(2,j=>box(-20,-13+j*19,48,16,shadow,steel,2)+
      dot(21,-5+j*19,3,dim)+line(-14,-5+j*19,10,-5+j*19,j?gold:blue,2))+
    path("M-36 -14Q-27 -31 -11 -25L9 -20",red,2)+smoke(0,-13,.71);
  return path("M-22 -16Q-9 -25 18 -17L17 7L28 18V25H-17L-25 6Z",metal,1.3,"#26394d")+
    path("M-17 26V32M18 26V32M-24 -8L-17 12M18 8L-16 12L-8 24",steel,2)+
    path("M-3 1H25L31 16H-1ZM4 1V-4H19V1M12 1L13 15",gold,1.3,"#463522")+smoke(14,2,.87);
}
function fire(i){
  const [x,part,word]=[[199,"Cowling","Flame"],[180,"Panel","Hot insulation"],[140,"Rear seat","Smoke"]][i];
  const art=label(12,23,part,ink,"start",17)+label(346,23,word,red,"end",16)+
    line(12,33,347,33,edge)+
    aircraft(114,96,235,0)+
    path(`M${x} 94V52H260`,gold,1.35)+dot(x,94,9,"#ffbf5230",gold,1.3)+halo(x,94,12,red)+
    dot(295,96,55,shadow,edge,1.1)+dot(295,96,50,"#0f1c2e",steel,.9)+group(closeup(i),295,96);
  return [art,["Flame visible on the engine cowling.","The scorched smell comes from the panel.","Smoke rises from fabric on the rear seat."][i]];
}
function flaps(extended){
  const flap=down=>path(down?"M26 -9L69 -11 65 8 27 10Z":"M26 -9L69 -11 67 -5 27 -4Z",gold,1.3,down?"#926728":"#3a3429")+
    (down?many(5,j=>line(31+j*7,-8,32+j*7,7,gold,.6)):"");
  return flip(flap(false))+flap(extended);
}
function flightControls(i){
  if(i===2) {
    return [box(13,25,123,90,"#112239",edge)+yoke(75,79,0,.96)+
      line(75,121,75,92,steel,6)+path("M75 117H178V40H332 M178 75V102H241M259 102H332",metal,2)+
      dot(178,102,4,shadow,metal)+dot(178,40,4,shadow,metal)+
      path("M237 102l5 -5 2 7M260 102l-5 5-2 -7",red,2)+
      line(332,34,332,107,steel,5)+dot(332,71,7,bg,ink,2)+
      label(246,28,"Push works",dim)+label(253,73,"Pull · slack",red)+
      line(251,79,251,92,red)+label(180,147,"Partial pitch control",gold),
      "One cable is intact. The other has parted. The yoke has lost resistance in one direction."];
  }
  const bank=i?-11:0;
  return [
    label(12,22,"From behind",dim,"start")+label(348,22,i?"Rolling left":"Wings level",ink,"end")+
    line(8,79,352,79,steel,1,"5 5")+tailView(180,80,bank,.98)+
    group(flaps(i),180,80,bank,.98)+
    (i?arrow(85,76,85,105,red,1.7)+arrow(274,65,274,39,gold,1.7):"")+
    group(path("M-54 -4L-77 36M54 2L77 36",gold,1.2),180,80,bank,.98)+
    label(78,146,"Left flap up",gold)+label(279,146,i?"Right flap down":"Right flap up",gold),
    i?"Viewed from behind. The right flap is down and the left is still up. The airplane rolls left.":"Both flaps remain up after selection. No sudden roll."];
}
function instrumentsOut(i){
  if(!i)return [instruments("alt",false),"LOW VOLTAGE with a discharge on the ammeter. No smoke."];
  if(i===1){
    const x=45;
    return [path("M0 63H108L148 106V158H0Z",edge,1,"#132335")+
      aircraft(x,46,84,-5)+arrow(x,73,x+64,124,gold)+
      many(5,j=>line(12,85+11*j,26+6*j,85+11*j,steel,1.2))+
      label(13,147,"Descending",gold,"start")+
      [["Altitude","Too high"],["VSI","Lagging"],["Airspeed","Too fast"]].map(([k,t],j)=>{
        const y=6+j*50;
        return box(150,y,203,45,"#132337",edge)+
          label(161,y+27,k,dim,"start")+label(343,y+27,t,gold,"end");
      }).join(""),"During a descent the altimeter reads too high, the vertical speed indication lags and airspeed reads fast."];
  }
  return [[["op","Pressure",0,110,"PSI",20],["ot","Temperature",150,260,"°F",245]].map(([key,title,min,max,unit,limit],j)=>{
    const x=6+j*177,y=v=>107-65*(v-min)/(max-min), value=scenes.lowoil.end[key];
    const points=Array.from({length:35},(_,n)=>[x+10+4.32*n,y(sample(scenes.lowoil,false,n/34)[key])]);
    return box(x,5,169,148,"#0c1828",edge)+label(x+84,28,title,metal)+
      grid(x+11,39,147,70,6,4)+line(x+11,y(limit),x+158,y(limit),red,.85,"3 4")+
      path(poly(points),gold,2.25)+dot(...points.at(-1),3,gold)+
      label(x+84,139,value+" "+unit,red,"middle",20);
  }).join(""),"Oil pressure drops to zero as oil temperature rises to 247 °F."];
}


function horizon(){
  return [
    box(6,9,188,139,"#293f57",steel,8)+
    many(7,i=>path(`M7 ${47+9*i} Q40 ${26+12*i} 83 ${42+9*i}T193 ${43+8*i}V140H7Z`,"none",0,"#83a9c31a"))+
    path("M8 107Q85 79 192 110V144H8Z",steel,1.2,"#102033")+
    path("M15 112Q85 89 187 115M54 13L40 99M58 13L44 98",edge,2)+
    bracket(11,14,178,127,9,dim)+label(101,132,"No horizon",ink)+
    attitude(275,79,13,71),
    "Cloud obscures the horizon. The attitude indicator shows a shallow right bank."];
}
function night(reveal){
  // The debrief turns up the terrain in the same scene. No new visual
  // reference appears in flight just because the pilot starts down.
  const lamps=many(10,i=>{
    const k=1/(1+.24*i);
    const x=241+48*k,y=63+42*k;
    return halo(x,y,2.6+3.3*k,ink)+halo(x+18*k,y,2.6+3.3*k,ink);
  });
  const shore="M103 158L140 135L153 128L137 125L118 119L125 115L188 107L173 101L135 99L134 96L161 93L199 96L224 96L237 100L202 108L213 115L195 121L233 126L288 158Z";
  const water=path(shore,"#6597b8",1.1,"#173753")+
    many(23,i=>{const x=162+i*29%32,y=113+i*73%43;return line(x,y,x+5+i%9,y,steel,.56)})+
    path("M142 143L147 141L144 140L158 134 M211 131L217 129L225 132L235 133",blue,.6);
  const trace=path("M0 146L44 123L90 115L117 94L157 89 M22 111L52 118L77 128L126 134",steel,1.5)+
    many(9,i=>group(path("M-6 2V-4L-2 -7H4L7 -4V2Z",metal,.9,"#243d50")+
      box(-3,-2,2,3,shadow,"none",0),11+i*23%77,111+i*39%32,0,.73+i*.027));
  const wires=many(3,i=>group(path("M-9 0L0 -44L9 0M-6 -13H6M-14 -32H14M-10 -38H10M-6 -13L4 -23L-3 -31M6 -13L-4 -23L3 -31",metal,1.65),26+42*i,155-20*i,0,.98-.25*i))+
    path("M-5 137Q7 137 13 124Q39 128 58 112Q82 115 103 100Q127 100 144 90 M-3 148Q16 146 39 124Q59 130 78 112 Q102 114 117 100Q130 101 155 90",metal,1.1);
  const terrain=box(0,76,360,82,"#162738","none",0)+
    path("M0 121L71 88L121 75L179 83L210 78L292 74L360 91V158H0Z",edge,.6,"#192e32")+
    many(28,i=>pine(52+i*11,83+(i*61%12),.25+(i%5)*.027,steel,"#1d3a36"))+
    many(11,i=>pine(259+i*10,118+(i*83%42),.84+i*.028,steel,"#163438"))+
    trace+water+wires;
  const overlay=reveal?
    box(16,67,71,23,bg,edge)+label(51,84,"Wires",gold)+path("M53 90L49 108L58 113",gold,1.2)+
    box(204,123,79,24,bg,edge)+label(244,140,"Water",blue)+line(204,134,181,130,blue,1.2):
    many(32,i=>dot(4+i*73%350,3+i*41%53,.4+(i%4)*.19,steel))+
    box(225,13,117,25,bg,edge)+label(283,31,"Runway?",gold)+path("M291 38L279 81",gold,1.1);
  const art=box(0,0,360,158,reveal?"#29465f":"#0c1829")+
    ridges(77,26)+terrain+
    (reveal?"":box(0,76,360,82,"#061021f6","none",0))+
    many(26,i=>halo(5+(i*47+3*i*i)%94,93+(i*29+i*i)%58,1.9+i%3,i%3?gold:metal))+
    lamps+aircraft(112,36,145,-6)+halo(49,25,4.4,ink)+halo(116,38,5,red)+overlay;
  return [art,reveal?"Debrief with terrain revealed. Power lines run past buildings and a lake fills the dark area ahead.":"After power loss, a possible runway is visible in the distance. A dark patch sits beside scattered lights below."];
}

function discharge(){
  // NAV III example. Selected indications, not an exact panel layout.
  const panel=box(4,4,352,150,"#213248",edge,11)+box(14,14,332,130,"#050c17",steel,5)+
    [12,348].map(x=>screw(x,12)+screw(x,146)).join("")+
    box(27,24,138,31,"#c43230","#ff9385",2)+label(96,46,"LOW VOLTS",ink,"middle",19)+
    label(28,83,"M BUS",dim,"start",16)+label(168,83,"24.1 V","#ff776f","end",18)+
    line(27,97,167,97,edge)+label(28,122,"M BAT",dim,"start",16)+label(168,122,"−18 A",gold,"end",18);
  const load=box(205,34,45,29,"#1d3043",steel,2)+box(213,29,8,5,metal,steel,1)+box(235,29,8,5,metal,steel,1)+
    path("M212 46H222M217 41V51M234 46H244",gold,1.8)+
    path("M304 27V21M289 33L284 28M319 33L324 28M289 56L285 59M319 56L323 59",gold,1.45)+
    group(path("M-7 8L-10 -1Q-11 -12 0 -13Q11 -12 10 -1L7 8ZM-6 12H6M-4 16H4M-3 7L-4 -2L0 1L5 -2L3 7",gold,1.3,"#704421")+
      halo(0,-2,22,gold),304,48)+
    arrow(254,44,283,44,gold,1.7,5)+arrow(226,67,226,85,gold,1.7,5)+
    box(200,90,130,42,"#152334",edge,2)+many(3,i=>group(box(-16,-15,33,30,bg,edge,3)+
      path("M-11 9V-9Q0 -12 11 -9V9Q0 12 -11 9Z",steel,1,"#223754")+
      line(-6,-5,6,-5,i===2?steel:gold,2),222+43*i,111));
  return [panel+line(186,23,186,134,edge)+load,"After the 172S NAV III checklist attempt, LOW VOLTS persists. Main bus 24.1 volts. Main battery minus 18 amps. Loads are drawing from the battery."];
}

export function clue(set,i,reveal=false){
  return set==="fire"?fire(i):set==="ctrl"?flightControls(i):set==="sys"?instrumentsOut(i):set==="night"?(i?discharge():night(reveal)):horizon();
}

// Put the explanation beside the answer. On a phone the original evidence
// may have scrolled off screen by the time the student makes a choice.
export function comparison(set,i){
  const divider=line(180,9,180,125,edge);
  if(set==="ctrl"&&i===1)return [
    divider+label(90,20,"More lift",gold)+label(270,20,"More drag",gold)+
    line(10,67,170,67,steel,1,"4 4")+tailView(90,67,-11,.49)+group(flaps(true),90,67,-11,.49)+
    arrow(131,58,131,30,gold,2.4)+arrow(49,77,49,101,red,2.4)+
    overhead(270,67,116,13)+arrow(298,74,298,102,gold,2.4)+
    path("M254 33Q278 24 296 39L293 31M296 39L287 39",red,2.2)+
    label(90,122,"Roll left",ink,"middle",17)+label(270,122,"Yaw right",ink,"middle",17),
    "From behind, extra lift raises the right wing and rolls the airplane left. From above, extra drag pulls the right wing back and yaws the nose right."
  ];
  if(set==="ctrl"&&i===2)return [
    label(180,20,"With nose-up trim",gold)+line(180,32,180,125,edge)+
    aircraft(75,67,116,-10)+arrow(147,48,147,89,gold,2.4)+
    aircraft(255,67,116,10)+arrow(327,89,327,48,gold,2.4)+
    label(90,120,"Push more",ink,"middle",17)+label(270,120,"Ease pressure",ink,"middle",17),
    "In this example with nose-up trim, pushing lowers the nose. Easing the forward pressure lets the nose rise."
  ];
  if(set==="sys"&&i===1)return [
    grid(16,15,202,90,7,4)+line(16,15,218,39,gold,2.5)+dot(218,39,4,gold)+
    line(16,15,218,95,blue,2.5)+aircraft(183,81,68,-6)+dot(218,95,4,blue)+
    line(218,45,218,89,dim,1.4,"4 4")+label(232,30,"Altimeter",gold,"start",16)+
    label(232,54,"reads high",gold,"start",16)+label(232,88,"Actual",blue,"start",16)+
    label(232,112,"altitude",blue,"start",16)+label(16,125,"Time",dim,"start")+arrow(62,120,218,120,dim,1.3,6),
    "During this descent, altitude falls faster than the altimeter shows. The lower pressure in the static line makes the airplane appear higher."
  ];
  if(set==="imc")return [
    divider+line(10,59,170,59,dim,1.4,"5 4")+tailView(90,59,13,.49)+
    arrow(139,73,139,96,gold,2.4)+attitude(270,54,13,49)+
    label(90,122,"Right wing low",ink)+label(270,122,"Right bank",gold),
    "The right wing is low. The artificial horizon slopes upward to the right across the fixed miniature wings."
  ];
}
