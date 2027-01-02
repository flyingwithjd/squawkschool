export default {
  sections: [
    { id: "papi", label: "PAPI · PHAK Fig 14-30", title: "PAPI glidepath lights",
      body: `<p>A precision approach path indicator ([[PAPI]]) is a <strong>single row</strong> of lights beside the runway, usually on the left. It tells you whether you’re high or low on approach. On the glidepath, a four-light PAPI shows two white and two red, and a two-light PAPI shows one of each. More white means high. More red means low.</p>
<p>Each lamp is aimed at a slightly different angle, sending white light above its line and red below. In the side view, the gold dot is your eye. Each time it drops through a boundary, one more lamp turns red. Three red means slightly low: add power and raise the nose. Three white means slightly high: reduce power and lower the nose. If you can’t regain a stable approach, go around. <span class="src">AIM 2-1-2 · AFH 9</span></p>
<p>The PAPI gives vertical guidance only. You could see two red and two white while lined up with a parallel taxiway, so identify the runway and line up with it before descending on the lights. Obstacle protection normally extends 3.4 nautical miles from the threshold and 10° either side of the extended centerline. The Chart Supplement and NOTAMs list local limits. <span class="src">AIM 2-1-2 · PHAK Fig 14-30</span></p>`,
      viz: { type: "lights", opts: { mode: "papi" } },
      kdr: { k: "Equal numbers of red and white PAPI lights put your eyes on the indicated path. More red means low.", d: "On a four-light PAPI, one white light turns red. What do you see now, and how do you correct?", r: "You can see an on-path PAPI while lined up with a taxiway. Verify runway alignment before descending on those lights.", codes: ["PA.XI.A.K2", "PA.IV.B.S6", "PA.IV.B.R1"] } },
    { id: "vasi", label: "VASI · AIM 2-1-2", title: "VASI glidepath lights",
      body: `<p>A two-bar visual approach slope indicator (VASI) has two rows of lights beside the runway. The farther bar appears above the nearer one. <strong>Far red over near white</strong> puts you on the glidepath. White over white is high, and red over red is low. As you sink below the path, the near bar turns from white through pink to red.</p>
<p><strong>Stay at or above the glidepath.</strong> In the controlled airspace around a towered airport (Class D, and likewise Class C and B), the rules require an airplane approaching a runway served by a VASI to remain at or above the glidepath until a lower altitude is necessary for a safe landing. Normal small corrections above and below the path are allowed. <span class="src">14 CFR 91.129(e)(3), (e)(4) · 14 CFR 91.130 · 14 CFR 91.131</span></p>
<p>A VASI normally provides obstacle clearance out to 4 nautical miles from the threshold and 10° either side of the extended centerline. You may see the lights farther out, so line up with the runway before descending on them. If the approach becomes unstable, go around. <span class="src">AIM 2-1-2 · AFH 9</span></p>
<p><strong>Single-light systems.</strong> A tri-color VASI shows amber high, green on path and red low. Between green and red you may briefly see dark amber, which can fool you into thinking you’re high. A pulsating system flashes white when high, shows steady white or alternating red and white on path, steady red slightly low and pulsing red farther below. <span class="src">AIM 2-1-2</span></p>
<p><strong>Three bars.</strong> The near and middle bars give the usual lower path. The middle and far bars give a higher path for high-cockpit aircraft, whose wheels hang farther below the pilot’s eyes. <span class="src">AIM 2-1-2</span></p>`,
      viz: { type: "lights", opts: { mode: "vasi" } },
      kdr: { k: "On a two-bar VASI, a red far bar above a white near bar shows the indicated path.", d: "On a two-bar VASI you see red over white. As you move above the indicated path, which bar changes color?", r: "In Class D airspace, stay at or above the VASI glidepath until a lower altitude is needed for a safe landing.", codes: ["PA.XI.A.K2", "PA.IV.B.R1"] } },
    { id: "rwy", label: "Runway and taxi lights · AIM 2-1", title: "Runway and taxiway light colors",
      body: `<p><strong>Red lights ahead.</strong> Ground clears you to cross, but you see a row of red lights running from the hold line toward the runway. Stay behind the line and tell ATC immediately. These runway entrance lights belong to the runway status lights (RWSL) system found at some airports. They can go dark while other traffic is still moving, so confirm your clearance with ATC and look for traffic before moving.</p>
<p>Two rows of red <strong>takeoff hold lights</strong> ahead of an airplane lined up on the runway signal a hazard. Stay stopped and call tower. If you’re already rolling, stop if safe and feasible. If stopping is unsafe, use your best judgment and tell ATC as soon as possible. <span class="src">AIM 2-1-6</span></p>
<p>The same goes for a lit red <strong>stop bar</strong> across the taxiway: never cross it, even with a clearance. <span class="src">AIM 2-1-10</span></p>`,
      viz: [{ type: "worked", opts: { example: "ap5/rwy" } }, { type: "lights", opts: { mode: "runway" } }],
      body2: `<p><strong>Find the threshold.</strong> An approach light system ([[ALS]]) extends out in front of the runway. Some have flashers running toward the threshold. Runway end identifier lights ([[REIL]]) are a pair, one on each side of the threshold, that flash together. The threshold lights face arrivals in green. At the far end you see red. <span class="src">AIM 2-1-1, 2-1-3, 2-1-4</span></p>
<p><strong>Runway edge lights</strong> are white. On instrument runways they turn yellow for the last 2,000 ft or half the runway length, whichever is less. On a 6,000 ft runway, half the length is 3,000 ft, so the last 2,000 ft are yellow. On a 3,000 ft runway, the caution zone starts with just 1,500 ft left.</p>
<p>On runways equipped with <strong>centerline lights</strong>, watch the white change to alternating red and white at 3,000 ft remaining. The last 1,000 ft are all red. <span class="src">AIM 2-1-4, 2-1-5</span></p>
<p><strong>Taxiways</strong> have blue edge lights and green centerline lights where installed. Lead-on and lead-off centerline lights can alternate green and yellow near a runway. Flashing yellow guard lights warn of the runway ahead. <span class="src">AIM 2-1-5, 2-1-10</span></p>`,
      kdr: { k: "Red runway entrance lights at the hold line mean stay put and alert ATC, even with a crossing clearance.", d: "Why do yellow edge lights cover half of a 3,000 ft instrument runway but only a third of a 6,000 ft instrument runway?", r: "When the entrance lights go dark, traffic may still be moving. Reconfirm your clearance with ATC and check both ways.", codes: ["PA.XI.A.K2", "PA.II.D.K3", "PA.III.A.K9"] } },
    { id: "bcn", label: "Beacons and PCL · AIM 2-1-8, 2-1-9", title: "Airport beacons and pilot-controlled lighting",
      body: `<p><strong>Find the field.</strong> A lighted land airport has a white and green beacon. Two quick white flashes between greens identify a military field. White and yellow flashes mark a water airport. Airport beacons flash 24 to 30 times a minute. A heliport uses green, yellow and white at 30 to 45 flashes a minute.</p>
<p>In controlled airspace that reaches the surface (Class B, C, D or E), a daytime beacon often suggests ground visibility below 3 miles or a ceiling below 1,000 ft. A timer or light sensor can also turn it on. Verify the actual weather before deciding what you can do. <span class="src">AIM 2-1-9</span></p>
<p>The frequency for [[pilot-controlled lighting]] is in the Chart Supplement and on approach charts. It’s often the common traffic advisory frequency (CTAF) that pilots use at that airport. On a standard system press and release the microphone button <strong>7 times in 5 seconds</strong> for maximum available intensity. Where supported, 5 or 3 clicks in 5 seconds can dim the lights. These commands can also switch off some REILs.</p>
<p>Even if the lights are on, key as published over the airport or just before the final approach segment to start a fresh <strong>15 minutes</strong>. The last pilot may have switched them on 14 minutes ago. <span class="src">AIM 2-1-8</span></p>`,
      viz: { type: "lights", opts: { mode: "pcl", inUse: true } },
      kdr: { k: "On the published lighting frequency, seven mic clicks within five seconds request the standard system’s highest intensity.", d: "You activate a 15-minute runway lighting cycle and spend five minutes in the pattern. How much time is left if nobody keys the lights again?", r: "Lights another pilot activated may go dark on final. Key as published before the final segment to restart the timer.", codes: ["PA.XI.A.K2"] } },
  ],
};

export const reasoning = {
  "papi": {
    question: "Look at the four lights beside the runway. You stay on the centerline and one white light turns red. What changed about your view?",
    why: "Your viewing angle got lower. Each lamp sends white light above a dividing line and red below it. Because the lamps aim at different angles, you can see white from some lamps and red from others at the same time.",
    change: "On final you see three red lights and one white. Where are you, and how do you correct?",
    answer: "Slightly low. Add power and raise the nose to return to the glidepath, then ease back to hold two white and two red.",
    find: "two light PAPI,four box,three red one white,angle of sight",
    source: "AIM 2-1-2 · PHAK 14 · AFH 9",
  },
  "vasi": {
    question: "This runway has two bars of lights, one farther down the runway than the other. From the same seat, how can you see one bar red and the other white?",
    why: "Your eye sits between the two beams. Each bar shines white above its dividing line and red below it. In the striped area you’re above the near bar’s line and below the far bar’s line, so you see red over white.",
    change: "You see red over white on a two-bar VASI, then sink below both bars’ color-change angles. Which bar changes color?",
    answer: "The near bar turns red. The far bar was already red. Check stability right away and go around if the approach is unstable.",
    find: "red over white,visual approach slope indicator,near and far bars, at or above the glide path, 91.129(e)(3)",
    source: "AIM 2-1-2 · 14 CFR 91.129(e)(3) · AFH 9",
  },
  "rwy": {
    initial: 1,
    lessonStart: true,
    question: "You stopped short of a runway because red entrance lights contradicted your crossing clearance. Why stay stopped when the lights go out?",
    why: "Because the lights never give clearance. The warning can end before the other airplane has cleared the runway. Confirm your crossing clearance with ATC and look for traffic before moving.",
    change: "You resolve the warning with tower, but a red stop bar remains lit across your taxiway. Now what?",
    answer: "Remain behind the line and report the lit stop bar. A clearance cannot make it safe to cross an illuminated red stop bar.",
    find: "RWSL,red stop bar,stop bar,REL,runway entrance lights,THL,takeoff hold lights",
    source: "AIM 2-1-6, 2-1-10",
  },
  "rwy/2": {
    question: "Why do the first red runway centerline lights appear before the edges turn yellow on a 6,000 ft strip?",
    why: "They mark different distances. Alternating red and white starts with 3,000 ft left. The yellow edge caution zone on this instrument runway starts with 2,000 ft left. Solid red centerline lights mark the last 1,000 ft.",
    change: "The instrument runway is only 3,000 ft long. Where does the yellow edge begin?",
    answer: "At halfway, with 1,500 ft remaining. Half this runway is shorter than 2,000 ft, so the half-length rule sets the caution zone.",
    find: "runway centerline lights,RCLS,runway edge lights,caution zone,yellow lights,remaining runway",
    source: "AIM 2-1-4, 2-1-5",
  },
  "bcn": {
    initial: { inUse: true },
    question: "Another pilot used the radio to turn on the runway lights. They’re still on. Why might you key your own microphone before final?",
    why: "To restart the 15-minute timer. The first pilot may have switched the lights on almost 15 minutes ago. Keying again near the airport keeps them on through your landing.",
    change: "You see a bright white and green beacon but no runway lights. Does the beacon mean you keyed the right frequency?",
    answer: "No. The beacon helps identify the airport. Verify the lighting frequency, system and operating notes separately. A receiver may also require you to be close to the airport.",
    find: "pilot controlled lighting,seven clicks,PCL timer,airport beacon,runway light clicks,mic clicks,activate runway lights,turn on runway lights,runway lights timing out,clicks on CTAF",
    source: "AIM 2-1-8, 2-1-9",
  },
};
