// AFH Figure 18-5. The dashed arc is a geometric construction. The aircraft
// stops at ground contact, even while the diagram measures the rest of the arc.
import {chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {box,dot,grid,label,line,many,path,plane,dim,ink,gold,red,blue,bg} from "./plot.js?v=9342e66129";
import {halo,edge,shadow} from "./drafting.js?v=9342e66129";

const stages=[
  ["4 sec",4,"A head start for gravity","Four seconds pass before the turn starts. At the assumed descent rate that uses about 67 ft. In a real climb, delaying the pitch change also costs airspeed. Lower the nose promptly to protect it."],
  ["18 sec",18,"The ground comes first","At 1,000 ft/min the available 300 ft lasts 18 seconds. Only 14 seconds of that went into the turn. At 3° per second, the heading has changed just 42°."],
  ["180°",64,"Opposite heading, wrong line","The dashed path shows where a half circle would end if we had the height. The radius is about 2,100 ft. Two radii put us about 4,200 ft to one side, parallel to the runway."],
  ["225°",79,"Pointing back still costs more","Another 45° takes 15 more seconds. Even with enough height to get this far, the airplane would still have to glide to the field and line up. The airplane in this example ran out of height at 18 seconds."]
];
export function budget(seconds){
  const ground=300*60/1000;
  return {used:Math.round(seconds*1000/60), left:Math.round(Math.max(0,300-seconds*1000/60)),
    flown:Math.max(0,Math.min(seconds,ground)-4)*3,arc:Math.max(0,seconds-4)*3};
}
function point(deg){
  const a=deg*Math.PI/180;
  return [107-64*Math.cos(a),106-64*Math.sin(a)];
}
function chart({used,left,flown,arc},i){
  const [x,y]=point(flown), [u,v]=point(arc);
  const turn=arc>0, geometry=arc>flown;
  const map=box(0,0,200,228,"#102034","none",0)+
    path("M-2 187L28 164 67 164 98 212 149 210 169 229H-2M-2 58L30 44 19 20H-2M102 118L156 149 128 180 69 147Z",edge,.9,"#182d41")+
    path("M5 -2Q-4 45 48 65T155 174Q158 194 205 208","#244e68",4)+
    grid(0,0,198,228,11,12)+line(43,47,43,170,dim,1,"4 5")+
    path("M32 183H22V219H32M20 202H12V192H22",dim,1.2,"#24374d")+
    box(34,168,18,55,"#38495b",ink,1)+line(43,179,43,212,ink,1.3,"5 4")+
    many(4,j=>line(37+j*4,170,37+j*4,175,ink,2)+line(37+j*4,216,37+j*4,221,ink,2))+
    line(43,168,43,119,blue,1.6,"4 4")+dot(43,119,3,gold)+line(43,119,43,106,gold,2.5)+
    (turn?path(`M43 106A64 64 0 0 1 ${x} ${y}`,gold,2.6):"")+
    (turn?`<path d="M${x} ${y}A64 64 0 ${arc-flown>180?1:0} 1 ${geometry?u:171} ${geometry?v:106}" stroke="${blue}" stroke-width="2" fill="none" stroke-dasharray="5 5"/>`:"")+
    (i===1?dot(171,106,4,shadow,blue,2)+label(171,131,"180°",blue):"")+
    (geometry?
      line(43,106,171,106,blue,1.4)+path("M43 101v10M171 101v10",blue,1.4)+
      box(64,80,87,20,shadow)+label(107,95,"4,200 ft",ink)+
      (i===3?line(u,v,121,177,blue,1.3,"2 4"):line(u,v,u,161,blue,1.3,"2 4"))+
      dot(u,v,13,shadow,blue,1)+plane(u,v,arc,.62,blue)+
      label(i===3?176:174,i===3?174:136,arc+"°",blue,"middle",14):"")+
    halo(x,y,21)+plane(x,y,flown,.82,gold)+
    (turn?path("M69 52L79 22H83",gold,1.3)+label(87,26,"Ground · "+flown+"°",gold,"start",14):"")+
    path("M43 119L54 129",gold,1)+box(53,121,94,23,shadow)+label(100,137,"Power loss",gold,"middle",14)+
    label(67,192,"Departure",dim,"start",14)+label(67,216,"runway",dim,"start",14);
  const col=left?gold:red;
  return map+box(201,0,159,228,bg,"none",0)+line(201,0,201,228,edge,1)+
    label(215,22,geometry?"Time for "+arc+"°":"Time elapsed",dim,"start")+
    label(215,51,stages[i][1]+" sec",geometry?blue:ink,"start",20)+
    line(215,64,346,64,edge)+label(215,82,geometry?"Height needed":"Height used",dim,"start")+
    label(215,112,(geometry?"≈":"")+used.toLocaleString("en-US")+" ft",geometry?blue:ink,"start",20)+
    line(215,126,346,126,edge)+label(215,146,geometry?"Short by":"Height left",dim,"start")+
    label(215,176,(geometry?"≈"+(used-300).toLocaleString("en-US"):left)+" ft",col,"start",20)+
    (geometry?box(215,187,131,10,red,"none",1)+box(215,187,131*300/used,10,gold,"none",1):
      many(15,j=>box(215+8.8*j,187,6.4,10,j<Math.round(left/20)?col:edge,"none",1)))+
    label(215,218,"Start 300 ft",geometry?gold:dim,"start",14);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"turn-cost","The turn back",228,"AFH 18-5");
  let i=draft.turnStage??initial?.turnStage??1;
  const steps=chips(F.ctrl,stages.map(([t],n)=>[n,t]),i,v=>{i=v;render();},{label:"Time or heading change"});
  for(const button of steps.el.children)button.style.paddingInline="clamp(6px, 2vw, 14px)";
  function render(){
    draft.turnStage=i;
    const [,seconds,title,detail]=stages[i], b=budget(seconds);
    const desc=`${seconds} seconds would cost ${b.used} ft. The airplane has turned ${b.flown}° with ${b.left} ft left. `+
      (b.used>300?`A ${b.arc}° turn would come up about ${b.used-300} ft short. `:"");
    draw(chart(b,i),desc+detail,title,detail,
      "FAA example over level ground. Assume 65 kt, 1,000 ft/min and no wind. Gold stops at the ground. Blue shows where a turn with more height would lead. Never use this to set a turnback altitude.");
  }
  render();
  return F;
}
