// A receiver control, separate from the sheets that pause a flight.
// Choosing standby or browsing the list leaves the live speaker alone.
import {$,esc,icon,html,attr,text,show} from "./ui.js?v=557c2abf23";
import {mhz,parseMHz,stepFrequency} from "./com.js?v=557c2abf23";

export function tuner({getCom,tune,changed}){
  const dialog=$("tuner"),input=$("dial-input");
  let bank="active";
  const label=s=>s.label+" "+mhz(s.kHz);
  function choose(id){
    dialog.close();
    if(bank==="active")tune(id);
    else if(getCom().preset(id))changed();
  }
  function showBank(next){
    bank=next;
    const radio=getCom();
    for(const b of dialog.querySelectorAll("[data-bank]"))b.setAttribute("aria-pressed",b.dataset.bank===next);
    text("dial-active",mhz(radio.active.kHz));
    text("dial-standby",mhz(radio.standby.kHz));
    text("dial-enter",next==="active"?"Tune":"Set");
    text("tuner-title",next==="active"?"Tune COM 1":"Set standby");
    input.value=mhz(radio[next].kHz);
    show("dial-error",false);
    function list(title,group){
      return `<div class="eyebrow">${esc(title)}</div>`+group.map(s=>{
        const picked=s.id===radio[next].id;
        const mark=picked?icon("check",16):s.id===radio.active.id?"ACT":s.id===radio.standby.id?"STBY":"";
        return `<button type="button" data-freq="${s.id}" aria-pressed="${picked}" aria-label="${esc(label(s))}"><b>${esc(s.local&&s.station!=="departure"?s.name:s.label)}</b><span>${mark}</span><strong>${mhz(s.kHz)}</strong></button>`;
      }).join("");
    }
    html("station-list",list(radio.w.field.name,radio.presets.filter(s=>s.local))+
      list("Other frequencies",radio.presets.filter(s=>!s.local)));
  }
  function open(next){
    showBank(next);
    dialog.showModal();
    dialog.querySelector(".picker-content").scrollTop=0;
    dialog.querySelector('[data-bank="'+next+'"]').focus({preventScroll:true});
  }
  $("active-frequency").onclick=()=>open("active");
  $("standby-frequency").onclick=()=>open("standby");
  $("swap").onclick=()=>tune(getCom().standby.id);
  $("quick-freq").onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.quick)tune(b.dataset.quick);
    else open("active");
  };
  $("tuner-close").onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const b=e.target.closest("button");
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }
    if(b?.dataset.bank)showBank(b.dataset.bank);
    else if(b?.dataset.freq)choose(b.dataset.freq);
    else if(b?.dataset.adjust)stepManual(e.shiftKey,Number(b.dataset.adjust));
  };
  function stepManual(outer,steps){
    input.value=mhz(stepFrequency(parseMHz(input.value)||getCom()[bank].kHz,outer,steps));
    show("dial-error",false);
  }
  input.onfocus=()=>input.select();
  input.oninput=()=>show("dial-error",false);
  input.onkeydown=e=>{
    if(!["ArrowDown","ArrowUp"].includes(e.key))return;
    e.preventDefault();stepManual(e.shiftKey,e.key==="ArrowUp"?1:-1);
  };
  $("dial-form").onsubmit=e=>{
    e.preventDefault();
    const freq=parseMHz(input.value);
    if(freq==null){
      text("dial-error","Use 118.000–136.975 MHz in 25 kHz steps, such as 121.700.");
      show("dial-error");input.focus();input.select();return;
    }
    choose(mhz(freq));
  };
  function render(live,signal){
    const radio=getCom(),{active,standby}=radio;
    text("freq",mhz(active.kHz));text("station",active.label);
    text("stby-freq",mhz(standby.kHz));text("stby-station",standby.label);
    for(const [side,s] of [["active",active],["standby",standby]]){
      attr(side+"-frequency","aria-label",(side==="active"?"Tune COM 1. Active ":"Set standby. Current standby ")+label(s));
      attr(side+"-frequency","title",label(s)+" MHz");
    }
    attr("swap","title","Swap to "+label(standby));
    attr("signal","data-state",signal);
    text("signal",({tx:"TX",rx:"RX",muted:"MUTE",lost:"TEXT"})[signal]||"");
    show("radio-tools",live);
    const q=radio.presets.filter(s=>s.local);
    html("quick-freq",q.map(s=>`<button type="button" data-quick="${s.id}" aria-pressed="${active.id===s.id}" aria-label="Tune ${esc(label(s))}" title="${esc(label(s))}"><span>${esc(s.name)}</span><b>${esc(s.short)}</b></button>`).join("")+
      `<button type="button" id="frequencies" aria-label="All frequencies" title="All frequencies" aria-haspopup="dialog">${icon("list",18)}</button>`);
  }
  return {render,close:()=>dialog.close()};
}
