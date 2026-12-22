export default {
  sections: [
    { id: "shear", label: "Low-level wind shear · PHAK 12", title: "Low-level wind shear",
      body: `<p>You see airspeed climb on final without adding power. Then it falls. A sudden change in wind over a short distance can do both. This is <strong>wind shear</strong>. Low on approach or departure you have little height to recover.</p>
<p>On a clear night an inversion can trap calm air at the airport while the air just above it races past. Descent through that boundary can mean losing a headwind in seconds. Fronts and thunderstorms can also produce shear.</p>
<p>In a <strong>microburst</strong>, air can plunge at 6,000 feet per minute. A column usually less than a mile wide aloft fans out across as much as about 2½ miles near the ground. <span class="src">PHAK Ch 12 · AIM 7-1-24</span></p>`,
      viz: { type: "worked", opts: { example: "wx3/shear" } },
      body2: `<p>Along one path through the outflow, a headwind gain can be followed by a downdraft and a rapid shift to tailwind. Blowing dust or rain evaporating before reaching the surface may be your only clue. Stay clear. More bursts can follow the first.</p>
<p><strong>“Runway 18 arrival, microburst alert, 30 knot loss, two mile final, threshold wind 170 at 12.”</strong> The 30 kt describes potential airspeed loss on final. A mild wind at the threshold can hide a much worse threat just two miles out. Coordinate a different plan. Never add the alert value to your target speed.</p>
<p>After an encounter, fly the airplane first. Once safe, relay the location, altitude and gain or loss to ATC. “Wind shear, lost 15 knots at 400 feet on final” is clearer than “negative wind shear,” which can sound like no shear at all. <span class="src">AIM 7-1-22, 7-1-24</span></p>`,
      kdr: { k: "Windshear and microbursts.", d: "Recognize and avoid conditions for wind shear.", r: "Windshear on approach and departure.", codes: ["PA.I.C.K3b", "PA.I.C.K3h", "PA.III.B.R3"] } },
    { id: "mech", label: "Obstructions · PHAK 12 · AFH 9", title: "Mechanical turbulence from obstructions",
      body: `<p>The ride turns abruptly rough as you drop below the hangar roofs. Wind crossing buildings, trees or bluffs can break into eddies on the downwind side. This is <strong>mechanical turbulence</strong>. <span class="src">PHAK Ch 12</span></p>
<p><strong>How big is the gust?</strong> The gust factor is the peak wind minus the steady wind. At 12 gusting 20 kt the difference is 8 kt. The half-gust technique would add 4 kt to a normal 65 KIAS approach for a target of 69 KIAS. <span class="src">AFH 9</span></p>
<p>Follow the airplane’s guidance. Check the crosswind too. Carrying extra speed can use up the runway, and a speed adjustment cannot make severe shear safe.</p>`,
      viz: [{ type: "worked", opts: { example: "wx3/mech" } },{type:"lee"}],
      body2: `<p><strong>Find the lee side.</strong> Draw an arrow from the direction the wind comes from, across the obstacle and beyond it. If your path crosses that disturbed air close to the surface, there’s little height to recover from a sudden sink or roll.</p>
<p>Switch to the ridge. Wind deflected up the windward slope can sink sharply on the other side. The downdraft can exceed the airplane’s climb capability. Plan an escape path toward lower terrain before committing. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Turbulence; gusty wind technique.", d: "Adjust approach speed for gusts.", r: "Loss of control near the ground.", codes: ["PA.I.C.K3g", "PA.IV.B.S7"] } },
    { id: "wake", label: "Wake turbulence · AIM 7-4", title: "Wake turbulence",
      body: `<p>Picture a pair of spinning tubes trailing the wings from rotation to touchdown. A <strong>heavy, clean and slow</strong> airplane produces especially strong wake. The vortices can descend several hundred feet per minute. A roll from the wake can overpower your ailerons. <span class="src">AIM 7-4-2 to 7-4-4</span></p>
<p>Pick a situation in the diagram. Notice where the vortices begin and end, then trace where the wind could carry them.</p>
<p><strong>Which vortex stays close?</strong> Near the surface each vortex can move outward at 2–3 kt. Wind from the left at 3 kt may hold the left vortex near the runway and carry the right one toward a parallel runway. A tailwind component can push wake forward into the touchdown zone.</p>
<p><strong>What if the jet never touched down?</strong> After a larger aircraft’s low approach, missed approach or touch-and-go, the AIM recommends at least two minutes before your takeoff or landing. Ask for more space if there’s any doubt. An empty runway can still have wake over it. <span class="src">PHAK 14 · AIM 7-4</span></p>`,
      viz: { type: "wake", opts: { mode: "land" } },
      kdr: { k: "Wake turbulence avoidance.", d: "Plan a path that stays above a larger airplane's wake.", r: "Wake encounters close to the ground.", codes: ["PA.II.F.R3", "PA.III.B.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Air you can’t see",
      body: `<p>Look for clues to wind shear and wake before committing to the runway.</p>`,
      viz: { type: "scenario", opts: { set: "wx3" } },
      kdr: { k: "Wind shear and wake decisions.", d: "Recognize a microburst and avoid wake.", r: "Low-altitude wind shear and wake encounters.", codes: ["PA.III.B.R3", "PA.VII.A.R4"] } },
  ],
};

export const reasoning = {
  "shear": {
    question: "Tower reports a light headwind at the threshold and a microburst on two-mile final. How can both reports be true?",
    why: "A narrow column of sinking air spreads out near the ground. It can produce a sharp change along final while the wind sensor farther down the runway sees only a light breeze. Stay clear and advise ATC.",
    change: "The pilot ahead reports a gain of 15 knots. Why might the next change be a loss?",
    answer: "An airplane can first meet the near edge as a headwind. Farther across the outflow, the same spreading air moves away from it. The gain can vanish as fast as it arrived.",
    find: "microburst alert,wind shear report,LLWS,wind shear PIREP,negative wind shear",
    source: "AIM 7-1-22, 7-1-24 · PHAK 12",
  },
  "mech": {
    initial: 1,
    question: "The headwind increases from 8 gusting 18 to 16 gusting 26. Does the half-gust addition double?",
    why: "Both winds have a 10 kt spread. If the airplane’s guidance supports the technique, the addition remains 5 kt. The stronger steady headwind changes your groundspeed.",
    change: "What if the wind instead becomes 16 gusting 30?",
    answer: "The spread becomes 14 kt. Half of that is 7 kt. Recheck the airplane’s guidance, your limits and the available landing distance before deciding to continue.",
    find: "gust factor,half gust,wind additive,approach speed gusts",
    source: "AFH 9",
  },
  "mech/2": {
    question: "Would changing to the opposite end of this same runway put it on the other side of the hangar’s wake?",
    why: "The air still crosses the hangar and reaches the same strip of pavement. Reversing your approach can change where along the flight you meet the disturbance. It cannot move the disturbance upwind.",
    change: "Which change actually moves the lee side?",
    answer: "Reverse the wind across the obstacle. The air now leaves the opposite face, so look there for disturbed flow.",
    find: "mechanical turbulence,leeward side,obstruction turbulence,lee downdraft,ridge wind",
    source: "PHAK 12",
  },
  "wake": {
    initial: {mode:"miss"},
    question: "The jet ahead goes around without touching down. Can it still leave a wake across the runway?",
    why: "It was supporting its weight with lift even over the runway. Its vortices can sink and drift. Allow at least two minutes after a larger aircraft’s missed approach and increase the interval whenever needed.",
    change: "The next jet lands long instead. Can you just land short of its touchdown point?",
    answer: "You could fly through wake below its path. Stay at or above the jet’s approach and land beyond its touchdown only with adequate spacing and stopping distance. Otherwise go around clear of the wake.",
    find: "wake turbulence,touch and go wake,quartering tailwind,wake after missed approach,larger aircraft spacing,avoid wake turbulence,wake avoidance,wake separation",
    source: "AIM 7-4-4, 7-4-6",
  },
};
