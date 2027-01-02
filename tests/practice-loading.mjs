// Exercise the real route loaders. Importing the bank inside the browser
// would hide a regression that downloads every question on a small drill.
import assert from "node:assert/strict";
import { QUESTIONS, secKey } from "../data/index.js";
import { historyFor } from "./study-fixture.mjs";
import { diagramTest } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const blind = "gl3-04";
const waiting = "gl2-09";

function progress() {
  const state = historyFor({lessons:["gl1","gl2","gl3","gl5"], answers:2, miss:1});
  const [miss, later] = Object.values(state.items);
  state.lessons.gl1.read = ["axes"];
  state.lessons.gl2.read = ["engine"];
  state.lessons.gl3.read = ["lift"];
  state.lessons.gl5.read = ["da"];
  state.settings.newPerSession = 1;
  state.blind = {[blind]:Object.values(state.blind)[0]};
  // The second concept comes due a minute from now.
  const at = Date.now() + 60000 - 68 * 3600000;
  state.items = {[blind]:miss, [waiting]:{...later, last:at, due:at+864e5, rw:0, h:[{t:at, ok:true, c:"unsure", s:"learn", q:4}]}};
  // A prior exam also missed an unread page. Neither its answer nor its
  // question file belongs in this student's review.
  state.items["gl6-05"] = {...miss, due:miss.due - 1000};
  return state;
}

await diagramTest(async ({p, press}) => {
  const state = progress();
  await p.addInitScript(s => localStorage.setItem("ppg.v1", JSON.stringify(s)), state);
  const requests = [];
  p.on("request", r => {
    const url = new URL(r.url());
    if (/^\/data\/(?:index\.js$|(?:lessons|modules|questions)\/)/.test(url.pathname) ||
        /^\/js\/views\/quiz(?:-engine)?\.js$/.test(url.pathname)) requests.push(url);
  });
  const open = async path => {
    requests.length = 0;
    await p.goto(base + path + "/");
  };
  const checkGroups = async (...owners) => {
    await p.locator(".quiz .qtext").waitFor();
    const build = await p.locator("meta[name=build]").getAttribute("content");
    assert.ok(requests.every(url => url.searchParams.get("v") === build), p.url());
    const expected = ["/js/views/quiz-engine.js", "/data/questions/index.js",
      ...owners.map(owner => "/data/questions/" + owner + ".js")];
    assert.deepEqual(requests.map(r => r.pathname).sort(), expected.sort(), p.url());
  };
  const prompt = async id => {
    assert.equal(await p.locator(".quiz .qtext").textContent(), QUESTIONS[id].q, id);
  };
  const answer = async id => {
    await prompt(id);
    const q = QUESTIONS[id];
    await press(p.locator(".choice").filter({hasText:q.c[q.a]}));
    await press(p.locator(".conf .chip").last());
    await press(p.locator(".verdict [data-primary]"));
  };
  const more = p.getByRole("button", {name:/Keep going/});

  // Only axes are open in GL1. The short practice set adds one ready miss
  // from GL3, then continues with the remaining GL1 questions alone.
  await open("/practice/gl1");
  await checkGroups("gl1", "gl3");
  await answer("gl1-21");
  assert.ok(await p.locator(".blind-tag").isVisible());
  await answer(blind);
  await more.waitFor();
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  assert.equal(saved.items[blind].n, 2);
  assert.equal(saved.blind[blind].k, 1);
  assert.equal(saved.items[waiting].n, 1);
  await press(more);
  await prompt("gl1-22");
  await checkGroups("gl1", "gl3");

  // The second owner is still waiting at startup, then comes due while
  // answering the first question. Keep going must use its original record.
  await open("/review/questions");
  await checkGroups("gl2", "gl3");
  await p.evaluate(now => { Date.now = () => now; }, state.items[waiting].last + 68 * 3600000 + 1);
  await answer(blind);
  await press(more);
  await answer("gl2t-02");
  await p.locator(".quiz-results").waitFor();
  assert.equal(await more.count(), 0);

  await open("/drill/gl1.axes");
  await checkGroups("gl1");
  await prompt("gl1-21");

  // Figure question IDs start with "fg". Their owner comes from the catalog.
  await open("/figures/8");
  const start = p.locator(".figure-start button");
  await start.waitFor();
  assert.deepEqual(requests.map(r => r.pathname), ["/data/questions/index.js"]);
  await press(start);
  await checkGroups("gl5");
  const text = await p.locator(".qtext").textContent();
  assert.ok(Object.values(QUESTIONS).some(q => q.q === text && q.fig?.includes(8) && secKey(q) === "gl5/da"));
}, {widths:"390,1366"});
