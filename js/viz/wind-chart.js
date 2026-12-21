// Build up the FAA Figure 36 construction before showing the projections.
import {frame,slider,svg,chips} from "./base.js?v=c7741bf882";
import {h,s} from "../core/util.js?v=c7741bf882";
import {blue,green,gold,muted,dim,bg,dot,tick,many,rad,label,line,path,group} from "./plot.js?v=c7741bf882";
import {windTriangle} from "./wind-math.js?v=c7741bf882";

const x=58,y=276,k=7.5;
const pt=(angle,r)=>[x+r*Math.sin(rad(angle)),y-r*Math.cos(rad(angle))];
const arc=(r,c,w)=>path(`M${x} ${y-r} A${r} ${r} 0 0 1 ${x+r} ${y}`,c,w);
const knots=n=>Math.round(n*10)/10+" kt";
function base(){
  return many(31,i=>{
    const r=i*k,major=i%5===0,far=Math.sqrt((30*k)**2-r*r),c=major?"#394d64":"#1a2a3e";
    return line(x+r,y,x+r,y-far,c)+line(x,y-r,x+far,y-r,c)+
      line(x+r,y,x+r,y+(major?6:3),dim)+line(x,y-r,x-(major?6:3),y-r,dim)+
      (major?label(x+r,y+21,i,green)+label(x-10,y-r+5,i,blue,"end"):"");
  })+
  many(6,i=>arc((i+1)*5*k,muted,1.25))+
  many(10,i=>line(x,y,...pt(i*10,235),i===0||i===9?dim:"#516984",1.1))+
  group(label(0,0,"HEADWIND · KT",blue),20,164,-90)+
  label(172,322,"CROSSWIND · KT",green)+label(344,22,"ANGLE",dim,"end",14);
}
export function mount(host,{draft={}}={}){
  const st=draft.windChart??={a:40,v:20,step:"arc"};
  const F=frame(host,{cls:"wind-chart",heading:true,corners:{tl:"Wind components",tr:"0–30 kt"}});
  const art=svg(F.stage,"0 0 356 333");
  F.stage.style.aspectRatio="356/333";
  art.setAttribute("role","img");
  s("g",{},art).innerHTML=base();
  const live=s("g",{},art);
  const reading=h("div",{class:"viz-key wc-read",role:"status"});
  F.stage.after(reading);
  chips(F.ctrl,[["angle","1 · Angle"],["arc","2 · Arc"],["read","3 · Read"]],st.step,v=>{st.step=v;draw();},{label:"Trace the wind"});
  slider(F.ctrl,{label:"Off nose",min:0,max:90,step:10,value:st.a,fmt:n=>n+"°",oninput:n=>{st.a=n;draw();}});
  slider(F.ctrl,{label:"Wind speed",min:5,max:30,step:1,value:st.v,fmt:n=>n+" kt",oninput:n=>{st.v=n;draw();}});
  function draw(){
    const {v,a,step}=st;
    const {cross,head}=windTriangle(0,a,v,100);
    const [u,b]=pt(a,v*k);
    const show=step==="read",wind=step!=="angle";
    live.innerHTML=(show?path(`M${x} ${y} V${b} H${u} V${y}Z`,"none",0,"#9cccf716"):"")+
      line(x,y,...pt(a,235),gold,2.5)+
      (wind?arc(v*k,"#efd39a",2.1):"")+
      many(10,i=>{
        const [l,t]=pt(i*10,254);
        return label(l,t+5,i*10+"°",i*10===a?gold:dim);
      })+
      (show?line(u,b,x,b,blue,2.7,"5 3")+line(u,b,u,y,green,2.7,"5 3")+
        dot(x,b,4.5,blue,bg)+dot(u,y,4.5,green,bg):"")+
      dot(x,y,3.8,gold,bg)+(wind?tick(u,b,6.5,gold):"");
    const caption=show?`${knots(head)} headwind and ${knots(cross)} crosswind`:
      wind?"Read left and down from the dot":"Start at zero in the lower left";
    reading.replaceChildren(...(show?[h("strong",{},knots(head)+" head"),h("strong",{},knots(cross)+" cross")]:[caption]));
    art.setAttribute("aria-label",`Wind ${v} kt, ${a}° off the nose. ${caption}.`);
    const words=show?(a===0?"The dot is on the headwind axis. All the wind is on the nose.":
      a===90?"The dot is on the crosswind axis. There is no headwind credit.":
      "Trace left for headwind, down for crosswind. Move the angle toward 90° and watch how the two readings trade places."):
      wind?`The curved line is ${v} kt. Where it crosses the ${a}° line, estimate both components to the nearest knot. Then choose <strong>Read</strong>.`:
      `Follow the gold ${a}° line from the origin. Zero is straight into the wind. At 90° it blows across the runway. Choose <strong>Arc</strong> to add the wind speed.`;
    F.explain(words+" <span class='src'>PHAK 11 · FAA Figure 36</span>");
  }
  draw();
  return F;
}
