// PHAK 5. A level turn requires n cos(bank) = 1. A different load at
// that bank changes the vertical acceleration before it changes the path.
// 172SPHAUS-04 Fig 5-3 and section 2. Keep indicated values tied to
// the table. Use calibrated speed for speed-squared calculations.
// 172SPHAUS-05 and 172SPHBUS print the same KCAS but higher KIAS at 45° and 60°.
import { frame, slider, chips } from "./base.js?v=c2f8d58401";
import { h, s } from "../core/util.js?v=c2f8d58401";
import { gold, ink, dim, blue, red, fine, muted, rad, box, tick, path, label, line, arrow, poly, many } from "./plot.js?v=c2f8d58401";
import { tailView, ridges, shadow, edge } from "./drafting.js?v=c2f8d58401";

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
// Calibrated speed follows the load at every bank. Indicated speed has its
// own fixed row and appears only where the handbook prints a value.
// Compare both CG limits in the one flap row where the values differ.
function stallPanel(bank,flaps,hold,aft) {
  const row=(y,unit,cells,color)=>label(232,y,unit,dim,"start",14)+
    label(343,y,cells.join("/"),color,"end",cells.length>1?16:18);
  if (hold && bank>60) return {
    art:row(122,"KCAS",["—"],dim)+row(150,"KIAS",["—"],dim),
    heading:aft.over?"Above the load limit":"Beyond the stall table",
    description:aft.over?"Above the load limit.":"No handbook stall speed above 60° of bank.",
    note:"The handbook table ends at 60°. Reduce bank to compare flap settings. Check maneuver and load limits in the airplane’s handbook."
  };
  const forward=flaps==="10"?turnLoad(bank,flaps,hold,"forward"):null;
  const printed=aft.kias!=null, rows=forward?[aft,forward]:[aft];
  const kcas=rows.map(r=>Math.round(r.kcas)), kias=rows.map(r=>printed?r.kias:"—");
  const art=row(122,"KCAS",kcas,gold)+row(150,"KIAS",forward&&!printed?["—"]:kias,printed?ink:dim);
  const source=printed?(hold?"POH at "+bank+"°":"POH at 1 G"):"Estimated";
  const contrast=forward?
    "Speeds read aft CG/forward CG. At 10° flaps, the forward limit gives a higher stall speed at the same load.":
    "The rounded calibrated values match at both CG limits. Select 10° flaps to compare them.";
  const charted=!printed?"The chart prints KIAS only at 0°, 30°, 45° and 60°.":
    hold&&bank>30?"KIAS is from one 172S chart. Newer charts list higher KIAS here with the same KCAS.":
    "KIAS is the approximate reading on the indicator.";
  return {
    art,
    heading:forward?`${source} · Aft CG ${kcas[0]} KCAS · Forward CG ${kcas[1]} KCAS`:`${source} · ${kcas[0]} KCAS`,
    description:(printed?"Handbook stall speed ":"Estimated stall speed ")+kcas[0]+" knots calibrated"+
      (forward?" at the aft CG limit and "+kcas[1]+" knots calibrated at the forward CG limit.":" at both CG limits.")+
      (printed?" Chart reading "+kias.join(" and ")+" knots indicated.":" No charted indicated speed at this bank."),
    note:contrast+" "+charted
  };
}
function forces(bank,{n,vertical,over},panel) {
  const x=102, y=87, scale=Math.min(56,111/n), top=y-scale*vertical, right=x+scale*n*Math.sin(rad(bank));
  const target=y-scale, missing=top-target, supported=Math.round(vertical*100);
  const lift=over?red:gold;
  // The same tick always represents the upward force required for level
  // flight. Unloading shortens the projection without changing bank.
  return terrain+
    (bank>2?path("M"+x+" "+y+"V"+top+"H"+right+"Z","none",0,blue+"14"):"")+
    path("M10 43H48L80 "+target+"H"+(x-10),blue,1.2)+
    tailView(x,y,bank,.35)+
    (missing>1?line(x,target,x,top,muted,1.4,"2 3"):"")+
    line(x-11,target,x+9,target,blue,1.6)+
    (bank>5?line(x,top,right,top,dim,1.3,"3 3")+arrow(x,y,x,top,blue,2.1,5):"")+
    arrow(x,y,x,y+scale,ink,2.6)+
    arrow(x,y,right,top,lift,3)+tick(x,y,3.3,ink)+
    label(Math.min(right,207),top-10,"Lift",lift,"middle",15)+
    label(12,158,"Weight",ink,"start",15)+
    path("M12 141H55L80 "+(y+scale)+"H"+(x-7),dim,1.2)+
    label(10,17,"To stay",blue,"start",14)+label(10,37,"level",blue,"start",14)+
    box(222,6,130,156,shadow,edge,7)+
    label(343,24,"Load factor",dim,"end",14)+
    label(343,46,n.toFixed(2)+" G",lift,"end",18)+
    label(343,65,"Upward lift",dim,"end",14)+
    label(343,83,supported+"% weight",blue,"end",14)+
    line(232,90,343,90,fine,3.5)+line(232,90,232+111*vertical,90,blue,3.5)+
    line(232,96,343,96,fine)+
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
    (!hold&&bank>=55?tick(X(bank),Y(level(bank)),3.4,dim):"")+
    tick(X(bank),Y(n),4.7,active);
}

// The performance lesson is about reading a column of Figure 5-3.
// Keep the four printed banks and show both units side by side. Only
// the 10° row differs between the two center-of-gravity limits.
function speedColumn(parent,onchange){
  const caption=h("caption"),table=h("table",{class:"stall-column"},caption,
    h("thead",{},h("tr",{},...["Flaps","CG","KCAS","KIAS"].map(t=>h("th",{scope:"col"},t)))));
  const selections=[];
  for(const [value,label] of [["up","Up"],["10","10°"],["30","30°"]]){
    const body=h("tbody"),split=value==="10";
    const button=h("button",{type:"button",class:"chip","data-v":value==="30"?"full":value,
      "aria-label":"Flaps "+label,onclick:()=>onchange(value)},label);
    const rows=[];
    for(const forward of split?[false,true]:[false]){
      const indicated=h("td"),calibrated=h("td");
      const tr=h("tr");
      if(!forward)tr.append(h("th",{scope:"rowgroup",rowspan:split?2:1},button));
      tr.append(h("th",{scope:"row"},split?(forward?"Fwd":"Aft"):"Both"),calibrated,indicated);
      body.append(tr);
      rows.push({indicated,calibrated,data:forward?POH.forward10:POH[value]});
    }
    selections.push({value,body,button,rows});
    table.append(body);
  }
  parent.append(table);
  return (bank,flaps,hold)=>{
    const column=hold?bank:0;
    caption.textContent=(hold?bank+"° bank":"1 G · 0° column")+" · 2,550 lb · Power off";
    for(const item of selections){
      const selected=item.value===flaps;
      item.body.classList.toggle("reading",selected);
      item.button.classList.toggle("on",selected);
      item.button.setAttribute("aria-pressed",String(selected));
      for(const {indicated,calibrated,data} of item.rows){
        indicated.textContent=data.indicated[column];
        calibrated.textContent=Math.round(data.kcas*Math.sqrt(level(column)));
      }
    }
  };
}

export function mount(host,{initial,chart=false}={}) {
  const F=frame(host,{heading:true,cls:"load-factors",corners:{tl:"Bank and lift",tr:"172SPHAUS-04"}});
  F.stage.style.aspectRatio="360 / 270";
  const svg=s("svg",{viewBox:"0 0 360 270",class:"full",role:"img"},F.stage);
  let bank=initial?.bank??45, flaps=initial?.flaps??"up", hold=initial?.hold??true;
  if(chart){
    F.root.classList.add("read-column");
    if(POH.up.indicated[bank]==null)bank=0;
  }
  const angle=!chart&&slider(F.ctrl,{label:"Bank angle",min:0,max:80,step:1,value:bank,fmt:v=>v+"°",
    oninput:v=>{bank=v;presets.set(String(v));draw();}});
  const presets=chips(F.ctrl,[["0","0°"],["30","30°"],["45","45°"],["60","60°"]],String(bank),
    v=>{if(angle)angle.set(+v);else{bank=+v;draw();}},{label:"Tabulated banks"});
  chips(F.ctrl,[["level","Hold altitude"],["unload","Ease to 1 G"]],hold?"level":"unload",
    v=>{hold=v==="level";draw();},{label:"Pilot response"});
  const column=chart&&speedColumn(F.ctrl,v=>{flaps=v;draw();});
  const flapSetting=!chart&&chips(F.ctrl,[["up","Flaps up"],["10","10°"],["full","30°"]],flaps==="30"?"full":flaps,v=>{flaps=v==="full"?"30":v;draw();},{label:"Flaps"});
  const headline=h("h3"), reason=h("p"), note=h("p",{class:"assumptions"});
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},headline,reason),note);
  function draw() {
    const data=turnLoad(bank,flaps,hold);
    const {n,vertical,over,limit}=data, up=Math.round(vertical*100);
    const panel=stallPanel(bank,flaps,hold,data);
    const gain=100*(Math.sqrt(n)-1);
    if(column)column(bank,flaps,hold);
    else flapSetting.enable(hold&&bank>60?[]:["up","10","full"]);
    svg.innerHTML=forces(bank,data,panel)+graph(bank,data,hold);
    headline.textContent=panel.heading;
    reason.textContent=over?
      `At ${bank}°, holding altitude takes ${n.toFixed(2)} G. That exceeds the +${limit.toFixed(1)} G limit here. The upper curve shows the demand, even when the airplane cannot safely meet it.`:
      bank===0?(hold?
        "With wings level, holding altitude takes 1 G. Set 60° and watch how much lift it takes to stay level.":
        "Already at 1 G. With wings level, the two choices give the same result. Set 60° to see how much lift still points up."):
      hold&&bank>60?`Holding altitude at ${bank}° would take ${n.toFixed(2)} G. The graph shows how quickly the demand rises as the lift tilts toward the horizon.`:
      hold?`At ${bank}° of bank, ${Math.round(100/n)}% of the lift acts upward. At ${n.toFixed(2)} G that upward part balances the airplane’s full weight. Calibrated stall speed rises ${gain<1?"less than 1":"about "+Math.round(gain)}% above wings level.`:
      `The bank is still ${bank}°. At 1 G, the upward part of lift supports ${up}% of the weight. The airplane starts accelerating downward. The curve shows how much load you’d need to hold altitude.`;
    note.textContent="Power off · 2,550 lb. "+panel.note;
    svg.setAttribute("aria-label",`${bank}° bank. Flaps ${flaps==="up"?"up":flaps+"°"}. ${n.toFixed(2)} G. Vertical lift ${up}% of weight. ${panel.description}`);
  }
  draw();
  return F;
}
