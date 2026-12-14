// Classroom model of the cranking limits in 172SPHBUS-04, section 4.
// The 2.5 seconds until this example engine catches is illustrative.
export function starterModel(kind="normal") {
  const state={kind, master:false, running:false, crank:0, cool:0, tries:0, key:false};
  const blocked=()=>!state.master||state.running||state.cool>0||(state.tries>=6&&!state.key);
  const engage=()=>{
    if(blocked()||state.key)return;
    state.key=true;
    state.crank=0;
    state.tries++;
  };
  function release(){
    if(!state.key)return;
    state.key=false;
    if(state.tries<6)state.cool=state.tries===3?600:20;
  }
  function master(){
    if(state.running||state.key)return;
    state.master=!state.master;
  }
  function advance(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    if(state.key){
      if(kind!=="nostart"&&state.crank+dt>=2.5){
        state.crank=2.5;
        state.running=true;
        state.key=false;
      }else{
        state.crank=Math.min(10,state.crank+dt);
        if(state.crank>=10)release();
      }
    }else state.cool=Math.max(0,state.cool-dt);
  }
  return {state,master,blocked,engage,release,advance};
}

export function starterMessage(m){
  if(m.running){
    if(m.kind==="stuck")return ["Starter still engaged","The key returned to BOTH but the starter is still drawing heavy current. Shut down immediately."];
    return ["Engine running","The key returned to BOTH. The starter contactor opened. Watch the engine turn the ring gear. The starter draws no current, even if the battery is recharging."];
  }
  if(m.key)return ["Cranking","The key closes a second contactor. The motor turns the small gear, which turns the engine. Watch the time."];
  if(m.tries===6)return ["Stop and investigate","Two series have failed. Find the cause with a qualified person before trying again."];
  if(m.cool>0)return m.tries===3
    ? ["Long cooling interval","Three attempts. This handbook calls for ten minutes of cooling before a second series."]
    : ["Let the starter cool","Allow 20 seconds between attempts. The timer protects the motor from overheating in this simulation."];
  if(!m.master)return ["Master off","Switch the master on. Follow the gold line from the battery. Where does the power stop?"];
  if(m.tries)return ["Cooled down",m.tries===3?"You can begin a second series. If that also fails, stop and investigate.":"The next attempt is available. Limit cranking to ten seconds per attempt in this example."];
  return ["Bus powered","The starter contactor is still open. With the propeller area clear in this simulation, hold START or tap once to simulate a full attempt."];
}
