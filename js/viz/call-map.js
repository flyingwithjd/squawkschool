// Draw an eastbound left circuit once. Reflect it for right traffic or
// the opposite runway, then rotate the field for the north–south example.
const runs = { 9:"Niner", 18:"One Eight", 27:"Two Seven", 36:"Three Six" };
export const fieldScale = .78;
const legs = {
  crosswind: [318, 90, 0], downwind: [180, 46, 270],
  base: [42, 90, 180], final: [67, 134, 90]
};
const compass = ["north", "east", "south", "west"];
export function traffic(rwy, hand, leg) {
  const vertical = rwy === 18 || rwy === 36;
  const x = rwy === 9 || rwy === 18 ? 1 : -1;
  const y = x * (hand === "left" ? 1 : -1);
  const [px,py,hdg] = legs[leg];
  const dx=x*(px-180), dy=y*(py-134);
  const X=180+(vertical ? -dy*fieldScale : dx);
  const Y=134+(vertical ? dx*fieldScale : dy);
  const eastWest = X > 180 ? "east" : X < 180 ? "west" : "";
  const northSouth = Y < 134 ? "north" : Y > 134 ? "south" : "";
  const leftOrRight = leg === "final" ? "" : hand + " ";
  const direction = hdg % 180 ? x : y;
  const track = (hdg + (direction === 1 ? 0 : 180) + (vertical ? 90 : 0)) % 360;
  const where = northSouth + eastWest;
  const wind = compass[(rwy/9 + (hand === "left" ? 3 : 1))%4];
  const side = compass[(rwy/9 + 2)%4];
  const along = compass[track/90];
  const intent = leg === "crosswind" ? "remaining in the pattern" : "full stop";
  const summary = `${leftOrRight}${leg} Runway ${runs[rwy]}, ${intent}`;
  const text = `Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, ${summary}, Squawk Field.`;
  const explanation = {
    crosswind: `The pilot has climbed past the departure end and turned ${hand}. Crosswind heads ${along}, away from the runway.`,
    downwind: `Landing on Runway ${rwy} means flying ${compass[rwy/9%4]} on final. The ${hand} pattern puts downwind on the ${wind} side, flying the opposite way.`,
    base: `Look beyond the ${side} end, on the ${wind} side. On base the airplane flies ${along} toward the extended centerline before turning ${hand} onto final.`,
    final: `The pilot is approaching from the ${side}. Either pattern joins this same final, flying ${along} toward Runway ${rwy}.`
  }[leg];
  return { rwy, hand, leg, vertical, x, y, X, Y, track, where, along, wind, text, summary, explanation };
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
  const opposite = rwy > 18 ? rwy - 18 : rwy + 18;
  if(leg === "final") return [t, traffic(opposite,hand,"final"), traffic(rwy,hand,"downwind")];
  const altLeg = { downwind:"final", base:"crosswind", crosswind:"base" }[leg];
  return [t, traffic(rwy,other,leg), traffic(rwy,hand,altLeg)];
}
