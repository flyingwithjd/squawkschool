// FAA-H-8083-2A fig. 4-1. Each rating belongs to a single illustrative
// hazard. These judgments are fixed examples, never live go/no-go advice.
import { htmlScene } from "./kit.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";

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
const levels = [
  ["High", "High", "Serious", "Medium"],
  ["High", "Serious", "Medium", "Low"],
  ["Serious", "Medium", "Medium", "Low"],
  ["Medium", "Medium", "Medium", "Low"]
];
export function riskLevel(row,col){return levels[row][col];}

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
    key:"Charts", title:"Losing access to a chart",
    start:[1,1], end:[1,3],
    brief:"All your charts are on one tablet that could overheat. Can you limit the harm if it shuts down?",
    action:"Add current paper charts",
    change:"You laid out current paper charts before departure. What happens now if the tablet fails?",
    initial:"Without another way to check the route, a tablet shutdown could lead to a serious navigation error.",
    revised:"The tablet is just as likely to fail. Having the charts open and knowing how to use them limits the consequences. Check other hazards separately."
  }
];

const own = new URL("../../assets/skyhawk-overhead.png",import.meta.url).href;
const plane = (x,y) => `<image x="${x-23}" y="${y-32}" width="46" height="64" transform="rotate(90 ${x} ${y})" href="${own}"/>`;
const gold = "#ffb54f", edge = "#68829e";
function sketch(key,after){
  if(key==="Runway"){
    const width=after?272:185;
    return `<rect x="24" y="22" width="${width}" height="40" rx="2" fill="#1b3046" stroke="${edge}"/>
      <path d="M35 25v34m${width-22} -34v34" stroke="#b8cee6" stroke-width="9" stroke-dasharray="3 2"/>
      <path d="M52 42h${width-56}" stroke="#9cb3cd" stroke-width="2" stroke-dasharray="13 12"/>
      ${after?"":'<path d="M54 31h14m-9 4h31m39 18h33m-22 4h8m-3-27h20m-8 4h22" stroke="#6caddc"/>'}
      <path d="M125 42H${width+6}" stroke="${gold}" stroke-width="2.5"/><path d="M${width} 36l7 6-7 6" stroke="${gold}" fill="none" stroke-width="2"/>
      ${plane(88,42)}`;
  }
  if(key==="Weather"){
    return `<g fill="#17293c" stroke="${edge}">
        <path d="M65 0l51 27 27-8 30 19 43-23L250 0"/><path d="M97 0l24 15 23-6 30 17L218 0"/>
      </g>
      <path d="M101 33q-8-16 19-16 20-18 45-4 22-10 38 7 25-4 16 12 9 12-17 14-18 8-35 0-23 9-41 0-34 0-25-13z" fill="#afcde4" fill-opacity=".17" stroke="#b2c8df"/>
      <path d="M65 30H285" stroke="${after?edge:gold}" stroke-width="2" stroke-dasharray="6 5"/>
      ${after?`<path d="M65 30l45 38h122l53-38" stroke="${gold}" stroke-width="2" fill="none"/>`:""}
      <circle cx="285" cy="30" r="5" stroke="${gold}" fill="#0e1721" stroke-width="2"/>${plane(36,30)}`;
  }
  return `<g transform="translate(${after?32:99} 7)">
    <rect width="122" height="70" rx="8" fill="#132438" stroke="${edge}"/>
    <rect x="6" y="5" width="106" height="60" rx="3" fill="#09131e" stroke="#283e57"/>
    <circle cx="117" cy="35" r="1.5" fill="${edge}"/>
    <path d="M59 17L39 51H79Z M59 28v10m0 4v3" stroke="${gold}" stroke-width="2" fill="none"/>
    </g>${after?`<g transform="translate(183 12)">
      <path d="M0 8l37-8 34 9 33-8v55l-33 8-34-10-37 8z" stroke="#a8c3de" fill="#1b2d42"/>
      <path d="M37 0v54m34 10V9m-65 37 14-9-2-14 22-8 35 31 23-10" stroke="${edge}" fill="none"/>
      <circle cx="23" cy="24" r="14" stroke="${edge}" fill="none"/>
      <path d="M23 24l32 16 32-20" stroke="${gold}" stroke-width="2" fill="none"/>
      <circle cx="23" cy="24" r="3" fill="${gold}"/><circle cx="87" cy="20" r="3" fill="${gold}"/>
      </g>`:""}`;
}

export function mount(host){
  const {F,body}=htmlScene(host,{cls:"risk-lab"});
  let index=0,after=false,custom=null;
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
  grid.append(h("span"),...cols);
  const cells=levels.map((line,r)=>{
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
  const table=h("div",{class:"rm-table"},
    h("div",{class:"rm-axes"},h("span",{},"Likelihood ↓"),h("span",{},"Severity →")),
    grid,h("div",{class:"rm-hint"},"Select any cell to explore the matrix."));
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
    cells.forEach((line,r)=>line.forEach((el,c)=>{
      el.classList.toggle("rm-origin",!custom&&after&&r===ex.start[0]&&c===ex.start[1]);
      el.setAttribute("aria-pressed",String(row===r&&col===c));
    }));
    result.textContent=custom?"Explore · "+level+" risk":after?initial+" → "+level+" risk":level+" risk";
    reading.textContent=chance+" likelihood · "+impact.toLowerCase()+" severity";
    note.textContent=custom?
      `The event ${meaning}, with ${harm}. ${level==="High"||level==="Serious"?"Change the plan and reassess before proceeding.":"Look for more ways to reduce exposure and assess the rest of the flight."}`:
      after?ex.revised:ex.initial;
  }
  update();
  return {destroy(){F.destroy();}};
}
