// One ordinary cell in vertical section. Arrows remain readable without
// motion. Rebuild the section only at phase boundaries or on a selection.
import { chips, sceneClock } from "./base.js?v=c2f8d58401";
import { reduced } from "../core/util.js?v=c2f8d58401";
import { weatherWindow } from "./weather-window.js?v=c2f8d58401";
import { path, line, many, group, dot, label, gold, blue, dim, red } from "./plot.js?v=c2f8d58401";
import { steel, metal, badge } from "./drafting.js?v=c2f8d58401";
import { strip, snow, drop } from "./weather-art.js?v=c2f8d58401";

const stages={
  cu:["Cumulus","Updrafts feed the tower",
    "Moist, unstable air rises. The cloud builds vertically and the current holds small drops aloft.",
    "A fast-growing tower can be turbulent before rain reaches the ground. Give it room early."],
  ma:["Mature","Up and down together",
    "Rain or hail falls. Descending air fans out on the ground while warm air still rises nearby. Expect the strongest turbulence here.",
    "The gust front can reach the runway before the rain. Avoid takeoff or landing in the path of an approaching thunderstorm."],
  di:["Dissipating","Downdrafts cut off the inflow",
    "Sinking air spreads across the cell. Without its supply of warm, moist air, the tower erodes. The anvil can linger.",
    "Fading rain can still hide hazardous winds. Keep clear of the cell and its anvil."],
};
const order=Object.keys(stages);
const secondsPerStage=6;

// Same scale across all three stages. The top spreads downwind to the right.
const CLOUDS = {
  cu: [
    "M92 140 C74 134 80 109 96 108 Q87 84 113 83 C103 61 130 43 147 52 C165 34 196 52 190 75 Q217 78 208 105 C228 113 226 136 205 140 Z",
    "M96 108 Q116 99 133 113 M113 83 Q130 69 149 85 M147 52 Q167 55 166 74 M190 75 Q180 76 175 86 M208 105 Q190 97 169 108 M92 140 Q115 128 144 136 M205 140 Q185 129 163 134",
  ],
  ma: [
    "M71 140 C49 136 56 108 75 108 Q61 87 86 75 Q68 59 84 43 C38 40 31 18 65 17 Q75 0 112 10 Q144 -4 176 10 C211 10 240 18 280 10 Q256 40 197 43 Q220 58 210 76 Q237 83 227 110 C247 116 242 140 221 140 Z",
    "M84 43 Q130 39 153 50 M197 43 Q169 39 145 45 M86 75 Q112 61 132 80 M75 108 Q89 97 112 106 M210 76 Q191 69 166 85 M227 110 Q202 93 184 109 M65 17 Q105 16 114 29 M112 10 Q138 11 150 24 M176 10 Q209 17 236 17 M71 140 Q96 127 134 137 M221 140 Q192 130 166 136",
  ],
  di: [
    "M104 140 C85 137 87 116 105 112 Q96 99 121 84 Q113 65 130 48 C95 50 48 42 26 24 Q67 24 87 16 Q125 10 161 17 C202 10 244 28 286 16 Q266 41 178 47 Q192 61 178 80 Q207 94 194 115 C219 125 207 140 194 140 Z",
    "M130 48 Q151 40 178 47 M121 84 Q133 75 148 85 M178 80 Q164 74 152 87 M105 112 Q126 108 139 118 M194 115 Q176 105 161 114 M87 16 Q107 18 118 29 M161 17 Q185 22 205 23 M104 140 Q146 127 194 140",
  ],
};


function tower(stage) {
  const [shape,folds]=CLOUDS[stage];
  const inner={
    cu:"M84 128Q86 110 111 119C110 91 143 94 149 106C156 74 197 87 196 110Q217 110 218 130L204 139H93Z",
    ma:"M63 126Q69 95 89 93Q91 79 108 81C102 57 146 52 152 70C167 42 207 64 197 85Q221 94 219 111Q240 118 229 134L219 139H72Z",
    di:"M98 131Q99 117 122 115Q114 89 144 93Q167 82 185 113Q203 117 198 132L190 139H109Z"
  }[stage];
  return group(path(shape,metal,1.4,stage==="di"?"#273d55":"#344e6d")+
    path(inner,"#425e7b",1,"#1c3049")+
    path(folds,steel,1)+
    (stage==="cu" ? path("M123 61Q136 51 148 58C169 40 181 58 185 68M87 120Q91 110 102 112M197 86Q205 91 202 102",metal,1):
      path("M84 31H122M195 24H242M138 35H194M66 22H89M150 23H178",metal,.7)+
      many(6,i=>snow(89+i*21,35+(i%2)*8,.86)))+
    many(8,i=>group(drop(0,0,.7)+drop(4,11,.51),116+i*10,104+i%3*6))+
    path("M110 135H154M128 131H173M154 136H189",steel,.8),30,28);
}

// Stroke phase alone moves while a stage plays. Solid arrowheads show direction.
function current(d,x,y,angle,c) {
  return path(d,"#0a1422c4",5)+
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="9 7" class="draft"/>`+
    group(path("M-10 -5L0 0 -10 5 -8 0Z",c,1,c),x,y,angle);
}

function air(stage) {
  if(stage==="cu")return current("M76 196Q163 192 163 134V100",163,100,-90,gold)+
    current("M240 195Q193 187 193 140V119",193,119,-90,gold)+
    badge(62,151,"Updraft",gold,81)+line(84,162,133,175,gold)+
    label(180,241,"Warm inflow",gold);
  const mature=stage==="ma";
  const rain=many(mature?19:8,i=>{
    const x=(mature?174:136)+i*(mature?4:10);
    return `M${x} ${169+(3*i)%11}l-9 ${mature?42:28}`;
  });
  const fall=`<path d="${rain}" stroke="${blue}" stroke-width="1.2" stroke-dasharray="4 8" opacity="${mature?.7:.41}" class="rain"/>`;
  const down=mature?204:177;
  return fall+
    current(`M${down-13} 92V166Q${down-13} 208 ${down-63} 208L${down-76} 208`,down-76,208,180,blue)+
    current(`M${down+14} 84V163Q${down+14} 208 ${down+59} 208H307`,307,208,0,blue)+
    badge(306,158,"Downdraft",blue,99)+line(267,169,down+25,183,blue)+
    label(309,87,"Anvil",dim)+line(296,73,286,60,dim)+
    (mature ? current("M39 200C144 207 144 166 144 136V67",144,67,-90,gold)+
      badge(44,151,"Updraft",gold,80)+line(76,162,127,175,gold)+
      path("M239 104L226 126 237 123 230 140 239 138 224 169 246 133 237 136 243 119 230 123Z","#ffdf82",1.1,"#ffda68")+
      path("M240 142L244 148 243 158 M238 123L250 126 254 132",gold,1)+
      path("M315 220Q343 179 288 182",red,2.3)+dot(316,219,2.5,red)+
      line(316,219,303,237,red)+label(294,242,"Gust front",red,"end") :
      current("M148 127Q148 169 105 183",105,183,160,blue)+
      label(180,241,"Outflow spreads",blue));
}

function section(stage) {
  return strip(221)+line(0,116,360,116,steel,.8,"4 5")+
    label(13,108,"0 °C",dim,"start",14)+
    order.map((k,i)=>label([58,175,294][i],19,(i+1)+" "+stages[k][0],
      stage===k?gold:dim,"middle",14)).join("")+
    line(12,27,348,27,"#36506c",1)+line(12+112*order.indexOf(stage),27,124+112*order.indexOf(stage),27,gold,2.4)+
    tower(stage)+air(stage);
}

export function mount(host,{initial}={}){
  const {F,svg,draw}=weatherWindow(host,"tsl","One storm cell",251);
  // One pass through all three stages, then rest.
  const clock=sceneClock(F,{ambient:10000,canRest:t=>pick!=="auto"||t>=3*secondsPerStage-1,onWake:c=>{if(pick==="auto")c.seconds=0;}});
  let pick=initial?.mode??(reduced()?"cu":"auto");
  const options=order.map(key=>[key,stages[key][0]]);
  if(!reduced()) options.unshift(["auto","Loop"]);
  chips(F.ctrl,options,pick,v=>{pick=v;clock.seconds=0;show();},{label:"Stage"});
  const at=t=>pick==="auto"?order[Math.floor(t/secondsPerStage)%3]:pick;
  function show(){
    const key=at(clock.seconds);
    const [name,title,detail,tip]=stages[key];
    F.explainEl.firstElementChild.setAttribute("aria-live",pick==="auto"?"off":"polite");
    draw(section(key),name+". "+detail,title,detail,tip);
    const drafts=svg.querySelectorAll(".draft"), rain=svg.querySelector(".rain");
    clock.update=t=>{
      if(at(t)!==key) return show();
      for(const d of drafts) d.setAttribute("stroke-dashoffset",-(t*38%16));
      rain?.setAttribute("stroke-dashoffset",-(t*53%12));
    };
    clock.update(clock.seconds);
  }
  show();
  return F;
}
