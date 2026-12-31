// Rehearse a sight picture without exposing the setting that produced it.
// Keep the student's exploration intact and cycle through distinct signals.
import {h} from "../core/util.js?v=9342e66129";

export function lightReading(reveal, options, draw, saved) {
  let round=saved||null;
  const toggle=h("button",{type:"button",class:"light-mode"});
  const check=h("button",{type:"button",class:"light-reveal"});
  const el=h("div",{class:"light-reading"},toggle,check);
  function next() {
    const {cases,current}=options();
    const previous=round?.value??current;
    const remaining=round?.remaining.length?round.remaining:cases.slice();
    const choices=remaining.filter(value=>value!==previous);
    const value=choices[Math.floor(Math.random()*choices.length)];
    round={value,remaining:remaining.filter(v=>v!==value),shown:false};
  }
  function update(){
    toggle.textContent=round?"Explore":"Test yourself";
    check.hidden=!round;
    check.textContent=round?.shown?"Next view →":reveal;
  }
  toggle.onclick=()=>{
    if(round)round=null;else next();
    update();
    draw();
    if(round)check.focus({preventScroll:true});
  };
  check.onclick=()=>{
    if(!round)return;
    if(round.shown)next();else round.shown=true;
    update();
    draw();
  };
  update();
  return {el,get round(){return round;}};
}
