// AWH 20.3. One section at the same scale, with exaggerated deposits.
// Droplet sizes and temperatures are tendencies, not identification limits.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {path,line,label,box,dot,many,blue,gold,ink,dim,grid,arrow} from "./plot.js?v=c7741bf882";
import {edge,shadow,ice} from "./drafting.js?v=c7741bf882";
import {wingRib,edgeSkin} from "./wing-rib.js?v=c7741bf882";

const shapes={
  clean:["Clean","Smooth leading edge","Original contour",65,97,
    "Air meets a smooth curve. Select Rime, then Clear. Look at how far aft the ice can reach as well as how far it sticks out.",
    "The deposits here are enlarged so you can compare shapes."],
  rime:["Rime","Freezing on impact","Trapped air",50,106,
    "Small supercooled drops can freeze almost as soon as they hit. Air trapped between them makes the buildup look white and rough.",
    "Even a small patch of roughness can interrupt smooth flow and reduce maximum lift."],
  clear:["Clear","Water spreads first","Glaze farther aft",201,57,
    "Part of a large drop can stay liquid long enough to spread back before freezing. Clear ice can be hard to see and can form ridges or horns.",
    "Look for the thin film over the upper surface. Large drops can reach beyond protected areas on equipped airplanes."],
  mixed:["Mixed","Two textures","Rough ice and glaze",72,77,
    "Changing conditions can leave a rough white deposit beside denser translucent ice. Either can change the contour of the wing.",
    "In this trainer, avoid icing. If surprised by ice, leave the conditions promptly and use the airplane’s checklist. Identifying the type can wait."]
};
function grain(){
  return path("M108 69L95 68L89 66L84 71L77 71L74 77L65 76L61 82L57 81L56 86L48 87L48 90L42 96L46 99L40 104L44 107L38 113L44 117L42 123L51 123L53 129L57 128L60 134L70 133L75 137L89 138C71 131 60 124 60 111Q59 85 108 69Z",ink,1.2,ice)+
    path("M47 97L54 93 49 109 44 100M46 119L58 117 69 130 62 129M62 87L78 75 71 85","#9cbad4",.9,"#94b2cb")+
    many(21,i=>dot(49+(i*7%9)+Math.pow((i-11)/3,2),86+i*2.1,1+i%3*.27,i%2?edge:"#98b5cf",ink,.4));
}
function glaze(){
  return path("M280 72Q242 62 208 55Q190 55 172 55Q153 55 137 55L121 52L106 53L93 47L85 45L78 48L79 56L70 60Q63 66 65 72Q53 79 52 89L46 97Q40 112 47 120L53 126L49 134L51 143Q59 152 71 149L88 145Q128 152 176 146Q63 147 60 111C59 86 100 64 159 62C201 60 245 66 280 72Z",ice,1.3,"#71baddac")+
    path("M55 96L76 63 81 64 84 51 108 57 92 57 94 60 72 73Z M50 122L61 131 83 143 74 143 57 146 58 137Z","none",0,"#567faa")+
    path("M80 51L87 48 104 55M85 52L93 54M51 109L52 99 58 91M69 69L76 63M54 138Q55 149 71 145M121 55Q141 59 168 57",ink,1.5)+
    path("M115 46Q143 35 182 43M176 38L182 43 175 46",blue,1.6);
}
function scene(k){
  const [,,hint,x,y]=shapes[k];
  const drops=k==="clean"?"":many(22,i=>{
    const r=k==="rime"?1.15:k==="clear"?2.9:i%3===0?2.9:1.15;
    const x=9+i*13%29, y=55+(i*47)%106;
    return line(x-6,y,x,y,edge,.75)+dot(x,y,r,"#73badeaa",blue,.65);
  });
  const deposit=k==="clean"?"":(k==="rime"?"":glaze())+(k==="clear"?"":grain())+
    `<path d="${edgeSkin}" stroke="${shadow}" stroke-width="3.3" fill="none"/><path d="${edgeSkin}" stroke="${gold}" stroke-width="1.65" stroke-dasharray="4 3" fill="none"/>`;
  const w=hint.length*8.7+22, tx=344-w/2;
  return grid(5,5,350,210,14,8)+wingRib+drops+deposit+
    path(`M${x} ${y}L${x+29} 21H${tx}`,gold,1.35)+dot(x,y,3.5,shadow,gold,1.5)+
    box(tx-w/2,8,w,26,shadow,gold,5)+label(tx,26,hint,gold,"middle",14)+
    label(15,190,"Airflow",dim,"start",14)+arrow(16,201,112,201,blue,1.45,7)+
    (k==="clean"?label(345,201,"Section view",dim,"end",14):
      line(191,196,219,196,gold,1.8,"4 3")+label(345,201,"Clean contour",ink,"end",14));
}
export function mount(host,{initial}={}){
  const selection=initial?.mode??"clean";
  const {F,draw}=weatherWindow(host,"ice-shapes","Ice on a wing",220,"AWH 20");
  function show(k){
    const [type,name,hint,,,why,tip]=shapes[k];
    draw(scene(k),(k==="clean"?"Clean wing":type+" ice on the wing")+". "+hint+". "+why,name,why,tip);
  }
  chips(F.ctrl,Object.entries(shapes).map(([k,[name]])=>[k,name]),selection,show,{label:"Ice shape"});
  show(selection);
  return F;
}
