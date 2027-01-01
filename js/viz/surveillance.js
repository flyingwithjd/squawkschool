// AIM 4-5-1, 4-5-2, 4-5-7. FAA Introduction to TCAS II, Mode S surveillance. The plot represents the contribution
// of one source at one ground site, before fusion or track coasting.
import { frame,chips } from "./base.js?v=026efb1c50";
import { s } from "../core/util.js?v=026efb1c50";
import { label,group,path,line,dot,many,grid,arrow,box,dim,blue,gold,ink,green,red } from "./plot.js?v=026efb1c50";
import { metal,steel,edge,shadow,aircraft,halo } from "./drafting.js?v=026efb1c50";

const source={
  echo:["Primary radar","Pulse","Echo","Range & bearing","The antenna points toward the echo. A longer wait for the reflection means a greater slant range. The echo alone doesn’t report a code or altitude."],
  mode:["Beacon radar","Question","Reply","4621  ·  3,500 ft","The transponder replies to interrogations. Mode A supplies the assigned code and Mode C supplies pressure altitude. The controller can match the target to the flight."],
  selective:["Mode S · both on 1200","Request","Reply","",""],
  ads:["ADS-B Out","","Broadcast","Position & ID","The aircraft broadcasts its own position and identity periodically. It needs no question from the ground. A suitable receiver in another aircraft could also hear it."],
};
const dish=group(
  path("M-13 35L-7 4H6L13 35Z",steel,1.3,"#122439")+
  path("M-12 34L9 21 -8 12H9L-10 21 12 34M-11 21H10M-16 34H16",steel,1.1)+
  path("M-6 6Q-18 0 -21 -11L17 5Q6 11 -6 6Z",metal,1.4,"#314866")+
  path("M-18 -10L5 -15L15 4",steel)+dot(5,-15,2.3,gold),39,118);
const aerial=group(path("M-5 33L0 4L5 33M0 5V-12M-10 34H10",metal,2)+dot(0,-12,3,blue)+
  many(2,i=>path(`M${-7-i*5} ${-18-i*3}q-5 ${6+i*3} 0 ${12+i*6} m${14+i*10} ${-12-i*6}q5 ${6+i*3} 0 ${12+i*6}`,blue,1.2)),39,118);
const ridge=h=>[[62,155],[110,h+33],[134,h+28],[157,h+2],[166,h],[182,h+19],[189,h+18],[250,154]];
function hills(block){
  const h=block?39:123;
  return path("M0 136L48 145L79 129L131 137L230 119L291 104L329 117L360 115V157H0Z","#305474",1,"#16283c")+
    path("M"+ridge(h).join("L")+"Z",steel,1.1,"#2a4259")+
    path(`M62 155L110 ${h+33} 134 ${h+28} 157 ${h+2} 166 ${h} 138 ${h+55} 164 145 193 ${h+30} 242 154Z`,"none",0,"#172e43")+
    path("M0 152L59 151L118 139L140 146L170 144L191 138L202 144L238 148L275 129L317 133L360 128V159H0Z",edge,1,"#10202e");
}
// Intersect the path with the visible slope from the transmitting end.
function blockedAt([x,y,tx,ty]) {
  const slope=(ty-y)/(tx-x),terrain=ridge(39);
  if(tx<x)terrain.reverse();
  for(let i=1;i<terrain.length;i++){
    const [a,b]=terrain[i-1],[c,d]=terrain[i];
    const gap=b-(y+slope*(a-x)),delta=gap-(d-(y+slope*(c-x)));
    if(gap>=0&&gap<=delta){
      const f=gap/delta;
      return [a+f*(c-a),b+f*(d-b)];
    }
  }
  return [tx,ty];
}
// A and B are labels for this diagram. Neither the code nor a label is
// the 24-bit address transmitted in a selective interrogation.
function addressed(which,open,stop) {
  const isB=which==="B",y=isB?82:34;
  const angle=Math.atan2(y-102,170)*180/Math.PI;
  const x=open?136:90,cy=103+(x-52)*(y-102)/170;
  const aircraftTag=(name,h)=>{
    const selected=name===which;
    return aircraft(299,h,85,0,false)+
      dot(235,h,11,selected?"#403122":shadow,selected?gold:steel,1.5)+
      label(235,h+5,name,selected?gold:metal,"middle",15);
  };
  return (open?
      arrow(52,98,217,y-4,gold,2.3)+arrow(217,y+8,52,111,blue,2.3)+
      group(label(0,20,"Reply",blue,"middle",14),136,cy,angle):
      line(52,98,...stop,gold,2.3))+
    group(label(0,-13,"To "+which,gold,"middle",14),x,cy,angle)+
    hills(!open)+dish+aircraftTag("A",34)+aircraftTag("B",82);
}
function scope(ok,second){
  return dot(52,205,38,"#072027","#31625e",1)+
    many(2,i=>dot(52,205,11+13*i,"none","#25504e"))+
    many(12,i=>group(line(0,-37,0,-33,"#54938c"),52,205,30*i))+
    path("M19 205H85M52 172V238","#25504e",1)+
    path("M52 205L59 169Q77 172 84 188Z","none",0,"#4fd8c52b")+line(52,205,84,188,"#5f9983")+
    (ok?group(halo(71,192,18,green)+box(68,189,6,6,green),second?-8:0,second?5:0):"");
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"capin principle surveillance",heading:true,corners:{tl:"One ground site",tr:"AIM 4-5"}});
  const svg=s("svg",{class:"full",viewBox:"0 0 360 254",role:"img"},F.stage);
  const draft=opts.draft?.state??opts.initial??{};
  const system=chips(F.ctrl,[["echo","Primary"],["mode","Mode A/C"],["selective","Mode S"],["ads","ADS-B"]],draft.source||"echo",draw,{label:"Ground receiver"});
  const terrain=chips(F.ctrl,[["low","Open path"],["peak","High ridge"]],draft.terrain||"low",draw,{label:"Terrain between aircraft and receiver"});
  const request=chips(F.ctrl,[["A","Ask A"],["B","Ask B"]],draft.request==="B"?"B":"A",draw,{label:"Aircraft to address"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const key=system.value,open=terrain.value==="low",ads=key==="ads";
    const [title,outgoing,incoming,value,cue]=source[key],pair=key==="selective",which=request.value;
    request.el.hidden=!pair;
    const answer=pair?`Both airplanes are squawking 1200. The station uses ${which}’s 24-bit address, so only ${which} replies to this request.`:cue;
    const loss=ads?"The broadcast still leaves the airplane. This receiver lies in the radio shadow.":"The ridge intercepts the outgoing pulse. "+(key==="echo"?"A reflection from the terrain can still return.":"The airplane never receives this site’s interrogation.");
    const tag=!open?"No aircraft signal":pair?"Aircraft "+which+" replied":value;
    const stop=open?null:blockedAt(ads?[251,57,51,113]:pair?[52,98,217,which==="B"?78:30]:[52,98,248,44]);
    svg.innerHTML=grid(0,0,360,156,14,6)+
      label(13,22,title,ink,"start",15)+
      (pair?addressed(which,open,stop):(!ads?(open?arrow(52,98,248,44,gold,2.3):line(52,98,...stop,gold,2.3))+group(label(0,-8,outgoing,gold,"middle",14),open?142:92,open?73:87,-15):"")+
      (open||ads?(open?arrow(251,57,51,113,blue,2.3):line(251,57,...stop,blue,2.3))+
        (open?group(label(0,18,incoming,blue,"middle",14),152,85,-15):label(272,91,incoming,blue,"middle",14)):"")+
      hills(!open)+(ads?aerial:dish)+
      aircraft(294,48,94,0,false))+
      (!open?halo(...stop,20,red)+label(162,121,"Blocked",red,"middle",14):"")+
      box(0,157,360,97,shadow,"none",0)+line(0,157,360,157,edge)+scope(open,pair&&which==="B")+
      label(107,192,open?(pair?"Selective request to "+which:key==="mode"?"Code & pressure alt.":"From this source"):"At this site",dim,"start",14)+
      label(107,218,tag,open?green:red,"start",18);
    svg.setAttribute("aria-label",`${title}. ${pair?"Request to aircraft "+which+". ":""}${open?"Clear path":"Ridge blocks line of sight"}. ${tag}.`);
    F.explain(`<b>${open?incoming+" received":"Lost at this site"}</b><p>${open?answer:loss+" A different site or sensor may still pick up the aircraft."}</p><p class="assumptions">Simplified view of one signal path. ATC can combine several sources. Keep looking for traffic.</p>`);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={source:system.value,terrain:terrain.value,request:request.value};F.destroy();}};
}
