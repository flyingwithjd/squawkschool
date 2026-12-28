// Course search should open a definition without leaving or marking a lesson read.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import { loadDictionary } from "../js/core/dictionary.js";
const G = Object.fromEntries(await loadDictionary());

const course = new URL(process.env.BASE || "http://127.0.0.1:8765").origin + "/course";
await diagramTest(async ({ p, press, fit, width }) => {
  let downloads = 0, referenceRequests = 0;
  p.on("request", request => { if (request.url().includes("/searchpages.js")) downloads++; });
  p.on("request", request => { if (request.url().includes("/phak-pages.js")) referenceRequests++; });
  await p.goto(course);
  const input = p.locator("#cq"), results = p.locator("#clist"), dialog = p.locator("dialog.study-help");
  await input.waitFor();
  assert.equal(await p.evaluate(()=>performance.getEntriesByType("resource").some(r=>r.name.includes("/data/glossary.js"))),false, "browsing the course defers glossary data");
  assert.equal(downloads, 0, "browsing the course doesn't download all readings");
  assert.equal(referenceRequests, 0);
  await input.fill("hangar door");
  await results.locator('a[href="/lesson/gl1/build"]').waitFor();
  assert.equal(downloads, 1);
  // Preserve the spaces and punctuation around adjacent terms. Only
  // the first occurrence of each distinct term per paragraph is tappable.
  const words = "CTAF, (METARs) and VFR/IFR. —G-AIRMET. Non-VFR XIFR IO-360 CFI-X CTAF";
  const sample = await p.evaluate(async text => {
    const library=performance.getEntriesByType("resource").find(r=>r.name.includes("/js/core/rich.js"));
    const {autoTerms}=await import(library.name);
    const paragraph=document.createElement("p");
    paragraph.textContent=text;
    autoTerms(paragraph);
    return [paragraph.textContent,...Array.from(paragraph.querySelectorAll(".gl"),el=>el.textContent)];
  },words);
  assert.deepEqual(sample,[words,"CTAF","METARs","VFR","IFR","G-AIRMET"]);
  await input.fill("keel efect");
  const correction=results.locator(".search-spelling");
  await correction.waitFor();
  assert.equal(await input.inputValue(),"keel efect");
  assert.match(await correction.textContent(),/Keel effect/);
  await fit(results);
  await input.press("Enter");
  assert.ok(await correction.evaluate(e=>document.activeElement===e));
  assert.equal(await input.inputValue(),"keel efect");
  await press(correction);
  assert.equal(await input.inputValue(),"Keel effect");
  assert.equal(await correction.count(),0);
  await results.locator('a[href="/teach/gl3/stab/2"]').waitFor();
  await input.fill("unlisted search phrase");
  assert.equal(await correction.count(),0);
  await input.fill("how do I check the fuel in my tanks");
  await fit(results);
  const count = results.locator(".list-head .pct").first();
  assert.ok(Number(await count.textContent()) >= 10);
  assert.equal(await count.evaluate(el => {
    const range=document.createRange();
    range.selectNodeContents(el);
    return new Set(Array.from(range.getClientRects(),r=>r.top)).size;
  }),1,"keep multi-digit counts together beside a long question");
  await input.fill("asymmetric thrust");
  const source = results.locator("a[target=_blank]");
  await source.waitFor();
  assert.equal(referenceRequests, 1);
  assert.match(await source.getAttribute("href"), /faa\.gov\/.*21_phak_glossary\.pdf#page=4$/);
  await fit(results);
  await input.press("Enter");
  await dialog.waitFor();
  assert.equal(await dialog.locator("h2").textContent(), "Asymmetric thrust");
  await p.keyboard.press("Escape");
  await dialog.waitFor({state:"detached"});
  await source.focus();
  assert.ok(await source.evaluate(el => el === document.activeElement));
  for (const [query, page] of [["Keel effect", "gl3/stab"], ["Moment", "gl5/terms"], ["Cloud cover", "gl8/metar"]]) {
    await input.fill(query.toLowerCase());
    assert.equal(await results.locator(".srow").first().getAttribute("data-term"), query.toLowerCase());
    assert.equal(await results.locator("a.srow").first().getAttribute("href"), "/lesson/"+page);
    await input.press("Enter");
    await dialog.waitFor();
    assert.equal(await dialog.locator("h2").textContent(), query);
    await fit(dialog);
    await p.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
  }
  assert.equal(downloads, 1);
  await p.evaluate(() => history.replaceState({ ...history.state, unrelated: "kept" }, ""));
  await input.fill("wind");
  await fit(results);
  assert.ok(await results.locator('a[href^="/lesson/"]').count(), "lesson and page links remain available");
  const hit = results.locator("button[data-term]").last();
  await hit.evaluate(el => el.scrollIntoView({ block:"center", behavior:"instant" }));
  const key = await hit.getAttribute("data-term");
  const position = () => p.evaluate(() => [location.pathname, scrollY, history.length]);
  const before = await position();
  const progress = await p.evaluate(() => JSON.stringify(localStorage));
  await press(hit);
  await dialog.waitFor();
  await fit(dialog);
  assert.equal(await dialog.locator("h2").textContent(), G[key].term);
  assert.equal(await dialog.locator(".study-body p").first().innerHTML(), G[key].def);
  const citation=dialog.locator(".answer-ref a,.answer-refs summary");
  assert.equal((await citation.textContent()).replace(/ ↗$/,""), G[key].src);
  assert.ok(await dialog.locator("a[target='_blank'][rel='noopener'][href^='https://']").count());
  // Lesson shortcuts are optional. Opening the definition alone must keep
  // the original results, progress and scroll position intact.
  const jump=dialog.locator("a.lookup-link");
  if (G[key].page) assert.equal(await jump.getAttribute("href"),"/lesson/"+G[key].page);
  else assert.equal(await jump.count(),0);
  await press(dialog.getByRole("button", { name: "Close" }));
  await dialog.waitFor({ state: "detached" });
  assert.equal(await input.inputValue(), "wind");
  assert.ok(await hit.evaluate(el => el === document.activeElement));
  assert.deepEqual(await position(), before);
  assert.ok(await p.evaluate(saved => saved === JSON.stringify(localStorage), progress), "reading a term left progress unchanged");

  const lesson = results.locator('a[href^="/lesson/"]').last();
  await lesson.evaluate(el => el.scrollIntoView({ block:"center", behavior:"instant" }));
  const y = await p.evaluate(() => scrollY);
  await press(lesson);
  await p.locator(".prog-trig").waitFor();
  await press(p.locator("#page-back"));
  await input.waitFor();
  await p.waitForFunction(y => Math.abs(y - scrollY) < 2, y);
  assert.equal(await input.inputValue(), "wind");

  for (const [q, term] of [["V-speeds", "V-speeds"], ["Navigation lights", "Navigation lights"], ["ACS", "Airman Certification Standards"], ["Bernoulli’s principle", "Bernoulli's principle"]]) {
    await input.fill(q);
    await input.press("Enter");
    await dialog.waitFor();
    assert.equal(await dialog.locator("h2").textContent(), term);
    if (q === "V-speeds") assert.ok(await dialog.locator("sub").count());
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state:"detached" });
    assert.ok(await input.evaluate(el => el === document.activeElement));
    assert.equal(await input.inputValue(), q);
    assert.equal(p.url(), course+"/");
  }
  await input.fill("wind shear");
  await p.locator("#cf-subj").selectOption({ index: 1 });
  const subject = await p.locator("#cf-subj").inputValue();
  assert.equal(await p.evaluate(() => history.state.unrelated), "kept");
  await navigateSchool(p, "/tools");
  await input.waitFor({ state: "detached" });
  await navigateSchool(p, "/course");
  await input.fill("Lift");
  await p.locator("#cf-subj").selectOption({ index: 0 });
  await press(p.locator("#page-back"));
  await input.waitFor({ state:"detached" });
  await p.goBack();
  await input.waitFor();
  assert.equal(await input.inputValue(), "wind shear");
  assert.equal(await p.locator("#cf-subj").inputValue(), subject);
  await press(results.locator('button[data-term="wind shear"]'));
  await dialog.waitFor();
  assert.equal(await dialog.locator("h2").textContent(), "Wind shear");
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state:"detached" });
  assert.equal(p.url(), course+"/");
  await press(p.locator("#clear-filter"));
  assert.equal(await input.inputValue(), "");
  assert.ok(await results.locator(".course-stage").isVisible());

  if (width === 390) {
    await p.route(/(searchpages|phak-pages)\.js/, route => route.abort());
    await p.reload();
    await input.fill("unlisted search phrase");
    await results.getByText(/Lesson text is unavailable/).waitFor();
    await input.fill("keel effect");
    await results.locator('a[href="/lesson/gl3/stab"]').waitFor();
    await input.press("Enter");
    await dialog.waitFor();
    assert.equal(await dialog.locator("h2").textContent(), "Keel effect");
  }

  // Every named entry, including aliases that also have their own definition.
  if (width === 320) {
    const failures = await p.evaluate(entries => {
      const field = document.getElementById("cq");
      return entries.filter(([key, term]) => {
        field.value = term;
        field.dispatchEvent(new Event("input"));
        const first = document.querySelector("#clist .srow");
        return first?.dataset.term !== key || first.scrollWidth > first.clientWidth + 1;
      });
    }, Object.entries(G).map(([key, entry]) => [key, entry.term]));
    assert.deepEqual(failures, []);
  }
});
