// A transmission and the call answering it are one stop. Taxi and flight
// legs run between stops. Weather and standalone listening are stops too.
export function leadsToReply(steps,index) {
  const step=steps[index],next=steps[index+1];
  return step?.kind==="listen" && step.broadcast && next?.freqKey===step.freqKey &&
    (next?.kind==="readback" || next?.kind==="transmit" ||
      (step.trafficSequence && next?.kind==="listen" && leadsToReply(steps,index+1)));
}

// Several pilots can use the frequency before there is a gap for our
// report. Seeking back must replay the whole exchange in its original order.
export function exchangeStart(steps,index){
  while(index>0 && leadsToReply(steps,index-1))index--;
  return index;
}

export function callNavigation(steps,index){
  const stops=[];
  for(const [i,step] of steps.entries()){
    if(step.kind!=="taxi" && !leadsToReply(steps,i))stops.push(i);
  }
  let target=index;
  while(leadsToReply(steps,target))target++;
  const position=stops.filter(i=>i<=target).length;
  return {
    target,
    previous:stops.findLast(i=>i<target),
    next:stops.find(i=>i>target),
    position:Math.max(1,position),total:stops.length
  };
}

// Reconstruct from the current branch, including after a reload or a change
// of plan. Only an instruction on this station can shorten our callsign.
export function beforeCall(run,index){
  let nodeId=run.startNode,station,lastAtc=null,abbrevAllowed=false,tngCount=0;
  for(let i=0;i<=index;i++){
    const step=run.steps[i];
    if(step.freqKey && step.freqKey!==station){
      station=step.freqKey;
      abbrevAllowed=false;
      lastAtc=null;
    }
    if(i===index)break;
    const choice=step.choices?.find(c=>c.correct);
    nodeId=step.replyPath?.at(-1) || choice?.path?.at(-1) || nodeId;
    if(step.tng)tngCount++;
    const msg=step.atcReply || step.atcConfirm || step.arrivalAtc || step.broadcast;
    if(msg){
      lastAtc=msg;
      if(msg.setsAbbrev)abbrevAllowed=true;
    }
  }
  return {nodeId,lastAtc,abbrevAllowed,tngCount};
}
