// Ear in section, exaggerated membrane travel. Only the tube conducts air
// between the throat and the middle ear. The arrows on the drum show force.
import { chips } from "./base.js?v=c2f8d58401";
import { weatherWindow, stream } from "./weather-window.js?v=c2f8d58401";
import { path,label,dot,arrow,line,many,ink,blue,red,gold,green } from "./plot.js?v=c2f8d58401";
import { steel,edge,shadow,metal } from "./drafting.js?v=c2f8d58401";

const auricle=path("M79 121C75 126 71 129 67 145C62 165 39 165 34 145C29 121 10 108 10 69C10 30 59 18 80 48Q90 61 88 77L103 87V111Z",metal,1.45,"#1d334a")+
  path("M68 55Q50 43 35 56C18 70 42 99 43 113C48 125 55 123 70 111L83 94Q68 81 65 73C44 69 47 59 68 55Z",steel,1,"#0f2035")+
  path("M19 91Q9 53 36 42C52 34 74 43 78 60M32 48Q17 71 33 101M56 51Q33 55 41 77Q55 96 52 105Q45 110 52 116M35 120Q43 141 55 132L64 121M39 136Q40 152 51 151",steel,1)+
  path("M47 70Q52 76 58 75Q43 85 58 99L68 107Q63 122 55 113Q49 106 57 104",metal,1.3,"#2f4964");
const labyrinth=path("M255 81C245 71 247 35 260 38C279 43 278 69 258 75C251 44 300 44 297 61C296 71 277 78 260 74Q266 64 260 52C251 26 224 32 243 59Q251 66 252 74L242 71V81Z",steel,2,"#15283b")+
  path("M245 75C257 73 279 87 291 80C302 74 321 82 319 97C316 129 265 115 273 89C279 74 307 76 310 94C313 114 276 113 281 93C284 84 302 83 302 97C302 103 288 104 289 95Q291 91 295 95",steel,2.6)+
  path("M248 71C232 61 225 39 236 39Q256 39 254 69Q251 41 261 44Q275 53 259 69Q270 47 291 60Q290 69 264 70Q269 84 277 81M304 81L334 61M313 89L347 75",edge,1.6);

function scene(k){
  const trapped=k==="desc", vent=k==="climb", tube=trapped?red:green;
  const center=159+(trapped?14:vent?-8:0);
  // Chamber walls, then the ear canal and the sloping canal to the throat.
  const chamber=path("M151 81Q135 51 162 42Q189 31 218 44L235 57L244 77L236 94Q240 117 259 127L236 143L217 131Q176 140 165 121Z",metal,1.65,trapped?"#392a2b":"#1c3740")+
    path("M85 70Q98 52 138 59M89 126Q122 147 158 126M89 133Q124 153 150 137M137 53L146 39L159 36M196 143L211 148",edge,1.15)+
    many(8,i=>line(91+i*6,69-i*.73,96+i*6,64-i*.73,edge,.7));
  const drum=`M151 78Q${2*center-159} 100 167 121`;
  const canal=path(`M68 89C89 86 104 71 125 80L151 78Q${2*center-159} 100 167 121Q122 115 112 111Q96 106 84 114L68 111`,blue,1.55,"#10283d")+
    path("M74 84Q84 91 76 96M73 115Q86 113 81 102",steel,2)+
    path("M151 78L167 121",edge,.9)+path(drum,gold,3.3)+path(drum,ink,1);
  const bones=path(`M${center} 99L163 72L161 62L165 54L174 52L181 60L181 69L174 72L${center+3} 99Z`,metal,1,"#46627a")+
    path("M181 58Q194 48 208 59L200 64L195 66L194 82L204 86L202 90L189 86L186 70L180 66Z M204 86L214 80L237 73L239 79L213 86L206 90Z",metal,1,"#46627a")+
    path("M166 61L171 56L176 57M186 58L192 56M216 84L233 78",metal,1);
  const duct=path(trapped?
    "M232 112C245 128 272 147 280 154Q292 165 333 167L331 193Q310 181 278 157Q265 149 214 132":
    "M232 112C257 128 289 155 333 167L331 193Q282 171 255 151Q243 141 214 132",metal,1.55,"#102437")+
    path("M247 109Q268 130 297 144Q316 152 337 152M230 152Q243 167 255 171L270 177M232 158L241 168",edge,1.1)+
    (trapped?
      path("M258 123Q301 133 302 161L286 156L277 151Z M295 178Q274 183 256 148L275 157Z",red,1.35,"#653938")+
      path("M276 150L286 161M276 161L286 150",ink,2.5):
      stream(vent?"M202 104C246 119 272 159 331 180":"M331 180C272 159 246 119 202 104",[.2,.53,.86],tube));
  const force=trapped?many(2,i=>arrow(115,92+i*12,153,92+i*12,red,2.2,6)):
    vent?arrow(190,108,161,108,blue,2,6):"";
  return auricle+labyrinth+chamber+canal+bones+duct+force+
    label(102,22,"Ear canal",blue)+path("M102 29V80",blue,1)+dot(102,80,2,blue)+
    label(215,22,"Middle ear",ink)+path("M216 28V49",metal,1)+dot(216,49,2,metal)+
    label(136,167,"Eardrum",gold)+path("M137 150V143L164 120",gold,1.1)+dot(164,120,2.3,gold)+
    label(204,194,vent?"Venting":trapped?"Tube closed":"Air enters",tube)+
    path(trapped?"M221 178L234 166H261L273 158":"M221 178L234 163L251 154",tube,1.2)+
    label(348,213,"To throat",metal,"end");
}

const phases={
  climb:["Climb","Air can escape","Cabin pressure drops. Air trapped behind the eardrum expands and usually opens the tube on its own. Follow the arrows down toward the throat."],
  desc:["Descent","Pressure pushes inward","Cabin pressure rises. Air in the ear canal presses on the drum. If the middle ear can’t refill, the growing difference can pinch the tube shut."],
  clear:["Equalize","Air comes in from the throat","Swallowing or yawning opens the Eustachian tube. Air enters the middle ear and relieves the pressure difference across the eardrum."],
};
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"ear","Middle ear",224,"AIM 8-1-2");
  const phase=chips(F.ctrl,Object.entries(phases).map(([k,[n]])=>[k,n]),initial.phase??"desc",render,{label:"Phase"});
  function render(){
    const k=phase.value,[name,title,why]=phases[k];
    draw(scene(k),name+". "+title+". "+why,title,why,"The drum’s movement is exaggerated. Air travels through the tube. It doesn’t cross the eardrum.");
  }
  render();
  return F;
}
