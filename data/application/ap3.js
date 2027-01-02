import rev from "../lessons/rev/ap3.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap3-01": ["After landing, the nosewheel and main wheels cross the runway holding position marking on the exit taxiway. The tail is still over the dashed lines. When may you report clear?","After the tail and wingtips are clear too","After the last wheel has crossed the lines","The protected area has to be clear of the entire airplane. Continue far enough to get the tail and both wings past the marking before reporting clear.","AIM 2-3-5"],
  "ap3-07": ["A pair of yellow dashed lines runs along the edge of the taxiway beside a run-up pad. What does the dashed edge tell you about the adjoining pavement?","It’s pavement intended for aircraft use","It’s a shoulder outside usable pavement","Double dashed edge lines can border an apron or run-up area. A solid double edge marks adjoining pavement outside the intended aircraft area. Confirm your route and clearance before turning.","AIM 2-3-4"],
  "ap3r-01": ["A private pilot familiar with LAHSO has 2,800 ft from the threshold to the hold point. Touchdown would be 900 ft past the threshold. How much pavement would remain to stop?","1,900 ft",null,"The first 900 ft are already behind the wheels. That leaves 1,900 ft to the hold point. Before accepting, check the whole landing distance with a margin for today’s conditions. A student pilot should decline.","AIM 4-3-11"],
  "fg64-1": ["You’re a solo student pilot. Tower offers a clearance to land and hold short of the intersecting runway. Which response fits FAA guidance?","“Unable land and hold short. Request full length.”","“Roger, landing full length. We’ll advise when clear.”","Student pilots should decline LAHSO. Request a different clearance and wait for it. Saying you intend to use the full length doesn’t give you permission to do that.","AIM 4-3-11"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "ap3r-01": [{"label":"Remaining distance (ft)","value":1900}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap3-01": ["Two solid yellow lines followed by two dashed lines cross your taxiway. Why leave room between the nosewheel and the first stripe when holding short?","The nose or propeller can reach well ahead of the wheel. Keep every part of the airplane on your side of the first solid stripe."],
  "ap3-02": ["Ground sends you to parking via Delta, which crosses Runway 6. What if the taxi instructions never mention that runway?","Request clearance to cross Runway 6 at Delta. The parking instructions give you a route. Hold short of the runway marking until Ground specifically authorizes that crossing."],
  "ap3-03": ["Ground tells you to hold short of the ILS critical area. With your own navigation receiver off, where and why would you stop?","Keep the whole airplane short of the yellow ladder until ATC lets you proceed. The airplane itself can disturb the signal guiding someone else on final.","AIM 2-3-5 · AIM 1-1-9"],
  "ap3-04": ["An arriving pilot reports clear on CTAF as you wait to cross midfield at a nontowered airport. What do you still need to check?","That call accounts for one airplane. Scan the runway and both approaches for other aircraft, vehicles and people. Stay short until you can cross with adequate separation."],
  "ap3-05": ["Leaving the ILS critical area at an angle, you get the nose and tail past the ladder. What part could still be inside?","A wingtip could still extend over the ladder. Check whichever part crosses last. The entire airplane must be beyond the marking before you report clear."],
  "ap3-06": ["Ground says to hold short of Taxiway Echo. What marking would you expect, and how would you judge where to stop if it’s missing?","Look for one dashed yellow line across your path. Without it, stop far enough back for an airplane on Echo to pass safely. Allow room for both wingspans."],
  "ap3-07": ["After a taxiway junction, yellow dashes flank the centerline for just 60 ft before a runway hold. Why might the warning be so short?","The junction can shorten the enhanced centerline. The usual 150 ft is a maximum. Find the runway holding position promptly and be ready to stop short.","AIM 2-3-4 · AC 150/5340-1M §4.3.4.2"],
  "ap3-08": ["A truck parks just outside the taxiway edge. Even with the nosewheel centered, what decides whether you can pass safely?","Check the space your wings will pass through. A wingtip can reach beyond the pavement even while you’re centered. Stop if you’re unsure of the gap."],
  "ap3-09": ["Along the taxiway edge, two broken yellow lines become two continuous lines. What changes about the adjoining pavement at that point?","The dashed pair borders pavement intended for aircraft. Once the pair becomes solid, keep your wheels inside it. You could be alongside a shoulder."],
  "ap3-10": ["You’re cleared to land on 27L. On short final, 27R is straight ahead under the nose, with 27L to your left. What should you do even though the heading matches?","Go around and tell Tower. Lined up with 27L, you’d see 27R to your right. The heading fits both runways, so verify the position and the letter together."],
  "ap3-11": ["Your airport diagram marks a taxiway junction HS 2. Why brief it if there’s never been a collision there?","A hot spot can flag the risk of a collision or runway incursion before one happens. Read the HS 2 description in the Chart Supplement and trace the potential conflict."],
  "ap3-12": ["Ground asks if you’ve reached Foxtrot. With white 12–30 on red painted to your left and yellow F on black to your right, what can you confirm?","You’re on Foxtrot approaching the hold for Runway 12–30. The black panel names the taxiway under you. The red one identifies the runway ahead."],
  "ap3-13": ["Tower clears you to line up and wait. How can you distinguish the painted taxi guidance curving onto the runway from the runway centerline?","The taxi line is solid yellow. It can curve onto the runway to guide the turn. The line running down the runway is broken white."],
  "ap3-14": ["What could happen if one wheel slipped beyond the solid yellow pair onto a paved shoulder while making room for passing traffic?","The shoulder may be paved to prevent erosion and still collapse under a wheel. Stop if spacing is tight and arrange another way past."],
  "ap3-15": ["At a taxiway bend, two solid yellow lines curve together and a single solid yellow stripe curves farther in. Which guides the turn?","Follow the single stripe along your assigned route. The parallel pair marks the edge. Tracking that pair could put a wheel onto the shoulder."],
  "ap3-16": ["The red stop bar goes dark while you wait short of a runway without a crossing clearance. What changes for you?","Keep holding. The lights going out cannot authorize a crossing. Get explicit clearance, check for traffic and never cross an illuminated red stop bar.","AIM 2-1-10 · AIM 4-3-18"],
  "ap3-17": ["Your tablet freezes as you turn off the runway onto a clear, familiar taxiway. When would you troubleshoot it?","Finish clearing the runway first. Coordinate with ATC as needed and stop somewhere safe before working on the tablet. While looking down you could miss a turn or a hold line."],
  "ap3-18": ["Ground tells Cherokee 51K to hold short of Runway 23R. How would you fix the readback “Holding short of Two Three, Cherokee Five One Kilo”?","“Hold short of Runway Two Three Right, Cherokee Five One Kilo.” Leaving out “Right” could put you at the wrong parallel runway. Give the full limit and your call sign."],
  "ap3-19": ["Clear of runways but unsure where you are, you see your moving map jump past your assigned turn. What help can you get from Ground?","Stop and report your last known position and any signs you can see. Ask for progressive taxi instructions. Ground can guide you one turn at a time once you’ve confirmed your location.","ACS PA.II.D · AIM 4-3-18"],
  "ap3-20": ["Ground says to hold short of the Runway 8 approach. Can you reach a run-up pad just beyond the red 8-APCH sign?","Stop before the yellow ladder beside 8-APCH. That sign identifies the approach-area hold. Taxiing to the pad would take you past the limit protecting aircraft on final.","AIM 2-3-5, 2-3-8 · AC 150/5340-1M §3.5"],
  "ap3r-01": ["You earned your private certificate last week. How does that change your reply to a land-and-hold-short offer if the procedure is still unfamiliar?","“Unable land and hold short, request full length,” with your call sign. Pilots unfamiliar with these operations should decline, just as students should. Wait for a revised clearance."],
  "ap3r-02": ["Measured from the start of the pavement, the displaced landing threshold is at 500 ft and the LAHSO hold point at 3,300 ft. What’s the available landing distance?","You have 2,800 ft from the landing threshold to the hold point. Subtract the 500 ft before the threshold. The distance airborne before touchdown comes out of those 2,800 ft too.","AIM 4-3-11 · AIM 2-3-3 · P/CG"],
  "ap3r-03": ["A pilot accepts LAHSO with 300 ft of stopping margin but floats 400 ft beyond the planned touchdown point. Still airborne, what should the pilot do?","Go around, maintain separation from aircraft and vehicles, and notify Tower promptly. With the same ground roll, even touching down now would put the stop 100 ft past the limit."],
  "fg64-1": ["While taxiing along Runway 31 as instructed, you meet four yellow lines before Runway 4, solid pair first. What further permission do you need?","Hold short of the solid pair until Tower clears you across Runway 4. Permission to taxi on one runway covers only that runway."],
  "fg64-2": ["Two white zipper patterns with a dashed white stripe between them cross the apron near the terminal. Where might a baggage tug appear?","Watch both ways along the white markings. The zippers outline a vehicle road and the dashed divider separates lanes. A tug could cross your path from either side."],
  "ap3t-01": ["An airplane stopped on the exit taxiway leaves too little room to get your tail past the runway holding lines. What should Tower hear?","Tell Tower immediately that you’re unable to clear the runway and why. Keep clear of the other airplane. Report clear only once your entire airplane is past the lines.","AIM 2-3-5 · AIM 4-3-21"],
  "ap3t-02": ["A heavy airplane can’t use the apron beside a double dashed yellow edge. Why is that weight restriction consistent with the paint?","The dashes tell you the apron is intended for aircraft. They give no load rating. Check that your airplane meets the restriction and that your route allows the turn."],
  "ap3t-03": ["Today’s plan calls for 1,100 ft from threshold to touchdown and 1,900 ft of ground roll. How would you answer a LAHSO offer of 2,800 ft?","Decline and request the full length. The two distances add up to 3,000 ft, already 200 ft past the hold point. Wait for a clearance that allows a safe stop."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap3/hold","holdmarks","The solid side",["ap3-01"],{"initial":{"marking":"hold"}}],
  ["ap3/hs","hot-spots","Find the first crossing",["ap3-02"],{"initial":{"spot":"circle"}}],
  ["ap3/hold","holdmarks","The ILS hold",["ap3-03"],{"initial":{"marking":"ils"}}],
  ["ap4/learn","signs","Leaving the ILS area",["ap3-05"],{"initial":{"group":"loc","sign":"ibound"}}],
  ["ap3/hold","holdmarks","Taxiway intersection",["ap3-06"],{"initial":{"marking":"twy"}}],
  ["ap3/twy","holdmarks","Enhanced centerline",["ap3-07"],{"initial":{"marking":"enh"}}],
  ["ap3/twy","holdmarks","Wingtip clearance",["ap3-08"],{"initial":{"marking":"center"}}],
  ["ap3/twy","holdmarks","Where the edge changes",["ap3-09"],{"initial":{"marking":"edged"}}],
  ["ap3/hs","hot-spots","Arrival alert",["ap3-10"],{"initial":{"spot":"arrival","strip":"both"}}],
  ["ap3/hs","worked","Traffic at a hot spot",["ap3-11"],{"initial":1}],
  ["ap3/hold","holdmarks","Painted signs",["ap3-12"],{"initial":{"marking":"sps"}}],
  ["ap3/hold","holdmarks","Taxiway and runway centerlines",["ap3-13"]],
  ["ap3/twy","holdmarks","The paved shoulder",["ap3-14"],{"initial":{"marking":"edge"}}],
  ["ap3/twy","holdmarks","Centerline and edges",["ap3-15"],{"initial":{"marking":"edge"}}],
  ["gl4/incursion","taxi-change","Read back the hold",["ap3-18"],{"draft":{"taxi":{"call":1}}}],
  ["ap1/prep","worked","Uncertain position",["ap3-19"],{"initial":1}],
  ["ap4/learn","signs","Approach area hold",["ap3-20"],{"initial":{"group":"mand","sign":"apch"}}],
  ["ap3/lahso","lahso","Threshold to hold point",["ap3r-02"],{"draft":{"state":{"dist":1900,"who":"pvt","td":"normal"}}}],
  ["ap3/hold","holdmarks","Vehicle lanes",["fg64-2"],{"initial":{"marking":"road"}}],
  ["ap3/hold","holdmarks","Check the tail",["ap3t-01"],{"initial":{"exit":"mains"}}],
  ["ap3/twy","holdmarks","The dashed edge",["ap3t-02"],{"initial":{"marking":"edged"}}],
  ["ap3/lahso","lahso","Compare stopping distances",["ap3t-03"],{"draft":{"state":{"dist":3000,"who":"pvt","td":"normal"}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
