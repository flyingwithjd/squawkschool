// A practice leg in level VFR cruise below 18,000 ft MSL, with a
// fixed 8-degree left wind correction. Each new course is a fresh leg.
// This isolates §91.159(a), independent of picking a safe altitude.
import { h, s } from "../core/util.js?v=352907c997";
import { chips, frame, slider } from "./base.js?v=352907c997";

const plane=new URL("../../assets/skyhawk-overhead.webp",import.meta.url).href;
const degrees=n=>String(n).padStart(3,"0")+"°";
const feet=n=>n.toLocaleString("en-US")+" ft";
const terrain=1500;
export function leg(course,msl) {
  const heading=(course+360-8)%360;
  const agl=msl-terrain;
  const applies=agl>3000, odd=course<180;
  const matches=applies ? msl%2000===(odd?1500:500) : null;
  return {heading,agl,odd,applies,matches};
}

export function mount(host,{initial}={}) {
  const F=frame(host,{cls:"cruise-alt route-lesson",heading:true,
    corners:{tl:"Cruise altitude", tr:"VFR"}});
  const chart=s("svg",{class:"full",role:"img"},F.stage);
  const course=initial?.course;
  const angle=slider(F.ctrl,{label:"Course",min:0,max:359,value:Number.isInteger(course)&&course>=0&&course<360?course:182,fmt:degrees,oninput:update});
  function nudge(dir){
    return h("button",{type:"button",class:"chip","aria-label":dir===1?"Add one degree":"Subtract one degree",
      onclick:()=>angle.set((angle.value+dir+360)%360)},dir===1?"+1°":"−1°");
  }
  F.ctrl.append(h("div",{class:"nudge"},nudge(-1),nudge(1)));
  const msl=[4500,5500,6500].includes(initial?.msl)?initial.msl:5500;
  const alt=chips(F.ctrl,[["4500","4,500"],["5500","5,500"],["6500","6,500"]],String(msl),update,{label:"Altitude in feet MSL"});
  alt.el.before(h("span",{class:"label"},"FT MSL"));
  const title=h("h3"), explanation=h("p");
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,explanation),
    h("p",{class:"assumptions"},"Level flight, terrain 1,500 ft MSL, 8° left wind correction. Check terrain, weather, airspace and ATC separately."));
  F.explainEl.style.display="block";

  const amber="#ffc161",faint="#627f9e",ice="#b9d7f4";
  const pos=(deg,r)=>[Math.sin(deg*Math.PI/180)*r,-Math.cos(deg*Math.PI/180)*r];
  const bearing=(d,c,x,y,width,length,style="")=>{
    const g=s("g",{transform:`translate(${x} ${y}) rotate(${d})`},chart);
    s("path",{d:`M0,${length}V${-length}`,stroke:c,"stroke-width":width,"stroke-dasharray":style,fill:"none"},g);
    if(!style)s("path",{d:`M-6,${9-length}L0,${-length-4}L6,${9-length}Z`,fill:c},g);
    return g;
  };
  const label=(x,y,word,color,size=14,anchor="middle")=>{
    const labelNode=s("text",{x,y,fill:color,"font-family":"var(--mono)","font-size":size,"text-anchor":anchor},chart);
    labelNode.textContent=word;
    return labelNode;
  };
  let orient;
  function resize(){
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H)return;
    chart.replaceChildren();
    chart.setAttribute("viewBox",`0 0 ${W} ${H}`);
    const wide=W>=450, x=wide?W*.30:W/2,y=wide?H/2:(H-50)/2;
    const r=Math.min(y-24,x-19);
    for(let ix=x%32;ix<W;ix+=32) s("path",{d:`M${ix} 0V${H}`,stroke:"#8cbdf110"},chart);
    for(let iy=y%32;iy<H;iy+=32) s("path",{d:`M0 ${iy}H${W}`,stroke:"#8cbdf110"},chart);
    const rim=s("g",{transform:`translate(${x} ${y})`},chart);
    s("circle",{r,fill:"#142437",stroke:faint},rim);
    // Highlight the course half of the compass. The wind-corrected nose
    // and its short blue index can sit on the other side of the meridian.
    const sectors=[];
    for(const sign of [-1,1]){
      const odd=sign>0, hand=odd?1:0, low=r-4;
      const area=s("path",{d:`M0 ${-r}A${r} ${r} 0 0 ${hand} 0 ${r}Z`},rim);
      const edge=s("path",{d:`M0 ${-low}A${low} ${low} 0 0 ${hand} 0 ${low}`,fill:"none","stroke-width":3},rim);
      const tx=x+sign*(wide?r-11:Math.min(x-26,r+22)),ty=y-r-4;
      const word=label(tx,ty,odd?"ODD":"EVEN",ice,13);
      const plus=label(tx,ty+19,"+500",ice,13);
      sectors.push({odd,area,edge,word,plus});
    }
    s("line",{y1:-r,y2:r,stroke:faint,"stroke-width":1.1,"stroke-dasharray":"2 4"},rim);
    for(let i=0;i<360;i+=5){
      const [xa,ya]=pos(i,r), [xb,yb]=pos(i,r-(i%30===0?10:i%10?3:6));
      s("line",{x1:xa,y1:ya,x2:xb,y2:yb,stroke:i%30?faint:ice,"stroke-width":i%30?1:1.7},rim);
    }
    ["N","E","S","W"].forEach((n,i)=>{
      const [dx,dy]=pos(i*90,r+13); label(x+dx,y+dy+5,n,"#d7e5f4",14);
    });
    const dashed=bearing(0,ice,x,y,1.6,r-5,"4 3");
    s("circle",{cx:0,cy:6-r,r:3.2,fill:ice,stroke:"#101925","stroke-width":1},dashed);
    const track=bearing(0,amber,x,y,2,r-7);
    const imageW=1.27*r;
    const aircraft=s("image",{x:-imageW/2,y:-imageW*.35,width:imageW,height:imageW*.70,href:plane},chart);
    const values=[];
    for(const [index,key,color] of [[0,"COURSE",amber],[1,"HEADING",ice]]){
      const lx=wide?W*.755:W*(.25+.5*index),ly=wide?H/2-52+84*index:H-33;
      label(lx,ly,key,color,12);
      values.push(label(lx,ly+(wide?32:25),"",color,wide?28:21));
    }
    orient=()=>{
      const course=angle.value, {heading,odd,applies}=leg(course,+alt.value);
      for(const band of sectors){
        const active=applies&&band.odd===odd;
        band.area.setAttribute("fill",active?"#ffc1611b":"none");
        band.edge.setAttribute("stroke",active?"#ffc16199":"none");
        for(const el of [band.word,band.plus]){
          el.setAttribute("fill",active?amber:"#95aabd");
          el.setAttribute("visibility",applies?"visible":"hidden");
        }
      }
      const turn=deg=>`translate(${x} ${y}) rotate(${deg})`;
      track.setAttribute("transform",turn(course));
      dashed.setAttribute("transform",turn(heading));
      aircraft.setAttribute("transform",turn(heading));
      values[0].textContent=degrees(course);
      values[1].textContent=degrees(heading);
    };
    orient();
  }
  function update(){
    const c=angle.value, msl=+alt.value;
    const {heading,agl,odd,applies,matches}=leg(c,msl);
    angle.input.setAttribute("aria-valuetext",c+" degrees magnetic");
    chart.setAttribute("aria-label",`Magnetic course ${degrees(c)}, heading ${degrees(heading)}. The nose points 8 degrees left of the course. ${applies?(odd?"Odd":"Even")+" thousands plus 500 ft MSL.":"The rule does not apply at 3,000 ft AGL."}`);
    title.textContent=feet(agl)+" AGL · "+(!applies?"At the boundary":matches?"Matches the rule":"Check the course");
    const series=odd?"odd":"even";
    explanation.textContent=applies ?
      `The ${degrees(c)} course calls for ${series} thousands plus 500 ft MSL, such as ${odd?"5,500":"6,500"} ft. The ${degrees(heading)} heading includes wind correction.` :
      "At exactly 3,000 ft above the surface, the VFR cruising altitude rule doesn’t apply. Try 5,500 ft MSL and compare 179° with 180°.";
    orient?.();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  resize();
  update();
  return F;
}
