// Vertical sections through a coast, valley and ridge. West is always on the left.
import { chips } from "./base.js?v=026efb1c50";
import { weatherWindow, stream, shore, nightSky, sunshine } from "./weather-window.js?v=026efb1c50";
import { label, path, line, group, many, gold, blue, ink } from "./plot.js?v=026efb1c50";
import { pine, hangar, steel, edge, ridges, flip, badge } from "./drafting.js?v=026efb1c50";
import { cumulus, valleyStrip } from "./weather-art.js?v=026efb1c50";

export const flows={
  day:["Sea breeze · onshore","Land warms faster than water. Air rises over the warmer land. Cooler air moves inland at the surface and a return flow develops aloft."],
  night:["Land breeze · offshore","Land can cool faster than water at night. The air over the water is now warmer. The surface flow can reverse and head out to sea."],
  upslope:["Valley breeze · upslope","Sunlit slopes warm the air beside them. It rises along the slopes, drawing more air up from the valley. Look for clouds forming over the high ground."],
  downslope:["Mountain breeze · downslope","Slopes lose heat after sunset. Cool, dense air drains down into the valley. A low-lying airport can cool to its dew point even if higher ground stays clear."],
  west:["West wind · danger to the east","Wind from the west can produce powerful downdrafts and turbulent air on the east side of the ridge."],
  east:["East wind · danger to the west","Reverse the wind and the leeward side changes. Watch for strong sinking air and turbulence on the west side."]
};

const reverse=art=>group(flip(art),360,0);

function coast(night) {
  const circulation=stream("M65 119H288Q326 119 326 85",[.18,.54,.84])+
    stream("M326 85Q326 38 283 38H77Q34 38 34 84",[.045,.32,.63],gold)+
    stream("M34 84Q34 119 65 119",[.16]);
  return (night?nightSky(180,78):sunshine(180,78))+shore()+
    label(180,22,"Return flow",gold)+
    label(87,84,night?"Rising":"Sinking",night?gold:blue)+
    label(273,84,night?"Sinking":"Rising",night?blue:gold)+
    badge(92,146,night?"Offshore":"Onshore",blue,104)+
    badge(82,203,night?"Warmer water":"Cooler water",night?gold:blue,135)+
    badge(277,203,night?"Cooler land":"Warmer land",night?blue:gold,130)+
    (night?reverse(circulation):circulation);
}

// Two slopes under weak background flow. Reverse each path, including
// its arrowheads, as the surface temperature contrast changes sign.
function valley(night){
  const color=night?blue:gold;
  const left="M0 88L18 79 31 62 52 95 60 91 79 126 98 133 129 170 153 180";
  const right="210 183L245 160 255 161 267 142 283 128 288 111 296 117 308 91 324 74 340 89 361 72";
  const slopes=path(left+"L"+right+"V225H0Z",steel,1.1,"#18283b")+
    path("M31 63L30 106 79 164 63 130 52 96Z M60 93L70 125 99 169 79 127Z M288 112L284 139 246 178 270 141Z M324 75L303 140 335 117 340 90Z","none",0,"#29425b")+
    path("M0 119L26 94 31 63M15 109L18 127 56 153 44 134 30 109M59 116L77 150 102 172M98 134L121 173M324 77L309 132 273 164M349 84L329 129 300 154M353 108L361 99",edge,1)+
    path(left+" M"+right,color,1.7);
  const field=path("M-1 157L36 163 69 160 109 172 156 178 206 176 257 161 298 162 329 151 361 141V221H-1Z",edge,1,"#112036")+
    many(14,i=>pine(3+i*8,162+i*.95,.55+.18*(i%3)))+
    many(17,i=>pine(235+i*8,170-i*1.1,.81+.12*(i%4)))+
    hangar(125,178,.76)+hangar(106,178,.54)+hangar(220,178,.62)+
    path("M128 179L139 182Q143 184 151 184H180M180 183H220L237 180",edge,1.4)+
    valleyStrip(180,177,222,night);
  const flow=stream(night?"M32 40C80 54 100 142 166 146":"M166 146C100 142 80 54 32 40",[.2,.5,.82],color)+
    stream(night?"M323 48C282 53 264 137 198 146":"M198 146C264 137 282 53 323 48",[.21,.54,.85],color);
  return (night?nightSky(180,36):sunshine(180,36))+ridges(179,65)+
    (night?"":cumulus(50,22,.65)+cumulus(310,25,.73))+
    slopes+field+flow+
    stream(night?"M181 133V76":"M181 76V133",[.69],night?gold:blue)+
    badge(66,202,night?"Downslope":"Upslope",color,110)+badge(294,202,night?"Cooling":"Warming",color,104);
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
    label(east?301:59,62,"Rising",blue)+label(east?59:301,62,"Sinking",gold)+
    badge(east?280:80,205,"Windward",blue,110)+badge(east?80:280,205,"Leeward",gold,110);
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"local-wind","Local winds",220,"Side view","wind animation");
  const place=chips(F.ctrl,[["coast","Coast"],["valley","Valley"],["ridge","Ridge"]],initial?.place??"coast",update,{label:"Terrain"});
  const day=chips(F.ctrl,[["day","Day"],["night","Night"]],initial?.time??"day",update,{label:"Time of day"});
  const direction=chips(F.ctrl,[["west","From west"],["east","From east"]],"west",update,{label:"Wind direction"});
  function update(){
    const mountains=place.value==="ridge",basin=place.value==="valley",night=day.value==="night";
    const key=mountains?direction.value:basin?(night?"downslope":"upslope"):day.value;
    day.el.hidden=mountains;
    direction.el.hidden=!mountains;
    const [t,d]=flows[key];
    draw(mountains?ridge(key==="east"):basin?valley(night):coast(night),t+". "+d,t,d,
      mountains?"Sinking air can exceed your climb capability. Check winds aloft, pilot reports and terrain before committing to a route." :
      "These local winds stand out when the larger weather pattern is weak. Check the actual surface wind.");
  }
  update();
  return F;
}
