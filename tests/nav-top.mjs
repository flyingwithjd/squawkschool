// Check phone navigation with the real pager, contents menu and browser history.
// Usage: node tests/nav-top.mjs [lessonId ...]
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const lessons = process.argv.length > 2 ? process.argv.slice(2) : ["gl1", "gl2", "fw1"];

await diagramTest(async ({p, press}) => {
  const bottom = () => p.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo({top:document.documentElement.scrollHeight, behavior:"instant"});
    return scrollY;
  });
  const atTop = async label => {
    const y = await p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return scrollY;
    });
    assert.equal(y, 0, label);
  };
  const step = index => p.locator(`.prog-row[data-i="${index}"][aria-current]`).waitFor({state:"attached"});
  const course = p.locator("#cq");

  for (const id of lessons) {
    await p.goto(base + "/lesson/" + id + "/0");
    await step(0);
    const rows = p.locator(".prog-row");
    const turns = Math.min(await rows.count() - 1, 8);
    assert.ok(turns > 0, id + " has lesson pages");
    for (let i = 0; i < turns; i++) {
      await bottom();
      // Unread pages say Finish page, read pages say Next. Quick Checks
      // have a separate Keep reading action instead of the usual pager.
      await press(p.locator(".secnav .pg.next, .cp-btns .skip-now"));
      await step(i + 1);
      await atTop(`${id} after advancing from step ${i}`);
    }

    // Select a different reading page that has a Previous control.
    await bottom();
    await press(p.locator(".prog-trig"));
    const row = p.locator('.prog-row:not(.chk):not([aria-current]):not([data-i="0"])').first();
    const target = Number(await row.getAttribute("data-i"));
    await press(row);
    await step(target);
    await atTop(id + " after selecting a page in Contents");
    await bottom();
    await press(p.locator(".secnav .pg.prev"));
    await step(target - 1);
    await atTop(id + " after Previous");

    await bottom();
    await press(p.locator('#nav [data-nav="course"]'));
    await course.waitFor();
    await atTop(id + " lesson to course");
    // The recently opened title can wrap to a different number of lines
    // on return. Pick a real offset that stays reachable after this change.
    const courseY = await p.evaluate(() => {
      window.scrollTo({top:(document.documentElement.scrollHeight - innerHeight) / 2, behavior:"instant"});
      return scrollY;
    });
    assert.ok(courseY > 0, "Course must be scrolled before leaving");
    await navigateSchool(p, "/lesson/" + id + "/2");
    await p.locator(".prog-trig").waitFor();
    await atTop(id + " course to lesson");

    // History restores the visit we left, including its scroll position.
    await bottom();
    await p.goBack();
    await course.waitFor();
    await p.waitForFunction(y => Math.abs(scrollY - y) < 3, courseY);
  }

  await navigateSchool(p, "/glossary?term=Blade-angle");
  await p.waitForFunction(() => {
    const row = document.querySelector("#g-blade-angle.hit");
    if (!row) return false;
    const top = row.getBoundingClientRect().top;
    return scrollY > 100 && top >= 0 && top < innerHeight / 2;
  });
}, {widths:"390"});
