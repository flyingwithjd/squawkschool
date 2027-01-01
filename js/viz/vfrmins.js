// US basic VFR, airplane. Keep the observer fixed between the layers.
// The three separations are independent. Visibility is a fourth test.
import { chips } from "./base.js?v=026efb1c50";
import { weatherWindow, nightSky, sunshine } from "./weather-window.js?v=026efb1c50";
import { aircraft, edge, steel, metal } from "./drafting.js?v=026efb1c50";
import { cumulus, layer } from "./weather-art.js?v=026efb1c50";
import { num, box, path, label, line, arrow, many, ink, blue, gold } from "./plot.js?v=026efb1c50";

function distances(below,above,side) {
  const base=below===500?76:42;
  const span=(x1,y1,x2,y2)=>arrow(x1,y1,x2,y2,gold,1.6,5)+arrow(x2,y2,x1,y1,gold,1.6,5);
  const dim=(y,t)=>line(17,y,109,y,blue,1.25,"4 3")+span(73,y+(y<120?4:-4),73,y<120?97:148)+
    label(85,(y+(y<120?97:148))/2+5,t,gold,"start",16);
  return layer(-6,base,178,36)+cumulus(78,257,1.48)+cumulus(14,246,.93)+cumulus(146,245,.78)+
    path("M358 65Q335 60 330 73Q306 77 308 99Q292 104 292 120Q292 136 304 140Q290 153 303 166Q319 175 328 168Q333 187 367 178V65Z",metal,1.3,"#304c68")+
    path("M364 96Q352 82 336 92Q320 98 327 114Q316 114 309 126Q302 137 326 140Q304 145 313 158Q328 167 335 154Q336 169 366 167V96Z",edge,1,"#203953")+
    path("M335 70Q325 77 330 87M303 140Q309 144 314 142M308 99Q322 95 327 107M304 157Q303 151 310 149M307 106Q295 113 299 123M336 103H350M331 110H356M337 146H346M344 152H360",steel,1.2)+
    dim(base,num(below)+" ft below")+dim(204,num(above)+" ft above")+
    line(292,94,292,148,blue,1.2,"4 3")+span(143,122,288,122)+
    label(216,114,side,gold,"middle",16)+label(216,142,"horizontally",ink,"middle",15);
}

function sky(clear,high,night){
  return (night?nightSky(320,35):sunshine(320,35))+
    (clear?cumulus(22,81,1.38)+cumulus(112,81,1.12)+cumulus(310,173,1.22)+
       cumulus(109,249,1.69)+cumulus(16,244,1.31)+
       label(230,126,"Clear of clouds",gold,"middle",17):
       distances(high?1000:500,1000,high?"1 SM":"2,000 ft"))+
    aircraft(73,122,120)+
    box(0,223,360,39,"#0c1726","none",0)+line(0,223,360,223,edge,1.2);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"vfr-window","Basic VFR · airplane",262,"14 CFR 91.155");
  const space=chips(F.ctrl,["B","C","D","E","G"],initial?.space??"E",render,{label:"Airspace class"});
  const agl=chips(F.ctrl,[["low","1,200 ft AGL or less"],["up","Above 1,200 ft AGL"]],initial?.agl??"low",render,{label:"Height above ground"});
  const msl=chips(F.ctrl,[["lower","Below 10,000 ft MSL"],["upper","10,000 ft MSL or higher"]],initial?.msl??"lower",render,{label:"Altitude above sea level"});
  const time=chips(F.ctrl,[["d","Day"],["n","Night"]],initial?.time??"d",render,{label:"Day or night"});
  function render(){
    const k=space.value, night=time.value==="n";
    const low=k==="G"&&agl.value==="low", useMSL=k==="E"||k==="G"&&!low;
    agl.el.hidden=k!=="G";
    msl.el.hidden=!useMSL;
    const high=useMSL && msl.value==="upper";
    const clear=k==="B" || low&&!night;
    const vis=high?5:k==="G"&&!night?1:3;
    const visibility=label(13,248,"Flight visibility",ink,"start",16)+
      many(5,i=>box(190+i*12,237,9,11,i<vis?gold:"#223449",i<vis?gold:edge,2))+
      label(348,249,"Min "+vis+" SM",gold,"end",17);
    const lower=high?"1,000":"500", horiz=high?"1 SM":"2,000 ft";
    const title=`Class ${k} · ${vis} SM${clear?" and clear of clouds":""}`;
    let text=clear?"Stay clear of clouds. There’s no fixed distance to measure here.":
      `Keep at least ${lower} ft below a cloud base, 1,000 ft above a cloud top and ${horiz} from the side of a cloud.`;
    if(low&&night)text+=" Below 1,200 ft AGL only, see the narrow night pattern exception in the reading.";
    if(low&&!night)text+=" In Class G by day, that includes exactly 1,200 ft above the ground.";
    if(k==="G"&&high)text+=" Here you’re both above 1,200 ft AGL and at or above 10,000 ft MSL.";
    if(k==="E")text+=high?" In Class E the larger distances start at exactly 10,000 ft MSL.":" Compare this with Class C or D. The same distances apply.";
    const solo=`Solo student? Check both flight and surface visibility. You need at least ${night?5:3} SM ${night?"at night":"by day"}${vis===5&&!night?", and this airspace requires 5 SM in flight":""}. Keep the surface in sight and follow your endorsement limits.`;
    draw(sky(clear,high,night)+visibility,
      title+". "+text+" Distances shown schematically.",title,text,solo);
  }
  render();
  return {destroy(){F.destroy();}};
}
