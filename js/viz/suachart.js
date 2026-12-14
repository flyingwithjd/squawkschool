// Special use airspace (AIM 3-4): tap a type to see whether you can go in and who to ask.
import { htmlScene } from "./kit.js?v=95fd0e4f1e";
import { h } from "../core/util.js?v=95fd0e4f1e";
const TY = [
  ["P", "Prohibited", "Stay out unless specifically authorized", "Do not enter on the strength of a radio acknowledgment. This is a regulatory area.", "14 CFR 91.133 · AIM 3-4-2"],
  ["R", "Restricted", "Check whether restrictions apply", "Check times, altitudes and status. If your route would violate a restriction, obtain authorization from the using or controlling agency or stay clear. Regulatory.", "14 CFR 91.133 · AIM 3-4-3"],
  ["W", "Warning", "Assess the activity first", "Hazardous activity can extend from 3 NM off the U.S. coast into international waters. Verify the area’s status and consider rerouting. Nonregulatory.", "AIM 3-4-4"],
  ["MOA", "Military operations area", "Use extreme caution under VFR", "Military training may involve rapid altitude and direction changes. Ask Flight Service about current activity. Contact the controlling agency for traffic advisories before entering an active MOA. Nonregulatory.", "AIM 3-4-5"],
  ["A", "Alert", "Yes, stay alert", "High volume of pilot training or unusual activity. Everyone is equally responsible for collision avoidance. Nonregulatory.", "AIM 3-4-6"],
  ["CFA", "Controlled firing area", "Yes", "These areas do not appear on sectional charts. The activity is suspended for approaching aircraft. Nonregulatory.", "AIM 3-4-7"],
  ["NSA", "National security area", "Avoid voluntarily", "Pilots are asked to voluntarily avoid flying through. Flight can be temporarily prohibited under 14 CFR 99.7, announced by NOTAM. Nonregulatory.", "AIM 3-4-8"],
];
export function mount(host) {
  const { F, body } = htmlScene(host, { corners: {} });
  body.append(h("div", { class: "hv-tag" }, "Special use airspace · tap a type · AIM 3-4"));
  const grid = h("div", { class: "hv-cards" }); body.append(grid);
  const out = h("div", { class: "hv-out", "aria-live": "polite" }); body.append(out);
  const btns = TY.map((t, i) => { const b = h("button", { class: "hv-cell", type: "button", "aria-pressed": "false" }, t[0] + " · " + t[1]); b.addEventListener("click", () => pick(i)); grid.append(b); return b; });
  function pick(i) { const t = TY[i]; btns.forEach((b, j) => { b.classList.toggle("sel", i === j); b.setAttribute("aria-pressed", i === j); });
    out.innerHTML = `<div class="hv-tag">Can a VFR pilot enter?</div><h4 class="acc">${t[2]}</h4><p>${t[3]} <span class="src">${t[4]}</span></p>`; }
  pick(1);
  F.explain("Check the chart table for permanent areas other than CFAs. Temporary restricted areas and temporary MOAs aren't charted, so check NOTAMs. <span class=\"src\">AIM 3-4-1</span>");
  return { destroy() { F.destroy(); } };
}
