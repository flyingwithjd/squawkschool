// Three projections of the same approach. Crab uses 65 KTAS and a direct
// crosswind. Slip and glide angles illustrate direction, never target values.
import {frame,chips,slider,svg} from "./base.js?v=c7741bf882";
import {s,h} from "../core/util.js?v=c7741bf882";
import {tailView,aircraft,overhead,hangar,ridges,pine,halo,metal,steel,edge,shadow} from "./drafting.js?v=c7741bf882";
import {arrow,path,line,blue,gold,dim,dot,group,label,ink,many,green,box,rad} from "./plot.js?v=c7741bf882";
import {windField} from "./windfield.js?v=c7741bf882";
import {paintNumber} from "./number-paint.js?v=c7741bf882";
import {windTriangle} from "./wind-math.js?v=c7741bf882";

const offset=n=>n>0?"Right":n<0?"Left":"";
export function approach(mode,kt){
  const wing=mode==="crab"?0:mode==="fwd"?(Math.sign(kt)||1):Math.sign(kt);
  const bank=wing*(mode==="fwd"?15:Math.abs(kt)*.77);
  const heading=mode==="crab"?windTriangle(0,90,kt,65).correction:
    mode==="fwd"?-wing*24:0;
  return {wing,bank,heading,rudder:wing?-wing:0};
}

function skyline(){
  return box(0,0,360,138,"#101e31","none",0)+ridges(97,39)+
    box(0,97,360,41,"#0f1b27","none",0)+line(0,97,360,97,edge)+
    many(11,i=>pine(6+i*7,100,.32+(i%5)*.06))+
    hangar(289,99,.92)+hangar(319,102,1.17)+
    path("M166 97H194L292 138H68Z",steel,.9,"#213143")+
    path("M169 97L90 138M191 97L270 138",metal,1.3)+
    path("M180 98V101M180 105V111M180 118V133",ink,1.9)+
    many(5,i=>[-1,1].map(d=>halo(180+d*(16+5*i*i),98+2.5*i*i,4+i,"#d1eaff")).join(""));
}

function plan(){
  return box(0,138,360,181,shadow,"none",0)+line(0,138,360,138,edge)+line(179,138,179,319,edge)+
    box(68,139,42,67,"#293c53",steel,0)+
    line(89,139,89,157,ink,2,"7 4")+paintNumber("36",89,185,0,.38,ink)+
    many(8,i=>line(76+(i+(i>=4?1:0))*3.25,191,76+(i+(i>=4?1:0))*3.25,202,ink,2))+
    line(89,208,89,311,blue,2,"5 4")+label(10,162,"TOP",dim,"start",14)+
    label(192,162,"PROFILE",dim,"start",14)+
    line(191,287,355,287,steel,1.3)+box(294,282,66,5,metal,"none",0)+
    many(4,i=>pine(214+i*14,287,.53+.24*(i%3)))+
    line(194,239,325,281,steel,1.5,"5 4");
}

export function mount(host,{mode="side",draft={}}={}){
  const st=draft.slip??={mode,kt:10};
  const F=frame(host,{cls:"slip-scene",heading:true,corners:{tl:"From behind",tr:"Wind"}});
  F.stage.style.aspectRatio="360/319";
  const art=svg(F.stage,"0 0 360 319");
  s("g",{},art).innerHTML=skyline()+plan();
  const wind=s("g",{transform:"translate(0 138) scale(.2)"},art);
  const wf=windField(F,wind,{x:80,y:85,w:732,h:772,n:55,op:.55});
  const live=s("g",{},art);
  const info=h("div",{class:"viz-key axes-strip",role:"status"});
  F.stage.after(info);
  chips(F.ctrl,[["crab","Crab"],["side","Sideslip"],["fwd","Forward slip"]],st.mode,m=>{st.mode=m;draw();},{label:"Technique"});
  slider(F.ctrl,{label:"Crosswind from",min:-15,max:15,step:1,value:st.kt,
    fmt:v=>v?Math.abs(v)+" kt "+(v>0?"R":"L"):"Calm",oninput:v=>{st.kt=v;draw();}});
  function draw(){
    const {mode,kt}=st,{wing,bank,heading,rudder}=approach(mode,kt);
    const fwd=mode==="fwd",crab=mode==="crab";
    const wind=kt?Math.abs(kt)+" kt from "+offset(kt).toLowerCase():"Calm";
    const up=offset(wing),nose=heading?offset(heading)+(crab?" "+Math.round(Math.abs(heading))+"°":""):"Aligned";
    F.corner("tr",wind);
    const thumb=kt?arrow(180+Math.sign(kt)*45,16,180-Math.sign(kt)*45,16,gold,2.5,8):"";
    const trail=heading?arrow(89,258,89+Math.sin(rad(heading))*72,258-Math.cos(rad(heading))*72,gold,1.9,6):
      arrow(89,259,89,202,green,2.4,7);
    live.innerHTML=thumb+tailView(180,74,bank,.94)+
      (wing&&!fwd?group(halo(31*wing,37,12,gold)+dot(31*wing,34,7,"none",gold,1.3),180,74,bank,.94):"")+
      trail+overhead(89,259,142,heading)+
      (fwd?line(215,204,325,281,gold,2.4):line(215,246,325,281,blue,2))+
      aircraft(227,fwd?201:243,79,fwd?-8:0)+
      label(271,310,fwd?"Steeper descent":"Normal descent",fwd?gold:blue);
    const metrics=[["Wings",wing?up+" low":"Level"],["Rudder",offset(rudder)||"Coordinated"],["Nose",nose]];
    info.replaceChildren(...metrics.map(([title,value])=>h("div",{},h("span",{},title),h("b",{},value))));
    wf.set(kt>0?90:270,Math.abs(kt));
    const result=fwd?"The nose points away from the ground track. Extra drag lets you descend more steeply at the same airspeed. Recover to a normal landing attitude with the drift correction you need.":
      !kt?"Without crosswind the two landing methods meet. No bank or crab is needed to stop drift. Add wind from either side.":
      crab?"The nose points into the wind. The track stays on the centerline. Compare Sideslip to see how to align the wheels before touchdown.":
      `Use bank to stop drift and opposite rudder to align the nose. With this wind the ${up.toLowerCase()} main normally touches first. If you can’t hold alignment and stop drift, go around.`;
    art.setAttribute("aria-label",wind+". "+metrics.map(a=>a.join(" ")).join(". ")+". "+result);
    F.explain(`<strong>${crab&&kt?"Crab at 65 KTAS.":fwd?"Forward slip.":kt?"Wing low.":"Calm air."}</strong> ${result} The slip and descent angles are illustrative. <span class="src">AFH 9 · C172S POH 4</span>`);
  }
  draw();return F;
}
