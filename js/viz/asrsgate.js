// A single route with separate questions about timing and conduct.
import {chips,slider} from "./base.js?v=ca0d48736e";
import {weatherWindow} from "./weather-window.js?v=ca0d48736e";
import {path,box,grid,label,line,many,dot,green,ink,gold,dim,blue,red} from "./plot.js?v=ca0d48736e";
import {overhead,edge,shadow,steel,halo} from "./drafting.js?v=ca0d48736e";

const events=[
  ["Mistake","You misheard ground and took the wrong turn.",""],
  ["Deliberate","You knew the clearance and took a shortcut.","A prompt report can’t make a deliberate violation inadvertent."],
  ["Prior finding","You misheard the turn. The FAA found a violation in an enforcement action two years ago.","That enforcement finding is within the prior five years. A previous ASRS filing alone wouldn’t disqualify you."],
  ["Accident","You took the wrong turn and hit a fence. A passenger fractured a wrist.","An accident is excluded. The operator must notify the NTSB immediately and file the accident report. NASA refers accident reports with identities intact."]
];

export function filing(index,day) {
  const [,story,reason]=events[index], timely=day<=10, eligible=timely&&!reason;
  return {
    timely, eligible,
    title:eligible?"A sanction waiver is possible":!timely?"Outside the waiver window":"Timely filing alone isn’t enough",
    detail:story+" "+[reason,!timely?"Filing on day "+day+" misses the 10-day window in this case.":"",eligible?
      "A violation finding can still stand on independent evidence. Keep the dated receipt to show you filed on time.":""].filter(Boolean).join(" ")
  };
}

function taxi(accident) {
  // Plan view looking north. The aircraft arrived from the south.
  return grid(0,0,360,140,12,5)+
    path("M35 43H360V81H219Q199 81 199 101V140H161V101Q161 81 141 81H35Z",edge,1.2,"#182e42")+
    path("M67 62H360M180 139V89Q180 62 207 62M180 89Q180 62 153 62",gold+"8a",1)+
    path("M180 133V93Q180 55 216 55H318",blue,2.4)+path("M313 50L322 55L313 60",blue,2.2)+
    path("M180 133V93Q180 69 150 69H"+(accident?56:96),gold,2.2)+
    box(21,5,118,25,shadow,edge,5)+box(221,5,118,25,shadow,edge,5)+
    label(80,22,"Turned left",gold,"middle",14.5)+label(280,22,"Cleared →",blue)+
    overhead(accident?55:97,62,65,-90)+
    box(222,92,30,27,shadow,gold,2)+label(237,111,"B",gold,"middle",18)+
    box(119,103,30,27,shadow,gold,2)+label(134,122,"A",gold,"middle",18)+
    line(32,39,32,88,accident?red:steel,2)+many(6,i=>line(28,39+i*10,36,39+i*10,accident?red:steel,1.5))+
    (accident?
      halo(34,62,17,red)+label(26,110,"Fence",red,"start",14):"");
}

export function mount(host,{draft={}}={}) {
  const {draw,F}=weatherWindow(host,"asrs-file","Taxi clearance",230,"ASRS");
  let incident=draft.incident??0, days=draft.days??8;
  chips(F.ctrl,events.map(([name],i)=>[i,name]),incident,v=>{incident=v;render();},{label:"What happened?"});
  slider(F.ctrl,{label:"Report sent",value:days,min:0,max:15,fmt:v=>v?"Day "+v:"Same day",oninput:v=>{days=v;render();}});
  function render(){
    Object.assign(draft,{incident,days});
    const {title,detail,timely}=filing(incident,days);
    const x=30+days*20,c=timely?green:red;
    const scale=box(30,158,200,17,"#163637","none",2)+box(230,158,100,17,"#3a2023","none",2)+
      many(16,i=>line(30+20*i,159,30+20*i,173,i===10?ink:steel))+
      path("M230 151V182",ink,1.7)+dot(x,166,7,shadow,c,2)+dot(x,166,3,c)+
      label(30,197,"0")+label(130,197,"5")+label(230,197,"10",ink)+label(330,197,"15")+
      label(30,219,"Violation",dim,"start",14)+label(230,219,"Last day",ink,"middle",14);
    draw(taxi(incident===3)+scale,
      "At Bravo, cleared right but turned left. "+events[incident][1]+" Report sent on day "+days+". Last day in this case is day 10.",
      title,detail,"Assume awareness the day it happened, proof of filing and no other exclusions. See AC 00-46F, paragraph 12.");
  }
  render();
  return F;
}
