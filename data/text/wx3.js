export default {
  sections: [
    { id: "shear", label: "Low-level wind shear · PHAK 12", title: "Low-level wind shear",
      body: `<p>On final your airspeed climbs without a power change. Seconds later it falls. A sharp change in wind speed or direction over a short distance can do both. This is <strong>wind shear</strong>. Near the ground you have little height to recover.</p>
<p>On a clear night, cool air can settle near the ground beneath warmer air. With this temperature inversion, the windsock may hang limp while a strong wind blows just above it. Descending through that boundary can cost you a headwind in seconds. Fronts and thunderstorms can also produce shear.</p>
<p>In a <strong>microburst</strong>, air can plunge at 6,000 feet per minute. A column usually less than a mile wide aloft fans out across as much as about 2½ miles near the ground. <span class="src">PHAK Ch 12 · AIM 7-1-24</span></p>`,
      viz: { type: "worked", opts: { example: "wx3/shear" } },
      body2: `<p>Along one path through a microburst, air spreading out near the ground first rushes toward you, increasing airspeed. A downdraft and a sudden shift to tailwind can quickly follow. Your speed over the ground changes slowly, but the airflow over the wings can drop in seconds. A ring of blowing dust or rain evaporating before it reaches the ground may be your only visual clue. Stay clear. More bursts can follow the first.</p>
<p><strong>“Runway 18 arrival, microburst alert, 30 knot loss, two mile final, threshold wind 170 at 12.”</strong> The 30 kt describes potential airspeed loss on final. The threshold wind is a separate observation. If you hear this before joining final, stay clear of the affected area and tell ATC you need another plan. Adding 30 kt to your target speed won’t make this approach safe.</p>
<p><strong>Go around early.</strong> If wind shear upsets your approach, go around at the first sign. Watch for a sudden drop in airspeed, a rising sink rate or a need for more power than usual. Near a shower or storm, a sudden airspeed gain is also a reason to break off, because a loss can follow within seconds. <span class="src">AFH 9 · AWH 22.7.3</span></p>
<p>Apply full power smoothly and right away, set the climb attitude and follow your airplane’s <a href="/lesson/fl4/exec">go-around procedure</a>. In a 172S with full flaps, that procedure brings the flaps to 20° immediately after full power and climbs at 60 KIAS. Ask your instructor how to handle configuration if you are caught in strong shear close to the ground. Pulling the nose up without enough airspeed won’t make the airplane climb. An early decision matters most, because a strong microburst can overpower any recovery. <span class="src">AFH 9 · C172S POH 4 · AWH 22.7.3</span></p>
<p>Once the airplane is under control, tell ATC you’re going around. Report where you met the shear, the altitude and how much airspeed you gained or lost. “Wind shear, lost 15 knots at 400 feet on final” is clearer than “negative wind shear,” which can sound like no shear at all. <span class="src">AIM 7-1-22, 7-1-24</span></p>`,
      kdr: { k: "A sudden loss of headwind can cut airspeed and lift before groundspeed changes much.", d: "At 65 kt groundspeed, compare airspeed with a 10 kt headwind and a 10 kt tailwind.", r: "Wind at the threshold can stay light during a microburst on final. If shear upsets your approach, go around early with full power.", codes: ["PA.I.C.K3b", "PA.I.C.K3h", "PA.III.B.R3"] } },
    { id: "mech", label: "Obstructions · PHAK 12 · AFH 9", title: "Mechanical turbulence from obstructions",
      body: `<p>The ride turns abruptly rough as you drop below the hangar roofs. Wind crossing buildings, trees or bluffs can break into eddies on the downwind side. This is <strong>mechanical turbulence</strong>. <span class="src">PHAK Ch 12</span></p>
<p><strong>How big is the gust?</strong> The gust factor is the peak wind minus the steady wind. In turbulent air, pilots commonly add half the gust factor to their normal approach speed. With a headwind of 12 kt gusting to 20, the gust factor is 8 kt, so add 4 kt. A normal 65 KIAS becomes 69 KIAS. That extra speed leaves a margin when a gust dies away and airspeed drops. <span class="src">AFH 9 · ACS PA.IV.B.S7</span></p>
<p>The 172S handbook gives no gust formula. It lists 60–70 KIAS for a normal approach with full flaps and 65–75 KIAS with flaps up, and names surface wind and turbulence as the main reasons for choosing a speed. Its short-field guidance calls for a slightly higher speed in turbulent air. Stay below 85 KIAS whenever the flaps are beyond 10°. <span class="src">C172S POH 2, 4</span></p>
<p>Carry power through the approach. Closing the throttle too early in turbulence can bring a sudden sink and a hard landing. In a gusty crosswind, use less flap. The 172S handbook calls for the minimum flap setting the field length requires in a strong crosswind. Extra speed and less flap both lengthen the landing, so allow more runway. Extra speed does nothing for a crosswind beyond your limit and can’t make severe wind shear safe. <span class="src">AFH 9 · C172S POH 4, 5</span></p>`,
      viz: [{ type: "worked", opts: { example: "wx3/mech" } },{type:"lee"}],
      body2: `<p><strong>Find the lee side.</strong> Draw an arrow from the direction the wind comes from, across the obstacle and beyond it. If your path crosses that disturbed air close to the surface, there’s little height to recover from a sudden sink or roll.</p>
<p>Switch to the ridge. Wind deflected up the windward slope can sink sharply on the other side. The downdraft can exceed the airplane’s climb capability. Plan an escape path toward lower terrain before committing. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Wind spilling over hangars can tumble into the touchdown zone, even under a clear sky.", d: "With a headwind of 12 kt gusting to 20, what would the half-gust technique add to your approach speed?", r: "Using half the peak wind instead of half the gust spread can add excess speed and eat up runway.", codes: ["PA.I.C.K3g", "PA.IV.B.S7"] } },
    { id: "wake", label: "Wake turbulence · AIM 7-4", title: "Wake turbulence",
      body: `<p>As the wings produce lift, they leave two spinning trails of air called vortices. Picture them from rotation through touchdown. Wake is strongest when the airplane is <strong>heavy, clean and slow</strong>. Clean here means the flaps and landing gear are retracted. A large airplane’s vortices can sink several hundred feet per minute and roll a trainer harder than its ailerons can counter. <span class="src">AIM 7-4-2 to 7-4-4</span></p>
<p>Imagine following a large jet on the same runway. Note where its nose comes up for takeoff or its wheels touch down on landing. These points mark where its trail of wake begins or ends. Then allow for the wind to move that wake.</p>
<ul><li><strong>Both landing on the same runway.</strong> Stay at or above the jet’s approach path. Land beyond its touchdown point only if you have room to stop. Otherwise go around early, clear of the wake.</li>
<li><strong>Both taking off.</strong> Can you rotate at your normal speed before the jet’s rotation point and climb above its path until you turn clear? If either looks doubtful, wait for more spacing.</li>
<li><strong>Landing after a departure.</strong> Plan to land well before the jet’s rotation point. If you can’t keep clear of the wake, arrange more spacing.</li></ul>
<p><strong>Which vortex stays close?</strong> Near the surface each vortex can move outward at 2–3 kt. Wind from the left at 3 kt may hold the left vortex near the runway and carry the right one toward a parallel runway. A tailwind component can push wake forward into the touchdown zone.</p>
<p><strong>What if the jet goes around?</strong> After a larger aircraft’s low approach, missed approach or touch-and-go, the AIM recommends at least two minutes before your takeoff or landing. ATC separation requirements can be longer. Give the wake more time whenever you’re unsure. <span class="src">PHAK 14 · AIM 7-4</span></p>`,
      viz: { type: "wake", opts: { mode: "land" } },
      kdr: { k: "A larger airplane’s wake can sink behind it and drift across a runway with the wind.", d: "Sketch a landing behind a jet on the same runway. Where would you need room to touch down and stop?", r: "A light crosswind can hold the upwind vortex near the runway while the other drifts toward a parallel strip.", codes: ["PA.II.F.R3", "PA.III.B.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Air you can’t see",
      body: `<p>Imagine the runway is empty but a jet just went around. Where might its wake have drifted? Use the wind, the jet’s path and any alerts to decide whether to continue.</p>`,
      viz: { type: "scenario", opts: { set: "wx3" } },
      kdr: { k: "A jet that goes around keeps producing lift, so its wake can still settle onto the runway.", d: "You’re next for takeoff but missed where the departing jet rotated. Practice a short radio call asking Tower for more spacing.", r: "A successful landing ahead of you can’t rule out another microburst. Stay clear while alerts continue.", codes: ["PA.III.B.R3", "PA.VII.A.R4"] } },
  ],
};

export const reasoning = {
  "shear": {
    question: "Tower reports a light headwind at the start of the runway. Two miles out on final another pilot reports a microburst, a powerful rush of air down and out. Can both reports be right?",
    why: "Yes. A narrow column of sinking air spreads out near the ground. It can produce a sharp change along final while the wind sensor farther down the runway sees only a light breeze. Stay clear and advise ATC.",
    change: "The pilot ahead reports a sudden 15 kt gain in airspeed near a microburst. Why might the next change be a loss?",
    answer: "An airplane can first meet the near edge as a headwind. Farther across the outflow, the same spreading air moves away from it. The gain can vanish as fast as it arrived. If it happens to you on final, go around right away with full power.",
    find: "microburst alert,wind shear go around,wind shear report,LLWS,wind shear PIREP,negative wind shear",
    source: "AIM 7-1-22, 7-1-24 · PHAK 12 · AFH 9",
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
    why: "The air still crosses the hangar and reaches the same strip of pavement. Reversing your approach can change where along the flight you meet the disturbance. It cannot move the disturbance upwind.",
    change: "A west wind creates eddies east of a hangar. What wind change would move the rough air west of the hangar?",
    answer: "Reverse the wind across the obstacle. The air now leaves the opposite face, so look there for disturbed flow.",
    find: "mechanical turbulence,leeward side,obstruction turbulence,lee downdraft,ridge wind",
    source: "PHAK 12",
  },
  "wake": {
    initial: {mode:"miss"},
    question: "The jet ahead goes around without touching down. Can it still leave a wake across the runway?",
    why: "Yes. The wings still made lift as the jet flew over the runway. Its vortices can sink and drift. Allow at least two minutes after a larger aircraft’s missed approach and increase the interval whenever needed.",
    change: "A large jet lands well down your runway. Can you avoid its wake by touching down before the spot where it landed?",
    answer: "You could fly through wake below its path. Stay at or above the jet’s approach and land beyond its touchdown only with adequate spacing and stopping distance. Otherwise go around clear of the wake.",
    find: "wake turbulence,touch and go wake,quartering tailwind,wake after missed approach,larger aircraft spacing,avoid wake turbulence,wake avoidance,wake separation",
    source: "AIM 7-4-4, 7-4-6",
  },
};
