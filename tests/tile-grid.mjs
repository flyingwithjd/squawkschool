// Layout: Tools is a compact list (labels align, no overflow). Tile grids must not leave an empty gray cell.
// Widths: 390, 744, 1024, 1366.
import { createRequire } from "module";
import { seedProgress } from "./study-fixture.mjs";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.SBASE || process.env.BASE || "http://127.0.0.1:8765").origin;
const widths = [390, 744, 1024, 1366];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let bad = 0; const ok = (c, m) => { console.log((c ? "   ok   " : "   FAIL ") + m); if (!c) bad++; };

async function holes(pg, where) {
  return pg.evaluate((where) => {
    const out = [];
    for (const g of document.querySelectorAll(".grid")) {
      const st = getComputedStyle(g);
      const cols = st.gridTemplateColumns.split(" ").filter((x) => x && x !== "none").length;
      const kids = [...g.children];
      if (!kids.length) continue;
      const G = g.getBoundingClientRect();
      const last = kids[kids.length - 1].getBoundingClientRect();
      // A leftover last item on a multi-column grid must span to the right edge (no empty gray cell).
      if (cols > 1 && kids.length % cols !== 0) {
        if (Math.abs((last.right) - (G.right)) > 3) out.push(`${where} ${g.id || g.className}: last tile does not span the leftover row (${Math.round(last.width)} of ${Math.round(G.width)}px, ${cols} cols, ${kids.length} tiles)`);
      }
      // No child should sit in a 0-size hole; every cell background is not the grid line color in a vacant slot.
    }
    return out;
  }, where);
}


async function toolsAlign(pg, where) {
  return pg.evaluate((where) => {
    const out = [];
    const page = document.querySelector(".page");
    if (!page) return [where + ": no .page"];
    const cs = getComputedStyle(page);
    const pageLeft = page.getBoundingClientRect().left + parseFloat(cs.paddingLeft);
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`${where}: horizontal overflow (${document.documentElement.scrollWidth} > ${innerWidth})`);
    const groups = [...document.querySelectorAll(".tools-group")];
    if (groups.length !== 4) out.push(`${where}: expected 4 groups, got ${groups.length}`);
    groups.forEach((g, i) => {
      const lab = g.querySelector(".tools-head");
      const box = g.querySelector(".tool-feat, .tool-list");
      if (!lab || !box) { out.push(`${where}: group ${i} missing label or list`); return; }
      const L = lab.getBoundingClientRect(), B = box.getBoundingClientRect();
      if (Math.abs(L.left - B.left) > 2) out.push(`${where}: "${lab.textContent.trim()}" left ${Math.round(L.left)} vs list ${Math.round(B.left)}`);
      const cols = getComputedStyle(page).display === "grid" ? getComputedStyle(page).gridTemplateColumns.split(" ") : [];
      const pad = i && cols.length === 2 && B.left > pageLeft + 2
        ? pageLeft + parseFloat(cols[0]) + parseFloat(getComputedStyle(page).columnGap) : pageLeft;
      if (Math.abs(B.left - pad) > 2) out.push(`${where}: list left ${Math.round(B.left)} vs column ${Math.round(pad)}`);
      const bw = parseFloat(getComputedStyle(lab).borderBottomWidth) || 0;
      if (bw > 0) out.push(`${where}: "${lab.textContent.trim()}" has a ${bw}px rule line`);
      // Compare to the group above in the same column. The source and
      // visual orders differ when the tools grid has two columns.
      for (const other of groups) {
        const r = other.getBoundingClientRect();
        if (other === g || r.top >= L.top || Math.abs(r.left - B.left) > 2) continue;
        const gap = L.top - r.bottom;
        if (gap < 27.5) out.push(`${where}: only ${Math.round(gap)}px above "${lab.textContent.trim()}"`);
      }
    });
    const rows = [...document.querySelectorAll("a.tool-row, a.tool-feat")];
    for (let i = 0; i < rows.length; i++) {
      const a = rows[i].getBoundingClientRect();
      if (a.width < 40 || a.height < 40) out.push(`${where}: row ${i} too small (${Math.round(a.width)}x${Math.round(a.height)})`);
      if (a.right > innerWidth + 1) out.push(`${where}: row ${i} overflows the viewport`);
      for (let j = i + 1; j < rows.length; j++) {
        const b = rows[j].getBoundingClientRect();
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1) out.push(`${where}: rows ${i} and ${j} overlap`);
      }
    }
    const btn = document.querySelector("#ktest-tile .go");
    if (btn) {
      const r = btn.getBoundingClientRect(), card = document.querySelector("#ktest-tile").getBoundingClientRect();
      if (r.width > card.width * 0.7) out.push(`${where}: Start button is nearly full width (${Math.round(r.width)} of ${Math.round(card.width)})`);
    }
    return out;
  }, where);
}

for (const W of widths) {
  const ctx = await b.newContext({ viewport: { width: W, height: 1100 }, hasTouch: W < 1100 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} });
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));

  await pg.goto(BASE + "/tools"); await pg.waitForSelector("#tools-practice"); await pg.waitForTimeout(500);
  ok((await pg.locator("#ktest-tile").count()) === 1, `${W}: FAA-style test is on Tools`);
  ok((await pg.locator("#ktest-tile").getAttribute("href")) === "/ktest", `${W}: FAA-style card goes to the test`);
  ok((await pg.locator(".cell.locked, .tool-row.locked").count()) === 0, `${W}: no locked items for a new user`);
  const align = await toolsAlign(pg, `${W} tools new`);
  for (const h of align) ok(false, h);
  ok(align.length === 0, `${W}: Tools labels align and the page does not overflow`);
  for (const [id, expected] of Object.entries({
    practice: ["sim","today","mental-math","scenario","presolo","figures"],
    proc: ["procedures/walk","procedures/start","procedures/preland","procedures/landing"],
    lookup: ["guide","glossary","lesson/vs1","accidents","notebook","acs","coverage"]
  })) {
    const links = await pg.locator("#tools-"+id+" a.tool-row").evaluateAll(rows => rows.map(a=>a.pathname.slice(1)));
    ok(JSON.stringify(links) === JSON.stringify(expected), `${W}: ${id} links to ${expected.join(", ")}`);
  }
  ok((await pg.locator("a.tools-set[href='/settings']").count()) === 1, `${W}: Settings is in the Tools header`);

  await pg.goto(BASE + "/"); await pg.waitForTimeout(600);
  for (const h of await holes(pg, `${W} home new`)) ok(false, h);

  await seedProgress(pg, BASE, { lessons: ["gl1"], answers: 8, miss: 2, kt: true });
  await pg.goto(BASE + "/tools"); await pg.waitForSelector("#ktest-tile"); await pg.waitForTimeout(500);
  ok((await pg.locator("#ktest-tile").getAttribute("href")) === "/ktest", `${W}: FAA-style card still goes to /ktest after a lesson`);
  ok(/Last: 78%/.test(await pg.locator("#ktest-tile").innerText()), `${W}: featured card shows last score`);
  ok((await pg.locator(".cell.locked, .tool-row.locked").count()) === 0, `${W}: no locked items after a finished lesson`);
  for (const h of await toolsAlign(pg, `${W} tools with progress`)) ok(false, h);

  await pg.goto(BASE + "/"); await pg.waitForTimeout(600);
  for (const h of await holes(pg, `${W} home progress`)) ok(false, h);

  await pg.goto(BASE + "/sim"); await pg.waitForTimeout(700);
  for (const h of await holes(pg, `${W} stage checks`)) ok(false, h);

  ok(!errs.length, `${W}: no page errors ${errs.join("|")}`);
  await ctx.close();
}
await b.close();
console.log(bad ? `${bad} problem(s)` : "tile-grid: all good");
process.exit(bad ? 1 : 0);
