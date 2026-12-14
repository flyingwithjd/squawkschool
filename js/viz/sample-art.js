// A transparent sampler cup. Colors and proportions are intentionally illustrative.
import { s } from "../core/util.js?v=c4c21baf9d";
let next=0;
export function sampleArt(svg,kind,revealed,white){
  const id="sample"+(++next);
  const blue=kind!=="clear", split=kind==="water", haze=kind==="haze";
  const fill=blue?(haze?"#a2c8e1":"#54abef"):"#add3eb";
  const edge=white?"#2d5269":"#b6d2e8", shade=white?"#658096":"#607b95";
  const specks=[[148,209,2],[145,203,2.5],[171,223,1.8],[183,218,1.5],[179,217,2.1],[194,228,2.2],[209,217,2.5],[211,214,1],[197,212,1.8],[155,213,1],[164,228,1.8],[163,226,2],[179,229,1.6],[217,211,1.5]];
  const dash=[];
  for(let i=0;i<13;i++){
    const y=68+11*i;
    dash.push("M126 "+y+"h"+(i%3===0?16:8));
  }
  const particles=[];
  if(haze){
    for(let i=0;i<124;i++){
      const x=124+(i*31+Math.floor(i/4)*3)%107, y=96+(i*91+Math.floor(i/6)*11)%124;
      particles.push(`<circle cx="${x}" cy="${y}" r="${.4+i%4*.27}"/>`);
    }
  }
  svg.setAttribute("viewBox","0 0 356 286");
  svg.innerHTML=`
    <defs>
      <linearGradient id="${id}-liquid" x2="1" y2=".1">
        <stop stop-color="${fill}" stop-opacity="${blue ? .64 : .24}"/>
        <stop offset=".5" stop-color="${fill}" stop-opacity="${blue ? .38 : .04}"/>
        <stop offset="1" stop-color="${fill}" stop-opacity="${blue ? .65 : .2}"/>
      </linearGradient>
      <clipPath id="${id}-cup"><path d="M115 40H241L233 220C233 238 123 238 123 220Z"/></clipPath>
    </defs>
    <g fill="none" stroke="#5e809d" stroke-width=".8" opacity=".7">
      <path d="M16 33V17h16M324 17h16v16M16 253v16h16M324 269h16v-16"/>
      <path d="M178 8V279M56 40H300M56 220H300" opacity=".5" stroke-dasharray="3 5"/>
      <circle cx="178" cy="134" r="111" stroke-dasharray="1 6"/>
    </g>
    <ellipse cx="178" cy="246" rx="87" ry="13" fill="#020a12" opacity=".38"/>
    ${white?'<path d="M91 23H265V254H91Z" fill="#edf2ef" stroke="#eef6ff"/>':""}
    <g stroke="${edge}" fill="none" stroke-linejoin="round">
      <path d="M111 40L119 229C119 249 237 249 237 229L245 40Z" fill="#7494ac" fill-opacity=".08" stroke-width="1.5"/>
      <path d="M115 40L123 220C123 238 233 238 233 220L241 40" opacity=".6"/>
      <ellipse cx="178" cy="226" rx="58" ry="13" stroke="${shade}"/>
      <ellipse cx="178" cy="40" rx="67" ry="14" fill="${white?"#cedce4":"#172839"}" stroke-width="1.5"/>
      <ellipse cx="178" cy="40" rx="62" ry="10.5" stroke="${shade}"/>
      <path d="M111 46C111 65 245 65 245 46" stroke="${shade}"/>
      <path d="M119 56L126 214M237 56L230 214" opacity=".5"/>
    </g>
    <g clip-path="url(#${id}-cup)">
      <rect x="112" y="85" width="132" height="152" fill="url(#${id}-liquid)"/>
      <ellipse cx="178" cy="85" rx="62" ry="13" fill="${fill}" fill-opacity="${blue ? .36 : .18}" stroke="${blue?(white?"#3d86bc":"#88cfff"):edge}" stroke-width="1.4"/>
      ${split?`<path d="M118 190H238V235H118Z" fill="${white?"#d7e4ee":"#203748"}"/>
        <ellipse cx="178" cy="190" rx="58" ry="11" fill="${white?"#bbd4e4":"#355a72"}" stroke="${edge}" stroke-width="1.4"/>
        <g fill="none" stroke="${edge}" opacity=".86"><ellipse cx="151" cy="187" rx="6" ry="3.5"/>
        <ellipse cx="165" cy="195" rx="3" ry="2"/><ellipse cx="202" cy="187" rx="4" ry="2"/></g>`:""}
      ${haze?`<rect x="115" y="93" width="126" height="142" fill="#b1cfe7" opacity=".43"/><g fill="${white?"#799fc0":"#cef0ff"}" opacity=".73">${particles.join("")}</g>`:""}
      <ellipse cx="178" cy="220" rx="55" ry="12.8" fill="none" stroke="${shade}"/>
      ${kind==="dirt"?`<g fill="#111922" stroke="#d3ad7a" stroke-width=".75">${specks.map(([x,y,r])=>`<path d="M${x-r} ${y}l${r} ${-r*1.35} ${r*1.5} ${r} -${r*.65} ${r*1.4}Z"/>`).join("")}</g>`:""}
      <path d="${dash.join("")}" stroke="${edge}" stroke-width="1.25" opacity=".88"/>
    </g>
    <path d="M111 40L119 229C119 249 237 249 237 229L245 40" fill="none" stroke="${edge}" stroke-width="1.4"/>`;
  if(!revealed)return;
  const guide=s("g",{class:"sample-guides"},svg);
  function callout(x,y,line1,line2,left=false){
    const tx=left?82:274, ty=left?108:183;
    const end=left?88:268;
    const d=`M${x} ${y}H${left?x-16:x+16}L${end} ${ty}`;
    s("path",{d,fill:"none",stroke:"#111a25","stroke-width":3},guide);
    s("path",{d,fill:"none",stroke:"#ffb340","stroke-width":1.6},guide);
    s("circle",{cx:x,cy:y,r:3.7,fill:"#ffb340",stroke:"#16202d","stroke-width":1.5},guide);
    [line1,line2].forEach((text,i)=>{
      s("text",{x:tx,y:ty-6+21*i,"text-anchor":left?"end":"start"},guide).textContent=text;
    });
  }
  if(split){
    callout(164,125,"Blue","fuel",true);
    callout(194,213,"Water","below");
  }else if(kind==="dirt")callout(198,220,"Dark","flecks");
  else if(haze)callout(170,145,"Cloudy","fuel",true);
  else if(!blue)callout(178,151,"No blue","tint",true);
  else callout(194,124,"Blue","tint",true);
}
