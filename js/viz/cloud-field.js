// Field recognition, based on FAA-H-8083-28B Appendix A. Keep the
// same horizon for comparison. These are sketches, not height scales.
import {valleyStrip} from "./weather-art.js?v=c7741bf882";
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {path,line,label,group,box,dot,many,gold} from "./plot.js?v=c7741bf882";
import {pine,hangar,ridges,halo,edge,shadow,metal,steel} from "./drafting.js?v=c7741bf882";

// Look across the field toward a pass. An unchanging beacon, runway
// and ridge make it possible to notice disappearing visual references.
function field(){
  return ridges(178,58)+
    path("M0 127L33 115 54 93 65 98 90 79 119 117 128 114 155 148 210 162 252 151 275 127 290 131 324 101 361 129V184H0Z",steel,1,"#243c55")+
    path("M20 135L51 117 54 93 65 99 90 80 77 109 84 116 55 131 41 132 13 155M90 80L109 116 100 108 123 141 99 126 86 100 M322 104L306 140 276 146 292 135Z","none",0,"#38526b")+
    path("M0 146L51 117 54 94M56 120L75 107 89 82M119 117L132 136M129 129L148 159 M271 159L299 142 323 102 340 130 361 138M322 116L334 146 352 153","#466785",.8)+
    path("M1 143L42 137 66 146 75 144 142 163 209 170 242 165 259 167 272 156 308 156 325 139 360 135V187H1Z",edge,.8,"#152940")+
    many(50,i=>pine(i*7.4,184, .43+(i*7%13)*.048,edge))+
    path("M0 182H360V224H0Z",edge,.75,"#101c2a")+
    path("M19 225L136 188H156L66 225ZM87 185H144V195H68Z",edge,.8,"#1e3349")+
    path("M41 225L125 194Q136 190 146 190H185M107 189H129",steel,.85)+
    path("M229 224L201 185M234 224L202 185M292 224L222 185M332 224L235 185M358 210L249 185","#1f354c",1.2)+
    valleyStrip(185,185,225)+
    hangar(96,185,.76)+hangar(73,185,.57)+
    path("M129 184V169L127 164H138L136 169V184Z M128 169H137M132 164V159",metal,.9,shadow)+
    halo(132,159,6,gold)+
    many(4,i=>pine(2+i*14,204+4*i,.92+i%3*.47,steel));
}
const shade="#29445f",rim="#c3def4",base="#1e344d";
function puff(x,y,z){
  return group(path("M-47 0C-54 -4 -44 -12 -38 -10Q-33 -17 -24 -16Q-27 -24 -15 -23C-10 -36 1 -36 6 -30Q20 -31 22 -22Q32 -22 36 -13Q41 -14 44 -8Q54 -7 52 -2L47 0Z",metal,1.2,shade)+
    path("M-47 -1Q-47 -8 -35 -6C-32 -13 -26 -12 -21 -11C-14 -21 -6 -16 -4 -14Q4 -21 13 -13Q20 -21 30 -11L41 -10L39 -7Q46 -7 51 -3L39 -1Z","#6383a3",.75,base)+
    path("M-37 -10Q-32 -16 -24 -14Q-20 -20 -14 -20M-15 -23Q-5 -39 7 -28Q18 -30 19 -20M-8 -20Q-5 -27 3 -24M22 -22Q31 -22 34 -14M-33 -4H-16M-6 -7H9M14 -4H29",rim,1),x,y,0,z);
}

function fair(){
  return puff(319,106,.72)+puff(217,125,.41)+puff(157,122,.36)+puff(30,92,.51)+
    puff(240,85,.87)+puff(109,70,1.24);
}
function growing(){
  return puff(306,103,.76)+puff(44,96,.62)+puff(83,118,.43)+
    path("M104 125Q96 118 112 112Q112 95 131 93Q124 77 138 68Q138 49 151 47C146 26 161 20 169 22Q183 1 198 21C209 14 226 27 219 39Q235 44 231 68Q245 73 243 84Q261 81 263 102Q283 101 287 117L280 125Z",rim,1.7,"#3e6081")+
    path("M133 93Q139 83 148 87Q154 69 172 74C176 51 199 59 202 73Q218 62 228 84Q248 88 244 103L262 108L246 122H115Z",steel,1,shade)+
    path("M155 45Q150 22 170 26C173 13 188 9 197 25Q208 18 216 31M152 50Q163 41 175 49Q178 34 194 36M213 39Q234 46 227 62M136 78Q143 66 155 70Q156 56 170 57M176 77Q183 60 196 70M201 45Q213 43 217 55M211 75Q226 76 227 88M139 55Q146 44 150 46",rim,1.4)+
    path("M161 33Q168 27 176 36M185 44Q194 37 201 53M184 53Q194 45 202 63M144 83Q150 89 158 74M213 56Q220 53 225 64",steel,1.5)+
    puff(144,125,.9)+puff(239,125,.99)+puff(190,125,1.37);
}
function layer(){
  return path("M-3 -4H364V96L332 91 319 96 297 90 246 93 225 100 194 96 119 101 86 95 72 99 43 94 23 99 -3 93Z",metal,1.2,"#314962")+
    path("M0 24L85 29 134 19 186 26 279 17 360 26V52L330 61 288 59 236 71 195 59 96 69 72 58 49 70 0 63Z","#496783",.9,shade)+
    many(42,i=>line(i*173%342,10+i*37%82,i*173%342+13+i%31,8+i*37%82,i%5?edge:steel,.7))+
    path("M-5 90L63 93 112 96 167 96 228 93 283 89 370 94V129H-5Z","none",0,"#b9d2ef19")+
    path("M32 102L74 106 90 102 119 107 97 110 92 115 81 110 56 111Z M150 108L165 103 197 107 177 110 171 113Z M268 108L299 103 311 108 339 108 297 112Z",steel,.8,"#334e69");
}
function castellated(){
  return puff(30,96,.31)+puff(169,101,.25)+puff(258,93,.42)+
    path("M22 83Q50 76 89 77L109 73H152L180 78L220 75 241 70 282 77 330 80L291 87L238 85L181 87L91 84L54 87Z",metal,1,shade)+
    [69,109,140,197,244,280].map((x,i)=>group(
      path("M-15 0Q-22 -8 -13 -15Q-17 -28 -8 -30C-9 -53 12 -54 11 -34Q20 -26 16 -19Q25 -10 19 0",metal,1.4,"#3c5877")+
      path("M-15 0Q-11 -19 -4 -12Q2 -23 7 -13Q20 -16 19 0 M-7 -32Q-6 -43 3 -43M-7 -27Q2 -34 10 -25M9 -21Q14 -27 17 -17",rim,1),x,78,0,[.61,.98,.74,.53,1.13,.78][i])).join("")+
    path("M42 82H108M117 81H164M198 80H249M213 83H281M273 81H311",steel,1);
}
function lenses(){
  const lens=(x,y,z)=>group(path("M-72 2C-38 -4 -26 -22 15 -18C42 -17 62 -6 78 1Q33 11 2 11C-17 12 -50 6 -72 2Z",rim,1.2,"#395c7c")+
    path("M-64 2Q-6 10 75 1Q19 14 -10 10Z",steel,1,base)+
    path("M-55 -1Q-8 -16 30 -13M-23 -4Q29 -10 62 -2M-29 5Q11 10 47 4",metal,1.1),x,y,-3,z);
  return lens(82,61,.54)+lens(77,48,.45)+lens(245,64,1.26)+lens(244,44,.96)+lens(231,28,.63)+lens(312,88,.47);
}
function cirrus(){
  const hook=(x,y,z,r)=>group(
    path("M-64 33C-36 10 -4 8 9 -9Q21 -23 51 -18L38 -16L63 -14Q26 -8 15 -5C-10 10 -46 19 -64 33Z",metal,.7,"#7197b766")+
    many(8,i=>path(`M${-78+i*5+(i%2)*10} ${25+i*1.35} C-56 ${6+i*2} ${-16+i*6} ${21-i} ${9+i*2.4} ${-9+i}Q${32+i} ${-22+i*1.7} ${53+i*5%20} ${-20+i*1.8}`,i%2?steel:rim,.35+(i%4)*.18)),x,y,r,z);
  return hook(37,55,.69,3)+hook(170,41,1.13,-5)+hook(195,53,.93,6)+hook(328,62,.99,-10)+hook(288,75,.56,-8);
}

const views={
  fair:["Puffs","Cumulus","Mounds with level bases",142,68,115,125,fair,
    "Separate clouds with fairly flat bottoms often mark rising thermals. The bases show where ascending air first reached saturation.",
    "Compare the next view. Which looks different first, the cloud base or the height of the tops?"],
  tcu:["Towers","Towering cumulus","Strong vertical growth",163,44,120,147,growing,
    "A cauliflower top rising well above its neighbors signals a strong updraft. You can encounter turbulence before rain appears.",
    "This tower could grow into a thunderstorm. Leave room to change course early."],
  stratus:["Sheet","Stratus and fractus","Ragged fragments",88,108,167,135,layer,
    "A low, fairly uniform sheet can hide the crest. Torn-looking fragments below it are called fractus. They can hide the pass even when the airport has a higher reported ceiling.",
    "Compare the ridge with the Puffs view. Identify an alternate route before entering rising terrain."],
  cast:["Turrets","Altocumulus castellanus","Towers in a row",244,30,114,22,castellated,
    "Small towers project from a common middle-level base. That shape points to instability aloft, even on a quiet morning at the surface.",
    "Look for growth, review convective forecasts and check radar trends. The clouds alone cannot predict where a storm will form."],
  acsl:["Lenses","Standing lenticular","Smooth stacked lenses",204,62,113,120,lenses,
    "Air can race through a mountain wave while this cloud appears stationary. Moisture condenses at the leading edge and evaporates at the other side.",
    "Check winds over the ridge. Watch for turbulence and strong sink downwind. Dry waves may have no cloud marker."],
  ci:["Wisps","Cirrus","Fine trailing strands",166,46,236,124,cirrus,
    "High, thin streaks consist mainly of ice crystals. Winds at different heights can stretch the falling crystals into trails.",
    "A few wisps tell you little about the rest of the flight. A spreading, thickening veil deserves another look at the larger weather pattern."]
};

export function mount(host,{initial}={}){
  const selection=initial?.mode??"fair";
  const {F,draw}=weatherWindow(host,"cloud-field","From the field",220,"AWH App A");
  function show(key){
    const [,name,hint,x,y,tx,ty,shape,detail,tip]=views[key];
    const w=hint.length*8.6+16;
    const leader=path(`M${x} ${y} L${(tx+x)/2} ${ty}H${tx}`,gold,1.25)+dot(x,y,3.7,shadow,gold,1.8)+
      box(tx-w/2,ty-13,w,26,shadow,gold+"aa",6)+label(tx,ty+5,hint,gold,"middle",14.2);
    draw(field()+shape()+leader,`${name}. ${hint}. ${detail}`,name,detail,tip);
  }
  chips(F.ctrl,Object.entries(views).map(([v,[t]])=>[v,t]),selection,show,{label:"Cloud shape"});
  show(selection);
  return F;
}
