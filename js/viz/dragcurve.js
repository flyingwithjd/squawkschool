// A single polar and reference speed for the drag illustration and the
// neighboring power experiment. Idealized airplane, no POH limits implied.
import { h,s } from "../core/util.js?v=026efb1c50";
import { frame,slider,chips } from "./base.js?v=026efb1c50";
import { path,box,group,many,line,dot,poly,label,ink,dim,gold,blue,green,bg,muted,fine } from "./plot.js?v=026efb1c50";
import { curveAt } from "./powercurve.js?v=026efb1c50";

const ref=100, lo=55, hi=145;
export function contributions(kt){
  const v=kt/ref, {drag,power}=curveAt(v);
  return {induced:.5/v**2, parasite:.5*v**2, total:drag, power};
}
const series=[["induced","Induced",blue],["parasite","Parasite",green],["total","Total",gold]];
function chart(w,height,v,selected){
  const left=38, right=w-18, base=height-31, top=74, narrow=w<360;
  const x=k=>left+(k-lo)/(hi-lo)*(right-left), y=d=>base-(base-top)*d/2;
  const values=contributions(v);
  // All three bars use the graph's 0–2 scale. The last bar stacks the
  // other two so a student can see what makes the total curve turn up.
  const gap=narrow?16:22, size=(w-16-gap*2)/3, unit=(size-16)/2;
  const exact=Math.round(values.induced*100)+Math.round(values.parasite*100)===Math.round(values.total*100);
  const header=series.map(([key,title,color],i)=>{
    const p=8+i*(size+gap), start=p+8, split=start+unit*values.induced;
    return box(p,7,size,53,key===selected?color+"13":bg,key===selected?color+"aa":fine,6)+
      label(p+size/2,23,title,color,"middle",narrow?12:13)+
      label(p+size/2,42,values[key].toFixed(2)+"×",ink,"middle",15)+
      line(start,52,start+unit*2,52,fine,4)+
      (i<2?line(start,52,start+unit*values[key],52,color,4):
        line(start,52,split,52,blue,4)+line(split,52,start+unit*values.total,52,green,4))+
      (i?label(p-gap/2,39,i===1?"+":exact?"=":"≈",dim,"middle",16):"");
  }).join("");
  const axes=many(5,i=>line(left,y(i/2),right,y(i/2),i===2?muted:fine,1,i===2?"4 4":"")+
      label(left-6,y(i/2)+4,(i/2).toFixed(1),dim,"end",11))+
    many(9,i=>{const k=60+10*i;
      return line(x(k),top,x(k),base,fine,.85)+(i%2?"":label(x(k),base+18,k+(i===8?" kt":""),k===ref?gold:dim,"middle",11));})+
    line(left,base,right,base,muted)+line(left,top,left,base,muted)+
    line(x(ref),top,x(ref),base,gold+"aa",1,"3 5")+
    line(x(v),top,x(v),base,ink,1.4)+group(path("M-4 -4H4L0 1Z",ink,1,ink),x(v),top);
  const trace=([key,,color])=>path(poly(Array.from({length:hi-lo+1},(_,i)=>[x(i+lo),y(contributions(i+lo)[key])])),key===selected?color:color+"b8",key===selected?3:1.7);
  const ordered=series.slice().sort(([a],[b])=>Number(a===selected)-Number(b===selected));
  return header+axes+ordered.map(trace).join("")+
    ordered.map(([k,,color])=>dot(x(v),y(values[k]),k===selected?5:3.7,color,bg,1.65)).join("")+
    (v===100?dot(x(v),y(.5),2,selected==="induced"?green:blue):"");
}
export function mount(host,{initial}={}){
  const F=frame(host,{cls:"principle drag-cost capin",heading:true,corners:{tl:"Drag vs airspeed",tr:"PHAK 5, 11"}});
  const svg=s("svg",{class:"full",role:"img"},F.stage);
  const title=h("b"), detail=h("p");
  F.explainEl.replaceChildren(h("div",{"aria-live":"polite","aria-atomic":"true"},title,detail),
    h("p",{class:"assumptions"},"Each value is a multiple of minimum total drag. This example holds weight, air density and configuration fixed in steady level flight. The curve leaves out the stall limit."));
  F.explainEl.style.display="";
  let selected=series.some(([key])=>key===initial?.curve)?initial.curve:"total";
  const speed=slider(F.ctrl,{label:"Airspeed",min:lo,max:hi,value:initial?.speed??ref,fmt:v=>v+" kt",oninput:render});
  chips(F.ctrl,series.map(([key,title])=>[key,title]),selected,v=>{selected=v;render();},{label:"Highlight curve"});
  function render(){
    const w=F.stage.clientWidth, height=F.stage.clientHeight, v=speed.value;
    if(!w||!height)return;
    const {total,induced,parasite}=contributions(v);
    svg.setAttribute("viewBox",`0 0 ${w} ${height}`);
    svg.innerHTML=chart(w,height,v,selected);
    svg.setAttribute("aria-label",`${v} knots. Induced ${induced.toFixed(2)}, parasite ${parasite.toFixed(2)}, total ${total.toFixed(2)} times minimum total drag.`);
    speed.input.setAttribute("aria-valuetext",v+" knots");
    const percent=Math.round(100*induced/total);
    title.textContent=selected==="induced"?`Induced drag accounts for ${percent}%`:
      selected==="parasite"?`Parasite drag accounts for ${100-percent}%`:
      v===ref?"Least drag at 100 kt":v<ref?"Induced drag dominates":"Parasite drag dominates";
    detail.textContent=selected==="induced"?"Move left. The wing still has to carry the same weight. More angle of attack at low speed drives up the drag that comes with making lift.":
      selected==="parasite"?"Compare 60 and 120 kt. Doubling the speed through the same air quadruples the parasite drag. Watch the green curve bend upward.":
      v===ref?"Each contribution is half the total here. Move either way and the sum rises, even though one part falls.":
      v<76?"As you slow here, induced drag increases so rapidly that holding altitude takes more power. Compare this speed on the power chart.":
      v<ref?"Slowing toward 76 kt costs more thrust, yet requires less power. Multiply the drag by the speed to see why.":
      "As speed increases, the cost of pushing the airframe through the air rises faster than the drag from producing lift falls.";
  }
  const ro=new ResizeObserver(render);ro.observe(F.stage);F.on(()=>ro.disconnect());
  render();
  return F;
}
