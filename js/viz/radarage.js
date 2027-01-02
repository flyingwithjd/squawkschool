// One illustrative mosaic. The later outline is a possible evolution,
// not a prediction based on the observed echo or a route-clearance tool.
import { h,s } from "../core/util.js?v=c2f8d58401";
import { frame, chips, slider } from "./base.js?v=c2f8d58401";

const plane = new URL("../../assets/skyhawk-overhead.webp",import.meta.url).href;
const time = n => "16:" + String(n).padStart(2,"0") + "Z";
export function snapshot(age) {
  const scan=0, built=9, now=built+age;
  return {scan:time(scan), built:time(built), now:time(now), elapsed:now-scan};
}

export function mount(host) {
  const F=frame(host,{cls:"radar-age",heading:true,corners:{tl:"Radar delay",tr:"Example"}});
  const svg=s("svg",{role:"img",class:"full"},F.stage);
  const timeline=h("div",{class:"wx-times"});
  const stamps=["Radar scan","Mosaic","Now"].map(caption=>{
    const out=h("b");
    timeline.append(h("div",{},h("span",{},caption),out));
    return out;
  });
  // Put each elapsed time BETWEEN its two clocks. Only the second
  // interval is shown on the cockpit display in this example.
  const steps=s("svg",{width:"100%",height:28,role:"img",class:"wx-intervals"},timeline);
  steps.style.gridColumn="1 / -1";
  const intervals=["#a9cfea","#ffd579"].map((color,i)=>{
    const start=(i+.5)/3*100+"%",end=(i+1.5)/3*100+"%";
    for(const x of [start,end])s("line",{x1:x,y1:3,x2:x,y2:16,stroke:color},steps);
    s("line",{x1:start,y1:16,x2:end,y2:16,stroke:color},steps);
    return s("text",{x:(i+1)/3*100+"%",y:20,"text-anchor":"middle",
      "font-family":"var(--mono)","font-size":13,fill:color,stroke:"#101923",
      "stroke-width":7,"paint-order":"stroke","stroke-linejoin":"round"},steps);
  });
  F.ctrl.append(timeline);
  const mode=chips(F.ctrl,[["display","Cockpit view"],["compare","Show change"]],"display",draw,{label:"Radar comparison"});
  const age=slider(F.ctrl,{label:"Display age",min:0,max:15,value:3,fmt:n=>n+" min",oninput:draw});
  const title=h("h3"),note=h("p"),risk=h("p",{class:"wx-limit"});
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,note,risk));
  F.explainEl.style.display="block";

  // Draw nested echo contours in local coordinates using a deterministic
  // irregular perimeter. They are one observation, unchanged as it ages.
  const layers=[["#327c76",1],["#4dba8d",.84],["#f4d16b",.66],["#f99b51",.48],["#f6655c",.34],["#ac3348",.19]];
  function outline(radius,phase=0) {
    let d="";
    for(let i=0;i<96;i++) {
      const a=i*Math.PI/48;
      const r=radius*(1+.08*Math.sin(3*a+phase)+.11*Math.cos(5*a)+.035*Math.sin(12*a+phase)+.02*Math.cos(24*a));
      d+=(i?"L":"M")+(r*Math.cos(a)).toFixed(2)+" "+(.79*r*Math.sin(a)).toFixed(2);
    }
    return d+"Z";
  }
  function echo(x,y,r,ghost=false) {
    const group=s("g",{transform:`translate(${x} ${y})rotate(-36)`},svg);
    if(ghost){
      s("path",{d:outline(r,2),fill:"#ff997d","fill-opacity":.16,stroke:"#ffc1ae","stroke-width":2,"stroke-dasharray":"7 4"},group);
    } else {
      layers.forEach(([fill,size],i)=>{
        s("path",{d:outline(r*size,i*.45),fill,"fill-opacity":.86,
          transform:`translate(${r*.026*i} 0)`},group);
      });
    }
  }
  const text=(x,y,t,color,anchor="middle")=>{
    const tag=s("text",{x,y,"text-anchor":anchor,"font-family":"var(--mono)","font-size":13,fill:color,
      stroke:"#0d1725","stroke-width":4,"paint-order":"stroke","stroke-linejoin":"round"},svg);
    tag.textContent=t;
  };
  function draw() {
    const {scan,built,now,elapsed}=snapshot(age.value);
    const compare=mode.value==="compare";
    [scan,built,now].forEach((v,i)=>stamps[i].textContent=v);
    intervals[0].textContent=(elapsed-age.value)+" min";
    intervals[1].textContent="+"+age.value+" min";
    steps.setAttribute("aria-label",`${elapsed-age.value} minutes from scan to mosaic plus ${age.value} minutes since the mosaic.`);
    title.textContent=`Scan age ${elapsed} min`;
    note.textContent=compare ?
      "The dashed outline shows one way the storm could grow across your route while the cockpit picture stays the same." :
      "The display clock starts when the mosaic is made. At zero, this scan is already nine minutes old. Select Show change to see one possible result.";
    risk.textContent="Use datalink to plan a wide diversion. Never pick a gap between storms from this picture.";
    svg.setAttribute("aria-label", `${title.textContent}. The display shows precipitation west of the planned route. ${note.textContent}`);
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H)return;
    svg.replaceChildren();
    svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
    const x=W*.52, y=H*.48, r=Math.min(92,H*.26,W*.16);
    const origin=x-1.63*r;
    const big=W>=500;
    const path=(d,stroke,width=1,dash="")=>s("path",{d,stroke,"stroke-width":width,
      ...(dash?{"stroke-dasharray":dash}:{}),fill:"none","stroke-linecap":"round"},svg);
    const grid=big?42:30;
    for(let i=x%grid;i<W;i+=grid)path(`M${i} 0V${H}`,"#19293b");
    for(let i=(H-44)%grid;i<H;i+=grid)path(`M0 ${i}H${W}`,"#19293b");
    for(let i=1;i<=5;i++){
      s("circle",{cx:x,cy:H-40,r:i*H*.27,fill:"none",stroke:"#304861","stroke-dasharray":"4 6"},svg);
    }
    echo(origin,y,r);
    echo(origin-r*.72,y+r*.61,r*.45);
    if(compare) echo(origin+elapsed*r*.11,y-r*.14,r*(1+elapsed*.02),true);
    path(`M${x} ${H-53}V19`,"#ffc25a",2,"6 5");
    s("circle",{cx:x,cy:19,r:5,fill:"#101b27",stroke:"#ffc25a","stroke-width":2},svg);
    const wings=big?92:71;
    s("image",{href:plane,x:x-wings/2,y:H-43-.35*wings,width:wings,height:.7*wings},svg);
    text(x+13,24,"Route","#ffd579","start");
    const stampY=Math.max(20,y-r*1.19-20);
    text(origin,stampY,"Scan "+scan,"#e4eff9");
    text(origin,stampY+19,elapsed+" min old","#a9cfea");
    if(compare) {
      const tip=origin+elapsed*r*.11+r*.38;
      const tx=big?Math.min(W-86,tip+r*1.98):W-12;
      const ty=big?y+r*.94:H-54;
      path(`M${tip} ${y}L${tx-24} ${ty-18}`,"#ffd2c3",1.3);
      text(tx,ty,big?"Possible change":"Possible","#ffd2c3",big?"middle":"end");
      text(tx,ty+21,now,"#ffd2c3",big?"middle":"end");
    }
  }
  const ro=new ResizeObserver(draw);
  ro.observe(F.stage);
  F.on(()=>ro.disconnect());
  // Measure the final plot once frame has placed the controls beside it.
  queueMicrotask(draw);
  return F;
}
