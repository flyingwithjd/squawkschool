// PHAK 5. A level turn requires n cos(bank) = 1. A different load at
// that bank changes the vertical acceleration before it changes the path.
// 172S handbook, stall table and section 2. Keep indicated values tied to
// the table. Use calibrated speed for speed-squared calculations.
import { frame, slider, chips } from "./base.js?v=d1044e3f4b";
import { h, s } from "../core/util.js?v=d1044e3f4b";
import { gold, ink, dim, blue, red, fine, muted, rad, box, tick, path, label, line, arrow, poly, many } from "./plot.js?v=d1044e3f4b";
import { tailView, ridges, shadow, edge } from "./drafting.js?v=d1044e3f4b";

const POH = {
  up:{ kcas:53, indicated:{0:48,30:52,45:57,60:68} },
  10:{ kcas:50, indicated:{0:42,30:45,45:50,60:59} },
  // Figure 5-3 lists different rounded speeds at 10° flap only.
  forward10:{ kcas:51, indicated:{0:43,30:46,45:51,60:61} },
  30:{ kcas:48, indicated:{0:40,30:43,45:48,60:57} }
};
const level = bank=>1/Math.cos(rad(bank));
export function turnLoad(bank, flaps, hold, cg="aft") {
  const n=hold?level(bank):1;
  const vertical=n*Math.cos(rad(bank)), limit=flaps==="up"?3.8:3;
  const row=cg==="forward"&&flaps==="10"?POH.forward10:POH[flaps];
  const kcas=row.kcas*Math.sqrt(n);
  const kias=row.indicated[hold?bank:0];
  return {n,vertical,limit,kcas,kias,over:n>limit};
}

const X=b=>41+b*3.78, Y=n=>244-n*12;
const trace=poly(Array.from({length:81},(_,i)=>[X(i),Y(level(i))]));
const terrain=ridges(132,25)+line(0,109,360,109,muted,1,"5 4");
function forces(bank,{n,vertical,over,kias}) {
  const x=100, y=87, scale=Math.min(56,122/n), top=y-scale*vertical, right=x+scale*n*Math.sin(rad(bank));
  const lift=over?red:gold;
  return terrain+
    line(x-7,y-scale,x+7,y-scale,blue,1)+
    line(x,top,right,top,ink,1.15,"3 3")+
    (bank>2?line(x,y,x,top,blue,1.65,"3 3"):"")+
    tailView(x,y,bank,.48)+
    arrow(x,y,x,y+scale,blue,2.6)+
    arrow(x,y,right,top,lift,3)+tick(x,y,3.3,ink)+
    label(14,21,"Lift",lift,"start",15)+
    label(14,158,"Weight",blue,"start",15)+
    box(234,8,118,151,shadow,edge,7)+
    label(341,25,"Load factor",dim,"end",14)+
    label(341,48,n.toFixed(2)+" G",lift,"end",18)+
    label(341,70,"Lift up",dim,"end",14)+
    label(341,93,Math.round(vertical*100)+"% of W",blue,"end",18)+
    line(246,101,340,101,fine)+
    label(341,118,kias==null?"Stall speed":"Stall · KIAS",dim,"end",14)+
    label(341,145,over?"—":kias??("× "+Math.sqrt(n).toFixed(2)),over?red:ink,"end",18);
}
function graph(bank,{n,limit,over},hold) {
  const active=over?red:gold;
  return line(0,168,360,168,fine)+
    box(X(0),175,X(80)-X(0),Y(limit)-175,red+"0d","none",0)+
    line(X(0),Y(limit),X(80),Y(limit),red,1.15,"4 4")+
    label(44,Y(limit)-6,"Limit +"+limit.toFixed(1)+" G",red,"start",14)+
    label(30,Y(1)+5,"1 G",dim,"end",14)+
    many(5,i=>line(X(i*20),176,X(i*20),244,fine)+label(X(i*20),260,i*20+"°",dim,"middle",14))+
    line(X(0),Y(1),X(80),Y(1),hold?muted:gold,hold?1:2.4)+
    path(trace,hold?gold:dim,hold?2.2:1.5)+
    (!hold&&bank>16?line(X(bank),Y(n),X(bank),Y(level(bank)),dim,1.6,"2 3"):"")+
    tick(X(bank),Y(n),4.7,active);
}

export function mount(host,{initial}={}) {
  const F=frame(host,{heading:true,cls:"load-factors",corners:{tl:"Bank and lift",tr:"172S · POH 5"}});
  F.stage.style.aspectRatio="360 / 270";
  const svg=s("svg",{viewBox:"0 0 360 270",class:"full",role:"img"},F.stage);
  let bank=initial?.bank??45, flaps="up", hold=true, cg="aft";
  const angle=slider(F.ctrl,{label:"Bank angle",min:0,max:80,step:1,value:bank,fmt:v=>v+"°",
    oninput:v=>{bank=v;presets.set(String(v));draw();}});
  const presets=chips(F.ctrl,[["0","0°"],["30","30°"],["45","45°"],["60","60°"]],String(bank),
    v=>angle.set(+v),{label:"Tabulated banks"});
  chips(F.ctrl,[["level","Hold altitude"],["unload","Ease to 1 G"]],"level",
    v=>{hold=v==="level";draw();},{label:"Pilot response"});
  chips(F.ctrl,[["up","Flaps up"],["10","10°"],["full","30°"]],flaps,v=>{flaps=v==="full"?"30":v;draw();},{label:"Flaps"});
  chips(F.ctrl,[["aft","Aft CG"],["forward","Forward CG"]],cg,v=>{cg=v;draw();},{label:"Center of gravity limit"});
  const headline=h("h3"), reason=h("p"), note=h("p",{class:"assumptions"});
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},headline,reason),note);
  function draw() {
    const data=turnLoad(bank,flaps,hold,cg);
    const {n,vertical,kcas,kias,over,limit}=data, up=Math.round(vertical*100);
    svg.innerHTML=forces(bank,data)+graph(bank,data,hold);
    const table=kias!=null?(hold?"POH at "+bank+"°":"POH at 1 G")+" · "+kias+" KIAS":"Stall speed · × "+Math.sqrt(n).toFixed(2);
    headline.textContent=over?"Above the load limit":table;
    reason.textContent=over?
      `At ${bank}°, holding altitude takes ${n.toFixed(2)} G. That exceeds the +${limit.toFixed(1)} G limit here. The upper curve shows the demand, even when the airplane cannot safely meet it.`:
      bank===0?"With wings level, all the lift acts upward. Set 60° and compare the two ways of handling the same bank.":
      hold?`The upward component equals ${Math.round(100/n)}% of total lift. Holding altitude takes ${n.toFixed(2)} G, so stall speed rises by a factor of √${n.toFixed(2)}.`:
      `At 1 G, the upward part of lift supports ${up}% of the weight. The airplane starts accelerating downward. The curved line shows the load it would take to stay level.`;
    note.textContent=`Power off · 2,550 lb · ${cg} CG limit. W = weight. `+
      (over||bank>60?"The graph shows load demand only. Check maneuver and load limits in the airplane’s handbook.":
        `About ${Math.round(kcas)} knots calibrated at this load. ${kias==null?"Choose a preset bank for the handbook’s indicated speed.":flaps==="10"?"Compare the indicated speeds for the two CG limits at this flap setting.":"Figure 5-3 gives the same rounded speeds at both CG limits here. Try 10° flaps."}`);
    svg.setAttribute("aria-label",`${bank}° bank. ${cg} CG. ${n.toFixed(2)} G. Vertical lift ${up}% of weight. ${over?"Above the load limit.":kias!=null?"Handbook stall speed "+kias+" knots indicated.":"Stall speed times "+Math.sqrt(n).toFixed(2)+"."}`);
  }
  draw();
  return F;
}
