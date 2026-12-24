// Weather changes between decisions. In particular, a clear pass can
// coexist with a wave downwind, and the departure wind can be worse after
// a front passes. These are schematic views, not radar returns or routes.
import {label,box,path,many,arrow,dot,group,line,ink,green,blue,gold,red,dim} from "./plot.js?v=0307e35d86";
import {steel,edge,metal,shadow,aircraft,halo,ridges,pine,hangar,bracket} from "./drafting.js?v=0307e35d86";
import {cumulus} from "./weather-art.js?v=0307e35d86";
import {lake,hills,river,town,road,compassNorth} from "./map-ink.js?v=0307e35d86";

const tab=(x,y,w,text,c=ink)=>box(x-w/2,y-13,w,25,shadow,edge,4)+label(x,y+5,text,c,"middle",15);

function coldFront(passed){
  const map=box(0,0,360,156,"#122432","none",0)+
    hills(26,6,.75,-12)+hills(37,148,.7,21)+hills(364,28,.78,-8)+
    river("M296 -3Q254 18 285 58T271 121Q252 124 255 161",5)+lake(291,61,.8,-35)+
    road("M-4 67L56 76 113 69 160 102 240 112 275 138 334 119 364 86")+
    road("M145 -5L119 31 112 69 80 100 73 163")+
    town(245,112,.71,6)+town(147,105,.48,-19)+town(317,135,.48,18)+
    compassNorth(20,91,.9);
  const airport=box(148,69,109,14,"#2c3c4c",metal,1)+line(159,76,247,76,ink,1,"5 4")+
    many(4,j=>line(150,71.5+3*j,156,71.5+3*j,ink,1.3)+line(248,71.5+3*j,254,71.5+3*j,ink,1.3))+
    path("M160 84V94H242V84M192 94V84",steel,2)+box(161,98,28,12,edge,steel,1)+
    many(3,j=>box(165+j*8,103,5,6,shadow,metal,1));
  const front=group(
    many(4,j=>cumulus(99-9*j,21+j*43,.8+.13*(j%2)))+
    path("M84 -8L47 168","#7fbbff",2.8)+
    many(5,k=>group(path("M0 0L18 10 0 20Z","#7fbbff",1.6,"#3d7bbb"),82-6.7*k,2+32*k,12)),
    passed?246:0,0);
  return map+airport+front+(passed?
    many(3,j=>arrow(169+j*34,37,169+j*34,65,blue,2.4))+
    tab(204,18,128,"9 G17 kt",gold)+tab(149,137,182,"Your limit · 12 kt"):
    arrow(145,34,203,34,blue,2.7)+tab(244,19,68,"2 pm",gold)+tab(203,135,112,"Your field"));
}

// Lenticular clouds near the crest of the lee wave, ragged cloud beneath.
// Switch to the pilot's view to show the enticing break in the ridge.
function mountain(pass){
  const lens=group(path("M-56 1C-28 -11-21 -13 4 -13Q36 -13 56 0Q20 12-14 9Q-46 5-56 1Z",metal,1.2,"#355474")+
    path("M-51 1Q8 -5 50 0M-34 4Q2 7 26 3M-25 -7Q10 -14 41 -3",steel,1)+
    path("M-35 -13Q-5 -25 29 -13Q-2 -8-35 -13Z",metal,.85,"#476887"),pass?273:263,pass?24:28,-2,pass ? .85 : 1);
  const ragged=path("M216 84Q210 75 224 72Q225 63 238 68C244 55 258 68 264 66Q270 56 278 68Q291 68 291 73Q306 72 299 82L288 79 285 84 273 80 261 84 248 80 236 85 230 80Z",steel,1.2,"#34465b")+
    path("M225 73L231 75 235 70M253 75Q263 71 270 74M278 66L282 72M244 87L234 91M284 88L275 86",metal,1);
  const view=pass?
    ridges(154,75)+
    path("M0 62L31 52 55 90 89 64 113 86 133 94 149 113 180 118 203 100 216 64 246 50 274 82 317 42 360 77V164H0Z",edge,1.2,"#172a3d")+
    path("M1 79L60 118 91 110 121 125 165 144 204 142 248 102 273 108 312 74 360 127V157H0Z",edge,.86,"#14202e")+
    many(29,j=>pine(j*13,164,1.35+Math.sin(j*.71)*.65,"#446478",shadow))+
    group(ragged,142,2,0,.55)+bracket(133,66,72,54,10,gold)+tab(166,138,118,"Clear pass",gold):
    ridges(154,42)+
    path("M-4 140L44 108 57 94 68 96 121 53 134 69 143 72 179 114 215 133 271 132 319 117 370 117V163H-4Z",steel,1.5,"#1a3044")+
    path("M12 141L69 110 82 95 101 91 121 53 124 81 151 103 132 96 157 122 195 147L93 146Z",edge,.8,"#253e57")+
    many(3,j=>group(path("M43 53C98 52 104 10 132 29S171 77 208 50S279 16 358 50","#70acce",1.1),0,-7*j))+
    lens+ragged+
    many(14,j=>pine(194+j*13,157,.55+(j%4)*.25,"#48647a",shadow));
  return view+(pass?lens+tab(94,19,172,"30 kt across ridge",gold):
    tab(46,19,78,"30 kt",gold)+arrow(10,44,68,44,blue,2.15));
}

function microburst(clear){
  // The streaks break up and vanish above the ground. Keep the shower
  // over the same runway even when the airplane has escaped the encounter.
  const shower=many(17,k=>{
    const x=162+7*k, y=70+15*Math.sin(k*.64)+k%5*4;
    return line(x,40,x-3,y,steel,1.25)+line(x-4,y+4,x-6,y+10,edge,1.1)+dot(x-7,y+15,1,edge);
  })+cumulus(169,41,.89,true)+cumulus(256,43,1.05,true)+cumulus(209,52,1.34,true);
  const field=ridges(130,20)+box(0,129,360,29,"#132937",edge,0)+
    many(10,j=>pine(j*13,130,.5+j%3*.24))+
    hangar(306,129,.78)+
    path("M339 129V109L335 98H352L348 109V129Z",metal,1,"#142436")+
    box(336,100,15,6,"#355c86",metal,1)+line(344,98,344,92,metal,1)+halo(344,91,8,red)+
    box(223,127,97,6,"#304258",steel,0)+many(9,j=>dot(227+11*j,126,1.45,ink));
  return field+shower+(clear?
    aircraft(68,66,98,-5,false)+tab(61,22,95,"Clear",green)+
    bracket(152,68,145,53,10,red)+
    path("M332 92q-7 -5-8 -12M326 97q-12 -8-13 -19M320 102q-16 -11-17 -24",red,1.8)+
    tab(212,142,199,"Microburst alert",red):
    path("M0 84L242 126",dim,1.3,"none","5 4")+
    aircraft(71,60,113,1)+arrow(152,83,118,80,blue,2.5)+
    arrow(89,95,88,81,gold,1.8,5)+tab(66,21,114,"+15 kt",gold));
}
export function weatherCase(id,next){
  if(id==="front")return coldFront(next);
  if(id==="wave")return mountain(next);
  return microburst(next);
}
