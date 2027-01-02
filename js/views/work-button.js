import { secKey } from "../../data/catalog.js?v=c2f8d58401";
import { openStudyDialog } from "./studyhelp.js?v=c2f8d58401";
import { h, loadPart } from "../core/util.js?v=c2f8d58401";

// A quiz already has the question. Review can offer the same unscored
// exercise using only its catalog entry until the student asks for it.
export function practiceButton(it, title = "Work it out", repeat = false, reread = false) {
  const key=secKey(it);
  if (!key) return null;
  const trigger=h("button",{type:"button",class:"btn quiz-compare","aria-haspopup":"dialog"},title);
  trigger.onclick=()=>{
    const dialog=openStudyDialog(document.querySelector("main") || trigger.parentElement,trigger,title,"");
    dialog.classList.add("quiz-work");
    const body=dialog.querySelector(".study-body");
    async function draw() {
      body.replaceChildren(h("p",{role:"status"},"Opening the exercise…"));
      try {
        const [{workThrough},question]=await Promise.all([
          loadPart(import.meta.url,"./work-through.js"),
          it.q ? it : loadPart(import.meta.url,"../../data/questions/index.js")
            .then(({loadQuestions})=>loadQuestions([it.id])).then(bank=>bank[it.id])
        ]);
        if(dialog.open && dialog.isConnected)await workThrough(dialog,key,question,repeat,reread);
      } catch {
        if(!dialog.open || !dialog.isConnected)return;
        const message=h("p",{role:"status"},it.q ? "Couldn’t open this exercise. Your quiz is still here." : "Couldn’t open the exercise. Your progress is saved.");
        const retry=h("button",{type:"button",class:"btn",onclick:draw},"Retry");
        body.replaceChildren(message,retry);
        retry.focus({preventScroll:true});
      }
    }
    draw();
  };
  return trigger;
}
