// Two tabs can have a pending draft and a completed check at the same time.
// Use separate store instances, a shared browser key and deterministic events.
import assert from "node:assert/strict";
let value = null;
const listeners = [];
globalThis.window = {addEventListener(type, handler) {
  if (type === "storage") listeners.push(handler);
}};
globalThis.localStorage = {
  getItem: ()=>value,
  setItem: (k,text)=>{assert.equal(k,"ppg.v1"); value=text;}
};
const a = await import("../js/core/store.js?tabA");
const first = a.lessonState("gl1");
Object.assign(first,{at:"0",page:"parts",place:{page:"parts"},visited:1});
a.save(true);
const b = await import("../js/core/store.js?tabB");
const event=()=>listeners.forEach(handle=>handle({key:"ppg.v1"}));
const snapshot=()=>JSON.parse(value);

// A note draft is debounced. Meanwhile the other tab finishes the page,
// updates its check, clears a position and schedules a review.
a.S().notes.gl1="My question";
a.save();
const second=b.lessonState("gl1");
second.read.push("parts");
delete second.place;
Object.assign(second,{at:"1",visited:2,cp:{check1:{ok:2}}});
b.S().notes.fl1="Debrief";
b.S().blind.q1={n:1};
b.setItem("q1",{n:1});
event();
a.save(true);
assert.deepEqual(snapshot().lessons.gl1.read,["parts"]);
assert.equal(a.S().lessons.gl1,first,"retain the reader's live reference");
assert.equal(first.place,undefined);
assert.equal(first.at,"1");
assert.equal(first.cp.check1.ok,2);
assert.deepEqual(snapshot().notes,{gl1:"My question",fl1:"Debrief"});
assert.deepEqual(snapshot().items,{q1:{n:1}});
assert.deepEqual(snapshot().blind,{q1:{n:1}});
event();

// Both tabs finish different pages before the next storage event.
first.read.push("papers");
second.read.push("axes");
a.S().savedPages={"gl1/axes":{saved:true}};
b.S().savedPages={"gl1/papers":{note:"An instructor question"}};
a.save(true);
b.save(true);
event();
assert.deepEqual(new Set(snapshot().lessons.gl1.read),new Set(["parts","axes","papers"]));
assert.deepEqual(snapshot().savedPages,{"gl1/axes":{saved:true},"gl1/papers":{note:"An instructor question"}});
assert.equal(b.S().lessons.gl1,second);

// No other tab should be able to undo an explicit reset on exit.
a.S().notes.gl1="Unsent";
a.save();
await new Promise(r=>setTimeout(r,3));
b.reset();
event();
a.save(true);
assert.deepEqual(snapshot().lessons,{});
assert.deepEqual(snapshot().notes,{});
assert.deepEqual(snapshot().items,{});
console.log("Tab changes preserved, explicit reset honored.");
