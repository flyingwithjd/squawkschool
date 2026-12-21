// Reuse the installed FAA testing excerpts. All positions use the guide's
// normalized 672-high artwork coordinates. Never fetch an unselected chart.
import {h} from "../core/util.js?v=c7741bf882";
import {credit,figLink,FIGS} from "../../data/figures.js?v=c7741bf882";

const cases=[
  // Figure, name, viewport [left,top,width], target [cx,cy,w,h], prompt, cue, interpretation.
  [20,"Norfolk · west",[82,189,124],[116,230,13,18],
    "At 1,500 ft MSL west of Norfolk, are you in Charlie? Find the western shelf’s altitude pair.",
    "Look between the two curved magenta lines, west of the bay crossing.",
    "40 over 20. Below Charlie here. The shelf runs from 2,000 to 4,000 ft MSL. The dashed blue boundary is a reminder to check for Delta underneath before crossing."],
  [20,"Norfolk · south",[96,225,130],[150.5,300.5,11,15],
    "Same altitude, south of Norfolk. Find the altitude pair in the southern shelf.",
    "Trace the lower magenta arc. Look just inside it, below the airport.",
    "40 over 12. Now 1,500 ft MSL puts you inside Charlie. Even a level flight can cross the lower shelf. Establish contact before entering."],
  [20,"Norfolk · center",[109,187,120],[174,233,17,20],
    "Find the limits directly over Norfolk International.",
    "Inside the inner arc, find the pair just above the blue airport symbol.",
    "40 over SFC. Class C starts at the surface. The surface area and the two shelves you saw have the same top."],
  [21,"Minot · ceiling",[86,3,145],[149,23,18,18],
    "Find the Class D ceiling near Minot International.",
    "Follow the blue dashes. Look just northwest of the airport for a dashed box.",
    "The boxed 42 includes 4,200 ft MSL. The airport elevation is already 1,716 ft MSL. The layer is about 2,500 ft deep."],
  [21,"Minot · obstacle",[65,104,127],[128,172,23,14],
    "Find the two heights for the single obstruction south of Minot with 1,031 ft of height above the ground.",
    "Find the narrow tower with three dots below it. Read the bold number above the parentheses.",
    "3,149 ft MSL is the top. Its height is 1,031 ft AGL. Compare your altitude with the first value. The chart’s terrain elevation at the base works out to about 2,118 ft MSL."],
  [23,"Savannah · shelf",[248,477,128],[294,525,13,19],
    "At 1,500 ft MSL over the western shelf near Savannah, are you in Charlie? Locate the limits.",
    "Look left of the 41 over SFC label, in the next magenta sector.",
    "41 over 13. From 1,300 to 4,100 ft MSL, so you’re inside. The faded band and the airport elevation are different pieces of information."],
  [23,"Allendale · radio",[209,85,123],[292.4,139.3,23,6.2],
    "Find the frequency pilots use to announce their position at Allendale County.",
    "Read the magenta airport text. Find the circled C beside a frequency.",
    "122.8 is the CTAF here. The line above it gives the weather broadcast. The adjacent blue box belongs to the VOR."],
  [26,"Cooperstown · floor",[326,128,150],[358,195,9,32],
    "Tap the faded band west of Cooperstown, beside the blue hatching. Which side has the lower Echo floor?",
    "Trace the broad magenta edge on the left side of the airport. Compare its two edges.",
    "The color fades toward the airport. On the shaded side Echo starts at 700 ft AGL. Here the dashed line that would bring it down to the surface is absent."],
  [20,"First Flight · turns",[263,557,110],[319.5,626,17,7],
    "Find the right traffic information at First Flight near Kitty Hawk.",
    "Look below the frequencies for RP and a runway number.",
    "RP 20 indicates right turns in the pattern for Runway 20. The number after RP identifies the runway."],
  [20,"Virginia coast · offshore",[259,280,122],[320,323,47,19],
    "Find the name of the offshore area in the middle of the blue hatching.",
    "Look for two lines of blue text between W-50A and W-50C.",
    "W-50B is a warning area. Check its published times, limits and current activity before planning the crossing."],
];
export function mount(host,{draft={}}={}){
  let index=draft.index??0;
  const root=h("figure",{class:"viz sectional-find"});
  const menu=h("select",{"aria-label":"Chart feature"},cases.map(([,label],i)=>h("option",{value:i},label)));
  const count=h("span",{class:"label"});
  const prompt=h("h3");
  const hit=h("span",{class:"find-target","aria-hidden":"true",hidden:true});
  const surface=h("button",{type:"button",class:"find-surface"});
  const feedback=h("p",{class:"find-feedback",role:"status","aria-atomic":"true"});
  const reveal=h("button",{type:"button",class:"btn"});
  const next=h("button",{type:"button",class:"btn"});
  const source=h("a",{target:"_blank",rel:"noopener"});
  root.append(h("div",{class:"find-row"},menu,count),prompt,surface,
    h("div",{class:"find-row"},reveal,next),feedback,
    h("figcaption",{class:"src"},source," · Historical practice chart only"));
  host.append(root);
  const scale=(v,max)=>100*v/max+"%";
  let available=false,w,hgt,l,t;
  function show(on,found=false) {
    draft.shown=on;
    hit.hidden=!available||!on;
    reveal.textContent=on?"Hide answer":"Show me";
    reveal.setAttribute("aria-expanded",String(on));
    feedback.textContent=on?(found?"You found it. ":"")+cases[index][6]:available?"Tap the chart to try it. Show me reveals the answer.":"Opening the chart…";
  }
  function update(){
    const [n,name,view,[x,y,a,b],question]=cases[index];
    const f=FIGS[n];
    draft.index=index;
    menu.value=String(index);
    count.textContent=(index+1)+" / "+cases.length;
    prompt.textContent=question;
    source.href=figLink(n);
    source.textContent=credit(n)+" ↗";
    next.textContent=index+1<cases.length?"Next clue →":"Start over";
    [l,t,w]=view;
    hgt=w*.72;
    const img=h("img",{alt:"",draggable:"false",decoding:"async"});
    Object.assign(img.style,{width:scale(672*f.w/f.h,w),height:scale(672,hgt),left:scale(-l,w),top:scale(-t,hgt)});
    Object.assign(hit.style,{left:scale(x-l-a/2,w),top:scale(y-t-b/2,hgt),width:scale(a,w),height:scale(b,hgt)});
    surface.setAttribute("aria-label",name+". "+question+" Press to show the location and answer.");
    available=false;
    surface.disabled=true;
    surface.replaceChildren(h("span",{class:"find-crop"},img,hit));
    img.onload=()=>{
      if(!surface.contains(img))return;
      available=true;
      surface.disabled=false;
      show(!!draft.shown);
    };
    img.onerror=()=>{
      if(!surface.contains(img))return;
      surface.hidden=true;
      feedback.textContent="The chart couldn’t load. You can still read the answer or open the FAA source.";
    };
    surface.hidden=false;
    show(!!draft.shown);
    img.src=new URL("../../"+f.src,import.meta.url);
  }
  surface.onclick=e=>{
    if(!e.detail)return show(true);
    const rect=surface.getBoundingClientRect();
    const [x,y,a,b]=cases[index][3];
    const dx=Math.abs(l+(e.clientX-rect.left)*w/rect.width-x),dy=Math.abs(t+(e.clientY-rect.top)*hgt/rect.height-y);
    // Allow a fingertip just outside a tiny printed entry.
    if(dx<=Math.max(a*.6,20*w/rect.width)&&dy<=Math.max(b*.6,20*hgt/rect.height))return show(true,true);
    if(!draft.shown)feedback.textContent=cases[index][5];
  };
  reveal.onclick=()=>show(!draft.shown);
  function go(i){ index=i;draft.shown=false;update(); }
  menu.onchange=()=>go(Number(menu.value));
  next.onclick=()=>go((index+1)%cases.length);
  update();
  return {destroy(){root.remove();}};
}
