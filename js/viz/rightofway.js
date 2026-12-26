// 14 CFR 91.113(b)–(g). A course change in these sketches is one
// example. In crossing cases the rule requires giving way well clear,
// without prescribing a specific turn or amount of heading change.
import { frame, chips } from "./base.js?v=ca0d48736e";
import { s, h } from "../core/util.js?v=ca0d48736e";
import { box,label,group,path,line,grid,ink,dim,blue,gold } from "./plot.js?v=ca0d48736e";
import { aircraft,overhead,edge,shadow,steel } from "./drafting.js?v=ca0d48736e";
import { mapBackground } from "./map-ink.js?v=ca0d48736e";

const cases={
  conv:["Converging","A","A flies north. B approaches from the east, flying west.","A sees B on the right. For these converging airplanes at about the same altitude, A gives way. Turning behind and well clear of B is one option.","d"],
  swap:["Other side","B","A flies north. B approaches from the west, flying east.","B now sees A to its right. B gives way. Picture looking out of each cockpit to see whose right side the other airplane is on.","d"],
  head:["Head-on","Both","A flies east and B flies west on the same line.","Each pilot changes course to the right. Facing opposite directions, the pilots move toward opposite sides of the picture.","e"],
  over:["Overtaking","A","A is catching B from behind on the same track.","B has the right of way. A must alter course to the right to pass well clear. Passing over or under B could put A in a blind spot.","f"],
  land:["Landing","B","Both airplanes are approaching to land. A is lower and ahead. Neither is on final.","The lower airplane normally has priority here. Being lower never lets a pilot cut in front of an aircraft already on final or overtake it.","g"],
  cat:["Glider","B","Glider A flies north. Airplane B comes from A’s right.","The glider has priority over the powered airplane in this crossing. The right-side rule applies to converging traffic of the same category.","d"]
};
const trail=(d,x,y,a)=>`<g stroke-dasharray="5 4">${path(d,gold,2.6)}</g>`+
  group(path("M-6 -5L0 0 -6 5",gold,2),x,y,a);
const direct=(x,y,deg,len)=>group(path(`M0 0H${len}m-7 -4 7 4-7 4`,dim,1.6),x,y,deg);
const sail=(x,y)=>group(
  path("M-50 2L-47 -1 -3 -5 0 -4 3 -5 47 -1 50 2 3 1 0 3 -3 1Z",ink,1.2,"#233c50")+
  path("M0 -17Q5 -12 3 1L1 22 10 24V26H-10V24L-1 22 -3 1Q-5 -12 0 -17Z",ink,1.2,"#233c50")+
  path("M0 -13Q3 -9 1 -4H-1Q-3 -9 0 -13Z",gold,1,gold)+line(-34,1,-12,0,steel,.8)+line(34,1,12,0,steel,.8),x,y);
const north=path("M24 52V23L19 33 24 30 29 33 24 23",steel,1.15,steel)+label(24,17,"N",dim,"middle",12);
const backdrop=`<g opacity=".34" transform="scale(1 1.15)">${mapBackground()}</g>`+grid(0,0,360,222,16,10)+north;
function landing(){
  return path("M0 176L35 152 75 166 126 148 199 184 254 169 275 189 337 157 365 160V225H0Z",edge,.9,"#11263a")+
    path("M0 187L45 172 85 188 124 183 206 197 299 188 375 189V226H0Z","#385676",1,"#0e1b2b")+
    box(0,207,360,15,"#192f40",edge,0)+
    aircraft(217,134,114,-4)+aircraft(84,49,114,0)+
    line(22,138,153,138,edge,1,"3 4")+line(150,49,333,49,edge,1,"3 4")+
    path("M305 54V133M300 59L305 54 310 59M300 128L305 133 310 128",blue,1.4);
}
function sketch(id,shown){
  const [,who]=cases[id];
  const tag=(x,y,t,n=t)=>{
    const color=shown&&(who==="Both"||t===who)?gold:ink;
    const w=n.length*8.8+15;
    return box(x-w/2,y-14,w,23,shadow,color,5)+label(x,y+2,n,color,"middle",14);
  };
  const notes=text=>line(10,222,350,222,edge)+label(180,243,text,dim,"middle",13);
  if(id==="land")return landing()+tag(220,174,"A","A · Lower")+tag(86,90,"B","B · Higher")+notes("Side view · Neither on final");
  if(id==="head")return backdrop+
    direct(91,110,0,67)+direct(269,110,180,67)+
    (shown?trail("M91 114C132 119 132 178 215 178",215,178,0)+trail("M269 106C228 101 228 42 145 42",145,42,180):"")+
    overhead(60,110,86,90)+overhead(300,110,86,-90)+tag(60,47,"A")+tag(300,177,"B")+notes("Opposite tracks · Same altitude");
  if(id==="over")return backdrop+direct(99,85,0,61)+direct(265,85,0,71)+
    (shown?trail("M97 93C152 117 134 180 210 180H329",329,180,0):"")+
    overhead(66,85,80,90)+overhead(229,85,80,90)+
    tag(63,149,"A","A · Faster")+tag(231,147,"B","B · Slower")+notes("Same track · Same altitude");
  const swap=id==="swap",x=swap?231:129;
  return backdrop+direct(x,145,-90,52)+direct(swap?94:266,65,swap?0:180,80)+
    path(`M${x-5} 60l10 10m-10 0 10 -10`,steel,1.4)+
    (shown?(swap?trail("M98 71Q170 79 166 188",166,188,90)
      :id==="cat"?trail("M265 61Q215 56 201 18",201,18,-110)
      :trail("M134 145Q153 103 241 112",241,112,4)):"")+
    (id==="cat"?sail(x,169):overhead(x,169,86))+
    overhead(swap?61:299,65,81,swap?90:-90)+
    tag(x,210,"A",id==="cat"?"A · Glider":"A")+tag(swap?60:300,128,"B",id==="cat"?"B · 172":"B")+
    notes("Converging · Same altitude");
}

export function mount(host,opts={}){
  const F=frame(host,{cls:"capin principle rowv",heading:true,corners:{tl:"Who gives way?",tr:"14 CFR 91.113"}});
  const plot=s("svg",{role:"img",class:"full",viewBox:"0 0 360 254"},F.stage);
  const draft=opts.draft?.state||{};
  const scene=chips(F.ctrl,Object.entries(cases).map(([id,c])=>[id,c[0]]),draft.scene??opts.initial?.scene??"conv",()=>{
    answer.set(null);draw();
  },{label:"Traffic situation"});
  const field=h("div",{class:"yield-question"});
  field.append(h("span",{class:"label"},"Who must give way?"));
  F.ctrl.append(field);
  const answer=chips(field,["A","B","Both"],draft.answer||null,draw,{label:"Who must give way?"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const id=scene.value,[title,who,desc,why,section]=cases[id];
    const pick=answer.value;
    plot.innerHTML=sketch(id,!!pick);
    plot.setAttribute("aria-label",desc+" "+(id==="land"?"":"Both are at about the same altitude. ")+(pick?why:""));
    const result=who==="Both"?"Both turn right":who+" gives way";
    F.explain(pick?
      `<b>${pick===who?"Correct. ":"Check again. "}${result}.</b><p>${why}</p><span class="src">14 CFR 91.113(${section})</span>`:
      `<b>${title}</b><p>${desc} Choose a response to check your reasoning.</p>`);
  }
  draw();
  return {destroy(){
    if(opts.draft)opts.draft.state={scene:scene.value,answer:answer.value};
    F.destroy();
  }};
}
