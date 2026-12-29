// One view of the atmosphere and a separate, readable account of what changed.
// Keep the whole scene available on phones and leave the controls in the same place.
import { frame, traceControl } from "./base.js?v=0df2eb1fd4";
import { s, h } from "../core/util.js?v=0df2eb1fd4";

import { path, line, many, box, group, dot, gold, blue, dim } from "./plot.js?v=0df2eb1fd4";
import { halo, pine, hangar, shadow, metal, steel, edge } from "./drafting.js?v=0df2eb1fd4";
import { sea } from "./weather-art.js?v=0df2eb1fd4";

export function weatherWindow(host,cls,heading,height=220,ref="PHAK 12",motionLabel) {
  const F=frame(host,{cls:"wx-view "+cls,heading:true,corners:{tl:heading,tr:ref}});
  F.stage.style.aspectRatio="360 / "+height;
  const trace=motionLabel && traceControl(F.stage,F.root.querySelector(".viz-heading"),motionLabel);
  if(trace) F.on(trace.destroy);
  const svg=s("svg",{class:"full",viewBox:`0 0 360 ${height}`,role:"img"},F.stage);
  const title=h("h3"), desc=h("p"), tip=h("p",{class:"assumptions"});
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,desc,tip));
  return {F,svg,draw(art,alt,headline,detail,action) {
    svg.setAttribute("aria-label",alt);
    svg.innerHTML=art;
    if(trace)trace.toggle.hidden=!svg.querySelector(".stream");
    for (const head of svg.querySelectorAll("[data-at]")) {
      const flow=head.parentNode.firstElementChild, at=Number(head.dataset.at)*flow.getTotalLength();
      const a=flow.getPointAtLength(at), b=flow.getPointAtLength(at+1);
      head.setAttribute("transform",`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`);
    }
    title.textContent=headline;
    desc.textContent=detail;
    tip.textContent=action;
  }};
}

// Solid arrowheads identify the path even in a still or reduced-motion view.
// Wind and fog can be followed continuously. One-off events like ear
// pressure equalization use a single dash pass.
export const stream=(d,heads,color=blue)=>"<g>"+path(d,color+"67",1.55)+
  `<path class="stream" d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-dasharray="6 17" stroke-linecap="round"/>`+
  heads.map(f=>`<path d="M-7 -4L3 0 -7 4 -5 0Z" stroke="${color}" fill="${color}" data-at="${f}"/>`).join("")+"</g>";
export const nightSky=(x=52,y=42)=>box(0,0,360,220,"#0a1422","none",0)+
  many(40,i=>dot(11+i*137%342,5+i*41%120,.4+i%4*.15,i%4?steel:dim))+
  halo(x,y,45,metal)+dot(x,y,12,metal)+dot(x+6,y-5,12,"#0a1422");
export const sunshine=(x,y)=>halo(x,y,50)+dot(x,y,10,"#ffd680")+
  many(12,i=>group(line(15,0,i%3===0?22:19,0,gold,1.25),x,y,i*30));

// East shore with a light, a cove and a small airfield on the headland.
export function shore(y=178) {
  return group(
    path("M128 0L154 -4 169 -3 195 -16 206 -15 251 -34 271 -31 311 -51 336 -47 360 -59V0Z",edge,.8,"#1c3148")+
    path("M222 -5L257 -27L285 -20L312 -44L324 -30L360 -43V0Z",edge,1,"#14283e")+
    many(12,i=>pine(261+i*9,-10-(i%5),.54+i%4*.17))+
    path("M171 0L186 -7 198 -8 206 -14 238 -11 245 -12 269 -10 279 -15 327 -13 360 -21V44H171Z",steel,1,"#17273b")+
    hangar(238,-11,.97)+hangar(268,-11,.65)+pine(336,-14,1.26,steel)+pine(324,-14,.9,steel)+
    path("M175 6L205 -6 250 -2 315 -6 360 -15 M227 5L261 10 292 4 325 5 366 -5",edge,.75)+
    path("M197 -9L200 -35H211L214 -12Z M198 -34H213V-37H198Z M200 -37V-44L205.5 -48 211 -44V-37Z",metal,1,shadow)+
    path("M200 -22L212 -26M199 -18L212 -22M198 -43H213M205.5 -48V-51",steel,1.5)+
    halo(205.5,-40,14)+line(203,-40,208,-40,gold,1.8)+
    box(0,0,172,44,"#112b43","none",0)+sea(0,0,175)+
    many(20,i=>line(i*29%154,12+i*7%28,i*29%154+12,12+i*7%28,edge,.6))+
    path("M163 6L178 7M167 3L184 1M107 -1L115 1 128 0",blue,.8),
    0,y);
}
