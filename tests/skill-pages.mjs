// Every hands-on skill diagram opens, responds and runs a practice case.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { ORDER } from "../data/index.js";

const pages = [];
for (const unit of ORDER) for (const s of (await import(`../data/text/${unit}.js`)).default.sections)
  if ([].concat(s.viz)[0]?.type === "skill") pages.push(unit + "/" + s.id);

await diagramTest(async ({ p, open, press, fit }) => {
  for (const key of pages) {
    const view = await open(key, ".skill-view");
    const read = () => view.evaluate(v => v.querySelector("svg").innerHTML + v.querySelector(".expt-result").textContent);
    const before = await read();
    const other = view.locator('.expt-choices button[aria-pressed="false"]:visible').first();
    if (await other.count()) await press(other);
    else await view.locator("input[type=range]").first().evaluate(e => { e.value = e.value === e.max ? e.min : e.max; e.dispatchEvent(new Event("input", { bubbles: true })); });
    assert.notEqual(await read(), before, key);
    await fit(view);
    await press(view.locator(".expt-toggle"));
    await press(view.locator(".expt-answers button").first());
    await view.locator(".expt-answers button.right").waitFor();
    await fit(view);
    await press(view.locator(".expt-next"));
    assert.equal(await view.locator(".expt-answers button:enabled").count(), 3, key);
  }
}, { widths: "390,1366" });
