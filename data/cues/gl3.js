// Cue revisions for gl3. Format: ./apply.js
export default {
  "load": {"answer":"Only half the lift points up. You need twice the airplane’s weight in lift, or 2 g. Multiply calibrated stall speed by √2, a rise of about 41%. In the flaps-up 172S example, 53 KCAS becomes about 75 KCAS.","tips":["Compare 60° and 45° with Hold altitude selected. Back at 60°, choose Ease to 1 G. What happens to stall speed?"]},
  "climb": {"ask":"In a steady glide with no thrust, what keeps the airspeed from decaying?","at":"In a descent, part of the weight","answer":"Part of the airplane’s weight pulls forward along the descending path and balances drag. The airplane holds its speed by giving up altitude."},
  "left": {"ask":"Which left-turning tendency rolls the airplane, and which one comes from unequal thrust on the two blades?","at":"Torque tends to roll","answer":"Torque tends to roll the airplane left. P-factor is unequal thrust: with the propeller axis tilted up, the descending right blade makes more thrust and yaws the nose left."},
  "vortex": {"tips":["Watch the crosswind from Behind. Which vortex stays near the runway? Then compare Both depart with Both land. Where does the wake start or stop?"]},
  "drag": {"tips":["Trace the drag from moving through the air (parasite) and the drag that comes with making lift (induced). Move from 62 kt up to 100 kt and back down. Which one grows as you slow?","Start at 100 kt and slow down. Which bottoms out first, drag or power? Find a speed between the two low points."]},
};
