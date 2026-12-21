// Vertical sections through a coast and ridge. West is always on the left.
import { chips } from "./base.js?v=c7741bf882";
import { weatherWindow, stream, shore, nightSky, sunshine } from "./weather-window.js?v=c7741bf882";
import { label, path, line, group, many, gold, blue, ink } from "./plot.js?v=c7741bf882";
import { pine, steel, edge, ridges, flip, badge } from "./drafting.js?v=c7741bf882";
import { cumulus } from "./weather-art.js?v=c7741bf882";

export const flows={
  day:["Sea breeze · onshore","Land warms faster than water. Air rises over the warmer land. Cooler air moves inland at the surface and a return flow develops aloft."],
  night:["Land breeze · offshore","Land can cool faster than water at night. The air over the water is now warmer. The surface flow can reverse and head out to sea."],
  west:["West wind · danger to the east","Wind from the west can produce powerful downdrafts and turbulent air on the east side of the ridge."],
  east:["East wind · danger to the west","Reverse the wind and the leeward side changes. Watch for strong sinking air and turbulence on the west side."]
};

const reverse=art=>group(flip(art),360,0);

function coast(night) {
  const circulation=stream("M47 119H289Q322 119 322 88",[.18,.55,.9])+
    stream("M322 84Q322 45 282 45H77Q38 45 38 84",[.095,.36,.68],gold)+
    stream("M38 84Q38 119 67 119",[.44]);
  return (night?nightSky(180,81):sunshine(180,81))+shore()+
    label(77,24,night?"Warmer":"Cooler",night?gold:blue)+
    label(283,24,night?"Cooler":"Warmer",night?blue:gold)+
    badge(80,205,"Water",ink,70)+badge(270,205,"Land",ink,63)+
    (night?reverse(circulation):circulation);
}

function ridge(east) {
  const mountain=path("M-2 176L33 168 45 160 60 157 73 146 95 142 103 131 118 134 139 109 154 107 180 79 191 84 202 99 210 100 233 137 243 138 257 154 273 160 290 169 321 165 361 170V230H-2Z",steel,1.1,"#15263a")+
    path("M48 182L82 161 99 153 103 131 118 134 139 109 126 139 107 168 M180 79L185 95 178 115 208 156 224 174 201 128 202 99 191 84Z M233 137L221 129 210 100 243 160 260 175 247 154Z","none",0,"#223951")+
    path("M180 80L169 106 174 114 157 118 139 143 116 151M170 92L159 109 148 112 121 146 105 157M182 102L194 117 195 130 215 155 220 166M234 141L240 151 255 158 259 166 286 174M73 150L67 162 51 168 46 178M70 168L86 154 94 152",edge,.9)+
    path("M159 103L180 80 191 85 201 99 190 96 185 103 176 95 171 104 169 100Z",steel,.6,"#537290")+
    many(14,i=>pine(i<7?11+i*14:262+(i-7)*14,i<7?185-i*5:173+i%4*4,.76+.24*(i%3),edge))+
    path("M0 173L50 177 91 158 122 165 165 150 228 161 297 180 360 173V220H0Z","#324960",1,"#101e30");
  const currents=stream("M4 103C79 102 118 42 172 43S262 104 304 104Q331 104 358 69",[.155,.48,.71,.93])+
    stream("M4 129C94 128 135 60 180 61S259 129 306 129Q332 129 359 93",[.14,.43,.66,.94])+
    stream("M275 137C315 132 333 154 305 156S241 140 275 137",[.27,.72],gold);
  return ridges(174,71)+(east?reverse(mountain+currents):mountain+currents)+
    cumulus(east?252:108,41,.64)+label(43,22,"WEST",ink)+label(317,22,"EAST",ink)+
    line(17,28,67,28,edge)+line(293,28,343,28,edge)+
    badge(east?280:80,205,"Windward",blue,110)+badge(east?80:280,205,"Leeward",gold,110);
}

export function mount(host){
  const {F,draw}=weatherWindow(host,"local-wind","Local winds",220,"Side view");
  const place=chips(F.ctrl,[["coast","Coast"],["ridge","Ridge"]],"coast",update,{label:"Terrain"});
  const day=chips(F.ctrl,[["day","Day"],["night","Night"]],"day",update,{label:"Time of day"});
  const direction=chips(F.ctrl,[["west","From west"],["east","From east"]],"west",update,{label:"Wind direction"});
  function update(){
    const mountains=place.value==="ridge",key=mountains?direction.value:day.value;
    day.el.hidden=mountains;
    direction.el.hidden=!mountains;
    const [t,d]=flows[key];
    draw(mountains?ridge(key==="east"):coast(key==="night"),t+". "+d,t,d,
      mountains?"Sinking air can exceed your climb capability. Check winds aloft, pilot reports and terrain before committing to a route." :
      "These local winds stand out when the larger weather pattern is weak. Check the actual surface wind.");
  }
  update();
  return F;
}
