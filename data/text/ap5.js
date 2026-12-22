export default {
  sections: [
    { id: "papi", label: "PAPI · PHAK Fig 14-30", title: "PAPI glidepath lights",
      body: `<p>Find the <strong>single row</strong> beside the runway, usually on the left. A four-light [[PAPI]] shows two white and two red on path. A two-light PAPI shows one of each. More white means high. More red means low.</p>
<p><strong>Move the slider</strong> down. Each lamp sends white light above a particular angle and red below it. The lamps are aimed at slightly different angles, so they turn red one by one as your eye drops. This example uses a 3° path. Check the published angle at your airport.</p>
<p>First identify the runway and line up visually. The PAPI only measures your angle in the vertical plane. Its path typically protects you from obstacles within 10° either side of the extended centerline out to 3.4 NM from the threshold. Check the Chart Supplement and NOTAMs for local limits. <span class="src">AIM 2-1-2 · PHAK Fig 14-30</span></p>`,
      viz: { type: "lights", opts: { mode: "papi" } },
      kdr: { k: "Visual glideslope indicators.", d: "Stabilized approach on a visual glidepath.", r: "Descending below the glidepath at night.", codes: ["PA.XI.A.K2", "PA.IV.B.S6", "PA.IV.B.R1"] } },
    { id: "vasi", label: "VASI · AIM 2-1-2", title: "VASI glidepath lights",
      body: `<p>Two bars, one near and one far. <strong>Far red over near white</strong> puts you on the indicated path. White over white is high. Red over red is low. Each unit sends white light above its transition and red below it.</p>
<p>You may see the lights well before reaching the protected area. A VASI normally provides obstacle clearance within 10° either side of the extended centerline out to 4 NM from the threshold. Verify local restrictions in the Chart Supplement and NOTAMs. Establish visual alignment with the runway before descending on the lights. If the approach becomes unstable, go around. <span class="src">AIM 2-1-2 · AFH 9</span></p>
<p><strong>Seeing just one light?</strong> Check which system is installed. A tri-color VASI shows amber high, green on path and red low. Brief dark amber between green and red can fool you as you descend. A pulsating system flashes white when high, shows steady white or alternating red and white on path, steady red slightly low and pulsing red farther below. <span class="src">AIM 2-1-2</span></p>
<p><strong>Three bars?</strong> The near and middle bars give the usual lower path. The middle and far bars define a higher path for high-cockpit aircraft, whose wheels hang farther below the pilot’s eyes. <span class="src">AIM 2-1-2</span></p>`,
      viz: { type: "lights", opts: { mode: "vasi" } },
      kdr: { k: "VASI indications.", d: "Fly the VASI glidepath.", r: "Low approaches over obstacles.", codes: ["PA.XI.A.K2", "PA.IV.B.R1"] } },
    { id: "rwy", label: "Runway and taxi lights · AIM 2-1", title: "Runway and taxiway light colors",
      body: `<p><strong>Red lights ahead.</strong> You hear “cross” but see a row of red lights running from the hold line toward the runway. Stay stopped and tell ATC. These runway entrance lights are part of the runway status lights (RWSL) system. They warn of a conflict. When they go dark, resolve the conflict with ATC and check for traffic before moving. Lights alone can never grant a clearance.</p>
<p>Two rows of red <strong>takeoff hold lights</strong> ahead of an airplane lined up on the runway signal a hazard. Stay stopped and call tower. If you’re already rolling, stop if safe and feasible. If stopping is unsafe, use your best judgment and tell ATC as soon as possible. <span class="src">AIM 2-1-6</span></p>
<p>A red <strong>stop bar</strong> runs across a taxiway at a holding position. Never cross a lit stop bar, even with a clearance. Tell ATC about the conflicting signals. <span class="src">AIM 2-1-10</span></p>`,
      viz: [{ type: "worked", opts: { example: "ap5/rwy" } }, { type: "lights", opts: { mode: "runway" } }],
      body2: `<p><strong>Find the threshold.</strong> An approach light system ([[ALS]]) extends out in front of the runway. Some have flashers running toward the threshold. A pair of [[REIL]] flashes together, one on each side. The threshold lights face arrivals in green. At the far end you see red. <span class="src">AIM 2-1-1, 2-1-3, 2-1-4</span></p>
<p><strong>Runway edge lights</strong> are white. On instrument runways the last 2,000 ft or half the length, whichever is less, turns yellow. Compare the two runway lengths here. On the 3,000 ft strip the caution zone starts with just 1,500 ft left.</p>
<p>On runways equipped with <strong>centerline lights</strong>, watch the white change to alternating red and white at 3,000 ft remaining. The last 1,000 ft are all red. Notice that the centerline changes color before the edges. <span class="src">AIM 2-1-4, 2-1-5</span></p>
<p><strong>Taxiways</strong> have blue edge lights and green centerline lights where installed. Lead-on and lead-off centerline lights can alternate green and yellow near a runway. Flashing yellow guard lights warn of the runway ahead. Check your clearance and the holding position. <span class="src">AIM 2-1-5, 2-1-10</span></p>`,
      kdr: { k: "Airport lighting.", d: "Identify the runway and taxiways at night.", r: "Incursions at night.", codes: ["PA.XI.A.K2", "PA.II.D.K3", "PA.III.A.K9"] } },
    { id: "bcn", label: "Beacons and PCL · AIM 2-1-8, 2-1-9", title: "Airport beacons and pilot-controlled lighting",
      body: `<p><strong>Find the field.</strong> A lighted land airport has a white and green beacon. Two quick white flashes between greens identify a military field. White and yellow marks a water airport. Airport beacons flash 24 to 30 times a minute. A heliport uses green, yellow and white at 30 to 45 flashes a minute.</p>
<p>In a Class B, C, D or E surface area, a daytime beacon often suggests ground visibility below 3 miles or a ceiling below 1,000 ft. A timer or light sensor can also turn it on. Verify the actual weather before deciding what you can do. <span class="src">AIM 2-1-9</span></p>
<p>For [[pilot-controlled lighting]], check the published frequency and settings in the Chart Supplement. On a standard installation start with <strong>7 clicks in 5 seconds</strong> for maximum intensity. Where supported, 5 or 3 clicks in 5 seconds can dim the lights. These commands can also switch off some REILs.</p>
<p>Even if the lights are on, key as published over the airport or just before the final approach segment to start a fresh <strong>15 minutes</strong>. The last pilot may have switched them on 14 minutes ago. <span class="src">AIM 2-1-8</span></p>`,
      viz: { type: "lights", opts: { mode: "pcl" } },
      kdr: { k: "Beacons and pilot-controlled lighting.", d: "Activate and adjust airport lighting.", r: "Lights timing out on final.", codes: ["PA.XI.A.K2"] } },
  ],
};

export const reasoning = {
  "papi": {
    question: "Why can you lose a white light without moving left or right?",
    why: "Each PAPI lamp changes color at a different vertical angle. Drop your eye below one transition and that lamp looks red. The runway edges still give you your line left and right.",
    change: "Why does 2.80° look slightly low with four lights but still show one of each with two in this example?",
    answer: "The two-light example brackets 3° more widely. You have crossed one of the inner transitions in the four-light example. You are still between the two transitions in the other installation.",
    find: "two light PAPI,four box,three red one white,angle of sight",
    source: "AIM 2-1-2 · PHAK 14 · AC 150/5340-30J Tables 7-2 and 7-3",
  },
  "vasi": {
    question: "How can two identical red-and-white lamps show different colors to one pilot?",
    why: "The near and far bars sit at different distances. On path, your eye is above the near bar’s transition and below the far bar’s. That is why the far bar looks red above a white near bar.",
    change: "If you sink below both transitions, which bar changes color?",
    answer: "The near bar turns red. The far bar was already red. Check stability right away and go around if the approach is unstable.",
    find: "red over white,visual approach slope indicator,near and far bars",
    source: "AIM 2-1-2 · AFH 9",
  },
  "rwy": {
    initial: 1,
    question: "Why stay stopped when the red entrance lights go out?",
    why: "The lights warn of a conflict. When they extinguish they tell you only that the warning has ended. ATC still controls entry here. Resolve the conflict with ATC and check for traffic before moving.",
    change: "You resolve the warning with tower, but a red stop bar remains lit across your taxiway. Now what?",
    answer: "Remain behind the line and report the lit stop bar. A clearance cannot make it safe to cross an illuminated red stop bar.",
    find: "RWSL,red stop bar,REL,runway entrance lights,THL,takeoff hold lights",
    source: "AIM 2-1-6, 2-1-10",
  },
  "rwy/2": {
    question: "Why do the first red runway centerline lights appear before the edges turn yellow on a 6,000 ft strip?",
    why: "They mark different distances. Alternating red and white starts with 3,000 ft left. The yellow edge caution zone on this instrument runway starts with 2,000 ft left. Solid red centerline lights mark the last 1,000 ft.",
    change: "The instrument runway is only 3,000 ft long. Where does the yellow edge begin?",
    answer: "At halfway, with 1,500 ft remaining. Half this runway is shorter than 2,000 ft, so the half-length rule sets the caution zone.",
    find: "runway centerline lights,caution zone,yellow lights,remaining runway",
    source: "AIM 2-1-4, 2-1-5",
  },
  "bcn": {
    initial: {inUse:true},
    question: "You see the runway lights on. Why still key the mic before final?",
    why: "The first pilot may have activated the lights almost 15 minutes ago. Keying as published near the airport starts a fresh period when you need it most. Use the frequency listed for the installation.",
    change: "You see a bright white and green beacon but no runway lights. Does the beacon mean you keyed the right frequency?",
    answer: "No. The beacon helps identify the airport. Verify the lighting frequency, system and operating notes separately. A receiver may also require you to be close to the airport.",
    find: "pilot controlled lighting,seven clicks,PCL timer,airport beacon,runway light clicks,mic clicks,activate runway lights,turn on runway lights",
    source: "AIM 2-1-8, 2-1-9",
  },
};
