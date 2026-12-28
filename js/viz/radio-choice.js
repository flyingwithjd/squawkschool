// Common ground and airborne clearance drills. The scene is responsible
// for geography. Both drills preserve a student's place within this page.
import {revealInPlace} from "./reveal-in-place.js?v=0e62e41bda";
import {h,shuffle} from "../core/util.js?v=0e62e41bda";

export function practiceCalls(F,{calls,state,playback,station,draw,missed}){
  const number=h("span",{class:"label"});
  const speech=h("p",{class:"tx-script"});
  const title=h("b",{class:"tx-ask"});
  const choices=h("div",{class:"tx-choices",role:"group"});
  const read=h("p",{class:"tx-answer",role:"status"});
  const next=h("button",{class:"btn tx-next",type:"button"});
  F.ctrl.append(number,speech,playback.el||playback.button,title,choices,read,next);
  function paint(fresh=false){
    const i=state.index,call=calls[i],done=state.pick!=null;
    number.textContent=(i+1)+" / "+calls.length+" · "+station(call);
    draw(call,i,done,fresh);
    speech.textContent="“"+call.line+"”";
    title.textContent=call.ask;
    choices.setAttribute("aria-label",call.ask);
    state.order??=shuffle([0,1,2]);
    choices.replaceChildren(...state.order.map(id=>{
      const b=h("button",{type:"button",class:"chip","data-id":id},call.choices[id]);
      b.onclick=()=>{
        if(state.pick!=null)return;
        playback.stop();
        state.pick=id;
        paint(true);
        revealInPlace(read,{focus:next});
      };
      if(done){
        b.disabled=true;
        if(id===state.pick||!id){
          b.classList.add(id?"missed":"right");
          b.prepend(id?"× ":"✓ ");
        }
      }
      return b;
    }));
    read.hidden=!done;
    read.replaceChildren();
    next.hidden=!done;
    if(done){
      read.append(h("b",{},state.pick===0?"Correct. ":missed+" "),call.why);
      if(call.reply)read.append(h("span",{},h("b",{},call.label||"Your readback"),"“"+call.reply+"”"));
      else read.append(h("span",{},h("b",{},"No readback"),call.silence));
    }
    next.textContent=i===calls.length-1?"Try again":"Next call →";
  }
  next.onclick=()=>{
    playback.stop();
    state.index=(state.index+1)%calls.length;
    state.order=state.pick=null;
    paint();
    playback.button.focus({preventScroll:true});
    revealInPlace(F.root,{focus:null,preview:true});
  };
  F.on(()=>playback.destroy ? playback.destroy() : playback.stop());
  paint();
  return {destroy:()=>F.destroy()};
}
