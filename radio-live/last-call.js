// The simulator is already stopped. A final carrier must neither run another
// traffic timer nor change a clearance, a controller, or the accepted callsign.
export function closingCall(w){
  const {done,air}=w;
  const station=done?.deviation?.station;
  if(!done?.incomplete||done.manual||!["ground","tower","departure"].includes(station)||
     !w.field.tower||w.tuned!==station||!w.com.onChannel||air.busy)return;
  if(done.call)return done.call;
  const controller=air.book.get(station+".again");
  if(!controller)return;
  const key=station+".deviation";
  const line={...controller,key,take:undefined,text:"possible pilot deviation. I have a number for you to copy."};
  // Flight books are per session. The existing log replay resolves the
  // matching voice here even if the next flight uses a different crew.
  air.book.set(key,line);
  const address=air.canShort&&air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const call={...line,address,serial:++air.serial,text:address+", "+line.text};
  done.call=air.log(call);
  done.call.role=line.role;
  return done.call;
}

// Use playback completion rather than estimating a duration from the script.
// With audio muted/unavailable, show the entire call for a reading interval.
export function announce(rx,q,dialog,captions,onFinish){
  const message=dialog.querySelector("p");
  dialog.querySelector("b").textContent=q.speaker;
  message.textContent=q.text;
  message.hidden=!captions&&!rx.muted;
  let timer,closed=false;
  function stop(){
    if(closed)return;
    closed=true;
    clearTimeout(timer);
    dialog.oncancel=null;
    dialog.close();
  }
  function finish(){
    if(closed)return;
    stop();
    onFinish();
  }
  function fallback(){
    if(closed)return;
    clearTimeout(timer);
    message.hidden=false;
    timer=setTimeout(finish,4800);
  }
  dialog.oncancel=e=>{e.preventDefault();finish();};
  dialog.showModal();
  if(rx.muted)fallback();
  else{
    timer=setTimeout(fallback,14000);
    rx.play(q).then(result=>{
      if(closed)return;
      if(!result?.spoken){fallback();return;}
      clearTimeout(timer);
      timer=setTimeout(finish,350);
    },fallback);
  }
  return stop;
}
