// Usage: node tests/segcircle.mjs  — the segmented-circle visual (js/viz/segcircle.js), at 1440, 1024, 744 and 390 wide:
//  * sweeps wind direction 10..360 up and back down at several speeds (0..25 kt), sock and + tetrahedron
//  * controls (both sliders, the chip row, every readout cell, the caption's position and height) never move, not even 1px, across all values
//  * runway choice: the runway most nearly into the wind outside a +/-5 deg band around direct crosswind (wind 360/180);
//    inside the band the shown runway is kept (no flip-flop) and at most one change per one-way sweep
//  * caption and readouts agree with the computed components; calm and crosswind never claim "Runway N"
//  * indicator geometry (AC 150/5340-5D Fig. 1, AIM 4-3-4): each runway end has an L outside the circle; the landing strip
//    indicator is in line with the runway and longer than the traffic pattern indicator, which is joined at its outer end and
//    points to the pattern side (north at A and south at B); 27's L is east of the circle, 9's west; caption agrees
//  * SVG labels never overlap each other and stay inside the stage
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p:pg,open,width:w,fit,press})=>{
  const figure=await open("ap6/seg",".viz.segc");
  await fit(figure,44);
  const res = await pg.evaluate(() => {
    const v = document.querySelector(".viz.segc"); if (!v) return { probs: ["no .viz.segc on the page"] };
    const probs = [], n180 = (a) => ((a % 360) + 540) % 360 - 180, D = Math.PI / 180;
    const inp = (k) => v.querySelector(`[data-k=${k}] input`), set = (k, x) => { const i = inp(k); i.value = x; i.dispatchEvent(new Event("input", { bubbles: true })); };
    const els = () => [...v.querySelectorAll(".slider, .chips, .seg-ro > div, .caption .label, .caption .big")];
    const rect = () => els().map((e) => { const r = e.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, e.closest(".caption") ? 0 : r.width, r.height].map((q) => Math.round(q * 10) / 10).join(","); });
    const base = rect(); const sr = () => v.querySelector(".stage").getBoundingClientRect();
    const txt = (k) => v.querySelector(`.seg-ro [data-k=${k}] b`).textContent, lab = (k) => v.querySelector(`.seg-ro [data-k=${k}] span`).textContent;
    let checks = 0;
    const check = (wd, kt, tag) => { checks++;
      const now = rect(); now.forEach((r, i) => { if (r !== base[i]) probs.push(`${tag}: control ${els()[i].className || els()[i].tagName} moved ${base[i]} -> ${r}`); });
      const D27 = n180(wd - 270), rw = v.dataset.rw, state = v.dataset.state, big = v.querySelector(".caption .big").textContent;
      const d = rw === "27" ? D27 : n180(wd - 90), head = kt * Math.cos(d * D), cross = kt * Math.sin(d * D), hd = Math.round(head) || 0, xd = Math.round(Math.abs(cross));
      const want = kt === 0 ? "calm" : Math.abs(D27) < 85 ? "into" : Math.abs(D27) > 95 ? "into" : Math.abs(D27) === 90 ? "direct" : "near";
      if (state !== want) probs.push(`${tag}: state ${state}, expected ${want}`);
      if (want === "into" && rw !== (Math.abs(D27) < 85 ? "27" : "9")) probs.push(`${tag}: runway ${rw} is not the one most nearly into the wind`);
      if (want === "into" && head <= 0) probs.push(`${tag}: chosen runway has no headwind (${head.toFixed(2)})`);
      const side = (rw === "27") !== (v.dataset.field==="B") ? "right" : "left";
      const bigWant = { calm: "Calm wind", direct: "Direct crosswind", near: "Nearly direct crosswind", into: `Runway ${rw} · ${side} traffic` }[want];
      if (big !== bigWant) probs.push(`${tag}: caption "${big}", expected "${bigWant}"`);
      if (want !== "into" && /Runway \d/.test(big)) probs.push(`${tag}: caption names a runway in ${want}`);
      const label = v.querySelector(".caption .label").textContent; if (kt === 0 ? label !== "Wind calm" : label !== `Wind ${String(wd).padStart(3, "0")}° at ${kt} kt`) probs.push(`${tag}: caption label "${label}"`);
      if (txt("rw") !== rw) probs.push(`${tag}: runway readout ${txt("rw")} vs ${rw}`);
      if (txt("hw") !== Math.abs(hd) + " kt" || lab("hw") !== (hd < 0 ? "tailwind" : "headwind")) probs.push(`${tag}: headwind readout ${txt("hw")} ${lab("hw")}, expected ${hd}`);
      if (txt("xw") !== xd + " kt") probs.push(`${tag}: crosswind readout ${txt("xw")}, expected ${xd} kt`);
      if (xd >= 1 && lab("xw") !== `crosswind · ${cross > 0 ? "right" : "left"}`) probs.push(`${tag}: crosswind side ${lab("xw")}`);
      if (txt("tp") !== (side === "right" ? "Right" : "Left")) probs.push(`${tag}: pattern readout ${txt("tp")}`);
      const ex = v.querySelector(".explain").textContent; if (want !== "into" && /most nearly into the wind: runway/.test(ex)) probs.push(`${tag}: explain picks a runway by wind in ${want}`);
      if (want === "into" && !ex.includes(`runway ${rw}, ${hd} kt headwind`)) probs.push(`${tag}: explain does not match components`);
      // Wind flows from the selected bearing toward the sock's tip. At
      // calm, fold the sock and hide the arrow. The tetrahedron always
      // faces down the selected runway, even in a direct crosswind.
      const cone=v.querySelector(".seg-cone"),ind=v.querySelector(".seg-tet");
      const heading=el=>{
        const m=el.transform.baseVal.consolidate().matrix;
        return Math.atan2(m.b,m.a)/D;
      };
      if((cone.style.display!=="none")!==(kt>0))probs.push(tag+" sock extension");
      if(ind.style.display!=="none" && Math.abs(n180(heading(ind)-(rw==="27"?180:0)))>.1)probs.push(tag+" wrong landing direction");
      const wind=v.querySelector(".seg-wind"),arr=wind.querySelector("g");
      if(kt){
        if(!arr||Math.abs(n180(heading(arr)-(wd+90)))>.1||Math.abs(n180(heading(cone)-(wd+90)))>4.1)probs.push(tag+" reversed wind");
        const shaft=wind.getBoundingClientRect(),strip=v.querySelector(".seg-runway").getBoundingClientRect();
        if(shaft.top<strip.bottom&&shaft.bottom>strip.top)probs.push(tag+" wind over runway");
      }else if(arr)probs.push(tag+" arrow in calm wind");
      // SVG labels: inside the stage, never overlapping
      const S = sr(), T = [...v.querySelectorAll("svg text")].filter((t) => t.textContent.trim() && getComputedStyle(t).display !== "none").map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }));
      for (const a of T) if (a.r.left < S.left - 1 || a.r.right > S.right + 1 || a.r.top < S.top - 1 || a.r.bottom > S.bottom + 1) probs.push(`${tag}: "${a.t}" outside stage`);
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i].r, c = T[j].r; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) probs.push(`${tag}: "${T[i].t}" overlaps "${T[j].t}"`); }
      // corner labels vs SVG text
      for (const c of v.querySelectorAll(".stage > .corner")) { const a = c.getBoundingClientRect(); for (const t of T) { const q = t.r; if (a.left < q.right - 1 && q.left < a.right - 1 && a.top < q.bottom - 1 && q.top < a.bottom - 1) probs.push(`${tag}: corner "${c.textContent}" overlaps "${t.t}"`); } }
      return rw; };
    const geo = () => { const A = {};
      for (const g of v.querySelectorAll("[data-ind]")) { const q = (a) => { const l = g.querySelector(`[data-arm=${a}]`); return ["x1", "y1", "x2", "y2", "stroke-width"].map((n) => +l.getAttribute(n)); };
        A[g.dataset.ind] = { l: q("lsi"), t: q("tpi") }; }
      if (!A["27"] || !A["9"]) { probs.push("missing an indicator"); return; }
      const cx = (A["27"].l[0] + A["9"].l[0]) / 2;   // the two landing strip indicators start the same distance outside the circle
      for (const k of ["27", "9"]) { const [lx1, ly1, lx2, ly2, lw] = A[k].l, [tx1, ty1, tx2, ty2] = A[k].t, lsiLen = Math.abs(lx2 - lx1), tpiLen = Math.abs(ty2 - ty1) + lw;   // full extent of the L's base side, counting the corner
        if (ly1 !== ly2) probs.push(`indicator ${k}: landing strip (final) arm not parallel to the runway`);
        if (tx1 !== tx2) probs.push(`indicator ${k}: traffic pattern (base) arm not perpendicular to the runway`);
        if (!(lsiLen > tpiLen)) probs.push(`indicator ${k}: in-line final arm ${lsiLen} not longer than base arm ${tpiLen}`);
        if (!(Math.abs(lx2 - cx) > Math.abs(lx1 - cx))) probs.push(`indicator ${k}: landing strip arm doesn't run outward from the circle`);
        if (Math.abs(tx1 - lx2) > lw) probs.push(`indicator ${k}: base arm not joined at the outer end`);
        if (v.dataset.field==="B" ? ty2<ly1+lw : ty2>ly1-lw) probs.push(`indicator ${k}: base arm points to wrong side`);
        if (!((k === "27") === (lx1 > cx))) probs.push(`indicator ${k}: on the wrong side of the circle (approach end)`); }
      const ex = v.querySelector(".explain").textContent;
      if (v.dataset.state === "into" && !/short arm.*on base.*onto final along the long arm/.test(ex)) probs.push("explain does not describe the arms as drawn"); };
    const dirs = []; for (let x = 10; x <= 360; x += 5) dirs.push(x);
    for(const field of ["A","B"])for(const tet of [false,true]){
      v.querySelector(`[data-v="${field}"]`).click();
      v.querySelector(`[data-v="${Number(tet)}"]`).click();
      if(v.dataset.field!==field)probs.push("wrong layout");
      for (const kt of tet ? [0, 9, 25] : [0, 1, 2, 3, 9, 12, 15, 25]) { set("spd", kt);
        for (const seq of [dirs, [...dirs].reverse()]) { let prev = null, changes = 0;
          for (const wd of seq) { set("dir", wd); if (wd % 45 === 0) geo(); const before = prev; const rw = check(wd, kt, `${tet ? "tet " : ""}${wd}/${kt}`);
            const D27 = Math.abs(n180(wd - 270)); if (before && kt > 0 && D27 >= 85 && D27 <= 95 && rw !== before) probs.push(`${wd}/${kt}: runway flipped inside the crosswind band (${before} -> ${rw})`);
            if (before && rw !== before) changes++; prev = rw; }
          if (kt > 0 && changes > 1) probs.push(`${kt} kt sweep ${seq[0]}->${seq[seq.length - 1]}: runway changed ${changes} times`); } } }
    return { probs: [...new Set(probs)], checks };
  });
  assert.deepEqual(res.probs,[],w+" px "+res.checks+" states "+res.probs.slice(0,5).join(", "));

  // The runway-choice exercise opens with evidence only. Keep the other
  // lesson and the controls live after a choice, including after a miss.
  const pick=await open("ap7/rwy",".viz.segc");
  const wind=pick.locator(".seg-svg");
  const choose=name=>press(pick.getByRole("button",{name,exact:true}));
  const neutral=async dir=>{
    await pick.locator(".seg-predict strong").waitFor();
    assert.ok((await wind.getAttribute("aria-label")).includes("from "+dir));
    assert.doesNotMatch(await wind.getAttribute("aria-label"),/Showing Runway/);
    assert.ok(await pick.locator(".seg-wind").isVisible());
    assert.ok(await pick.locator(".seg-aircraft").isHidden());
    assert.ok(await pick.locator(".seg-ro").isHidden());
    const paints=await wind.locator("g[color]").evaluateAll(ends=>ends.map(el=>el.getAttribute("color")));
    assert.equal(paints.length,2);
    assert.equal(paints[0],paints[1]);
    await fit(pick,44);
  };
  await neutral(300);
  await choose("Runway 9");
  assert.match(await pick.locator(".seg-response").innerText(),/10 kt tailwind/);
  assert.ok(await pick.locator(".seg-aircraft").isVisible());
  assert.equal(await pick.locator("[data-k=rw] b").innerText(),"27");
  await choose("Reverse wind");
  await neutral(120);
  await choose("Runway 9");
  assert.match(await pick.locator(".seg-response").innerText(),/10 kt headwind/);
  assert.equal(await pick.locator("[data-k=rw] b").innerText(),"9");
  await pick.getByRole("slider",{name:"Wind speed"}).fill("0");
  assert.match(await pick.locator(".caption").innerText(),/Calm wind/);
  await fit(pick,44);
},{widths:"320,390,744,1024,1440"});
