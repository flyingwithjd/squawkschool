// FL8 · AFH 6 & 9, private pilot ACS IV.A–F. Illustrative profiles.
// Coordinates are normalized to make the changes in slope easy to compare.
// No distances, obstacle margins or airspeeds are derived from this drawing.
import { frame, chips } from "./base.js?v=125d15fa20";
import { h, s, reduced } from "../core/util.js?v=125d15fa20";

const skyhawk=new URL("../../assets/skyhawk-small.png",import.meta.url).href;
const steps={
  "to-normal":[
    ["Ground roll","Apply power smoothly. Check power, engine indications and airspeed. Use rudder to stay on the centerline."],
    ["Rotation","At the handbook speed raise the nose smoothly. Let the airplane lift off."],
    ["Initial climb","Check the climb speed and correct for drift. Use the published target or best rate if none is given."],
    ["Climb out","Maintain the target speed and clear obstacles. Follow the departure plan and the airplane’s guidance on flaps."]
  ],
  "to-short":[
    ["Use the runway","Verify distance, configuration and obstacles. Apply the handbook short-field technique and confirm takeoff power."],
    ["Lift off","Rotate at the recommended airspeed. Pulling the airplane off early can cost you climb performance."],
    ["Clear the obstacle","Use the published obstacle clearance speed or best angle as applicable. Hold it until clear. The ACS uses 50 ft for a simulated obstacle."],
    ["Accelerate","Once clear, lower the pitch smoothly to accelerate to best rate. Retract flaps as the handbook directs."]
  ],
  "to-soft":[
    ["Protect the nosewheel","Use the recommended configuration. Keep the weight off the nosewheel as power increases."],
    ["Lift off early","The wings can carry the airplane before it has enough speed to climb safely away from the surface."],
    ["Stay in ground effect","Lower the nose enough to accelerate just above the surface. Trying to climb too early can make the airplane settle."],
    ["Climb out","Once you have the appropriate climb speed, climb out of ground effect. Use the handbook for configuration changes."]
  ],
  "ld-normal":[
    ["Check stability","By 500 ft above the airport in visual conditions, check configuration, speed and flight path. Go around if unstable."],
    ["Pick the aiming point","Watch for a point that stays fixed in the windshield. The extended approach path meets the runway there."],
    ["Round out","Look farther ahead. Raise the nose smoothly to reduce the descent rate. The airplane travels beyond the aiming point."],
    ["Touch down","Touch down on the main wheels, aligned with no drift. The normal landing standard is on the specified point or up to 400 ft beyond it."]
  ],
  "ld-short":[
    ["Plan the arrival","Check landing distance and obstacles. Establish the handbook short-field approach speed and configuration."],
    ["Clear the obstacle","Use coordinated pitch and power to hold the path. If you cannot stay stabilized, go around."],
    ["Limit float","Excess speed uses runway. Avoid trying to force the wheels down. Go around if you cannot land within the planned limits."],
    ["Touch down","The short-field standard is on the specified point or up to 200 ft beyond it. Follow the handbook for braking and configuration."]
  ],
  "ld-soft":[
    ["Set up","Use a stabilized approach and the handbook landing configuration. Plan how to keep the nosewheel light."],
    ["Approach","Keep a steady path and speed. Aircraft control and a gentle touchdown take priority over a precise spot."],
    ["Reduce the sink rate","Hold the airplane just above the surface. Use pitch and power as appropriate to keep the rate of descent low."],
    ["Touch down gently","Land on the main wheels with minimal sink and no side drift. Keep the nosewheel light and avoid unnecessary braking."]
  ]
};

// Smooth step and its integral. Changing climb gradients meet with
// continuous slope and curvature, including the flare into the ground roll.
function ease(x,a,b) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
function ramp(x,a,b) {
  if(x<=a)return 0;
  if(x>=b)return x-(a+b)/2;
  const t=(x-a)/(b-a);
  return (b-a)*t*t*t*(1-t/2);
}
const landing={
  normal:{touch:.75,flare:.24},
  short:{touch:.69,flare:.20},
  soft:{touch:.81,flare:.36}
};
const pass={normal:"Normal",short:"Short-field",soft:"Soft-field"};
export function profile(phase,tech,x) {
  const soft=tech==="soft", short=tech==="short";
  if(phase==="ld"){
    const {touch,flare}=landing[tech], from=touch-flare, aim=touch-flare/2;
    const slope=(short ? .94 : .83)/aim;
    const height=slope*ramp(touch-x,0,flare);
    const pitch=(short?-2:0)+(short?10:8)*ease(x,from-.02,touch-.02)
      -(soft?2:8)*ease(x,touch+.035,touch+.19);
    const part=x<.30 ? 0 : x<from ? 1 : x<touch ? 2 : 3;
    return {height,pitch,part,aim,touch,slope};
  }
  if(soft){
    const height=.064*ease(x,.21,.34)+1.8*ramp(x,.55,.66);
    const pitch=2+7*ease(x,.02,.21)-7*ease(x,.24,.36)+10*ease(x,.53,.65);
    return {height,pitch,part:x<.17 ? 0 : x<.295 ? 1 : x<.55 ? 2 : 3};
  }
  const off=short ? .28 : .34;
  const height=short ? 1.92*ramp(x,off,.37)-1.01*ramp(x,.565,.69) : 1.3*ramp(x,off,.46);
  const pitch=(short?14:10)*ease(x,off-.095,off+.035)-(short?5:1)*ease(x,.565,.69);
  return {height,pitch,part:x<off-.085 ? 0 : x<off+.065 ? 1 : x<(short ? .565 : .64) ? 2 : 3};
}

// Start a takeoff at rest and decelerate on the landing roll. The slider
// tracks elapsed time so a pause and resume always preserve velocity.
export function progress(phase,t){
  if(t<=0 || t>=1)return t<=0 ? 0 : 1;
  if(phase==="to")return t<.46 ? t*t/(2*.46*.77) : (t-.23)/.77;
  return t<.8 ? t/.94 : (t-1.5*(t-.8)**2)/.94;
}
const amber="#ffb443", white="#f0f3f8", cool="#b7cbe3";
const set=(el,attrs)=>{for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);};
export function mount(host,opts={}){
  let phase=opts.phase||"to", tech=opts.tech||"normal";
  const F=frame(host,{cls:"fprof",heading:true,corners:{tl:"Flight path",tr:"Not to scale"}});
  const chart=s("svg",{role:"img",class:"full"},F.stage);
  const field=s("g",{},chart);
  const flown=s("path",{fill:"none",stroke:amber,"stroke-width":2.4,"stroke-linecap":"round",pathLength:1},chart);
  const craft=s("image",{href:skyhawk},chart);
  const play=h("button",{type:"button",class:"btn"},"Play");
  const seek=h("input",{type:"range",min:0,max:1000,value:0,step:1,"aria-label":"Flight profile"});
  const count=h("span",{"aria-hidden":"true",class:"fp-count"});
  const lead=h("h3"), msg=h("p");
  F.ctrl.append(h("div",{class:"path-time"},play,seek,count));
  const choices=h("div",{class:"fp-choices"});
  chips(choices,[["to","Takeoff"],["ld","Landing"]],phase,v=>{if(phase!==v){phase=v;reset();}},{label:"Phase"});
  chips(choices,[["normal","Normal"],["short","Short field"],["soft","Soft field"]],tech,v=>{if(tech!==v){tech=v;reset();}},{label:"Technique"});
  F.ctrl.append(choices);
  // Size the caption to the four phases, including at large text sizes.
  // Neither the controls nor the next paragraph should move as it plays.
  const note=h("div",{class:"fp-note"},h("div",{"aria-live":"polite","aria-atomic":"true"},lead,msg));
  F.explainEl.append(note,h("small",{},"AFH 6, 9 · ACS IV.A–F"));
  F.explainEl.style.display="block";

  let X,Y,scale,travel, key, stamp,raf=0,t=0, part=-1;
  const timeAtStep=[];
  function place(){
    const x=progress(phase,t);
    const {height,pitch,part:index}=profile(phase,tech,x);
    // The main tire contact point is fixed to the path during rotation.
    set(craft,{transform:`translate(${X(x)} ${Y(height)})rotate(${-pitch})scale(${-scale} ${scale})`});
    const i=Math.min(99,Math.floor(x*100)), d=travel[i]+(travel[i+1]-travel[i])*(x*100-i);
    flown.setAttribute("stroke-dasharray",`${d} 1`);
    seek.value=Math.round(t*1000);
    if(part!==index){
      part=index;
      const [label,text]=steps[key][part];
      lead.textContent=label;msg.textContent=text;
      count.textContent=(part+1)+" / 4";
      chart.setAttribute("aria-label",`${pass[tech]} ${phase==="ld"?"landing":"takeoff"}. ${label}. ${text} Heights exaggerated.`);
      seek.setAttribute("aria-valuetext",`Step ${part+1} of 4. ${label}`);
      buttonLabel();
    }
  }
  function draw(){
    const W=Math.max(246,F.stage.clientWidth), H=F.stage.clientHeight||235, ground=H-42;
    const next=phase+"-"+tech;
    if(key!==next){
      key=next;
      note.querySelectorAll(".fp-fit").forEach(n=>n.remove());
      for(const [title,copy] of steps[key]){
        note.append(h("div",{class:"fp-fit","aria-hidden":"true"},h("h3",{},title),h("p",{},copy)));
      }
    }
    const ld=phase==="ld",soft=tech==="soft",short=tech==="short";
    F.corner("tl",pass[tech]+(ld?" landing":" takeoff"));
    const iw=Math.min(W*.237,H*.42,140);
    scale=iw/360;
    const left=iw*.67+4, right=W-iw*.47-6;
    X=u=>left+(right-left)*u;
    Y=y=>ground-y*(ground-iw*.49-16);
    set(chart,{viewBox:`0 0 ${W} ${H}`});
    set(craft,{x:-130,y:-114,width:360,height:120});
    field.replaceChildren();
    function line(d,stroke,width=1,dash=""){
      return s("path",{d,fill:"none",stroke,"stroke-width":width,"stroke-dasharray":dash},field);
    }
    const text=(x,y,v,anchor="middle",color=cool)=>{
      s("text",{x,y,"font-size":W<450?12:14,"font-family":"var(--mono)","text-anchor":anchor,fill:color},field).textContent=v;
    };
    // Ground reference, runway markings, and a schematic obstacle.
    const begin=ld?X(short ? .475 : .435):7, end=ld?W-7:X(short ? .42 : .59);
    line(`M0 ${ground}H${W}`,"#667b90",1.3);
    for(let i=0;i<W;i+=21)line(`M${i} ${ground}l-9 9`,"#6a8b962f");
    s("rect",{x:begin,width:end-begin,y:ground,height:9,fill:soft?"#344b42":"#35475c"},field);
    line(`M${begin} ${ground}H${end}`,soft?"#87bb90":cool,1.5);
    if(!soft)line(`M${begin+3} ${ground+4.5}H${end-3}`,"#adbed7",1.4,"9 10");
    for(const x of [begin,end])line(`M${x} ${ground}v9`,white,2.25);
    if(short){
      const x=X(ld ? .29 : .53), y=Y(.155);
      s("path",{d:`M${x-6} ${ground}L${x} ${y}L${x+6} ${ground}Z`,stroke:cool,fill:"#1b2c43"},field);
      s("circle",{cx:x,cy:y-2,r:3,fill:"#ff8878"},field);
      if(!ld)text(x,ground+28,"Obstacle","start");
    }
    if(ld){
      const {aim,touch,slope}=profile(phase,tech,0), ax=X(aim), tx=X(touch);
      // Extend the unflared descent to its ground intercept. This is
      // distinct from the contact point farther along the runway.
      line(`M${X(.4)} ${Y((aim-.4)*slope)}L${ax} ${ground}`,cool,1.6,"4 4");
      line(`M${ax} ${ground-3}v25h-8`,cool,1.3);
      const nearEdge=tx+86>W;
      line(`M${tx} ${ground-3}`+(nearEdge?"v16":"v25h6"),amber,1.5);
      text(ax-12,ground+27,W<470?"Aim":"Aiming point","end");
      text(nearEdge?W-7:tx+9,ground+27,"Touchdown",nearEdge?"end":"start",amber);
    }else text((begin+end)/2,ground+28,soft?"Soft surface":"Runway");
    // Normalize the cumulative length of the plotted line, so the
    // highlighted part always stops at the wheels on a resized screen.
    let path="",last;
    travel=[0];
    for(let i=0;i<=100;i++){
      const x=i/100, xy=[X(x),Y(profile(phase,tech,x).height)];
      path+=(i?"L":"M")+xy.join(" ");
      if(last)travel.push(travel[i-1]+Math.hypot(xy[0]-last[0],xy[1]-last[1]));
      last=xy;
    }
    travel=travel.map(n=>n/travel[100]);
    line(path,"#ffd07f9c",2,"4 4");
    flown.setAttribute("d",path);
    timeAtStep.length=0;
    for(let n=0;n<=100;n++){
      const p=profile(phase,tech,progress(phase,n/100)).part;
      if(timeAtStep[p]==null)timeAtStep[p]=n/100;
    }
    // Step through the middle of each action in reduced motion. In
    // particular, show the nose coming up and the wheels touching down.
    for(let p=1;p<4;p++)timeAtStep[p]+=(p===3 ? .12 : .50)*((timeAtStep[p+1]??1)-timeAtStep[p]);
    place();
  }
  function buttonLabel(){
    play.textContent=raf?"Pause":t>=1?"Replay":reduced()&&part<3?"Step":reduced()?"Finish":t?"Resume":"Play";
  }
  function pause(){
    cancelAnimationFrame(raf);raf=0;stamp=0;buttonLabel();
  }
  function frameAt(now){
    if(stamp)t=Math.min(1,t+Math.min(80,now-stamp)/14500);
    stamp=now;
    place();
    if(t>=1)pause();
    else raf=requestAnimationFrame(frameAt);
  }
  function reset(){pause();t=0;part=-1;draw();}
  play.onclick=()=>{
    if(raf)return pause();
    if(t>=1){t=0;place();if(reduced())return;}
    if(reduced()){t=timeAtStep[part+1]??1;place();buttonLabel();return;}
    raf=requestAnimationFrame(frameAt);buttonLabel();
  };
  seek.oninput=()=>{pause();t=seek.valueAsNumber/1000;place();buttonLabel();};
  const playback=()=>{if(document.hidden && raf)pause();};
  document.addEventListener("visibilitychange",playback);
  const visibility=new IntersectionObserver(entries=>{
    if(!entries.at(-1).isIntersecting && raf)pause();
  });
  visibility.observe(F.stage);
  const resize=new ResizeObserver(draw);
  resize.observe(F.stage);
  F.on(()=>{document.removeEventListener("visibilitychange",playback);pause();visibility.disconnect();resize.disconnect();});
  draw();return F;
}
