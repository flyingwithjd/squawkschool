// One airplane and one proposed personal flight. Only the passenger
// restriction changes. These certificates are alternatives, not ranks.
import {frame, chips} from "./base.js?v=9342e66129";
import {s,h} from "../core/util.js?v=9342e66129";
import {ink,blue,gold,green,red,bg,dim,fine,line,path,box,dot,label,group,many} from "./plot.js?v=9342e66129";
import {metal,steel,edge,ice,shadow,flip,yoke,bracket} from "./drafting.js?v=9342e66129";

const routes=[
  ["Student",0,"16","Solo signoff","A student flying solo must be the only person aboard. With an instructor giving dual instruction, the flight is no longer solo.","61.83, 61.87, 61.89"],
  ["Sport",1,"17","20 h","A qualifying airplane may have four seats. Exercising sport privileges still allows just one passenger. Check aircraft eligibility and endorsements.","61.313, 61.315, 61.316"],
  ["Recreational",1,"17","30 h","One passenger is the limit. This example stays local and in daylight. A longer route can require additional training and an endorsement.","61.99, 61.101"],
  ["Private",3,"17","40 h","There is no one-passenger cap here. Check passenger currency and the loaded airplane. A seat can be empty because the airplane is already at a limit.","61.57, 61.103, 61.109, 61.113"],
  ["Commercial",3,"18","250 h","The friends are riding for free. Charging for flights raises separate questions about the pilot’s privileges and the operator’s authority.","61.123, 61.129, 61.133, 119.1"],
  ["ATP",3,"23","1,500 h","An airline transport pilot still has to check ratings, currency and airplane limits for this trip. Some restricted ATP paths start at age 21.","61.153, 61.159, 61.160"]
];

const panel=path("M32 56Q88 22 144 56L142 69Q90 60 34 69Z",metal,1,"#324d6b")+
  many(9,i=>{
    const x=44+i*11,y=59-9*Math.sin(i*Math.PI/8);
    return dot(x,y,4,bg,steel,.75)+line(x,y,x+1,y-2,ice,1);
  })+box(81,48,14,23,shadow,edge,2)+box(84,52,8,5,"#639cc3",steel,1)+box(84,60,8,5,"#587795",edge,1);
const side=path("M0 0Q-48 0 -61 28L-66 68V135L-58 182 -44 199 -27 203 0 204",metal,1.3,"#172b43")+
  path("M-56 24Q-38 5 -3 5L-4 21 -47 34Z",edge,1,"#0e1b2d")+
  path("M-57 35L-63 54V133L-55 169 -51 166 -54 124 V51Z",steel,.85,"#355777")+
  path("M-61 62V98M-60 109L-57 145",ice,1.4)+
  path("M-43 177L-34 193 -3 196 -4 177Z",edge,.85,bg)+
  path("M-42 177L-32 191M-35 177L-25 192M-28 177L-18 192",edge,.75);
const cabin=group(side+flip(side),88,17)+group(panel,0,-4)+
  line(88,18,88,39,steel,1)+box(84,78,8,108,shadow,edge,3)+
  yoke(61,74,0,.38)+yoke(115,74,0,.38);
const seat=box(-22,-20,44,43,"#1c344d",metal,7)+
  box(-17,-16,34,35,"#284461",steel,6)+
  many(4,i=>line(-11,-11+6*i,11,-11+6*i,edge,1.25))+
  box(-22,10,44,15,"#2b425d",steel,5)+box(-13,14,26,12,"#1e344a",metal,4);
function occupant(color,blocked) {
  const ear=box(-14.5,-9,6,13,shadow,metal,2)+line(-12,-7,-12,1,color,1);
  return path("M-17 11Q-23 -2 -12 -8H12Q23 -2 17 11Q0 19 -17 11Z",color,1.4,blocked?"#58363b":color===gold?"#75522c":"#225062")+
    line(-11,-7,11,10,shadow,3.2)+line(-11,-7,11,10,metal,1)+
    dot(0,-3,10,shadow,color,1.2)+path("M-12 -5 Q0 -1 12 -5",metal,2)+ear+flip(ear)+
    path("M-12 2Q-14 -13 -6 -14L-4 -14",metal,1.1)+dot(-4,-14,1.6,color)+
    (blocked?dot(14,13,9,bg,red,1)+path("M10 9L18 17M10 17L18 9",red,2):"");
}
function view(name,limit,n) {
  const allowed=n<=limit;
  const color=allowed?green:red;
  const tag=n===1?"1 friend":n+" friends";
  return bracket(11,10,154,218,10,edge)+cabin+
    many(4,i=>group(seat+(i<=n?occupant(!i?gold:i>limit?red:blue,i>limit):""),
      61+(i%2)*54,102+Math.floor(i/2)*55))+
    label(183,34,"Pilot",dim,"start",15)+label(183,57,name,gold,"start",18)+
    line(183,70,346,70,fine)+
    label(183,92,"Passengers",dim,"start",15)+
    label(183,117,n?tag:"None",ink,"start",18)+
    label(183,146,"Limit here",dim,"start",15)+
    label(183,171,limit===3?"3 open seats":limit===1?"1 passenger":"Solo only",ink,"start",17)+
    box(180,190,168,35,allowed?"#122e30":"#321e25",color+"70",6)+
    label(264,213,allowed?"Within limit":"Too many",color,"middle",16);
}

export function mount(host,{draft={}}={}) {
  const F=frame(host,{heading:true,cls:"pilot-seats",corners:{tl:"Local · Day VFR",tr:"No payment"}});
  F.stage.style.aspectRatio="360 / 238";
  const svg=s("svg",{viewBox:"0 0 360 238",class:"full",role:"img"},F.stage);
  let {sel=1,friends=2}=draft;
  chips(F.ctrl,routes.map(([name],i)=>[String(i),name]),String(sel),v=>{draft.sel=sel=+v;draw();},{label:"Pilot certificate"});
  F.ctrl.append(h("span",{class:"seat-label"},"Friends on board"));
  chips(F.ctrl,["0","1","2","3"],String(friends),v=>{draft.friends=friends=+v;draw();},{label:"Friends on board"});
  const fact=h("strong"), note=h("p"), ref=h("span",{class:"src"});
  F.explainEl.append(fact,note,ref);
  F.explainEl.style.display="block";
  const bounds=h("p",{class:"seat-scope"},"Assume a qualifying four-seater and a current pilot with the required ratings and endorsements. Check only the passenger limit here.");
  F.ctrl.append(bounds);
  const description=h("span",{class:"sr-only","aria-live":"polite"});
  F.ctrl.append(description);
  function draw() {
    const [name,limit,age,time,detail,source]=routes[sel];
    svg.innerHTML=view(name,limit,friends);
    const outcome=friends>limit?"Too many passengers":"Within the passenger limit";
    svg.setAttribute("aria-label",name+" pilot. "+friends+" passengers requested. "+outcome+". "+
      (limit===3?"Three seats besides the pilot.":limit===1?"At most one passenger.":"Solo only."));
    description.textContent=svg.getAttribute("aria-label");
    fact.textContent="Age "+age+"+ · "+(sel===0?"Instructor signoff for solo":time+" minimum in this Part 61 example");
    note.textContent=detail;
    ref.textContent="14 CFR "+source;
  }
  draw();
  return F;
}
