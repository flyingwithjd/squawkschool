import { canAsk } from "../core/srs.js?v=c7741bf882";

export function allLabel(ids, setSize) {
  const n = ids.filter(id => canAsk(id)).length;
  return n > setSize ? `All ${n} in order` : "";
}

// Leave the reading and navigation intact until the question bank is ready.
// A student can skip a check or leave while the download is in progress.
export function withQuiz(begin) {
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
      const quiz = await import("./quiz.js?v=c7741bf882");
      if (current()) begin(quiz);
    } catch (error) {
      console.error("Practice unavailable", error);
      retry();
    } finally {
      clearTimeout(slow);
      button.disabled = false;
    }
  };
}
