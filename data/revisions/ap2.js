// Question revisions for ap2. Format: ./apply.js
export default {
  "ap2t-01": { q: "A 5,200 ft runway has aiming point blocks and a 400 ft displaced threshold at your landing end. The Chart Supplement publishes no declared distances. What landing distance do you plan with?",
    a: "4,800 ft",
    x: { "5,200 ft": "The full length includes the 400 ft before the displaced threshold, where you can’t land from this end. Subtract it to get 4,800 ft.",
         "3,800 ft": "That subtracts another 1,000 ft for the aiming blocks. They give you a place to aim and don’t shorten the runway. Subtract only the 400 ft displacement." },
    why: "With no published declared distances, the landing distance available is the physical length minus the threshold displacement: 5,200 − 400 = 4,800 ft. Aiming blocks take nothing away. Apply any current NOTAMs.", src: "AIM 4-3-6 · AIM 2-3-3",
    sit: ["Runway 16 is 4,500 ft long with 3,900 ft of landing distance available. The aiming blocks sit 1,000 ft in. What distance should guide your landing plan?", "Use the published 3,900 ft if current NOTAMs show no change. Compare that distance with what you need today, including a safety margin. The aiming blocks don’t take another 1,000 ft away.", "AIM 2-3-3, 4-3-6, 5-1-1"] },
  "ap2t-02": { why: "Subtract the displacement once: 4,800 − 700 = 4,100 ft. That’s the landing distance you may assume when no declared distances are published. If the Chart Supplement lists a landing distance available, use that figure and apply current NOTAMs.", src: "AIM 2-3-3 · AIM 4-3-6" },
  "ap2-09": { why: "Landing over the arrows, stay airborne until you reach the white threshold bar. The same pavement is normally available for takeoff either way and for rollout after landing from the opposite end. Check any published declared distances and current notices." },
};
