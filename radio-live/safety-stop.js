// Keep the pilot on the controlling frequency. Both stations have a
// short, recorded stop command in each controller's own voice.
export function stopForViolation(w,delay=.25){
  const event=w.incursion;
  w.order(event.station==="ground"?"stop":"holdOnRunway","listen",{
    priority:10,delay,end:()=>{event.warning=w.now;}
  });
}
