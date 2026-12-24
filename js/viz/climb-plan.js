// C172S Nav III example, 172SPHAUS §5 Fig 5-7, 2,550 lb. Totals in
// minutes, US gallons and still-air NM FROM SEA LEVEL, 1,000 ft steps.
// Fuel is in tenths internally so row subtraction is exact.
import { h } from "../core/util.js?v=0307e35d86";
import { frame, chips, slider } from "./base.js?v=0307e35d86";
import { gold, dim, blue, line, path, dot, poly, group, grid, label, num } from "./plot.js?v=0307e35d86";
import { aircraft } from "./drafting.js?v=0307e35d86";

const rows=[
  [0,0,0], [1,4,2], [3,8,4], [4,12,6], [6,15,8], [8,19,10],
  [10,22,13], [12,26,16], [14,30,19], [17,34,22], [20,39,27],
  [24,44,32], [28,50,38]
];
export function plan(from,to,plus){
  if(!rows[from]||!rows[to]||to<=from||![0,10,20].includes(plus))throw RangeError("Select published rows and a warmer or standard day");
  const standard=rows[to].map((n,i)=>n-rows[from][i]);
  const values=a=>[a[0],a[1]/10,a[2]];
  const adjusted=standard.map((n,i)=>n*(100+plus)/(i===1?1000:100));
  return {from:values(rows[from]),to:values(rows[to]),standard:values(standard),adjusted,
    total:(standard[1]*(100+plus)+1400)/1000};
}

function profile(from,to,plus){
  // Draw the entire 0-12,000 ft profile on the same two scales each time.
  // The selected interval alone belongs in the climb estimate.
  const standard=rows.map((v,i)=>[42+v[2]*5.95,167-i*10.5]);
  const p=standard.map(([x,y])=>[x+(x-standard[from][0])*plus/100,y]);
  const [x,y]=p[from],[x2,y2]=p[to];
  return label(9,19,"Pressure altitude · ft",dim,"start",14)+label(349,19,"Distance · NM",dim,"end",14)+
    group(grid(42,41,297.5,126,10,6)+
    [0,4,8,12].map(n=>label(34,standard[n][1]+5,n?n+"k":"0",dim,"end",15)).join("")+
    [0,10,20,30,40,50].map(n=>label(42+n*5.95,188,n,dim)).join("")+
    line(42,41,42,167,dim)+line(42,167,340,167,dim)+
    path(poly(standard),"#557796",1.8)+
    path(poly(p.slice(from,to+1)),gold,3)+
    line(x,y,42,y,blue,1.4,"4 3")+line(x2,y2,42,y2,gold,1.4,"4 3")+
    line(x,y,x,167,blue,1.4,"4 3")+line(x2,y2,x2,167,gold,1.4,"4 3")+
    dot(x,y,4.5,blue,"#0b131f",1.5)+dot(x2,y2,4.5,gold,"#0b131f",1.5)+
    aircraft(x2+2,y2-15,72,6,true),0,16);
}
export function mount(host){
  const F=frame(host,{cls:"climb-plan",heading:true,corners:{tl:"Climb · 2,550 lb",tr:"172S · Fig 5-7"}});
  const pic=h("div",{class:"cp-profile"});
  const table=h("table",{"aria-label":"Time, fuel and distance from sea level, then the difference for this climb"},
    h("thead",{},h("tr",{},["From sea level","min","gal","NM"].map(t=>h("th",{scope:"col"},t)))));
  const body=h("tbody");
  table.append(body);
  F.stage.append(pic,table);
  const fmt=n=>num(n*1000)+" ft";
  const start=slider(F.ctrl,{label:"Start",min:0,max:5,value:2,fmt,oninput:draw});
  const finish=slider(F.ctrl,{label:"Climb to",min:6,max:12,value:6,fmt,oninput:draw});
  const temp=chips(F.ctrl,[["0","Standard"],["10","+10 °C"],["20","+20 °C"]],"0",draw,{label:"Temperature above standard throughout the climb"});
  const total=h("h3"),sum=h("p");
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},total,sum),
    h("p",{class:"assumptions"},"The faint curve shows standard conditions. Gold shows your climb from the blue dot. These estimates use rounded entries at 2,550 lb. Flaps up, full throttle, published speeds, zero wind. The figure assumes leaning for maximum RPM above 3,000 ft elevation. Check your airplane’s current handbook and allow a margin."));
  F.explainEl.style.display="block";
  function draw(){
    const a=start.value,b=finish.value, t=+temp.value;
    const v=plan(a,b,t);
    pic.innerHTML=`<svg role="img" viewBox="0 0 360 213" aria-label="The gold climb from ${fmt(a)} to ${fmt(b)} spans ${num(v.adjusted[2])} NM. The blue dot marks departure.">${profile(a,b,t)}</svg>`;
    const row=(name,list)=>h("tr",{},h("th",{scope:"row"},name),list.map((n,i)=>h("td",{},i===1&&Number.isInteger(n)?n.toFixed(1):num(n))));
    body.replaceChildren(row(fmt(b),v.to),row("− "+fmt(a),v.from),row("Climb",v.standard));
    if(t)body.append(row("Climb +"+t+"%",v.adjusted));
    else body.append(h("tr",{},h("td",{colspan:4,class:"cp-standard"},"No temperature correction")));
    total.textContent=`${num(v.total)} gal through top of climb`;
    sum.textContent=`${num(v.to[1])} − ${num(v.from[1])} = ${num(v.standard[1])} gal for the climb on a standard day. `+
      (t?`Increase climb time, fuel and distance by ${t}%. `:"")+
      `Add the start, taxi and takeoff allowance once. ${num(v.adjusted[1])} + 1.4 = ${num(v.total)} gal. This leaves cruise, descent and reserves to plan.`;
  }
  draw();
  return F;
}
