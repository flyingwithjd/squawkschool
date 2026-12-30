import { revealInPlace } from "./reveal-in-place.js?v=4b124b0b31";
import { h, s, shuffle } from "../core/util.js?v=4b124b0b31";
import { caller, circuit, fieldBase } from "./traffic-map.js?v=4b124b0b31";
import { traffic, reports, positions, fieldScale } from "./call-map.js?v=4b124b0b31";
import { lessonVoice } from "./lesson-voice.js?v=4b124b0b31";

const gold = "#ffbf5f", ink = "#ebf3fd", muted = "#a7bbd2";
const NS = "http://www.w3.org/2000/svg";
const title = name => name.charAt(0).toUpperCase() + name.slice(1);
const letter = i => "ABC"[i];
function draw(map,t,hidden,options,choose) {
  map.replaceChildren();
  const path=(d,stroke,width=1,attrs={})=>s("path",{d,stroke,fill:"none","stroke-width":width,...attrs},map);
  const label=(x,y,msg,fill=ink,size=14,angle=0)=>{
    const node=s("text",{x,y,fill,"text-anchor":"middle","font-size":size,"font-weight":600,
      transform:`rotate(${angle} ${x} ${y})`},map);
    node.textContent=msg;
    return node;
  };
  const field=t.vertical ? `translate(180 134) rotate(90) scale(${fieldScale}) translate(-180 -134)` : "";
  fieldBase(map,22,field);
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
  const transform=`${field} translate(180 134) scale(${x} ${y}) translate(-180 -134)`;
  path(circuit,"#7092b7",1.7,{transform,"stroke-dasharray":"5 4"});
  const segments = {crosswind:"M294 134 Q318 134 318 110 V70",downwind:"M277 46 H86",
    base:"M66 46 Q42 46 42 70 V110",final:"M42 110 Q42 134 66 134 H94"};
  path(segments[t.leg],gold,2.2,{transform,class:"call-highlight","stroke-linecap":"round",pathLength:1});
  for (const d of ["M282 130l6 4-6 4","M314 79l4-7 4 7","M238 42l-7 4 7 4","M38 100l4 7 4-7","M78 130l6 4-6 4"])
    path(d,"#bfdaef",1.9,{transform});
  caller(map,X,Y,track);
  if(t.vertical) {
    const cx = y===1 ? 72 : 288;
    label(cx,101,title(t.leg),gold,15);
    label(cx,122,title(t.along)+"bound",gold,15);
    label(cx,154,title(t.where),muted);
    label(cx,174,"of the field",muted);
  } else {
    const captionY=y===1?208:37;
    label(180,captionY, `${title(t.leg)} · ${title(t.along)}bound`,gold,15);
    label(180,captionY+21, `${title(t.where)} of the field`,muted,14);
  }
  map.setAttribute("aria-label", `North up. ${t.hand} traffic, Runway ${t.rwy}. ${title(t.leg)}, flying ${t.along} on the ${t.where} side.`);
}

export function mount(host,{find=false,draft={},teaching=false,initial}={}) {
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
  let index=draft.index ?? 0;
  // Keep the map, transcript and voice on the same report, including in review.
  let t=find ? reports[index] : draft.t ?? (teaching || initial?.hand
    ? traffic(initial?.rwy??27,initial?.hand??"right",initial?.leg??"downwind") : reports[0]);
  let options=[], order=[], choice=null;
  const audio=lessonVoice(()=>t.text);
  const next=h("button",{type:"button",class:"btn call-next"},"Next call →");
  const headingHint=h("p",{class:"label call-source"}, "North up · not to scale");
  const callTitle=h("p",{class:"label call-number"});
  left.append(map,headingHint);
  if(find) right.append(callTitle,spoken,audio.el,controls,feedback,next);
  else right.append(controls,spoken,audio.el,feedback);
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
      ["rwy","Runway",[9,27,18,36]],["hand","Traffic",["left","right"]],
      ["leg","Leg",["crosswind","downwind","base","final"]]
    ]) {
      const group=h("div",{class:"call-switch",role:"group","aria-label":caption});
      if(key==="rwy")group.classList.add("call-runways");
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
