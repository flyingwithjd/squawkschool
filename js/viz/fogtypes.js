// PHAK 12 and Aviation Weather Handbook 18. Follow the same air mass and
// surface through each mechanism. The last comparison is about phase.
import { chips } from "./base.js?v=c2f8d58401";
import { weatherWindow, stream, nightSky, shore } from "./weather-window.js?v=c2f8d58401";
import { label, path, line, dot, many, group, blue, gold, ink, dim } from "./plot.js?v=c2f8d58401";
import { ridges, halo, badge, steel, edge, metal, pine, shadow, hangar } from "./drafting.js?v=c2f8d58401";
import { strip, snow, drop, sea, layer } from "./weather-art.js?v=c2f8d58401";

// A shallow layer masks runway and lights. Wisps fade at different depths.
function bank(x,y,z=1,tilt=0) {
  const strand=path("M0 0Q12 -10 28 -8Q44 -18 66 -14Q83 -25 107 -20Q127 -31 150 -25Q164 -31 180 -29Q209 -36 230 -26Q255 -30 279 -21Q310 -25 320 -10L354 -1Z",
    "#a5c3df70",.8,"#b6cfe85e");
  return group(strand+group(strand,-12,-6)+many(30,i=>{
    const m=15+(i*113)%276;
    const h=-2-(i*13)%(m<70?6:18);
    return line(m,h,m+20+(i*7)%26,h,metal,i%3===0?1:.55);
  }),x,y,tilt,z);
}
const slope=path("M0 148L29 151 57 160 93 180 111 181 245 181 268 177 309 148 360 120V225H0Z",edge,1.1,"#0f1e2e")+
  path("M0 156L51 169 85 189H252L280 180 311 155 360 134M271 196L314 171 362 160",edge,.75);
function radiation() {
  return nightSky(60,43)+ridges(181,88)+slope+
    many(6,i=>pine(5+14*i,148+i*5,1.35-.12*i,steel))+
    many(6,i=>pine(282+14*i,168-i*9,.8+i*.16,steel))+
    hangar(112,181,.94)+line(146,181,245,181,steel,2)+
    many(10,i=>halo(150+i*10,180,i%2?6:8))+
    bank(62,182,.65)+bank(103,186,.49)+
    many(3,i=>stream(`M${146+37*i} 144q-13 -13 0 -27t0 -28t0 -26`,[.94],gold))+
    stream("M18 91Q64 95 105 144",[.8])+
    stream("M332 64Q293 78 248 143",[.82])+
    badge(181,43,"Heat escapes",gold,133)+badge(181,207,"Cold air pools",blue,136);
}
function advection() {
  return shore()+bank(-78,173,.95)+bank(-19,180,.78)+
    label(114,36,"Warm, moist air",gold)+
    stream("M12 54H147Q190 55 238 97",[.18,.54,.97],gold)+
    stream("M14 87Q130 83 192 115",[.19,.53,.98],gold)+
    many(3,i=>stream(`M${46+42*i} 117v32`,[.9]))+
    badge(84,205,"Cold water",blue,117)+badge(278,205,"Shore",ink,72);
}
function upslope() {
  return ridges(172,62)+
    path("M0 182L58 179 98 171 149 144 193 125 224 105 260 94 298 75 338 66 366 68V224H0Z",steel,1.2,"#192b41")+
    path("M0 190L80 187 123 169 158 152 208 131 256 107 291 100 325 81 360 80 M123 184Q271 117 360 111 M218 158L315 121 360 120",edge,.85)+
    hangar(32,180,.84)+
    many(11,i=>pine(97+24*i,171-11*i,.85+.14*(i%4),steel))+
    bank(146,149,.94,-23)+bank(192,129,.7,-21)+
    path("M307 108L294 129H257",dim,1)+dot(307,108,2,ink)+
    stream("M13 107C107 107 150 63 255 23",[.14,.51,.97])+
    stream("M14 140C110 140 157 86 261 46",[.14,.5,.97])+
    label(19,75,"Moist air",blue,"start")+badge(249,152,"Hidden slope",ink,122)+
    label(160,205,"Air expands and cools",blue);
}
function steam() {
  return ridges(176,51)+sea(0,177,360)+bank(-27,175,.88)+bank(146,179,.71)+
    many(5,i=>group(
      path("M-9 0C15 -26 -21 -25 -14 -50 Q-11 -61 3 -68Q-13 -45 1 -33 Q19 -19 7 0","#96bbd483",.8,"#c9e7ff42")+
      path("M3 -12C6 -33 -18 -36 -9 -53",metal,1.1)+
      stream("M-15 0Q-6 -17 -19 -27Q-30 -37 -26 -49",[.94],gold),
      49+65*i,176,0,.88+.11*(i%3)))+
    label(108,34,"Cold air",blue)+stream("M18 55H335",[.16,.52,.96])+
    stream("M32 80H307",[.19,.54,.94])+
    badge(180,207,"Warmer water",gold,135);
}
function rain() {
  return strip(181)+layer(0,56,360,49)+
    many(23,i=>group(
      line(0,0,-7,17,steel,1,"4 3")+drop(-11,29,.65)+
      (i%3?line(-13,36,-22,58,metal,.75,"2 4")+dot(-23,65,.9,blue):""),
      11+16*i,58+i%4*6))+
    bank(-10,179,.95)+bank(106,183,.9)+
    badge(179,34,"Rain aloft",ink,111)+badge(180,117,"Evaporation",blue,123)+
    badge(180,207,"Cool air near saturation",blue,213);
}
function ice() {
  const detail=(x,frozen)=>dot(x,77,40,"#0e1b2c",edge,1.2)+dot(x,77,36,shadow,steel,1)+
    (frozen?snow(x,77,4.6)+snow(x-21,60,1.7)+snow(x+17,98,1.4):
      [[0,0,8],[-13,-18,6],[18,-12,5],[10,20,6],[-19,8,4]].map(([dx,dy,r])=>
        dot(x+dx,77+dy,r,"#294762",blue)+dot(x+dx-2,75+dy,1.4,ink)).join(""))+
    path(`M${x} 117v25`,steel)+dot(x,144,2,metal);
  return strip(176)+bank(-35,176,.98)+bank(85,180,.91)+
    line(180,12,180,208,edge,1,"3 5")+
    label(90,24,"Ice fog",ink)+label(270,24,"Freezing fog",blue)+
    detail(90,true)+detail(270,false)+
    badge(90,205,"Ice crystals",ink,123)+badge(270,205,"Liquid drops",blue,128);
}

const types={
  rad:["Radiation", radiation, "Radiation fog",
    "On a clear night the ground loses heat and cools the air touching it. Light winds let cold air pool in the valley.",
    "The hilltop may be clear while the runway is hidden. Check the field report again after sunrise."],
  adv:["Advection", advection, "Advection fog",
    "A breeze carries moist air over colder water. The air cools from below to its dew point. Wind can carry the fog ashore.",
    "The supply of moist air can continue through the day. Check the coastal trend before committing."],
  up:["Upslope", upslope, "Upslope fog",
    "Wind forces moist, stable air uphill. The air expands and cools until water condenses against the rising terrain.",
    "A valley report can miss a pass hidden in cloud. Check the route ahead while you still have room to turn."],
  steam:["Steam", steam, "Steam fog",
    "Cold air flows over warmer water. Evaporation adds moisture and mixing produces thin plumes of droplets just above the surface.",
    "Compare advection fog. Here the warmer surface supplies moisture. Watch for low-level turbulence."],
  rain:["Frontal", rain, "Frontal fog",
    "Rain falls into cooler air close to its dew point. Some evaporates, adding moisture until the air near the ground saturates.",
    "The base of the rain cloud can stay high while the runway disappears. Check visibility as well as ceiling."],
  ice:["Ice", ice, "Ice fog or freezing fog?",
    "Ice fog holds tiny ice crystals in extremely cold air. Freezing fog holds liquid droplets that can freeze on contact with the aircraft.",
    "Watch for FZFG on the METAR. Check for ice on the airplane even if the ramp looks clear."]
};
export function mount(host,{initial}={}){
  const selection=initial?.mode??"rad";
  const {F,draw}=weatherWindow(host,"fogt","Fog at the field",220,"AWH 18","fog animation");
  function show(key) {
    const [,make,title,detail,tip]=types[key];
    draw(make(),title+". "+detail,title,detail,tip);
  }
  chips(F.ctrl,Object.entries(types).map(([key,[name]])=>[key,name]),selection,show,{label:"Fog type"});
  show(selection);
  return F;
}
