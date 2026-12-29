// Keep the trip shelf and reminders independent of the scenario documents.
// All routes, aircraft, charts, clearances and reports in this set are fictional.
const rows = [
  ["payload","dispatch","One more passenger","The last seat is free. Can you make the trip work when the wind changes?","Loading & takeoff","moment"],
  ["headwind","dispatch","The long way home","You reach the first checkpoint late. Will you still have your planned reserve when you land?","Time & fuel","fuel"],
  ["lights","ground","A red light at Bravo","The controller clears you across. A row of red lights comes on in front of you.","Taxi & readback","taxi"],
  ["bridge","navigation","Two maps, one position","The bridge should be right below. Your navigator and tablet tell a different story.","Pilotage & GPS","fix"],
  ["weather","weather","The gap in the rain","The weather display seems to show a way through. What else can you find out?","Radar & reports","beam"],
  ["records","ground","The spare airplane","The club offers a substitute. Match the records, the equipment and the trip.","Airworthiness","directive"],
  ["ridge","dispatch","Over the pass","A warm afternoon, a mountain strip and a ridge to clear. Work out what the airplane can do.","Altitude & climb","gradient"],
  ["airspace","navigation","Two boundaries ahead","A late departure changes your arrival at the edge of a temporary restriction.","Airspace & timing","avoid"],
  ["panel","navigation","Stuck at thirty-five","The airplane climbs. Two altitude displays stay put. Which indications can you trust?","Systems & control","static"],
  ["night","weather","Lights across the lake","A sloping shoreline, a dark approach and a passenger with a deadline.","Night & illusions","horizon"],
  ["forecast","weather","A thin layer of ice","Use cloud bases, pilot reports and a freezing level to decide when to stay put.","Weather & icing","freezing"],
  ["modes","ground","Where’s the turn?","You’re on a traffic vector. What will the autopilot do when you cross the magenta line?","Automation & workload","modes"],
  ["capstone","continuity","One flight, start to finish","Carry your load, departure time and fuel plan through two radio calls and a change in weather.","Course flight","fuel"]
];
export const trips=rows.map(([id,group,title,summary,topic,practice],n)=>({id,group,title,summary,topic,practice,n:n+1}));
export const tripInfo=id=>trips.find(t=>t.id===id);
export async function loadTrip(id) {
  const meta=tripInfo(id);
  if(!meta) return;
  const mod=await import(`./${meta.group}.js?v=0df2eb1fd4`);
  return mod[id];
}
