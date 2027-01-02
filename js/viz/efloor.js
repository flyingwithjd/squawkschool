// A vertical section through two adjoining Class E transition areas.
// The boundary exception in §91.155(e) is for weather minima only.
import { h, s } from "../core/util.js?v=c2f8d58401";
import { frame, chips, slider } from "./base.js?v=c2f8d58401";
import { aircraft, overhead, pine, hangar, halo } from "./drafting.js?v=c2f8d58401";
import { river, road, town } from "./map-ink.js?v=c2f8d58401";
import { group, line, many } from "./plot.js?v=c2f8d58401";

const ground = 4000;
const feet = ft => ft.toLocaleString("en-US") + "\u00a0ft";
export function layerAt(msl, east, night) {
  const agl = msl - ground;
  const floor = east ? 700 : 1200;
  const delta = agl - floor;
  const weather = delta > 0 ? "E" : "G";
  // Away from the traffic pattern, below 10,000 MSL. The two floors
  // keep the G portion of this exercise at or below 1,200 AGL.
  const clear = weather === "G" && !night;
  return {agl, floor, delta, weather, clear, visibility:clear ? 1 : 3, student:night ? 5 : 3};
}

export function mount(host,{initial}={}) {
  const F = frame(host, { cls:"efloor", heading:true, corners:{tl:"Class E floor",tr:"Profile · MSL"} });
  const chart = s("svg", {class:"full", role:"img"}, F.stage);
  const alt = slider(F.ctrl, { label:"Altitude MSL", min:4400, max:5600, step:100, value:initial?.msl??4900, fmt:feet, oninput:draw });
  const side = chips(F.ctrl,[["west","West"],["east","East"]],initial?.side??"west",draw,{label:"Position along the route"});
  const time = chips(F.ctrl,[["day","Day"],["night","Night"]],"day",draw,{label:"Time of day"});
  const where = h("h3",{}), rule=h("p",{}), minimum=h("p",{class:"ef-student"});
  const output = h("div",{class:"ef-rule","aria-live":"polite","aria-atomic":"true"},where,rule,minimum);
  F.explainEl.append(output);
  F.explainEl.style.display="block";
  const amber="#ffbf5e",blue="#b4d8ff",light="#f2f5f9",pink="#ffa4d1";
  function draw(){
    const east=side.value === "east", night=time.value === "night";
    const msl=alt.value, westSide=layerAt(msl,false,night), eastSide=layerAt(msl,true,night);
    const {agl,delta,weather,visibility,clear,student}=east?eastSide:westSide;
    const rel=delta ? feet(Math.abs(delta))+(delta>0 ? " above" : " below") : "at";
    const position=(east?"East":"West")+ " at "+feet(msl)+" MSL, "+feet(agl)+" AGL, "+rel+" the Class E floor.";
    alt.input.setAttribute("aria-valuetext",feet(msl)+" MSL, "+feet(agl)+" AGL");
    where.textContent=feet(agl)+" AGL · "+(delta ? rel+" the floor" : "right at the floor");
    const atFloor=delta===0 ? "At the exact base, use the weather minimums for the airspace immediately below. " : "";
    rule.textContent=atFloor+"Class "+weather+(night?" at night":" by day")+" requires "+visibility+" SM flight visibility and "+
      (clear?"clear of clouds.":"500 ft below clouds, 1,000 ft above and 2,000 ft horizontally.");
    minimum.textContent="Student solo requires at least "+student+" SM flight and surface visibility, visual reference to the surface and compliance with any stricter limits from your instructor.";
    const W=Math.max(256,F.stage.clientWidth), H=F.stage.clientHeight || 240;
    const strip=88, mid=W/2,base=H-30, y=ft=>base-ft*(base-strip-10)/1800;
    const x=east?W*.70:W*.30, py=y(agl);
    chart.replaceChildren();
    chart.setAttribute("viewBox",`0 0 ${W} ${H}`);
    const minimumLabel=side=>side.weather+" rules · "+side.visibility+" SM";
    chart.setAttribute("aria-label",position+" The hollow ring marks the other side at the same altitude. Minimum flight visibility in the west under Class "+minimumLabel(westSide)+", east under Class "+minimumLabel(eastSide)+". The chart band fades east. Class E starts at 5,200 ft MSL in the west and 4,700 ft MSL in the east. Flat terrain at 4,000 ft MSL.");
    const path=(d,stroke,fill="none",w=1,dash="")=>s("path",{d,stroke,fill,"stroke-width":w,"stroke-dasharray":dash},chart);
    const label=(xx,yy,text,color,anchor="middle",size=13) => {
      s("text",{x:xx,y:yy,fill:color,"text-anchor":anchor,"font-size":size,
        "font-family":"var(--mono)","font-weight":"500"},chart).textContent=text;
    };
    s("rect",{width:W,height:H,fill:night?"#132337":"#1d3751"},chart);
    const cut=`M0 ${y(1200)}H${mid}V${y(700)}H${W}`;
    path(cut+`V${base}H0Z`,"none","#0d1724");
    s("rect",{x:east?mid:0,y:0,width:mid,height:base,fill:"#adceea0c"},chart);
    for(let i=200;i<=1800;i+=200) path(`M0 ${y(i)}H${W}`,"#b9dfff1e", "none",1,"2 5");
    for(let i=0;i<W;i+=32) path(`M${i} 0V${base}`,"#b9dfff10");
    path(`M${mid} 0V${base}`,"#b9dfff62","none",1,"4 4");
    path(cut,pink,"none",2);
    // Label the edge in MSL so the student must relate it to terrain.
    for(const [v,left] of [[1200,true],[700,false]]){
      const xx=left?8:W-8, align=left?"start":"end";
      label(xx,strip+25,"E",blue,align,17);
      label(xx,base-11,"G","#c2cfdf",align,18);
      label(xx,y(v)-7,(ground+v).toLocaleString("en-US"),pink,align,W<350?12:14);
    }
    s("rect",{y:base,width:W,height:30,fill:"#243232"},chart);
    for(let i=0;i<=W+30;i+=16) path(`M${i} ${base}l-25 30`,"#a0c7ab1c");
    path(`M0 ${base}H${W}`,"#9eac9e");
    label(mid,base+20,"Ground 4,000 ft MSL",light,"middle",14);
    const span=Math.min(127,W*.21), back=x-span*.53,front=x+span*.53;
    // The hollow ring marks the other side at the same altitude. The
    // vertical bracket measures to the local floor on the active side.
    const other=W-x, measure=east?mid+12:mid-12, floorY=y(east?700:1200);
    path(`M${east?other:front} ${py}H${east?back:other}`,amber,"none",1.5,"4 3");
    path(`M${measure-4} ${floorY}h8M${measure} ${floorY}V${py}m-4 0h8`,amber,"none",1.75);
    s("circle",{cx:other,cy:py,r:5,fill:"#122131",stroke:amber,"stroke-width":1.7},chart);
    path(`M${x} ${strip}V${py-span/6-3}`,"#ffc45b80","none",1.25,"3 4");
    // One position in both views. The crisp edge is at the step. The soft
    // side of the band faces the lower Class E floor.
    s("rect",{width:W,height:strip,fill:"#101f2a"},chart);
    chart.insertAdjacentHTML("beforeend",aircraft(x,py,span)+
      many(Math.floor(W/23),j=>pine(26+j*21,base,.3+(13*j%8)/19,"#4e6d78","#0e2833"))+
      hangar(mid+21,base,.64)+hangar(mid+43,base,.42)+
      (night?many(6,j=>halo(mid+21+j*6,base-1,4,"#ffc569")):"")+
      group(road("M-208 61L-125 27 -65 27 -2 51 92 40 168 -4",1)+
        river("M-65 0Q-71 22 -48 31T-35 52Q-52 65 -29 71",3)+
        town(-124,28,.53,-4)+town(117,29,.52,-12)+town(198,32,.48),mid,0)+
      many(20,j=>line(mid+1+j*1.55,0,mid+1+j*1.55,strip,`rgba(230,83,159,${.83*(1-j/20)**1.5})`,1.9))+
      line(0,strip,W,strip,"#738498",1.2)+
      line(W*.09,43,W*.91,43,"#0a1727",3.8)+line(W*.09,43,W*.91,43,amber,1.6)+
      `<circle cx="${other}" cy="43" r="5" stroke="${amber}" fill="#122131" stroke-width="1.7"/>`+
      overhead(x,43,47,90));
    path(`M${W*.91-7} 38l7 5 -7 5`,amber,"none",2);
    // Compare both minima at one altitude. At the exact Class E base the
    // lower class's weather rules apply, so label rules rather than airspace.
    s("rect",{y:65,width:W,height:22,fill:"#0c1726"},chart);
    for(const [xx,word,c,limits] of [[.25,"WEST",east?blue:amber,westSide],[.75,"EAST",east?amber:blue,eastSide]]){
      label(W*xx,16,word,c);
      const el=chart.lastChild;
      el.setAttribute("stroke","#0b1727");
      el.setAttribute("stroke-width","4");
      el.setAttribute("paint-order","stroke");
      label(W*xx,81,minimumLabel(limits),c,"middle",W<320?12:13);
    }
    s("circle",{cx:x,cy:py,r:3,fill:light,stroke:"#563210"},chart);
  }
  const ro=new ResizeObserver(draw);
  ro.observe(F.stage);
  F.on(()=>ro.disconnect());
  draw();
  return F;
}
