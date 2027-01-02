// GL15 & GL17. Project the same approach from one fixed eye position.
// Shapes, terrain and lights are drawn once per change, never on a timer.
// Illusion directions: AIM 8-1-5, AFH 11 and PHAK 17.
import { frame, chips } from "./base.js?v=026efb1c50";
import {aircraft,steel,shadow} from "./drafting.js?v=026efb1c50";
import {arrow,line,path,box,label,dim,ink,gold,blue,green} from "./plot.js?v=026efb1c50";
import { h, s } from "../core/util.js?v=026efb1c50";
import {approachPaint,end} from "./approach-paint.js?v=026efb1c50";
export {approachPaint};

export const illusions={
  black:{label:"Black hole", error:"low", cue:"Only the runway and its lights stand out against dark terrain.",
    why:"Without nearby visual cues you may feel higher than you are and descend too far, even landing short."},
  bright:{label:"Bright lights", error:"high", cue:"Runway lights are unusually bright against sparse ground lights.",
    why:"The runway can seem closer than it is, tempting you to stay high."},
  narrow:{label:"Narrow runway", error:"low", cue:"Compare the near end with your usual runway. Your height and distance stay the same.",
    why:"Less width in the windshield can make you feel high. Descending to restore the familiar picture risks a low approach."},
  wide:{label:"Wide runway", error:"high", cue:"Compare the near end with your usual runway. Your height and distance stay the same.",
    why:"The runway fills more of your view, so you may feel low and fly too high or start the flare too early."},
  up:{label:"Upslope", error:"low", cue:"The runway rises away from you.",
    why:"The uphill surface can make you feel higher than you are. Lowering the path to compensate can put you too low."},
  down:{label:"Downslope", error:"high", cue:"The runway descends away from you.",
    why:"The downhill surface can make you feel lower than you are. Raising the path to compensate can leave you too high."},
  rain:{label:"Rain on glass",error:"low",cue:"Through rain on the windscreen, the horizon can appear lower than it is. The runway itself hasn’t moved.",
    why:"Water on the windscreen can make the horizon appear lower than it is, so you feel high. Descending to correct the distorted picture could put you below the approach path."},
  haze:{label:"Haze",error:"low",cue:"The nearby ground still has detail, but the field and the town beyond have lost contrast.",
    why:"Through haze, the runway can seem farther away than it is. It’s easy to start down too early and end up low."},
  fog:{label:"Fog",error:"low",cue:"A bank of fog is obscuring the runway. The airplane’s pitch hasn’t changed.",
    why:"Entering fog can feel like pitching up. Pushing the nose down in response can steepen the descent abruptly. Break off a visual approach before you lose your references."}
};

export function approachView(W,H,key) {
  const half=key==="narrow" ? 30 : key==="wide" ? 75 : 50;
  const slope=key==="up" ? .015 : key==="down" ? -.015 : 0;
  // Feet in a fictitious scene. Positive z is down the centerline, zero
  // at the threshold. Optical zoom keeps the comparison legible on a phone.
  const f=Math.min(W*6.4,H*8.45), horizon=.58*H-f*.0508;
  const project=(x,z,y=0)=>[W/2+f*x/(2500+z), horizon+f*(183-y)/(2500+z)];
  const surface=(x,z,h=0)=>project(x,z,Math.max(0,z)*slope+h);
  return {half,horizon,project,surface};
}

// The same scene by day. Black hole and bright lights depend on darkness,
// so those two conditions keep the night palette.
const daylight={
  "#14253a":"#8fa9b8","#0c1625":"#6f8f86","#30415b":"#6f8f8600",
  "#162639":"#4f6a3a55","#142433":"#4f6a3a55",
  "#1b2a3f":"#8b8f8c","#796d47":"#e2c25a","#1b2a3d":"#a3a59e",
  "#25354a":"#d9d6cc","#192638":"#6f7478","#324963":"#9aa7b0","#3b5470":"#b9c3c9","#0c1b2a":"#59636b",
  "#33475c":"#c9c6b8","#968468":"#efe9d6","#495873":"#49587300","#182736":"#8d8f8a99",
  "#19293b":"#e3d9c6","#26384c":"#9a5b48","#1d2d3f":"#7c4839",
  "#233348":"#4a5056","#bccadc":"#f4f4ee","#607b94":"#3d4348"
};
const nightOnly=key=>key==="black"||key==="bright";

function paint(ctx,W,H,key,day=false) {
  const {half,horizon,surface}=approachView(W,H,key);
  const dark=key==="black", bright=key==="bright";
  const u=Math.min(H/300,W/430), center=W/2;
  function path(pts,color,stroke=0){
    if(day)color=daylight[color]||color;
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
  sky.addColorStop(0,day?"#5b9bd3":"#081324");sky.addColorStop(1,day?"#cfe3ee":dark?"#111c2f":"#233950");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Same stars and town in every comparison, including after resize.
  let seed=27893;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<Math.round(W/8);j++){
    const x=rand()*W,y=rand()*horizon;
    ctx.fillStyle=`rgba(202,224,255,${.1+.44*rand()})`;
    if(!day)ctx.fillRect(x,y,1,1);
  }
  if(day){
    for(const [x,y,r] of [[.14,.42,26],[.36,.62,17],[.68,.36,30],[.9,.6,20]]){
      ctx.fillStyle="rgba(255,255,255,.8)";ctx.beginPath();
      for(const [dx,dy,k] of [[-1,.12,.6],[-.4,0,.85],[.3,-.06,1],[1,.12,.65]]){
        const cx=W*x+dx*r*u,cy=horizon*y+dy*r*u,rx=r*k*u*1.4;
        ctx.moveTo(cx+rx,cy);ctx.ellipse(cx,cy,rx,r*k*u*.4,0,0,2*Math.PI);
      }
      ctx.fill();
    }
    const land=ctx.createLinearGradient(0,horizon,0,H);
    land.addColorStop(0,"#a9bba4");land.addColorStop(.18,"#86a06a");land.addColorStop(1,"#5f7f43");
    ctx.fillStyle=land;
  } else ctx.fillStyle="#070c15";
  ctx.fillRect(0,horizon,W,H);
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
    if(day){
      // Patchwork fields give the eye the depth cues that lights give at night.
      const crops=["#9aa95e","#6d8c4a","#b5a56a","#7c9a55","#a08a5c","#648548"];
      for(let row=0,z=16000;z>-1300;row++){
        const depth=z>4000?1500:z>500?700:320;
        for(let col=-8;col<8;col++){
          const x=col*420+(row%2)*160;
          if(Math.abs(x+210)<(z<-600?800:640)&&z<end+300)continue;
          ctx.globalAlpha=.6;
          strip(x+10,x+410,z-depth+10,z-10,crops[(row*7+col*5+col*col+40)%crops.length]);
        }
        z-=depth;
      }
      ctx.globalAlpha=1;
    }
    for(let i=0;i<16;i++){
      const a=rand()*W, b=horizon+5+rand()*H*.12;
      for(let j=0;j<15;j++){
        const x=a+rand()*W*.12, y=b+rand()*7;
        if(Math.abs(x-center)<=W*.065)continue;
        const r=.35+rand()*.4;
        if(!day)bulb([x,y],r,"248,198,124",.3);
        else{
          ctx.fillStyle=j%3?"#e6e0d2":"#a8684f";
          ctx.fillRect(x,y,(2+r*3)*u,(1.2+r*1.6)*u);
        }
      }
    }
    // A lighted service road bends around the approach end. Each edge,
    // marking and lamp uses the runway camera. A strip of clear ground
    // separates it from the threshold and the parallel taxiway.
    const ground=(pts,c,w=0)=>path(pts.map(([x,z,h])=>surface(x,z,h)),c,w);
    const lamp=(x,z,h=0,c="255,204,139",r=1.15)=>{
      const s=2500*u/(2500+z);
      if(day)return;
      bulb(surface(x,z,h),Math.max(.44,r*s),c,.44);
    };
    const field=(x,z,w,d,c)=>strip(x-w/2,x+w/2,z,z+d,c);
    for(const sign of [-1,1]){
      for(let k=0;k<4;k++){
        const x=sign*(144+k*137);
        ground([[x,-1050],[x,end+240]],"#162639",.8);
      }
      for(let i=0;i<6;i++){
        const z=5000-i*930;
        ground([[sign*130,z],[sign*760,z-185]],"#142433",.85);
      }
    }
    field(-268,40,42,end-80,"#1b2a3f");
    field(-268,52,1.2,end-104,"#796d47");
    field(-432,1180,300,2420,"#1b2a3d");
    for(const z of [61,1180,2700,end-61]){
      strip(-269,0,z-19,z+19,"#1b2a3f");
      ground([[-268,z],[-52,z]],"#796d47",.75);
    }
    for(let i=0;i<4;i++){
      const z=3230-i*569;
      // Hangars viewed from the approach end, with two roof planes,
      // a recessed door and an apron light.
      const left=-454,right=-337,mid=(left+right)/2;
      ground([[left,z],[left,z,34],[mid,z,48],[right,z,34],[right,z]],"#25354a");
      ground([[right,z],[right,z,34],[right,z+140,34],[right,z+140]],"#192638");
      ground([[left,z,34],[mid,z,48],[mid,z+140,48],[left,z+140,34]],"#324963");
      ground([[right,z,34],[mid,z,48],[mid,z+140,48],[right,z+140,34]],"#3b5470");
      ground([[left+12,z],[left+12,z,29],[right-12,z,29],[right-12,z]],"#0c1b2a");
      for(const x of [left+16,right-16])lamp(x,z,29,"255,214,143",1.1);
    }
    for(let z=210;z<end;z+=180){
      if(Math.abs(z-1180)>80&&Math.abs(z-2700)>80)lamp(-244,z,2,"84,156,255",.9);
    }
    // A shallow S-bend. Mark the center every 40 feet of road, using
    // short samples so both width and spacing shrink with distance.
    const street=t=>[306+64*Math.sin((t-1200)/830),t];
    const trace=Array.from({length:89},(_,i)=>street(-1210+i*90));
    const bank=(pts,d)=>pts.map(([x,z])=>[x+d,z]);
    ground([...bank(trace,-14),...bank(trace,14).reverse()],"#192638");
    for(const d of [-14,14])ground(bank(trace,d),"#33475c",.75);
    for(let z=-1170;z<5800;z+=40)ground([street(z),street(z+10)],"#968468",.75);
    for(let z=-1200;z<5600;z+=225) {
      const [x]=street(z);
      ground([[x+17,z],[x+17,z,17]],"#495873",.75);
      lamp(x+17,z,17);
    }
    for(const side of [-1,1]){
      // Beyond the perimeter, low subdivisions with scattered windows.
      for(let j=0;j<3;j++){
        const z=-505-j*354;
        const streetAt=x=>[side*x,z+x*.24];
        ground([streetAt(180),streetAt(610)],"#182736",1.1);
        // The lane turns away from the clear approach path.
        if(j<2)ground([streetAt(180),[side*180,z-354+180*.24]],"#182736",1.1);
        for(let n=0;n<9;n++){
          const [x,d]=streetAt(208+n*62);
          if(side===1&&Math.abs(x-street(d)[0])<32)continue;
          if(n%3!==1){
            lamp(x,d,4,n%2?"246,192,117":"205,214,237",.68+rand()*.24);
            if(day){
              const [tx,ty]=surface(x,d,9),r=Math.min(W*6.4,H*8.45)*7/(2500+d);
              ctx.fillStyle="#3f5f34";ctx.beginPath();ctx.arc(tx,ty,r,0,2*Math.PI);ctx.fill();
              ctx.fillStyle="#5d8044";ctx.beginPath();ctx.arc(tx-r*.25,ty-r*.3,r*.6,0,2*Math.PI);ctx.fill();
            }
          }
          if(n%4===3||Math.abs(x)<283)continue;
          const k=d+60+rand()*18;
          const a=x-13,b=x+13;
          ground([[a,k],[a,k,9],[x,k,15],[b,k,9],[b,k]],"#19293b");
          ground([[a,k,9],[x,k,15],[x,k+34,15],[a,k+34,9]],"#26384c");
          ground([[x,k,15],[b,k,9],[b,k+34,9],[x,k+34,15]],"#1d2d3f");
          if(n%2===0)lamp(a+6,k,5,"255,200,123",.58);
        }
      }
    }
    ctx.restore();
  }
  const edge=dark?"#10192a":"#233348", ink=dark?"#59677c":"#bccadc";
  strip(-half,half,0,end,edge);
  for(const side of [-1,1]){
    const x=side*half;
    path([surface(x,0),surface(x,end)],"#607b94",.7);
  }
  const {marks,numbers}=approachPaint(half*2);
  for(const [x,z,w,len] of marks)strip(x-w/2,x+w/2,z,z+len,ink);
  ctx.fillStyle=ink;
  for(const glyph of numbers){
    ctx.beginPath();
    for(const ring of glyph){
      ring.forEach(([x,z],i)=>{const p=surface(x,z); if(i)ctx.lineTo(...p);else ctx.moveTo(...p);});
      ctx.closePath();
    }
    ctx.fill("evenodd");
  }
  const intensity=bright?1.85:1;
  if(!day)for(let z=end-200;z>0;z-=200){
    const r=Math.max(.7,1.95*u*2500/(2500+z));
    for(let side of [-1,1])bulb(surface(side*(half+3),z),r*intensity,z>=end-2000?"255,207,93":"223,236,255",bright ? .95 : .65);
  }
  if(!day)for(const side of [-1,1]){
    const count=half>=75?5:3;
    for(let n=0;n<count;n++){
      const dx=side*(half+3-n*(half*.55/(count-1)));
      bulb(surface(dx,end),Math.max(.68,u)*intensity,"255,105,93");
      bulb(surface(dx,0),Math.max(.95,1.65*u)*intensity,"100,245,185");
    }
  }
  if(key==="rain"||key==="haze"||key==="fog") visibility(ctx,W,H,key,horizon,u,rand,day);
}

// Contrast falls fastest close to the horizon. Wet glass is at the eye
// rather than on the terrain. The underlying runway projection stays fixed.
function visibility(ctx,W,H,key,horizon,u,rand,day=false){
  const fog=key==="fog",rain=key==="rain";
  const veil=ctx.createLinearGradient(0,0,0,H);
  const air=day?(fog?"214,220,224":rain?"84,95,106":"214,214,206"):fog?"104,131,156":rain?"61,84,112":"106,129,143";
  const density=fog ? .93 : rain ? (day ? .72 : .34) : .81;
  for(const [at,f] of [[0,.65],[Math.max(0,horizon/H),1],[.5,fog ? .91 : .56],[.8,fog ? .67 : .21],[1,fog ? .35 : .07]]){
    veil.addColorStop(at,`rgba(${air},${density*f})`);
  }
  ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
  if(fog){
    for(let i=0;i<16;i++){
      const x=W*rand(),y=H*(.28+rand()*.49);
      ctx.save();ctx.translate(x,y);ctx.scale(2.9,.69);
      const r=H*(.13+rand()*.2),v=ctx.createRadialGradient(0,0,0,0,0,r);
      const wisp=day?"246,248,250":"147,175,196";
      v.addColorStop(0,`rgba(${wisp},${day?.4:.26})`);
      v.addColorStop(1,`rgba(${wisp},0)`);
      ctx.fillStyle=v;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
    }
  }
  if(!rain)return;
  // Scattered drops stretch outward in the slipstream. A glint, a dark
  // rim and a translucent center keep the scene legible behind each drop.
  for(let i=0;i<156;i++){
    const x=rand()*W,y=rand()*H;
    const r=(.5+3.7*Math.pow(rand(),4))*u;
    const a=Math.atan2(y-H*.33,x-W*.5);
    const len=(i%3?rand()*6:rand()*38)*u;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);
    ctx.strokeStyle="rgba(160,193,227,.23)";ctx.lineWidth=Math.max(.45,r*.53);ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r*1.3,r,0,0,2*Math.PI);
    ctx.fillStyle="rgba(13,30,48,.5)";ctx.fill();
    ctx.strokeStyle="rgba(175,207,232,.5)";ctx.lineWidth=.65*u;ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r*.92,r*.69,0,.35-a,1.86-a);
    ctx.strokeStyle="#dcefffcd";ctx.lineWidth=.59*r;ctx.stroke();
    ctx.restore();
  }
}

// After a prediction, measure both thresholds using the same projection
// as the scene. Toggling Compare moves the visible one to the top row.
function widths(ctx,W,H,condition,reference){
  const views=[condition,"reference"].map(key=>approachView(W,H,key));
  const [x,threshold]=views[0].surface(0,0);
  const band=H-threshold-4;
  const size=Math.min(16,Math.floor(.31*band),Math.floor(W/21));
  const column=views[0].surface(75,0)[0]+8;
  ctx.save();
  ctx.fillStyle="rgba(6,14,24,.91)";
  ctx.fillRect(0,threshold+4,W,band);
  ctx.font="500 "+size+"px ui-monospace, monospace";
  ctx.textBaseline="middle";
  views.forEach(({half,surface},i)=>{
    const visible=Number(reference)===i;
    const y=threshold+4+band*(visible?.25:.75);
    const right=surface(half,0)[0],left=2*x-right;
    ctx.fillStyle=ctx.strokeStyle=i?blue:gold;
    ctx.textAlign="right";
    ctx.fillText(i?"Familiar":condition==="narrow"?"Narrow":"Wide",W-column,y);
    ctx.textAlign="left";
    ctx.fillText(2*half+" ft",column,y);
    ctx.lineWidth=visible?2:1.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    for(const a of [left,right]){ctx.moveTo(a,y-size*.37);ctx.lineTo(a,y+size*.37)}
    ctx.stroke();
    ctx.beginPath();
    ctx.setLineDash(visible?[]:[4,3]);
    ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
  });
  ctx.restore();
}

// PHAK 17-10, Water refraction. The drop is exaggerated and has no scale.
// This schematic sits outside the fixed camera view.
function rainInset(day){
  const svg=s("svg",{viewBox:"0 0 360 156",role:"img",class:"rain-inset",
    "aria-label":"Schematic. Rain on the windscreen can make the horizon appear lower than the true horizon. This creates an illusion of being at a higher altitude."});
  const sky=day?"#4f7fa6":"#1c3048",land=day?"#4d6a3a":"#0a121d";
  const frameShape="M22 128L14 62Q16 40 44 38H150Q178 40 180 62L172 128Z";
  svg.innerHTML=box(0,0,360,156,shadow,"none",8)+
    label(14,24,"Through wet glass",ink,"start",16)+
    path(frameShape,"none",0,sky)+
    path("M17.5 96H176.5L172 128H22Z","none",0,land)+
    path("M70 128L92 104H102L124 128Z","none",0,day?"#3c4247":"#233348")+
    line(16,64,178,64,day?"#ffffff":blue,2,"6 4")+
    line(17.5,96,176.5,96,gold,2.6)+
    arrow(52,69,52,91,gold,2.2,7)+
    path(frameShape,steel,2.4)+
    label(97,147,"Not to scale",dim,"middle",13)+
    line(182,64,194,64,blue,1.5)+label(200,69,"True horizon",blue,"start",16)+
    line(181,96,194,96,gold,1.5)+label(200,101,"Apparent horizon",gold,"start",16)+
    label(200,123,"appears lower",dim,"start",14);
  return svg;
}

// Keep this cross-section hidden until the learner predicts the error.
// The camera above never follows the imagined correction.
function consequence(condition){
  const low=illusions[condition].error==="low";
  const feeling={haze:"Field seems far",bright:"Field seems near",fog:"Feels nose-high"}[condition]||
    (low?"Feels high":"Feels low");
  const svg=s("svg",{viewBox:"0 0 360 147",role:"img",class:"illusion-profile",
    "aria-label":feeling+". "+(low?"Descending below the planned path risks touching down short.":"Staying high can carry the airplane past the planned touchdown point.")});
  const rise=condition==="up"?-10:condition==="down"?10:0;
  const x=low?182:250,y=low?112:64;
  svg.innerHTML=box(0,0,360,147,shadow,"none",8)+
    path("M10 113H238L350 "+(113+rise),steel,1.3)+
    line(238,113,350,113+rise,dim,4)+line(238,101,238,123,green,2.2)+
    label(14,21,feeling,blue,"start",16)+aircraft(52,42,78,-3)+
    line(76,55,317,113+rise*.705,ink,1.65,"5 4")+
    arrow(76,55,x,y,gold,2.7,9)+
    (low?path("M277 62V83L266 92",dim,1.1):path("M129 92V79L137 74",dim,1.1))+
    label(low?277:129,low?55:106,"Planned path",ink,"middle",15)+
    label(x,low?136:48,low?"Too low":"Too high",gold,"middle",16)+
    label(244,136,"Threshold",green,"start",15);
  return svg;
}

export function mount(host,{initial="black",draft={},day=false}={}){
  const F=frame(host,{cls:"night-final",heading:true,corners:{tl:"Final approach",tr:"Same position"}});
  const canvas=h("canvas",{role:"img"}), ctx=canvas.getContext("2d");
  F.stage.append(canvas);
  const select=h("select",{"aria-label":"Approach condition"},
    ...Object.entries(illusions).map(([key,v])=>h("option",{value:key},v.label)));
  select.value=draft.condition??initial?.condition??initial;
  const compare=h("button",{type:"button",class:"chip"});
  F.ctrl.append(select,compare);
  const cue=h("p",{class:"scene-cue","aria-live":"polite"}),ask=h("p",{class:"predict"});
  const response=h("p",{class:"response","aria-live":"polite"}), controls=h("div",{class:"guess"});
  const pick=chips(controls,[["low","Too low"],["high","Too high"]],draft.answer??null,()=>{reference=false;update()},{label:"Predict the error"});
  const profile=h("div",{});
  const guard=h("p",{class:"guard"},"Cross-check altitude and visual glide guidance. Go around if you’re unsure of the approach.");
  const inset=rainInset(day);
  F.explainEl.append(cue,inset,ask,controls,response,profile,guard);
  F.explainEl.style.display="block";
  let reference=draft.reference??false;
  function feedback(){
    const v=illusions[select.value],right=v.error===pick.value;
    response.replaceChildren();
    if(pick.value)response.append(h("strong",{},(right?"Yes. The risk is a ":"Watch for a ")+v.error+" approach. "),v.why);
    profile.replaceChildren();
    if(pick.value)profile.append(consequence(select.value));
    response.hidden=guard.hidden=profile.hidden=!pick.value;
  }
  function draw(){
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H||!ctx)return;
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    ctx.scale(canvas.width/W,canvas.height/H);
    paint(ctx,W,H,reference?"reference":select.value,lit());
    if(showWidths())widths(ctx,W,H,select.value,reference);
  }
  // Keep the reference in the same light as the condition it is compared with.
  function lit(){return day&&!nightOnly(select.value)}
  function showWidths(){return pick.value&&(select.value==="narrow"||select.value==="wide")}
  function update(){
    const scene=reference?"Reference runway, level and 100 feet wide, with visible ground "+(lit()?"detail.":"lights."):
      showWidths()?"The near end is "+(select.value==="narrow"?"60":"150")+" ft wide. Your usual runway is 100 ft wide.":illusions[select.value].cue;
    canvas.setAttribute("aria-label",scene+" The airplane is at the same height and distance from the runway in both views.");
    cue.textContent=scene;
    inset.toggleAttribute("hidden",reference||select.value!=="rain");
    compare.textContent=reference?"Return":"Compare";
    compare.setAttribute("aria-label",reference?"Return to changed view":"Compare with reference runway");
    F.corner("tr",reference?"Reference":day?(lit()?"Daylight · same position":"Night · same position"):"Same position");
    const condition=illusions[select.value].label.toLowerCase();
    ask.textContent=reference?"The airplane hasn’t moved. What’s the risk back in the "+condition+" view?":"If you followed this impression, where could you end up?";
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
