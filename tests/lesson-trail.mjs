// Follow the actual header, syllabus, search and browser controls. The
// position in a lesson is independent of the last URL in browser history.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,press}) => {
  const get = s => p.locator(s).first();
  const click = s => press(get(s));
  const check = async (to, step, previous) => {
    await p.waitForURL(base + (to === "/" ? to : to + "/"));
    await p.waitForFunction(key => document.querySelector("main").dataset.page ===
      (location.pathname.split("/")[1] || "home") && (key === null || (
      history.state?.sqsNav?.step === key && document.querySelector(".sec h2"))), step);
    if (previous) {
      assert.equal(await get("#page-back span").textContent(), previous, to+" should return to "+previous);
      assert(await get("#page-back").isVisible());
    } else assert(await get("#page-back").isHidden());
  };
  const atStart = () => p.waitForFunction(() => scrollY < 2);
  const jump = async title => {
    await click(".prog-trig");
    await press(p.locator(".prog-row").filter({hasText:title}).first());
  };
  await p.goto(base+"/course");
  await get("#cq").fill("Introduction to the airplane");
  await click('a.srow[href="/lesson/gl1"]');
  await check("/lesson/gl1","0","Course");
  await get(".ramp-inputs").waitFor();
  await click(".pg.next");
  await check("/lesson/gl1/1","1","Page 1");
  await click(".pg.prev");
  await check("/lesson/gl1","0","Course");
  await atStart();
  await click("#page-back");
  await check("/course",null,"Now");
  assert.equal(await get("#cq").inputValue(),"Introduction to the airplane");
  await p.goForward();
  await check("/lesson/gl1","0","Course");
  await p.goForward();
  await check("/lesson/gl1/1","1","Page 1");
  await p.goBack();
  await check("/lesson/gl1","0","Course");

  await jump("Four forces");
  await check("/lesson/gl1/3","3","Page 1");
  await get("[data-viz=forces3d] > *").waitFor();
  await click(".pg.prev");
  await check("/lesson/gl1/2","2","Page 1");
  await atStart();
  await p.reload();
  await check("/lesson/gl1/2","2","Page 1");
  await click("#page-back");
  await check("/lesson/gl1","0","Course");
  await click("#page-back");
  await check("/course",null,"Now");
  await get("#cq").fill("Four forces");
  await click('a.srow[href="/lesson/gl1/aero"]');
  await check("/lesson/gl1/aero","3","Course");
  await click(".pg.next");
  await check("/lesson/gl1/check2","check2","Page 4");
  // Only the unread axes page has a core topic here, so the check offers no Previous page button.
  await click("#page-back");
  await check("/lesson/gl1/aero","3","Course");
  await atStart();
  await click(".pg.prev");
  await check("/lesson/gl1/2","2","Course");
  // A syllabus step can replace the page the browser just returned to.
  // Forward must now name the page that actually sits behind it.
  await p.goForward();
  await check("/lesson/gl1/check2","check2","Page 3");
  await click("#page-back");
  await check("/lesson/gl1/2","2","Course");
  await click("#page-back");
  await check("/course",null,"Now");
  assert.equal(await get("#cq").inputValue(),"Four forces");
  await click('a.srow[href="/lesson/gl1/aero"]');
  await check("/lesson/gl1/aero","3","Course");
  await jump("The three axes of flight");
  await check("/lesson/gl1/2","2","Page 4");
  await p.goBack();
  await check("/lesson/gl1/aero","3","Course");
  await click(".pg.prev");
  await check("/lesson/gl1/2","2","Course");
  // The forward entry has the same URL but a different visit.
  const prior = await p.evaluate(()=>history.state.sqsNav.id);
  await p.goForward();
  await p.waitForFunction(id=>history.state.sqsNav.id!==id,prior);
  await click("#page-back");
  await check("/course",null,"Now");
  assert.equal(await get("#cq").inputValue(),"Four forces");

  // A direct link must stay inside the school, even with external history.
  await p.goto(base+"/robots.txt");
  await p.goto(base+"/lesson/gl1/axes");
  await check("/lesson/gl1/axes","2","Course");
  await click(".pg.next");
  await check("/lesson/gl1/3","3","Page 3");
  await jump("The three axes of flight");
  await check("/lesson/gl1/axes","2","Course");
  await click("#page-back");
  await check("/course",null,"Now");
  await click("#page-back");
  await check("/",null,null);
  await get("#begin").waitFor();
  assert(await get('a[href="/"]').isVisible());
  await navigateSchool(p, "/sim");
  await check("/sim",null,"Now");
  await navigateSchool(p, "/sim/s1");
  await check("/check/s1/written",null,"Practice");
  await click("#page-back");
  await check("/sim",null,"Now");
});
