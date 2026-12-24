// Run in the browser via course-visuals.mjs with CONTROLS=1. This is a
// smoke test for inert controls. The individual diagram tests still check
// the actual values, gestures, timing, and consequences of student choices.
export async function exerciseControls(root) {
  // Some views keep the space occupied by unavailable controls to avoid
  // shifting the panel when the student switches modes (e.g. gear types).
  const visible = el => el.isConnected && el.getClientRects().length &&
    !el.closest("[hidden],[inert]") && getComputedStyle(el).visibility === "visible";
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const canvas = document.createElement("canvas");
  canvas.width = 100;
  canvas.height = 65;
  function capture(el) {
    if (el.tagName !== "CANVAS") return el.outerHTML;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0,0,100,65);
    ctx.drawImage(el,0,0,100,65);
    return canvas.toDataURL();
  }
  // Exclude a button's own pressed style and the slider's native thumb.
  // Text matters when the modeled result stays the same and we explain why.
  function snapshot() {
    const images = root.querySelectorAll("svg,canvas,img,.hf-screen,.sat-map,.stage .corner");
    return root.innerText + [...images].filter(visible).map(capture).join("");
  }
  await nextFrame();
  const issues = [];
  let actions = 0;
  const controls = root.querySelectorAll("button,select,input:is([type=range],[type=checkbox],[type=radio])");
  for (const control of [...controls].filter(visible)) {
    if (!visible(control) || control.closest("a,form,[data-nav]") ||
      control.matches(":disabled,[aria-disabled=true],[aria-pressed=true],[aria-selected=true],[aria-current=true],.on,.active,[type=radio]:checked")) continue;
    // Keep this pass in the lesson. Quizzes, stored notes, playback and
    // opening another panel have their own lifecycle tests.
    if (control.matches(".gl,.koel .btn,.expt-toggle,.worked-save,.worked-listen,.ex-more,.listen-call")) continue;
    const name = control.getAttribute("aria-label") || control.innerText.trim() || control.labels?.[0]?.innerText || control.className;
    if (/^(?:test yourself|find it|drill|quiz|open .*(?:map|lab)|reset|start over|replay|restart|resume|pause|stop|close|play$|back$|prev|next|more|undo|repeat|clear|full screen|save|fullscreen|hear|listen|speak|audio|read .*lesson|try again|new case|submit|check$)/i.test(name)) continue;
    const before = snapshot();
    if (control.type==="range" || control.tagName==="SELECT") {
      if (control.type==="range") {
        const min=Number(control.min), max=Number(control.max || 100), start=control.value;
        control.value=min+(max-min)*(Number(start)>(min+max)/2 ? .27 : .74);
        if (start===control.value) control.value=Number(start)===max?min:max;
      } else {
        const other = [...control.options].find(o=>!o.disabled && !o.selected && o.value);
        if (!other) continue;
        control.value=other.value;
      }
      control.dispatchEvent(new Event("input",{bubbles:true}));
      control.dispatchEvent(new Event("change",{bubbles:true}));
    } else control.click();
    ++actions;
    await nextFrame();
    if (snapshot()===before) {
      await new Promise(resolve=>setTimeout(resolve,150));
      if (snapshot()===before) issues.push(root.dataset.viz+" · check response to "+name);
    }
    if (!root.isConnected || document.querySelector("dialog[open]") || root.dataset.viz==="scenario") break;
    // An equipment prohibition deliberately locks the next panel.
    if (root.dataset.viz==="koel" && control.type==="checkbox" && control.checked) control.click();
  }
  if ([...root.querySelectorAll("[hidden]")].some(el=>el.getClientRects().length))
    issues.push(root.dataset.viz+" · inactive content showing");
  return {actions,issues};
}
