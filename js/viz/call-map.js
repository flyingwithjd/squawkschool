// A north-up sketch. Draw the eastbound left pattern once and mirror the
// geometry for the opposite runway and traffic direction. No fixed distances.
const runs = { 9: "Niner", 27: "Two Seven" };
const legs = {
  crosswind: [318, 90, 0], downwind: [180, 46, 270],
  base: [42, 90, 180], final: [67, 134, 90]
};
const compass = ["north", "east", "south", "west"];
export function traffic(rwy, hand, leg) {
  const x = rwy === 9 ? 1 : -1;
  const y = x * (hand === "left" ? 1 : -1);
  const [px,py,hdg] = legs[leg];
  const X = 180 + x * (px - 180), Y = 134 + y * (py - 134);
  const eastWest = X > 180 ? "east" : X < 180 ? "west" : "";
  const northSouth = Y < 134 ? "north" : Y > 134 ? "south" : "";
  const leftOrRight = leg === "final" ? "" : hand + " ";
  const direction = hdg % 180 ? x : y;
  const track = direction === 1 ? hdg : (hdg + 180) % 360;
  const where = northSouth + eastWest;
  const wind = y > 0 ? "north" : "south";
  const side = x > 0 ? "west" : "east";
  const along = compass[track/90];
  const intent = leg === "crosswind" ? "remaining in the pattern" : "full stop";
  const summary = `${leftOrRight}${leg} Runway ${runs[rwy]}, ${intent}`;
  const text = `Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, ${summary}, Squawk Field.`;
  const explanation = {
    crosswind: `The pilot has climbed past the departure end and turned ${hand}. Crosswind heads ${along}, away from the runway.`,
    downwind: `Landing on Runway ${rwy} means flying ${x>0?"east":"west"} on final. The ${hand} pattern puts downwind on the ${wind} side, flying the opposite way.`,
    base: `Look beyond the ${side} end, on the ${wind} side. On base the airplane flies ${along} toward the extended centerline before turning ${hand} onto final.`,
    final: `The pilot is approaching from the ${side}. Either pattern joins this same final, flying ${along} toward Runway ${rwy}.`
  }[leg];
  return { rwy, hand, leg, x, y, X, Y, track, where, along, wind, text, summary, explanation };
}

// Placing the caller tests the relationship between leg, runway and traffic
// direction. The two other locations are plausible mix-ups on this diagram.
export const reports = [
  [27, "left", "downwind"], [9, "left", "base"], [27, "right", "crosswind"],
  [9, "right", "final"], [27, "right", "base"], [9, "right", "downwind"],
  [9, "left", "crosswind"], [27, "left", "final"], [9, "right", "base"],
  [27, "right", "downwind"], [27, "left", "base"], [9, "left", "downwind"],
  [27, "left", "crosswind"], [9, "right", "crosswind"],
].map(args=>traffic(...args));

export function positions(t) {
  const {rwy, hand, leg} = t;
  const other = hand === "left" ? "right" : "left";
  const opposite = rwy === 9 ? 27 : 9;
  if(leg === "final") return [t, traffic(opposite,hand,"final"), traffic(rwy,hand,"downwind")];
  const altLeg = { downwind:"final", base:"crosswind", crosswind:"base" }[leg];
  return [t, traffic(rwy,other,leg), traffic(rwy,hand,altLeg)];
}
