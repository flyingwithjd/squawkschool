// Side elevation for AFH 9, figs. 9-35 and 9-36. The drawings compare the
// order of events. No height, time or pitch is a procedural threshold.
import {frame,loop,chips,svg} from "./base.js?v=c7741bf882";
import {h,s} from "../core/util.js?v=c7741bf882";
import {group,box,label,dot,line,path,poly,many,rad,ink,blue,dim,gold,red,arrow} from "./plot.js?v=c7741bf882";
import {pine,hangar,controlTower,ridges,edge,steel,metal,shadow} from "./drafting.js?v=c7741bf882";

const floor=169, pivot=218, base=48, mainR=6.55, noseR=5.45;
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(a,b,t){
  const x=clamp((t-a)/(b-a));
  return x*x*(3-2*x);
}
const arc=(t,a,b,h)=>{
  const u=clamp((t-a)/(b-a));
  return 4*h*u*(1-u);
};
const types=[
  ["light","Very slight"],["severe","Severe"],["nose","Porpoise"]
];
// Compare two responses to the same sharp initial contact. A very slight
// bounce has little pitch change and very different energy. Contact intervals
// have finite duration, so there is time to watch each strut take the load.
const events={
  severe:[
    [0,"Before contact","Watch the main wheels as the airplane sinks rapidly toward the runway."],
    [16,"Mains touch","The mains hit sharply. The tail keeps moving down, raising the nose. The sudden increase in angle of attack adds lift."],
    [24,"Back in the air","This bounce is severe. Start the go-around immediately. Apply full power, maintain direction and lower the raised nose to a safe climb attitude."],
    [47,"Settling again","Power is in, but it takes time to arrest the descent. Keep flying the go-around. Avoid pulling hard to stay off the pavement."],
    [62,"Mains touch again","Another main-wheel contact can happen while the airplane accelerates. Continue the go-around."],
    [72,"Climbing away","Protect airspeed and direction. Follow the airplane’s go-around procedure as you establish the climb."]
  ],
  nose:[
    [0,"Before contact","This example starts with the same sharp impact as Severe. Watch which end of the airplane moves down next."],
    [16,"Mains touch","The tail drops and the wing produces more lift. The airplane is about to leave the runway again."],
    [24,"Severe bounce","Go around now. The rest of this example shows the danger of trying to force the airplane back down."],
    [36,"Nose pushed down","The nosewheel is now descending faster than the mains. Watch its blue trace."],
    [62,"Front strut loaded","The nose strut takes the impact. The nose pitches back up, setting up a bigger oscillation."],
    [70,"Pitch reverses","An out-of-time correction can make the next impact worse. A severe or worsening porpoise calls for an immediate go-around."],
    [89,"Nose drops again","The nose swings down again. The nose gear can be damaged or collapse. Avoid chasing the runway with the controls."],
    [97,"Second nose strike","The growing oscillation is porpoising. Compare Severe to see how a go-around interrupts it."]
  ],
  light:[
    [0,"Before contact","Compare this gentle arrival with Severe. Look for a small change in the height of the wheels."],
    [16,"Mains touch","The mains touch first. The nose is slightly high and the pitch changes very little."],
    [24,"Small rebound","For a very slight bounce with little pitch change, a follow-up landing may be possible. If a safe landing is doubtful, go around."],
    [47,"Back to the mains","With a safe landing assured, smoothly maintain the landing attitude and cushion the return with sufficient power. Keep correcting for wind."],
    [62,"Mains settle","The main wheels carry the airplane again. The pilot keeps the nosewheel off until the airplane slows."],
    [80,"Lowering the nose","Lower the nosewheel gently while maintaining directional control."],
    [99,"Rollout","The nosewheel is down. Keep steering and correcting for any wind through the rollout."]
  ]
};
const keys=[0,18,39,64,100];
const modeName=Object.fromEntries(types);
export function bouncePose(mode,t) {
  const small=mode==="light", pushed=mode==="nose";
  const start=small?16:27;
  // The short gap at the start closes at impact, then follows an arc.
  const hard=2.6+6*ease(15,25,t);
  let pitch=small?3.4+ease(14,22,t)-.65*ease(40,61,t)-3.75*ease(80,99,t):
    hard-3.4*ease(25,47,t)+.9*ease(66,94,t);
  let gap=start*clamp((16-t)/16)+arc(t,23,62,small?4.3:26);
  if(pushed){
    pitch=hard-3.4*ease(25,47,t)-9.6*ease(34,62,t)+12*ease(63,78,t)-13.8*ease(80,98,t);
    gap+=arc(t,69,97,33);
  }else if(!small){
    const u=clamp((t-71)/29);
    gap+=45*u*(.3+.7*u);
  }
  // Project both circular contact patches using the same wheelbase as
  // the drawing. With negative pitch the nose tire becomes the lower one.
  const a=rad(pitch), delta=base*Math.sin(a)+(mainR-noseR)*(1-Math.cos(a));
  const main=gap+Math.max(0,-delta), nose=gap+Math.max(0,delta);
  const compression=arc(t,16,23,small ? .6 : 1.95)+(pushed?
    arc(t,62,69,2.05)+arc(t,97,103,2.45):arc(t,62,71,.75));
  const mainOn=main<1e-6, noseOn=nose<1e-6;
  // A tire spins up on contact, coasts between contacts, and remains
  // stationary when its axle has not yet reached the surface.
  const travel=t*9.5;
  const turn=(after,r)=>Math.max(0,t-after)*9.5/r*180/Math.PI;
  return {main,nose,pitch,mainOn,noseOn,compression,travel,
    mainX:pivot,mainY:floor-mainR-main, noseX:pivot+base*Math.cos(a)+(mainR-noseR)*Math.sin(a),noseY:floor-noseR-nose,
    mainTurn:turn(16,mainR),noseTurn:mode==="severe"?0:turn(pushed?62:99,noseR)};
}

// Original Skyhawk side drawing. Coordinates are relative to the main
// axle. The separate oleo, fork, hubs and tires move at contact.
const body=()=>{
  const seam="#6585a2", skin="#17283a", glass="#0a1b2d";
  const tail=path("M-158 -37L-153 -71L-139 -71L-108 -41L-96 -37Z",metal,1.12,skin)+
    path("M-158 -37L-153 -71L-145 -71L-146 -38Z",gold,.95,"#433a29")+
    path("M-141 -68L-113 -43M-139 -70L-130 -70M-149 -71V-74",steel,.85)+
    many(7,i=>line(-152-i*.6,-68+4.2*i,-145.5-i*.04,-68+4.2*i,steel,.56))+
    many(5,i=>line(-145,-66+i*5,-135+i*5,-66+i*5,seam,.55))+
    dot(-151,-72,1.3,red);
  const hull=path("M-159 -40L-73 -41Q-52 -41 -43 -47L-24 -57L14 -56Q20 -54 27 -45L40 -39L67 -36Q75 -35 77 -30L77 -22Q75 -17 67 -16L30 -12L-20 -12L-69 -20L-146 -34L-159 -36Z",metal,1.13,skin)+
    path("M-128 -34L-65 -28L-14 -19H26L70 -23M-56 -38L-25 -52L10 -52L25 -38Z",seam,.7)+
    path("M-69 -27L-14 -17H33L68 -22L32 -19L-14 -19Z",seam,.75,"#365064")+
    path("M-98 -33L-59 -30L-11 -22H27L67 -24",steel,.75)+
    path("M-43 -44L-26 -51L-28 -38L-50 -39Z M-23 -51H-7V-38H-25Z M-4 -51H10L17 -38H-4Z M14 -51Q18 -50 26 -39H20Z",dim,.9,glass)+
    path("M-10 -50L-19 -39H-15L-6 -49M1 -50L-3 -44V-39L6 -50Z",edge,.4,"#284761")+
    path("M-6 -55V-15H24V-37L14 -54M-27 -55L-29 -35V-14M-55 -41V-19M-79 -41V-23M-118 -41V-29M29 -39V-12M44 -38V-13M66 -36V-16",steel,.72)+
    path("M-2 -35H3M-50 -60L-53 -48M-62 -49L-61 -41",dim,.85)+
    path("M33 -34H67M70 -31V-27H76M28 -20H49L65 -22",dim,.8)+
    many(5,i=>line(49+i*2.8,-30,48+i*2.8,-25,steel,.75));
  const wing=path("M-22 -55Q4 -66 22 -57Q29 -53 16 -51Q5 -50 -22 -55Z",metal,1.1,"#2d4761")+
    many(4,k=>path(`M-17 ${-55+k*.47}Q12 ${-61+k*1.2} 22 -55`,steel,.62))+
    path("M-20 -55L-36 -49L-20 -51L-14 -53Z",gold,.95,"#513e24")+
    path("M3 -52L13 -14H16L5 -52Z",metal,.85,"#536e85")+
    line(-8,-63,-1,-63,steel,.8);
  const elevator=path("M-156 -41L-118 -42L-112 -40L-146 -38L-158 -39Z",dim,.9,"#233952")+
    path("M-157 -41H-143L-144 -38H-157Z",gold,.9,"#554327");
  return tail+hull+elevator+wing+
    path("M77 -33Q91 -29 77 -24Z",metal,1,"#324860")+
    '<ellipse cx="77" cy="-29" rx="1.7" ry="25" fill="#bfdefc" fill-opacity=".15" stroke="#7d9ab6" stroke-width=".6"/>'+
    path("M77 -54V-50M77 -8V-4",gold,1.4);
};
function tire(r){
  return dot(0,0,r-.51,"#060d16",metal,1.02)+dot(0,0,r*.63,"#17283b",edge,.8)+
    dot(0,0,r*.38,"#344c68",dim,.76)+dot(0,0,1,ink)+
    line(.64*r,0,.83*r,0,gold,1.2);
}

// Three parallax layers. Clip at the view, never create scenery per frame.
function field(){
  const grove=many(54,i=>pine(8*i,146,.28+.37*(1+Math.sin(i*2.7))/2,"#294860","#142636"));
  return '<g class="far-field" opacity=".78">'+group(ridges(132,38),0,0,0,1.12)+grove+'</g>'+
    box(0,145,400,19,"#182f3b","none",0)+
    '<g class="field-edge" opacity=".75">'+many(3,j=>group(
      hangar(2,148,.73)+hangar(29,148,.89)+hangar(60,148,.66)+controlTower(100,148,.28)+
      hangar(154,148,.54)+
      many(16,i=>pine(186+9*i,148,.46+.49*(i%5)/5,"#2f4c61","#142936")),j*341,0))+'</g>'+
    box(0,155,400,49,"#1a2738","none",0)+line(0,155,400,155,edge,1)+line(0,157,400,157,steel,1.2)+
    line(0,194,400,194,steel,1.2)+
    '<g class="paving">'+many(5,i=>group(
      path("M0 158L0 194M66 158L66 194M132 158L132 194M198 158L198 194M264 158L264 194","#101e30",.95)+
      box(8,174,167,2.6,"#566d85","none",.3)+
      many(2,j=>group(line(0,149,0,155,steel,1.4)+dot(0,149,1.75,"#f7e5b4")+dot(0,149,5,"#fbe19d19"),j*165+54,0))+
      many(18,k=>path(`M${(k*59)%310} ${160+(k*17)%30}h${3+k%8}`,k%2?"#324054":"#111e31",.58)),
      i*330,0))+'</g>';
}
function wheelTrail(mode){
  // Split strips share a scale, a timeline and the actual contact test.
  // The two lines would largely cover each other on a single graph.
  const poses=Array.from({length:301},(_,i)=>bouncePose(mode,i/3));
  return ["main","nose"].map((gear,i)=>{
    const c=i?blue:gold,y=232+i*36;
    const curve=poly(poses.map((q,n)=>[94+.96*n,y-.49*q[gear]]));
    let contact="";
    for(const [n,q] of poses.entries()){
      if(!q[gear+"On"])continue;
      if(!poses[n-1]?.[gear+"On"])contact+=`M${94+.96*n} ${y}`;
      if(!poses[n+1]?.[gear+"On"])contact+=`H${94+.96*n}`;
    }
    return label(13,y-5,i?"Nose":"Mains",c,"start",15)+
      path(`M94 ${y}H382`,steel,.86)+path(curve+`L382 ${y}H94Z`,"none",0,c+"18")+
      path(curve,c,1.65)+(contact?path(contact,c,4):"");
  }).join("");
}

function drawScene(stage,teaching) {
  const art=svg(stage,"0 0 400 282");
  const make=(cls,html,attrs={})=>{
    const node=s("g",{class:cls,...attrs},art);
    node.innerHTML=html;
    return node;
  };
  const fieldLayer=make("landscape",box(0,0,400,282,"#0b1522","none",0)+
    many(11,i=>line(i*38+10,0,i*38+10,145,"#142338",.78))+
    many(5,i=>line(0,i*28+18,400,i*28+18,"#142338",.78))+field());
  const near=fieldLayer.querySelector(".paving"), middle=fieldLayer.querySelector(".field-edge");
  const under=s("ellipse",{cx:pivot-9,cy:floor+1,ry:3,fill:"#020911"},art);
  const tail=make("tail-drop",path("M52 81Q31 102 44 135",gold,1.65)+
    path("M37 132L45 139L47 128Z",gold,1,gold)+label(57,75,"Tail drops",gold,"start",14));
  const shove=make("pitch-down",arrow(324,100,324,137,red,1.9,7)+
    label(340,86,"Nose down",red,"middle",14));
  const plane=make("airframe",body());
  const mainLeg=make("main-leg",path("M0 0L3 -16L7 -16L2 0Z",metal,.9,"#567592")+
    path("M-1 -15Q-4 -7 0 -2",steel,.84));
  const noseLeg=make("nose-leg",path("M-2 -15H2V-6H-2Z",metal,1,"#45607c")+
    path("M0 -6V-2",ink,2.1));
  const main=make("main-wheel",tire(mainR));
  const nose=make("nose-wheel",tire(noseR));
  const fork=make("fork",path("M-1 -6H1V0Q0 2 -1 0Z",metal,.81,"#496782")+dot(0,0,.78,ink));
  const marks=[gold,blue].map(c=>make("contact",dot(0,0,9,c+"1c")+
    line(-9,0,9,0,c,2)+dot(0,0,2.3,c)));
  const deck=make("phase",line(12,37,388,37,"#293d54")+
    box(0,201,400,81,"#0b1420","none",0)+line(0,201,400,201,edge,.93));
  const title=s("text",{x:14,y:24,"font-size":15,"font-weight":650,fill:ink},deck);
  const load=s("text",{x:386,y:24,"font-size":14,"text-anchor":"end"},deck);
  const timeline=make("wheel-trail","");
  const cursor=make("now",line(0,206,0,275,"#8aa7c7",1.15,"2 3"));
  const pins=[gold,blue].map(c=>s("circle",{r:3.75,fill:c,stroke:shadow,"stroke-width":1.4},cursor));
  const statuses=[gold,blue].map((c,i)=>make("contact-tag",
    box(66,217+i*36,16,16,c,"none",8)+path(`M70 ${225+i*36}l3 3 5 -6`,shadow,1.8)));
  const move=(el,x,y,r=0)=>el.setAttribute("transform",`translate(${x} ${y}) rotate(${r})`);
  let drawn;
  return (mode,t,step)=>{
    const changed=drawn!==mode;
    if(changed){
      timeline.innerHTML=wheelTrail(mode);
      drawn=mode;
    }
    const q=bouncePose(mode,t);
    tail.setAttribute("visibility",mode!=="light"&&t>=16&&t<=25?"visible":"hidden");
    shove.setAttribute("visibility",mode==="nose"&&(t>=36&&t<62||t>=89&&t<97)?"visible":"hidden");
    move(near,-q.travel,0);
    move(middle,-.21*q.travel,0);
    under.setAttribute("rx",Math.max(45,85-q.main*.4));
    under.setAttribute("opacity",.66/(1+q.main*.05));
    const offset=.4*q.compression;
    move(plane,pivot,q.mainY+q.compression,-q.pitch);
    // Keep the axle centers fixed as the struts shorten.
    move(mainLeg,pivot,q.mainY,-q.pitch+offset);
    move(noseLeg,q.noseX,q.noseY,-q.pitch);
    move(main,pivot,q.mainY,q.mainTurn);
    move(nose,q.noseX,q.noseY,q.noseTurn);
    move(fork,q.noseX,q.noseY,-q.pitch);
    const touch=q.mainOn?(q.noseOn?"All down":"Mains only"):q.noseOn?"Nose first":"Airborne";
    const phase=events[mode][step][1];
    for(const [i,mark] of marks.entries()){
      const on=i?q.noseOn:q.mainOn;
      mark.setAttribute("visibility",on?"visible":"hidden");
      statuses[i].setAttribute("visibility",on?"visible":"hidden");
      move(mark,i?q.noseX:pivot,floor);
      pins[i].setAttribute("cy",232+i*36-.49*(i?q.nose:q.main));
    }
    move(cursor,94+2.88*t,0);
    if(changed||title.textContent!==phase || load.textContent!==touch){
      title.textContent=phase;
      load.textContent=touch;
      load.setAttribute("fill",q.noseOn&&!q.mainOn?red:q.mainOn?gold:blue);
      const desc=modeName[mode]+" · "+phase+". "+touch+".";
      art.setAttribute("aria-label",teaching?desc:desc+" "+events[mode][step][2]);
    }
  };
}

export function mount(host,opts={}){
  const F=frame(host,{cls:"bounce"});
  const draft=opts.draft||{};
  let mode=draft.mode||"severe", t=draft.t??18, active=false, lastPhase="", currentStop;
  const draw=drawScene(F.stage,opts.teaching);
  let firstPlay=draft.t==null;
  chips(F.ctrl,types,mode,v=>{
    pause();
    mode=v;
    render();
  },{label:"Bounce comparison"});
  const readout=h("p",{class:"bounce-read"});
  const scrub=h("input",{type:"range",min:0,max:100,step:1,value:t,"aria-label":"Landing sequence"});
  const play=h("button",{type:"button",class:"btn"},"Play");
  const controls=h("div",{class:"bounce-play"},play,scrub);
  const stops=h("div",{class:"bounce-jump",role:"group","aria-label":"Move to a moment"});
  const labels=["Start","Impact","Rebound","Return","End"];
  for (const [i,name] of labels.entries()){
    const button=h("button",{type:"button","aria-label":name,onclick:()=>seek(keys[i])},name);
    if(i===0||i===4) {
      button.title=name;
      button.innerHTML=`<svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true">
        <path transform="${i?"translate(20 0) scale(-1 1)":""}" d="M4 4v12M16 4l-8 6 8 6Z"/></svg>`;
    }
    stops.append(button);
  }
  F.ctrl.append(controls,stops);
  F.explainEl.style.display="";
  F.explainEl.append(readout,h("p",{class:"bounce-hint"},"Each trace shows wheel height. A thick line marks contact. Drag to compare in slow motion. ",
    h("span",{class:"src"},"AFH 9 · Figs. 9-35, 9-36")));
  function render(){
    const step=events[mode].findLastIndex(([at])=>at<=t);
    draw(mode,t,step);
    draft.mode=mode;
    draft.t=t;
    const value=Math.floor(t);
    if(+scrub.value!==value)scrub.value=value;
    const [at,name,why]=events[mode][step];
    if(lastPhase!==mode+at){
      lastPhase=mode+at;
      readout.textContent=why;
      scrub.setAttribute("aria-valuetext",name);
    }
    const target=step===0?0:t<24?1:t<62?2:t<97?3:4;
    if(currentStop!==target){
      currentStop=target;
      for (const [i,b] of Array.from(stops.children).entries()){
        if(i===target)b.setAttribute("aria-current","step");
        else b.removeAttribute("aria-current");
      }
    }
  }
  function pause(){
    active=false;
    driver.stop();
    play.textContent=t===100?"Replay":"Play";
  }
  function seek(x){
    firstPlay=false;
    t=x;
    pause();
    render();
  }
  const driver=loop(F,(_,ms)=>{
    t=Math.min(100,t+ms/108);
    render();
    if(t>=100){pause();return false;}
  },{always:true});
  driver.stop();
  scrub.oninput=()=>seek(+scrub.value);
  play.onclick=()=>{
    if(active)return pause();
    if(t>=100||firstPlay)t=0;
    firstPlay=false;
    play.textContent="Pause";
    active=true;
    driver.start();
  };
  render();
  if(t>=100)play.textContent="Replay";
  return {destroy:()=>F.destroy()};
}
