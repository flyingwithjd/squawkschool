// The prompt and the picture describe the same observation. Diagrams
// deliberately leave the student to decide how to respond.
import {path,line,box,dot,group,many,label,arrow,grid,poly,ink,gold,blue,dim,red,bg} from "./plot.js?v=c7741bf882";
import {aircraft,bracket,tailView,metal,edge,steel,shadow,halo,flip,yoke} from "./drafting.js?v=c7741bf882";
import {attitude,screw} from "./instrument-art.js?v=c7741bf882";
import {instruments} from "./case-instruments.js?v=c7741bf882";
import {scenes,sample} from "./oil-trend.js?v=c7741bf882";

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
function flightControls(i){
  if(i===2) {
    return [box(13,25,123,90,"#112239",edge)+yoke(75,79,0,.96)+
      line(75,121,75,92,steel,6)+path("M75 117H178V40H332 M178 75V102H241M259 102H332",metal,2)+
      dot(178,102,4,shadow,metal)+dot(178,40,4,shadow,metal)+
      path("M237 102l5 -5 2 7M260 102l-5 5-2 -7",red,2)+
      line(332,34,332,107,steel,5)+dot(332,71,7,bg,ink,2)+
      label(246,28,"One cable",dim)+label(253,73,"Slack",red)+
      line(251,79,251,92,red)+label(180,147,"Partial pitch control",gold),
      "One cable is intact. The other has parted. The yoke has lost resistance in one direction."];
  }
  const bank=i?-11:0;
  const flap=(extended)=>path(extended?"M26 -9L69 -11 65 8 27 10Z":"M26 -9L69 -11 67 -5 27 -4Z",gold,1.3,extended?"#926728":"#3a3429")+
    (extended?many(5,j=>line(31+j*7,-8,32+j*7,7,gold,.6)):"");
  return [
    label(12,22,"From behind",dim,"start")+label(348,22,i?"Rolling left":"Wings level",ink,"end")+
    line(8,79,352,79,steel,1,"5 5")+tailView(180,80,bank,.98)+
    group(flip(flap(false))+flap(i),180,80,bank,.98)+
    (i?arrow(85,76,85,105,red,1.7)+arrow(274,65,274,39,gold,1.7):"")+
    label(65,144,"Left up",gold)+label(294,144,i?"Right down":"Right up",gold),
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
function night(){
  return [box(0,0,360,158,"#0c1829")+
    many(29,i=>dot(6+i*73%350,4+i*41%61,(i%4)*.24,steel))+
    path("M0 79L38 66 65 77 114 63 160 77 195 63 238 74 291 62 313 66 336 58 360 63V158H0Z",edge,.75,shadow)+
    aircraft(126,49,123,-4)+
    many(41,i=>halo(11+i*61%144,98+(i*31)%55,1.9+i%3,i%2?gold:metal))+
    many(8,i=>halo(231+10*i,89+i*i*.38,3.6,ink)+halo(231+10*i,91+i*i*.54,3.6,ink))+
    label(178,139,"Dark ground",dim)+
    label(283,36,"Runway?",gold)+path("M295 44L276 92",gold,1.1),
    "The engine has stopped at night. Lights suggest a runway in the distance. The unlit surface below is hard to identify."];
}

export function clue(set,i){
  return set==="fire"?fire(i):set==="ctrl"?flightControls(i):set==="sys"?instrumentsOut(i):set==="night"?night():horizon();
}
