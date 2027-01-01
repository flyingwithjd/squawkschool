// Advance the complete shared simulation clock. Never seek the aircraft,
// skip a runway crossing, shorten an active call or scale microphone time.
export function advanceTravel(flight,delta,busy,shorten){
  const w=flight.world,air=w.air,g=w.pilot?.ground;
  function quiet(){
    return !busy&&!w.incursion&&!w.runwayConflict&&w.com.onChannel&&!air.busy&&!w.pending&&
      !w.question&&!w.canChoose&&w.need==="listen"&&!w.repair&&!w.receivingWeather&&!flight.monitoring;
  }
  if(g?.motion){
    // Manual taxi speed is deliberately local to this one leg. Recheck
    // for new traffic, alerts and hold lines even on a slow phone frame.
    const run=g.motion;
    let left=delta;
    while(left>1e-6&&!w.done){
      const speed=run===g.motion&&run.fast&&g.canFastTaxi&&!g.nearRunway&&quiet()&&!air.due?4:1;
      // The toggle can stay selected while a call or a hold point
      // temporarily restores normal time. Show the actual pace.
      run.rate=speed;
      if(speed===1){flight.tick(left);return;}
      const slice=Math.min(.15,left*speed);
      flight.tick(slice);
      left-=slice/speed;
    }
    return;
  }
  const idle=!!(g?.permission||g?.alert||g?.trafficHold||g?.paused);
  flight.tick(delta*(shorten&&!idle&&!w.pilot?.sky.canCross&&quiet()?3:1));
}
