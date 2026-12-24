// Simplified power path. The dashed links stand for the two switch
// commands, not the wiring of an individual airframe.
import {s} from "../core/util.js?v=1b8537ec57";
const point=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r].map(x=>+x.toFixed(2));
function gear(parent,r,n,cls){
  const g=s("g",{class:"sg-gear "+cls},parent);
  const path=[];
  const pitch=Math.PI*2/n;
  for(let i=0;i<n;i++){
    for(const [phase,delta] of [[0,-2],[.14,2.5],[.43,2.5],[.57,-2],[1,-2]])
      path.push(point((i+phase)*pitch,r+delta));
  }
  s("path",{d:"M"+path.join("L")+"Z"},g);
  for(const radius of [r-5,r*.67,r*.33])s("circle",{r:radius},g);
  if(n>12){
    for(let i=0;i<8;i++){
      const [cx,cy]=point(Math.PI*i/4,r*.5);
      s("circle",{cx,cy,r:r*.105,class:"sg-hole"},g);
      const [x,y]=point(Math.PI*(i+.5)/4,r*.79);
      s("circle",{cx:x,cy:y,r:1.4,class:"sg-stud"},g);
    }
    s("path",{d:"M-7 -4L0 -8L7 -4V4L0 8L-7 4Z"},g);
  }
}

function motor(svg,x,y,mirror){
  const group=s("g",{transform:"translate("+x+" "+y+") scale("+(mirror?-1:1)+" 1)"},svg);
  const engine=s("g",{transform:"translate(158 0)"},group);
  gear(engine,50,40,"sg-ring");
  const housing=s("g",{class:"sg-housing"},group);
  housing.innerHTML=`<path d="M0 -5H8V5H0ZM67 -5H96V5H67Z"/>
    <g transform="translate(9 0)">
      <path d="M0 -16Q0 -22 6 -22H52Q60 -22 60 -16V16Q60 22 52 22H6Q0 22 0 16Z"/>
      <path d="M3 -20V20M17 -22V22M46 -22V22M0 -14H59M0 14H59M0 -16L-4 -11V11L0 16M60 -15H64V15H60"/>
      <path d="M6 -24H13V24H6ZM48 -24H55V24H48Z"/>
      <path d="M21 -9H41M21 -6H41M21 -3H41M21 2H41M21 5H41M21 8H41"/>
      <circle cx="10" cy="0" r="2"/><circle cx="52" cy="0" r="2"/>
    </g>`;
  const shift=s("g",{class:"sg-shift"},group);
  const rotor=s("g",{transform:"translate(95.5 0)"},shift);
  gear(rotor,12.5,10,"sg-pinion");
}

function battery(svg,x,y){
  const group=s("g",{class:"sg-cell",transform:"translate("+x+" "+y+")"},svg);
  group.innerHTML=`<path d="M-38 -22L-30 -30H37V19L29 27H-38Z"/>
    <path d="M-38 -22H29V27M29 -22L37 -30M-38 -16H29L37 -24M-38 19H29L37 11"/>
    <path d="M-31 -16V19M-23 -16V19M-15 -16V19M6 -16V19M14 -16V19M22 -16V19"/>
    <path d="M-27 -26V-34H-18V-26ZM12 -26V-34H21V-26Z"/>
    <path d="M-29 -8H-24M12 -8H19M15.5 -11.5V-4.5M-5 -10L-12 2H-5L-8 12L2 -2H-5L-2 -10Z" class="sg-hot"/>`;
}

export function circuit(svg,wide){
  const w=wide?802:344, h=wide?228:320;
  svg.replaceChildren();
  svg.setAttribute("viewBox","0 0 "+w+" "+h);
  const b=wide?69:56, main=wide?216:186, bus=wide?342:305;
  const start=wide?474:263, crank=wide?564:217;
  const y=wide?98:80, y2=wide?y:222;
  const label=(x,y,txt,cls="")=>{
    const el=s("text",{x,y,class:cls,"text-anchor":"middle"},svg);
    el.textContent=txt;
    return el;
  };
  const path=(d,cls)=>s("path",{d,class:"sg-wire "+cls},svg);
  const input=wide?start-42:start+42, output=wide?start+42:start-42;
  // Route the supply above the battery case to keep the terminal visible.
  path("M"+(b+17)+" "+(y-34)+"h33V"+y+"H"+(main-42),"sg-hot");
  path("M"+(main+42)+" "+y+"H"+bus+"V"+y2+"H"+input,"sg-main");
  path("M"+output+" "+y2+"H"+crank,"sg-crank");
  battery(svg,b,y);
  label(b,y-48,"24 V battery");
  label(b,y+49,"DC","sg-muted");
  const contactor=(x,y,title,cls)=>{
    const g=s("g",{class:"sg-relay "+cls,transform:"translate("+x+" "+y+")"},svg);
    g.innerHTML=`<rect x="-42" y="-20" width="84" height="40" rx="8"/>
     <path d="M-42 0H-21M21 0H42M-12 20v-3h24v3" fill="none"/>
     <path class="sg-arm" d="M-21 0h42"/>
     <circle cx="-21" r="3.3"/><circle cx="21" r="3.3"/>
     <path stroke-dasharray="3 3" d="M0 20V40" fill="none"/>`;
    label(x,y-51,title);label(x,y-31,"contactor","sg-muted");
  };
  contactor(main,y,"Battery","sg-main");
  contactor(start,y2,"Starter","sg-crank");
  const sw=s("g",{transform:"translate("+main+" "+(y+54)+")",class:"sg-switch sg-main"},svg);
  sw.innerHTML=`<rect x="-12" y="-15" width="24" height="30" rx="4"/><rect class="sg-rocker" x="-8.5" width="17" height="10" rx="2"/>`;
  label(main,y+87,"Master","sg-muted");
  const key=s("g",{transform:"translate("+start+" "+(y2+54)+")",class:"sg-switch sg-key"},svg);
  key.innerHTML=`<circle r="15"/><circle r="11"/><path stroke-width="3" d="M-6 0H6"/>`;
  label(start,y2+87,"Key","sg-keytext");
  s("rect",{x:bus-4,y:y-22,width:8,height:44,rx:2,class:"sg-bus sg-main"},svg);
  label(bus,y-35,"Bus");
  motor(svg,crank,y2,!wide);
  const sign=wide?1:-1;
  label(crank+sign*41,y2+(wide?58:49),"Starter");
  label(crank+sign*41,y2+(wide?78:69),"motor","sg-muted");
  label(crank+sign*158,y2+78,"Ring gear");
  label(crank+sign*80,y2-43,"Pinion","sg-muted");
  path("M"+(crank+sign*80)+" "+(y2-36)+"l"+(sign*9)+" 14v4","sg-lead");
}

export function lightCircuit(svg,m) {
  const motorOn=m.key || m.running&&m.kind==="stuck";
  svg.classList.toggle("powered",m.master);
  svg.classList.toggle("engaged",motorOn);
  svg.classList.toggle("firing",m.running);
  svg.classList.toggle("key-turn",m.key);
  svg.classList.toggle("fault",m.running&&m.kind==="stuck");
  const key=m.key?"START":m.tries?"BOTH":"OFF";
  svg.querySelector(".sg-keytext").textContent="Key · "+key;
  svg.setAttribute("aria-label","Simplified starting circuit. Battery contactor "+(m.master?"closed":"open")+
    ". Key at "+key+". Starter contactor "+(motorOn?"closed. Motor engaged.":"open. Motor disconnected.")+
    (m.running?" Engine running.":" Engine stopped."));
}
