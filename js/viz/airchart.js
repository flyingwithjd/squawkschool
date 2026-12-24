// Plan view of the same sea-level airports used in airspace and shelf-flight.
// Read one sector at a time. The class is determined by the center of the
// airplane, independently of where the selected area's label fits.
import {h} from "../core/util.js?v=d1044e3f4b";
import {frame,chips} from "./base.js?v=d1044e3f4b";
import {sample,layers} from "./airspace-data.js?v=d1044e3f4b";
import {label,line,dot,box,group,arrow,many,grid,gold} from "./plot.js?v=d1044e3f4b";
import {river,road,town,lake,runwayIcon} from "./map-ink.js?v=d1044e3f4b";
import {overhead} from "./drafting.js?v=d1044e3f4b";

const blue="#81c2ff",pink="#f296c7",dark="#0c1722";
const fmt=n=>n.toLocaleString("en-US");
const routes={
  B:{z:7.2,ft:2500,points:[25,15,5],name:"Bravo",line:"Solid blue",
    alt:"100 over 60, 100 over 30 and 100 over SFC, going inward.",
    rule:"Check the sector under the dot. A crossing into Bravo requires an explicit clearance. Equipment rules can also apply below the shelf.",src:"AIM 3-2-3"},
  C:{z:18,ft:2000,points:[13,8,3],name:"Charlie",line:"Solid magenta",
    alt:"40 over 12 in the outer ring and 40 over SFC in the core.",
    rule:"Establish two-way contact with the appropriate facility before crossing into Charlie. Know which sector you will enter.",src:"AIM 3-2-4"},
  D:{z:29,ft:1800,points:[7,3,1],name:"Delta",line:"Dashed blue",
    alt:"A dashed box with 25 inside a dashed blue boundary.",
    rule:"For an arrival while Delta is active, establish two-way contact with Tower before crossing. Check the hours and after-hours class.",src:"AIM 3-2-5"},
  E:{z:26,ft:900,points:[9,6,2],name:"Echo",line:"Dashed magenta",
    alt:"A band fading toward the airport and a dashed magenta surface boundary closer in.",
    rule:"The band fades toward the 700 ft AGL side. The dashed line farther in marks a surface area. Here ground level is zero MSL.",src:"AIM 3-2-6"},
  G:{z:26,ft:600,points:[9,6,2],name:"Golf",line:"Below Echo",
    alt:"The same Echo airport. This time the airplane is below the 700 ft floor.",
    rule:"Golf occupies the space below the controlled layers. No Golf remains where Echo reaches the surface. This exercise compares airspace only. Check terrain, obstacles and safe altitudes separately.",src:"AIM 3-3"}
};
const base=grid(0,0,320,214,10,7)+
  river("M-8 31L26 37 61 51Q77 55 93 86T133 142Q165 189 142 224",5)+
  river("M81 77Q63 69 51 76T26 98L-9 97",1.4)+
  road("M-7 193L31 150 47 144 99 157 141 177 196 181 239 157 295 165 330 204")+
  road("M-6 67L19 61 68 37 118 21 141 7 213 23 260 88 314 116",1.2)+
  road("M331 145L276 153 254 173 244 221",1.2)+
  town(255,168,.76,-11)+town(97,157,.56,18)+town(45,56,.5,-17)+lake(26,199,.58,13)+lake(289,49,1.22,-29);
const cx=264,cy=120;
function ring(r,color,dash=""){
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="2.1" ${dash?'stroke-dasharray="8 5"':""}/>`;
}
function fraction(x,y,f,t,color){
  return group(box(-17,-18.5,34,37,dark,"none",4)+
    label(0,-4,t/100,color,"middle",14)+line(-15,0,15,0,color,1.4)+
    label(0,15,f?f/100:"SFC",color,"middle",14),x,y);
}
function plot(k,nm){
  const r=routes[k],area=k==="G"?"E":k,color=area==="C"||area==="E"?pink:blue;
  const x=cx-nm*r.z;
  let marks="";
  for(const [i,[,outer,floor,top]] of layers[area].entries()){
    const radius=outer*r.z;
    if(area==="E"&&floor===700){
      marks+=many(20,j=>`<circle cx="${cx}" cy="${cy}" r="${radius-j*1.25}" fill="none" stroke="#e66cae" stroke-width="1.9" opacity="${.78*(1-j/20)**1.6}"/>`);
    } else marks+=ring(radius,color,area==="D"||area==="E");
    if(area==="C"||area==="B"){
      // Each number pair sits wholly inside its own annulus.
      const [a,b]=(area==="B"?[[250,78],[177,61],[93,64]]:[[237,66],[151,52]])[i];
      marks+=fraction(a,b,floor,top,color);
    }
  }
  if(area==="D") marks+=group(`<rect x="-16" y="-14" width="32" height="28" rx="1" fill="${dark}" stroke="${color}" stroke-width="1.6" stroke-dasharray="6 3"/>`+
    label(0,6,"25",color,"middle",16),198,62);
  const airplane=dot(x,cy,19,dark+"de",gold+"55")+
    overhead(x,cy,44,90)+dot(x,cy,3,gold,dark,1);
  return `<svg viewBox="0 0 320 214" role="img" aria-label="${r.line}. ${r.alt} Airplane ${nm} NM out at ${fmt(r.ft)} feet MSL." font-family="var(--mono)">
    <g opacity=".74">${base}</g>${marks}
    ${line(4,cy,cx-15,cy,dark,4)}${arrow(4,cy,cx-15,cy,gold,1.65,5)}
    ${runwayIcon(cx,cy,-42,color,10)}${airplane}
    ${group(box(-25,-11,50,22,dark,"#705638",5)+label(0,5,nm+" NM",gold,"middle",13),x,cy+39)}
  </svg>`;
}
function describe(key,nm) {
  const r=routes[key], {current,section,floor}=sample(key==="G"?"E":key,nm,r.ft);
  const where=key==="G"||key==="E"?
    floor?"Echo starts at "+fmt(floor)+" ft AGL.":"Echo starts at the surface.":
    !section?"Still outside the "+r.name+" boundary.":
    "The "+r.name+" sector runs from "+(floor?fmt(floor)+" ft":"the surface")+" to "+fmt(section[3])+" ft MSL.";
  return ["Class "+current+" at "+fmt(r.ft)+" ft MSL",where];
}
export function mount(host,{draft={},teaching,embedded,initial}={}){
  let key=draft.key??initial?.key??"B",point=draft.point??initial?.point??1;
  const F=frame(host,{cls:"achart",heading:true,corners:{tl:"Practice sector",tr:"Sea level"}});
  const field=chips(F.ctrl,Object.keys(routes),key,next=>{ if(next===key)return; key=next; update(); },{label:"Boundary to explore"});
  const places=chips(F.ctrl,["0","1","2"],String(point),v=>{point=Number(v);update();},{label:"Distance to the airport"});
  const title=h("h3"), detail=h("p"), text=h("p"), link=embedded?null:h("a"),source=h("span",{class:"src"});
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,detail),text);
  if(link) F.explainEl.append(link);
  F.explainEl.append(source);
  F.explainEl.style.display="block";
  function update(){
    const r=routes[key],nm=r.points[point];
    for(const [i,b] of [...places.el.children].entries())b.textContent=r.points[i]+" NM";
    F.corner("tl",r.name+" · "+r.line);
    F.corner("tr",fmt(r.ft)+" ft MSL");
    F.stage.innerHTML=plot(key,nm);
    [title.textContent,detail.textContent]=describe(key,nm);
    text.textContent=r.rule;
    source.textContent=r.src+" · Training only";
    if(link){
      link.href="#/"+(teaching?"teach":"lesson")+"/gl10/overview/"+(teaching?"":"view/")+"1/"+key;
      link.textContent="See "+r.name+" in 3D ↗";
    }
    Object.assign(draft,{key,point});
  }
  for(const b of field.el.children)b.setAttribute("aria-label","Class "+b.dataset.v);
  update();
  return F;
}
