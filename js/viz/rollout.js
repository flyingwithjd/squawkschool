// FL11. A coordinated, level turn with constant true airspeed. Pick a lead
// angle, then see the turn continue as bank comes out. No wind correction
// is involved in a turn to a heading. IFH Ch 7, PHAK Ch 5 and ACS VIII.D.
import { h, s, reduced } from "../core/util.js?v=0307e35d86";
import { instrumentCase, headingGauge } from "./round-gauges.js?v=0307e35d86";
import { drawAI } from "./attind.js?v=0307e35d86";

const rad = Math.PI / 180;
const maneuvers = [
  { dir: 1, target: 10, kt: 80 },
  { dir: -1, target: 350, kt: 120 },
];
export const headingText = degrees => String((Math.round(degrees) % 360 + 360) % 360 || 360).padStart(3,"0")+"°";
export function rollPlan({dir,target,kt}, lead) {
  const rate = 9.80665 / (kt * 1852 / 3600) / rad;
  const entry = Math.atan(3 / rate);  // bank in radians for 3 degrees/second
  const roll = 3 * rad;               // fixed roll rate for this demonstration
  const duration = entry / roll;
  const at = sec => {
    const bank = Math.max(0, entry - roll * Math.max(0, sec));
    // Integral of g tan(bank) / v while bank decreases linearly.
    const swept = rate / roll * Math.log(Math.cos(bank) / Math.cos(entry));
    return { bank: dir * bank / rad, heading: target + dir * (swept - lead), swept };
  };
  return { duration, at };
}

export function mount(host,{draft={}}={}) {
  const choice = h("div",{class:"worked-choice",role:"group","aria-label":"Assigned turn"});
  const attitude = instrumentCase("Bank angle");
  const setBank = drawAI(attitude, 0, 0, 89, 0, 0);
  const {el: dial, compass} = headingGauge();
  const targetBug = s("path",{ d:"M-12 -91V-80H-6L0 -87L6 -80H12V-91Z", fill:"#ffb24c" },compass);
  const angle = h("span",{}), reading = h("span",{});
  const instruments = h("div",{class:"roll-instruments","aria-hidden":"true"},h("div",{},attitude,angle),h("div",{},dial,reading));
  const label = h("span",{class:"roll-set"});
  const slider = h("input",{type:"range",min:0,max:16,step:1,value:draft.lead??0,"aria-label":"Degrees before the assigned heading"});
  const play = h("button",{class:"btn worked-toggle",type:"button"});
  const result = h("p",{class:"roll-feedback",role:"status"});
  const summary = h("p",{class:"worked-cue"});
  const info = h("div",{class:"worked-body"}, summary, h("label",{class:"roll-picker"},label,slider),play,result);
  const stage = h("div",{class:"worked-illustration"},choice,instruments);
  const section = h("section",{class:"worked-example roll-demo","aria-label":"Turn to a heading"},
    h("div",{class:"worked-top"},h("span",{class:"label"},"Try a turn"),h("h3",{},"When would you start leveling the wings?")), stage, info);
  host.append(section);

  let raf = 0, selected = draft.turn??0, plan;
  const hdg = headingText;
  function draw(time) {
    const {bank, heading} = plan.at(time);
    setBank(bank);
    compass.setAttribute("transform",`rotate(${-heading})`);
    angle.textContent = Math.abs(bank) < .5 ? "Wings level" : `Bank ${Math.round(Math.abs(bank))}° ${bank > 0 ? "R" : "L"}`;
    reading.textContent = `HDG ${hdg(heading)}`;
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function setup() {
    stop();
    const turn = maneuvers[selected], lead = slider.valueAsNumber;
    const dir = turn.dir > 0 ? "right" : "left";
    plan = rollPlan(turn,lead);
    const start = plan.at(0);
    targetBug.setAttribute("transform",`rotate(${turn.target})`);
    for (const [i,b] of [...choice.children].entries()) b.setAttribute("aria-pressed",String(i === selected));
    summary.textContent = `Turning ${dir} to ${hdg(turn.target)} at ${turn.kt} kt true airspeed. The turn starts at 3° per second with ${Math.round(Math.abs(start.bank))}° of bank. Gold marks the target.`;
    const text = lead ? `${lead}° early` : "at the target";
    label.textContent = `Begin at ${hdg(start.heading)} · ${text}`;
    slider.setAttribute("aria-valuetext", `${hdg(start.heading)}, ${text}`);
    play.textContent = reduced() ? "See the result" : "Fly the rollout";
    result.textContent = "";
    draw(0);
  }
  function finish() {
    stop();
    draw(plan.duration);
    const {swept, heading} = plan.at(plan.duration);
    const diff = Math.round(swept) - slider.valueAsNumber;
    const feedback = diff > 0 ? `${diff}° past the target. Start a bit earlier.`
      : diff < 0 ? `${-diff}° short. Start a bit later.` : "On target to the nearest degree. Try the other turn.";
    result.textContent = `Wings level at ${hdg(heading)}. ${feedback} The heading changed ${Math.round(swept)}° while you leveled the wings. The amount depends on bank and how fast you roll.`;
    play.textContent = reduced() ? "Reset turn" : "Fly it again";
  }
  play.onclick = () => {
    if (raf) return finish();
    if (reduced() && result.textContent) return setup();
    if (reduced()) return finish();
    result.textContent = "";
    play.textContent = "Skip to result";
    draw(0);
    const start = performance.now();
    function tick(now) {
      const t = (now-start) / 1000;
      if (t >= plan.duration) return finish();
      draw(t);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  };
  maneuvers.forEach(({target,dir},i) => {
    const b = h("button",{type:"button"},`${dir > 0 ? "Right" : "Left"} to ${hdg(target)}`);
    b.onclick = () => { selected = i; setup(); };
    choice.append(b);
  });
  slider.oninput = setup;
  setup();
  return {destroy(){stop();Object.assign(draft,{turn:selected,lead:slider.valueAsNumber});}};
}
