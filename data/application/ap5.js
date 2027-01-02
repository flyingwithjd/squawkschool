import rev from "../lessons/rev/ap5.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap5-01": ["A four-light PAPI showed two white and two red. Now you see one white and three red. Where are you relative to the visual glidepath?","Slightly below","Slightly above","Each lamp sends red below its transition. A third red means slightly below path. You still need the runway or its lights for lateral alignment.","AIM 2-1-2 · PHAK 14"],
  "ap5-11": ["At night, the beacon ahead alternates one white and one yellow flash. Which chart symbol would you look for to verify the airport?","A water airport","A land airport","White and yellow identify a water airport. A lighted civil land airport uses white and green. Check the airport location and chart before lining up with any lights.","AIM 2-1-9"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap5-01": ["A four-light PAPI shows three whites and one red. What change would tell you that you’ve reached the indicated glidepath?","One more white turns red. Three whites put you slightly high. With two white and two red, your eyes are on the indicated path."],
  "ap5-02": ["The last white lamp on a four-light PAPI turns red while the runway stays perfectly centered. How can both be true?","You can be lined up and still be well below the glidepath. All four lights look red when your eyes are below every lamp’s transition. Go around if the approach is unstable."],
  "ap5-03": ["The near bar of a two-bar VASI stays white while the far bar changes from white to red. How has your position changed?","You’ve gone from high to on path. Your eyes are now below the far bar’s color transition and still above the near bar’s transition."],
  "ap5-04": ["A NOTAM limits PAPI use to 2 NM from the threshold. At 3 NM on the extended centerline, what obstacle protection can you assume from an on-path indication?","You can’t count on PAPI obstacle clearance there. The local 2 NM limit shortens the usual 3.4 NM range from the threshold. Seeing the colors doesn’t extend that range."],
  "ap5-05": ["You see two red and two white PAPI lights between parallel runways. What must you confirm before descending on those lights?","Identify which runway the PAPI serves and confirm visual alignment with that runway. The colors tell you about your vertical angle and can look right from the wrong approach."],
  "ap5-07": ["Runway 9 ends at the Runway 27 threshold. Why does that row of lights look red during rollout on 9?","You’re looking at the runway end from the pavement side. The red faces mark the limit ahead. Someone approaching to land on 27 sees the green threshold faces."],
  "ap5-08": ["On final at dusk, you notice blue lights along both sides of the pavement under your nose. What alignment error should you suspect?","You may be lined up with a taxiway. Blue lights outline taxiway edges. Runway edges are normally white, with a yellow caution zone on instrument runways. Go around if unsure of the runway.","AIM 2-1-4, 2-1-10 · AFH 9"],
  "ap5-09": ["After the airplane ahead crosses, the red stop bar comes back on. What does that mean for your own runway crossing clearance?","Stop short and report the lit bar to ATC. A stop bar can reset after traffic passes. Wait for the lights to go out and confirm your clearance before crossing."],
  "ap5-10": ["In haze, two white lights flash together on opposite sides of a runway. What point do they help you locate?","They bracket the landing threshold. Runway end identifier lights flash as a pair, making the approach end easier to pick out when the pavement blends into its surroundings."],
  "ap5-11": ["A civil airport and a nearby military field both have green and white beacons. How can you tell them apart?","Watch the white flashes between greens. One white suggests the lighted civil land airport. Two quick whites identify the military field. Verify the location against your chart."],
  "ap5-12": ["At midday a Class C airport reports 6 miles of visibility and a ceiling of 900 ft. Why might the beacon be running?","The ceiling alone is below 1,000 ft. Ground visibility below 3 miles can also explain daytime operation. Check the weather report because a timer or light sensor can switch the beacon on too."],
  "ap5-13": ["An airport lists separate traffic and lighting frequencies. How would a pilot request full brightness if the standard pilot-controlled lights are already dim?","Use the published lighting frequency and key the mic seven times within five seconds. That requests the highest available intensity even when another pilot has the lights on."],
  "ap5-14": ["Standard pilot-controlled runway lights come on at 2110 and a second pilot reactivates them at 2118. How much time normally remains at 2125?","About eight minutes. The latest activation starts a fresh 15 minutes, so the edge lights should stay on until 2133 unless someone restarts the timer again."],
  "ap5-15": ["You count 15 beacon flashes in 30 seconds near a harbor. How could you distinguish a heliport from a water airport?","That’s 30 flashes per minute, a rate either can use. Look for green mixed with yellow and white at a heliport. A water airport uses white and yellow."],
  "ap5m-01": ["A jet starts its takeoff roll as red lights appear along your taxi route beyond the hold line. How does that affect your clearance to enter?","Stay behind the line and alert ATC immediately. Red runway entrance lights warn of conflicting traffic. Wait for the lights to go out, resolve the clearance with ATC and check for traffic."],
  "ap5-16": ["In a two-bar VASI, the far bar looks white. What color would you expect from the near bar, and where are you relative to the path?","Expect white on the near bar too. If you’re high enough to see white from the farther bar, your eyes are above both beam transitions. You’re high."],
  "ap5-17": ["The VASI has changed from two red bars to red over white, but you’re still fast and sinking rapidly on short final. What’s the safe decision?","Go around. The VASI shows where your eyes are relative to the path. It can look right for an instant while your airspeed and descent rate are still unstable."],
  "ap5-18": ["At the same distance from a VASI bar, one pilot sees white and another sees red. How can the same lamp do that?","The higher pilot sees white above the bar’s transition angle. The lower pilot sees red below it. Each lamp projects both colors at the same time."],
  "ap5-19": ["A pilot expects two white lights on the glidepath. How does that expectation change at a field with a two-unit PAPI?","Look for one white and one red. With just two units, two whites would mean high. On path, half the installed lights show white and half show red."],
  "ap5-20": ["Taxiing toward a runway, you see alternating green and yellow lights beyond the hold line. Which lights trace the ordinary taxiway centerline leading up to it?","Steady green lights trace the taxiway centerline. The alternating colors warn of the runway environment or an ILS critical area. Check the holding position and your clearance."],
  "ap5t-01": ["A two-bar VASI stays red over white while a crosswind carries you right. Where would you look to catch that drift?","Use the runway centerline and edges or their lights to check lateral alignment. You can drift sideways while your eyes stay on the vertical path the VASI shows."],
  "ap5t-02": ["On rollout the white centerline lights start alternating with red. How much farther until solid red, and how much runway remains then?","Expect 2,000 ft of alternating lights. They start with 3,000 ft remaining, so the change to solid red marks the final 1,000 ft."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap5/papi","lights","Three white lights",["ap5-01"],{"initial":{"papi":3.3}}],
  ["ap5/papi","lights","Four red lights",["ap5-02"],{"initial":{"papi":2.3}}],
  ["ap5/vasi","lights","Watch the far bar",["ap5-03"],{"draft":{"state":{"mode":"vasi","values":{"vasi":"above"}}}}],
  ["ap5/rwy","lights","Lights on a 3,000 ft runway",["ap5-06"],{"draft":{"state":{"values":{"runway":"short"}}}}],
  ["ap5/rwy","lights","Threshold and runway end",["ap5-07"],{"draft":{"state":{"mode":"runway","values":{"runway":"0"}}}}],
  ["ap5/rwy","lights","Taxiway edges",["ap5-08"],{"draft":{"state":{"mode":"taxi","values":{"taxi":"stop"}}}}],
  ["ap5/rwy","lights","A lit stop bar",["ap5-09"],{"draft":{"state":{"mode":"taxi","values":{"taxi":"stop"}}}}],
  ["ap5/rwy","lights","Find the threshold flashers",["ap5-10"],{"draft":{"state":{"mode":"runway","values":{"runway":"0"}}}}],
  ["ap5/bcn","lights","Compare the white flashes",["ap5-11"],{"draft":{"state":{"mode":"beacon","values":{"beacon":"mil"}}}}],
  ["ap5/bcn","lights","Change the runway lighting",["ap5-13"],{"initial":{"inUse":true}}],
  ["ap5/bcn","lights","Restart the lighting timer",["ap5-14"],{"initial":{"inUse":false}}],
  ["ap5/bcn","lights","Compare beacon colors",["ap5-15"],{"draft":{"state":{"mode":"beacon","values":{"beacon":"heli"}}}}],
  ["ap5/rwy","worked","Runway entrance lights",["ap5m-01"],{"initial":0}],
  ["ap5/vasi","lights","Two white bars",["ap5-16"],{"draft":{"state":{"mode":"vasi","values":{"vasi":"above"}}}}],
  ["ap5/vasi","lights","Eye height and beam color",["ap5-18"],{"draft":{"state":{"mode":"vasi","values":{"vasi":"below"}}}}],
  ["ap5/papi","lights","Two-light PAPI",["ap5-19"],{"draft":{"state":{"mode":"papi","values":{"units":"2","papi":3.3}}}}],
  ["ap5/rwy","lights","Follow the centerline colors",["ap5-20"],{"draft":{"state":{"mode":"taxi","values":{"taxi":"lead"}}}}],
  ["ap5/rwy","lights","Runway remaining",["ap5t-02"],{"draft":{"state":{"mode":"runway","values":{"runway":"1"}}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
