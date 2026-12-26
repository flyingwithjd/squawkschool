// A question about a letter should reach the actual list, including repeated
// letters. A bare word such as "flaps" still belongs in the glossary.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {loadSearchText,searchCourse} from "../js/core/course-search.js";
import {SETS,letterCase} from "../js/viz/mnemo.js";
import course,{reasoning} from "../data/text/mn1.js";
import {ORDER} from "../data/catalog.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await loadSearchText();
const cases=[],checks=[];
const order=["first","second","third","fourth","fifth"];
for(const {id,viz} of course.sections){
  const topics=reasoning[id].topics;
  assert.deepEqual(Object.keys(topics).sort(),[...viz.opts.sets].sort());
  for(const key of viz.opts.sets){
    const topic=topics[key], {items,name,list}=SETS[key];
    assert.equal(topic.cue[0],key);
    assert.ok(items[topic.cue[1]]);
    cases.push({id,key,topic});
    if(list&&key!=="fivec")continue;
    const group=new Map();
    items.forEach(([code],i)=>{
      if(!group.has(code))group.set(code,[]);
      group.get(code).push(i);
    });
    for(const [letter,hits] of group){
      for(let n=0;n<=(hits.length>1?hits.length:0);n++){
        const token=letter.toLowerCase()+(n||"");
        const q="What does the "+(n?order[n-1]+" ":"")+letter+" in "+name+" stand for?";
        const link="/lesson/mn1/"+id+"/view/1/"+key+"-"+token;
        assert.equal(searchCourse(q,ORDER)[0]?.href,link,q);
        assert.ok(!searchCourse(q,["gl7"]).some(h=>h.k==="Letter"));
        const target=letterCase({...topic,focus:key},token);
        assert.equal(target.focus,key+"-"+token);
        const expected=n?[hits[n-1]]:hits;
        for(const i of expected)assert.ok(target.why.includes(items[i][2]),q);
        checks.push({q,link,expected,name,key,items,token,target});
      }
    }
  }
}
for(const q of ["flaps","do I retract flaps on a go around","What is an arrow on a runway?","is PAVE a mnemonic","what was the third R in ARROW"]){
  assert.ok(!searchCourse(q,ORDER).some(h=>h.k==="Letter"),q);
}
for(const [q,key] of [["In ATOMATOFLAMES, what does the E mean?","atomato-e"],["first m in a tomato flames","atomato-m1"],
    ["ARROW second R","arrow-r2"],["last E in DECIDE","decide-e2"],["the first P in 3P","p3-p1"]]){
  assert.ok(searchCourse(q,ORDER)[0].href.endsWith("/"+key),q);
}
console.log(cases.length,"memory aids and",checks.length,"letter links checked");
if(process.env.BROWSER)await diagramTest(async({p,press,fit,width})=>{
  await p.goto(base+"/course");
  await p.locator("#cq").waitFor();
  for (const {id,key,topic} of cases) {
    const url=base+"/teach/mn1/"+id+"/1/"+key;
    await p.goto(url);
    const root=p.locator(".teaching .viz.mnemo");
    await root.locator(".mn-cue svg").waitFor();
    assert.equal(await p.locator(".teaching h1").innerText(),topic.question);
    const list=root.locator(".mn-shelf");
    assert.equal(await list.locator(":scope > summary").innerText(),"Review "+SETS[key].name);
    assert.equal(await list.locator(".mn-item:visible").count(),0);
    await fit(root,36);
    await press(p.locator(".teach-prompts summary").first());
    await p.locator(".teach-second:visible").waitFor();
    assert.equal(await p.locator(".teach-second h2").innerText(),topic.change);
    assert.ok(await p.locator(".teach-sources a").count(),key+" source");
    await press(list.locator(":scope > summary"));
    assert.equal(await list.locator(".mn-item:visible").count(),SETS[key].items.length);
    await fit(root,36);
    await press(p.locator(".teach-links a").first());
    await p.waitForURL(base+"/lesson/mn1/"+id+"/view/1/"+key+"/");
    const select=p.locator(".mnemo select");
    await select.waitFor();
    assert.equal(await select.inputValue(),key);
    assert.equal(await p.locator(".task-tip").innerText(),topic.task);
    assert.equal(await p.locator(".opening-case").innerText(),topic.question);
  }
  const samples=["atomato-o","atomato-t2","flaps-s","arrow-r2","pave-a","decide-e1","tvmdc-v","fivec-c3"];
  for(const {q,link,expected,items,key,token,target} of checks){
    if(!samples.includes(key+"-"+token)&&!process.env.ALL_LETTERS)continue;
    await p.goto(base+"/course");
    await p.locator("#cq").fill(q);
    const first=p.locator("#clist .srow").first();
    await p.locator('#clist a[href="'+link+'"]').waitFor();
    assert.equal(await first.getAttribute("href"),link);
    await press(first);
    await p.waitForURL(base+link+"/");
    const root=p.locator(".mnemo");
    await root.locator("details[open] .mn-scene").first().waitFor();
    assert.equal(await root.locator("select").inputValue(),key);
    assert.equal(await p.locator(".opening-case").innerText(),target.question);
    assert.equal(await p.locator(".task-tip").count(),0);
    assert.deepEqual(await root.locator("details[open] .mn-w").allTextContents(),expected.map(i=>items[i][2]));
    await fit(root,36);
    await press(root.getByRole("button",{name:/Show all/}));
    assert.equal(await root.locator(".mn-item").count(),items.length);
    const teach=p.locator(".why-reading .teach-link");
    await p.goto(base+await teach.getAttribute("href"));
    const marks=p.locator(".mn-sequence mark");
    await marks.first().waitFor();
    assert.equal(await marks.count(),expected.length);
    assert.equal(await p.locator(".teaching h1").innerText(),target.question);
    await fit(root,36);
  }
  console.log(width,"teaching, review, list and letter links passed");
});
