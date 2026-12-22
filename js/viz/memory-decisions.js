// A cue to recognize after opening a card or answering a situation.
// Draw in the left 114 units. Reserve the right side for the two-line takeaway.
import {ink,gold,dim,bg,blue,red,green,group,path,box,line,dot,many,label,arrow,cloud} from "./plot.js?v=c7741bf882";
import {flip,metal,edge,steel,shadow,overhead,aircraft,hangar,mast,pine,bearing,halo} from "./drafting.js?v=c7741bf882";
import {airspeedAngle} from "./dial-scales.js?v=c7741bf882";
import {ventFace,restraints,extinguisher,cabinAccess} from "./cockpit-details.js?v=c7741bf882";
import {medicinePack} from "./health-art.js?v=c7741bf882";
import {profile} from "./pilot-profile.js?v=c7741bf882";
import {river,town,hills,runwayIcon} from "./map-ink.js?v=c7741bf882";

const navy="#182c43";
const note=(a,b,c=gold)=>label(203,43,a,ink,"middle",14)+label(203,65,b,c,"middle",14);
export const clock=(x,y,z=1,h=10,m=10,c=gold)=>group(
  dot(0,0,31,shadow,edge,3)+dot(0,0,27,navy,metal,1.2)+
  many(12,j=>line(...bearing(0,0,j*30,j%3?20:17),...bearing(0,0,j*30,24),dim,j%3?1.3:2))+
  line(0,0,...bearing(0,0,h*30+m*.5,13),ink,3.3)+line(0,0,...bearing(0,0,m*6,21),c,2.3)+dot(0,0,3,c,shadow),x,y,0,z);
const phone=(x,y,z=1)=>group(
  box(-24,-39,48,78,navy,steel,7)+box(-20,-34,40,67,shadow,edge,4)+line(-6,-30,6,-30,steel,1.5)+
  line(-8,29,8,29,steel,1.3)+
  path("M-16 -21H13V-3H-8L-14 2V-3H-16Z",steel,.9,"#244364")+
  line(-11,-15,6,-15,ink,1.5)+line(-11,-10,1,-10,dim,1.5)+
  path("M-9 6H16V18H14V22L9 18H-9Z",gold,.8,"#3d3223")+
  many(3,j=>dot(-3+j*6,12,1.5,gold)),x,y,0,z);
export const sock=(x,y,z=1)=>group(
  line(0,-39,0,0,dim,1.75)+line(-5,0,5,0,steel,2)+dot(0,-41,2,gold)+
  path("M0 -35L10 -42V-29Z",steel,.9)+path("M10 -42L42 -34V-29H10Z",gold,1.1,"#bc6c32")+
  path("M16 -40L22 -39V-29H16ZM29 -37L35 -36V-29H29Z",ink,.65,ink)+line(10,-42,10,-29,metal,1.5),x,y,0,z);
// Illustrative dial for this trainer. Keep the same scale and markings across lessons.
export function speedFace(ias) {
  const point=(n,r)=>bearing(59,50,airspeedAngle(n),r);
  const arc=(a,b,r,c)=>path(`M${point(a,r).join(" ")}A${r} ${r} 0 0 1 ${point(b,r).join(" ")}`,c,2.4);
  return dot(59,50,46,navy,edge)+dot(59,50,42,shadow,steel,1.6)+
    many(31,j=>line(...point(30+5*j,j%2?37:34),...point(30+5*j,40),ink,j%2?.85:1.6))+
    arc(40,85,29,ink)+arc(48,129,32,green)+arc(129,163,32,gold)+
    line(...point(163,29),...point(163,40),red,2.1)+
    [60,100,140].map(n=>label(point(n,21)[0],point(n,21)[1]+4,n,ink,"middle",10.5)).join("")+
    label(59,73,"KT",dim,"middle",12)+
    group(path("M-2 8L0 -38 2 8Z",gold,.8,gold),59,50,airspeedAngle(ias))+dot(59,50,4,navy,ink,1.4);
}
function pave(i){
  switch(i){
    case 0:return profile(30,54,.55,{headset:true})+
      box(61,19,48,58,navy,steel)+box(61,24,48,9,edge)+
      many(5,k=>line(65,39+k*8,105,39+k*8,steel,.8))+
      path("M81 33V71M95 33V71",steel,.9)+path("M66 37l3 -2 4 1 5 -1M84 36h7m7 0h5",gold,1.3)+
      note("Pilot logbook","Little recent flying");
    case 1:return aircraft(58,34,104,0,false)+
      line(9,68,108,68,steel,1.6)+box(24,64,53,8,"#29504f",green,1)+
      path("M91 65L85 55H97Z",gold,1,gold)+many(9,k=>line(10+k*12,73,10+k*12,77,steel))+
      label(91,91,"CG",gold,"middle",13)+note("Loaded airplane","CG beyond aft limit");
    case 2:return mast(89,73,1.85)+mast(72,73,1.02)+hangar(37,73,.94)+
      sock(15,73,1.1)+line(5,73,111,73,steel)+path("M25 24H62M14 17H35",blue,.9)+arrow(32,17,56,17,blue,1.6,5)+
      note("Airport conditions","Towers and wind");
    case 3:return phone(43,50)+clock(84,59,.9,11,52)+note("Friends waiting","Time pressure");
  }
}
const trace=(x,y,h=11)=>group(line(-2,h,105,h,edge)+
  many(3,j=>line(6+j*41,h-3,6+j*41,h+3,steel)),x,y);
const sky=(x,y,z=1)=>group(path("M0 35L23 27 29 29 57 17 63 18 83 6 91 15 101 13 114 19V44H0Z",edge,1,"#162b41")+
  path("M0 36L17 33 34 36 54 30 65 35 75 29 94 30 114 26V44H0Z",steel,.9,"#101d2c")+
  many(7,j=>pine(37+10*j,43,.4+j%3*.19)),x,y,0,z);
const van=(x,y,z=1)=>group(path("M-31 3L-27 -5 -17 -9 -10 -17H10L20 -6 31 -2 34 7H-32Z",metal,1.4,navy)+
  path("M-14 -8L-8 -15H9L16 -8Z",steel,1,shadow)+path("M-1 -15V5M-28 2H31",steel,.8)+
  [-18,20].map(v=>dot(v,6,6,shadow,metal,1.2)+dot(v,6,2,steel)).join("")+line(27,-1,31,0,gold,2),x,y,0,z);
const gas=(x,y,z=1)=>group(
  box(-15,-24,28,47,navy,metal)+box(-11,-19,20,14,shadow,steel,2)+
  path("M13 -17C33 -19 9 19 25 19Q30 19 29 11V-15L21 -23",steel,2.4)+
  path("M29 -15V-6L23 -10V-18Z",gold,1.6,"#3b3225")+
  path("M0 1C-12 15 -5 17 0 17S12 15 0 1Z",gold,1,shadow)+line(-20,24,18,24,metal,2),x,y,0,z);
const diversion=(branch=true,issue=false)=>hills(70,23,.41,15)+town(28,40,.4,12)+
  river("M9 8Q29 17 26 31C24 46 47 49 47 63S69 91 74 97",2)+
  line(22,76,96,27,branch?steel:gold,1.6,"5 4")+
  (branch?path("M44 61L89 77",gold,2):"")+
  runwayIcon(95,27,42,issue?red:blue,10)+runwayIcon(90,77,125,branch?gold:blue,9)+
  overhead(27,73,37,56);
function care(i){
  switch(i){
    case 0:return sky(0,47)+aircraft(28,26,50)+cloud(81,44,1.1,"#354962",metal)+
      line(66,51,66,64,gold,1.6)+path("M62 56L66 51 70 56M62 59L66 64 70 59",gold,1.5)+
      note("Ceiling falling","Less terrain margin");
    case 1:return hangar(10,56,1.3)+aircraft(75,48,54)+line(8,56,109,56,steel)+
      path("M6 88H114M6 68H114",edge,1.3)+line(7,78,109,78,dim,1.2,"10 8")+
      van(59,73,.98)+note("Stay or drive?","Other ways home");
    case 2:return cloud(56,24,.8)+
      many(3,j=>group(dot(0,0,4,navy,j===2?gold:blue,1.7)+line(0,5,0,84-j*14-47,edge,1,"2 2"),17+39*j,47+14*j))+
      path("M21 48L52 60M60 63L91 74",blue,2)+trace(9,83,1)+note("Reports trending","Lower each time");
    case 3:return clock(43,41,.92,16,52)+phone(80,58,.92)+note("Meeting at five","Would I still go?");
  }
}
function team(i){
  switch(i){
    case 0:return profile(21,70,.45,{headset:true})+profile(85,67,.49,{headset:true,tied:true})+
      arrow(25,22,85,22,gold,1.9,7)+note("Rested pilot","Takes command");
    case 1:return aircraft(55,75,88)+line(8,88,108,88,steel)+
      cloud(45,31,.86)+cloud(75,37,1,"#354962",metal)+
      path("M67 39L56 53 67 51 60 64 78 46H67L75 39Z",gold,1,gold)+
      note("Storm on route","Cancel the flight");
    case 2:return line(10,76,109,76,steel)+many(5,j=>pine(74+j*8,76,.68+.14*(j%3)))+
      line(19,76,19,33,steel,1.7)+dot(19,32,2,gold)+path("M19 39L28 35V47Z",dim)+
      path("M28 35Q49 35 54 60L50 62Q44 48 28 47Z",gold,1,"#b4652f")+
      path("M33 36L38 37L38 49L33 47ZM44 41L48 46L45 54L42 51Z",ink,.8,ink)+aircraft(73,25,65)+note("Light crosswind","Within margins");
    case 3:return diversion()+gas(54,25,.68)+path("M54 45V55L65 67",blue,1.2)+note("Extra fuel stop","More reserve");
  }
}
export const avionics=(mode,x=60,y=49,z=1)=>group(
  box(-53,-34,106,68,navy,steel,6)+box(-49,-29,78,58,shadow,edge)+
  many(4,i=>box(33,8*i-28,14,5,i?edge:"#52738f",steel,1))+
  dot(40,16,9,shadow,metal,1.1)+dot(40,16,5,navy,steel)+line(40,10,40,15,ink,1.4)+mode,x,y,0,z);
const routeEntry=()=>avionics(
  path("M-39 -17V17",steel,1.2)+
  many(3,j=>dot(-39,17*j-17,3,navy,j===1?gold:steel))+
  line(-31,-17,15,-17,dim,1.8)+line(-31,17,15,17,dim,1.8)+
  box(-30,-10,51,20,"#3c3124",gold,2)+label(-4,5,"D→",gold,"middle",14));
function p5(i){
  switch(i){
    case 0:return diversion(true,true)+path("M87 19L103 35M87 35L103 19",red,2.4)+note("Field closed","Plan another stop");
    case 1:return avionics(path("M-32 -4V18H13V-4ZM-25 -4V-9H-18V-4M-1 -4V-9H6V-4",dim,1.4)+
      path("M-29 7H-21M-3 7H6M1 3V11",ink,2)+
      label(-10,-13,"ALT",red,"middle",14))+note("Alternator alert","Check the plane");
    case 2:return profile(35,52,.5,{headset:true,tied:true})+clock(90,32,.69,23,28)+
      note("Long day","How alert am I?");
    case 3:return profile(23,58,.49,{headset:true})+group(flip(profile(0,57,.45,{headset:true,tied:true})),88,0)+
      note("Unwell passenger","Consider a stop");
    case 4:return routeEntry()+note("New GPS route","Can entry wait?");
  }
}
// Follow one hazy afternoon through DECIDE. The last two map views keep
// the airports fixed and move the Skyhawk onto the selected branch.
function choices(stage){
  const chosen=stage>0,later=stage===2;
  return hills(76,27,.36,0)+town(29,25,.43,12)+river("M50 2C42 24 69 38 42 66Q35 73 44 99",2)+
    cloud(86,27,.76,"#2c455bba",steel)+cloud(71,39,.59,"#2c455bba",steel)+
    runwayIcon(14,49,27,blue,8)+runwayIcon(102,87,36,chosen?gold:blue,9)+
    line(28,84,14,49,chosen?edge:blue,1.25,"4 3")+
    line(28,84,74,32,steel,1.3,"4 3")+
    line(28,84,102,87,chosen?gold:blue,1.55,chosen?"":"4 3")+
    overhead(later?71:29,stage===0?77:82,34,chosen?92:41).repeat(2);
}
function decide(i){
  switch(i){
    case 0:return `<g opacity=".45">${sky(0,28)+mast(91,54,.8)}</g>`+
      path("M0 73L34 71 59 63 78 60 114 62V89H0Z",edge,.8,"#102737")+
      path("M0 92L31 77 72 65 95 53",edge,2)+
      `<g opacity=".7">${hangar(44,66,.79)}</g>`+
      path("M58 39H86M73 43H104M81 47H110M43 52H77",steel,.8)+
      hangar(9,86,1.28)+pine(97,82,1.2)+pine(86,84,.9)+
      note("Fading landmarks","What changed?");
    case 1:return sky(0,49)+cloud(78,40,1.17,"#2c445c",metal)+
      line(68,48,68,69,gold,1.5)+path("M63 53L68 48 73 53M63 64L68 69 73 64",gold,1.45)+
      aircraft(28,55,50)+note("Shrinking gap","How urgent?");
    case 2:return line(6,74,109,74,steel,1.6)+line(9,79,105,79,dim,1.3,"9 8")+
      hangar(73,73,.87)+sock(62,73,.49)+aircraft(44,38,73,-4)+
      note("Goal","Land in clear air");
    case 3:return choices(0)+note("Possible routes","Back or nearby?");
    case 4:return choices(1)+note("Diversion","Fly the new route");
    case 5:return choices(2)+note("Check the result","More room now?");
  }
}
const ticklist=(x,y,z=1,done=0)=>group(
  box(-21,-28,42,57,navy,metal,3)+box(-13,-32,26,9,edge,steel,3)+
  many(4,j=>box(-15,-16+11*j,6,6,shadow,j<done?green:steel,1)+
    (j<done?path(`M-15 ${-14+11*j}l3 3 5 -7`,green,1.7):"")+
    line(-4,-13+11*j,j%2?10:15,-13+11*j,dim,1.4)),x,y,0,z);
const slope=(into=false)=>sky(0,51)+
  path("M13 95L66 78 95 77 112 72 98 79 69 81 37 95Z",steel,.85,"#304054")+
  path("M26 93L35 90M42 88L49 86M54 84L58 83M62 82L65 81M69 80L71 80",ink,.85)+
  mast(87,82,1.13)+
  cloud(34,27,1.03,"#2d475f",metal)+cloud(83,36,1.16,"#2d475f",metal)+
  (into?aircraft(65,35,55)+cloud(71,44,1.21,"#4b627daa",dim)+
    path("M6 41H38M18 47H60M36 54H85M73 51H109",metal,1.1):
    line(7,42,46,56,gold,1.5,"4 3")+aircraft(43,56,56,-6));
function pitfalls(i){
  switch(i){
    case 0:return profile(25,62,.45,{headset:true})+
      group(flip(profile(0,63,.42,{headset:true,tied:true})),91,0)+sock(51,48,.86)+
      note("Friends would go","Your limit?");
    case 1:return box(6,4,103,92,navy,edge,6)+
      label(57,20,"Expected",dim,"middle",13)+label(57,43,"RWY 09",dim,"middle",16)+line(26,45,88,29,red,2)+
      line(14,51,101,51,steel)+label(57,66,"Assigned",ink,"middle",13)+label(57,89,"RWY 27",gold,"middle",16)+
      note("Runway changed","Update the plan");
    case 2:return diversion(false,true)+note("Fixated on home","Field to the right?");
    case 3:return line(5,47,112,47,gold,1.5,"6 3")+label(59,18,"Minimum",gold,"middle",13)+
      path("M91 24L101 24V43",gold,1.2)+path("M98 40L101 44 104 40",gold,1.2)+
      cloud(84,72,.88,"#213649",steel)+line(7,88,110,88,dim,2.4)+
      line(5,31,92,74,red,2,"4 2")+aircraft(55,58,60,-4).repeat(2)+
      note("Below minimums","Hunting for lights",red);
    case 4:return slope()+note("Chasing the road","Tower ahead",red);
    case 5:return slope(true)+note("Inside the cloud","Horizon gone",red);
    case 6:return avionics(label(-10,-10,"118.50",green,"middle",16)+
      line(-44,-1,24,-1,steel)+label(-10,19,"–––.––",dim,"middle",15))+
      note("Next frequency?","Always surprised");
    case 7:return hills(73,30,.46,33)+town(20,27,.5,-15)+
      river("M3 24Q53 45 45 59T69 96",2)+
      line(26,81,86,27,steel,1.3,"4 4")+runwayIcon(24,79,22,blue,11)+runwayIcon(86,28,104,blue,11)+
      dot(56,54,16,navy,gold,1.5)+label(56,62,"?",gold,"middle",22)+note("Which field?","Lost the picture");
    case 8:return gas(53,34,.96)+
      box(8,68,100,19,navy,edge)+box(77,69,30,17,"#4b302e",red,2)+
      many(4,j=>line(78+j*8,74,83+j*8,81,red,1.3))+
      line(12,77,74,77,blue,4)+arrow(69,77,93,77,gold,2,4)+
      note("Longer trip","Into the reserve",red);
    case 9:return sky(0,50)+line(6,33,111,33,gold,1.6,"6 3")+label(85,23,"MEA",gold,"middle",14)+
      line(5,16,54,48,red,1.7,"4 2")+aircraft(49,47,59,-4).repeat(2)+
      note("Airway floor","Terrain rising",red);
    case 10:return speedFace(174)+note("Past the red line","Limit exceeded",red);
    case 11:return overhead(40,48,72,24)+ticklist(85,57,.99)+
      note("Another quick hop","Checks still open");
  }
}
// Show the same fittings that appear in the checklist. Use the larger text
// beside the sketch in place of detail callouts at this scale.
function safety(i){
  switch(i){
    case 0:return group(restraints(true,false),-13,10,0,.373)+note("Lock the seat","Buckle and release");
    case 1:return group(ventFace(true),57,47,0,.709)+note("Airflow","Feeling queasy?");
    case 2:return group(extinguisher(false),-29,1,0,.441)+note("Extinguisher","Where and how?");
    case 3:return `<svg x="4" y="4" width="108" height="92" viewBox="53 5 154 132" overflow="hidden">${cabinAccess("exit",true,false)}</svg>`+
      note("Open the door","Where to meet?");
    case 4:return profile(26,65,.44,{headset:true})+aircraft(85,25,55,0,false).repeat(2)+
      line(53,53,75,34,gold,1.4,"3 3")+note("Traffic in sight","Speak up now");
    case 5:return profile(25,65,.44,{tied:true})+
      path("M57 9H106V47H73L57 58 61 47H57Z",steel,1.45,navy)+label(82,38,"?",gold,"middle",28)+
      note("Any questions?","Show me the exit");
  }
}
function anc(i){
  switch(i){
    case 0:return sky(0,48)+aircraft(53,36,89).repeat(2)+
      path("M18 57H86",steel,1.2)+path("M34 52V62M53 54V60M72 52V62",gold,1.6)+
      note("Control first","Attitude, airspeed");
    case 1:return diversion(true,true)+note("Safe flight path","Clear of terrain");
    case 2:return profile(28,62,.5,{headset:true})+
      many(3,j=>path(`M${63+7*j} ${42-5*j}q${8+6*j} ${8+5*j} 0 ${16+10*j}`,blue,1.45))+
      mast(101,80,1.4)+note("Tell ATC","Ask for help");
  }
}
function imsafe(i){
  switch(i){
    case 0:return profile(41,51,.57,{tied:true})+halo(62,44,15,red)+halo(68,52,13,red)+
      path("M77 33Q89 27 79 21T82 10M90 36Q100 28 92 21T94 7",red,1.3)+
      note("Fever","Blocked sinuses");
    case 1:return group(medicinePack(),3,-3,0,.85)+
      path("M70 42L89 30M70 51L89 62",gold,1.2)+
      box(85,29,28,34,shadow,gold,5)+many(4,j=>line(90,36+j*6,j%2?104:108,36+j*6,metal,1.4))+
      note("New medicine","Which ingredient?");
    case 2:return phone(31,42,.81)+clock(80,58,.84,17,50)+
      path("M53 10L60 4M57 16L67 14M51 18L56 23",gold,1.5)+note("Work deadline","Thoughts elsewhere");
    case 3:return path("M9 13H47L44 40Q43 57 28 57Q13 57 12 40ZM28 58V82M14 82H42",metal,1.65,navy)+
      path("M13 31Q25 34 43 31L41 40Q41 53 28 53Q16 53 15 40Z",red,1.15,"#6a3136")+
      path("M17 18L18 26M18 36L19 41",ink,1.1)+clock(82,53,.91,7,0)+
      note("Last night’s drink","Still impaired?");
    case 4:return dot(31,25,17,blue)+dot(37,19,14,bg)+
      many(3,j=>dot(54+j*13,13+j%2*14,1.45,metal))+
      box(10,56,96,34,navy,steel,5)+box(15,61,86,24,shadow,edge,2)+
      many(8,j=>box(19+10*j,64,8,18,j<3?"#73522a":navy,j<3?gold:edge,1))+
      note("Three hours asleep","Safe to fly?");
    case 5:return profile(27,64,.39,{tied:true})+
      group(flip(profile(0,64,.39)),88,0)+
      path("M36 8L50 34M77 8L63 34M52 6L56 18 61 6",red,2.1)+note("After an argument","Still angry?");
  }
}
// Compare the same south wind on two runway centerlines. North is up.
function p3(i){
  if(i===1) {
    const x=n=>8+n*6.5;
    return label(8,18,"Crosswind",ink,"start",14)+
      box(8,32,x(15)-8,13,navy,edge,1)+box(8,32,x(10)-8,13,"#26564e",green,1)+
      box(x(10),32,13,13,"#694035",red,1)+
      many(4,k=>line(x(k*5),46,x(k*5),52,steel,1.1)+label(x(k*5)+1,64,k*5,dim,"middle",12))+
      path("M86 46V29L82 24H90L86 29",red,1.4)+
      label(57,85,"Limit 10 kt",green,"middle",13)+note("12 kt across","Over your limit",red);
  }
  const a=i?edge:ink,b=i?ink:edge;
  const strip=c=>box(-7,-39,14,78,navy,c,1)+
    many(6,n=>line(0,-32+n*11,0,-26+n*11,c,1.2))+
    many(4,j=>[-1,1].map(k=>line(-4.5+3*j,34*k,-4.5+3*j,37*k,c,.9)).join(""));
  // The sock trails north from its wide end. The arrows use the same
  // wind and runway orientation in both steps of the exercise.
  const wind=dot(91,88,5,navy,steel,1)+dot(91,88,1.7,gold)+
    path("M91 88L86 82H96ZM86 82L89 59H93L96 82Z",gold,1.1,"#c16e2f")+
    path("M86.4 78L87 73H95L95.6 78ZM88 68L88.5 63H93.5L94 68Z",ink,.6,ink);
  return wind+group(strip(a),54,45,90)+group(strip(b),61,49)+
    many(3,k=>arrow(13+k*10,86,13+k*10,62,blue,1.5,6))+
    (i?arrow(61,4,61,25,gold,2,6)+arrow(61,60,61,82,gold,2,6)+note("Runway 18","Wind on the nose"):
      arrow(10,45,41,45,gold,2,6)+arrow(68,45,101,45,gold,2,6)+note("Runway 9","Wind from right"));
}

function attitudes(i){
  switch(i){
    case 0:return ticklist(47,55,1.17,2)+path("M75 42L108 9M75 9L108 42",red,3)+
      note("Rejecting a rule","What’s it for?");
    case 1:return clock(41,52,1.14,11,58)+many(2,k=>group(path("M0 -16L14 0 0 16",gold,2.9),82+k*14,51))+
      note("Must act now?","Think first");
    case 2:return sky(0,53)+cloud(80,34,1.12,"#374f6a",steel)+
      path("M73 50L62 64H70L62 78L85 59H75L86 50Z",gold,1,gold)+aircraft(25,11,44).repeat(2)+
      note("Bad luck for others?","You’re exposed too");
    case 3:return aircraft(47,23,70).repeat(2)+
      profile(21,74,.34,{tied:true})+profile(50,80,.44,{coat:true})+sock(78,83,.81)+
      note("An audience","Stay within limits");
    case 4:return avionics(label(-10,-7,"APP",dim)+label(-10,16,"126.5",gold,"middle",18))+
      note("Out of options?","Ask for help");
  }
}
export const decisions={attitudes,p3,pave,care,team,p5,decide,pitfalls,safety,anc,imsafe};
