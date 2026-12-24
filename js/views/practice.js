import { canAsk } from "../core/srs.js?v=0307e35d86";

export function allLabel(ids, setSize) {
  const n = ids.filter(id => canAsk(id)).length;
  return n > setSize ? `All ${n} in order` : "";
}

// Leave the reading and navigation intact until the question bank is ready.
// A student can skip a check or leave while the download is in progress.
export function withQuiz(begin, loadExtras) {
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
        import("./quiz.js?v=0307e35d86"), loadExtras?.()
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
