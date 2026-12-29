// U.S. civil time to UTC. Walk the offset on a 24-hour dial. Keep the
// reference day visible when the hand crosses midnight. PHAK 16, NIST.
import {frame,slider,chips} from "./base.js?v=826de2cfe4";
import {s} from "../core/util.js?v=826de2cfe4";
import {grid,line,dot,path,label,box,group,many,poly,ink,dim,gold,blue,digits} from "./plot.js?v=826de2cfe4";
import {shadow,steel,edge,metal,bearing} from "./drafting.js?v=826de2cfe4";
const zones=[["Eastern","E",5],["Central","C",6],["Mountain","M",7],["Pacific","P",8]];
const time=m=>digits(Math.floor(m/60)%24)+digits(m%60);
export function utcReading(zone,dst,local){
  const [name,key,diff]=zones[zone];
  const offset=diff-Number(dst),minute=local+60*offset;
  return {name,key:key+(dst?"DT":"ST"),offset,day:minute>=1440?"Saturday":"Friday",minute,utc:time(minute)+"Z"};
}
function face(){
  return grid(0,6,360,216,15,9)+dot(113,113,106,"#182638",edge,1.2)+dot(113,113,102,shadow,steel,.7)+
    group(
      many(96,i=>group(line(0,-98,0,i%4?-94:i%12?-89:-85,i%4?edge:i%12?steel:ink,i%4?1:2),0,0,i*3.75))+
      many(8,i=>{const [x,y]=bearing(0,0,i*45,74);return label(x,y+5,digits(3*i),i?metal:ink,"middle",15);})+
      dot(0,0,58,"#152336",edge)+dot(0,0,38,shadow,edge)+
      line(0,-58,0,-39,ink,1.2,"3 2"),113,113)+
    box(228,10,126,205,shadow,edge,8)+line(237,111,345,111,edge);
}
export function mount(host,{initial}={}){
  const F=frame(host,{cls:"wx-view zulu-dial capin",heading:true,corners:{tl:"Local to UTC",tr:"24-hour clock"}});
  F.stage.style.aspectRatio="360 / 227";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 227",role:"img"},F.stage);
  svg.innerHTML=face();
  const dyn=s("g",{},svg);
  let zone=initial?.zone??0,dst=initial?.dst??true;
  chips(F.ctrl,zones.map(([k],i)=>[String(i),k]),String(zone),v=>{zone=Number(v);draw();},{label:"U.S. time zone"});
  chips(F.ctrl,[["s","Standard"],["d","Daylight saving"]],dst?"d":"s",v=>{dst=v==="d";draw();},{label:"Local time in effect"});
  const clock=slider(F.ctrl,{label:"Friday local",min:0,max:1425,step:15,value:initial?.local??1290,fmt:time,oninput:draw});
  function draw(){
    const m=clock.value;
    const {name,key,offset,day,minute,utc}=utcReading(zone,dst,m);
    const pt=(a,r=48)=>bearing(0,0,a/4,r);
    const [x,y]=pt(m),[u,v]=pt(minute);
    const lane=Array.from({length:offset*12+1},(_,i)=>pt(m+5*i));
    dyn.innerHTML=group(
      path(poly(lane),gold+"5c",14)+path(poly(lane),gold,2)+
      line(x,y,...pt(m,60),blue,2)+dot(x,y,5,shadow,blue,2)+
      many(offset-1,i=>dot(...pt(m+(i+1)*60),2,gold))+
      line(u,v,...pt(minute,61),gold,2)+group(path("M-5 -6L6 0 -5 6Z",gold,1,gold),u,v,minute/4)+
      label(0,-2,"+"+offset,gold,"middle",22)+label(0,17,"hours",dim,"middle",13),113,113)+
      label(291,30,key,blue,"middle",15)+label(291,67,time(m),ink,"middle",26)+label(291,92,"Friday",dim)+
      label(291,132,"UTC",gold,"middle",15)+label(291,169,utc,ink,"middle",25)+label(291,192,day,day==="Saturday"?gold:dim);
    const title=time(m)+" "+key+" Friday = "+utc+" "+day;
    svg.setAttribute("aria-label",title+". Move clockwise "+offset+" hours.");
    clock.input.setAttribute("aria-valuetext",time(m)+" "+key+" Friday");
    F.caption(name+(dst?" daylight time":" standard time"),title);
    F.explain("<p>Start at the blue circle. Add "+offset+" hours clockwise to the gold arrow. "+
      (day==="Saturday"?"You reached 00, so use Saturday’s UTC date on the flight plan and weather products.":"Both times are still on Friday. Move the local time to "+time(1440-60*offset)+" to see the UTC date change.")+
      "</p><p class='assumptions'>Use the time in effect at the airport. Some places stay on standard time all year.</p>");
  }
  draw();
  return F;
}
