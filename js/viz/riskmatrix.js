// FAA-H-8083-2A fig. 4-1 and p. 4-2: high red, serious yellow, medium
// green, low uncolored. Each rating belongs to a single illustrative
// hazard. These judgments are fixed examples, never live go/no-go advice.
import { htmlScene } from "./kit.js?v=026efb1c50";
import { h } from "../core/util.js?v=026efb1c50";

import { ink,dim,bg,blue,red,gold,line,path,dot,group,box,arrow,many } from "./plot.js?v=026efb1c50";
import { metal,steel,edge,shadow,overhead } from "./drafting.js?v=026efb1c50";
import { river,town,hills,lake,runwayIcon } from "./map-ink.js?v=026efb1c50";

import { riskLevels } from "../../data/lesson-tables.js?v=026efb1c50";

const likelihood = [
  ["Probable","Prob.","could happen repeatedly"],
  ["Occasional","Occas.","could happen sometime"],
  ["Remote","Remote","unlikely, but possible"],
  ["Improbable","Improb.","highly unlikely"]
];
const severity = [
  ["Catastrophic","Catas.","fatalities or total loss"],
  ["Critical","Crit.","severe injury or major damage"],
  ["Marginal","Marg.","minor injury or damage"],
  ["Negligible","Negl.","less than minor harm"]
];
export function riskLevel(row,col){return riskLevels[row][col];}

export const examples = [
  {
    key:"Runway", title:"Running off the end",
    start:[1,1], end:[2,1],
    brief:"A short, wet runway leaves little room for error. What would reduce the chance of an overrun?",
    action:"Choose a longer, dry runway",
    change:"You chose a longer, dry runway. Which part of the original risk changed?",
    initial:"An overrun could cause major damage. Change the plan before accepting that risk.",
    revised:"More room makes an overrun less likely. It could still be just as damaging. Recheck landing distance, wind and runway conditions."
  },
  {
    key:"Weather", title:"Losing sight of terrain",
    start:[0,0], end:[2,0],
    brief:"Clouds are closing in over the pass on your VFR route. Would going around the ridge be enough?",
    action:"Try a route over lower ground",
    change:"You rerouted over lower ground, but cloud bases are still falling. Is the remaining risk acceptable?",
    initial:"An encounter with cloud near terrain could be fatal. The original route is a no-go.",
    revised:"The chance drops, but the consequences are still catastrophic. This option is still a no-go. Delay or cancel."
  },
  {
    key:"Charts", title:"Tablet shuts down",
    start:[1,1], end:[1,3],
    brief:"Over unfamiliar terrain near restricted airspace, the tablet in direct sun holds all your charts. How could you limit the harm if it overheats?",
    action:"Add current paper charts",
    change:"You laid out current paper charts before departure. What happens now if the tablet fails?",
    initial:"Without another way to check the route, a tablet shutdown could lead to a serious navigation error.",
    revised:"The tablet is just as likely to fail. Having the charts open and knowing how to use them limits the consequences. Check other hazards separately."
  }
];

// Given the same aircraft and obstacles, vary pavement and braking room.
// This is a qualitative comparison, not a landing-distance calculation.
function strip(dry){
  const end=dry?279:182;
  const threshold=x=>many(8,i=>line(x,25+4*i,x+10,25+4*i,ink,2.5));
  const pool=(x,y,z)=>group(path("M0 0Q12 -3 27 -1L36 1L22 2L15 4L7 2Z","#5988a9",.7,"#264663")+
    path("M6 0H13 M16 1H25",blue,1),x,y,0,z);
  const apron=box(42,4,54,10,"#1b3043",edge,1)+path("M69 13V29","#243c52",10)+
    path("M69 8V18Q69 26 58 31",gold,.9)+many(3,i=>group(
      box(-7,0,14,9,"#243448",steel,0)+line(-7,5,7,5,dim,.8)+line(-6,9,6,9,ink),51+18*i,1));
  const forest=many(6,i=>many(4,j=>{
    const x=end+10+9*j+2*Math.sin(i*7+j*4),y=8+i*13+3*Math.sin(j+3*i);
    return group(path("M0 -5Q5 -5 4 -1Q6 3 2 4Q-2 7 -4 3Q-7 -1 -4 -3Z","#447276",.9,"#142f37")+
      path("M-3 -1Q-2 -4 1 -3","#77b0aa",.85),x,y,j*47,.7+.25*Math.cos(i*11+j*8));
  }));
  return box(5,15,end-1,49,"#11212e",edge,3)+apron+forest+
    box(11,20,end-11,39,"#22374d",steel,1)+line(11,22,end,22,metal,.8)+line(11,57,end,57,metal,.8)+
    threshold(16)+threshold(end-15)+line(35,39.5,end-22,39.5,dim,1.4,"9 10")+
    (dry?"":pool(30,47,.72)+pool(106,28,.97)+pool(129,49,.79)+pool(37,30,.5))+
    overhead(78,40,58,90)+arrow(104,39.5,end-19,39.5,gold,2.4,6)+
    path(`M78 69v7H${end}v-7`,gold,1.4)+dot(78,76,2.5,gold)+dot(end,76,2.5,gold);
}
function valley(around){
  const cloud=(x,y,z)=>group(path("M-62 5Q-73 -9 -46 -12Q-40 -27 -16 -19Q1 -28 31 -12Q60 -16 64 0Q69 9 45 11Q31 24 6 16Q-16 23 -36 10Q-52 15 -62 5Z",metal,1,"#cbe4ff44")+
    path("M-39 -7Q-35 -17 -18 -13Q4 -24 20 -11 M25 8Q38 10 43 5",ink,.9),x,y,0,z);
  return river("M3 59Q21 56 39 66T82 68C103 50 109 69 125 60S147 44 144 33Q142 22 157 5",2.5)+
    town(54,62,.58,19)+lake(233,52,.53,-18)+hills(116,22,.55,19,"#53655f")+hills(182,13,.74,4,"#525e5e")+
    cloud(167,22,1.05)+cloud(104,29,.72)+
    line(44,28,297,28,around?dim:gold,around?1.2:2,"6 4")+
    (around?path("M44 28L107 74H230L297 28",shadow,5)+path("M44 28L107 74H230L297 28",gold,2)+
      dot(107,74,3,bg,gold,1.6)+dot(230,74,3,bg,gold,1.6):"")+
    runwayIcon(297,28,42,gold,9)+overhead(24,28,49,around?125:90);
}
function charts(backup){
  const route=lake(25,11,.45)+town(83,39,.39,16)+hills(62,14,.205)+
    river("M0 37Q24 25 30 36T67 41Q83 31 99 34",1.4)+
    dot(20,28,14,"none",steel,.9)+path("M20 28L53 39L85 13",gold,1.6)+
    dot(53,39,2.5,bg,gold)+runwayIcon(20,28,55,blue,5)+runwayIcon(85,13,120,blue,5);
  const heat=path("M-4 5V-12A4 4 0 0 1 4 -12V5A8 8 0 1 1 -4 5Z",metal,1.4,shadow)+
    dot(0,12,5.4,red)+line(0,12,0,-9,red,4)+
    many(3,i=>line(7,-11+5*i,12,-11+5*i,metal,1.4));
  const screen=box(0,0,122,73,"#172a40",steel,8)+box(6,5,106,63,shadow,edge,4)+dot(117,36,1.6,steel)+
    group(route,9,10)+box(6,5,106,63,"#040d1c9e","none",4)+dot(59,36,26,shadow,red,1.25)+group(heat,56,33);
  const paper=path("M0 8L37 0L72 10L106 1V58L72 67L37 57L0 65Z",metal,1.3,"#1a3145")+
    path("M0 8L37 0V57L0 65Z M72 10L106 1V58L72 67Z",steel,.8,"#9cd8ff11")+group(route,4,7);
  return group(screen,backup?23:99,5)+(backup?group(paper,189,9):"");
}
const sketch=(key,after)=>key==="Runway"?strip(after):key==="Weather"?valley(after):charts(after);

export function mount(host,{initial:scenario}={}){
  const {F,body}=htmlScene(host,{cls:"risk-lab"});
  let index=scenario?.index??0,after=false,custom=null;
  const button = (name,onclick) => h("button",{type:"button",onclick},name);
  const tabs=examples.map(({key},i)=>button(key,()=>{
    index=i; after=false; custom=null; update();
  }));
  const title=h("h3"),brief=h("p"),art=h("div",{class:"rm-art","aria-hidden":"true"});
  const action=button("",()=>{
    if(!custom)after=!after;
    custom=null; update();
  });
  action.className="rm-action";
  const setup=h("div",{class:"rm-setup"},
    h("div",{class:"rm-tabs",role:"group","aria-label":"Example hazard"},tabs),
    art,title,brief,action);
  const grid=h("div",{class:"rm-grid",role:"group","aria-label":"Risk by likelihood and severity"});
  const head=([word,short])=>h("div",{class:"rm-head",title:word},
    h("span",{},word),h("abbr",{"aria-label":word},short));
  const rows=likelihood.map(head),cols=severity.map(head);
  rows.forEach(el=>el.classList.add("rm-row"));
  cols.forEach(el=>el.classList.add("rm-col"));
  grid.append(h("span"),...cols);
  const cells=riskLevels.map((line,r)=>{
    grid.append(rows[r]);
    return line.map((level,c)=>{
      const b=button(level,()=>{custom=[r,c];update();});
      b.className="rm-"+level.toLowerCase();
      b.setAttribute("aria-label",`${likelihood[r][0]} likelihood, ${severity[c][0]} severity, ${level} risk`);
      grid.append(b);
      return b;
    });
  });
  const result=h("h4"),reading=h("div",{class:"rm-reading"}),note=h("p");
  const hint=h("div",{class:"rm-hint"});
  const table=h("div",{class:"rm-table"},
    h("div",{class:"rm-axes"},h("span",{},"Likelihood ↓"),h("span",{},"Severity →")),
    grid,hint);
  body.append(setup,table,h("div",{class:"rm-result","aria-live":"polite","aria-atomic":"true"},result,reading,note));
  function update(){
    const ex=examples[index],initial=riskLevel(...ex.start);
    const [row,col]=custom||(after?ex.end:ex.start);
    const level=riskLevel(row,col);
    const [chance,,meaning]=likelihood[row],[impact,,harm]=severity[col];
    tabs.forEach((el,i)=>el.setAttribute("aria-pressed",String(i===index)));
    title.textContent=ex.title;
    brief.textContent=after?ex.change:ex.brief;
    art.innerHTML=`<svg viewBox="0 0 320 84">${sketch(ex.key,after)}</svg>`;
    action.textContent=custom?"Return to example":after?"Show original plan":ex.action;
    rows.forEach((el,r)=>el.classList.toggle("rm-active",row===r));
    cols.forEach((el,c)=>el.classList.toggle("rm-active",col===c));
    const compare=after&&!custom;
    cells.forEach((line,r)=>line.forEach((el,c)=>{
      const current=row===r&&col===c;
      el.classList.toggle("rm-origin",compare&&r===ex.start[0]&&c===ex.start[1]);
      el.classList.toggle("rm-now",compare&&current);
      el.setAttribute("aria-pressed",String(current));
    }));
    const sameChance=row===ex.start[0];
    hint.textContent=!compare?"Select any cell to explore the matrix.":
      sameChance?"→ Less harm · Same likelihood":"↓ Less likely · Same severity";
    result.dataset.level=level.toLowerCase();
    result.textContent=custom?"Explore · "+level+" risk":after?initial+" → "+level+" risk":level+" risk";
    reading.textContent=!compare?chance+" likelihood · "+impact.toLowerCase()+" severity":
      sameChance?"Severity · "+severity[ex.start[1]][0]+" → "+impact:
      "Likelihood · "+likelihood[ex.start[0]][0]+" → "+chance;
    note.textContent=custom?
      `The event ${meaning}, with ${harm}. ${level==="High"||level==="Serious"?"Change the plan and reassess before proceeding.":"Look for more ways to reduce exposure and assess the rest of the flight."}`:
      after?ex.revised:ex.initial;
  }
  update();
  // Spell out each axis wherever its longest word fits. Measure the real
  // text so zoom and font fallbacks never clip a header.
  function fitHeads(){
    if(!grid.clientWidth)return;
    grid.classList.add("rm-measured");
    grid.classList.remove("rm-short-rows","rm-short-cols");
    const clipped=()=>cols.some(el=>el.firstChild.offsetWidth>el.clientWidth);
    if(!clipped())return;
    grid.classList.add("rm-short-rows");
    if(!clipped())return;
    grid.classList.replace("rm-short-rows","rm-short-cols");
    if(Math.min(...cells[0].map(el=>el.clientWidth))<54)grid.classList.add("rm-short-rows");
  }
  let width=0;
  const watch=new ResizeObserver(()=>{
    if(grid.clientWidth===width)return;
    width=grid.clientWidth; fitHeads();
  });
  watch.observe(grid);
  F.on(()=>watch.disconnect());
  document.fonts?.ready.then(fitHeads);
  return {destroy(){F.destroy();}};
}
