// Exercise the live COM receiver with deterministic audio callbacks.
// Deliberately let a cancelled decoder start or finish late.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {Receiver} from "../radio-live/receiver.js";

const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+" vs "+b);
function receiver(config={}){
  const flight=new Flight({field:"KSQM",mission:"departure",seed:1451,wind:140,tail:"N816CM",...config});
  const w=flight.world,air=w.air,plays=[];
  let muted=false;
  const audio={
    stop(){},unlock(){},setMicActive(){},resetTrafficVoices(){},
    setMuted(value){muted=value;},isMuted(){return muted;},
    speak(options){
      return new Promise(resolve=>plays.push({
        ...options,offset:options.frequencyTake?.offset??options.playbackOffset??0,
        finish:()=>resolve({spoken:true})
      }));
    }
  };
  const rx=Object.assign(Object.create(Receiver.prototype),{
    audio,prefs:{rate:1,overlap:"off"},generation:0,input:{cancel(){}},ui:{changed(){},alert(){}}
  });
  rx.setFlight(flight);rx.resume();
  function receive(){
    for(let i=0;i<200&&!air.active;i++)rx.advance(.05);
    assert.ok(air.active);
    return air.active;
  }
  function send(text=flight.help().example){
    assert.ok(air.key());
    const result=flight.send(text);
    assert.ok(!result.issue&&!result.busy,text);
    return result.act;
  }
  return {flight,w,air,rx,plays,receive,send};
}
async function order(){
  const sim=receiver(),{w,air,rx,plays,receive,send}=sim;
  assert.equal(send("Liberty Tower, "+w.cs.fullSpoken+", radio check."),"radioCheck");
  receive();plays.at(-1).onStart(3);
  rx.advance(3);plays.at(-1).finish();await Promise.resolve();
  assert.equal(send(),"depart");
  const q=receive();
  assert.equal(w.need,"takeoff");
  assert.ok(q.shortID&&!air.short);
  return {...sim,q};
}

// Help during decoding must not skip the opening words. A paused log
// replay starts at the beginning and cannot complete the live order.
{
  const {rx,w,air,q,plays,send}=await order(),loading=plays.at(-1);
  rx.advance(.25);rx.pause();
  const at=w.now;
  rx.advance(80);close(w.now,at);
  rx.resume();
  const first=plays.at(-1);
  close(first.offset,0);
  first.onStart(8);
  loading.onStart(25);loading.finish();await Promise.resolve();
  assert.equal(q.seconds,8);
  rx.advance(1.25);rx.pause();
  const replay=rx.play(air.received.at(-1));
  close(plays.at(-1).offset,0);
  plays.at(-1).finish();await replay;
  assert.equal(air.active,q);
  rx.resume();
  close(plays.at(-1).offset,1.25);
  rx.advance(.3);rx.pause();rx.resume();
  const resumed=plays.at(-1);
  close(resumed.offset,1.25);
  resumed.onStart(8);
  rx.advance(1.5);
  rx.mute(true);
  close(rx.fallback-w.now,5.25);
  rx.advance(.75);
  const end=rx.fallback;
  rx.pause();rx.advance(25);rx.resume();
  close(rx.fallback,end);
  rx.mute(false);
  const last=plays.at(-1);
  close(last.offset,3.5);
  last.onStart(8);resumed.finish();first.finish();await Promise.resolve();
  assert.equal(air.active,q);
  assert.ok(!air.short&&!q.offset);
  close(air.remaining(q),4.5);
  rx.advance(4.5);last.finish();await Promise.resolve();
  assert.ok(!air.active&&air.short&&!air.missed);
  assert.equal(air.received.filter(e=>e.serial===q.serial).length,1);
  assert.equal(send(),"takeoff");
}

// Leaving the frequency really does clip the instruction. Pausing on
// return must not turn a partial call into authorization to abbreviate.
{
  const {rx,w,air,q,plays,receive,flight,send}=await order();
  const first=plays.at(-1);
  first.onStart(8);
  rx.advance(.8);rx.pause();rx.resume();
  plays.at(-1).onStart(8);rx.advance(.4);
  assert.ok(rx.tune("ground"));
  rx.advance(.25);
  assert.ok(rx.tune("tower"));
  const joined=receive();
  assert.equal(joined,q);
  close(joined.offset,w.now-q.time);
  close(plays.at(-1).offset,joined.offset);
  const missed=joined.offset;
  plays.at(-1).onStart(8);
  rx.advance(.7);rx.pause();rx.resume();
  const tail=plays.at(-1);
  close(tail.offset,missed+.7);
  close(q.offset,missed);
  tail.onStart(8);rx.advance(air.remaining(q));
  tail.finish();await Promise.resolve();
  assert.equal(air.missed,q);
  assert.ok(!air.short);
  assert.match(flight.help().example,/say again/i);
  assert.equal(send(),"repeat");
}

// Segmented AWOS has no full take. Its playback position still counts.
{
  const {rx,w,plays,receive}=receiver({field:"KSQT",seed:0,wind:undefined});
  assert.ok(rx.tune("awos"));
  const q=receive();
  assert.equal(q.key,"weather.awos");
  assert.ok(!plays.at(-1).frequencyTake);
  plays.at(-1).onStart(20);
  rx.advance(4.5);rx.pause();rx.resume();
  const next=plays.at(-1);
  close(next.playbackOffset,4.5);
  assert.ok(!w.observation.received);
  next.onStart(20);rx.advance(15.5);next.finish();await Promise.resolve();
  assert.ok(w.observation.received);
}

// A second airport has its own clock and the same carrier end time.
{
  const {rx,w,air,plays,receive}=receiver();
  rx.advance(.33);
  assert.ok(rx.tune("KSQA.ctaf"));
  const call=receive(),source=w.com.source.air;
  assert.ok(call.remote&&source.active);
  plays.at(-1).onStart(9);rx.advance(2.3);
  rx.pause();rx.resume();
  const next=plays.at(-1);
  close(next.offset,2.3);
  next.onStart(9);
  close(air.remaining(call),6.7);
  close(source.remaining(source.active),6.7);
  rx.advance(6.7);next.finish();await Promise.resolve();
  assert.ok(!air.active&&!source.active);
}
console.log("Live receiver preserved Help, mute, retune, weather and remote playback positions.");
