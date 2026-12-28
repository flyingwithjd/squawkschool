// A cached failure in a shared dependency can survive a fresh import of
// the parent in WebKit. A document refresh must be a deliberate last step.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

const site = process.env.BASE || "http://127.0.0.1:8765";
await diagramTest(async ({p, press, fit}) => {
  for (const example of [false, true]) {
    const dependency = example ? "**/viz/wheel-detail.js*" : "**/viz/drafting.js*";
    const path = example ? "/course/" : "/lesson/gl3/load/";
    const openExample = () => press(p.locator("#clist .concept-show").first());
    const host = p.locator(example ? ".concept-demo" : "[data-viz=loadfactor]").first();
    const button = name => host.getByRole("button", {name, exact:true});
    const retry = button(example ? "Try again" : "Retry diagram");
    const reload = button("Reload page");
    await p.route(dependency, route => route.abort());
    await p.goto(new URL(path,site).href);
    if (example) {
      await p.locator("#cq").fill("tire inspection");
      await openExample();
    }
    await retry.waitFor();
    assert.equal(await reload.count(),0);
    const main = await p.locator("main").first().elementHandle();
    await press(retry);
    await reload.waitFor();
    assert.ok(await main.evaluate(el=>el.isConnected));
    assert.ok(await retry.isVisible());
    await fit(host);
    await p.unroute(dependency);
    await Promise.all([p.waitForEvent("domcontentloaded"),press(reload)]);
    assert.equal(new URL(p.url()).pathname,path);
    if (example) {
      await p.locator("#clist .concept-show").first().waitFor();
      assert.equal(await p.locator("#cq").inputValue(),"tire inspection");
      await openExample();
    }
    await host.locator("svg").first().waitFor();
    assert.equal(await reload.count(),0);
    assert.equal(await retry.count(),0);
  }
},{widths:"390"});
