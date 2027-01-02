// PHAK 17 · AFH 11. A schematic demonstration of sensitivity, not a test
// of the user's screen or eyesight. Change the gaze while the scene stays put.
import {frame,chips,showPlayback} from "./base.js?v=026efb1c50";
import {s} from "../core/util.js?v=026efb1c50";
import {ink,dim,blue,gold,box,group,line,many,dot,path,poly,label,arrow} from "./plot.js?v=026efb1c50";
import {halo,steel,metal,edge,shadow,badge} from "./drafting.js?v=026efb1c50";

const target=219,level=73;
const ridge=(i,palette)=>{
  const pts=Array.from({length:61},(_,k)=>{
    const a=k+i*13;
    const y=99+i*10-(9+5*Math.cos(a*.65)+3*Math.sin(a*2.3)+2*Math.cos(a*4))*Math.abs((k-35)/38);
    return [k*6,+y.toFixed(1)];
  });
  return path(poly(pts)+ "L360 134H0Z",palette[i],.8,palette[i]);
};
function landscape(mode){
  const night=mode==="dark",day=mode==="sun";
  const palette=night?["#1d3249","#14263d","#101e32"]:day?["#93b9cc","#64879c","#355875"]:["#70546a","#463c55","#232942"];
  const colors=night?["#040e1a","#182e48"]:day?["#3b71a0","#b6dbea"]:["#15213f","#edaf7b"];
  const sky=`<defs><linearGradient id="sqs-gaze-${mode}" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>`;
  const stars=day?"":many(56,i=>{
    const x=5+(17*i*i+31*i)%352,y=5+(19*i+21*i*i)%86;
    return Math.abs(x-target)<35&&Math.abs(y-level)<33?"":dot(x,y,.4+(i%4)*.14,i%7?steel:ink);
  });
  const valley=path("M0 117Q88 108 175 111T360 110V142H0Z","none",0,day?"#294546":"#091521")+
    path("M-3 130L35 123 132 117 205 118 262 114 363 117",day?metal:"#51647c",.9)+
    many(4,i=>group(many(15,k=>dot(((k*23)%37)-16,(k*37%9)*.55,day?.66:.82,day?metal:(k%3?"#f5c790":"#f9e7cc"))),
      [19,99,151,294][i],[121,115,116,113][i],0,[.5,1,.5,.84][i]));
  return sky+box(0,0,360,124,`url(#sqs-gaze-${mode})`,"none",0)+stars+many(3,i=>ridge(i,palette))+valley;
}
function horizon(mode,view){
  const direct=view==="at",day=mode==="sun",x=direct?target:target-76;
  const c=day?shadow:ink;
  const hold=view==="hold", night=mode==="dark";
  // The visual angle is schematic. 7.6 view
  // units per degree, with a central zone eight degrees across.
  const light=day?group((direct?path("M-12 -1H12M0 -5V2M-3 2H3",shadow,1.9):line(-6,0,6,0,edge,1.4))+dot(0,0,2.2,direct?shadow:edge),
    target,level):night && direct?"":halo(target,level,14,ink);
  // The light is fixed. Only its visibility changes during a long stare.
  // Leave a completed ring and the final view if motion is reduced.
  const signal=night && hold?`<g class="gaze-fade" opacity="0">${light}</g>`:light;
  const timer=hold?`<circle class="gaze-time" cx="${x}" cy="${level}" r="25" fill="none" stroke="${day?shadow:gold}" stroke-width="2" pathLength="100" transform="rotate(-90 ${x} ${level})"/>`:"";
  const gaze=`<circle cx="${x}" cy="${level}" r="30.4" stroke="${day?"#193756":gold}" stroke-dasharray="4 4" stroke-width="1.4" fill="none"/>`+
    group(many(4,i=>group(line(0,-15,0,-7,c,1.7),0,0,i*90)),x,level)+
    line(x,33,x,43,c,1.2)+badge(x,24,hold?"Stare":"Gaze",gold,66);
  const measure=direct?"":
    path(`M${x} 99V104H${target}V99`,c,1.4)+badge((x+target)/2,123,"10°",ink,55);
  return landscape(mode)+signal+gaze+timer+measure+box(0,132,360,4,shadow,"none",0);
}

function receptor(i,cone,active){
  const x=180+i*10,drop=Math.abs(i)>5?0:10*(1-Math.abs(i)/5);
  const c=active?(cone?gold:blue):"#6a8299";
  const head=cone?"M-3.6 5L-3 0 -1.4 -11H1.4L3 0 3.6 5Z":"M-2.8 5V-10Q0 -13 2.8 -10V5Z";
  return group(line(0,4,0,19,c,1.3)+path(head,c,1.05,active?c+"48":shadow)+
    many(3,j=>line(-1.8,-5+3*j,1.8,-5+3*j,c,.82))+
    dot(0,12,3.1,shadow,c,1.1)+path("M-3 21L0 18 3 21Z",c,.8,c),x,205+drop);
}
function cutaway(mode,view){
  const x=view==="at"?180:100;
  const direct=view==="at",targetY=direct?198:188;
  // A target to the right of fixation projects to the left of the central
  // retina. Keep the fovea fixed on this inset as gaze moves in the sky.
  return box(0,134,360,142,"#0c1724","none",0)+
    label(12,158,"Retina",metal,"start",14)+
    label(346,158,mode==="dark"?"Rods active":mode==="sun"?"Cones active":"Rods + cones",mode==="dark"?blue:mode==="sun"?gold:ink,"end",14)+
    path("M11 184H122C156 184 151 196 180 196S204 184 238 184H349V238H238C208 238 209 248 180 248S151 238 122 238H11Z",edge,1,"#162639")+
    path("M11 231H123C152 231 152 241 180 241S208 231 238 231H349",steel,1.1)+
    many(33,k=>{
      const i=k-16,cone=Math.abs(i)<4||Math.abs(i)%5===0;
      return receptor(i,cone,mode==="dusk"||(cone?mode==="sun":mode==="dark"));
    })+
    box(x-15,targetY,30,42,"#f7fbff12",ink,5)+
    arrow(x,163,x,targetY-3,ink,1.8,6)+label(x,153,"Image",ink,"middle",14)+
    path("M24 240V245H113V240M247 240V245H336V240",blue,1)+
    label(68,264,"More rods",blue,"middle",14)+label(180,267,"Fovea · cones",gold,"middle",13)+
    label(292,264,"More rods",blue,"middle",14);
}

const lightNames={sun:"Daylight",dusk:"Twilight",dark:"Dark sky"};
const directions={at:"Direct view",off:"10° to the left",hold:"Long stare 10° to the left"};
const message={
  sun:["Fine detail","Cones in the center resolve the airplane best in bright light. Compare a direct look with a glance to the side. Off center the image falls away from the area of sharpest vision."],
  dusk:["Less contrast","Both rods and cones contribute in twilight. You can still see some color, but fine detail is harder to pick out. A long stare is a poor search strategy."],
  at:["Light can vanish","The faint light falls on the cone-rich center, where there are no rods. Move your gaze about 10° to the left. Watch the light, then see where its image falls."],
  off:["Light returns","The light is now to the right of your gaze. Its image falls to the left of the fovea, where rods pick up faint light. Try Stare and watch the same spot as the ring fills."],
  sunHold:["Look directly for detail","Holding your gaze off to the side won’t sharpen the airplane’s outline. Try Direct. In daylight, you can pick out more detail at the center of your vision."],
  duskHold:["The light is still there","At twilight, rods and cones are both working. Keep Stare selected and switch to Dark sky. Watch the light as the ring fills."],
  hold:["Light fades again","Even off center, a faint light can fade if you stare. Keep shifting your gaze every 2–3 seconds or sooner. Try Glance 10° left to pick it up again."]
};

export function mount(host,{initial={}}={}){
  const F=frame(host,{cls:"wx-view retina capin",heading:true,corners:{tl:"Off-center viewing",tr:"Night scan"}});
  F.stage.style.aspectRatio="360 / 276";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 276",role:"img"},F.stage);
  let mode=initial.mode??"dark",view=initial.view??"at";
  chips(F.ctrl,Object.entries(lightNames),mode,v=>{mode=v;draw();},{label:"Light level"});
  chips(F.ctrl,[["at","Direct"],["off","Glance 10° left"],["hold","Stare 10° left"]],view,v=>{view=v;if(v==="hold")showPlayback(F.stage);draw();},{label:"Where you look"});
  function draw(){
    const key=mode==="dark"?view:view==="hold"?mode+"Hold":mode;
    const [result,why]=message[key];
    const name=mode==="sun"?"Photopic":mode==="dusk"?"Mesopic":"Scotopic";
    svg.innerHTML=horizon(mode,view)+cutaway(mode,view);
    svg.setAttribute("aria-label",lightNames[mode]+", "+directions[view]+". "+result+". The image falls "+(view==="at"?"at the fovea":"to the left of the fovea")+".");
    F.caption(name,result);
    F.explain(`<p>${why}</p><p class="assumptions">${view==="hold"?"The solid ring shows a three-second stare.":"The dashed ring follows your gaze."} The lower drawing highlights the cells used at this light level. This is a model of vision. <span class="src">PHAK 17 · AFH 11</span></p>`);
  }
  draw();
  return {destroy(){F.destroy();}};
}
