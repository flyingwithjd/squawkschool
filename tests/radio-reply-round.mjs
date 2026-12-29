import assert from "node:assert/strict";
import {replyDeck,buildReply,replyRound,missedReplies} from "../radio/js/reply-round.js";
import {towerStations,groundVoice} from "../radio/js/controller-voices.js";
import {findScenario,buildScenario,radioLine} from "../radio/data/scenario-lessons.js";

assert.equal(new Set(replyDeck.map(q=>q.id)).size,replyDeck.length);
for(const towered of [false,true])assert.equal(replyDeck.filter(q=>q.towered===towered).length,24);
for(const store of [
  {tail:"N816CM",type:"Skyhawk",realism:"real"},
  {tail:"N172SP",type:"November",realism:"guided"},
  {tail:"N13",type:"Cherokee",realism:"real"}
]){
  let masked=0;
  for(const card of replyDeck){
    const q=buildReply(card,store);
    assert.notEqual(q.answer,q.other);
    const link=new URLSearchParams(q.reply.href);
    assert.equal(link.get("training"),"study");
    const item=findScenario(link.get("case"));
    const s=buildScenario(item,store);
    const c=s.calls[+link.get("call")-1];
    assert.equal(c.step.id,card.step);
    assert.equal(q.reply.text,c.example);
    assert.equal(q.reply.spoken,c.spoken);
    assert.equal(q.text,c.incoming[0].text);
    assert.equal(q.spoken,radioLine(c.incoming[0]).text);
    assert.ok(!q.text.includes("undefined") && q.reply.text.length && q.why && q.prompt);
    assert.equal(q.role.startsWith("traffic"),!card.towered);
    if(q.role==="tower")assert.equal(q.controllerVoice,towerStations[s.airport.id]?.name);
    if(q.role==="ground")assert.equal(q.controllerVoice,groundVoice);
    if(q.breakup){
      masked++;
      assert.match(q.text,/\[static\]/);
      assert.match(q.reply.text,/say again/i);
    }
    if(q.step==="bravo-sixteen-1")assert.match(q.reply.text,/21 at Bravo one six, cleared for takeoff, northbound/i);
    if(q.step==="bravo-sixteen-2")assert.match(q.reply.text,/squawk VFR/i);
  }
  assert.equal(masked,3);
  store.drills={"0-3":false};
  let prev=[];
  const heard=new Set();
  for(let n=0;n<15;n++){
    const round=replyRound(store,prev);
    assert.equal(round.length,5);
    assert.equal(new Set(round.map(q=>q.caseId)).size,5);
    for(const [i,q] of round.entries()){
      if(i)assert.notEqual(q.towered,round[i-1].towered);
      assert.ok(!prev.some(p=>p.id===q.id));
      store.drills[q.id]=true;
      heard.add(q.id);
    }
    prev=round;
  }
  assert.equal(heard.size,replyDeck.length);
  for(const q of prev.slice(0,2))store.drills[q.id]=false;
  const missed=missedReplies(store);
  assert.equal(missed.length,2);
  const ids=replyRound(store).map(q=>q.id);
  for(const q of missed)assert.ok(ids.includes(q.id));
  assert.equal(store.drills["0-3"],false);
}
console.log("48 ATC and CTAF decisions, 3 aircraft identities, matching recordings, deep links and spaced review passed.");
