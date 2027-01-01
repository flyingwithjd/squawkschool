// Two climbs, same scales, no wind. Horizontal speeds and rates are
// invented for arithmetic. The surrounding lesson has the 172S data.
import { h,s } from "../core/util.js?v=026efb1c50";
import { frame, chips } from "./base.js?v=026efb1c50";
import { gold,dim,ink,blue,bg,line,box,path,dot,label,many } from "./plot.js?v=026efb1c50";
import { aircraft,ridges,hangar,pine } from "./drafting.js?v=026efb1c50";
export function climbs(sameTime){
  return [[60,600],[80,700]].map(([kt,rate])=>{
    const min=sameTime ? 1 : 60/kt;
    return {ft:rate*min, distance:kt*min/60, seconds:min*60,kt,rate};
  });
}
function field(W,base,fence){
  // A single physical reference in both profiles, even when the airplane
  // continues past it. The scenery and scale never follow the airplane.
  const terrain=`<g transform="scale(${W/360} 1)" opacity=".76">${ridges(base,24)}</g>`;
  return terrain+hangar(W*.28,base,.55)+hangar(W*.28+18,base,.46)+
    many(6,i=>pine(W*(.47+i*.026),base,.25+i%3*.12))+
    many(4,i=>pine(W-8-i*7,base,.35+i%3*.17))+
    box(0,base,W,7,"#20394a","none",0)+line(0,base,W,base,"#60819d")+
    line(0,base+3,W*.31,base+3,"#9cb2c4",1.4,"7 4")+
    many(5,i=>line(fence-16+i*8,base+4,fence-16+i*8,base-6,dim,1.6))+
    path(`M${fence-19} ${base-4}h38m-38 4h38`,dim,1)+
    label(fence,base+21,"1 NM",ink,"middle",13);
}

function profile(W,H,v,i,hot){
  const color=i?blue:gold,span=Math.min(W*.30,103);
  const base=H-26;
  const x=d=>12+(W-span*.54-12)*d*.75, y=ft=>base-(base-22)*ft/700;
  const xx=x(v.distance),yy=y(v.ft),fence=x(1),crossFt=v.rate*60/v.kt,cross=y(crossFt);
  // Keep the original crossing visible when the faster airplane continues.
  const beyond=v.distance>1 ? box(fence,8,xx-fence,base-8,color+"13","none",0)+
    label(37.5,cross+5,`+${crossFt} ft`,dim,"middle",13)+
    line(72,cross,fence,cross,color+"a0",1.2,"3 5")+
    line(fence,cross,xx,yy,color+"40",9) : "";
  return many(7,n=>line(4,y(100*(n+1)),W-4,y(100*(n+1)),"#2b4157",.72))+
    many(6,n=>line(x(.25*n),8,x(.25*n),base,"#2b4157",.72))+
    field(W,base,fence)+
    line(fence,8,fence,base-5,dim,1.3,"3 4")+
    beyond+
    box(3,yy-11,69,22,bg,hot?color:"#465971",4)+
    label(37.5,yy+5,"+"+v.ft+" ft",color,"middle",14)+
    line(72,yy,xx,yy,color,1.1,"3 5")+
    line(12,base,xx,yy,bg,4.6)+line(12,base,xx,yy,color,hot?2.4:1.7)+
    dot(12,base,3,color)+dot(fence,cross,v.distance>1?4:3,bg,color,1.7)+
    aircraft(xx,yy,span,i?7:10).repeat(2);
}

export function mount(host){
  const F=frame(host,{cls:"climb-compare",heading:true,corners:{tl:"Two climbs",tr:"Example · calm air"}});
  const root=h("div",{class:"climb-pair"});
  F.stage.append(root);
  const scenarios=["Best angle","Best rate"].map((name,i)=>{
    const dial=h("div",{class:"climb-row"},h("strong",{},i?"VY":"VX"),name,h("span",{},climbs(false)[i].kt+" kt"));
    const distance=h("span"), seconds=h("span");
    const box=h("div",{class:"profile"},dial,h("div",{class:"climb-metric"},distance,seconds));
    const svg=s("svg",{role:"img"},box);
    dial.after(svg);root.append(box);
    return {svg,distance,seconds};
  });
  const choose=chips(F.ctrl,[["distance","After 1 NM"],["time","After 1 minute"]],"distance",draw,{label:"Compare both climbs"});
  const result=h("h3"),why=h("p");
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},result,why),
    h("p",{class:"assumptions"},"Example only. At these groundspeeds, VX climbs at 600 ft/min and VY at 700 ft/min. Height is exaggerated. Use the aircraft handbook for takeoff performance."));
  F.explainEl.style.display="block";
  function draw(){
    const timed=choose.value==="time",rows=climbs(timed);
    scenarios.forEach(({svg,distance,seconds},i)=>{
      const v=rows[i],W=svg.clientWidth,H=svg.clientHeight;
      const hot=timed===(i===1);
      svg.parentNode.classList.toggle("leading",hot);
      distance.textContent=Number(v.distance.toFixed(2))+" NM";
      seconds.textContent=v.seconds+" seconds";
      svg.setAttribute("aria-label",`Gain of ${v.ft} ft. ${v.distance>1?"Past the fence.":"Over the fence."}`);
      distance.classList.toggle("fixed",!timed);
      seconds.classList.toggle("fixed",timed);
      if(!W||!H)return;
      svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
      svg.innerHTML=profile(W,H,v,i,hot);
    });
    const diff=Math.abs(rows[0].ft-rows[1].ft);
    result.textContent=timed ? `VY gains ${diff} ft more in one minute` : `VX gains ${diff} ft more in 1 NM`;
    why.textContent=timed ? "At VY you cross the fence at 525 ft in 45 seconds. In the last 15 seconds you climb another 175 ft. Follow the blue line past the dot." :
      "VY reaches the fence first. VX takes 15 seconds longer to get there and crosses higher. Now give both a full minute.";
  }
  const observer=new ResizeObserver(draw);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  draw();
  return F;
}
