// Bring one relevant extra out of the collapsed "Explore beyond this lesson" list.
import { h } from "../core/util.js?v=c2f8d58401";
import { FIGS, figureName } from "../../data/figures.js?v=c2f8d58401";
import { ACC_AT } from "../../data/accidents.js?v=c2f8d58401";

export function featuredExtra(key, extras) {
  const link = (href, label, title) => h("a", { class: "eng-extra", href },
    h("span", { class: "label" }, label), h("strong", {}, title.replace(/\s*→$/, "") + " →"));
  const accident = ACC_AT[key]?.[0];
  if (accident) return link("/accidents/" + accident.id, "Real accident case", accident.title);
  const fig = Object.values(FIGS).find(f => f.at === key);
  if (fig) return link("/figures/" + fig.n, "FAA figure practice", `Figure ${fig.n} · ${figureName(fig)}`);
  const activity = extras.querySelector(".course-practice");
  if (activity) return link(activity.getAttribute("href"), activity.querySelector(".label")?.textContent || "Practice",
    activity.querySelector("strong")?.textContent || activity.textContent);
  const other = extras.querySelector("a.flight-link");
  if (other) return link(other.getAttribute("href"), "Try it", other.textContent);
  return null;
}
