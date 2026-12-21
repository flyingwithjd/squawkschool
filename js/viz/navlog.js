// Plan the same fictional Riverton and Cedar Flat area the student just
// learned to read. One map unit is half a nautical mile (nav-map.js).
import {frame,chips,slider} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {land,AP,LAKE,hwyY,riverY,airport,strokeLabel,BLUE,MAG,obstruction,TALL,OBS} from "./nav-map.js?v=c7741bf882";
import {line,dot,path,group,label,box,arrow,ink,dim,blue,gold} from "./plot.js?v=c7741bf882";
import {edge,shadow,bracket,overhead,bearing as xy} from "./drafting.js?v=c7741bf882";
import {windTriangle,bearing,circle} from "./wind-math.js?v=c7741bf882";
const TAS=110,FLOW=8.5,VAR=6;
// Intersection of the highway and the winding river.
const bridge=(()=>{
  let lo=65,hi=80;
  for(let i=0;i<26;i++){
    const x=(lo+hi)/2;
    if(riverY(x)>hwyY(x))hi=x;else lo=x;
  }
  return [lo,hwyY(lo)];
})();
export const route=[AP.twr,LAKE,bridge,AP.cedar];
const names=["Riverton","Lake","Bridge","Cedar Flat"];
const at=([x,y])=>[x*3.888-16,y*3.888-32];
const offset=n=>n?(n>0?"+":"−")+Math.abs(n)+"°":"0°";
const card=h=>h<90?2:h<180?0:h<270?-2:1;

export function logEntries(from,kt){
  return route.slice(1).map(([x,y],i)=>{
    const dx=x-route[i][0],dy=y-route[i][1];
    const dist=Math.hypot(dx,dy)/2;
    const tc=circle(Math.round(Math.atan2(dx,-dy)*180/Math.PI));
    const {gs,heading}=windTriangle(tc,from,kt,TAS);
    const th=circle(Math.round(heading)),mh=circle(th-VAR),dev=card(mh);
    const mins=dist*60/gs;
    return {tc,dist,gs,mins,gal:mins*FLOW/60,th,wca:circle(th-tc+180)-180,mh,dev,ch:circle(mh+dev)};
  });
}
function landscape(){
  return group(land(),-16,-32,0,1.08)+
    group(airport("twr"),...at(AP.twr))+group(airport("cedar"),...at(AP.cedar))+
    group(obstruction(false),...at(OBS))+group(obstruction(true),...at(TALL))+
    group(path("M-8 -3H8M-8 3H8",ink,1.2),...at(bridge),-12)+
    route.slice(1,3).map(p=>dot(...at(p),3.5,shadow,ink,1.5)).join("")+
    strokeLabel(103,172,names[0],BLUE,14)+strokeLabel(286,18,names[1],ink,14)+
    strokeLabel(214,149,names[2],ink,14)+strokeLabel(240,219,names[3],MAG,14)+
    line(14,212,91.76,212,ink,1.6)+[14,52.88,91.76].map(x=>line(x,207,x,217,ink,1.5)).join("")+
    strokeLabel(101,217,"10 NM",ink,14,"start")+
    box(9,9,81,89,shadow,edge,8)+label(49,26,"N",dim,"middle",13)+dot(49,51,20,"none",edge)+
    line(46,31,52,31,ink,2);
}
function legView(rows,leg,from,speed){
  const [a,b]=route.slice(leg,leg+2).map(at);
  const [x,y]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const cur=rows[leg];
  const legs=route.slice(1).map((p,i)=>{
    const [u,v]=at(route[i]),[j,k]=at(p),c=i===leg?gold:ink;
    const end=xy(j,k,rows[i].tc+180,i===2?14:6);
    const start=xy(u,v,rows[i].tc,i===0?15:6);
    return line(...start,...end,shadow,4)+line(...start,...end,c,i===leg?2.3:1.7,i===leg?"":"5 3");
  }).join("");
  const map=legs+dot(x,y,17,shadow+"c8")+
    '<g style="filter:brightness(1.5)">'+overhead(x,y,58,cur.th)+'</g>'+bracket(b[0]-16,b[1]-16,32,32,5,gold)+
    (speed?group(arrow(0,-16,0,16,blue,2,6),49,51,from):dot(49,51,3,blue))+
    label(49,89,speed?"FROM "+bearing(from):"CALM",blue,"middle",13);
  const line1=label(15,254,names[leg]+" → "+names[leg+1],ink,"start",16)+
    label(345,254,cur.dist.toFixed(1)+" NM",dim,"end",16);
  const chain=[["TC",bearing(cur.tc)],["Wind",offset(cur.wca)],["TH",bearing(cur.th)],["Var","−6°"],["MH",bearing(cur.mh)],["Card",offset(cur.dev)],["CH",bearing(cur.ch)]];
  const strip=chain.map(([t,n],i)=>{
    const x=30+i*50;
    return (i?line(x-25,268,x-25,312,edge):"")+label(x,282,t,dim,"middle",13)+
      label(x,306,n,i===6?gold:i%2?blue:ink,"middle",15);
  }).join("");
  return map+line1+box(5,264,350,54,shadow,edge,6)+strip+
    label(15,341,Math.round(cur.gs)+" kt GS",blue,"start",15)+label(180,341,cur.mins.toFixed(1)+" min",ink)+
    label(345,341,cur.gal.toFixed(2)+" gal",ink,"end",15);
}
export function mount(host){
  const F=frame(host,{cls:"wx-view chart-log capin",heading:true,corners:{tl:"Fictional route",tr:"North up"}});
  F.stage.style.aspectRatio="360 / 355";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 355",role:"img"},F.stage);
  svg.innerHTML=`<svg width="360" height="231" overflow="hidden">${landscape()}</svg>`;
  const layer=s("g",{},svg);
  let leg=0;
  chips(F.ctrl,[["0","1 · Lake"],["1","2 · Bridge"],["2","3 · Airport"]],"0",v=>{leg=Number(v);draw();},{label:"Next checkpoint"});
  const from=slider(F.ctrl,{label:"Wind from",min:0,max:350,step:10,value:300,fmt:bearing,oninput:draw});
  const speed=slider(F.ctrl,{label:"Wind speed",min:0,max:40,step:5,value:20,fmt:v=>v+" kt",oninput:draw});
  function draw(){
    const rows=logEntries(from.value,speed.value),v=rows[leg];
    const sum=key=>rows.reduce((t,r)=>t+r[key],0);
    const goal=names[leg+1],time=v.mins.toFixed(1);
    const label="Steer "+bearing(v.ch)+" on the compass";
    const trip=sum("gal"),reserve=FLOW/2;
    const cue=["Look for the shape of the lake northeast of Riverton.","Confirm the highway crossing the river. A railway runs well to the west.","Cedar Flat is southeast of the bridge. Verify the field and runway orientation."][leg];
    layer.innerHTML=legView(rows,leg,from.value,speed.value);
    svg.setAttribute("aria-label","Leg "+(leg+1)+" from "+names[leg]+" to "+goal+". True course "+bearing(v.tc)+", true heading "+bearing(v.th)+", magnetic heading "+bearing(v.mh)+". "+label+". Allow "+time+" minutes.");
    F.caption("Leg "+(leg+1)+" · "+time+" min to "+goal,label);
    F.explain("<p>"+cue+" Wind gives a true heading of "+bearing(v.th)+". Subtract 6° east variation, then apply the sample compass card correction of "+offset(v.dev)+".</p>"+
      "<p><strong>All three legs</strong> · "+sum("dist").toFixed(1)+" NM · "+sum("mins").toFixed(1)+" min · "+trip.toFixed(2)+" gal. With "+reserve.toFixed(2)+" gal day reserve, allow "+(Math.ceil((trip+reserve)*10)/10).toFixed(1)+" gal before other needs.</p>"+
      "<p class='assumptions'>Cruise exercise at 110 kt TAS and 8.5 gal/h. Add start, taxi, climb and contingency fuel separately. This sketch omits airspace and terrain limits.</p>");
  }
  draw();
  return F;
}
