// FAA AC 150/5340-30J tables 7-2 and 7-3, standard installation.
// The PAPI boxes share a station. A two-bar VASI has two separate origins.
// The section exaggerates height to resolve small changes on a phone.
import {line,box,label,dot,path,ink,dim,rad} from "./plot.js?v=4b124b0b31";
import {aircraft,edge,halo} from "./drafting.js?v=4b124b0b31";

const tan=a=>Math.tan(rad(a));
const eyeX=48, referenceX=286;
const y=(a,x=referenceX)=>108-63*tan(a)/tan(3)*(x-eyeX)/(referenceX-eyeX);

// Use the same beam geometry for the side view and for the color at
// the pilot's eye. PAPI centerline transition up to 3 arcminutes
// (FAA AC 150/5345-28H). VASI about 1/4° (JO 6850.2C, Appendix E).
function beam(x,aim,width){
  return {x,aim,width,height:y(aim,x)};
}
const row=offsets=>offsets.map(minutes=>beam(referenceX,3+minutes/60,3/60));
const installations={4:row([-30,-10,10,30]),2:row([-15,15])};
// Near and far VASI bars have separate origins. Their aim angles are
// measured at the bars, not at the common reference point of the slider.
const near=beam(268,2.5,.25), far=beam(322,3,.25);
const bars=[far,near];
const white={color:"white",fill:"#fff8df"},red={color:"red",fill:"#ff5d5b"};

// A stationary eye in the split beam sees a stationary pink light.
// Interpolate the tint by angle, so reversing direction has no time lag.
function tint(t){
  if(t<=0)return red;
  if(t>=1)return white;
  const byte=(lo,mid,hi)=>Math.round(t<.5?lo+(mid-lo)*2*t:mid+(hi-mid)*(2*t-1)).toString(16);
  return {color:"pink",fill:"#ff"+byte(93,177,248)+byte(91,182,223)};
}
export function pathLights(papi,units,angle){
  return (papi?installations[units]:bars).map(({x,aim,width})=>{
    const elevation=papi?angle:Math.atan(tan(angle)*(referenceX-eyeX)/(x-eyeX))*180/Math.PI;
    return tint(.5+(elevation-aim)/width);
  });
}
export function papiColors(units,angle){
  return pathLights(true,units,angle).map(light=>light.color);
}
export function beamSection(papi,units){
  const from=papi?installations[units]:[near,far];
  const {x:xFar,height:top}=from.at(-1),{x:xNear,height:bottom}=from[0];
  const baseline=
    box(0,0,360,133,"#0b1522")+
    path(`M${eyeX} ${top}L${xFar} 108H360V0H${eyeX}Z`,"none",0,"#283b50")+
    path(`M${eyeX} ${bottom}L${xNear} 108H${eyeX}Z`,"none",0,"#452c35")+
    path("M0 123L69 115 123 119 149 113 182 115 217 109H360V133H0Z",edge,1,"#152338")+
    line(201,109,360,109,dim,2.3)+
    from.map(({x,height,aim,width},i)=>
      path(`M${eyeX} ${y(aim-width/2,x)}L${x} 108L${eyeX} ${y(aim+width/2,x)}Z`,"none",0,"#ffabb84d")+
      line(eyeX,height,x,108,i===0?"#e9908a":i===from.length-1?white.fill:dim,1)).join("")+
    line(eyeX,12,eyeX,107,dim,1,"2 5")+
    label(345,18,"Side view · height expanded",ink,"end",13)+
    box(4,111,111,21,"#0b1522","none",3)+dot(14,121,3.2,"#ffca55")+
    label(24,126,"Eye height",ink,"start",14)+
    (papi?label(referenceX,126,"PAPI",ink,"middle",13):
      label(xNear,126,"Near",ink,"middle",13)+label(xFar,126,"Far",ink,"middle",13));
  // Put the beam reference at the front window of the side profile.
  return baseline+`<g class="lt-section-plane">${aircraft(36,2.4,72)+dot(eyeX,0,3.5,"#ffca55","#0a101b",1.1)}</g><g class="lt-section-units"/>`;
}

export function placeEye(panel,papi,value,lights){
  panel.querySelector(".lt-section-plane").setAttribute("transform",`translate(0 ${y(value)})`);
  const lamps=panel.querySelector(".lt-section-units");
  const key=papi?"row":lights.map(light=>light.fill).join("-");
  if(lamps.dataset.seq!==key){
    lamps.dataset.seq=key;
    lamps.innerHTML=papi?halo(referenceX,108,13,dim)
      :bars.map(({x},i)=>halo(x,107,15,lights[i].fill)).join("");
  }
}
