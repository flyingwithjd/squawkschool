// Two climbs, same scales, no wind. Horizontal speeds and rates are
// invented for arithmetic. The surrounding lesson has the 172S data.
import { h,s } from "../core/util.js?v=125d15fa20";
import { frame, chips } from "./base.js?v=125d15fa20";
const aircraft=new URL("../../assets/skyhawk-small.png",import.meta.url).href;
export function climbs(sameTime){
  return [[60,600],[80,700]].map(([kt,rate])=>{
    const min=sameTime ? 1 : 60/kt;
    return {ft:rate*min, distance:kt*min/60, seconds:min*60,kt,rate};
  });
}
export function mount(host){
  const F=frame(host,{cls:"climb-compare",heading:true,corners:{tl:"Two climbs",tr:"Example · calm air"}});
  const root=h("div",{class:"climb-pair"});
  F.stage.append(root);
  const scenarios=["Best angle","Best rate"].map((name,i)=>{
    const label=h("div",{class:"climb-row"},h("strong",{},i?"VY":"VX"),name);
    const gain=h("b"), value=h("span");
    const box=h("div",{class:"profile"},label,h("div",{class:"climb-metric"},gain,value));
    const svg=s("svg",{"aria-hidden":"true"},box);
    label.after(svg);root.append(box);
    return {svg,gain,value};
  });
  const choose=chips(F.ctrl,[["distance","After 1 NM"],["time","After 1 minute"]],"distance",draw,{label:"Compare both climbs"});
  const result=h("h3"),why=h("p");
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},result,why),
    h("p",{class:"assumptions"},"Illustration only. The two paths use horizontal speeds of 60 and 80 kt with climb rates of 600 and 700 ft/min. Height is exaggerated. Use the aircraft handbook for takeoff performance."));
  F.explainEl.style.display="block";
  function draw(){
    const timed=choose.value==="time",rows=climbs(timed);
    scenarios.forEach(({svg,gain,value},i)=>{
      const v=rows[i],W=svg.clientWidth,H=svg.clientHeight;
      const color=i?"#b8dcff":"#ffc25e",hot=timed===(i===1);
      svg.parentNode.classList.toggle("leading",hot);
      gain.textContent="+"+v.ft+" ft";
      value.textContent=timed?Number(v.distance.toFixed(2))+" NM":v.seconds+" seconds";
      if(!W||!H)return;
      svg.replaceChildren();svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
      const span=Math.min(W*.24,94),base=H-12,margin=span*.55;
      const x=d=>14+(W-margin-14)*d*.75, y=a=>base-(base-23)*a/700;
      const line=(d,c,w=1,dash="")=>s("path",{d,stroke:c,"stroke-width":w,"stroke-dasharray":dash,fill:"none"},svg);
      for(let z=0;z<800;z+=100)line(`M14 ${y(z)}H${W-8}`,"#37536d85",.7);
      for(let n=0;n<6;n++)line(`M${x(.25*n)} 8V${base}`,"#37536d85",.7);
      line(`M8 ${base}H${W-8}`,"#64778f");
      const xx=x(v.distance),yy=y(v.ft);
      if(!timed)line(`M${xx},6V${base}`,"#c8d9ea",1.25,"3 4");
      line(`M14 ${yy}H${xx}`,color,1,"3 5");
      line(`M14 ${base}L${xx} ${yy}`,color,hot?2:1.5);
      s("image",{href:aircraft,x:-span/2,y:-span/6,width:span,height:span/3,
        transform:`translate(${xx} ${yy}) rotate(${i?-7:-10}) scale(-1 1)`},svg);
      s("circle",{cx:14,cy:base,r:3,fill:color},svg);
    });
    const diff=Math.abs(rows[0].ft-rows[1].ft);
    result.textContent=timed ? `VY gains ${diff} ft more in one minute` : `VX gains ${diff} ft more in 1 NM`;
    why.textContent=timed ? "Look at the horizontal distance. The best-rate climb gets higher in the same time but needs more room to do it." :
      "At the dashed line, the steeper path is higher. It took longer to get there. Compare both paths after one minute.";
  }
  const observer=new ResizeObserver(draw);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  draw();
  return F;
}
