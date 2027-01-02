import rev from "../lessons/rev/gl12.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "gl12-02": ["The TAF now reads FM122000 18008KT 2SM TSRA BKN015CB. You expect to arrive on the 12th at 2010Z. How should you treat the storms?","As part of the prevailing forecast at arrival","As a temporary risk for part of the hour","FM122000 starts a new set of prevailing conditions at 2000Z on the 12th. That’s ten minutes before your ETA. Plan a delay or another route well clear of the storms.","AIM 7-1 · AWH 27"],
  "gl12-04": ["You’re still well clear of two storm cells. A radar mosaic stamped 1820Z uses a scan from 1811Z. At 1823Z, how old is that view of the gap between them?","12 minutes",null,"The mosaic is three minutes old, but the scan is twelve. A gap can close in that time. Use datalink for broad diversions and keep well clear of storms. Never thread a gap using that picture.","AIM 7-1-27 · AWH 22 · NTSB SA-017"],
  "gl12-07": ["Approach replies “Skyhawk Two Six Juliet, stand by.” You’re Two Six Juliet and your route would enter Class B. What has that reply established?","Two-way contact, with entry still pending","Two-way contact and permission to enter","You have communication. Class B also requires a clearance before entry. Make a plan to stay clear if the frequency is busy.","14 CFR 91.131 · AIM 3-2"],
  "gl12-13": ["A mechanic disconnects an optional landing light for a day flight under §91.213(d). It’s placarded and the hazard check is complete. The maintenance entry is still missing. When can you fly?","After the required entry and return-to-service approval","After the placard is checked, with the log updated later","The placard tells you the light is inoperative. Where deactivation involves maintenance, Part 43 records and approval for return to service must be in place before operating the airplane.","14 CFR 91.213(d), 91.407(a), 43.9"],
  "gl12-11": ["You’re a VFR pilot without an instrument rating, in cloud with no way to stay visual. ATC has you on radar. Which call best explains the help you need?","“Mayday, in cloud, no instrument rating. Need help reaching visual conditions.”","“Request a heading to the airport. We have the weather and can copy a frequency.”","Tell ATC it’s an emergency and state your limitations. A radar target doesn’t show what you can see or your qualifications. Keep flying on instruments and give your altitude and position as able.","AIM 6-2-1 · AIM 6-3-2 · AFH 18"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "gl12-04": [{"label":"Age (min)","value":12}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "gl12-01": ["Overnight at a damp airfield, the sky clears and winds stay light. Temperature and dew point go from 14/10 to 11/10 °C. Why recheck visibility before sunrise?","The spread has shrunk from 4 °C to 1 °C. Under clear skies the ground can cool the air through that last degree, allowing radiation fog to form.","AWH 18 · PHAK 12"],
  "gl12-02": ["A U.S. TAF includes TEMPO 2423/2502 2SM -TSRA BKN012CB. Your arrival slips to 0030Z on the 25th. How does the date change affect the storm risk?","The window runs across midnight until 0200Z on the 25th. Thunderstorms could still overlap your arrival. The minus sign describes rain intensity. Even with light rain, plan to avoid the storms.","AWH 27 · AIM 7-1-27"],
  "gl12-04": ["A Convective SIGMET expires at 1755Z. Your direct route reaches the forecast storm line at 1800Z. At 120 kt groundspeed, what does that timing mean for your plan?","Just 10 NM to the crossing at expiration. Storms can outlast the bulletin. Delay or reroute early to stay at least 20 NM from each storm, allow for movement and recheck updates.","NWS SCN 26-85 · AIM 7-1-27 · AC 91-92 §8.2"],
  "gl12-05": ["In Class E at 10,500 ft MSL, flight visibility is 6 SM. The cloud base overhead is 11,300 ft MSL. How does that compare with basic VFR minimums?","Visibility meets the 5 SM minimum. The cloud is only 800 ft above you, leaving you 200 ft short of the required 1,000 ft. Plan a route with more clearance."],
  "gl12-06": ["You’re approaching a Class C airport with 5 SM flight visibility, a 2,500 ft ceiling and 2½ SM reported ground visibility. Can you enter the pattern under basic VFR?","Stay out of the pattern. The airport reports less than the required 3 SM on the ground. Flight visibility can substitute for that test only when ground visibility is unreported."],
  "gl12-07": ["Approach uses your full call sign, then says, “Remain outside Charlie, stand by.” What radio requirement have you met, and may you enter?","Approach used your identification, so you’ve established two-way communication. Stay outside Class C as directed and keep listening. Wait for ATC to lift the restriction before crossing."],
  "gl12-08": ["A restricted area closes to unauthorized flights at 1500Z. Your route enters at 1450Z and exits at 1510Z. How does that affect the crossing?","The last ten minutes fall inside the restriction. Get permission from the using or controlling agency, or change the route or timing so you’re clear before it starts."],
  "gl12-09": ["After the engine quits in cruise, the airport is barely within still-air glide range and directly upwind. A suitable pasture is much closer. What takes priority over a restart attempt?","Establish the recommended glide and plan for the pasture. The headwind cuts your range, and lining up takes height too. Use the restart checklist only if appropriate and time permits."],
  "gl12-10": ["A 172S Nav III pilot suspects an electrical fire in flight. Why does the checklist address the standby battery separately from the master?","The standby battery can keep essential circuits powered. Maintain control and follow the electrical fire checklist immediately. In this installation, standby battery OFF comes before master OFF. Land as soon as possible.","172SPHBUS-04 §3, 7 · AFH 18"],
  "gl12-11": ["A VFR pilot without an instrument rating loses the horizon in blowing snow. The pilot feels level, but reliable instruments show a bank. What comes first?","Level the wings using the instruments. The body can miss a gradual bank. Cross-check pitch, airspeed and altitude with small corrections. Declare an emergency and tell ATC you need help reaching visual conditions."],
  "gl12-12": ["It’s November 2. A trainer on annual inspections had its last annual October 8 last year and a routine 100-hour inspection last week. Can it fly for pleasure today?","Wait for a new annual and approval for return to service. The previous annual ran through October 31. A routine 100-hour inspection doesn’t restart that 12-calendar-month clock."],
  "gl12-13": ["A failed map light qualifies for deferral under §91.213(d). After maintenance deactivates it, placards it inoperative and completes the records, what decision remains?","An appropriately certificated and rated pilot or maintenance professional must determine that the failure poses no hazard. For example, a wiring fault could also affect essential equipment."],
  "gl12-14": ["Taxiing for departure, a trainer hits a post. Its fuselage loses structural strength and needs major repair. Nobody is hurt. What does the operator owe the NTSB?","Taxi after boarding for flight counts. The structural damage makes this an accident. Notify the nearest NTSB office immediately by the fastest available means and file a written report within 10 days."],
  "gl12-15": ["A U.S. trainer’s approved flight manual lacks the required supplement for its new autopilot. Can you depart if the autopilot stays off?","Get the supplement aboard before departure. It’s part of the current approved manual for that installation. Leaving the switch off doesn’t change which equipment is installed.","14 CFR 91.9 · PHAK 9"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl7/fog","fogtypes","Fog overnight",["gl12-01"],{"initial":{"mode":"rad"}}],
  ["gl8/taf","metar","Temporary conditions at arrival",["gl12-02"],{"initial":{"group":"TEMPO"}}],
  ["gl7/moist","cloudbase","Cloud base above a 1,200 ft field",["gl12-03"],{"t":81,"d":63,"draft":{"state":{"fieldFt":1200}}}],
  ["gl8/adv","storm-time","Five minutes past expiration",["gl12-04"],{"draft":{"eta":900}}],
  ["gl10/wx","vfrmins","Class E at and above 10,000 ft",["gl12-05"],{"initial":{"space":"E","msl":"upper"}}],
  ["gl10/classes","worked","A reply at the Class C boundary",["gl12-07"],{"initial":2}],
  ["gl10/sua","sua-crossing","Check the active hours",["gl12-08"],{"draft":{"ft":5500,"time":"1330"}}],
  ["fl6/emer","gliderange","Best glide after a simulated engine failure",["gl12-09"]],
  ["gl9/fire","emergflow","Smoke behind the panel",["gl12-10"],{"initial":{"case":"Panel"}}],
  ["gl9/imc","emergflow","Inadvertent flight into IMC",["gl12-11"]],
  ["gl1/papers","airworthy","A recent 100-hour inspection",["gl12-12"],{"draft":{"index":2}}],
  ["gl2/koel","inopflow","If it fails",["gl12-13"]],
  ["gl11/ntsb","hangar-damage","Assess structural damage",["gl12-14"],{"draft":{"spar":true,"cost":24000}}],
  ["gl1/papers","certs","Flight manual and supplements",["gl12-15"],{"draft":{"paper":3,"field":0}}],
];

applyPractice({ comparisons, entries, situations }, rev);
