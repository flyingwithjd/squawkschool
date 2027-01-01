// FAA AC 150/5340-30J tables 7-2 and 7-3, standard installation.
// The PAPI boxes share a station. A two-bar VASI has two separate origins.
// The section exaggerates height to resolve small changes on a phone.
import {line,box,label,dot,path,ink,dim,rad} from "./plot.js?v=026efb1c50";
import {aircraft,edge,halo} from "./drafting.js?v=026efb1c50";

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
// Each lamp has its own red/white boundary. Between two boundaries,
// different lamps are visible in different colors, not a single pink beam.
// Stripe that common area. Only an individual lamp's transition is pink.
let sectionId=0;
export function beamSection(papi,units){
  const from=papi?installations[units]:[near,far];
  const {x:xFar,height:top}=from.at(-1),{x:xNear,height:bottom}=from[0];
  const id="lt-mixed-"+(++sectionId);
  const baseline=
    `<defs><pattern id="${id}" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <rect width="11" height="11" fill="#6a3f49"/><rect width="5.5" height="11" fill="#706776"/>
    </pattern></defs>`+
    box(0,0,360,133,"#0b1522")+
    path(`M${eyeX} ${top}L${xFar} 108H360V0H${eyeX}Z`,"none",0,"#2b4057")+
    path(`M${eyeX} ${bottom}L${xNear} 108H${eyeX}Z`,"none",0,"#482733")+
    path(`M${eyeX} ${top}L${xFar} 108H${xNear}L${eyeX} ${bottom}Z`,"none",0,`url(#${id})`)+
    path("M0 123L69 115 123 119 149 113 182 115 217 109H360V133H0Z",edge,1,"#152338")+
    line(201,109,360,109,dim,2.3)+
    from.map(({x,height},i)=>
      line(eyeX,height,x,108,i===0?"#ff8680":i===from.length-1?white.fill:"#1a2231",1)).join("")+
    line(eyeX,12,eyeX,107,dim,1,"2 5")+
    label(346,18,"Side view · height enlarged",dim,"end",13)+
    label(340,59,"All white",white.fill,"end",14)+
    path("M160 41H149L131 65",ink,1)+dot(131,65,2.6,ink,"#0b1522",1)+
    label(165,45,"Red + white",ink,"start",14)+
    label(60,101,"All red","#ffaaa5","start",14)+
    box(4,111,111,21,"#0b1522","none",3)+dot(14,121,3.2,"#ffca55")+
    label(24,126,"Eye height",ink,"start",14)+
    (papi?label(241,126,"PAPI",ink,"end",14):
      label(236,126,"Near",ink,"end",14)+label(310,126,"Far",ink,"end",14));
  // A side view puts all the PAPI lamps on the same sightline. Interleave
  // their colors along that line. The two VASI bars have distinct lines.
  const ray=(x,attrs)=>`<line x1="${eyeX}" x2="${x}" y2="108" ${attrs}/>`;
  const rays=(papi?[from[0]]:bars).map(({x})=>ray(x,'stroke="#0b1522" stroke-width="4"')).join("")+
    (papi?from:bars).map(({x},i)=>ray(x,`class="lt-ray" stroke-width="2.3"
      ${papi?`stroke-dasharray="7 ${8*from.length-7}" stroke-dashoffset="${-8*i}"`:""}`)).join("");
  return baseline+`<g class="lt-rays">${rays}</g><g class="lt-section-plane">${aircraft(36,2.4,72)+dot(eyeX,0,3.5,"#ffca55","#0a101b",1.1)}</g><g class="lt-section-units"/>`;
}

export function placeEye(panel,papi,value,lights){
  const height=y(value);
  panel.querySelector(".lt-section-plane").setAttribute("transform",`translate(0 ${height})`);
  panel.querySelectorAll(".lt-rays line").forEach(ray=>ray.setAttribute("y1",height));
  panel.querySelectorAll(".lt-ray").forEach((ray,i)=>ray.setAttribute("stroke",lights[i].fill));
  const lamps=panel.querySelector(".lt-section-units");
  const key=lights.map(light=>light.fill).join("-");
  if(lamps.dataset.seq!==key){
    lamps.dataset.seq=key;
    // Keep the pilot's signal next to the viewing-angle slider. The PAPI
    // row is read from left to right. For VASI, name the bar under each ray.
    const lens=(x,c)=>dot(x,121,6.6,c,"#0b1522",1.6);
    lamps.innerHTML=papi?halo(referenceX,108,13,dim)+
      lights.map(({fill},i)=>lens(referenceX+18*(i-(lights.length-1)/2),fill)).join(""):
      bars.map(({x},i)=>{
        const c=lights[i].fill,center=i?257:331;
        return halo(x,107,15,c)+lens(center-7.5,c)+lens(center+7.5,c);
      }).join("");
  }
}
