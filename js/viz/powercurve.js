// Two independent vertical scales, one airspeed axis. Steady level flight,
// fixed weight, density and configuration, parabolic drag polar. No aircraft
// speed or power setting can be read off this model (PHAK Chs 5 and 11).
import { h, s } from "../core/util.js?v=0307e35d86";

const minPower = 3 ** (-1 / 4);
export function curveAt(v) {
  // v is the fraction of the speed for minimum drag. At v=1, induced and
  // parasite drag are equal. Useful propulsive power is thrust times speed.
  const drag = (v ** 2 + v ** -2) / 2;
  return { drag, power: drag * v };
}

const low = .53, high = 1.34, steps = 100;
const toStep = v => Math.round((v - low) / (high - low) * steps);
const settings = [
  { v: .61, label: "Slow flight" },
  { v: minPower, label: "Least power" },
  { v: 1, label: "Least drag" },
];
const x = v => 16 + (v - low) / (high - low) * 328;
const ink = "#dce7f1", gold = "#ffbf5a", blue = "#9acbfc";

function graph() {
  const svg = s("svg", { viewBox:"0 0 360 255", "aria-hidden":"true" });
  const text = (x, y, name, fill, anchor = "start") => {
    s("text", { x, y, fill, "text-anchor":anchor, "font-size":15.5, "font-weight":550 }, svg).textContent = name;
  };
  const markers = [];
  const cursor = s("path", { d:"M0 29V110M0 142V224", stroke:ink, "stroke-width":1.25, "stroke-dasharray":"4 4" }, svg);
  const draw = (key, name, color, base, best) => {
    const bottom = curveAt(best)[key];
    const scale = 71 / (Math.max(curveAt(low)[key], curveAt(high)[key]) - bottom);
    const y = v => base - scale * (curveAt(v)[key] - bottom);
    for (let d = 0; d < 4; d++) {
      s("path", { d:`M16 ${base-d*24}H344`, stroke:d ? "#203040" : "#45576a" }, svg);
    }
    text(16, base - 83, name, color);
    let path = "";
    for (let i = 0; i <= steps; i++) {
      const v = low + (high - low) * i / steps;
      path += (i ? "L" : "M") + x(v).toFixed(1) + " " + y(v).toFixed(1);
    }
    s("path", { d:path, fill:"none", stroke:color, "stroke-width":2.6, "stroke-linecap":"round" }, svg);
    s("circle", { cx:x(best), cy:base, r:4, stroke:color, "stroke-width":1.8, fill:"#0b131d" }, svg);
    const marker = s("circle", { r:5.6, stroke:"#0b131d", "stroke-width":2, fill:color }, svg);
    const value = s("text", { x:344, y:base - 83, fill:ink, "text-anchor":"end", "font-size":15.5 }, svg);
    markers.push(v => {
      marker.setAttribute("cx", x(v));
      marker.setAttribute("cy", y(v));
      const more = Math.round(100 * (curveAt(v)[key] / bottom - 1));
      value.textContent = v === best ? "Minimum" : more ? `${more}% above min` : "Near minimum";
    });
  };
  draw("drag", "Drag", blue, 103, 1);
  draw("power", "Power required", gold, 217, minPower);
  text(16, 244, "Slower", ink);
  text(180, 244, "Airspeed", ink, "middle");
  text(344, 244, "Faster", ink, "end");
  return { svg, update(v) {
    cursor.setAttribute("transform", `translate(${x(v)} 0)`);
    for (const mark of markers) mark(v);
  } };
}

export function mount(host,{draft}={}) {
  const chart = graph();
  const slider = h("input", { type:"range", min:0, max:steps, "aria-label":"Compare speeds in level flight" });
  const note = h("p", { class:"worked-ask" });
  const copy = h("p", { class:"worked-cue" });
  const buttons = settings.map(({v,label}) => h("button", { type:"button", onclick:() => select(toStep(v)) }, label));
  const info = [
    ["Behind the power curve", "Try a slower speed. Drag rises so much that holding altitude takes more power. Pulling the nose up alone can make a low, slow approach worse."],
    ["Least power required", "This is the low point of the gold curve. Slow down or speed up from here and you’ll need more power to stay level."],
    ["The two curves disagree", "Try slowing a little more. Drag rises, yet power falls. The airplane needs more thrust but moves a shorter distance each second."],
    ["Least drag", "Here you need the least thrust to stay level. Slide left and watch the gold dot. Power keeps falling even as drag starts to rise."],
    ["On the fast side", "Air resistance at higher speed drives both curves up. Slide toward a lower airspeed and see which curve reaches its low point first."],
  ];
  function select(step) {
    slider.value = step;
    const chosen = settings.findIndex(s => toStep(s.v) === step);
    const v = settings[chosen]?.v ?? low + (high - low) * step / steps;
    for (const [i,button] of buttons.entries()) button.setAttribute("aria-pressed", String(chosen === i));
    chart.update(v);
    const index = v < minPower ? 0 : v === minPower ? 1 : v < 1 ? 2 : v === 1 ? 3 : 4;
    [note.textContent, copy.textContent] = info[index];
    const {drag,power} = curveAt(v);
    slider.setAttribute("aria-valuetext", `${note.textContent}. Drag ${Math.round(100*drag)} percent of minimum. Power ${Math.round(100*power/curveAt(minPower).power)} percent of minimum.`);
  }
  slider.addEventListener("input", () => select(slider.valueAsNumber));
  host.append(h("section", { class:"worked-example curve-demo", "aria-label":"Drag and power" },
    h("div", { class:"worked-top" }, h("span", { class:"label" }, "Level flight"), h("h3", {}, "Where do the curves bottom out?")),
    h("div", { class:"worked-illustration" }, h("div", { class:"worked-art" }, chart.svg, slider),
      h("div", { class:"worked-choice", role:"group", "aria-label":"Try a speed" }, buttons)),
    h("div", { class:"worked-body" }, h("div", { "aria-live":"polite", "aria-atomic":"true" }, note, copy),
      h("p", { class:"curve-model" }, "Each curve has its own scale. This model keeps weight, air density and configuration fixed. Use your POH for actual speeds."))));
  select(draft?.speed ?? toStep(1));
  return {destroy(){if(draft)draft.speed=slider.valueAsNumber}};
}
