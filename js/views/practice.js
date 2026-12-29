import { canAsk } from "../core/srs.js?v=0df2eb1fd4";
import { loadQuestions } from "../../data/questions/index.js?v=0df2eb1fd4";
import { secKey } from "../../data/catalog.js?v=0df2eb1fd4";
import { openStudyDialog } from "./studyhelp.js?v=0df2eb1fd4";
import { h, loadPart } from "../core/util.js?v=0df2eb1fd4";

// A quiz already has the question. Review can offer the same unscored
// exercise using only its catalog entry until the student asks for it.
export function practiceButton(it, title = "Work it out", repeat = false) {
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
          it.q ? it : loadQuestions([it.id]).then(bank=>bank[it.id])
        ]);
        if(dialog.open && dialog.isConnected)await workThrough(dialog,key,question,repeat);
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
export function allLabel(ids, setSize) {
  const n = ids.filter(id => canAsk(id)).length;
  return n > setSize ? `All ${n} in order` : "";
}

// Include answered items so an interrupted check can still explain mistakes.
export async function prepareQuiz(ids) {
  const [engine, bank] = await Promise.all([
    loadPart(import.meta.url, "./quiz-engine.js"), loadQuestions(ids)
  ]);
  return engine.quizFor(bank);
}

export function withQuestions(ids, begin, resume) {
  const previous = resume?.previous?.map(answer=>answer.id) || [];
  return withQuiz(begin, null, () => prepareQuiz(ids.concat(previous)));
}

// Leave the reading and navigation intact until the question bank is ready.
// A student can skip a check or leave while the download is in progress.
export function withQuiz(begin, loadExtras, loadQuiz=()=>import("./quiz.js?v=0df2eb1fd4")) {
  return async event => {
    const button = event.currentTarget, url = location.href;
    if (button.disabled) return;
    const current = () => button.isConnected && location.href === url;
    button.disabled = true;
    let offered = false;
    const retry = () => {
      if (!current() || offered) return;
      offered = true;
      button.disabled = false;
      button.textContent = "Reload to try again";
      button.addEventListener("click", event => {
        event.stopImmediatePropagation();
        location.reload();
      }, {capture:true, once:true});
    };
    const slow = setTimeout(retry, 6000);
    try {
      const [quiz, extras] = await Promise.all([
        loadQuiz(), loadExtras?.()
      ]);
      if (current()) begin(quiz, extras);
    } catch (error) {
      console.error("Practice unavailable", error);
      retry();
    } finally {
      clearTimeout(slow);
      button.disabled = false;
    }
  };
}
