// First-visit orientation. Uses only the small course outline, never the question bank.
import { MISSIONS, STAGES } from "../../data/course.js?v=026efb1c50";
import { PATH } from "../../data/path.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { h } from "../core/util.js?v=026efb1c50";

const firstOf = n => MISSIONS.find(m => m.stage === n)?.units[0];
export const STARTS = [
  { stage: 1, title: "Just starting", copy: "Begin with the airplane and how it flies." },
  { stage: 2, title: "Getting ready to solo", copy: "Start with weather, airspace, rules and emergencies." },
  { stage: 3, title: "Flying cross-country", copy: "Start with instruments, navigation and night flying." },
  { stage: 4, title: "Preparing for the knowledge test", copy: "Go to the final review and the practice test." },
].map(s => ({ ...s, unit: firstOf(s.stage) })).filter(s => s.unit);

export function chooseStart(unit) {
  const settings = S().settings;
  if (!unit || unit === MISSIONS[0]?.units[0]) delete settings.startAt;
  else settings.startAt = unit;
  save(true);
}

export function courseHours() {
  const minutes = Object.values(PATH).reduce((sum, p) => sum + (p?.minutes || 0), 0);
  return Math.max(1, Math.round(minutes / 60 / 5) * 5);
}

export function onboarding() {
  const teaching = STAGES.filter(s => s.n < 4).length;
  const lessons = MISSIONS.reduce((n, m) => n + m.units.length, 0);
  const fact = (head, text) => h("li", {}, h("strong", {}, head), h("span", {}, text));
  const choices = STARTS.map(s => h("a", {
    class: "eng-start", href: `/lesson/${s.unit}/0`, "data-start": s.unit,
    onclick: () => chooseStart(s.unit)
  }, h("strong", {}, s.title), h("span", {}, s.copy)));
  return h("section", { class: "eng-onboard", "aria-labelledby": "eng-onboard-title" },
    h("h2", { id: "eng-onboard-title" }, "How the course works"),
    h("ul", { class: "eng-facts" },
      fact(`About ${courseHours()} hours`, `${lessons} short lessons you can take at your own pace.`),
      fact(`${teaching} stages and a final review`, "Foundations, pre-solo, then cross-country flying."),
      fact("Review that sticks", "Key ideas come back days later in a new question, then less often as you remember them.")),
    h("details", { class: "eng-where" },
      h("summary", {}, "Where are you in training?"),
      h("p", {}, "Pick a starting point. You can go back to earlier lessons anytime."),
      h("div", { class: "eng-starts" }, choices),
      h("p", { class: "eng-quiet" }, h("a", { href: "/ktest" }, "Or try a 60-question practice test →"))));
}
