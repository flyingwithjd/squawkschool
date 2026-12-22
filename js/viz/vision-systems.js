// One approach and a temporary obstacle, viewed three ways. No credit
// for reduced visibility is assumed. The sensor is only an illustration
// of a possible infrared image, not an EFVS procedure or cockpit layout.
import {chips,slider} from "./base.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {box,dot,group,label,line,many,path,poly,dim,ink,gold,green,blue} from "./plot.js?v=d1044e3f4b";
import {edge,steel,shadow,halo,ridges,hangar} from "./drafting.js?v=d1044e3f4b";
import {approachPaint,end} from "./approach-paint.js?v=d1044e3f4b";

const {marks,numbers}=approachPaint(100);
const sources={
  model:["Synthetic","Computed terrain",blue],
  sensor:["Sensor","Infrared example",green],
  view:["Outside","Natural vision",gold]
};
const road=(x,z)=>[180+1360*x/(434+z),45+1360*46/(434+z)];
const point=([x,z])=>road(x,z);
const patch=(x,z,w,d,c)=>path(poly([road(x-w/2,z),road(x+w/2,z),road(x+w/2,z+d),road(x-w/2,z+d)])+"Z","none",0,c);

function vehicle(ir){
  const body=ir?"#9dabb6":"#a78739",bright=ir?"#f6ffff":"#ffdd82",glass=ir?"#1a2d36":"#11223a";
  return `<g class="vision-truck">`+
    path("M-22 -3V-12H1V-18H10L16 -11 21 -9V-3Z",bright,.9,body)+
    path("M3 -16H9L14 -11H3ZM-20 -10H-4V-7H-20Z",glass,.8,glass)+
    path("M1 -18V-4M10 -9V-6M-24 -3H23",bright,1.3)+
    box(13,-9,7,4,ir?ink:body,"none",0)+
    [-14,13].map(x=>dot(x,-3,3.6,shadow,ir?dim:steel,1)+dot(x,-3,1.3,dim)).join("")+
    (ir?box(18,-8,3,2,ink,"none",0):halo(6,-20,11,"#ffbb43")+halo(21,-6,8,ink)+halo(-22,-6,7,"#ff6c4b"))+
    "</g>";
}
function picture(mode,offset) {
  const model=mode==="model",ir=mode==="sensor";
  const sky=model?"#1d426b":ir?"#09141c":"#0a1320",ground=model?"#293e38":ir?"#49565b":"#101d2c";
  const paint=model?"#a4b3c0":ir?"#77818c":"#64758b";
  const top=box(0,0,360,46,sky,"none",0)+ridges(45,26)+box(0,45,360,155,ground,"none",0);
  const runway=patch(0,0,100,end,model?"#172637":ir?"#2a373e":"#192938")+
    [-1,1].map(s=>line(...road(s*50,0),...road(s*50,end),model?ink:steel,1)).join("")+
    marks.map(([x,z,w,d])=>patch(x,z,w,d,paint)).join("")+
    numbers.map(contours=>`<path d="${contours.map(ring=>poly(ring.map(point))+"Z").join("")}" fill-rule="evenodd" fill="${paint}"/>`).join("");
  const grid=many(18,i=>line(...road((i-9)*47,-25),...road((i-9)*47,end),"#6f978651",.9))+
    many(18,i=>{const y=road(0,i*230)[1];return line(0,y,360,y,"#6f978651",.9)});
  const local=hangar(22,62,.9)+hangar(59,60,.67)+hangar(284,62,1.1)+hangar(317,62,1.05);
  const lights=many(9,i=>halo(...road((i-4)*11,0),9,"#85efb9"))+
    many(22,i=>[-1,1].map(s=>halo(...road(53*s,(i+1)*200),1.7+6/(1+i),i<14?"#fff5e2":"#ffc971")).join(""));
  const reticle=path("M12 49V39H22M338 39H348V49M12 157V167H22M338 167H348V157",green,1.4)+
    line(24,83,60,83,green,1.5)+line(300,83,336,83,green,1.5);
  const truck=group(`<ellipse cx="1" cy="-1" rx="25" ry="3.5" fill="#050c147a"/>`+vehicle(ir),...road(offset,373));
  return top+(model?grid:local)+runway+(model?"":(ir?reticle:lights)+truck);
}

export function mount(host) {
  const {F,draw}=weatherWindow(host,"vision-systems","Same approach",250,"PHAK 17");
  const mode=chips(F.ctrl,Object.entries(sources).map(([k,v])=>[k,v[0]]),"model",render,{label:"Image source"});
  const movement=slider(F.ctrl,{label:"Truck position",min:-85,max:85,step:5,value:0,
    fmt:x=>x===0?"Centerline":Math.abs(x)+" ft "+(x<0?"left":"right"),oninput:render});
  function render(){
    const source=mode.value, x=movement.value;
    const [,name,tint]=sources[source];
    const on=Math.abs(x)<=60;
    const text=on?"On the runway":"Beside the runway";
    const loc=x===0?"centered":Math.abs(x)+" ft "+(x<0?"left":"right")+" of center";
    const art=`<g class="vision-display"${source==="sensor"?' style="filter:grayscale(1)"':""}>${picture(source,x)}</g>`+
      box(8,8,168,25,"#0d1926ed",edge,4)+label(17,26,name,tint,"start",15)+
      box(0,200,360,50,shadow,"none",0)+label(12,221,"Truck",dim,"start",14)+label(12,240,text,gold,"start",15)+
      box(214,202,76,48,"#19293c",edge,0)+line(252,203,252,248,dim,1.6,"7 4")+
      line(172,226,334,226,steel,1,"3 4")+
      group(box(-8,-4,16,8,gold,shadow,1)+box(2,-3,2,6,shadow,"none",0),252+x*.76,226);
    const [title,why]=source==="model"?[
      "Did the runway change?",
      "Move the truck. Its position changes in the plan below, but the synthetic runway stays empty. The terrain picture uses stored data and aircraft position. It can miss a vehicle on the surface."
    ]:source==="sensor"?[
      "Heat contrast can reveal a vehicle",
      "This infrared example shows a warm truck. A live sensor can also miss hazards. Its image depends on conditions, contrast and the sensor. This picture alone gives no authority to continue."
    ]:[
      on?"Runway occupied. Go around.":"Keep checking the runway",
      "Scan the real runway and its approaches. If it’s occupied or you’re unsure it’s safe to land, go around. A vehicle off the pavement can still pose a hazard."
    ];
    draw(art,name+". Truck "+loc+". "+text+". "+(source==="model"?"Absent from the synthetic image.":"Visible in this example."),title,why,
      "Illustrative views. On a VFR flight you still need the required flight visibility and cloud clearance. PHAK 17 · 14 CFR 91.155.");
  }
  render();
  return F;
}
