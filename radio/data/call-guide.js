// Captions describe the instant of transmission. Words and audio come from
// the flight, so aircraft identifiers, frequencies and runway names stay in sync.
const direct=[
  ["Before crossing","You’re approaching midfield from the opposite side at pattern altitude. The pattern and the 45° entry are clear."],
  ["On downwind","You’ve turned onto downwind and are level beside the middle of the runway. Now traffic needs to know your landing plan."]
];
const overhead=[
  ["Over midfield","You’re crossing 500 ft above this pattern. Tell traffic your altitude and how you’ll come back to join."],
  ["On the 45°","You’ve descended well outside the pattern and leveled at 1,000 ft. You’re now on the 45° entry."],
  direct[1]
];
const holdBirds=["Birds ahead","You’ve spotted birds on the runway. You’re stopped behind the hold line where other pilots may not see you."];
const straightOut=["Departing","The runway and both approaches are clear. You’ve checked the wind and will depart straight out."];
const toTower=["Switch to Tower","You’ve reached the hold line. Confirm the new frequency and stay short of the runway."];
const takeoff=["Cleared for takeoff","Tower has now cleared you for takeoff. Include the runway and the clearance in your readback."];
const land=["Cleared to land","Tower has now issued a landing clearance. Pair the runway with the words “cleared to land.”"];
const change=["Handoff","Tower has given you a new frequency. Read it back before switching to Departure."];
const guide={
  "direct-midfield":direct,
  "midfield-right":direct,
  "teardrop-45":overhead,
  "teardrop-right":overhead,
  "practice-return":[
    ["Six miles out","You’re coming back from the practice area. Distance, direction and altitude help visiting pilots find you."],
    ["On the 45°","Now you’re level at pattern altitude. You plan to land and exit the runway."],direct[1]],
  "busy-overhead":[
    ["Eight miles out","There’s already traffic on downwind. From the far side, give your position and plan to cross above midfield."],...overhead],
  "defer-entry":[
    ["Outside the pattern","The Cherokee is already on the 45°. The gap is too small, so you’ll stay outside and follow."],
    ["Joining behind","The Cherokee has turned base. You’ve checked the spacing again and have room to join."]],
  "base-extended":[
    ["Turning base","You extended downwind for a Bonanza. With enough spacing, you’re turning right base farther out than usual."],
    ["Two-mile final","You’re established on final. Distance tells pilots at the hold line how far out to look."]],
  "long-final":[
    ["Four miles","You’re on a straight-in to an empty pattern. Include your distance so other pilots can judge the spacing."],
    ["One mile","You’re much closer to the runway. Update traffic with your new distance."],
    ["Clear","The entire airplane has passed the hold line on Alfa Two. Include the exit in your call."]],
  "practice-approach":[
    ["Six miles","You’re flying a practice approach with an instructor. Traffic needs to know you’ll pass low and continue straight out."],
    ["Two miles","You’re closer now and the runway is clear. A low approach means you won’t touch down."],
    ["Climbing out","The low pass is complete. You’re climbing straight ahead and leaving the airport."]],
  "opposite-final":[
    ["Holding short","Another aircraft is landing on the same pavement from the opposite direction. You’ll wait behind the line."],straightOut],
  "birds-final":[
    ["Going around","Birds are on the runway. Once you’ve started the go-around and can transmit, tell traffic why."],
    ["Leaving","You’re climbing beyond the departure end. You’ll leave straight out while the bird hazard is addressed."]],
  "birds-hold":[
    ["FBO ramp","You’re at the FBO and about to taxi. Other pilots need your starting point and destination."],holdBirds,straightOut],
  "taxi-back-ctaf":[
    ["Final","You’ll land, exit and taxi back for another departure. The landing itself is a full stop."],
    ["Clear at Alfa Two","You’ve completely cleared the hold line. You’ll use the parallel taxiway to return to the departure end."],
    ["Taking the runway","Checks complete and final clear, you’re taking the runway for another circuit."]],
  "backtaxi-full":[
    ["Back-taxi","The end of the taxiway is closed. With the runway clear, you’ll enter at Alfa Three and taxi on the runway toward the threshold."],
    ["Turned around","You’ve reached the threshold and turned around. You’ve checked for traffic again before departure."]],
  "intersection-ctaf":[
    ["At Alfa Three","You’ve verified the remaining runway is adequate. Other pilots need to know you’re starting at an intersection."],
    ["Crosswind","You’ve made your first right turn after takeoff and will stay in the pattern."]],
  "stop-go-ctaf":[
    ["Right base","Your instructor has checked spacing, local rules and performance. You intend to stop briefly on the runway before departing."],
    ["Final","Tell following pilots to expect a brief stop on the runway."],
    ["Departing again","You’ve stopped and rechecked the remaining runway, performance and traffic. You’ll depart and stay in the pattern."]],
  "runway-alert":[["Stopped at midfield","A flat tire has left you on the runway. Other pilots need an immediate warning and your exact location."]],
  unfamiliar:[
    ["Ask for help","You’re unsure of the route. You’ve stopped at Bravo and Foxtrot and need directions one step at a time."],
    ["Stay put","Ground wants you to stay exactly where you are while arranging directions."],
    ["Bravo","The first instruction takes you along Bravo only as far as the hold before Mike."],
    ["Mike","Ground has now assigned Mike. Stop at the runway hold line for 28 Right."]],
  "taxiway-limit":[
    ["Before Charlie","You’ll depart from 22 Right, but this instruction ends before Taxiway Charlie."],
    ["Via Mike","Ground has released the hold at Charlie. Continue on Bravo to Mike, then stop at the runway hold line."],toTower],
  "yankee-tango":[
    ["Three taxiways","You’ll take Bravo, Yankee and Tango. The first runway you reach is 13 Left. Stop short there."],
    ["Cross 13L","Ground has cleared one crossing at Tango. Continue on Tango and stop short of 13 Right."],toTower],
  "parallel-taxi":[
    ["Hold at 22R","You’re departing from 22 Left. For now, Bravo and Charlie take you to the hold before 22 Right."],
    ["Cross 22R","Ground has cleared the crossing at Charlie. Alfa and Delta take you to the next hold at 22 Center."],
    ["Cross 22C","You can now cross 22 Center at Delta. Follow Sierra and Mike to the hold before 22 Left."],toTower],
  "taxi-in-crossings":[
    ["To 22C","After landing, Sierra and Delta take you to the first runway hold. You still have two runways between you and parking."],
    ["Cross 22C","Crossing at Delta is approved. You’ll follow Alfa and Foxtrot to the hold before 22 Right."],
    ["Cross 22R","Ground has cleared the last crossing at Foxtrot. Bravo leads to the FBO."]],
  "west-ramp":[
    ["Request taxi","You’re on the west ramp and need to reach the Zulu ramp. Ground needs both ends of your trip."],
    ["Hold at 22C","Ground has assigned Quebec and Uniform. This clearance ends short of 22 Center."],
    ["Cross 22C","Cross at Uniform. Romeo and Victor take you to the hold before 22 Left."],
    ["Cross 22L","Cross at Victor. Zulu takes you to the next hold before 13 Right."],
    ["Cross 13R","Ground has cleared you across 13 Right only. The next hold on Zulu is 13 Left."],
    ["Cross 13L","This clears the last crossing. Zulu leads all the way to the ramp."]],
  "base-entry":[
    ["Entry assigned","Tower assigned a right base entry. You’re still outside, so you’re promising a report once you get there."],
    ["On right base","You’re established on the assigned leg. This is the position report Tower requested."],land],
  "number-three":[
    ["Traffic in sight","You’ve identified the airplane on right base. Report visual contact with that specific aircraft."],
    ["Number three","The first airplane has cleared the runway. The second is turning final. That’s the one you’ll follow."]],
  "continue-one":[
    ["Continue","You’re two miles out. Tower wants another report at one mile and hasn’t cleared you to land yet."],
    ["One mile","You’ve reached the reporting point. You’re still waiting for landing clearance."],land],
  "unable-short":[
    ["Decline","Tower asks whether you can shorten the pattern. You need a normal approach."],
    ["Extend","Tower will tell you when to turn. You’ll keep flying downwind for now."],
    ["Turn base","Tower has called your turn and issued a landing clearance in the same transmission."]],
  "pilot-around":[
    ["Going around","The approach became unstable. Once you’ve initiated the go-around and can transmit, advise Tower."],
    ["Runway heading","You’re climbing straight ahead. Tower will tell you when to turn."],
    ["Right traffic","Tower has released the turn and assigned a right-hand circuit."]],
  "exit-unable":[
    ["Request a later exit","You’re rolling too fast to make Charlie safely. Foxtrot is the next suitable exit."],
    ["Exit at Foxtrot","Tower has approved the later exit and given you Ground’s frequency."]],
  combined:[["Clear at Foxtrot","You’ve exited on Foxtrot. Bravo is the taxiway to parking, and Tower is handling ground traffic too."]],
  "bravo-sixteen":[
    ["Ready at B16","You’re holding short of Runway 21 at Bravo 16. You’ve checked the remaining runway length. Tell Tower where you are and that you’re ready."],
    ["Takeoff","Tower cleared you for takeoff and asked where you’re going. Include your northbound plan in the same readback."],
    ["Climb-out","Tower wants you off the local transponder code. Acknowledge the call and set 1200 when able. Keep altitude reporting on and stay on Tower."]],
  "lineup-check":[
    ["Line up","Tower has authorized you to enter the runway, line up and wait. Stop in position."],
    ["Check with Tower","You’ve been waiting longer than expected. Stay in position while you check with Tower."],takeoff],
  "delayed-ready":[
    ["Ready at Mike","Your run-up is complete. You’re at the hold line on Mike, ready to depart."],
    ["Inspection","A vehicle is inspecting the runway. Your hold remains in force until Tower releases you."],takeoff],
  "wildlife-tower":[holdBirds,
    ["Hold short","Tower confirms the hold. Include the runway number and side."],
    ["Ready","Airport staff have cleared the birds. You’ve checked the runway and can accept a departure clearance."],takeoff],
  "option-delay":[
    ["The option","Tower has cleared you for the option. You haven’t yet told Tower how much time you’ll need."],
    ["Ask for time","You now want a stop-and-go with extra time on the runway. Tower needs to know before you land."],
    ["Full stop","Tower can’t accommodate the delay. You can accept the revised clearance for a full-stop landing."]],
  "tower-departure-vector":[
    ["Heading assigned","Tower has combined takeoff clearance with a right turn to heading 360 after departure."],change,
    ["Check in","You’re on Departure’s frequency. Give your full callsign, passing altitude and assigned altitude."]],
  "departure-check":[change,
    ["Check in","You’re climbing through 1,200 ft for 4,500 ft. Give Departure both numbers on first contact."],
    ["On course","Departure has identified you and released you to fly your planned route."]],
  "new-service":[
    ["Leave Tower","Tower has approved a frequency change. No radar service has been arranged."],
    ["Ask Approach","You’re six miles northeast at 2,000 ft. Approach needs your position, destination and request."],
    ["Squawk code","Approach has assigned a transponder code. Read all four digits back in order."]],
  "bravo-transition":[
    ["Ask to transit","You’re outside Class B, approaching from the northeast. You want to cross toward the southwest."],
    ["Squawk code","You have a transponder code. You still need explicit clearance before entering Class B."],
    ["Remain outside","Approach has radar contact and is keeping you outside the boundary."],
    ["Cleared through","You’ve now heard an explicit clearance through Class B with an assigned altitude."]],
  "charlie-limit":[
    ["Remain outside","Approach has responded with your callsign and instructed you to remain outside Class C."],
    ["Altitude ceiling","You can proceed westbound now. The altitude is a ceiling, so your present 2,000 ft works."]],
  "bravo-lower":[
    ["Request lower","Clouds are ahead at your assigned altitude. You have room to stay in visual conditions while requesting lower."],
    ["New altitude","Approach has assigned 3,500 ft. Confirm the descent and the new altitude."]],
  "traffic-vector":[
    ["Traffic unseen","Approach reports traffic at eleven o’clock and your altitude. You can’t see it and want a heading."],
    ["Turn right","You’ve checked that the turn is safe and can remain in visual conditions on the assigned heading."],
    ["Resume","The traffic is no longer a factor. Approach has released you to navigate to Butler County."]],
  "weather-turn":[
    ["Unable right","The assigned right turn would take you into clouds. You can safely turn left."],
    ["Turn left","Approach has revised the instruction. You can stay in visual conditions on the new heading."],
    ["Resume","The spacing vector is complete. Approach has released you to navigate to Butler County."]],
  blocked:[
    ["Missing instruction","You heard your callsign and the runway. Static covered the instruction in between. Stay stopped and ask Tower to say again."],
    ["Clear repeat","Now you can hear the complete restriction. Repeat the hold and the runway."]],
  "taxi-again":[
    ["Missing taxiway","You heard the runway and Mike. Static covered the first taxiway. Stay stopped and ask Ground for the route again."],
    ["Clear route","This time both taxiways came through. Read them back in the order you’ll use them."]],
  "say-again-code":[
    ["Missing digits","You copied the frequency and the first and last digits of the code. Ask Ground to repeat the squawk before you set it."],
    ["Both numbers","Now you have both numbers. The departure frequency is for later. You’re still on Ground."]]
};

function progressive(call){
  const {step,example}=call;
  if(step.progressiveRequest)return ["Ask Ground",step.evalSpec.progressiveInitial?
    "You’re unfamiliar with the airport. Include the destination and request step-by-step directions on the first call.":
    "That route is hard to follow. Stay stopped and ask Ground to break it into smaller instructions."];
  if(/^Tower \d/i.test(example))return toTower;
  const {holdShort,holdTaxiway,crossRunway}=step.evalSpec;
  const limit=holdShort||holdTaxiway;
  if(limit)return ["Before "+limit,"Ground has given you one leg. Stop before "+(holdShort?"Runway ":"Taxiway ")+limit+" and wait for the next instruction."];
  if(crossRunway)return ["Cross "+crossRunway,"This clearance covers one runway crossing. Clear the runway completely and listen for the next taxi instruction."];
  if(/^Runway /i.test(example))return ["To the runway","This instruction takes you to the runway hold line. Stay short until Tower authorizes entry."];
  return ["To parking","Ground has issued the last leg. Follow the assigned taxiway to parking."];
}

export function guideSteps(item,scene){
  const rows=guide[item.id];
  const request=scene.calls.findIndex(c=>c.step.progressiveRequest);
  return scene.calls.map((call,index)=>{
    if(call.step.study&&!call.step.progressiveRequest)return call.step.study;
    const [name,when]=request>=0&&index>=request?progressive(call):rows[index];
    return {name,when};
  });
}
