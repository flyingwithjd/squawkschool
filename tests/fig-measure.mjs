// The on-screen plotter for sectional figures: calibration against the
// published answers, then tap, drag, zoom, reverse and clear.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { FIGS } from "../data/figures.js";
const { CHARTS, measure } = await import("../js/views/fig-measure.js");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const shots = process.env.SHOTS;

assert.deepEqual(Object.keys(CHARTS).map(Number), Object.values(FIGS).filter(F => F.g === "chart").map(F => F.n));
const JMS = [.416, .664], BAC = [.897, .661], S32 = [.839, .294], CAR = [.088, .262];
const MOT = [.348, .069], D05 = [.255, .568], HZE = [.16, .872], C8 = [.588, .808];
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: ${got} vs ${want}`);
near(measure(FIGS[26], JMS, BAC).nm, 27, 1, "fx26-1");
near(measure(FIGS[26], CAR, S32).nm, 42, 1, "fx26-2");
near(measure(FIGS[26], S32, BAC).course, 172, 2, "fx26-3");
near(measure(FIGS[26], JMS, S32).course, 38, 2, "fx26-4");
near(measure(FIGS[21], MOT, D05).nm, 37, 1, "fx21-1");
near(measure(FIGS[21], HZE, MOT).nm, 60, 1.5, "fx21-2");
near(measure(FIGS[21], D05, C8).course, 138, 2, "fx21-3");
assert.equal(measure(FIGS[20], [.5, .6], [.5, .3]).course, 360);

await diagramTest(async ({ p, press, fit, width, touch }) => {
  const el = s => p.locator(s);
  const img = el(".figv-box img");
  const spot = async ([x, y]) => { const r = await img.boundingBox(); return [r.x + r.width * x, r.y + r.height * y]; };
  const tap = async pt => { const [x, y] = await spot(pt); await (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)); };
  const reading = async () => (await el(".plot-read b").allInnerTexts()).map(parseFloat);
  const center = async i => { const r = await el(".plot-pt").nth(i).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const cdp = touch && !process.env.WEBKIT ? await p.context().newCDPSession(p) : null;
  const drag = async ([x, y], [x2, y2], during) => {
    const send = (type, a, b) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: a, y: b }] });
    if (cdp) await send("touchStart", x, y); else { await p.mouse.move(x, y); await p.mouse.down(); }
    for (let i = 1; i <= 6; i++) {
      const a = x + (x2 - x) * i / 6, b = y + (y2 - y) * i / 6;
      if (cdp) await send("touchMove", a, b); else await p.mouse.move(a, b);
    }
    if (during) await during();
    if (cdp) await send("touchEnd"); else await p.mouse.up();
  };

  await p.goto(base + "/figures/36/");
  await el(".figv").waitFor();
  assert.equal(await el(".plot-toggle").count(), 0, "only sectional charts get the plotter");

  await p.goto(base + "/figures/26/");
  await img.evaluate(i => i.decode());
  await press(el(".plot-toggle"));
  await el(".plot-read").waitFor();
  await tap(JMS);
  assert.match(await el(".plot-read").innerText(), /finish/);
  await tap([.7, .4]);
  await el(".plot-read b").first().waitFor();
  assert.equal(await el(".figv-lvl").innerText(), "1×", "two quick taps do not zoom");
  const scrolled = await p.evaluate(() => scrollY);
  await drag(await center(1), await spot(S32), async () => {
    assert.equal(await el(".plot-loupe").isVisible(), !!cdp);
    if (shots && cdp) await p.screenshot({ path: `${shots}/drag-${width}.png` });
  });
  assert.equal(await p.evaluate(() => scrollY), scrolled, "dragging a point leaves the page still");
  await p.waitForFunction(() => /^0[34]\d°/.test(document.querySelectorAll(".plot-read b")[1]?.textContent));
  const [nm, course] = await reading();
  near(course, 38, 3, "course");
  near(nm, measure(FIGS[26], JMS, S32).nm, 1.5, "distance");
  await fit(el(".plot"));
  if (shots) await el(".figv").screenshot({ path: `${shots}/plot-${width}.png` });

  // Zooming keeps the points pinned to the chart.
  await press(el('.figv-z[aria-label="Zoom in"]'));
  const [cx, cy] = await center(0), [ex, ey] = await spot(JMS);
  near(cx, ex, 4, "x after zoom"); near(cy, ey, 4, "y after zoom");
  assert.deepEqual(await reading(), [nm, course]);
  await press(el(".figv-fit"));

  await press(el(".plot-swap"));
  near((await reading())[1], (course + 180) % 360, 1, "reverse");
  await el(".plot-pt").first().focus();
  await p.keyboard.press("Shift+ArrowRight");
  assert.notDeepEqual(await reading(), [nm, (course + 180) % 360]);
  await press(el(".plot-clear"));
  assert.equal(await el(".plot-pt:visible").count(), 0);
  if (!touch) {
    // Panning a zoomed chart with the mouse places no point.
    await press(el('.figv-z[aria-label="Zoom in"]'));
    const b = await el(".figv-box").boundingBox();
    await drag([b.x + b.width / 2, b.y + b.height / 2], [b.x + b.width / 2 - 60, b.y + b.height / 2 - 60]);
    assert.equal(await el(".plot-pt:visible").count(), 0);
    await press(el(".figv-fit"));
  }
  await press(el(".plot-toggle"));
  assert.equal(await el(".plot-layer").count(), 0);

  // Keyboard users start with a line they can move.
  await el(".plot-toggle").focus();
  await p.keyboard.press("Enter");
  await el(".plot-pt:focus").waitFor();

  // The tool follows the tab in a multi-figure question.
  await p.evaluate(async () => {
    const v = document.querySelector("meta[name=build]").content;
    const { figViewer } = await import(`/js/views/figview.js?v=${v}`);
    document.querySelector(".figv").replaceWith(figViewer([21, 36], { compact: true }));
  });
  await press(el(".plot-toggle"));
  await el(".plot-read").waitFor();
  await press(el(".figv-tabs button").last());
  assert.equal(await el(".plot").isVisible(), false);
  assert.equal(await el(".plot-layer").count(), 0);
  await press(el(".figv-tabs button").first());
  assert.match(await el(".plot-toggle").innerText(), /Measure/);
  console.log(width, "plotter OK");
});
