// In a towered exchange the pilot just addressed gets the next
// transmission. Start at actual audio completion, not when the
// instruction enters the queue or decoding starts. These pauses model
// human response time in the trainer, not an ATC timing requirement.
const party=q=>q.who?.id||q.target;
const urgent=q=>q.priority>=9||q.key.endsWith(".toTower.around");

export function endTurn(air,q,serial,draw){
  const w=air.w;
  if(q.remote||q.station==="ctaf"||q.tag==="weather"||q.tag==="courtesy")return;
  if(q.own){
    if(q.station!==w.station||w.need==="listen"||w.need==="tune"||w.done)return;
    const item=w.need==="taxiRead"?w.surfaceRoute?.issued:null;
    const words=q.text.split(/\s+/).length;
    const extra=draw(w,"response-"+q.key,w.calls);
    const seconds=item?10:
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
    party(t)===id&&t.priority>=7&&t.at<=w.now+.5);
  const turn=air.reply;
  if(turn?.item&&turn.station===q.station&&turn.item===w.surfaceRoute?.issued&&w.need==="taxiRead"){
    turn.lastOther=w.now;
    turn.next=next;
  }
  if(!next){
    // Keep a conversational pace within an exchange, then leave a
    // natural break before another aircraft starts a fresh request.
    air.breathe={station:q.station,until:w.now+1.1+draw(w,"next-"+q.station,q.serial)*1.35};
  }
}

export function mayStart(air,q){
  if(q.own||urgent(q)||q.station==="ctaf")return true;
  const {reply,breathe,w}=air;
  if(reply?.station===q.station&&w.now<reply.until)return false;
  if(breathe?.station===q.station&&w.now<breathe.until)return false;
  return true;
}

export function timeForCheck(air,item,copying){
  const {reply,w}=air;
  if(copying)return w.replyTime>=32;
  if(reply?.item===item){
    if(w.now<reply.until||reply.next&&air.queue.includes(reply.next))return false;
    if(reply.lastOther)return w.now-reply.lastOther>=.66;
  }
  // An empty frequency should not leave the pilot waiting forever.
  return w.replyTime>=14;
}
