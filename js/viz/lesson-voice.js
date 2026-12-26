// A short, optional listening aid. Decode existing Radio clips only on
// request. No mic input, speech model, automatic playback or remote synthesis.
import { h } from "../core/util.js?v=9607af86fd";

export function lessonVoice(getLine, label = "Hear call", station = null) {
  const button = h("button",{class:"btn listen-call",type:"button"},label);
  const status = h("span",{class:"listen-status",role:"status"});
  const el = h("div",{class:"listen-tools"},button,status);
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) el.hidden = true;
  let context, source, pending, previous, deadline, active;
  function stop() {
    clearTimeout(deadline);
    pending?.abort();
    pending = null;
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    active?.classList.remove("speaking");
    active = null;
    button.textContent = label;
    button.classList.remove("playing");
    button.removeAttribute("aria-busy");
    status.textContent = "";
    if (previous !== undefined) {
      try { if(navigator.audioSession.type === "playback") navigator.audioSession.type = previous; } catch {}
      previous = undefined;
    }
  }
  function failed() {
    stop();
    status.textContent = "Audio unavailable. You can still read the example.";
  }
  async function play(line, target) {
    if (!AC || !line) return;
    if (pending) {
      const same = target === active;
      stop();
      if (same) return;
    }
    active = target;
    active?.classList.add("speaking");
    const { signal } = pending = new AbortController();
    try {
      // Resume synchronously inside the original tap, including on iOS.
      try {
        const session = navigator.audioSession;
        if (session?.type === "auto") { previous = session.type; session.type = "playback"; }
      } catch {}
      context ??= new AC();
      deadline = setTimeout(failed,12000);
      button.setAttribute("aria-busy","true");
      button.textContent = "Cancel audio";
      status.textContent = "Loading…";
      const [, bank] = await Promise.all([context.resume(),import("../../radio/js/voice-pack.js?v=9607af86fd")]);
      if (signal.aborted) return;
      const controller=station?.();
      let voice;
      if(!controller){
        try { voice = JSON.parse(localStorage.getItem("sqs.radio.v1"))?.pilotVoice; } catch {}
      }
      const clips=bank.voiceParts(line,controller?.role??"pilot",voice,controller?.speaker);
      if (!clips) return failed();
      const buffer = await bank.composeVoice(context, clips, signal);
      if (signal.aborted) return;
      if (context.state !== "running") return failed();
      clearTimeout(deadline);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = stop;
      source.start();
      button.removeAttribute("aria-busy");
      button.textContent = "Stop audio";
      button.classList.add("playing");
      status.textContent = "";
    } catch {
      if (!signal.aborted) failed();
    }
  }
  function hide() { if (document.hidden) stop(); }
  document.addEventListener("visibilitychange",hide);
  function whole() { if (pending) stop(); else play(getLine(), button); }
  button.addEventListener("click",whole);
  return { el, button, stop, play, available: !!AC, destroy() {
    stop();
    button.removeEventListener("click",whole);
    document.removeEventListener("visibilitychange",hide);
    context?.close().catch(()=>{});
  }};
}
