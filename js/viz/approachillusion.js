// GL15 & GL17. Project the same approach from one fixed eye position.
// Shapes, terrain and lights are drawn once per change, never on a timer.
// Illusion directions: AIM 8-1-5, AFH 11 and PHAK 17.
import { frame, chips } from "./base.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";

export const illusions={
  black:{label:"Black hole", error:"low", cue:"Only the runway and its lights stand out against dark terrain.",
    why:"Without nearby visual cues you may feel higher than you are and descend too far, even landing short."},
  bright:{label:"Bright lights", error:"high", cue:"Runway lights are unusually bright against sparse ground lights.",
    why:"The runway can seem closer than it is, tempting you to stay high."},
  narrow:{label:"Narrow runway", error:"low", cue:"The runway is narrower than usual.",
    why:"Less width in the windshield can make you feel high. Descending to restore the familiar picture risks a low approach."},
  wide:{label:"Wide runway", error:"high", cue:"The runway is wider than usual.",
    why:"The runway fills more of your view, so you may feel low and fly too high or start the flare too early."},
  up:{label:"Upslope", error:"low", cue:"The runway rises away from you.",
    why:"The uphill surface can make you feel higher than you are. Lowering the path to compensate can put you too low."},
  down:{label:"Downslope", error:"high", cue:"The runway descends away from you.",
    why:"The downhill surface can make you feel lower than you are. Raising the path to compensate can leave you too high."}
};

export function approachView(W,H,key) {
  const half=key==="narrow" ? 30 : key==="wide" ? 75 : 50;
  const slope=key==="up" ? .015 : key==="down" ? -.015 : 0;
  // Feet in a fictitious scene. Positive z is down the centerline, zero
  // at the threshold. Optical zoom keeps the comparison legible on a phone.
  const f=Math.min(W*5.4,H*8), horizon=.58*H-f*.0508;
  const project=(x,z,y=0)=>[W/2+f*x/(2500+z), horizon+f*(183-y)/(2500+z)];
  const surface=(x,z)=>project(x,z,Math.max(0,z)*slope);
  return {half,horizon,project,surface};
}

function paint(ctx,W,H,key) {
  const {half,horizon,project,surface}=approachView(W,H,key);
  const dark=key==="black", bright=key==="bright", end=4000;
  const u=Math.min(H/300,W/430), center=W/2;
  function path(pts,color,stroke=0){
    ctx.beginPath();
    for(const [x,y] of pts)ctx.lineTo(x,y);
    if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=color;ctx.stroke()}
    else{ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  }
  const strip=(x1,x2,a,b,col)=>path([surface(x1,a),surface(x2,a),surface(x2,b),surface(x1,b)],col);
  function bulb([x,y],r,rgb,amount=.6){
    if(x<-15||x>W+15||y>H+15)return;
    const gradient=ctx.createRadialGradient(x,y,0,x,y,5*r);
    gradient.addColorStop(0,`rgba(${rgb},${amount})`);
    gradient.addColorStop(.28,`rgba(${rgb},${amount*.48})`);
    gradient.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=gradient;ctx.fillRect(x-r*5,y-r*5,r*10,r*10);
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=`rgb(${rgb})`;ctx.fill();
  }

  const sky=ctx.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,"#081324");sky.addColorStop(1,dark?"#111c2f":"#233950");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Same stars and town in every comparison, including after resize.
  let seed=27893;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<Math.round(W/8);j++){
    const x=rand()*W,y=rand()*horizon;
    ctx.fillStyle=`rgba(202,224,255,${.1+.44*rand()})`;ctx.fillRect(x,y,1,1);
  }
  ctx.fillStyle="#070c15"; ctx.fillRect(0,horizon,W,H);
  if(!dark){
    for(let z=1;z>=0;z--){
      const ridge=[[0,horizon+2]];
      for(let i=0;i<=36;i++){
        ridge.push([W*i/36,horizon-u*(3+z*6+8*Math.sin(.45*i+z)**2+2*rand())]);
      }
      ridge.push([W,horizon+2]);
      path(ridge,z?"#14253a":"#0c1625");path(ridge.slice(1,-1),"#30415b",.7);
    }
    // Ground cues are for depth perception, separate from the runway lights.
    ctx.save();ctx.globalAlpha=bright ? .28 : 1;
    for(let i=0;i<16;i++){
      const a=rand()*W, b=horizon+5+rand()*H*.12;
      for(let j=0;j<15;j++){
        const x=a+rand()*W*.12, y=b+rand()*7;
        if(Math.abs(x-center)>W*.065)bulb([x,y],.35+rand()*.4,"248,198,124",.3);
      }
    }
    for(let d=0;d<7;d++){
      const z=6000-d*980;
      path([project(-850,z),project(850,z)],"#1b2c3d",.7);
    }
    for(let sign of [-1,1]){
      for(let i=0;i<4;i++){
        const dx=sign*(145+i*103);
        path([project(dx,-1530),project(dx,8900)],"#1c2b3c",.8);
        if(i===0||i===3)for(let z=5200;z>-1550;z-=273)bulb(project(dx,z),Math.max(.5,1.05*u),"255,190,101",.48);
      }
    }
    // Local horizon cues in front of the threshold make removal conspicuous.
    for(let j=0;j<6;j++){
      const z=-250-j*215;
      path([project(-550,z-200),project(550,z+200)],"#1d3041",.8);
      for(let a=-280;a<=280;a+=48){
        if(Math.abs(a)>36)bulb(project(a,z+a*.36),Math.max(.65,1.1*u),"232,189,124",.43);
      }
    }
    ctx.restore();
  }
  const edge=dark?"#10192a":"#202d41", ink=dark?"#52627a":"#b2bfcf";
  strip(-half,half,0,end,edge);
  for(const side of [-1,1]){
    const x=side*half;
    path([surface(x,0),surface(x,end)],"#96adc5",.8);
    for(let n=0;n<4;n++){
      const a=side*(.085+.222*n)*half;
      strip(a,a+side*.118*half,20,150,ink);
    }
    strip(x*.34,x*.63,950,1100,ink);
  }
  for(let z=396;z<end-200;z+=205) strip(-1.4,1.4,z,z+119,ink);
  // Small projected runway numerals. The trapezoid narrows with distance.
  for(const [dx,segments] of [[-8,[[0,5,5,5],[5,5,5,3],[5,3,0,3],[0,3,0,1],[0,1,5,1]]],[2,[[0,5,5,5],[5,5,1,1]]]]){
    for(const [x1,z1,x2,z2]of segments)
      path([surface(dx+x1,180+z1*32),surface(dx+x2,180+z2*32)],ink,Math.max(1,u*1.6));
  }
  const intensity=bright?2.25:1;
  for(let z=end-200;z>0;z-=200){
    const r=Math.max(.7,1.95*u*2500/(2500+z));
    for(let side of [-1,1])bulb(surface(side*(half+3),z),r*intensity,"223,236,255",bright ? .95 : .65);
  }
  for(const side of [-1,1]){
    for(let n=0;n<4;n++){
      const dx=side*half*(.55+n*.17);
      bulb(surface(dx,end),Math.max(.68,u)*intensity,"255,105,93");
      bulb(surface(dx,0),Math.max(.95,1.65*u)*intensity,"100,245,185");
    }
  }
}

export function mount(host,{initial="black",draft={}}={}){
  const F=frame(host,{cls:"night-final",heading:true,corners:{tl:"Final approach",tr:"Same position"}});
  const canvas=h("canvas",{role:"img"}), ctx=canvas.getContext("2d");
  F.stage.append(canvas);
  const select=h("select",{"aria-label":"Approach condition"},
    ...Object.entries(illusions).map(([key,v])=>h("option",{value:key},v.label)));
  select.value=draft.condition??initial;
  const compare=h("button",{type:"button",class:"chip"});
  F.ctrl.append(select,compare);
  const cue=h("p",{class:"scene-cue","aria-live":"polite"}),ask=h("p",{class:"predict"});
  const response=h("p",{class:"response","aria-live":"polite"}), controls=h("div",{class:"guess"});
  const pick=chips(controls,[["low","Too low"],["high","Too high"]],draft.answer??null,()=>{reference=false;update()},{label:"Predict the error"});
  const guard=h("p",{class:"guard"},"Cross-check altitude and visual glide guidance. Go around if you’re unsure of the approach.");
  F.explainEl.append(cue,ask,controls,response,guard);
  F.explainEl.style.display="block";
  let reference=draft.reference??false;
  function feedback(){
    const v=illusions[select.value],right=v.error===pick.value;
    response.replaceChildren();
    if(pick.value)response.append(h("strong",{},(right?"Yes. The risk is a ":"Watch for a ")+v.error+" approach. "),v.why);
    response.hidden=guard.hidden=!pick.value;
  }
  function draw(){
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H||!ctx)return;
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    ctx.scale(canvas.width/W,canvas.height/H);
    paint(ctx,W,H,reference?"reference":select.value);
  }
  function update(){
    const scene=reference?"Reference runway, level and 100 feet wide, with visible ground lights.":illusions[select.value].cue;
    canvas.setAttribute("aria-label",scene+" The airplane is at the same height and distance from the runway in both views.");
    cue.textContent=scene;
    compare.textContent=reference?"Return":"Compare";
    compare.setAttribute("aria-label",reference?"Return to changed view":"Compare with reference runway");
    F.corner("tr",reference?"Reference":"Same position");
    const condition=illusions[select.value].label.toLowerCase();
    ask.textContent="Which approach error might the "+condition+" illusion cause?";
    feedback();
    draw();
  }
  select.addEventListener("change",()=>{reference=false;pick.set(null);update()});
  compare.addEventListener("click",()=>{reference=!reference;update()});
  const ro=new ResizeObserver(draw);
  ro.observe(F.stage);F.on(()=>ro.disconnect());
  F.on(()=>Object.assign(draft,{condition:select.value,reference,answer:pick.value}));
  queueMicrotask(update);
  return F;
}
