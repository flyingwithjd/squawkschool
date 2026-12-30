import { preloadImports } from "../core/preload.js?v=352907c997";
import { canAsk } from "../core/srs.js?v=352907c997";
import { loadQuestions } from "../../data/questions/index.js?v=352907c997";
import { loadPart } from "../core/util.js?v=352907c997";
export { practiceButton } from "./work-button.js?v=352907c997";

export function allLabel(ids, setSize) {
  const n = ids.filter(id => canAsk(id)).length;
  return n > setSize ? `All ${n} in order` : "";
}

// Include answered items so an interrupted check can still explain mistakes.
export async function prepareQuiz(ids) {
  preloadImports("js/views/quiz-engine");
  const [engine, bank] = await Promise.all([
    loadPart(import.meta.url, "./quiz-engine.js"), loadQuestions(ids)
  ]);
  return engine.quizFor(bank);
}

export function withQuestions(ids, begin, resume) {
  const previous = resume?.previous?.map(answer=>answer.id) || [];
  return withQuiz(begin, null, () => prepareQuiz(ids.concat(previous)));
}

// Draw once, at the click. Load only owners of selected questions. The
// timer starts inside session(), after the last question is available.
export function withExam(draw, begin, loadExtras) {
  return withQuiz(begin, loadExtras, async () => {
    const selection = draw();
    const { session } = await prepareQuiz(selection.queue);
    return { ...selection, session };
  });
}

// Leave the reading and navigation intact until the question bank is ready.
// A student can skip a check or leave while the download is in progress.
function withQuiz(begin, loadExtras, loadQuiz) {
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
