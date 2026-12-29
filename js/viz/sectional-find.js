// Reuse the installed FAA testing excerpts. All positions use the guide's
// normalized 672-high artwork coordinates. Never fetch an unselected chart.
import {h} from "../core/util.js?v=f818a7bc6f";
import {credit,figLink,FIGS} from "../../data/figures.js?v=f818a7bc6f";

const airspace=[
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
  [21,"Devils Lake · west",[366,336,114],[438.5,382,59,16],
    "You’re flying VFR toward the magenta hatching. Find the name of this training area.",
    "Look east of the hatching, below the black military training route.",
    "Devils Lake West MOA. Check its status, times and altitudes. If it’s active, consider a detour. Before entering, ask the controlling agency for traffic advisories and use extreme caution."],
  [26,"Glenfield · sectors",[173,143,133],[236,196.5,51,14],
    "Your route passes south of Glenfield. Find the blue label that tells you which sectors to check.",
    "Look below Glenfield, on the side with the short blue hatch marks.",
    "R-5403 D, E and F. Find your sector, check its limits and current status, then get authorization from the using or controlling agency if restrictions apply or stay clear."],
  [26,"McHenry · boundary note",[150,42,130],[216.5,94,91,12],
    "One restriction can change the shape of another. Find the two lines that describe the exception near McHenry.",
    "Look below R-5402. Which other numbers appear in smaller blue print?",
    "When R-5401 or R-5403A is active, its airspace is excluded from R-5402. It still has its own restrictions. Check each area before planning a crossing."],
];
// One historical excerpt, read as a series of decisions. Separate weather,
// ATC, traffic, and navigation frequencies before reading the terrain.
const navigation=[
  [22,"Coeur d’Alene · weather",[65,337,110],[124.5,376.6,47,6.3],
    "Tune the automated weather at Coeur d’Alene. Find the frequency on the chart.",
    "Look for AWOS directly below the airport name.",
    "135.075 MHz. The 3 in AWOS-3 describes the station’s weather capability. The number after it is the frequency."],
  [22,"Coeur d’Alene · traffic",[65,337,110],[141.5,383.5,20,6],
    "You’ve copied the weather. Where would you announce your position?",
    "Follow the airport data line to the small circled C.",
    "122.8 MHz. The circled C marks the CTAF. The blue box farther down belongs to a navigation aid."],
  [22,"Coeur d’Alene · runway",[65,337,110],[123.7,383.4,7.8,5.8],
    "Find the length of the longest runway, in hundreds of feet.",
    "Read past the field elevation and lighting code. Stop before the traffic frequency.",
    "74 means about 7,400 ft. Check actual available landing distance and surface condition separately. Here the star before L also warns of lighting limitations."],
  [22,"Coeur d’Alene · pattern",[65,337,110],[124.5,389,15,5.9],
    "Which runway at Coeur d’Alene has right traffic? Tap the pattern note.",
    "Look just under the elevation and length line for RP.",
    "RP 2 means right turns for Runway 2. The airport name and communications frequencies apply to the field. This note applies to a particular runway."],
  [22,"Coeur d’Alene · navigation",[75,360,116],[120.8,411.1,16.5,6.7],
    "Identify the VOR/DME frequency for Coeur d’Alene.",
    "Look in the blue station box for a frequency next to the channel and identifier.",
    "108.8 MHz. COE is the station identifier. Tune the navigation receiver and verify the identification before using the signal."],
  [22,"Area 2 · high ground",[73,268,158],[139.3,317,20.5,20.5],
    "Near the red 2, find the number to check before planning terrain clearance across the quadrant.",
    "Find two blue digits of different sizes, just northwest of the red marker.",
    "6,900 ft MSL. The maximum elevation figure covers the quadrant. Nearby spot elevations each describe a single location."],
  [22,"Eastbound · obstacle",[158,310,114],[208.2,354.6,19,13],
    "East of the airport, find both heights for the lone obstruction just east of the north–south grid line.",
    "Look north of the inverted V and its dot. The lower height is in parentheses.",
    "The top is at 3,888 ft MSL and rises only 216 ft above the ground. High terrain puts even a short structure close to a cruising aircraft."],
  [22,"South of Magee · terrain",[215,329,150],[292,396.5,20,20],
    "The route continues east. Find the maximum elevation figure in the next quadrant, south of Magee.",
    "Find the large and small blue digits below the airport label.",
    "6,600 ft MSL. The figure changed at the quadrant boundary. You still need to plan clearance above the terrain and obstacles along the route."],
  [22,"Shoshone County · beacon",[248,458,113],[306.7,499.5,8.5,7.2],
    "At Shoshone County, point to the symbol for the airport beacon.",
    "Look between the airport data and the circular airport symbol.",
    "The star directly above the airport marks a rotating beacon. A star following a tower frequency would mean part-time service."],
  [22,"Sandpoint · lights",[90,63,117],[136.5,102.5,7.4,6],
    "At Sandpoint, find the mark that tells you to check runway lighting limitations.",
    "Look immediately to the left of L, between the elevation and runway length.",
    "The star before L means lighting has limitations. Check the Chart Supplement for hours and activation procedures and NOTAMs for outages."],
];
export function mount(host,{draft={},set,initial}={}){
  const cases=set==="navigation"?navigation:airspace;
  let index=draft.index??Math.max(0,cases.findIndex(([,name])=>name===initial?.feature));
  const root=h("figure",{class:"viz sectional-find"});
  const menu=h("select",{"aria-label":"Chart feature"},cases.map(([,label],i)=>h("option",{value:i},label)));
  const count=h("span",{class:"label"});
  const prompt=h("h3");
  const hit=h("span",{class:"find-target","aria-hidden":"true",hidden:true});
  const surface=h("button",{type:"button",class:"find-surface"});
  const crop=h("span",{class:"find-crop"});
  surface.append(h("span",{class:"find-window"},crop));
  const zoom=h("button",{type:"button",class:"btn find-zoom","aria-label":"Zoom chart","aria-pressed":"false"},"Zoom");
  const feedback=h("p",{class:"find-feedback",role:"status","aria-atomic":"true"});
  const reveal=h("button",{type:"button",class:"btn"});
  const next=h("button",{type:"button",class:"btn"});
  const source=h("a",{target:"_blank",rel:"noopener"});
  root.append(h("div",{class:"find-row"},menu,count),prompt,surface,
    h("div",{class:"find-row find-actions"},reveal,zoom,next),feedback,
    h("figcaption",{class:"src"},source," · Historical practice chart only"));
  host.append(root);
  const scale=(v,max)=>100*v/max+"%";
  const instruction=()=>enlarged?"Drag or use the arrow keys to move the chart. Tap a feature to try it.":"Tap the chart to try it. Show me reveals the answer.";
  let available=false,w,hgt,l,t;
  // Magnify the same chart around its center. A hidden target must
  // never affect the pan position or the initial view of a new clue.
  let enlarged=false, factor=2, ox=0,oy=0,drag=null,moved=false;
  function pan(x,y){
    const limit=(factor-1)/2;
    ox=Math.max(-limit,Math.min(limit,x));
    oy=Math.max(-limit,Math.min(limit,y));
    crop.style.transform=enlarged?`translate(${100*ox}%,${100*oy}%) scale(${factor})`:"";
  }
  function frameAnswer(){
    // Keep a multi-line chart note and its outline entirely in view.
    const [x,y,a,b]=cases[index][3];
    factor=Math.min(2,.86*w/a,.86*hgt/b);
    pan(factor*(.5-(x-l)/w),factor*(.5-(y-t)/hgt));
  }
  function magnify(on){
    enlarged=on;
    factor=2;
    drag=null;
    moved=false;
    surface.classList.toggle("enlarged",on);
    zoom.setAttribute("aria-pressed",String(on));
    if(on && draft.shown)frameAnswer();
    else pan(0,0);
  }
  zoom.onclick=e=>{
    const ready=feedback.textContent===instruction();
    magnify(!enlarged);
    if(ready)feedback.textContent=instruction();
    if(!e.detail)surface.focus({preventScroll:true});
  };
  surface.onpointerdown=e=>{
    if(!enlarged || !e.isPrimary || e.button!==0)return;
    moved=false;
    drag={x:e.clientX,y:e.clientY,ox,oy,id:e.pointerId};
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved && Math.hypot(dx,dy)<5)return;
    moved=true;
    pan(drag.ox+dx/surface.clientWidth,drag.oy+dy/surface.clientHeight);
  };
  surface.onlostpointercapture=()=>{drag=null;};
  surface.onkeydown=e=>{
    if(!enlarged || !e.key.startsWith("Arrow"))return;
    e.preventDefault();
    pan(ox+({ArrowLeft:.2,ArrowRight:-.2}[e.key]||0),oy+({ArrowUp:.2,ArrowDown:-.2}[e.key]||0));
  };
  function show(on,found=false) {
    draft.shown=on;
    hit.hidden=!available||!on;
    if(enlarged && on)frameAnswer();
    reveal.textContent=on?"Hide answer":"Show me";
    reveal.setAttribute("aria-expanded",String(on));
    feedback.textContent=on?(found?"You found it. ":"")+cases[index][6]:available?instruction():"Opening the chart…";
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
    zoom.disabled=surface.disabled=true;
    magnify(false);
    crop.replaceChildren(img,hit);
    img.onload=()=>{
      if(!surface.contains(img))return;
      available=true;
      zoom.disabled=surface.disabled=false;
      show(!!draft.shown);
    };
    img.onerror=()=>{
      if(!surface.contains(img))return;
      surface.hidden=true;
      feedback.textContent="The chart couldn’t load. You can still read the answer or open the FAA source.";
    };
    surface.hidden=false;
    show(!!draft.shown);
    img.src=f.src;
  }
  surface.onclick=e=>{
    if(!e.detail)return show(true);
    if(moved)return;
    // Read positions in the transformed crop. This also scales the
    // fingertip allowance without letting adjacent chart rows overlap.
    const rect=crop.getBoundingClientRect();
    const [x,y,a,b]=cases[index][3];
    const dx=Math.abs(l+(e.clientX-rect.left)*w/rect.width-x),dy=Math.abs(t+(e.clientY-rect.top)*hgt/rect.height-y);
    // The four COE rows sit close enough for a thumb to overlap two.
    // Resolve the nearest ink before applying the fingertip allowance.
    if(cases===navigation&&index<4&&!draft.shown){
      const ink=([,,,[u,v,p,q]])=>{
        const X=l+(e.clientX-rect.left)*w/rect.width,Y=t+(e.clientY-rect.top)*hgt/rect.height;
        return Math.hypot(Math.max(0,Math.abs(X-u)-p/2),Math.max(0,Math.abs(Y-v)-q/2));
      };
      const closest=cases.slice(0,4).sort((a,b)=>ink(a)-ink(b))[0];
      if(closest!==cases[index] && ink(closest)<ink(cases[index])){
        feedback.textContent=closest[1].split(" · ")[1].replace(/^./,x=>x.toUpperCase())+" information. "+cases[index][5];
        return;
      }
    }
    // Allow a fingertip just outside a tiny printed entry.
    if(dx<=Math.max(a*.6,20*w/rect.width)&&dy<=Math.max(b*.6,20*hgt/rect.height))return show(true,true);
    if(!draft.shown)feedback.textContent=cases[index][5];
  };
  reveal.onclick=()=>{
    if(draft.shown)magnify(false);
    show(!draft.shown);
  };
  function go(i){ index=i;draft.shown=false;update(); }
  menu.onchange=()=>go(Number(menu.value));
  next.onclick=()=>go((index+1)%cases.length);
  update();
  return {destroy(){root.remove();}};
}
