// AIM 4-5-1, 4-5-2, 4-5-7. The plot represents the contribution
// of one source at one ground site, before fusion or track coasting.
import { frame,chips } from "./base.js?v=9607af86fd";
import { s } from "../core/util.js?v=9607af86fd";
import { label,group,path,line,dot,many,grid,arrow,box,dim,blue,gold,ink,green,red } from "./plot.js?v=9607af86fd";
import { metal,steel,edge,shadow,aircraft,halo } from "./drafting.js?v=9607af86fd";

const source={
  echo:["Primary radar","Pulse","Echo","Range & bearing","The antenna points toward the echo. A longer wait for the reflection means a greater slant range. The echo alone doesn’t report a code or altitude."],
  mode:["Beacon radar","Question","Reply","4621  ·  3,500 ft","The transponder replies to interrogations. Mode A supplies the assigned code and Mode C supplies pressure altitude. The controller can match the target to the flight."],
  ads:["ADS-B Out","","Broadcast","Position & ID","The aircraft broadcasts its own position and identity periodically. It needs no question from the ground. A suitable receiver in another aircraft could also hear it."],
};
const dish=group(
  path("M-13 35L-7 4H6L13 35Z",steel,1.3,"#122439")+
  path("M-12 34L9 21 -8 12H9L-10 21 12 34M-11 21H10M-16 34H16",steel,1.1)+
  path("M-6 6Q-18 0 -21 -11L17 5Q6 11 -6 6Z",metal,1.4,"#314866")+
  path("M-18 -10L5 -15L15 4",steel)+dot(5,-15,2.3,gold),39,118);
const aerial=group(path("M-5 33L0 4L5 33M0 5V-12M-10 34H10",metal,2)+dot(0,-12,3,blue)+
  many(2,i=>path(`M${-7-i*5} ${-18-i*3}q-5 ${6+i*3} 0 ${12+i*6} m${14+i*10} ${-12-i*6}q5 ${6+i*3} 0 ${12+i*6}`,blue,1.2)),39,118);
function hills(block){
  const h=block?39:123;
  return path("M0 136L48 145L79 129L131 137L230 119L291 104L329 117L360 115V157H0Z","#305474",1,"#16283c")+
    path(`M62 155L110 ${h+33}L134 ${h+28} 157 ${h+2} 166 ${h} 182 ${h+19} 189 ${h+18} 250 154Z`,steel,1.1,"#2a4259")+
    path(`M62 155L110 ${h+33} 134 ${h+28} 157 ${h+2} 166 ${h} 138 ${h+55} 164 145 193 ${h+30} 242 154Z`,"none",0,"#172e43")+
    path("M0 152L59 151L118 139L140 146L170 144L191 138L202 144L238 148L275 129L317 133L360 128V159H0Z",edge,1,"#10202e");
}
function scope(ok){
  return dot(52,205,38,"#072027","#31625e",1)+
    many(2,i=>dot(52,205,11+13*i,"none","#25504e"))+
    many(12,i=>group(line(0,-37,0,-33,"#54938c"),52,205,30*i))+
    path("M19 205H85M52 172V238","#25504e",1)+
    path("M52 205L59 169Q77 172 84 188Z","none",0,"#4fd8c52b")+line(52,205,84,188,"#5f9983")+
    (ok?halo(71,192,18,green)+box(68,189,6,6,green):"");
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"capin principle surveillance",heading:true,corners:{tl:"One ground site",tr:"AIM 4-5"}});
  const svg=s("svg",{class:"full",viewBox:"0 0 360 254",role:"img"},F.stage);
  const draft=opts.draft?.state||{};
  const system=chips(F.ctrl,[["echo","Primary"],["mode","Beacon"],["ads","ADS-B"]],draft.source||"echo",draw,{label:"Ground receiver"});
  const terrain=chips(F.ctrl,[["low","Open path"],["peak","High ridge"]],draft.terrain||"low",draw,{label:"Terrain between aircraft and receiver"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const key=system.value,open=terrain.value==="low",ads=key==="ads";
    const [title,outgoing,incoming,value,cue]=source[key];
    const loss=ads?"The broadcast still leaves the airplane. This receiver lies in the radio shadow.":"The ridge intercepts the outgoing pulse. "+(key==="echo"?"A reflection from the terrain can still return.":"The airplane never receives this site’s interrogation.");
    const tag=open?value:"No aircraft signal";
    svg.innerHTML=grid(0,0,360,156,14,6)+
      label(13,22,title,ink,"start",15)+
      (!ads?(open?arrow(52,98,248,44,gold,2.3):line(52,98,143,73,gold,2.3))+group(label(0,-8,outgoing,gold,"middle",14),open?142:92,open?73:87,-15):"")+
      (open||ads?(open?arrow(251,57,51,113,blue,2.3):line(251,57,194,73,blue,2.3))+
        (open?group(label(0,18,incoming,blue,"middle",14),152,85,-15):label(272,91,incoming,blue,"middle",14)):"")+
      hills(!open)+(ads?aerial:dish)+
      aircraft(294,48,94,0,false)+
      (!open?halo(ads?195:135,ads?73:75,20,red)+label(162,121,"Blocked",red,"middle",14):"")+
      box(0,157,360,97,shadow,"none",0)+line(0,157,360,157,edge)+scope(open)+
      label(107,192,open?(key==="mode"?"Code & pressure alt.":"From this source"):"At this site",dim,"start",14)+
      label(107,218,tag,open?green:red,"start",18);
    svg.setAttribute("aria-label",`${title}. ${open?"Clear path":"Ridge blocks line of sight"}. ${tag}.`);
    F.explain(`<b>${open?incoming+" received":"Lost at this site"}</b><p>${open?cue:loss+" A different site or sensor may still pick up the aircraft."}</p><p class="assumptions">Simplified view of one signal path. ATC can combine several sources. Keep looking for traffic.</p>`);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={source:system.value,terrain:terrain.value};F.destroy();}};
}
