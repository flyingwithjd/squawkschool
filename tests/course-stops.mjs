// Audit the stops between teaching pages even when reached out of order.
// Opening Contents, a check or a briefing must never complete a reading.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { ORDER } from "../data/index.js";
import index from "../data/pageindex.js";
import { PATH } from "../data/path.js";

await diagramTest(async ({p,open,width,press}) => {
  let count = 0;
  for (const id of ORDER) {
    const { default: lesson } = await import("../data/text/" + id + ".js");
    const stops = (PATH[id]?.blocks || []).slice(1).map((_,i)=>["check" + (i+1),"cp"]);
    if (lesson.prep) stops.push(["brief","prep"]);
    stops.push(["wrap","wrap"]);
    for (const [key,kind] of stops) {
      if (count && count%24===0 && process.env.WEBKIT) await p.reload();
      const route = id + "/" + key;
      const header = await open(route,'.reader .prog[data-kind="' + kind + '"]');
      const checks = await header.evaluate(async el => {
        await document.fonts.ready;
        const page = el.closest(".reader");
        const visible = n => n.clientWidth && n.getBoundingClientRect().height;
        const controls = [...page.querySelectorAll(".sec button,.sec a,.secnav button")].filter(visible);
        const fields = [...controls, ...page.querySelectorAll(".sec h2,.sec p, .study-location")].filter(visible);
        return {
          route:history.state.sqsNav.step,
          current:el.querySelectorAll('[aria-current="step"]').length,
          controls:controls.length,
          offScreen:fields.filter(n=>n.getBoundingClientRect().left < -1 || n.getBoundingClientRect().right > innerWidth+1)
            .map(n=>n.textContent.slice(0,50)),
          overflow:document.documentElement.scrollWidth > innerWidth + 1
        };
      });
      assert.equal(checks.route,key,route);
      assert.equal(checks.current,1,route);
      assert.ok(checks.controls>0,route+" needs a way forward");
      assert.equal(checks.overflow,false,width+" "+route);
      assert.deepEqual(checks.offScreen,[],width+" "+route);
      if (kind === "prep") {
        // Planning work from a briefing keeps the current lesson selected
        // and canceling never creates a goal, a score or a page credit.
        await press(p.locator(".lesson-plan button"));
        const plan = p.locator(".plan-editor");
        assert.equal(await plan.locator("select").first().inputValue(),id);
        assert.equal(await plan.locator("select").nth(1).inputValue(),"");
        await press(plan.locator(".note-close"));
        await plan.waitFor({state:"detached"});
      } else if (id !== "gl19") {
        // With an empty study record, the first unread page belongs to
        // the current block for quick checks and the lesson for wrap-ups.
        const previous = kind === "cp" && PATH[id].blocks[Number(key.slice(5))-2];
        const pages = index.lessons[id];
        const start = previous ? pages.findIndex(p=>p[0] === previous[0])+1 : 0;
        const [sid,label,title] = pages[start];
        assert.equal(await p.locator(".read-next strong").textContent(),title || label,route);
        await press(p.locator(".cp-btns > .pri"));
        await p.waitForFunction(page=>history.state?.sqsNav?.page === page, sid);
        assert.equal(await p.locator(".study-intro h2").textContent(),title || label,route);
      }
      count++;
    }
  }
  const saved = await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  assert.equal(Object.values(saved.lessons).flatMap(l=>l.read).length,0);
  assert.equal(Object.values(saved.items).length,0);
  assert.equal(saved.studyPlan?.length || 0,0);
  console.log(count+" checks, briefings and wrap-ups");
},{widths:"320,390,820,1440"});
