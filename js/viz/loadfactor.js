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
// Compare both CG limits in the one flap row where the handbook values
// differ. Between printed banks, only estimate calibrated speed.
function stallPanel(bank,flaps,hold,aft) {
  if (hold && bank>60) return {
    art:label(341,111,"Table ends",dim,"end",14)+label(341,145,"at 60°",aft.over?red:ink,"end",16),
    heading:aft.over?"Above the load limit":"Beyond the stall table",
    description:aft.over?"Above the load limit.":"No handbook stall speed above 60° of bank.",
    note:"The handbook table ends at 60°. Reduce bank to compare flap settings. Check maneuver and load limits in the airplane’s handbook."
  };
  const forward=flaps==="10"?turnLoad(bank,flaps,hold,"forward"):null;
  const printed=aft.kias!=null;
  const speed=row=>row.kias??Math.round(row.kcas);
  const units=printed?"KIAS":"KCAS";
  const title=label(341,111,printed?"Stall · KIAS":"Est. KCAS",dim,"end",14);
  const art=forward?
    label(245,132,"Aft CG",dim,"start",14)+label(341,132,speed(aft),ink,"end",17)+
    label(245,154,"Fwd CG",dim,"start",14)+label(341,154,speed(forward),ink,"end",17):
    label(341,145,speed(aft),ink,"end",21);
  const unitsSpoken=printed?"knots indicated":"knots calibrated";
  const source=printed?(hold?"POH at "+bank+"°":"POH at 1 G"):"Estimated stall speed";
  const contrast=forward?
    "At 10° flaps, the forward CG limit gives a higher stall speed at the same load.":
    "The rounded values match at both CG limits. Select 10° flaps to compare them.";
  const calibration=forward?
    Math.round(aft.kcas)+" KCAS aft and "+Math.round(forward.kcas)+" KCAS forward.":
    Math.round(aft.kcas)+" KCAS.";
  return {
    art:title+art,
    heading:forward?
      `${printed?"":"Estimated · "}Aft CG ${speed(aft)} ${units} · Forward CG ${speed(forward)} ${units}`:
      `${source} · ${speed(aft)} ${units}`,
    description:(printed?"Handbook stall speed ":"Estimated stall speed ")+speed(aft)+" "+unitsSpoken+
      (forward?" at the aft CG limit and "+speed(forward)+" "+unitsSpoken+" at the forward CG limit.":" at both CG limits."),
    note:contrast+" "+(printed?"Figure 5-3 gives "+calibration:"Choose a preset bank for the handbook’s indicated speed.")
  };
}
function forces(bank,{n,vertical,over},panel) {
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
    label(341,24,"Load factor",dim,"end",14)+
    label(341,46,n.toFixed(2)+" G",lift,"end",18)+
    label(341,66,"Lift up",dim,"end",14)+
    label(341,88,Math.round(vertical*100)+"% of W",blue,"end",18)+
    line(246,95,340,95,fine)+
    panel.art;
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
  let bank=initial?.bank??45, flaps="up", hold=true;
  const angle=slider(F.ctrl,{label:"Bank angle",min:0,max:80,step:1,value:bank,fmt:v=>v+"°",
    oninput:v=>{bank=v;presets.set(String(v));draw();}});
  const presets=chips(F.ctrl,[["0","0°"],["30","30°"],["45","45°"],["60","60°"]],String(bank),
    v=>angle.set(+v),{label:"Tabulated banks"});
  chips(F.ctrl,[["level","Hold altitude"],["unload","Ease to 1 G"]],"level",
    v=>{hold=v==="level";draw();},{label:"Pilot response"});
  const flapSetting=chips(F.ctrl,[["up","Flaps up"],["10","10°"],["full","30°"]],flaps,v=>{flaps=v==="full"?"30":v;draw();},{label:"Flaps"});
  const headline=h("h3"), reason=h("p"), note=h("p",{class:"assumptions"});
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},headline,reason),note);
  function draw() {
    const data=turnLoad(bank,flaps,hold);
    const {n,vertical,over,limit}=data, up=Math.round(vertical*100);
    const panel=stallPanel(bank,flaps,hold,data);
    const gain=100*(Math.sqrt(n)-1);
    flapSetting.enable(hold&&bank>60?[]:["up","10","full"]);
    svg.innerHTML=forces(bank,data,panel)+graph(bank,data,hold);
    headline.textContent=panel.heading;
    reason.textContent=over?
      `At ${bank}°, holding altitude takes ${n.toFixed(2)} G. That exceeds the +${limit.toFixed(1)} G limit here. The upper curve shows the demand, even when the airplane cannot safely meet it.`:
      bank===0?(hold?
        "With wings level, holding altitude takes 1 G. Set 60° and watch how much lift it takes to stay level.":
        "Already at 1 G. With wings level, the two choices give the same result. Set 60° to see how much lift still points up."):
      hold&&bank>60?`Holding altitude at ${bank}° would take ${n.toFixed(2)} G. The graph shows how quickly the demand rises as the lift tilts toward the horizon.`:
      hold?`${Math.round(100/n)}% of lift points up. Holding altitude takes ${n.toFixed(2)} G. Calibrated stall speed rises with the square root of that load factor, ${gain<1?"less than 1":"about "+Math.round(gain)}% above wings level.`:
      `At 1 G, the upward part of lift supports ${up}% of the weight. The airplane starts accelerating downward. The curved line shows the load it would take to stay level.`;
    note.textContent="Power off · 2,550 lb · W = weight. "+panel.note;
    svg.setAttribute("aria-label",`${bank}° bank. Flaps ${flaps==="up"?"up":flaps+"°"}. ${n.toFixed(2)} G. Vertical lift ${up}% of weight. ${panel.description}`);
  }
  draw();
  return F;
}
