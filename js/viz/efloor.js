// A vertical section through two adjoining Class E transition areas.
// The boundary exception in §91.155(e) is for weather minima only.
import { h, s } from "../core/util.js?v=5a3fd54fcd";
import { frame, chips, slider } from "./base.js?v=5a3fd54fcd";
import { sidePlane } from "./shapes.js?v=5a3fd54fcd";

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

export function mount(host) {
  const F = frame(host, { cls:"efloor", heading:true, corners:{tl:"Class E floor",tr:"Side view · feet MSL"} });
  const chart = s("svg", {class:"full", role:"img"}, F.stage);
  const alt = slider(F.ctrl, { label:"Altitude", min:4400, max:5600, step:100, value:4900, fmt:feet, oninput:draw });
  const side = chips(F.ctrl,[["west","West"],["east","East"]],"west",draw,{label:"Position along the route"});
  const time = chips(F.ctrl,[["day","Day"],["night","Night"]],"day",draw,{label:"Time of day"});
  const where = h("h3",{}), rule=h("p",{}), minimum=h("p",{class:"ef-student"});
  const output = h("div",{class:"ef-rule","aria-live":"polite","aria-atomic":"true"},where,rule,minimum);
  F.explainEl.append(output);
  F.explainEl.style.display="block";
  const amber="#ffbf5e",blue="#b4d8ff",light="#f2f5f9",pink="#ffa4d1";
  function draw(){
    const east=side.value === "east", night=time.value === "night";
    const msl=alt.value, {agl,delta,weather,visibility,clear,student}=layerAt(msl,east,night);
    const rel=delta ? feet(Math.abs(delta))+(delta>0 ? " above" : " below") : "at";
    const position=(east?"East":"West")+ " at "+feet(msl)+" MSL, "+feet(agl)+" AGL, "+rel+" the Class E floor.";
    alt.input.setAttribute("aria-valuetext",feet(msl)+" MSL, "+feet(agl)+" AGL");
    where.textContent=feet(agl)+" AGL · "+(delta ? rel+" the floor" : "right at the floor");
    const atFloor=delta===0 ? "At the exact base, use the weather minimums for the airspace immediately below. " : "";
    rule.textContent=atFloor+"Class "+weather+(night?" at night":" by day")+" requires "+visibility+" SM flight visibility and "+
      (clear?"clear of clouds.":"500 ft below clouds, 1,000 ft above and 2,000 ft horizontally.");
    minimum.textContent="Student solo requires at least "+student+" SM flight and surface visibility, visual reference to the surface and compliance with any stricter limits from your instructor.";
    const W=Math.max(256,F.stage.clientWidth), H=F.stage.clientHeight || 240;
    const mid=W/2,base=H-30, y=ft=>base-ft*(base-32)/1800;
    const x=east?W*.70:W*.30, py=y(agl);
    chart.replaceChildren();
    chart.setAttribute("viewBox",`0 0 ${W} ${H}`);
    chart.setAttribute("aria-label",position+" Class E starts at 5,200 ft in the west and 4,700 ft in the east. Flat terrain at 4,000 ft MSL.");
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
    label(W*.25,22,W<400?"WEST":"WEST · 1,200 AGL",east?blue:amber);
    label(W*.75,22,W<400?"EAST":"EAST · 700 AGL",east?amber:blue);
    // Label the edge in MSL so the student must relate it to terrain.
    for(const [v,left] of [[1200,true],[700,false]]){
      const xx=left?8:W-8, align=left?"start":"end";
      label(xx,54,"E",blue,align,18);
      label(xx,base-11,"G","#c2cfdf",align,18);
      label(xx,y(v)-7,(ground+v).toLocaleString("en-US"),pink,align,W<350?12:14);
    }
    s("rect",{y:base,width:W,height:30,fill:"#243232"},chart);
    for(let i=0;i<=W+30;i+=16) path(`M${i} ${base}l-25 30`,"#a0c7ab1c");
    path(`M0 ${base}H${W}`,"#9eac9e");
    label(mid,base+20,"Ground 4,000 ft",light);
    const scale=Math.min(.18, W*.20/630);
    const back=x-330*scale, front=x+326*scale;
    path(`M${Math.max(back-24,east?mid+3:W*.18)} ${py}H${back}M${front} ${py}H${Math.min(front+24,east?W*.82:mid-3)}`,amber,"none",1.4,"4 3");
    const plane=sidePlane(chart,{stroke:amber,fill:"#38291c",w:1.3/scale});
    plane.setAttribute("transform",`translate(${x} ${py})scale(${-scale} ${scale})`);
    s("circle",{cx:x,cy:py,r:3,fill:light,stroke:"#563210"},chart);
  }
  const ro=new ResizeObserver(draw);
  ro.observe(F.stage);
  F.on(()=>ro.disconnect());
  draw();
  return F;
}
