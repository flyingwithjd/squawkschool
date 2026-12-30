import { h } from "./util.js?v=352907c997";

// Reject incomplete values before grading. A malformed time or an empty
// letter shouldn't cost a student an attempt or reveal the solution.
export function readAnswer(p,s) {
  if(p.options)return p.options.includes(s)?s:null;
  s=s.trim();
  if(p.time){
    if(p.local&&/z$/i.test(s))return null;
    const m=s.match(/^([01]?\d|2[0-3]):?([0-5]\d)Z?$/i);
    return m?Number(m[1])*100+Number(m[2]):null;
  }
  if(p.signed)s=s.replace(/^−/,"-").replace(/^\+(?=[\d.,])/,"");
  // Large quantities can be written exactly as shown, e.g. 4,200 lb.
  // A comma on a decimal keypad still reads as a decimal separator.
  if(!p.digits&&(!p.decimal||p.grouped)&&/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replaceAll(",","");
  else if(p.decimal)s=s.replace(",",".");
  if(!p.decimal&&!p.digits)s=s.replace(/\.0+$/,"");
  const body=p.signed&&s.startsWith("-")?s.slice(1):s;
  if(!(p.decimal?/^(?:\d+(?:\.\d+)?|\.\d+)$/:/^\d+$/).test(body))return null;
  if(p.digits&&s.length>p.digits)return null;
  const n=Number(s);
  // 000° and 360° are the same direction. Runway 00 is never valid.
  if(n===0&&p.north)return 360;
  const min=p.min??(p.signed?-Infinity:0);
  return Number.isFinite(n)&&n>=min&&n<=(p.max??Infinity)?n:null;
}

export function answerMatches(p,value){
  if(value===null)return false;
  if(p.range)return value>=p.range[0]&&value<=p.range[1];
  if(p.tolerance)return Math.abs(p.value-value)<=p.tolerance+1e-9;
  return p.value===value;
}

// Keep related controls and feedback together, scrolling only their own
// sheet or page. On a short screen, give the most important part priority.
export function revealAnswer(first,last=first,priority=first){
  const sheet=first.closest("dialog"), view=window.visualViewport;
  const rect=el=>el.getBoundingClientRect();
  let top=view?.offsetTop||0, bottom=top+(view?.height||innerHeight);
  if(sheet){
    const head=sheet.querySelector(".study-head");
    top=Math.max(top,head?rect(head).bottom:rect(sheet).top);
    bottom=Math.min(bottom,rect(sheet).bottom);
  }else{
    const bar=document.querySelector("#top"), nav=bar?.querySelector(".nav");
    const rail=first.closest(".reader")?.querySelector(".prog");
    if(bar)top=Math.max(top,rect(bar).bottom);
    if(rail&&getComputedStyle(rail).position==="sticky")top=Math.max(top,rect(rail).bottom);
    if(nav&&getComputedStyle(nav).position==="fixed")bottom=Math.min(bottom,rect(nav).top);
  }
  top+=8;
  bottom-=8;
  let start=rect(first).top, end=rect(last).bottom;
  const fits=end-start<=bottom-top;
  if(!fits)({top:start,bottom:end}=rect(priority));
  const delta=start<top||end-start>bottom-top?start-top:Math.max(0,end-bottom);
  if(delta)(sheet||window).scrollBy({top:delta,behavior:"instant"});
  return fits;
}

let noticeId=0;
// Input drafts stay in the current visit. A validation error belongs to
// the affected field or the whole radio group, never one arbitrary choice.
export function answerEntry(fields, onCheck, draft={}) {
  const form=h("form",{class:"calc-entry",autocomplete:"off",novalidate:true,"aria-label":"Your answer"});
  const notice=h("div",{class:"calc-notice",id:"calc-error-"+(++noticeId),role:"alert"});
  const check=h("button",{type:"submit",class:"calc-check"},"Check");
  const group=h("div",{class:"calc-fields"});
  const controls=fields.map((part,i)=>{
    const tag=h("span",{class:"calc-caption"},part.label);
    if(part.options){
      const buttons=part.options.map((value,k)=>{
        const input=h("input",{type:"radio",name:"part"+i,value,required:true,"aria-label":part.names?.[k]||value,checked:draft[i]===value});
        return h("label",{},input,h("span",{},value));
      });
      const segment=h("div",{class:"calc-select",role:"radiogroup","aria-label":part.label},buttons);
      const el=h("div",{class:"calc-part"},tag,segment);
      group.append(el);
      return {el, field:segment, first:segment.querySelector("input"), read:()=>segment.querySelector(":checked")?.value||""};
    }
    // Text + inputmode keeps a leading zero intact and avoids spinners or
    // browsers silently turning scientific notation into a valid number.
    const first=h("input",{type:"text",required:true,inputmode:part.decimal?"decimal":"numeric",autocapitalize:"off",
      "aria-label":part.name||part.label,autocomplete:"off",spellcheck:"false",value:draft[i]??"",enterkeyhint:fields[i+1]&&!fields[i+1].options?"next":"done"});
    const el=h("div",{class:"calc-part"},h("label",{class:"calc-field"},tag,first));
    if(part.signed){
      // Some phone number pads don't have a minus key. Offer the same
      // sign control on both warm and cold examples.
      const sign=h("button",{type:"button",class:"calc-sign","aria-label":"Change sign"},"±");
      sign.onclick=()=>{
        const value=first.value.trim();
        first.value=/^[-−]/.test(value)?value.slice(1):"-"+value.replace(/^\+/,"");
        first.focus({preventScroll:true});
        edit();
      };
      el.classList.add("calc-signed");
      el.append(sign);
    }
    if(first.enterKeyHint==="next")first.addEventListener("keydown",e=>{
      if(e.key==="Enter"){e.preventDefault();controls[i+1].first.focus();}
    });
    group.append(el);
    return {el,first,field:first,read:()=>first.value.trim()};
  });
  form.append(group,check,notice);
  const read=()=>controls.map(c=>c.read());
  function edit(){
    notice.textContent="";
    for(const {field} of controls){
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
    Object.assign(draft,read());
  }
  // With a hardware keyboard the learner can type "09R" straight through.
  // Never guess the letter if the learner entered just the number.
  if(fields[1]?.typedSuffix)controls[0].first.addEventListener("input",e=>{
    const typed=e.target.value.trim().match(/^(\d{1,2})\s*([lcr])$/i);
    if(!typed)return;
    e.target.value=typed[1];
    controls[1].el.querySelector(`input[value="${typed[2].toUpperCase()}"]`).checked=true;
  });
  form.addEventListener("input",edit);
  form.addEventListener("change",edit);
  function mark(values){
    const matches=fields.map((p,i)=>answerMatches(p,values[i]));
    for(const [i,c] of controls.entries()){
      c.el.classList.add(matches[i]?"right":"wrong");
      for(const input of c.el.querySelectorAll("input, button"))input.disabled=true;
    }
    check.hidden=true;
    draft.checked=true;
    return matches;
  }
  function values(){
    return read().map((s,i)=>readAnswer(fields[i],s));
  }
  if(draft.checked)mark(values());
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(draft.checked)return;
    edit();
    const response=values(), missing=response.indexOf(null);
    if(missing>=0){
      const p=fields[missing], {first,field}=controls[missing];
      notice.textContent=p.error||("Enter "+p.label.toLowerCase()+".");
      field.setAttribute("aria-invalid","true");
      field.setAttribute("aria-describedby",notice.id);
      first.focus({preventScroll:true});
      revealAnswer(field,notice);
      return;
    }
    const matches=mark(response);
    onCheck(matches,response);
  });
  return form;
}
