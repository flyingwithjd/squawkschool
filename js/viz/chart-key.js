// Keep data blocks legible when the field is near the crop or the screen is narrow.
// These invented airfields are shared by the legend and cross-country exercises.
import { h } from "../core/util.js?v=5a3fd54fcd";
export const FIELDS = {
  twr: ["Riverton (X21)", "CT – 119.2★ⓒ", "1043 L 55 122.95"],
  soft: ["Hilltop (X47)", "1610 – 22 122.9ⓒ"],
  pine: ["Pine Bluff (X52)", "880 L 41 122.7ⓒ"],
  cedar: ["Cedar Flat (X34)", "1240 L 32 122.8ⓒ"],
  pvt: ["Lake Ridge (Pvt)"],
};
export function fieldStrip(scene, label) {
  scene.el.setAttribute("role","group");
  scene.el.setAttribute("aria-label",label);
  const panel = h("div",{class:"chart-label", "aria-live":"polite"});
  scene.F.stage.after(panel);
  scene.F.explainEl.setAttribute("aria-live","polite");
  let prev;
  return key => {
    const data = key === "vor" ? ["Stone", "112.4 STN"] : FIELDS[key];
    panel.hidden = !data;
    if (key !== prev && data) {
      panel.replaceChildren(...data.map((v,i) => h(i ? "span" : "b",{},v)));
      panel.classList.toggle("chart-blue",key === "twr" || key === "vor");
    }
    prev = key;
  };
}

// A ring is easier to find if the entire circumference accepts the tap. A
// transparent disk would also swallow taps intended for the airport inside.
export function ringTarget(circle, onPress) {
  circle.setAttribute("stroke","transparent");
  circle.setAttribute("stroke-width","18");
  circle.style.pointerEvents = "stroke";
  circle.style.cursor = "pointer";
  circle.addEventListener("click",onPress);
}
