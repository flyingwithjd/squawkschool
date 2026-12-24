// FAA AC 150/5340-30J tables 7-2 and 7-3, standard installation.
// The PAPI boxes share a station. A two-bar VASI has two separate origins.
// The section exaggerates height to resolve small changes on a phone.
import {line,box,label,dot,path,ink,dim,rad} from "./plot.js?v=0307e35d86";
import {aircraft,edge,halo} from "./drafting.js?v=0307e35d86";

const setting={4:[-30,-10,10,30],2:[-15,15]};
const tan=a=>Math.tan(rad(a));
const y=a=>108-63*tan(a)/tan(3);
const split=units=>setting[units].map(n=>3+n/60);
export function papiColors(units,angle){
  return split(units).map(a=>angle>a?"white":"red");
}
const pale="#fff8df",low="#ff6767";
export function beamSection(papi,units){
  const from=papi?split(units).map(a=>[286,y(a)]):[[249,57],[318,33]];
  const [far,top]=from.at(-1),[near,bottom]=from[0];
  const baseline=
    box(0,0,360,133,"#0b1522")+
    path(`M48 ${top}L${far} 108H360V0H48Z`,"none",0,"#283b50")+
    path(`M48 ${bottom}L${near} 108H48Z`,"none",0,"#452c35")+
    path("M0 123L69 115 123 119 149 113 182 115 217 109H360V133H0Z",edge,1,"#152338")+
    line(201,109,360,109,dim,2.3)+
    from.map(([x,h],i)=>line(48,h,x,108,i===0?"#e9908a":i===from.length-1?pale:dim,1.15)).join("")+
    line(48,12,48,107,dim,1,"2 5")+
    label(345,18,"Side view · height expanded",ink,"end",13)+
    box(4,111,111,21,"#0b1522","none",3)+dot(14,121,3.2,"#ffca55")+
    label(24,126,"Eye height",ink,"start",14)+
    (papi?label(286,126,"PAPI",ink,"middle",13):
      label(249,126,"Near",ink,"middle",13)+label(318,126,"Far",ink,"middle",13));
  // Put the beam reference at the front window of the side profile.
  return baseline+`<g class="lt-section-plane">${aircraft(36,2.4,72)+dot(48,0,3.5,"#ffca55","#0a101b",1.1)}</g><g class="lt-section-units"/>`;
}

export function placeEye(panel,papi,value,colors){
  const eye=papi?y(value):{below:74,on:45,above:18}[value];
  panel.querySelector(".lt-section-plane").setAttribute("transform",`translate(0 ${eye})`);
  const lamps=panel.querySelector(".lt-section-units");
  const key=colors.join("-");
  if(lamps.dataset.seq!==key){
    lamps.dataset.seq=key;
    lamps.innerHTML=papi?halo(286,108,13,dim)
      :[318,249].map((x,i)=>halo(x,107,15,colors[i]==="red"?low:pale)).join("");
  }
}
