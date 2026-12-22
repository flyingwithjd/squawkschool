import { revealInPlace } from "./reveal-in-place.js?v=c7741bf882";
import { h, s, shuffle } from "../core/util.js?v=c7741bf882";
import {paintNumber} from "./number-paint.js?v=c7741bf882";
import { hills,road,river,town,compassNorth } from "./map-ink.js?v=c7741bf882";
import { topPlane } from "./shapes.js?v=c7741bf882";
import { traffic, reports, positions } from "./call-map.js?v=c7741bf882";
import { lessonVoice } from "./lesson-voice.js?v=c7741bf882";

const gold = "#ffbf5f", ink = "#ebf3fd", muted = "#a7bbd2", blue = "#20354b";
const NS = "http://www.w3.org/2000/svg";
const title = name => name.charAt(0).toUpperCase() + name.slice(1);
const letter = i => "ABC"[i];
function draw(map,t,hidden,options,choose) {
  map.replaceChildren();
  const rect=(x,y,width,height,fill,rx=0)=>s("rect",{x,y,width,height,fill,rx},map);
  const path=(d,stroke,width=1,attrs={})=>s("path",{d,stroke,fill:"none","stroke-width":width,...attrs},map);
  const label=(x,y,msg,fill=ink,size=14,angle=0)=>{
    const node=s("text",{x,y,fill,"text-anchor":"middle","font-size":size,"font-weight":600,
      transform:`rotate(${angle} ${x} ${y})`},map);
    node.textContent=msg;
    return node;
  };
  // Field geometry is fixed in earth coordinates even when traffic reverses.
  rect(0,0,360,268,"#0c1522");
  for(let x=12;x<360;x+=24) path(`M${x} 0v268`,"#152437",.65);
  for(let y=14;y<268;y+=24) path(`M0 ${y}h360`,"#152437",.65);
  // Static landmarks keep their compass positions when runway or pattern
  // direction changes. Keep the approach ends clear of ground detail.
  s("g",{opacity:.43},map).innerHTML=hills(10,37,.68,28)+hills(325,227,.88,-30)+
    river("M5 278C-10 211 47 254 55 206S100 186 157 164Q196 145 236 173T310 169L367 155",2.6)+
    road("M198 -10L217 8H280L369 85",2)+road("M228 8L260 16 263 68H201V75",1.4)+town(281,10,.62,4);
  s("g",{},map).innerHTML=compassNorth(333,22,.87);
  // A parallel taxiway, apron and three small hangars on the north side.
  rect(147,73,70,26,blue,2);
  const taxi = "M109 126 V105 Q109 100 114 100 H246 Q251 100 251 105 V126 M196 124 V100";
  path(taxi,blue,9);
  path(taxi,"#d7ac59",1);
  for(const x of [109,196,251]){
    for(const y of [110,112]) rect(x-4,y,8,.95,"#f0c46d");
    for(const y of [114,116]) for(let j=-1;j<=1;j++) rect(x-1+j*3,y,2,.8,"#f0c46d");
    for(const dx of [-5,5]) s("circle",{cx:x+dx,cy:106,r:.9,fill:"#72a8f0"},map);
  }
  for(const x of [152,173,194]) {
    rect(x,76,17,11,"#53708e",.7);
    rect(x+1,77,15,4,"#2d4661");
    rect(x+1,82,15,4,"#182b3e");
    rect(x+5,89,7,1,"#94aac0");
  }
  rect(94,121,172,26,"#344b65",1);
  for(const y of [123,145]) path(`M95 ${y}H265`,muted,.8);
  path("M125 134H235",ink,1.2,{"stroke-dasharray":"9 5"});
  s("g",{},map).innerHTML=paintNumber("9",105,134,90,.21,ink)+paintNumber("27",255,134,-90,.21,ink);
  for(const x of [96,259]) for(const side of [-1,1]){
    for(let i=0;i<4;i++)rect(x,133.32+side*(2+i*2.15),5,1.36,ink);
    rect(x<180?130:223,132.6+6.7*side,7,2.8,ink);
  }
  for(let x=98;x<=262;x+=16)for(const y of [119,149])
    s("circle",{cx:x,cy:y,r:.95,fill:"#bcd5e6",opacity:.72},map);

  if (hidden) {
    map.setAttribute("aria-label","North-up diagram. Runway 9 lands east and Runway 27 lands west. Choose one of the three marked locations.");
    // The keyboard and screen reader equivalents are the labeled buttons.
    options.forEach(({X,Y},i)=>{
      const g=s("g",{class:"call-target","aria-hidden":"true"},map);
      s("circle",{cx:X,cy:Y,r:28,fill:"transparent"},g);
      s("circle",{cx:X,cy:Y,r:17,fill:"#172b42",stroke:"#a7cbec","stroke-width":1.4},g);
      g.append(label(X,Y+5,letter(i),ink,16));
      g.addEventListener("click",()=>choose(i));
    });
    return;
  }

  const {x,y,X,Y,track}=t;
  const transform=`translate(180 134) scale(${x} ${y}) translate(-180 -134)`;
  // One nominal turn radius gives tangent joins on all four corners.
  const circuit="M266 134 H294 Q318 134 318 110 V70 Q318 46 294 46 H66 Q42 46 42 70 V110 Q42 134 66 134 H94";
  path(circuit,"#7092b7",1.7,{transform,"stroke-dasharray":"5 4"});
  const segments = {crosswind:"M294 134 Q318 134 318 110 V70",downwind:"M277 46 H86",
    base:"M66 46 Q42 46 42 70 V110",final:"M42 110 Q42 134 66 134 H94"};
  path(segments[t.leg],gold,2.2,{transform,class:"call-highlight","stroke-linecap":"round",pathLength:1});
  for (const d of ["M282 130l6 4-6 4","M314 79l4-7 4 7","M238 42l-7 4 7 4","M38 100l4 7 4-7","M78 130l6 4-6 4"])
    path(d,"#bfdaef",1.9,{transform});
  const plane=s("g",{transform:`translate(${X} ${Y}) rotate(${track})`},map);
  s("circle",{cx:0,cy:0,r:24,fill:"#211e1a",stroke:gold,opacity:.96},plane);
  s("path",{d:"M-5 -17L0 -21L5 -17",stroke:gold,fill:"none","stroke-width":1.6,"stroke-linejoin":"round"},plane);
  topPlane(plane,{stroke:gold,w:14,fill:"#98662c"}).setAttribute("transform","scale(.046)");
  const captionY=y===1?208:37;
  label(180,captionY, `${title(t.leg)} · ${title(t.along)}bound`,gold,15);
  label(180,captionY+21, `${title(t.where)} of the field`,muted,14);
  map.setAttribute("aria-label", `North up. ${t.hand} traffic, Runway ${t.rwy}. ${title(t.leg)}, flying ${t.along} on the ${t.where} side.`);
}

export function mount(host,{find=false,draft={}}={}) {
  const panel=h("figure",{class:"call-exercise"});
  const heading=h("h3",{},find?"Where is the caller?":"Which side of the runway?");
  const header=h("div",{class:"call-head"},h("span",{class:"label"},find?"CTAF · position report":"Traffic pattern"),heading);
  const left=h("div",{class:"call-field"});
  const map=document.createElementNS(NS,"svg");
  map.setAttribute("viewBox","0 0 360 268");
  map.setAttribute("role","img");
  const controls=h("div",{class:"call-choices"});
  const spoken=h("p",{class:"call-script"});
  const feedback=h("div",{class:"call-response",role:"status"});
  const right=h("div",{class:"call-info"});
  let index=draft.index ?? 0, t=find ? reports[index] : draft.t ?? reports[0];
  let options=[], order=[], choice=null;
  const audio=lessonVoice(()=>t.text);
  const next=h("button",{type:"button",class:"btn call-next"},"Next call →");
  const headingHint=h("p",{class:"label call-source"}, "North up · not to scale");
  const callTitle=h("p",{class:"label call-number"});
  left.append(map,headingHint);
  if(find) right.append(callTitle,spoken,audio.el,controls,feedback,next);
  else right.append(controls,feedback,spoken,audio.el);
  panel.append(header,left,right);
  host.append(panel);

  function refresh(saved) {
    audio.stop();
    spoken.textContent=`“${t.text}”`;
    feedback.replaceChildren();
    if(find) {
      choice=null;
      const places=positions(t);
      order=saved || shuffle(places.map((_,i)=>i));
      options=order.map(i=>places[i]);
      next.hidden=true;
      callTitle.textContent=`Call ${index+1} of ${reports.length} · Find the plane`;
      controls.replaceChildren(...options.map((opt,i)=>h("button",{class:"call-location",type:"button",
        onclick:()=>choose(i)},h("b",{},letter(i)),title(opt.where))));
    } else {
      feedback.textContent=t.explanation;
    }
    draw(map,t,find,options,i=>choose(i,true));
  }
  function choose(i,fromMap=false) {
    if(choice!==null) return;
    choice=i;
    const correct=options.indexOf(t);
    const buttons=controls.querySelectorAll("button");
    for (const [j,b] of buttons.entries()) {
      b.setAttribute("aria-disabled","true");
      b.classList.toggle("located",j===correct);
      b.classList.toggle("misplaced",j===i&&i!==correct);
      if (j===correct) b.firstChild.textContent="✓";
      if (j===i&&i!==correct) b.firstChild.textContent="×";
    }
    draw(map,t,false);
    const start=correct===i?"You found it.":`Look ${t.where} of the field.`;
    feedback.append(h("strong",{},start+" "),document.createTextNode(t.explanation));
    next.hidden=false;
    // A map tap reveals the answer on the map itself. Keep it in view.
    if(!fromMap) revealInPlace(feedback, {focus:null, preview:true});
    next.textContent=index===reports.length-1?"Repeat calls":"Next call →";
  }
  if(find) {
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Caller location relative to the airport");
    next.addEventListener("click",()=>{
      index=(index+1)%reports.length;
      t=reports[index];
      refresh();
      (audio.el.hidden ? controls.querySelector("button") : audio.el.querySelector("button")).focus({preventScroll:true});
      if(left.getBoundingClientRect().top<0) revealInPlace(left, {focus:null});
    });
  } else {
    for(const [key,caption,items] of [
      ["rwy","Runway",[9,27]],["hand","Traffic",["left","right"]],
      ["leg","Leg",["crosswind","downwind","base","final"]]
    ]) {
      const group=h("div",{class:"call-switch",role:"group","aria-label":caption});
      for(const value of items) {
        const btn=h("button",{type:"button","aria-pressed":String(t[key]===value)},title(String(value)));
        btn.addEventListener("click",()=>{
          if(t[key]===value)return;
          const v={...t,[key]:value};
          t=traffic(v.rwy,v.hand,v.leg);
          for(const el of group.children) el.setAttribute("aria-pressed",String(el===btn));
          refresh();
        });
        group.append(btn);
      }
      controls.append(h("div",{class:"call-group"},h("span",{class:"label"},caption),group));
    }
  }
  panel.classList.toggle("is-find",find);
  refresh(draft.order);
  if(find && draft.choice!=null) choose(draft.choice,true);
  return {destroy(){
    Object.assign(draft,{index,t,order,choice});
    audio.destroy();
    panel.remove();
  }};
}
