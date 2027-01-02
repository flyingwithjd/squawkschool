// Energy state map after AFH 4, Figures 4-8, 4-11 and 4-12.
// Throttle moves across lines of equal total energy; elevator moves along them.
import { ink, dim, muted, fine, gold, blue, green, red, bg, line, path, box, dot, label, arrow, tick, choice, trial } from "./plot.js?v=c2f8d58401";

const L=34, R=354, T=6, B=214, CX=(L+R)/2, CY=(T+B)/2;
const reach=(v,a,b)=>Math.sign(v)*[0,a,b,b+10][Math.min(3,Math.abs(v))];
const X=v=>CX+reach(v,80,136), Y=v=>CY-reach(v,52,86);
const tint=e=>e>0?blue:e<0?red:green;

const states=[
  {name:"Low/slow",words:"low and slow",s:-1,a:-1,fix:[1,0],
    look:"Altitude and speed are both short, so total energy is low. This is a total energy error.",
    done:"More throttle restores the missing total energy. Use the elevator to let speed build first, then climb.",
    both:"More throttle restores total energy. Easing forward first sends it into speed, then you climb back to target."},
  {name:"High/fast",words:"high and fast",s:1,a:1,fix:[-1,0],
    look:"Altitude and speed are both excessive, so total energy is high. This is a total energy error.",
    done:"Less throttle sheds the excess total energy. Use the elevator to let speed bleed off first, then descend.",
    both:"Less throttle sheds excess total energy. Easing back first bleeds off speed, then you descend back to target."},
  {name:"High/slow",words:"high and slow",s:-1,a:1,fix:[0,-1],
    look:"Too much of your energy is stored as altitude and too little as speed. This is a distribution error.",
    done:"Pushing forward trades the extra altitude for speed. Total energy stays the same, so the throttle can stay put."},
  {name:"Low/fast",words:"low and fast",s:1,a:-1,fix:[0,1],
    look:"Too much of your energy is stored as speed and too little as altitude. This is a distribution error.",
    done:"Pulling back trades the extra speed for altitude. Total energy stays the same, so the throttle can stay put."},
];
// High states first, then low.
const order=[2,1,0,3].map(i=>states[i]);
const thr=[0,1,-1], elv=[0,1,-1];

function where(s,a){
  const alt=a>1?"much too high":a>0?"high":a<-1?"much too low":a<0?"low":"";
  const spd=s>1?"much too fast":s>0?"fast":s<-1?"much too slow":s<0?"slow":"";
  if(!alt&&!spd) return "on target";
  if(!alt) return spd+", on altitude";
  if(!spd) return alt+", on speed";
  return alt+" and "+spd;
}
const energy=e=>e>0?"too much":e<0?"too little":"right amount";

function base(colored=true){
  const xs=[L,CX-40,CX+40,R], ys=[T,CY-26,CY+26,B];
  let g="";
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const e=(c-1)+(1-r);
    g+=box(xs[c]+1,ys[r]+1,xs[c+1]-xs[c]-2,ys[r+1]-ys[r]-2,colored?tint(e)+(Math.abs(e)>1?"30":"1c"):"#13202f","none",3);
  }
  g+=line(CX,T,CX,B,fine,1.5)+line(L,CY,R,CY,fine,1.5);
  g+=`<g transform="translate(22 ${CY}) rotate(-90)">${label(-104,0,"← Low",dim,"start",13)+label(0,0,"ALTITUDE",dim,"middle",13)+label(104,0,"High →",dim,"end",13)}</g>`;
  g+=label(L,B+19,"← Slower",dim,"start",13)+label(CX,B+19,"AIRSPEED",dim,"middle",13)+label(R,B+19,"Faster →",dim,"end",13);
  return g;
}
// Equal-energy line through the target, joining the high-slow and low-fast corners.
const iso=()=>line(X(-1)-32,Y(1)-21,X(1)+32,Y(-1)+21,green+"88",1.5,"4 6");
const target=()=>dot(CX,CY,13,bg,green,2)+dot(CX,CY,4,green);

function footer(e,pre){
  return label(L,264,pre,dim,"start",14)+label(R,264,energy(e),tint(e),"end",14);
}

function explain(st,t,e){
  const [ft,fe]=st.fix;
  const bits=[];
  if(t) bits.push(t>0?"Adding throttle raises total energy.":"Reducing throttle lowers total energy.");
  if(e) bits.push(e>0?"Pulling back trades speed for altitude.":"Pushing forward trades altitude for speed.");
  const need=ft&&t===ft?"The throttle change was right. Use the elevator to share it between altitude and speed.":
    ft?(ft>0?"You need more total energy, which comes from the throttle.":"You need less total energy, so reduce throttle."):
    (fe>0?"Your total energy was fine. Trade speed for altitude with back pressure.":"Your total energy was fine. Trade altitude for speed with forward pressure.");
  let warn="";
  if(st.a<0&&st.s<0&&e>0&&t<=0) warn=" Pulling back here spends speed you don’t have and moves you toward a stall.";
  else if(st.a>0&&st.s>0&&e<0&&t>=0) warn=" Diving here only turns extra height into extra speed.";
  return bits.join(" ")+warn+" "+need;
}

function scene({st,th,el}){
  const S=order[st], t=thr[th], e=elv[el];
  // Figure 4-12 pairs the throttle change with opposite elevator: speed first, then altitude.
  const ft=S.fix[0], both=!!ft&&t===ft&&e===-ft;
  const s=both?0:S.s+t-e, a=both?0:S.a+t+e, moved=!!(t||e), ok=!s&&!a;
  const x0=X(S.s), y0=Y(S.a), x1=X(s), y1=Y(a);
  let art=base()+iso()+target();
  if(moved){
    const c=ok?green:red, d=Math.hypot(x1-x0,y1-y0), k=(d-(ok?15:10))/d;
    art+=dot(x0,y0,7,bg,gold,2);
    if(both){
      const r=12, dx=Math.sign(x1-x0), dy=Math.sign(y1-y0);
      art+=path(`M${x0} ${y0}H${x1-dx*r}Q${x1} ${y0} ${x1} ${y0+dy*r}`,c,3)+arrow(x1,y0+dy*r,x1,y1-dy*15,c,3,10);
    } else art+=arrow(x0,y0,x0+(x1-x0)*k,y0+(y1-y0)*k,c,3,10);
    art+=ok?dot(x1,y1,6,gold):tick(x1,y1,8,red);
  } else art+=tick(x0,y0,9,gold);
  art+=footer(s+a,moved?"Total energy now":"Total energy");
  const desc=`Energy map. Start: ${S.words}.`+(moved?` After the correction: ${where(s,a)}.`:"")+` Total energy: ${energy(s+a)}.`;
  if(!moved) return {art,desc,title:`${S.words[0].toUpperCase()+S.words.slice(1)}: ${S.fix[0]?"total energy error":"distribution error"}`,why:S.look+" Try a throttle or elevator input."};
  if(ok) return {art,desc,title:"Back on target",why:(both?S.both:S.done)+" Once there, reset power and trim."};
  const w=where(s,a);
  return {art,desc,title:"Now "+w,why:explain(S,t,e)};
}

// Practice cases show instrument readings, so the student diagnoses the state.
function gauges(alt,dAlt,spd,dSpd,note){
  const card=(x,k,v,tg,u)=>box(x,14,164,128,"#13202f",muted,8)+label(x+82,40,k,dim,"middle",13)+
    label(x+82,78,v,ink,"middle",24)+label(x+82,102,u,dim,"middle",13)+label(x+82,128,"Target "+tg,gold,"middle",13);
  return card(10,"ALTITUDE",alt.toLocaleString("en-US"),(alt-dAlt).toLocaleString("en-US"),"feet")+
    card(186,"AIRSPEED",String(spd),String(spd-dSpd),"knots")+
    label(180,176,note,dim,"middle",14);
}
const gdesc=(alt,dAlt,spd,dSpd,note)=>`${note}. Altitude ${alt} feet, target ${alt-dAlt}. Airspeed ${spd} knots, target ${spd-dSpd}.`;

const cases=[
  [[3350,-150,82,-8,"Level cruise"],"What kind of energy error is this, and what fixes it?","Too little total energy: add throttle",
    "Altitude and speed are both below target, so the airplane is short of total energy.",
    ["A distribution error: pull back","Pulling back would cost even more speed."],["Too much total energy: reduce throttle","Both readings are below target, which means too little energy."]],
  [[4620,120,104,9,"Level cruise"],"Which correction returns you to both targets?","Reduce throttle",
    "High and fast means excess total energy. Less throttle lets it drain away.",
    ["Push forward, throttle unchanged","That trades height for even more speed."],["Pull back, throttle unchanged","That trades speed for even more height."]],
  [[2650,150,78,-8,"Level flight"],"How do you correct both readings at once?","Push forward, keep the throttle set",
    "High and slow is a distribution error. Trade the extra altitude for speed.",
    ["Add throttle, hold altitude","That fixes speed but leaves you high with excess energy."],["Reduce throttle, hold speed","That fixes altitude but leaves you slow."]],
  [[5380,-120,108,8,"Level cruise"],"How do you correct both readings at once?","Pull back, keep the throttle set",
    "Low and fast is a distribution error. Trade the extra speed for altitude.",
    ["Add throttle, hold speed","That regains altitude but leaves you fast."],["Reduce throttle, hold altitude","That fixes speed but leaves you low."]],
  [[3880,-120,90,0,"Level cruise"],"You want the altitude back without changing speed. What do you do?","Add throttle and ease back",
    "The throttle supplies the energy and the elevator directs it into altitude.",
    ["Ease back, throttle unchanged","You would climb briefly and lose speed."],["Add throttle, hold pitch fixed","Much of the added energy would go into speed."]],
  [[4000,0,100,10,"Level cruise"],"You want to slow down without changing altitude. What do you do?","Reduce throttle and ease back",
    "Less throttle removes energy, and gradual back pressure holds altitude as you slow.",
    ["Ease back, throttle unchanged","You would slow down and climb."],["Reduce throttle and push forward","Pushing forward would start a descent."]],
  [[3400,-100,52,-13,"Very slow, with height to spare"],"Drag is so high that even full throttle leaves no surplus energy. What comes first?","Lower the nose to gain speed",
    "Very slow, induced drag can absorb all available power. Keep full throttle in and lower the nose. That cuts drag so the airplane can accelerate and then climb.",
    ["Pull back to stop the sink","That adds drag and deepens the sink."],["Hold this attitude and wait","Waiting leaves drag too high for the engine to overcome."]],
];

export default {
  name:"Energy state map",
  source:"AFH 4 · Simplified map. Practice readings are examples.",
  height:272,
  controls:[
    choice("st","Where you are",order.map(s=>s.name),2),
    choice("th","Throttle",["Hold","More","Less"]),
    choice("el","Elevator",["Hold","Pull","Push"]),
  ],
  scene,
  check(n){
    const [g,ask,ans,why,...wrong]=cases[n%cases.length];
    return {...trial(gauges(...g),gdesc(...g),ask,ans,why,...wrong),height:190};
  },
};
