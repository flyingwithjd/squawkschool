export default {
  sections: [
    { id: "shear", label: "Wind shear response · AFH 9", title: "Recognizing and escaping wind shear",
      body: `<p><strong>Wind shear</strong> is a sharp change in wind speed or direction over a short distance. <a href="/lesson/gl7/llws">Low-level wind shear</a> covers its causes: fronts, thunderstorms and inversions with strong wind above a calm surface. Here the focus is what you see in the cockpit and what you do.</p>
<p>Your groundspeed can’t change instantly, so a sudden wind change shows up first as airspeed. Lose a headwind or gain a tailwind and airspeed and lift drop. Gain a headwind and they rise. Crossing a microburst, you typically meet a headwind, then a downdraft, then a tailwind. <span class="src">PHAK 12 · AIM 7-1-24</span></p>`,
      viz: { type: "worked", opts: { example: "wx3/shear" } },
      body2: `<p><strong>Before you commit.</strong> Treat virga, a ring of blowing dust or a shear report from another pilot as a reason to hold off. Some airports have detection systems, and the tower reads their alerts: “Runway 17 arrival, microburst alert, 40 knot loss, 3 mile final.” Expect to lose 40 kt of airspeed three miles out. Delay the takeoff or stay clear and tell ATC. Adding speed won’t protect you. These systems serve mainly airline airports, and the Chart Supplement lists them. <span class="src">AIM 4-3-7, 7-1-24</span></p>
<p><strong>Recognize it on approach.</strong> Watch for a sudden drop in airspeed, a rising sink rate, a need for more power than usual, or an abrupt change in the crab you need. Near a shower, a sudden airspeed gain is also a warning. Don’t answer it by cutting power and lowering the nose, which leaves you slow to recover when the loss comes. You may have only 5 to 15 seconds to react. <span class="src">AWH 22.7.3</span></p>
<p><strong>Go around early.</strong> Go around at the first sign. If you catch it early, such as a sudden airspeed gain near a shower, fly your normal <a href="/lesson/fl4/exec">go-around</a>: full power, climb attitude, and in a 172S flaps to 20° and 60 KIAS. <span class="src">AFH 9 · C172S POH 4</span></p>
<p><strong>If you’re already inside a microburst,</strong> with airspeed falling and the ground getting close:</p>
<ol><li>Apply full power immediately.</li>
<li>Hold a climb attitude and keep the wings level. Don’t lower the nose to chase 60 KIAS. Accept less airspeed than usual, but stop raising the nose at the stall warning. <span class="src">AWH 22.7.3</span></li>
<li>In a 172S, bring full flaps to 20°. Leave further flap changes until you’re climbing and clear of the ground.</li></ol>
<p>The FAA’s 1988 wind shear guide (AC 00-54), since folded into the Aviation Weather Handbook, was written for airliners and says to leave flaps where they are. The 172S handbook gives no wind shear procedure, and its normal go-around reduces full flaps to 20° at once. Full flaps cost a 172S a lot of climb performance, so this lesson keeps that one step and holds off the rest. Agree with your instructor on what you’ll do in your airplane. <span class="src">AC 00-54 · AWH 22.7.3 · C172S POH 4</span></p>
<p>An early decision matters because a strong microburst can defeat any recovery. One burst can last up to 15 minutes and often comes with others, so wait well clear or divert. <span class="src">AWH 22.7.3 · AIM 7-1-24</span></p>
<p><strong>Report it.</strong> Once in control, tell ATC you’re going around and give the airspeed change and altitude: “Wind shear, lost 15 knots at 400 feet on final.” Avoid “negative wind shear,” which listeners have taken to mean no shear. <span class="src">AIM 7-1-22</span></p>`,
      kdr: { k: "If wind shear upsets your approach, go around at the first sign with full power.", d: "At 65 kt groundspeed, compare airspeed with a 10 kt headwind and a 10 kt tailwind.", r: "Wind at the threshold can stay light during a microburst on final. If shear upsets your approach, go around early with full power.", codes: ["PA.I.C.K3b", "PA.I.C.K3h", "PA.III.B.R3"] } },
    { id: "mech", label: "Obstructions · PHAK 12 · AFH 9", title: "Mechanical turbulence from obstructions",
      body: `<p>The ride turns abruptly rough as you drop below the hangar roofs. Wind crossing buildings, trees or bluffs can break into eddies on the downwind side. This is <strong>mechanical turbulence</strong>. <span class="src">PHAK Ch 12</span></p>
<p><strong>How big is the gust?</strong> The gust factor is the peak wind minus the steady wind. In turbulent air, pilots commonly add half the gust factor to their normal approach speed. With a headwind of 12 kt gusting to 20, the gust factor is 8 kt, so add 4 kt. A normal 65 KIAS becomes 69 KIAS. That extra speed leaves a margin when a gust dies away and airspeed drops. <span class="src">AFH 9 · ACS PA.IV.B.S7</span></p>
<p>The 172S handbook gives no gust formula. It lists 60–70 KIAS for a normal approach with full flaps and 65–75 KIAS with flaps up, and names surface wind and turbulence as the main reasons for choosing a speed. Its short-field guidance calls for a slightly higher speed in turbulent air. Stay below 85 KIAS whenever the flaps are beyond 10°. <span class="src">C172S POH 2, 4</span></p>
<p>Carry power through the approach. Closing the throttle too early in turbulence can bring a sudden sink and a hard landing. In a gusty crosswind, use less flap. The 172S handbook calls for the minimum flap setting the field length requires in a strong crosswind. Extra speed and less flap both lengthen the landing, so allow more runway. Extra speed does nothing for a crosswind beyond your limit and can’t make severe wind shear safe. <span class="src">AFH 9 · C172S POH 4, 5</span></p>`,
      viz: [{ type: "worked", opts: { example: "wx3/mech" } }, { type: "lee" }],
      body2: `<p><strong>Find the lee side.</strong> Follow the wind across the obstacle and beyond it. If your path crosses that disturbed air close to the surface, there’s little height to recover from a sudden sink or roll.</p>
<p>The same happens on a larger scale behind a <a href="/lesson/gl7/local">ridge</a>, where sinking air can exceed your climb rate. Keep an escape path toward lower terrain. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Wind spilling over hangars can tumble into the touchdown zone, even under a clear sky.", d: "With a headwind of 12 kt gusting to 20, what would the half-gust technique add to your approach speed?", r: "Using half the peak wind instead of half the gust spread can add excess speed and eat up runway.", codes: ["PA.I.C.K3g", "PA.IV.B.S7"] } },
    { id: "wake", label: "Wake turbulence · AIM 7-4", title: "Avoiding wake turbulence",
      body: `<p><a href="/lesson/gl3/vortex">Wingtip vortices</a> trail from rotation to touchdown and are strongest behind a heavy, clean, slow airplane. They sink several hundred feet per minute and can roll a trainer beyond its aileron authority. Picture the larger airplane’s path and stay out from under it. <span class="src">AIM 7-4-3, 7-4-4</span></p>
<ul><li><strong>Landing behind a landing.</strong> Stay at or above its path and land beyond its touchdown point. If that leaves too little runway, go around.</li>
<li><strong>Landing behind a landing on a close parallel</strong> (under 2,500 ft). Expect drift and stay at or above its path.</li>
<li><strong>Landing after a departure.</strong> Land well before its rotation point.</li>
<li><strong>Departing behind a departure.</strong> Rotate before its rotation point and climb above its path until you turn away. If you can’t, wait.</li>
<li><strong>Crossing runway.</strong> Cross above the path of a landing aircraft. Behind one departing, land before the intersection if it rotated past it. If it rotated before the intersection, abandon the approach unless you can land well short of it.</li>
<li><strong>After a low approach, missed approach or touch-and-go.</strong> Wait at least two minutes.</li>
<li><strong>En route.</strong> Avoid flying below and behind. Move sideways, preferably upwind. <span class="src">AIM 7-4-6</span></li></ul>
<p>Near the ground each vortex moves outward at 2–3 kt. A light crosswind can pin the upwind vortex over the runway and push the other toward a parallel. A light quartering tailwind calls for maximum caution. <span class="src">AIM 7-4-4</span></p>
<p><strong>The responsibility is yours.</strong> When you accept traffic information, an instruction to follow another aircraft, or a visual approach clearance, you take on wake separation. After “caution, wake turbulence,” the tower generally says nothing more. With or without a warning, adjust your path, ask for spacing, or decline. For an intersection departure behind a large aircraft, ATC provides a three-minute interval. Behind most large aircraft you may ask to waive it. Keeping the wait is the cautious choice. <span class="src">AIM 7-4-6, 7-4-8, 7-4-9</span></p>
<p>Stay at least three rotor diameters from a hovering helicopter. If you hit wake, tell ATC what happened. <span class="src">AIM 7-4-7, 7-4-8</span></p>`,
      viz: { type: "wake", opts: { mode: "land" } },
      kdr: { k: "A larger airplane’s wake can sink behind it and drift across a runway with the wind.", d: "Sketch a landing behind a jet on the same runway. Where would you need room to touch down and stop?", r: "Accepting an instruction to follow another aircraft makes wake avoidance your responsibility.", codes: ["PA.II.F.R3", "PA.III.B.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Air you can’t see",
      body: `<p>Imagine the runway is empty but a jet just went around. Where might its wake have drifted? Use the wind, the jet’s path and any alerts to decide whether to continue.</p>`,
      viz: { type: "scenario", opts: { set: "wx3" } },
      kdr: { k: "A jet that goes around keeps producing lift, so its wake can still settle onto the runway.", d: "You’re next for takeoff but missed where the departing jet rotated. Practice a short radio call asking Tower for more spacing.", r: "A successful landing ahead of you can’t rule out another microburst. Stay clear while alerts continue.", codes: ["PA.III.B.R3", "PA.VII.A.R4"] } },
  ],
};

export const reasoning = {
  "shear": {
    question: "On final near a shower, your airspeed jumps 10 kt with no change in power. What is likely happening, and what do you do?",
    why: "You’ve likely met the headwind at the edge of a microburst. Go around now with full power. A downdraft and a tailwind usually follow, and cutting power to fix the gain would leave you worse off.",
    change: "Tower issues a microburst alert for a 40 kt loss on your final, but the windsock shows a light breeze. How do you read that?",
    answer: "Believe the alert and stay clear. A microburst is narrow, so the wind at the runway can stay light while the approach path is dangerous.",
    find: "microburst alert,wind shear go around,wind shear escape,microburst escape,wind shear report,LLWS,wind shear PIREP,negative wind shear",
    source: "AIM 7-1-22, 7-1-24 · PHAK 12 · AFH 9 · AWH 22.7.3",
  },
  "mech": {
    initial: 1,
    question: "First you hear “8 knots gusting to 18.” Now it’s “16 gusting to 26.” The steady wind doubled. Did the difference between the steady wind and the peak gust double too?",
    why: "No. Both winds have a 10 kt spread, so the half-gust addition stays at 5 kt. The stronger steady headwind lowers your groundspeed.",
    change: "With a 16 kt headwind gusting to 30 kt, how much would the half-gust technique add to approach speed?",
    answer: "Add 7 kt. The spread is 30 − 16 = 14 kt, and half of that is 7. Allow extra landing distance for the added speed.",
    find: "gust factor,half gust,wind additive,approach speed gusts",
    source: "AFH 9 · C172S POH 4",
  },
  "mech/2": {
    question: "The wind blows over a hangar toward the runway. Would landing in the opposite direction move the rough air off the runway?",
    why: "No. The air still crosses the hangar and reaches the same pavement. Reversing direction changes only when along your flight you meet the rough air.",
    change: "A west wind creates eddies east of a hangar. What wind change would move the rough air west of the hangar?",
    answer: "Reverse the wind across the obstacle. The air now leaves the opposite face, so look there for disturbed flow.",
    find: "mechanical turbulence,leeward side,obstruction turbulence,lee downdraft,ridge wind",
    source: "PHAK 12",
  },
  "wake": {
    question: "A jet has just landed ahead of you on the same runway. Where should you fly your approach and touch down?",
    why: "At or above the jet’s approach path, touching down beyond where it landed. Its wake sinks below that path and ends at touchdown. If you can’t do both with room to stop, go around.",
    change: "Tower says “follow the Boeing, caution wake turbulence.” Who is responsible for keeping you out of its wake?",
    answer: "You are. Accepting an instruction to follow another aircraft makes wake separation your job. Ask for more spacing or decline if you’re unsure.",
    find: "wake turbulence,touch and go wake,quartering tailwind,wake after missed approach,larger aircraft spacing,avoid wake turbulence,wake avoidance,wake separation,caution wake turbulence,pilot responsibility wake,follow traffic wake",
    source: "AIM 7-4-6, 7-4-8",
  },
};
