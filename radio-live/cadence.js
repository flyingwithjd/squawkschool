// In a towered exchange the pilot just addressed gets the next
// transmission. Start at actual audio completion, not when the
// instruction enters the queue or decoding starts. These pauses model
// human response time in the trainer, not an ATC timing requirement.
import {initialCall} from "./contacts.js?v=6800e5bb3c";

const party=q=>q.who?.id||q.target;
const urgent=q=>q.priority>=9||q.key.endsWith(".toTower.around");

// An inbound student or a pilot checking in on a busy frequency can
// spend the whole reporting window hearing 2–3 second gaps. Give them
// one longer break after an exchange. Reserve only routine airtime so
// runway exits, urgent calls and readbacks can still go first.
function firstOpening(air,q,draw){
  const w=air.w;
  if(w.done||q.station!==air.tuned||q.station!==w.station||w.own.phase==="observer"||
      w.pending||w.receivingWeather||w.need==="tune")return;
  if(q.station==="ctaf"){
    if(w.need==="listen"&&!w.question)return;
  }else if(!initialCall(w))return;
  if(!w.hadOpening||w.replyTime<6)air.reserve(6.3+draw(w,"opening-"+q.station,q.serial)*1.4);
}

export function endTurn(air,q,serial,draw){
  const w=air.w;
  if(q.remote||q.tag==="weather"||q.tag==="courtesy")return;
  if(q.station==="ctaf"){
    firstOpening(air,q,draw);
    return;
  }
  if(q.own){
    // Even after a correct readback, a stationary pilot may now owe
    // Ground or Tower an answer about readiness or assistance.
    // Progressive instructions arrive between manual taxi legs while
    // the flight itself is listening. Leave time for that readback too.
    const step=q.station==="ground"&&w.pilot?.ground?.instruction?.waiting;
    const check=q.tag==="departure-check"||q.tag==="taxi-check"||step;
    if(q.station!==w.station||w.need==="listen"&&!check||w.need==="tune"||w.done)return;
    const item=w.need==="taxiRead"?w.surfaceRoute?.issued:null;
    const words=q.text.split(/\s+/).length;
    const extra=draw(w,"response-"+q.key,w.calls);
    // A clearance received late on final needs an uninterrupted
    // readback before the simulated approach reaches the threshold.
    const late=w.need==="land"&&w.own.phase==="final";
    const seconds=item||q.studentPilot||late?10:
      Math.min(8,5+Math.max(0,words-10)*.17+extra);
    air.reply={station:q.station,until:w.now+seconds,item};
    return;
  }
  const id=party(q);
  if(!id)return;
  // A request, the controller's response and the pilot's readback
  // form one exchange. The completion callback just queued the reply.
  // Do not interrupt it with a reminder, even if the first pilot took
  // a long time. A cancelled reply no longer owns the frequency.
  const next=air.queue.find(t=>t.serial>serial&&t.station===q.station&&
    party(t)===id&&t.priority>=6&&t.at<=w.now+.5);
  // A controller's reply can key up a fraction later than the
  // squelch reopens. Keep that fraction free on either COM channel.
  if(next)air.breathe.set(q.station,next.at);
  const turn=air.reply;
  if(turn?.item&&turn.station===q.station&&turn.item===w.surfaceRoute?.issued&&w.need==="taxiRead"){
    turn.lastOther=w.now;
    turn.next=next;
  }
  if(!next){
    firstOpening(air,q,draw);
    // Keep a conversational pace within an exchange, then leave a
    // natural break before another aircraft starts a fresh request.
    // “Stand by” releases the channel. Leave a longer opening
    // between exchanges so the student can finish copying and key up.
    const r=w.surfaceRoute;
    const copying=q.station==="ground"&&w.need==="taxiRead"&&r?.issued&&r.copying===r.issued;
    const pause=copying?6.5:1.1+draw(w,"next-"+q.station,q.serial)*1.35;
    air.breathe.set(q.station,w.now+pause);
  }
}

export function mayStart(air,q){
  if(q.own||urgent(q)||q.station==="ctaf")return true;
  const {reply,breathe,w}=air;
  if(reply?.station===q.station&&w.now<reply.until)return false;
  if(w.now<breathe.get(q.station))return false;
  // Keep this turn open for a repeat or readback correction. A routine
  // call during the controller's key-up delay can take all of short final.
  // Preserve readbacks already in progress and critical transmissions.
  if(q.priority<7&&air.pendingCorrection(q.station))return false;
  return true;
}

export function timeForCheck(air,item,copying){
  const {reply,w}=air;
  // Writing can continue through chatter. Give at least 32 seconds
  // and a usable break before checking on the pilot. Counting only
  // silence can otherwise postpone a check for several minutes.
  if(copying)return w.now-w.surfaceRoute.copyAt>=32&&w.quiet>=4.5;
  if(reply?.item===item){
    if(w.now<reply.until||reply.next&&air.queue.includes(reply.next))return false;
    if(reply.lastOther)return w.now-reply.lastOther>=.66;
  }
  // An empty frequency should not leave the pilot waiting forever.
  return w.replyTime>=14;
}
