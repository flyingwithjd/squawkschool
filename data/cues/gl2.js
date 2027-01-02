// Cue revisions for gl2. Format: ./apply.js
export default {
  "engine": {"ask":"What does “normally aspirated” mean for the power available in a climb?","at":"Normally aspirated.","answer":"Outside air pressure alone fills the cylinders. As the air thins with altitude, each intake stroke draws in less air and full-throttle power drops."},
  "mixture": {"ask":"How do you lean the 172S for taxi, and when do you return the mixture to rich?","at":"On the ground,","answer":"Set 1,200 RPM, lean until RPM peaks, then set 800–1,000 RPM. Return the mixture to rich during the before-takeoff check."},
  "combust": {"tips":["Compare Hot spot with Abrupt. In which one does pressure start rising before the spark?"]},
  "oilcool": {"tips":["Compare Oil warning A with Oil warning B. Which gauge tells the two cases apart?"],"answer":"Land at the nearest airport. A faulty sender is possible, but pressure can fall before the oil heats up, so treat the warning as real."},
  "refuel": {"answer":"The whole sample could be water, which leaves no dividing line. Keep sampling, and don’t fly until you know the fuel is clean."},
  "limits": {"ask":"The 172S demonstrated crosswind is 15 knots. How does that figure differ from the 2,700 RPM limit?","at":"A number that isn’t a limit.","answer":"The RPM figure is a Section 2 limitation you must obey. The crosswind figure is in Section 4, records what was demonstrated in testing and isn’t limiting.","opener":"Which numbers in the handbook are binding limits?"},
  "fuellim": {"tips":["At Float limit, note what the gauge reads. Switch to Full. How much usable fuel did you add in that wing? Did the needle move?","Choose Level cruise. Set Left tank to 1.5 gal and leave fuel in the right tank. Select Left, then Both. Trace the gold lines. When can fuel reach the engine?"]},
};
