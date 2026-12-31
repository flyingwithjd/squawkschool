export default {
  sections: [
    { id: "papi", label: "PAPI · PHAK Fig 14-30", title: "PAPI glidepath lights",
      body: `<p>A precision approach path indicator sits in a <strong>single row</strong> beside the runway, usually on the left. It helps you judge whether you’re high or low on approach. A four-light [[PAPI]] shows two white and two red on path. A two-light PAPI shows one of each. More white means high. More red means low.</p>
<p><strong>Follow the gold dot.</strong> It marks your eye in the side view. Each time it drops through a beam boundary, one more lamp turns red. The striped area covers every mix of red and white. Only an equal split indicates the glidepath. Here both installations are set for 3°. As your viewing angle drops, a third lamp turns red at about 2.83° on the four-light system. On the two-light system the last white lamp stays white until about 2.75°. Check the published angle at your airport.</p>
<p>You could see two red and two white while lined up with a parallel taxiway. The PAPI shows how high your eyes are relative to the glidepath. Before descending on those lights, identify the runway and line up with it visually. The usual obstacle protection on the path extends 3.4 NM from the threshold, within 10° either side of the extended centerline. Check the Chart Supplement and NOTAMs for local limits. <span class="src">AIM 2-1-2 · PHAK Fig 14-30</span></p>`,
      viz: { type: "lights", opts: { mode: "papi" } },
      kdr: { k: "Equal numbers of red and white PAPI lights put your eyes on the indicated path. More red means low.", d: "At 3° both systems show half red. As you descend, the next lamp turns red at 2.83° on the four-light PAPI and 2.75° on the two-light PAPI. What do you see at 2.80°?", r: "You can see an on-path PAPI while lined up with a taxiway. Verify runway alignment before descending on those lights.", codes: ["PA.XI.A.K2", "PA.IV.B.S6", "PA.IV.B.R1"] } },
    { id: "vasi", label: "VASI · AIM 2-1-2", title: "VASI glidepath lights",
      body: `<p>A two-bar visual approach slope indicator (VASI) has two rows of lights beside the runway. The farther bar appears above the nearer one as you approach. <strong>Far red over near white</strong> puts you on the indicated path. White over white is high. Red over red is low. As you sink below the path, the near bar changes from white through a brief band of pink to red. The far bar stays red.</p>
<p>You may see the lights well before reaching the protected area. A VASI normally provides obstacle clearance within 10° either side of the extended centerline out to 4 NM from the threshold. Verify local restrictions in the Chart Supplement and NOTAMs. Establish visual alignment with the runway before descending on the lights. If the approach becomes unstable, go around. <span class="src">AIM 2-1-2 · AFH 9</span></p>
<p><strong>Seeing just one light?</strong> Check which system is installed. A tri-color VASI shows amber high, green on path and red low. As you descend from green toward red, you may briefly see dark amber. That flash can fool you into thinking you’re high when you’re actually going low. A pulsating system flashes white when high, shows steady white or alternating red and white on path, steady red slightly low and pulsing red farther below. <span class="src">AIM 2-1-2</span></p>
<p><strong>Three bars?</strong> The near and middle bars give the usual lower path. The middle and far bars define a higher path for high-cockpit aircraft, whose wheels hang farther below the pilot’s eyes. <span class="src">AIM 2-1-2</span></p>`,
      viz: { type: "lights", opts: { mode: "vasi" } },
      kdr: { k: "On a two-bar VASI, a red far bar above a white near bar shows the indicated path.", d: "On a two-bar VASI you see red over white. As you move above the indicated path, which bar changes color?", r: "You can see a VASI outside its protected area. Check runway alignment and local limits before relying on it.", codes: ["PA.XI.A.K2", "PA.IV.B.R1"] } },
    { id: "rwy", label: "Runway and taxi lights · AIM 2-1", title: "Runway and taxiway light colors",
      body: `<p><strong>Red lights ahead.</strong> Ground clears you to cross, but you see a row of red lights running from the hold line toward the runway. Stay behind the line and tell ATC immediately. These runway entrance lights are part of the runway status lights (RWSL) system. They can go dark while other traffic is still moving. Wait for the lights to go out, confirm your clearance with ATC and check for traffic before moving.</p>
<p>Two rows of red <strong>takeoff hold lights</strong> ahead of an airplane lined up on the runway signal a hazard. Stay stopped and call tower. If you’re already rolling, stop if safe and feasible. If stopping is unsafe, use your best judgment and tell ATC as soon as possible. <span class="src">AIM 2-1-6</span></p>
<p>A red <strong>stop bar</strong> runs across a taxiway at a holding position. Never cross a lit stop bar, even with a clearance. Tell ATC about the conflicting signals. <span class="src">AIM 2-1-10</span></p>`,
      viz: [{ type: "worked", opts: { example: "ap5/rwy" } }, { type: "lights", opts: { mode: "runway" } }],
      body2: `<p><strong>Find the threshold.</strong> An approach light system ([[ALS]]) extends out in front of the runway. Some have flashers running toward the threshold. Look for the two lights of the [[REIL]], one on each side of the threshold. They flash together. The threshold lights face arrivals in green. At the far end you see red. <span class="src">AIM 2-1-1, 2-1-3, 2-1-4</span></p>
<p><strong>Runway edge lights</strong> are white. On instrument runways they turn yellow for the last 2,000 ft or half the runway length, whichever is less. On a 6,000 ft runway, half the length is 3,000 ft, so the last 2,000 ft are yellow. On a 3,000 ft runway, the caution zone starts with just 1,500 ft left.</p>
<p>On runways equipped with <strong>centerline lights</strong>, watch the white change to alternating red and white at 3,000 ft remaining. The last 1,000 ft are all red. Notice that the centerline changes color before the edges. <span class="src">AIM 2-1-4, 2-1-5</span></p>
<p><strong>Taxiways</strong> have blue edge lights and green centerline lights where installed. Lead-on and lead-off centerline lights can alternate green and yellow near a runway. Flashing yellow guard lights warn of the runway ahead. Check your clearance and the holding position. <span class="src">AIM 2-1-5, 2-1-10</span></p>`,
      kdr: { k: "Red runway entrance lights at the hold line mean stay put and alert ATC, even with a crossing clearance.", d: "Why do yellow edge lights cover half of a 3,000 ft instrument runway but only a third of a 6,000 ft instrument runway?", r: "When the entrance lights go dark, traffic may still be moving. Reconfirm your clearance with ATC and check both ways.", codes: ["PA.XI.A.K2", "PA.II.D.K3", "PA.III.A.K9"] } },
    { id: "bcn", label: "Beacons and PCL · AIM 2-1-8, 2-1-9", title: "Airport beacons and pilot-controlled lighting",
      body: `<p><strong>Find the field.</strong> A lighted land airport has a white and green beacon. Two quick white flashes between greens identify a military field. White and yellow flashes mark a water airport. Airport beacons flash 24 to 30 times a minute. A heliport uses green, yellow and white at 30 to 45 flashes a minute.</p>
<p>In a Class B, C, D or E surface area, a daytime beacon often suggests ground visibility below 3 miles or a ceiling below 1,000 ft. A timer or light sensor can also turn it on. Verify the actual weather before deciding what you can do. <span class="src">AIM 2-1-9</span></p>
<p>For [[pilot-controlled lighting]], check the frequency and settings in the Chart Supplement or on the approach chart. Many airports use the CTAF, but verify the lighting frequency for this field. On a standard system press and release the microphone button <strong>7 times in 5 seconds</strong> for maximum available intensity. Where supported, 5 or 3 clicks in 5 seconds can dim the lights. These commands can also switch off some REILs.</p>
<p>Even if the lights are on, key as published over the airport or just before the final approach segment to start a fresh <strong>15 minutes</strong>. The last pilot may have switched them on 14 minutes ago. <span class="src">AIM 2-1-8</span></p>`,
      viz: { type: "lights", opts: { mode: "pcl", inUse:true } },
      kdr: { k: "On the published lighting frequency, seven mic clicks within five seconds request the standard system’s highest intensity.", d: "You activate a 15-minute runway lighting cycle and spend five minutes in the pattern. How much time is left if nobody keys the lights again?", r: "Lights another pilot activated may go dark on final. Key as published before the final segment to restart the timer.", codes: ["PA.XI.A.K2"] } },
  ],
};

export const reasoning = {
  "papi": {
    question: "Look at the four lights beside the runway. You stay on the centerline and one white light turns red. What changed about your view?",
    why: "Your viewing angle got lower. Each lamp sends white light above a dividing line and red below it. Because the lamps aim at different angles, you can see white from some lamps and red from others at the same time.",
    change: "Two PAPIs aim at 3°. At a viewing angle of 2.80°, why might four lamps show three red while two lamps still show one of each?",
    answer: "Try 2.80° in both views. In the four-light example, a third light has already turned red at about 2.83°. In the two-light example, the last white light stays white until about 2.75°. Both systems aim at 3°.",
    find: "two light PAPI,four box,three red one white,angle of sight",
    source: "AIM 2-1-2 · PHAK 14 · AC 150/5340-30J Tables 7-2 and 7-3",
  },
  "vasi": {
    question: "This runway has two bars of lights, one farther down the runway than the other. From the same seat, how can you see one bar red and the other white?",
    why: "Each bar shines white above its dividing line and red below it. Look at the gold dot in the striped area. Your eye is above the near bar’s line and below the far bar’s line, so you see white from the near bar and red from the far bar.",
    change: "You see red over white on a two-bar VASI, then sink below both bars’ color-change angles. Which bar changes color?",
    answer: "The near bar turns red. The far bar was already red. Check stability right away and go around if the approach is unstable.",
    find: "red over white,visual approach slope indicator,near and far bars",
    source: "AIM 2-1-2 · AFH 9",
  },
  "rwy": {
    initial: 1,
    question: "You stopped short of a runway because red entrance lights contradicted your crossing clearance. Why stay stopped when the lights go out?",
    why: "The warning can end before the other airplane has completely cleared the runway. Confirm your crossing clearance with ATC and check for traffic before moving.",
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
    question: "Another pilot used the radio to turn on the runway lights. They’re still on. Why might you key your own microphone before final?",
    why: "The first pilot may have activated the lights almost 15 minutes ago. Keying as published near the airport starts a fresh period when you need it most. Use the frequency listed for the installation.",
    change: "You see a bright white and green beacon but no runway lights. Does the beacon mean you keyed the right frequency?",
    answer: "No. The beacon helps identify the airport. Verify the lighting frequency, system and operating notes separately. A receiver may also require you to be close to the airport.",
    find: "pilot controlled lighting,seven clicks,PCL timer,airport beacon,runway light clicks,mic clicks,activate runway lights,turn on runway lights",
    source: "AIM 2-1-8, 2-1-9",
  },
};
