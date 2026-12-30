// Observation first. No score, no saved attempts and no authorization to fly.
import { h, s } from "../core/util.js?v=352907c997";
import { sampleArt } from "./sample-art.js?v=352907c997";

export const samples=[
  {
    kind:"water",
    prompt:"Would you keep sampling?",
    look:"Look through the side of the cup. Follow the blue tint all the way to the base.",
    alt:"Blue liquid floats above a distinct clear layer at the bottom of the cup.",
    title:"Water below the fuel",
    answer:"Water is denser than avgas. Follow the handbook’s contamination checks and resample every drain. If contamination persists, stay on the ground and get maintenance help."
  },
  {
    kind:"clear",
    prompt:"Does clear mean clean?",
    look:"The slip matches your order. Compare this cup with a white background. Is it the color you expected?",
    alt:"A single transparent layer with no blue tint. There is no visible boundary.",
    title:"This could be all water",
    answer:"One layer can fool you. The sample lacks the blue tint expected from 100LL. Keep the engine off and investigate the fluid and grade before flight."
  },
  {
    kind:"dirt",
    prompt:"Look past the blue tint",
    look:"The fuel looks clear at first. Check what collected near the bottom.",
    alt:"A blue sample with dark particles scattered across the bottom.",
    title:"Debris in the cup",
    answer:"Dirt or deteriorating seals can leave flecks. Follow the sampling procedure. Significant or recurring debris needs qualified maintenance attention before flight."
  },
  {
    kind:"haze",
    prompt:"Where is the dividing line?",
    look:"There is no clear second layer. Try the white background and look at the clarity of the liquid.",
    alt:"The sample has a cloudy, pale blue appearance throughout.",
    title:"Water can stay suspended",
    answer:"Fine droplets can make fuel cloudy before any layer settles. Treat this as possible contamination. Follow the handbook and resolve the cause before flight."
  },
  {
    kind:"normal",
    prompt:"Is this the last check?",
    look:"Check the grade on the receipt and inspect the whole sample. This cup came from just one drain.",
    alt:"One clear blue layer with no visible water, cloudiness or sediment.",
    title:"One sample looks right",
    answer:"You see the expected tint and no obvious debris here. Check every required drain in the handbook’s order. Confirm quantity, grade, caps and vents before moving on."
  },
  {
    kind:"ticket",ticket:"Jet A",
    prompt:"Same color. Same decision?",
    look:"Compare the receipt with the order. Can the color in the cup settle the question?",
    alt:"A clear blue sample, visually identical to the previous one. The receipt shows Jet A.",
    title:"The receipt says Jet A",
    answer:"Stop. Do not start the engine. A mix of avgas and jet fuel can still look blue. Have the grade and any contamination resolved by qualified personnel."
  }
];

export function mount(host,{initial}={}){
  let index=Math.max(0,samples.findIndex(sample=>sample.kind===initial?.kind));
  let white=initial?.white===true,revealed=false;
  const root=h("figure",{class:"viz samples","aria-label":"Fuel sample inspection"});
  const graphic=s("svg",{role:"img"});
  const paper=h("button",{type:"button",class:"sample-paper","aria-pressed":String(white)},h("i",{"aria-hidden":"true"}),"White card");
  const stage=h("div",{class:"stage"},graphic,paper);
  const ticket=h("b"),count=h("span",{class:"sample-count"});
  const record=h("div",{class:"sample-record"},
    h("span",{},"Ordered ",h("b",{},"100LL")),
    h("span",{},"Receipt ",ticket));
  const title=h("strong"),note=h("div"),description=h("div",{class:"sample-description"});
  const alt=h("details",{},h("summary",{},"Describe the sample"),description);
  const region=h("div",{class:"sample-inspect",role:"status","aria-atomic":"true"},title,note);
  const finding=h("div",{class:"sample-inspect sample-finding",role:"status","aria-atomic":"true"});
  const reveal=h("button",{type:"button",class:"btn pri"});
  const button=(label,delta)=>{
    const b=h("button",{type:"button",class:"btn sample-arrow","aria-label":label},delta<0?"←":"→");
    b.onclick=()=>select(index+delta);
    return b;
  };
  const prev=button("Previous sample",-1),next=button("Next sample",1);
  const nav=h("div",{class:"sample-nav"},prev,count,next);
  const report=h("div",{class:"sample-report"},nav,record,region,alt,reveal,finding);
  root.append(stage,report);
  host.append(root);
  function paint(){
    const current=samples[index];
    ticket.textContent=current.ticket||"100LL";
    record.classList.toggle("mismatch",Boolean(current.ticket&&revealed));
    count.textContent="Sample "+(index+1)+" of "+samples.length;
    title.textContent=current.prompt;
    note.textContent=current.look;
    finding.replaceChildren();
    if (revealed) finding.append(h("strong",{},current.title), h("div",{},current.answer));
    description.textContent=current.alt;
    graphic.setAttribute("aria-label",current.alt);
    reveal.textContent=revealed?(index+1===samples.length?"Start again":"Next sample →"):"Show the clue";
    reveal.classList.toggle("pri",!revealed);
    sampleArt(graphic,current.kind,revealed,white);
  }
  function select(i){
    index=(i+samples.length)%samples.length;
    revealed=false;
    alt.open=false;
    paint();
  }
  reveal.onclick=()=>{
    if(revealed)select(index+1);
    else {revealed=true;paint();}
  };
  paper.onclick=()=>{
    white=!white;
    paper.setAttribute("aria-pressed",String(white));
    sampleArt(graphic,samples[index].kind,revealed,white);
  };
  paint();
}
