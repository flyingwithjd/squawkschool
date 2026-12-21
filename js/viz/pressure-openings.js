// Two views shared by the 172S walkaround and the panel cross-check.
import {esc} from "../core/util.js?v=c7741bf882";
const gold="#ffd066", metal="#b6cce6", faint="#6985a4", dim="#405971", dark="#0e1928", warn="#ff966c";
const path=(d,c=metal,w=1.5,fill="none",attr="")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${attr}/>`;
const circle=(x,y,r,c=metal,fill=dark,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const box=(x,y,w,h,c=metal,fill=dark,r=4,l=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" fill="${fill}" rx="${r}" stroke-width="${l}"/>`;
const txt=(x,y,text,c=metal,size=12)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${esc(text)}</text>`;
const group=(transform,children)=>`<g transform="${transform}">${children}</g>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");

export function pitot(covered,blocked,heat){
  const tint=heat?gold:metal;
  return path("M37 13L236 8Q251 14 253 26L202 39H75Z",faint,1.4,"#1a2a3a")+
    path("M64 16L226 12M92 27L211 21M169 33L193 28M60 14L69 33M110 11L117 37M215 12L218 35",dim)+
    path("M180 41v41q0 23-24 24H54L46 100V86L54 81H142Q153 81 153 68V41Z",tint,1.8,heat?"#523615":dark)+
    path("M54 81v25m8-25v25M154 48h25m-25 8h25M46 91h89q33 0 33-29V42",faint)+
    box(144,33,45,11,metal,dark,3)+circle(150,38,1.5,faint)+circle(183,38,1.5,faint)+
    path("M46 88v11",gold,4)+circle(121,105,3.3,gold,blocked?warn:dark,1.4)+
    (covered?path("M33 77H128L138 82V106L129 111H33Q25 94 33 77Z",gold,1.7,"#493716")+path("M52 112v11l22 28 18-11-26-28",gold,1.5,"#45301b")+
       txt(83,99,"COVER",gold,13)+path("M31 62H80M32 62l7-6m-7 6 7 6",gold,2)
     :path("M44 97L23 119V129M122 112L158 132H184",gold)+txt(45,145,"INLET",gold)+txt(210,136,"DRAIN",blocked?warn:gold))+
    (heat?path("M82 72q-8-8 0-16t0-11m18 27q-8-8 0-16t0-11m18 27q-8-8 0-16t0-11",gold,2):"");
}
export function fitting(part, fault, checked){
  return path("M23 20L258 32M23 128L258 140M59 10V145M225 12V149",dim)+
      circle(140,80,51,metal)+repeat(8,i=>circle(140+43*Math.cos(i*Math.PI/4),80+43*Math.sin(i*Math.PI/4),2,faint))+
      (part==="port"?circle(140,80,12,gold)+circle(140,80,4,metal,"#050d16")+(fault?box(70,64,140,32,warn,"#cc9f726b"):""):
       circle(140,80,34,gold)+group(`rotate(${checked?0:35} 140 80)`,box(111,73,58,14,gold,dark)));
}
